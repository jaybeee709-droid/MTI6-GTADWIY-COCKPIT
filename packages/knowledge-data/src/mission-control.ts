/**
 * Mission Control core engine (Track A, 2026-12-13; Daniel
 * authorized this build and said proceed). Single home: web
 * src/mission-control.ts is a shim, Expo mobile/tablet imports
 * this same file — phone = tablet, no copy, no drift.
 *
 * Goals are LIVING MISSIONS, not list items: every goal carries
 * purpose, priority, category, status, owner, assigned bot,
 * budget, estimated-cost range, progress, dependencies,
 * documents, research, notes, map locations, photos, links,
 * related projects, opportunities, warnings and completion
 * requirements. The Dream Engine turns Dream -> Vision ->
 * Mission and auto-creates the records around it (research
 * folder, milestones, dependency chain, cost estimate, tasks,
 * bot monitoring) — records only, DRAFT_OWNER_REVIEW, until
 * Daniel reviews. Nothing here spends, orders, commits money,
 * signs, or completes a major milestone: bots research and
 * prepare, Daniel approves and signs. Execution is DISABLED.
 *
 * Truth law: UNKNOWN is never zero (an unrecorded budget or
 * wealth figure is 'UNKNOWN', never 0); no 0-100 scores and no
 * confidence percentages — qualitative bands only; no fake
 * data, activity, earnings, net worth or income. The
 * $3,000,000 Sovereign Campus trigger unlocks ONLY on a
 * sourced, recorded, VERIFIED wealth value at or above the
 * threshold (Anti-Fake-Win / profits-only). STAR is male
 * (he/him) and sits above the principals; the 12 canonical
 * Tribe principals keep their names — Property / Finance /
 * Research etc. are ASSIGNMENT roles only, never renames.
 * Angels (MICHAEL / GABRIEL / RAPHAEL / URIEL) are a separate
 * registry and are never assigned as Tribe. IndexedDB stays
 * v3; this contract adds no store and no migration. Crypto
 * counts are preserved as recorded: 53/58 live + 2 structured,
 * modes on 31, bots present 58/58.
 */
import { CANONICAL_TRIBE, APPROVED_ANGELS } from './bot-presence-v4';

export { CANONICAL_TRIBE, APPROVED_ANGELS };

export const MISSION_CONTROL_EXECUTION = 'DISABLED' as const;
export const MISSION_CONTROL_STATE = 'DRAFT_OWNER_REVIEW' as const;
/** Preserved recorded counts — never collapsed or upgraded. */
const CRYPTO_COUNTS_FIELDS = {
  liveScreens: 53, structuredScreens: 2, gatedNoFeedScreens: 3, noLiveLegScreens: 0, totalScreens: 58,
  modeScreens: 31, botPresentScreens: 58,
} as const;
export const CRYPTO_COUNTS_PRESERVED = {
  ...CRYPTO_COUNTS_FIELDS,
  // Derived from the fields above so the label can never drift from them.
  label: `${CRYPTO_COUNTS_FIELDS.liveScreens}/${CRYPTO_COUNTS_FIELDS.totalScreens} live-leg + ${CRYPTO_COUNTS_FIELDS.structuredScreens} structured + ${CRYPTO_COUNTS_FIELDS.gatedNoFeedScreens} gated/no-feed + ${CRYPTO_COUNTS_FIELDS.noLiveLegScreens} no live leg, modes ${CRYPTO_COUNTS_FIELDS.modeScreens}, bots ${CRYPTO_COUNTS_FIELDS.botPresentScreens}/${CRYPTO_COUNTS_FIELDS.totalScreens}`,
} as const;
export const STAR_IDENTITY = {
  name: 'STAR', pronouns: 'he/him', position: 'ABOVE_PRINCIPALS',
} as const;

/** Who may own a mission assignment: STAR + canonical 12.
 *  Angels are deliberately NOT in this set. */
export const MISSION_BOTS = ['STAR', ...CANONICAL_TRIBE] as const;
export type MissionBot = (typeof MISSION_BOTS)[number];
export function isMissionBot(name: string): name is MissionBot {
  return (MISSION_BOTS as readonly string[]).includes(name);
}
/** Assignment roles only — never a bot's name or identity. */
export const ASSIGNMENT_ROLES = [
  'Property', 'Finance', 'Research', 'Risk', 'Yield', 'Routing',
  'Security', 'Builder', 'Operations', 'Monitoring', 'Knowledge',
  'Logistics', 'Legal Review', 'Procurement Research',
] as const;
export type AssignmentRole = (typeof ASSIGNMENT_ROLES)[number];

// ------------------------------------------------------------- statuses
export const MISSION_STATUSES = [
  'LOCKED', 'AVAILABLE', 'RESEARCHING', 'PLANNING', 'READY',
  'ACTIVE', 'WAITING', 'BLOCKED', 'COMPLETED', 'ARCHIVED',
] as const;
export type MissionStatus = (typeof MISSION_STATUSES)[number];
/** Legacy aliases reconciled onto the canonical ten. */
export const MISSION_STATUS_ALIASES = {
  NOT_STARTED: 'AVAILABLE',
  IN_PROGRESS: 'ACTIVE',
} as const;
export type MissionStatusInput =
  | MissionStatus | keyof typeof MISSION_STATUS_ALIASES;
export function normalizeMissionStatus(
  s: string,
): MissionStatus | null {
  if ((MISSION_STATUSES as readonly string[]).includes(s))
    return s as MissionStatus;
  if (s in MISSION_STATUS_ALIASES)
    return MISSION_STATUS_ALIASES[s as keyof typeof MISSION_STATUS_ALIASES];
  return null;
}

/** Allowed forward moves. COMPLETED additionally requires every
 *  completion requirement met AND recorded Daniel approval —
 *  a bot can never complete a major milestone alone. */
export const MISSION_TRANSITIONS: Record<MissionStatus, MissionStatus[]> = {
  LOCKED: ['AVAILABLE', 'ARCHIVED'],
  AVAILABLE: ['RESEARCHING', 'PLANNING', 'LOCKED', 'ARCHIVED'],
  RESEARCHING: ['PLANNING', 'WAITING', 'BLOCKED', 'ARCHIVED'],
  PLANNING: ['READY', 'RESEARCHING', 'WAITING', 'BLOCKED', 'ARCHIVED'],
  READY: ['ACTIVE', 'PLANNING', 'WAITING', 'BLOCKED', 'ARCHIVED'],
  ACTIVE: ['WAITING', 'BLOCKED', 'COMPLETED', 'ARCHIVED'],
  WAITING: ['ACTIVE', 'RESEARCHING', 'PLANNING', 'BLOCKED', 'ARCHIVED'],
  BLOCKED: ['RESEARCHING', 'PLANNING', 'WAITING', 'ARCHIVED'],
  COMPLETED: ['ARCHIVED'],
  ARCHIVED: [],
};

