/* Research Workforce (owner Dec 25 21:07 EST): bots always in
 * research mode finding opportunities, added cleanly. Honest
 * heartbeats: WORKERS ACTIVE = fresh heartbeat only (60s), else
 * NOT_CONNECTED — scheduled sweeps named, never fake 24/7 claims.
 * Daily sweep cron: mti6-research-workforce-daily ~09:48 EST. */
import { ASSET_UNIVERSE } from './asset-universe-data';
export const RESEARCH_CRON = 'mti6-research-workforce-daily ~09:48 EST';
export const RESEARCH_FLOW = ['DISCOVERED','REVIEW','VERIFIED','CLEAN_ADD','OWNER_RULING'] as const;
export interface ResearchDept { id: string; title: string; assignment: string; heartbeat: 'NOT_CONNECTED'; queue: string }
export const RESEARCH_DEPARTMENTS: ResearchDept[] = ASSET_UNIVERSE.map((r) => ({
  id: r.id, title: `${r.title} Research`,
  assignment: `Sweep lawful sources for ${r.title} opportunities; DISCOVERED → review → clean add; risk flags; NO_DATA honest`,
  heartbeat: 'NOT_CONNECTED',
  queue: 'empty until sweep runs',
}));
export const RESEARCH_RULES = [
  'Always research mode: scheduled sweeps + on-tap research, workers assigned per category department.',
  'WORKERS ACTIVE counts fresh heartbeats only (60s); no heartbeat = NOT_CONNECTED, never invented.',
  'Opportunities enter DISCOVERED, reviewed, verified, then clean-added; owner ruling for anything real-money.',
  'Scams flagged AVOID; no sign-ups, no installs, no execution. CAN_EXECUTE=false.',
  `Daily sweep: ${RESEARCH_CRON} (parent cron), report only new legitimate candidates or warnings.`,
];
export function researchProblems(): string[] {
  const p: string[] = [];
  if (RESEARCH_DEPARTMENTS.length !== ASSET_UNIVERSE.length) p.push('dept per category');
  if (RESEARCH_DEPARTMENTS.some((d) => d.heartbeat !== 'NOT_CONNECTED')) p.push('heartbeat honesty');
  return p;
}
