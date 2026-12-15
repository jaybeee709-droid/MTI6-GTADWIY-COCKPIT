/* DEX Practice — page-open practice runtime for ALL 58 Crypto
 * World workspaces (owner direction 2026-12-12: "bots doing
 * everything DEX market get feel few days" — practice/read-only/
 * prepare across every workspace for a few days).
 *
 * What this is: a multi-day (Day 1–7) curriculum + session store
 * that assigns practice tasks to the 12 Tribe principals (STAR
 * commands, never a lane) and records outcomes ONLY from real
 * user-triggered, page-open runs of the platform's existing
 * read-only legs:
 *   - Money Radar summary (recorded signals/candidates)
 *   - keyless DEX quote chain (fetchSwapQuote, quote-only)
 *   - recorded route/cost/risk vocabulary (CW-6 depth + registry
 *     coverage) — amounts UNKNOWN, never zero, never one score
 *   - the Simulator (src/simulator.ts, SIMULATION_ONLY) run from
 *     a recorded opportunity, amount UNKNOWN unless recorded
 *   - the D6 dry-run executor (src/executor.ts, DRY_RUN only)
 *   - the registry/coverage record itself (workspace review)
 *   - DEX depth observation (fetchDexDepth, the already-probed
 *     keyless legs mounted on 17 workspaces: pairs/pools/quotes/
 *     solana/curve/dydx/gas/safety) — depth-check records the
 *     measured rows + NO_DATA rows verbatim as practice evidence;
 *     a depth row is an observation, never a signal or a trade
 *
 * What this NEVER does: sign, broadcast, hold keys or funds,
 * execute, or fabricate trades/profits/returns/activity. There
 * is no EXECUTE rung: every workspace's practice mode tops out
 * at its recorded ladderTop (MONITOR/ANALYZE/RECOMMEND/
 * SIMULATE/PREPARE). The remaining owner-gated registry seats
 * (ai-compute/modular) practice as honest gated reviews (no
 * activity invented to fill the seat); identity/gamefi/socialfi
 * were opened honest-live by owner ruling 2026-12-14 and practice
 * as ordinary ungated workspaces at their recorded ladderTop;
 * CEX Intelligence practices as NO_CANONICAL_FEED (no feed
 * invented).
 * A task above a workspace's ladderTop is refused and recorded
 * BLOCKED_BY_LADDER — the refusal is the outcome.
 *
 * Persistence: localStorage (mti6_dex_practice_v1), the existing
 * pattern (simulator/workbench/lessons). IndexedDB stays v3 —
 * no schema change. Closing the page stops practice: a session
 * recorded ACTIVE with no live run in this page is recovered as
 * INTERRUPTED on load, never claimed to have kept running
 * (workbench recovery pattern). Server worker runtime: HOLD.
 *
 * Lessons: a NO_DATA / NOT_CONNECTED / FAILED outcome records a
 * deduped lesson into the existing bot-lessons store, so the
 * next run consults it (bot-learning pattern). */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { WORKSPACE_COVERAGE } from './workspace-coverage-data';
import { TRIBE_PRINCIPALS } from './worlds-data';
import { moneyRadarSummary } from './money-radar';
import { fetchSwapQuote, rawFromHuman } from './live-data';
import { swappableBySymbol } from './swap-desk';
import { simulate, loadSimulations, saveSimulations, type SimulatableOpportunity } from './simulator';
import { runDryRunCycle, executorHalted, type ExecutorRun } from './executor';
import { cw6DepthFor } from './cw6-routing-derivatives';
import { recordLesson } from './bot-lessons';
import { DEXDEPTH_CW6, fetchDexDepth, type DexDepthKind } from './live-data-dexdepth';
import { WORKSPACE_LIVE_MOUNTS } from './workspace-live-panels';

export const PRACTICE_STORE_KEY = 'mti6_dex_practice_v1';
export const PRACTICE_LAW =
  'Practice only: read, quote, compare, simulate, prepare-checklist. Nothing signs, nothing broadcasts, no funds move, and no outcome here is a trade or a profit.';

export const PRACTICE_RUNGS = ['MONITOR', 'ANALYZE', 'RECOMMEND', 'SIMULATE', 'PREPARE'] as const;
export type PracticeRung = (typeof PRACTICE_RUNGS)[number];
const rungIndex = (r: string): number => (PRACTICE_RUNGS as readonly string[]).indexOf(r);

export type PracticeTaskKind =
  | 'workspace-review' | 'radar-review' | 'quote-check' | 'route-compare'
  | 'risk-profile' | 'simulator' | 'd6-dry-run' | 'prepare-checklist'
  | 'depth-check';

/** Minimum rung each task kind needs. A workspace may only run a
 * kind whose rung is at or below its recorded ladderTop. */
export const TASK_RUNG: Record<PracticeTaskKind, PracticeRung> = {
  'workspace-review': 'MONITOR',
  'radar-review': 'MONITOR',
  'risk-profile': 'ANALYZE',
  'route-compare': 'ANALYZE',
  'quote-check': 'SIMULATE',
  'simulator': 'SIMULATE',
  'd6-dry-run': 'SIMULATE',
  'prepare-checklist': 'PREPARE',
  /* MONITOR: fetch + record depth rows verbatim. No analysis,
   * ranking or recommendation is derived from them here, so a
   * MONITOR-top workspace with a depth mount (bot-ops) may
   * practice it without exceeding its recorded ladderTop. */
  'depth-check': 'MONITOR',
};

/** DEX depth kinds actually mounted for a workspace — the ONE
 * recorded mount map (workspace-live-panels) plus the CW-6
 * dydx seats. No mount = no depth-check is ever scheduled and a
 * hand-built one records NOT_CONNECTED; no leg is invented. */
