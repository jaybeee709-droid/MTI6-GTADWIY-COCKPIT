/* Fetch walkthrough test. Run: node scripts/fetch-walkthrough-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/fetch-walkthrough.ts', 'fetch-walkthrough');
const V = await loadBundled('src/earnings-ventures-depth.ts', 'earnings-ventures-depth-fetch');
const I = await loadBundled('src/intel-fabric.ts', 'intel-fabric-fetch');
const K = await loadBundled('src/mining-knowledge.ts', 'mining-knowledge-fetch');
const E = await loadBundled('src/earning-sources.ts', 'earning-sources-fetch');
const G = await loadBundled('src/mining-gift-discovery.ts', 'mining-gift-discovery-fetch');
const { check, report } = makeChecks('Fetch Walkthrough');
const panel = readFileSync('src/worlds/FetchWalkthroughPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/FetchWalkthroughPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const registry = readFileSync('packages/knowledge-data/src/fetch-walkthrough.ts', 'utf8');
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));

check('catalogue row already canonical: fetch DISCOVERED GIFT_REWARDS, sources stay 101',
  (() => { const s = E.EARNING_SOURCES.find((x) => x.id === 'fetch');
    return s && s.state === 'DISCOVERED' && s.evidence === 'DISCOVERED'
      && s.category === 'GIFT_REWARDS' && s.catalogueId === 'fetch'
      && s.officialUrl === 'https://fetch.com/'
      && s.payouts === 'Gift cards only'
      && s.eligibility.includes('US only reported')
      && E.EARNING_SOURCES.length === 101; })());
check('pick derived, no rank 10 invented: ladder 6/6, gift order ends Fetch (last unbuilt, set 5/5)',
  K.TOP_STRATEGY.length === 6
  && !K.TOP_STRATEGY.some((p) => /fetch/i.test(`${p.id} ${p.title}`))
  && G.MINING_GIFT_ENTRIES.filter((e) => e.type === 'GIFT_REWARDS').map((e) => e.id).join()
    === 'freecash,swagbucks,mistplay,kashkick,fetch'
  && M.FETCH_SOURCE.truth === 'DISCOVERED'
  && M.FETCH_SOURCE.evidence === 'DISCOVERED'
  && M.FETCH_SOURCE.playbookRank === null
  && M.FETCH_SOURCE.playbookId === null
  && M.FETCH_SOURCE.payoutState === 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT'
  && !/truth: 'VERIFIED'|state: 'VERIFIED'/.test(registry));
check('tensions shown: extension platform listed one side only + purchase-data cost IOU',
  M.FETCH_SOURCE.labelNote.includes('extension')
  && M.FETCH_SOURCE.labelNote.includes('purchase-data sharing')
  && M.FETCH_SOURCE.labelNote.includes('vendor IOU')
  && M.FETCH_RISKS.some((r) => r.id === 'gift-cards-only')
  && M.FETCH_RISKS.some((r) => r.id === 'points-iou'));
check('no rate/return claims: no $/hour|day|month figure, no APY, no point value derived',
  M.FETCH_PAYOUT_COPY.starPrep.includes('MTI6 states no rate')
  && !/\$\s?\d+(\.\d+)?\s*(\/|per)\s*(hour|hr|day|month)/i.test(registry)
  && !/\d+(\.\d+)?\s*%\s*APY/i.test(registry)
  && registry.includes('no point value is derived')
  && M.FETCH_LAWS.some((l) => l.includes('states no rate')));
check('never deposit/gamble/buy hard lines, observation-only NOT_CONNECTED',
  M.FETCH_LAWS[0].includes('Never deposit, never gamble, never buy anything to earn points')
  && M.FETCH_QUEST_STEPS[2].instruction.includes('Never deposit, never gamble, never buy anything to earn points')
  && M.FETCH_INTEL.seams.live === 'NOT_CONNECTED'
  && M.FETCH_INTEL.canExecute === false
  && M.fetchSummary([]).display.includes('observation-only NOT_CONNECTED'));
check('payout before earning: only recorded route GIFT_CARD, reported 3,000/$10+ labelled, no PayPal faked',
  M.FETCH_PAYOUT_OPTIONS.length === 1
  && M.FETCH_PAYOUT_OPTIONS[0].id === 'GIFT_CARD'
  && M.FETCH_PAYOUT_OPTIONS[0].minimumLabel.includes('3,000 points')
  && M.FETCH_PAYOUT_OPTIONS[0].minimumLabel.includes('$10+ reported')
  && M.FETCH_PAYOUT_OPTIONS[0].minimumLabel.includes('UNVERIFIED')
  && M.FETCH_PAYOUT_OPTIONS[0].tradeoff.includes('gift cards only, no PayPal')
  && M.FETCH_PAYOUT_COPY.header === 'PICK BEFORE YOU EARN');
check('empty ledger: quest 0/6 NOT_STARTED, payouts NO_DATA never $0, join locked',
  (() => { const q = M.deriveFetchQuest([]);
    return q.done === 0 && q.total === 6 && q.stage === 'NOT_STARTED'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && !q.recordedPayoutLabel.includes('$0')
      && q.payoutMode === null
      && q.steps.find((s) => s.step.id === 'join').locked === true; })());
check('steps: owner joins himself official only, terms+data line, bots never scan/pay/link',
  M.FETCH_QUEST_STEPS.length === 6
  && M.FETCH_QUEST_STEPS[1].id === 'pick-mode'
  && M.FETCH_QUEST_STEPS[2].instruction.includes('join yourself')
  && M.FETCH_QUEST_STEPS[2].instruction.includes('no card for "free trials"')
  && M.FETCH_QUEST_STEPS[3].id === 'terms'
  && M.FETCH_QUEST_STEPS[3].instruction.includes('data line')
  && M.FETCH_QUEST_STEPS[3].instruction.includes('eReceipt')
  && M.FETCH_LAWS.some((l) => l.includes('never sign up, scan, install, link accounts')));
check('Galaxy A14 impact: Android recorded, camera/storage/battery UNKNOWN, official install only',
  M.FETCH_GALAXY_A14.device.includes('Galaxy A14')
  && M.FETCH_GALAXY_A14.points.some((p) => p.includes('Android / iOS'))
  && M.FETCH_GALAXY_A14.points.some((p) => p.includes('UNKNOWN, never assumed zero'))
  && M.FETCH_GALAXY_A14.points.some((p) => p.includes('official stores/site'))
  && M.FETCH_GALAXY_A14.points.some((p) => p.includes('Never buy hardware')));
check('risks: gift-only/data-cost/expiry/ereceipt/iou/buy-trap labelled',
  M.FETCH_RISKS.length === 6
  && ['gift-cards-only', 'purchase-data-cost', 'points-expire-no-cash-value',
      'ereceipt-linking', 'points-iou', 'buy-to-earn-trap']
    .every((id) => M.FETCH_RISKS.some((r) => r.id === id && r.label && r.detail.length > 20))
  && M.FETCH_RISKS.find((r) => r.id === 'points-expire-no-cash-value').detail.includes('90 days inactive'));
check('intel: five components, no score, profitability/effort UNKNOWN, JOSEPH, seed, ALL 6 locks, no play claimed',
  M.FETCH_INTEL.components
  && ['profitability', 'reliability', 'risk', 'effort', 'hardware']
    .every((k) => M.FETCH_INTEL.components[k].state
      && M.FETCH_INTEL.components[k].evidence.length > 10)
  && M.FETCH_INTEL.components.profitability.state === 'UNKNOWN'
  && M.FETCH_INTEL.components.effort.state === 'UNKNOWN'
  && M.FETCH_INTEL.components.reliability.state === 'UNKNOWN'
  && M.FETCH_INTEL.assignmentProposal.tribe === 'JOSEPH'
  && M.FETCH_INTEL.assignmentProposal.state === 'PROPOSED_NOT_ASSIGNED'
  && M.FETCH_INTEL.assignmentProposal.denied.includes('execute')
  && M.FETCH_INTEL.capitalStage.id === 'seed'
  && M.FETCH_INTEL.riskLocks.length === 6
  && M.FETCH_INTEL.strategyPlay === null
  && !/\bscore\s*:/.test(registry));
check('intel fabric: earn:fetch exists, no playbook profitability, NOT_CONNECTED',
  (() => { const o = I.intelOpportunities().find((x) => x.id === 'earn:fetch');
    return o && o.components.profitability.state === 'UNKNOWN'
      && o.components.reliability.state === 'UNKNOWN'
      && o.seams.live === 'NOT_CONNECTED'; })());
check('venture-evidence path: shared ledger, subject-scoped, IndexedDB v3, receipts never enter',
  M.FETCH_EVIDENCE_PATH.length === 4
  && M.FETCH_EVIDENCE_PATH[0].includes('mti6_venture_evidence_v1')
  && M.FETCH_EVIDENCE_PATH[0].includes('IndexedDB stays v3')
  && M.FETCH_EVIDENCE_PATH[1].includes('PAYOUT_MODE_RECORDED')
  && M.FETCH_EVIDENCE_PATH[2].includes('receipts'));
check('package exports cover fetch walkthrough (parity export)',
  pkg.exports['./fetch-walkthrough'] === './src/fetch-walkthrough.ts');

const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
const rec = (input) => V.recordVentureEvidence({ subjectId: 'fetch', attestation: true, ...input }, store);
check('record flow: GIFT_CARD unlocks join; UNKNOWN payout never verifies; secret note refused',
  rec({ type: 'PLAYBOOK_READ' }).ok
  && rec({ type: 'PAYOUT_MODE_RECORDED', payoutMode: 'GIFT_CARD' }).ok
  && rec({ type: 'JOIN_CONFIRMED' }).ok
  && rec({ type: 'SETUP_ATTESTED' }).ok
  && rec({ type: 'BALANCE_SNAPSHOT' }).ok
  && rec({ type: 'PAYOUT_RECEIVED', destination: 'GIFT_CARD' }).ok
  && rec({ type: 'CORRECTION', note: 'password: hunter2' }).ok === false
  && (() => { const q = M.deriveFetchQuest(V.loadVentureEvidence(store));
    return q.payoutMode === 'GIFT_CARD' && q.verifiedPayouts.length === 0
      && q.unknownAmountPayouts === 1 && q.stage === 'RUNNING'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && q.steps.find((s) => s.step.id === 'join').locked === false; })());
check('known payout verifies, UNKNOWN excluded; mistplay does not leak in',
  rec({ type: 'PAYOUT_RECEIVED', amount: 10, currency: 'USD', destination: 'GIFT_CARD' }).ok
  && V.recordVentureEvidence({ subjectId: 'mistplay', type: 'PAYOUT_RECEIVED', amount: 99, destination: 'GIFT_CARD', attestation: true }, store).ok
  && (() => { const q = M.deriveFetchQuest(V.loadVentureEvidence(store));
    return q.stage === 'PAID_VERIFIED' && q.recordedPayoutLabel.includes('10 USD')
      && !q.recordedPayoutLabel.includes('99'); })());
check('summary honest + laws hold hard lines, walkthrough #10 not rank-10, gift cards only',
  M.fetchSummary([]).display.includes('walkthrough #10')
  && M.fetchSummary([]).display.includes('gift cards only')
  && M.fetchSummary([]).display.includes('no playbook rank claimed')
  && M.fetchSummary([]).display.includes('NO_DATA')
  && M.fetchSummary([]).display.includes('DISCOVERED not VERIFIED')
  && M.fetchSummary([]).riskLocks === 6
  && M.fetchSummary([]).playbookRank === null
  && M.FETCH_LAWS.some((l) => l.includes('UNKNOWN never $0'))
  && M.FETCH_LAWS.some((l) => l.includes('no rank 10 exists')));
check('web panel mounted, correct #10 eyebrow, 44px, no green/red hex, NOT_CONNECTED shown',
  earnings.includes('<FetchWalkthroughPanel />')
  && panel.includes('WALKTHROUGH #10') && panel.includes('NO RANK CLAIMED')
  && panel.includes('min-h-[44px]') && !/#32D74B|#FF3B30/i.test(panel)
  && panel.includes('FETCH_PAYOUT_COPY.header') && panel.includes('FETCH_GALAXY_A14')
  && panel.includes('FETCH_EVIDENCE_PATH') && panel.includes('NOT_CONNECTED')
  && panel.includes('STRICT NO-PAY') && panel.includes('UNKNOWN'));
check('mobile parity mounted, touch.min, same registry, A14 + UNKNOWN stated, never scans/pays',
  mobileEarnings.includes('<FetchWalkthroughPanel />')
  && mobile.includes('touch.min') && mobile.includes('fetch-walkthrough')
  && mobile.includes('FETCH_GALAXY_A14') && mobile.includes('UNKNOWN')
  && mobile.includes('never deposit') && mobile.includes('never scans or pays')
  && !/#32D74B|#FF3B30/i.test(mobile));

report();