export interface DanielApproval {
  approvedBy: 'Daniel';
  /** ISO timestamp of the recorded approval; never backfilled. */
  recordedAt: string;
  provenance: string;
}
export function isRecordedDanielApproval(
  a: unknown,
): a is DanielApproval {
  if (!a || typeof a !== 'object') return false;
  const r = a as Record<string, unknown>;
  return r.approvedBy === 'Daniel'
    && typeof r.recordedAt === 'string' && r.recordedAt.length > 0
    && typeof r.provenance === 'string' && r.provenance.length > 0;
}

export function canTransitionMission(
  from: MissionStatus, to: MissionStatus,
  ctx: { danielApproval?: unknown; requirementsMet?: boolean } = {},
): { ok: boolean; reason: string } {
  if (!MISSION_TRANSITIONS[from].includes(to))
    return { ok: false, reason: `${from} -> ${to} is not an allowed move` };
  if (to === 'COMPLETED') {
    if (!ctx.requirementsMet)
      return { ok: false, reason: 'completion requirements not all met' };
    if (!isRecordedDanielApproval(ctx.danielApproval))
      return { ok: false, reason: 'completing a mission needs recorded Daniel approval' };
  }
  if (to === 'ARCHIVED' && from !== 'COMPLETED'
      && !isRecordedDanielApproval(ctx.danielApproval))
    return { ok: false, reason: 'archiving an unfinished mission needs recorded Daniel approval' };
  return { ok: true, reason: 'allowed' };
}

// ------------------------------------------------------------ categories
export const GOAL_CATEGORIES = [
  'Financial', 'Property', 'Land', 'Home', 'Business',
  'Manufacturing', 'Robotics', 'Vehicles', 'Agriculture',
  'Aquaculture', 'Livestock', 'Technology', 'Infrastructure',
  'Family', 'Health', 'Security', 'Knowledge', 'Lifestyle',
  'Adventure', 'Dream Projects',
] as const;
export type GoalCategory = (typeof GOAL_CATEGORIES)[number];
export function isGoalCategory(c: string): c is GoalCategory {
  return (GOAL_CATEGORIES as readonly string[]).includes(c);
}

// ------------------------------------------------------------ money/bands
/** UNKNOWN is a state, never the number zero. */
export type MoneyAmount = number | 'UNKNOWN';
export interface CostRange {
  currency: 'USD';
  low: MoneyAmount;
  high: MoneyAmount;
  provenance: string;
  truthState: 'VERIFIED' | 'UNVERIFIED' | 'UNKNOWN';
}
export const UNKNOWN_COST_RANGE: CostRange = {
  currency: 'USD', low: 'UNKNOWN', high: 'UNKNOWN',
  provenance: 'no sourced estimate recorded yet', truthState: 'UNKNOWN',
};
export type PriorityBand = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'SOMEDAY';
export const PRIORITY_BANDS: PriorityBand[] =
  ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'SOMEDAY'];
/** Qualitative progress — measured counts, never a percentage. */
export type ProgressBand =
  | 'UNKNOWN' | 'NOT_STARTED' | 'EARLY' | 'UNDERWAY'
  | 'HALFWAY' | 'NEAR_COMPLETE' | 'COMPLETE';
export interface MissionProgress {
  band: ProgressBand;
  /** Measured counts only; null = not measured yet. */
  requirementsMet: number | null;
  requirementsTotal: number | null;
}
export function progressFromRequirements(
  reqs: CompletionRequirement[],
): MissionProgress {
  if (reqs.length === 0)
    return { band: 'UNKNOWN', requirementsMet: null, requirementsTotal: null };
  const met = reqs.filter((r) => r.met).length;
  const band: ProgressBand = met === 0 ? 'NOT_STARTED'
    : met === reqs.length ? 'COMPLETE'
    : met * 4 >= reqs.length * 3 ? 'NEAR_COMPLETE'
    : met * 2 >= reqs.length ? 'HALFWAY'
    : met * 4 >= reqs.length ? 'UNDERWAY' : 'EARLY';
  return { band, requirementsMet: met, requirementsTotal: reqs.length };
}

// ------------------------------------------------------------- records
export interface MissionRef {
  id: string; label: string;
  provenance: string;
  truthState: 'VERIFIED' | 'UNVERIFIED' | 'UNKNOWN';
}
export interface MissionWarning {
  id: string; label: string;
  severity: 'INFO' | 'CAUTION' | 'CRITICAL';
  provenance: string;
}
export interface CompletionRequirement {
  id: string; label: string; met: boolean;
  /** Evidence reference when met; empty while unmet. */
  evidence: string;
}
export interface MapLocationRef {
  id: string; label: string;
  /** Recorded coordinates only; null = not recorded. Never invented. */
  lat: number | null; lng: number | null;
  provenance: string;
}

export interface Mission {
  id: string;
  name: string;
  purpose: string;
  priority: PriorityBand;
  category: GoalCategory;
  status: MissionStatus;
  owner: 'Daniel';
  assignedBot: MissionBot;
  /** Assignment role on that principal — never a rename. */
  assignmentRole: string;
  budget: MoneyAmount;
  budgetProvenance: string;
  estimatedCost: CostRange;
  progress: MissionProgress;
  dependencies: MissionRef[];
  documents: MissionRef[];
  research: MissionRef[];
  notes: string[];
  mapLocations: MapLocationRef[];
  photos: MissionRef[];
  links: MissionRef[];
  relatedProjects: MissionRef[];
  opportunities: MissionRef[];
  warnings: MissionWarning[];
  completionRequirements: CompletionRequirement[];
  provenance: string;
  truthState: 'VERIFIED' | 'UNVERIFIED' | 'UNKNOWN';
  state: typeof MISSION_CONTROL_STATE;
  execution: typeof MISSION_CONTROL_EXECUTION;
}
/** A goal IS a living mission — same record, Daniel's words. */
export type Goal = Mission;

export interface MissionInput {
  id?: string; name: string; purpose?: string;
  priority?: PriorityBand; category: string;
  status?: string; owner?: string;
  assignedBot?: string; assignmentRole?: string;
  budget?: MoneyAmount; budgetProvenance?: string;
  estimatedCost?: CostRange;
  dependencies?: MissionRef[]; documents?: MissionRef[];
  research?: MissionRef[]; notes?: string[];
  mapLocations?: MapLocationRef[]; photos?: MissionRef[];
  links?: MissionRef[]; relatedProjects?: MissionRef[];
  opportunities?: MissionRef[]; warnings?: MissionWarning[];
  completionRequirements?: CompletionRequirement[];
  provenance: string;
}

export function slugifyMissionId(name: string): string {
  const s = name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `mission-${s || 'unnamed'}`;
}

function moneyErrors(label: string, v: MoneyAmount): string[] {
  if (v === 'UNKNOWN') return [];
  if (typeof v !== 'number' || !Number.isFinite(v))
    return [`${label}-not-a-recorded-amount`];
  if (v < 0) return [`${label}-negative`];
  if (v === 0)
    return [`${label}-zero-ambiguous-use-UNKNOWN`];
  return [];
}

