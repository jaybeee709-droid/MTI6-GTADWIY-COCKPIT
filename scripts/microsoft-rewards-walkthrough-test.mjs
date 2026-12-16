/* Microsoft Rewards walkthrough #14 test (Wave35).
 * Queue 4 after Fetch #10; #13 FireFaucet assumed Wave28
 * parallel — documented, re-check at integration.
 * Run: node scripts/microsoft-rewards-walkthrough-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/microsoft-rewards-walkthrough.ts', 'microsoft-rewards-walkthrough');
const E = await loadBundled('src/earning-sources.ts', 'earning-sources-ms');
const D = await loadBundled('packages/knowledge-data/src/earning-catalogue-depth.ts', 'catalogue-depth-ms');
const { check, report } = makeChecks('Microsoft Rewards Walkthrough');
const panel = readFileSync('src/worlds/MicrosoftRewardsWalkthroughPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/MicrosoftRewardsWalkthroughPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const registry = readFileSync('packages/knowledge-data/src/microsoft-rewards-walkthrough.ts', 'utf8');
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));

check('catalogue row canonical: microsoft-rewards DISCOVERED BROWSER_REWARDS, sources stay 101',
  (() => { const s = E.EARNING_SOURCES.find((x) => x.id === 'microsoft-rewards');
    return s && s.state === 'DISCOVERED' && s.evidence === 'DISCOVERED'
      && s.category === 'BROWSER_REWARDS'
      && s.platform === 'Edge / Bing / Xbox'
      && s.eligibility === 'Microsoft account + enrollment'
      && E.EARNING_SOURCES.length === 101; })());
check('#14 derivation: queue InboxDollars(1) Pawns(2) FireFaucet(3) MicrosoftRewards(4); Wave28 #13 assumption documented',
  (() => { const q = D.earningCatalogueDepth(16).queue;
    return q[0].id === 'inboxdollars' && q[1].id === 'pawns'
      && q[2].id === 'firefaucet' && q[3].id === 'microsoft-rewards'
      && M.MICROSOFT_REWARDS_WALKTHROUGH_NUMBER === 14
      && M.MICROSOFT_REWARDS_SOURCE.queuePositionAfterFetch === 4
      && M.microsoftRewardsSummary([]).display.includes('assumed Wave28 #13')
      && registry.includes('re-check at integration'); })());
check('recorded risks shown: region-locked, points expire, automated searching prohibited; no rank',
  M.MICROSOFT_REWARDS_SOURCE.riskFlags.join(';')
    .includes('automated searching prohibited')
  && M.MICROSOFT_REWARDS_RISKS.some((r) => r.id === 'automated-searching-prohibited')
  && M.MICROSOFT_REWARDS_SOURCE.playbookRank === null
  && !/truth: 'VERIFIED'|state: 'VERIFIED'/.test(registry));
check('no rate/point-value claims, terms NOT RECORDED, profitability UNKNOWN',
  M.MICROSOFT_REWARDS_PAYOUT_COPY.starPrep.includes('MTI6 states no rate')
  && !/\$\s?\d+(\.\d+)?\s*(\/|per)\s*(hour|hr|day|month)/i.test(registry)
  && !/\d+(\.\d+)?\s*%\s*APY/i.test(registry)
  && M.MICROSOFT_REWARDS_PAYOUT_OPTIONS.every((o) => o.minimumLabel.includes('NOT RECORDED')));
check('payout before earning: GIFT_CARD only selectable; sweepstakes recorded-only',
  M.MICROSOFT_REWARDS_PAYOUT_OPTIONS.map((o) => o.id).join() === 'GIFT_CARD'
  && M.MICROSOFT_REWARDS_PAYOUT_COPY.body.includes('sweepstakes')
  && M.MICROSOFT_REWARDS_PAYOUT_COPY.body.includes('never selectable')
  && M.MICROSOFT_REWARDS_QUEST_STEPS[2].lockNote.includes('pick your payout route first'));
check('hard lines + observation-only NOT_CONNECTED, canExecute false, bots never search',
  M.MICROSOFT_REWARDS_LAWS[0].includes('Never deposit, never gamble, never spend to earn faster')
  && M.MICROSOFT_REWARDS_LAWS[1].includes('never automated searching')
  && M.MICROSOFT_REWARDS_INTEL.seams.live === 'NOT_CONNECTED'
  && M.MICROSOFT_REWARDS_INTEL.canExecute === false
  && M.MICROSOFT_REWARDS_INTEL.riskLocks.length === 6
  && M.microsoftRewardsSummary([]).display.includes('observation-only NOT_CONNECTED'));
check('empty quest honest: 0/6 NOT_STARTED, NO_DATA, join locked, UNKNOWN never $0 label',
  (() => { const q = M.deriveMicrosoftRewardsQuest([]);
    return q.done === 0 && q.total === 6 && q.stage === 'NOT_STARTED'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && !q.recordedPayoutLabel.includes('$0')
      && q.steps.find((s) => s.step.id === 'join').locked === true; })());
check('quest derivation: other subjects never leak; UNKNOWN-amount payout never verifies',
  (() => { const rec = (subjectId, type, extra = {}) => ({
      id: `${subjectId}-${type}`, subjectId, type, amount: null, currency: null,
      destination: null, payoutMode: null, note: '', eventDate: '2026-12-16',
      recordedAt: '2026-12-16T00:00:00.000Z', attestation: true, ...extra });
    const q = M.deriveMicrosoftRewardsQuest([
      rec('pawns', 'PAYOUT_RECEIVED', { amount: 5, destination: 'GIFT_CARD' }),
      rec('microsoft-rewards', 'PAYOUT_MODE_RECORDED', { payoutMode: 'GIFT_CARD' }),
      rec('microsoft-rewards', 'PAYOUT_RECEIVED', { amount: null, destination: 'GIFT_CARD' }),
    ]);
    return q.verifiedPayouts.length === 0 && q.unknownAmountPayouts === 1
      && q.payoutMode === 'GIFT_CARD'
      && q.steps.find((s) => s.step.id === 'join').locked === false
      && q.stage !== 'PAID_VERIFIED'; })());
check('web+mobile panels wired, same registry, package export present',
  panel.includes('WALKTHROUGH #14') && panel.includes("subjectId: 'microsoft-rewards'")
  && mobile.includes('walkthrough #14') && mobile.includes('microsoft-rewards-walkthrough')
  && earnings.includes('<MicrosoftRewardsWalkthroughPanel />')
  && mobileEarnings.includes('<MicrosoftRewardsWalkthroughPanel />')
  && pkg.exports['./microsoft-rewards-walkthrough'] === './src/microsoft-rewards-walkthrough.ts');
report();
