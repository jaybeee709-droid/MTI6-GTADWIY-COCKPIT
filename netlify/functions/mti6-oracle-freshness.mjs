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
 * Lane10 (fd38262) fail-closed hardening: malformed BigInt fields, missing
 * Pyth confidence / execution quorum / snapshot fields, unknown tier,
 * invalid caps, prototype provider names, DISPLAY cross-checks, and
 * cap-less/future cached LIVE all fail closed (never throw, never LIVE).
 * Pyth 401 stays parked NOT_CONNECTED: no network/retry in this module.
 * Retry lane10 (7a669b3): PAPER Chainlink now needs the same quorum>=2 +
 * complete snapshot as EXECUTION_CHECK (wave3-lane01 gap 2); heartbeat
 * capped at 24h so DISPLAY cannot be loosened to age-eons LIVE;
 * crossCheck needs two DISTINCT known providers and a cap that can only
 * tighten (<=100bps); serveCached validates price/provider/cap-by-purpose;
 * gateway ignores caller nowSec (server clock only, no time-travel LIVE).
 */

export const PURPOSES = ["DISPLAY", "PAPER", "EXECUTION_CHECK"];
/* PROPOSED server caps (sec) by tier; session policy tier table wins. */
export const TIER_MAX_AGE_SEC = { stable: 60, major: 30, mid: 60, longtail: 120 };
export const HEARTBEAT_GRACE_SEC = 300;
export const FUTURE_SKEW_SEC = 30;
export const PYTH_MAX_CONF_BPS = 100; // confidence/price > 1% => unusable
export const MAX_HEARTBEAT_SEC = 86400; // longest real feed heartbeat (24h)
export const MAX_DIVERGENCE_BPS = 100; // cross-check cap may only tighten

const isInt = (v) => typeof v === "number" && Number.isFinite(v) && Number.isInteger(v);

/* Strict integer parse: BigInt() alone accepts "" (=0), "0x10", true-ish
 * coercions and throws on "abc" — all must be a clean null here. */
function parseBigInt(v) {
  if (typeof v === "bigint") return v;
  if (isInt(v)) return BigInt(v);
  if (typeof v === "string" && /^-?\d+$/.test(v)) return BigInt(v);
  return null;
}
/* Ceiling bps so 100.9bps can never truncate down to a passing 100. */
const ceilBps = (num, den) => Number((num * 10000n + den - 1n) / den);

