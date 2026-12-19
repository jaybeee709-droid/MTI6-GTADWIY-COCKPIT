/* MTI6 Lane 8/20 — stale-aware oracle freshness gate (gateway-wired wave2).
 * Pure functions: no network, no secrets, no signing, executed:false always.
 * Implements oracle-lane18-chainlink.md rules + normalized Pyth/RedStone/API3
 * slots. Truth labels as measured 2026-12-18: Chainlink read was STALE
 * (age 598s vs 30s major execution cap, feed healthy), Pyth Hermes 401 =>
 * NOT_CONNECTED. RedStone/API3 unmeasured => NOT_CONNECTED by default;
 * their freshness logic only runs on an explicitly connected:true input,
 * so a fixture price can never masquerade as a live connection.
 * Integrator: port server-side only (zero client bundle). Do not loosen
 * tier caps toward heartbeat to make a row turn LIVE.
 */

export const PURPOSES = ["DISPLAY", "PAPER", "EXECUTION_CHECK"];
/* PROPOSED server caps (sec) by tier; session policy tier table wins. */
export const TIER_MAX_AGE_SEC = { stable: 60, major: 30, mid: 60, longtail: 120 };
export const HEARTBEAT_GRACE_SEC = 300;
export const FUTURE_SKEW_SEC = 30;
export const PYTH_MAX_CONF_BPS = 100; // confidence/price > 1% => unusable

const isInt = (v) => typeof v === "number" && Number.isFinite(v) && Number.isInteger(v);

/** Exact decimal string from integer raw value + decimals (no float). */
export function scalePrice(raw, decimals) {
  let v;
  try { v = BigInt(raw); } catch { return null; }
  if (!isInt(decimals) || decimals < 0 || decimals > 36) return null;
  const neg = v < 0n; if (neg) v = -v;
  const s = v.toString().padStart(decimals + 1, "0");
  const whole = decimals ? s.slice(0, -decimals) : s;
  const frac = decimals ? s.slice(-decimals).replace(/0+$/, "") : "";
  return (neg ? "-" : "") + whole + (frac ? "." + frac : "");
}

function base(provider, purpose) {
  return { ok: true, executed: false, provider, purpose: purpose ?? null,
    status: "NO_DATA", usable: false, price: null, ageSec: null,
    feedHealthy: null, maxAgeAppliedSec: null, reason: null };
}
function fail(r, status, reason, extra = {}) {
  return { ...r, ...extra, status, reason, usable: false,
    // Withhold price for PAPER/EXECUTION_CHECK; DISPLAY may show labeled.
    price: r.purpose === "DISPLAY" ? (extra.price ?? r.price ?? null) : null };
}

/* Shared freshness core. `price` is pre-scaled string or null.
 * Returns LIVE only when usable for the requested purpose. */
function freshness(r, { nowSec, updatedAtSec, heartbeatSec, tier, maxAgeSec }) {
  if (!PURPOSES.includes(r.purpose)) return fail(r, "NO_DATA", "UNKNOWN_PURPOSE");
  if (!isInt(nowSec) || !isInt(updatedAtSec)) return fail(r, "NO_DATA", "MISSING_TIMESTAMP");
  if (updatedAtSec === 0) return fail(r, "NO_DATA", "INCOMPLETE_OR_FUTURE_ROUND");
  const ageSec = nowSec - updatedAtSec;
  r.ageSec = ageSec;
  if (ageSec < -FUTURE_SKEW_SEC) return fail(r, "NO_DATA", "INCOMPLETE_OR_FUTURE_ROUND");
  const tierCap = TIER_MAX_AGE_SEC[tier] ?? TIER_MAX_AGE_SEC.major;
  // DISPLAY cap = heartbeat+grace; PAPER/EXECUTION = tier cap. Caller may
  // only tighten, never loosen; clamp is echoed, not silent.
  const serverCap = r.purpose === "DISPLAY" && isInt(heartbeatSec)
    ? heartbeatSec + HEARTBEAT_GRACE_SEC : tierCap;
  r.maxAgeAppliedSec = isInt(maxAgeSec) && maxAgeSec >= 0
    ? Math.min(maxAgeSec, serverCap) : serverCap;
  r.feedHealthy = isInt(heartbeatSec) ? ageSec <= heartbeatSec + HEARTBEAT_GRACE_SEC : null;
  if (r.feedHealthy === false) return fail(r, "STALE", "FEED_UNHEALTHY");
  if (ageSec > r.maxAgeAppliedSec) return fail(r, "STALE", "AGE_EXCEEDS_MAX");
  if (r.price === null) return fail(r, "NO_DATA", "MISSING_PRICE");
  return { ...r, status: "LIVE", usable: true, reason: null };
}

