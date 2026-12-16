/* FireFaucet walkthrough #13 test. Run: node scripts/firefaucet-walkthrough-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/firefaucet-walkthrough.ts', 'firefaucet-walkthrough');
const E = await loadBundled('src/earning-sources.ts', 'earning-sources-firefaucet');
const D = await loadBundled('packages/knowledge-data/src/earning-catalogue-depth.ts', 'catalogue-depth-firefaucet');
const { check, report } = makeChecks('FireFaucet Walkthrough');
const panel = readFileSync('src/worlds/FireFaucetWalkthroughPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/FireFaucetWalkthroughPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const registry = readFileSync('packages/knowledge-data/src/firefaucet-walkthrough.ts', 'utf8');
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));

check('catalogue row canonical: firefaucet DISCOVERED FAUCET, sources stay 101',
  (() => { const s = E.EARNING_SOURCES.find((x) => x.id === 'firefaucet');
    return s && s.state === 'DISCOVERED' && s.evidence === 'DISCOVERED'
      && s.category === 'FAUCET' && s.officialUrl === 'https://firefaucet.win/'
      && s.payouts === '13 cryptos + gift cards'
      && s.platform === 'Web'
      && E.EARNING_SOURCES.length === 101; })());
check('#13 derivation: queue after Fetch InboxDollars(1) Pawns(2) FireFaucet(3); Microsoft Rewards queue 4, CoinGecko Candy queue 8',
  (() => { const q = D.earningCatalogueDepth(16).queue;
    return q[0].id === 'inboxdollars' && q[1].id === 'pawns'
      && q[2].id === 'firefaucet' && q[3].id === 'microsoft-rewards'
      && q[7].id === 'coingecko-candy'
      && M.FIREFAUCET_WALKTHROUGH_NUMBER === 13
      && M.FIREFAUCET_SOURCE.queuePositionAfterFetch === 3
      && M.FIREFAUCET_SOURCE.queueAhead.join() === 'InboxDollars,Pawns.app'
      && M.firefaucetSummary([]).display.includes('queue position 3'); })());
check('opaque conversion + daily cap shown, Web-only phone UNVERIFIED, no rank claimed',
  M.FIREFAUCET_SOURCE.labelNote.includes('opaque point conversion')
  && M.FIREFAUCET_SOURCE.eligibility === 'Verified email account'
  && M.FIREFAUCET_SOURCE.playbookRank === null
  && M.FIREFAUCET_RISKS.some((r) => r.id === 'opaque-conversion')
  && M.FIREFAUCET_RISKS.some((r) => r.id === 'daily-cap')
  && M.FIREFAUCET_GALAXY_A14.points[0].includes('UNVERIFIED')
  && !/truth: 'VERIFIED'|state: 'VERIFIED'/.test(registry));
check('no rate/return/APY claims, terms NOT RECORDED, profitability UNKNOWN',
  M.FIREFAUCET_PAYOUT_COPY.starPrep.includes('MTI6 states no rate')
  && M.FIREFAUCET_LAWS[0].includes('No return or APY')
  && !/\$\s?\d+(\.\d+)?\s*(\/|per)\s*(hour|hr|day|month)/i.test(registry)
  && !/\d+(\.\d+)?\s*%\s*APY/i.test(registry)
  && M.FIREFAUCET_PAYOUT_OPTIONS.every((o) => o.minimumLabel.includes('NOT RECORDED')));
check('payout before earning: GIFT_CARD only selectable; crypto recorded-only, never selectable',
  M.FIREFAUCET_PAYOUT_OPTIONS.map((o) => o.id).join() === 'GIFT_CARD'
  && M.FIREFAUCET_PAYOUT_COPY.body.includes('13 crypto')
  && M.FIREFAUCET_PAYOUT_COPY.body.includes('never selectable')
  && M.FIREFAUCET_QUEST_STEPS[2].lockNote.includes('pick your payout route first'));
check('hard lines + observation-only NOT_CONNECTED, canExecute false, never auto-claim',
  M.FIREFAUCET_LAWS[0].includes('Never deposit, never gamble, never spend to earn faster')
  && M.FIREFAUCET_LAWS[1].includes('never sign up, claim, auto-claim')
  && M.FIREFAUCET_INTEL.seams.live === 'NOT_CONNECTED'
  && M.FIREFAUCET_INTEL.canExecute === false
  && M.FIREFAUCET_INTEL.riskLocks.length === 6
  && M.firefaucetSummary([]).display.includes('observation-only NOT_CONNECTED'));
check('empty quest honest: 0/6 NOT_STARTED, NO_DATA, join locked, UNKNOWN never $0 label',
  (() => { const q = M.deriveFireFaucetQuest([]);
    return q.done === 0 && q.total === 6 && q.stage === 'NOT_STARTED'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && !q.recordedPayoutLabel.includes('$0')
      && q.steps.find((s) => s.step.id === 'join').locked === true; })());
check('quest derivation: other subjects never leak; UNKNOWN-amount payout never verifies',
  (() => { const rec = (subjectId, type, extra = {}) => ({
      id: `${subjectId}-${type}`, subjectId, type, amount: null, currency: null,
      destination: null, payoutMode: null, note: '', eventDate: '2026-12-16',
      recordedAt: '2026-12-16T00:00:00.000Z', attestation: true, ...extra });
    const q = M.deriveFireFaucetQuest([
      rec('pawns', 'PAYOUT_RECEIVED', { amount: 5, destination: 'GIFT_CARD' }),
      rec('firefaucet', 'PAYOUT_MODE_RECORDED', { payoutMode: 'GIFT_CARD' }),
      rec('firefaucet', 'PAYOUT_RECEIVED', { amount: null, destination: 'GIFT_CARD' }),
    ]);
    return q.verifiedPayouts.length === 0 && q.unknownAmountPayouts === 1
      && q.payoutMode === 'GIFT_CARD'
      && q.steps.find((s) => s.step.id === 'join').locked === false
      && q.stage !== 'PAID_VERIFIED'; })());
check('web+mobile panels wired, same registry, no green claim, package export present',
  panel.includes('WALKTHROUGH #13') && panel.includes("subjectId: 'firefaucet'")
  && mobile.includes('walkthrough #13') && mobile.includes('firefaucet-walkthrough')
  && earnings.includes('<FireFaucetWalkthroughPanel />')
  && mobileEarnings.includes('<FireFaucetWalkthroughPanel />')
  && pkg.exports['./firefaucet-walkthrough'] === './src/firefaucet-walkthrough.ts');
report();
