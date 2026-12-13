// Bots / AGI monitoring + DEX practice evidence board (2026-12-13).
// Exercises the join over assignments, server tick evidence,
// harvester lanes, DEX curriculum evidence, job cards and
// memory/lessons: canonical order never ranked, UNKNOWN never
// zero, no score/winrate/return, execution DISABLED.
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const { check, report } = makeChecks('Bot AGI Monitoring');
const m = await loadBundled('src/bot-agi-monitoring.ts', 'bot-agi-monitoring');
const agi = await loadBundled('src/agi-operating-model.ts', 'agi-operating-model-mon');
const dex = await loadBundled('src/dex-practice.ts', 'dex-practice-mon');
const panel = readFileSync('src/worlds/BotAgiMonitoringPanel.tsx', 'utf8');
const mount = readFileSync('src/worlds/BotOperations-panels.tsx', 'utf8');

const CANON = 'JUDAH,REUBEN,GAD,ASHER,NAPHTALI,MANASSEH,SIMEON,LEVI,ISSACHAR,ZEBULUN,JOSEPH,BENJAMIN';

/* All inputs unmeasured: UNKNOWN everywhere, never zero, no claims */
const unknownBoard = m.buildBotAgiMonitoringBoard({
  assignments: null, serverStatus: null, practice: null, memories: null, lessons: null,
});
check('canonical 12 rows in Revelation-7 order', unknownBoard.rows.map((r) => r.principal).join(',') === CANON);
check('STAR male chief coordinator, execution DISABLED',
  unknownBoard.supervisor === 'STAR' && unknownBoard.starPronouns === 'he/him'
  && unknownBoard.execution === 'DISABLED' && unknownBoard.starLine.includes('Chief Coordinator'));
check('unmeasured tick count is UNKNOWN (null), never zero',
  unknownBoard.tickEvidence.tickCount === null && unknownBoard.tickEvidence.state === 'UNKNOWN'
  && unknownBoard.harvesters.lanesCoveredOnLatestTick === null);
check('unmeasured inputs stay null per row',
  unknownBoard.rows.every((r) => r.assignments === null && r.practice === null && r.memory === null
    && r.serverTick.latestTasks === null && r.harvester.state === 'UNKNOWN'
    && r.harvester.nextScheduledLaneId === null));
check('job cards present for all 12 with APIs named',
  unknownBoard.rows.every((r) => r.job.length > 10 && r.jobApis.length > 0));
check('all flags UNKNOWN when nothing measured',
  unknownBoard.flags.length === 5 && unknownBoard.flags.every((f) => f.state === 'UNKNOWN'));
check('no violations on unknown board', m.botAgiMonitoringViolations(unknownBoard).length === 0,
  m.botAgiMonitoringViolations(unknownBoard).join(','));

/* Measured empty stores: zero is a measured record count */
const emptyBoard = m.buildBotAgiMonitoringBoard({
  assignments: agi.seededAssignments(), serverStatus: null,
  practice: dex.emptyPracticeState(), memories: [], lessons: [],
});
check('seeded assignments PLANNED without tick evidence (never ACTIVE)',
  emptyBoard.rows.every((r) => r.assignments.length === 1 && r.assignments[0].state === 'PLANNED'));
check('curriculum scheduled across Days 1-7, none recorded yet',
  emptyBoard.curriculum.days.length === 7 && emptyBoard.curriculum.scheduledTasks > 0
  && emptyBoard.curriculum.recordedTasks === 0
  && emptyBoard.curriculum.days.every((d) => d.exitState === 'NOT_STARTED'));
check('measured-empty memory reads 0 records, not UNKNOWN',
  emptyBoard.memory.activeRecords === 0 && emptyBoard.memory.activeLessons === 0);
check('every principal has curriculum remaining + a next task',
  emptyBoard.rows.every((r) => r.practice.curriculumRemaining > 0 && r.practice.nextRemaining !== null));

