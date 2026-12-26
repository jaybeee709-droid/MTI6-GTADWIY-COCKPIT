// API fallback lane 15/20 — Groq inference.
// Primary groq.chat RECORDED_LIVE (dated); fallback is the local
// STAR deterministic NO_DATA answer. Ollama/Eden are catalog-only
// (STAR routing NOT authorized, no inference/credits claim) and
// DeepSeek is excluded absolutely. Self-contained: esbuild bundles
// the lane module into TMPDIR, nothing is written into the repo.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function resolveEsbuild() {
  const candidates = [
    process.env.ESBUILD_BIN,
    path.join(ROOT, 'node_modules', '.bin', 'esbuild'),
  ].filter(Boolean);
  // Multi-worktree checkouts share one installed node_modules in a
  // sibling worktree; fall back to any sibling that has esbuild.
  const parent = path.dirname(ROOT);
  try {
    for (const name of readdirSync(parent).sort()) {
      candidates.push(path.join(parent, name, 'node_modules', '.bin', 'esbuild'));
    }
  } catch { /* parent unreadable: candidates above still apply */ }
  return candidates.find((c) => existsSync(c)) ?? null;
}

const esbuild = resolveEsbuild();
if (!esbuild) {
  console.log('api-fallback-lane-15: 0/0 passed — 1 FAILED (esbuild not found; UNMEASURED, not passed)');
  process.exit(1);
}
const out = path.join(
  mkdtempSync(path.join(tmpdir(), 'api-fallback-lane15-')),
  'lane-15-groq.mjs',
);
execFileSync(esbuild, [
  path.join(ROOT, 'src/api-fallback-lanes/lane-15-groq.ts'),
  '--bundle', '--format=esm', '--platform=node', `--outfile=${out}`,
], { stdio: 'pipe' });
const m = await import(pathToFileURL(out).href);
const lane = m.API_FALLBACK_LANE;

let passed = 0;
let failed = 0;
const check = (name, cond, detail = '') => {
  if (cond) { passed += 1; console.log(`  PASS: ${name}`); }
  else { failed += 1; console.log(`  FAIL: ${name}${detail ? ` — ${detail}` : ''}`); }
};
const clone = () => JSON.parse(JSON.stringify(lane));
const problemsMention = (mutated, needle) =>
  m.laneProblems(mutated).some((p) => p.toLowerCase().includes(needle));

// --- Descriptor shape / truth states ---
check('lane 15, id groq, ai-inference', lane.lane === 15 && lane.id === 'groq' && lane.capability === 'ai-inference');
check('execution DISABLED, liveClaim false', lane.execution === 'DISABLED' && lane.liveClaim === false);
check('primary is Groq groq.chat RECORDED_LIVE (dated, no live claim)',
  lane.primary.id === 'groq' && lane.primary.gatewayAction === 'groq.chat'
  && lane.primary.kind === 'INFERENCE' && lane.primary.status === 'RECORDED_LIVE'
  && lane.primary.liveClaim === false && /2026-12-18/.test(lane.primary.statusBasis));
check('primary in legs, first selectable', lane.legs[0].id === 'groq'
  && lane.legs.filter((l) => l.selectable).map((l) => l.id).join(',') === 'groq,local-star-deterministic');
const local = lane.legs.find((l) => l.id === 'local-star-deterministic');
check('fallback is local STAR deterministic -> NO_DATA',
  !!local && local.kind === 'LOCAL_DETERMINISTIC' && local.role === 'LOCAL_FALLBACK'
  && local.answerState === 'NO_DATA' && local.gatewayAction === null
  && !local.inferenceClaim && !local.creditsClaim);
for (const [id, action] of [['ollama', 'ollama.models'], ['edenai', 'edenai.models']]) {
  const leg = lane.legs.find((l) => l.id === id);
  check(`${id} catalog-only: not selectable, no inference/credits, STAR routing not authorized`,
    !!leg && leg.kind === 'CATALOG' && leg.gatewayAction === action
    && leg.status === 'KEY_STORED' && leg.selectable === false
    && leg.inferenceClaim === false && leg.creditsClaim === false
    && leg.starRoutingAuthorized === false && leg.answerState === 'CATALOG_ONLY');
}
check('no DeepSeek leg anywhere, deepseek excluded',
  lane.excludedProviders.includes('deepseek')
  && !JSON.stringify(lane.legs).toLowerCase().includes('deepseek'));
check('nearLimit80 threshold 0.8 -> local NO_DATA',
  lane.nearLimit80.thresholdRatio === 0.8
  && lane.nearLimit80.fallbackLegId === 'local-star-deterministic'
  && lane.nearLimit80.answerState === 'NO_DATA');
check('on429 HARD_STOP, no retry, no hammer, local NO_DATA',
  lane.on429.action === 'HARD_STOP' && lane.on429.retrySameLeg === false
  && lane.on429.hammer === false && lane.on429.answerState === 'NO_DATA');
