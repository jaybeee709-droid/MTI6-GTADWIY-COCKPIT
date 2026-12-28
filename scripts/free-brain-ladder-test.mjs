/* Free Brain Ladder (2026-12-28): 16 brains, honest states,
 * limit rules, router guardrails. No network, no key values,
 * inference gated, DeepSeek/Claude excluded, local floor
 * always answers. Source-text checks like sibling suites. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/free-brain-ladder.ts`, 'utf8');
const panel = readFileSync(`${root}src/worlds/BotOperations-freebrain.tsx`, 'utf8');
const ops = readFileSync(`${root}src/worlds/BotOperations.tsx`, 'utf8');

const brainsSrc = src.slice(src.indexOf('export const FREE_BRAINS'), src.indexOf('export interface LimitRule'));
const ids = [...brainsSrc.matchAll(/B\('([a-z0-9-]+)',/g)].map((m) => m[1]);
const states = [...brainsSrc.matchAll(/'(LOCAL_READY|RECORDED_LIVE_RECHECK|KEY_STORED|CONFIGURED_UNTESTED|NOT_CONNECTED|GATED|EXCLUDED)',/g)].map((m) => m[1]);

check('exports present', () => {
  for (const n of ['FREE_BRAINS', 'LIMIT_RULES', 'planBrainRoute', 'SWITCH_DOWN_AT', 'LADDER_TRUTH', 'freeBrainCounts'])
    assert.ok(src.includes(n), `missing ${n}`);
});

check('16 brains, unique ids, states sum to total', () => {
  assert.equal(ids.length, 16);
  assert.equal(new Set(ids).size, 16);
  assert.equal(states.length, 16);
  const by = (s) => states.filter((x) => x === s).length;
  assert.equal(by('LOCAL_READY'), 1);
  assert.equal(by('RECORDED_LIVE_RECHECK'), 1);
  assert.equal(by('KEY_STORED'), 2);
  assert.equal(by('CONFIGURED_UNTESTED'), 2);
  assert.equal(by('NOT_CONNECTED'), 7);
  assert.equal(by('GATED'), 1);
  assert.equal(by('EXCLUDED'), 2);
});

check('free candidates to get are named', () => {
  for (const id of ['cerebras', 'mistral', 'github-models', 'cloudflare-workers-ai', 'huggingface', 'sambanova', 'self-host-ollama'])
    assert.ok(ids.includes(id), `missing candidate ${id}`);
});

check('excluded/gated never routable in rules text', () => {
  assert.ok(src.includes("brain.state === 'EXCLUDED'"));
  assert.ok(src.includes("brain.state === 'GATED'"));
  assert.ok(src.includes('DeepSeek'));
  assert.ok(src.includes('lapsed 2026-12-18'));
  assert.ok(src.includes('$5 prepaid step paused'));
});

check('limit guardrails: 80% switch, 429 hard stop, UNKNOWN, local floor', () => {
  assert.ok(src.includes('SWITCH_DOWN_AT = 0.8'));
  assert.ok(src.includes('429 = hard stop'));
  assert.ok(src.includes('UNKNOWN_UNMEASURED'));
  assert.ok(src.includes('never spent blind'));
  assert.ok(src.includes('local floor') || src.includes('Local floor'));
  const rules = [...src.matchAll(/\{ id: '([a-z0-9-]+)', title:/g)].map((m) => m[1]);
  assert.equal(rules.length, 8);
});

check('inference gated, sensitive routing, one key home', () => {
  assert.ok(src.includes('INFERENCE_GATED'));
  assert.ok(src.includes('routingAuthorized'));
  assert.ok(src.includes('ZDR-only'));
  assert.ok(src.includes('env NAME'));
  assert.ok(!/sk-[A-Za-z0-9]{10,}/.test(src), 'no key-shaped value');
});

check('honest claim: team, not single-model superiority', () => {
  assert.ok(src.includes('No single free model is claimed better'));
  assert.ok(src.includes("Execution DISABLED") || src.includes("execution: 'DISABLED'"));
});

check('panel mounted in Bot Operations, simulation labelled', () => {
  assert.ok(ops.includes('FreeBrainLadderSection'));
  assert.ok(panel.includes('simulation, calls nothing'));
  assert.ok(panel.includes('planBrainRoute'));
});

console.log(`free-brain-ladder: ${pass}/8 pass`);
