/* Paper Standings (owner Dec 19): bots follow owner direction, PAPER
   money only. Shows what each bot is doing + which team is winning.
   No real earning/execution. P&L is NO_DATA until paper results are
   recorded — never invented, never $0 for missing. */
import { TRIBES, ARENA_ACTIVITIES } from './tribe-arena';
export const PAPER_CAN_EXECUTE = false;
export const PAPER_KEY = 'mti6_paper_standings_v2';
export const PAPER_REFEREE='STAR';
export const PAPER_START_USD=60;
export const PAPER_GOAL_USD=2000;
export const PAPER_TEAMS=TRIBES.filter((t)=>t!=='STAR');
export interface PaperBot {
  name: string; task: string; activity: string;
  paperPnlUsd: number | null; // null = NO_DATA
  distinct: number; // distinct activities researched /60
  records: number; updatedAt: string | null;
}
export interface PaperState { bots: PaperBot[]; commands: string[] }
export function defaultPaperState(): PaperState {
  return {
    bots: PAPER_TEAMS.map((name, i) => ({
      name,
      task: 'Paper research — $60 toward $2,000',
      activity: ARENA_ACTIVITIES[i % ARENA_ACTIVITIES.length].name,
      paperPnlUsd: null, distinct: 0, records: 0, updatedAt: null,
    })),
    commands: [],
  };
}
export function parsePaperState(raw: string | null): PaperState {
  const d = defaultPaperState();
  if (!raw) return d;
  try {
    const p = JSON.parse(raw);
    if (!Array.isArray(p?.bots)) return d;
    for (const b of d.bots) {
      const s = p.bots.find((x: any) => x?.name === b.name);
      if (!s) continue;
      if (typeof s.task === 'string') b.task = s.task.slice(0, 120);
      if (typeof s.activity === 'string') b.activity = s.activity.slice(0, 80);
      b.paperPnlUsd = typeof s.paperPnlUsd === 'number' && Number.isFinite(s.paperPnlUsd) ? s.paperPnlUsd : null;
      b.distinct = Math.max(0, Math.min(60, Number(s.distinct) || 0));
      b.records = Math.max(0, Number(s.records) || 0);
      b.updatedAt = typeof s.updatedAt === 'string' ? s.updatedAt : null;
    }
    d.commands = Array.isArray(p.commands) ? p.commands.filter((c: any) => typeof c === 'string').slice(-20) : [];
    return d;
  } catch { return d; }
}
/** Rank: recorded paper P&L first, then distinct coverage. Bots with
 *  NO_DATA P&L never outrank recorded results; all-NO_DATA = no winner. */
export function standings(state: PaperState): PaperBot[] {
  return [...state.bots].sort((a, b) =>
    (b.paperPnlUsd ?? -Infinity) - (a.paperPnlUsd ?? -Infinity) ||
    b.distinct - a.distinct || b.records - a.records);
}
export function winningTeam(state: PaperState): string {
  const s = standings(state);
  if (!s.length || s[0].paperPnlUsd === null) return 'NO_WINNER_YET';
  const tied = s.filter((b) => b.paperPnlUsd === s[0].paperPnlUsd && b.distinct === s[0].distinct);
  return tied.length > 1 ? `TIED: ${tied.map((b) => b.name).join(', ')}` : s[0].name;
}
/** Owner command: recorded + assigned PREPARE_ONLY. Never executes. */
export function ownerCommand(state: PaperState, text: string): PaperState {
  const cmd = text.trim().slice(0, 200);
  if (!cmd) return state;
  const target = PAPER_TEAMS.find((t) => cmd.toUpperCase().includes(t)) ?? PAPER_TEAMS[0];
  return {
    commands: [...state.commands, cmd].slice(-20),
    bots: state.bots.map((b) => b.name === target
      ? { ...b, task: `Owner direction (PREPARE_ONLY): ${cmd}`, updatedAt: new Date().toISOString() } : b),
  };
}
export function validatePaper(): string[] {
  const e: string[] = [];
  if (PAPER_CAN_EXECUTE !== false) e.push('CAN_EXECUTE');
  const d = defaultPaperState();
  if (d.bots.length !== 12) e.push('roster');
  if (d.bots.some((b) => b.paperPnlUsd !== null)) e.push('invented pnl');
  if (winningTeam(d) !== 'NO_WINNER_YET') e.push('fake winner');
  return e;
}
