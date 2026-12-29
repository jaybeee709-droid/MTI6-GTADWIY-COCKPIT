// Gemini fallback harness: bounded 503 retry/backoff, lite-model
// fallback, honest model/attempt reporting, whole-leg budget.
// Fake fetch/clock/sleep only — no network, no key, no quota.
import { callGemini, handleStarChat, GEMINI_MODELS, GEMINI_MAX_ATTEMPTS, GEMINI_BUDGET_MS, STAR_MAX_TOKENS } from '../netlify/functions/mti6-proxy-star.mjs';

let passed = 0, failed = 0;
const check = (name, cond) => { if (cond) { passed++; console.log('PASS', name); } else { failed++; console.log('FAIL', name); } };
const msgs = [{ role: 'user', content: 'Reply exactly: GEMINI OK' }];
const okRes = (text, modelVersion) => ({ ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text }] } }], ...(modelVersion ? { modelVersion } : {}) }) });
const errRes = (status) => ({ ok: false, status, json: async () => ({ error: { code: status } }) });

// Scripted fetch: pops responses, records requested models.
function scripted(responses) {
  const models = [];
  const bodies = [];
  const fetchImpl = async (url, init) => {
    bodies.push(init && init.body ? JSON.parse(init.body) : null);
    const m = /\/models\/([^:]+):generateContent/.exec(url);
    models.push(m ? m[1] : 'UNKNOWN');
    if (!responses.length) throw new Error('unscripted fetch');
    const r = responses.shift();
    if (r instanceof Error) throw r;
    return r;
  };
  return { fetchImpl, models, bodies };
}
function fakeClock() {
  let t = 0; const sleeps = [];
  return { now: () => t, sleep: async (ms) => { sleeps.push(ms); t += ms; }, sleeps, advance: (ms) => { t += ms; } };
}

check('model order 3.8 then 3.5-flash-lite', GEMINI_MODELS.join(',') === 'gemini-3.8-flash,gemini-3.5-flash-lite');
check('attempt caps bounded 3+2', GEMINI_MAX_ATTEMPTS.join(',') === '3,2');
check('leg budget bounded', GEMINI_BUDGET_MS > 0 && GEMINI_BUDGET_MS <= 20000);

// 1 primary success first try
{
  const { fetchImpl, models } = scripted([okRes('GEMINI OK', 'gemini-3.8-flash')]);
  const c = fakeClock();
  const r = await callGemini('test-key', msgs, { fetchImpl, ...c });
  check('primary success 1 attempt', r.ok && r.attempts === 1 && r.modelFallback === false && models.join() === 'gemini-3.8-flash' && c.sleeps.length === 0);
}

// 2 capacity 503 twice, then primary answers; backoff recorded
{
  const { fetchImpl, models } = scripted([errRes(503), errRes(503), okRes('GEMINI OK')]);
  const c = fakeClock();
  const r = await callGemini('test-key', msgs, { fetchImpl, ...c });
  check('503 retry/backoff then primary success', r.ok && r.attempts === 3 && r.model === 'gemini-3.8-flash' && c.sleeps.join(',') === '500,1500' && models.every((m) => m === 'gemini-3.8-flash'));
}

// 3 primary 503 exhausted -> lite model answers, honestly named
{
  const { fetchImpl, models } = scripted([errRes(503), errRes(503), errRes(503), okRes('GEMINI OK')]);
  const c = fakeClock();
  const r = await callGemini('test-key', msgs, { fetchImpl, ...c });
  check('fallback lite model answers and is named', r.ok && r.attempts === 4 && r.modelFallback === true && r.model === 'gemini-3.5-flash-lite' && models[3] === 'gemini-3.5-flash-lite');
}

// 4 429 HARD STOP (Lane A 2026-12-26): no retry, NO fallback model
{
  const { fetchImpl, models } = scripted([errRes(429), okRes('GEMINI OK', 'gemini-3.5-flash-lite')]);
  const c = fakeClock();
  const r = await callGemini('test-key', msgs, { fetchImpl, ...c });
  check('429 hard stops: 1 attempt, fallback model never called',
    !r.ok && r.status === 429 && r.attempts === 1 && c.sleeps.length === 0
    && models.join(',') === 'gemini-3.8-flash');
}

// 5 everything 503: hard cap, honest last status
{
  const { fetchImpl } = scripted([errRes(503), errRes(503), errRes(503), errRes(503), errRes(503)]);
  const c = fakeClock();
  const r = await callGemini('test-key', msgs, { fetchImpl, ...c });
  check('all-503 capped at 5 attempts status 503', !r.ok && r.attempts === 5 && r.status === 503 && c.sleeps.join(',') === '500,1500,500');
}

// 6 budget deadline stops retrying
{
  const { fetchImpl } = scripted([errRes(503), errRes(503), errRes(503)]);
  const c = fakeClock();
  const r = await callGemini('test-key', msgs, { fetchImpl, ...c, budgetMs: 600 });
  check('budget deadline bounds leg', !r.ok && r.attempts === 2 && r.status === 503);
}

// 7 auth failure both models: 2 attempts, no retry burn
{
  const { fetchImpl } = scripted([errRes(401), errRes(401)]);
  const c = fakeClock();
  const r = await callGemini('test-key', msgs, { fetchImpl, ...c });
  check('401 no retry burn', !r.ok && r.attempts === 2 && r.status === 401 && c.sleeps.length === 0);
}

