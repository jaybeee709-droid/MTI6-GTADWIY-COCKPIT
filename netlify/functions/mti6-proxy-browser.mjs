// MTI6 — Browser Manager Stage 0 gateway action: browser.fetch
//
// SHADOW BOUNDARY (Wave9): Stage 0 is shadow/observe only. The
// proxy dispatch (mti6-proxy.mjs) refuses browser.fetch with
// REFUSED_NOT_STAGE_0 even for an authenticated caller — NO live
// fetch runs. handleBrowserFetch below is the hardened internal
// seam (allowlist/SSRF/cap, injected-deps tested) kept for the
// day Daniel separately rules live fetch; it is not wired to
// dispatch, and wiring it back is that ruling's build.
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
const SECRET_SHAPE = /(api[_-]?key|secret|password|passwd|private[_-]?key|seed phrase|mnemonic|-----BEGIN [A-Z ]*PRIVATE KEY-----|sk-(live|ant|proj)-[a-z0-9_-]+|sk-[a-z0-9_-]{20,}|(sk|rk)_(live|test)_[a-z0-9]{16,}|gh[pousr]_[a-z0-9]{6,}|github_pat_[a-z0-9_]+|glpat-[a-z0-9_-]{16,}|npm_[a-z0-9]{16,}|xox[baprs]-[a-z0-9-]+|AIza[a-z0-9_-]{10,}|(AKIA|ASIA)[A-Z0-9]{16}|eyJ[a-z0-9_-]{10,}\.[a-z0-9_-]{10,}\.[a-z0-9_-]+|Bearer\s+[a-z0-9_.-]{16,})/i;

