/* Mission Control — Goals & Milestones + Sovereign Campus Program
 * (Daniel, Dec 13 2026; Track B UI).
 *
 * SEAM FOR INTEGRATOR: Track A's goals/milestones contract was not
 * present in this clone, so the types below are UI-LOCAL and match
 * the Dec 13 spec. When Track A lands, replace these local types
 * with imports from that contract — do not keep two contract files.
 * The UI reads only recorded state through MissionControlSnapshot;
 * today every wealth/income field is UNKNOWN (null), never $0.
 *
 * Laws: UNKNOWN never zero · no 0–100 scores (qualitative bands;
 * progress % only from recorded task completion, else UNKNOWN) ·
 * no fake wealth/properties/prices · bots never spend, sign, or
 * complete a mission without Daniel · STAR is he/him. */

export type RecordedMoney = { amountUsd: number; source: string; recordedAt: string } | null;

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
export const CAMPUS_TRIGGER_USD = 3_000_000;

/** LOCKED until VERIFIED recorded wealth reaches the trigger.
 *  Unknown wealth never unlocks; a plan is not a purchase. */
export function campusUnlocked(verified: RecordedMoney): boolean {
  return verified !== null && verified.amountUsd >= CAMPUS_TRIGGER_USD;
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

export const CANONICAL_TRIBE = [
  'JUDAH', 'REUBEN', 'GAD', 'ASHER', 'NAPHTALI', 'MANASSEH',
  'SIMEON', 'LEVI', 'ISSACHAR', 'ZEBULUN', 'JOSEPH', 'BENJAMIN',
] as const;

export const COUNTS_LINE =
  'Crypto workspaces 51/58 live · 7 structured · modes on 31 · bots present 58/58';