export function practiceDepthKindsFor(workspaceId: string): DexDepthKind[] {
  const kinds = (WORKSPACE_LIVE_MOUNTS[workspaceId]?.panels ?? [])
    .filter((panel) => panel.kind === 'dexdepth' && panel.dexdepth)
    .map((panel) => panel.dexdepth as DexDepthKind);
  const cw6 = DEXDEPTH_CW6[workspaceId];
  if (cw6 && !kinds.includes(cw6)) kinds.push(cw6);
  return kinds;
}
export const PRACTICE_DEPTH_WORKSPACES: string[] = CRYPTO_WORKSPACES
  .map((w) => w.id).filter((id) => practiceDepthKindsFor(id).length > 0);

export interface PracticeMode {
  workspaceId: string;
  title: string;
  group: string;
  status: string;
  ladderTop: PracticeRung;
  gated: boolean;
  noFeed: boolean;
  allowedRungs: PracticeRung[];
  allowedKinds: PracticeTaskKind[];
  feedState: 'RECORDED' | 'OWNER_GATED' | 'NO_CANONICAL_FEED';
  note: string;
}

export function practiceModeFor(workspaceId: string): PracticeMode | null {
  const w = CRYPTO_WORKSPACES.find((x) => x.id === workspaceId);
  if (!w) return null;
  const top = (rungIndex(w.ladderTop) >= 0 ? w.ladderTop : 'MONITOR') as PracticeRung;
  const allowedRungs = PRACTICE_RUNGS.slice(0, rungIndex(top) + 1) as unknown as PracticeRung[];
  const noFeed = w.status.includes('NO CANONICAL FEED');
  const allowedKinds = (Object.keys(TASK_RUNG) as PracticeTaskKind[])
    .filter((k) => rungIndex(TASK_RUNG[k]) <= rungIndex(top));
  return {
    workspaceId: w.id, title: w.title, group: w.group, status: w.status,
    ladderTop: top, gated: w.gated, noFeed, allowedRungs, allowedKinds,
    feedState: w.gated ? 'OWNER_GATED' : noFeed ? 'NO_CANONICAL_FEED' : 'RECORDED',
    note: w.gated
      ? 'Owner-gated seat: practice is an honest gated review only — no canonical Major Activity exists and none is invented to fill the seat.'
      : noFeed
        ? 'No canonical feed exists for this workspace: practice records NO_DATA / NOT_CONNECTED honestly — no exchange data, prices or activity are invented.'
        : `Practice tops out at ${top} (recorded ladderTop). EXECUTE does not exist in practice.`,
  };
}

export function allPracticeModes(): PracticeMode[] {
  return CRYPTO_WORKSPACES.map((w) => practiceModeFor(w.id)!).filter(Boolean);
}

/* --- Day 1–7 curriculum -------------------------------------
 * Days 1–5 walk every one of the 58 workspaces once, by group.
 * Day 6 is the cross-cutting DEX deep-practice day (quotes,
 * routes, simulator, D6 dry-run on the trading/routing seats).
 * Day 7 is the full 58-workspace review sweep + lessons. */
export interface PracticeDay {
  day: number;
  title: string;
  focus: string;
  kinds: PracticeTaskKind[];
  workspaceIds: string[];
  exitCriteria: string;
}
const byGroup = (g: string): string[] => CRYPTO_WORKSPACES.filter((w) => w.group === g).map((w) => w.id);
export const DEX_DEEP_WORKSPACES = [
  'trading', 'swap', 'dex-aggregation', 'arbitrage', 'flash-loans',
  'cross-chain-routing', 'bridge', 'opportunities', 'liquidations', 'cex-intelligence',
];
export const PRACTICE_CURRICULUM: PracticeDay[] = [
  { day: 1, title: 'Core orientation', focus: 'Monitor the core surfaces and read the Money Radar board as recorded.', kinds: ['workspace-review', 'radar-review', 'depth-check'], workspaceIds: byGroup('core'), exitCriteria: 'Every core workspace reviewed once; radar state recorded as observed or NO_DATA.' },
  { day: 2, title: 'Trading & routing feel', focus: 'DEX quotes (quote-only), route comparison, CEX honest no-feed, flash-loan simulation vocabulary.', kinds: ['workspace-review', 'quote-check', 'route-compare', 'depth-check'], workspaceIds: [...byGroup('trading'), ...byGroup('routing')], exitCriteria: 'A real quote observation or honest NO_DATA recorded; routes compared from recorded legs only.' },
  { day: 3, title: 'Yield & capital', focus: 'Risk/cost profiles by dimension (UNKNOWN never zero), radar candidates, simulator from recorded opportunities.', kinds: ['workspace-review', 'risk-profile', 'radar-review', 'simulator', 'depth-check'], workspaceIds: byGroup('yield'), exitCriteria: 'Each yield workspace profiled; any simulation is SIMULATION_ONLY from a recorded opportunity or NO_DATA.' },
  { day: 4, title: 'Derivatives & infrastructure', focus: 'Recorded depth where it exists, NOT_CONNECTED where no feed exists, identity opened honest-live, remaining gated seats (ai-compute/modular) reviewed honestly.', kinds: ['workspace-review', 'risk-profile', 'route-compare', 'depth-check'], workspaceIds: [...byGroup('derivatives'), ...byGroup('infrastructure')], exitCriteria: 'No feed invented for futures/options or the remaining gated seats; every gap recorded as a lesson.' },
  { day: 5, title: 'Specialized economies', focus: 'BTCFi/RWA/NFT-Fi/prediction/oracle/insurance/governance/gauges/payments plus GameFi/SocialFi opened honest-live (2026-12-14) review.', kinds: ['workspace-review', 'risk-profile', 'depth-check'], workspaceIds: byGroup('specialized'), exitCriteria: 'All 58 workspaces have now been practiced at least once across Days 1–5.' },
  { day: 6, title: 'DEX deep practice + D6 dry-run', focus: 'Repeat quotes/routes/simulator on the DEX seats and run the D6 dry-run cycle (would-trade/would-skip records only).', kinds: ['quote-check', 'route-compare', 'simulator', 'd6-dry-run', 'prepare-checklist', 'depth-check'], workspaceIds: DEX_DEEP_WORKSPACES, exitCriteria: 'Dry-run log reviewed by Daniel before any live-pilot discussion; nothing signed or sent.' },
  { day: 7, title: 'Full sweep & lessons', focus: 'Review all 58 workspaces again, read the session log and lessons, decide what practice proved and what stayed NO_DATA.', kinds: ['workspace-review', 'depth-check'], workspaceIds: CRYPTO_WORKSPACES.map((w) => w.id), exitCriteria: 'Session log + lessons reviewed; NO_DATA list is the honest agenda for source wiring.' },
];

