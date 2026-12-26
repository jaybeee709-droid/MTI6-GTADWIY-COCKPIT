/* Complete stack architecture: 20 layers, full vs
 * implementation vs activation, controlled activation. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';
const S = await loadBundled('src/complete-stack-architecture.ts', 'complete-stack-architecture');
const { check, report } = makeChecks('Complete stack architecture');

check('validator clean, execution disabled',
  S.completeStackProblems().length === 0 && S.EXECUTION_STATE === 'DISABLED');
check('20 layers numbered 1-20, unique ids',
  S.STACK_LAYERS.length === 20
  && S.STACK_LAYERS.every((l, i) => l.number === i + 1)
  && new Set(S.STACK_LAYERS.map((l) => l.id)).size === 20);
check('paste layer labels preserved in order',
  S.STACK_LAYERS.map((l) => l.label).join('|') ===
  'Command Center|Artificial Intelligence|World Engine|DEX and CEX World|Wallet Infrastructure|Financial Operations|Earning Engines|Automation|Intelligence|Infrastructure|Security|Development|Communications|Visualization|Knowledge|Data Infrastructure|Cost Engine|Asset Management|Expansion|Sovereign Controls');
check('no MVP stripping: every layer >=3 components, stripped 0',
  S.STACK_LAYERS.every((l) => l.components.length >= 3 && l.strippedForMvp === false)
  && S.stackSummary().strippedLayers === 0
  && S.stackSummary().components >= 90);
check('full vs implementation vs activation are three answers', (() => {
  const wallet = S.STACK_LAYERS.find((l) => l.id === 'wallet-infrastructure');
  const a = S.layerAnswers(wallet);
  return a.fullStack.includes('none stripped')
    && a.implementation === 'PARTIAL' && a.activation === 'NOT_CONNECTED';
})());
check('derived summary counts sum to 20 both axes', (() => {
  const s = S.stackSummary();
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  return s.layers === 20 && sum(s.implementation) === 20 && sum(s.activation) === 20;
})());
check('honest states: financial DISABLED, AI/automation GATED, wallet/assets NOT_CONNECTED',
  S.STACK_LAYERS.find((l) => l.id === 'financial-operations').activation === 'DISABLED'
  && S.STACK_LAYERS.find((l) => l.id === 'artificial-intelligence').activation === 'GATED'
  && S.STACK_LAYERS.find((l) => l.id === 'automation').activation === 'GATED'
  && S.STACK_LAYERS.find((l) => l.id === 'asset-management').activation === 'NOT_CONNECTED');
check('ACTIVE only where BUILT (development), no inflated live claims',
  S.STACK_LAYERS.filter((l) => l.activation === 'ACTIVE')
    .every((l) => l.implementation === 'BUILT'));
check('controlled activation refuses disabled/gated/unverified/untested', (() => {
  const fin = S.STACK_LAYERS.find((l) => l.id === 'financial-operations');
  const ai = S.STACK_LAYERS.find((l) => l.id === 'artificial-intelligence');
  const data = S.STACK_LAYERS.find((l) => l.id === 'data-infrastructure');
  const all = { ownerApproved: true, licenceVerified: true, liveTested: true };
  return S.canActivate(fin, all).allowed === false
    && S.canActivate(ai, { ...all, ownerApproved: false }).allowed === false
    && S.canActivate(data, { ...all, licenceVerified: false }).allowed === false
    && S.canActivate(data, { ...all, liveTested: false }).allowed === false
    && S.canActivate(data, all).allowed === true;
})());
check('activation pipeline 10 steps, approve before integrate',
  S.ACTIVATION_PIPELINE.length === 10
  && S.ACTIVATION_PIPELINE.indexOf('APPROVE') < S.ACTIVATION_PIPELINE.indexOf('INTEGRATE'));
check('owner ruling required on gated/money layers, counted derived',
  S.stackSummary().ownerRulingRequired >= 10
  && S.STACK_LAYERS.filter((l) => l.activation === 'GATED' || l.activation === 'DISABLED')
    .every((l) => l.ownerRulingRequired));
check('truth guards in source: NO_DATA, UNMEASURED, no excluded provider, no earnings claim', (() => {
  const src = readFileSync(path.join(WORKTREE, 'src/complete-stack-architecture.ts'), 'utf8');
  return src.includes('NO_DATA') && src.includes('UNMEASURED')
    && !/deepseek/i.test(src)
    && src.includes('earnings proven: none');
})());
check('doc records principle, three statuses, checkpoint preserved', (() => {
  const doc = readFileSync(path.join(WORKTREE, 'docs/COMPLETE-STACK-ARCHITECTURE-2026-12-16.md'), 'utf8');
  return doc.includes('Controlled activation')
    && doc.includes('Implementation status')
    && doc.includes('Activation status')
    && doc.includes('not a starter');
})());

finish(report);
