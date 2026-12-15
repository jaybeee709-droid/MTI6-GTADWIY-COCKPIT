/* Mission Control — Goals & Milestones + Sovereign Campus Program
 * (Daniel, Dec 13 2026; Track B UI).
 *
 * SEAM FOR INTEGRATOR — PARTIALLY SWAPPED onto Track A (Dec 14 2026,
 * lane/mission-seam, base 59e9ac8). Track A's contract HAS landed
 * (packages/knowledge-data/src/mission-control.ts via the
 * src/mission-control.ts shim). Swapped to single-source from it:
 * CANONICAL_TRIBE, CAMPUS_TRIGGER_USD (SOVEREIGN_CAMPUS_THRESHOLD_USD),
 * COUNTS_LINE (composed from CRYPTO_COUNTS_PRESERVED), and
 * campusUnlocked (delegates to evaluateSovereignCampusTrigger).
 *
 * What remains UI-LOCAL, and exactly why a full swap is not safe yet:
 * 1. Status vocabulary differs — B: LOCKED/PLANNED/ACTIVE/BLOCKED/
 *    COMPLETE; A canonical ten: LOCKED/AVAILABLE/RESEARCHING/
 *    PLANNING/READY/ACTIVE/WAITING/BLOCKED/COMPLETED/ARCHIVED, with
 *    no aliases for PLANNED or COMPLETE. Remapping is a doctrine
 *    decision, not a mechanical rename.
 * 2. Category vocabulary differs — B display strings ('Wealth',
 *    'Sovereign Campus', 'Food & Fish') vs A canonical-20
 *    ('Financial', 'Dream Projects', 'Aquaculture', ...). Several B
 *    categories have no exact A counterpart.
 * 3. Record shape differs — B MissionGoal (9 fields, assignedTo may
 *    be 'UNASSIGNED') vs A Mission (27 fields; assignedBot must be
 *    STAR or a canonical Tribe principal, never UNASSIGNED/Angel).
 * 4. Wealth model — RESOLVED by 4A (Dec 15 2026): snapshot stores
 *    WealthRecord directly; adapter assertion + fabricated
 *    provenance deleted; UNVERIFIED wealth can exist and stays
 *    locked (Anti-Fake-Win).
 * 5. Progress doctrine conflict — B progress % from recorded tasks
 *    vs A qualitative ProgressBand ("never a percentage"). Needs an
 *    owner/coordinator ruling before either side changes.
 * The UI test (scripts/mission-control-ui-test.mjs, 26 checks) pins
 * this module's surface; a full swap must migrate that test in the
 * same change, with the rulings above recorded first.
 * The UI reads only recorded state through MissionControlSnapshot;
 * today every wealth/income field is UNKNOWN (null), never $0.
 *
 * Laws: UNKNOWN never zero · no 0–100 scores (qualitative bands;
 * progress % only from recorded task completion, else UNKNOWN) ·
 * no fake wealth/properties/prices · bots never spend, sign, or
 * complete a mission without Daniel · STAR is he/him. */
import {
  CRYPTO_COUNTS_PRESERVED,
  SOVEREIGN_CAMPUS_THRESHOLD_USD,
  evaluateSovereignCampusTrigger,
  type WealthRecord,
} from './mission-control';
export type { WealthRecord } from './mission-control';
export { CANONICAL_TRIBE } from './mission-control';

/* 4A wealth record rule (owner prep, Dec 15 2026): snapshot stores
 * Track A WealthRecord directly — truthState + provenance are part
 * of the record, never asserted/fabricated by an adapter. */
export type RecordedMoney = WealthRecord | null;

export type MissionStatus = 'LOCKED' | 'PLANNED' | 'ACTIVE' | 'BLOCKED' | 'COMPLETE';
export type MissionCategory =
  | 'Wealth' | 'Sovereign Campus' | 'Manufacturing' | 'Food & Fish'
  | 'Robotics' | 'Vehicles' | 'Platform' | 'Knowledge';

export interface MissionGoal {
  id: string;
  title: string;
  category: MissionCategory;
  status: MissionStatus;
  /** Recorded task completion only; null = UNKNOWN, never 0%. */
  tasksRecorded: number | null;
  tasksComplete: number | null;
  unlockCondition: string;
  assignedTo: string; // 'STAR' | canonical Tribe name | 'UNASSIGNED'
  provenance: string;
}

export interface MissionControlSnapshot {
  netWorth: RecordedMoney;
  liquidCapital: RecordedMoney;
  platformValue: RecordedMoney;
  monthlyIncome: RecordedMoney;
  passiveIncome: RecordedMoney;
  verifiedWealthForCampus: RecordedMoney;
}

/** Nothing is recorded yet — every field UNKNOWN, honestly. */
export const EMPTY_SNAPSHOT: MissionControlSnapshot = {
  netWorth: null, liquidCapital: null, platformValue: null,
  monthlyIncome: null, passiveIncome: null, verifiedWealthForCampus: null,
};

