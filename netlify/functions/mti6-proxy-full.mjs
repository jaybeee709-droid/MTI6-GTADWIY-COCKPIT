// MTI6 gateway FULL gaps — Slice B/C (lane03, 2026-12-18).
// Pure, server-only, no env/network/secrets. Drop-in beside
// mti6-proxy-guard.mjs / mti6-proxy-meters.mjs at integration time.
// Guard stays OBSERVE (Daniel ruling): this module measures and
// derives truth labels; it denies nothing, enforces no auth, and
// can never mint FULL_ENFORCED while guard/auth are observe/off.
// Flash/trade untouched. Cost is null=UNMEASURED, never 0.

export const FULL_TRUTHS = ["FULL_OBSERVE", "FULL_ENFORCED", "NOT_FULL"];

// Provider credit shape. perCall null = weight UNMEASURED (endpoint
// credits / tokens / audio-seconds must be reported by the handler).
// Only weights documented in b5cad79 code are claimed: Alpha 1/req
// (25/day), SerpApi 1/search (250/mo, parked). CMC/CoinGecko are
// monthly provider credits with per-endpoint weights not in code,
// so null. Everything else is an internal call-count unit, labeled
// as such — never presented as a provider credit.
export const PROVIDER_CREDIT = {
  alphavantage: { kind: "provider-credit", perCall: 1, window: "day" },
  serpapi: { kind: "provider-credit", perCall: 1, window: "month" },
  coinmarketcap: { kind: "provider-credit", perCall: null, window: "month" },
  coingecko: { kind: "provider-credit", perCall: null, window: "month" },
  dexpaprika: { kind: "call-count", perCall: 1, window: "30d" },
  groq: { kind: "tokens", perCall: null, window: "day" },
  star: { kind: "tokens", perCall: null, window: "day" },
  nvidia: { kind: "tokens", perCall: null, window: "day" },
  assemblyai: { kind: "audio-seconds", perCall: null, window: "month" },
};
const creditShape = (p) => PROVIDER_CREDIT[p] || { kind: "call-count", perCall: 1, window: "day" };

export function windowKey(provider, now = Date.now()) {
  const iso = new Date(now).toISOString();
  return creditShape(provider).window === "month" ? iso.slice(0, 7) : iso.slice(0, 10);
}

/** Outcome classification from the dispatch envelope. Zero-credit
 *  outcomes (no upstream burn) are explicit, fixing Slice-A's
 *  remaining gap: guard counted attempts pre-dispatch as credits. */
export function classifyOutcome({ http = null, errorCode = null, cacheHit = false,
  upstreamAttempted = null } = {}) {
  if (cacheHit) return { outcome: "CACHE_HIT", creditsEligible: false, upstreamAttempted: false };
  // NOT_CONNECTED (configured but unreachable/unproven) is a
  // different truth from NOT_CONFIGURED (env absent): keep them
  // distinct in meters instead of collapsing both to one label.
  if (errorCode === "NOT_CONFIGURED")
    return { outcome: "NOT_CONFIGURED", creditsEligible: false, upstreamAttempted: false };
  if (errorCode === "NOT_CONNECTED")
    return { outcome: "NOT_CONNECTED", creditsEligible: false, upstreamAttempted: upstreamAttempted === true };
  if (errorCode === "INVALID_REQUEST" || errorCode === "INVALID_JSON" ||
      errorCode === "MISSING_ACTION" || errorCode === "UNSUPPORTED_ACTION" ||
      (http === 400 && upstreamAttempted !== true))
    return { outcome: "INVALID", creditsEligible: false, upstreamAttempted: false };
  if (http === 429 || errorCode === "RATE_LIMITED")
    return { outcome: "RATE_LIMITED", creditsEligible: true, upstreamAttempted: true };
  if (errorCode === "NO_DATA")
    return { outcome: "NO_DATA", creditsEligible: upstreamAttempted === true, upstreamAttempted: upstreamAttempted === true };
  if (Number.isFinite(http) && http >= 200 && http < 300 && !errorCode)
    return { outcome: "OK", creditsEligible: upstreamAttempted !== false, upstreamAttempted: upstreamAttempted !== false };
  return { outcome: "UPSTREAM_ERROR", creditsEligible: upstreamAttempted !== false, upstreamAttempted: upstreamAttempted !== false };
}

/** Credits for one outcome event. Returns {credits, known, unit}.
 *  credits null + known:false = UNMEASURED, never silently 1. */
