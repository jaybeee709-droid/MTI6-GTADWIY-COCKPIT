// AGI Operating Model core + persistent assignments (2026-12-13).
// Bundles the real module and exercises the derivations: chain of
// command, STAR gatekeeper held findings (recorded tasks only),
// communication modes derived from conversational-v3 (one store),
// assignment ACTIVE only on real machinery evidence, memory =
// stored history, no score, execution DISABLED.
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const { check, report } = makeChecks('AGI Operating Model');
const m = await loadBundled('src/agi-operating-model.ts', 'agi-operating-model');
const panel = readFileSync('src/worlds/AgiOperatingModelPanel.tsx', 'utf8');
const mount = readFileSync('src/worlds/BotOperations-panels.tsx', 'utf8');

/* Chain + STAR identity */
check('chain order Daniel>STAR>Tribe>Specialists>Workers>World Engine',
  m.AGI_CHAIN.map((t) => t.id).join('>') === 'DANIEL>STAR>TRIBE>SPECIALISTS>WORKERS>WORLD_ENGINE');
check('canonical 12 in order',
  m.AGI_CHAIN[2].members.join(',') ===
  'JUDAH,REUBEN,GAD,ASHER,NAPHTALI,MANASSEH,SIMEON,LEVI,ISSACHAR,ZEBULUN,JOSEPH,BENJAMIN');
check('STAR male he/him with four titles',
  m.STAR_PROFILE.pronouns === 'he/him' &&
  ['Chief Coordinator', 'Commander', 'Companion', 'Orchestrator']
    .every((t) => m.STAR_PROFILE.titles.includes(t)));
check('specialists are role labels only (12, no bot names)',
  m.AGI_CHAIN[3].members.length === 12 && m.AGI_CHAIN[3].members.includes('Research'));
check('no violations on seeded assignments',
  m.agiModelViolations(m.seededAssignments()).length === 0,
  m.agiModelViolations(m.seededAssignments()).join(','));

/* Communication modes reconciled with conversational-v3 */
check('solo derived: STAR lead only',
  m.deriveCommunicationMode(m.levelsForMode('SOLO')) === 'SOLO');
check('assisted derived: one active principal',
  m.deriveCommunicationMode(m.levelsForMode('ASSISTED', ['JUDAH'])) === 'ASSISTED');
check('collaborative derived: several active',
  m.deriveCommunicationMode(m.levelsForMode('COLLABORATIVE', ['JUDAH', 'LEVI', 'GAD'])) === 'COLLABORATIVE');
check('council derived: all 12 active',
  m.deriveCommunicationMode(m.levelsForMode('COUNCIL')) === 'COUNCIL');
check('collaborative capped below council',
  m.deriveCommunicationMode(m.levelsForMode('COLLABORATIVE',
    m.AGI_CHAIN[2].members)) === 'COLLABORATIVE');
check('angels never counted as speakers',
  m.activeTribeSpeakers({ STAR: 'lead', MICHAEL: 'active', GABRIEL: 'active' }).length === 0);
const prefs = { layout: 'grid', entryExit: 'fade', dock: { defaultDock: 'none', autoDockOnMinimize: false, snapToEdge: true, dockWidth: 300 }, levels: { STAR: 'lead' } };
const applied = m.applyCommunicationMode(prefs, 'ASSISTED', ['LEVI']);
check('applying a mode writes conversational-v3 levels only, prefs preserved',
  applied.layout === 'grid' && applied.levels.STAR === 'lead' && applied.levels.LEVI === 'active'
  && applied.levels.JUDAH === 'observer');
check('speaking order: STAR first, observer never speaks',
  m.speakingOrder(applied.levels).join(',') === 'STAR,LEVI');
check('urgent confirmed speaks first (conversational-v3 priority)',
  m.speakingOrder(applied.levels, ['LEVI'])[0] === 'LEVI');

