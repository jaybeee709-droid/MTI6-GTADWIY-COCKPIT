// Mission Control core engine (Track A, 2026-12-13).
// Run: node scripts/mission-control-test.mjs
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const m = await loadBundled('src/mission-control.ts', 'mission-control');
const { check, report } = makeChecks('Mission Control core engine');
const APPROVAL = { approvedBy: 'Daniel', recordedAt: '2026-12-13T21:00:00Z', provenance: 'Daniel proceed 2026-12-13' };

check('honesty guard clean', m.missionControlHonestyViolations().length === 0,
  m.missionControlHonestyViolations().join(','));
check('canonical Tribe exact, STAR he/him above, Angels separate',
  m.CANONICAL_TRIBE.join(',') === 'JUDAH,REUBEN,GAD,ASHER,NAPHTALI,MANASSEH,SIMEON,LEVI,ISSACHAR,ZEBULUN,JOSEPH,BENJAMIN' &&
  m.STAR_IDENTITY.pronouns === 'he/him' &&
  m.APPROVED_ANGELS.join(',') === 'MICHAEL,GABRIEL,RAPHAEL,URIEL,RAGUEL,SARIEL,REMIEL' &&
  m.MISSION_BOTS.length === 13 && !m.isMissionBot('MICHAEL') && !m.isMissionBot('Property'));
check('20 goal categories exact', m.GOAL_CATEGORIES.length === 20 &&
  m.GOAL_CATEGORIES[0] === 'Financial' && m.GOAL_CATEGORIES[19] === 'Dream Projects' &&
  ['Aquaculture', 'Livestock', 'Manufacturing', 'Robotics'].every((c) => m.isGoalCategory(c)));
check('10 statuses + aliases reconciled',
  m.MISSION_STATUSES.join('>') === 'LOCKED>AVAILABLE>RESEARCHING>PLANNING>READY>ACTIVE>WAITING>BLOCKED>COMPLETED>ARCHIVED' &&
  m.normalizeMissionStatus('NOT_STARTED') === 'AVAILABLE' &&
  m.normalizeMissionStatus('IN_PROGRESS') === 'ACTIVE' &&
  m.normalizeMissionStatus('DONE') === null);
check('counts preserved 53/58+2, modes 31, bots 58/58',
  m.CRYPTO_COUNTS_PRESERVED.label === '53/58 live-leg + 2 structured + 3 gated/no-feed + 0 no live leg, modes 31, bots 58/58' &&
  m.CRYPTO_COUNTS_PRESERVED.noLiveLegScreens === 0 &&
  m.CRYPTO_COUNTS_PRESERVED.liveScreens + m.CRYPTO_COUNTS_PRESERVED.structuredScreens + m.CRYPTO_COUNTS_PRESERVED.gatedNoFeedScreens + m.CRYPTO_COUNTS_PRESERVED.noLiveLegScreens === m.CRYPTO_COUNTS_PRESERVED.totalScreens &&
  m.CRYPTO_COUNTS_PRESERVED.structuredScreens === 2 &&
  m.CRYPTO_COUNTS_PRESERVED.modeScreens === 31);

const goal = m.validateGoal({
  name: 'First Land Parcel', purpose: 'Sovereign base', priority: 'HIGH',
  category: 'Land', status: 'NOT_STARTED', assignedBot: 'JUDAH',
  assignmentRole: 'Property', provenance: 'Daniel spec 2026-12-13',
  completionRequirements: [
    { id: 'r1', label: 'Parcel researched', met: true, evidence: 'research folder' },
    { id: 'r2', label: 'Daniel approval recorded', met: false, evidence: '' },
  ],
});
check('goal=living mission: all fields, UNKNOWN budget/cost, qualitative progress',
  goal.ok && goal.mission.owner === 'Daniel' && goal.mission.status === 'AVAILABLE' &&
  goal.mission.budget === 'UNKNOWN' && goal.mission.estimatedCost.low === 'UNKNOWN' &&
  goal.mission.progress.band === 'HALFWAY' && goal.mission.execution === 'DISABLED' &&
  ['dependencies', 'documents', 'research', 'notes', 'mapLocations', 'photos',
   'links', 'relatedProjects', 'opportunities', 'warnings'].every((k) => Array.isArray(goal.mission[k])));
check('validator refuses Angel/role-label bot, bad category, zero budget, unsourced budget',
  !m.validateMission({ name: 'X', category: 'Land', assignedBot: 'GABRIEL', provenance: 'p' }).ok &&
  !m.validateMission({ name: 'X', category: 'Land', assignedBot: 'Finance', provenance: 'p' }).ok &&
  !m.validateMission({ name: 'X', category: 'Moon', provenance: 'p' }).ok &&
  !m.validateMission({ name: 'X', category: 'Land', budget: 0, provenance: 'p' }).ok &&
  !m.validateMission({ name: 'X', category: 'Land', budget: 5000, provenance: 'p' }).ok &&
  !m.validateMission({ name: 'X', category: 'Land', provenance: '' }).ok);
