// MTI6 gateway consumer for the Finnhub WebSocket relay
// (services/ws-relay). Action: finnhub.wsSnapshot.
//
// Why this leg exists: the relay holds ONE upstream Finnhub socket
// server-side; the cockpit must never hold the Finnhub key or the
// relay token. This handler is the only consumer path today:
//   gateway --GET {MTI6_WS_RELAY_URL}/snapshot?symbols=...-->
//   Authorization: Bearer {MTI6_WS_RELAY_TOKEN} (Netlify env only)
// Poll ~5s while a panel is open (guard tier keyed = 20/min/IP).
// Browser-direct wss://.../stream stays parked until gateway auth
// is enforced and a short-lived credential can be issued.
//
// Truth rules (never upgrade a label):
//   - No relay URL/token in Netlify  -> NOT_CONFIGURED (503), no call.
//     This is the state until the Railway deploy tap + env placement;
//     the CCC record stays NOT_CONNECTED until a measured snapshot.
//   - Relay unreachable/timeout      -> NOT_CONNECTED (502).
//   - Relay 401/403 (token mismatch) -> AUTH_REJECTED (401).
//   - Relay 503                      -> NOT_CONFIGURED passed through.
//   - Row truth is RECOMPUTED here from tradeTs + socketOpen; the
//     relay's own labels are never trusted upward. Envelope LIVE
//     requires >=1 row LIVE (fixes the relay envelope overclaim
//     noted in relay audits: socket LIVE + stale rows != LIVE).
//   - Prices are observation only; execution DISABLED; no order,
//     sign, send, or subscribe surface is exposed to callers.
import { envelope, isPlainObject, unknownKey } from "./mti6-proxy-shared.mjs";

export const WS_RELAY_ACTION = "finnhub.wsSnapshot";
export const WS_RELAY_TIMEOUT_MS = 4000;
export const WS_RELAY_MAX_SYMBOLS = 50;
const FRESH_MS = 15_000;    // mirrors services/ws-relay/src/truth.mjs
const DELAYED_MS = 120_000;
const FUTURE_SKEW_MS = 5_000;
const SYMBOL_RE = /^[A-Z0-9][A-Z0-9.:/_-]{0,31}$/; // mirrors relay symbols.mjs
const TRUTHS = new Set([
  "LIVE", "DELAYED", "STALE", "DISCONNECTED", "NOT_CONNECTED",
  "NOT_CONFIGURED", "NO_DATA", "ERROR", "UNMEASURED",
]);

function fail(code, message, status, truth) {
  return envelope(false, "finnhub-ws", null,
    { code, message, truth: truth || code, execution: "DISABLED" }, status);
}

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

// Config comes from the entry file's literal env reads (names only
// ever leave this module): { url: MTI6_WS_RELAY_URL,
// token: MTI6_WS_RELAY_TOKEN }. Returns a URL or { error }.
export function parseRelayBase(rawUrl) {
  let url;
  try { url = new URL(String(rawUrl || "").trim()); } catch {
    return { error: "MTI6_WS_RELAY_URL is not a valid URL." };
  }
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) {
    return { error: "MTI6_WS_RELAY_URL must be https (http only for localhost)." };
  }
  if (url.username || url.password) {
    return { error: "MTI6_WS_RELAY_URL must not embed credentials." };
  }
  if (url.search || url.hash) {
    return { error: "MTI6_WS_RELAY_URL must be a bare base URL (no query/fragment)." };
  }
  url.pathname = url.pathname.replace(/\/+$/, "");
  return { url };
}

function validateSymbols(payload) {
  if (!isPlainObject(payload)) return { error: "finnhub.wsSnapshot payload must be an object." };
  const bad = unknownKey(payload, new Set(["symbols"]));
  if (bad) return { error: `Unknown parameter "${bad}" for finnhub.wsSnapshot.` };
  if (payload.symbols === undefined) return { symbols: [] }; // relay allowlist default
  if (!Array.isArray(payload.symbols) || payload.symbols.length === 0
      || payload.symbols.length > WS_RELAY_MAX_SYMBOLS) {
    return { error: `symbols must be an array of 1-${WS_RELAY_MAX_SYMBOLS} ticker symbols.` };
  }
  const symbols = [];
  for (const raw of payload.symbols) {
    const s = typeof raw === "string" ? raw.trim().toUpperCase() : "";
    if (!SYMBOL_RE.test(s)) return { error: "symbols entries must be ticker symbols (e.g. AAPL, BINANCE:BTCUSDT)." };
    if (!symbols.includes(s)) symbols.push(s);
  }
  return { symbols };
}

