/**
 * Knowledge Layer gate core — extracted verbatim from
 * src/knowledge-layer.ts (Mobile Knowledge L1 gate slice) so web
 * and mobile run ONE gate: types, registrations, actor
 * resolution, the 7-step checkAccess decision, denial wording,
 * and the secret-shaped-field refusal. Pure: no storage, no
 * network, no DOM. Platform facts enter as arguments: registry
 * rows (web reads localStorage; mobile passes {} = defaults)
 * and Angel hooks (web supplies its Angel registry; mobile has
 * none wired, so Angel actors deny as unknown — honest, never
 * fabricated approval).
 *
 * Wave7 gate-depth (2026-12-15): the gate is total over
 * malformed input (a null/unknown-kind actor, a malformed
 * stored Registry row, or deeply nested records deny/refuse —
 * they never throw and never widen), the no-laundering step
 * checks BOTH beneficiary axes, the secret-shaped refusal
 * covers passphrase/mnemonic/session-token shapes, and
 * provenance/record honesty is machine-checkable
 * (validateKnowledgeProvenance / knowledgeRecordViolations).
 * F2-OPEN-1 stays OPEN and flagged below — this module does
 * not close the direct-adapter bypass; Wave6 security owns F2.
 */
import { TRIBE_PRINCIPALS } from './worlds-data';
import { resolvePrincipalAlias } from './principal-aliases';

/** Permission vocabulary (mirrors src/permissions.ts values). */
export type Permission =
  | 'INFORMATIONAL' | 'NAVIGATIONAL' | 'READ_ONLY' | 'ASSISTED'
  | 'APPROVAL_REQUIRED' | 'TRANSACTIONAL' | 'UNAVAILABLE';

export type KnowledgeAccessLevel = 'READ' | 'RESTRICTED' | 'PROHIBITED';
export interface KnowledgeAccess {
  worldEngine: KnowledgeAccessLevel;
  encyclopedia: KnowledgeAccessLevel;
  lendingIntelligence: KnowledgeAccessLevel;
  search: KnowledgeAccessLevel;
  resourceEngine: KnowledgeAccessLevel;
  settings?: KnowledgeAccessLevel;
  financialExecution: KnowledgeAccessLevel;
}
export const DEFAULT_KNOWLEDGE_ACCESS: KnowledgeAccess = {
  worldEngine: 'READ', encyclopedia: 'READ', lendingIntelligence: 'READ',
  search: 'READ', resourceEngine: 'READ', settings: 'RESTRICTED',
  financialExecution: 'PROHIBITED',
};
export const DEFAULT_PERMISSION_CLASS: Permission[] = ['INFORMATIONAL', 'READ_ONLY'];

const canonicalIds = new Set(TRIBE_PRINCIPALS.map((p) => p.id));
export function isCanonicalPrincipalId(value: unknown): value is string {
  return typeof value === 'string' && canonicalIds.has(value);
}

export interface RegistryRowLike {
  permissionClass: Permission[];
  knowledgeAccess: KnowledgeAccess;
}
export type RegistryRowMap = Record<string, RegistryRowLike>;

export interface AngelHooks {
  angelEntry(id: string): { name: string; approved: boolean } | null;
}
export const NO_ANGEL_HOOKS: AngelHooks = { angelEntry: () => null };

export type KnowledgeFreshness = 'LIVE' | 'CACHED' | 'STALE' | 'FROZEN' | 'UNKNOWN';
export type KnowledgeTruth = 'VERIFIED' | 'UNVERIFIED' | 'UNKNOWN' | 'NO_DATA';
export type KnowledgeResult = 'OK' | 'DENIED' | 'EMPTY' | 'FAILED' | 'UNKNOWN' | 'NO_DATA';

export interface KnowledgeProvenance {
  source: string;
  sourceRef: string;
  fetchedAt: string | null;
  freshness: KnowledgeFreshness;
  truth: KnowledgeTruth;
  /** Human-readable reason — always present, never empty. */
  note: string;
}

export interface KnowledgeRecord<T> {
  domain: KnowledgeDomain;
  /** Null exactly when the result is not OK — except EMPTY,
   *  the one case where a non-OK result carries a value, and
   *  the value is the empty list. */
  record: T | null;
  provenance: KnowledgeProvenance;
  result: KnowledgeResult;
}

/* --- §4.2 The read request ---------------------------------------------- */

export type KnowledgeDomain =
  | 'encyclopedia'
  | 'worldEngine'
  | 'lendingIntelligence'
  | 'search'
  | 'resourceEngine'
  | 'financialExecution'; // denial-only: no adapter, no query, no read (§20.1)

export type KnowledgeActor =
  | { kind: 'star' }
  | { kind: 'principal'; principalId: string }
  | { kind: 'worker'; workerId: string; parentPrincipalId: string }
  | { kind: 'angel'; angelId: string };

/** STAR's actor value: STAR reads as actor 'star' under the
 *  default table, with no Registry row (D14). */