/* --- Tasks & bot assignment ----------------------------------
 * Assignment is a practice roster only: identity is permanent,
 * the task is an assignment. Deterministic rotation over the 12
 * principals by workspace position + kind, so every principal
 * carries practice work and the roster is stable across reloads. */
export interface PracticeTask {
  id: string;
  day: number;
  workspaceId: string;
  kind: PracticeTaskKind;
  rung: PracticeRung;
  principal: string;
  title: string;
}
const KIND_LABEL: Record<PracticeTaskKind, string> = {
  'workspace-review': 'Review recorded workspace state',
  'radar-review': 'Read Money Radar board',
  'quote-check': 'Fetch DEX quote (quote-only, Base USDC→WETH)',
  'route-compare': 'Compare recorded routes/legs',
  'risk-profile': 'Profile cost & risk by dimension',
  'simulator': 'Run simulator from a recorded opportunity',
  'd6-dry-run': 'Run D6 dry-run cycle (records only)',
  'prepare-checklist': 'Prepare checklist — STOP before execution',
  'depth-check': 'Record DEX depth observation (keyless, rows verbatim)',
};
export function principalFor(workspaceId: string, kind: PracticeTaskKind): string {
  const wi = Math.max(0, CRYPTO_WORKSPACES.findIndex((w) => w.id === workspaceId));
  const ki = Object.keys(TASK_RUNG).indexOf(kind);
  return TRIBE_PRINCIPALS[(wi + ki) % TRIBE_PRINCIPALS.length].displayName;
}
export function buildPracticeTasks(day: number): PracticeTask[] {
  const d = PRACTICE_CURRICULUM.find((x) => x.day === day);
  if (!d) return [];
  const tasks: PracticeTask[] = [];
  for (const workspaceId of d.workspaceIds) {
    const mode = practiceModeFor(workspaceId);
    if (!mode) continue;
    for (const kind of d.kinds) {
      /* Never even schedule a task above the recorded ladderTop;
       * the run-time BLOCKED_BY_LADDER refusal remains as the
       * guard for any hand-built task. */
      if (rungIndex(TASK_RUNG[kind]) > rungIndex(mode.ladderTop)) continue;
      if (kind === 'd6-dry-run' && workspaceId !== 'trading') continue;
      if (kind === 'prepare-checklist' && mode.ladderTop !== 'PREPARE') continue;
      if (kind === 'quote-check' && !['swap', 'dex-aggregation', 'trading', 'arbitrage'].includes(workspaceId)) continue;
      if (kind === 'depth-check' && practiceDepthKindsFor(workspaceId).length === 0) continue;
      tasks.push({
        id: `practice-d${day}-${workspaceId}-${kind}`,
        day, workspaceId, kind, rung: TASK_RUNG[kind],
        principal: principalFor(workspaceId, kind),
        title: `${KIND_LABEL[kind]} — ${mode.title}`,
      });
    }
  }
  return tasks;
}

/* --- Session / outcome store -------------------------------- */
export type PracticeOutcomeState =
  | 'OBSERVED' | 'NO_DATA' | 'NOT_CONNECTED' | 'GATED' | 'BLOCKED_BY_LADDER' | 'FAILED';
export interface PracticeOutcome {
  id: string;
  at: string;
  day: number;
  taskId: string;
  workspaceId: string;
  kind: PracticeTaskKind;
  rung: PracticeRung;
  principal: string;
  state: PracticeOutcomeState;
  evidence: string;
  source: string;
  unknowns: string[];
  accountingScope: 'PRACTICE_ONLY';
}
export interface PracticeSession {
  id: string;
  day: number;
  startedAt: string;
  endedAt: string | null;
  status: 'ACTIVE' | 'PAUSED' | 'INTERRUPTED' | 'COMPLETE';
  note: string;
}
export interface PracticeState {
  version: 1;
  status: 'NOT_STARTED' | 'ACTIVE' | 'PAUSED';
  currentDay: number;
  planStartedAt: string | null;
  sessions: PracticeSession[];
  outcomes: PracticeOutcome[];
  lessonTitles: string[];
}
export const emptyPracticeState = (): PracticeState => ({
  version: 1, status: 'NOT_STARTED', currentDay: 1, planStartedAt: null,
  sessions: [], outcomes: [], lessonTitles: [],
});
const MAX_OUTCOMES = 300;
const MAX_SESSIONS = 100;