export function creditFor({ provider, outcome, creditsEligible, usageTokens = null,
  audioSeconds = null, handlerCredits = null } = {}) {
  const shape = creditShape(provider);
  if (!creditsEligible || outcome === "CACHE_HIT" || outcome === "NOT_CONFIGURED" || outcome === "INVALID")
    return { credits: 0, known: true, unit: shape.kind, costUsd: null };
  if (Number.isFinite(handlerCredits))
    return { credits: handlerCredits, known: true, unit: shape.kind, costUsd: null };
  if (shape.kind === "tokens" && Number.isFinite(usageTokens))
    return { credits: usageTokens, known: true, unit: "tokens", costUsd: null };
  if (shape.kind === "audio-seconds" && Number.isFinite(audioSeconds))
    return { credits: audioSeconds, known: true, unit: "audio-seconds", costUsd: null };
  if (Number.isFinite(shape.perCall))
    return { credits: shape.perCall, known: true, unit: shape.kind, costUsd: null };
  return { credits: null, known: false, unit: shape.kind, costUsd: null };
}

const HEALTH_MAX = 50;
const clean = (v, max = 64) => (typeof v === "string" && v ? v.slice(0, max) : null);

/** Outcome meter with durable per-instance shards (Slice B).
 *  Blobs has no atomic increment, so each warm instance owns one
 *  shard key meters/v1/<day>/<instanceId>; readers sum shards.
 *  Store adapter: {get(key)->obj|null, set(key,obj), list(prefix)->keys[]}
 *  (Netlify Blobs wrapped at integration; fake in tests).
 *  Fail-open: store errors never throw into dispatch (observe). */
