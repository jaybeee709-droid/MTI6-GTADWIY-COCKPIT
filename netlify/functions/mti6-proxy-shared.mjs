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

export function fail(code, message, status, source) {
  return envelope(false, source || "gateway", null, { code, message }, status);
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