function upstreamGate(r, upstreamStatus) {
  if (upstreamStatus === 401 || upstreamStatus === 403)
    return fail(r, "NOT_CONNECTED", `UPSTREAM_${upstreamStatus}_NOT_CONNECTED`);
  if (upstreamStatus === 429) return fail(r, "NO_DATA", "UPSTREAM_429_RATE_LIMITED");
  if (isInt(upstreamStatus) && upstreamStatus >= 400)
    return fail(r, "NO_DATA", `UPSTREAM_${upstreamStatus}`);
  return null;
}

/** Chainlink latestRoundData snapshot (already fetched server-side).
 * input: {purpose,tier,nowSec(block ts),roundId,answer,startedAt,updatedAt,
 *  answeredInRound,decimals,expectedDecimals,description,expectedDescription,
 *  heartbeatSec,maxAgeSec,minAnswer,maxAnswer,sequencer,upstreamStatus,quorum} */
export function evaluateChainlink(i = {}) {
  const r = base("chainlink", i.purpose);
  r.roundId = i.roundId != null ? String(i.roundId) : null;
  r.heartbeatSec = i.heartbeatSec ?? null;
  const up = upstreamGate(r, i.upstreamStatus); if (up) return up;
  if (i.sequencer === "DOWN" || i.sequencer === "GRACE")
    return fail(r, "BLOCKED", i.sequencer === "DOWN" ? "SEQUENCER_DOWN" : "SEQUENCER_GRACE");
  if (i.sequencer === "UNVERIFIED" && i.purpose !== "DISPLAY")
    return fail(r, "NO_DATA", "SEQUENCER_UNVERIFIED");
  if ((i.expectedDecimals != null && i.decimals !== i.expectedDecimals) ||
      (i.expectedDescription != null && i.description !== i.expectedDescription))
    return fail(r, "BLOCKED", "FEED_IDENTITY_MISMATCH");
  let answer;
  try { answer = BigInt(i.answer); } catch { return fail(r, "NO_DATA", "INVALID_ANSWER"); }
  if (answer <= 0n) return fail(r, "NO_DATA", "INVALID_ANSWER");
  if (i.minAnswer != null && answer <= BigInt(i.minAnswer)) return fail(r, "BLOCKED", "ANSWER_AT_BOUND");
  if (i.maxAnswer != null && answer >= BigInt(i.maxAnswer)) return fail(r, "BLOCKED", "ANSWER_AT_BOUND");
  if (isInt(i.startedAt) && isInt(i.updatedAt) && i.startedAt > i.updatedAt)
    return fail(r, "NO_DATA", "INCOMPLETE_OR_FUTURE_ROUND");
  if (i.answeredInRound != null && i.roundId != null &&
      BigInt(i.answeredInRound) < BigInt(i.roundId))
    return fail(r, "NO_DATA", "INCOMPLETE_ROUND");
  if (i.purpose === "EXECUTION_CHECK" && i.quorum != null && i.quorum < 2)
    return fail(r, "NO_DATA", "RPC_QUORUM_FAIL");
  r.price = scalePrice(answer, i.decimals ?? 8);
  r.decimals = i.decimals ?? 8;
  return freshness(r, { nowSec: i.nowSec, updatedAtSec: i.updatedAt,
    heartbeatSec: i.heartbeatSec, tier: i.tier, maxAgeSec: i.maxAgeSec });
}