check('shipped lane has zero problems', m.laneProblems().length === 0,
  m.laneProblems().join('; '));

// --- Chooser ---
check('fresh state picks Groq primary', m.pickNextLeg()?.id === 'groq'
  && m.pickNextLegDecision().reason === 'PRIMARY_AVAILABLE');
check('usage 0.79 still picks Groq', m.pickNextLeg({ usageRatio: 0.79 })?.id === 'groq');
check('usage 0.80 switches to local NO_DATA',
  m.pickNextLeg({ usageRatio: 0.8 })?.id === 'local-star-deterministic'
  && m.pickNextLegDecision({ usageRatio: 0.8 }).reason === 'NEAR_LIMIT_80'
  && m.pickNextLegDecision({ usageRatio: 0.8 }).answerState === 'NO_DATA');
check('UNKNOWN usage (null) is not near-limit and not zero-blocked',
  m.pickNextLeg({ usageRatio: null })?.id === 'groq');
check('429 hard-stops to local NO_DATA, never catalog inference',
  m.pickNextLeg({ rateLimited429: true })?.id === 'local-star-deterministic'
  && m.pickNextLegDecision({ rateLimited429: true }).reason === 'HARD_STOP_429');
check('Groq failed/exhausted -> local NO_DATA',
  m.pickNextLeg({ failedLegIds: ['groq'] })?.id === 'local-star-deterministic'
  && m.pickNextLeg({ exhaustedLegIds: ['groq'] })?.id === 'local-star-deterministic');
check('all selectable blocked -> null + NO_DATA (never invent)',
  m.pickNextLeg({ failedLegIds: ['groq', 'local-star-deterministic'] }) === null
  && m.pickNextLegDecision({ failedLegIds: ['groq', 'local-star-deterministic'] }).answerState === 'NO_DATA');
const states = [
  {}, { usageRatio: 0 }, { usageRatio: 0.8 }, { usageRatio: 1 },
  { rateLimited429: true }, { failedLegIds: ['groq'] },
  { failedLegIds: ['groq', 'ollama', 'edenai'] },
  { exhaustedLegIds: ['groq'], usageRatio: 0.99, rateLimited429: true },
];
check('catalog legs never picked in any state',
  states.every((s) => !['ollama', 'edenai'].includes(m.pickNextLeg(s)?.id)));

// --- Validator rejects mutations ---
const withDeepSeek = clone();
withDeepSeek.legs.splice(1, 0, { ...clone().legs[1], id: 'deepseek', provider: 'DeepSeek', gatewayAction: 'deepseek.chat' });
check('validator rejects a DeepSeek leg', problemsMention(withDeepSeek, 'deepseek'));
const ollamaInference = clone();
Object.assign(ollamaInference.legs.find((l) => l.id === 'ollama'),
  { kind: 'INFERENCE', inferenceClaim: true, selectable: true, starRoutingAuthorized: true });
check('validator rejects Ollama as unauthorized inference leg',
  problemsMention(ollamaInference, 'unauthorized inference'));
const edenCredits = clone();
Object.assign(edenCredits.legs.find((l) => l.id === 'edenai'),
  { creditsClaim: true, selectable: true });
check('validator rejects Eden credits/selectable catalog claim',
  m.laneProblems(edenCredits).length >= 2);
const otherInference = clone();
otherInference.legs.splice(1, 0, { ...clone().legs[0], id: 'someone-else', provider: 'Someone Else', role: 'LOCAL_FALLBACK', gatewayAction: 'someone.chat' });
check('validator rejects any non-Groq inference leg',
  problemsMention(otherInference, 'unauthorized inference'));
const liveClaimed = clone(); liveClaimed.liveClaim = true;
check('validator rejects liveClaim true', problemsMention(liveClaimed, 'liveclaim'));
const execOn = clone(); execOn.execution = 'ENABLED';
check('validator rejects execution not DISABLED', problemsMention(execOn, 'execution'));
const noLocal = clone();
noLocal.legs = noLocal.legs.filter((l) => l.id !== 'local-star-deterministic');
check('validator rejects missing local NO_DATA fallback', problemsMention(noLocal, 'local'));
const retry429 = clone(); retry429.on429.retrySameLeg = true;
check('validator rejects 429 retry', problemsMention(retry429, 'hard_stop'));
const wrongPrimary = clone(); wrongPrimary.primary.gatewayAction = 'groq.models';
check('validator rejects wrong primary action', problemsMention(wrongPrimary, 'groq.chat'));

console.log(`\napi-fallback-lane-15: ${passed}/${passed + failed} passed${failed ? ` — ${failed} FAILED` : ''}`);
process.exit(failed === 0 && passed > 0 ? 0 : 1);
