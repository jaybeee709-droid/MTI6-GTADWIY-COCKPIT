// Wave71 — TopCashback walkthrough #19 (queue 9
// after Fetch #10), observation-only NOT_CONNECTED.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('topcashback-walkthrough');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/topcashback-walkthrough.ts', 'w71');
const s = m.topCashbackSummary([]);
console.log('topcashback:', s.display);
check('walkthrough #19 queue 9, DISCOVERED, no rank, NOT_CONNECTED display',
  m.TOPCASHBACK_WALKTHROUGH_NUMBER === 19
  && m.TOPCASHBACK_SOURCE.queuePositionAfterFetch === 9
  && m.TOPCASHBACK_SOURCE.truth === 'DISCOVERED' && m.TOPCASHBACK_SOURCE.playbookRank === null
  && s.display.includes('#19') && s.display.includes('NOT_CONNECTED')
  && s.display.includes('profitability UNKNOWN') && s.canExecute === false);
check('quest 0/6 NOT_STARTED, join locked, NO_DATA never $0',
  s.questDone === 0 && s.questTotal === 6 && s.stage === 'NOT_STARTED'
  && m.deriveTopCashbackQuest([]).steps.find((x) => x.step.id === 'join').locked === true
  && m.deriveTopCashbackQuest([]).recordedPayoutLabel.includes('NO_DATA'));
check('payout options recorded routes only, terms NOT RECORDED/UNVERIFIED',
  m.TOPCASHBACK_PAYOUT_OPTIONS.length === 3
  && m.TOPCASHBACK_PAYOUT_OPTIONS.every((o) => /NOT RECORDED|UNVERIFIED/.test(o.minimumLabel)));
check('other-subject records never leak; UNKNOWN payout never verifies',
  m.deriveTopCashbackQuest([{ subjectId: 'other', type: 'PAYOUT_RECEIVED', amount: 5, destination: 'x', recordedAt: '2026-12-16' }]).verifiedPayouts.length === 0
  && m.deriveTopCashbackQuest([{ subjectId: 'topcashback', type: 'PAYOUT_RECEIVED', amount: null, destination: 'x', recordedAt: '2026-12-16' }]).verifiedPayouts.length === 0);
check('intel seams NOT_CONNECTED, assignment PROPOSED_NOT_ASSIGNED, canExecute false',
  m.TOPCASHBACK_INTEL.seams.live === 'NOT_CONNECTED' && m.TOPCASHBACK_INTEL.canExecute === false
  && m.TOPCASHBACK_INTEL.assignmentProposal.state === 'PROPOSED_NOT_ASSIGNED');
check('web+mobile panels wired, same registry, 44px',
  read('src/worlds/EarningsWorld.tsx').includes('<TopCashbackWalkthroughPanel />')
  && read('mobile/src/screens/EarningsScreen.tsx').includes('<TopCashbackWalkthroughPanel />')
  && read('mobile/src/components/TopCashbackWalkthroughPanel.tsx').includes('touch.min')
  && read('src/worlds/TopCashbackWalkthroughPanel.tsx').includes('min-h-[44px]'));
check('module pure, laws hard lines, no fetch',
  !/from 'node:|fetch\(|process\.env/.test(read('packages/knowledge-data/src/topcashback-walkthrough.ts'))
  && m.TOPCASHBACK_LAWS.some((l) => l.includes('CAN_EXECUTE=false'))
  && fetchCalls === 0);
const doc = read('docs/WAVE71-TOPCASHBACK-WALKTHROUGH-19-2026-12-16.md');
check('doc: base, DISABLED, NOT_CONNECTED, UNKNOWN profitability',
  doc.includes('55a8f4f') && doc.includes('Execution **DISABLED**')
  && doc.includes('NOT_CONNECTED') && doc.includes('profitability UNKNOWN'));
finish(report());
