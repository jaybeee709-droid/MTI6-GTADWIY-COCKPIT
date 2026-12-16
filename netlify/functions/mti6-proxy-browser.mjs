// MTI6 — Browser Manager Stage 0 gateway action: browser.fetch
//
// One new allowlisted gateway action (Stage 0 only, governed
// read-only). Server-side fetch of a single URL from the closed
// allowlist, capped excerpt, raw/UNVERIFIED, never canonical,
// never a price or a fact. Never clicks, fills, signs in, posts,
// purchases, or changes state. No session, no cookie jar, no
// login, no DOM driving, no JS execution in the fetched page.
//
// Closed allowlist, seed version 1 (2 entries): github.com —
// this repo only, development branch context only (main refused);
// raw.githubusercontent.com — same repo, same branch rule.
// Everything else refused.
//
// SSRF guard (BINDING, server-side here): validate against the
// allowlist BEFORE resolving; refuse anything resolving to a
// private/internal address (including a public hostname that
// resolves privately — DNS rebinding); refuse redirects leaving
// the allowlist (refusal, not follow); refuse non-HTTP(S)
// schemes. A caller-side check is not a guard.
//
// Response cap: 1,500 chars (web-harvest shape; exact cap Daniel
// confirms at review). Secret-shaped content is refused
// recursively — never returned.
//
// The handler takes its fetch and DNS lookup as injectable deps
// so the test harness can run it without network access. In the
// Netlify Function, the defaults (global fetch, node:dns) apply.

import { lookup as dnsLookup } from "node:dns";
import { isIP } from "node:net";
import { envelope, fail, isPlainObject, unknownKey } from "./mti6-proxy-shared.mjs";

export const BROWSER_FETCH_REPO = "jaybeee709-droid/MTI6-GTADWIY-COCKPIT";
export const BROWSER_FETCH_ALLOWED_BRANCH = "development";
export const BROWSER_FETCH_CAP_CHARS = 1500;
export const BROWSER_FETCH_ALLOWLIST_VERSION = 1;
export const BROWSER_FETCH_MAX_REDIRECTS = 3;

// Wave5: widened to parity with src/secret-pattern.ts SECRET_PATTERN
// (seed phrase/mnemonic, sk-ant/proj, AIza, AKIA, JWT, Bearer shapes
// were refused client-side but not at this binding gateway).
const SECRET_SHAPE = /(api[_-]?key|secret|password|passwd|private[_-]?key|seed phrase|mnemonic|-----BEGIN [A-Z ]*PRIVATE KEY-----|sk-(live|ant|proj)-[a-z0-9_-]+|ghp_[a-z0-9]+|github_pat_[a-z0-9_]+|xox[baprs]-[a-z0-9-]+|AIza[a-z0-9_-]{10,}|AKIA[A-Z0-9]{16}|eyJ[a-z0-9_-]{10,}\.[a-z0-9_-]{10,}\.[a-z0-9_-]+|Bearer\s+[a-z0-9_.-]{16,})/i;

