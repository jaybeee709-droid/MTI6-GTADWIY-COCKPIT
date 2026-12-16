/* Wave49 earning next2: FaucetCrypto #16 (queue 6) +
 * DutchyCorp #17 (queue 7); Gener8 #15 assumed Wave42.
 * Run: node scripts/wave49-earning-next2-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const F = await loadBundled('src/faucetcrypto-walkthrough.ts', 'faucetcrypto-w49');
const Dd = await loadBundled('src/dutchycorp-walkthrough.ts', 'dutchycorp-w49');
const E = await loadBundled('src/earning-sources.ts', 'earning-sources-w49');
const Q = await loadBundled('packages/knowledge-data/src/earning-catalogue-depth.ts', 'catalogue-depth-w49');
const { check, report } = makeChecks('Wave49 earning next2');
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));

check('catalogue rows canonical DISCOVERED FAUCET, sources stay 101', (() => {
  const f = E.EARNING_SOURCES.find((x) => x.id === 'faucetcrypto');
  const d = E.EARNING_SOURCES.find((x) => x.id === 'dutchycorp');
  return f?.state === 'DISCOVERED' && d?.state === 'DISCOVERED'
    && f.category === 'FAUCET' && d.category === 'FAUCET'
    && f.payouts === '22 cryptos' && d.eligibility.includes('FaucetPay')
    && E.EARNING_SOURCES.length === 101;
})());
check('queue derivation: Gener8(5) FaucetCrypto(6) DutchyCorp(7); #16/#17, Wave42 assumption documented', (() => {
  const q = Q.earningCatalogueDepth(16).queue;
  return q[4].id === 'gener8' && q[5].id === 'faucetcrypto' && q[6].id === 'dutchycorp'
    && F.FAUCETCRYPTO_WALKTHROUGH_NUMBER === 16 && Dd.DUTCHYCORP_WALKTHROUGH_NUMBER === 17
    && F.FAUCETCRYPTO_SOURCE.queuePositionAfterFetch === 6
    && Dd.DUTCHYCORP_SOURCE.queuePositionAfterFetch === 7
    && F.faucetCryptoSummary([]).display.includes('assumed Wave42 #15')
    && readFileSync('packages/knowledge-data/src/faucetcrypto-walkthrough.ts', 'utf8').includes('re-check at integration');
})());
check('recorded risks shown, no rank, no VERIFIED upgrade',
  F.FAUCETCRYPTO_RISKS.some((r) => r.id === 'batch-payouts')
  && F.FAUCETCRYPTO_RISKS.some((r) => r.id === 'level-gated-offerwalls')
  && Dd.DUTCHYCORP_RISKS.some((r) => r.id === 'pseudonymous-operator')
  && Dd.DUTCHYCORP_RISKS.some((r) => r.id === 'site-coin-balances')
  && F.FAUCETCRYPTO_SOURCE.playbookRank === null && Dd.DUTCHYCORP_SOURCE.playbookRank === null);
check('no rate claims, terms NOT RECORDED, payout-before-earning custodial only',
  F.FAUCETCRYPTO_PAYOUT_OPTIONS.map((o) => o.id).join() === 'CUSTODIAL_PAYOUT_ACCOUNT'
  && Dd.DUTCHYCORP_PAYOUT_OPTIONS.map((o) => o.id).join() === 'CUSTODIAL_PAYOUT_ACCOUNT'
  && F.FAUCETCRYPTO_PAYOUT_COPY.body.includes('never selectable')
  && F.FAUCETCRYPTO_PAYOUT_OPTIONS.every((o) => o.minimumLabel.includes('NOT RECORDED'))
  && !/\$\s?\d+(\.\d+)?\s*(\/|per)\s*(hour|hr|day|month)/i.test(
    readFileSync('packages/knowledge-data/src/dutchycorp-walkthrough.ts', 'utf8')));
check('observation-only NOT_CONNECTED, canExecute false, 6 risk locks, bots never claim',
  F.FAUCETCRYPTO_INTEL.seams.live === 'NOT_CONNECTED' && Dd.DUTCHYCORP_INTEL.seams.live === 'NOT_CONNECTED'
  && F.FAUCETCRYPTO_INTEL.canExecute === false && Dd.DUTCHYCORP_INTEL.canExecute === false
  && F.FAUCETCRYPTO_INTEL.riskLocks.length === 6
  && F.FAUCETCRYPTO_LAWS[1].includes('never sign up, claim, auto-claim'));
check('empty quests honest 0/6 NO_DATA, join locked; subjects never leak', (() => {
  const q = F.deriveFaucetCryptoQuest([]);
  const rec = { id: 'x', subjectId: 'dutchycorp', type: 'PAYOUT_RECEIVED', amount: 5,
    currency: 'USD', destination: 'CUSTODIAL_PAYOUT_ACCOUNT', payoutMode: null, note: '',
    eventDate: '2026-12-16', recordedAt: '2026-12-16T00:00:00.000Z', attestation: true };
  return q.done === 0 && q.total === 6 && q.stage === 'NOT_STARTED'
    && q.recordedPayoutLabel.includes('NO_DATA') && !q.recordedPayoutLabel.includes('$0')
    && q.steps.find((s) => s.step.id === 'join').locked === true
    && F.deriveFaucetCryptoQuest([rec]).verifiedPayouts.length === 0
    && Dd.deriveDutchyCorpQuest([rec]).verifiedPayouts.length === 1;
})());
check('web+mobile panels wired, package exports present', (() => {
  const ew = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
  const me = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
  return ew.includes('<FaucetCryptoWalkthroughPanel />') && ew.includes('<DutchyCorpWalkthroughPanel />')
    && me.includes('<FaucetCryptoWalkthroughPanel />') && me.includes('<DutchyCorpWalkthroughPanel />')
    && readFileSync('src/worlds/FaucetCryptoWalkthroughPanel.tsx', 'utf8').includes('WALKTHROUGH #16')
    && readFileSync('src/worlds/DutchyCorpWalkthroughPanel.tsx', 'utf8').includes('WALKTHROUGH #17')
    && readFileSync('mobile/src/components/FaucetCryptoWalkthroughPanel.tsx', 'utf8').includes('walkthrough #16')
    && pkg.exports['./faucetcrypto-walkthrough'] && pkg.exports['./dutchycorp-walkthrough'];
})());
report();
