import { envelope, isPlainObject, unknownKey } from "./mti6-proxy-shared.mjs";

// MTI6 proxy — STAR chat (OpenRouter / Anthropic / Gemini). Split from netlify/functions/mti6-proxy.mjs (v264,
// move-only refactor): behavior unchanged. The entry file keeps the
// handler, the 24-action allowlist, and all Netlify env reads; handlers
// in this module receive keys/config as parameters from the entry.

// v246 (2026-11-25): STAR fallback chain — Claude first, then
// Gemini. The owner confirmed both keys sit in Netlify as
// secrets (dashboard check, names only) but nothing in the app
// calls them. Model IDs verified live against the providers'
// public docs the same day: claude-sonnet-5-5 is Anthropic's
// current Sonnet (models overview checked Nov 22, 2026;
// Messages API POST /v1/messages, anthropic-version 2026-10-21
// per the official quickstart — that version rejects
// temperature/top_p/top_k, so none is sent); gemini-3.8-flash
// is Google's current stable Flash on the Gemini API models
// page (ai.google.dev, crawled Nov 25, 2026; generateContent
// v1beta, key in the documented ?key= parameter). Whether the
// Anthropic/Gemini accounts have credits or quota is UNKNOWN
// until a real call goes through one of them — the chain fails
// honestly per provider and reports what it actually did.
const ANTHROPIC_BASE_URL = "https://api.anthropic.com/v1";
const ANTHROPIC_VERSION = "2026-10-21";
const ANTHROPIC_MODEL = "claude-sonnet-5-5";
// One output cap for EVERY STAR provider leg (OpenRouter
// max_tokens, Anthropic max_tokens, Gemini maxOutputTokens) so
// no leg can bill an unbounded completion if the chain rotates.
export const STAR_MAX_TOKENS = 1024;
const ANTHROPIC_MAX_TOKENS = STAR_MAX_TOKENS;
const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const GEMINI_MODEL = "gemini-3.8-flash";
// 2026-12-11 AI Studio check: free-tier quota was NOT exhausted
// (2/20 RPD) and gemini-3.8-flash was available; the forced
// fallback failure was a Google-side 503 (capacity). So the
// Gemini leg retries 503 with bounded backoff, then falls to a
// lighter free-tier model before giving up. No billing or key
// change is involved; every attempt is counted and reported.
const GEMINI_FALLBACK_MODEL = "gemini-3.5-flash-lite";
export const GEMINI_MODELS = [GEMINI_MODEL, GEMINI_FALLBACK_MODEL];
const GEMINI_MAX_OUTPUT_TOKENS = STAR_MAX_TOKENS;
// Bounded Gemini leg: per-attempt timeout, whole-leg deadline
// (backoff included), and a hard attempt cap per model. Only
// 503 (capacity) is retried on the same model; any other
// failure moves straight to the fallback model, and a failure
// there ends the leg honestly.
export const GEMINI_ATTEMPT_TIMEOUT_MS = 8000;
export const GEMINI_BUDGET_MS = 20000;
export const GEMINI_MAX_ATTEMPTS = [3, 2];
export const GEMINI_BACKOFF_MS = [500, 1500];
const STAR_TIMEOUT_MS = 30000;
const STAR_MAX_MESSAGES = 12;
const STAR_MAX_CONTENT_CHARS = 2000;
const STAR_ROLES = new Set(["system", "user", "assistant"]);

// ------------------------------------------------------------------
// STAR chat (star.chat) — same discipline as the transit actions:
// validate first (no upstream call for bad input), require the
// server-side key, normalize everything that comes back.
// ------------------------------------------------------------------

// Retry-After passthrough (seconds or HTTP-date kept verbatim as
// a string; dispatcher parses seconds for the guard circuit).
function retryAfterOf(res) {
  try { return res.headers && res.headers.get ? res.headers.get("retry-after") : null; }
  catch { return null; }
}
function starFail(code, message, status, extra) {
  const error = { code, message };
  if (extra) {
    for (const k of Object.keys(extra)) error[k] = extra[k];
  }
  return envelope(false, "star", null, error, status);
}

