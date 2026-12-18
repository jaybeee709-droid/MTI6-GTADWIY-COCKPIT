// OpenStreetMap seam test (Lane 7). No network: fetch is faked and
// the polite-gap clock is injected, so this never calls Nominatim.
// Run after integration: node scripts/openstreetmap-seam-test.mjs
import assert from "node:assert/strict";
import { handleOsmGeocode, handleOsmReverse } from "../netlify/functions/mti6-proxy-osm.mjs";

const config = { contact: "mti6-test@example.invalid" };
let calls = [];
const fakeFetch = async (url, init) => {
  calls.push({ url, headers: init.headers });
  const body = url.includes("/reverse")
    ? { place_id: 1, display_name: "Test Place", lat: "40.7100", lon: "-74.0100", class: "place", type: "city", licence: "ODbL" }
    : [{ place_id: 2, display_name: "New York, USA", lat: "40.7128", lon: "-74.0060", class: "place", type: "city", boundingbox: ["40.4", "40.9", "-74.3", "-73.7"], licence: "ODbL" }];
  return { ok: true, status: 200, headers: { get: () => null }, json: async () => body };
};
const deps = { now: () => 1_000_000, sleep: async () => {}, minGapMs: 0 };
const body = async (res) => ({ status: res.status, json: await res.json() });

// 1. No identifying contact -> NOT_CONFIGURED, zero upstream calls.
let r = await body(await handleOsmGeocode({ q: "New York" }, {}, fakeFetch, deps));
assert.equal(r.status, 503);
assert.equal(r.json.error.code, "NOT_CONFIGURED");
assert.equal(calls.length, 0);

// 2. Autocomplete/bulk-shaped payloads refused before upstream.
r = await body(await handleOsmGeocode({ q: "New", autocomplete: true }, config, fakeFetch, deps));
assert.equal(r.status, 400);
assert.equal(calls.length, 0);

// 3. Happy path: identifying UA, normalized fields, attribution.
r = await body(await handleOsmGeocode({ q: "New York" }, config, fakeFetch, deps));
assert.equal(r.status, 200);
assert.equal(r.json.data.results[0].lat, 40.7128);
assert.equal(r.json.data.attribution, "© OpenStreetMap contributors");
assert.match(calls[0].headers["User-Agent"], /^MTI6-GTADWIY-Cockpit\/0\.1 \(/);
assert.equal(calls.length, 1);

// 4. Repeat query is served from cache (policy: cache results).
r = await body(await handleOsmGeocode({ q: "new york" }, config, fakeFetch, deps));
assert.equal(r.json.data.cached, true);
assert.equal(calls.length, 1);

// 5. Reverse validates coordinates and normalizes one place.
r = await body(await handleOsmReverse({ lat: 91, lon: 0 }, config, fakeFetch, deps));
assert.equal(r.status, 400);
r = await body(await handleOsmReverse({ lat: 40.71, lon: -74.01 }, config, fakeFetch, deps));
assert.equal(r.status, 200);
assert.equal(r.json.data.results[0].displayName, "Test Place");

console.log("openstreetmap-seam-test: PASS (5 checks, 0 real network calls)");
