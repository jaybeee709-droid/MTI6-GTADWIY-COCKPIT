// Run: node --test mti6-proxy-full.test.mjs (no deps, no network, no secrets)
import { test } from "node:test";
import assert from "node:assert/strict";
import { classifyOutcome, creditFor, windowKey, createOutcomeMeter,
  healthSummary, runFailoverProof, proveFailoverMatrix, deriveFull,
  summarizeFull, auditActionCoverage, FAILOVER_CHAINS } from "../netlify/functions/mti6-proxy-full.mjs";

const now = Date.UTC(2026, 11, 18, 12, 0, 0);
const fakeStore = () => { const m = new Map(); return { m,
  get: async (k) => m.get(k) ?? null, set: async (k, v) => { m.set(k, v); },
  list: async (p) => [...m.keys()].filter((k) => k.startsWith(p)) }; };

test("zero-credit outcomes: NOT_CONFIGURED/invalid/cache burn nothing", () => {
  for (const ev of [{ errorCode: "NOT_CONFIGURED" }, { http: 400 }, { cacheHit: true, http: 200 }]) {
    const c = classifyOutcome(ev);
    assert.equal(c.creditsEligible, false, JSON.stringify(ev));
    assert.equal(creditFor({ provider: "alphavantage", ...c }).credits, 0);
  }
  assert.equal(classifyOutcome({ http: 429 }).outcome, "RATE_LIMITED");
  assert.equal(classifyOutcome({ http: 200 }).outcome, "OK");
  assert.equal(classifyOutcome({ errorCode: "NO_DATA", upstreamAttempted: true }).creditsEligible, true);
});

test("credit weights: known 1, monthly/token/audio UNMEASURED until handler reports", () => {
  assert.equal(creditFor({ provider: "alphavantage", outcome: "OK", creditsEligible: true }).credits, 1);
  const cmc = creditFor({ provider: "coinmarketcap", outcome: "OK", creditsEligible: true });
  assert.equal(cmc.credits, null); assert.equal(cmc.known, false); assert.equal(cmc.costUsd, null);
  assert.equal(creditFor({ provider: "coinmarketcap", outcome: "OK", creditsEligible: true, handlerCredits: 3 }).credits, 3);
  assert.equal(creditFor({ provider: "groq", outcome: "OK", creditsEligible: true }).known, false);
  assert.equal(creditFor({ provider: "groq", outcome: "OK", creditsEligible: true, usageTokens: 42 }).credits, 42);
  assert.equal(creditFor({ provider: "assemblyai", outcome: "OK", creditsEligible: true, audioSeconds: 9 }).credits, 9);
  assert.equal(windowKey("coinmarketcap", now), "2026-12");
  assert.equal(windowKey("alphavantage", now), "2026-12-18");
  assert.notEqual(windowKey("serpapi", Date.UTC(2027, 0, 1)), windowKey("serpapi", now)); // month rollover
});

test("durable shards: flush, sum across instances, pending truth", async () => {
  const store = fakeStore();
  const a = createOutcomeMeter({ instanceId: "a1", store, flushEvery: 2 });
  const b = createOutcomeMeter({ instanceId: "b2", store });
  a.record({ now, action: "alphavantage.quote", provider: "alphavantage", http: 200, latencyMs: 10 });
  assert.equal(a.status().truth, "OBSERVED_PER_INSTANCE");
  assert.equal(a.shouldFlush(), false);
  a.record({ now, action: "alphavantage.quote", provider: "alphavantage", http: 429, errorCode: "RATE_LIMITED" });
  assert.equal(a.shouldFlush(), true);
  await a.flush();
  assert.equal(a.status().truth, "DURABLE_OBSERVED");
  assert.equal(a.status().pendingUnflushed, 0);
  b.record({ now, action: "cmc.quotesLatest", provider: "coinmarketcap", http: 200 });
  b.record({ now, action: "osm.geocode", provider: "osm", http: 200, cacheHit: true });
  await b.flush();
  const totals = await a.durableTotals("2026-12-18");
  assert.equal(totals.truth, "DURABLE_OBSERVED"); assert.equal(totals.shards, 2);
  assert.equal(totals.providers.alphavantage.attempts, 2);
  assert.equal(totals.providers.alphavantage.creditsKnown, 2);
  assert.equal(totals.providers.coinmarketcap.creditsUnmeasured, 1);
  assert.equal(totals.providers.osm.cacheHits, 1);
  assert.equal(totals.providers.osm.creditsKnown, 0);
});

test("store failure fails open, labels STORE_UNAVAILABLE, keeps pending", async () => {
  const bad = { get: async () => { throw new Error("x"); },
    set: async () => { throw new Error("x"); }, list: async () => { throw new Error("x"); } };
  const m = createOutcomeMeter({ instanceId: "x", store: bad });
  m.record({ now, action: "groq.chat", provider: "groq", http: 200, usageTokens: 5 });
  const st = await m.flush(); // must not throw into dispatch
  assert.equal(st.truth, "STORE_UNAVAILABLE"); assert.equal(st.pendingUnflushed, 1);
  assert.equal((await m.durableTotals("2026-12-18")).truth, "STORE_UNAVAILABLE");
  const noStore = createOutcomeMeter({ instanceId: "y" });
  noStore.record({ now, action: "gateway.ping", provider: null, http: 200 });
  assert.equal((await noStore.flush()).storeError, "STORE_NOT_CONNECTED");
  assert.equal((await noStore.durableTotals()).truth, "NOT_CONNECTED");
});

