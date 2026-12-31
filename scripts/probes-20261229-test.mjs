/* Lane E probes/CI/preview record completeness (2026-12-29).
 * No network, no deps. Asserts docs/PROBES-CI-PREVIEW-2026-12-29.md
 * tables every CONFIGURED_UNTESTED research2928 leg exactly once,
 * verdict counts sum to the leg total, and no leg is promoted
 * without gateway evidence. Run: node scripts/probes-20261229-test.mjs */
import { readFileSync } from "node:fs";
import { RESEARCH2928_CAMERAS_ACTIONS } from "../netlify/functions/mti6-proxy-research2928-cameras.mjs";
import { RESEARCH2928_MARKETS_ACTIONS } from "../netlify/functions/mti6-proxy-research2928-markets.mjs";
import { RESEARCH2928_SECURITY_ACTIONS } from "../netlify/functions/mti6-proxy-research2928-security.mjs";
import { RESEARCH2928_WORLDCAMS_ACTIONS } from "../netlify/functions/mti6-proxy-research2928-worldcams.mjs";

let pass = 0, failCount = 0;
const check = (name, cond) => {
  if (cond) { pass++; console.log(`ok - ${name}`); }
  else { failCount++; console.log(`FAIL - ${name}`); }
};

const doc = readFileSync(new URL("../docs/PROBES-CI-PREVIEW-2026-12-29.md", import.meta.url), "utf8");
const legs = [...RESEARCH2928_CAMERAS_ACTIONS, ...RESEARCH2928_MARKETS_ACTIONS,
  ...RESEARCH2928_SECURITY_ACTIONS, ...RESEARCH2928_WORLDCAMS_ACTIONS];

check("handler leg total is 18 (2+4+7+5)", legs.length === 18 &&
  RESEARCH2928_CAMERAS_ACTIONS.length === 2 && RESEARCH2928_MARKETS_ACTIONS.length === 4 &&
  RESEARCH2928_SECURITY_ACTIONS.length === 7 && RESEARCH2928_WORLDCAMS_ACTIONS.length === 5);
check("no duplicate leg actions", new Set(legs).size === legs.length);

/* Per-leg table rows: | n | action | ... | verdict | */
const rows = [...doc.matchAll(/^\| (\d+) \| ([a-z0-9.]+) \|.*\| (UPSTREAM_OK_GATEWAY_OWED|UPSTREAM_FAIL_GATEWAY_OWED|CONNECTION_TESTED) \|$/gm)]
  .map((m) => ({ n: Number(m[1]), action: m[2], verdict: m[3] }));
check("doc table has exactly 18 leg rows", rows.length === 18);
check("row numbers 1..18 in order", rows.every((r, i) => r.n === i + 1));
check("table actions match handler actions exactly (set)",
  JSON.stringify(rows.map((r) => r.action).sort()) === JSON.stringify([...legs].sort()));
check("no leg row duplicated", new Set(rows.map((r) => r.action)).size === rows.length);

const count = (v) => rows.filter((r) => r.verdict === v).length;
const ok = count("UPSTREAM_OK_GATEWAY_OWED"), fail = count("UPSTREAM_FAIL_GATEWAY_OWED"),
  tested = count("CONNECTION_TESTED");
check("verdict parts sum to 18", ok + fail + tested === 18);
check("dated counts recorded: 14 ok / 4 fail / 0 tested",
  ok === 14 && fail === 4 && tested === 0 &&
  doc.includes("14 + 4 + 0 = **18**"));
check("failed legs are the four named", JSON.stringify(
  rows.filter((r) => r.verdict === "UPSTREAM_FAIL_GATEWAY_OWED").map((r) => r.action).sort()) ===
  JSON.stringify(["bis.rates", "cameras.taiwan", "osv.query", "trifecta.sentiment"]));
check("no CONNECTION_TESTED promotion claimed", tested === 0 &&
  doc.includes("Promote nothing") && doc.includes("CONFIGURED_UNTESTED"));

check("dated Dec 29 2026 evidence", doc.includes("2026-12-29") && doc.includes("16:06"));
check("preview 401 root+gateway recorded", doc.includes("401") &&
  doc.includes("deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app") &&
  doc.includes("/api/mti6") && doc.includes("gateway.ping"));
check("CI exact SHAs recorded", doc.includes("6d77152bd9ebb90e64a45438891a91cf5bc9f0cd") &&
  doc.includes("676d4b00adf3f920130194838725e55314d21b4a"));
check("CI green both heads, run ids recorded", doc.includes("52571905715") &&
  doc.includes("52573989200") && (doc.match(/— GREEN/g) || []).length === 2);
check("integrator changes listed, execution disabled",
  doc.includes("Integrator status changes") && doc.includes("CAN_EXECUTE=false"));
check("no LIVE claim for legs", !/\bleg[s]? (is|are) LIVE\b/.test(doc));

console.log(`\n${pass} passed, ${failCount} failed`);
process.exit(failCount ? 1 : 0);
