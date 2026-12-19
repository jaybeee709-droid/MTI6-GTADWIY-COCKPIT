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
  if (errorCode === "NOT_CONFIGURED" || errorCode === "NOT_CONNECTED")
    return { outcome: "NOT_CONFIGURED", creditsEligible: false, upstreamAttempted: false };
  if (errorCode === "INVALID_REQUEST" || errorCode === "INVALID_JSON" ||
      errorCode === "MISSING_ACTION" || errorCode === "UNSUPPORTED_ACTION" || http === 400)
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
  let pending = 0, flushed = 0, storeError = null, day = null;
  let agg = null; // {providers:{}, health:[], auth:{}}
  const fresh = () => ({ providers: {}, health: [],
    auth: { present: 0, absent: 0, wouldDeny: 0, byTier: {} } });
  agg = fresh();

  function record(ev = {}) {
    const now = Number.isFinite(ev.now) ? ev.now : Date.now();
    const d = new Date(now).toISOString().slice(0, 10);
    if (day && d !== day) { /* day rollover: caller flushes; reset local agg */ agg = fresh(); pending = 0; }
    day = d;
    const provider = clean(ev.provider) || "unmapped";
    const c = classifyOutcome(ev);
    const cr = creditFor({ provider, outcome: c.outcome, creditsEligible: c.creditsEligible,
      usageTokens: ev.usageTokens, audioSeconds: ev.audioSeconds, handlerCredits: ev.handlerCredits });
    const p = agg.providers[provider] ||= { attempts: 0, outcomes: {}, creditsKnown: 0,
      creditsUnmeasured: 0, creditUnit: cr.unit, window: creditShape(provider).window,
      windowKey: windowKey(provider, now), cacheHits: 0, failoverLegs: {},
      latencyMsTotal: 0, latencySamples: 0, latencyMsMax: null, lastOkAt: null, lastErrorAt: null };
    p.attempts++;
    p.outcomes[c.outcome] = (p.outcomes[c.outcome] || 0) + 1;
    if (c.outcome === "CACHE_HIT") p.cacheHits++;
    if (cr.known) p.creditsKnown += cr.credits; else p.creditsUnmeasured++;
    if (clean(ev.failoverLeg)) p.failoverLegs[ev.failoverLeg] = (p.failoverLegs[ev.failoverLeg] || 0) + 1;
    if (Number.isFinite(ev.latencyMs)) {
      const ms = Math.max(0, Math.round(ev.latencyMs));
      p.latencyMsTotal += ms; p.latencySamples++;
      p.latencyMsMax = p.latencyMsMax === null ? ms : Math.max(p.latencyMsMax, ms);
    }
    const at = new Date(now).toISOString();
    if (c.outcome === "OK" || c.outcome === "CACHE_HIT") p.lastOkAt = at; else p.lastErrorAt = at;
    // Whitelist only — ip/token/payload can never enter a shard.
    agg.health.push({ at, action: clean(ev.action) || "unknown", provider,
      outcome: c.outcome, http: Number.isFinite(ev.http) ? ev.http : null,
      errorCode: clean(ev.errorCode), latencyMs: Number.isFinite(ev.latencyMs) ? Math.max(0, Math.round(ev.latencyMs)) : null,
      cacheHit: c.outcome === "CACHE_HIT", failoverLeg: clean(ev.failoverLeg),
      decision: clean(ev.decision) || "UNKNOWN", mode: clean(ev.mode) || "observe" });
    if (agg.health.length > HEALTH_MAX) agg.health.splice(0, agg.health.length - HEALTH_MAX);
    pending++;
    return { outcome: c.outcome, credits: cr.credits, creditKnown: cr.known, pendingUnflushed: pending };
  }

  /** Auth-observe audit: presence + would-deny only, never a token. */
  function recordAuthObserve({ tier = "keyed", authPresent = false, decision = "ALLOW" } = {}) {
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
    if (!day || pending === 0) return status();
    try {
      await store.set(shardKey(), { v: 1, day, instanceId: safeInstance,
        flushedAt: new Date().toISOString(), ...agg });
      flushed += pending; pending = 0; storeError = null;
    } catch { storeError = "STORE_UNAVAILABLE"; /* fail-open, keep pending */ }
    return status();
  }
  const shouldFlush = () => pending >= flushEvery;

  function status(now = Date.now()) {
    return {
      truth: storeError === "STORE_UNAVAILABLE" ? "STORE_UNAVAILABLE"
        : flushed > 0 && pending === 0 ? "DURABLE_OBSERVED"
        : flushed > 0 ? "DURABLE_OBSERVED_PARTIAL_PENDING"
        : "OBSERVED_PER_INSTANCE",
      durable: flushed > 0, pendingUnflushed: pending, flushedEvents: flushed,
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
            creditsUnmeasured: 0, cacheHits: 0, failoverLegs: {} };
          t.attempts += p.attempts || 0; t.creditsKnown += p.creditsKnown || 0;
          t.creditsUnmeasured += p.creditsUnmeasured || 0; t.cacheHits += p.cacheHits || 0;
          for (const [o, n] of Object.entries(p.outcomes || {})) t.outcomes[o] = (t.outcomes[o] || 0) + n;
          for (const [leg, n] of Object.entries(p.failoverLegs || {})) t.failoverLegs[leg] = (t.failoverLegs[leg] || 0) + n;
        }
      }
      return { truth: shards ? "DURABLE_OBSERVED" : "NO_DATA", day: d, providers, shards,
        pendingUnflushed: pending };
    } catch { return { truth: "STORE_UNAVAILABLE", day: d, providers: {}, shards: 0, pendingUnflushed: pending }; }
  }
  return { record, recordAuthObserve, flush, shouldFlush, status, durableTotals, shardKey };
}

