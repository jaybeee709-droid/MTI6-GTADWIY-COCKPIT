// MTI6 proxy — shared helpers and limits. Split from netlify/functions/mti6-proxy.mjs (v264,
// move-only refactor): behavior unchanged. The entry file keeps the
// handler, the 24-action allowlist, and all Netlify env reads; handlers
// in this module receive keys/config as parameters from the entry.

export const MAX_BODY_BYTES = 65536;
export const MAX_BBOX_SPAN_DEG = 12;
export const UPSTREAM_TIMEOUT_MS = 10000;
export const MAX_RADIUS_M = 10000;
export const MAX_LIMIT = 50;

export function envelope(ok, source, data, error, status) {
  const body = { ok, source, timestamp: new Date().toISOString() };
  if (ok) {
    body.data = data;
  } else {
    body.error = error;
  }
  return Response.json(body, { status });
}

export function fail(code, message, status, source, extra) {
  // extra (e.g. { retryAfter }) rides on the error object so the
  // dispatcher can open the guard circuit for the provider's own
  // stated wait; never carries secrets or upstream bodies.
  const error = { code, message };
  if (extra && typeof extra === "object")
    for (const k of Object.keys(extra)) if (extra[k] != null) error[k] = extra[k];
  return envelope(false, source || "gateway", null, error, status);
}

