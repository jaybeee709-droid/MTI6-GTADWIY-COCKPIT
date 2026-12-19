/* Surveys walkthrough test. Run: node scripts/surveys-walkthrough-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/surveys-walkthrough.ts', 'surveys-walkthrough');
const V = await loadBundled('src/earnings-ventures-depth.ts', 'earnings-ventures-depth-surveys');
const I = await loadBundled('src/intel-fabric.ts', 'intel-fabric-surveys');
const { check, report } = makeChecks('Surveys Walkthrough');
const panel = readFileSync('src/worlds/SurveysWalkthroughPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/SurveysWalkthroughPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const registry = readFileSync('packages/knowledge-data/src/surveys-walkthrough.ts', 'utf8');
const doc = readFileSync('docs/SURVEYS-WALKTHROUGH-2026-12-19.md', 'utf8');

check('rank-4 pick derived: DISCOVERED never VERIFIED, surveys playbook, HIGH/LOW',
  M.SURVEYS_SOURCE.truth === 'DISCOVERED'
  && M.SURVEYS_SOURCE.evidence === 'DISCOVERED'
  && M.SURVEYS_SOURCE.playbookRank === 4
  && M.SURVEYS_SOURCE.playbookId === 'surveys'
  && M.SURVEYS_SOURCE.effort === 'HIGH' && M.SURVEYS_SOURCE.risk === 'LOW'
  && M.SURVEYS_SOURCE.payoutState === 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT'
  && M.SURVEYS_SOURCE.decisionRule.includes('minimum $/hour floor')
  && !/truth: 'VERIFIED'|state: 'VERIFIED'/.test(registry));
check('candidates: 7 recorded SURVEY_RESEARCH panels, all DISCOVERED, none ranked',
  M.SURVEYS_CANDIDATES.length === 7
  && M.SURVEYS_CANDIDATES.map((c) => c.id).join()
    === 'prolific,survey-junkie,branded-surveys,pinecone,respondent,usertesting,dscout'
  && M.SURVEYS_CANDIDATES.every((c) => c.truth === 'DISCOVERED' && c.officialUrl.startsWith('https://')));
check('payout before earning: PayPal/gift-card/bank, minimums NOT RECORDED, no invented rate',
  M.SURVEYS_PAYOUT_OPTIONS.length === 3
  && M.SURVEYS_PAYOUT_OPTIONS.map((o) => o.id).join() === 'PAYPAL,GIFT_CARD,BANK'
  && M.SURVEYS_PAYOUT_OPTIONS.every((o) => o.minimumLabel.includes('NOT RECORDED'))
  && M.SURVEYS_PAYOUT_COPY.header === 'PICK BEFORE YOU EARN'
  && M.SURVEYS_PAYOUT_COPY.starPrep.includes('MTI6 states no rate'));
check('empty ledger: quest 0/6 NOT_STARTED, payouts NO_DATA never $0, join locked',
  (() => { const q = M.deriveSurveysQuest([]);
    return q.done === 0 && q.total === 6 && q.stage === 'NOT_STARTED'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && !q.recordedPayoutLabel.includes('$0')
      && q.payoutMode === null
      && q.steps.find((s) => s.step.id === 'join').locked === true; })());
check('steps: owner joins one panel + answers himself, floor step, bots never answer',
  M.SURVEYS_QUEST_STEPS.length === 6
  && M.SURVEYS_QUEST_STEPS[1].id === 'pick-mode'
  && M.SURVEYS_QUEST_STEPS[2].instruction.includes('join ONE panel yourself')
  && M.SURVEYS_QUEST_STEPS[2].instruction.includes('never answer surveys')
  && M.SURVEYS_QUEST_STEPS[3].id === 'floor'
  && M.SURVEYS_QUEST_STEPS[3].instruction.includes('MTI6 states no rate'));
check('Galaxy A14 impact: 4 GB base, Android/Web split recorded, impact UNKNOWN not zero',
  M.SURVEYS_GALAXY_A14.device.includes('Galaxy A14')
  && M.SURVEYS_GALAXY_A14.points.some((p) => p.includes('4 GB'))
  && M.SURVEYS_GALAXY_A14.points.some((p) => p.includes('NOT RECORDED'))
  && M.SURVEYS_GALAXY_A14.points.some((p) => p.includes('Web only')));
check('risks: screen-outs/low-pay/data/supply/identity/stranded labelled',
  M.SURVEYS_RISKS.length === 6
  && ['screen-outs-unpaid', 'low-effective-pay', 'personal-data',
      'supply-not-guaranteed', 'identity-paypal-required', 'stranded-balance']
    .every((id) => M.SURVEYS_RISKS.some((r) => r.id === id && r.label && r.detail.length > 20)));
check('intel: five components, no score, BENJAMIN proposal, seed, ALL 6 risk locks, NOT_CONNECTED',
  ['profitability', 'reliability', 'risk', 'effort', 'hardware']
    .every((k) => M.SURVEYS_INTEL.components[k].state
      && M.SURVEYS_INTEL.components[k].evidence.length > 10)
  && M.SURVEYS_INTEL.components.profitability.state === 'WEAK'
  && M.SURVEYS_INTEL.components.reliability.state === 'UNKNOWN'
  && M.SURVEYS_INTEL.components.effort.state === 'WEAK'
  && M.SURVEYS_INTEL.assignmentProposal.tribe === 'BENJAMIN'
  && M.SURVEYS_INTEL.assignmentProposal.state === 'PROPOSED_NOT_ASSIGNED'
  && M.SURVEYS_INTEL.assignmentProposal.denied.includes('survey-answering')
  && M.SURVEYS_INTEL.capitalStage.id === 'seed'
  && M.SURVEYS_INTEL.riskLocks.length === 6
  && M.SURVEYS_INTEL.strategyPlay.id === 'active-hour'
  && M.SURVEYS_INTEL.seams.live === 'NOT_CONNECTED'
  && M.SURVEYS_INTEL.canExecute === false
  && !/\bscore\s*:/.test(registry));
check('intel fabric: SURVEY_RESEARCH sources map to rank-4 surveys playbook',
  (() => { const opps = I.intelOpportunities()
      .filter((o) => o.category === 'SURVEY_RESEARCH');
    return opps.length === 7
      && opps.every((o) => o.components.profitability.state === 'WEAK'
        && o.components.profitability.evidence.includes('rank 4')
        && o.components.effort.state === 'WEAK'
        && o.components.reliability.state === 'UNKNOWN'
        && o.seams.live === 'NOT_CONNECTED'); })());
check('venture-evidence path: shared ledger, subject-scoped, IndexedDB v3 stated',
  M.SURVEYS_EVIDENCE_PATH.length === 4
  && M.SURVEYS_EVIDENCE_PATH[0].includes('mti6_venture_evidence_v1')
  && M.SURVEYS_EVIDENCE_PATH[0].includes('IndexedDB stays v3')
  && M.SURVEYS_EVIDENCE_PATH[1].includes('PAYOUT_MODE_RECORDED'));

const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
const rec = (input) => V.recordVentureEvidence({ subjectId: 'surveys', attestation: true, ...input }, store);
check('record flow: BANK mode unlocks join; UNKNOWN payout never verifies; secret note refused',
  rec({ type: 'PLAYBOOK_READ' }).ok
  && rec({ type: 'PAYOUT_MODE_RECORDED', payoutMode: 'BANK' }).ok
  && rec({ type: 'JOIN_CONFIRMED' }).ok
  && rec({ type: 'SETUP_ATTESTED' }).ok
  && rec({ type: 'BALANCE_SNAPSHOT' }).ok
  && rec({ type: 'PAYOUT_RECEIVED', destination: 'BANK' }).ok
  && rec({ type: 'CORRECTION', note: 'password: hunter2' }).ok === false
  && (() => { const q = M.deriveSurveysQuest(V.loadVentureEvidence(store));
    return q.payoutMode === 'BANK' && q.verifiedPayouts.length === 0
      && q.unknownAmountPayouts === 1 && q.stage === 'RUNNING'
      && q.recordedPayoutLabel.includes('NO_DATA')
      && q.steps.find((s) => s.step.id === 'join').locked === false; })());
check('known payout verifies, UNKNOWN excluded; brave/swagbucks do not leak in',
  rec({ type: 'PAYOUT_RECEIVED', amount: 5, currency: 'USD', destination: 'PAYPAL' }).ok
  && V.recordVentureEvidence({ subjectId: 'brave-rewards', type: 'PAYOUT_RECEIVED', amount: 99, destination: 'CUSTODIAL_PAYOUT_ACCOUNT', attestation: true }, store).ok
  && (() => { const q = M.deriveSurveysQuest(V.loadVentureEvidence(store));
    return q.stage === 'PAID_VERIFIED' && q.recordedPayoutLabel.includes('5 USD')
      && !q.recordedPayoutLabel.includes('99'); })());
check('summary honest + laws hold hard lines, ranks 5/6 not jumped',
  M.surveysSummary([]).display.includes('NO_DATA')
  && M.surveysSummary([]).display.includes('DISCOVERED not VERIFIED')
  && M.surveysSummary([]).riskLocks === 6
  && M.SURVEYS_LAWS.some((l) => l.includes('never answer surveys'))
  && M.SURVEYS_LAWS.some((l) => l.includes('UNKNOWN never $0'))
  && M.SURVEYS_LAWS.some((l) => l.includes('Kryptex experiment-last')));
check('web panel mounted, 44px, no green/red hex, candidates + A14 + evidence path present',
  earnings.includes('<SurveysWalkthroughPanel />')
  && panel.includes('min-h-[44px]') && !/#32D74B|#FF3B30/i.test(panel)
  && panel.includes('SURVEYS_PAYOUT_COPY.header') && panel.includes('SURVEYS_GALAXY_A14')
  && panel.includes('SURVEYS_EVIDENCE_PATH') && panel.includes('SURVEYS_CANDIDATES')
  && panel.includes('UNKNOWN'));
check('mobile parity mounted, touch.min, same registry, A14 + UNKNOWN stated',
  mobileEarnings.includes('<SurveysWalkthroughPanel />')
  && mobile.includes('touch.min') && mobile.includes('surveys-walkthrough')
  && mobile.includes('SURVEYS_GALAXY_A14') && mobile.includes('UNKNOWN')
  && !/#32D74B|#FF3B30/i.test(mobile));

check('mobile parity depth: laws, provenance, intel evidence, full risk locks, switch warning',
  mobile.includes('SURVEYS_LAWS') && mobile.includes('SURVEYS_PROVENANCE')
  && mobile.includes('intel.components[k].evidence')
  && mobile.includes('r.rule') && mobile.includes('r.downside')
  && mobile.includes('SURVEYS_PAYOUT_COPY.switchWarning')
  && mobile.includes('intel.capitalStage.guardrail')
  && mobile.includes('intel.nextOwnerStep')
  && mobile.includes('o.badges') && mobile.includes('o.provenance'));
check('doc: duplicate-check honest, payout-first, Kryptex last, hard lines, counts unchanged',
  doc.includes('already landed') && doc.includes('not rebuilt')
  && doc.includes('PICK BEFORE YOU EARN')
  && doc.includes('Kryptex rank 6 EXPERIMENT LAST')
  && doc.includes('never answer surveys/screeners as the')
  && doc.includes('CAN_EXECUTE=false')
  && doc.includes('Counts unchanged')
  && doc.includes('NO_DATA') && doc.includes('never $0'));

report();