export const STAR_ACTOR = { kind: 'star' } as const;

/* --- §4.2A The Angel actor (D21–D24, Angel Revision 2026-12-04) --------- */

/** The Angel class (D22, RULED default): a distinct const from
 *  the principal default — same contents, separate value, so it
 *  can be tightened for Angels alone without touching any
 *  principal's class. */
export const DEFAULT_ANGEL_PERMISSION_CLASS: Permission[] = ['INFORMATIONAL', 'READ_ONLY'];

/** The five ruled Angel rows (D23) — operational sources /
 *  coordination surfaces, NOT D6 domains. */
export type AngelSource = 'telemetry' | 'registry' | 'knowledgeLayer' | 'missions' | 'security';
export const ANGEL_SOURCES: AngelSource[] = [
  'telemetry',
  'registry',
  'knowledgeLayer',
  'missions',
  'security',
];

/** The Angel table (D23, RULED): all five rows READ. Uniform
 *  default for all seven approved Angels. Lives in code, next
 *  to DEFAULT_KNOWLEDGE_ACCESS — never in
 *  mti6_tribe_registry_v1 (Registry §5 refuses Angel rows). */
export const DEFAULT_ANGEL_TABLE: Record<AngelSource, 'READ'> = {
  telemetry: 'READ',
  registry: 'READ',
  knowledgeLayer: 'READ',
  missions: 'READ',
  security: 'READ',
};

/** The Angel D6 rows for the gate (A-OQ-3, RULED Dec 4 ~16:26–
 *  16:29 EST: all four domains READ). Resource Engine is READ
 *  (NOT_CONNECTED for everyone — reads return NO_DATA, never a
 *  denial). Financial Execution is PROHIBITED always. There is
 *  NO settings key (G1-OQ-3 OPEN — Angels have no Settings row;
 *  a read against it is refused as unregistered-for-this-actor). */
export const DEFAULT_ANGEL_KNOWLEDGE_ACCESS: KnowledgeAccess = {
  worldEngine: 'READ',
  encyclopedia: 'READ',
  lendingIntelligence: 'READ',
  search: 'READ',
  resourceEngine: 'READ',
  financialExecution: 'PROHIBITED',
};

export type EncyclopediaQuery =
  | { kind: 'byId'; id: string }
  | { kind: 'children'; parentId: string }
  | { kind: 'title'; q: string }
  | { kind: 'counts' };

export type WorldEngineQuery =
  | { kind: 'node'; id: string }
  | { kind: 'related'; id: string }
  | { kind: 'stats' };

export type LendingQuery =
  | { kind: 'yields' }
  | { kind: 'stablecoins' }
  | { kind: 'protocols' }
  | { kind: 'borrowMorpho' }
  | { kind: 'borrowKamino' }
  | { kind: 'borrow'; protocol: string };

export type SearchQuery =
  | { kind: 'navigation'; q: string }
  | { kind: 'recall'; q: string; budget?: number }
  | { kind: 'web'; q: string }
  | { kind: 'projectKnowledge' };

export type ResourceEngineQuery = { kind: 'status' };
export type FinancialExecutionQuery = { kind: 'none' };

export type KnowledgeQuery =
  | EncyclopediaQuery
  | WorldEngineQuery
  | LendingQuery
  | SearchQuery
  | ResourceEngineQuery
  | FinancialExecutionQuery;

export interface KnowledgeReadRequest {
  actor: KnowledgeActor;
  /** The no-laundering rule (D14): a STAR read performed on
   *  behalf of a principal is checked against BOTH tables — the
   *  stricter wins. */
  onBehalfOf?: string;
  domain: KnowledgeDomain;
  query: KnowledgeQuery;
  /** True actor for telemetry: 'star' for STAR reads, 'system'
   *  for worker/runtime reads, 'owner' for owner-initiated reads,
   *  'angel' for Angel reads (A-OQ-9 — Actor: ANGEL). */
  by: 'owner' | 'star' | 'system' | 'angel';
}

/* --- §4.3 The registration (D8) ----------------------------------------- */

export type KnowledgeSourceStatus = 'LIVE' | 'PARTIAL' | 'NOT_CONNECTED' | 'RESERVED';

export interface KnowledgeSourceRegistration {
  name: string;
  domain: KnowledgeDomain;
  status: KnowledgeSourceStatus;
  owner: string;
  permissionClass: Permission[];
  freshnessPolicy: string;
  provenancePolicy: string;
  readAdapter: string;
  tests: string;
}

const REGISTRATION_FIELDS: (keyof KnowledgeSourceRegistration)[] = [
  'name',
  'domain',
  'status',
  'owner',
  'permissionClass',
  'freshnessPolicy',
  'provenancePolicy',
  'readAdapter',
  'tests',
];

const REGISTRATION_STATUSES: readonly string[] = ['LIVE', 'PARTIAL', 'NOT_CONNECTED', 'RESERVED'];

