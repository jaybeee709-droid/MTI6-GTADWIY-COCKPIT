// MTI6 Coinbase CDP view-only seam (2026-12-18, Daniel "Do all").
// Env-name conflict FIXED in code: canonical names are MTI6_-prefixed
// (place these); unprefixed COINBASE_CDP_* names from lane drafts are
// read as backward fallback only, so a key placed under either works.
//   MTI6_COINBASE_CDP_API_KEY_NAME      (fallback COINBASE_CDP_API_KEY_NAME)
//   MTI6_COINBASE_CDP_API_PRIVATE_KEY   (fallback COINBASE_CDP_API_PRIVATE_KEY)
//   MTI6_COINBASE_PORTFOLIO_UUID        (optional, fallback COINBASE_PORTFOLIO_UUID)
//   MTI6_COINBASE_VIEW_ONLY=1           (hard gate; fallback COINBASE_VIEW_ONLY)
// Server-side only, names/presence only — values never logged/echoed.
// GET-only allowlist, scope proof (can_view && !can_trade &&
// !can_transfer) before any account data, execution DISABLED,
// wallets watch-only. Truth: NOT_CONNECTED until a view-only key is
// verified AND a GET succeeds. JWT minter below is server-side only
// and is NOT wired into dispatch yet: gateway auth is unenforced +
// guard observe-only (Daniel ruling, do not re-ask) and the phone
// view-only scope check is parked, so wiring it now would let any
// preview caller read balances. Integrator wires it ONLY behind an
// owner-session check for coinbase.viewOnly (browser.fetch pattern,
// fail-closed). Until then: NOT_CONNECTED, zero upstream calls.
// Retry lane7 (7a669b3): handler itself now fail-closes on owner proof
// (deps.ownerVerified===true, server-verified by dispatcher, never from
// payload) BEFORE any mint/fetch, so wiring mint+fetch alone can never
// expose balances. Guard tier is "owner" for the same reason.