/** Health summary from outcome rows. Freshness is derived from the
 *  last OK time vs a caller window; stale data is never LIVE. */
export function healthSummary(rows = [], { now = Date.now(), staleAfterMs = null } = {}) {
  const outcomes = {}; let lastOkAt = null, latTotal = 0, latN = 0;
  for (const r of rows) {
    if (r.outcome) outcomes[r.outcome] = (outcomes[r.outcome] || 0) + 1;
    if ((r.outcome === "OK" || r.outcome === "CACHE_HIT") && r.at && (!lastOkAt || r.at > lastOkAt)) lastOkAt = r.at;
    if (Number.isFinite(r.latencyMs)) { latTotal += r.latencyMs; latN++; }
  }
  const ageMs = lastOkAt ? now - Date.parse(lastOkAt) : null;
  return { samples: rows.length, outcomes, lastOkAt, ageMs,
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
    try {
      const r = await fn();
      if (r && r.ok) {
        attempts.push({ leg, result: r.stale ? "STALE" : "OK" });
        return { passed: true, servedBy: leg, terminal: r.stale ? "STALE" : "OK",
          attempts, provenAt: new Date(now).toISOString() };
      }
      attempts.push({ leg, result: (r && r.kind) || "UPSTREAM_ERROR" });
    } catch (e) { attempts.push({ leg, result: (e && e.kind) || "TIMEOUT" }); }
  }
  return { passed: true, servedBy: null, terminal: "NO_DATA", attempts,
    provenAt: new Date(now).toISOString() };
}

/** Matrix proof: 429, 5xx and timeout on leg 1 must each reach a
 *  later leg or labelled STALE/NO_DATA. All-fail must end NO_DATA. */
export async function proveFailoverMatrix(chain, { now = Date.now() } = {}) {
  if (!Array.isArray(chain) || chain.length < 2)
    return { passed: false, reason: "NO_FAILOVER_SINGLE_LEG", scenarios: [], provenAt: null };
  const scenarios = [];
  for (const kind of ["RATE_LIMITED", "UPSTREAM_5XX", "TIMEOUT"]) {
    const fns = { [chain[0]]: async () => ({ ok: false, kind }),
      [chain[1]]: async () => ({ ok: true }) };
    const r = await runFailoverProof(chain, fns, { now });
    scenarios.push({ kind, ...r, passed: r.servedBy === chain[1] });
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
export function deriveFull(ev = {}) {
  const gaps = [];
  if (!ev.configured) gaps.push("NOT_CONFIGURED");
  if (!ev.liveMeasuredAt) gaps.push("LIVE_UNMEASURED");
  else if (ev.liveFresh !== true) gaps.push("LIVE_NOT_FRESH");
  if (!ev.durableMetering) gaps.push("METERING_NOT_DURABLE");
  if (!ev.creditWeightKnown) gaps.push("CREDIT_WEIGHT_UNMEASURED");
  if (!(ev.outcomeHealthSamples >= 1)) gaps.push("OUTCOME_HEALTH_MISSING");
  if (!ev.circuitWired) gaps.push("CIRCUIT_429_NOT_WIRED");
  if (!ev.failoverProofAt && ev.failoverWaiver !== "NO_FAILOVER_SINGLE_LEG")
    gaps.push("FAILOVER_UNPROVEN");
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
    const d = r.level ? r : deriveFull(r.evidence || r);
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
