/* InboxDollars walkthrough test. Run: node scripts/inboxdollars-walkthrough-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/inboxdollars-walkthrough.ts', 'inboxdollars-walkthrough');
const V = await loadBundled('src/earnings-ventures-depth.ts', 'earnings-ventures-depth-inboxdollars');
const I = await loadBundled('src/intel-fabric.ts', 'intel-fabric-inboxdollars');
const K = await loadBundled('src/mining-knowledge.ts', 'mining-knowledge-inboxdollars');
const E = await loadBundled('src/earning-sources.ts', 'earning-sources-inboxdollars');
const D = await loadBundled('src/earning-catalogue-depth.ts', 'earning-catalogue-depth-inboxdollars');
const { check, report } = makeChecks('InboxDollars Walkthrough');
const panel = readFileSync('src/worlds/InboxDollarsWalkthroughPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/InboxDollarsWalkthroughPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const registry = readFileSync('packages/knowledge-data/src/inboxdollars-walkthrough.ts', 'utf8');
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));

check('catalogue row already present, no sibling/catalogueId: DISCOVERED GIFT_REWARDS, sources stay 101',
  (() => { const s = E.EARNING_SOURCES.find((x) => x.id === 'inboxdollars');
    return s && s.state === 'DISCOVERED' && s.evidence === 'DISCOVERED'
      && s.category === 'GIFT_REWARDS' && s.catalogueId === undefined
      && s.officialUrl === 'https://www.inboxdollars.com/'
      && s.payouts === 'PayPal USD, prepaid Visa, gift cards'
      && s.eligibility.includes('US only, 18+; no VPN')
      && s.riskFlags.join(' ').includes('Higher/conflicting minimums; slow payout')
      && E.EARNING_SOURCES.length === 101; })());
check('pick derived, no rank 11 invented: ladder 6/6, prep queue first is InboxDollars',
  K.TOP_STRATEGY.length === 6
  && !K.TOP_STRATEGY.some((p) => /inboxdollars/i.test(`${p.id} ${p.title}`))
  && D.earningCatalogueDepth().queue[0].id === 'inboxdollars'
  && M.INBOXDOLLARS_SOURCE.truth === 'DISCOVERED'
  && M.INBOXDOLLARS_SOURCE.evidence === 'DISCOVERED'
  && M.INBOXDOLLARS_SOURCE.playbookRank === null
  && M.INBOXDOLLARS_SOURCE.playbookId === null
  && M.INBOXDOLLARS_SOURCE.payoutState === 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT'
  && !/truth: 'VERIFIED'|state: 'VERIFIED'/.test(registry));
check('tension shown: cash-balance framing vs conflicting gate + slow payout IOU',
  M.INBOXDOLLARS_SOURCE.labelNote.includes('cash-balance')
  && M.INBOXDOLLARS_SOURCE.labelNote.includes('higher/conflicting')
  && M.INBOXDOLLARS_SOURCE.labelNote.includes('vendor IOU')
  && M.INBOXDOLLARS_RISKS.some((r) => r.id === 'conflicting-minimums')
  && M.INBOXDOLLARS_RISKS.some((r) => r.id === 'cash-balance-iou'));
check('no rate/return/minimum claims: no $/hour|day|month, no APY, no minimum figure named',
  M.INBOXDOLLARS_PAYOUT_COPY.starPrep.includes('MTI6 states no rate')
  && !/\$\s?\d+(\.\d+)?\s*(\/|per)\s*(hour|hr|day|month)/i.test(registry)
  && !/\d+(\.\d+)?\s*%\s*APY/i.test(registry)
  && registry.includes('no minimum figure is named')
  && M.INBOXDOLLARS_PAYOUT_OPTIONS.every((o) => o.minimumLabel.includes('NOT NAMED'))
  && M.INBOXDOLLARS_LAWS.some((l) => l.includes('states no rate')));
check('never deposit/gamble/spend hard lines, observation-only NOT_CONNECTED',
  M.INBOXDOLLARS_LAWS[0].includes('Never deposit, never gamble, never spend on an offer to earn')
  && M.INBOXDOLLARS_QUEST_STEPS[2].instruction.includes('Never deposit, never gamble, never spend on an offer to earn')
  && M.INBOXDOLLARS_INTEL.seams.live === 'NOT_CONNECTED'
  && M.INBOXDOLLARS_INTEL.canExecute === false
  && M.inboxdollarsSummary([]).display.includes('observation-only NOT_CONNECTED'));
check('payout before earning: PAYPAL + GIFT_CARD recorded routes only, no bank/crypto faked',
  M.INBOXDOLLARS_PAYOUT_OPTIONS.length === 2
  && M.INBOXDOLLARS_PAYOUT_OPTIONS[0].id === 'PAYPAL'
  && M.INBOXDOLLARS_PAYOUT_OPTIONS[1].id === 'GIFT_CARD'
  && M.INBOXDOLLARS_PAYOUT_OPTIONS[1].label.includes('Prepaid Visa / gift cards')
  && M.INBOXDOLLARS_PAYOUT_OPTIONS.every((o) => o.minimumLabel.includes('UNVERIFIED'))
  && M.INBOXDOLLARS_PAYOUT_COPY.header === 'PICK BEFORE YOU EARN');
check('empty ledger: quest 0/6 NOT_STARTED, payouts NO_DATA never $0, join locked',
  (() => { const q = M.deriveInboxdollarsQuest([]);
    return q.done === 0 && q.total === 6 && q.stage === 'NOT_STARTED'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && !q.recordedPayoutLabel.includes('$0')
      && q.payoutMode === null
      && q.steps.find((s) => s.step.id === 'join').locked === true; })());
check('steps: owner joins himself official only, terms+time line, bots never answer/play',
  M.INBOXDOLLARS_QUEST_STEPS.length === 6
  && M.INBOXDOLLARS_QUEST_STEPS[1].id === 'pick-mode'
  && M.INBOXDOLLARS_QUEST_STEPS[2].instruction.includes('join yourself')
  && M.INBOXDOLLARS_QUEST_STEPS[2].instruction.includes('no card for "free trials"')
  && M.INBOXDOLLARS_QUEST_STEPS[3].id === 'terms'
  && M.INBOXDOLLARS_QUEST_STEPS[3].instruction.includes('time line')
  && M.INBOXDOLLARS_LAWS.some((l) => l.includes('never sign up, answer surveys, play games, install')));
check('Galaxy A14 impact: Web/Android recorded, battery/data UNKNOWN, official install only',
  M.INBOXDOLLARS_GALAXY_A14.device.includes('Galaxy A14')
  && M.INBOXDOLLARS_GALAXY_A14.points.some((p) => p.includes('Web / Android / iOS'))
  && M.INBOXDOLLARS_GALAXY_A14.points.some((p) => p.includes('UNKNOWN, never assumed zero'))
  && M.INBOXDOLLARS_GALAXY_A14.points.some((p) => p.includes('official stores/site'))
  && M.INBOXDOLLARS_GALAXY_A14.points.some((p) => p.includes('Never buy hardware')));
check('risks: minimums/slow/iou/spend-trap/eligibility/time labelled',
  M.INBOXDOLLARS_RISKS.length === 6
  && ['conflicting-minimums', 'slow-payout', 'cash-balance-iou',
      'offer-spend-trap', 'eligibility-no-vpn', 'time-cost-unknown']
    .every((id) => M.INBOXDOLLARS_RISKS.some((r) => r.id === id && r.label && r.detail.length > 20))
  && M.INBOXDOLLARS_RISKS.find((r) => r.id === 'eligibility-no-vpn').detail.includes('US only, 18+; no VPN'));
check('intel: five components, no score, profitability/effort UNKNOWN, seed, ALL 6 locks, no play claimed',
  M.INBOXDOLLARS_INTEL.components
  && ['profitability', 'reliability', 'risk', 'effort', 'hardware']
    .every((k) => M.INBOXDOLLARS_INTEL.components[k].state
      && M.INBOXDOLLARS_INTEL.components[k].evidence.length > 10)
  && M.INBOXDOLLARS_INTEL.components.profitability.state === 'UNKNOWN'
  && M.INBOXDOLLARS_INTEL.components.effort.state === 'UNKNOWN'
  && M.INBOXDOLLARS_INTEL.components.reliability.state === 'UNKNOWN'
  && M.INBOXDOLLARS_INTEL.assignmentProposal.state === 'PROPOSED_NOT_ASSIGNED'
  && M.INBOXDOLLARS_INTEL.assignmentProposal.denied.includes('execute')
  && M.INBOXDOLLARS_INTEL.capitalStage.id === 'seed'
  && M.INBOXDOLLARS_INTEL.riskLocks.length === 6
  && M.INBOXDOLLARS_INTEL.strategyPlay === null
  && !/\bscore\s*:/.test(registry));
check('intel fabric: earn:inboxdollars exists, no playbook profitability, NOT_CONNECTED',
  (() => { const o = I.intelOpportunities().find((x) => x.id === 'earn:inboxdollars');
    return o && o.components.profitability.state === 'UNKNOWN'
      && o.components.reliability.state === 'UNKNOWN'
      && o.seams.live === 'NOT_CONNECTED'; })());
check('venture-evidence path: shared ledger, subject-scoped, IndexedDB v3',
  M.INBOXDOLLARS_EVIDENCE_PATH.length === 4
  && M.INBOXDOLLARS_EVIDENCE_PATH[0].includes('mti6_venture_evidence_v1')
  && M.INBOXDOLLARS_EVIDENCE_PATH[0].includes('IndexedDB stays v3')
  && M.INBOXDOLLARS_EVIDENCE_PATH[1].includes('PAYOUT_MODE_RECORDED')
  && M.INBOXDOLLARS_EVIDENCE_PATH[2].includes('card codes'));
check('package exports cover inboxdollars walkthrough (parity export)',
  pkg.exports['./inboxdollars-walkthrough'] === './src/inboxdollars-walkthrough.ts');

const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
const rec = (input) => V.recordVentureEvidence({ subjectId: 'inboxdollars', attestation: true, ...input }, store);
check('record flow: PAYPAL unlocks join; UNKNOWN payout never verifies; secret note refused',
  rec({ type: 'PLAYBOOK_READ' }).ok
  && rec({ type: 'PAYOUT_MODE_RECORDED', payoutMode: 'PAYPAL' }).ok
  && rec({ type: 'JOIN_CONFIRMED' }).ok
  && rec({ type: 'SETUP_ATTESTED' }).ok
  && rec({ type: 'BALANCE_SNAPSHOT' }).ok
  && rec({ type: 'PAYOUT_RECEIVED', destination: 'PAYPAL' }).ok
  && rec({ type: 'CORRECTION', note: 'password: hunter2' }).ok === false
  && (() => { const q = M.deriveInboxdollarsQuest(V.loadVentureEvidence(store));
    return q.payoutMode === 'PAYPAL' && q.verifiedPayouts.length === 0
      && q.unknownAmountPayouts === 1 && q.stage === 'RUNNING'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && q.steps.find((s) => s.step.id === 'join').locked === false; })());
check('known payout verifies, UNKNOWN excluded; fetch does not leak in',
  rec({ type: 'PAYOUT_RECEIVED', amount: 10, currency: 'USD', destination: 'PAYPAL' }).ok
  && V.recordVentureEvidence({ subjectId: 'fetch', type: 'PAYOUT_RECEIVED', amount: 99, destination: 'GIFT_CARD', attestation: true }, store).ok
  && (() => { const q = M.deriveInboxdollarsQuest(V.loadVentureEvidence(store));
    return q.stage === 'PAID_VERIFIED' && q.recordedPayoutLabel.includes('10 USD')
      && !q.recordedPayoutLabel.includes('99'); })());
check('summary honest + laws hold hard lines, walkthrough #11 not rank-11',
  M.inboxdollarsSummary([]).display.includes('walkthrough #11')
  && M.inboxdollarsSummary([]).display.includes('higher/conflicting minimums')
  && M.inboxdollarsSummary([]).display.includes('no playbook rank claimed')
  && M.inboxdollarsSummary([]).display.includes('NO_DATA')
  && M.inboxdollarsSummary([]).display.includes('DISCOVERED not VERIFIED')
  && M.inboxdollarsSummary([]).riskLocks === 6
  && M.inboxdollarsSummary([]).playbookRank === null
  && M.INBOXDOLLARS_LAWS.some((l) => l.includes('UNKNOWN never $0'))
  && M.INBOXDOLLARS_LAWS.some((l) => l.includes('no rank 11 exists')));
check('web panel mounted, correct #11 eyebrow, 44px, no green/red hex, NOT_CONNECTED shown',
  earnings.includes('<InboxDollarsWalkthroughPanel />')
  && panel.includes('WALKTHROUGH #11') && panel.includes('NO RANK CLAIMED')
  && panel.includes('min-h-[44px]') && !/#32D74B|#FF3B30/i.test(panel)
  && panel.includes('INBOXDOLLARS_PAYOUT_COPY.header') && panel.includes('INBOXDOLLARS_GALAXY_A14')
  && panel.includes('INBOXDOLLARS_EVIDENCE_PATH') && panel.includes('NOT_CONNECTED')
  && panel.includes('STRICT NO-PAY') && panel.includes('UNKNOWN'));
check('mobile parity mounted, touch.min, same registry, A14 + UNKNOWN stated, never answers/pays',
  mobileEarnings.includes('<InboxDollarsWalkthroughPanel />')
  && mobile.includes('touch.min') && mobile.includes('inboxdollars-walkthrough')
  && mobile.includes('INBOXDOLLARS_GALAXY_A14') && mobile.includes('UNKNOWN')
  && mobile.includes('never deposit') && mobile.includes('never answers, plays, or pays')
  && !/#32D74B|#FF3B30/i.test(mobile));

report();
