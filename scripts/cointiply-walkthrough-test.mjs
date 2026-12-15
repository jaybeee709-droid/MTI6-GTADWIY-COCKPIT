/* Cointiply walkthrough test. Run: node scripts/cointiply-walkthrough-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/cointiply-walkthrough.ts', 'cointiply-walkthrough');
const V = await loadBundled('src/earnings-ventures-depth.ts', 'earnings-ventures-depth-cointiply');
const I = await loadBundled('src/intel-fabric.ts', 'intel-fabric-cointiply');
const { check, report } = makeChecks('Cointiply Walkthrough');
const panel = readFileSync('src/worlds/CointiplyWalkthroughPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/CointiplyWalkthroughPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const registry = readFileSync('packages/knowledge-data/src/cointiply-walkthrough.ts', 'utf8');

check('rank-5 pick derived: DISCOVERED never VERIFIED, cointiply-faucet playbook, HIGH/MEDIUM',
  M.COINTIPLY_SOURCE.truth === 'DISCOVERED'
  && M.COINTIPLY_SOURCE.evidence === 'DISCOVERED'
  && M.COINTIPLY_SOURCE.playbookRank === 5
  && M.COINTIPLY_SOURCE.playbookId === 'cointiply-faucet'
  && M.COINTIPLY_SOURCE.effort === 'HIGH' && M.COINTIPLY_SOURCE.risk === 'MEDIUM'
  && M.COINTIPLY_SOURCE.payoutState === 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT'
  && M.COINTIPLY_SOURCE.decisionRule.includes('cap daily minutes')
  && M.COINTIPLY_SOURCE.officialUrl === 'https://cointiply.com/'
  && !/truth: 'VERIFIED'|state: 'VERIFIED'/.test(registry));
check('label mismatch shown: classic hourly faucet gone, GPT truth, MG-22 named',
  M.COINTIPLY_SOURCE.labelNote.includes('classic hourly faucet is gone')
  && M.COINTIPLY_SOURCE.labelNote.includes('MG-22')
  && M.COINTIPLY_RISKS.some((r) => r.id === 'faucet-label-gone'));
check('no rate claims: no $/hour amount, no per-hour/coins conversion rate stated',
  M.COINTIPLY_PAYOUT_COPY.starPrep.includes('MTI6 states no rate')
  && !/\$\s?\d+(\.\d+)?\s*(\/|per)\s*(hour|hr|day|month)/i.test(registry)
  && !/pennies\/hour|cents per hour|Coins = \$/.test(registry)
  && M.COINTIPLY_LAWS.some((l) => l.includes('states no rate')));
check('never deposit/gamble hard lines everywhere, observation-only NOT_CONNECTED',
  M.COINTIPLY_LAWS[0].includes('Never deposit, never gamble')
  && M.COINTIPLY_QUEST_STEPS[2].instruction.includes('Never deposit, never gamble')
  && M.COINTIPLY_RISKS.some((r) => r.id === 'deposit-gamble-trap')
  && M.COINTIPLY_INTEL.seams.live === 'NOT_CONNECTED'
  && M.COINTIPLY_INTEL.canExecute === false
  && M.cointiplySummary([]).display.includes('observation-only NOT_CONNECTED'));
check('payout before earning: self-custody/custodial, thresholds reported+UNVERIFIED only',
  M.COINTIPLY_PAYOUT_OPTIONS.length === 2
  && M.COINTIPLY_PAYOUT_OPTIONS.map((o) => o.id).join() === 'SELF_CUSTODY,CUSTODIAL_PAYOUT_ACCOUNT'
  && M.COINTIPLY_PAYOUT_OPTIONS[0].minimumLabel.includes('reported Oct 2026')
  && M.COINTIPLY_PAYOUT_OPTIONS.every((o) => o.minimumLabel.includes('UNVERIFIED') || o.minimumLabel.includes('NOT RECORDED'))
  && M.COINTIPLY_PAYOUT_COPY.header === 'PICK BEFORE YOU EARN');
check('empty ledger: quest 0/6 NOT_STARTED, payouts NO_DATA never $0, join locked',
  (() => { const q = M.deriveCointiplyQuest([]);
    return q.done === 0 && q.total === 6 && q.stage === 'NOT_STARTED'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && !q.recordedPayoutLabel.includes('$0')
      && q.payoutMode === null
      && q.steps.find((s) => s.step.id === 'join').locked === true; })());
check('steps: owner joins himself one account no VPN, cap step, bots never claim',
  M.COINTIPLY_QUEST_STEPS.length === 6
  && M.COINTIPLY_QUEST_STEPS[1].id === 'pick-mode'
  && M.COINTIPLY_QUEST_STEPS[2].instruction.includes('join yourself')
  && M.COINTIPLY_QUEST_STEPS[2].instruction.includes('no VPN')
  && M.COINTIPLY_QUEST_STEPS[3].id === 'cap'
  && M.COINTIPLY_LAWS.some((l) => l.includes('never sign up, claim')));
check('Galaxy A14 impact: 4 GB base, Web/Android recorded, impact UNKNOWN not zero',
  M.COINTIPLY_GALAXY_A14.device.includes('Galaxy A14')
  && M.COINTIPLY_GALAXY_A14.points.some((p) => p.includes('4 GB'))
  && M.COINTIPLY_GALAXY_A14.points.some((p) => p.includes('NOT RECORDED'))
  && M.COINTIPLY_GALAXY_A14.points.some((p) => p.includes('minute cap')));
check('risks: deposit-gamble/holds/ban/offer-holds/custodial/label labelled',
  M.COINTIPLY_RISKS.length === 6
  && ['deposit-gamble-trap', 'withdrawal-holds', 'vpn-multi-account-ban',
      'offer-holds-reversals', 'custodial-micro-balance', 'faucet-label-gone']
    .every((id) => M.COINTIPLY_RISKS.some((r) => r.id === id && r.label && r.detail.length > 20))
  && M.COINTIPLY_RISKS.find((r) => r.id === 'withdrawal-holds').detail.includes('45 days'));
check('intel: five components, no score, BENJAMIN proposal, seed, ALL 6 risk locks',
  M.COINTIPLY_INTEL.components
  && ['profitability', 'reliability', 'risk', 'effort', 'hardware']
    .every((k) => M.COINTIPLY_INTEL.components[k].state
      && M.COINTIPLY_INTEL.components[k].evidence.length > 10)
  && M.COINTIPLY_INTEL.components.profitability.state === 'WEAK'
  && M.COINTIPLY_INTEL.components.reliability.state === 'UNKNOWN'
  && M.COINTIPLY_INTEL.components.effort.state === 'WEAK'
  && M.COINTIPLY_INTEL.assignmentProposal.tribe === 'BENJAMIN'
  && M.COINTIPLY_INTEL.assignmentProposal.state === 'PROPOSED_NOT_ASSIGNED'
  && M.COINTIPLY_INTEL.assignmentProposal.denied.includes('execute')
  && M.COINTIPLY_INTEL.capitalStage.id === 'seed'
  && M.COINTIPLY_INTEL.riskLocks.length === 6
  && !/\bscore\s*:/.test(registry));
check('intel fabric: earn:cointiply maps to rank-5 playbook, NOT_CONNECTED',
  (() => { const o = I.intelOpportunities().find((x) => x.id === 'earn:cointiply');
    return o && o.components.profitability.evidence.includes('rank 5')
      && o.components.effort.state === 'WEAK'
      && o.components.reliability.state === 'UNKNOWN'
      && o.seams.live === 'NOT_CONNECTED'; })());
check('venture-evidence path: shared ledger, subject-scoped, IndexedDB v3 stated',
  M.COINTIPLY_EVIDENCE_PATH.length === 4
  && M.COINTIPLY_EVIDENCE_PATH[0].includes('mti6_venture_evidence_v1')
  && M.COINTIPLY_EVIDENCE_PATH[0].includes('IndexedDB stays v3')
  && M.COINTIPLY_EVIDENCE_PATH[1].includes('PAYOUT_MODE_RECORDED'));

const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
const rec = (input) => V.recordVentureEvidence({ subjectId: 'cointiply', attestation: true, ...input }, store);
check('record flow: SELF_CUSTODY unlocks join; UNKNOWN payout never verifies; secret note refused',
  rec({ type: 'PLAYBOOK_READ' }).ok
  && rec({ type: 'PAYOUT_MODE_RECORDED', payoutMode: 'SELF_CUSTODY' }).ok
  && rec({ type: 'JOIN_CONFIRMED' }).ok
  && rec({ type: 'SETUP_ATTESTED' }).ok
  && rec({ type: 'BALANCE_SNAPSHOT' }).ok
  && rec({ type: 'PAYOUT_RECEIVED', destination: 'WALLET_I_CONTROL' }).ok
  && rec({ type: 'CORRECTION', note: 'password: hunter2' }).ok === false
  && (() => { const q = M.deriveCointiplyQuest(V.loadVentureEvidence(store));
    return q.payoutMode === 'SELF_CUSTODY' && q.verifiedPayouts.length === 0
      && q.unknownAmountPayouts === 1 && q.stage === 'RUNNING'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && q.steps.find((s) => s.step.id === 'join').locked === false; })());
check('known payout verifies, UNKNOWN excluded; surveys/brave do not leak in',
  rec({ type: 'PAYOUT_RECEIVED', amount: 3, currency: 'USD', destination: 'WALLET_I_CONTROL' }).ok
  && V.recordVentureEvidence({ subjectId: 'surveys', type: 'PAYOUT_RECEIVED', amount: 99, destination: 'PAYPAL', attestation: true }, store).ok
  && (() => { const q = M.deriveCointiplyQuest(V.loadVentureEvidence(store));
    return q.stage === 'PAID_VERIFIED' && q.recordedPayoutLabel.includes('3 USD')
      && !q.recordedPayoutLabel.includes('99'); })());
check('summary honest + laws hold hard lines, Kryptex experiment-last not jumped',
  M.cointiplySummary([]).display.includes('NO_DATA')
  && M.cointiplySummary([]).display.includes('DISCOVERED not VERIFIED')
  && M.cointiplySummary([]).riskLocks === 6
  && M.COINTIPLY_LAWS.some((l) => l.includes('UNKNOWN never $0'))
  && M.COINTIPLY_LAWS.some((l) => l.includes('Kryptex stays experiment-last')));
check('web panel mounted, 44px, no green/red hex, NOT_CONNECTED + never-deposit shown',
  earnings.includes('<CointiplyWalkthroughPanel />')
  && panel.includes('min-h-[44px]') && !/#32D74B|#FF3B30/i.test(panel)
  && panel.includes('COINTIPLY_PAYOUT_COPY.header') && panel.includes('COINTIPLY_GALAXY_A14')
  && panel.includes('COINTIPLY_EVIDENCE_PATH') && panel.includes('NOT_CONNECTED')
  && panel.includes('NEVER DEPOSIT/GAMBLE') && panel.includes('UNKNOWN'));
check('mobile parity mounted, touch.min, same registry, A14 + UNKNOWN stated',
  mobileEarnings.includes('<CointiplyWalkthroughPanel />')
  && mobile.includes('touch.min') && mobile.includes('cointiply-walkthrough')
  && mobile.includes('COINTIPLY_GALAXY_A14') && mobile.includes('UNKNOWN')
  && mobile.includes('never deposit or gamble')
  && !/#32D74B|#FF3B30/i.test(mobile));

report();
