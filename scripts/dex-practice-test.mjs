// DEX Practice tests — all 58 workspaces, Day 1–7 curriculum,
// session lifecycle, honest gated/CEX/ladder refusals, and
// outcomes recorded only from (here: stub-injected) real-leg runs.
// Run: node scripts/dex-practice-test.mjs
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const P = await loadBundled('src/dex-practice.ts', 'dex-practice');
const { check, report } = makeChecks('DEX Practice (58 workspaces)');

const modes = P.allPracticeModes();
check('exactly 58 practice modes', modes.length === 58, String(modes.length));
check('no workspace allows EXECUTE', modes.every((m) => !m.allowedRungs.includes('EXECUTE')));
check('ladder tops are the recorded five rungs only',
  modes.every((m) => P.PRACTICE_RUNGS.includes(m.ladderTop)));
const tops = {};
for (const m of modes) tops[m.ladderTop] = (tops[m.ladderTop] || 0) + 1;
check('ladder distribution MONITOR16 ANALYZE12 RECOMMEND15 SIMULATE14 PREPARE1',
  tops.MONITOR === 16 && tops.ANALYZE === 12 && tops.RECOMMEND === 15 && tops.SIMULATE === 14 && tops.PREPARE === 1,
  JSON.stringify(tops));
check('only opportunities reaches PREPARE',
  modes.filter((m) => m.ladderTop === 'PREPARE').map((m) => m.workspaceId).join() === 'opportunities');
const gated = modes.filter((m) => m.gated);
check('2 gated seats (ai-compute/modular), all OWNER_GATED + MONITOR',
  gated.length === 2 && gated.map((m) => m.workspaceId).sort().join() === 'ai-compute,modular' &&
  gated.every((m) => m.feedState === 'OWNER_GATED' && m.ladderTop === 'MONITOR') &&
  ['identity', 'gamefi', 'socialfi'].every((id) => !P.practiceModeFor(id).gated),
  gated.map((m) => m.workspaceId).join());
const cex = P.practiceModeFor('cex-intelligence');
check('CEX is NO_CANONICAL_FEED, never a feed', cex.feedState === 'NO_CANONICAL_FEED' && cex.noFeed);
check('unknown workspace returns null, never invented', P.practiceModeFor('nope') === null);
check('honesty self-check clean', P.practiceHonestyViolations().length === 0,
  P.practiceHonestyViolations().join('; '));

check('curriculum is Day 1–7', P.PRACTICE_CURRICULUM.length === 7 &&
  P.PRACTICE_CURRICULUM.every((d, i) => d.day === i + 1));
const covered15 = new Set(P.PRACTICE_CURRICULUM.filter((d) => d.day <= 5).flatMap((d) => d.workspaceIds));
check('Days 1–5 cover all 58 workspaces', covered15.size === 58, String(covered15.size));
check('Day 7 sweeps all 58', P.PRACTICE_CURRICULUM[6].workspaceIds.length === 58);
check('Day 6 is DEX-deep incl. CEX honest seat',
  P.PRACTICE_CURRICULUM[5].kinds.includes('d6-dry-run') &&
  P.PRACTICE_CURRICULUM[5].workspaceIds.includes('cex-intelligence'));
let allTasks = [];
for (let d = 1; d <= 7; d++) {
  const t = P.buildPracticeTasks(d);
  check(`Day ${d} builds tasks`, t.length > 0, String(t.length));
  allTasks = allTasks.concat(t);
}
check('every task rung within workspace ladderTop', allTasks.every((t) => {
  const m = P.practiceModeFor(t.workspaceId);
  return P.PRACTICE_RUNGS.indexOf(t.rung) <= P.PRACTICE_RUNGS.indexOf(m.ladderTop);
}));
check('all 12 Tribe principals carry practice assignments',
  new Set(allTasks.map((t) => t.principal)).size === 12,
  [...new Set(allTasks.map((t) => t.principal))].join());
check('prepare-checklist tasks only on opportunities',
  allTasks.filter((t) => t.kind === 'prepare-checklist').every((t) => t.workspaceId === 'opportunities'));
check('d6-dry-run task only on trading',
  allTasks.filter((t) => t.kind === 'd6-dry-run').every((t) => t.workspaceId === 'trading'));

// Session lifecycle + persistence + recovery
let s = P.emptyPracticeState();
check('starts NOT_STARTED day 1, zero outcomes', s.status === 'NOT_STARTED' && s.currentDay === 1 && s.outcomes.length === 0);
s = P.startPractice(s);
check('start → ACTIVE with session + planStartedAt', s.status === 'ACTIVE' && s.sessions.length === 1 && !!s.planStartedAt);
check('state persists to localStorage', P.loadPracticeState().status === 'ACTIVE');
const rec = P.recoverInterruptedPractice(P.loadPracticeState());
check('reload recovery interrupts ACTIVE session, pauses plan',
  rec.recovered.length === 1 && rec.state.status === 'PAUSED' && rec.state.sessions[0].status === 'INTERRUPTED');
