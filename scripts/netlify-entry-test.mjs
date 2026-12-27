// Run: node --test scripts/netlify-entry-test.mjs (no deps, no network)
//
// Regression guard for the 2026-12-26 Deploy Preview failure:
// "environment variables exceed the 4KB limit imposed by AWS
// Lambda". Cause: netlify/functions/ was the functions directory,
// so ~38 supporting modules deployed as Lambda-compat functions
// dragging the whole site env into the 4 KB cap. Fix: only the two
// real modern functions deploy, from netlify/entry.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(path.join(ROOT, p), "utf8");

test("entry dir holds exactly the two modern functions", () => {
  const files = readdirSync(path.join(ROOT, "netlify/entry")).sort();
  assert.deepEqual(files, ["mti6-bot-runtime.mjs", "mti6-proxy.mjs"]);
});

test("gateway entry re-exports handler and serves /api/mti6 via config.path", async () => {
  const src = read("netlify/entry/mti6-proxy.mjs");
  assert.match(src, /from "\.\.\/functions\/mti6-proxy\.mjs"/);
  assert.match(src, /export default handler/);
  const mod = await import("../netlify/entry/mti6-proxy.mjs");
  assert.equal(typeof mod.default, "function");
  assert.deepEqual(mod.config, { path: "/api/mti6" });
  // Gateway is POST-only: a GET must answer 405 without any env.
  const res = await mod.default(new Request("https://example.invalid/api/mti6"));
  assert.equal(res.status, 405);
});

test("bot-runtime entry schedule literal matches SCHEDULE_CRON", async () => {
  const core = read("netlify/functions/mti6-bot-runtime-core.mjs");
  const m = core.match(/SCHEDULE_CRON = "([^"]+)"/);
  assert.ok(m, "SCHEDULE_CRON literal present in core");
  const mod = await import("../netlify/entry/mti6-bot-runtime.mjs");
  assert.equal(typeof mod.default, "function");
  assert.deepEqual(mod.config, { schedule: m[1] });
});

test("netlify.toml points functions at entry and has no stale rewrite", () => {
  const toml = read("netlify.toml");
  assert.match(toml, /\[functions\]\s*\n\s*directory = "netlify\/entry"/);
  assert.doesNotMatch(toml, /to = "\/\.netlify\/functions\//);
});

test("supporting modules stay bundled source under netlify/functions", () => {
  const files = readdirSync(path.join(ROOT, "netlify/functions"));
  assert.ok(files.includes("mti6-proxy.mjs"));
  assert.ok(files.includes("mti6-bot-runtime.mjs"));
  assert.ok(files.length > 30, "module library intact, not deleted");
});
