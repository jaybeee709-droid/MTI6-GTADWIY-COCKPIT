/* Lane A SA+NA cameras scoped test. No network: fake fetch. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  WORLDCAMS2_SA_NA_ACTIONS, parseMedellin, parseOttawa,
  handleWorldcams2SaNaLeg, worldcams2SaNaCanExecute,
} from "../netlify/functions/mti6-proxy-worldcams2-sa-na.mjs";

const ts = readFileSync(new URL("../src/worldcams2-sa-na.ts", import.meta.url), "utf8");
const rows = ts.split("\n").filter((l) => /^  \['/.test(l));
assert.equal(rows.length, 31, "31 SA+NA rows");
const count = (re) => rows.filter((l) => re.test(l)).length;
assert.equal(count(/', 'SA', '/), 13, "SA 13");
assert.equal(count(/', 'NA', '/), 18, "NA 18");
for (const [region, total] of [["SA", 13], ["NA", 18]]) {
  const parts = ["WIRED_KEYLESS", "CATALOG_OFFICIAL_LINK",
    "KEYED_OR_AGREEMENT_FADED", "NO_DATA_GAP"]
    .map((c) => count(new RegExp(`', '${region}', '${c}'`)));
  assert.equal(parts.reduce((a, b) => a + b, 0), total, `${region} parts=sum`);
}
assert.equal(count(/'WIRED_KEYLESS'/), 3);
assert.equal(count(/'CATALOG_OFFICIAL_LINK'/), 4);
assert.equal(count(/'NO_DATA_GAP'/), 24);
assert.equal(count(/'KEYED_OR_AGREEMENT_FADED'/), 0);
for (const l of rows.filter((x) => x.includes("'NO_DATA_GAP'")))
  assert.ok(l.includes("Searched 2026-12-29"), `gap evidence: ${l.slice(0, 60)}`);
for (const a of WORLDCAMS2_SA_NA_ACTIONS)
  assert.ok(ts.includes(`'${a}'`), `row action ${a}`);
assert.ok(!/LIVE VIDEO/.test(ts.replace(/never live video/gi, "")), "no live-video claim");
assert.equal(worldcams2SaNaCanExecute(), false);

// Parsers: enforcement dropped, bad coords dropped, no image hotlink.
const med = parseMedellin([
  { id: "1", nombre: "Cra 80 x Cl 30", latitud: "6.25", longitud: "-75.57" },
  { id: "2", nombre: "Cámara Salva Vidas 4", latitud: 6.2, longitud: -75.5 },
  { id: "3", nombre: "Nowhere", latitud: 0, longitud: 0 },
]);
assert.equal(med.count, 3); assert.equal(med.results.length, 1);
assert.equal(med.results[0].media, "LOCATION_ONLY");
assert.equal(med.results[0].imageUrl, null);
assert.equal(parseMedellin({}), null);
const ott = parseOttawa([
  { Id: 16, camera_number: 16, name: "Bank and Hunt Club", latitude: 45.36, longitude: -75.67, camera_owner: "CITY" },
  { camera_number: 2002, name: "St Laurent", latitude: "45.42", longitude: "-75.64", camera_owner: "MTO" },
  { name: "no number", latitude: 45, longitude: -75 },
]);
assert.equal(ott.results.length, 2);
assert.equal(ott.results[1].owner, "MTO");
assert.equal(parseOttawa("nope"), null);

// Handler: fake fetch, CONFIGURED_UNTESTED, bounded, 429 hard stop.
const okFetch = (body) => async () => ({ ok: true, status: 200, json: async () => body });
const unwrap = async (res) => ({ status: res.status, ...(await res.json()) });
let r = await unwrap(await handleWorldcams2SaNaLeg("cameras.medellin", { limit: 5 },
  okFetch([{ id: "9", nombre: "Av Oriental", latitud: 6.24, longitud: -75.56 }])));
assert.equal(r.data.connection, "CONFIGURED_UNTESTED");
assert.equal(r.data.execution, "DISABLED");
assert.equal(r.data.count, 1);
r = await unwrap(await handleWorldcams2SaNaLeg("cameras.ottawa", {},
  okFetch([{ camera_number: 1, name: "A x B", latitude: 45.4, longitude: -75.7 }])));
assert.equal(r.data.label, "LOCATION_ONLY");
r = await unwrap(await handleWorldcams2SaNaLeg("cameras.ottawa", { limit: 51 }, okFetch([])));
assert.equal(r.ok, false, "limit bound");
r = await unwrap(await handleWorldcams2SaNaLeg("cameras.medellin", { key: "x" }, okFetch([])));
assert.equal(r.ok, false, "unknown key rejected");
let calls = 0;
r = await unwrap(await handleWorldcams2SaNaLeg("cameras.medellin", {}, async () => {
  calls++; return { ok: false, status: 429, json: async () => ({}) };
}));
assert.equal(r.status, 429); assert.equal(calls, 1, "429 no retry");
assert.equal(await handleWorldcams2SaNaLeg("cameras.nope", {}, okFetch([])), null);
console.log("worldcams2-sa-na-test PASS (31 rows SA13=1W+3C+0K+9G NA18=2W+1C+0K+15G, 2 legs)");