export function loadPracticeState(): PracticeState {
  try {
    const raw = localStorage.getItem(PRACTICE_STORE_KEY);
    if (!raw) return emptyPracticeState();
    const p = JSON.parse(raw) as Partial<PracticeState>;
    if (!p || typeof p !== 'object') return emptyPracticeState();
    return {
      version: 1,
      status: p.status === 'ACTIVE' || p.status === 'PAUSED' ? p.status : 'NOT_STARTED',
      currentDay: Number.isFinite(p.currentDay) ? Math.min(7, Math.max(1, p.currentDay as number)) : 1,
      planStartedAt: typeof p.planStartedAt === 'string' ? p.planStartedAt : null,
      sessions: Array.isArray(p.sessions) ? p.sessions.filter((s) => s && typeof s.id === 'string') : [],
      outcomes: Array.isArray(p.outcomes)
        ? p.outcomes.filter((o) => o && typeof o.id === 'string' && o.accountingScope === 'PRACTICE_ONLY')
        : [],
      lessonTitles: Array.isArray(p.lessonTitles) ? p.lessonTitles.filter((t) => typeof t === 'string') : [],
    };
  } catch {
    return emptyPracticeState();
  }
}
export function savePracticeState(state: PracticeState): PracticeState {
  const trimmed: PracticeState = {
    ...state,
    sessions: state.sessions.slice(-MAX_SESSIONS),
    outcomes: state.outcomes.slice(-MAX_OUTCOMES),
    lessonTitles: state.lessonTitles.slice(-100),
  };
  try {
    localStorage.setItem(PRACTICE_STORE_KEY, JSON.stringify(trimmed));
  } catch {
    /* storage unavailable — practice stays in memory this page */
  }
  return trimmed;
}
/** Reload recovery (workbench pattern): a session recorded ACTIVE
 * with no live run in this page was interrupted by close/reload.
 * Mark it INTERRUPTED and pause the plan — practice never claims
 * to have kept running while the page was closed. */
export function recoverInterruptedPractice(state: PracticeState): { state: PracticeState; recovered: string[] } {
  const recovered: string[] = [];
  const sessions = state.sessions.map((s) => {
    if (s.status !== 'ACTIVE') return s;
    recovered.push(s.id);
    return { ...s, status: 'INTERRUPTED' as const, endedAt: s.endedAt ?? new Date().toISOString(),
      note: 'Page closed/reloaded during this session; practice did not continue. Resume deliberately.' };
  });
  if (!recovered.length) return { state, recovered };
  return { state: savePracticeState({ ...state, sessions, status: state.status === 'ACTIVE' ? 'PAUSED' : state.status }), recovered };
}
export function startPractice(state: PracticeState, day?: number): PracticeState {
  const d = Math.min(7, Math.max(1, day ?? state.currentDay));
  const now = new Date().toISOString();
  const session: PracticeSession = {
    id: `practice-session-${Date.now().toString(36)}`, day: d, startedAt: now,
    endedAt: null, status: 'ACTIVE',
    note: 'Page-open practice session. Closing the page stops practice.',
  };
  return savePracticeState({
    ...state, status: 'ACTIVE', currentDay: d,
    planStartedAt: state.planStartedAt ?? now,
    sessions: [...state.sessions, session],
  });
}
export function pausePractice(state: PracticeState): PracticeState {
  const now = new Date().toISOString();
  return savePracticeState({
    ...state, status: 'PAUSED',
    sessions: state.sessions.map((s) => s.status === 'ACTIVE'
      ? { ...s, status: 'PAUSED' as const, endedAt: now, note: 'Paused by owner. Recorded outcomes stand; nothing ran while paused.' } : s),
  });
}
export const resumePractice = (state: PracticeState): PracticeState => startPractice(state, state.currentDay);
export function advancePracticeDay(state: PracticeState): PracticeState {
  const next = Math.min(7, state.currentDay + 1);
  const now = new Date().toISOString();
  return savePracticeState({
    ...state, currentDay: next,
    sessions: state.sessions.map((s) => s.status === 'ACTIVE'
      ? { ...s, status: 'COMPLETE' as const, endedAt: now, note: `Day ${s.day} session closed by owner advancing the plan.` } : s),
    status: state.status === 'ACTIVE' ? 'PAUSED' : state.status,
  });
}
export function recordPracticeOutcome(state: PracticeState, outcome: PracticeOutcome): PracticeState {
  return savePracticeState({ ...state, outcomes: [...state.outcomes, outcome] });
}
export function addPracticeLesson(state: PracticeState, title: string, detail: string): PracticeState {
  const r = recordLesson({
    title, whatWentWrong: detail,
    fix: 'Keep practicing read-only; wire a governed source before claiming data.',
    source: 'DEX Practice session log (page-open, recorded outcome)',
    changedWhat: 'Practice curriculum / source-wiring agenda',
  });
  const t = r.lesson?.title ?? title;
  return savePracticeState({ ...state, lessonTitles: state.lessonTitles.includes(t) ? state.lessonTitles : [...state.lessonTitles, t] });
}