// Server-side validation for star.chat. Returns { messages } on
// success or { error } (a Response) on failure.
function validateStarChat(payload) {
  if (!isPlainObject(payload)) {
    return { error: starFail("INVALID_REQUEST", "star.chat payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set(["messages"]));
  if (bad) {
    return { error: starFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for star.chat.", 400) };
  }
  const messages = payload.messages;
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > STAR_MAX_MESSAGES) {
    return { error: starFail("INVALID_REQUEST", "messages must be an array of 1 to " + STAR_MAX_MESSAGES + " entries.", 400) };
  }
  for (const m of messages) {
    if (!isPlainObject(m)) {
      return { error: starFail("INVALID_REQUEST", "Each message must be an object.", 400) };
    }
    const badKey = unknownKey(m, new Set(["role", "content"]));
    if (badKey) {
      return { error: starFail("INVALID_REQUEST", "Unknown message field \"" + badKey + "\".", 400) };
    }
    if (typeof m.role !== "string" || !STAR_ROLES.has(m.role)) {
      return { error: starFail("INVALID_REQUEST", "Message role must be system, user, or assistant.", 400) };
    }
    if (typeof m.content !== "string" || m.content.length < 1 || m.content.length > STAR_MAX_CONTENT_CHARS) {
      return { error: starFail("INVALID_REQUEST", "Message content must be a string of 1 to " + STAR_MAX_CONTENT_CHARS + " characters.", 400) };
    }
  }
  return { messages: messages.map((m) => ({ role: m.role, content: m.content })) };
}

// Provider calls return a plain result, never a Response, so the
// chain in handleStarChat can fall through to the next provider:
// { ok: true, reply, model } on success, { ok: false, status } on
// failure, where status is the upstream HTTP status (a number) or
// null for a network/timeout/invalid response. Upstream bodies are
// read only to extract the reply text; they are never echoed
// onward, and error messages are static strings built by the
// handler, never from the upstream.
async function callStar(config, messages) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), STAR_TIMEOUT_MS);
  let res;
  try {
    res = await fetch(config.baseUrl + "/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: "Bearer " + config.apiKey,
        "X-Title": "MTI6 STAR"
      },
      body: JSON.stringify({ model: config.model, messages, max_tokens: STAR_MAX_TOKENS })
    });
  } catch {
    return { ok: false, status: null };
  } finally {
    clearTimeout(timer);
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    return { ok: false, status: res.status, retryAfter: retryAfterOf(res) };
  }
  const reply = data && Array.isArray(data.choices) && data.choices[0] && data.choices[0].message
    ? data.choices[0].message.content
    : null;
  if (typeof reply !== "string" || reply.length === 0) {
    return { ok: false, status: res.status };
  }
  const model = data && typeof data.model === "string" && data.model.length > 0 ? data.model : config.model;
  return { ok: true, reply, model };
}

// Claude via the Anthropic Messages API. The STAR messages use
// OpenAI-style roles; Anthropic takes the system prompt as a
// top-level `system` field and requires the messages array to
// alternate user/assistant starting with user, so same-role runs
// are merged and system turns are lifted out. No temperature /
// top_p / top_k is sent: API version 2026-10-21 rejects them.
function toAnthropicMessages(messages) {
  const systemParts = [];
  const turns = [];
  for (const m of messages) {
    if (m.role === "system") {
      systemParts.push(m.content);
      continue;
    }
    const last = turns.length > 0 ? turns[turns.length - 1] : null;
    if (last && last.role === m.role) {
      last.content += "\n\n" + m.content;
    } else {
      turns.push({ role: m.role, content: m.content });
    }
  }
  if (turns.length === 0 || turns[0].role !== "user") return null;
  return {
    system: systemParts.length > 0 ? systemParts.join("\n\n") : null,
    messages: turns
  };
}

async function callAnthropic(apiKey, messages) {
  const converted = toAnthropicMessages(messages);
  if (!converted) return { ok: false, status: null };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), STAR_TIMEOUT_MS);
  let res;
  try {
    res = await fetch(ANTHROPIC_BASE_URL + "/messages", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "x-api-key": apiKey,
        "anthropic-version": ANTHROPIC_VERSION
      },
      body: JSON.stringify({
        model: ANTHROPIC_MODEL,
        max_tokens: ANTHROPIC_MAX_TOKENS,
        ...(converted.system ? { system: converted.system } : {}),
        messages: converted.messages
      })
    });
  } catch {
    return { ok: false, status: null };
  } finally {
    clearTimeout(timer);
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    return { ok: false, status: res.status, retryAfter: retryAfterOf(res) };
  }
  const blocks = data && Array.isArray(data.content) ? data.content : [];
  let reply = "";
  for (const b of blocks) {
    if (b && b.type === "text" && typeof b.text === "string") reply += b.text;
  }
  if (reply.length === 0) {
    return { ok: false, status: res.status };
  }
  const model = data && typeof data.model === "string" && data.model.length > 0 ? data.model : ANTHROPIC_MODEL;
  return { ok: true, reply, model };
}

