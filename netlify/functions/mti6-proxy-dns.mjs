// MTI6 proxy — dns.lookup (API Tier 9, 2026-12-13).
// Cloudflare DNS-over-HTTPS is keyless, but the upstream answers
// HTTP 400 to a plain application/json Accept; it requires
// application/dns-json, which the browser fetchJson does not
// send. This narrowly scoped gateway action sets that header
// server-side, validates the hostname and record type against
// allowlists, and calls the FIXED Cloudflare upstream only —
// no caller-supplied URL, host, or header ever reaches the
// network, so there is no SSRF surface. No key exists on either
// side; nothing is logged except the action name by the entry.
// Observation only: a DNS answer is identity evidence for bot
// discovery review, never verification or a trust verdict.
// Upstream failure answers DATA_UNAVAILABLE — never invented
// records, never a zero.
import { envelope, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

const DNS_TYPES = new Set(["A", "AAAA", "CNAME", "MX", "TXT"]);
const HOSTNAME = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

function fail(code, message, status) {
  return envelope(false, "cloudflare-doh", null, { code, message }, status);
}

export function validateDnsLookupPayload(payload) {
  if (!isPlainObject(payload)) {
    return { error: fail("INVALID_REQUEST", "dns.lookup payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set(["name", "type"]));
  if (bad) {
    return { error: fail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for dns.lookup.", 400) };
  }
  const name = typeof payload.name === "string" ? payload.name.trim().toLowerCase().replace(/\.$/, "") : "";
  if (name.length < 4 || name.length > 253 || !HOSTNAME.test(name) || !/\.[a-z]{2,}$/.test(name)) {
    return { error: fail("INVALID_REQUEST", "name must be a plain hostname (no scheme, port, or path).", 400) };
  }
  const type = payload.type === undefined ? "A" : payload.type;
  if (typeof type !== "string" || !DNS_TYPES.has(type)) {
    return { error: fail("INVALID_REQUEST", "type must be one of A, AAAA, CNAME, MX, TXT.", 400) };
  }
  return { name, type };
}

export async function handleDnsLookup(payload, fetchImpl = fetch) {
  const checked = validateDnsLookupPayload(payload === undefined ? {} : payload);
  if (checked.error) return checked.error;
  const url =
    "https://cloudflare-dns.com/dns-query?name=" +
    encodeURIComponent(checked.name) +
    "&type=" +
    encodeURIComponent(checked.type);
  let res;
  try {
    res = await fetchImpl(url, {
      headers: { Accept: "application/dns-json" },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    return fail("DATA_UNAVAILABLE", "DNS-over-HTTPS upstream unreachable. Nothing is invented.", 502);
  }
  if (!res || !res.ok) {
    return fail("DATA_UNAVAILABLE", "DNS-over-HTTPS upstream did not answer. Nothing is invented.", 502);
  }
  let data;
  try {
    data = await res.json();
  } catch {
    return fail("DATA_UNAVAILABLE", "DNS-over-HTTPS upstream answered non-JSON. Nothing is invented.", 502);
  }
  if (!isPlainObject(data) || typeof data.Status !== "number") {
    return fail("DATA_UNAVAILABLE", "DNS-over-HTTPS answer had no Status. Nothing is invented.", 502);
  }
  // Pass through only the fields the client parser carries.
  return envelope(true, "cloudflare-doh", {
    Status: data.Status,
    TC: data.TC === true,
    RD: data.RD === true,
    RA: data.RA === true,
    AD: data.AD === true,
    CD: data.CD === true,
    Answer: Array.isArray(data.Answer) ? data.Answer.slice(0, 10) : [],
  }, null, 200);
}