export function validateMission(
  input: MissionInput,
): { ok: boolean; errors: string[]; mission: Mission | null } {
  const errors: string[] = [];
  if (!input.name?.trim()) errors.push('name-required');
  if (!input.provenance?.trim()) errors.push('provenance-required');
  if (!isGoalCategory(input.category)) errors.push('category-not-canonical-20');
  const status = normalizeMissionStatus(input.status ?? 'AVAILABLE');
  if (!status) errors.push('status-not-canonical');
  if (input.owner !== undefined && input.owner !== 'Daniel')
    errors.push('owner-must-be-Daniel');
  const bot = input.assignedBot ?? 'STAR';
  if (!isMissionBot(bot))
    errors.push('assignedBot-not-STAR-or-canonical-Tribe');
  if ((APPROVED_ANGELS as readonly string[]).includes(bot))
    errors.push('angel-never-assigned-as-Tribe');
  if (input.priority && !PRIORITY_BANDS.includes(input.priority))
    errors.push('priority-not-qualitative-band');
  const budget = input.budget ?? 'UNKNOWN';
  errors.push(...moneyErrors('budget', budget));
  if (budget !== 'UNKNOWN' && !input.budgetProvenance?.trim())
    errors.push('budget-needs-provenance');
  const est = input.estimatedCost ?? UNKNOWN_COST_RANGE;
  errors.push(...moneyErrors('estimatedCost.low', est.low));
  errors.push(...moneyErrors('estimatedCost.high', est.high));
  if (typeof est.low === 'number' && typeof est.high === 'number'
      && est.low > est.high)
    errors.push('estimatedCost-low-above-high');
  if (status === 'COMPLETED') {
    const reqs = input.completionRequirements ?? [];
    if (reqs.length === 0 || reqs.some((r) => !r.met || !r.evidence))
      errors.push('completed-needs-all-requirements-met-with-evidence');
  }
  if (errors.length > 0 || !status)
    return { ok: false, errors, mission: null };
  const reqs = input.completionRequirements ?? [];
  const mission: Mission = {
    id: input.id ?? slugifyMissionId(input.name),
    name: input.name.trim(),
    purpose: input.purpose ?? '',
    priority: input.priority ?? 'MEDIUM',
    category: input.category as GoalCategory,
    status, owner: 'Daniel',
    assignedBot: bot as MissionBot,
    assignmentRole: input.assignmentRole ?? 'Research',
    budget, budgetProvenance: input.budgetProvenance ?? '',
    estimatedCost: est,
    progress: progressFromRequirements(reqs),
    dependencies: input.dependencies ?? [],
    documents: input.documents ?? [],
    research: input.research ?? [],
    notes: input.notes ?? [],
    mapLocations: input.mapLocations ?? [],
    photos: input.photos ?? [],
    links: input.links ?? [],
    relatedProjects: input.relatedProjects ?? [],
    opportunities: input.opportunities ?? [],
    warnings: input.warnings ?? [],
    completionRequirements: reqs,
    provenance: input.provenance,
    truthState: 'UNVERIFIED',
    state: MISSION_CONTROL_STATE,
    execution: MISSION_CONTROL_EXECUTION,
  };
  return { ok: true, errors: [], mission };
}
/** Goal entry point — same validator, Daniel's vocabulary. */
export const validateGoal = validateMission;

// ----------------------------------------------------------------- tasks
export const TASK_STATUSES = [
  'LOCKED', 'AVAILABLE', 'RESEARCHING', 'PLANNING', 'READY',
  'ACTIVE', 'WAITING', 'BLOCKED', 'COMPLETED', 'ARCHIVED',
] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export interface MissionTask {
  id: string; missionId: string; title: string;
  status: TaskStatus;
  assignedBot: MissionBot;
  assignmentRole: string;
  dependencies: string[];
  /** True when the next step is Daniel's decision/signature. */
  requiresDanielApproval: boolean;
  kind: 'RESEARCH' | 'PLANNING' | 'PREPARATION' | 'MONITORING'
    | 'OWNER_DECISION' | 'VERIFICATION';
  provenance: string;
  state: typeof MISSION_CONTROL_STATE;
  execution: typeof MISSION_CONTROL_EXECUTION;
}

export function validateTask(
  t: Partial<MissionTask> & { title: string; missionId: string },
): { ok: boolean; errors: string[]; task: MissionTask | null } {
  const errors: string[] = [];
  if (!t.title?.trim()) errors.push('title-required');
  if (!t.missionId?.trim()) errors.push('missionId-required');
  if (!t.provenance?.trim()) errors.push('provenance-required');
  const bot = t.assignedBot ?? 'STAR';
  if (!isMissionBot(bot)) errors.push('assignedBot-not-STAR-or-canonical-Tribe');
  const status = normalizeMissionStatus(t.status ?? 'AVAILABLE');
  if (!status) errors.push('status-not-canonical');
  if (errors.length > 0 || !status)
    return { ok: false, errors, task: null };
  return {
    ok: true, errors: [],
    task: {
      id: t.id ?? `${t.missionId}-task-${slugifyMissionId(t.title).slice(8)}`,
      missionId: t.missionId, title: t.title.trim(), status,
      assignedBot: bot as MissionBot,
      assignmentRole: t.assignmentRole ?? 'Research',
      dependencies: t.dependencies ?? [],
      requiresDanielApproval: t.requiresDanielApproval ?? false,
      kind: t.kind ?? 'RESEARCH',
      provenance: t.provenance as string,
      state: MISSION_CONTROL_STATE,
      execution: MISSION_CONTROL_EXECUTION,
    },
  };
}

// ------------------------------------------- automatic to-do generation
export interface TodoTemplate {
  id: string; title: string;
  kind: MissionTask['kind'];
  assignmentRole: string;
  requiresDanielApproval: boolean;
  /** Statuses this template fires in; empty = every open status. */
  whenStatus: MissionStatus[];
}
const T = (
  id: string, title: string, kind: MissionTask['kind'],
  assignmentRole: string, requiresDanielApproval = false,
  whenStatus: MissionStatus[] = [],
): TodoTemplate => ({ id, title, kind, assignmentRole, requiresDanielApproval, whenStatus });

/** Templates every living mission gets, whatever its category. */
export const UNIVERSAL_TODO_TEMPLATES: TodoTemplate[] = [
  T('record-purpose', 'Record purpose and completion requirements with Daniel', 'OWNER_DECISION', 'Research', true, ['AVAILABLE']),
  T('research-options', 'Research options from lawful sources; record provenance for each', 'RESEARCH', 'Research', false, ['AVAILABLE', 'RESEARCHING']),
  T('estimate-cost-range', 'Estimate cost as a sourced range (UNKNOWN until sourced — never zero)', 'RESEARCH', 'Finance', false, ['RESEARCHING', 'PLANNING']),
  T('map-dependencies', 'Map dependencies and what blocks what', 'PLANNING', 'Operations', false, ['RESEARCHING', 'PLANNING']),
  T('collect-documents', 'Collect documents, links and photos into the mission folder', 'PREPARATION', 'Knowledge'),
  T('risk-warnings', 'Record warnings and risks qualitatively (bands only)', 'RESEARCH', 'Risk'),
  T('owner-review-plan', 'Present plan, cost range and open questions to Daniel for review', 'OWNER_DECISION', 'Research', true, ['PLANNING', 'READY']),
  T('approval-gate-spend', 'STOP at approval gate: no spend, order or contract without Daniel', 'OWNER_DECISION', 'Finance', true, ['READY', 'ACTIVE']),
  T('monitor-progress', 'Monitor recorded progress and report changes to Daniel', 'MONITORING', 'Monitoring', false, ['ACTIVE', 'WAITING', 'BLOCKED']),
  T('verify-completion', 'Verify every completion requirement has evidence before proposing COMPLETED', 'VERIFICATION', 'Operations', true, ['ACTIVE']),
];