/** Pyth Hermes parsed price: {price,conf,expo,publishTime} (strings/ints).
 * 401 => NOT_CONNECTED (measured). connected must be true to evaluate. */
export function evaluatePyth(i = {}) {
  const r = base("pyth", i.purpose);
  const up = upstreamGate(r, i.upstreamStatus); if (up) return up;
  if (i.connected !== true) return fail(r, "NOT_CONNECTED", "NOT_CONNECTED");
  let price, conf;
  try { price = BigInt(i.price); conf = BigInt(i.conf ?? 0); }
  catch { return fail(r, "NO_DATA", "INVALID_ANSWER"); }
  if (price <= 0n || conf < 0n) return fail(r, "NO_DATA", "INVALID_ANSWER");
  if (!isInt(i.expo) || i.expo > 0 || i.expo < -36) return fail(r, "NO_DATA", "INVALID_EXPO");
  // conf/price in bps, integer math: conf*10000/price
  const confBps = Number((conf * 10000n) / price);
  r.confBps = confBps;
  r.price = scalePrice(price, -i.expo);
  if (confBps > PYTH_MAX_CONF_BPS) return fail(r, "NO_DATA", "CONFIDENCE_TOO_WIDE");
  // Pyth has no heartbeat; feedHealthy stays null (unknown, not assumed).
  return freshness(r, { nowSec: i.nowSec, updatedAtSec: i.publishTime,
    heartbeatSec: null, tier: i.tier, maxAgeSec: i.maxAgeSec });
}

/** RedStone data package point: {value(string decimal),timestampMs,uniqueSigners}.
 * Unmeasured => NOT_CONNECTED unless connected:true. */
export function evaluateRedStone(i = {}) {
  const r = base("redstone", i.purpose);
  const up = upstreamGate(r, i.upstreamStatus); if (up) return up;
  if (i.connected !== true) return fail(r, "NOT_CONNECTED", "NOT_CONNECTED");
  const minSigners = i.minSigners ?? 3;
  if (!isInt(i.uniqueSigners) || i.uniqueSigners < minSigners)
    return fail(r, "NO_DATA", "INSUFFICIENT_SIGNERS");
  if (typeof i.value !== "string" || !/^\d+(\.\d+)?$/.test(i.value) || Number(i.value) <= 0)
    return fail(r, "NO_DATA", "INVALID_ANSWER");
  if (!isInt(i.timestampMs)) return fail(r, "NO_DATA", "MISSING_TIMESTAMP");
  r.price = i.value;
  return freshness(r, { nowSec: i.nowSec, updatedAtSec: Math.floor(i.timestampMs / 1000),
    heartbeatSec: i.heartbeatSec ?? null, tier: i.tier, maxAgeSec: i.maxAgeSec });
}

/** API3 dAPI read: {value(int256 string, 18dp default),timestampSec}.
 * Unmeasured => NOT_CONNECTED unless connected:true. */
export function evaluateApi3(i = {}) {
  const r = base("api3", i.purpose);
  const up = upstreamGate(r, i.upstreamStatus); if (up) return up;
  if (i.connected !== true) return fail(r, "NOT_CONNECTED", "NOT_CONNECTED");
  let v; try { v = BigInt(i.value); } catch { return fail(r, "NO_DATA", "INVALID_ANSWER"); }
  if (v <= 0n) return fail(r, "NO_DATA", "INVALID_ANSWER");
  r.price = scalePrice(v, i.decimals ?? 18);
  return freshness(r, { nowSec: i.nowSec, updatedAtSec: i.timestampSec,
    heartbeatSec: i.heartbeatSec ?? null, tier: i.tier, maxAgeSec: i.maxAgeSec });
}

export const EVALUATORS = { chainlink: evaluateChainlink, pyth: evaluatePyth,
  redstone: evaluateRedStone, api3: evaluateApi3 };

export function evaluateOracle(provider, input = {}) {
  const fn = EVALUATORS[provider];
  if (!fn) return fail(base(String(provider ?? "unknown"), input.purpose),
    "NO_DATA", "UNKNOWN_PROVIDER");
  return fn(input);
}