// 8 envelope through handleStarChat (gemini-only keys, global fetch stub)
{
  const seq = [errRes(503), errRes(503), errRes(503), okRes('GEMINI OK')];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => seq.shift();
  try {
    const res = await handleStarChat({ messages: msgs }, { openrouter: null, anthropic: null, gemini: 'test-key' }, {});
    const body = await res.json();
    check('envelope provider/model/attempts honest', body.ok === true && body.data.provider === 'gemini' && body.data.model === 'gemini-3.5-flash-lite' && body.data.attempts === 4 && body.data.modelFallback === true && body.data.reply === 'GEMINI OK');
  } finally { globalThis.fetch = realFetch; }
}

// 9 chain hard stop: OpenRouter 429 never rotates to Anthropic/Gemini
{
  const urls = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => { urls.push(String(url));
    return { ok: false, status: 429, headers: { get: () => '60' },
      json: async () => ({ error: {} }) }; };
  try {
    const res = await handleStarChat({ messages: msgs },
      { openrouter: 'k1', anthropic: 'k2', gemini: 'k3' },
      { baseUrl: 'https://openrouter.example/v1', model: 'm' });
    const body = await res.json();
    check('star chain 429 hard stop RATE_LIMITED, one upstream call',
      res.status === 429 && body.ok === false
      && body.error.code === 'RATE_LIMITED' && body.error.provider === 'openrouter'
      && body.error.retryAfter === '60' && urls.length === 1);
  } finally { globalThis.fetch = realFetch; }
}


// 10 max_tokens cap on EVERY provider leg (one shared cap)
check('STAR_MAX_TOKENS bounded', STAR_MAX_TOKENS === 1024);
{
  const bodies = [];
  const realFetch = globalThis.fetch;
  // OpenRouter success: cap in body
  globalThis.fetch = async (url, init) => { bodies.push(JSON.parse(init.body));
    return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: 'hi' } }], model: 'm' }) }; };
  try {
    const res = await handleStarChat({ messages: msgs },
      { openrouter: 'k1', anthropic: 'k2', gemini: 'k3' },
      { baseUrl: 'https://openrouter.example/v1', model: 'm' });
    check('openrouter leg sends max_tokens cap', res.status === 200 && bodies[0].max_tokens === STAR_MAX_TOKENS);
  } finally { globalThis.fetch = realFetch; }
}
{
  const bodies = [];
  const realFetch = globalThis.fetch;
  // OpenRouter 500 rotates; Anthropic answers with cap in body
  globalThis.fetch = async (url, init) => { bodies.push(JSON.parse(init.body));
    if (String(url).includes('anthropic')) {
      return { ok: true, status: 200, json: async () => ({ content: [{ type: 'text', text: 'hi' }], model: 'claude' }) };
    }
    return errRes(500); };
  try {
    const res = await handleStarChat({ messages: msgs },
      { openrouter: 'k1', anthropic: 'k2', gemini: 'k3' },
      { baseUrl: 'https://openrouter.example/v1', model: 'm' });
    const body = await res.json();
    check('anthropic leg sends max_tokens cap', body.data.provider === 'anthropic' && bodies[1].max_tokens === STAR_MAX_TOKENS);
  } finally { globalThis.fetch = realFetch; }
}
{
  const { fetchImpl, bodies } = scripted([okRes('GEMINI OK')]);
  const c = fakeClock();
  const r = await callGemini('test-key', msgs, { fetchImpl, ...c });
  check('gemini leg sends maxOutputTokens cap', r.ok && bodies[0].generationConfig.maxOutputTokens === STAR_MAX_TOKENS);
}

// 11 402 HARD STOP: Gemini leg never rotates to fallback model
{
  const { fetchImpl, models } = scripted([errRes(402), okRes('GEMINI OK', 'gemini-3.5-flash-lite')]);
  const c = fakeClock();
  const r = await callGemini('test-key', msgs, { fetchImpl, ...c });
  check('gemini 402 hard stops: 1 attempt, fallback model never called',
    !r.ok && r.status === 402 && r.attempts === 1 && c.sleeps.length === 0
    && models.join(',') === 'gemini-3.8-flash');
}

// 12 chain 402 hard stop: OpenRouter 402 never rotates
{
  const urls = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => { urls.push(String(url)); return errRes(402); };
  try {
    const res = await handleStarChat({ messages: msgs },
      { openrouter: 'k1', anthropic: 'k2', gemini: 'k3' },
      { baseUrl: 'https://openrouter.example/v1', model: 'm' });
    const body = await res.json();
    check('star chain 402 hard stop PAYMENT_REQUIRED, one upstream call',
      res.status === 402 && body.ok === false
      && body.error.code === 'PAYMENT_REQUIRED' && body.error.provider === 'openrouter'
      && body.error.upstreamStatus === 402 && urls.length === 1);
  } finally { globalThis.fetch = realFetch; }
}

// 13 chain 402 hard stop at Anthropic: Gemini never called
{
  const urls = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => { urls.push(String(url));
    return String(url).includes('anthropic') ? errRes(402) : errRes(500); };
  try {
    const res = await handleStarChat({ messages: msgs },
      { openrouter: 'k1', anthropic: 'k2', gemini: 'k3' },
      { baseUrl: 'https://openrouter.example/v1', model: 'm' });
    const body = await res.json();
    check('anthropic 402 hard stop, gemini never called',
      res.status === 402 && body.error.code === 'PAYMENT_REQUIRED'
      && body.error.provider === 'anthropic' && urls.length === 2
      && !urls.some((u) => u.includes('generativelanguage')));
  } finally { globalThis.fetch = realFetch; }
}

console.log(`Gemini fallback: ${passed}/${passed + failed} passed`);
if (failed) process.exit(1);