export function createOutcomeMeter({ instanceId = "instance", store = null, flushEvery = 20 } = {}) {
  const safeInstance = String(instanceId).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 48) || "instance";
  let pending = 0, flushed = 0, flushedToday = 0, storeError = null, day = null;
  let agg = null; // {providers:{}, health:[], auth:{}}
  // Lane01 fd38262: unflushed previous-day agg is queued, never dropped
  // on rollover; flushedToday resets so yesterday's flush cannot make
  // today look durable. flushInFlight dedupes concurrent flushes.
  const rolloverQueue = []; let flushInFlight = null;
  const fresh = () => ({ providers: {}, health: [],
    auth: { present: 0, absent: 0, wouldDeny: 0, byTier: {} } });
  agg = fresh();
  function ensureDay(now) {
    const d = new Date(now).toISOString().slice(0, 10);
    if (day && d !== day) {
      if (pending > 0) rolloverQueue.push({ day, agg, pending });
      agg = fresh(); pending = 0; flushedToday = 0;
    }
    day = d; return d;
  }
  const pendingTotal = () => pending + rolloverQueue.reduce((n, q) => n + q.pending, 0);

  function record(ev = {}) {
    const now = Number.isFinite(ev.now) ? ev.now : Date.now();
    ensureDay(now);
    const provider = clean(ev.provider) || "unmapped";
    const c = classifyOutcome(ev);
    const cr = creditFor({ provider, outcome: c.outcome, creditsEligible: c.creditsEligible,
      usageTokens: ev.usageTokens, audioSeconds: ev.audioSeconds, handlerCredits: ev.handlerCredits });
    const p = agg.providers[provider] ||= { attempts: 0, outcomes: {}, creditsKnown: 0,
      creditsUnmeasured: 0, creditUnit: cr.unit, window: creditShape(provider).window,
      windowKey: windowKey(provider, now), cacheHits: 0, failoverLegs: {},
      latencyMsTotal: 0, latencySamples: 0, latencyMsMax: null, lastOkAt: null, lastCacheHitAt: null, lastErrorAt: null };
    p.attempts++;
    p.outcomes[c.outcome] = (p.outcomes[c.outcome] || 0) + 1;
    if (c.outcome === "CACHE_HIT") p.cacheHits++;
    if (cr.known) p.creditsKnown += cr.credits; else p.creditsUnmeasured++;
    const leg = clean(ev.failoverLeg);
    if (leg) p.failoverLegs[leg] = (p.failoverLegs[leg] || 0) + 1;
    if (Number.isFinite(ev.latencyMs)) {
      const ms = Math.max(0, Math.round(ev.latencyMs));
      p.latencyMsTotal += ms; p.latencySamples++;
      p.latencyMsMax = p.latencyMsMax === null ? ms : Math.max(p.latencyMsMax, ms);
    }
    const at = new Date(now).toISOString();
    // Lane11: cache serve is NOT a live upstream OK (was minting
    // LIVE/FULL evidence); client INVALID/NOT_CONFIGURED is not a
    // provider error either. Separate timestamps, honestly.
    if (c.outcome === "OK") p.lastOkAt = at;
    else if (c.outcome === "CACHE_HIT") p.lastCacheHitAt = at;
    else if (["RATE_LIMITED", "UPSTREAM_ERROR", "NO_DATA"].includes(c.outcome)) p.lastErrorAt = at;
    // Whitelist only — ip/token/payload can never enter a shard.
    agg.health.push({ at, action: clean(ev.action) || "unknown", provider,
      outcome: c.outcome, http: Number.isFinite(ev.http) ? ev.http : null,
      errorCode: clean(ev.errorCode), latencyMs: Number.isFinite(ev.latencyMs) ? Math.max(0, Math.round(ev.latencyMs)) : null,
      cacheHit: c.outcome === "CACHE_HIT", failoverLeg: leg,
      decision: clean(ev.decision) || "UNKNOWN", mode: clean(ev.mode) || "observe" });
    if (agg.health.length > HEALTH_MAX) agg.health.splice(0, agg.health.length - HEALTH_MAX);
    pending++;
    return { outcome: c.outcome, credits: cr.credits, creditKnown: cr.known, pendingUnflushed: pendingTotal() };
  }

  /** Auth-observe audit: presence + would-deny only, never a token. */
  function recordAuthObserve({ tier = "keyed", authPresent = false, decision = "ALLOW", now = Date.now() } = {}) {
    ensureDay(Number.isFinite(now) ? now : Date.now());
    const t = clean(tier) || "keyed";
    agg.auth[authPresent ? "present" : "absent"]++;
    if (String(decision).startsWith("OBSERVE_WOULD_DENY")) agg.auth.wouldDeny++;
    const row = agg.auth.byTier[t] ||= { present: 0, absent: 0, wouldDeny: 0 };
    row[authPresent ? "present" : "absent"]++;
    if (String(decision).startsWith("OBSERVE_WOULD_DENY")) row.wouldDeny++;
    pending++;
    return { ...agg.auth, authEnforced: false, truth: "AUTH_OBSERVE_ONLY_NOT_ENFORCED" };
  }

  const shardKey = (d = day) => `meters/v1/${d}/${safeInstance}`;
  async function flush() {
    if (!store) { storeError = "STORE_NOT_CONNECTED"; return status(); }
    if (flushInFlight) return flushInFlight;
    flushInFlight = (async () => {
      try {
        while (rolloverQueue.length) {
          const q = rolloverQueue[0];
          await store.set(`meters/v1/${q.day}/${safeInstance}`,
            { v: 1, day: q.day, instanceId: safeInstance,
              flushedAt: new Date().toISOString(), ...structuredClone(q.agg) });
          rolloverQueue.shift(); flushed += q.pending;
        }
        if (day && pending > 0) {
          // Snapshot first: records landing during the await stay
          // pending for the next flush instead of being zeroed/lost.
          const snapPending = pending, snapAgg = structuredClone(agg), snapDay = day;
          await store.set(shardKey(snapDay), { v: 1, day: snapDay,
            instanceId: safeInstance, flushedAt: new Date().toISOString(), ...snapAgg });
          flushed += snapPending; flushedToday += snapPending;
          pending = Math.max(0, pending - snapPending);
        }
        storeError = null;
      } catch { storeError = "STORE_UNAVAILABLE"; /* fail-open, keep pending */ }
      return status();
    })();
    try { return await flushInFlight; } finally { flushInFlight = null; }
  }
  const shouldFlush = () => pendingTotal() >= flushEvery;

  function status(now = Date.now()) {
    return {
      truth: storeError === "STORE_UNAVAILABLE" ? "STORE_UNAVAILABLE"
        : storeError === "STORE_NOT_CONNECTED" && flushedToday === 0 ? "STORE_NOT_CONNECTED"
        : flushedToday > 0 && pendingTotal() === 0 ? "DURABLE_OBSERVED"
        : flushedToday > 0 ? "DURABLE_OBSERVED_PARTIAL_PENDING"
        : "OBSERVED_PER_INSTANCE",
      durable: flushedToday > 0 && pendingTotal() === 0,
      pendingUnflushed: pendingTotal(), flushedEvents: flushed, flushedToday,
      storeError, shardKey: day ? shardKey() : null, day,
      providers: agg.providers, authObserve: { ...agg.auth, authEnforced: false,
        truth: "AUTH_OBSERVE_ONLY_NOT_ENFORCED" },
      healthHistory: [...agg.health].reverse(),
      note: "Observe only: denies nothing, auth NOT enforced, circuit not protective until ratecap (separate Daniel tap). Credits null/UNMEASURED where handler weight unknown; costUsd UNMEASURED.",
    };
  }

  /** Sum every instance shard for a day. Store failure = honest
   *  STORE_UNAVAILABLE + local-only rows, never invented totals. */
  async function durableTotals(d = day) {
    if (!store || !d) return { truth: "NOT_CONNECTED", day: d, providers: {}, shards: 0 };
    try {
      const keys = await store.list(`meters/v1/${d}/`);
      const providers = {}; let shards = 0;
      for (const k of keys) {
        const shard = await store.get(k);
        if (!shard || shard.v !== 1) continue;
        shards++;
        for (const [name, p] of Object.entries(shard.providers || {})) {
          const t = providers[name] ||= { attempts: 0, outcomes: {}, creditsKnown: 0,
            creditsUnmeasured: 0, cacheHits: 0, failoverLegs: {},
            creditUnit: p.creditUnit || null, window: p.window || null,
            windowKey: p.windowKey || null, latencyMsTotal: 0, latencySamples: 0,
            latencyMsMax: null, lastOkAt: null, lastCacheHitAt: null, lastErrorAt: null };
          t.attempts += p.attempts || 0; t.creditsKnown += p.creditsKnown || 0;
          t.creditsUnmeasured += p.creditsUnmeasured || 0; t.cacheHits += p.cacheHits || 0;
          t.latencyMsTotal += p.latencyMsTotal || 0; t.latencySamples += p.latencySamples || 0;
          if (Number.isFinite(p.latencyMsMax)) t.latencyMsMax =
            t.latencyMsMax === null ? p.latencyMsMax : Math.max(t.latencyMsMax, p.latencyMsMax);
          if (p.lastOkAt && (!t.lastOkAt || p.lastOkAt > t.lastOkAt)) t.lastOkAt = p.lastOkAt;
          if (p.lastCacheHitAt && (!t.lastCacheHitAt || p.lastCacheHitAt > t.lastCacheHitAt)) t.lastCacheHitAt = p.lastCacheHitAt;
          if (p.lastErrorAt && (!t.lastErrorAt || p.lastErrorAt > t.lastErrorAt)) t.lastErrorAt = p.lastErrorAt;
          for (const [o, n] of Object.entries(p.outcomes || {})) t.outcomes[o] = (t.outcomes[o] || 0) + n;
          for (const [leg, n] of Object.entries(p.failoverLegs || {})) t.failoverLegs[leg] = (t.failoverLegs[leg] || 0) + n;
        }
      }
      return { truth: shards ? "DURABLE_OBSERVED" : "NO_DATA", day: d, providers, shards,
        pendingUnflushed: pendingTotal() };
    } catch { return { truth: "STORE_UNAVAILABLE", day: d, providers: {}, shards: 0, pendingUnflushed: pendingTotal() }; }
  }
  /** Sum shards across the provider credit window (month windows
   *  span day shards; a single-day total under-reports CMC/SerpApi/
   *  AssemblyAI). Day/30d windows return today's shard sum + label. */
  async function durableWindowTotals(provider, now = Date.now()) {
    const shape = creditShape(provider), wk = windowKey(provider, now);
    if (!store) return { truth: "NOT_CONNECTED", provider, window: shape.window, windowKey: wk, totals: null, shards: 0 };
    try {
      const prefix = shape.window === "month" ? `meters/v1/${wk}-` : `meters/v1/${wk}/`;
      const keys = await store.list(prefix);
      let shards = 0, totals = null;
      for (const k of keys) {
        const shard = await store.get(k);
        const p = shard && shard.v === 1 && shard.providers ? shard.providers[provider] : null;
        if (!p) continue; shards++;
        totals ||= { attempts: 0, creditsKnown: 0, creditsUnmeasured: 0, cacheHits: 0 };
        totals.attempts += p.attempts || 0; totals.creditsKnown += p.creditsKnown || 0;
        totals.creditsUnmeasured += p.creditsUnmeasured || 0; totals.cacheHits += p.cacheHits || 0;
      }
      return { truth: shards ? "DURABLE_OBSERVED" : "NO_DATA", provider,
        window: shape.window, windowKey: wk, totals, shards,
        note: shape.window === "30d" ? "30d window: only current day shard summed, rolling 30d UNMEASURED" : null };
    } catch { return { truth: "STORE_UNAVAILABLE", provider, window: shape.window, windowKey: wk, totals: null, shards: 0 }; }
  }
  return { record, recordAuthObserve, flush, shouldFlush, status, durableTotals, durableWindowTotals, shardKey };
}