/* Server tick record: harvester coverage + assignment ACTIVE only with evidence */
const lanes = emptyBoard.harvesters.lanes.map((l) => l.laneId);
const principals = CANON.split(',');
const run = {
  id: 'run-9', tickIndex: 9, trigger: 'driver', deployContext: 'preview', supervisor: 'STAR',
  startedAt: '2026-12-13T00:00:00Z', finishedAt: '2026-12-13T00:01:00Z', execution: 'DISABLED', note: '',
  enabledBots: { supervisor: 'STAR', principals, workersPerPrincipal: 1, totalEnabled: 13, execution: 'DISABLED' },
  tasks: principals.map((principal, i) => ({
    principal, kind: 'harvester', label: `Harvest lane ${lanes[i]}`, state: 'RECORDED',
    evidence: `Lane ${lanes[i]} recorded on tick 9`, execution: 'DISABLED',
    harvester: {
      principal, supervisor: 'STAR', tickIndex: 9, laneId: lanes[i], categoryId: 'x',
      domain: 'CRYPTO', collectorRole: 'Crypto Collector', sourceType: 'OFFICIAL_API',
      refreshTier: 'LIVE', collects: 'x', policyId: 'LAWFUL_PUBLIC_ONLY_V1',
      state: 'RECORDED', execution: 'DISABLED',
    },
  })),
};
const serverStatus = {
  state: 'RUNNING_VIA_DRIVER', runtime: 'NETLIFY_FUNCTION', scheduleCron: '*/15 * * * *',
  tickCount: 9, lastRunAt: run.finishedAt, lastTrigger: 'driver', latest: run, execution: 'DISABLED',
  practiceEvidence: {
    supervisor: 'STAR', ticksRecorded: 9, tasksRecorded: 108, byState: {}, wouldWatch: 3,
    wouldSkip: 5, quoteObservations: 4, lastQuoteUsdc: null, lessonKinds: {},
    byPrincipal: principals.map((principal) => ({
      principal, tasks: 9, byState: {}, kinds: ['harvester'], wouldWatch: 0, wouldSkip: 0,
      lessonCandidates: 1, lastTickIndex: 9, execution: 'DISABLED',
    })),
    kindCoverage: { recorded: ['harvester'], notYetRecorded: ['quote'], totalKinds: 2 },
    note: 'history note', execution: 'DISABLED',
  },
};
const tickBoard = m.buildBotAgiMonitoringBoard({
  assignments: agi.seededAssignments(), serverStatus,
  practice: dex.emptyPracticeState(), memories: [], lessons: [],
});
check('tick evidence carried verbatim (count, index, history, coverage)',
  tickBoard.tickEvidence.tickCount === 9 && tickBoard.tickEvidence.latestTickIndex === 9
  && tickBoard.tickEvidence.historyTasksRecorded === 108
  && tickBoard.tickEvidence.kindCoverage.notYetRecorded.includes('quote')
  && tickBoard.tickEvidence.lastQuoteUsdc === null);
check('harvester coverage 12/12 lanes, 12/12 principals, none missing',
  tickBoard.harvesters.lanesCoveredOnLatestTick === 12
  && tickBoard.harvesters.principalsWithLaneRecord.length === 12
  && tickBoard.harvesters.principalsMissingLaneRecord.length === 0
  && tickBoard.rows.every((r) => r.harvester.state === 'RECORDED_ON_LATEST_TICK'));
check('next scheduled lane differs from latest (rotation, assignment only)',
  tickBoard.rows.every((r) => r.harvester.nextScheduledLaneId
    && r.harvester.nextScheduledLaneId !== r.harvester.latestLaneId));
check('assignments ACTIVE only now that tick evidence is in hand',
  tickBoard.rows.every((r) => r.assignments[0].state === 'ACTIVE'));
check('history per principal joined, canonical order preserved',
  tickBoard.rows.every((r) => r.serverTick.historyTasks === 9 && r.serverTick.lessonCandidates === 1)
  && tickBoard.rows.map((r) => r.principal).join(',') === CANON);