/** The layer's own validation (§5.2, §20.1): a registration
 *  missing any of the eight required fields is refused at load,
 *  and a registration whose permissionClass includes
 *  TRANSACTIONAL or UNAVAILABLE is refused at load — TRANSACTIONAL
 *  never authorizes a read, and UNAVAILABLE is a system state, not
 *  a grant (UQ-4 RULED Dec 4 ~15:24; extended to this validator by
 *  the Dec 4 open-mandate follow-up). Returns the refusal reason,
 *  or null when the registration is complete and acceptable. Pure:
 *  the focused test pins it on fabricated registrations. */
const PERMISSION_VOCABULARY: readonly string[] = [
  'INFORMATIONAL', 'NAVIGATIONAL', 'READ_ONLY', 'ASSISTED',
  'APPROVAL_REQUIRED', 'TRANSACTIONAL', 'UNAVAILABLE',
];

export function validateKnowledgeRegistration(
  reg: Partial<KnowledgeSourceRegistration> | null | undefined,
): string | null {
  if (!reg || typeof reg !== 'object') return 'registration is missing';
  for (const field of REGISTRATION_FIELDS) {
    const value = reg[field];
    if (value === undefined || value === null) return `registration is missing required field '${field}'`;
    if (field === 'permissionClass') {
      // A bare string ('READ_ONLY') used to slip past every
      // check below — the class is a list or it is refused.
      if (!Array.isArray(value))
        return "registration field 'permissionClass' is not a list";
      if (value.length === 0) return "registration field 'permissionClass' is empty";
      for (const entry of value) {
        if (typeof entry !== 'string' || !PERMISSION_VOCABULARY.includes(entry))
          return `registration permissionClass entry '${String(entry)}' is not a known permission`;
      }
      continue;
    }
    if (typeof value !== 'string')
      return `registration field '${field}' is not a string`;
    if (value.trim() === '') return `registration field '${field}' is empty`;
  }
  if (!REGISTRATION_STATUSES.includes(reg.status as string))
    return `registration status '${String(reg.status)}' is not a known status`;
  if (
    Array.isArray(reg.permissionClass) &&
    (reg.permissionClass as readonly string[]).includes('TRANSACTIONAL')
  )
    return "registration permissionClass includes TRANSACTIONAL — TRANSACTIONAL never authorizes a read";
  if (
    Array.isArray(reg.permissionClass) &&
    (reg.permissionClass as readonly string[]).includes('UNAVAILABLE')
  )
    return "registration permissionClass includes UNAVAILABLE — UNAVAILABLE is a system state, not a grant";
  return null;
}

/** The code registry (§5.1) — the layer's promise about its
 *  sources. Registrations live in code, never storage; a change
 *  updates this registry and the catalog together. */
export const KNOWLEDGE_SOURCES: KnowledgeSourceRegistration[] = [
  {
    name: 'Encyclopedia',
    domain: 'encyclopedia',
    status: 'LIVE',
    owner: 'src/encyclopedia-data.ts (generated)',
    permissionClass: ['READ_ONLY'],
    freshnessPolicy: 'frozen import — no TTL',
    provenancePolicy:
      'source encyclopedia/index; fetchedAt = import/freeze date 2026-11-24; freshness FROZEN; truth UNVERIFIED',
    readAdapter:
      'encyclopediaById / encyclopediaChildren / encyclopediaSearchTitle / encyclopediaCounts (src/knowledge-layer.ts)',
    tests: 'knowledge-test.mjs — gate, provenance, failure responses, ref resolution',
  },
  {
    name: 'World Engine',
    domain: 'worldEngine',
    status: 'PARTIAL',
    owner: 'js/world-engine.js via src/world-engine-bridge.ts',
    permissionClass: ['READ_ONLY'],
    freshnessPolicy: 'frozen run — no TTL (live collection out of v1)',
    provenancePolicy:
      'source world-engine/resolver; fetchedAt = frozen run date 2026-12-04; freshness FROZEN; truth carried from the source record (UNVERIFIED in v1)',
    readAdapter:
      'worldEngineNode / worldEngineRelated / worldEngineStats (src/world-engine-bridge.ts)',
    tests: 'knowledge-test.mjs — frozen graph, node/related/stats',
  },
  {
    name: 'Lending Intelligence',
    domain: 'lendingIntelligence',
    status: 'LIVE',
    owner: 'src/live-data-defillama.ts, src/live-data-borrow.ts via src/live-data-core.ts',
    permissionClass: ['READ_ONLY'],
    freshnessPolicy: 'governed 10-minute TTL',
    provenancePolicy:
      'the governed Observation verbatim; freshness follows the Observation; truth UNVERIFIED (a provider figure the project has not verified)',
    readAdapter:
      'fetchYields / fetchStablecoins / fetchProtocolIndex / fetchMorphoBorrowApy / fetchKaminoBorrowApy (governed)',
    tests: 'knowledge-test.mjs + lending-phase2-fallback-test.mjs / lending-phase2-panel-test.mjs / lending-phase2-label-test.mjs',
  },
  {
    name: 'Search',
    domain: 'search',
    status: 'PARTIAL',
    owner: 'src/app-search-state.ts, src/bot-recall.ts, src/app-types.tsx',
    permissionClass: ['READ_ONLY'],
    freshnessPolicy: 'read time (local/recall); not fetched (web link-out)',
    provenancePolicy:
      'source names the surface (search/navigation, search/recall, search/web-link-out); truth = the underlying record’s truth state',
    readAdapter:
      'searchNavigation / searchRecall / searchWeb / searchProjectKnowledge (src/knowledge-layer.ts)',
    tests: 'knowledge-test.mjs — three surfaces, exclusion guard, caps',
  },
  {
    name: 'Resource Engine',
    domain: 'resourceEngine',
    status: 'NOT_CONNECTED',
    owner: 'js/resource-engine.js (vanilla; no src/ surface)',
    permissionClass: ['READ_ONLY'],
    freshnessPolicy: '— (no reads served)',
    provenancePolicy: '— (no reads served)',
    readAdapter: 'none in v1',
    tests: 'none in v1 — knowledge-test.mjs pins NO_DATA "Resource Engine not connected"',
  },
  {
    name: 'Financial Execution',
    domain: 'financialExecution',
    status: 'RESERVED',
    owner: '— (no source module; denial-only registration)',
    permissionClass: ['READ_ONLY'],
    freshnessPolicy: '— (no reads served)',
    provenancePolicy: '— (no reads served; every read is denied at the gate)',
    readAdapter: 'none — Financial Execution has no read adapter; every read is denied',
    tests: 'knowledge-test.mjs — financialExecution always DENIED',
  },
];