/** Health summary from outcome rows. Freshness is derived from the
 *  last OK time vs a caller window; stale data is never LIVE. */
export function healthSummary(rows = [], { now = Date.now(), staleAfterMs = null } = {}) {
  const outcomes = {}; let lastOkAt = null, lastCacheHitAt = null, latTotal = 0, latN = 0;
  for (const r of rows) {
    if (r.outcome) outcomes[r.outcome] = (outcomes[r.outcome] || 0) + 1;
    if (r.outcome === "OK" && r.at && (!lastOkAt || r.at > lastOkAt)) lastOkAt = r.at;
    if (r.outcome === "CACHE_HIT" && r.at && (!lastCacheHitAt || r.at > lastCacheHitAt)) lastCacheHitAt = r.at;
    if (Number.isFinite(r.latencyMs)) { latTotal += r.latencyMs; latN++; }
  }
  const ageMs = lastOkAt ? now - Date.parse(lastOkAt) : null;
  return { samples: rows.length, outcomes, lastOkAt, lastCacheHitAt, ageMs,
    latencyMsAvg: latN ? Math.round(latTotal / latN) : null,
    freshness: !lastOkAt ? "NO_DATA"
      : staleAfterMs === null ? "UNMEASURED_WINDOW"
      : ageMs <= staleAfterMs ? "LIVE" : "STALE" };
}