/** Cross-oracle divergence. An unconnected/stale second source is NOT
 * agreement: returns NO_DATA, never a silent pass. Prices are decimal
 * strings; compare in bps via scaled BigInt (6dp). */
export function crossCheck(primary, secondary, maxDivergenceBps = 100) {
  const out = { ok: true, executed: false, status: "NO_DATA", usable: false,
    reason: null, divergenceBps: null };
  if (!primary?.usable || primary.price === null)
    return { ...out, reason: "PRIMARY_NOT_USABLE" };
  if (!secondary?.usable || secondary.price === null)
    return { ...out, reason: "SECONDARY_NOT_USABLE_NOT_AGREEMENT" };
  const toScaled = (s) => { const [w, f = ""] = String(s).split(".");
    return BigInt(w) * 1000000n + BigInt((f + "000000").slice(0, 6)); };
  const a = toScaled(primary.price), b = toScaled(secondary.price);
  if (a <= 0n || b <= 0n) return { ...out, reason: "INVALID_ANSWER" };
  const diff = a > b ? a - b : b - a;
  out.divergenceBps = Number((diff * 10000n) / a);
  if (out.divergenceBps > maxDivergenceBps)
    return { ...out, reason: "ORACLE_DIVERGENCE" };
  return { ...out, status: "LIVE", usable: true };
}

/** Cache rule: age recomputed at serve time; a cached LIVE crossing
 * maxAge downgrades to STALE and withholds price (non-DISPLAY). */
export function serveCached(cached, nowSec) {
  if (!cached || !isInt(nowSec) || !isInt(cached.updatedAtSec))
    return fail(base(cached?.provider ?? "unknown", cached?.purpose),
      "NO_DATA", "CACHE_INVALID");
  const ageSec = nowSec - cached.updatedAtSec;
  const r = { ...cached, ageSec, executed: false };
  if (cached.status === "LIVE" && isInt(cached.maxAgeAppliedSec) &&
      ageSec > cached.maxAgeAppliedSec) {
    return fail(r, "STALE", "AGE_EXCEEDS_MAX", { price: cached.price });
  }
  return r;
}

/** Gateway oracle.freshness: evaluates a caller-supplied snapshot.
 * Source is CLIENT_SUPPLIED_UNVERIFIED: usable is ALWAYS false and
 * status never LIVE at top level, so a fixture can never masquerade
 * as a server-measured oracle read or unlock paper/execution.
 * Pyth/RedStone/API3 connected is forced false (server truth:
 * NOT_CONNECTED) regardless of caller claims. No network/secrets. */
const ORACLE_PAYLOAD_KEYS = new Set(["provider","purpose","tier","nowSec","maxAgeSec",
  "roundId","answer","startedAt","updatedAt","answeredInRound","decimals",
  "expectedDecimals","description","expectedDescription","heartbeatSec",
  "minAnswer","maxAnswer","sequencer","quorum","price","conf","expo",
  "publishTime","value","timestampMs","timestampSec","uniqueSigners","minSigners"]);
export function handleOracleFreshness(payload) {
  const bad = !payload || typeof payload !== "object" || Array.isArray(payload)
    ? "payload" : Object.keys(payload).find((k) => !ORACLE_PAYLOAD_KEYS.has(k));
  if (bad) return { ok: false, executed: false, usable: false,
    truth: "NO_DATA", reason: "INVALID_REQUEST", field: String(bad) };
  const input = { ...payload, connected: false, upstreamStatus: undefined,
    nowSec: isInt(payload.nowSec) ? payload.nowSec : Math.floor(Date.now() / 1000) };
  const ev = evaluateOracle(payload.provider, input);
  return { ok: true, executed: false, usable: false,
    truth: ev.status === "NOT_CONNECTED" ? "NOT_CONNECTED" : "UNVERIFIED_EVALUATION",
    source: "CLIENT_SUPPLIED_UNVERIFIED",
    note: "Freshness math only; not a server oracle read. Paper/execution stay blocked until a server-fetched dated read is usable.",
    evaluation: { ...ev, usable: false } };
}