/** The refusal reason for a domain whose registration fails
 *  validation, or null when the domain's registration is
 *  complete. Computed at load; a refused registration is never
 *  read through. */
const REGISTRATION_REFUSALS = new Map<string, string>();
for (const reg of KNOWLEDGE_SOURCES) {
  const refusal = validateKnowledgeRegistration(reg);
  if (refusal) REGISTRATION_REFUSALS.set(reg.domain, refusal);
}

export function registrationRefusal(domain: KnowledgeDomain): string | null {
  return REGISTRATION_REFUSALS.get(domain) ?? null;
}

/* --- Frozen provenance constants ---------------------------------------- */

/** Encyclopedia import/freeze date (Batch C, owner freeze
 *  2026-11-24). The layer reports the frozen provenance, never
 *  "just fetched". */
export const ENCYCLOPEDIA_FREEZE_DATE = '2026-11-24';

/* --- §7 The gate ---------------------------------------------------------- */

export interface ActorAccess {
  permissionClass: Permission[];
  knowledgeAccess: KnowledgeAccess;
  /** True when the values are the defaults because no Registry
   *  row is stored for this principal (spec §10 — the provenance
   *  note says so). */
  defaultsApplied: boolean;
}

/** Resolve an actor to its effective permission class and
 *  knowledge-access table. PURE — no storage, no side effects.
 *  STAR reads under the defaults (D14). A principal reads under
 *  its Registry row, or the defaults when no row is stored (§10).
 *  A worker reads under its PARENT principal's table — ceiling =
 *  parent ceiling (D15); the worker has no table of its own.
 *  Returns null for an unknown actor: a non-canonical principal
 *  id, a worker with an empty id, or a worker whose parent
 *  principal is not canonical (no worker records exist yet, so
 *  the parent is the only worker fact the layer can check). */
const KNOWLEDGE_ACCESS_KEYS: (keyof KnowledgeAccess)[] = [
  'worldEngine', 'encyclopedia', 'lendingIntelligence', 'search',
  'resourceEngine', 'settings', 'financialExecution',
];
const KNOWLEDGE_ACCESS_LEVELS: readonly string[] = ['READ', 'RESTRICTED', 'PROHIBITED'];

/** Sanitize a stored Registry row (Wave7): rows arrive from
 *  storage JSON, so a malformed row must never crash the gate
 *  and never widen access. Unknown permissions/levels/keys are
 *  dropped; a row whose class is not a list resolves to an
 *  EMPTY class, which step 3 denies — a present-but-broken row
 *  is a denial, never a silent fall back to defaults (that
 *  would widen a tightened principal back to READ). */
function sanitizeRegistryRow(row: RegistryRowLike): ActorAccess {
  const rawClass = (row as { permissionClass?: unknown }).permissionClass;
  const permissionClass = Array.isArray(rawClass)
    ? (rawClass.filter(
        (p): p is Permission =>
          typeof p === 'string' && PERMISSION_VOCABULARY.includes(p),
      ) as Permission[])
    : [];
  const rawAccess = (row as { knowledgeAccess?: unknown }).knowledgeAccess;
  const knowledgeAccess = {} as KnowledgeAccess;
  if (rawAccess && typeof rawAccess === 'object') {
    for (const key of KNOWLEDGE_ACCESS_KEYS) {
      const level = (rawAccess as Record<string, unknown>)[key];
      if (typeof level === 'string' && KNOWLEDGE_ACCESS_LEVELS.includes(level))
        knowledgeAccess[key] = level as KnowledgeAccessLevel;
    }
  }
  // Financial execution is PROHIBITED by construction, whatever
  // a stored row claims — no row can widen it to READ.
  knowledgeAccess.financialExecution = 'PROHIBITED';
  return { permissionClass, knowledgeAccess, defaultsApplied: false };
}

