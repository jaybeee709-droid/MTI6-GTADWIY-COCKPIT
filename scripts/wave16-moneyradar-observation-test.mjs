// Wave16 MoneyRadar/Opportunities/Lending relayed audit: nested
// return/APY/score quarantined, PREPARED cap, no APY fabrication.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = () => { fetchCalls += 1; throw new Error('TRIPWIRE'); };
const S = await loadBundled('src/opportunity-scanner.ts', 'w16-scanner');
const H = await loadBundled('src/lending-yield-honesty.ts', 'w16-lending');
const { check, report } = makeChecks('wave16-moneyradar-observation');
const now = Date.now();
const entry = (over) => ({ id: 'opp-ok', kind: 'CANDIDATE', title: 'Recorded', lane: 'Lending', boardState: 'READY FOR REVIEW', evidenceCount: 1, sourceCount: 1, supportStatus: 'OBSERVED', freshness: 'CURRENT', observedAt: now - 1000, detail: 'Pipeline: PREPARED', pipelineStage: 'PREPARED', ...over });
const audit = S.auditRelayedOpportunityEntries([
  entry({}),
  entry({ id: 'nested', radar: { apyPct: 12 } }),
  entry({ id: 'exec', pipelineStage: 'EXECUTED' }),
  entry({ id: 'future', observedAt: now + 86_400_000 }),
  entry({}),
  entry({ id: 'score', meta: [{ score: 99 }] }),
  entry({ id: 'counts', evidenceCount: 1.5 }),
  'junk',
], now);
check('only honest relayed entry passes', audit.honestCount === 1 && audit.checked === 8, JSON.stringify(audit.quarantined));
check('nested APY/score quarantined with reasons', audit.quarantined.filter((q) => q.reasons.some((r) => r.startsWith('forbidden-figure'))).length === 2);
check('past-cap stage quarantined, cap PREPARED', audit.quarantined.some((q) => q.reasons.includes('stage-past-prepared-cap')) && audit.pipelineCap === 'PREPARED');
check('observation-only envelope, canExecute false', audit.canExecute === false && audit.observationOnly === true);
const observed = { id: 'a', label: 'A', state: 'OBSERVED', apyPct: 4.25, earnings: null, source: 'DefiLlama', fetchedAt: now - 1000, window: 'CURRENT', observationOnly: true, canExecute: false };
const y = H.auditRelayedYieldRows([
  observed,
  { ...observed, id: 'b', detail: { earnings: 10 } },
  { ...observed, id: 'c', canExecute: true },
  { ...H.CRYPTO_EARNING_NOT_CONNECTED[0] },
  { ...observed, id: 'd', apyPct: 9999 },
  null,
]);
check('honest OBSERVED + NOT_CONNECTED pass relayed audit', y.honestCount === 2, JSON.stringify(y.quarantined));
check('nested earnings + canExecute quarantined', y.quarantined.length >= 3);
check('crypto earning NOT_CONNECTED, observation only', y.cryptoEarningState === 'NOT_CONNECTED' && y.canExecute === false && y.observationOnly === true);
check('garbage APY quarantined never clamped', y.quarantined.some((q) => q.index === 4));
check('fetch tripwire exactly 0', fetchCalls === 0);
finish(report());
