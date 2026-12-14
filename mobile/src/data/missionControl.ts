/**
 * Mission Control — Master Spec V2 structure (docs/MISSION-CONTROL.md).
 *
 * INTEGRATION POINT: no shared packages/knowledge-data mission-control
 * contract existed on development at build time (2026-12-13), so this
 * module is the self-contained single definition for the Expo panel.
 * If a shared contract lands, that package becomes the single home
 * and this file becomes a re-export shim (same pattern as Hard Assets).
 *
 * Truth law: structure only. No missions, balances, property records,
 * equipment, or progress live here. UNKNOWN is never zero, no numeric
 * scores (qualitative bands only), bots never spend/sign/complete —
 * completion is Daniel's confirmation only. The $3M Sovereign Campus
 * trigger is Daniel's stated target; the funded amount is UNKNOWN
 * until a connected financial authority evidences it.
 */

export const MISSION_CONTROL_SECTIONS = [
  'Missions',
  'Campus',
  'Discovery',
  'Equipment',
  'Making',
] as const;
export type MissionControlSection = (typeof MISSION_CONTROL_SECTIONS)[number];

export const MISSION_STATUSES = [
  'DREAM',
  'RESEARCHING',
  'PLANNED',
  'ACTIVE',
  'BLOCKED',
  'WAITING_ON_DANIEL',
  'PREPARED',
  'COMPLETED',
  'PARKED',
] as const;
export type MissionStatus = (typeof MISSION_STATUSES)[number];

/** Who may set each status. COMPLETED / ACTIVE / PARKED are Daniel's
 *  alone — bots never complete a mission. */
export const MISSION_STATUS_OWNER: Record<MissionStatus, 'DANIEL_ONLY' | 'BOT_PREPARE' | 'EITHER'> = {
  DREAM: 'EITHER',
  RESEARCHING: 'BOT_PREPARE',
  PLANNED: 'BOT_PREPARE',
  ACTIVE: 'DANIEL_ONLY',
  BLOCKED: 'EITHER',
  WAITING_ON_DANIEL: 'BOT_PREPARE',
  PREPARED: 'BOT_PREPARE',
  COMPLETED: 'DANIEL_ONLY',
  PARKED: 'DANIEL_ONLY',
};

export const MISSION_CATEGORIES = [
  { id: 'WEALTH', label: 'Wealth', covers: 'Earnings, savings targets, hard assets, funding triggers' },
  { id: 'LAND_PROPERTY', label: 'Land & Property', covers: 'Land search, property discovery, acquisition preparation' },
  { id: 'SOVEREIGN_CAMPUS', label: 'Sovereign Campus', covers: 'The campus mission and its phases 1–9' },
  { id: 'MOBILITY', label: 'Mobility', covers: 'Roam mode, Vehicle mode, routes, transport' },
  { id: 'EQUIPMENT', label: 'Equipment', covers: 'Tools, machines, equipment states and readiness' },
  { id: 'MANUFACTURING', label: 'Manufacturing', covers: 'Motor/manufacturing stages, making and building' },
  { id: 'DISCOVERY', label: 'Discovery', covers: 'Discovery World candidates awaiting Daniel’s triage' },
  { id: 'LIFE_OS', label: 'Life OS', covers: 'Personal systems, routines, documents, household operations' },
] as const;

/** Daniel's stated funding trigger for the Sovereign Campus (Master
 *  Spec V2). A doctrine constant — NOT a balance. Funded amount is
 *  UNKNOWN until evidenced; the campus stays LOCKED until then and
 *  until Daniel unlocks it. */
export const CAMPUS_TRIGGER_USD = 3_000_000;
export const CAMPUS_TRIGGER_STATE = 'LOCKED' as const;
export const CAMPUS_FUNDED_AMOUNT = 'UNKNOWN' as const;

export const TARGET_REGIONS = ['Florida', 'Texas'] as const;

