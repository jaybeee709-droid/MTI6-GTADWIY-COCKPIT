// MTI6 truth labels for the WS relay. Simulated/quiet data is never LIVE.
// Vocabulary matches the gateway/CCC: LIVE DELAYED STALE DISCONNECTED
// NOT_CONNECTED NOT_CONFIGURED NO_DATA ERROR UNMEASURED.
export const TRUTH = Object.freeze({
  LIVE: "LIVE", DELAYED: "DELAYED", STALE: "STALE",
  DISCONNECTED: "DISCONNECTED", NOT_CONNECTED: "NOT_CONNECTED",
  NOT_CONFIGURED: "NOT_CONFIGURED", NO_DATA: "NO_DATA",
  ERROR: "ERROR", UNMEASURED: "UNMEASURED",
});

export const FRESH_MS = 15_000;    // trade this young + socket open = LIVE
export const DELAYED_MS = 120_000; // older than FRESH, younger than this = DELAYED
export const FUTURE_SKEW_MS = 5_000;

// Per-symbol data truth. sample: {price, tradeTs} | null. now: ms epoch.
// socketOpen: upstream Finnhub socket currently open.
export function symbolTruth(sample, now, socketOpen) {
  if (!sample || typeof sample.price !== "number" || !Number.isFinite(sample.price) || sample.price <= 0) {
    return TRUTH.NO_DATA;
  }
  const age = now - sample.tradeTs;
  if (age < -FUTURE_SKEW_MS) return TRUTH.ERROR; // clock/provider anomaly, never LIVE
  if (age <= FRESH_MS) return socketOpen ? TRUTH.LIVE : TRUTH.DELAYED;
  if (age <= DELAYED_MS) return TRUTH.DELAYED;
  return TRUTH.STALE;
}

// Connection truth for the upstream socket itself.
export function connectionTruth(state) {
  // state: {configured, everConnected, socketOpen, circuitOpen, lastMessageAt, now}
  if (!state.configured) return TRUTH.NOT_CONFIGURED;
  if (state.socketOpen) {
    // Open but silent >90s (Finnhub pings periodically): not proof of life.
    if (state.lastMessageAt && state.now - state.lastMessageAt > 90_000) return TRUTH.STALE;
    return TRUTH.LIVE;
  }
  if (!state.everConnected) return TRUTH.NOT_CONNECTED;
  return TRUTH.DISCONNECTED;
}

export function ageMs(ts, now) {
  return typeof ts === "number" ? Math.max(0, now - ts) : null;
}
