/* Node-only mock-fetch test: research2928 cameras lane B.
 * Run: node scripts/research2928-cameras-test.mjs */
import assert from "node:assert/strict";
import { handleResearch2928CamerasLeg, RESEARCH2928_CAMERAS_ACTIONS,
  research2928CamerasCanExecute } from "../netlify/functions/mti6-proxy-research2928-cameras.mjs";

let passed = 0;
const ok = (name, cond) => { assert.ok(cond, name); passed++; console.log("ok -", name); };
const mock = (status, body, seen) => async (url) => {
  if (seen) seen.push(String(url));
  return { status, ok: status >= 200 && status < 300, json: async () => body };
};
const bodyOf = async (res) => ({ status: res.status, json: await res.json() });

assert.deepEqual(RESEARCH2928_CAMERAS_ACTIONS, ["austin.cameras", "iceland.webcams"]);
ok("actions exact (no hktd/caltrans duplicate, no rotterdam)", true);
ok("canExecute false", research2928CamerasCanExecute() === false);
ok("unknown action -> null", await handleResearch2928CamerasLeg("hktd.snapshots", {}, mock(200, [])) === null);
ok("caltrans duplicate -> null", await handleResearch2928CamerasLeg("caltrans.cameras", {}, mock(200, [])) === null);

/* Austin */
{
  const seen = [];
  const rows = [
    { camera_id: "100", location_name: "LAMAR BLVD / 6TH ST", camera_status: "TURNED_ON",
      screenshot_address: "https://cctv.austinmobility.io/image/100.jpg",
      location: { type: "Point", coordinates: [-97.75, 30.27] }, modified_date: "2026-12-01T00:00:00.000" },
    { camera_id: "101", location_name: null, camera_status: "TURNED_ON",
      screenshot_address: "https://evil.example/x.jpg", location: null },
    { location_name: "no id dropped" },
  ];
  const r = await bodyOf(await handleResearch2928CamerasLeg("austin.cameras", { limit: 2 }, mock(200, rows, seen)));
  ok("austin 200", r.status === 200 && r.json.ok === true);
  ok("austin NEAR-LIVE not live video", r.json.data.media === "NEAR-LIVE_STILL" && r.json.data.liveVideo === false);
  ok("austin CONFIGURED_UNTESTED/DISABLED", r.json.data.connection === "CONFIGURED_UNTESTED" && r.json.data.execution === "DISABLED");
  ok("austin bounded+fixed host", seen.length === 1 && seen[0].startsWith("https://data.austintexas.gov/resource/b4k4-adkb.json?") && seen[0].includes("%24limit=2") && decodeURIComponent(seen[0]).includes("camera_status='TURNED_ON'"));
  ok("austin row parsed", r.json.data.count === 2 && r.json.data.rows[0].lat === 30.27 && r.json.data.rows[0].lon === -97.75 && r.json.data.rows[0].imageUrl.endsWith("/100.jpg") && r.json.data.rows[0].capturedAt === null);
  ok("austin absent=null, unpinned image dropped", r.json.data.rows[1].title === null && r.json.data.rows[1].lat === null && r.json.data.rows[1].imageUrl === null);
  ok("austin public domain licence", /PUBLIC_DOMAIN/.test(r.json.data.licence));
}
{
  const r = await bodyOf(await handleResearch2928CamerasLeg("austin.cameras", {}, mock(200, [])));
  ok("austin empty NO_DATA", r.json.data.state === "NO_DATA" && r.json.data.count === 0);
  const badShape = await bodyOf(await handleResearch2928CamerasLeg("austin.cameras", {}, mock(200, { nope: 1 })));
  ok("austin shape mismatch 502", badShape.status === 502);
  for (const p of [{ limit: 0 }, { limit: 101 }, { limit: 1.5 }, { url: "https://x" }]) {
    const badRes = await bodyOf(await handleResearch2928CamerasLeg("austin.cameras", p, mock(200, [])));
    ok(`austin invalid ${JSON.stringify(p)}`, badRes.status === 400);
  }
}

/* Iceland */
{
  const seen = [];
  const rows = [
    { Maelist_nr: 12, Myndavel: "Hellisheidi", Vegheiti: "Sudurlandsvegur", NrVegur: "1",
      Skyring: "east", Slod: "https://www.vegagerdin.is/vgdata/vefmyndavelar/12.jpg",
      Breidd: 64.02, Lengd: -21.4 },
    { Maelist_nr: 13, Myndavel: "Akureyri", NrVegur: "1", Slod: "https://evil.example/y.jpg" },
    { Maelist_nr: 14, Myndavel: "Egilsstadir", NrVegur: "95" },
  ];
  const r = await bodyOf(await handleResearch2928CamerasLeg("iceland.webcams", { limit: 10, road: "1" }, mock(200, rows, seen)));
  ok("iceland 200 fixed host", r.status === 200 && seen[0] === "https://gagnaveita.vegagerdin.is/api/vefmyndavelar2014_1");
  ok("iceland NEAR-LIVE + licence flag", r.json.data.media === "NEAR-LIVE_STILL" && r.json.data.liveVideo === false && r.json.data.licenceConfirmRequired === true && /CONFIRM/.test(r.json.data.licence));
  ok("iceland road filter + totals", r.json.data.reportedTotal === 3 && r.json.data.matched === 2 && r.json.data.count === 2);
  ok("iceland row parsed", r.json.data.rows[0].id === "12" && r.json.data.rows[0].lat === 64.02 && r.json.data.rows[0].imageUrl.includes("vegagerdin.is") && r.json.data.rows[0].capturedAt === null);
  ok("iceland absent=null, unpinned dropped", r.json.data.rows[1].lat === null && r.json.data.rows[1].imageUrl === null && r.json.data.rows[1].description === null);
  const wrapped = await bodyOf(await handleResearch2928CamerasLeg("iceland.webcams", { limit: 1 }, mock(200, { data: rows })));
  ok("iceland wrapped array + limit", wrapped.json.data.count === 1 && wrapped.json.data.reportedTotal === 3);
  for (const p of [{ limit: 0 }, { limit: 101 }, { road: "1;drop" }, { extra: 1 }]) {
    const badRes = await bodyOf(await handleResearch2928CamerasLeg("iceland.webcams", p, mock(200, rows)));
    ok(`iceland invalid ${JSON.stringify(p)}`, badRes.status === 400);
  }
}

/* Hard stops + upstream failure, both actions */
for (const action of RESEARCH2928_CAMERAS_ACTIONS) {
  const r429 = await bodyOf(await handleResearch2928CamerasLeg(action, {}, mock(429, {})));
  ok(`${action} 429 hard stop`, r429.status === 429 && r429.json.error.code === "RATE_LIMITED");
  const r402 = await bodyOf(await handleResearch2928CamerasLeg(action, {}, mock(402, {})));
  ok(`${action} 402 hard stop`, r402.status === 402 && r402.json.error.code === "QUOTA");
  const r500 = await bodyOf(await handleResearch2928CamerasLeg(action, {}, mock(500, {})));
  ok(`${action} 500 NO_DATA`, r500.status === 502);
  const rThrow = await bodyOf(await handleResearch2928CamerasLeg(action, {},
    async () => { throw new Error("down"); }));
  ok(`${action} unreachable 502`, rThrow.status === 502);
}

console.log(`\nresearch2928-cameras: ${passed} checks passed`);
