/**
 * Principal Registry — SINGLE HOME for Tribe / Angel roster
 * identity lists, assignment ROLE_LABELS, and approved worker
 * names (duplicate-registries unify, Dec 15, 2026; audit2:
 * Tribe roster ~8 definitions in 2 orders, Angel roster 4x,
 * ROLE_LABELS x2 differing, approved worker names x2).
 *
 * Canonical identity (owner rulings, never widened here):
 *  - STAR above 12 Tribe principals, Revelation-7 order,
 *    MANASSEH canonical (order 6); DAN is a legacy alias only,
 *    resolved in ./principal-aliases — never a seat here.
 *  - 7 Angels are a SEPARATE registry (./angel-registry holds
 *    the rich records: provenance, source tier, role). This
 *    module only DERIVES the approved Angel name/id lists from
 *    it — SARIEL/SARAQAEL stays one entry, unknown Angel ids
 *    are denied by angel-registry's isApprovedAngel().
 *  - Role labels are ASSIGNMENTS, never identities; they never
 *    rename a principal. Legacy 'Analysis' is loadable only,
 *    never assignable.
 *  - Approved worker names are exactly Solomon, Jacob, David;
 *    anything else is NAME_PENDING / REQUIRES_VERIFICATION,
 *    never guessed.
 *  - Roster total is derived: 1 STAR + 12 Tribes + 7 Angels.
 *
 * Two Tribe orders exist on purpose and both live ONLY here:
 *  - CANONICAL_TRIBE: Revelation-7 identity/display order.
 *  - CONSTITUTION_TRIBE_ORDER: Constitution v1.2 §4.3
 *    function/division order (workforce, permission engine,
 *    work ledger). Same 12 identities, different presentation
 *    order — neither order may be re-typed elsewhere.
 *
 * Intelligence wiring (owner Dec 15: no orphan data):
 * PRINCIPAL_REGISTRY_INTEL below carries provenance + truth
 * state and the intel-fabric compatibility shape (assignment
 * proposals name a CANONICAL_TRIBE principal, prepare-only,
 * denied actions named, recorded/live seams honest). This
 * module does not import intel-fabric (that layer imports
 * earning/DEX registries; identity must stay cycle-free) —
 * intel-fabric validates its assignment tribes against
 * CANONICAL_TRIBE from here instead.
 */
import { ANGEL_REGISTRY } from './angel-registry';

/* ---------------- Tribe identity (Revelation-7 order) ---------------- */

export const CANONICAL_TRIBE = [
  'JUDAH', 'REUBEN', 'GAD', 'ASHER', 'NAPHTALI', 'MANASSEH',
  'SIMEON', 'LEVI', 'ISSACHAR', 'ZEBULUN', 'JOSEPH', 'BENJAMIN',
] as const;
export type TribeName = (typeof CANONICAL_TRIBE)[number];

export interface TribePrincipal {
  id: string;
  displayName: string;
  order: number;
}

/** Derived from CANONICAL_TRIBE — ids/order can never drift
 *  from the name list. Values identical to the former literal
 *  TRIBE_PRINCIPALS in worlds-data.ts (which re-exports this). */
export const TRIBE_PRINCIPALS: TribePrincipal[] = CANONICAL_TRIBE.map(
  (displayName, i) => ({
    id: `tribe-${displayName.toLowerCase()}`,
    displayName,
    order: i + 1,
  }),
);

export const TRIBE_PRINCIPAL_IDS: readonly string[] =
  TRIBE_PRINCIPALS.map((p) => p.id);

/** Unknown names/ids are denied (false) — never guessed.
 *  DAN/'tribe-dan' are NOT canonical here; callers resolve the
 *  legacy alias through principal-aliases first. */
export function isCanonicalTribeName(value: unknown): value is TribeName {
  return typeof value === 'string' &&
    (CANONICAL_TRIBE as readonly string[]).includes(value);
}
export function isCanonicalTribePrincipalId(value: unknown): boolean {
  return typeof value === 'string' && TRIBE_PRINCIPAL_IDS.includes(value);
}