check('cost range low>high refused; sourced range accepted',
  !m.validateMission({ name: 'X', category: 'Land', provenance: 'p',
    estimatedCost: { currency: 'USD', low: 9000, high: 100, provenance: 'q', truthState: 'UNVERIFIED' } }).ok &&
  m.validateMission({ name: 'X', category: 'Land', provenance: 'p',
    estimatedCost: { currency: 'USD', low: 100, high: 9000, provenance: 'quote 2026-12-13', truthState: 'UNVERIFIED' } }).ok);
check('transitions: legal path ok, skip refused, COMPLETED needs reqs+Daniel',
  m.canTransitionMission('READY', 'ACTIVE').ok &&
  !m.canTransitionMission('LOCKED', 'ACTIVE').ok &&
  !m.canTransitionMission('ACTIVE', 'COMPLETED', { requirementsMet: true }).ok &&
  !m.canTransitionMission('ACTIVE', 'COMPLETED', { danielApproval: APPROVAL }).ok &&
  m.canTransitionMission('ACTIVE', 'COMPLETED', { requirementsMet: true, danielApproval: APPROVAL }).ok &&
  !m.canTransitionMission('ACTIVE', 'ARCHIVED').ok);

// Dream Engine
const dream = m.runDreamEngine({
  title: 'Sovereign Homestead', visionStatement: 'Land, home, food, power — ours.',
  category: 'Dream Projects', provenance: 'Daniel dream 2026-12-13',
  assignedBot: 'REUBEN', assignmentRole: 'Property',
});
const b = dream.bundle;
check('Dream Engine auto-creates dream/vision/mission/folder/milestones/chain/cost/tasks/monitoring',
  dream.ok && b.dream.title === 'Sovereign Homestead' && b.vision.statement.includes('ours') &&
  b.mission.status === 'RESEARCHING' && b.researchFolder.entries.length === 0 &&
  b.researchFolder.sections.length === 8 && b.milestones.length === 7 &&
  b.dependencyChain.length === 7 && b.milestones[1].dependencies[0] === b.milestones[0].id &&
  b.costEstimate.low === 'UNKNOWN' && b.tasks.length > 0 &&
  b.botMonitoring.feedState === 'NOT_CONNECTED' && b.state === 'DRAFT_OWNER_REVIEW' &&
  b.execution === 'DISABLED' && b.mission.assignedBot === 'REUBEN');
check('Dream Engine refuses missing vision/provenance, Angel recorder',
  !m.runDreamEngine({ title: 'X', visionStatement: '', category: 'Land', provenance: 'p' }).ok &&
  !m.runDreamEngine({ title: 'X', visionStatement: 'v', category: 'Land', provenance: 'p', recordedBy: 'URIEL' }).ok);

// Auto to-dos
const todos = m.generateTodos(b.mission);
check('auto to-dos: universal+category, approval gates present, bot name preserved',
  todos.length >= 7 && todos.every((t) => t.assignedBot === 'REUBEN' && t.execution === 'DISABLED') &&
  todos.some((t) => t.requiresDanielApproval) &&
  todos.some((t) => t.title.includes('vision statement')));
check('no to-dos for COMPLETED/ARCHIVED missions',
  m.generateTodos({ ...b.mission, status: 'COMPLETED' }).length === 0);

// $3M trigger
check('wealth UNKNOWN/no-data locks trigger, never zero',
  m.evaluateSovereignCampusTrigger(null).state === 'LOCKED_UNKNOWN' &&
  m.evaluateSovereignCampusTrigger(m.UNKNOWN_WEALTH).wealthUsd === 'UNKNOWN' &&
  m.sovereignCampusMission(null).status === 'LOCKED');
check('unverified >=3M stays locked (Anti-Fake-Win)',
  m.evaluateSovereignCampusTrigger({ amountUsd: 5000000, source: 's', provenance: 'p', recordedAt: '2026-12-13', truthState: 'UNVERIFIED' }).state === 'LOCKED_UNVERIFIED');
check('verified below 3M stays locked',
  m.evaluateSovereignCampusTrigger({ amountUsd: 2999999, source: 's', provenance: 'p', recordedAt: '2026-12-13', truthState: 'VERIFIED' }).state === 'LOCKED_BELOW_THRESHOLD');
const unlockedWealth = { amountUsd: 3000000, source: 'recorded statement', provenance: 'Daniel record 2026-12-13', recordedAt: '2026-12-13', truthState: 'VERIFIED' };
check('verified recorded >=3M unlocks to AVAILABLE for Daniel review (not ACTIVE/spending)',
  m.evaluateSovereignCampusTrigger(unlockedWealth).state === 'UNLOCKED' &&
  m.sovereignCampusMission(unlockedWealth).status === 'AVAILABLE' &&
  m.sovereignCampusMission(unlockedWealth).execution === 'DISABLED');

