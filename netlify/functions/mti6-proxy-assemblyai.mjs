// MTI6 AssemblyAI pre-recorded STT seam (2026-12-18, lane 4/12).
// Spec: lane8 assemblyai-seam.md + full-hookup lane01. Truth:
// NOT_CONNECTED until MTI6_ASSEMBLYAI_API_KEY is placed in Netlify
// (Deploy Previews, server-side only) AND one genuine dated call
// succeeds. Presence alone is never "live". Absent env answers
// NOT_CONFIGURED 503 with zero upstream calls.
//
// Scope is deliberately narrow: pre-recorded transcription only.
// Streaming/real-time, LLM Gateway (bills from first request, not
// covered by the $50 free credit), diarization, summarization,
// PII/medical/keyterms and client webhook_url are REFUSED by
// allowlist construction, not merely unused. Auth is the raw key
// in the `authorization` header, NO Bearer prefix (documented
// 401 cause). Key value is never logged, echoed, or returned.
//
// Caps (preview discipline, below free limits of 5 parallel jobs):
// max 2 concurrent submits and 20 new jobs/day per warm instance
// (best-effort memory counters, never labelled a hard global cap),
// audio truncated server-side at 120s via audio_end_at (billing
// basis for truncated files is UNMEASURED; the live test uses a
// <=10s non-personal sample and re-checks balance). Guard budget
// assemblyai 16+4 observe sits in front of this in the dispatcher.
//
// Polling: submit, then poll GET /v2/transcript/{id} >=3s apart.
// A Netlify sync function cannot poll for a minute, so one call
// polls at most ASSEMBLYAI_MAX_POLLS_PER_CALL times and then
// answers PENDING with the transcriptId; the caller re-calls with
// { transcriptId } to fetch status (no new job, no day-cap spend).
// 401 -> AUTH_REJECTED (stop, fix key, never regenerate blindly).
// 402/403/429 -> QUOTA (stop; never auto-pay, never add a card).

import { envelope, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const ASSEMBLYAI_ENV = "MTI6_ASSEMBLYAI_API_KEY";
export const ASSEMBLYAI_BASE = "https://api.assemblyai.com";
export const ASSEMBLYAI_MAX_CONCURRENT = 2;
export const ASSEMBLYAI_MAX_JOBS_PER_DAY = 20;
export const ASSEMBLYAI_MAX_AUDIO_SEC = 120;
export const ASSEMBLYAI_POLL_INTERVAL_MS = 3000;
export const ASSEMBLYAI_MAX_POLLS_PER_CALL = 2;
export const ASSEMBLYAI_MAX_STATUS_PER_DAY = 120;
const MAX_TEXT_CHARS = 20000;
// Short language allowlist (official language_code enum subset).
export const ASSEMBLYAI_LANGUAGES = new Set([
  "en", "en_us", "en_uk", "en_au", "es", "fr", "de", "it", "pt",
  "nl", "ja", "ko", "zh", "hi", "ar", "ru", "uk", "pl", "tr",
]);

export function readAssemblyAiConfig(env = {}) {
  const raw = typeof env[ASSEMBLYAI_ENV] === "string" ? env[ASSEMBLYAI_ENV].trim() : "";
  return { apiKey: raw || null, configured: raw.length > 0, envName: ASSEMBLYAI_ENV };
}

// Per-warm-instance counters. Honest limit: resets on cold start
// and is not shared across instances; the guard budget + Daniel's
// balance re-check are the other layers. Never a hard-cap claim.
const counters = { concurrent: 0, day: "", jobsToday: 0, statusToday: 0 };
export function __resetAssemblyAiCountersForTest() {
  counters.concurrent = 0; counters.day = ""; counters.jobsToday = 0; counters.statusToday = 0;
}

function fail(code, message, status, extra) {
  return envelope(false, "assemblyai", null, { code, message, ...(extra || {}) }, status);
}

function validateAudioUrl(value) {
  if (typeof value !== "string" || value.length > 2048) return null;
  let u;
  try { u = new URL(value); } catch { return null; }
  if (u.protocol !== "https:" || u.username || u.password) return null;
  if (u.port && u.port !== "443") return null;
  const host = u.hostname.toLowerCase().replace(/\.$/, "");
  if (host === "localhost" || host.endsWith(".localhost") ||
      host.endsWith(".local") || host.endsWith(".internal")) return null;
  // Reject private/loopback/link-local IP literals; AssemblyAI
  // fetches the URL, MTI6 never does, but the key must not be
  // usable to reach non-public hosts.
  const m = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (m) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    if (a === 10 || a === 127 || a === 0 || (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168) || (a === 169 && b === 254) || a >= 224 ||
        (a === 100 && b >= 64 && b <= 127) || // CGNAT 100.64/10
        (a === 198 && (b === 18 || b === 19)) || // benchmarking 198.18/15
        (a === 192 && b === 0) || (a === 198 && b === 51) ||
        (a === 203 && b === 0)) return null; // reserved/doc ranges
  }
  if (host.startsWith("[") || host.includes(":")) return null; // no IP-literal v6
  return u.toString();
}

