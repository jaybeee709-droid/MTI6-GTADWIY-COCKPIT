/* Swagbucks walkthrough test. Run: node scripts/swagbucks-walkthrough-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/swagbucks-walkthrough.ts', 'swagbucks-walkthrough');
const V = await loadBundled('src/earnings-ventures-depth.ts', 'earnings-ventures-depth-swag');
const { check, report } = makeChecks('Swagbucks Walkthrough');
const panel = readFileSync('src/worlds/SwagbucksWalkthroughPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/SwagbucksWalkthroughPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const registry = readFileSync('packages/knowledge-data/src/swagbucks-walkthrough.ts', 'utf8');

check('truth DISCOVERED, never VERIFIED claim, rank-2 playbook',
  M.SWAGBUCKS_SOURCE.truth === 'DISCOVERED'
  && M.SWAGBUCKS_SOURCE.evidence === 'DISCOVERED'
  && M.SWAGBUCKS_SOURCE.playbookRank === 2
  && M.SWAGBUCKS_SOURCE.playbookId === 'gift-offerwall'
  && !/truth: 'VERIFIED'|state: 'VERIFIED'/.test(registry));
check('payout before earning: PayPal vs gift cards, minimums NOT RECORDED, crypto UNVERIFIED',
  M.SWAGBUCKS_PAYOUT_OPTIONS.length === 2
  && M.SWAGBUCKS_PAYOUT_OPTIONS.map((o) => o.id).join() === 'PAYPAL,GIFT_CARD'
  && M.SWAGBUCKS_PAYOUT_OPTIONS.every((o) => o.minimumLabel.includes('NOT RECORDED'))
  && M.SWAGBUCKS_PAYOUT_COPY.header === 'PICK BEFORE YOU EARN'
  && M.SWAGBUCKS_PAYOUT_COPY.body.includes('Crypto payout is NOT RECORDED')
  && !/\$\d/.test(M.SWAGBUCKS_PAYOUT_OPTIONS.map((o) => o.minimumLabel).join(' ')));
check('empty ledger: quest 0/6 NOT_STARTED, payouts NO_DATA never $0.00, join locked',
  (() => { const q = M.deriveSwagbucksQuest([]);
    return q.done === 0 && q.total === 6 && q.stage === 'NOT_STARTED'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && !q.recordedPayoutLabel.includes('$0')
      && q.payoutMode === null
      && q.steps.find((s) => s.step.id === 'join').locked === true; })());
check('steps: owner joins himself, one account no VPN, never pay, screenshot terms',
  M.SWAGBUCKS_QUEST_STEPS.length === 6
  && M.SWAGBUCKS_QUEST_STEPS[2].instruction.includes('join Swagbucks yourself')
  && M.SWAGBUCKS_QUEST_STEPS[2].instruction.includes('no VPN')
  && M.SWAGBUCKS_QUEST_STEPS[3].instruction.includes('Never pay for an offer')
  && M.SWAGBUCKS_QUEST_STEPS[1].id === 'pick-mode');
check('risks: ban/screen-outs/time-pay/privacy/delays/paid-offers labelled',
  M.SWAGBUCKS_RISKS.length === 6
  && ['ban-vpn-multi', 'screen-outs', 'time-vs-pay', 'privacy-data', 'payout-delays', 'paid-offers']
    .every((id) => M.SWAGBUCKS_RISKS.some((r) => r.id === id && r.label && r.detail.length > 20)));
check('intel: five components shown, no score, PROPOSED_NOT_ASSIGNED, seed stage, locks',
  M.SWAGBUCKS_INTEL.components
  && ['profitability', 'reliability', 'risk', 'effort', 'hardware']
    .every((k) => M.SWAGBUCKS_INTEL.components[k].state
      && M.SWAGBUCKS_INTEL.components[k].evidence.length > 10)
  && M.SWAGBUCKS_INTEL.components.reliability.state === 'UNKNOWN'
  && M.SWAGBUCKS_INTEL.assignmentProposal.state === 'PROPOSED_NOT_ASSIGNED'
  && M.SWAGBUCKS_INTEL.assignmentProposal.denied.includes('sign-up')
  && M.SWAGBUCKS_INTEL.capitalStage.id === 'seed'
  && M.SWAGBUCKS_INTEL.riskLocks.length >= 2
  && M.SWAGBUCKS_INTEL.canExecute === false
  && !/\bscore\s*:/.test(registry));

const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
const rec = (input) => V.recordVentureEvidence({ subjectId: 'swagbucks', attestation: true, ...input }, store);
check('record flow: mode GIFT_CARD unlocks join; snapshot/UNKNOWN payout never verify',
  rec({ type: 'PLAYBOOK_READ' }).ok
  && rec({ type: 'PAYOUT_MODE_RECORDED', payoutMode: 'GIFT_CARD' }).ok
  && rec({ type: 'JOIN_CONFIRMED' }).ok
  && rec({ type: 'BALANCE_SNAPSHOT' }).ok
  && rec({ type: 'PAYOUT_RECEIVED', destination: 'GIFT_CARD' }).ok
  && (() => { const q = M.deriveSwagbucksQuest(V.loadVentureEvidence(store));
    return q.payoutMode === 'GIFT_CARD' && q.verifiedPayouts.length === 0
      && q.unknownAmountPayouts === 1
      && q.recordedPayoutLabel.includes('NO_DATA')
      && q.steps.find((s) => s.step.id === 'join').locked === false; })());
check('known-amount payout verifies, UNKNOWN excluded; honeygain records do not leak in',
  rec({ type: 'PAYOUT_RECEIVED', amount: 5, currency: 'USD', destination: 'GIFT_CARD' }).ok
  && V.recordVentureEvidence({ subjectId: 'honeygain-bandwidth', type: 'PAYOUT_RECEIVED', amount: 99, destination: 'PAYPAL', attestation: true }, store).ok
  && (() => { const q = M.deriveSwagbucksQuest(V.loadVentureEvidence(store));
    return q.stage === 'PAID_VERIFIED' && q.recordedPayoutLabel.includes('5 USD')
      && !q.recordedPayoutLabel.includes('99'); })());
check('summary honest + laws hold hard lines',
  M.swagbucksSummary([]).display.includes('NO_DATA')
  && M.swagbucksSummary([]).display.includes('DISCOVERED not VERIFIED')
  && M.SWAGBUCKS_LAWS.some((l) => l.includes('never sign up'))
  && M.SWAGBUCKS_LAWS.some((l) => l.includes('UNKNOWN never $0')));
check('web panel mounted, 44px, no green/red hex, payout-before-earning present',
  earnings.includes('<SwagbucksWalkthroughPanel />')
  && panel.includes('min-h-[44px]') && !/#32D74B|#FF3B30/i.test(panel)
  && panel.includes('SWAGBUCKS_PAYOUT_COPY.header') && panel.includes('UNKNOWN'));
check('mobile parity mounted, touch.min, same registry, UNKNOWN stated',
  mobileEarnings.includes('<SwagbucksWalkthroughPanel />')
  && mobile.includes('touch.min') && mobile.includes('swagbucks-walkthrough')
  && mobile.includes('UNKNOWN') && !/#32D74B|#FF3B30/i.test(mobile));

report();