// Equipment
check('equipment 10 states exact',
  m.EQUIPMENT_STATES.join('>') === 'Dreamed>Researched>Watching>Quoted>Budgeted>Approved>Purchased>Delivered>Installed>Operational');
check('equipment Approved+ needs Daniel; step moves only',
  !m.validateEquipment({ name: 'Tractor', missionId: b.mission.id, state: 'Purchased', provenance: 'p' }).ok &&
  m.validateEquipment({ name: 'Tractor', missionId: b.mission.id, state: 'Quoted', provenance: 'quote p' }).ok &&
  !m.canTransitionEquipment('Dreamed', 'Purchased', { danielApproval: APPROVAL }).ok &&
  !m.canTransitionEquipment('Budgeted', 'Approved').ok &&
  m.canTransitionEquipment('Budgeted', 'Approved', { danielApproval: APPROVAL }).ok &&
  m.canTransitionEquipment('Dreamed', 'Researched').ok);

// Bot guardrails
check('bot allowed actions prepare-only; forbidden are Daniel-only even with approval',
  m.BOT_ALLOWED_ACTIONS.length === 13 &&
  m.validateBotAction({ bot: 'JUDAH', action: 'research' }).ok &&
  m.validateBotAction({ bot: 'STAR', action: 'recommend' }).disposition === 'BOT_MAY_PREPARE' &&
  ['spend', 'place_orders', 'commit_money', 'sign_contracts', 'complete_major_milestones']
    .every((a) => !m.validateBotAction({ bot: 'JUDAH', action: a }).ok &&
      m.validateBotAction({ bot: 'JUDAH', action: a }).disposition === 'DANIEL_ONLY' &&
      !m.validateBotAction({ bot: 'JUDAH', action: a, danielApproval: APPROVAL }).ok) &&
  !m.validateBotAction({ bot: 'MICHAEL', action: 'research' }).ok &&
  !m.validateBotAction({ bot: 'Finance', action: 'research' }).ok);

// AI Help advisor — recorded state only
const missions = [goal.mission, b.mission, m.sovereignCampusMission(null)];
check('advisor focus/next/blocking from recorded state',
  m.adviseMissionControl('focus', missions).evidenceMissionIds.length === 1 &&
  m.adviseMissionControl('next_milestone', missions).answer.includes('Next milestone') &&
  m.adviseMissionControl('blocking', missions).answer.includes('No recorded'));
check('advisor buy_first UNKNOWN without quoted/budgeted; candidate is recommendation only',
  m.adviseMissionControl('buy_first', missions, [], []).answer.includes('UNKNOWN') &&
  (() => { const eq = m.validateEquipment({ name: 'Solar kit', missionId: b.mission.id, state: 'Budgeted', provenance: 'quote p' }).equipment;
    const a = m.adviseMissionControl('buy_first', missions, [], [eq]);
    return a.answer.includes('Solar kit') && a.answer.includes('no order'); })());
check('advisor ROI qualitative UNKNOWN without sourced cost; no return figure ever',
  m.adviseMissionControl('roi_qualitative', missions).qualitativeBand === 'UNKNOWN' &&
  !/apy|expectedReturn|\d+%/i.test(JSON.stringify(m.ADVISOR_INTENTS.map((i) => m.adviseMissionControl(i, missions, todos, [])))));
check('advisor fastest_path + empty-state honesty',
  m.adviseMissionControl('fastest_path', missions).evidenceMissionIds.length === 1 &&
  m.adviseMissionControl('focus', []).answer.includes('NO_DATA') &&
  m.adviseMissionControl('fastest_path', []).answer.includes('UNKNOWN'));

// Summary + wiring
const s = m.missionControlSummary(missions);
check('summary measured counts, wealth UNKNOWN, trigger locked, execution DISABLED',
  s.measuredMissions === 3 && s.wealthUsd === 'UNKNOWN' &&
  s.sovereignCampus === 'LOCKED_UNKNOWN' && s.execution === 'DISABLED' &&
  s.byStatus.LOCKED === 1 && m.missionControlSummary([]).state === 'NO_DATA');
check('no score/confidence-percent/APY fields in bundle or summary',
  !/score|apy|expectedReturn|confidence/i.test(JSON.stringify(b)) &&
  !/score|apy/i.test(JSON.stringify(s)));
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));
check('package export + web shim single home',
  pkg.exports['./mission-control'] === './src/mission-control.ts' &&
  readFileSync('src/mission-control.ts', 'utf8').includes('packages/knowledge-data/src/mission-control'));
check('IndexedDB untouched (no idb/store code in contract)',
  !/indexedDB\.|IDBDatabase|createObjectStore/i.test(
    readFileSync('packages/knowledge-data/src/mission-control.ts', 'utf8')));

finish(report());