export const LAND_REQUIREMENTS: readonly string[] = [
  'Acreage sufficient for campus phases 1–9, as recorded',
  'Zoning / permitted use compatible, evidenced or UNKNOWN',
  'Legal road access — never landlocked',
  'Water: well feasibility or municipal supply, evidenced or UNKNOWN',
  'Power: grid proximity / off-grid feasibility, evidenced or UNKNOWN',
  'Flood zone, wetlands, environmental constraints checked',
  'Title status checked by a professional before any commitment',
  'HOA/deed restrictions, mineral rights, easements recorded',
  'Full cost stack with UNKNOWN lines named — no invented total',
];

export const CAMPUS_PHASES: readonly { phase: number; label: string; scope: string }[] = [
  { phase: 1, label: 'Land secured', scope: 'Acquisition complete (Daniel-signed), survey, title recorded' },
  { phase: 2, label: 'Site foundation', scope: 'Access road, clearing, grading, utilities brought in' },
  { phase: 3, label: 'Core shelter', scope: 'Primary residence, water, power, sanitation live' },
  { phase: 4, label: 'Workshop', scope: 'Fabrication/manufacturing space, equipment installed' },
  { phase: 5, label: 'Storage & vault', scope: 'Secure storage, hard-assets vaulting, materials yard' },
  { phase: 6, label: 'Energy independence', scope: 'Generation + storage sized from measured load' },
  { phase: 7, label: 'Food & water resilience', scope: 'Garden/orchard, water storage, backup systems' },
  { phase: 8, label: 'Mobility base', scope: 'Vehicle housing, charging/fuel, Roam/Vehicle home point' },
  { phase: 9, label: 'Expansion', scope: 'Guest/family structures, more workshops, campus complete as Daniel defines it' },
];

/** Property intelligence: qualitative bands only, never a 0–100 score,
 *  no single overall score. A band without evidence is UNKNOWN. */
export const PROPERTY_BANDS: readonly { dimension: string; bands: readonly string[] }[] = [
  { dimension: 'Fit to land requirements', bands: ['STRONG', 'ADEQUATE', 'WEAK', 'UNKNOWN'] },
  { dimension: 'Title & legal clarity', bands: ['CLEAR_PATH', 'QUESTIONS_OPEN', 'PROBLEM_FOUND', 'UNKNOWN'] },
  { dimension: 'Utilities readiness', bands: ['READY', 'WORK_NEEDED', 'MAJOR_WORK', 'UNKNOWN'] },
  { dimension: 'Access & location', bands: ['STRONG', 'ADEQUATE', 'WEAK', 'UNKNOWN'] },
  { dimension: 'Cost position', bands: ['FAVOURABLE', 'TYPICAL', 'EXPENSIVE', 'UNKNOWN'] },
  { dimension: 'Risk (named in words)', bands: ['LOW', 'MODERATE', 'HIGH', 'UNKNOWN'] },
];

export const EQUIPMENT_STATES = [
  'WANTED',
  'RESEARCHING',
  'PREPARED',
  'WAITING_ON_DANIEL',
  'OWNED',
  'IN_SERVICE',
  'NEEDS_MAINTENANCE',
  'RETIRED',
] as const;

export const MANUFACTURING_STAGES = [
  'CONCEPT',
  'DESIGN',
  'PROTOTYPE',
  'REFINE',
  'PRODUCE',
  'SUSTAIN',
] as const;

export const ACQUISITION_WORKFLOW = [
  'DISCOVERED',
  'SCREENED',
  'DUE_DILIGENCE',
  'COSTED',
  'PREPARED',
  'WAITING_ON_DANIEL',
] as const;

/** Bot workforce guardrails — the never list. Bots prepare; Daniel
 *  approves, signs, spends, and completes. */
export const BOT_GUARDRAILS: readonly string[] = [
  'Bots never spend — no purchases, deposits, subscriptions, or fees',
  'Bots never sign — no contracts, offers, wallets, or documents; no keys, no seed',
  'Bots never complete — a mission is COMPLETED only on Daniel’s confirmation',
  'Bots never submit offers or contact sellers as Daniel',
  'Bots never fabricate listings, prices, balances, or progress',
  'Prepared work ends at PREPARED → OWNER APPROVAL',
];

