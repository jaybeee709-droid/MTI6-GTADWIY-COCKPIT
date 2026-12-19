// Gateway integration contract (MTI6 Netlify gateway <-> WS relay).
//
// PRIMARY PATH (works today, no browser key, no gateway-auth dependency):
//   Netlify gateway action `finnhub.wsSnapshot` (landed 3295643; NOT_CONNECTED until relay deployed + measured)
//   server-side GETs  {MTI6_WS_RELAY_URL}/snapshot?symbols=AAPL,MSFT
//   with header       Authorization: Bearer {MTI6_WS_RELAY_TOKEN}
//   and returns the envelope below to the cockpit. Poll cadence ~2-5s while
//   the panel is open; that inbound traffic also keeps a free-tier host
//   instance awake while Daniel is watching (spin-down when idle is fine:
//   gateway falls back to existing finnhub.quote REST polling, DELAYED).
//
// SECONDARY PATH (later, only after gateway auth is enforced):
//   Cockpit opens wss://{relay}/stream with the relay token presented by a
//   short-lived gateway-issued credential. NEVER ship the raw relay token
//   or the Finnhub key in the browser bundle. Until then /stream is for
//   server-side consumers only.
//
// Truth rules the gateway MUST preserve when re-labelling:
//   - Relay LIVE stays LIVE only if envelope ageMs is still fresh at render.
//   - Relay unreachable/timeout => NOT_CONNECTED (or STALE cached snapshot
//     with its original asOf). Never fabricate, never upgrade a label.
//   - NOT_CONFIGURED (no Finnhub key on relay / no relay URL in Netlify)
//     is shown as-is; polling fallback labelled DELAYED.

export const GATEWAY_ACTION = "finnhub.wsSnapshot";
export const RELAY_ENV = Object.freeze({
  url: "MTI6_WS_RELAY_URL",          // Netlify env: https://<railway-domain>
  token: "MTI6_WS_RELAY_TOKEN",      // same value on Netlify + relay host (Railway), server-side only
  finnhubKey: "MTI6_FINNHUB_API_KEY", // relay-host env only (canonical gateway name)
  symbols: "MTI6_WS_SYMBOLS",        // relay-host env: comma list, max 50
});

// Envelope mirrors gateway style: {ok, provider, truth, asOf, data|error}.
export function snapshotEnvelope(client, requestedSymbols, now = Date.now()) {
  const status = client.status();
  const rows = client.snapshot(requestedSymbols);
  // Envelope LIVE requires at least one genuinely fresh row. A live socket
  // carrying only old prices (weekend/holiday) is DELAYED/STALE, never LIVE.
  const rowTruth = ["LIVE", "DELAYED", "STALE", "ERROR"]
    .find((t) => rows.some((r) => r.truth === t)) || "NO_DATA";
  const truth = !status.configured
    ? "NOT_CONFIGURED"
    : status.connectionTruth === "LIVE"
      ? rowTruth // quiet socket = NO_DATA; stale rows stay STALE
      : status.connectionTruth;
  return {
    ok: status.configured,
    provider: "finnhub-ws",
    action: GATEWAY_ACTION,
    truth,
    asOf: new Date(now).toISOString(),
    connection: {
      truth: status.connectionTruth,
      socketOpen: status.socketOpen,
      lastMessageAgeMs: status.lastMessageAgeMs,
      circuit: status.circuit,
      lastError: status.lastError,
    },
    data: rows,
    execution: "DISABLED",
    note: "Read-only trade observation via server-side Finnhub WebSocket relay. Per-symbol truth/ageMs govern display; quiet symbols are NO_DATA, never invented.",
  };
}

// Connection Control Center record draft for the integrator (status is
// measured at runtime; this template must not be shown as LIVE by itself).
export function cccRecordDraft() {
  return {
    id: "finnhub-websocket-relay",
    provider: "Finnhub",
    transport: "websocket",
    host: "render-free (pending Daniel tap)",
    endpoint: "wss://ws.finnhub.io (server-side only, key in relay-host env)",
    limits: { symbolsMax: 50, connectionsPerKey: 1, restCallsPerMin: 60 },
    credentialEnv: RELAY_ENV.finnhubKey,
    truth: "NOT_CONNECTED", // until deployed + measured handshake + first trade/ping
    fallback: "finnhub.quote REST polling via Netlify gateway, labelled DELAYED",
    execution: "DISABLED",
  };
}