function isPrivateAddress(address) {
  const v = isIP(address);
  if (v === 4) {
    const parts = address.split(".").map(Number);
    const [a, b] = parts;
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64/10 (Wave5 parity)
    if (a === 0) return true;
    return false;
  }
  if (v === 6) {
    const h = address.toLowerCase();
    if (h === "::1" || h === "::") return true;
    if (/^fe[89ab][0-9a-f]:/.test(h)) return true; // link-local fe80::/10 (Wave5: fe81:: etc. too)
    if (/^f[cd][0-9a-f]{2}:/.test(h)) return true; // unique-local fc00::/7 (Wave5: fd12:: etc. too)
    // IPv4-mapped, dotted or hex form: judge by the embedded IPv4.
    const mappedDotted = /^::ffff:(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/.exec(h);
    if (mappedDotted) return isPrivateAddress(mappedDotted[1]);
    const mappedHex = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(h);
    if (mappedHex) {
      const hi = parseInt(mappedHex[1], 16);
      const lo = parseInt(mappedHex[2], 16);
      return isPrivateAddress(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`);
    }
    return false;
  }
  return true; // unparseable is not trusted
}

function lookupAll(hostname, lookupFn) {
  return new Promise((resolve) => {
    lookupFn(hostname, { all: true }, (err, addresses) => {
      if (err || !addresses || addresses.length === 0) resolve(null);
      else resolve(addresses.map((a) => a.address));
    });
  });
}

/** Allowlist check — the same rule as the client-side shape in
 *  src/workforce/browser-manager.ts, enforced here server-side.
 *  Returns { ok } or { ok:false, code, reason }. */
export function checkBrowserFetchAllowlist(rawUrl) {
  let url;
  try {
    url = new URL(String(rawUrl || "").trim());
  } catch {
    return { ok: false, code: "REFUSED_OFF_ALLOWLIST", reason: "Not a valid URL." };
  }
  if (url.protocol !== "https:") {
    return { ok: false, code: "REFUSED_SSRF_GUARD", reason: "Non-HTTP(S) schemes are refused." };
  }
  if (url.username || url.password) {
    return { ok: false, code: "REFUSED_SSRF_GUARD", reason: "URLs carrying credentials are refused." };
  }
  // Wave5 parity with the client shape: non-default port is a
  // different origin even on an allowlisted host (:443 normalises
  // away in URL, so url.port is "" for the real HTTPS origin).
  if (url.port !== "") {
    return { ok: false, code: "REFUSED_SSRF_GUARD", reason: "Non-default ports are refused." };
  }
  // Wave5: secret-shaped host/path refused, never echoed/recorded.
  if (SECRET_SHAPE.test(url.hostname) || SECRET_SHAPE.test(url.pathname)) {
    return { ok: false, code: "REFUSED_SECRET_SHAPED", reason: "Secret-shaped URL content is refused and never recorded." };
  }
  // Wave5: encoded path separators are path confusion (a decoding
  // fetcher could traverse out of the development scope).
  if (/%(?:2f|5c|252f|255c|252e)/i.test(url.pathname)) {
    return { ok: false, code: "REFUSED_SSRF_GUARD", reason: "Encoded path separators are refused (path-confusion guard)." };
  }
  if (url.hostname === "github.com") {
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const repoPath = `/${BROWSER_FETCH_REPO}`;
    if (path !== repoPath && !path.startsWith(`${repoPath}/`)) {
      return { ok: false, code: "REFUSED_OFF_ALLOWLIST", reason: "github.com — this repo only." };
    }
    const segments = path.split("/").filter(Boolean);
    const branchIdx = segments.findIndex((s) => ["tree", "blob", "commits"].includes(s));
    if (branchIdx >= 0) {
      const branch = segments[branchIdx + 1] ?? "";
      if (branch !== BROWSER_FETCH_ALLOWED_BRANCH) {
        // Wave5: never echo the branch segment into a recorded reason.
      return { ok: false, code: "REFUSED_OFF_ALLOWLIST", reason: "Branch is outside the scope — development only. No main, no production." };
      }
    }
    return { ok: true, url, code: null, reason: "In allowlist (github.com, this repo, development context)." };
  }
  if (url.hostname === "raw.githubusercontent.com") {
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const prefix = `/${BROWSER_FETCH_REPO}/development/`;
    if (!path.startsWith(prefix) && path !== prefix.replace(/\/$/, "")) {
      return { ok: false, code: "REFUSED_OFF_ALLOWLIST", reason: "raw.githubusercontent.com — same repo, development branch only." };
    }
    return { ok: true, url, code: null, reason: "In allowlist (raw.githubusercontent.com, this repo, development)." };
  }
  // Wave5: never echo the host (a subdomain can carry a token).
  return { ok: false, code: "REFUSED_OFF_ALLOWLIST", reason: "Host is not on the closed Stage 0 allowlist." };
}

function validatePayload(payload) {
  if (!isPlainObject(payload)) {
    return { error: fail("INVALID_REQUEST", "browser.fetch payload must be an object.", 400, "browser") };
  }
  const bad = unknownKey(payload, new Set(["url", "missionWorkId", "question"]));
  if (bad) {
    return { error: fail("INVALID_REQUEST", `Unknown parameter "${bad}" for browser.fetch.`, 400, "browser") };
  }
  if (typeof payload.url !== "string" || payload.url.trim().length === 0 || payload.url.length > 2048) {
    return { error: fail("INVALID_REQUEST", "url must be a non-empty string of at most 2048 characters.", 400, "browser") };
  }
  if (payload.missionWorkId !== undefined && typeof payload.missionWorkId !== "string") {
    return { error: fail("INVALID_REQUEST", "missionWorkId must be a string.", 400, "browser") };
  }
  if (payload.question !== undefined && typeof payload.question !== "string") {
    return { error: fail("INVALID_REQUEST", "question must be a string.", 400, "browser") };
  }
  return {
    url: payload.url.trim(),
    missionWorkId: payload.missionWorkId ?? null,
    question: payload.question ?? "",
  };
}

/** The browser.fetch gateway action. `deps` is injectable for
 *  tests: { fetchImpl, lookupFn }. Defaults are the real
 *  globals. Every refusal is a first-class outcome — the
 *  response names the refusal code, never a silent skip, never
 *  "no data". */
export async function handleBrowserFetch(payload, deps = {}) {
  const checked = validatePayload(payload);
  if (checked.error) return checked.error;
  const { url, missionWorkId, question } = checked;
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const lookupFn = deps.lookupFn ?? dnsLookup;

  // Mission binding is a gate concern (client-side 7-step gate,
  // step 3) — the gateway refuses a fetch with no mission
  // binding rather than serving an ungoverned read.
  if (!missionWorkId) {
    return fail("REFUSED_NO_MISSION", "browser.fetch requires an approved mission Work Ledger workId naming the fetch.", 400, "browser");
  }

  // Wave5: a secret-shaped question is refused, never echoed in
  // the envelope/record.
  if (SECRET_SHAPE.test(question)) {
    return fail("REFUSED_SECRET_SHAPED", "Secret-shaped question content is refused and never recorded.", 403, "browser");
  }

  // Allowlist BEFORE resolving (SSRF guard).
  const allowed = checkBrowserFetchAllowlist(url);
  if (!allowed.ok) {
    return fail(allowed.code, allowed.reason, 403, "browser");
  }

  // DNS resolution check — refuse anything resolving to a
  // private/internal address (DNS rebinding included).
  const addresses = await lookupAll(allowed.url.hostname, lookupFn);
  if (addresses === null) {
    return fail("REFUSED_SSRF_GUARD", "The host could not be resolved — the fetch is refused, not retried.", 403, "browser");
  }
  if (addresses.some(isPrivateAddress)) {
    return fail("REFUSED_SSRF_GUARD", "The host resolves to a private/internal address — the fetch is refused (SSRF guard).", 403, "browser");
  }

  // Wave5: query/fragment never reach the fetcher or any record
  // (they can carry tokens). The allowlist judged the path; the
  // fetchable/recordable form is path-only.
  allowed.url.search = "";
  allowed.url.hash = "";
  const recordUrl = String(allowed.url);

  // Fetch with manual redirect handling: a redirect leaving the
  // allowlist ends the fetch with a refusal, not a follow.
  let current = allowed.url;
  let res = null;
  for (let hop = 0; hop <= BROWSER_FETCH_MAX_REDIRECTS; hop += 1) {
    let attempt;
    try {
      attempt = await fetchImpl(String(current), { redirect: "manual" });
    } catch {
      return fail("BROWSER_FETCH_FAILED", "The fetch failed at the network — recorded as failed with its reason, never silently retried.", 502, "browser");
    }
    if (attempt.status >= 300 && attempt.status < 400) {
      const location = attempt.headers && typeof attempt.headers.get === "function"
        ? attempt.headers.get("location")
        : null;
      if (!location) {
        return fail("BROWSER_FETCH_FAILED", "The fetch returned a redirect with no location — recorded as failed.", 502, "browser");
      }
      let next;
      try {
        next = new URL(location, String(current));
      } catch {
        return fail("REFUSED_SSRF_GUARD", "The redirect target is not a valid URL — the fetch is refused.", 403, "browser");
      }
      const nextCheck = checkBrowserFetchAllowlist(String(next));
      if (!nextCheck.ok) {
        return fail(nextCheck.code, `Redirect leaves the allowlist — refusal, not follow. ${nextCheck.reason}`, 403, "browser");
      }
      const nextAddresses = await lookupAll(next.hostname, lookupFn);
      if (nextAddresses === null || nextAddresses.some(isPrivateAddress)) {
        return fail("REFUSED_SSRF_GUARD", "The redirect target resolves privately or cannot be resolved — the fetch is refused (SSRF guard).", 403, "browser");
      }
      next.search = "";
      next.hash = "";
      current = next;
      continue;
    }
    res = attempt;
    break;
  }
  if (!res) {
    return fail("BROWSER_FETCH_FAILED", "Too many redirects — recorded as failed, never silently retried.", 502, "browser");
  }
  if (!res.ok) {
    return fail("BROWSER_FETCH_FAILED", `The upstream answered ${res.status} — recorded as failed with its reason.`, 502, "browser");
  }
  let text = "";
  try {
    text = await res.text();
  } catch {
    return fail("BROWSER_FETCH_FAILED", "The upstream response could not be read — recorded as failed.", 502, "browser");
  }
  // Secret-shaped content is refused recursively — never
  // returned, even when the page is public.
  if (SECRET_SHAPE.test(text)) {
    return fail("REFUSED_SECRET_SHAPED", "The fetched page contains secret-shaped content — refused recursively, never returned.", 403, "browser");
  }
  const excerpt = text.slice(0, BROWSER_FETCH_CAP_CHARS);
  return envelope(true, "browser", {
    url: String(current),
    requestedUrl: recordUrl,
    excerpt,
    truncated: text.length > BROWSER_FETCH_CAP_CHARS,
    allowlistVersion: BROWSER_FETCH_ALLOWLIST_VERSION,
    missionWorkId,
    question,
    provenance: {
      source: String(current),
      sourceRef: missionWorkId,
      fetchedAt: Date.now(),
      freshness: "LIVE",
      truth: "UNVERIFIED",
      note: "Stage 0 fetch — raw excerpt, UNVERIFIED, never canonical, never a price or a fact.",
    },
  }, null, 200);
}