import { createPrivateKey, randomBytes, sign } from "node:crypto";
import { envelope, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const COINBASE_ENV_CANONICAL = [
  "MTI6_COINBASE_CDP_API_KEY_NAME",
  "MTI6_COINBASE_CDP_API_PRIVATE_KEY",
  "MTI6_COINBASE_PORTFOLIO_UUID",
  "MTI6_COINBASE_VIEW_ONLY",
];

export function readCoinbaseConfig(env = {}) {
  if (!env || typeof env !== "object") env = {};
  const pick = (v) => (typeof v === "string" && v.trim() ? v.trim() : null);
  const keyName = pick(env.MTI6_COINBASE_CDP_API_KEY_NAME) || pick(env.COINBASE_CDP_API_KEY_NAME);
  const privateKey = pick(env.MTI6_COINBASE_CDP_API_PRIVATE_KEY) || pick(env.COINBASE_CDP_API_PRIVATE_KEY);
  const portfolioUuid = pick(env.MTI6_COINBASE_PORTFOLIO_UUID) || pick(env.COINBASE_PORTFOLIO_UUID);
  const viewOnly = (env.MTI6_COINBASE_VIEW_ONLY ?? env.COINBASE_VIEW_ONLY) === "1";
  return {
    keyName, privateKey, portfolioUuid, viewOnly,
    configured: Boolean(keyName && privateKey && viewOnly),
    canonicalNames: COINBASE_ENV_CANONICAL,
  };
}

export const COINBASE_ALLOWLIST = [
  /^\/api\/v3\/brokerage\/key_permissions$/,
  /^\/api\/v3\/brokerage\/accounts$/,
  /^\/api\/v3\/brokerage\/accounts\/[A-Za-z0-9-]+$/,
  /^\/api\/v3\/brokerage\/portfolios$/,
  /^\/api\/v3\/brokerage\/portfolios\/[A-Za-z0-9-]+$/,
  /^\/api\/v3\/brokerage\/orders\/historical\/(batch|fills)$/,
  /^\/api\/v3\/brokerage\/transaction_summary$/,
  /^\/api\/v3\/brokerage\/products$/,
  /^\/api\/v3\/brokerage\/products\/[A-Za-z0-9-]+$/,
  /^\/api\/v3\/brokerage\/products\/[A-Za-z0-9-]+\/ticker$/,
];
const BANNED = /(convert|move_funds|sweeps|allocate|withdraw|transfer|deposit|addresses|preview|payment_methods|cfm|intx)/i;

export function assertCoinbaseGetOnly(method, path) {
  if (method !== "GET")
    throw Object.assign(new Error("SCOPE_REFUSED: non-GET banned"), { code: "SCOPE_REFUSED" });
  const p = String(path).split("?")[0];
  if (BANNED.test(p) || !COINBASE_ALLOWLIST.some((r) => r.test(p)))
    throw Object.assign(new Error("SCOPE_REFUSED: path not allowlisted"), { code: "SCOPE_REFUSED" });
  return p;
}

export function assertCoinbaseViewOnlyScope(perms) {
  if (!perms || perms.can_view !== true || perms.can_trade !== false || perms.can_transfer !== false)
    throw Object.assign(new Error("SCOPE_REFUSED: key is not view-only"), { code: "SCOPE_REFUSED" });
  return true;
}

const b64url = (buf) => Buffer.from(buf).toString("base64url");
const keyInvalid = () => Object.assign(new Error("KEY_INVALID: Coinbase key unusable"), { code: "KEY_INVALID" });

/** ES256 JWT minter factory (Coinbase App / Advanced Trade).
 *  ECDSA P-256 only (Ed25519 unsupported by Coinbase App keys).
 *  Fresh JWT per GET, 120s life, uri bound to the exact allowlisted
 *  GET path. Re-runs assertCoinbaseGetOnly itself, so it can never
 *  sign a non-GET / banned / non-allowlisted URI even if a future
 *  caller changes. Never logs/caches/returns key material; errors
 *  are fixed-code only (no PEM/crypto message echo).
 *  deps.nowSec / deps.nonceHex injectable for tests only. */
export function createCoinbaseJwtMinter(config, deps = {}) {
  const cfg = config || {};
  if (!cfg.viewOnly || typeof cfg.keyName !== "string" ||
      !cfg.keyName.trim() || cfg.keyName.length > 512 ||
      /[\s\u0000-\u001f\u007f]/.test(cfg.keyName) ||
      typeof cfg.privateKey !== "string" || !cfg.privateKey) throw keyInvalid();
  let key;
  try {
    const pem = String(cfg.privateKey).replace(/\\n/g, "\n").trim();
    key = createPrivateKey(pem);
  } catch { throw keyInvalid(); }
  if (key.asymmetricKeyType !== "ec" || !key.asymmetricKeyDetails ||
      key.asymmetricKeyDetails.namedCurve !== "prime256v1") throw keyInvalid();
  const keyName = cfg.keyName;
  return async function mintCoinbaseJwt(method, path) {
    const p = assertCoinbaseGetOnly(method, path); // throws SCOPE_REFUSED
    const now = Number.isFinite(deps.nowSec) ? Math.floor(deps.nowSec) : Math.floor(Date.now() / 1000);
    const header = { alg: "ES256", typ: "JWT", kid: keyName,
      nonce: typeof deps.nonceHex === "function" ? deps.nonceHex() : randomBytes(16).toString("hex") };
    const payload = { sub: keyName, iss: "cdp", nbf: now, exp: now + 120,
      uri: "GET api.coinbase.com" + p };
    const signingInput = b64url(JSON.stringify(header)) + "." + b64url(JSON.stringify(payload));
    let sig;
    try {
      sig = sign("sha256", Buffer.from(signingInput), { key, dsaEncoding: "ieee-p1363" });
    } catch { throw keyInvalid(); }
    if (!sig || sig.length !== 64) throw keyInvalid();
    return signingInput + "." + b64url(sig);
  };
}

async function coinbaseGet({ path, fetchImpl, mintJwt, config }) {
  const p = assertCoinbaseGetOnly("GET", path);
  const jwt = await mintJwt("GET", p); // gateway-side only, never logged/returned
  if (typeof jwt !== "string" || !jwt || /\s/.test(jwt)) throw keyInvalid();
  // redirect:"manual": a 3xx is an ERROR below, never followed with the
  // Authorization header attached to another host.
  const init = { method: "GET", redirect: "manual",
    headers: { Authorization: "Bearer " + jwt } };
  if (typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function")
    init.signal = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
  const res = await fetchImpl("https://api.coinbase.com" + p, init);
  if (res.status === 429) {
    const ra = res.headers && typeof res.headers.get === "function"
      ? Number(res.headers.get("retry-after")) : NaN;
    throw Object.assign(new Error("RATE_LIMITED: 429 — stop, do not retry"),
      { code: "RATE_LIMITED", status: 429,
        retryAfterSec: Number.isFinite(ra) && ra > 0 ? Math.min(Math.ceil(ra), 3600) : undefined });
  }
  if (!res.ok)
    throw Object.assign(new Error("ERROR: upstream " + res.status), { code: "ERROR", status: res.status });
  try { return await res.json(); }
  catch { throw Object.assign(new Error("ERROR: upstream body unreadable"), { code: "ERROR", status: res.status }); }
}

/** coinbase.viewOnly — scope-proofed account read. Without config
 *  or injected JWT minter: NOT_CONFIGURED/NOT_CONNECTED, zero calls. */
export async function handleCoinbaseViewOnly(payload, config, deps = {}) {
  const cfg = config || readCoinbaseConfig({});
  if (!cfg.viewOnly || !cfg.keyName || !cfg.privateKey) {
    return envelope(false, "coinbase", null, {
      code: "NOT_CONFIGURED",
      message: "Coinbase view-only is OFF: place MTI6_COINBASE_CDP_API_KEY_NAME + MTI6_COINBASE_CDP_API_PRIVATE_KEY and MTI6_COINBASE_VIEW_ONLY=1 in Netlify (Deploy Previews) after the secure view-only scope check. Truth: NOT_CONNECTED.",
    }, 503);
  }
  if (!deps || typeof deps.fetchImpl !== "function" || typeof deps.mintJwt !== "function") {
    return envelope(false, "coinbase", null, {
      code: "NOT_CONNECTED",
      message: "Coinbase env slots present but gateway JWT minting is not wired yet; no call made, no balance invented. Truth: NOT_CONNECTED.",
    }, 503);
  }
  // Owner gate BEFORE mint/fetch: account data is owner-only even though
  // the key is view-only. deps.ownerVerified must come from a server-side
  // verifier in the dispatcher; payload claims are ignored (payload is
  // never read). Guard observe-only ruling is untouched: this gates only
  // this one account-data action, fail-closed.
  if (deps.ownerVerified !== true) {
    return envelope(false, "coinbase", null, {
      code: "OWNER_GATE",
      message: "Coinbase view-only is owner-only and no server-verified owner session was presented; no call made, no balance invented. Truth: NOT_CONNECTED.",
    }, 503);
  }
  try {
    const perms = await coinbaseGet({ path: "/api/v3/brokerage/key_permissions", ...deps, config: cfg });
    assertCoinbaseViewOnlyScope(perms); // proof BEFORE any account data
    const accounts = await coinbaseGet({ path: "/api/v3/brokerage/accounts", ...deps, config: cfg });
    // Malformed shape is ERROR, never NO_DATA: an unreadable upstream
    // body must not masquerade as an empty (zero-balance) account list.
    if (!accounts || typeof accounts !== "object" || !Array.isArray(accounts.accounts))
      throw Object.assign(new Error("ERROR: upstream accounts shape"), { code: "ERROR" });
    const rows = accounts.accounts;
    return envelope(true, "coinbase", {
      state: rows.length ? "LIVE" : "NO_DATA",
      viewOnly: true, execution: "DISABLED",
      accountCount: rows.length,
      // Truncated page (upstream has_next OR our 50-row display cap)
      // is never presented as complete.
      partial: Boolean(accounts.has_next) || rows.length > 50,
      fetchedAt: new Date().toISOString(),
      accounts: rows.slice(0, 50).map((raw) => {
        const a = raw && typeof raw === "object" ? raw : {};
        const str = (v, max) => typeof v === "string" && v.length <= max ? v : null;
        const amt = (v) => v && typeof v === "object" &&
          typeof v.value === "string" && /^-?\d+(\.\d+)?$/.test(v.value) ? v.value : null;
        return { uuid: str(a.uuid, 128), name: str(a.name, 256),
          currency: str(a.currency, 32),
          available: amt(a.available_balance), hold: amt(a.hold) };
      }),
      note: "Coinbase view-only balances as reported; watch-only, execution DISABLED. Null = UNKNOWN, never zero.",
    }, null, 200);
  } catch (e) {
    const code = e && ["RATE_LIMITED","SCOPE_REFUSED","KEY_INVALID"].includes(e.code) ? e.code : "ERROR";
    const message = code === "RATE_LIMITED" ? "RATE_LIMITED: 429 — stop, do not retry"
      : code === "SCOPE_REFUSED" ? "SCOPE_REFUSED: not a view-only GET"
      : code === "KEY_INVALID" ? "KEY_INVALID: Coinbase key unusable"
      : "ERROR: Coinbase upstream failed" + (e && Number.isFinite(e.status) ? " (" + e.status + ")" : "");
    return envelope(false, "coinbase", null, { code, message,
      ...(e && Number.isFinite(e.retryAfterSec) ? { retryAfterSec: e.retryAfterSec } : {}) },
      code === "RATE_LIMITED" ? 429 : code === "SCOPE_REFUSED" ? 403 : 502);
  }
}
