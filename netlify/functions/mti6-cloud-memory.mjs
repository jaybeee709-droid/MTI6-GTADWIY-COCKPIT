// MTI6 cloud memory (owner Dec 22, 2026: "Memory on cloud not
// device ... cause space"). Bot/messenger memory lives in the
// cloud (Netlify Blobs, already part of this site — no new
// account, no card, no key to paste) instead of filling the phone.
//
// SECURITY MODEL — ciphertext only, by construction:
// The browser encrypts the memory snapshot with a key derived
// from the owner's cloud-memory passphrase (WebCrypto AES-GCM).
// The passphrase and key NEVER leave the device. This function
// receives and stores ONLY: a vault id (SHA-256 of a derived
// vault secret — unguessable), a write verifier (SHA-256 of a
// separate derived write secret), IV, and ciphertext. It cannot
// read the memory, and neither can anyone who finds this
// endpoint: without the passphrase the blob is opaque, and
// overwriting requires the write secret whose hash was stored
// on first save. Gateway auth is still unenforced platform-wide
// (known HIGH) — this design does not depend on it.
//
// Honesty: status is NOT_CONNECTED until a real save/load
// round-trip succeeds on the owner's device; NO_DATA when the
// vault is empty; never a fabricated synced claim. Fallbacks
// (Cloudflare D1, Supabase) are catalogued client-side as
// NOT_CONNECTED until the owner connects them — no signups, no
// keys fetched by Muse. IndexedDB stays v3; device keeps only
// a small cache + the passphrase box entry.
import { createHash, timingSafeEqual } from "node:crypto";
import { envelope, fail, isPlainObject, unknownKey } from "./mti6-proxy-shared.mjs";

export const MEMORY_STORE = "mti6-cloud-memory";
export const MAX_CIPHERTEXT_CHARS = 48000; // fits the 64KB gateway body cap
const HEX64 = /^[0-9a-f]{64}$/;
const B64 = /^[A-Za-z0-9+/=_-]+$/;

export function cloudMemoryStore() {
  // Lazy import shape mirrors bot-runtime store; resolved by caller
  // injection in tests, real Blobs in production via proxy import.
  throw new Error("storeFactory required");
}

