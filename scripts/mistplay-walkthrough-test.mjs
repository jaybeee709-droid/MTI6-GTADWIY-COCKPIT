/* Mistplay walkthrough test. Run: node scripts/mistplay-walkthrough-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/mistplay-walkthrough.ts', 'mistplay-walkthrough');
const V = await loadBundled('src/earnings-ventures-depth.ts', 'earnings-ventures-depth-mistplay');
const I = await loadBundled('src/intel-fabric.ts', 'intel-fabric-mistplay');
const K = await loadBundled('src/mining-knowledge.ts', 'mining-knowledge-mistplay');
const E = await loadBundled('src/earning-sources.ts', 'earning-sources-mistplay');
const G = await loadBundled('src/mining-gift-discovery.ts', 'mining-gift-discovery-mistplay');
const { check, report } = makeChecks('Mistplay Walkthrough');
const panel = readFileSync('src/worlds/MistplayWalkthroughPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/MistplayWalkthroughPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const registry = readFileSync('packages/knowledge-data/src/mistplay-walkthrough.ts', 'utf8');
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));

check('catalogue row already canonical: mistplay DISCOVERED PLAY_AND_EARN, sources stay 101',
  (() => { const s = E.EARNING_SOURCES.find((x) => x.id === 'mistplay');
    return s && s.state === 'DISCOVERED' && s.evidence === 'DISCOVERED'
      && s.category === 'PLAY_AND_EARN' && s.catalogueId === 'mistplay'
      && s.officialUrl === 'https://www.mistplay.com/'
      && s.payouts === 'Gift cards'
      && s.eligibility.includes('18+')
      && E.EARNING_SOURCES.length === 101; })());
check('pick derived, no rank 9 invented: ladder 6/6, gift order Freecash/Swagbucks/Mistplay/KashKick/Fetch',
  K.TOP_STRATEGY.length === 6
  && !K.TOP_STRATEGY.some((p) => /mistplay/i.test(`${p.id} ${p.title}`))
  && G.MINING_GIFT_ENTRIES.filter((e) => e.type === 'GIFT_REWARDS').map((e) => e.id).join()
    === 'freecash,swagbucks,mistplay,kashkick,fetch'
  && M.MISTPLAY_SOURCE.truth === 'DISCOVERED'
  && M.MISTPLAY_SOURCE.evidence === 'DISCOVERED'
  && M.MISTPLAY_SOURCE.playbookRank === null
  && M.MISTPLAY_SOURCE.playbookId === null
  && M.MISTPLAY_SOURCE.payoutState === 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT'
  && !/truth: 'VERIFIED'|state: 'VERIFIED'/.test(registry));
check('tensions shown: PLAY_AND_EARN vs GIFT_REWARDS labels + gift-cards-only IOU',
  M.MISTPLAY_SOURCE.labelNote.includes('PLAY_AND_EARN')
  && M.MISTPLAY_SOURCE.labelNote.includes('GIFT_REWARDS')
  && M.MISTPLAY_SOURCE.labelNote.includes('vendor IOU')
  && M.MISTPLAY_RISKS.some((r) => r.id === 'gift-cards-only')
  && M.MISTPLAY_RISKS.some((r) => r.id === 'units-iou'));
check('no rate/return claims: no $/hour|day|month figure, no APY, MTI6 states no rate',
  M.MISTPLAY_PAYOUT_COPY.starPrep.includes('MTI6 states no rate')
  && !/\$\s?\d+(\.\d+)?\s*(\/|per)\s*(hour|hr|day|month)/i.test(registry)
  && !/\d+(\.\d+)?\s*%\s*APY/i.test(registry)
  && M.MISTPLAY_LAWS.some((l) => l.includes('states no rate')));
check('never deposit/gamble/buy hard lines, observation-only NOT_CONNECTED',
  M.MISTPLAY_LAWS[0].includes('Never deposit, never gamble, never buy in-game items')
  && M.MISTPLAY_QUEST_STEPS[2].instruction.includes('Never deposit, never gamble, never buy in-game items')
  && M.MISTPLAY_INTEL.seams.live === 'NOT_CONNECTED'
  && M.MISTPLAY_INTEL.canExecute === false
  && M.mistplaySummary([]).display.includes('observation-only NOT_CONNECTED'));
check('payout before earning: only recorded route GIFT_CARD, reported $5–$100 labelled, no cash faked',
  M.MISTPLAY_PAYOUT_OPTIONS.length === 1
  && M.MISTPLAY_PAYOUT_OPTIONS[0].id === 'GIFT_CARD'
  && M.MISTPLAY_PAYOUT_OPTIONS[0].minimumLabel.includes('$5–$100 reported')
  && M.MISTPLAY_PAYOUT_OPTIONS[0].minimumLabel.includes('UNVERIFIED')
  && M.MISTPLAY_PAYOUT_OPTIONS[0].minimumLabel.includes('not a recorded minimum')
  && M.MISTPLAY_PAYOUT_OPTIONS[0].tradeoff.includes('gift cards only, no cash')
  && M.MISTPLAY_PAYOUT_COPY.header === 'PICK BEFORE YOU EARN');
check('empty ledger: quest 0/6 NOT_STARTED, payouts NO_DATA never $0, join locked',
  (() => { const q = M.deriveMistplayQuest([]);
    return q.done === 0 && q.total === 6 && q.stage === 'NOT_STARTED'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && !q.recordedPayoutLabel.includes('$0')
      && q.payoutMode === null
      && q.steps.find((s) => s.step.id === 'join').locked === true; })());
check('steps: owner joins himself official only, terms+time cap, bots never play/pay',
  M.MISTPLAY_QUEST_STEPS.length === 6
  && M.MISTPLAY_QUEST_STEPS[1].id === 'pick-mode'
  && M.MISTPLAY_QUEST_STEPS[2].instruction.includes('join yourself')
  && M.MISTPLAY_QUEST_STEPS[2].instruction.includes('no card for "free trials"')
  && M.MISTPLAY_QUEST_STEPS[3].id === 'terms'
  && M.MISTPLAY_QUEST_STEPS[3].instruction.includes('Screenshot the Shop')
  && M.MISTPLAY_QUEST_STEPS[3].instruction.includes('idling does not count')
  && M.MISTPLAY_LAWS.some((l) => l.includes('never sign up, play, install')));
check('Galaxy A14 impact: Android recorded, storage/battery/data UNKNOWN, official install only',
  M.MISTPLAY_GALAXY_A14.device.includes('Galaxy A14')
  && M.MISTPLAY_GALAXY_A14.points.some((p) => p.includes('Android / iOS'))
  && M.MISTPLAY_GALAXY_A14.points.some((p) => p.includes('UNKNOWN, never assumed zero'))
  && M.MISTPLAY_GALAXY_A14.points.some((p) => p.includes('official stores/site'))
  && M.MISTPLAY_GALAXY_A14.points.some((p) => p.includes('Never buy hardware')));
check('risks: gift-only/small-slow/launched-through/no-combine/iou/playtime labelled',
  M.MISTPLAY_RISKS.length === 6
  && ['gift-cards-only', 'small-slow-region', 'launched-through-only',
      'points-do-not-combine', 'units-iou', 'playtime-purchase-trap']
    .every((id) => M.MISTPLAY_RISKS.some((r) => r.id === id && r.label && r.detail.length > 20))
  && M.MISTPLAY_RISKS.find((r) => r.id === 'small-slow-region').detail.includes('Small/slow earnings'));
check('intel: five components, no score, profitability/effort UNKNOWN (no rank borrowed), NAPHTALI, seed, ALL 6 locks',
  M.MISTPLAY_INTEL.components
  && ['profitability', 'reliability', 'risk', 'effort', 'hardware']
    .every((k) => M.MISTPLAY_INTEL.components[k].state
      && M.MISTPLAY_INTEL.components[k].evidence.length > 10)
  && M.MISTPLAY_INTEL.components.profitability.state === 'UNKNOWN'
  && M.MISTPLAY_INTEL.components.effort.state === 'UNKNOWN'
  && M.MISTPLAY_INTEL.components.reliability.state === 'UNKNOWN'
  && M.MISTPLAY_INTEL.assignmentProposal.tribe === 'NAPHTALI'
  && M.MISTPLAY_INTEL.assignmentProposal.state === 'PROPOSED_NOT_ASSIGNED'
  && M.MISTPLAY_INTEL.assignmentProposal.denied.includes('execute')
  && M.MISTPLAY_INTEL.capitalStage.id === 'seed'
  && M.MISTPLAY_INTEL.riskLocks.length === 6
  && M.MISTPLAY_INTEL.strategyPlay.id === 'active-hour'
  && !/\bscore\s*:/.test(registry));
check('intel fabric: earn:mistplay exists, no playbook profitability, NOT_CONNECTED',
  (() => { const o = I.intelOpportunities().find((x) => x.id === 'earn:mistplay');
    return o && o.components.profitability.state === 'UNKNOWN'
      && o.components.reliability.state === 'UNKNOWN'
      && o.seams.live === 'NOT_CONNECTED'; })());
check('venture-evidence path: shared ledger, subject-scoped, IndexedDB v3 stated',
  M.MISTPLAY_EVIDENCE_PATH.length === 4
  && M.MISTPLAY_EVIDENCE_PATH[0].includes('mti6_venture_evidence_v1')
  && M.MISTPLAY_EVIDENCE_PATH[0].includes('IndexedDB stays v3')
  && M.MISTPLAY_EVIDENCE_PATH[1].includes('PAYOUT_MODE_RECORDED'));
check('package exports cover mistplay walkthrough (parity export)',
  pkg.exports['./mistplay-walkthrough'] === './src/mistplay-walkthrough.ts');

const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
const rec = (input) => V.recordVentureEvidence({ subjectId: 'mistplay', attestation: true, ...input }, store);
check('record flow: GIFT_CARD unlocks join; UNKNOWN payout never verifies; secret note refused',
  rec({ type: 'PLAYBOOK_READ' }).ok
  && rec({ type: 'PAYOUT_MODE_RECORDED', payoutMode: 'GIFT_CARD' }).ok
  && rec({ type: 'JOIN_CONFIRMED' }).ok
  && rec({ type: 'SETUP_ATTESTED' }).ok
  && rec({ type: 'BALANCE_SNAPSHOT' }).ok
  && rec({ type: 'PAYOUT_RECEIVED', destination: 'GIFT_CARD' }).ok
  && rec({ type: 'CORRECTION', note: 'password: hunter2' }).ok === false
  && (() => { const q = M.deriveMistplayQuest(V.loadVentureEvidence(store));
    return q.payoutMode === 'GIFT_CARD' && q.verifiedPayouts.length === 0
      && q.unknownAmountPayouts === 1 && q.stage === 'RUNNING'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && q.steps.find((s) => s.step.id === 'join').locked === false; })());
check('known payout verifies, UNKNOWN excluded; kashkick does not leak in',
  rec({ type: 'PAYOUT_RECEIVED', amount: 5, currency: 'USD', destination: 'GIFT_CARD' }).ok
  && V.recordVentureEvidence({ subjectId: 'kashkick', type: 'PAYOUT_RECEIVED', amount: 99, destination: 'PAYPAL', attestation: true }, store).ok
  && (() => { const q = M.deriveMistplayQuest(V.loadVentureEvidence(store));
    return q.stage === 'PAID_VERIFIED' && q.recordedPayoutLabel.includes('5 USD')
      && !q.recordedPayoutLabel.includes('99'); })());
check('summary honest + laws hold hard lines, walkthrough #9 not rank-9, gift cards only',
  M.mistplaySummary([]).display.includes('walkthrough #9')
  && M.mistplaySummary([]).display.includes('gift cards only')
  && M.mistplaySummary([]).display.includes('no playbook rank claimed')
  && M.mistplaySummary([]).display.includes('NO_DATA')
  && M.mistplaySummary([]).display.includes('DISCOVERED not VERIFIED')
  && M.mistplaySummary([]).riskLocks === 6
  && M.mistplaySummary([]).playbookRank === null
  && M.MISTPLAY_LAWS.some((l) => l.includes('UNKNOWN never $0'))
  && M.MISTPLAY_LAWS.some((l) => l.includes('no rank 9 exists')));
check('web panel mounted, correct #9 eyebrow, 44px, no green/red hex, NOT_CONNECTED shown',
  earnings.includes('<MistplayWalkthroughPanel />')
  && panel.includes('WALKTHROUGH #9') && panel.includes('NO RANK CLAIMED')
  && panel.includes('min-h-[44px]') && !/#32D74B|#FF3B30/i.test(panel)
  && panel.includes('MISTPLAY_PAYOUT_COPY.header') && panel.includes('MISTPLAY_GALAXY_A14')
  && panel.includes('MISTPLAY_EVIDENCE_PATH') && panel.includes('NOT_CONNECTED')
  && panel.includes('STRICT NO-PAY') && panel.includes('UNKNOWN'));
check('mobile parity mounted, touch.min, same registry, A14 + UNKNOWN stated, never pays',
  mobileEarnings.includes('<MistplayWalkthroughPanel />')
  && mobile.includes('touch.min') && mobile.includes('mistplay-walkthrough')
  && mobile.includes('MISTPLAY_GALAXY_A14') && mobile.includes('UNKNOWN')
  && mobile.includes('never deposit') && mobile.includes('never plays or pays')
  && !/#32D74B|#FF3B30/i.test(mobile));

report();