// Known failover chains in b5cad79 (legs only; no keys/URLs).
export const FAILOVER_CHAINS = {
  "star.chat": ["openrouter", "anthropic", "gemini"],
  "sovereign.prices": ["coingecko", "coinmarketcap", "defillama", "coinpaprika", "stale-cache"],
  "solana.balance": ["helius", "solana-public-rpc"],
  "solana.tokenAccounts": ["helius", "solana-public-rpc"],
  "solana.networkStatus": ["helius", "solana-public-rpc"],
  "onchain.nativeBalance": ["alchemy", "etherscan"],
};

/** Run one fake-leg failover scenario. Leg fn returns
 *  {ok:true,stale?:bool} or throws/returns {ok:false,kind}.
 *  Terminal is STALE (labelled cache) or NO_DATA — never invented. */
export async function runFailoverProof(chain, legFns, { now = Date.now() } = {}) {
  const attempts = [];
  for (const leg of chain) {
    const fn = legFns[leg];
    if (!fn) { attempts.push({ leg, result: "NOT_CONFIGURED" }); continue; }
    let kind = null;
    try {
      const r = await fn();
      if (r && r.ok) {
        attempts.push({ leg, result: r.stale ? "STALE" : "OK" });
        return { passed: true, servedBy: leg, terminal: r.stale ? "STALE" : "OK",
          attempts, provenAt: new Date(now).toISOString() };
      }
      kind = (r && r.kind) || "UPSTREAM_ERROR";
    } catch (e) { kind = (e && e.kind) || "TIMEOUT"; }
    attempts.push({ leg, result: kind });
    // 429 HARD STOP (Lane A 2026-12-26): no later UPSTREAM leg is
    // called after RATE_LIMITED. A labelled stale-cache leg
    // (zero burn) may still serve; otherwise terminal is
    // RATE_LIMITED_HARD_STOP, never a rotated live answer.
    if (kind === "RATE_LIMITED") {
      const staleLeg = chain.slice(chain.indexOf(leg) + 1)
        .find((l) => l === "stale-cache" && legFns[l]);
      if (staleLeg) {
        try {
          const r = await legFns[staleLeg]();
          if (r && r.ok) {
            attempts.push({ leg: staleLeg, result: "STALE" });
            return { passed: true, servedBy: staleLeg, terminal: "STALE",
              hardStop: true, attempts, provenAt: new Date(now).toISOString() };
          }
        } catch { /* stale unavailable: hard-stop terminal below */ }
        attempts.push({ leg: staleLeg, result: "NO_DATA" });
      }
      return { passed: true, servedBy: null, terminal: "RATE_LIMITED_HARD_STOP",
        hardStop: true, attempts, provenAt: new Date(now).toISOString() };
    }
  }
  return { passed: true, servedBy: null, terminal: "NO_DATA", attempts,
    provenAt: new Date(now).toISOString() };
}

