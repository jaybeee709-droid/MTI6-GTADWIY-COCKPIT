/* Lane08 fd38262: Railway deploy-readiness pins (offline, no network).
 * Relay is NOT_CONNECTED: GitHub-connect tap parked, nothing deployed.
 * These pins stop a future deploy from silently using the wrong start
 * command/healthcheck or claiming LIVE from a green healthcheck. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (f) => readFileSync(new URL(f, root), "utf8");
const railway = JSON.parse(read("railway.json"));
const pkg = JSON.parse(read("package.json"));
const server = read("src/server.mjs");
const readme = read("README.md");

test("railway.json: start + healthcheck match package/server contract", () => {
  assert.equal(railway.deploy.startCommand, "npm start");
  assert.equal(pkg.scripts.start, "node src/server.mjs");
  assert.equal(railway.deploy.healthcheckPath, "/health");
  assert.ok(railway.deploy.healthcheckTimeout >= 30);
  assert.equal(railway.deploy.restartPolicyType, "ON_FAILURE");
});

test("server: injected PORT, 0.0.0.0 bind, graceful SIGTERM", () => {
  assert.match(server, /Number\(env\.PORT\)/);
  assert.match(server, /listen\(config\.port, "0\.0\.0\.0"/);
  assert.match(server, /process\.on\("SIGTERM"/);
});

test("no secrets or PORT pinned in railway.json", () => {
  const raw = read("railway.json");
  assert.doesNotMatch(raw, /MTI6_FINNHUB_API_KEY|MTI6_WS_RELAY_TOKEN|"PORT"/);
});

test("README: NOT_CONNECTED truth + manual dashboard settings named", () => {
  assert.match(readme, /NOT_CONNECTED/);
  assert.match(readme, /Root Directory: `services\/ws-relay`/);
  assert.match(readme, /Branch: `development`/);
  assert.match(readme, /healthcheck green is NOT LIVE/);
});