/** Category-specific starter to-dos (research/preparation only). */
export const CATEGORY_TODO_TEMPLATES: Record<GoalCategory, TodoTemplate[]> = {
  Financial: [T('fin-sources', 'Record sourced balances/income only — UNKNOWN until recorded', 'RESEARCH', 'Finance'), T('fin-profits-rule', 'Check profits-only rule before any proposed allocation', 'VERIFICATION', 'Finance', true)],
  Property: [T('prop-search', 'Research properties; record address, price source and provenance', 'RESEARCH', 'Property'), T('prop-inspect', 'Prepare inspection checklist for Daniel review', 'PREPARATION', 'Property')],
  Land: [T('land-zoning', 'Research zoning, utilities and access from official sources', 'RESEARCH', 'Property'), T('land-survey', 'Prepare survey/title questions for Daniel', 'PREPARATION', 'Property')],
  Home: [T('home-needs', 'Record home requirements and constraints with Daniel', 'OWNER_DECISION', 'Operations', true), T('home-quotes', 'Gather sourced quotes for comparison (no orders)', 'RESEARCH', 'Procurement Research')],
  Business: [T('biz-model', 'Research business model, costs and lawful requirements', 'RESEARCH', 'Research'), T('biz-licenses', 'List licenses/permits needed; Daniel decides filings', 'RESEARCH', 'Legal Review')],
  Manufacturing: [T('mfg-process', 'Research process, equipment and safety requirements', 'RESEARCH', 'Builder'), T('mfg-suppliers', 'Compare suppliers with sourced quotes (no orders)', 'RESEARCH', 'Procurement Research')],
  Robotics: [T('rob-platform', 'Research robot platforms and capabilities honestly', 'RESEARCH', 'Builder'), T('rob-safety', 'Record safety constraints and owner-control requirements', 'PLANNING', 'Security')],
  Vehicles: [T('veh-compare', 'Compare vehicles with sourced prices and running costs', 'RESEARCH', 'Research'), T('veh-insurance', 'Research insurance/registration requirements', 'RESEARCH', 'Legal Review')],
  Agriculture: [T('agr-crops', 'Research crops, seasons and soil/water needs', 'RESEARCH', 'Research'), T('agr-equipment', 'List equipment needs into acquisition tracking', 'PLANNING', 'Operations')],
  Aquaculture: [T('aqu-species', 'Research species, water systems and permits', 'RESEARCH', 'Research'), T('aqu-costs', 'Estimate sourced cost range for tanks/filtration', 'RESEARCH', 'Finance')],
  Livestock: [T('liv-species', 'Research species, housing, feed and veterinary needs', 'RESEARCH', 'Research'), T('liv-permits', 'Research local livestock rules from official sources', 'RESEARCH', 'Legal Review')],
  Technology: [T('tec-options', 'Research technology options; no fake capability claims', 'RESEARCH', 'Builder'), T('tec-security', 'Record security/privacy requirements', 'PLANNING', 'Security')],
  Infrastructure: [T('inf-site', 'Research site, power, water and connectivity needs', 'RESEARCH', 'Operations'), T('inf-permits', 'List permits/inspections; Daniel approves filings', 'RESEARCH', 'Legal Review')],
  Family: [T('fam-needs', 'Record family needs with Daniel (private by default)', 'OWNER_DECISION', 'Operations', true), T('fam-plan', 'Prepare options for Daniel review only', 'PLANNING', 'Research')],
  Health: [T('hea-info', 'Gather general information only — no diagnosis or treatment claims', 'RESEARCH', 'Research'), T('hea-professional', 'Prepare questions for a qualified professional', 'PREPARATION', 'Research')],
  Security: [T('sec-threats', 'Record threats and protections qualitatively', 'RESEARCH', 'Security'), T('sec-review', 'Present security plan to Daniel before any change', 'OWNER_DECISION', 'Security', true)],
  Knowledge: [T('kno-sources', 'Collect sources with provenance; mark UNVERIFIED honestly', 'RESEARCH', 'Knowledge'), T('kno-organize', 'Organize into encyclopedia structure without duplicates', 'PREPARATION', 'Knowledge')],
  Lifestyle: [T('lif-preferences', 'Record Daniel preferences and constraints', 'OWNER_DECISION', 'Research', true), T('lif-options', 'Research options within recorded budget (UNKNOWN until set)', 'RESEARCH', 'Research')],
  Adventure: [T('adv-route', 'Research route, seasons and safety requirements', 'RESEARCH', 'Logistics'), T('adv-gear', 'List gear into acquisition tracking (no orders)', 'PLANNING', 'Logistics')],
  'Dream Projects': [T('drm-vision', 'Write the vision statement with Daniel', 'OWNER_DECISION', 'Research', true), T('drm-first-step', 'Identify the smallest honest first step', 'PLANNING', 'Research')],
};

/** Generate to-dos for a mission from templates. Records only:
 *  every task lands DRAFT_OWNER_REVIEW, execution DISABLED,
 *  assigned to the mission's bot (STAR/Tribe name preserved). */
export function generateTodos(mission: Mission): MissionTask[] {
  if (mission.status === 'COMPLETED' || mission.status === 'ARCHIVED')
    return [];
  const templates = [
    ...UNIVERSAL_TODO_TEMPLATES,
    ...CATEGORY_TODO_TEMPLATES[mission.category],
  ].filter((t) => t.whenStatus.length === 0
    || t.whenStatus.includes(mission.status));
  const seen = new Set<string>();
  const tasks: MissionTask[] = [];
  for (const t of templates) {
    if (seen.has(t.id)) continue;
    seen.add(t.id);
    const v = validateTask({
      id: `${mission.id}-todo-${t.id}`,
      missionId: mission.id, title: t.title,
      status: mission.status === 'LOCKED' ? 'LOCKED' : 'AVAILABLE',
      assignedBot: mission.assignedBot,
      assignmentRole: t.assignmentRole,
      requiresDanielApproval: t.requiresDanielApproval,
      kind: t.kind,
      provenance: `auto to-do template ${t.id} for ${mission.id}`,
    });
    if (v.task) tasks.push(v.task);
  }
  return tasks;
}

// ------------------------------------------------------ equipment states
export const EQUIPMENT_STATES = [
  'Dreamed', 'Researched', 'Watching', 'Quoted', 'Budgeted',
  'Approved', 'Purchased', 'Delivered', 'Installed', 'Operational',
] as const;
export type EquipmentState = (typeof EQUIPMENT_STATES)[number];