export function resolveActorAccess(
  actor: KnowledgeActor,
  rows: RegistryRowMap,
  hooks: AngelHooks = NO_ANGEL_HOOKS,
): ActorAccess | null {
  if (!actor || typeof actor !== 'object') return null;
  if (!rows || typeof rows !== 'object') rows = {};
  if (actor.kind === 'star') {
    return {
      permissionClass: [...DEFAULT_PERMISSION_CLASS],
      knowledgeAccess: { ...DEFAULT_KNOWLEDGE_ACCESS },
      defaultsApplied: false,
    };
  }
  if (actor.kind === 'principal') {
    // DAN → MANASSEH (owner ruling 2026-12-14).
    const principalId = resolvePrincipalAlias(actor.principalId);
    if (!isCanonicalPrincipalId(principalId)) return null;
    const row = rows[principalId];
    if (!row) {
      return {
        permissionClass: [...DEFAULT_PERMISSION_CLASS],
        knowledgeAccess: { ...DEFAULT_KNOWLEDGE_ACCESS },
        defaultsApplied: true,
      };
    }
    return sanitizeRegistryRow(row);
  }
  if (actor.kind === 'worker') {
    if (typeof actor.workerId !== 'string' || actor.workerId.trim() === '') return null;
    const parentPrincipalId = resolvePrincipalAlias(actor.parentPrincipalId);
    if (!isCanonicalPrincipalId(parentPrincipalId)) return null;
    const row = rows[parentPrincipalId];
    if (!row) {
      return {
        permissionClass: [...DEFAULT_PERMISSION_CLASS],
        knowledgeAccess: { ...DEFAULT_KNOWLEDGE_ACCESS },
        defaultsApplied: true,
      };
    }
    return sanitizeRegistryRow(row);
  }
  if (actor.kind === 'angel') {
    // D21: validated by isApprovedAngel(). A non-string/empty
    // id, an id naming no entry, or an UNVERIFIED Angel all
    // return null — the gate's step 2 turns that into DENIED
    // (an UNVERIFIED Angel is distinguished there as "Angel not
    // approved", A-OQ-12). An approved Angel reads under the
    // Angel class (D22) and the Angel table (D23).
    if (typeof actor.angelId !== 'string' || actor.angelId.trim() === '') return null;
    if (!hooks.angelEntry(actor.angelId)?.approved) return null;
    return {
      permissionClass: [...DEFAULT_ANGEL_PERMISSION_CLASS],
      knowledgeAccess: { ...DEFAULT_ANGEL_KNOWLEDGE_ACCESS },
      defaultsApplied: false,
    };
  }
  return null;
}

export type GateAxis = 'actor' | 'permissionClass' | 'knowledgeAccess' | 'noLaundering';

export type GateVerdict =
  | { verdict: 'ALLOWED'; access: ActorAccess }
  | { verdict: 'DENIED'; axis: GateAxis; reason: string; deniedFor: string }
  | { verdict: 'NOT_REGISTERED'; reason: string }
  | { verdict: 'NOT_CONNECTED'; reason: string };

export function actorLabel(actor: KnowledgeActor, hooks: AngelHooks = NO_ANGEL_HOOKS): string {
  if (!actor || typeof actor !== 'object') return 'unknown actor';
  if (actor.kind === 'star') return 'star';
  if (actor.kind === 'principal') return resolvePrincipalAlias(actor.principalId);
  if (actor.kind === 'angel') return hooks.angelEntry(actor.angelId)?.name ?? actor.angelId;
  if (actor.kind === 'worker')
    return `worker ${actor.workerId} of ${resolvePrincipalAlias(actor.parentPrincipalId)}`;
  return 'unknown actor';
}

/** The gate (§7.1) — checked in this order, every read, no
 *  exceptions. Rows default to a fresh read of the Registry key
 *  at read time, every time (§7.3: the gate never caches a
 *  verdict — a principal whose table is tightened mid-session
 *  is denied on the next read). The optional rows argument
 *  exists so the ceiling can be exercised as a pure function
 *  over a supplied parent table. */