// Gemini via the Generative Language API (v1beta generateContent).
// The API key travels in the documented ?key= query parameter,
// server-to-server only. Roles map user → "user" and assistant →
// "model"; the system prompt becomes a top-level
// systemInstruction. Contents must alternate user/model starting
// with user, so same-role runs are merged.
function toGeminiContents(messages) {
  const systemParts = [];
  const contents = [];
  for (const m of messages) {
    if (m.role === "system") {
      systemParts.push(m.content);
      continue;
    }
    const role = m.role === "assistant" ? "model" : "user";
    const last = contents.length > 0 ? contents[contents.length - 1] : null;
    if (last && last.role === role) {
      last.parts[0].text += "\n\n" + m.content;
    } else {
      contents.push({ role, parts: [{ text: m.content }] });
    }
  }
  if (contents.length === 0 || contents[0].role !== "user") return null;
  return {
    systemInstruction: systemParts.length > 0
      ? { parts: [{ text: systemParts.join("\n\n") }] }
      : null,
    contents
  };
}

async function callGeminiModel(apiKey, converted, model, timeoutMs, fetchImpl) {
  const url = GEMINI_BASE_URL + "/models/" + model + ":generateContent?key=" + encodeURIComponent(apiKey);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res;
  try {
    res = await fetchImpl(url, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        ...(converted.systemInstruction ? { systemInstruction: converted.systemInstruction } : {}),
        contents: converted.contents,
        generationConfig: { maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS }
      })
    });
  } catch {
    return { ok: false, status: null };
  } finally {
    clearTimeout(timer);
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    return { ok: false, status: res.status, retryAfter: retryAfterOf(res) };
  }
  const candidates = data && Array.isArray(data.candidates) ? data.candidates : [];
  let reply = "";
  const first = candidates.length > 0 ? candidates[0] : null;
  const parts = first && first.content && Array.isArray(first.content.parts) ? first.content.parts : [];
  for (const part of parts) {
    if (part && typeof part.text === "string") reply += part.text;
  }
  if (reply.length === 0) {
    return { ok: false, status: res.status };
  }
  // Honest model reporting: the version Google says answered,
  // else the exact model this attempt requested — never the
  // primary's name when the fallback model served the reply.
  const answeredModel = data && typeof data.modelVersion === "string" && data.modelVersion.length > 0 ? data.modelVersion : model;
  return { ok: true, reply, model: answeredModel, requestedModel: model };
}

// Gemini leg with bounded 503 retry/backoff and a fallback
// model. opts exists for the harness (fake fetch/clock/sleep);
// production calls use the defaults. Result carries the real
// attempt count either way; failure status is the last
// upstream status seen (null for network/timeout).
export async function callGemini(apiKey, messages, opts = {}) {
  const converted = toGeminiContents(messages);
  if (!converted) return { ok: false, status: null, attempts: 0 };
  const fetchImpl = opts.fetchImpl || fetch;
  const sleep = opts.sleep || ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
  const now = opts.now || Date.now;
  const budgetMs = typeof opts.budgetMs === "number" ? opts.budgetMs : GEMINI_BUDGET_MS;
  const deadline = now() + budgetMs;
  let attempts = 0;
  let lastStatus = null;
  for (let m = 0; m < GEMINI_MODELS.length; m++) {
    const model = GEMINI_MODELS[m];
    for (let attempt = 0; attempt < GEMINI_MAX_ATTEMPTS[m]; attempt++) {
      const remaining = deadline - now();
      if (remaining <= 0) return { ok: false, status: lastStatus, attempts };
      attempts++;
      const result = await callGeminiModel(apiKey, converted, model, Math.min(GEMINI_ATTEMPT_TIMEOUT_MS, remaining), fetchImpl);
      if (result.ok) return { ...result, attempts, modelFallback: m > 0 };
      lastStatus = result.status;
      // 429 HARD STOP (Lane A 2026-12-26): no same-model retry and
      // no fallback-model rotation after a rate limit. 402 is the
      // same hard stop: payment required must not rotate to the
      // fallback model (or, in the chain, another provider) and
      // quietly spend elsewhere / mask a billing failure.
      if (result.status === 429 || result.status === 402) {
        return { ok: false, status: result.status, attempts, retryAfter: result.retryAfter ?? null };
      }
      const retryable = result.status === 503 && attempt < GEMINI_MAX_ATTEMPTS[m] - 1;
      if (!retryable) break;
      const backoff = GEMINI_BACKOFF_MS[Math.min(attempt, GEMINI_BACKOFF_MS.length - 1)];
      if (now() + backoff >= deadline) return { ok: false, status: lastStatus, attempts };
      await sleep(backoff);
    }
  }
  return { ok: false, status: lastStatus, attempts };
}