/* --- Running a task (real legs only) ------------------------- */
export interface PracticeDeps {
  radarSummary?: typeof moneyRadarSummary;
  quote?: typeof fetchSwapQuote;
  depth?: typeof fetchDexDepth;
  dryRun?: () => Promise<ExecutorRun>;
  opps?: () => unknown[];
}
function recordedOpportunities(): SimulatableOpportunity[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem('mti6_opportunities_v1') ?? '[]');
    if (!Array.isArray(raw)) return [];
    return raw.filter((o): o is SimulatableOpportunity => {
      if (!o || typeof o !== 'object') return false;
      const r = o as SimulatableOpportunity;
      return typeof r.id === 'string' && typeof r.title === 'string'
        && !!r.assetRef && !!r.networkRef && typeof r.majorActivityId === 'string';
    });
  } catch {
    return [];
  }
}
const outcome = (task: PracticeTask, state: PracticeOutcomeState, evidence: string, source: string, unknowns: string[] = []): PracticeOutcome => ({
  id: `practice-outcome-${task.id}-${Date.now().toString(36)}`,
  at: new Date().toISOString(), day: task.day, taskId: task.id,
  workspaceId: task.workspaceId, kind: task.kind, rung: task.rung,
  principal: task.principal, state, evidence, source, unknowns,
  accountingScope: 'PRACTICE_ONLY',
});