/* Held findings: recorded tasks only */
const task = (over) => ({
  id: 't1', title: 'Verify pool', role: 'Research', tribeId: null, principal: 'tribe-levi',
  state: 'COMPLETE', status: 'COMPLETE', dependencies: [], approvalRequired: true,
  approvalStatus: 'APPROVED', inputs: [], outputs: [], blockerReason: null, history: [],
  completionEvidence: 'Pool read recorded 2026-12-13', evidence: null, completion: null,
  createdAt: '2026-12-13T00:00:00Z', updatedAt: '2026-12-13T01:00:00Z', missionId: null, ...over,
});
check('NO_FINDINGS when nothing recorded',
  m.heldFindingsQueue([], null).state === 'NO_FINDINGS'
  && m.heldFindingsQueue([], null).starLine.includes('NO_FINDINGS'));
check('complete task without evidence is not a finding',
  m.heldFindingsQueue([task({ completionEvidence: null })], null).state === 'NO_FINDINGS');
check('incomplete task is not a finding',
  m.heldFindingsQueue([task({ state: 'ACTIVE', status: 'ACTIVE' })], null).state === 'NO_FINDINGS');
check('findings HELD by default (STAR gatekeeps silence)',
  m.heldFindingsQueue([task({})], null).state === 'HELD');
check('findings REPORTED when Daniel summons',
  m.heldFindingsQueue([task({})], null, { summoned: true }).state === 'REPORTED');
check('confirmed urgent reports immediately',
  m.heldFindingsQueue([task({})], null, { urgentConfirmed: true }).state === 'REPORTED');
const run = {
  id: 'run1', tickIndex: 7, trigger: 'driver', deployContext: 'preview', supervisor: 'STAR',
  startedAt: '2026-12-13T00:00:00Z', finishedAt: '2026-12-13T00:01:00Z', execution: 'DISABLED',
  note: '', tasks: [
    { principal: 'JUDAH', kind: 'dex-practice', label: 'DEX practice quote', state: 'RECORDED', evidence: 'quote observed', execution: 'DISABLED',
      harvester: { principal: 'JUDAH', supervisor: 'STAR', tickIndex: 7, laneId: 'lane-crypto-prices', categoryId: 'crypto-prices', domain: 'CRYPTO', collectorRole: 'Crypto Collector', sourceType: 'OFFICIAL_API', refreshTier: 'ULTRA_LIVE', collects: 'prices', policyId: 'LAWFUL_PUBLIC_ONLY_V1', state: 'RECORDED', execution: 'DISABLED' } },
    { principal: 'MICHAEL', kind: 'x', label: 'angel task', state: 'RECORDED', evidence: 'nope', execution: 'DISABLED' },
    { principal: 'GAD', kind: 'y', label: 'no evidence', state: 'RECORDED', evidence: '', execution: 'DISABLED' },
  ],
};
check('server findings only with evidence, angels excluded',
  m.collectFindings([], run).length === 1 && m.collectFindings([], run)[0].principal === 'JUDAH');

/* Never fake work */
check('no Researching line without a recorded task',
  !m.principalWorkLine('LEVI', [], null).includes('Researching'));
check('Researching only with ACTIVE recorded task',
  m.principalWorkLine('LEVI', [task({ state: 'ACTIVE', status: 'ACTIVE' })], null).includes('Researching'));
check('Researching only with server tick record',
  m.principalWorkLine('JUDAH', [], run).includes('Researching')
  && !m.principalWorkLine('GAD', [], run).includes('Researching'));

/* Persistent assignments */
const seeded = m.seededAssignments();
check('12 seeded assignments, canonical principals, qualitative priority, no score',
  seeded.length === 12 && seeded.every((a) =>
    m.ASSIGNMENT_PRIORITIES.includes(a.priority) && a.score === undefined
    && a.execution === 'DISABLED' && a.objective.length > 0 && a.frequency.length > 0));
const noEvidence = { serverStatus: null, rpcLive: null };
check('seeded harvester assignment PLANNED without tick evidence (never fake ACTIVE)',
  m.deriveAssignmentState(seeded[0], noEvidence).state === 'PLANNED');
const withRun = { serverStatus: { state: 'RUNNING_VIA_DRIVER', latest: run }, rpcLive: null };
check('harvester assignment ACTIVE only with lane record in hand',
  m.deriveAssignmentState(seeded[0], withRun).state === 'ACTIVE'
  && m.deriveAssignmentState(seeded[1], withRun).state === 'PLANNED');
