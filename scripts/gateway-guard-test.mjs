// Run: node --test scripts/gateway-guard-test.mjs  (no deps, no network)
import { test } from "node:test";
import assert from "node:assert/strict";
import { decide, createMemoryStore, noteUpstream429 } from "../netlify/functions/mti6-proxy-guard.mjs";

const now = Date.UTC(2026, 11, 18, 12, 0, 0);
const base = { ipHash: "ip1", now };

test("off and observe never deny; observe reports would-deny", () => {
  const s = createMemoryStore();
  for (let i = 0; i < 30; i++)
    assert.equal(decide({ ...base, action: "alphavantage.quote", mode: "off", store: s }).allowed, true);
  const s2 = createMemoryStore(); let last;
  for (let i = 0; i < 30; i++)
    last = decide({ ...base, action: "alphavantage.quote", mode: "observe", store: s2 });
  assert.equal(last.allowed, true);
  assert.match(last.decision, /OBSERVE_WOULD_DENY/);
});

test("enforce without verifier degrades to ratecap, never locks Daniel out", () => {
  const s = createMemoryStore();
  const r = decide({ ...base, action: "finnhub.quote", mode: "enforce",
    ownerVerifierConfigured: false, store: s });
  assert.equal(r.allowed, true);
  assert.equal(r.decision, "ENFORCE_UNAVAILABLE_RATECAP");
});

test("enforce with verifier: burn tiers and owner actions need owner; keyless open", () => {
  const s = createMemoryStore();
  const cfg = { mode: "enforce", ownerVerifierConfigured: true, store: s };
  assert.equal(decide({ ...base, action: "groq.chat", ...cfg }).http, 401);
  assert.equal(decide({ ...base, action: "bots.tick", ...cfg }).http, 401);
  assert.equal(decide({ ...base, action: "fx.rates", ...cfg }).allowed, true);
  assert.equal(decide({ ...base, action: "groq.chat", ownerVerified: true, ...cfg }).allowed, true);
});

test("always-allow: ping and appLock never budget-blocked", () => {
  const s = createMemoryStore();
  for (const a of ["gateway.ping", "appLock.status", "appLock.verify"])
    assert.equal(decide({ ...base, action: a, mode: "enforce",
      ownerVerifierConfigured: true, store: s }).allowed, true);
});

test("alpha budget: public stops at 20/day, owner may use reserve to 25, then hard stop", () => {
  const s = createMemoryStore();
  let allowed = 0;
  for (let i = 0; i < 40; i++) {
    const r = decide({ action: "alphavantage.quote", ipHash: "ip" + i,
      now: now + i * 61000, mode: "ratecap", store: s });
    if (r.allowed) allowed++;
  }
  assert.equal(allowed, 20);
  let ownerAllowed = 0;
  for (let i = 0; i < 10; i++) {
    const r = decide({ action: "alphavantage.quote", ipHash: "owner",
      ownerVerified: true, now: now + 3600000 + i * 61000, mode: "ratecap", store: s });
    if (r.allowed) ownerAllowed++;
  }
  assert.equal(ownerAllowed, 5);
});

test("per-IP rate cap on inference; owner bypasses", () => {
  const s = createMemoryStore(); let denied = 0;
  for (let i = 0; i < 8; i++)
    if (!decide({ ...base, action: "groq.chat", mode: "ratecap", store: s }).allowed) denied++;
  assert.ok(denied >= 1);
  assert.equal(decide({ ...base, action: "groq.chat", ownerVerified: true,
    mode: "ratecap", store: s }).allowed, true);
});

test("serpapi parked budget 0 denies in ratecap", () => {
  const s = createMemoryStore();
  const r = decide({ ...base, action: "serpapi.search", mode: "ratecap", store: s });
  assert.equal(r.allowed, false); assert.equal(r.code, "QUOTA_EXHAUSTED");
});

test("upstream 429 opens circuit with Retry-After, labels STALE, no retry", () => {
  const s = createMemoryStore();
  const n = noteUpstream429(s, "coinmarketcap", 120, now);
  assert.equal(n.label, "STALE"); assert.equal(n.circuitOpenSec, 120);
  const r = decide({ ...base, action: "cmc.quotesLatest", mode: "ratecap", store: s });
  assert.equal(r.allowed, false); assert.equal(r.http, 429); assert.equal(r.retryAfterSec, 120);
});

test("quota alerts fire once per threshold per day", () => {
  const s = createMemoryStore(); const seen = [];
  for (let i = 0; i < 25; i++) {
    const r = decide({ action: "alphavantage.quote", ipHash: "ip" + i,
      now: now + i * 61000, mode: "ratecap", store: s });
    seen.push(...r.alerts.map((a) => a.threshold));
  }
  assert.deepEqual(seen, [0.5, 0.75, 0.9, 1.0]);
});

test("bad mode value falls back to observe (never enforce by typo)", () => {
  const s = createMemoryStore();
  const r = decide({ ...base, action: "groq.chat", mode: "ENFORCE!!", store: s });
  assert.equal(r.allowed, true);
});