/* -------- Constitution §4.3 function/division order (same 12) -------- */

export const CONSTITUTION_TRIBE_ORDER = [
  'judah', 'issachar', 'zebulun', 'manasseh', 'naphtali', 'gad',
  'asher', 'joseph', 'benjamin', 'reuben', 'simeon', 'levi',
] as const;
export type ConstitutionTribeId = (typeof CONSTITUTION_TRIBE_ORDER)[number];
export type ConstitutionTribePrincipalId = `tribe-${ConstitutionTribeId}`;

export const CONSTITUTION_TRIBE_PRINCIPAL_IDS:
  readonly ConstitutionTribePrincipalId[] =
  CONSTITUTION_TRIBE_ORDER.map(
    (id) => `tribe-${id}` as ConstitutionTribePrincipalId,
  );

/* ---------------- Angels (derived; rich records stay in
 * angel-registry.ts, the Angels' own registry) ---------------- */

/** Approved Angel names in registry order — derived, never
 *  hand-kept. Unknown/unapproved Angels never appear here. */
export const APPROVED_ANGELS: readonly string[] = ANGEL_REGISTRY
  .filter((a) => a.approval === 'APPROVED')
  .map((a) => a.name);

/** Bare lowercase Angel ids (permission-engine shape), derived
 *  from the same approved set in the same order. NOTE:
 *  worker-engine-vocab ANGEL_IDS is a different, wider guard
 *  list (it also carries the SARAQAEL alias spelling) — that
 *  seam is documented there, not merged into this list. */
export const APPROVED_ANGEL_BARE_IDS: readonly string[] =
  APPROVED_ANGELS.map((n) => n.toLowerCase());

/* ---------------- Assignment role labels ---------------- */

/** The 12 assignable role labels (principal-assignments order,
 *  preserved verbatim). Assignments only — never bot names. */
export const ROLE_LABELS = [
  'Research',
  'Builder',
  'Knowledge',
  'Intelligence',
  'Yield',
  'Risk',
  'Security',
  'Routing',
  'Operations',
  'Monitoring',
  'Wallet',
  'Automation',
] as const;
export type RoleLabel = (typeof ROLE_LABELS)[number];

/** Legacy value: loadable, never offered, never accepted for a
 *  NEW assignment (Registry D2). */
export const LEGACY_ROLE_LABELS = ['Analysis'] as const;

/** Everything a loader may accept: the 12 assignable roles +
 *  the legacy value. */
export const LOADABLE_ROLE_LABELS: readonly string[] = [
  ...ROLE_LABELS,
  ...LEGACY_ROLE_LABELS,
];

/** Exact refusal for a new 'Analysis' assignment (Registry §4.2). */
export const LEGACY_ROLE_REFUSAL =
  'Analysis is a legacy role — reassign to one of the 12 current roles.';

export function isAssignableRole(value: unknown): value is RoleLabel {
  return typeof value === 'string' &&
    (ROLE_LABELS as readonly string[]).includes(value);
}

export function isLoadableRole(value: unknown): boolean {
  return typeof value === 'string' && LOADABLE_ROLE_LABELS.includes(value);
}

/** Identity-guard names: every assignable role label plus the
 *  '<Role> Bot' forms that must never appear as a bot's name.
 *  This is the former bot-presence-v4 ROLE_LABELS set (same 14
 *  values; order now follows canonical ROLE_LABELS order) —
 *  a guard list, NOT an assignable-role list. */
export const ROLE_LABEL_GUARD_NAMES: readonly string[] = [
  ...ROLE_LABELS,
  'Research Bot',
  'Risk Bot',
];

/* ---------------- Approved worker names ---------------- */

/** The only worker names the owner has approved by name on
 *  record. No fallback naming pool; unapproved = NAME_PENDING. */
