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
    return jsonRes(200, { chain: "ethereum", id: WETH, name: "Wrapped Ether", symbol: "WETH", summary: { price_usd: 3000 } });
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
