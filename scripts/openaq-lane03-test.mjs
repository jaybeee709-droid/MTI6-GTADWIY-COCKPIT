// Lane03 OpenAQ seam/quota/attribution — offline, fake fetch, no real key.
// Run: node --test scripts/openaq-lane03-test.mjs
// Truth: NOT_CONNECTED until Daniel password tap + key in Netlify
// Deploy Previews + one dated live call. Guard OBSERVE, flash HALTED.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { handleOpenAqLocations } from "../netlify/functions/mti6-proxy-freequeue.mjs";
import { PROVIDER_BUDGETS, ACTION_TIERS, ACTION_PROVIDER, createMemoryStore, decide, noteUpstream429 }
  from "../netlify/functions/mti6-proxy-guard.mjs";

const KEY = "test-placeholder-not-a-key";
const jsonRes = (status, body, headers = {}) => ({
  ok: status >= 200 && status < 300, status,
  headers: { get: (k) => headers[k.toLowerCase()] ?? null },
  json: async () => body,
});
const station = { meta: { found: 7 }, results: [{
  id: 1, name: "Station", locality: "NYC", country: { code: "US" },
  provider: { name: "Provider A" }, owner: { name: "Owner B" },
  licenses: [{ name: "CC BY 4.0", attribution: { name: "Owner B" },
    commercialUseAllowed: true, attributionRequired: true }],
  isMonitor: true, sensors: [{}], datetimeLast: { utc: "2026-12-18T00:00:00Z" },
}] };

test("seam: no key / invalid / unknown param = zero upstream calls", async () => {
  let calls = 0; const f = async () => { calls++; return jsonRes(200, station); };
  let r = await handleOpenAqLocations({ lat: 40.7, lon: -74 }, null, f);
  assert.equal(r.status, 503);
  assert.equal((await r.json()).error.code, "NOT_CONFIGURED"); assert.equal(calls, 0);
  for (const bad of [{ lat: "40.7", lon: -74 }, { lat: 91, lon: 0 },
    { lat: 40.7, lon: -74, radiusM: 99 }, { lat: 40.7, lon: -74, radiusM: 25001 },
    { lat: 40.7, lon: -74, radiusM: 100.5 }, { lat: 40.7, lon: -74, limit: 51 },
    { lat: 40.7, lon: -74, apiKey: KEY }, null, []]) {
    r = await handleOpenAqLocations(bad, KEY, f);
    assert.equal(r.status, 400, JSON.stringify(bad));
  }
  assert.equal(calls, 0);
});

test("seam: key header-only, 4dp coords, attribution/licenses/measuredAt preserved MISS+HIT", async () => {
  let calls = 0, seenUrl = "", seenInit = null;
  const f = async (url, init) => { calls++; seenUrl = String(url); seenInit = init; return jsonRes(200, station); };
  let r = await handleOpenAqLocations({ lat: 40.71281, lon: -74.00601, radiusM: 25000, limit: 5 }, KEY, f);
  let j = await r.json();
  assert.equal(r.status, 200); assert.equal(calls, 1);
  assert.match(seenUrl, /^https:\/\/api\.openaq\.org\/v3\/locations\?/);
  assert.match(seenUrl, /coordinates=40\.7128%2C-74\.006/);
  assert.ok(!seenUrl.includes(KEY)); assert.equal(seenInit.headers["X-API-Key"], KEY);
  assert.ok(!JSON.stringify(j).includes(KEY));
  assert.equal(j.data.state, "STATIONS"); assert.equal(j.data.reportedFound, 7);
  assert.equal(j.data.showing, 1); assert.ok(j.data.measuredAt);
  assert.match(j.data.attribution, /OpenAQ/); assert.equal(j.data.attributionRequired, true);
  const row = j.data.locations[0];
  assert.equal(row.provider, "Provider A"); assert.equal(row.owner, "Owner B");
  assert.deepEqual(row.licenses[0], { name: "CC BY 4.0", attribution: "Owner B",
    commercialUseAllowed: true, attributionRequired: true });
  r = await handleOpenAqLocations({ lat: 40.71281, lon: -74.00601, radiusM: 25000, limit: 5 }, KEY, f);
  j = await r.json();
  assert.equal(j.data.cache, "HIT"); assert.equal(calls, 1);
  assert.match(j.data.attribution, /OpenAQ/); assert.ok(j.data.measuredAt);
  assert.ok(j.data.cacheAgeMs >= 0);
});