s = P.resumePractice(rec.state);
check('resume → ACTIVE new session', s.status === 'ACTIVE' && s.sessions.length === 2);
s = P.pausePractice(s);
check('pause → PAUSED, session closed', s.status === 'PAUSED' && s.sessions[1].status === 'PAUSED');
s = P.startPractice(s);
s = P.advancePracticeDay(s);
check('advance → day 2, paused, session COMPLETE', s.currentDay === 2 && s.status === 'PAUSED' && s.sessions.at(-1).status === 'COMPLETE');

// Task runs (stub-injected legs; shipped path uses the real legs)
s = P.startPractice(s, 2);
const task = (workspaceId, kind, day = 2) => ({
  id: `t-${workspaceId}-${kind}`, day, workspaceId, kind,
  rung: P.TASK_RUNG[kind], principal: P.principalFor(workspaceId, kind), title: kind,
});
let r = await P.runAndRecordPracticeTask(s, task('gamefi', 'workspace-review', 5));
s = r.state;
check('opened gamefi outcome is OBSERVED, not GATED', r.outcome.state === 'OBSERVED' && /ladderTop MONITOR/.test(r.outcome.evidence));
r = await P.runAndRecordPracticeTask(s, task('ai-compute', 'workspace-review', 4));
s = r.state;
check('remaining gated seat outcome is GATED, nothing invented', r.outcome.state === 'GATED' && /owner-gated/i.test(r.outcome.evidence));
r = await P.runAndRecordPracticeTask(s, task('cex-intelligence', 'workspace-review'));
s = r.state;
check('CEX outcome is NOT_CONNECTED / NO CANONICAL FEED',
  r.outcome.state === 'NOT_CONNECTED' && /NO CANONICAL FEED/.test(r.outcome.evidence));
r = await P.runAndRecordPracticeTask(s, { ...task('home', 'prepare-checklist', 1), rung: 'PREPARE' });
s = r.state;
check('above-ladder task refused BLOCKED_BY_LADDER', r.outcome.state === 'BLOCKED_BY_LADDER');
r = await P.runAndRecordPracticeTask(s, task('trading', 'workspace-review'));
s = r.state;
check('workspace review OBSERVED from registry record', r.outcome.state === 'OBSERVED' && /ladderTop SIMULATE/.test(r.outcome.evidence));
r = await P.runAndRecordPracticeTask(s, task('home', 'radar-review', 1));
s = r.state;
check('empty radar is measured NO_DATA + lesson recorded',
  r.outcome.state === 'NO_DATA' && s.lessonTitles.some((t) => t.includes('radar-review')));
r = await P.runAndRecordPracticeTask(s, task('swap', 'quote-check'), {
  quote: async () => ({ value: null, status: 'NO_DATA', source: null, fetchedAt: null, chain: ['Paraswap', 'KyberSwap'], note: 'stub no answer' }),
});
s = r.state;
check('quote chain no-answer is NO_DATA, no price invented', r.outcome.state === 'NO_DATA' && /No price invented/.test(r.outcome.evidence));
r = await P.runAndRecordPracticeTask(s, task('swap', 'quote-check'), {
  quote: async () => ({ value: { fromSymbol: 'USDC', toSymbol: 'WETH', fromAmountRaw: '10000000', toAmountRaw: '1', toAmount: '0.003', gasCostUsd: null, validTo: null }, status: 'LIVE', source: 'StubDEX', fetchedAt: Date.now(), chain: ['StubDEX'], note: '' }),
});
s = r.state;
check('quote observation OBSERVED, gas UNKNOWN, not a trade',
  r.outcome.state === 'OBSERVED' && /gas UNKNOWN/.test(r.outcome.evidence) && /not a trade/.test(r.outcome.evidence));
r = await P.runAndRecordPracticeTask(s, task('yield-farming', 'risk-profile', 3));
s = r.state;
check('risk profile by dimension, UNKNOWN never zero, no score',
  /never one score/.test(r.outcome.evidence) && /UNKNOWN, never zero/.test(r.outcome.evidence));
r = await P.runAndRecordPracticeTask(s, task('trading', 'simulator', 6), { opps: () => [] });
s = r.state;
check('simulator with no recorded opportunity is NO_DATA', r.outcome.state === 'NO_DATA');
r = await P.runAndRecordPracticeTask(s, task('opportunities', 'simulator', 6), {
  opps: () => [{ id: 'opp-test-1', title: 'Test recorded opp', assetRef: { assetClassId: 'a', chain: 'base' }, networkRef: { networkId: 'base' }, majorActivityId: 'major-spot-trading', typeId: 't', strategyId: 'st' }],
});
s = r.state;
check('simulator from recorded opp: SIMULATION_ONLY, outcome UNKNOWN',
  r.outcome.state === 'OBSERVED' && /SIMULATION_ONLY/.test(r.outcome.evidence) && /never a profit/.test(r.outcome.evidence));