export function checkAccess(
  request: KnowledgeReadRequest,
  rows: RegistryRowMap,
  hooks: AngelHooks = NO_ANGEL_HOOKS,
): GateVerdict {
  // DAN → MANASSEH (owner ruling 2026-12-14).
  if (request.onBehalfOf !== undefined) request = { ...request, onBehalfOf: resolvePrincipalAlias(request.onBehalfOf) };

  // Step 1 — Registration.
  const registration = KNOWLEDGE_SOURCES.find((r) => r.domain === request.domain);
  if (!registration) return { verdict: 'NOT_REGISTERED', reason: 'domain not registered' };
  const refusal = REGISTRATION_REFUSALS.get(request.domain);
  if (refusal)
    return { verdict: 'NOT_REGISTERED', reason: `registration refused — ${refusal}` };

  // Step 2 — Actor. An Angel id naming an UNVERIFIED entry is
  // denied as "Angel not approved" (A-OQ-12 — the denial names
  // the Angel and the reason); "unknown actor" remains only for
  // ids naming no entry at all, and for empty ids. A malformed
  // actor (null, non-object, unknown kind) denies here too —
  // the gate never throws on actor shape (Wave7).
  if (request.actor && typeof request.actor === 'object' && request.actor.kind === 'angel') {
    const entry =
      typeof request.actor.angelId === 'string' ? hooks.angelEntry(request.actor.angelId) : null;
    if (entry !== null && !entry.approved) {
      return {
        verdict: 'DENIED',
        axis: 'actor',
        reason: 'Angel not approved',
        deniedFor: entry.name,
      };
    }
  }
  const access = resolveActorAccess(request.actor, rows, hooks);
  if (!access) {
    return {
      verdict: 'DENIED',
      axis: 'actor',
      reason: 'unknown actor',
      deniedFor: actorLabel(request.actor, hooks),
    };
  }

  // Step 3 — Axis 1: permission class must include READ_ONLY.
  if (!access.permissionClass.includes('READ_ONLY')) {
    return {
      verdict: 'DENIED',
      axis: 'permissionClass',
      reason: 'permission class does not include READ_ONLY',
      deniedFor: actorLabel(request.actor, hooks),
    };
  }

  // Step 4 — Axis 2: knowledgeAccess[domain] must be READ. On a
  // knowledge domain only READ allows a record read (D20). A
  // missing row (undefined — Angels have no Settings row, G1-OQ-3)
  // denies as unregistered-for-this-actor, never as a level.
  const level = access.knowledgeAccess[request.domain as keyof KnowledgeAccess];
  if (level !== 'READ') {
    return {
      verdict: 'DENIED',
      axis: 'knowledgeAccess',
      reason:
        level === undefined
          ? `${request.domain} has no row for this actor`
          : `${request.domain} is ${level}`,
      deniedFor: actorLabel(request.actor, hooks),
    };
  }

  // Step 5 — No laundering (STAR only): an onBehalfOf read is
  // checked against BOTH tables — the stricter wins (D14).
  // Angel actors never act onBehalfOf a principal (A-OQ-10):
  // the gate refuses one if offered.
  if (request.actor.kind === 'angel' && request.onBehalfOf !== undefined) {
    return {
      verdict: 'DENIED',
      axis: 'noLaundering',
      reason: 'Angels do not act onBehalfOf',
      deniedFor: actorLabel(request.actor, hooks),
    };
  }
  if (request.onBehalfOf !== undefined) {
    if (!isCanonicalPrincipalId(request.onBehalfOf)) {
      return {
        verdict: 'DENIED',
        axis: 'noLaundering',
        reason: 'unknown beneficiary',
        deniedFor: request.onBehalfOf,
      };
    }
    const beneficiary = resolveActorAccess(
      { kind: 'principal', principalId: request.onBehalfOf },
      rows,
      hooks,
    );
    // Both beneficiary axes (Wave7): the stricter table wins on
    // permission class AND knowledge access — a beneficiary
    // whose class lacks READ_ONLY cannot be read for, even when
    // their domain row says READ.
    if (!beneficiary || !beneficiary.permissionClass.includes('READ_ONLY')) {
      return {
        verdict: 'DENIED',
        axis: 'permissionClass',
        reason: 'permission class does not include READ_ONLY',
        deniedFor: request.onBehalfOf,
      };
    }
    const beneficiaryLevel = beneficiary.knowledgeAccess[request.domain as keyof KnowledgeAccess];
    if (beneficiaryLevel !== 'READ') {
      return {
        verdict: 'DENIED',
        axis: 'knowledgeAccess',
        reason:
          beneficiaryLevel === undefined
            ? `${request.domain} has no row for ${request.onBehalfOf}`
            : `${request.domain} is ${beneficiaryLevel} for ${request.onBehalfOf}`,
        deniedFor: request.onBehalfOf,
      };
    }
  }

  // Step 6 — Domain status.
  if (registration.status === 'NOT_CONNECTED') {
    return {
      verdict: 'NOT_CONNECTED',
      reason:
        request.domain === 'resourceEngine'
          ? 'Resource Engine not connected'
          : `${registration.name} is not connected`,
    };
  }
  if (registration.status === 'RESERVED') {
    return {
      verdict: 'NOT_CONNECTED',
      reason: `${registration.name} has no read surface`,
    };
  }

  // Step 7 — Execute (the caller calls the adapter).
  return { verdict: 'ALLOWED', access };
}

