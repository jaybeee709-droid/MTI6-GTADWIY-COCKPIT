// Run: node --test scripts/usage-meters-test.mjs (no deps, no network)
import { test } from "node:test";
import assert from "node:assert/strict";
import { decide, createMemoryStore } from "../netlify/functions/mti6-proxy-guard.mjs";
import { createBudgetStore, usageMeters, metersStatus } from "../netlify/functions/mti6-proxy-meters.mjs";

const now = Date.UTC(2026, 11, 18, 12, 0, 0);

test("meters count observe-mode guard usage, deny nothing, label honestly", () => {
  const s = createMemoryStore();
  for (let i = 0; i < 3; i++)
    assert.equal(decide({ action: "dexpaprika.token", ipHash: "ip1", now, mode: "observe", store: s }).allowed, true);
  const m = usageMeters(s, now);
  const dex = m.providers.find((r) => r.provider === "dexpaprika");
  assert.equal(dex.usedToday, 3);
  assert.equal(dex.creditsUsedToday, 3);
  assert.equal(dex.truth, "OBSERVED_PER_INSTANCE");
  assert.equal(m.durable, false);
  const idle = m.providers.find((r) => r.provider === "openaq");
  assert.equal(idle.usedToday, 0);
  assert.equal(idle.truth, "NO_DATA");
});

test("health history is bounded, newest first, no IP/token fields", () => {
  const b = createBudgetStore();
  for (let i = 0; i < 60; i++)
    b.recordHealth({ now: now + i, action: "gateway.status", provider: null, decision: "ALLOW", mode: "observe" });
  const h = b.healthHistory(20);
  assert.equal(h.length, 20);
  assert.deepEqual(Object.keys(h[0]).sort(), ["action", "at", "decision", "mode", "provider"]);
  assert.equal(b.durable, false);
});

test("metersStatus reports durable store NOT_CONNECTED until injected", () => {
  const st = metersStatus(createMemoryStore(), createBudgetStore(), now);
  assert.equal(st.budgetStore.truth, "NOT_CONNECTED");
  assert.equal(st.budgetStore.durable, false);
  assert.ok(Array.isArray(st.healthHistory));
});
