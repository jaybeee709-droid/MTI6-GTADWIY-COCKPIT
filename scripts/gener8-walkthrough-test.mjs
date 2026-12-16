// Wave70 — Gener8 walkthrough #15 (queue 5
// after Fetch #10), observation-only NOT_CONNECTED.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('gener8-walkthrough');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/gener8-walkthrough.ts', 'w70');
const s = m.gener8Summary([]);
console.log('gener8:', s.display);
check('walkthrough #15 queue 5, DISCOVERED, no rank, NOT_CONNECTED display',
  m.GENER8_WALKTHROUGH_NUMBER === 15
  && m.GENER8_SOURCE.queuePositionAfterFetch === 5
  && m.GENER8_SOURCE.truth === 'DISCOVERED' && m.GENER8_SOURCE.playbookRank === null
  && s.display.includes('#15') && s.display.includes('NOT_CONNECTED')
  && s.display.includes('profitability UNKNOWN') && s.canExecute === false);
check('quest 0/6 NOT_STARTED, join locked, NO_DATA never $0',
  s.questDone === 0 && s.questTotal === 6 && s.stage === 'NOT_STARTED'
  && m.deriveGener8Quest([]).steps.find((x) => x.step.id === 'join').locked === true
  && m.deriveGener8Quest([]).recordedPayoutLabel.includes('NO_DATA'));
check('payout options recorded routes only, terms NOT RECORDED/UNVERIFIED',
  m.GENER8_PAYOUT_OPTIONS.length === 1
  && m.GENER8_PAYOUT_OPTIONS.every((o) => /NOT RECORDED|UNVERIFIED/.test(o.minimumLabel)));
check('other-subject records never leak; UNKNOWN payout never verifies',
  m.deriveGener8Quest([{ subjectId: 'other', type: 'PAYOUT_RECEIVED', amount: 5, destination: 'x', recordedAt: '2026-12-16' }]).verifiedPayouts.length === 0
  && m.deriveGener8Quest([{ subjectId: 'gener8', type: 'PAYOUT_RECEIVED', amount: null, destination: 'x', recordedAt: '2026-12-16' }]).verifiedPayouts.length === 0);
check('intel seams NOT_CONNECTED, assignment PROPOSED_NOT_ASSIGNED, canExecute false',
  m.GENER8_INTEL.seams.live === 'NOT_CONNECTED' && m.GENER8_INTEL.canExecute === false
  && m.GENER8_INTEL.assignmentProposal.state === 'PROPOSED_NOT_ASSIGNED');
check('web+mobile panels wired, same registry, 44px',
  read('src/worlds/EarningsWorld.tsx').includes('<Gener8WalkthroughPanel />')
  && read('mobile/src/screens/EarningsScreen.tsx').includes('<Gener8WalkthroughPanel />')
  && read('mobile/src/components/Gener8WalkthroughPanel.tsx').includes('touch.min')
  && read('src/worlds/Gener8WalkthroughPanel.tsx').includes('min-h-[44px]'));
check('module pure, laws hard lines, no fetch',
  !/from 'node:|fetch\(|process\.env/.test(read('packages/knowledge-data/src/gener8-walkthrough.ts'))
  && m.GENER8_LAWS.some((l) => l.includes('CAN_EXECUTE=false'))
  && fetchCalls === 0);
const doc = read('docs/WAVE70-GENER8-WALKTHROUGH-15-2026-12-16.md');
check('doc: base, DISABLED, NOT_CONNECTED, UNKNOWN profitability',
  doc.includes('55a8f4f') && doc.includes('Execution **DISABLED**')
  && doc.includes('NOT_CONNECTED') && doc.includes('profitability UNKNOWN'));
finish(report());