async function callUpstream(fetchImpl, apiKey, path, init) {
  const opts = {
    ...init,
    headers: { authorization: apiKey, "Content-Type": "application/json" },
  };
  if (typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function") {
    opts.signal = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
  }
  let res;
  try {
    res = await fetchImpl(ASSEMBLYAI_BASE + path, opts);
  } catch {
    return { error: fail("UPSTREAM_ERROR", "AssemblyAI unreachable; no transcript invented. Truth stays NOT_CONNECTED until a genuine call succeeds.", 502) };
  }
  if (res.status === 401) {
    return { error: fail("AUTH_REJECTED", "AssemblyAI refused the key (401). Stop: check the Netlify variable name/value via the secure flow; do not regenerate blindly.", 502) };
  }
  if (res.status === 402 || res.status === 403 || res.status === 429) {
    const retryAfter = res.headers && typeof res.headers.get === "function"
      ? Number(res.headers.get("retry-after")) : NaN;
    return { error: fail("QUOTA", "AssemblyAI quota/balance stop (" + res.status + "). No retry loop, never auto-pay, never add a card.", 429,
      Number.isFinite(retryAfter) && retryAfter > 0 ? { retryAfterSec: retryAfter } : undefined) };
  }
  if (!res.ok) {
    // Never echo raw upstream bodies (may carry account data).
    return { error: fail("UPSTREAM_ERROR", "AssemblyAI upstream error (" + res.status + "); no transcript invented.", 502) };
  }
  let data;
  try { data = await res.json(); } catch {
    return { error: fail("UPSTREAM_ERROR", "AssemblyAI returned unreadable data; no transcript invented.", 502) };
  }
  return { data };
}

function shapeTranscript(data) {
  // Malformed 200 must not masquerade as PENDING (false "job
  // accepted"): require a real id + a known upstream status.
  const id = isPlainObject(data) && typeof data.id === "string" && data.id ? data.id : null;
  const status = isPlainObject(data) && typeof data.status === "string" ? data.status : "unknown";
  if (!id || !["queued", "processing", "completed", "error"].includes(status)) {
    return fail("UPSTREAM_ERROR", "AssemblyAI returned an unexpected shape; no transcript invented.", 502);
  }
  if (status === "completed") {
    const text = typeof data.text === "string" ? data.text.slice(0, MAX_TEXT_CHARS) : "";
    return envelope(true, "assemblyai", {
      provider: "assemblyai", state: "COMPLETED", transcriptId: id, text,
      durationSec: typeof data.audio_duration === "number" ? data.audio_duration : null,
      languageCode: typeof data.language_code === "string" ? data.language_code : null,
      truncatedToSec: ASSEMBLYAI_MAX_AUDIO_SEC,
      note: "Pre-recorded STT only; add-ons/streaming/LLM Gateway refused. Duration null = UNKNOWN, never zero.",
    }, null, 200);
  }
  if (status === "error") {
    return fail("UPSTREAM_ERROR", "AssemblyAI reported a transcription error; upstream detail withheld, no transcript invented.", 502);
  }
  return envelope(true, "assemblyai", {
    provider: "assemblyai", state: "PENDING", upstreamStatus: status, transcriptId: id,
    note: "Job accepted, not finished. Re-call assemblyai.transcribe with { transcriptId } to fetch status; that makes no new job.",
  }, null, 200);
}

/** assemblyai.transcribe — submit { audioUrl, languageCode? } or
 *  fetch status { transcriptId }. deps: { fetchImpl, sleep,
 *  pollIntervalMs, maxPollsPerCall, now } for fake-fetch tests. */