r = await P.runAndRecordPracticeTask(s, task('trading', 'd6-dry-run', 6), {
  dryRun: async () => ({ id: 'run-test', ranAt: Date.now(), mode: 'DRY_RUN', halted: false, wouldBeVolumeUsd: 0, note: '', decisions: [{ decision: 'WOULD_SKIP' }] }),
});
s = r.state;
check('D6 dry-run records WOULD_SKIP only, nothing signed',
  r.outcome.state === 'OBSERVED' && /WOULD_SKIP/.test(r.outcome.evidence) && /nothing signed/.test(r.outcome.evidence));
r = await P.runAndRecordPracticeTask(s, task('opportunities', 'prepare-checklist', 6));
s = r.state;
check('prepare checklist STOPs before execution', r.outcome.state === 'OBSERVED' && /STOP/.test(r.outcome.evidence));
r = await P.runAndRecordPracticeTask(s, task('bridge', 'route-compare'));
s = r.state;
check('route compare reads recorded CW-6 legs', r.outcome.state === 'OBSERVED' && /recorded legs/.test(r.outcome.evidence));

const sum = P.practiceSummary(s);
check('summary counts measured outcomes only, no score field',
  sum.outcomes === s.outcomes.length && sum.workspacesTotal === 58 && !('score' in sum));
check('every outcome is PRACTICE_ONLY with source + principal',
  s.outcomes.every((o) => o.accountingScope === 'PRACTICE_ONLY' && o.source && o.principal));
check('no outcome claims profit/return figures',
  s.outcomes.every((o) => !/profit of \$|earned \$|APY of \d/i.test(o.evidence)));
check('outcomes persist across reload', P.loadPracticeState().outcomes.length === s.outcomes.length);

/* --- Depth-check practice evidence (2026-12-13) --- */
check('depth mounts on 17 workspaces (14 mounts + 3 CW-6 dydx seats)',
  P.PRACTICE_DEPTH_WORKSPACES.length === 17, P.PRACTICE_DEPTH_WORKSPACES.join(','));
check('depth kinds from recorded mounts only',
  JSON.stringify(P.practiceDepthKindsFor('swap')) === '["quotes","solana"]'
  && JSON.stringify(P.practiceDepthKindsFor('perpetuals')) === '["dydx"]'
  && P.practiceDepthKindsFor('cex-intelligence').length === 0
  && P.practiceDepthKindsFor('gamefi').length === 0);
check('depth-check is MONITOR rung (bot-ops MONITOR-top may practice)',
  P.TASK_RUNG['depth-check'] === 'MONITOR'
  && P.practiceModeFor('bot-ops').allowedKinds.includes('depth-check'));
let depthTasks = [];
for (let d = 1; d <= 7; d++) depthTasks = depthTasks.concat(P.buildPracticeTasks(d).filter((t) => t.kind === 'depth-check'));
check('depth-check scheduled only where a mount exists, across curriculum',
  depthTasks.length > 0 && depthTasks.every((t) => P.practiceDepthKindsFor(t.workspaceId).length > 0),
  String(depthTasks.length));
check('Day 7 depth sweep covers all 17 depth workspaces',
  new Set(P.buildPracticeTasks(7).filter((t) => t.kind === 'depth-check').map((t) => t.workspaceId)).size === 17);
r = await P.runAndRecordPracticeTask(s, task('swap', 'depth-check'), {
  depth: async (kind) => kind === 'quotes'
    ? { value: [
        { label: 'Paraswap · 10 USDC', value: '0.004000 WETH' },
        { label: 'OpenOcean · 10 USDC', value: 'NO_DATA' },
        { label: 'Observed quote range · 10 USDC (all lanes)', value: '100.0 bps' },
      ], status: 'LIVE', source: 'stub quote lanes', fetchedAt: Date.now(), chain: ['stub'], note: '' }
    : { value: null, status: 'NO_DATA', source: null, fetchedAt: null, chain: ['stub'], note: 'stub down' },
});
s = r.state;
check('depth-check OBSERVED keeps NO_DATA rows explicit, no signal claim',
  r.outcome.state === 'OBSERVED' && /1 NO_DATA/.test(r.outcome.evidence)
  && /never a signal|not a trade, signal/.test(r.outcome.evidence)
  && r.outcome.unknowns.includes('OpenOcean · 10 USDC'));