/** Matrix proof: 5xx/timeout on leg 1 must reach a later leg or
 *  labelled STALE/NO_DATA; 429 on leg 1 must HARD STOP (no later
 *  upstream leg; stale-cache or RATE_LIMITED_HARD_STOP only).
 *  All-fail (5xx) must end NO_DATA. */
export async function proveFailoverMatrix(chain, { now = Date.now() } = {}) {
  if (!Array.isArray(chain) || chain.length < 2)
    return { passed: false, reason: "NO_FAILOVER_SINGLE_LEG", scenarios: [], provenAt: null };
  const scenarios = [];
  for (const kind of ["RATE_LIMITED", "UPSTREAM_5XX", "TIMEOUT"]) {
    const fns = { [chain[0]]: async () => ({ ok: false, kind }),
      [chain[1]]: async () => ({ ok: true }) };
    const r = await runFailoverProof(chain, fns, { now });
    const passed = kind === "RATE_LIMITED"
      ? r.hardStop === true && r.servedBy !== chain[1]
        && (r.terminal === "RATE_LIMITED_HARD_STOP" || r.terminal === "STALE")
        && !r.attempts.some((a) => a.leg === chain[1] && chain[1] !== "stale-cache")
      : r.servedBy === chain[1];
    scenarios.push({ kind, ...r, passed });
  }
  const allFail = {}; for (const leg of chain) allFail[leg] = async () => ({ ok: false, kind: "UPSTREAM_5XX" });
  const tail = await runFailoverProof(chain, allFail, { now });
  scenarios.push({ kind: "ALL_FAIL", ...tail, passed: tail.terminal === "NO_DATA" && tail.servedBy === null });
  const passed = scenarios.every((s) => s.passed);
  return { passed, scenarios, provenAt: passed ? new Date(now).toISOString() : null,
    truth: passed ? "FAILOVER_PROVEN_FAKE_LEGS" : "FAILOVER_UNPROVEN" };
}

/** FULL as derived code, not hand labels (Slice C).
 *  evidence: {configured, liveMeasuredAt, liveFresh, durableMetering,
 *    creditWeightKnown, outcomeHealthSamples, circuitWired,
 *    failoverProofAt | failoverWaiver, guardMode, authEnforced,
 *    ownerVerifierProven} */
const validPastDate = (v, now = Date.now()) => {
  const t = typeof v === "string" ? Date.parse(v) : NaN;
  return Number.isFinite(t) && t <= now + 5 * 60000 ? t : null;
};
export function deriveFull(ev = {}) {
  const now = Number.isFinite(ev.now) ? ev.now : Date.now();
  const gaps = [];
  if (!ev.configured) gaps.push("NOT_CONFIGURED");
  const liveAt = validPastDate(ev.liveMeasuredAt, now);
  if (liveAt === null) gaps.push("LIVE_UNMEASURED");
  else if (Number.isFinite(ev.maxLiveAgeMs)
      ? now - liveAt > ev.maxLiveAgeMs
      : ev.liveFresh !== true)
    gaps.push("LIVE_NOT_FRESH"); // liveFresh flag never overrides a dated age cap
  if (!ev.durableMetering) gaps.push("METERING_NOT_DURABLE");
  if (!ev.creditWeightKnown) gaps.push("CREDIT_WEIGHT_UNMEASURED");
  if (!(ev.outcomeHealthSamples >= 1)) gaps.push("OUTCOME_HEALTH_MISSING");
  if (!ev.circuitWired) gaps.push("CIRCUIT_429_NOT_WIRED");
  const proofAt = validPastDate(ev.failoverProofAt, now);
  const proofMaxAge = Number.isFinite(ev.maxFailoverProofAgeMs) ? ev.maxFailoverProofAgeMs : 7 * 86400000;
  if ((proofAt === null || now - proofAt > proofMaxAge) &&
      ev.failoverWaiver !== "NO_FAILOVER_SINGLE_LEG")
    gaps.push(proofAt === null ? "FAILOVER_UNPROVEN" : "FAILOVER_PROOF_STALE");
  if (ev.sharedMeterAlias === true) gaps.push("SHARED_METER_ALIAS_NOT_INDEPENDENT");
  if (gaps.length) return { level: "NOT_FULL", gaps,
    waiver: ev.failoverWaiver === "NO_FAILOVER_SINGLE_LEG" ? "NO_FAILOVER_SINGLE_LEG" : null };
  const enforced = (ev.guardMode === "ratecap" || ev.guardMode === "enforce") &&
    ev.authEnforced === true && ev.ownerVerifierProven === true;
  return { level: enforced ? "FULL_ENFORCED" : "FULL_OBSERVE", gaps: [],
    waiver: ev.failoverWaiver === "NO_FAILOVER_SINGLE_LEG" ? "NO_FAILOVER_SINGLE_LEG" : null,
    note: enforced ? "Guard+auth enforced with owner verifier proven."
      : "Observe ceiling: metering/health/failover complete, guard+auth not enforced (Daniel ruling)." };
}