export async function runPracticeTask(task: PracticeTask, deps: PracticeDeps = {}): Promise<PracticeOutcome> {
  const mode = practiceModeFor(task.workspaceId);
  if (!mode) return outcome(task, 'FAILED', `Workspace ${task.workspaceId} is not in the registry — nothing invented.`, 'crypto-workspaces-data');
  if (rungIndex(task.rung) > rungIndex(mode.ladderTop))
    return outcome(task, 'BLOCKED_BY_LADDER',
      `${task.kind} needs ${task.rung} but ${mode.title} tops out at ${mode.ladderTop} (recorded). Refused — the refusal is the outcome.`,
      'workspace registry ladderTop');
  if (mode.gated)
    return outcome(task, 'GATED',
      `${mode.title} is an owner-gated seat (status ${mode.status}). Practice review only; no activity, feed or data invented to fill the seat.`,
      'workspace registry (gated seat)');
  if (mode.noFeed)
    return outcome(task, 'NOT_CONNECTED',
      `${mode.title}: NO CANONICAL FEED. No exchange data, prices or activity shown or recorded — a governed feed must be recorded in the registry first.`,
      'workspace registry (no canonical feed)', ['cex feed', 'cex prices']);
  const cov = WORKSPACE_COVERAGE[task.workspaceId];
  try {
    switch (task.kind) {
      case 'workspace-review':
        return outcome(task, 'OBSERVED',
          `${mode.title}: status ${mode.status}, ladderTop ${mode.ladderTop}, majors ${cov?.majors.length ?? 0} primary + ${cov?.secondaryMajors.length ?? 0} secondary, simulator template ${cov?.simulatorTemplate ?? 'NOT RECORDED'}, bot roles ${(cov?.botRoles ?? []).join('/') || 'NONE RECORDED'}. Execution DISABLED.`,
          'workspace registry + coverage record');
      case 'radar-review': {
        const s = (deps.radarSummary ?? moneyRadarSummary)();
        if (s.totalSignals === 0 && s.poolsTracked === 0)
          return outcome(task, 'NO_DATA',
            'Money Radar holds no recorded signals or tracked pools yet on this device (measured). Run a radar scan from Bot Operations to record real observations.',
            'money-radar local store', ['radar signals']);
        return outcome(task, 'OBSERVED',
          `Money Radar recorded: ${s.totalSignals} signal(s), ${s.poolsTracked} tracked pool(s), ${s.radarCandidates} candidate(s), ${s.dispatchedOpen} open dispatch(es)${s.lastScanAt ? `, last scan ${new Date(s.lastScanAt).toISOString()}` : ', no scan timestamp recorded'}. Signals are observations, never trades.`,
          'money-radar local store');
      }
      case 'quote-check': {
        const from = swappableBySymbol('USDC', 'base');
        const to = swappableBySymbol('WETH', 'base');
        if (!from || !to)
          return outcome(task, 'NOT_CONNECTED', 'Base USDC/WETH not in the swappable catalogue — no quote requested.', 'swap-desk token catalogue');
        const raw = rawFromHuman('10', from.decimals);
        if (!raw) return outcome(task, 'FAILED', 'Quote amount could not be encoded from recorded decimals.', 'swap-desk token catalogue');
        const obs = await (deps.quote ?? fetchSwapQuote)(from, to, raw, undefined, 'base');
        if (!obs.value)
          return outcome(task, 'NO_DATA',
            `Quote chain answered no value (status ${obs.status}). ${obs.note} Chain: ${obs.chain.join(' → ')}. No price invented.`,
            obs.source ?? 'keyless DEX quote chain', ['quote']);
        return outcome(task, 'OBSERVED',
          `Quote-only observation: 10 USDC → ${obs.value.toAmount} WETH on Base via ${obs.source ?? 'quote chain'}${obs.value.gasCostUsd != null ? `, gas estimate $${obs.value.gasCostUsd}` : ', gas UNKNOWN'}. A quote is not a trade; nothing was signed or sent.`,
          obs.source ?? 'keyless DEX quote chain', obs.value.gasCostUsd == null ? ['gas cost'] : []);
      }
      case 'route-compare': {
        const depth = cw6DepthFor(task.workspaceId);
        if (depth)
          return outcome(task, 'OBSERVED',
            `${mode.title} recorded legs: ${depth.legs.map((l) => `${l.title}=${l.state} (${l.source})`).join('; ')}. Checklist stops at prepare/simulate.`,
            'cw6-routing-derivatives recorded depth');
        const costs = cov?.costClasses ?? [];
        return outcome(task, costs.length ? 'OBSERVED' : 'NO_DATA',
          costs.length
            ? `${mode.title} recorded cost classes: ${costs.join(' · ')} — amounts UNKNOWN, never zero. No live route quote is wired for this workspace.`
            : `${mode.title}: no recorded cost classes or route legs — route comparison is NO_DATA, not zero.`,
          'workspace coverage record', ['route amounts', 'live route quote']);
      }
      case 'risk-profile': {
        const risks = cov?.riskDimensions ?? [];
        const costs = cov?.costClasses ?? [];
        if (!risks.length && !costs.length)
          return outcome(task, 'NO_DATA', `${mode.title}: no recorded risk dimensions or cost classes — profile is NO_DATA, never a score.`, 'workspace coverage record', ['risk dimensions', 'cost classes']);
        return outcome(task, 'OBSERVED',
          `${mode.title} risk dimensions (recorded codes): ${risks.join(' · ') || 'NONE'}; cost classes: ${costs.join(' · ') || 'NONE'}. Profiled by dimension — never one score; amounts UNKNOWN, never zero.`,
          'workspace coverage record', ['cost amounts', 'risk magnitudes']);
      }
      case 'simulator': {
        const majors = new Set([...(cov?.majors ?? []), ...(cov?.secondaryMajors ?? [])]);
        const opps = (deps.opps ? (deps.opps() as SimulatableOpportunity[]) : recordedOpportunities())
          .filter((o) => o && typeof o.majorActivityId === 'string');
        const match = opps.find((o) => majors.has(o.majorActivityId)) ?? (task.workspaceId === 'opportunities' ? opps[0] : undefined);
        if (!match)
          return outcome(task, 'NO_DATA',
            `No recorded opportunity matches ${mode.title}'s majors on this device — no simulation invented. Record/discover an opportunity first.`,
            'opportunity store (mti6_opportunities_v1)', ['opportunity record']);
        const sim = simulate(match, '', 'UNKNOWN');
        saveSimulations([sim, ...loadSimulations()]);
        return outcome(task, 'OBSERVED',
          `Simulation ${sim.id} recorded for "${match.title}" (SIMULATION_ONLY, NOT EXECUTED). Amount UNKNOWN (none recorded), prices UNKNOWN, every cost UNKNOWN — expected outcome UNKNOWN, never a profit figure.`,
          'simulator (src/simulator.ts)', sim.unknowns);
      }
      case 'd6-dry-run': {
        if (executorHalted())
          return outcome(task, 'NOT_CONNECTED', 'D6 executor kill switch is HALTED — dry-run evaluated nothing. Unhalt deliberately in the executor console to practice.', 'executor halt flag');
        const run = await (deps.dryRun ?? runDryRunCycle)();
        const would = run.decisions.filter((d) => d.decision === 'WOULD_TRADE').length;
        const skip = run.decisions.filter((d) => d.decision === 'WOULD_SKIP').length;
        return outcome(task, 'OBSERVED',
          `D6 dry-run ${run.id}: ${run.decisions.length} decision record(s) — ${would} WOULD_TRADE, ${skip} WOULD_SKIP, would-be volume $${run.wouldBeVolumeUsd}. Dry-run records only: nothing signed, sent, bought or sold; no profit claimed.`,
          'executor dry-run (src/executor.ts)');
      }
      case 'depth-check': {
        const kinds = practiceDepthKindsFor(task.workspaceId);
        if (!kinds.length)
          return outcome(task, 'NOT_CONNECTED',
            `${mode.title} has no DEX depth mount recorded — no depth leg is invented for it. Depth practice exists only where a governed mount exists (${PRACTICE_DEPTH_WORKSPACES.length} workspaces).`,
            'workspace live-panel mount map', ['dex depth mount']);
        const fetchDepth = deps.depth ?? fetchDexDepth;
        const legs = await Promise.all(kinds.map(async (kind) => ({ kind, obs: await fetchDepth(kind) })));
        const measured = legs.flatMap((l) => (l.obs.value ?? []).map((row) => ({ ...row, kind: l.kind })));
        const noDataRows = measured.filter((r) => r.value === 'NO_DATA' || r.value === 'UNREACHABLE');
        const answered = legs.filter((l) => l.obs.value && l.obs.value.length > 0);
        if (!answered.length)
          return outcome(task, 'NO_DATA',
            `DEX depth (${kinds.join(' + ')}) answered no rows for ${mode.title} (${legs.map((l) => `${l.kind}:${l.obs.status}`).join(', ')}). Nothing invented; UNKNOWN, never zero.`,
            'keyless DEX depth legs (fetchDexDepth)', kinds.map((k) => `dexdepth ${k}`));
        const preview = measured.slice(0, 4).map((r) => `${r.label}=${r.value}`).join('; ');
        return outcome(task, 'OBSERVED',
          `DEX depth evidence for ${mode.title}: ${measured.length} row(s) across ${answered.length}/${kinds.length} leg(s) (${kinds.join(' + ')}), ${noDataRows.length} NO_DATA/UNREACHABLE row(s) kept explicit. First rows: ${preview}. Observation only — not a trade, signal or recommendation; liquidity/reserve is source-reported, never a fill guarantee.`,
          answered.map((l) => l.obs.source ?? `dexdepth ${l.kind}`).join(' + '),
          noDataRows.map((r) => r.label));
      }
      case 'prepare-checklist': {
        const opps = recordedOpportunities();
        return outcome(task, 'OBSERVED',
          `Prepare checklist for ${mode.title}: ${opps.length} recorded opportunit${opps.length === 1 ? 'y' : 'ies'} on this device; verify identity anchors, fresh quote, cost/risk dimensions, then STOP — owner approval and Daniel's own wallet signature are outside practice. Nothing prepared for execution here.`,
          'opportunity store + practice law', ['fresh quote at decision time']);
      }
    }
  } catch (e) {
    return outcome(task, 'FAILED', `Practice run failed honestly: ${e instanceof Error ? e.message : String(e)}. No outcome invented.`, 'practice runtime');
  }
}