test("shard/health whitelist: ip/token/payload never persisted", async () => {
  const store = fakeStore();
  const m = createOutcomeMeter({ instanceId: "s", store });
  m.record({ now, action: "star.chat", provider: "star", http: 200, usageTokens: 7,
    failoverLeg: "anthropic", ip: "1.2.3.4", ipHash: "abc", token: "SECRET", payload: { q: 1 } });
  await m.flush();
  const raw = JSON.stringify([...store.m.values()]);
  for (const bad of ["1.2.3.4", "SECRET", "ipHash", "payload"]) assert.ok(!raw.includes(bad), bad);
  assert.equal(m.status().providers.star.failoverLegs.anthropic, 1);
});

test("auth-observe counts presence/would-deny, never enforced", () => {
  const m = createOutcomeMeter({ instanceId: "auth" });
  m.recordAuthObserve({ tier: "inference", authPresent: false, decision: "OBSERVE_WOULD_DENY:DENY_UNAUTHENTICATED_BURN_TIER" });
  m.recordAuthObserve({ tier: "keyed", authPresent: true, decision: "ALLOW" });
  const a = m.status().authObserve;
  assert.equal(a.present, 1); assert.equal(a.absent, 1); assert.equal(a.wouldDeny, 1);
  assert.equal(a.authEnforced, false);
  assert.equal(a.truth, "AUTH_OBSERVE_ONLY_NOT_ENFORCED");
});

test("health freshness: LIVE only inside window, else STALE/NO_DATA", () => {
  const rows = [{ outcome: "OK", at: new Date(now).toISOString(), latencyMs: 20 },
    { outcome: "RATE_LIMITED", at: new Date(now).toISOString(), latencyMs: 40 }];
  assert.equal(healthSummary(rows, { now: now + 1000, staleAfterMs: 5000 }).freshness, "LIVE");
  assert.equal(healthSummary(rows, { now: now + 60000, staleAfterMs: 5000 }).freshness, "STALE");
  assert.equal(healthSummary([], { now, staleAfterMs: 5000 }).freshness, "NO_DATA");
  assert.equal(healthSummary(rows, { now }).freshness, "UNMEASURED_WINDOW");
  assert.equal(healthSummary(rows, { now }).latencyMsAvg, 30);
});

test("failover matrix: 429/5xx/timeout reach next leg, all-fail NO_DATA", async () => {
  for (const chain of Object.values(FAILOVER_CHAINS)) {
    const proof = await proveFailoverMatrix(chain, { now });
    assert.equal(proof.passed, true, chain.join(">"));
    assert.equal(proof.truth, "FAILOVER_PROVEN_FAKE_LEGS");
    assert.ok(proof.provenAt);
  }
  const stale = await runFailoverProof(["a", "stale-cache"],
    { a: async () => ({ ok: false, kind: "RATE_LIMITED" }), "stale-cache": async () => ({ ok: true, stale: true }) }, { now });
  assert.equal(stale.terminal, "STALE"); // labelled, never LIVE
  const single = await proveFailoverMatrix(["only"], { now });
  assert.equal(single.passed, false); assert.equal(single.reason, "NO_FAILOVER_SINGLE_LEG");
});

const fullEvidence = { configured: true, liveMeasuredAt: "2026-12-18T12:00:00Z",
  liveFresh: true, durableMetering: true, creditWeightKnown: true,
  outcomeHealthSamples: 3, circuitWired: true, failoverProofAt: "2026-12-18T12:00:00Z",
  guardMode: "observe", authEnforced: false, ownerVerifierProven: false };

test("FULL derivation: observe ceiling, enforced needs guard+auth+verifier", () => {
  assert.equal(deriveFull(fullEvidence).level, "FULL_OBSERVE");
  assert.equal(deriveFull({ ...fullEvidence, guardMode: "enforce", authEnforced: true, ownerVerifierProven: true }).level, "FULL_ENFORCED");
  // Enforce flag alone (today's lockout trap) can never mint FULL_ENFORCED.
  assert.equal(deriveFull({ ...fullEvidence, guardMode: "enforce" }).level, "FULL_OBSERVE");
  assert.equal(deriveFull({ ...fullEvidence, failoverProofAt: null, failoverWaiver: "NO_FAILOVER_SINGLE_LEG" }).level, "FULL_OBSERVE");
});

test("FULL gaps are explicit; b5cad79-shaped evidence stays NOT_FULL", () => {
  // Today: configured+live for some, but metering per-instance,
  // credit weights unmeasured, failover unproven -> FULL 0 honestly.
  const today = deriveFull({ configured: true, liveMeasuredAt: "2026-12-18T12:00:00Z",
    liveFresh: true, durableMetering: false, creditWeightKnown: false,
    outcomeHealthSamples: 1, circuitWired: true, guardMode: "observe" });
  assert.equal(today.level, "NOT_FULL");
  assert.deepEqual(today.gaps, ["METERING_NOT_DURABLE", "CREDIT_WEIGHT_UNMEASURED", "FAILOVER_UNPROVEN"]);
  assert.ok(deriveFull({}).gaps.includes("NOT_CONFIGURED"));
  const s = summarizeFull([fullEvidence, {}, { ...fullEvidence, guardMode: "ratecap", authEnforced: true, ownerVerifierProven: true }]);
  assert.deepEqual([s.FULL_OBSERVE, s.FULL_ENFORCED, s.NOT_FULL], [1, 1, 1]);
  assert.ok(s.gapCounts.NOT_CONFIGURED >= 1);
});

test("action coverage audit flags unmapped + providerless burn", () => {
  const r = auditActionCoverage(["a.x", "b.y", "c.z"],
    { "a.x": "keyed", "b.y": "owner" }, { "a.x": "p1" });
  assert.deepEqual(r.unmappedTier, ["c.z"]);
  assert.deepEqual(r.burnProviderless, ["b.y"]);
  assert.equal(auditActionCoverage(["a.x"], { "a.x": "status" }, {}).truth, "ALL_ACTIONS_TIERED");
});