export interface EquipmentRecord {
  id: string; name: string; missionId: string;
  state: EquipmentState;
  estimatedCost: CostRange;
  assignedBot: MissionBot;
  assignmentRole: string;
  provenance: string;
  danielApproval: DanielApproval | null;
  execution: typeof MISSION_CONTROL_EXECUTION;
}

export function validateEquipment(
  input: Partial<EquipmentRecord> & { name: string; missionId: string; provenance: string },
): { ok: boolean; errors: string[]; equipment: EquipmentRecord | null } {
  const errors: string[] = [];
  if (!input.name?.trim()) errors.push('name-required');
  if (!input.missionId?.trim()) errors.push('missionId-required');
  if (!input.provenance?.trim()) errors.push('provenance-required');
  const state = input.state ?? 'Dreamed';
  if (!(EQUIPMENT_STATES as readonly string[]).includes(state))
    errors.push('equipment-state-not-canonical');
  const bot = input.assignedBot ?? 'STAR';
  if (!isMissionBot(bot)) errors.push('assignedBot-not-STAR-or-canonical-Tribe');
  const est = input.estimatedCost ?? UNKNOWN_COST_RANGE;
  errors.push(...moneyErrors('estimatedCost.low', est.low));
  errors.push(...moneyErrors('estimatedCost.high', est.high));
  // Approved and beyond is Daniel's decision, recorded — a bot
  // can research/quote/budget-prepare, never approve or buy.
  const idx = EQUIPMENT_STATES.indexOf(state as EquipmentState);
  if (idx >= EQUIPMENT_STATES.indexOf('Approved')
      && !isRecordedDanielApproval(input.danielApproval))
    errors.push('approved-or-beyond-needs-recorded-Daniel-approval');
  if (errors.length > 0) return { ok: false, errors, equipment: null };
  return {
    ok: true, errors: [],
    equipment: {
      id: input.id ?? `equipment-${slugifyMissionId(input.name).slice(8)}`,
      name: input.name.trim(), missionId: input.missionId,
      state: state as EquipmentState, estimatedCost: est,
      assignedBot: bot as MissionBot,
      assignmentRole: input.assignmentRole ?? 'Procurement Research',
      provenance: input.provenance,
      danielApproval: input.danielApproval ?? null,
      execution: MISSION_CONTROL_EXECUTION,
    },
  };
}

/** Equipment moves one honest step at a time; skipping states
 *  (e.g. Dreamed -> Purchased) is refused, and crossing into
 *  Approved/Purchased needs recorded Daniel approval. The
 *  purchase itself is Daniel's act — never a bot's. */
export function canTransitionEquipment(
  from: EquipmentState, to: EquipmentState,
  ctx: { danielApproval?: unknown } = {},
): { ok: boolean; reason: string } {
  const a = EQUIPMENT_STATES.indexOf(from);
  const b = EQUIPMENT_STATES.indexOf(to);
  if (b !== a + 1)
    return { ok: false, reason: `${from} -> ${to} skips or reverses acquisition states` };
  if (b >= EQUIPMENT_STATES.indexOf('Approved')
      && !isRecordedDanielApproval(ctx.danielApproval))
    return { ok: false, reason: 'Approved/Purchased needs recorded Daniel approval' };
  return { ok: true, reason: 'allowed' };
}

// --------------------------------------------------- bot behavior law
export const BOT_ALLOWED_ACTIONS = [
  'research', 'compare', 'suggest', 'estimate', 'forecast',
  'warn', 'prioritize', 'organize', 'analyze', 'track',
  'monitor', 'report', 'recommend',
] as const;
export type BotAllowedAction = (typeof BOT_ALLOWED_ACTIONS)[number];
/** Never a bot's act. Even with Daniel's approval recorded, the
 *  bot prepares and Daniel himself executes/signs. */
export const BOT_FORBIDDEN_ACTIONS = [
  'spend', 'place_orders', 'commit_money', 'sign_contracts',
  'complete_major_milestones', 'sign_transactions', 'move_funds',
  'hold_keys_or_seed',
] as const;
export type BotForbiddenAction = (typeof BOT_FORBIDDEN_ACTIONS)[number];

export function validateBotAction(input: {
  bot: string; action: string; danielApproval?: unknown;
}): {
  ok: boolean; disposition: 'BOT_MAY_PREPARE' | 'DANIEL_ONLY' | 'REFUSED';
  reason: string; execution: typeof MISSION_CONTROL_EXECUTION;
} {
  const base = { execution: MISSION_CONTROL_EXECUTION } as const;
  if (!isMissionBot(input.bot))
    return { ...base, ok: false, disposition: 'REFUSED',
      reason: 'actor is not STAR or a canonical Tribe principal (Angels/role labels never act as Tribe)' };
  if ((BOT_FORBIDDEN_ACTIONS as readonly string[]).includes(input.action))
    return { ...base, ok: false, disposition: 'DANIEL_ONLY',
      reason: isRecordedDanielApproval(input.danielApproval)
        ? 'recorded Daniel approval noted — bot still only prepares; Daniel executes/signs himself'
        : 'bots never spend, order, commit money, sign, or complete major milestones without Daniel — and execution stays Daniel-only' };
  if ((BOT_ALLOWED_ACTIONS as readonly string[]).includes(input.action))
    return { ...base, ok: true, disposition: 'BOT_MAY_PREPARE',
      reason: 'allowed bot behavior: prepare/research/report only' };
  return { ...base, ok: false, disposition: 'REFUSED',
    reason: 'unknown action — not on the allowed list' };
}

// --------------------------------------------------------- Dream Engine
export interface DreamRecord {
  id: string; title: string; category: GoalCategory;
  recordedBy: MissionBot | 'Daniel'; provenance: string;
  state: typeof MISSION_CONTROL_STATE;
}
export interface VisionRecord {
  id: string; dreamId: string; statement: string;
  provenance: string; state: typeof MISSION_CONTROL_STATE;
}
export interface ResearchFolder {
  id: string; missionId: string; name: string;
  sections: string[]; entries: MissionRef[];
  state: typeof MISSION_CONTROL_STATE;
}
export interface Milestone {
  id: string; missionId: string; label: string;
  status: MissionStatus; dependencies: string[];
  requiresDanielApproval: boolean;
}
export interface BotMonitoringPlan {
  missionId: string; assignedBot: MissionBot;
  assignmentRole: string;
  /** Records only until a runtime is connected and verified. */
  feedState: 'NOT_CONNECTED';
  duties: BotAllowedAction[];
  state: typeof MISSION_CONTROL_STATE;
}
export interface DreamEngineBundle {
  dream: DreamRecord; vision: VisionRecord; mission: Mission;
  researchFolder: ResearchFolder;
  milestones: Milestone[];
  /** Ordered milestone ids: each waits on the one before it. */
  dependencyChain: string[];
  costEstimate: CostRange;
  tasks: MissionTask[];
  botMonitoring: BotMonitoringPlan;
  state: typeof MISSION_CONTROL_STATE;
  execution: typeof MISSION_CONTROL_EXECUTION;
}