export async function handleAssemblyAiTranscribe(payload, config, deps = {}) {
  const p = payload === undefined ? {} : payload;
  if (!isPlainObject(p)) return fail("INVALID_REQUEST", "Payload must be an object.", 400);
  const bad = unknownKey(p, new Set(["audioUrl", "languageCode", "transcriptId"]));
  if (bad) {
    return fail("INVALID_REQUEST",
      "Refused parameter: " + bad + ". Only audioUrl/languageCode or transcriptId are accepted; streaming, LLM Gateway, add-ons and webhook_url are refused.", 400);
  }
  const fetchStatusOnly = p.transcriptId !== undefined;
  if (fetchStatusOnly && (p.audioUrl !== undefined || p.languageCode !== undefined)) {
    return fail("INVALID_REQUEST", "Send either transcriptId (status) or audioUrl (new job), not both.", 400);
  }
  let audioUrl = null;
  if (fetchStatusOnly) {
    if (typeof p.transcriptId !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(p.transcriptId)) {
      return fail("INVALID_REQUEST", "transcriptId shape refused.", 400);
    }
  } else {
    audioUrl = validateAudioUrl(p.audioUrl);
    if (!audioUrl) return fail("INVALID_REQUEST", "audioUrl must be a public https URL (no credentials, no private hosts).", 400);
    if (p.languageCode !== undefined && !ASSEMBLYAI_LANGUAGES.has(p.languageCode)) {
      return fail("INVALID_REQUEST", "languageCode not in the MTI6 allowlist.", 400);
    }
  }

  const cfg = config || readAssemblyAiConfig({});
  if (!cfg.configured || !cfg.apiKey) {
    return fail("NOT_CONFIGURED",
      "AssemblyAI is NOT_CONNECTED: place " + ASSEMBLYAI_ENV + " in Netlify (Deploy Previews, server-side) via Daniel's secure tap, then one tiny dated test. No call was made.", 503);
  }
  const fetchImpl = typeof deps.fetchImpl === "function" ? deps.fetchImpl : fetch;
  const sleep = typeof deps.sleep === "function"
    ? deps.sleep : (ms) => new Promise((r) => setTimeout(r, ms));
  const pollIntervalMs = Number.isInteger(deps.pollIntervalMs) && deps.pollIntervalMs >= 0
    ? deps.pollIntervalMs : ASSEMBLYAI_POLL_INTERVAL_MS;
  const maxPolls = Number.isInteger(deps.maxPollsPerCall) && deps.maxPollsPerCall >= 0
    ? Math.min(deps.maxPollsPerCall, 20) : ASSEMBLYAI_MAX_POLLS_PER_CALL;

  if (fetchStatusOnly) {
    // Status fetches are unauthenticated by design (unguessable ID
    // is the credential): bound enumeration hammering per instance.
    const sDay = new Date(typeof deps.now === "function" ? deps.now() : Date.now()).toISOString().slice(0, 10);
    if (counters.day !== sDay) { counters.day = sDay; counters.jobsToday = 0; counters.statusToday = 0; }
    if (counters.statusToday >= ASSEMBLYAI_MAX_STATUS_PER_DAY) {
      return fail("QUOTA", "MTI6 preview cap: " + ASSEMBLYAI_MAX_STATUS_PER_DAY +
        " AssemblyAI status fetches/day per instance. Stop; a fresh Daniel tap raises it.", 429);
    }
    counters.statusToday += 1;
    const r = await callUpstream(fetchImpl, cfg.apiKey,
      "/v2/transcript/" + encodeURIComponent(p.transcriptId), { method: "GET" });
    return r.error || shapeTranscript(r.data);
  }

  const now = typeof deps.now === "function" ? deps.now() : Date.now();
  const day = new Date(now).toISOString().slice(0, 10);
  if (counters.day !== day) { counters.day = day; counters.jobsToday = 0; }
  if (counters.jobsToday >= ASSEMBLYAI_MAX_JOBS_PER_DAY) {
    return fail("QUOTA", "MTI6 preview cap reached (" + ASSEMBLYAI_MAX_JOBS_PER_DAY +
      " new jobs/day per instance). Stop; a fresh Daniel tap raises it.", 429);
  }
  if (counters.concurrent >= ASSEMBLYAI_MAX_CONCURRENT) {
    return fail("QUOTA", "MTI6 preview cap: " + ASSEMBLYAI_MAX_CONCURRENT +
      " concurrent AssemblyAI jobs per instance. Try again shortly.", 429);
  }
  counters.concurrent += 1;
  counters.jobsToday += 1;
  try {
    const body = { audio_url: audioUrl, audio_end_at: ASSEMBLYAI_MAX_AUDIO_SEC * 1000 };
    if (p.languageCode !== undefined) body.language_code = p.languageCode;
    const submitted = await callUpstream(fetchImpl, cfg.apiKey, "/v2/transcript",
      { method: "POST", body: JSON.stringify(body) });
    if (submitted.error) return submitted.error;
    let data = submitted.data;
    let polls = 0;
    while ((data.status === "queued" || data.status === "processing") &&
           typeof data.id === "string" && polls < maxPolls) {
      await sleep(pollIntervalMs);
      polls += 1;
      const r = await callUpstream(fetchImpl, cfg.apiKey,
        "/v2/transcript/" + encodeURIComponent(data.id), { method: "GET" });
      if (r.error) return r.error;
      data = r.data;
    }
    return shapeTranscript(data);
  } finally {
    counters.concurrent -= 1;
  }
}