/** Exact decimal string from integer raw value + decimals (no float). */
export function scalePrice(raw, decimals) {
  const v0 = parseBigInt(raw);
  if (v0 === null) return null;
  let v = v0;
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
  if (tier != null && !Object.hasOwn(TIER_MAX_AGE_SEC, tier))
    return fail(r, "NO_DATA", "UNKNOWN_TIER");
  if (maxAgeSec != null && (!isInt(maxAgeSec) || maxAgeSec < 0))
    return fail(r, "NO_DATA", "INVALID_MAX_AGE");
  if (heartbeatSec != null &&
      (!isInt(heartbeatSec) || heartbeatSec <= 0 || heartbeatSec > MAX_HEARTBEAT_SEC))
    return fail(r, "NO_DATA", "INVALID_HEARTBEAT");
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
  if (upstreamStatus != null &&
      (!isInt(upstreamStatus) || upstreamStatus < 100 || upstreamStatus > 599))
    return fail(r, "NO_DATA", "UPSTREAM_STATUS_INVALID");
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
  if (!i || typeof i !== "object") i = {};
  const r = base("chainlink", i.purpose);
  r.roundId = i.roundId != null ? String(i.roundId) : null;
  r.heartbeatSec = i.heartbeatSec ?? null;
  const up = upstreamGate(r, i.upstreamStatus); if (up) return up;
  if (i.sequencer === "DOWN" || i.sequencer === "GRACE")
    return fail(r, "BLOCKED", i.sequencer === "DOWN" ? "SEQUENCER_DOWN" : "SEQUENCER_GRACE");
  if (i.sequencer === "UNVERIFIED" && i.purpose !== "DISPLAY")
    return fail(r, "NO_DATA", "SEQUENCER_UNVERIFIED");
  // Absent sequencer = L1/not-applicable; any other unrecognized value
  // (incl. lowercase "down") is unverified, never silently UP.
  if (i.sequencer != null &&
      !["UP", "NOT_APPLICABLE", "DOWN", "GRACE", "UNVERIFIED"].includes(i.sequencer) &&
      i.purpose !== "DISPLAY")
    return fail(r, "NO_DATA", "SEQUENCER_UNVERIFIED");
  if ((i.expectedDecimals != null && i.decimals !== i.expectedDecimals) ||
      (i.expectedDescription != null && i.description !== i.expectedDescription))
    return fail(r, "BLOCKED", "FEED_IDENTITY_MISMATCH");
  const answer = parseBigInt(i.answer);
  if (answer === null || answer <= 0n) return fail(r, "NO_DATA", "INVALID_ANSWER");
  const minB = i.minAnswer == null ? null : parseBigInt(i.minAnswer);
  const maxB = i.maxAnswer == null ? null : parseBigInt(i.maxAnswer);
  if ((i.minAnswer != null && minB === null) ||
      (i.maxAnswer != null && maxB === null))
    return fail(r, "NO_DATA", "INVALID_ANSWER");
  if ((minB !== null && answer <= minB) || (maxB !== null && answer >= maxB))
    return fail(r, "BLOCKED", "ANSWER_AT_BOUND");
  if (i.startedAt != null && !isInt(i.startedAt))
    return fail(r, "NO_DATA", "INCOMPLETE_OR_FUTURE_ROUND");
  if (i.startedAt === 0)
    return fail(r, "NO_DATA", "INCOMPLETE_OR_FUTURE_ROUND");
  if (isInt(i.startedAt) && isInt(i.updatedAt) && i.startedAt > i.updatedAt)
    return fail(r, "NO_DATA", "INCOMPLETE_OR_FUTURE_ROUND");
  if (i.answeredInRound != null || i.roundId != null) {
    const air = parseBigInt(i.answeredInRound), rid = parseBigInt(i.roundId);
    if (i.answeredInRound != null && i.roundId != null &&
        (air === null || rid === null || air < rid))
      return fail(r, "NO_DATA", "INCOMPLETE_ROUND");
    if ((i.answeredInRound != null && air === null) ||
        (i.roundId != null && rid === null))
      return fail(r, "NO_DATA", "INCOMPLETE_ROUND");
  }
  if (i.purpose === "PAPER" || i.purpose === "EXECUTION_CHECK") {
    // Paper fills and execution checks both need a complete snapshot +
    // proven quorum; absence of proof is not proof (previously PAPER
    // passed LIVE with no quorum, no decimals (silent 8dp guess), or
    // roundId/startedAt 0). DISPLAY alone may show a single source,
    // labeled display-purpose only.
    if (!isInt(i.quorum) || i.quorum < 2)
      return fail(r, "NO_DATA", "RPC_QUORUM_FAIL");
    const rid = parseBigInt(i.roundId), air = parseBigInt(i.answeredInRound);
    if (rid === null || rid <= 0n || air === null || air < rid ||
        !isInt(i.startedAt) || i.startedAt <= 0 || !isInt(i.decimals))
      return fail(r, "NO_DATA", i.purpose === "EXECUTION_CHECK"
        ? "EXECUTION_SNAPSHOT_INCOMPLETE" : "SNAPSHOT_INCOMPLETE");
  }
  r.price = scalePrice(answer, i.decimals ?? 8);
  r.decimals = i.decimals ?? 8;
  return freshness(r, { nowSec: i.nowSec, updatedAtSec: i.updatedAt,
    heartbeatSec: i.heartbeatSec, tier: i.tier, maxAgeSec: i.maxAgeSec });
}

/** Pyth Hermes parsed price: {price,conf,expo,publishTime} (strings/ints).
 * 401 => NOT_CONNECTED (measured). connected must be true to evaluate. */