const rpcAssignment = { ...seeded[0], id: 'rpc-1', machinery: 'RPC_FEDERATION' };
check('rpc assignment: unmeasured UNKNOWN -> PLANNED, measured live -> ACTIVE',
  m.deriveAssignmentState(rpcAssignment, noEvidence).state === 'PLANNED'
  && m.deriveAssignmentState(rpcAssignment, noEvidence).reason.includes('UNKNOWN')
  && m.deriveAssignmentState(rpcAssignment, { serverStatus: null, rpcLive: 3 }).state === 'ACTIVE'
  && m.deriveAssignmentState(rpcAssignment, { serverStatus: null, rpcLive: 0 }).state === 'PLANNED');
check('no machinery -> NOT_CONNECTED (lawful plan, labelled)',
  m.deriveAssignmentState({ ...seeded[0], machinery: 'NONE' }, withRun).state === 'NOT_CONNECTED');

/* Persistence + validation (localStorage only, IndexedDB untouched) */
let list = m.loadAgiAssignments();
check('load seeds when store empty', list.length === 12);
list = m.upsertAgiAssignment(list, {
  id: 'agi-custom-1', principalId: 'tribe-levi', roleLabel: 'Security',
  objective: 'Watch threat-intel lane', priority: 'HIGH', frequency: 'Each server tick',
  dependencies: ['STAR supervision'], knowledgeRefs: [], queue: [], machinery: 'SERVER_TICK',
});
check('upsert persists + history recorded',
  m.loadAgiAssignments().some((a) => a.id === 'agi-custom-1' && a.history.length === 1));
check('angel principal refused',
  m.upsertAgiAssignment(list, {
    id: 'bad-1', principalId: 'angel-michael', roleLabel: null, objective: 'x',
    priority: 'LOW', frequency: 'never', dependencies: [], knowledgeRefs: [], queue: [], machinery: 'NONE',
  }).length === list.length);
check('legacy/invented role label refused for new assignment',
  m.upsertAgiAssignment(list, {
    id: 'bad-2', principalId: 'tribe-levi', roleLabel: 'Analysis', objective: 'x',
    priority: 'LOW', frequency: 'never', dependencies: [], knowledgeRefs: [], queue: [], machinery: 'NONE',
  }).length === list.length);
check('remove works', !m.removeAgiAssignment(list, 'agi-custom-1').some((a) => a.id === 'agi-custom-1'));

/* Memory = actual stored history */
check('memory unmeasured reads UNKNOWN, never zero',
  m.storedHistorySummary(null, seeded).memoryRecords === null
  && m.storedHistorySummary(null, seeded).line.includes('UNKNOWN'));
check('memory counts come from stored records',
  m.storedHistorySummary([{ status: 'ACTIVE' }, { status: 'DELETED' }], seeded).memoryRecords === 1);

/* Panel wiring + honesty copy */
check('panel mounted in Bot Operations', mount.includes('<AgiOperatingModelPanel />'));
check('panel derives mode from conversational-v3 store',
  panel.includes('loadConversationalPrefs') && panel.includes('saveConversationalPrefs')
  && panel.includes('deriveCommunicationMode'));
check('panel shows NO_FINDINGS / PLANNED / NOT_CONNECTED / DISABLED honestly',
  ['NO_FINDINGS', 'NOT_CONNECTED', 'Execution DISABLED', 'UNKNOWN is never zero']
    .every((s) => panel.includes(s) || m.agiStarLine(seeded, noEvidence, m.heldFindingsQueue([], null), 'SOLO').includes(s)));
check('STAR line carries chain, mode, counts, DISABLED',
  (() => { const line = m.agiStarLine(seeded, noEvidence, m.heldFindingsQueue([], null), 'SOLO');
    return line.includes('Daniel -> STAR') && line.includes('Mode SOLO')
      && line.includes('0 ACTIVE') && line.includes('12 PLANNED') && line.includes('DISABLED'); })());

finish(report());