const DREAM_MILESTONES = [
  'Vision recorded with Daniel',
  'Research complete with sourced options',
  'Cost range estimated from sources',
  'Plan presented to Daniel for review',
  'Daniel approval recorded before any spend or commitment',
  'First honest step executed by Daniel / under his approval',
  'Completion requirements verified with evidence',
] as const;

/** Dream -> Vision -> Mission. Auto-creates the dream, mission,
 *  research folder, milestone + dependency chain, cost estimate
 *  (UNKNOWN until sourced), tasks and bot monitoring plan —
 *  records only, DRAFT_OWNER_REVIEW. Creates no spend, order,
 *  contract, or live activity. */
export function runDreamEngine(input: {
  title: string; visionStatement: string; category: string;
  provenance: string; recordedBy?: string;
  assignedBot?: string; assignmentRole?: string;
  priority?: PriorityBand; estimatedCost?: CostRange;
}): { ok: boolean; errors: string[]; bundle: DreamEngineBundle | null } {
  const errors: string[] = [];
  if (!input.title?.trim()) errors.push('title-required');
  if (!input.visionStatement?.trim()) errors.push('visionStatement-required');
  if (!input.provenance?.trim()) errors.push('provenance-required');
  if (!isGoalCategory(input.category)) errors.push('category-not-canonical-20');
  const recordedBy = input.recordedBy ?? 'Daniel';
  if (recordedBy !== 'Daniel' && !isMissionBot(recordedBy))
    errors.push('recordedBy-not-Daniel-STAR-or-canonical-Tribe');
  if (errors.length > 0) return { ok: false, errors, bundle: null };

  const missionId = slugifyMissionId(input.title);
  const v = validateMission({
    id: missionId, name: input.title, purpose: input.visionStatement,
    priority: input.priority ?? 'HIGH', category: input.category,
    status: 'RESEARCHING',
    assignedBot: input.assignedBot ?? 'STAR',
    assignmentRole: input.assignmentRole ?? 'Research',
    budget: 'UNKNOWN',
    estimatedCost: input.estimatedCost ?? UNKNOWN_COST_RANGE,
    notes: ['Created by Dream Engine — records only, owner review.'],
    completionRequirements: DREAM_MILESTONES.map((label, i) => ({
      id: `${missionId}-req-${i + 1}`, label, met: false, evidence: '',
    })),
    provenance: input.provenance,
  });
  if (!v.mission) return { ok: false, errors: v.errors, bundle: null };
  const mission = v.mission;

  const milestones: Milestone[] = DREAM_MILESTONES.map((label, i) => ({
    id: `${missionId}-milestone-${i + 1}`,
    missionId, label,
    status: i === 0 ? 'AVAILABLE' : 'LOCKED',
    dependencies: i === 0 ? [] : [`${missionId}-milestone-${i}`],
    requiresDanielApproval: i >= 3,
  }));

  const bundle: DreamEngineBundle = {
    dream: {
      id: `dream-${missionId.slice(8)}`, title: input.title.trim(),
      category: input.category as GoalCategory,
      recordedBy: recordedBy as DreamRecord['recordedBy'],
      provenance: input.provenance, state: MISSION_CONTROL_STATE,
    },
    vision: {
      id: `vision-${missionId.slice(8)}`,
      dreamId: `dream-${missionId.slice(8)}`,
      statement: input.visionStatement.trim(),
      provenance: input.provenance, state: MISSION_CONTROL_STATE,
    },
    mission,
    researchFolder: {
      id: `${missionId}-research`, missionId,
      name: `${input.title.trim()} — Research`,
      sections: ['Options', 'Costs', 'Documents', 'Map Locations',
        'Photos', 'Links', 'Warnings', 'Decisions Needed'],
      entries: [], state: MISSION_CONTROL_STATE,
    },
    milestones,
    dependencyChain: milestones.map((m) => m.id),
    costEstimate: mission.estimatedCost,
    tasks: generateTodos(mission),
    botMonitoring: {
      missionId, assignedBot: mission.assignedBot,
      assignmentRole: 'Monitoring', feedState: 'NOT_CONNECTED',
      duties: ['research', 'track', 'monitor', 'warn', 'report'],
      state: MISSION_CONTROL_STATE,
    },
    state: MISSION_CONTROL_STATE,
    execution: MISSION_CONTROL_EXECUTION,
  };
  return { ok: true, errors: [], bundle };
}

// ------------------------------------------- $3,000,000 Sovereign trigger
export const SOVEREIGN_CAMPUS_THRESHOLD_USD = 3_000_000;
export const SOVEREIGN_CAMPUS_PROGRAM = 'Sovereign Campus Program';

export interface WealthRecord {
  /** Recorded MTI6 wealth; 'UNKNOWN' until sourced. Never faked. */
  amountUsd: MoneyAmount;
  source: string;
  provenance: string;
  recordedAt: string;
  truthState: 'VERIFIED' | 'UNVERIFIED' | 'UNKNOWN';
}
export const UNKNOWN_WEALTH: WealthRecord = {
  amountUsd: 'UNKNOWN', source: '', provenance: 'no sourced wealth recorded',
  recordedAt: '', truthState: 'UNKNOWN',
};

export type SovereignTriggerState =
  | 'LOCKED_UNKNOWN' | 'LOCKED_UNVERIFIED'
  | 'LOCKED_BELOW_THRESHOLD' | 'UNLOCKED';

export function evaluateSovereignCampusTrigger(
  wealth: WealthRecord | null,
): {
  state: SovereignTriggerState; program: string;
  thresholdUsd: number; wealthUsd: MoneyAmount;
  reason: string; execution: typeof MISSION_CONTROL_EXECUTION;
} {
  const base = {
    program: SOVEREIGN_CAMPUS_PROGRAM,
    thresholdUsd: SOVEREIGN_CAMPUS_THRESHOLD_USD,
    execution: MISSION_CONTROL_EXECUTION,
  } as const;
  if (!wealth || wealth.amountUsd === 'UNKNOWN'
      || wealth.truthState === 'UNKNOWN')
    return { ...base, state: 'LOCKED_UNKNOWN', wealthUsd: 'UNKNOWN',
      reason: 'MTI6 wealth is UNKNOWN / no-data until a sourced value is recorded — never fake net worth or income' };
  if (typeof wealth.amountUsd !== 'number' || wealth.amountUsd <= 0
      || !wealth.source.trim() || !wealth.provenance.trim()
      || !wealth.recordedAt.trim())
    return { ...base, state: 'LOCKED_UNVERIFIED', wealthUsd: 'UNKNOWN',
      reason: 'wealth record incomplete (source/provenance/recordedAt required) — stays locked' };
  if (wealth.truthState !== 'VERIFIED')
    return { ...base, state: 'LOCKED_UNVERIFIED', wealthUsd: wealth.amountUsd,
      reason: 'recorded wealth is UNVERIFIED — Anti-Fake-Win: unlock only on verified recorded wealth' };
  if (wealth.amountUsd < SOVEREIGN_CAMPUS_THRESHOLD_USD)
    return { ...base, state: 'LOCKED_BELOW_THRESHOLD', wealthUsd: wealth.amountUsd,
      reason: 'verified recorded wealth is below $3,000,000 — Sovereign Campus Program stays LOCKED' };
  return { ...base, state: 'UNLOCKED', wealthUsd: wealth.amountUsd,
    reason: 'verified recorded MTI6 wealth at or above $3,000,000 (profits-only) — Sovereign Campus Program unlocks for Daniel review; execution still DISABLED' };
}

