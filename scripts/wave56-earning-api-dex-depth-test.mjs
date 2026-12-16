/* Wave56 earning next #18 + API Tier26 + DEX depth15.
 * Run: node scripts/wave56-earning-api-dex-depth-test.mjs */
import { readFileSync, existsSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const C = await loadBundled('src/coingecko-candy-walkthrough.ts', 'coingecko-candy-w56');
const E = await loadBundled('src/earning-sources.ts', 'earning-sources-w56');
const Q = await loadBundled('packages/knowledge-data/src/earning-catalogue-depth.ts', 'catalogue-depth-w56');
const W = await loadBundled('src/wave56-earning-api-dex-depth.ts', 'wave56');
const { check, report } = makeChecks('Wave56 earning-api-dex');
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));

check('catalogue row canonical DISCOVERED LEARN_TO_EARN, sources stay 101, points perks not cash', (() => {
  const r = E.EARNING_SOURCES.find((x) => x.id === 'coingecko-candy');
  return r?.state === 'DISCOVERED' && r.category === 'LEARN_TO_EARN'
    && r.payouts === 'Candy points for perks'
    && r.riskFlags.join(' ').includes('not cash/crypto')
    && E.EARNING_SOURCES.length === 101;
})());
check('queue-derived next after #17: queue 8 coingecko-candy after dutchycorp queue 7, walkthrough #18', (() => {
  const q = Q.earningCatalogueDepth(16).queue;
  return q[6].id === 'dutchycorp' && q[7].id === 'coingecko-candy'
    && C.COINGECKO_CANDY_WALKTHROUGH_NUMBER === 18
    && C.COINGECKO_CANDY_SOURCE.queuePositionAfterFetch === 8;
})());
check('Gener8 #15 gap flagged at Wave56 base, filled Wave70, not renumbered', (() => {
  return C.COINGECKO_CANDY_GENER8_GAP.includes('GAP_FLAGGED_NOT_BUILT')
    && existsSync('packages/knowledge-data/src/gener8-walkthrough.ts')
    && existsSync('src/gener8-walkthrough.ts')
    && C.coinGeckoCandySummary([]).display.includes('Gener8 #15 gap flagged');
})());
check('no rate/points-value claims, terms NOT RECORDED, route before earning perks-only', (() => {
  const src = readFileSync('packages/knowledge-data/src/coingecko-candy-walkthrough.ts', 'utf8');
  return C.COINGECKO_CANDY_PAYOUT_OPTIONS.length === 1
    && C.COINGECKO_CANDY_PAYOUT_OPTIONS[0].badges.includes('POINTS PERKS NOT CASH')
    && C.COINGECKO_CANDY_PAYOUT_OPTIONS[0].minimumLabel.includes('NOT RECORDED')
    && C.COINGECKO_CANDY_PAYOUT_COPY.body.includes('never selectable')
    && !/\$\s?\d+(\.\d+)?\s*(\/|per)\s*(hour|hr|day|month)/i.test(src);
})());
check('observation-only NOT_CONNECTED, canExecute false, risk locks, bots never claim', (() => {
  return C.COINGECKO_CANDY_INTEL.seams.live === 'NOT_CONNECTED'
    && C.COINGECKO_CANDY_INTEL.canExecute === false
    && C.COINGECKO_CANDY_INTEL.riskLocks.length === 6
    && C.COINGECKO_CANDY_LAWS[1].includes('never sign up, claim, collect Candy');
})());
check('empty quest 0/6 NO_DATA, join locked; other subjects never leak', (() => {
  const q = C.deriveCoinGeckoCandyQuest([]);
  const rec = { id: 'x', subjectId: 'dutchycorp', type: 'PAYOUT_RECEIVED', amount: 5,
    currency: 'USD', destination: 'CUSTODIAL_PAYOUT_ACCOUNT', payoutMode: null, note: '',
    eventDate: '2026-12-16', recordedAt: '2026-12-16T00:00:00.000Z', attestation: true };
  return q.done === 0 && q.total === 6 && q.stage === 'NOT_STARTED'
    && q.recordedPayoutLabel.includes('NO_DATA') && !q.recordedPayoutLabel.includes('$0')
    && q.steps.find((s) => s.step.id === 'join').locked === true
    && C.deriveCoinGeckoCandyQuest([rec]).verifiedPayouts.length === 0;
})());
check('web+mobile panels wired, package export present', (() => {
  const ew = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
  const me = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
  return ew.includes('<CoinGeckoCandyWalkthroughPanel />')
    && me.includes('<CoinGeckoCandyWalkthroughPanel />')
    && readFileSync('src/worlds/CoinGeckoCandyWalkthroughPanel.tsx', 'utf8').includes('WALKTHROUGH #18')
    && readFileSync('mobile/src/components/CoinGeckoCandyWalkthroughPanel.tsx', 'utf8').includes('walkthrough #18')
    && Boolean(pkg.exports['./coingecko-candy-walkthrough']);
})());
check('Tier26 NOT_CONNECTED/UNVERIFIED/UNMEASURED, disjoint ids, DeepSeek excluded, KEY STORED != CONNECTED', (() => {
  const v = W.wave56Verdict();
  const cand = readFileSync('packages/knowledge-data/src/api-tier26-candidates.ts', 'utf8');
  return v.tier26.candidates === 6 && v.tier26.seams === 6
    && v.tier26.allNotConnected && v.tier26.healthUnmeasured
    && !/deepseek/i.test(cand.replace(/DeepSeek is excluded[^.]*\./, ''))
    && cand.includes('KEY STORED is not CONNECTED');
})());
check('DEX depth15 observation: flips 0, depth13/14 agree, ruling owed, DISABLED', (() => {
  const v = W.wave56Verdict();
  return v.dex15.flipsApplied === 0 && v.dex15.agreeOnFlips === true
    && v.execution === 'DISABLED' && v.canExecute === false
    && v.violations.length === 0;
})(), W.wave56Verdict().violations.join(','));
check('no fetch tripwire, doc names base/gap/DISABLED', (() => {
  const doc = readFileSync('docs/WAVE56-EARNING-API-DEX-DEPTH-2026-12-16.md', 'utf8');
  return fetchCalls === 0 && doc.includes('e95dee7')
    && doc.includes('Gener8 #15') && doc.includes('DISABLED')
    && doc.includes('NOT_CONNECTED');
})());
finish(report());
