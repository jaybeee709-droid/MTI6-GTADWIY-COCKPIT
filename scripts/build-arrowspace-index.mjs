#!/usr/bin/env node
/* Offline ArrowSpace index builder (2026-12-18). Local only:
 * no network, no secrets, no paid embedding API, no upload.
 *
 * Input:  a JSONL file the operator names explicitly, one record
 *         per line: {"id","title","text","sourceRef"} — knowledge
 *         records already in this repo / already Daniel's. Private
 *         data must not be fed in unless Daniel rules it; raw text
 *         is NOT retained in the artifact (title/sourceRef/vector
 *         only).
 * Output: index artifact (schema mti6.arrowspace-index/v1) with
 *         deterministic hashed-TF vectors and lambdaTau: null.
 *         The offline ArrowSpace step (Rust `arrowspace` crate or
 *         Python `pyarrowspace`, run by hand, version pinned and
 *         licence re-verified at pin time — see
 *         docs/ARROWSPACE-SEAM.md) fills lambdaTau in [0,1) per
 *         doc. Until then the gateway answers NOT_CONFIGURED and
 *         the client falls back to existing search.
 *
 * Usage:
 *   node scripts/build-arrowspace-index.mjs --in <records.jsonl> --out <index.json> [--built-at <iso>] [--corpus-sha <sha>]
 *   node scripts/build-arrowspace-index.mjs --check <index.json>
 * Exit: 0 ok, 2 usage/invalid input (nothing written on failure).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const INDEX_SCHEMA = "mti6.arrowspace-index/v1";
export const INDEX_DIM = 128;
const MAX_DOCS = 5000;
const MAX_TEXT_CHARS = 20000;

/** MUST stay byte-identical to embedQueryText in
 *  netlify/functions/mti6-proxy-arrowspace.mjs (parity asserted by
 *  scripts/arrowspace-seam-test.mjs). */
export function embedText(text, dim = INDEX_DIM) {
  const vec = new Array(dim).fill(0);
  const tokens = String(text).toLowerCase().match(/[a-z0-9]+/g) || [];
  for (const token of tokens) {
    let h = 2166136261;
    for (let i = 0; i < token.length; i++) {
      h ^= token.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    vec[(h >>> 0) % dim] += 1;
  }
  const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0));
  return norm > 0 ? vec.map((v) => Math.round((v / norm) * 1e6) / 1e6) : vec;
}

export function buildIndex(records, header = {}) {
  if (!Array.isArray(records) || records.length === 0 || records.length > MAX_DOCS) {
    throw new Error(`records must be 1..${MAX_DOCS} rows`);
  }
  const seen = new Set();
  const docs = records.map((r, i) => {
    if (!r || typeof r !== "object" || Array.isArray(r)) throw new Error(`row ${i + 1}: not an object`);
    const { id, title, text, sourceRef } = r;
    if (typeof id !== "string" || !id || seen.has(id)) throw new Error(`row ${i + 1}: id missing/duplicate`);
    seen.add(id);
    if (typeof title !== "string" || !title || title.length > 300) throw new Error(`row ${i + 1}: title invalid`);
    if (typeof text !== "string" || !text || text.length > MAX_TEXT_CHARS) throw new Error(`row ${i + 1}: text invalid`);
    if (sourceRef !== undefined && typeof sourceRef !== "string") throw new Error(`row ${i + 1}: sourceRef invalid`);
    return {
      id, title, sourceRef: sourceRef ?? null,
      vector: embedText(`${title} ${text}`),
      lambdaTau: null, // filled by the offline ArrowSpace step
    };
  });
  return {
    schema: INDEX_SCHEMA,
    dim: INDEX_DIM,
    // Provenance/freshness: explicit operator-supplied values only
    // (deterministic builds); absent stays null -> freshness
    // UNKNOWN downstream, never invented.
    builtAt: typeof header.builtAt === "string" ? header.builtAt : null,
    corpusSha: typeof header.corpusSha === "string" ? header.corpusSha : null,
    engine: {
      name: "ArrowSpace (lambda-tau spectral vector search)",
      state: "NOT_CONNECTED",
      lambdaTau: "PENDING_OFFLINE_ARROWSPACE",
      credit: "Moriondo (2025), JOSS 10(113), 9002; licence re-verified at version pin",
    },
    docs,
  };
}

export function checkIndex(index) {
  const problems = [];
  if (!index || typeof index !== "object") return ["not an object"];
  if (index.schema !== INDEX_SCHEMA) problems.push("schema mismatch");
  if (index.dim !== INDEX_DIM) problems.push("dim mismatch");
  if (!Array.isArray(index.docs) || index.docs.length === 0) problems.push("docs empty");
  else for (const d of index.docs) {
    if (!Array.isArray(d.vector) || d.vector.length !== INDEX_DIM) problems.push(`doc ${d.id}: vector`);
    if (d.lambdaTau !== null && (typeof d.lambdaTau !== "number" || d.lambdaTau < 0 || d.lambdaTau >= 1)) {
      problems.push(`doc ${d.id}: lambdaTau out of [0,1)`);
    }
    if ("text" in d) problems.push(`doc ${d.id}: raw text retained (forbidden)`);
  }
  const pending = Array.isArray(index.docs) ? index.docs.filter((d) => d.lambdaTau === null).length : 0;
  return { problems, pending, total: Array.isArray(index.docs) ? index.docs.length : 0 };
}

function main(argv) {
  const opt = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : null; };
  try {
    if (opt("--check")) {
      const index = JSON.parse(readFileSync(opt("--check"), "utf8"));
      const { problems, pending, total } = checkIndex(index);
      if (problems.length) { console.error(`arrowspace-index check: INVALID — ${problems.join("; ")}`); process.exit(2); }
      console.log(`arrowspace-index check: OK (${total} docs, lambdaTau pending ${pending}/${total}` +
        `${pending ? " — gateway stays NOT_CONFIGURED, fallback existing search" : ""})`);
      return;
    }
    const input = opt("--in"), output = opt("--out");
    if (!input || !output) {
      console.error("usage: build-arrowspace-index.mjs --in <records.jsonl> --out <index.json> | --check <index.json>");
      process.exit(2);
    }
    const records = readFileSync(input, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
    const index = buildIndex(records, { builtAt: opt("--built-at"), corpusSha: opt("--corpus-sha") });
    writeFileSync(output, JSON.stringify(index) + "\n");
    console.log(`arrowspace-index: wrote ${index.docs.length} docs to ${output} ` +
      "(lambdaTau PENDING_OFFLINE_ARROWSPACE; state NOT_CONNECTED)");
  } catch (err) {
    console.error(`arrowspace-index: ${err.message}`);
    process.exit(2);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2));
}