/** The program mission itself: LOCKED until the trigger truly
 *  unlocks, then AVAILABLE for Daniel review — never auto-active,
 *  never auto-spending. */
export function sovereignCampusMission(
  wealth: WealthRecord | null,
): Mission {
  const trigger = evaluateSovereignCampusTrigger(wealth);
  const v = validateMission({
    id: 'mission-sovereign-campus-program',
    name: SOVEREIGN_CAMPUS_PROGRAM,
    purpose: 'Sovereign campus unlocked when verified recorded MTI6 wealth reaches $3,000,000.',
    priority: 'SOMEDAY', category: 'Dream Projects',
    status: trigger.state === 'UNLOCKED' ? 'AVAILABLE' : 'LOCKED',
    assignedBot: 'STAR', assignmentRole: 'Property',
    budget: 'UNKNOWN', estimatedCost: UNKNOWN_COST_RANGE,
    warnings: [{
      id: 'sovereign-trigger', severity: 'CAUTION',
      label: trigger.reason, provenance: 'sovereign trigger evaluation',
    }],
    completionRequirements: [{
      id: 'sovereign-wealth-verified',
      label: 'Verified recorded MTI6 wealth >= $3,000,000 (profits-only)',
      met: trigger.state === 'UNLOCKED',
      evidence: trigger.state === 'UNLOCKED'
        ? (wealth?.provenance ?? '') : '',
    }],
    provenance: 'Daniel $3,000,000 trigger spec 2026-12-13',
  });
  // validateMission cannot fail on these constants; guard anyway.
  if (!v.mission) throw new Error(v.errors.join(','));
  return v.mission;
}

// ------------------------------------------------- AI Help advisor
export const ADVISOR_INTENTS = [
  'focus', 'next_milestone', 'blocking', 'buy_first',
  'roi_qualitative', 'fastest_path',
] as const;
export type AdvisorIntent = (typeof ADVISOR_INTENTS)[number];

export interface AdvisorAnswer {
  intent: AdvisorIntent;
  /** Derived ONLY from recorded state handed in. */
  answer: string;
  evidenceMissionIds: string[];
  unknowns: string[];
  /** Bot-allowed next steps only; Daniel decides/signs. */
  nextActions: string[];
  qualitativeBand: 'UNKNOWN' | 'LOW' | 'MODERATE' | 'HIGH' | null;
  state: typeof MISSION_CONTROL_STATE;
  execution: typeof MISSION_CONTROL_EXECUTION;
}

const PRIORITY_RANK: Record<PriorityBand, number> =
  { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3, SOMEDAY: 4 };
const OPEN_STATUSES: MissionStatus[] =
  ['AVAILABLE', 'RESEARCHING', 'PLANNING', 'READY', 'ACTIVE', 'WAITING', 'BLOCKED'];

function byPriority(a: Mission, b: Mission): number {
  return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
}

/** Strategic advisor intents, answered from recorded state only.
 *  No recorded state = honest UNKNOWN / NO_DATA answer, never an
 *  invented recommendation, return figure, or purchase. */
export function adviseMissionControl(
  intent: AdvisorIntent,
  missions: Mission[],
  tasks: MissionTask[] = [],
  equipment: EquipmentRecord[] = [],
): AdvisorAnswer {
  const base = {
    intent, state: MISSION_CONTROL_STATE,
    execution: MISSION_CONTROL_EXECUTION,
  } as const;
  const open = missions.filter((m) => OPEN_STATUSES.includes(m.status))
    .slice().sort(byPriority);

  if (intent === 'focus') {
    const top = open.find((m) => m.status === 'ACTIVE')
      ?? open.find((m) => m.status === 'READY') ?? open[0];
    if (!top) return { ...base, qualitativeBand: null,
      answer: 'NO_DATA: no open recorded missions to focus on.',
      evidenceMissionIds: [], unknowns: ['no recorded missions'],
      nextActions: ['Record a dream/goal with Daniel to start a mission'] };
    return { ...base, qualitativeBand: null,
      answer: `Focus on "${top.name}" (${top.category}, ${top.priority}, ${top.status}, assigned ${top.assignedBot} — ${top.assignmentRole} assignment).`,
      evidenceMissionIds: [top.id],
      unknowns: top.budget === 'UNKNOWN' ? [`${top.id} budget UNKNOWN`] : [],
      nextActions: ['STAR reports recorded progress and blockers to Daniel'] };
  }

  if (intent === 'next_milestone') {
    for (const m of open) {
      const next = m.completionRequirements.find((r) => !r.met);
      if (next) return { ...base, qualitativeBand: null,
        answer: `Next milestone on "${m.name}": ${next.label}.`,
        evidenceMissionIds: [m.id], unknowns: [],
        nextActions: ['Bot researches/prepares; Daniel approves any major-milestone completion'] };
    }
    return { ...base, qualitativeBand: null,
      answer: 'UNKNOWN: no open mission has a recorded unmet completion requirement.',
      evidenceMissionIds: [], unknowns: ['completion requirements not recorded'],
      nextActions: ['Record completion requirements with Daniel'] };
  }

  if (intent === 'blocking') {
    const blocked = missions.filter(
      (m) => m.status === 'BLOCKED' || m.status === 'WAITING');
    const blockedTasks = tasks.filter(
      (t) => t.status === 'BLOCKED' || t.status === 'WAITING');
    if (blocked.length === 0 && blockedTasks.length === 0)
      return { ...base, qualitativeBand: null,
        answer: 'No recorded BLOCKED/WAITING missions or tasks.',
        evidenceMissionIds: [], unknowns: [],
        nextActions: ['Bots keep monitoring and warn Daniel if a blocker is recorded'] };
    return { ...base, qualitativeBand: null,
      answer: `Blocking: ${blocked.map((m) => `"${m.name}" (${m.status})`).join(', ') || 'no missions'}; blocked/waiting tasks: ${blockedTasks.length}.`,
      evidenceMissionIds: blocked.map((m) => m.id),
      unknowns: blocked.flatMap((m) => m.warnings.map((w) => w.label)),
      nextActions: ['Bot analyzes the recorded blocker and recommends options to Daniel'] };
  }

  if (intent === 'buy_first') {
    const candidates = equipment.filter(
      (e) => e.state === 'Quoted' || e.state === 'Budgeted');
    if (candidates.length === 0)
      return { ...base, qualitativeBand: null,
        answer: 'UNKNOWN: no equipment is recorded as Quoted or Budgeted, so nothing can be recommended to buy first.',
        evidenceMissionIds: [], unknowns: ['no quoted/budgeted equipment recorded'],
        nextActions: ['Bot researches and compares options; Daniel approves before any purchase'] };
    const first = candidates[0];
    return { ...base, qualitativeBand: null,
      answer: `Buy-first candidate from recorded state: "${first.name}" (${first.state}). This is a recommendation only — no order is placed.`,
      evidenceMissionIds: [first.missionId],
      unknowns: first.estimatedCost.low === 'UNKNOWN'
        ? [`${first.id} cost UNKNOWN`] : [],
      nextActions: ['Present quote + cost range to Daniel; he approves and purchases himself'] };
  }

  if (intent === 'roi_qualitative') {
    // Qualitative only, from recorded cost + recorded benefit
    // evidence (opportunities with provenance). No return/APY
    // figure is ever produced.
    const withCost = open.filter(
      (m) => typeof m.estimatedCost.low === 'number');
    if (withCost.length === 0)
      return { ...base, qualitativeBand: 'UNKNOWN',
        answer: 'ROI band UNKNOWN: no open mission has a sourced recorded cost range, and no recorded benefit evidence — nothing to judge from.',
        evidenceMissionIds: [], unknowns: ['cost ranges UNKNOWN', 'benefit evidence not recorded'],
        nextActions: ['Bot estimates sourced cost ranges and records benefit evidence for Daniel'] };
    const m = withCost[0];
    const band = m.opportunities.length >= 2 ? 'MODERATE' : 'LOW';
    return { ...base, qualitativeBand: band,
      answer: `Qualitative ROI band for "${m.name}": ${band} (recorded cost range present; ${m.opportunities.length} recorded opportunit${m.opportunities.length === 1 ? 'y' : 'ies'}). Qualitative only — no return figure.`,
      evidenceMissionIds: [m.id],
      unknowns: m.budget === 'UNKNOWN' ? [`${m.id} budget UNKNOWN`] : [],
      nextActions: ['Bot compares recorded options and reports to Daniel'] };
  }

  // fastest_path: unblocked, highest-priority, fewest unmet reqs
  const unblocked = open.filter((m) => m.status !== 'BLOCKED'
    && m.status !== 'WAITING')
    .slice().sort((a, b) => byPriority(a, b)
      || a.completionRequirements.filter((r) => !r.met).length
        - b.completionRequirements.filter((r) => !r.met).length);
  if (unblocked.length === 0)
    return { ...base, qualitativeBand: null,
      answer: 'UNKNOWN: no unblocked open recorded mission — fastest path cannot be judged from recorded state.',
      evidenceMissionIds: [], unknowns: ['no unblocked open missions recorded'],
      nextActions: ['Record missions/dependencies so a path can be judged honestly'] };
  const top = unblocked[0];
  const unmet = top.completionRequirements.filter((r) => !r.met);
  return { ...base, qualitativeBand: null,
    answer: `Fastest honest path: "${top.name}" (${top.status}, ${top.priority}) — ${unmet.length} recorded requirement(s) remain${unmet[0] ? `, next: ${unmet[0].label}` : ''}.`,
    evidenceMissionIds: [top.id],
    unknowns: top.estimatedCost.low === 'UNKNOWN'
      ? [`${top.id} cost UNKNOWN`] : [],
    nextActions: ['Bot organizes the dependency chain and prepares the next step for Daniel'] };
}