/** Run + record + lesson-on-gap, the one path the UI uses. */
export async function runAndRecordPracticeTask(
  state: PracticeState, task: PracticeTask, deps: PracticeDeps = {},
): Promise<{ state: PracticeState; outcome: PracticeOutcome }> {
  const o = await runPracticeTask(task, deps);
  let next = recordPracticeOutcome(state, o);
  if (o.state === 'NO_DATA' || o.state === 'NOT_CONNECTED' || o.state === 'FAILED')
    next = addPracticeLesson(next, `DEX Practice ${o.state}: ${task.workspaceId} ${task.kind}`, o.evidence);
  return { state: next, outcome: o };
}

export function practiceSummary(state: PracticeState): {
  status: PracticeState['status']; currentDay: number;
  sessions: number; outcomes: number;
  byState: Record<PracticeOutcomeState, number>;
  workspacesPracticed: number; workspacesTotal: number;
  principalsActive: string[]; lessons: number;
} {
  const byState: Record<PracticeOutcomeState, number> = {
    OBSERVED: 0, NO_DATA: 0, NOT_CONNECTED: 0, GATED: 0, BLOCKED_BY_LADDER: 0, FAILED: 0,
  };
  for (const o of state.outcomes) byState[o.state] += 1;
  return {
    status: state.status, currentDay: state.currentDay,
    sessions: state.sessions.length, outcomes: state.outcomes.length, byState,
    workspacesPracticed: new Set(state.outcomes.map((o) => o.workspaceId)).size,
    workspacesTotal: CRYPTO_WORKSPACES.length,
    principalsActive: [...new Set(state.outcomes.map((o) => o.principal))],
    lessons: state.lessonTitles.length,
  };
}

/* --- Practice evidence ledger --------------------------------
 * Measured counts from THIS device's recorded outcomes only,
 * per canonical principal (all 12 always listed, zero outcomes
 * is a measured count of records, not a capability claim).
 * Deliberately NO score, winrate, ranking or return figure:
 * OBSERVED vs NO_DATA is evidence about sources, not bot skill,
 * and principals are never ordered by it. */
export interface PrincipalPracticeEvidence {
  principal: string;
  outcomes: number;
  byState: Record<PracticeOutcomeState, number>;
  kinds: PracticeTaskKind[];
  workspaces: string[];
  depthOutcomes: number;
  lastOutcomeAt: string | null;
}
export interface PracticeEvidenceLedger {
  principals: PrincipalPracticeEvidence[];
  totalOutcomes: number;
  depthOutcomes: number;
  depthWorkspacesPracticed: number;
  depthWorkspacesTotal: number;
  /** Unknown label -> recorded count, most-recorded first. */
  unknownTally: { unknown: string; count: number }[];
  execution: 'DISABLED';
  note: string;
}
export function practiceEvidenceLedger(state: PracticeState): PracticeEvidenceLedger {
  const principals = TRIBE_PRINCIPALS.map((p) => {
    const mine = state.outcomes.filter((o) => o.principal === p.displayName);
    const byState: Record<PracticeOutcomeState, number> = {
      OBSERVED: 0, NO_DATA: 0, NOT_CONNECTED: 0, GATED: 0, BLOCKED_BY_LADDER: 0, FAILED: 0,
    };
    for (const o of mine) byState[o.state] += 1;
    return {
      principal: p.displayName,
      outcomes: mine.length,
      byState,
      kinds: [...new Set(mine.map((o) => o.kind))],
      workspaces: [...new Set(mine.map((o) => o.workspaceId))],
      depthOutcomes: mine.filter((o) => o.kind === 'depth-check').length,
      lastOutcomeAt: mine.length ? mine.map((o) => o.at).sort()[mine.length - 1] ?? null : null,
    };
  });
  const tally = new Map<string, number>();
  for (const o of state.outcomes) for (const u of o.unknowns) tally.set(u, (tally.get(u) ?? 0) + 1);
  const depth = state.outcomes.filter((o) => o.kind === 'depth-check');
  return {
    principals,
    totalOutcomes: state.outcomes.length,
    depthOutcomes: depth.length,
    depthWorkspacesPracticed: new Set(depth.map((o) => o.workspaceId)).size,
    depthWorkspacesTotal: PRACTICE_DEPTH_WORKSPACES.length,
    unknownTally: [...tally.entries()]
      .map(([unknown, count]) => ({ unknown, count }))
      .sort((a, b) => b.count - a.count || a.unknown.localeCompare(b.unknown)),
    execution: 'DISABLED',
    note: 'Counts of recorded practice outcomes only — no score, winrate, ranking or return is derived; NO_DATA is evidence about a source, not a bot grade.',
  };
}

/* --- Curriculum progress / exit evidence ----------------------
 * Measured against the SCHEDULED task list for each day
 * (buildPracticeTasks): a scheduled task counts as recorded
 * only when an outcome carries its exact taskId, so repeat runs
 * of one task never inflate coverage and hand-built/unknown
 * taskIds never count toward a day. Recording every scheduled
 * task is ALL_SCHEDULED_TASKS_RECORDED — deliberately not
 * "passed": a NO_DATA/NOT_CONNECTED outcome is recorded
 * evidence about a source, and the day's exit criteria text
 * still governs what Daniel concludes from it. Advancing a day
 * stays the owner's call; this only shows what is unrecorded. */