/* DEX practice outcome: recorded evidence, gaps are source evidence */
const day1 = dex.buildPracticeTasks(1);
const first = day1[0];
const practice = {
  ...dex.emptyPracticeState(), status: 'ACTIVE', currentDay: 1,
  outcomes: [{
    id: 'o1', at: '2026-12-13T02:00:00Z', day: 1, taskId: first.id,
    workspaceId: first.workspaceId, kind: first.kind, rung: first.rung,
    principal: first.principal, state: 'NO_DATA',
    evidence: 'Source answered no rows', source: 'test', unknowns: ['price'],
    accountingScope: 'PRACTICE_ONLY',
  }],
};
const memories = [{
  id: 'mem1', kind: 'LESSON', subject: `${first.principal} practice gap`, summary: 'NO_DATA recorded',
  refs: [], truthState: 'UNVERIFIED', status: 'ACTIVE',
  provenance: { source: 'dex-practice', recordedBy: first.principal, recordedAt: '2026-12-13T02:00:00Z' },
  reviewAfter: '2026-12-01T00:00:00Z', supersedes: null, supersededBy: null, supersededAt: null, history: [],
}];
const lessons = [{
  id: 'les1', title: 'Gap lesson', whatWentWrong: 'no rows', fix: 'record NO_DATA',
  source: `dex-practice:${first.principal}`, recordedAt: '2026-12-13T02:00:00Z',
  status: 'ACTIVE', changedWhat: 'recorded honestly',
}];
const practiceBoard = m.buildBotAgiMonitoringBoard({
  assignments: agi.seededAssignments(), serverStatus, practice, memories, lessons,
  now: '2026-12-13T03:00:00Z',
});
check('one scheduled task recorded, day IN_PROGRESS, not a pass',
  practiceBoard.curriculum.recordedTasks === 1
  && practiceBoard.curriculum.days[0].exitState === 'IN_PROGRESS'
  && practiceBoard.curriculum.days[0].byState.NO_DATA === 1
  && practiceBoard.curriculum.unknownTally[0].unknown === 'price');
const owner = practiceBoard.rows.find((r) => r.principal === first.principal);
check('outcome + memory + lesson attributed to the recorded principal only',
  owner.practice.outcomes === 1 && owner.memory.activeNamingPrincipal === 1
  && owner.memory.staleNamingPrincipal === 1 && owner.memory.activeLessonsNamingPrincipal === 1
  && practiceBoard.rows.filter((r) => r.principal !== first.principal)
    .every((r) => r.practice.outcomes === 0 && r.memory.activeNamingPrincipal === 0));
check('rows never re-ordered by counts (no ranking)',
  practiceBoard.rows.map((r) => r.principal).join(',') === CANON);
check('no score/rank/winrate/return fields anywhere',
  !/"score"|"rank"|"winrate"|"returnPct"|"apy"/i.test(JSON.stringify(practiceBoard)));
check('no violations on full board', m.botAgiMonitoringViolations(practiceBoard).length === 0,
  m.botAgiMonitoringViolations(practiceBoard).join(','));
check('flags fixed checklist order with recorded states',
  practiceBoard.flags.map((f) => f.id).join(',') === 'server-status,assignments,harvesters,dex-practice,memory-lessons');

/* Panel wiring + honesty copy */
check('panel mounted in Bot Operations after AGI model',
  mount.includes('<BotAgiMonitoringPanel />')
  && mount.indexOf('<AgiOperatingModelPanel />') < mount.indexOf('<BotAgiMonitoringPanel />'));
check('panel reads real stores + server status, rpc UNMEASURED',
  ['loadAgiAssignments', 'fetchServerBotStatus', 'loadPracticeState', 'loadMemories', 'loadLessons', 'rpcLive: null']
    .every((s) => panel.includes(s)));
check('panel copy: UNKNOWN never zero, DISABLED, Angels separate, never ranked',
  ['UNKNOWN', 'Execution DISABLED', 'separate registry', 'never ranked']
    .every((s) => panel.includes(s)));

finish(report());