// ------------------------------------------------------------ summary
export function missionControlSummary(
  missions: Mission[], wealth: WealthRecord | null = null,
) {
  const byStatus = Object.fromEntries(
    MISSION_STATUSES.map((s) => [s, 0])) as Record<MissionStatus, number>;
  const byCategory = Object.fromEntries(
    GOAL_CATEGORIES.map((c) => [c, 0])) as Record<GoalCategory, number>;
  for (const m of missions) {
    byStatus[m.status] += 1;
    byCategory[m.category] += 1;
  }
  const trigger = evaluateSovereignCampusTrigger(wealth);
  return {
    state: missions.length === 0 ? 'NO_DATA' : MISSION_CONTROL_STATE,
    measuredMissions: missions.length,
    byStatus, byCategory,
    wealthUsd: trigger.wealthUsd,
    sovereignCampus: trigger.state,
    cryptoCounts: CRYPTO_COUNTS_PRESERVED.label,
    execution: MISSION_CONTROL_EXECUTION,
  };
}

/** Honesty guard over the contract constants themselves. */
export function missionControlHonestyViolations(): string[] {
  const bad: string[] = [];
  /* Roster identity is pinned in principal-registry +
   * angel-registry and by external tests; here only derived
   * counts/disjointness are checked (no roster re-typed). */
  if (CANONICAL_TRIBE.length !== 12 || new Set(CANONICAL_TRIBE).size !== 12)
    bad.push('tribe-not-canonical-12');
  if (APPROVED_ANGELS.length !== 7 || new Set(APPROVED_ANGELS).size !== 7)
    bad.push('angels-not-approved-7');
  if (MISSION_BOTS.length !== 13 || MISSION_BOTS[0] !== 'STAR')
    bad.push('mission-bots-not-star-plus-12');
  if (APPROVED_ANGELS.some((a) => isMissionBot(a)))
    bad.push('angel-in-mission-bots');
  if (STAR_IDENTITY.pronouns !== 'he/him') bad.push('star-pronouns');
  if (GOAL_CATEGORIES.length !== 20) bad.push('categories-not-20');
  if (new Set(GOAL_CATEGORIES).size !== 20) bad.push('categories-duplicated');
  if (MISSION_STATUSES.length !== 10) bad.push('statuses-not-10');
  if (EQUIPMENT_STATES.length !== 10) bad.push('equipment-states-not-10');
  if (BOT_ALLOWED_ACTIONS.length !== 13) bad.push('allowed-actions-not-13');
  if (BOT_ALLOWED_ACTIONS.some((a) =>
    (BOT_FORBIDDEN_ACTIONS as readonly string[]).includes(a)))
    bad.push('allowed-forbidden-overlap');
  if (SOVEREIGN_CAMPUS_THRESHOLD_USD !== 3_000_000)
    bad.push('sovereign-threshold-not-3m');
  if (UNKNOWN_WEALTH.amountUsd !== 'UNKNOWN') bad.push('wealth-not-unknown');
  if (UNKNOWN_COST_RANGE.low !== 'UNKNOWN'
      || UNKNOWN_COST_RANGE.high !== 'UNKNOWN')
    bad.push('unknown-cost-not-unknown');
  if (MISSION_CONTROL_EXECUTION !== 'DISABLED') bad.push('execution-not-disabled');
  for (const c of GOAL_CATEGORIES)
    if (!CATEGORY_TODO_TEMPLATES[c]?.length)
      bad.push(`category-todos-missing-${c}`);
  const blob = JSON.stringify({
    cats: GOAL_CATEGORIES, statuses: MISSION_STATUSES,
    equip: EQUIPMENT_STATES, allowed: BOT_ALLOWED_ACTIONS,
    forbidden: BOT_FORBIDDEN_ACTIONS, counts: CRYPTO_COUNTS_PRESERVED,
  });
  if (/apy|expectedReturn|confidencePercent/i.test(blob))
    bad.push('forbidden-return-field');
  return bad;
}