/** The denial note (§7.2, O1 wording): "Not permitted for
 *  <actor> — <axis> denies <domain>." The axis names the level
 *  on a knowledge-access denial (D20: RESTRICTED vs PROHIBITED
 *  is named). */
export function denialNote(
  deniedFor: string,
  axis: GateAxis,
  domain: KnowledgeDomain,
  level?: string,
): string {
  const axisText =
    axis === 'actor'
      ? 'unknown actor'
      : axis === 'permissionClass'
        ? 'permission class'
        : 'knowledge access';
  return `Not permitted for ${deniedFor} — ${axisText} denies ${domain}${level ? ` (${level})` : ''}.`;
}

/** The principal id an actor's events are attributed to (spec
 *  §18, O5): 'star' for STAR reads, the principal id for a
 *  principal, the parent principal for a worker, 'angel' for an
 *  Angel (the category marker — an Angel id cannot honestly sit
 *  in principalId; the specific Angel rides in `angelId`). */
export function actorEventPrincipal(actor: KnowledgeActor): string {
  if (!actor || typeof actor !== 'object') return 'unknown actor';
  if (actor.kind === 'star') return 'star';
  if (actor.kind === 'principal') return resolvePrincipalAlias(actor.principalId);
  if (actor.kind === 'angel') return 'angel';
  if (actor.kind === 'worker') return resolvePrincipalAlias(actor.parentPrincipalId);
  return 'unknown actor';
}

/** The Angel id an event is attributed to, when the actor is an
 *  Angel (A-OQ-9 — Actor: ANGEL, ActorId: the approved Angel);
 *  undefined for every other actor. */
export function angelIdOf(actor: KnowledgeActor): string | undefined {
  if (!actor || typeof actor !== 'object') return undefined;
  return actor.kind === 'angel' ? actor.angelId : undefined;
}

/** The principal id a read event is attributed to (spec §18,
 *  O5). A laundering denial is attributed to the beneficiary. */
export function eventPrincipalId(
  request: KnowledgeReadRequest,
  deniedFor?: string,
): string {
  if (deniedFor && request.onBehalfOf !== undefined && deniedFor === request.onBehalfOf)
    return request.onBehalfOf;
  return actorEventPrincipal(request.actor);
}

/** The Angel id a read event is attributed to (A-OQ-9):
 *  the actor's Angel id when the actor is an Angel, undefined
 *  otherwise. Paired with eventPrincipalId at every event site. */
export function eventAngelId(request: KnowledgeReadRequest): string | undefined {
  return angelIdOf(request.actor);
}

/* --- Record builders (provenance on every return, §15) ------------------ */

/** Find a secret-shaped key, recursively (§20.2): a record
 *  carrying a secret-shaped field is refused, never returned.
 *  'tokenAddress' is NOT secret-shaped — it is a public contract
 *  address the protocol index carries (checked by the test);
 *  neither are 'publicKey'/'tokenSymbol'/'tokenId' (public
 *  identifiers). Wave7 shapes added: passphrase, mnemonic,
 *  refresh/session/id tokens, authorization/cookie headers,
 *  signing/master keys, jwt. Iterative with an explicit stack
 *  (Wave7): a deeply nested record is refused-or-cleared, it
 *  never stack-overflows the gate; cycles are visited once. */
const SECRET_KEY_RE =
  /password|passwd|passphrase|private[_-]?key|mnemonic|seed|secret|api[_-]?key|access[_-]?token|auth[_-]?token|refresh[_-]?token|session[_-]?token|id[_-]?token|bearer|credential|client[_-]?secret|authorization|cookie|signing[_-]?key|master[_-]?key|\bjwt\b|jwt[_-]/i;

export function findSecretShapedKey(value: unknown): string | null {
  if (!value || typeof value !== 'object') return null;
  const seen = new Set<object>();
  const stack: object[] = [value as object];
  while (stack.length > 0) {
    const current = stack.pop() as object;
    if (seen.has(current)) continue;
    seen.add(current);
    if (Array.isArray(current)) {
      for (const item of current) {
        if (item && typeof item === 'object') stack.push(item as object);
      }
      continue;
    }
    for (const key of Object.keys(current as Record<string, unknown>)) {
      if (SECRET_KEY_RE.test(key)) return key;
      let child: unknown;
      try {
        child = (current as Record<string, unknown>)[key];
      } catch {
        // A throwing getter is not a readable record field —
        // refuse by naming the key rather than crash or pass.
        return key;
      }
      if (child && typeof child === 'object') stack.push(child as object);
    }
  }
  return null;
}

/* --- Provenance / record honesty (Wave7) -------------------------------- */