export function summarizeFull(rows = []) {
  const out = { total: rows.length, FULL_OBSERVE: 0, FULL_ENFORCED: 0, NOT_FULL: 0, gapCounts: {} };
  for (const r of rows) {
    // Never trust a hand-set level: always re-derive from evidence.
    const d = deriveFull(r.evidence || r);
    out[d.level]++;
    for (const g of d.gaps || []) out.gapCounts[g] = (out.gapCounts[g] || 0) + 1;
  }
  return out;
}

/** Coverage audit vs dispatcher allowlist (73 actions at b5cad79). */
export function auditActionCoverage(actions = [], tiers = {}, providers = {}) {
  const unmappedTier = actions.filter((a) => !(a in tiers));
  const providerless = actions.filter((a) => !(a in providers));
  const burnProviderless = providerless.filter((a) =>
    ["keyed", "inference", "quote", "owner"].includes(tiers[a]));
  return { total: actions.length, unmappedTier, providerless, burnProviderless,
    truth: unmappedTier.length ? "UNMAPPED_ACTIONS_PRESENT" : "ALL_ACTIONS_TIERED" };
}

/** Whitelisted outcome signals from a dispatch envelope body.
 *  Handlers already return cached/provider/lane/usage; the
 *  dispatcher previously dropped them, so cache hits burned
 *  credits and token/audio weights stayed UNMEASURED forever. */
export function extractOutcomeSignals(body) {
  const d = body && typeof body === "object" && body.data && typeof body.data === "object"
    ? body.data : {};
  const cacheState = d.cache && typeof d.cache === "object" ? d.cache.state
    : typeof d.cache === "string" ? d.cache : null;
  // Handlers signal cache three ways: cached:true, cache:{state},
  // cache:"HIT" (OpenAQ/DexPaprika — previously missed, so cache
  // serves burned credits and minted lastOk/LIVE evidence).
  const cacheHit = d.cached === true || cacheState === "FRESH" ||
    cacheState === "STALE_EMERGENCY" || cacheState === "HIT" || cacheState === "STALE";
  const legRaw = typeof d.provider === "string" ? d.provider
    : d.provider && typeof d.provider.name === "string" ? d.provider.name
    : typeof d.servedBy === "string" ? d.servedBy
    : typeof d.lane === "string" ? d.lane : null;
  const usage = d.usage && typeof d.usage === "object" ? d.usage : {};
  const num = (v) => (Number.isFinite(v) && v >= 0 ? v : null);
  return {
    cacheHit,
    failoverLeg: legRaw ? legRaw.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 64) || null : null,
    usageTokens: num(usage.totalTokens) ?? num(usage.total_tokens),
    // AssemblyAI handler returns durationSec (was dropped: audio
    // weight stayed UNMEASURED forever). Cumulative creditsUsedToday/
    // Month are deliberately NOT handlerCredits (not per-call).
    audioSeconds: num(d.audioSeconds) ?? num(d.audio_seconds) ?? num(d.durationSec),
    handlerCredits: num(d.handlerCredits) ?? num(d.creditsUsed),
    upstreamAttempted: typeof d.upstreamAttempted === "boolean" ? d.upstreamAttempted
      : cacheHit ? false
      : Array.isArray(d.attempts) && d.attempts.length ? true
      : d.cached === false ? true : null,
  };
}