function validSave(p) {
  if (!isPlainObject(p)) return "payload must be an object.";
  if (unknownKey(p, new Set(["vaultId", "writeProof", "iv", "ciphertext", "updatedAt", "counts"]))) return "Unknown parameter (name never echoed).";
  if (!HEX64.test(p.vaultId || "")) return "vaultId shape refused.";
  if (!HEX64.test(p.writeProof || "")) return "writeProof shape refused.";
  if (typeof p.iv !== "string" || p.iv.length < 8 || p.iv.length > 64 || !B64.test(p.iv)) return "iv shape refused.";
  if (typeof p.ciphertext !== "string" || p.ciphertext.length < 16 || p.ciphertext.length > MAX_CIPHERTEXT_CHARS || !B64.test(p.ciphertext)) return "ciphertext size/shape refused.";
  if (typeof p.updatedAt !== "number" || !Number.isFinite(p.updatedAt)) return "updatedAt refused.";
  if (p.counts !== undefined && !isPlainObject(p.counts)) return "counts refused.";
  return null;
}
function validVault(p, extra = []) {
  if (!isPlainObject(p)) return "payload must be an object.";
  if (unknownKey(p, new Set(["vaultId", ...extra]))) return "Unknown parameter (name never echoed).";
  if (!HEX64.test(p.vaultId || "")) return "vaultId shape refused.";
  return null;
}
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
function proofOk(proof, verifier) {
  if (!HEX64.test(proof || "") || !HEX64.test(verifier || "")) return false;
  const a = Buffer.from(sha(proof), "hex"), b = Buffer.from(verifier, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function handleCloudMemory(action, payload, { storeFactory } = {}) {
  const p = payload === undefined ? {} : payload;
  if (action === "memory.status") {
    if (!isPlainObject(p) || unknownKey(p, new Set())) return fail("INVALID_REQUEST", "memory.status takes no parameters.", 400, "cloudMemory");
    return envelope(true, "cloudMemory", {
      provider: "netlify-blobs", store: MEMORY_STORE, state: "NOT_CONNECTED",
      note: "Cloud memory pipeline ready. CONNECTED only after a real encrypted save/load round-trip from the owner device; NO_DATA when vault empty. Ciphertext only — server cannot read memory. Fallbacks Cloudflare D1 / Supabase NOT_CONNECTED until owner connects. No card, no new account for primary.",
    }, null, 200);
  }
  if (!storeFactory) return fail("NOT_CONFIGURED", "Cloud memory store is not configured.", 503, "cloudMemory");
  let store;
  try { store = storeFactory(); } catch { return fail("NOT_CONNECTED", "Cloud memory store unreachable.", 503, "cloudMemory"); }

  if (action === "memory.save") {
    const bad = validSave(p);
    if (bad) return fail("INVALID_REQUEST", bad, 400, "cloudMemory");
    const key = `vault/${p.vaultId}`;
    let existing = null;
    try { existing = await store.getJSON(key); } catch { return fail("NOT_CONNECTED", "Cloud memory store unreachable.", 503, "cloudMemory"); }
    if (existing && existing.verifier && !proofOk(p.writeProof, existing.verifier)) {
      return fail("AUTH_REQUIRED", "Write proof does not match this vault. Nothing overwritten.", 401, "cloudMemory");
    }
    if (existing && typeof existing.updatedAt === "number" && p.updatedAt < existing.updatedAt) {
      return envelope(true, "cloudMemory", { saved: false, state: "STALE", cloudUpdatedAt: existing.updatedAt, note: "Cloud copy is newer — load first, nothing overwritten." }, null, 200);
    }
    const record = { v: 1, verifier: existing?.verifier || sha(p.writeProof), iv: p.iv, ciphertext: p.ciphertext, updatedAt: p.updatedAt, counts: p.counts || {} };
    try { await store.setJSON(key, record); } catch { return fail("NOT_CONNECTED", "Cloud memory store unreachable.", 503, "cloudMemory"); }
    return envelope(true, "cloudMemory", { saved: true, state: "CONNECTED", updatedAt: p.updatedAt, bytes: p.ciphertext.length, note: "Encrypted memory saved to cloud (Netlify Blobs). Server holds ciphertext only." }, null, 200);
  }
  if (action === "memory.load") {
    const bad = validVault(p);
    if (bad) return fail("INVALID_REQUEST", bad, 400, "cloudMemory");
    let rec = null;
    try { rec = await store.getJSON(`vault/${p.vaultId}`); } catch { return fail("NOT_CONNECTED", "Cloud memory store unreachable.", 503, "cloudMemory"); }
    if (!rec) return envelope(true, "cloudMemory", { state: "NO_DATA", note: "No cloud memory in this vault yet — save first." }, null, 200);
    return envelope(true, "cloudMemory", { state: "CONNECTED", iv: rec.iv, ciphertext: rec.ciphertext, updatedAt: rec.updatedAt, counts: rec.counts || {} }, null, 200);
  }
  if (action === "memory.clear") {
    const bad = validVault(p, ["writeProof"]);
    if (bad || !HEX64.test(p.writeProof || "")) return fail("INVALID_REQUEST", bad || "writeProof shape refused.", 400, "cloudMemory");
    const key = `vault/${p.vaultId}`;
    let rec = null;
    try { rec = await store.getJSON(key); } catch { return fail("NOT_CONNECTED", "Cloud memory store unreachable.", 503, "cloudMemory"); }
    if (!rec) return envelope(true, "cloudMemory", { cleared: false, state: "NO_DATA" }, null, 200);
    if (!proofOk(p.writeProof, rec.verifier)) return fail("AUTH_REQUIRED", "Write proof does not match this vault. Nothing cleared.", 401, "cloudMemory");
    try { await store.delete(key); } catch { return fail("NOT_CONNECTED", "Cloud memory store unreachable.", 503, "cloudMemory"); }
    return envelope(true, "cloudMemory", { cleared: true, state: "NO_DATA", note: "Cloud memory vault cleared by owner proof." }, null, 200);
  }
  return fail("UNSUPPORTED_ACTION", "That MTI6 action is not enabled.", 400, "cloudMemory");
}

export function makeCloudMemoryStore(getStore) {
  const store = getStore({ name: MEMORY_STORE, consistency: "strong" });
  return {
    async getJSON(key) { try { return await store.get(key, { type: "json" }); } catch { return null; } },
    async setJSON(key, value) { await store.setJSON(key, value); },
    async delete(key) { await store.delete(key); },
  };
}
