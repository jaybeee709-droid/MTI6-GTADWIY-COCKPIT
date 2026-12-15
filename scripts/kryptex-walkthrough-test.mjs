/* Kryptex walkthrough test. Run: node scripts/kryptex-walkthrough-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/kryptex-walkthrough.ts', 'kryptex-walkthrough');
const V = await loadBundled('src/earnings-ventures-depth.ts', 'earnings-ventures-depth-kryptex');
const I = await loadBundled('src/intel-fabric.ts', 'intel-fabric-kryptex');
const { check, report } = makeChecks('Kryptex Walkthrough');
const panel = readFileSync('src/worlds/KryptexWalkthroughPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/KryptexWalkthroughPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const registry = readFileSync('packages/knowledge-data/src/kryptex-walkthrough.ts', 'utf8');
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));

check('rank-6 pick derived: DISCOVERED never VERIFIED, kryptex-mobile-experiment, LOW/HIGH experiment-last',
  M.KRYPTEX_SOURCE.truth === 'DISCOVERED'
  && M.KRYPTEX_SOURCE.evidence === 'DISCOVERED'
  && M.KRYPTEX_SOURCE.playbookRank === 6
  && M.KRYPTEX_SOURCE.playbookId === 'kryptex-mobile-experiment'
  && M.KRYPTEX_SOURCE.effort === 'LOW' && M.KRYPTEX_SOURCE.risk === 'HIGH'
  && M.KRYPTEX_SOURCE.payoutState === 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT'
  && M.KRYPTEX_SOURCE.decisionRule.includes('never income, until a withdrawal lands')
  && M.KRYPTEX_SOURCE.officialUrl === 'https://www.kryptex.com/'
  && !/truth: 'VERIFIED'|state: 'VERIFIED'/.test(registry));
check('label mismatch shown: PC eligibility vs Android APK, 6 GB gate, base A14 may not run',
  M.KRYPTEX_SOURCE.labelNote.includes('Real GPU/CPU/ASIC required')
  && M.KRYPTEX_SOURCE.labelNote.includes('6 GB RAM')
  && M.KRYPTEX_SOURCE.labelNote.includes('may not run')
  && M.KRYPTEX_RISKS.some((r) => r.id === 'ram-gate-may-not-run'));
check('no rate/return claims: no $/hour|day|month figure, vendor figure not repeated as rate',
  M.KRYPTEX_PAYOUT_COPY.starPrep.includes('MTI6 states no rate')
  && !/\$\s?\d+(\.\d+)?\s*(\/|per)\s*(hour|hr|day|month)/i.test(registry)
  && !/0\.50|1\.00\/month/.test(registry)
  && M.KRYPTEX_LAWS.some((l) => l.includes('states no rate')));
check('never deposit/gamble/mine hard lines, observation-only NOT_CONNECTED',
  M.KRYPTEX_LAWS[0].includes('Experiment, never income')
  && M.KRYPTEX_LAWS.some((l) => l.includes('Never deposit, never gamble'))
  && M.KRYPTEX_QUEST_STEPS[2].instruction.includes('Never deposit, never gamble')
  && M.KRYPTEX_INTEL.seams.live === 'NOT_CONNECTED'
  && M.KRYPTEX_INTEL.canExecute === false
  && M.kryptexSummary([]).display.includes('observation-only NOT_CONNECTED'));
check('payout before earning: self-custody/gift-card, threshold reported+UNVERIFIED only',
  M.KRYPTEX_PAYOUT_OPTIONS.length === 2
  && M.KRYPTEX_PAYOUT_OPTIONS.map((o) => o.id).join() === 'SELF_CUSTODY,GIFT_CARD'
  && M.KRYPTEX_PAYOUT_OPTIONS[0].minimumLabel.includes('0.00025 BTC reported')
  && M.KRYPTEX_PAYOUT_OPTIONS.every((o) => o.minimumLabel.includes('UNVERIFIED') || o.minimumLabel.includes('NOT RECORDED'))
  && M.KRYPTEX_PAYOUT_COPY.header === 'PICK BEFORE YOU EARN'
  && M.KRYPTEX_PAYOUT_COPY.body.includes('RAM gate'));
check('empty ledger: quest 0/6 NOT_STARTED, payouts NO_DATA never $0, join locked',
  (() => { const q = M.deriveKryptexQuest([]);
    return q.done === 0 && q.total === 6 && q.stage === 'NOT_STARTED'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && !q.recordedPayoutLabel.includes('$0')
      && q.payoutMode === null
      && q.steps.find((s) => s.step.id === 'join').locked === true; })());
check('steps: owner joins himself official APK only, bounds+stop rules, bots never mine',
  M.KRYPTEX_QUEST_STEPS.length === 6
  && M.KRYPTEX_QUEST_STEPS[1].id === 'pick-mode'
  && M.KRYPTEX_QUEST_STEPS[2].instruction.includes('join yourself')
  && M.KRYPTEX_QUEST_STEPS[2].instruction.includes('never a mirror')
  && M.KRYPTEX_QUEST_STEPS[3].id === 'cap'
  && M.KRYPTEX_QUEST_STEPS[3].instruction.includes('stop unless recorded net')
  && M.KRYPTEX_LAWS.some((l) => l.includes('never sign up, install, mine')));
check('Galaxy A14 impact: 4 GB base vs 6 GB gate, heat/battery HIGH, data UNKNOWN',
  M.KRYPTEX_GALAXY_A14.device.includes('Galaxy A14')
  && M.KRYPTEX_GALAXY_A14.points.some((p) => p.includes('6 GB real RAM') && p.includes('4 GB'))
  && M.KRYPTEX_GALAXY_A14.points.some((p) => p.includes('Battery impact HIGH') && p.includes('heat impact HIGH'))
  && M.KRYPTEX_GALAXY_A14.points.some((p) => p.includes('Data usage UNKNOWN'))
  && M.KRYPTEX_GALAXY_A14.points.some((p) => p.includes('never buy hardware')));
check('risks: ram/heat/sideload/custodial/negative-net/threshold labelled',
  M.KRYPTEX_RISKS.length === 6
  && ['ram-gate-may-not-run', 'heat-battery-wear', 'sideload-mirror-malware',
      'custodial-no-reserves', 'negative-net', 'threshold-stranding']
    .every((id) => M.KRYPTEX_RISKS.some((r) => r.id === id && r.label && r.detail.length > 20))
  && M.KRYPTEX_RISKS.find((r) => r.id === 'custodial-no-reserves').detail.includes('no proof of reserves'));
check('intel: five components, no score, JUDAH proposal, seed, ALL 6 risk locks, no strategy play',
  M.KRYPTEX_INTEL.components
  && ['profitability', 'reliability', 'risk', 'effort', 'hardware']
    .every((k) => M.KRYPTEX_INTEL.components[k].state
      && M.KRYPTEX_INTEL.components[k].evidence.length > 10)
  && M.KRYPTEX_INTEL.components.profitability.state === 'WEAK'
  && M.KRYPTEX_INTEL.components.reliability.state === 'UNKNOWN'
  && M.KRYPTEX_INTEL.components.hardware.state === 'WEAK'
  && M.KRYPTEX_INTEL.assignmentProposal.tribe === 'JUDAH'
  && M.KRYPTEX_INTEL.assignmentProposal.state === 'PROPOSED_NOT_ASSIGNED'
  && M.KRYPTEX_INTEL.assignmentProposal.denied.includes('execute')
  && M.KRYPTEX_INTEL.capitalStage.id === 'seed'
  && M.KRYPTEX_INTEL.riskLocks.length === 6
  && M.KRYPTEX_INTEL.strategyPlay === null
  && M.KRYPTEX_INTEL.strategyPlayNote.includes('No intel strategy play endorses')
  && !/\bscore\s*:/.test(registry));
check('intel fabric: earn:kryptex maps to rank-6 playbook, NOT_CONNECTED',
  (() => { const o = I.intelOpportunities().find((x) => x.id === 'earn:kryptex');
    return o && o.components.profitability.evidence.includes('rank 6')
      && o.components.reliability.state === 'UNKNOWN'
      && o.seams.live === 'NOT_CONNECTED'; })());
check('venture-evidence path: shared ledger, subject-scoped, IndexedDB v3 stated',
  M.KRYPTEX_EVIDENCE_PATH.length === 4
  && M.KRYPTEX_EVIDENCE_PATH[0].includes('mti6_venture_evidence_v1')
  && M.KRYPTEX_EVIDENCE_PATH[0].includes('IndexedDB stays v3')
  && M.KRYPTEX_EVIDENCE_PATH[1].includes('PAYOUT_MODE_RECORDED'));
check('package exports cover kryptex + cointiply walkthroughs (parity export gap closed)',
  pkg.exports['./kryptex-walkthrough'] === './src/kryptex-walkthrough.ts'
  && pkg.exports['./cointiply-walkthrough'] === './src/cointiply-walkthrough.ts');

const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
const rec = (input) => V.recordVentureEvidence({ subjectId: 'kryptex', attestation: true, ...input }, store);
check('record flow: SELF_CUSTODY unlocks join; UNKNOWN payout never verifies; secret note refused',
  rec({ type: 'PLAYBOOK_READ' }).ok
  && rec({ type: 'PAYOUT_MODE_RECORDED', payoutMode: 'SELF_CUSTODY' }).ok
  && rec({ type: 'JOIN_CONFIRMED' }).ok
  && rec({ type: 'SETUP_ATTESTED' }).ok
  && rec({ type: 'BALANCE_SNAPSHOT' }).ok
  && rec({ type: 'PAYOUT_RECEIVED', destination: 'WALLET_I_CONTROL' }).ok
  && rec({ type: 'CORRECTION', note: 'password: hunter2' }).ok === false
  && (() => { const q = M.deriveKryptexQuest(V.loadVentureEvidence(store));
    return q.payoutMode === 'SELF_CUSTODY' && q.verifiedPayouts.length === 0
      && q.unknownAmountPayouts === 1 && q.stage === 'RUNNING'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && q.steps.find((s) => s.step.id === 'join').locked === false; })());
check('known payout verifies, UNKNOWN excluded; cointiply does not leak in',
  rec({ type: 'PAYOUT_RECEIVED', amount: 2, currency: 'USD', destination: 'WALLET_I_CONTROL' }).ok
  && V.recordVentureEvidence({ subjectId: 'cointiply', type: 'PAYOUT_RECEIVED', amount: 99, destination: 'WALLET_I_CONTROL', attestation: true }, store).ok
  && (() => { const q = M.deriveKryptexQuest(V.loadVentureEvidence(store));
    return q.stage === 'PAID_VERIFIED' && q.recordedPayoutLabel.includes('2 USD')
      && !q.recordedPayoutLabel.includes('99'); })());
check('summary honest + laws hold hard lines, experiment-last complete 6/6 ladder',
  M.kryptexSummary([]).display.includes('NO_DATA')
  && M.kryptexSummary([]).display.includes('DISCOVERED not VERIFIED')
  && M.kryptexSummary([]).display.includes('EXPERIMENT LAST')
  && M.kryptexSummary([]).riskLocks === 6
  && M.KRYPTEX_LAWS.some((l) => l.includes('UNKNOWN never $0')));
check('web panel mounted, correct #6 eyebrow, 44px, no green/red hex, NOT_CONNECTED shown',
  earnings.includes('<KryptexWalkthroughPanel />')
  && panel.includes('WALKTHROUGH #6') && panel.includes('RANK 6')
  && panel.includes('min-h-[44px]') && !/#32D74B|#FF3B30/i.test(panel)
  && panel.includes('KRYPTEX_PAYOUT_COPY.header') && panel.includes('KRYPTEX_GALAXY_A14')
  && panel.includes('KRYPTEX_EVIDENCE_PATH') && panel.includes('NOT_CONNECTED')
  && panel.includes('EXPERIMENT NEVER INCOME') && panel.includes('UNKNOWN'));
check('mobile parity mounted, touch.min, same registry, A14 + UNKNOWN stated, never mines',
  mobileEarnings.includes('<KryptexWalkthroughPanel />')
  && mobile.includes('touch.min') && mobile.includes('kryptex-walkthrough')
  && mobile.includes('KRYPTEX_GALAXY_A14') && mobile.includes('UNKNOWN')
  && mobile.includes('never deposit') && mobile.includes('never mines')
  && !/#32D74B|#FF3B30/i.test(mobile));

report();