// The STAR fallback chain (v246): OpenRouter first (current
// behaviour, MTI6_STAR_MODEL env override still wins), then
// Claude (ANTHROPIC_API_KEY) as the first fallback — Claude is
// the best conversational model for STAR — then Gemini
// (GEMINI_API_KEY) as the second fallback. A provider failure
// (network, 401, 5xx, invalid response) falls through to
// the next configured provider — EXCEPT 429 and 402: a rate
// limit (Lane A 2026-12-26) and payment-required are HARD
// STOPs for the whole chain, returned as RATE_LIMITED /
// PAYMENT_REQUIRED with no rotation to the next provider/model
// (rotating on 402 would spend on another account and mask the
// billing failure);
// a provider with no key is
// skipped, not attempted. If every configured provider fails,
// the honest UPSTREAM_ERROR (upstream status only, no body) is
// returned so the client falls back to the local DEMO brain,
// exactly as v242 designed. The reply names the provider that
// actually answered, so a later probe can see which one served
// it. Honest caveat: the fallback trigger itself can only be
// proven live when OpenRouter actually fails — a successful
// OpenRouter call never exercises the chain — and whether the
// Anthropic/Gemini accounts have credits or quota is unknown
// until a real call goes through one of them.
function rateLimitedStop(provider, result) {
  const extra = { upstreamStatus: 429, provider };
  if (result && result.retryAfter) extra.retryAfter = result.retryAfter;
  return starFail("RATE_LIMITED",
    "STAR provider " + provider + " rate limit reached (429) — hard stop, no fallback rotation in this request. Retry later.",
    429, extra);
}
function paymentRequiredStop(provider, result) {
  const extra = { upstreamStatus: 402, provider };
  if (result && result.retryAfter) extra.retryAfter = result.retryAfter;
  return starFail("PAYMENT_REQUIRED",
    "STAR provider " + provider + " payment required (402) — hard stop, no fallback rotation in this request. Check that provider's billing/credits.",
    402, extra);
}
// 429/402 hard-stop envelope for a provider leg, or null to rotate.
function hardStop(provider, result) {
  if (result.status === 429) return rateLimitedStop(provider, result);
  if (result.status === 402) return paymentRequiredStop(provider, result);
  return null;
}
export async function handleStarChat(payload, keys, config) {
  const validated = validateStarChat(payload);
  if (validated.error) return validated.error;
  const openrouterUsable = Boolean(keys.openrouter && config &&
    typeof config.baseUrl === "string" && config.baseUrl.length > 0);
  if (!openrouterUsable && !keys.anthropic && !keys.gemini) {
    return starFail("NOT_CONFIGURED", keys.openrouter
      ? "MTI6_STAR_BASE_URL is not a valid https public base URL; the STAR key was not sent anywhere. STAR stays in demo mode."
      : "No STAR AI key is configured on the server (Netlify MTI6_STAR_API_KEY, ANTHROPIC_API_KEY, or GEMINI_API_KEY). STAR stays in demo mode.", 503);
  }
  let lastStatus = null;
  // baseUrl is validated server-side (https public host only);
  // an invalid override means the OpenRouter leg is NOT_CONFIGURED
  // and the key is never sent to an unvalidated origin.
  if (keys.openrouter && config && typeof config.baseUrl === "string" && config.baseUrl.length > 0) {
    const result = await callStar(config, validated.messages);
    if (result.ok) {
      return envelope(true, "star", { reply: result.reply, model: result.model, provider: "openrouter" }, null, 200);
    }
    lastStatus = result.status;
    const stopOpenrouter = hardStop("openrouter", result);
    if (stopOpenrouter) return stopOpenrouter;
  }
  if (keys.anthropic) {
    const result = await callAnthropic(keys.anthropic, validated.messages);
    if (result.ok) {
      return envelope(true, "star", { reply: result.reply, model: result.model, provider: "anthropic" }, null, 200);
    }
    lastStatus = result.status;
    const stopAnthropic = hardStop("anthropic", result);
    if (stopAnthropic) return stopAnthropic;
  }
  if (keys.gemini) {
    const result = await callGemini(keys.gemini, validated.messages);
    if (result.ok) {
      return envelope(true, "star", { reply: result.reply, model: result.model, provider: "gemini", attempts: result.attempts, modelFallback: result.modelFallback }, null, 200);
    }
    lastStatus = result.status;
    const stopGemini = hardStop("gemini", result);
    if (stopGemini) return stopGemini;
  }
  const extra = typeof lastStatus === "number" ? { upstreamStatus: lastStatus } : undefined;
  return starFail("UPSTREAM_ERROR", "The STAR AI provider returned an unexpected error.", 502, extra);
}