export function isPlainObject(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

export function unknownKey(payload, allowed) {
  for (const k of Object.keys(payload)) {
    if (!allowed.has(k)) return k;
  }
  return null;
}

export function isIntInRange(v, min, max) {
  return typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;
}

export function isFiniteNumber(v) {
  return typeof v === "number" && Number.isFinite(v);
}

// --- SSRF host truth (gateway hardening, 2026-12-19) -------------
// One home for "is this host private/reserved/metadata" so every
// env-configured base URL that receives a key/token (STAR base,
// WS relay, Control Plane) and every caller-supplied URL a
// provider will fetch (AssemblyAI audio) judges hosts the same
// way. Hostname-only: a public name that RESOLVES privately is
// DNS rebinding and needs a resolver check at fetch time (the
// browser.fetch seam does that); this helper never claims to
// cover it. URL parsing already normalises exotic IPv4 forms
// (2130706433, 0x7f000001, 0177.0.0.1 -> 127.0.0.1).
export function isPrivateOrReservedHost(rawHost) {
  if (typeof rawHost !== "string" || rawHost.length === 0) return true;
  let host = rawHost.trim().toLowerCase().replace(/\.$/, "");
  if (host.startsWith("[") && host.endsWith("]")) host = host.slice(1, -1);
  if (host === "localhost" || host.endsWith(".localhost") ||
      host.endsWith(".local") || host.endsWith(".internal") ||
      host === "metadata.google.com" || host === "metadata") return true;
  const v4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (v4) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    if (a === 0 || a === 10 || a === 127 || a >= 224) return true;
    if (a === 169 && b === 254) return true; // link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64/10
    if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking
    if (a === 192 && b === 0) return true; // 192.0.0/24 + TEST-NET-1 192.0.2/24
    if (a === 198 && b === 51) return true; // TEST-NET-2
    if (a === 203 && b === 0) return true; // TEST-NET-3
    if (a === 192 && b === 88) return true; // 6to4 relay anycast (deprecated)
    return false;
  }
  if (host.includes(":")) {
    const h = host;
    if (h === "::1" || h === "::") return true;
    if (/^fe[89ab][0-9a-f]:/.test(h)) return true; // link-local fe80::/10
    if (/^f[cd][0-9a-f]{2}:/.test(h)) return true; // unique-local fc00::/7
    if (/^ff[0-9a-f]{2}:/.test(h)) return true; // multicast
    if (h.startsWith("2001:db8:") || h === "2001:db8::") return true; // documentation
    // IPv4-mapped / NAT64: judge by the embedded IPv4.
    const mappedDotted = /^::ffff:(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/.exec(h);
    if (mappedDotted) return isPrivateOrReservedHost(mappedDotted[1]);
    const hexPair = /^(?:::ffff:|64:ff9b::)([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(h);
    if (hexPair) {
      const hi = parseInt(hexPair[1], 16); const lo = parseInt(hexPair[2], 16);
      return isPrivateOrReservedHost(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`);
    }
    if (h.startsWith("64:ff9b:")) return true; // NAT64 forms we cannot decode
    return false;
  }
  return false; // a public DNS name (rebinding is a resolver-time check)
}

export function isLoopbackHost(rawHost) {
  if (typeof rawHost !== "string") return false;
  const host = rawHost.trim().toLowerCase().replace(/\.$/, "");
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "::1";
}

// Validate an operator-configured base URL that will receive a
// secret (key/token in a header). https + public host only;
// loopback http allowed solely for local development when the
// caller opts in. No embedded credentials, query, or fragment.
// Returns the normalised base (no trailing slash) or null —
// callers answer NOT_CONFIGURED, never fall back silently and
// never send the secret to an unvalidated origin.
export function validSecretBaseUrl(raw, { allowLoopbackHttp = false } = {}) {
  if (typeof raw !== "string" || raw.trim().length === 0 || raw.length > 2048) return null;
  let url;
  try { url = new URL(raw.trim()); } catch { return null; }
  if (url.username || url.password || url.search || url.hash) return null;
  const loopback = isLoopbackHost(url.hostname);
  if (url.protocol === "http:" && allowLoopbackHttp && loopback) {
    return url.href.replace(/\/+$/, "");
  }
  if (url.protocol !== "https:") return null;
  if (isPrivateOrReservedHost(url.hostname)) return null;
  return url.href.replace(/\/+$/, "");
}

// --- Cache + dedupe + Retry-After helpers (2026-12-29) ----------
// Shared so every gateway module judges freshness, bounds its
// in-memory cache, collapses concurrent identical upstream work,
// and reads Retry-After the same way. Pure/in-memory only: a cold
// start is EMPTY, nothing here persists or invents a value.

// Retry-After is either delta-seconds or an HTTP-date (RFC 9110).
// Returns ms to wait (>= 0, capped at maxMs), or null when the
// header is absent/unparseable — callers then use their own
// default cooldown, never a guessed provider instruction.
export function parseRetryAfterMs(value, nowMs = Date.now(), maxMs = 86400000) {
  if (value === null || value === undefined) return null;
  const raw = String(value).trim();
  if (!raw) return null;
  const cap = Number.isFinite(maxMs) && maxMs > 0 ? maxMs : 86400000;
  if (/^\d+$/.test(raw)) return Math.min(Number(raw) * 1000, cap);
  const at = Date.parse(raw);
  if (!Number.isFinite(at)) return null;
  const now = Number.isFinite(nowMs) ? nowMs : Date.now();
  return Math.min(Math.max(at - now, 0), cap);
}

// Freshness decision for an entry stamped { at } (epoch ms):
// FRESH inside ttlMs, STALE_EMERGENCY inside staleMs (labelled,
// emergency only), EXPIRED beyond, EMPTY when absent/malformed.
export function ttlCacheDecision(entry, nowMs, { ttlMs = 0, staleMs = 0 } = {}) {
  if (!entry || !Number.isFinite(entry.at)) return { state: "EMPTY", ageMs: null, serve: false };
  const ageMs = (Number.isFinite(nowMs) ? nowMs : Date.now()) - entry.at;
  if (ttlMs > 0 && ageMs <= ttlMs) return { state: "FRESH", ageMs, serve: true };
  if (staleMs > 0 && ageMs <= staleMs) return { state: "STALE_EMERGENCY", ageMs, serve: true };
  return { state: "EXPIRED", ageMs, serve: false };
}

// Bounded LRU-ish set: re-setting a key refreshes its position;
// oldest entries evict first so a warm instance cannot grow a
// cache without limit. Returns the evicted count.
export function setBoundedCacheEntry(map, key, entry, maxEntries = 256) {
  if (map.has(key)) map.delete(key);
  map.set(key, entry);
  const max = Number.isInteger(maxEntries) && maxEntries > 0 ? maxEntries : 256;
  let evicted = 0;
  while (map.size > max) { map.delete(map.keys().next().value); evicted++; }
  return evicted;
}

// In-flight dedupe: concurrent callers with the same key share
// one execution; later callers (after settle) run fresh. `joined`
// tells a caller it shared another caller's work — e.g. so it can
// clone a shared Response body before consuming it. Failures are
// shared by joiners but never cached past settle.
export function createInflightDedupe() {
  const inflight = new Map();
  return {
    run(key, fn) {
      const existing = inflight.get(key);
      if (existing) return { promise: existing, joined: true };
      const promise = (async () => fn())();
      inflight.set(key, promise);
      const done = () => { if (inflight.get(key) === promise) inflight.delete(key); };
      promise.then(done, done);
      return { promise, joined: false };
    },
    clear() { inflight.clear(); },
    get size() { return inflight.size; },
  };
}