/** Honest per-section state copy. Nothing here is LIVE: LIVE needs
 *  named, timestamped evidence, and none is connected. */
export const MISSION_SECTION_STATE: Record<
  MissionControlSection,
  { state: 'NOT_CONNECTED' | 'UNKNOWN' | 'UNVERIFIED'; note: string }
> = {
  Missions: {
    state: 'NOT_CONNECTED',
    note: 'Goals are missions. No mission store is populated yet, so the board is NO_DATA until Daniel records missions — nothing is seeded. Bots propose drafts; Daniel accepts, activates, and completes.',
  },
  Campus: {
    state: 'UNKNOWN',
    note: 'Sovereign Campus is LOCKED behind the $3M verified-funds trigger. Funded amount is UNKNOWN (—) — no connected financial authority evidences it, never zero, never a percentage. Phases 1–9 are PLANNED structure only.',
  },
  Discovery: {
    state: 'NOT_CONNECTED',
    note: 'Property discovery for Florida and Texas is NOT_CONNECTED — no provider is connected and evidenced, so candidates are NO_DATA. A listing would be UNVERIFIED seller claim, never value, never pinned without recorded coordinates.',
  },
  Equipment: {
    state: 'NOT_CONNECTED',
    note: 'Equipment register is NO_DATA. States run WANTED → RESEARCHING → PREPARED → WAITING_ON_DANIEL → OWNED (Daniel confirms). Condition, location and value stay UNKNOWN until Daniel records them.',
  },
  Making: {
    state: 'UNKNOWN',
    note: 'Motor/manufacturing stages CONCEPT → DESIGN → PROTOTYPE → REFINE → PRODUCE → SUSTAIN. No project is recorded yet (NO_DATA); no stage is claimed ahead of measured evidence.',
  },
};

/** Doctrine invariants the test script proves against this module. */
export function missionControlViolations(): string[] {
  const out: string[] = [];
  if (MISSION_CONTROL_SECTIONS.length !== 5) out.push('expected 5 sections');
  if (MISSION_STATUSES.length !== 9) out.push('expected 9 statuses');
  if (MISSION_STATUS_OWNER.COMPLETED !== 'DANIEL_ONLY') out.push('COMPLETED must be Daniel-only');
  if (MISSION_STATUS_OWNER.ACTIVE !== 'DANIEL_ONLY') out.push('ACTIVE must be Daniel-only');
  if (MISSION_CATEGORIES.length !== 8) out.push('expected 8 categories');
  if (new Set(MISSION_CATEGORIES.map((c) => c.id)).size !== 8) out.push('duplicate category ids');
  if (CAMPUS_TRIGGER_USD !== 3_000_000) out.push('campus trigger must be $3M');
  if (CAMPUS_TRIGGER_STATE !== 'LOCKED') out.push('campus must be LOCKED');
  if (CAMPUS_FUNDED_AMOUNT !== 'UNKNOWN') out.push('funded amount must be UNKNOWN');
  if (TARGET_REGIONS.join(',') !== 'Florida,Texas') out.push('regions must be Florida,Texas');
  if (CAMPUS_PHASES.length !== 9) out.push('expected campus phases 1-9');
  CAMPUS_PHASES.forEach((p, i) => {
    if (p.phase !== i + 1) out.push(`campus phase ladder broken at index ${i}`);
  });
  for (const b of PROPERTY_BANDS) {
    if (!b.bands.includes('UNKNOWN')) out.push(`band ${b.dimension} missing UNKNOWN`);
  }
  for (const s of MISSION_CONTROL_SECTIONS) {
    const st = MISSION_SECTION_STATE[s];
    if (!st || !st.note) out.push(`section ${s} missing honest state`);
  }
  return out;
}
