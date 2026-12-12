/* Gamified Crypto Command progress (2026-12-12, package 2).
 *
 * XP / levels / mastery / missions / achievements derive ONLY
 * from recorded progress:
 *  - panel visits/discovery recorded by recordWorkspaceVisit
 *    (localStorage mti6_crypto_progress_v1, this device)
 *  - DEX Practice outcomes recorded in mti6_dex_practice_v1
 *  - server bot tick count ONLY when the caller passes a measured
 *    bots.serverStatus tickCount (never assumed)
 * No recorded progress = Level 1, 0 XP, nothing discovered.
 * No confidence %, no risk grade/score, no winrate/APY/profit
 * figure anywhere in this module. XP is a progress marker for
 * recorded work, never earnings. */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { CRYPTO_CATEGORIES } from './crypto-categories';
import { loadPracticeState, type PracticeOutcome } from './dex-practice';

export const PROGRESS_STORE_KEY = 'mti6_crypto_progress_v1';
export const XP_PER_DISCOVERY = 10;
export const XP_PER_PRACTICE_OUTCOME = 15;
export const XP_PER_SERVER_TICK = 5;

export interface VisitRecord { count: number; firstAt: string; lastAt: string }
export interface ProgressState { version: 1; visits: Record<string, VisitRecord> }

export const emptyProgress = (): ProgressState => ({ version: 1, visits: {} });

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(PROGRESS_STORE_KEY);
    if (!raw) return emptyProgress();
    const p = JSON.parse(raw) as Partial<ProgressState>;
    if (!p || typeof p !== 'object' || !p.visits || typeof p.visits !== 'object') return emptyProgress();
    const visits: Record<string, VisitRecord> = {};
    for (const [id, v] of Object.entries(p.visits)) {
      if (v && typeof v === 'object' && Number.isFinite((v as VisitRecord).count))
        visits[id] = v as VisitRecord;
    }
    return { version: 1, visits };
  } catch {
    return emptyProgress();
  }
}

export function recordWorkspaceVisit(id: string, now = new Date()): ProgressState {
  const state = loadProgress();
  if (!CRYPTO_WORKSPACES.some((w) => w.id === id)) return state;
  const at = now.toISOString();
  const prev = state.visits[id];
  state.visits[id] = prev
    ? { count: prev.count + 1, firstAt: prev.firstAt, lastAt: at }
    : { count: 1, firstAt: at, lastAt: at };
  try { localStorage.setItem(PROGRESS_STORE_KEY, JSON.stringify(state)); } catch { /* in-memory only */ }
  return state;
}

export type Mastery = 'UNDISCOVERED' | 'DISCOVERED' | 'PRACTICED' | 'SEASONED';

export interface WorkspaceProgress {
  workspaceId: string; visits: number; practiceOutcomes: number; mastery: Mastery;
}
export interface Mission { id: string; label: string; done: boolean; progress: string }
export interface Achievement { id: string; label: string; earned: boolean; evidence: string }

export interface CommandProgress {
  xp: number; level: number; xpIntoLevel: number; xpForNextLevel: number;
  discovered: number; total: number; practiceOutcomes: number;
  serverTicks: number | null;
  perWorkspace: Record<string, WorkspaceProgress>;
  missions: Mission[]; achievements: Achievement[];
}

/** Level curve: level L needs 100*(L-1) cumulative XP beyond L1
 *  thresholds 0/100/250/450/700/1000... (step grows by 50). */
export function levelForXp(xp: number): { level: number; xpIntoLevel: number; xpForNextLevel: number } {
  let level = 1; let floor = 0; let step = 100;
  while (xp >= floor + step) { floor += step; step += 50; level += 1; }
  return { level, xpIntoLevel: xp - floor, xpForNextLevel: step };
}