/** Per-provider FULL evidence rows from real gateway state.
 *  Fixes fd38262 gateway.status summarizing only finnhubWsRelay.
 *  LIVE evidence = dated OK outcome (lastOkAt, cache excluded) or
 *  caller-supplied dated measure; never configured=>LIVE. */
export function buildFullRows({ providersConfigured = {}, meterStatus = {},
  totals = null, actionProvider = {}, guardMode = "observe",
  failoverProofByAction = {}, liveByProvider = {}, now = Date.now(),
  maxLiveAgeMs = 15 * 60000 } = {}) {
  const local = meterStatus.providers || {};
  const durable = totals && totals.providers ? totals.providers : {};
  const chainActionsByProvider = {};
  for (const [action, provider] of Object.entries(actionProvider))
    if (FAILOVER_CHAINS[action]) (chainActionsByProvider[provider] ||= []).push(action);
  // solana/sovereign/star chains keyed by action; providerless chain
  // actions (sovereign.prices) stay unproven, never waived silently.
  // gateway.status configured names != guard/meter provider names.
  const ALIAS = { helius: "solana", alchemy: "onchain", etherscan: "onchain",
    geoapify: "geo", locationiq: "geo", openstreetmap: "osm",
    anthropic: "star", gemini: "star" };
  const meterCounts = {};
  for (const name of Object.keys(providersConfigured)) {
    const mp = ALIAS[name] || name; meterCounts[mp] = (meterCounts[mp] || 0) + 1;
  }
  return Object.entries(providersConfigured).map(([provider, configured]) => {
    const meterProvider = ALIAS[provider] || provider;
    const row = durable[meterProvider] || local[meterProvider] || null;
    const shape = creditShape(meterProvider);
    // Default call-count 1 is an internal unit, not a known provider
    // credit weight: only an explicit PROVIDER_CREDIT shape (fixed
    // perCall, or handler-measured tokens/audio/credits with zero
    // unmeasured) counts. Was: every default provider "known".
    const explicitShape = PROVIDER_CREDIT[meterProvider] || null;
    const creditWeightKnown = Boolean(explicitShape && (Number.isFinite(explicitShape.perCall) ||
      (row && row.attempts > 0 && row.creditsUnmeasured === 0 && row.creditsKnown > 0)));
    const realSamples = row && row.outcomes && typeof row.outcomes === "object"
      ? ["OK", "RATE_LIMITED", "UPSTREAM_ERROR", "NO_DATA"]
          .reduce((n, k) => n + (row.outcomes[k] || 0), 0)
      : row ? row.attempts || 0 : 0; // legacy rows without outcomes
    const knownGatewayProvider = Object.values(actionProvider).includes(meterProvider);
    const chainActions = chainActionsByProvider[meterProvider] || [];
    const proofAt = chainActions.map((a) => failoverProofByAction[a]).find(Boolean) || null;
    const live = liveByProvider[provider] || {};
    return { provider, evidence: {
      configured: configured === true,
      liveMeasuredAt: live.liveMeasuredAt || (row && row.lastOkAt) || null,
      liveFresh: live.liveFresh, maxLiveAgeMs, now,
      durableMetering: Boolean(totals && totals.truth === "DURABLE_OBSERVED" && durable[meterProvider]),
      creditWeightKnown, creditWeightKind: explicitShape ? explicitShape.kind : "internal-call-count-unmeasured",
      outcomeHealthSamples: realSamples,
      circuitWired: knownGatewayProvider,
      failoverProofAt: proofAt, maxFailoverProofAgeMs: 7 * 86400000,
      // Waiver only for a known single-leg gateway provider; rows
      // with no gateway action (adsb/appLock/flashGate/...) and
      // alias legs sharing another provider's meter cannot mint
      // independent FULL from shared/no evidence.
      failoverWaiver: !chainActions.length && knownGatewayProvider ? "NO_FAILOVER_SINGLE_LEG" : null,
      // Sole alias representative (helius->solana) may mint; duplicate
      // rows sharing one meter (anthropic/gemini, alchemy/etherscan,
      // geoapify/locationiq) may not each mint from the same row.
      sharedMeterAlias: meterProvider !== provider && meterCounts[meterProvider] > 1,
      guardMode, authEnforced: false, ownerVerifierProven: false,
    } };
  });
}
