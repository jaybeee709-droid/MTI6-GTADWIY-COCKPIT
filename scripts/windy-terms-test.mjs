// Run: node --test scripts/windy-terms-test.mjs (fake fetch, no network, no real keys)
// Windy terms wiring: no image without link-back + attribution in the
// same payload; SNAPSHOT/TIMELAPSE only, never LIVE video; no-store.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { handleCamerasWindy } from "../netlify/functions/mti6-proxy-windy-twitch.mjs";

const cam = (over = {}) => ({
  webcamId: 1, title: "Test cam", status: "active",
  lastUpdatedOn: "2026-12-18T14:00:00Z",
  location: { latitude: 40.8, longitude: -73.9 },
  images: { current: { preview: "https://images.windy.com/x.jpg?token=abc" } },
  urls: { detail: "https://www.windy.com/webcams/1" },
  player: { day: { link: "https://www.windy.com/webcams/1", embed: "https://webcams.windy.com/webcams/public/embed/player/1/day" } },
  ...over,
});
const stub = (webcams) => {
  let url = "";
  globalThis.fetch = async (u) => { url = String(u); return { ok: true, status: 200, json: async () => ({ webcams }) }; };
  return () => url;
};

test("windy: link-back, timelapse, updatedAt, attribution carried; player included", async () => {
  const getUrl = stub([cam()]);
  const r = await handleCamerasWindy({ lat: 40.8, lon: -73.9, limit: 5 }, "test-placeholder");
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.match(getUrl(), /include=images%2Clocation%2Curls%2Cplayer/);
  const w = j.data.webcams[0];
  assert.equal(w.linkBackUrl, "https://www.windy.com/webcams/1");
  assert.match(w.timelapseUrl, /embed\/player\/1\/day/);
  assert.equal(w.updatedAt, "2026-12-18T14:00:00Z");
  assert.equal(j.data.attributionText, "Webcams provided by windy.com — add a webcam");
  assert.equal(j.data.addWebcamUrl, "https://www.windy.com/webcams/add");
  assert.equal(j.data.noStore, true);
  assert.match(j.data.mediaKind, /NOT_LIVE_VIDEO/);
});

test("windy: webcam without link-back is dropped (fail closed)", async () => {
  stub([cam({ urls: {}, player: {} }), cam({ webcamId: 2 })]);
  const j = await (await handleCamerasWindy({ lat: 40.8, lon: -73.9 }, "test-placeholder")).json();
  assert.equal(j.data.webcams.length, 1);
  assert.equal(j.data.webcams[0].id, "2");
});

test("windy: NOT_CONFIGURED zero upstream; bad updatedAt becomes null", async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls++; throw new Error("must not call"); };
  const r = await handleCamerasWindy({ lat: 40.8, lon: -73.9 }, null);
  assert.equal(r.status, 503); assert.equal(calls, 0);
  stub([cam({ lastUpdatedOn: "not-a-date" })]);
  const j = await (await handleCamerasWindy({ lat: 40.8, lon: -73.9 }, "test-placeholder")).json();
  assert.equal(j.data.webcams[0].updatedAt, null);
});

test("client card: Windy image unmutated, linked, credited, timelapse not live", () => {
  const card = readFileSync(new URL("../src/worlds/GlobePlaceIntel.tsx", import.meta.url), "utf8");
  assert.match(card, /Webcams provided by/);
  assert.match(card, /https:\/\/www\.windy\.com\/webcams\/add/);
  assert.match(card, /TIMELAPSE \(NOT LIVE VIDEO\)/);
  // ?t= nonce mutation must not apply to WINDY (API URLs only)
  assert.match(card, /source === 'WINDY' \? sc\.imageUrl/);
  const seed = readFileSync(new URL("../src/world-landmarks-feeds.ts", import.meta.url), "utf8");
  assert.match(seed, /feed-windy-webcams[\s\S]*?rightsGate: 'PUBLIC_TERMS'/);
  assert.doesNotMatch(seed, /rightsGate: 'BLOCKED_KEY_TAP'/);
});
