/* KashKick walkthrough test. Run: node scripts/kashkick-walkthrough-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/kashkick-walkthrough.ts', 'kashkick-walkthrough');
const V = await loadBundled('src/earnings-ventures-depth.ts', 'earnings-ventures-depth-kashkick');
const I = await loadBundled('src/intel-fabric.ts', 'intel-fabric-kashkick');
const K = await loadBundled('src/mining-knowledge.ts', 'mining-knowledge-kashkick');
const E = await loadBundled('src/earning-sources.ts', 'earning-sources-kashkick');
const { check, report } = makeChecks('KashKick Walkthrough');
const panel = readFileSync('src/worlds/KashkickWalkthroughPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/KashkickWalkthroughPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const registry = readFileSync('packages/knowledge-data/src/kashkick-walkthrough.ts', 'utf8');
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));

check('catalogue row first: kashkick DISCOVERED GIFT_REWARDS canonical, eligibility NOT RECORDED',
  (() => { const s = E.EARNING_SOURCES.find((x) => x.id === 'kashkick');
    return s && s.state === 'DISCOVERED' && s.evidence === 'DISCOVERED'
      && s.category === 'GIFT_REWARDS' && s.catalogueId === 'kashkick'
      && s.officialUrl === 'https://kashkick.com/'
      && s.eligibility.includes('NOT RECORDED')
      && E.EARNING_SOURCES.length === 101; })());
check('pick derived, no rank 8 invented: ladder 6/6, rank-2 title names KashKick last, DISCOVERED never VERIFIED',
  K.TOP_STRATEGY.length === 6
  && K.TOP_STRATEGY[1].id === 'gift-offerwall'
  && K.TOP_STRATEGY[1].title.includes('Freecash, Swagbucks, KashKick')
  && M.KASHKICK_SOURCE.truth === 'DISCOVERED'
  && M.KASHKICK_SOURCE.evidence === 'DISCOVERED'
  && M.KASHKICK_SOURCE.playbookRank === 2
  && M.KASHKICK_SOURCE.playbookId === 'gift-offerwall'
  && M.KASHKICK_SOURCE.effort === 'MEDIUM' && M.KASHKICK_SOURCE.risk === 'MEDIUM'
  && M.KASHKICK_SOURCE.payoutState === 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT'
  && M.KASHKICK_SOURCE.decisionRule.includes('screenshot terms first')
  && !/truth: 'VERIFIED'|state: 'VERIFIED'/.test(registry));
check('tension shown: dollar framing vs vendor IOU + deal-spend vs strict no-pay',
  M.KASHKICK_SOURCE.labelNote.includes('vendor IOU')
  && M.KASHKICK_SOURCE.labelNote.includes('strict no-pay')
  && M.KASHKICK_RISKS.some((r) => r.id === 'dollar-framing-iou')
  && M.KASHKICK_RISKS.some((r) => r.id === 'deal-spending-trap'));
check('no rate/return claims: no $/hour|day|month figure, no APY, MTI6 states no rate',
  M.KASHKICK_PAYOUT_COPY.starPrep.includes('MTI6 states no rate')
  && !/\$\s?\d+(\.\d+)?\s*(\/|per)\s*(hour|hr|day|month)/i.test(registry)
  && !/\d+(\.\d+)?\s*%\s*APY/i.test(registry)
  && M.KASHKICK_LAWS.some((l) => l.includes('states no rate')));
check('never deposit/gamble/buy/spend hard lines, observation-only NOT_CONNECTED',
  M.KASHKICK_LAWS[0].includes('Never deposit, never gamble, never buy an offer, never spend on a deal')
  && M.KASHKICK_QUEST_STEPS[2].instruction.includes('Never deposit, never gamble, never buy an offer')
  && M.KASHKICK_INTEL.seams.live === 'NOT_CONNECTED'
  && M.KASHKICK_INTEL.canExecute === false
  && M.kashkickSummary([]).display.includes('observation-only NOT_CONNECTED'));
check('payout before earning: only recorded routes PayPal/gift-card, reported $10 labelled, Venmo parked not faked',
  M.KASHKICK_PAYOUT_OPTIONS.length === 2
  && M.KASHKICK_PAYOUT_OPTIONS.map((o) => o.id).join() === 'PAYPAL,GIFT_CARD'
  && M.KASHKICK_PAYOUT_OPTIONS[0].minimumLabel.includes('$10 flat minimum reported')
  && M.KASHKICK_PAYOUT_OPTIONS[0].minimumLabel.includes('UNVERIFIED')
  && M.KASHKICK_PAYOUT_OPTIONS[0].tradeoff.includes('do not record it as PayPal')
  && M.KASHKICK_PAYOUT_COPY.header === 'PICK BEFORE YOU EARN');
check('empty ledger: quest 0/6 NOT_STARTED, payouts NO_DATA never $0, join locked',
  (() => { const q = M.deriveKashkickQuest([]);
    return q.done === 0 && q.total === 6 && q.stage === 'NOT_STARTED'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && !q.recordedPayoutLabel.includes('$0')
      && q.payoutMode === null
      && q.steps.find((s) => s.step.id === 'join').locked === true; })());
check('steps: owner joins himself official only, terms+floor, bots never play/pay/spend',
  M.KASHKICK_QUEST_STEPS.length === 6
  && M.KASHKICK_QUEST_STEPS[1].id === 'pick-mode'
  && M.KASHKICK_QUEST_STEPS[2].instruction.includes('join yourself')
  && M.KASHKICK_QUEST_STEPS[2].instruction.includes('no card for "free trials"')
  && M.KASHKICK_QUEST_STEPS[3].id === 'terms'
  && M.KASHKICK_QUEST_STEPS[3].instruction.includes('Screenshot the terms')
  && M.KASHKICK_LAWS.some((l) => l.includes('never sign up, play, answer, install')));
check('Galaxy A14 impact: platforms recorded, storage/battery/data UNKNOWN, official install only',
  M.KASHKICK_GALAXY_A14.device.includes('Galaxy A14')
  && M.KASHKICK_GALAXY_A14.points.some((p) => p.includes('Web / Android / iOS'))
  && M.KASHKICK_GALAXY_A14.points.some((p) => p.includes('UNKNOWN, never assumed zero'))
  && M.KASHKICK_GALAXY_A14.points.some((p) => p.includes('official stores/site'))
  && M.KASHKICK_GALAXY_A14.points.some((p) => p.includes('Never buy hardware')));
check('risks: deal-spend/pend-weeks/minimum-timing/iou/eligibility/data labelled',
  M.KASHKICK_RISKS.length === 6
  && ['deal-spending-trap', 'rewards-pend-weeks', 'minimum-approval-timing',
      'dollar-framing-iou', 'eligibility-not-recorded', 'survey-deal-data']
    .every((id) => M.KASHKICK_RISKS.some((r) => r.id === id && r.label && r.detail.length > 20))
  && M.KASHKICK_RISKS.find((r) => r.id === 'rewards-pend-weeks').detail.includes('pend for weeks'));
check('intel: five components, no score, JOSEPH proposal, seed, ALL 6 risk locks, active-hour play',
  M.KASHKICK_INTEL.components
  && ['profitability', 'reliability', 'risk', 'effort', 'hardware']
    .every((k) => M.KASHKICK_INTEL.components[k].state
      && M.KASHKICK_INTEL.components[k].evidence.length > 10)
  && M.KASHKICK_INTEL.components.profitability.state === 'MODERATE'
  && M.KASHKICK_INTEL.components.profitability.evidence.includes('rank 2')
  && M.KASHKICK_INTEL.components.reliability.state === 'UNKNOWN'
  && M.KASHKICK_INTEL.assignmentProposal.tribe === 'JOSEPH'
  && M.KASHKICK_INTEL.assignmentProposal.state === 'PROPOSED_NOT_ASSIGNED'
  && M.KASHKICK_INTEL.assignmentProposal.denied.includes('execute')
  && M.KASHKICK_INTEL.capitalStage.id === 'seed'
  && M.KASHKICK_INTEL.riskLocks.length === 6
  && M.KASHKICK_INTEL.strategyPlay.id === 'active-hour'
  && !/\bscore\s*:/.test(registry));
check('intel fabric: earn:kashkick now exists, maps to rank-2 playbook, NOT_CONNECTED',
  ['earn:kashkick', 'earn:freecash', 'earn:swagbucks'].every((id) => {
    const o = I.intelOpportunities().find((x) => x.id === id);
    return o && o.components.profitability.evidence.includes('rank 2')
      && o.components.reliability.state === 'UNKNOWN'
      && o.seams.live === 'NOT_CONNECTED';
  }));
check('venture-evidence path: shared ledger, subject-scoped, IndexedDB v3 stated',
  M.KASHKICK_EVIDENCE_PATH.length === 4
  && M.KASHKICK_EVIDENCE_PATH[0].includes('mti6_venture_evidence_v1')
  && M.KASHKICK_EVIDENCE_PATH[0].includes('IndexedDB stays v3')
  && M.KASHKICK_EVIDENCE_PATH[1].includes('PAYOUT_MODE_RECORDED'));
check('package exports cover kashkick walkthrough (parity export)',
  pkg.exports['./kashkick-walkthrough'] === './src/kashkick-walkthrough.ts');

const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
const rec = (input) => V.recordVentureEvidence({ subjectId: 'kashkick', attestation: true, ...input }, store);
check('record flow: PAYPAL unlocks join; UNKNOWN payout never verifies; secret note refused',
  rec({ type: 'PLAYBOOK_READ' }).ok
  && rec({ type: 'PAYOUT_MODE_RECORDED', payoutMode: 'PAYPAL' }).ok
  && rec({ type: 'JOIN_CONFIRMED' }).ok
  && rec({ type: 'SETUP_ATTESTED' }).ok
  && rec({ type: 'BALANCE_SNAPSHOT' }).ok
  && rec({ type: 'PAYOUT_RECEIVED', destination: 'PAYPAL' }).ok
  && rec({ type: 'CORRECTION', note: 'password: hunter2' }).ok === false
  && (() => { const q = M.deriveKashkickQuest(V.loadVentureEvidence(store));
    return q.payoutMode === 'PAYPAL' && q.verifiedPayouts.length === 0
      && q.unknownAmountPayouts === 1 && q.stage === 'RUNNING'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && q.steps.find((s) => s.step.id === 'join').locked === false; })());
check('known payout verifies, UNKNOWN excluded; freecash does not leak in',
  rec({ type: 'PAYOUT_RECEIVED', amount: 10, currency: 'USD', destination: 'PAYPAL' }).ok
  && V.recordVentureEvidence({ subjectId: 'freecash', type: 'PAYOUT_RECEIVED', amount: 99, destination: 'PAYPAL', attestation: true }, store).ok
  && (() => { const q = M.deriveKashkickQuest(V.loadVentureEvidence(store));
    return q.stage === 'PAID_VERIFIED' && q.recordedPayoutLabel.includes('10 USD')
      && !q.recordedPayoutLabel.includes('99'); })());
check('summary honest + laws hold hard lines, walkthrough #8 rank-2 not rank-8, members 3/3',
  M.kashkickSummary([]).display.includes('walkthrough #8')
  && M.kashkickSummary([]).display.includes('rank 2 gift/offerwall')
  && M.kashkickSummary([]).display.includes('3/3')
  && M.kashkickSummary([]).display.includes('NO_DATA')
  && M.kashkickSummary([]).display.includes('DISCOVERED not VERIFIED')
  && M.kashkickSummary([]).riskLocks === 6
  && M.KASHKICK_LAWS.some((l) => l.includes('UNKNOWN never $0'))
  && M.KASHKICK_LAWS.some((l) => l.includes('no rank 8 exists')));
check('web panel mounted, correct #8 eyebrow, 44px, no green/red hex, NOT_CONNECTED shown',
  earnings.includes('<KashkickWalkthroughPanel />')
  && panel.includes('WALKTHROUGH #8') && panel.includes('RANK 2')
  && panel.includes('min-h-[44px]') && !/#32D74B|#FF3B30/i.test(panel)
  && panel.includes('KASHKICK_PAYOUT_COPY.header') && panel.includes('KASHKICK_GALAXY_A14')
  && panel.includes('KASHKICK_EVIDENCE_PATH') && panel.includes('NOT_CONNECTED')
  && panel.includes('STRICT NO-PAY') && panel.includes('UNKNOWN'));
check('mobile parity mounted, touch.min, same registry, A14 + UNKNOWN stated, never pays',
  mobileEarnings.includes('<KashkickWalkthroughPanel />')
  && mobile.includes('touch.min') && mobile.includes('kashkick-walkthrough')
  && mobile.includes('KASHKICK_GALAXY_A14') && mobile.includes('UNKNOWN')
  && mobile.includes('never deposit') && mobile.includes('never plays or pays')
  && !/#32D74B|#FF3B30/i.test(mobile));

report();
