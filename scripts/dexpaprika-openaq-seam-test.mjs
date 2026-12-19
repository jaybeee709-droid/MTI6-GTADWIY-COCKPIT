// Run: node --test scripts/dexpaprika-openaq-seam-test.mjs (fake fetch, no network, no real keys)
import { test } from "node:test";
import assert from "node:assert/strict";
import { handleDexPaprikaToken } from "../netlify/functions/mti6-proxy-newapis.mjs";
import { handleOpenAqLocations } from "../netlify/functions/mti6-proxy-freequeue.mjs";

const jsonRes = (status, body) => ({
  ok: status >= 200 && status < 300, status,
  headers: { get: () => null }, json: async () => body,
});
const WETH = "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2";

test("dexpaprika NOT_CONFIGURED zero upstream calls; 402 maps QUOTA", async () => {
  let calls = 0;
  const fetchImpl = async () => { calls++; return jsonRes(402, {}); };
  let r = await handleDexPaprikaToken({ network: "ethereum", tokenAddress: WETH }, null, fetchImpl);
  assert.equal(r.status, 503); assert.equal(calls, 0);
  r = await handleDexPaprikaToken({ network: "ethereum", tokenAddress: WETH }, "test-placeholder", fetchImpl);
  assert.equal(r.status, 402);
  assert.equal((await r.json()).error.code, "QUOTA");
});

test("dexpaprika quote labeled DELAYED_UP_TO_60S and cached", async () => {
  let calls = 0;
  const fetchImpl = async (url, init) => {
    calls++;
    assert.equal(init.headers.Authorization, "test-placeholder"); // raw, no Bearer
    return jsonRes(200, { chain: "ethereum", id: url.split("/").pop(), name: "Wrapped Ether", symbol: "WETH", summary: { price_usd: 3000 } });
  };
  const addr = "0x1111111111111111111111111111111111111111";
  let r = await handleDexPaprikaToken({ network: "ethereum", tokenAddress: addr }, "test-placeholder", fetchImpl);
  let j = await r.json();
  assert.equal(j.data.freshness, "DELAYED_UP_TO_60S");
  assert.equal(j.data.cache, "MISS");
  r = await handleDexPaprikaToken({ network: "ethereum", tokenAddress: addr }, "test-placeholder", fetchImpl);
  j = await r.json();
  assert.equal(j.data.cache, "HIT");
  assert.equal(calls, 1);
});

test("openaq preserves provider/owner/licenses/attribution; NOT_CONFIGURED zero calls", async () => {
  let calls = 0;
  const fetchImpl = async () => {
    calls++;
    return jsonRes(200, { meta: { found: 1 }, results: [{
      id: 1, name: "Station", locality: "NYC", country: { code: "US" },
      provider: { name: "Provider A" }, owner: { name: "Owner B" },
      licenses: [{ name: "CC BY 4.0", attribution: { name: "Owner B" }, commercialUseAllowed: true, attributionRequired: true }],
      isMonitor: true, sensors: [{}], datetimeLast: { utc: "2026-12-18T00:00:00Z" },
    }] });
  };
  let r = await handleOpenAqLocations({ lat: 40.71, lon: -74.0 }, null, fetchImpl);
  assert.equal(r.status, 503); assert.equal(calls, 0);
  r = await handleOpenAqLocations({ lat: 40.71, lon: -74.0 }, "test-placeholder", fetchImpl);
  const j = await r.json();
  assert.equal(j.data.locations[0].provider, "Provider A");
  assert.equal(j.data.locations[0].licenses[0].name, "CC BY 4.0");
  assert.match(j.data.attribution, /OpenAQ/);
  r = await handleOpenAqLocations({ lat: 40.71, lon: -74.0 }, "test-placeholder", fetchImpl);
  assert.equal((await r.json()).data.cache, "HIT");
  assert.equal(calls, 1);
});

