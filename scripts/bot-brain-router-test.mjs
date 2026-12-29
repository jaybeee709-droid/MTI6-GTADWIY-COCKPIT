/* Lane A prep test: node scripts/bot-brain-router-test.mjs
 * (Node >=22 type-stripping imports the .ts policy directly.)
 * At integration, repoint import to ../src/bot-brain-router.ts */
import assert from 'node:assert/strict';
import { BRAIN_REGISTRY, ROUTING_AUTHORIZED_PROVIDERS, planMultiBrainRoute, fallbackDecision,
  circuitUntilMs, provenanceProblems, TASK_BUDGETS }
  from '../src/bot-brain-router.ts';

let pass = 0;
const check = (n, fn) => { fn(); pass++; console.log(`PASS ${n}`); };
const base = { task: 'quick-chat', sensitive: false, routingAuthorized: [],
  usage: [], nowMs: 1_700_000_000_000, mode: 'ANSWER',
  budget: { maxInputTokens: 4000, maxOutputTokens: 512, maxAttempts: 3 } };
const step = (steps, id) => steps.find((s) => s.brainId === id);

check('16 brains: 1 local,1 live,3 key-stored,2 untested,6 not-connected,1 gated,2 excluded', () => {
  assert.equal(BRAIN_REGISTRY.length, 16);
  const by = (s) => BRAIN_REGISTRY.filter((b) => b.state === s).length;
  assert.deepEqual([by('LOCAL_READY'), by('RECORDED_LIVE_RECHECK'), by('KEY_STORED'),
    by('CONFIGURED_UNTESTED'), by('NOT_CONNECTED'), by('GATED'), by('EXCLUDED')],
    [1, 1, 3, 2, 6, 1, 2]);
});

check('no authorization: local floor only, groq INFERENCE_GATED', () => {
  const s = planMultiBrainRoute(base);
  assert.equal(step(s, 'groq').code, 'INFERENCE_GATED');
  assert.equal(s.find((x) => x.decision === 'ANSWER').brainId, 'local-brain');
});

check('authorized but UNKNOWN quota: probe-only, never blind', () => {
  const s = planMultiBrainRoute({ ...base, routingAuthorized: ['groq'] });
  assert.equal(step(s, 'groq').code, 'UNKNOWN_QUOTA_PROBE_ONLY');
  const p = planMultiBrainRoute({ ...base, routingAuthorized: ['groq'], mode: 'PROBE' });
  assert.equal(step(p, 'groq').decision, 'ANSWER');
});

check('KEY_STORED unproven (eden/hf/ollama) cannot answer even if authorized', () => {
  const s = planMultiBrainRoute({ ...base, task: 'vision',
    routingAuthorized: ['edenai', 'huggingface'] });
  assert.equal(step(s, 'edenai').code, 'KEY_UNPROVEN');
  assert.equal(step(s, 'huggingface').code, 'KEY_UNPROVEN');
});

check('measured quota under 80% routes; at 80% switches down', () => {
  const reg = BRAIN_REGISTRY.map((b) => b.id === 'groq' ? { ...b, quotaMeasured: true } : b);
  const ok = planMultiBrainRoute({ ...base, routingAuthorized: ['groq'],
    usage: [{ brainId: 'groq', usedFraction: 0.5, coolingUntilMs: null, circuitReason: null, tokensToday: 10 }] }, reg);
  assert.equal(step(ok, 'groq').decision, 'ANSWER');
  const cap = planMultiBrainRoute({ ...base, routingAuthorized: ['groq'],
    usage: [{ brainId: 'groq', usedFraction: 0.8, coolingUntilMs: null, circuitReason: null, tokensToday: 10 }] }, reg);
  assert.equal(step(cap, 'groq').code, 'AT_80_PERCENT_CAP');
});

check('sensitive: every non-ZDR cloud leg skipped, local answers', () => {
  const reg = BRAIN_REGISTRY.map((b) => b.id === 'groq' ? { ...b, quotaMeasured: true } : b);
  const s = planMultiBrainRoute({ ...base, sensitive: true, routingAuthorized: ['groq'] }, reg);
  assert.equal(step(s, 'groq').code, 'SENSITIVE_LOCAL_OR_ZDR_ONLY');
  assert.equal(s.find((x) => x.decision === 'ANSWER').brainId, 'local-brain');
});

check('excluded/gated/not-connected never answer in any mode', () => {
  for (const mode of ['ANSWER', 'PROBE']) {
    const s = planMultiBrainRoute({ ...base, task: 'reasoning', mode,
      routingAuthorized: BRAIN_REGISTRY.map((b) => b.id) });
    for (const id of ['anthropic', 'deepseek', 'openai', 'cerebras', 'sambanova'])
      assert.equal(step(s, id).decision, 'SKIP', `${id} ${mode}`);
  }
});

check('429/402 hard stop whole request; 503 steps down; 401 stops auth', () => {
  assert.equal(fallbackDecision(429, 1, 3), 'HARD_STOP_429');
  assert.equal(fallbackDecision(402, 1, 3), 'HARD_STOP_402_BUDGET');
  assert.equal(fallbackDecision(503, 1, 3), 'STEP_DOWN');
  assert.equal(fallbackDecision(401, 1, 3), 'STOP_AUTH');
  assert.equal(fallbackDecision(503, 3, 3), 'STOP_ATTEMPTS_EXHAUSTED');
  assert.ok(circuitUntilMs(402, base.nowMs, null) > base.nowMs);
  assert.equal(circuitUntilMs(429, base.nowMs, 60_000), base.nowMs + 60_000);
});

check('task budgets sum to 1.0 daily share, output caps bounded', () => {
  const sum = Object.values(TASK_BUDGETS).reduce((a, b) => a + b.dailyTokenShare, 0);
  assert.ok(Math.abs(sum - 1) < 1e-9);
  for (const b of Object.values(TASK_BUDGETS)) assert.ok(b.maxOutputTokens <= 1024);
});

check('provenance: cloud needs model+authorization, UNKNOWN stays null', () => {
  const good = { atIso: '2026-12-29T00:00:00Z', botId: 'STAR', task: 'quick-chat',
    mode: 'ANSWER', providerId: 'groq', modelId: 'recorded-at-call', label: 'CLOUD',
    upstreamStatus: 200, result: 'ANSWERED', attempts: 1, inputTokens: null,
    outputTokens: null, latencyMs: null, authorization: 'DANIEL_PER_PROVIDER', sensitive: false };
  assert.deepEqual(provenanceProblems(good), []);
  assert.ok(provenanceProblems({ ...good, modelId: null }).length > 0);
  assert.ok(provenanceProblems({ ...good, authorization: 'NONE' }).length > 0);
});


check('authorized set empty on record: Groq closest, still gated', () => {
  assert.deepEqual([...ROUTING_AUTHORIZED_PROVIDERS], []);
  const s = planMultiBrainRoute({ ...base, routingAuthorized: ROUTING_AUTHORIZED_PROVIDERS });
  assert.equal(step(s, 'groq').code, 'INFERENCE_GATED');
});
console.log(`bot-brain-router: ${pass}/${pass} pass`);
