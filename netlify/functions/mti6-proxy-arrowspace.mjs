import { envelope, isPlainObject, unknownKey, isIntInRange } from "./mti6-proxy-shared.mjs";

// MTI6 proxy — ArrowSpace spectral-search seam (2026-12-18).
// ArrowSpace (lambda-tau spectral vector search, Rust/Python) NEVER
// runs in the client bundle and does not run in this function either:
// it is an OFFLINE index builder. scripts/build-arrowspace-index.mjs
// turns local knowledge records into an index artifact (hashed-TF
// vectors, no raw text retained); an offline ArrowSpace step then
// fills each doc's lambdaTau score in that artifact. This handler
// only reads a finished artifact (injected as config.index by the
// entry file) and blends cosine(query, doc) with lambdaTau.
// No secrets, no paid embedding API, no external upload, no network.
// Truth: with no artifact, or an artifact whose lambdaTau scores are
// still pending, the leg answers NOT_CONFIGURED and the client falls
// back to existing search — cosine-only results are never dressed up
// as ArrowSpace. Even with an artifact, state stays NOT_CONNECTED /
// UNMEASURED until a dated live probe is recorded. Read-only;
// execution DISABLED. Credits: docs/ARROWSPACE-SEAM.md.

export const ARROWSPACE_CREDIT =
  "ArrowSpace spectral vector search (Moriondo, 2025; JOSS 10(113), 9002) — offline index only, re-verify licence at version pin";
const SOURCE = "arrowspace";
export const ARROWSPACE_INDEX_SCHEMA = "mti6.arrowspace-index/v1";
export const ARROWSPACE_DIM = 128;
const MAX_DOCS = 5000;

function fail(code, message, status, extra) {
  const error = { code, message, fallback: "existing-search", state: "NOT_CONNECTED" };
  if (extra) for (const k of Object.keys(extra)) error[k] = extra[k];
  return envelope(false, SOURCE, null, error, status);
}

/** Deterministic hashed-TF embedding. MUST stay byte-identical to
 *  embedText in scripts/build-arrowspace-index.mjs (parity is
 *  asserted by scripts/arrowspace-seam-test.mjs). Local only: the
 *  query text never leaves this function. */
export function embedQueryText(text, dim = ARROWSPACE_DIM) {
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
  return norm > 0 ? vec.map((v) => v / norm) : vec;
}

function validIndex(index) {
  if (!isPlainObject(index)) return "absent";
  if (index.schema !== ARROWSPACE_INDEX_SCHEMA) return "schema";
  if (index.dim !== ARROWSPACE_DIM) return "dim";
  if (!Array.isArray(index.docs) || index.docs.length === 0 || index.docs.length > MAX_DOCS) return "docs";
  for (const d of index.docs) {
    if (!isPlainObject(d) || typeof d.id !== "string" || typeof d.title !== "string") return "doc";
    if (!Array.isArray(d.vector) || d.vector.length !== ARROWSPACE_DIM) return "vector";
    if (!d.vector.every((v) => typeof v === "number" && Number.isFinite(v))) return "vector";
    if (typeof d.lambdaTau !== "number" || !Number.isFinite(d.lambdaTau)
      || d.lambdaTau < 0 || d.lambdaTau >= 1) return "lambdaTau-pending";
  }
  return null;
}

/** arrowspace.search — one short text query over the offline index. */
export function handleArrowSpaceSearch(payload, config = {}) {
  if (!isPlainObject(payload)) return fail("INVALID_REQUEST", "arrowspace.search payload must be an object.", 400);
  const bad = unknownKey(payload, new Set(["q", "limit", "tau"]));
  if (bad) return fail("INVALID_REQUEST", `Unknown parameter "${bad}" for arrowspace.search.`, 400);
  const q = typeof payload.q === "string" ? payload.q.trim().replace(/\s+/g, " ") : "";
  if (q.length < 2 || q.length > 200) return fail("INVALID_REQUEST", "q must be one short query (2-200 chars).", 400);
  const limit = payload.limit === undefined ? 8 : payload.limit;
  if (!isIntInRange(limit, 1, 20)) return fail("INVALID_REQUEST", "limit must be an integer from 1 to 20.", 400);
  const tau = payload.tau === undefined ? 0.25 : payload.tau;
  if (typeof tau !== "number" || !Number.isFinite(tau) || tau < 0 || tau > 1) {
    return fail("INVALID_REQUEST", "tau (spectral blend weight) must be a number from 0 to 1.", 400);
  }
  const problem = validIndex(config.index);
  if (problem) {
    return fail("NOT_CONFIGURED",
      `ArrowSpace index artifact is ${problem === "absent" ? "absent" : `not usable (${problem})`}; ` +
      "build it offline (scripts/build-arrowspace-index.mjs + ArrowSpace lambda-tau step) " +
      "and load it server-side first. Use existing search meanwhile; nothing was called externally.",
      503);
  }
  const query = embedQueryText(q);
  const results = config.index.docs
    .map((d) => {
      let cosine = 0;
      for (let i = 0; i < ARROWSPACE_DIM; i++) cosine += query[i] * d.vector[i];
      return {
        id: d.id, title: d.title,
        sourceRef: typeof d.sourceRef === "string" ? d.sourceRef : null,
        cosine: Math.round(cosine * 1e6) / 1e6,
        lambdaTau: d.lambdaTau,
        // Confidence is a retrieval-strength indicator only
        // (cosine band), never a truth/verification claim.
        confidence: cosine >= 0.5 ? "HIGH" : cosine >= 0.25 ? "MEDIUM" : "LOW",
        provenance: {
          sourceRef: typeof d.sourceRef === "string" ? d.sourceRef : null,
          indexSchema: config.index.schema,
          corpusSha: typeof config.index.corpusSha === "string" ? config.index.corpusSha : null,
        },
        score: Math.round(((1 - tau) * cosine + tau * d.lambdaTau) * 1e6) / 1e6,
      };
    })
    .filter((r) => r.cosine > 0)
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .slice(0, limit);
  return envelope(true, SOURCE, {
    provider: SOURCE,
    engine: "arrowspace-offline-artifact",
    state: "NOT_CONNECTED",
    healthState: "UNMEASURED",
    note: "Scores blend local hashed-TF cosine with offline ArrowSpace lambda-tau; not a live ArrowSpace runtime and not measured live yet.",
    credit: ARROWSPACE_CREDIT,
    indexFreshness: typeof config.index.builtAt === "string"
      ? { builtAt: config.index.builtAt, corpusSha: config.index.corpusSha ?? null }
      : { builtAt: null, corpusSha: null, label: "UNKNOWN" },
    results, reportedFound: results.length,
  }, null, 200);
}