export interface PracticeDayProgress {
  day: number;
  title: string;
  scheduledTasks: number;
  recordedTasks: number;
  remainingTasks: PracticeTask[];
  /** All outcomes stamped with this day, repeats included. */
  outcomesRecorded: number;
  byState: Record<PracticeOutcomeState, number>;
  workspacesScheduled: number;
  workspacesWithOutcome: number;
  kindsScheduled: PracticeTaskKind[];
  kindsRecorded: PracticeTaskKind[];
  principalsWithRemaining: string[];
  exitState: 'NOT_STARTED' | 'IN_PROGRESS' | 'ALL_SCHEDULED_TASKS_RECORDED';
  nextRemainingTask: PracticeTask | null;
  execution: 'DISABLED';
}
export function practiceDayProgress(state: PracticeState, day: number): PracticeDayProgress | null {
  const d = PRACTICE_CURRICULUM.find((x) => x.day === day);
  if (!d) return null;
  const scheduled = buildPracticeTasks(day);
  const dayOutcomes = state.outcomes.filter((o) => o.day === day);
  const recordedIds = new Set(dayOutcomes.map((o) => o.taskId));
  const remainingTasks = scheduled.filter((t) => !recordedIds.has(t.id));
  const byState: Record<PracticeOutcomeState, number> = {
    OBSERVED: 0, NO_DATA: 0, NOT_CONNECTED: 0, GATED: 0, BLOCKED_BY_LADDER: 0, FAILED: 0,
  };
  for (const o of dayOutcomes) byState[o.state] += 1;
  const scheduledWs = new Set(scheduled.map((t) => t.workspaceId));
  const kindsRecorded = [...new Set(scheduled.filter((t) => recordedIds.has(t.id)).map((t) => t.kind))];
  return {
    day, title: d.title,
    scheduledTasks: scheduled.length,
    recordedTasks: scheduled.length - remainingTasks.length,
    remainingTasks,
    outcomesRecorded: dayOutcomes.length,
    byState,
    workspacesScheduled: scheduledWs.size,
    workspacesWithOutcome: new Set(dayOutcomes.filter((o) => scheduledWs.has(o.workspaceId)).map((o) => o.workspaceId)).size,
    kindsScheduled: [...new Set(scheduled.map((t) => t.kind))],
    kindsRecorded,
    principalsWithRemaining: [...new Set(remainingTasks.map((t) => t.principal))],
    exitState: remainingTasks.length === 0
      ? 'ALL_SCHEDULED_TASKS_RECORDED'
      : dayOutcomes.length === 0 ? 'NOT_STARTED' : 'IN_PROGRESS',
    nextRemainingTask: remainingTasks[0] ?? null,
    execution: 'DISABLED',
  };
}
export function practiceCurriculumProgress(state: PracticeState): {
  days: PracticeDayProgress[];
  currentDay: PracticeDayProgress | null;
  scheduledTasks: number;
  recordedTasks: number;
  remainingTasks: number;
  note: string;
  execution: 'DISABLED';
} {
  const days = PRACTICE_CURRICULUM
    .map((d) => practiceDayProgress(state, d.day))
    .filter((x): x is PracticeDayProgress => x !== null);
  const scheduledTasks = days.reduce((a, x) => a + x.scheduledTasks, 0);
  const recordedTasks = days.reduce((a, x) => a + x.recordedTasks, 0);
  return {
    days,
    currentDay: days.find((x) => x.day === state.currentDay) ?? null,
    scheduledTasks, recordedTasks,
    remainingTasks: scheduledTasks - recordedTasks,
    note: 'Distinct scheduled tasks with a recorded outcome, per day. Repeat runs do not inflate coverage; NO_DATA recorded is evidence about a source, not a pass. No score, winrate or ranking.',
    execution: 'DISABLED',
  };
}

/** Honesty self-check (cw6 pattern): returns violations, [] = clean. */
export function practiceHonestyViolations(): string[] {
  const v: string[] = [];
  const modes = allPracticeModes();
  if (modes.length !== 58) v.push(`expected 58 workspaces, got ${modes.length}`);
  for (const m of modes) {
    if ((m.allowedRungs as string[]).includes('EXECUTE')) v.push(`${m.workspaceId} allows EXECUTE`);
    if (m.gated && m.feedState !== 'OWNER_GATED') v.push(`${m.workspaceId} gated but feedState ${m.feedState}`);
    if (m.noFeed && m.feedState !== 'NO_CANONICAL_FEED') v.push(`${m.workspaceId} no-feed but feedState ${m.feedState}`);
    for (const k of m.allowedKinds)
      if (rungIndex(TASK_RUNG[k]) > rungIndex(m.ladderTop)) v.push(`${m.workspaceId} kind ${k} above ladderTop`);
  }
  const covered = new Set(PRACTICE_CURRICULUM.filter((d) => d.day <= 5).flatMap((d) => d.workspaceIds));
  for (const w of CRYPTO_WORKSPACES) if (!covered.has(w.id)) v.push(`${w.id} missing from Days 1–5`);
  for (const id of PRACTICE_DEPTH_WORKSPACES) {
    const m = practiceModeFor(id);
    if (!m) v.push(`depth workspace ${id} not in registry`);
    else if (m.gated || m.noFeed) v.push(`depth mount on gated/no-feed ${id}`);
  }
  for (let day = 1; day <= 7; day++)
    for (const t of buildPracticeTasks(day))
      if (t.kind === 'depth-check' && practiceDepthKindsFor(t.workspaceId).length === 0)
        v.push(`day ${day} depth-check scheduled without mount: ${t.workspaceId}`);
  const text = JSON.stringify(PRACTICE_CURRICULUM) + PRACTICE_LAW;
  if (/guaranteed|profit of \$|APY of \d/i.test(text)) v.push('curriculum makes a return claim');
  return v;
}