// Recompute one row field-by-field; anything unreported stays null
// (UNKNOWN, never zero). A non-positive price is NO_DATA, not $0.
export function normalizeRelayRow(row, now, socketOpen) {
  if (!isPlainObject(row)) return null;
  const symbol = typeof row.symbol === "string" ? row.symbol.trim().toUpperCase() : "";
  if (!SYMBOL_RE.test(symbol)) return null;
  const rawPrice = num(row.price);
  const price = rawPrice !== null && rawPrice > 0 ? rawPrice : null;
  const tradeTs = num(row.tradeTs);
  const receivedAt = num(row.receivedAt);
  const volume = num(row.volume);
  let truth = "NO_DATA";
  let ageMs = null;
  if (price !== null && tradeTs !== null) {
    ageMs = Math.max(0, now - tradeTs);
    if (now - tradeTs < -FUTURE_SKEW_MS) truth = "ERROR";
    else if (ageMs <= FRESH_MS) truth = socketOpen ? "LIVE" : "DELAYED";
    else if (ageMs <= DELAYED_MS) truth = "DELAYED";
    else truth = "STALE";
  }
  return {
    symbol,
    // A price with no usable age (missing/future tradeTs) is not
    // shown at all: unknown-age money figures invite misreading.
    price: truth === "NO_DATA" || truth === "ERROR" ? null : price,
    volume: volume !== null && volume >= 0 ? volume : null,
    tradeTs, receivedAt, ageMs, truth, source: "finnhub-ws",
  };
}

// Envelope truth from recomputed rows + connection state. LIVE only
// with a fresh row; a live-but-quiet socket is NO_DATA.
export function relayEnvelopeTruth(rows, connectionTruth) {
  if (rows.some((r) => r.truth === "LIVE")) return "LIVE";
  if (rows.some((r) => r.truth === "DELAYED")) return "DELAYED";
  if (rows.some((r) => r.truth === "STALE")) return "STALE";
  if (rows.some((r) => r.truth === "ERROR")) return "ERROR";
  if (TRUTHS.has(connectionTruth) && connectionTruth !== "LIVE") return connectionTruth;
  return "NO_DATA";
}

function normalizeConnection(conn) {
  const c = isPlainObject(conn) ? conn : {};
  const circuit = isPlainObject(c.circuit) ? c.circuit : {};
  const truth = TRUTHS.has(c.truth) ? c.truth : "UNMEASURED";
  return {
    truth,
    // socketOpen contradicting the connection truth (e.g.
    // DISCONNECTED + open) is not believed upward into LIVE rows.
    socketOpen: c.socketOpen === true && (truth === "LIVE" || truth === "STALE"),
    lastMessageAgeMs: num(c.lastMessageAgeMs) !== null && c.lastMessageAgeMs >= 0
      ? c.lastMessageAgeMs : null,
    circuit: {
      open: circuit.open === true,
      retryAfterMs: num(circuit.retryAfterMs) !== null && circuit.retryAfterMs >= 0
        ? circuit.retryAfterMs : null,
      failuresInWindow: num(circuit.failuresInWindow),
    },
    // lastError deliberately dropped: relay text is not echoed to
    // the browser (it is redacted relay-side, but no need to carry).
  };
}

/** finnhub.wsSnapshot — read-only snapshot of the relay's latest
 *  Finnhub trades. config: {url, token} from Netlify env via the
 *  entry file; fetchImpl/now injectable for offline tests. */