export const HEADER_FIELDS = [
  'Net Worth', 'Liquid Capital', 'MTI6 Platform Value', 'Monthly Income',
  'Passive Income', 'Mission Completion', 'Active Missions', 'Upcoming Unlocks',
  'Recommended Actions', 'STAR Recommendations', 'Bot Alerts', 'Opportunities',
  'Recent Discoveries', 'Risk Alerts',
] as const;

/** Progress % ONLY from recorded tasks; otherwise null = UNKNOWN. */
export function missionProgressPercent(g: MissionGoal): number | null {
  if (g.tasksRecorded === null || g.tasksComplete === null || g.tasksRecorded <= 0) return null;
  return Math.round((g.tasksComplete / g.tasksRecorded) * 100);
}

export function progressLabel(g: MissionGoal): string {
  const p = missionProgressPercent(g);
  return p === null ? 'UNKNOWN' : `${p}% of recorded tasks`;
}

/* ---- Sovereign Campus Program ---- */
/** Single-sourced from Track A contract (SOVEREIGN_CAMPUS_THRESHOLD_USD). */
export const CAMPUS_TRIGGER_USD = SOVEREIGN_CAMPUS_THRESHOLD_USD;

/** LOCKED until VERIFIED recorded wealth reaches the trigger.
 *  4A: direct evaluateSovereignCampusTrigger call on the stored
 *  WealthRecord — no adapter, no asserted VERIFIED, no fabricated
 *  provenance. UNVERIFIED/incomplete records stay locked. */
export function campusUnlocked(wealth: WealthRecord | null): boolean {
  return evaluateSovereignCampusTrigger(wealth).state === 'UNLOCKED';
}

/** Provenance required: a wealth record without source, provenance,
 *  recordedAt, or an honest truthState is refused, never repaired. */
export function validateWealthRecord(w: WealthRecord | null): string[] {
  if (w === null) return [];
  const errs: string[] = [];
  if (!w.source.trim()) errs.push('source required');
  if (!w.provenance.trim()) errs.push('provenance required');
  if (!w.recordedAt.trim()) errs.push('recordedAt required');
  if (w.truthState === 'VERIFIED' && w.amountUsd === 'UNKNOWN')
    errs.push('VERIFIED requires a recorded amount');
  if (typeof w.amountUsd === 'number' && w.amountUsd < 0)
    errs.push('amountUsd cannot be negative');
  return errs;
}

/** Honest wealth label: UNKNOWN never $0; UNVERIFIED labelled,
 *  never presented as verified. */
export function wealthLabel(w: WealthRecord | null): string {
  if (!w || w.amountUsd === 'UNKNOWN' || w.truthState === 'UNKNOWN')
    return 'UNKNOWN';
  const amt = `$${w.amountUsd.toLocaleString('en-US')}`;
  return w.truthState === 'VERIFIED' ? `${amt} · VERIFIED` : `${amt} · UNVERIFIED`;
}

export const CAMPUS_REGIONS = [
  { tier: 'PRIMARY', state: 'Florida', places: ['Ocala', 'Dunnellon', 'Crystal River', 'Inverness', 'High Springs', 'Rainbow Springs'] },
  { tier: 'SECONDARY', state: 'Texas', places: ['New Braunfels', 'San Marcos', 'Wimberley', 'Boerne', 'Kerrville', 'Fredericksburg'] },
] as const;

export const LAND_REQUIREMENTS = [
  '20 acres minimum · 50 preferred · 100+ ideal',
  'Spring or well water on site',
  'Reliable internet available',
  'Low-crime area',
  'Manufacturing-friendly zoning path',
  'Agriculture-friendly',
  'Fish / aquaculture friendly',
  'Expandable — room to grow the campus',
  'Roads with truck access',
  'Emergency vehicle access',
  'Warm climate',
  'Beach reachable',
] as const;

export const CAMPUS_PHASES = [
  'Land', 'House / Command', 'Workshop', 'Manufacturing', 'Food',
  'Fish', 'Livestock', 'Robotics', 'Vehicles',
] as const;

/** Future-build overlay — a PLANNING layer, labelled SIMULATION / PLANNED.
 *  Nothing here exists, is owned, or is priced. */
export const CAMPUS_OVERLAY = [
  'House', 'Garage', 'Workshop', 'Warehouse', 'Robotics building',
  'Fish ponds', 'Greenhouses', 'Orchards', 'Livestock areas',
  'Solar array', 'Battery storage', 'Expansion land', 'Roads',
  'Parking', 'Drone zones',
] as const;