const FRESHNESS_VOCABULARY: readonly string[] = ['LIVE', 'CACHED', 'STALE', 'FROZEN', 'UNKNOWN'];
const TRUTH_VOCABULARY: readonly string[] = ['VERIFIED', 'UNVERIFIED', 'UNKNOWN', 'NO_DATA'];
const RESULT_VOCABULARY: readonly string[] = ['OK', 'DENIED', 'EMPTY', 'FAILED', 'UNKNOWN', 'NO_DATA'];

/** Machine-checkable provenance honesty (§15): returns every
 *  violation, [] when honest. Rules are the ones the record
 *  builders already keep — source/sourceRef/note always named
 *  (never empty), freshness/truth from their vocabularies
 *  (NULL/UNKNOWN/NO_DATA never conflated), fetchedAt null or a
 *  real date, and FROZEN always carries its freeze date (a
 *  frozen record with no date is claiming a freeze it cannot
 *  date). LIVE/CACHED may carry fetchedAt null only where the
 *  governed Observation itself had none (lending) — that stays
 *  representable and is not flagged here. */
export function validateKnowledgeProvenance(
  provenance: Partial<KnowledgeProvenance> | null | undefined,
): string[] {
  const violations: string[] = [];
  if (!provenance || typeof provenance !== 'object') return ['provenance is missing'];
  for (const field of ['source', 'sourceRef', 'note'] as const) {
    const value = provenance[field];
    if (typeof value !== 'string' || value.trim() === '')
      violations.push(`provenance.${field} is empty`);
  }
  if (typeof provenance.freshness !== 'string' || !FRESHNESS_VOCABULARY.includes(provenance.freshness))
    violations.push(`provenance.freshness '${String(provenance.freshness)}' is not a known freshness`);
  if (typeof provenance.truth !== 'string' || !TRUTH_VOCABULARY.includes(provenance.truth))
    violations.push(`provenance.truth '${String(provenance.truth)}' is not a known truth state`);
  if (provenance.fetchedAt !== null) {
    if (typeof provenance.fetchedAt !== 'string' || Number.isNaN(Date.parse(provenance.fetchedAt)))
      violations.push('provenance.fetchedAt is neither null nor a valid date');
  } else if (provenance.freshness === 'FROZEN') {
    violations.push('provenance.freshness is FROZEN but fetchedAt is null — the freeze is undated');
  }
  return violations;
}

/** Whole-record honesty: provenance rules plus the result/record
 *  contract from KnowledgeRecord (record null exactly when the
 *  result is not OK, except EMPTY carrying the empty list), the
 *  pinned denial shape (DENIED: no fetch date, truth NO_DATA —
 *  a denial never dresses as data), and the secret-shaped
 *  refusal (§20.2) re-checked on the carried record. */
export function knowledgeRecordViolations(
  record: Partial<KnowledgeRecord<unknown>> | null | undefined,
): string[] {
  if (!record || typeof record !== 'object') return ['record is missing'];
  const violations = validateKnowledgeProvenance(record.provenance);
  if (typeof record.domain !== 'string' || record.domain.trim() === '')
    violations.push('record.domain is empty');
  if (typeof record.result !== 'string' || !RESULT_VOCABULARY.includes(record.result)) {
    violations.push(`record.result '${String(record.result)}' is not a known result`);
    return violations;
  }
  if (record.result === 'OK' && (record.record === null || record.record === undefined))
    violations.push('record.result is OK but record is null');
  if (record.result === 'EMPTY' && !(Array.isArray(record.record) && record.record.length === 0))
    violations.push('record.result is EMPTY but record is not the empty list');
  if (
    record.result !== 'OK' && record.result !== 'EMPTY' &&
    record.record !== null && record.record !== undefined
  )
    violations.push(`record.result is ${record.result} but a record value is carried`);
  if (record.result === 'DENIED' && record.provenance) {
    if (record.provenance.fetchedAt !== null)
      violations.push('DENIED record carries a fetchedAt — a denial fetched nothing');
    if (record.provenance.truth !== 'NO_DATA')
      violations.push('DENIED record truth is not NO_DATA');
  }
  if (record.record !== null && record.record !== undefined) {
    const secretKey = findSecretShapedKey(record.record);
    if (secretKey) violations.push(`record carries secret-shaped field '${secretKey}'`);
  }
  return violations;
}

/* --- F2-OPEN-1 flag (flag only — Wave6 security owns F2) ---------------- */

/** F2-OPEN-1, flagged not fixed (Wave7 lane E): the Knowledge
 *  Layer direct-adapter bypass stays OPEN. This gate governs
 *  reads that come through it; it does not close direct source
 *  imports, and nothing here changes F2 importer pins. Closure
 *  is the Wave6 security lane's / Daniel's ruling, never
 *  declared from this module. */
export const F2_OPEN_1_FLAG = {
  id: 'F2-OPEN-1',
  status: 'OPEN',
  owner: 'Wave6 security lane',
  note: 'Knowledge Layer direct-adapter bypass remains open; the 7-step gate governs gated reads only and does not close direct imports.',
} as const;
