/* Pawns.app walkthrough #12 test. Run: node scripts/pawns-walkthrough-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/pawns-walkthrough.ts', 'pawns-walkthrough');
const E = await loadBundled('src/earning-sources.ts', 'earning-sources-pawns');
const D = await loadBundled('packages/knowledge-data/src/earning-catalogue-depth.ts', 'catalogue-depth-pawns');
const { check, report } = makeChecks('Pawns Walkthrough');
const panel = readFileSync('src/worlds/PawnsWalkthroughPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/PawnsWalkthroughPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const registry = readFileSync('packages/knowledge-data/src/pawns-walkthrough.ts', 'utf8');
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));

check('catalogue row canonical: pawns DISCOVERED GIFT_REWARDS, sources stay 101',
  (() => { const s = E.EARNING_SOURCES.find((x) => x.id === 'pawns');
    return s && s.state === 'DISCOVERED' && s.evidence === 'DISCOVERED'
      && s.category === 'GIFT_REWARDS' && s.officialUrl === 'https://pawns.app/'
      && s.payouts === 'PayPal/Venmo/bank/BTC/gift cards'
      && s.platform === 'Android / iOS'
      && E.EARNING_SOURCES.length === 101; })());
check('#12 derivation: queue after Fetch is InboxDollars(1) then Pawns(2); CoinGecko Candy is queue 8, not #12',
  (() => { const q = D.earningCatalogueDepth(16).queue;
    return q[0].id === 'inboxdollars' && q[1].id === 'pawns'
      && q[7].id === 'coingecko-candy'
      && M.PAWNS_WALKTHROUGH_NUMBER === 12
      && M.PAWNS_SOURCE.queuePositionAfterFetch === 2
      && M.PAWNS_SOURCE.queueAhead.join() === 'InboxDollars'
      && M.pawnsSummary([]).display.includes('CoinGecko Candy is queue 8, not #12'); })());
check('stale passive-bandwidth tension shown, active time required, no rank claimed',
  M.PAWNS_SOURCE.labelNote.includes('internet sharing was discontinued in 2026')
  && M.PAWNS_SOURCE.eligibility === 'Active time required'
  && M.PAWNS_SOURCE.playbookRank === null
  && M.PAWNS_RISKS.some((r) => r.id === 'stale-passive-guides')
  && !/truth: 'VERIFIED'|state: 'VERIFIED'/.test(registry));
check('no rate/return claims, terms NOT RECORDED, profitability UNKNOWN',
  M.PAWNS_PAYOUT_COPY.starPrep.includes('MTI6 states no rate')
  && !/\$\s?\d+(\.\d+)?\s*(\/|per)\s*(hour|hr|day|month)/i.test(registry)
  && !/\d+(\.\d+)?\s*%\s*APY/i.test(registry)
  && M.PAWNS_PAYOUT_OPTIONS.every((o) => o.minimumLabel.includes('NOT RECORDED')));
check('payout before earning: PAYPAL/BANK/GIFT_CARD selectable; Venmo/BTC recorded-only, never selectable',
  M.PAWNS_PAYOUT_OPTIONS.map((o) => o.id).join() === 'PAYPAL,BANK,GIFT_CARD'
  && M.PAWNS_PAYOUT_COPY.body.includes('Venmo and BTC')
  && M.PAWNS_PAYOUT_COPY.body.includes('never selectable')
  && M.PAWNS_QUEST_STEPS[2].lockNote.includes('pick your payout route first'));
check('hard lines + observation-only NOT_CONNECTED, canExecute false',
  M.PAWNS_LAWS[0].includes('Never deposit, never gamble, never spend to earn faster')
  && M.PAWNS_INTEL.seams.live === 'NOT_CONNECTED'
  && M.PAWNS_INTEL.canExecute === false
  && M.PAWNS_INTEL.riskLocks.length === 6
  && M.pawnsSummary([]).display.includes('observation-only NOT_CONNECTED'));
check('empty quest honest: 0/6 NOT_STARTED, NO_DATA, join locked, UNKNOWN never $0 label',
  (() => { const q = M.derivePawnsQuest([]);
    return q.done === 0 && q.total === 6 && q.stage === 'NOT_STARTED'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && !q.recordedPayoutLabel.includes('$0')
      && q.steps.find((s) => s.step.id === 'join').locked === true; })());
check('quest derivation: other subjects never leak; UNKNOWN-amount payout never verifies',
  (() => { const rec = (subjectId, type, extra = {}) => ({
      id: `${subjectId}-${type}`, subjectId, type, amount: null, currency: null,
      destination: null, payoutMode: null, note: '', eventDate: '2026-12-16',
      recordedAt: '2026-12-16T00:00:00.000Z', attestation: true, ...extra });
    const q = M.derivePawnsQuest([
      rec('fetch', 'PAYOUT_RECEIVED', { amount: 5, destination: 'GIFT_CARD' }),
      rec('pawns', 'PAYOUT_MODE_RECORDED', { payoutMode: 'PAYPAL' }),
      rec('pawns', 'PAYOUT_RECEIVED', { amount: null, destination: 'PAYPAL' }),
    ]);
    return q.verifiedPayouts.length === 0 && q.unknownAmountPayouts === 1
      && q.payoutMode === 'PAYPAL'
      && q.steps.find((s) => s.step.id === 'join').locked === false
      && q.stage !== 'PAID_VERIFIED'; })());
check('web+mobile panels wired, same registry, no green claim, package export present',
  panel.includes('WALKTHROUGH #12') && panel.includes("subjectId: 'pawns'")
  && mobile.includes('walkthrough #12') && mobile.includes('pawns-walkthrough')
  && earnings.includes('<PawnsWalkthroughPanel />')
  && mobileEarnings.includes('<PawnsWalkthroughPanel />')
  && pkg.exports['./pawns-walkthrough'] === './src/pawns-walkthrough.ts');
report();