export function evaluatePyth(i = {}) {
  if (!i || typeof i !== "object") i = {};
  const r = base("pyth", i.purpose);
  const up = upstreamGate(r, i.upstreamStatus); if (up) return up;
  if (i.connected !== true) return fail(r, "NOT_CONNECTED", "NOT_CONNECTED");
  // Missing confidence is unknown risk, not zero confidence.
  if (i.conf == null) return fail(r, "NO_DATA", "CONFIDENCE_MISSING");
  const price = parseBigInt(i.price), conf = parseBigInt(i.conf);
  if (price === null || conf === null || price <= 0n || conf < 0n)
    return fail(r, "NO_DATA", "INVALID_ANSWER");
  if (!isInt(i.expo) || i.expo > 0 || i.expo < -36) return fail(r, "NO_DATA", "INVALID_EXPO");
  const confBps = ceilBps(conf, price);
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
  if (!i || typeof i !== "object") i = {};
  const r = base("redstone", i.purpose);
  const up = upstreamGate(r, i.upstreamStatus); if (up) return up;
  if (i.connected !== true) return fail(r, "NOT_CONNECTED", "NOT_CONNECTED");
  // Caller may only tighten the signer floor, never loosen below 3.
  const minSigners = Math.max(3, isInt(i.minSigners) ? i.minSigners : 3);
  if (!isInt(i.uniqueSigners) || i.uniqueSigners < minSigners)
    return fail(r, "NO_DATA", "INSUFFICIENT_SIGNERS");
  if (typeof i.value !== "string" || !/^\d+(\.\d+)?$/.test(i.value) ||
      !Number.isFinite(Number(i.value)) || Number(i.value) <= 0)
    return fail(r, "NO_DATA", "INVALID_ANSWER");
  if (!isInt(i.timestampMs)) return fail(r, "NO_DATA", "MISSING_TIMESTAMP");
  r.price = i.value;
  return freshness(r, { nowSec: i.nowSec, updatedAtSec: Math.floor(i.timestampMs / 1000),
    heartbeatSec: i.heartbeatSec ?? null, tier: i.tier, maxAgeSec: i.maxAgeSec });
}

/** API3 dAPI read: {value(int256 string, 18dp default),timestampSec}.
 * Unmeasured => NOT_CONNECTED unless connected:true. */
export function evaluateApi3(i = {}) {
  if (!i || typeof i !== "object") i = {};
  const r = base("api3", i.purpose);
  const up = upstreamGate(r, i.upstreamStatus); if (up) return up;
  if (i.connected !== true) return fail(r, "NOT_CONNECTED", "NOT_CONNECTED");
  if (i.expectedDecimals != null && (i.decimals ?? 18) !== i.expectedDecimals)
    return fail(r, "BLOCKED", "FEED_IDENTITY_MISMATCH");
  const v = parseBigInt(i.value);
  if (v === null || v <= 0n) return fail(r, "NO_DATA", "INVALID_ANSWER");
  r.price = scalePrice(v, i.decimals ?? 18);
  return freshness(r, { nowSec: i.nowSec, updatedAtSec: i.timestampSec,
    heartbeatSec: i.heartbeatSec ?? null, tier: i.tier, maxAgeSec: i.maxAgeSec });
}

export const EVALUATORS = { chainlink: evaluateChainlink, pyth: evaluatePyth,
  redstone: evaluateRedStone, api3: evaluateApi3 };

export function evaluateOracle(provider, input = {}) {
  // hasOwn: "__proto__"/"constructor" must not resolve via prototype chain
  // (previously threw / returned the raw input object).
  if (typeof provider !== "string" || !Object.hasOwn(EVALUATORS, provider))
    return fail(base(typeof provider === "string" ? provider : "unknown",
      input?.purpose), "NO_DATA", "UNKNOWN_PROVIDER");
  return EVALUATORS[provider](input ?? {});
}

/** Cross-oracle divergence. An unconnected/stale second source is NOT
 * agreement: returns NO_DATA, never a silent pass. Prices are decimal
 * strings; compare in bps via scaled BigInt (6dp). */
