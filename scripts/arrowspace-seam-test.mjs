// ArrowSpace seam test (2026-12-18). No network, no ArrowSpace
// install: the gateway handler and offline builder are exercised
// with fixture records only, and truth labels / bundle isolation
// are asserted from source text.
// Run: node scripts/arrowspace-seam-test.mjs
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handleArrowSpaceSearch, embedQueryText } from "../netlify/functions/mti6-proxy-arrowspace.mjs";
import { buildIndex, checkIndex, embedText } from "./build-arrowspace-index.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(path.join(ROOT, p), "utf8");
const body = async (res) => ({ status: res.status, json: await res.json() });

// 1. No index artifact -> NOT_CONFIGURED + existing-search fallback.
let r = await body(handleArrowSpaceSearch({ q: "wallet safety" }, {}));
assert.equal(r.status, 503);
assert.equal(r.json.error.code, "NOT_CONFIGURED");
assert.equal(r.json.error.fallback, "existing-search");
assert.equal(r.json.error.state, "NOT_CONNECTED");

// 2. Payload validation refuses unknown/short/oversized input.
r = await body(handleArrowSpaceSearch({ q: "x", bulk: true }, {}));
assert.equal(r.status, 400);
r = await body(handleArrowSpaceSearch({ q: "ok query", tau: 2 }, {}));
assert.equal(r.status, 400);

// 3. Builder: deterministic, raw text dropped, lambdaTau pending.
const records = [
  { id: "a", title: "Wallet safety", text: "watch only wallet balances never sign", sourceRef: "docs/a" },
  { id: "b", title: "NYC bridges", text: "brooklyn bridge east river crossing", sourceRef: "docs/b" },
];
const index = buildIndex(records);
assert.deepEqual(buildIndex(records), index);
assert.equal(index.docs[0].lambdaTau, null);
assert.ok(!("text" in index.docs[0]));
assert.deepEqual(checkIndex(index).problems, []);
assert.equal(checkIndex(index).pending, 2);
assert.throws(() => buildIndex([{ id: "a", title: "t", text: "x" }, { id: "a", title: "t", text: "y" }]));

// 4. Pending lambdaTau is refused, never dressed as ArrowSpace.
r = await body(handleArrowSpaceSearch({ q: "wallet" }, { index }));
assert.equal(r.status, 503);
assert.match(r.json.error.message, /lambdaTau-pending/);

// 5. Finished artifact (fixture lambdaTau) ranks by cosine+lambdaTau,
//    still labelled NOT_CONNECTED / UNMEASURED with credit.
const finished = structuredClone(index);
finished.docs[0].lambdaTau = 0.9;
finished.docs[1].lambdaTau = 0.1;
r = await body(handleArrowSpaceSearch({ q: "wallet balances" }, { index: finished }));
assert.equal(r.status, 200);
assert.equal(r.json.data.results[0].id, "a");
assert.equal(r.json.data.state, "NOT_CONNECTED");
assert.equal(r.json.data.healthState, "UNMEASURED");
assert.match(r.json.data.credit, /ArrowSpace/);
assert.equal(r.json.data.indexFreshness.label, "UNKNOWN");
assert.ok(["HIGH", "MEDIUM", "LOW"].includes(r.json.data.results[0].confidence));
assert.equal(r.json.data.results[0].provenance.sourceRef, "docs/a");

// 6. Builder/gateway embedding parity (same hashed-TF, byte-equal
//    up to the builder's 1e-6 rounding).
const a = embedText("Wallet safety watch only");
const b = embedQueryText("Wallet safety watch only");
assert.equal(a.length, b.length);
a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-6, `dim ${i}`));

// 7. Truth labels + bundle isolation: seam contract is imported by
//    nothing in src/, and no ArrowSpace runtime is a dependency.
const seam = read("src/arrowspace-seam.ts");
for (const label of ["NOT_CONNECTED", "UNMEASURED", "UNVERIFIED", "DISABLED", "ABSENT"]) {
  assert.ok(seam.includes(label), `seam label ${label}`);
}
const srcFiles = readdirSync(path.join(ROOT, "src"), { recursive: true })
  .filter((f) => /\.(ts|tsx)$/.test(f) && f !== "arrowspace-seam.ts");
for (const f of srcFiles) {
  assert.ok(!/from\s+['"][^'"]*arrowspace/.test(read(path.join("src", f))), `${f} imports arrowspace seam (bundle)`);
}
const pkg = JSON.parse(read("package.json"));
assert.ok(!JSON.stringify({ ...pkg.dependencies, ...pkg.devDependencies }).includes("arrowspace"));

// 8. Gateway wiring present, artifact absence is the configured truth.
const proxy = read("netlify/functions/mti6-proxy.mjs");
assert.ok(proxy.includes('"arrowspace.search"'));
assert.ok(proxy.includes("arrowspace: false"));

// 9. Design-note fold-in: three assignments, MCP proposed-only
//    NOT_CONNECTED (no SSE wired), ArrowRPC noted as different.
const doc = read("docs/ARROWSPACE-SEAM.md");
for (const phrase of ["Universal Knowledge Intelligence",
  "World Engine Relationship Discovery", "STAR and Tribes Intelligence",
  "arrowspace-mcp", "no\n   unauthenticated SSE endpoint is wired",
  "ArrowRPC is a different service", "Phase 1 Intelligence Engine",
  "never replaces the", "advantage **NOT proven**",
  "opt-in experiment only"]) {
  assert.ok(doc.includes(phrase), `doc phrase: ${phrase}`);
}
assert.ok(!proxy.includes("arrowspace-mcp") && !proxy.includes("EventSource"));

console.log("arrowspace-seam-test: PASS (9 checks, 0 network calls, 0 bundle imports)");