export const APPROVED_WORKER_NAMES = ['Solomon', 'Jacob', 'David'] as const;
export type ApprovedWorkerName = (typeof APPROVED_WORKER_NAMES)[number];

export function isApprovedWorkerName(
  value: unknown,
): value is ApprovedWorkerName {
  return typeof value === 'string' &&
    (APPROVED_WORKER_NAMES as readonly string[]).includes(value);
}

/* ---------------- Derived roster counts ---------------- */

export const ROSTER_COUNTS = {
  star: 1,
  tribes: CANONICAL_TRIBE.length,
  angels: APPROVED_ANGELS.length,
  total: 1 + CANONICAL_TRIBE.length + APPROVED_ANGELS.length,
} as const;

/* ---------------- Intelligence wiring (no orphan data) ---------------- */

export const PRINCIPAL_REGISTRY_INTEL = {
  registry: 'principal-registry',
  provenance:
    'Owner rulings: Tribe roster 2026-11-14 (Revelation-7 order, MANASSEH canonical 2026-12-14, DAN legacy alias); Angels 2026-12-14 (7 approved, SARIEL/SARAQAEL one entry, rich records in angel-registry); role labels Registry D2; worker names Solomon/Jacob/David owner-approved. Unified Dec 15, 2026 from ~8 Tribe / 4 Angel / 2 ROLE_LABELS / 2 approved-name definitions — values and orders preserved, consumers re-export.',
  truthState: 'OWNER_RULED_RECORDED',
  /** intel-fabric compatibility: assignment proposals may name
   *  only a CANONICAL_TRIBE principal (or STAR above them),
   *  prepare-only; Angels are never assignment parents. */
  intelFabric: {
    compatible: true,
    assignmentTribes: CANONICAL_TRIBE,
    assignmentState: 'PROPOSED_NOT_ASSIGNED',
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling'],
    seams: { recorded: 'RECORDED', live: 'NOT_CONNECTED' },
    canExecute: false,
  },
  counts: ROSTER_COUNTS,
} as const;

/** Self-check: [] = clean. Pins the identity law without
 *  re-typing any roster: counts derived, MANASSEH seated /
 *  DAN not, Tribe/Angel/role/worker-name sets disjoint,
 *  constitution order is the same 12 identities, unknown
 *  ids denied. */
export function principalRegistryViolations(): string[] {
  const bad: string[] = [];
  if (CANONICAL_TRIBE.length !== 12) bad.push('tribe-not-12');
  if (APPROVED_ANGELS.length !== 7) bad.push('angels-not-7');
  if (ROSTER_COUNTS.total !== 20) bad.push('roster-not-20');
  if (!isCanonicalTribeName('MANASSEH')) bad.push('manasseh-not-canonical');
  if (isCanonicalTribeName('DAN')) bad.push('dan-seated');
  if (isCanonicalTribePrincipalId('tribe-dan')) bad.push('tribe-dan-seated');
  if (isCanonicalTribeName('UNKNOWN_TRIBE')) bad.push('unknown-tribe-accepted');
  const tribeSet = new Set<string>(CANONICAL_TRIBE);
  if (APPROVED_ANGELS.some((a) => tribeSet.has(a))) bad.push('angel-as-tribe');
  if (ROLE_LABELS.some((r) => tribeSet.has(r))) bad.push('role-as-tribe-name');
  if (APPROVED_WORKER_NAMES.some((n) => tribeSet.has(n.toUpperCase()))) {
    bad.push('worker-name-as-tribe');
  }
  const constitutionNames = CONSTITUTION_TRIBE_ORDER
    .map((id) => id.toUpperCase())
    .sort();
  if (JSON.stringify(constitutionNames) !==
      JSON.stringify([...CANONICAL_TRIBE].sort())) {
    bad.push('constitution-order-not-same-12');
  }
  if (new Set(TRIBE_PRINCIPAL_IDS).size !== TRIBE_PRINCIPAL_IDS.length) {
    bad.push('duplicate-tribe-ids');
  }
  if (isAssignableRole('Analysis')) bad.push('legacy-role-assignable');
  if (!isLoadableRole('Analysis')) bad.push('legacy-role-not-loadable');
  if (isApprovedWorkerName('NAME_PENDING')) bad.push('name-pending-approved');
  return bad;
}