export function computeProgress(args: {
  visits: Record<string, VisitRecord>;
  outcomes: PracticeOutcome[];
  serverTickCount?: number | null;
}): CommandProgress {
  const discoveredIds = Object.keys(args.visits)
    .filter((id) => CRYPTO_WORKSPACES.some((w) => w.id === id));
  const outcomesByWs = new Map<string, PracticeOutcome[]>();
  for (const o of args.outcomes) {
    if (!CRYPTO_WORKSPACES.some((w) => w.id === o.workspaceId)) continue;
    outcomesByWs.set(o.workspaceId, [...(outcomesByWs.get(o.workspaceId) ?? []), o]);
  }
  const practiceOutcomes = [...outcomesByWs.values()].reduce((n, a) => n + a.length, 0);
  const serverTicks = typeof args.serverTickCount === 'number' && Number.isFinite(args.serverTickCount)
    ? Math.max(0, Math.floor(args.serverTickCount)) : null;
  const xp = discoveredIds.length * XP_PER_DISCOVERY
    + practiceOutcomes * XP_PER_PRACTICE_OUTCOME
    + (serverTicks ?? 0) * XP_PER_SERVER_TICK;

  const perWorkspace: Record<string, WorkspaceProgress> = {};
  for (const w of CRYPTO_WORKSPACES) {
    const visits = args.visits[w.id]?.count ?? 0;
    const outs = outcomesByWs.get(w.id) ?? [];
    const kinds = new Set(outs.map((o) => o.kind)).size;
    const mastery: Mastery = outs.length >= 3 || kinds >= 2 ? 'SEASONED'
      : outs.length >= 1 ? 'PRACTICED'
      : visits >= 1 ? 'DISCOVERED' : 'UNDISCOVERED';
    perWorkspace[w.id] = { workspaceId: w.id, visits, practiceOutcomes: outs.length, mastery };
  }

  const practicedWs = Object.values(perWorkspace).filter((p) => p.practiceOutcomes > 0).length;
  const categoriesTouched = CRYPTO_CATEGORIES.filter((c) =>
    c.workspaceIds.some((id) => perWorkspace[id].mastery !== 'UNDISCOVERED')).length;
  const missions: Mission[] = [
    { id: 'discover-10', label: 'Discover 10 of 58 workspaces', done: discoveredIds.length >= 10, progress: `${discoveredIds.length}/10 recorded visits` },
    { id: 'discover-29', label: 'Discover half the Crypto World (29/58)', done: discoveredIds.length >= 29, progress: `${discoveredIds.length}/29 recorded visits` },
    { id: 'discover-58', label: 'Discover all 58 workspaces', done: discoveredIds.length >= 58, progress: `${discoveredIds.length}/58 recorded visits` },
    { id: 'practice-5', label: 'Record DEX Practice outcomes in 5 workspaces', done: practicedWs >= 5, progress: `${practicedWs}/5 workspaces practiced` },
    { id: 'categories-8', label: 'Touch all 8 master categories', done: categoriesTouched >= 8, progress: `${categoriesTouched}/8 categories touched` },
  ];
  const achievements: Achievement[] = [
    { id: 'first-discovery', label: 'First Discovery', earned: discoveredIds.length >= 1, evidence: `${discoveredIds.length} workspace(s) visited on this device` },
    { id: 'first-practice', label: 'First Practice Record', earned: practiceOutcomes >= 1, evidence: `${practiceOutcomes} recorded practice outcome(s)` },
    { id: 'seasoned-one', label: 'Seasoned in One Workspace', earned: Object.values(perWorkspace).some((p) => p.mastery === 'SEASONED'), evidence: '3+ outcomes or 2+ practice kinds in one workspace' },
    { id: 'half-world', label: 'Half the World Mapped', earned: discoveredIds.length >= 29, evidence: `${discoveredIds.length}/58 discovered` },
    { id: 'full-world', label: 'Full 58 Mapped', earned: discoveredIds.length >= 58, evidence: `${discoveredIds.length}/58 discovered` },
  ];
  return {
    xp, ...levelForXp(xp),
    discovered: discoveredIds.length, total: CRYPTO_WORKSPACES.length,
    practiceOutcomes, serverTicks, perWorkspace, missions, achievements,
  };
}

/** Live read: recorded visits + recorded practice outcomes.
 *  Server ticks are UNKNOWN here (null) until a measured
 *  bots.serverStatus read is passed by the caller. */
export function loadCommandProgress(serverTickCount?: number | null): CommandProgress {
  return computeProgress({
    visits: loadProgress().visits,
    outcomes: loadPracticeState().outcomes,
    serverTickCount: serverTickCount ?? null,
  });
}

/* Trading Command template — qualitative evidence only.
 * Sections are filled from recorded practice evidence lines the
 * caller supplies; empty evidence reads NO_DATA. There is no
 * score, grade, percentage, direction call, or return figure. */
export interface TradingCommandBrief {
  title: string;
  evidence: string[];
  unknowns: string[];
  nextChecks: string[];
  law: string;
}
export function buildTradingCommandBrief(evidence: string[], unknowns: string[]): TradingCommandBrief {
  return {
    title: 'Trading Command — evidence brief (qualitative only)',
    evidence: evidence.length ? evidence : ['NO_DATA — no recorded practice/observation evidence yet. Run DEX Practice or open a live panel first.'],
    unknowns: unknowns.length ? unknowns : ['UNKNOWN — costs, freshness and identity anchors must be checked per candidate; UNKNOWN is never zero.'],
    nextChecks: [
      'Verify identity anchors against an authoritative source before trusting any candidate.',
      'Take a fresh quote observation (quote-only) at decision time; stale quotes prove nothing.',
      'Profile cost and risk by recorded dimension — never one score.',
      'STOP at PREPARED: Daniel approves and signs in his own wallet; bots never execute.',
    ],
    law: 'No direction call, no score, no grade, no promised return. Evidence lines above are recorded observations only.',
  };
}

export function progressHonestyViolations(): string[] {
  const bad: string[] = [];
  const zero = computeProgress({ visits: {}, outcomes: [] });
  if (zero.xp !== 0 || zero.level !== 1 || zero.discovered !== 0) bad.push('zero-progress-not-zero');
  if (zero.missions.some((m) => m.done) || zero.achievements.some((a) => a.earned)) bad.push('zero-progress-earned');
  const brief = buildTradingCommandBrief([], []);
  const text = JSON.stringify([zero.missions, zero.achievements, brief]);
  if (/confidence\s*\d|win ?rate|risk grade|risk score|\bbullish\b|\bbearish\b|guaranteed/i.test(text))
    bad.push('forbidden-claim');
  return bad;
}
