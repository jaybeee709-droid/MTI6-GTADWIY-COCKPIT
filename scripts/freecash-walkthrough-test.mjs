/* Freecash walkthrough test. Run: node scripts/freecash-walkthrough-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/freecash-walkthrough.ts', 'freecash-walkthrough');
const V = await loadBundled('src/earnings-ventures-depth.ts', 'earnings-ventures-depth-freecash');
const I = await loadBundled('src/intel-fabric.ts', 'intel-fabric-freecash');
const K = await loadBundled('src/mining-knowledge.ts', 'mining-knowledge-freecash');
const { check, report } = makeChecks('Freecash Walkthrough');
const panel = readFileSync('src/worlds/FreecashWalkthroughPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/FreecashWalkthroughPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const registry = readFileSync('packages/knowledge-data/src/freecash-walkthrough.ts', 'utf8');
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));

check('pick derived, no rank 7 invented: ladder 6/6, rank-2 title names Freecash first, DISCOVERED never VERIFIED',
  K.TOP_STRATEGY.length === 6
  && K.TOP_STRATEGY[1].id === 'gift-offerwall'
  && K.TOP_STRATEGY[1].title.includes('Freecash, Swagbucks, KashKick')
  && M.FREECASH_SOURCE.truth === 'DISCOVERED'
  && M.FREECASH_SOURCE.evidence === 'DISCOVERED'
  && M.FREECASH_SOURCE.playbookRank === 2
  && M.FREECASH_SOURCE.playbookId === 'gift-offerwall'
  && M.FREECASH_SOURCE.effort === 'MEDIUM' && M.FREECASH_SOURCE.risk === 'MEDIUM'
  && M.FREECASH_SOURCE.payoutState === 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT'
  && M.FREECASH_SOURCE.decisionRule.includes('screenshot terms first')
  && M.FREECASH_SOURCE.officialUrl === 'https://freecash.com/'
  && !/truth: 'VERIFIED'|state: 'VERIFIED'/.test(registry));
check('tension shown: lowest-threshold rule vs reported $25 first-cashout + ID gate',
  M.FREECASH_SOURCE.labelNote.includes('lowest threshold')
  && M.FREECASH_SOURCE.labelNote.includes('$25')
  && M.FREECASH_SOURCE.labelNote.includes('ID check')
  && M.FREECASH_RISKS.some((r) => r.id === 'first-cashout-gate-fees'));
check('no rate/return claims: no $/hour|day|month figure, no APY, MTI6 states no rate',
  M.FREECASH_PAYOUT_COPY.starPrep.includes('MTI6 states no rate')
  && !/\$\s?\d+(\.\d+)?\s*(\/|per)\s*(hour|hr|day|month)/i.test(registry)
  && !/\d+(\.\d+)?\s*%\s*APY/i.test(registry)
  && M.FREECASH_LAWS.some((l) => l.includes('states no rate')));
check('never deposit/gamble/buy hard lines, observation-only NOT_CONNECTED',
  M.FREECASH_LAWS[0].includes('Never deposit, never gamble, never buy an offer')
  && M.FREECASH_QUEST_STEPS[2].instruction.includes('Never deposit, never gamble, never buy an offer')
  && M.FREECASH_INTEL.seams.live === 'NOT_CONNECTED'
  && M.FREECASH_INTEL.canExecute === false
  && M.freecashSummary([]).display.includes('observation-only NOT_CONNECTED'));
check('payout before earning: PayPal/gift/bank/self-custody, reported figures labelled, rest NOT RECORDED',
  M.FREECASH_PAYOUT_OPTIONS.length === 4
  && M.FREECASH_PAYOUT_OPTIONS.map((o) => o.id).join() === 'PAYPAL,GIFT_CARD,BANK,SELF_CUSTODY'
  && M.FREECASH_PAYOUT_OPTIONS[0].minimumLabel.includes('$25 in US with ID check reported')
  && M.FREECASH_PAYOUT_OPTIONS[0].minimumLabel.includes('UNVERIFIED')
  && M.FREECASH_PAYOUT_OPTIONS.slice(1).every((o) => o.minimumLabel.includes('NOT RECORDED'))
  && M.FREECASH_PAYOUT_COPY.header === 'PICK BEFORE YOU EARN');
check('empty ledger: quest 0/6 NOT_STARTED, payouts NO_DATA never $0, join locked',
  (() => { const q = M.deriveFreecashQuest([]);
    return q.done === 0 && q.total === 6 && q.stage === 'NOT_STARTED'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && !q.recordedPayoutLabel.includes('$0')
      && q.payoutMode === null
      && q.steps.find((s) => s.step.id === 'join').locked === true; })());
check('steps: owner joins himself official only, terms+floor, bots never play/pay',
  M.FREECASH_QUEST_STEPS.length === 6
  && M.FREECASH_QUEST_STEPS[1].id === 'pick-mode'
  && M.FREECASH_QUEST_STEPS[2].instruction.includes('join yourself')
  && M.FREECASH_QUEST_STEPS[2].instruction.includes('no card for "free trials"')
  && M.FREECASH_QUEST_STEPS[3].id === 'terms'
  && M.FREECASH_QUEST_STEPS[3].instruction.includes('Screenshot the terms')
  && M.FREECASH_LAWS.some((l) => l.includes('never sign up, play, answer, install')));
check('Galaxy A14 impact: platforms recorded, storage/battery/data UNKNOWN, official install only',
  M.FREECASH_GALAXY_A14.device.includes('Galaxy A14')
  && M.FREECASH_GALAXY_A14.points.some((p) => p.includes('Web / Android / iOS'))
  && M.FREECASH_GALAXY_A14.points.some((p) => p.includes('UNKNOWN, never assumed zero'))
  && M.FREECASH_GALAXY_A14.points.some((p) => p.includes('pulled from both stores in April 2026'))
  && M.FREECASH_GALAXY_A14.points.some((p) => p.includes('Never buy hardware')));
check('risks: paid-offer/kyc/holds-reversals/gate-fees/store-removal/region-data labelled',
  M.FREECASH_RISKS.length === 6
  && ['paid-offer-trial-trap', 'kyc-selfie-id-check', 'offer-credit-holds-reversals',
      'first-cashout-gate-fees', 'app-store-removal-official-only', 'region-and-data']
    .every((id) => M.FREECASH_RISKS.some((r) => r.id === id && r.label && r.detail.length > 20))
  && M.FREECASH_RISKS.find((r) => r.id === 'offer-credit-holds-reversals').detail.includes('90 days'));
check('intel: five components, no score, JOSEPH proposal, seed, ALL 6 risk locks, active-hour play',
  M.FREECASH_INTEL.components
  && ['profitability', 'reliability', 'risk', 'effort', 'hardware']
    .every((k) => M.FREECASH_INTEL.components[k].state
      && M.FREECASH_INTEL.components[k].evidence.length > 10)
  && M.FREECASH_INTEL.components.profitability.state === 'MODERATE'
  && M.FREECASH_INTEL.components.profitability.evidence.includes('rank 2')
  && M.FREECASH_INTEL.components.reliability.state === 'UNKNOWN'
  && M.FREECASH_INTEL.assignmentProposal.tribe === 'JOSEPH'
  && M.FREECASH_INTEL.assignmentProposal.state === 'PROPOSED_NOT_ASSIGNED'
  && M.FREECASH_INTEL.assignmentProposal.denied.includes('execute')
  && M.FREECASH_INTEL.capitalStage.id === 'seed'
  && M.FREECASH_INTEL.riskLocks.length === 6
  && M.FREECASH_INTEL.strategyPlay.id === 'active-hour'
  && !/\bscore\s*:/.test(registry));
check('intel fabric: earn:freecash maps to rank-2 playbook, NOT_CONNECTED (kashkick row added wave5 EARNING-8)',
  ['earn:freecash'].every((id) => {
    const o = I.intelOpportunities().find((x) => x.id === id);
    return o && o.components.profitability.evidence.includes('rank 2')
      && o.components.reliability.state === 'UNKNOWN'
      && o.seams.live === 'NOT_CONNECTED';
  }));
check('venture-evidence path: shared ledger, subject-scoped, IndexedDB v3 stated',
  M.FREECASH_EVIDENCE_PATH.length === 4
  && M.FREECASH_EVIDENCE_PATH[0].includes('mti6_venture_evidence_v1')
  && M.FREECASH_EVIDENCE_PATH[0].includes('IndexedDB stays v3')
  && M.FREECASH_EVIDENCE_PATH[1].includes('PAYOUT_MODE_RECORDED'));
check('package exports cover freecash walkthrough (parity export)',
  pkg.exports['./freecash-walkthrough'] === './src/freecash-walkthrough.ts');

const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
const rec = (input) => V.recordVentureEvidence({ subjectId: 'freecash', attestation: true, ...input }, store);
check('record flow: PAYPAL unlocks join; UNKNOWN payout never verifies; secret note refused',
  rec({ type: 'PLAYBOOK_READ' }).ok
  && rec({ type: 'PAYOUT_MODE_RECORDED', payoutMode: 'PAYPAL' }).ok
  && rec({ type: 'JOIN_CONFIRMED' }).ok
  && rec({ type: 'SETUP_ATTESTED' }).ok
  && rec({ type: 'BALANCE_SNAPSHOT' }).ok
  && rec({ type: 'PAYOUT_RECEIVED', destination: 'PAYPAL' }).ok
  && rec({ type: 'CORRECTION', note: 'password: hunter2' }).ok === false
  && (() => { const q = M.deriveFreecashQuest(V.loadVentureEvidence(store));
    return q.payoutMode === 'PAYPAL' && q.verifiedPayouts.length === 0
      && q.unknownAmountPayouts === 1 && q.stage === 'RUNNING'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && q.steps.find((s) => s.step.id === 'join').locked === false; })());
check('known payout verifies, UNKNOWN excluded; kryptex does not leak in',
  rec({ type: 'PAYOUT_RECEIVED', amount: 25, currency: 'USD', destination: 'PAYPAL' }).ok
  && V.recordVentureEvidence({ subjectId: 'kryptex', type: 'PAYOUT_RECEIVED', amount: 99, destination: 'WALLET_I_CONTROL', attestation: true }, store).ok
  && (() => { const q = M.deriveFreecashQuest(V.loadVentureEvidence(store));
    return q.stage === 'PAID_VERIFIED' && q.recordedPayoutLabel.includes('25 USD')
      && !q.recordedPayoutLabel.includes('99'); })());
check('summary honest + laws hold hard lines, walkthrough #7 rank-2 not rank-7',
  M.freecashSummary([]).display.includes('walkthrough #7')
  && M.freecashSummary([]).display.includes('rank 2 gift/offerwall')
  && M.freecashSummary([]).display.includes('NO_DATA')
  && M.freecashSummary([]).display.includes('DISCOVERED not VERIFIED')
  && M.freecashSummary([]).riskLocks === 6
  && M.FREECASH_LAWS.some((l) => l.includes('UNKNOWN never $0'))
  && M.FREECASH_LAWS.some((l) => l.includes('no rank 7 exists')));
check('web panel mounted, correct #7 eyebrow, 44px, no green/red hex, NOT_CONNECTED shown',
  earnings.includes('<FreecashWalkthroughPanel />')
  && panel.includes('WALKTHROUGH #7') && panel.includes('RANK 2')
  && panel.includes('min-h-[44px]') && !/#32D74B|#FF3B30/i.test(panel)
  && panel.includes('FREECASH_PAYOUT_COPY.header') && panel.includes('FREECASH_GALAXY_A14')
  && panel.includes('FREECASH_EVIDENCE_PATH') && panel.includes('NOT_CONNECTED')
  && panel.includes('STRICT NO-PAY') && panel.includes('UNKNOWN'));
check('mobile parity mounted, touch.min, same registry, A14 + UNKNOWN stated, never pays',
  mobileEarnings.includes('<FreecashWalkthroughPanel />')
  && mobile.includes('touch.min') && mobile.includes('freecash-walkthrough')
  && mobile.includes('FREECASH_GALAXY_A14') && mobile.includes('UNKNOWN')
  && mobile.includes('never deposit') && mobile.includes('never plays or pays')
  && !/#32D74B|#FF3B30/i.test(mobile));

report();