// Wave6+Wave9 union, strictest wins, parity with
// src/workforce/browser-manager.ts containsSecretShape:
// percent-encoded secrets (ghp%5f…) are the same credential
// after any downstream decode, but the raw pattern misses them
// — they passed the allowlist, were fetched, and were echoed in
// the envelope. Wave9's single-decode secretShapedPart is
// subsumed by this bounded multi-pass test (which also handles
// malformed % sequences instead of failing open). Bounded
// decode for the test only; the decoded form is never recorded
// or returned.
function containsSecretShape(value) {
  let current = String(value ?? "");
  for (let pass = 0; pass < 3; pass += 1) {
    if (SECRET_SHAPE.test(current)) return true;
    let decoded;
    try { decoded = decodeURIComponent(current); }
    catch { decoded = current.replace(/%([0-9a-f]{2})/gi, (m, hex) => String.fromCharCode(parseInt(hex, 16))); }
    if (decoded === current) return false;
    current = decoded;
  }
  return SECRET_SHAPE.test(current);
}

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
    const nat64 = /^64:ff9b::([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(h);
    if (nat64) {
      const hi = parseInt(nat64[1], 16); const lo = parseInt(nat64[2], 16);
      return isPrivateAddress(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`);
    }
    if (h.startsWith("64:ff9b:")) return true;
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
  // Wave6+Wave9: secret-shaped host/path refused incl.
  // percent-encoded (multi-pass), never echoed/recorded (after
  // scheme/credential/port codes, parity with the client shape;
  // SSRF precedence above is unchanged).
  if (containsSecretShape(url.hostname) || containsSecretShape(url.pathname)) {
    return { ok: false, code: "REFUSED_SECRET_SHAPED", reason: "Secret-shaped URL content is refused and never recorded." };
  }
  // Wave5: encoded path separators are path confusion (a decoding
  // fetcher could traverse out of the development scope).
  if (/%(?:2f|5c|252f|255c|252e)/i.test(url.pathname)) {
    return { ok: false, code: "REFUSED_SSRF_GUARD", reason: "Encoded path separators are refused (path-confusion guard)." };
  }
  // Wave8 parity: dot segments carrying ;-parameters (..;/) are
  // path confusion for servers that strip parameters.
  if (url.pathname.split("/").some((seg) => [".", ".."].includes(seg.split(";")[0]))) {
    return { ok: false, code: "REFUSED_SSRF_GUARD", reason: "Dot-segment path parameters are refused (path-confusion guard)." };
  }
  if (url.hostname === "github.com") {
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const repoPath = `/${BROWSER_FETCH_REPO}`;
    if (path !== repoPath && !path.startsWith(`${repoPath}/`)) {
      return { ok: false, code: "REFUSED_OFF_ALLOWLIST", reason: "github.com — this repo only." };
    }
    const segments = path.split("/").filter(Boolean);
    // Wave8+Wave9 union: every branch-bearing segment shape
    // (raw/blame/edit/find/new/upload/delete/compare included)
    // must name development, as must archive/refs/heads/<branch>.
    // Wave31 parity: ;-parameters on any segment and .. range
    // segments are path confusion (client refused these first).
    if (url.pathname.includes(";")) {
      return { ok: false, code: "REFUSED_SSRF_GUARD", reason: "Path parameters are refused (path-confusion guard)." };
    }
    if (segments.some((seg) => seg.includes("...") || seg.includes(".."))) {
      return { ok: false, code: "REFUSED_OFF_ALLOWLIST", reason: "Ref ranges are outside the scope — development only. No main, no production." };
    }
    const branchIdx = segments.findIndex((s) => ["tree", "blob", "commits", "raw", "blame", "edit", "find", "new", "upload", "delete", "compare"].includes(s));
    const archiveIdx = segments.findIndex((s, i) => s === "archive" && segments[i + 1] === "refs" && segments[i + 2] === "heads");
    const tagIdx = segments.findIndex((seg, i) => seg === "archive" && segments[i + 1] === "refs" && segments[i + 2] === "tags");
    if (tagIdx >= 0) {
      return { ok: false, code: "REFUSED_OFF_ALLOWLIST", reason: "Tag archives are outside the scope — development only." };
    }
    // Wave31: only archive/refs/heads/development.(zip|tar.gz) is
    // in scope; archive/<ref>.zip, commit/<sha>, releases/<tag>
    // name main/a tag/no branch and refuse (client parity).
    const archiveAnyIdx = segments.findIndex((seg) => seg === "archive");
    if (archiveAnyIdx >= 0) {
      const shapeOk = archiveIdx === archiveAnyIdx &&
        (segments[archiveAnyIdx + 3] === `${BROWSER_FETCH_ALLOWED_BRANCH}.zip` ||
         segments[archiveAnyIdx + 3] === `${BROWSER_FETCH_ALLOWED_BRANCH}.tar.gz`) &&
        segments.length === archiveAnyIdx + 4;
      if (!shapeOk) {
        return { ok: false, code: "REFUSED_OFF_ALLOWLIST", reason: "Archive shape is outside the scope — development only. No main, no production." };
      }
    }
    if (segments.some((seg) => seg === "commit" || seg === "releases")) {
      return { ok: false, code: "REFUSED_OFF_ALLOWLIST", reason: "Commit/release shapes name no branch — outside the scope, development only." };
    }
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
    // Wave6+Wave8 union, strictest wins: an unknown-parameter
    // name is caller text and is NEVER echoed — Wave8 refused to
    // echo a secret-shaped name, and Wave6's encoded-secret rule
    // means even a name passing the raw pattern could be a
    // percent-encoded credential (ghp%5f…). No echo at all.
    return { error: fail("INVALID_REQUEST", "Unknown parameter for browser.fetch (name never echoed — it could be credential-shaped).", 400, "browser") };
  }
  if (typeof payload.url !== "string" || payload.url.trim().length === 0 || payload.url.length > 2048) {
    return { error: fail("INVALID_REQUEST", "url must be a non-empty string of at most 2048 characters.", 400, "browser") };
  }
  if (payload.missionWorkId !== undefined && (typeof payload.missionWorkId !== "string" || payload.missionWorkId.length > 256)) {
    return { error: fail("INVALID_REQUEST", "missionWorkId must be a string of at most 256 characters.", 400, "browser") };
  }
  if (payload.question !== undefined && (typeof payload.question !== "string" || payload.question.length > 2000)) {
    return { error: fail("INVALID_REQUEST", "question must be a string of at most 2000 characters.", 400, "browser") };
  }
  if ((payload.missionWorkId ?? "").length > 200 || (payload.question ?? "").length > 2000) {
    return { error: fail("INVALID_REQUEST", "missionWorkId/question exceed record caps.", 400, "browser") };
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
  if (typeof fetchImpl !== "function" || typeof lookupFn !== "function") {
    return fail("BROWSER_FETCH_FAILED", "The fetch is not configured — recorded as failed, never silently retried.", 502, "browser");
  }

  // Mission binding is a gate concern (client-side 7-step gate,
  // step 3) — the gateway refuses a fetch with no mission
  // binding rather than serving an ungoverned read.
  if (!missionWorkId) {
    return fail("REFUSED_NO_MISSION", "browser.fetch requires an approved mission Work Ledger workId naming the fetch.", 400, "browser");
  }

  // Wave5+Wave6+Wave8+Wave9 union: missionWorkId and question
  // are echoed in the envelope/provenance record — secret-shaped
  // content (raw or percent-encoded; missionWorkId is known
  // present here, REFUSED_NO_MISSION ran above) is refused,
  // never recorded. The encoded-aware test subsumes both
  // sides' raw SECRET_SHAPE mission checks.
  if (containsSecretShape(question) || containsSecretShape(missionWorkId)) {
    return fail("REFUSED_SECRET_SHAPED", "Secret-shaped question/mission content is refused and never recorded.", 403, "browser");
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
    // Bounded read: an unbounded upstream body must not be held
    // whole in memory to produce a 1,500-char excerpt. Bodies
    // past the cap are refused as failed, never truncated into
    // a partial "excerpt" that hides the refusal.
    const MAX_BODY_CHARS = 262144;
    if (res.body && typeof res.body.getReader === "function") {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let total = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value ? value.byteLength : 0;
        if (total > MAX_BODY_CHARS) {
          try { await reader.cancel(); } catch { /* already closed */ }
          return fail("BROWSER_FETCH_FAILED", "The upstream response exceeded the bounded read cap — recorded as failed.", 502, "browser");
        }
        text += decoder.decode(value, { stream: true });
      }
      text += decoder.decode();
    } else {
      text = await res.text();
      if (typeof text !== "string" || text.length > MAX_BODY_CHARS) {
        return fail("BROWSER_FETCH_FAILED", "The upstream response exceeded the bounded read cap — recorded as failed.", 502, "browser");
      }
    }
  } catch {
    return fail("BROWSER_FETCH_FAILED", "The upstream response could not be read — recorded as failed.", 502, "browser");
  }
  // Secret-shaped content is refused recursively — never
  // returned, even when the page is public.
  if (containsSecretShape(text)) {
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
