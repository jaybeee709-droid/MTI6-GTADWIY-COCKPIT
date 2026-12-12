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
check('5 gated seats, all OWNER_GATED + MONITOR',
  gated.length === 5 && gated.every((m) => m.feedState === 'OWNER_GATED' && m.ladderTop === 'MONITOR'),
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
check('gated seat outcome is GATED, nothing invented', r.outcome.state === 'GATED' && /owner-gated/i.test(r.outcome.evidence));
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

finish(report());