test("Slice A dexpaprika: zero/negative price = NO_DATA, stale labels + cache age", async () => {
  const addr = "0x2222222222222222222222222222222222222222";
  let r = await handleDexPaprikaToken({ network: "ethereum", tokenAddress: addr },
    "test-placeholder", async () => jsonRes(200, { summary: { price_usd: 0, liquidity_usd: -5 } }));
  let j = await r.json();
  assert.equal(j.data.state, "NO_DATA"); assert.equal(j.data.priceUsd, null);
  assert.equal(j.data.freshness, "DELAYED_UP_TO_60S");
  assert.equal(j.data.source, "DexPaprika free tier");
  assert.ok(j.data.measuredAt); assert.equal(j.data.cacheAgeMs, 0);
  r = await handleDexPaprikaToken({ network: "ethereum", tokenAddress: addr },
    "test-placeholder", async () => { throw new Error("cache must serve"); });
  j = await r.json();
  assert.equal(j.data.cache, "HIT"); assert.ok(j.data.cacheAgeMs >= 0);
  assert.ok(j.data.measuredAt);
});

test("Slice A openaq: malformed 200 = UPSTREAM_ERROR not NO_DATA; 4dp cache key", async () => {
  let calls = 0;
  const bad = async () => { calls++; return jsonRes(200, { meta: { found: "3" }, results: "nope" }); };
  let r = await handleOpenAqLocations({ lat: 41.0, lon: -73.0 }, "test-placeholder", bad);
  assert.equal(r.status, 502);
  assert.equal((await r.json()).error.code, "UPSTREAM_ERROR");
  const good = async () => { calls++; return jsonRes(200, { meta: { found: 0 }, results: [] }); };
  r = await handleOpenAqLocations({ lat: 40.7111, lon: -74.0011, radiusM: 100 }, "test-placeholder", good);
  let j = await r.json();
  assert.equal(j.data.state, "NO_DATA"); assert.ok(j.data.measuredAt);
  const before = calls;
  // Distinct center ~300m away, same 2dp cell: must NOT cache-collide.
  r = await handleOpenAqLocations({ lat: 40.7141, lon: -74.0041, radiusM: 100 }, "test-placeholder", good);
  j = await r.json();
  assert.equal(j.data.cache, "MISS"); assert.equal(calls, before + 1);
  r = await handleOpenAqLocations({ lat: 40.7111, lon: -74.0011, radiusM: 100 }, "test-placeholder", good);
  j = await r.json();
  assert.equal(j.data.cache, "HIT"); assert.ok(j.data.cacheAgeMs >= 0);
  assert.match(j.data.attribution, /OpenAQ/); // preserved on HIT
});

test("lane02 dexpaprika: case-sensitive cache, malformed/mismatch 502 not cached", async () => {
  const a = "AbC" + "1".repeat(37), b = "aBc" + "1".repeat(37);
  let calls = 0;
  const fetchImpl = async (url) => { calls++; const id = url.split("/").pop();
    return jsonRes(200, { chain: "solana", id, summary: { price_usd: id === a ? 1 : 2 } }); };
  let j = await (await handleDexPaprikaToken({ network: "solana", tokenAddress: a }, "test-placeholder", fetchImpl)).json();
  assert.equal(j.data.priceUsd, 1);
  j = await (await handleDexPaprikaToken({ network: "solana", tokenAddress: b }, "test-placeholder", fetchImpl)).json();
  assert.equal(j.data.priceUsd, 2); assert.equal(j.data.cache, "MISS"); assert.equal(calls, 2);
  for (const body of [{}, [], { summary: null }]) {
    const addr = "0x" + String(calls).padStart(40, "3");
    const r = await handleDexPaprikaToken({ network: "ethereum", tokenAddress: addr }, "test-placeholder", async () => jsonRes(200, body));
    assert.equal(r.status, 502); assert.equal((await r.json()).error.code, "UPSTREAM_ERROR");
  }
  const addr = "0x4444444444444444444444444444444444444444";
  let r = await handleDexPaprikaToken({ network: "ethereum", tokenAddress: addr }, "test-placeholder",
    async () => jsonRes(200, { chain: "base", id: addr, summary: { price_usd: 5 } }));
  assert.equal(r.status, 502);
  r = await handleDexPaprikaToken({ network: "ethereum", tokenAddress: addr }, "test-placeholder",
    async () => jsonRes(200, { chain: "ethereum", id: addr, summary: { price_usd: 5 } }));
  j = await r.json(); assert.equal(j.data.cache, "MISS"); assert.equal(j.data.priceUsd, 5);
});
