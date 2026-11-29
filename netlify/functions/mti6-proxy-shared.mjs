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