export const EQUIPMENT_PROGRAM = [
  { stage: 'Workshop basics', items: ['Hand tools', 'Workbenches', 'Measuring & safety gear'], state: 'PLANNED' },
  { stage: 'Fabrication', items: ['Welding', 'Cutting', 'Drill / mill / lathe path'], state: 'PLANNED' },
  { stage: 'Power & storage', items: ['Solar', 'Battery storage', 'Backup generation'], state: 'PLANNED' },
  { stage: 'Land & food', items: ['Tractor path', 'Irrigation', 'Greenhouse systems', 'Fish pond systems'], state: 'PLANNED' },
  { stage: 'Robotics', items: ['Robot arms path', 'Sensors', 'Test benches'], state: 'PLANNED' },
] as const;

/** Manufacturing / motor tree — every stage PLANNED, none claimed live. */
export const MOTOR_TREE = [
  { stage: 'Hand-built', note: 'Motors and parts built by hand in the workshop', state: 'PLANNED' },
  { stage: 'Assisted', note: 'Jigs, fixtures and machine assistance', state: 'PLANNED' },
  { stage: 'Robotic', note: 'Robot-assisted assembly cells', state: 'PLANNED' },
  { stage: 'Automated cell', note: 'Supervised automated production cell', state: 'PLANNED' },
] as const;

/** Spec-derived mission board (owner spec, Dec 13 2026). These are
 *  recorded PLANS, not achievements: progress UNKNOWN, campus
 *  missions LOCKED behind the verified-wealth trigger, and no bot
 *  completes or spends on any of them without Daniel. */
export const MISSION_GOALS: MissionGoal[] = [
  { id: 'goal-campus-trigger', title: 'Reach $3M verified recorded wealth — Sovereign Campus trigger', category: 'Wealth', status: 'LOCKED', tasksRecorded: null, tasksComplete: null, unlockCondition: 'Verified recorded wealth ≥ $3,000,000', assignedTo: 'STAR', provenance: 'Owner spec 2026-12-13' },
  { id: 'goal-campus-land', title: 'Select Sovereign Campus land (Florida primary, Texas secondary)', category: 'Sovereign Campus', status: 'LOCKED', tasksRecorded: null, tasksComplete: null, unlockCondition: 'Campus trigger unlocked + Daniel approves a specific parcel', assignedTo: 'UNASSIGNED', provenance: 'Owner spec 2026-12-13' },
  { id: 'goal-campus-command', title: 'House / Command center build', category: 'Sovereign Campus', status: 'LOCKED', tasksRecorded: null, tasksComplete: null, unlockCondition: 'Land secured by Daniel', assignedTo: 'UNASSIGNED', provenance: 'Owner spec 2026-12-13' },
  { id: 'goal-workshop', title: 'Workshop + equipment program', category: 'Manufacturing', status: 'PLANNED', tasksRecorded: null, tasksComplete: null, unlockCondition: 'Daniel approves each purchase; bots prepare only', assignedTo: 'UNASSIGNED', provenance: 'Owner spec 2026-12-13' },
  { id: 'goal-motor-tree', title: 'Motor tree: hand-built → assisted → robotic → automated cell', category: 'Manufacturing', status: 'PLANNED', tasksRecorded: null, tasksComplete: null, unlockCondition: 'Workshop stage reached', assignedTo: 'UNASSIGNED', provenance: 'Owner spec 2026-12-13' },
  { id: 'goal-food-fish', title: 'Food production + fish systems', category: 'Food & Fish', status: 'LOCKED', tasksRecorded: null, tasksComplete: null, unlockCondition: 'Campus land secured', assignedTo: 'UNASSIGNED', provenance: 'Owner spec 2026-12-13' },
  { id: 'goal-robotics', title: 'Robotics building + robot workforce', category: 'Robotics', status: 'LOCKED', tasksRecorded: null, tasksComplete: null, unlockCondition: 'Manufacturing stage reached', assignedTo: 'UNASSIGNED', provenance: 'Owner spec 2026-12-13' },
  { id: 'goal-vehicles', title: 'Vehicles program', category: 'Vehicles', status: 'LOCKED', tasksRecorded: null, tasksComplete: null, unlockCondition: 'Campus phases 1–8 underway', assignedTo: 'UNASSIGNED', provenance: 'Owner spec 2026-12-13' },
];

/** Composed from Track A's CRYPTO_COUNTS_PRESERVED — counts are
 *  single-sourced and never collapsed; wording unchanged. */
export const COUNTS_LINE =
  `Crypto workspaces ${CRYPTO_COUNTS_PRESERVED.liveScreens}/${CRYPTO_COUNTS_PRESERVED.totalScreens} live · ${CRYPTO_COUNTS_PRESERVED.structuredScreens} structured · modes on ${CRYPTO_COUNTS_PRESERVED.modeScreens} · bots present ${CRYPTO_COUNTS_PRESERVED.botPresentScreens}/${CRYPTO_COUNTS_PRESERVED.totalScreens}`;