export function crossCheck(primary, secondary, maxDivergenceBps = 100) {
  const out = { ok: true, executed: false, status: "NO_DATA", usable: false,
    reason: null, divergenceBps: null };
  if (typeof maxDivergenceBps !== "number" ||
      !Number.isFinite(maxDivergenceBps) || maxDivergenceBps < 0 ||
      maxDivergenceBps > MAX_DIVERGENCE_BPS)
    return { ...out, reason: "INVALID_DIVERGENCE_CAP" }; // tighten-only
  // Both sides must be same-purpose PAPER/EXECUTION LIVE evaluations with
  // age within their applied cap. A DISPLAY evaluation (heartbeat+grace
  // cap, e.g. 598s old) or a bare {usable:true} object is not agreement
  // for paper/execution.
  const sideOk = (s) => s?.usable === true && s.status === "LIVE" &&
    typeof s.price === "string" && /^\d+(\.\d+)?$/.test(s.price) &&
    isInt(s.ageSec) && isInt(s.maxAgeAppliedSec) &&
    s.ageSec >= -FUTURE_SKEW_SEC && s.ageSec <= s.maxAgeAppliedSec;
  if (!sideOk(primary)) return { ...out, reason: "PRIMARY_NOT_USABLE" };
  if (!sideOk(secondary))
    return { ...out, reason: "SECONDARY_NOT_USABLE_NOT_AGREEMENT" };
  if (primary.purpose !== secondary.purpose ||
      !["PAPER", "EXECUTION_CHECK"].includes(primary.purpose))
    return { ...out, reason: "PURPOSE_MISMATCH" };
  // Agreement means two DISTINCT known providers; the same source
  // agreeing with itself (or an unattributed object) is not agreement.
  if (!Object.hasOwn(EVALUATORS, primary.provider ?? "") ||
      !Object.hasOwn(EVALUATORS, secondary.provider ?? "") ||
      primary.provider === secondary.provider)
    return { ...out, reason: "PROVIDERS_NOT_DISTINCT" };
  const toScaled = (s) => { const [w, f = ""] = String(s).split(".");
    return BigInt(w) * 1000000n + BigInt((f + "000000").slice(0, 6)); };
  const a = toScaled(primary.price), b = toScaled(secondary.price);
  if (a <= 0n || b <= 0n) return { ...out, reason: "INVALID_ANSWER" };
  const diff = a > b ? a - b : b - a;
  out.divergenceBps = diff === 0n ? 0 : ceilBps(diff, a);
  if (out.divergenceBps > maxDivergenceBps)
    return { ...out, reason: "ORACLE_DIVERGENCE" };
  return { ...out, status: "LIVE", usable: true };
}

/** Cache rule: age recomputed at serve time; a cached LIVE crossing
 * maxAge downgrades to STALE and withholds price (non-DISPLAY). */
export function serveCached(cached, nowSec) {
  if (!cached || typeof cached !== "object" || !isInt(nowSec) ||
      !isInt(cached.updatedAtSec) || !PURPOSES.includes(cached.purpose))
    return fail(base(cached?.provider ?? "unknown", cached?.purpose),
      "NO_DATA", "CACHE_INVALID");
  const ageSec = nowSec - cached.updatedAtSec;
  const r = { ...cached, ageSec, executed: false };
  if (ageSec < -FUTURE_SKEW_SEC)
    return fail(r, "NO_DATA", "INCOMPLETE_OR_FUTURE_ROUND", { price: cached.price });
  // Only a complete LIVE/usable entry with an applied cap may serve as
  // LIVE; cap-less or non-LIVE entries never leak a PAPER/EXEC price.
  // Cap ceiling by purpose: PAPER/EXEC caps are tier caps (<=120s);
  // DISPLAY is heartbeat+grace (<=24h+300). A spoofed huge cap or a
  // non-decimal/negative/object price must never serve usable.
  const capCeiling = cached.purpose === "DISPLAY"
    ? MAX_HEARTBEAT_SEC + HEARTBEAT_GRACE_SEC : 120;
  if (cached.status !== "LIVE" || cached.usable !== true ||
      typeof cached.price !== "string" ||
      !/^\d+(\.\d+)?$/.test(cached.price) || Number(cached.price) <= 0 ||
      !Object.hasOwn(EVALUATORS, cached.provider ?? "") ||
      !isInt(cached.maxAgeAppliedSec) || cached.maxAgeAppliedSec < 0 ||
      cached.maxAgeAppliedSec > capCeiling)
    return fail(r, cached.status === "LIVE" ? "NO_DATA" : (cached.status ?? "NO_DATA"),
      cached.status === "LIVE" ? "CACHE_INVALID" : (cached.reason ?? "CACHE_INVALID"),
      { price: cached.price });
  if (ageSec > cached.maxAgeAppliedSec)
    return fail(r, "STALE", "AGE_EXCEEDS_MAX", { price: cached.price });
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
  // Server clock ONLY: a caller-supplied nowSec is accepted in the key
  // allowlist for compatibility but ignored, so an old snapshot can
  // never be time-travelled into a LIVE evaluation status.
  const input = { ...payload, connected: false, upstreamStatus: undefined,
    nowSec: Math.floor(Date.now() / 1000) };
  const ev = evaluateOracle(payload.provider, input);
  return { ok: true, executed: false, usable: false,
    truth: ev.status === "NOT_CONNECTED" ? "NOT_CONNECTED" : "UNVERIFIED_EVALUATION",
    source: "CLIENT_SUPPLIED_UNVERIFIED",
    note: "Freshness math only; not a server oracle read. Paper/execution stay blocked until a server-fetched dated read is usable.",
    evaluation: { ...ev, usable: false } };
}