r = await P.runAndRecordPracticeTask(s, task('liquidity', 'depth-check', 3), {
  depth: async () => ({ value: null, status: 'NO_DATA', source: null, fetchedAt: null, chain: ['stub'], note: 'down' }),
});
s = r.state;
check('depth-check all legs down is NO_DATA, UNKNOWN never zero',
  r.outcome.state === 'NO_DATA' && /UNKNOWN, never zero/.test(r.outcome.evidence));
r = await P.runAndRecordPracticeTask(s, task('bridge', 'depth-check'));
s = r.state;
check('depth-check without mount is NOT_CONNECTED, no leg invented',
  r.outcome.state === 'NOT_CONNECTED' && /no DEX depth mount/.test(r.outcome.evidence));

/* --- Practice evidence ledger --- */
const ledger = P.practiceEvidenceLedger(s);
check('ledger lists all 12 canonical principals, counts measured only',
  ledger.principals.length === 12
  && ledger.totalOutcomes === s.outcomes.length
  && ledger.principals.reduce((a, x) => a + x.outcomes, 0) === s.outcomes.length);
check('ledger depth evidence + unknown tally, no score/winrate/ranking',
  ledger.depthOutcomes === 3 && ledger.depthWorkspacesTotal === 17
  && ledger.unknownTally.some((u) => u.unknown === 'OpenOcean · 10 USDC' && u.count === 1)
  && !('score' in ledger) && !('winrate' in ledger)
  && ledger.principals.every((x) => !('score' in x) && !('winrate' in x) && !('rank' in x))
  && ledger.execution === 'DISABLED');
check('ledger principals in canonical order, never ranked by outcomes',
  ledger.principals[0].principal === 'JUDAH' && ledger.principals[11].principal === 'BENJAMIN');

/* --- Curriculum progress / exit evidence --- */
const emptyProg = P.practiceCurriculumProgress(P.emptyPracticeState());
check('empty progress: 7 days NOT_STARTED, zero recorded, scheduled > 0',
  emptyProg.days.length === 7
  && emptyProg.days.every((d) => d.exitState === 'NOT_STARTED' && d.recordedTasks === 0)
  && emptyProg.scheduledTasks > 0 && emptyProg.recordedTasks === 0
  && emptyProg.remainingTasks === emptyProg.scheduledTasks
  && emptyProg.execution === 'DISABLED');
const day1Tasks = P.buildPracticeTasks(1);
const mkOutcome = (t, state = 'OBSERVED') => ({
  id: `o-${t.id}-${Math.random()}`, at: new Date().toISOString(), day: t.day,
  taskId: t.id, workspaceId: t.workspaceId, kind: t.kind, rung: t.rung,
  principal: t.principal, state, evidence: 'fixture', source: 'fixture',
  unknowns: [], accountingScope: 'PRACTICE_ONLY',
});
let ps = P.emptyPracticeState();
ps = P.recordPracticeOutcome(ps, mkOutcome(day1Tasks[0]));
ps = P.recordPracticeOutcome(ps, mkOutcome(day1Tasks[0], 'NO_DATA')); // repeat run
ps = P.recordPracticeOutcome(ps, mkOutcome(day1Tasks[1]));
ps = P.recordPracticeOutcome(ps, { ...mkOutcome(day1Tasks[2]), taskId: 'hand-built-unknown' });
const d1 = P.practiceDayProgress(ps, 1);
check('day progress counts distinct scheduled tasks only (repeats/unknown ids do not inflate)',
  d1.recordedTasks === 2 && d1.outcomesRecorded === 4
  && d1.exitState === 'IN_PROGRESS'
  && d1.nextRemainingTask.id === day1Tasks[2].id
  && d1.byState.OBSERVED === 3 && d1.byState.NO_DATA === 1
  && !('score' in d1) && !('winrate' in d1) && d1.execution === 'DISABLED');
let psAll = P.emptyPracticeState();
for (const t of day1Tasks) psAll = P.recordPracticeOutcome(psAll, mkOutcome(t, 'NO_DATA'));
const d1All = P.practiceDayProgress(psAll, 1);
check('all scheduled recorded (even all NO_DATA) is ALL_SCHEDULED_TASKS_RECORDED, never "passed"',
  d1All.exitState === 'ALL_SCHEDULED_TASKS_RECORDED'
  && d1All.recordedTasks === d1All.scheduledTasks
  && d1All.nextRemainingTask === null
  && d1All.byState.NO_DATA === day1Tasks.length);
check('unknown day progress is null, never invented', P.practiceDayProgress(ps, 99) === null);
check('curriculum progress totals = sum of days, current day tracked',
  emptyProg.days.reduce((a, d) => a + d.scheduledTasks, 0) === emptyProg.scheduledTasks
  && P.practiceCurriculumProgress({ ...ps, currentDay: 1 }).currentDay.day === 1);

finish(report());