test("seam: empty=NO_DATA+attribution, malformed 200=502, 401/429/500 mapped, no retry", async () => {
  let r = await handleOpenAqLocations({ lat: 39, lon: -75 }, KEY,
    async () => jsonRes(200, { meta: { found: 0 }, results: [] }));
  let j = await r.json();
  assert.equal(j.data.state, "NO_DATA"); assert.match(j.data.attribution, /OpenAQ/);
  r = await handleOpenAqLocations({ lat: 38, lon: -75 }, KEY,
    async () => jsonRes(200, { meta: { found: "3" }, results: "nope" }));
  assert.equal(r.status, 502); assert.equal((await r.json()).error.code, "UPSTREAM_ERROR");
  for (const [status, code] of [[401, "AUTH_REJECTED"], [403, "AUTH_REJECTED"], [500, "UPSTREAM_ERROR"]]) {
    let calls = 0;
    r = await handleOpenAqLocations({ lat: 37, lon: -75 }, KEY,
      async () => { calls++; return jsonRes(status, {}); });
    assert.equal((await r.json()).error.code, code); assert.equal(calls, 1);
  }
  r = await handleOpenAqLocations({ lat: 36, lon: -75 }, KEY,
    async () => jsonRes(429, {}, { "retry-after": "120" }));
  j = await r.json();
  assert.equal(r.status, 429); assert.equal(j.error.code, "RATE_LIMITED");
  assert.equal(j.error.retryAfter, "120");
});

test("quota: internal budget below provider 60/min + 2000/hr, keyed tier", () => {
  const b = PROVIDER_BUDGETS.openaq;
  assert.deepEqual(b, { perDay: 500, reservePerDay: 50, perIpPerDay: 60,
    perMinute: 30, providerCap: "60/min, 2000/hr" });
  assert.ok(b.perMinute < 60); assert.ok(b.perMinute * 60 <= 2000); // 1800/hr max sustained
  assert.equal(ACTION_TIERS["openaq.locations"], "keyed");
  assert.equal(ACTION_PROVIDER["openaq.locations"], "openaq");
});

test("quota: guard OBSERVE never denies (would-deny only); ratecap would deny over perMinute", () => {
  const now = Date.parse("2026-12-19T06:00:00Z");
  const store = createMemoryStore();
  let last;
  for (let i = 0; i < 35; i++)
    last = decide({ action: "openaq.locations", mode: "observe", ipHash: "ip" + i, now, store });
  assert.equal(last.allowed, true);
  assert.match(last.decision, /^OBSERVE_WOULD_DENY:/);
  const store2 = createMemoryStore();
  for (let i = 0; i < 30; i++)
    decide({ action: "openaq.locations", mode: "ratecap", ipHash: "ip" + i, now, store: store2 });
  last = decide({ action: "openaq.locations", mode: "ratecap", ipHash: "ipX", now, store: store2 });
  assert.equal(last.allowed, false); assert.equal(last.decision, "DENY_PROVIDER_RATE");
  // Upstream 429 circuit: observe reports, ratecap denies, no retry loop.
  const store3 = createMemoryStore();
  noteUpstream429(store3, "openaq", 120, now);
  last = decide({ action: "openaq.locations", mode: "observe", ipHash: "a", now, store: store3 });
  assert.equal(last.allowed, true); assert.match(last.decision, /CIRCUIT/);
  last = decide({ action: "openaq.locations", mode: "ratecap", ipHash: "a", now, store: store3 });
  assert.equal(last.allowed, false); assert.equal(last.retryAfterSec, 120);
});

test("attribution render + labels: panel renders credit, CCC/seams stay NOT_CONNECTED", () => {
  const panel = readFileSync(new URL("../src/worlds/ApiTierPanel.tsx", import.meta.url), "utf8");
  const start = panel.indexOf("OPENAQ STATIONS");
  const card = panel.slice(start, panel.indexOf("NASA FIRMS", start));
  assert.match(card, /data\.attribution/); assert.match(card, /r\.provider/);
  assert.match(card, /r\.licenses/); assert.match(card, /showing/);
  const client = readFileSync(new URL("../src/live-data-keyed-seams.ts", import.meta.url), "utf8");
  assert.match(client, /commercialUseAllowed/); assert.match(client, /measuredAt/);
  assert.match(client, /seam:openaq:\$\{lat\.toFixed\(4\)\}/);
  assert.ok(!client.includes("api.openaq.org")); // key/upstream never client-side
  const ccc = readFileSync(new URL("../src/connection-control-center.ts", import.meta.url), "utf8");
  assert.match(ccc, /id: 'openaq'[\s\S]{0,200}status: 'NOT_CONNECTED'/);
  assert.match(ccc, /OpenAQ secure password tap/);
});

test("retry 7a669b3: non-object results entries = 502, never NO_DATA/undercount", async () => {
  for (const [lat, body] of [[35, { meta: { found: 1 }, results: ["nope"] }],
                             [34, { meta: { found: 2 }, results: [station.results[0], null] }]]) {
    const r = await handleOpenAqLocations({ lat, lon: -75 }, KEY,
      async () => jsonRes(200, body));
    assert.equal(r.status, 502);
    assert.equal((await r.json()).error.code, "UPSTREAM_ERROR");
  }
  const prep = readFileSync(new URL("../src/api-live-prep-seams.ts", import.meta.url), "utf8");
  assert.match(prep, /secure password tap \(existing-account recovery, never a second account\)/);
  const live = readFileSync(new URL("../src/gateway-live-tests.ts", import.meta.url), "utf8");
  assert.match(live, /envNames: \['MTI6_OPENAQ_API_KEY', 'MTI6_OPENAQ_KEY'\]/);
});