export async function handleFinnhubWsSnapshot(payload, config, fetchImpl, now = Date.now()) {
  const v = validateSymbols(payload);
  if (v.error) return fail("INVALID_REQUEST", v.error, 400, "ERROR");
  const rawUrl = config && typeof config.url === "string" ? config.url.trim() : "";
  const token = config && typeof config.token === "string" ? config.token.trim() : "";
  if (!rawUrl || !token) {
    return fail("NOT_CONFIGURED",
      "WS relay is not connected yet: MTI6_WS_RELAY_URL and MTI6_WS_RELAY_TOKEN must be set in Netlify after the relay is deployed (Railway). Until then this leg is NOT_CONNECTED and finnhub.quote REST polling is the fallback.",
      503, "NOT_CONFIGURED");
  }
  const base = parseRelayBase(rawUrl);
  if (base.error) return fail("NOT_CONFIGURED", base.error, 503, "NOT_CONFIGURED");

  const target = new URL(base.url.toString());
  target.pathname = `${base.url.pathname.replace(/\/+$/, "")}/snapshot`;
  if (v.symbols.length) target.searchParams.set("symbols", v.symbols.join(","));

  const doFetch = fetchImpl || fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WS_RELAY_TIMEOUT_MS);
  let res;
  try {
    res = await doFetch(target.toString(), {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
      signal: controller.signal,
      // A relay domain must answer /snapshot itself; never chase a
      // redirect with the bearer token attached.
      redirect: "error",
    });
  } catch {
    clearTimeout(timer);
    // Static message only: never echo URL/token/error detail.
    return fail("NOT_CONNECTED",
      "WS relay could not be reached (not deployed, asleep, or timed out). Label stays NOT_CONNECTED; no price is invented.",
      502, "NOT_CONNECTED");
  }

  if (res.status === 401 || res.status === 403) {
    clearTimeout(timer);
    return fail("AUTH_REJECTED",
      "WS relay rejected the gateway token. MTI6_WS_RELAY_TOKEN in Netlify must match the relay's value (re-place both via secure entry; never in chat).",
      401, "NOT_CONNECTED");
  }
  if (res.status === 503) {
    clearTimeout(timer);
    return fail("NOT_CONFIGURED",
      "WS relay answered NOT_CONFIGURED (its Finnhub key or relay token is not placed on the relay host yet).",
      503, "NOT_CONFIGURED");
  }
  if (res.status === 429) {
    clearTimeout(timer);
    return fail("RATE_LIMITED", "WS relay rate limit reached; retry later.", 429, "ERROR");
  }
  // Declared-oversize bodies are refused before parsing (a real
  // snapshot is a few KB); the abort timer stays armed through the
  // body read so a slow-drip body cannot hang the gateway.
  const declared = Number(res.headers?.get?.("content-length"));
  if (Number.isFinite(declared) && declared > 262_144) {
    clearTimeout(timer);
    return fail("UPSTREAM_ERROR",
      "WS relay returned an oversized response; no figure is invented.", 502, "ERROR");
  }
  let data = null;
  try { data = await res.json(); } catch { data = null; } finally { clearTimeout(timer); }
  if (!res.ok || !isPlainObject(data) || data.provider !== "finnhub-ws"
      || data.action !== WS_RELAY_ACTION || !Array.isArray(data.data)
      || data.data.length > WS_RELAY_MAX_SYMBOLS) {
    return fail("UPSTREAM_ERROR",
      "WS relay returned an unexpected response; no figure is invented.", 502, "ERROR");
  }

  const connection = normalizeConnection(data.connection);
  const wanted = v.symbols.length ? new Set(v.symbols) : null;
  const seen = new Set();
  const rows = data.data
    .map((r) => normalizeRelayRow(r, now, connection.socketOpen))
    .filter((r) => {
      if (!r || seen.has(r.symbol)) return false; // one row per symbol
      if (wanted && !wanted.has(r.symbol)) return false; // asked-for only
      seen.add(r.symbol);
      return true;
    });
  const truth = relayEnvelopeTruth(rows, connection.truth);
  return envelope(true, "finnhub-ws", {
    state: truth,
    truth,
    quoteOnly: true,
    execution: "DISABLED",
    action: WS_RELAY_ACTION,
    asOf: new Date(now).toISOString(),
    connection,
    rows,
    fallback: "finnhub.quote REST polling, labelled DELAYED",
    note: "Read-only Finnhub trade observation via the server-side WS relay. Per-symbol truth/ageMs govern; quiet symbols are NO_DATA, never invented. LIVE requires a fresh trade row, not just an open socket.",
  }, null, 200);
}