/* ---------------- Wave22 Angels/Tribes truth flags ----------------
 * Derived census + relayed-claim audit. Approval is not
 * activity (7 Angels APPROVED, live status derives from
 * recorded alerts only, elsewhere) and a Tribe seat record is
 * not activity (12 seats, no seat implies a running worker).
 * Manasseh/Dan and Runtime are FLAG ONLY here: the code record
 * seats MANASSEH with DAN as legacy alias, but Daniel's
 * confirmation is not on the parent record, and dispatch
 * behaviour is HOLD while runtime labels conflict — this audit
 * reports the code record and the flags, flips neither, and
 * names any relayed claim that either is ruled/open/active. */
export interface AngelsTribesClaim {
  manassehRuled?: unknown;
  runtimeOpen?: unknown;
  angelsActive?: unknown;
  tribesWorking?: unknown;
  danSeated?: unknown;
}

export interface AngelsTribesTruthFlagAudit {
  tribeSeats: number;
  angelsApproved: number;
  /** Seats for MANASSEH in the code record (record, not ruling). */
  manassehSeatsInCodeRecord: number;
  danSeatedInCodeRecord: boolean;
  angelTribeOverlap: string[];
  violations: string[];
  integrity: 'INTACT' | 'VIOLATIONS_FOUND';
  manasseh: 'FLAG_ONLY_DANIEL_RULES';
  runtime: 'FLAG_ONLY_DANIEL_RULES';
  dispatch: 'HOLD_WF_1A_3';
  approvalIsNotActivity: true;
  seatIsNotActivity: true;
  canExecute: false;
}

export function angelsTribesTruthFlagAudit(
  claim: AngelsTribesClaim = {},
): AngelsTribesTruthFlagAudit {
  const violations: string[] = [...principalRegistryViolations()];
  const tribeSet = new Set<string>(CANONICAL_TRIBE);
  const overlap = APPROVED_ANGELS.filter((a) => tribeSet.has(a));
  if (overlap.length > 0) violations.push(`angel-tribe-overlap:${overlap.join(',')}`);
  if (claim.manassehRuled)
    violations.push('manasseh-claimed-ruled:FLAG_ONLY_DANIEL_RULES');
  if (claim.runtimeOpen)
    violations.push('runtime-claimed-open:FLAG_ONLY_DANIEL_RULES');
  if (claim.angelsActive)
    violations.push('angels-claimed-active:approval is not activity');
  if (claim.tribesWorking)
    violations.push('tribes-claimed-working:a seat record is not activity');
  if (claim.danSeated)
    violations.push('dan-claimed-seated:legacy alias, never a seat in code record');
  return {
    tribeSeats: CANONICAL_TRIBE.length,
    angelsApproved: APPROVED_ANGELS.length,
    manassehSeatsInCodeRecord:
      CANONICAL_TRIBE.filter((t) => t === 'MANASSEH').length,
    danSeatedInCodeRecord: isCanonicalTribeName('DAN'),
    angelTribeOverlap: overlap,
    violations,
    integrity: violations.length === 0 ? 'INTACT' : 'VIOLATIONS_FOUND',
    manasseh: 'FLAG_ONLY_DANIEL_RULES',
    runtime: 'FLAG_ONLY_DANIEL_RULES',
    dispatch: 'HOLD_WF_1A_3',
    approvalIsNotActivity: true,
    seatIsNotActivity: true,
    canExecute: false,
  };
}
