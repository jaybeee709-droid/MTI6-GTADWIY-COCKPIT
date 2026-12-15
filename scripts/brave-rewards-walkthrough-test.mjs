/* Brave Rewards walkthrough test. Run: node scripts/brave-rewards-walkthrough-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/brave-rewards-walkthrough.ts', 'brave-rewards-walkthrough');
const V = await loadBundled('src/earnings-ventures-depth.ts', 'earnings-ventures-depth-brave');
const { check, report } = makeChecks('Brave Rewards Walkthrough');
const panel = readFileSync('src/worlds/BraveRewardsWalkthroughPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/BraveRewardsWalkthroughPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const registry = readFileSync('packages/knowledge-data/src/brave-rewards-walkthrough.ts', 'utf8');

check('rank-3 pick derived: DISCOVERED never VERIFIED, brave-rewards playbook, NEAR_ZERO/LOW',
  M.BRAVE_SOURCE.truth === 'DISCOVERED'
  && M.BRAVE_SOURCE.evidence === 'DISCOVERED'
  && M.BRAVE_SOURCE.playbookRank === 3
  && M.BRAVE_SOURCE.playbookId === 'brave-rewards'
  && M.BRAVE_SOURCE.effort === 'NEAR_ZERO' && M.BRAVE_SOURCE.risk === 'LOW'
  && M.BRAVE_SOURCE.payoutState === 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT'
  && !/truth: 'VERIFIED'|state: 'VERIFIED'/.test(registry));
check('payout before earning: custodial vs self-custody, minimums NOT RECORDED, no invented $',
  M.BRAVE_PAYOUT_OPTIONS.length === 2
  && M.BRAVE_PAYOUT_OPTIONS.map((o) => o.id).join() === 'CUSTODIAL_PAYOUT_ACCOUNT,SELF_CUSTODY'
  && M.BRAVE_PAYOUT_OPTIONS.every((o) => o.minimumLabel.includes('NOT RECORDED'))
  && M.BRAVE_PAYOUT_COPY.header === 'PICK BEFORE YOU EARN'
  && M.BRAVE_PAYOUT_COPY.body.includes('required to earn')
  && !/\$\d/.test(M.BRAVE_PAYOUT_OPTIONS.map((o) => o.minimumLabel).join(' ')));
check('empty ledger: quest 0/6 NOT_STARTED, payouts NO_DATA never $0, join locked',
  (() => { const q = M.deriveBraveQuest([]);
    return q.done === 0 && q.total === 6 && q.stage === 'NOT_STARTED'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && !q.recordedPayoutLabel.includes('$0')
      && q.payoutMode === null
      && q.steps.find((s) => s.step.id === 'join').locked === true; })());
check('steps: owner installs/connects himself, outside MTI6, rider + verify US method',
  M.BRAVE_QUEST_STEPS.length === 6
  && M.BRAVE_QUEST_STEPS[1].id === 'pick-mode'
  && M.BRAVE_QUEST_STEPS[2].instruction.includes('install the official Brave browser')
  && M.BRAVE_QUEST_STEPS[3].instruction.includes('never through MTI6')
  && M.BRAVE_SOURCE.decisionRule.includes('verify current US payout method'));
check('Galaxy A14 impact: 4 GB base, Android earns, impact amounts UNKNOWN not zero',
  M.BRAVE_GALAXY_A14.device.includes('Galaxy A14')
  && M.BRAVE_GALAXY_A14.points.some((p) => p.includes('4 GB'))
  && M.BRAVE_GALAXY_A14.points.some((p) => p.includes('NOT RECORDED'))
  && M.BRAVE_GALAXY_A14.points.some((p) => p.includes('iOS cannot earn')));
check('risks: KYC/region/volatile/connection/privacy/key-loss labelled',
  M.BRAVE_RISKS.length === 6
  && ['kyc-custodial', 'region-locked', 'bat-volatile', 'connection-required', 'privacy-attention', 'self-custody-key-loss']
    .every((id) => M.BRAVE_RISKS.some((r) => r.id === id && r.label && r.detail.length > 20)));
check('intel: five components, no score, REUBEN proposal, seed, ALL 6 risk locks',
  M.BRAVE_INTEL.components
  && ['profitability', 'reliability', 'risk', 'effort', 'hardware']
    .every((k) => M.BRAVE_INTEL.components[k].state
      && M.BRAVE_INTEL.components[k].evidence.length > 10)
  && M.BRAVE_INTEL.components.reliability.state === 'UNKNOWN'
  && M.BRAVE_INTEL.components.effort.state === 'STRONG'
  && M.BRAVE_INTEL.assignmentProposal.tribe === 'REUBEN'
  && M.BRAVE_INTEL.assignmentProposal.state === 'PROPOSED_NOT_ASSIGNED'
  && M.BRAVE_INTEL.assignmentProposal.denied.includes('wallet-connect')
  && M.BRAVE_INTEL.capitalStage.id === 'seed'
  && M.BRAVE_INTEL.riskLocks.length === 6
  && M.BRAVE_INTEL.strategyPlay.id === 'passive-stack'
  && M.BRAVE_INTEL.canExecute === false
  && !/\bscore\s*:/.test(registry));
check('venture-evidence path: shared ledger, subject-scoped, IndexedDB v3 stated',
  M.BRAVE_EVIDENCE_PATH.length === 4
  && M.BRAVE_EVIDENCE_PATH[0].includes('mti6_venture_evidence_v1')
  && M.BRAVE_EVIDENCE_PATH[0].includes('IndexedDB stays v3')
  && M.BRAVE_EVIDENCE_PATH[1].includes('PAYOUT_MODE_RECORDED'));

const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
const rec = (input) => V.recordVentureEvidence({ subjectId: 'brave-rewards', attestation: true, ...input }, store);
check('record flow: mode unlocks join; UNKNOWN payout never verifies; secret note refused',
  rec({ type: 'PLAYBOOK_READ' }).ok
  && rec({ type: 'PAYOUT_MODE_RECORDED', payoutMode: 'CUSTODIAL_PAYOUT_ACCOUNT' }).ok
  && rec({ type: 'JOIN_CONFIRMED' }).ok
  && rec({ type: 'SETUP_ATTESTED' }).ok
  && rec({ type: 'BALANCE_SNAPSHOT' }).ok
  && rec({ type: 'PAYOUT_RECEIVED', destination: 'CUSTODIAL_PAYOUT_ACCOUNT' }).ok
  && rec({ type: 'CORRECTION', note: 'seed phrase: hunter2' }).ok === false
  && (() => { const q = M.deriveBraveQuest(V.loadVentureEvidence(store));
    return q.payoutMode === 'CUSTODIAL_PAYOUT_ACCOUNT' && q.verifiedPayouts.length === 0
      && q.unknownAmountPayouts === 1 && q.stage === 'RUNNING'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && q.steps.find((s) => s.step.id === 'join').locked === false; })());
check('known BAT payout verifies, UNKNOWN excluded; swagbucks/honeygain do not leak in',
  rec({ type: 'PAYOUT_RECEIVED', amount: 2.5, currency: 'BAT', destination: 'WALLET_I_CONTROL' }).ok
  && V.recordVentureEvidence({ subjectId: 'swagbucks', type: 'PAYOUT_RECEIVED', amount: 99, destination: 'PAYPAL', attestation: true }, store).ok
  && (() => { const q = M.deriveBraveQuest(V.loadVentureEvidence(store));
    return q.stage === 'PAID_VERIFIED' && q.recordedPayoutLabel.includes('2.5 BAT')
      && !q.recordedPayoutLabel.includes('99'); })());
check('summary honest + laws hold hard lines, Kryptex last',
  M.braveSummary([]).display.includes('NO_DATA')
  && M.braveSummary([]).display.includes('DISCOVERED not VERIFIED')
  && M.braveSummary([]).riskLocks === 6
  && M.BRAVE_LAWS.some((l) => l.includes('never sign up'))
  && M.BRAVE_LAWS.some((l) => l.includes('UNKNOWN never $0'))
  && M.BRAVE_LAWS.some((l) => l.includes('Kryptex stays experiment-last')));
check('web panel mounted, 44px, no green/red hex, A14 + evidence path present',
  earnings.includes('<BraveRewardsWalkthroughPanel />')
  && panel.includes('min-h-[44px]') && !/#32D74B|#FF3B30/i.test(panel)
  && panel.includes('BRAVE_PAYOUT_COPY.header') && panel.includes('BRAVE_GALAXY_A14')
  && panel.includes('BRAVE_EVIDENCE_PATH') && panel.includes('UNKNOWN'));
check('mobile parity mounted, touch.min, same registry, A14 + UNKNOWN stated',
  mobileEarnings.includes('<BraveRewardsWalkthroughPanel />')
  && mobile.includes('touch.min') && mobile.includes('brave-rewards-walkthrough')
  && mobile.includes('BRAVE_GALAXY_A14') && mobile.includes('UNKNOWN')
  && !/#32D74B|#FF3B30/i.test(mobile));

report();
