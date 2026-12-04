/**
 * Knowledge Layer (Priority 3 of the owner's multi-track bot plan;
 * Knowledge Layer spec, frozen Dec 3, 2026; owner rulings O1–O7
 * all option (a)).
 *
 * THE SINGLE GOVERNED READ PATH (D1). STAR, the 12 Tribe
 * principals, and future workers read knowledge ONLY through
 * knowledgeRead() (async, all domains) or knowledgeReadSync()
 * (sync, sync domains only — see below). One gate, one provenance
 * shape, one set of truth rules, applied consistently to every
 * reader. The per-domain readers in this module are the layer's
 * own adapters; workforce code that calls them directly bypasses
 * the gate, and the §23 no-direct-read grep treats that as a
 * defect in the caller, not a second read path.
 *
 * TWO-AXIS PERMISSION MODEL (D2, FROZEN). A read is allowed only
 * if BOTH axes allow: (a) the actor's permission class includes
 * READ_ONLY, AND (b) the actor's knowledgeAccess[domain] is READ.
 * No third axis (no quotas, no per-record ACLs). On a knowledge
 * domain only READ allows a record read — RESTRICTED and
 * PROHIBITED both deny, and the denial note names the actual
 * level (D20).
 *
 * GATE ORDER (§7.1, FROZEN): registration → actor → axis 1
 * (READ_ONLY) → axis 2 (knowledgeAccess[domain] === READ) →
 * no-laundering (STAR onBehalfOf, stricter wins) → domain status
 * → execute. A denial is existence-neutral: it names the actor,
 * the domain, and the axis — never the record.
 *
 * TRUTH RULES (§13, FROZEN, layer-wide). UNKNOWN ≠ 0. NO DATA ≠
 * 0. No synthesis, no guessing, no backfilling, no derived borrow
 * rates, no silent substitutions. Truth is carried unchanged from
 * its source — never upgraded, never downgraded.
 *
 * FAILURE RESPONSES (§16). EMPTY / FAILED / UNKNOWN / NO_DATA are
 * four distinct answers, never conflated; DENIED is a fifth
 * outcome, never reported as NO_DATA. Failures name the cause.
 * EMPTY is not logged; UNKNOWN is logged; FAILED is logged.
 *
 * knowledgeReadSync: the STAR local brain (star-local-core.ts)
 * and the STAR snapshot (star-context.ts) are synchronous callers
 * — answerLocally() and buildStarSystemPrompt() are sync, and
 * their caller (app-star.ts) is outside this build's edit list,
 * so they cannot await. knowledgeReadSync runs the SAME gate and
 * the SAME adapters as knowledgeRead; the only difference is
 * that the lending domain (whose adapters are async network
 * fetches) is refused with FAILED "lending reads are
 * asynchronous — call knowledgeRead", never a partial or
 * synchronous fetch. This is a second calling convention over one
 * governed path, not a second path — documented here because the
 * spec's §12 seam names knowledgeRead() alone.
 *
 * EXTENSIONS WITH REASONS (frozen rules untouched; each is a
 * query the spec's §9.2 migration requires but §6 does not name):
 *  - encyclopedia 'counts' query: §9.2 requires the snapshot's
 *    ENCYCLOPEDIA_COUNTS import to migrate to a layer read; §6.1
 *    offers no counts query. The counts are the generated
 *    ENCYCLOPEDIA_COUNTS constant, returned verbatim with the
 *    same frozen provenance as any encyclopedia record — no new
 *    source, no new truth.
 *  - search 'projectKnowledge' query: §9.2 requires the
 *    snapshot's projectKnowledgeSummary() import to migrate; the
 *    Search contract's recall surface returns ranked items, not
 *    the feed summary the snapshot line needs. The layer wraps
 *    the existing projectKnowledgeSummary() verbatim with
 *    provenance — no new source, no new truth.
 *  - 'financialExecution' as a request domain, with a
 *    denial-only registration (no adapter, no query, no read):
 *    §20.1 requires its only layer behavior to be the denial,
 *    and the gate's own example (§7.1 step 4: READ_ONLY +
 *    Financial Execution PROHIBITED = Denied) can only be
 *    expressed if the domain passes step 1 (registration) and
 *    fails at step 4 (axis 2). The registration exists only to
 *    carry that denial; the catalog's five source rows are
 *    unchanged.
 *  - lending 'borrow' query naming an uncovered protocol
 *    (aave-v2, compound-v3, sparklend): §6.3 requires those to
 *    return NO_DATA with the reason named. The query is the
 *    mechanism that names the protocol.
 *
 * WHAT THIS MODULE NEVER DOES: no writes to any source (the only
 * writes are its own telemetry events, §18); no financial
 * execution; no model call, no generated prose, no paraphrase;
 * no new fetch paths (only governed() and the gateway's existing
 * actions); no execution calls anywhere; no secrets — a record
 * carrying a secret-shaped field is refused recursively, never
 * returned (§20.2). IndexedDB stays v3; registrations live in
 * code, never storage.
 */
import { ENCYCLOPEDIA_COUNTS, ENCYCLOPEDIA_INDEX, type EncyclopediaIndexEntry } from './encyclopedia-data';
import {
  fetchProtocolIndex,
  fetchStablecoins,
  fetchYields,
  type PoolYield,
  type ProtocolIndexEntry,
  type StablecoinObs,
} from './live-data-defillama';
import { fetchKaminoBorrowApy, fetchMorphoBorrowApy, type BorrowRow } from './live-data-borrow';
import type { Observation } from './live-data-core';
import { WORLDS, webSearchUrl, type WorldDef } from './app-types';
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { recallFor, type RecallItem } from './bot-recall';
import { projectKnowledgeSummary, type ProjectKnowledgeSummary } from './project-knowledge';
import { loadMissions, missionProgressLine } from './missions';
import type { Mission } from './missions';
import { loadTasks } from './worker-tasks';
import type { WorkerTask } from './worker-tasks';
import { loadTelemetryRuns } from './mission-telemetry';
import type { MissionTelemetryRun } from './mission-telemetry';
import { loadMissionEvents } from './mission-events';
import type { MissionEvent } from './mission-events';
import { loadRegistryEvents } from './registry-events';
import type { RegistryEvent } from './registry-events';
import { loadAngelStore } from './angel-security';
import { getAngel, isApprovedAngel } from './angel-registry';
import { TRIBE_PRINCIPALS } from './worlds-data';
import {
  DEFAULT_KNOWLEDGE_ACCESS,
  DEFAULT_PERMISSION_CLASS,
  isCanonicalPrincipalId,
  loadRegistryRows,
  missionQueueFor,
  type KnowledgeAccess,
  type RegistryRowMap,
} from './tribe-registry';
import type { Permission } from './permissions';
import { recordKnowledgeEvent, loadKnowledgeEvents } from './knowledge-events';
import type { KnowledgeEvent } from './knowledge-events';
import { loadAuditEvents, type AuditAction, type AuditActor, type AuditGateType } from './audit-trail';
import {
  WORLD_ENGINE_RUN_DATE,
  WorldEngineBridgeError,
  worldEngineNode,
  worldEngineRelated,
  worldEngineStats,
  type WorldEngineNeighbor,
  type WorldEngineNode,
} from './world-engine-bridge';

/* --- §4.1 The unified return ------------------------------------------- */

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
export const STAR_ACTOR: KnowledgeActor = { kind: 'star' };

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
 *  default for all four approved Angels. Lives in code, next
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
export function validateKnowledgeRegistration(
  reg: Partial<KnowledgeSourceRegistration> | null | undefined,
): string | null {
  if (!reg || typeof reg !== 'object') return 'registration is missing';
  for (const field of REGISTRATION_FIELDS) {
    const value = reg[field];
    if (value === undefined || value === null) return `registration is missing required field '${field}'`;
    if (typeof value === 'string' && value.trim() === '')
      return `registration field '${field}' is empty`;
    if (Array.isArray(value) && value.length === 0)
      return `registration field '${field}' is empty`;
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
export function resolveActorAccess(
  actor: KnowledgeActor,
  rows: RegistryRowMap,
): ActorAccess | null {
  if (!actor || typeof actor !== 'object') return null;
  if (actor.kind === 'star') {
    return {
      permissionClass: [...DEFAULT_PERMISSION_CLASS],
      knowledgeAccess: { ...DEFAULT_KNOWLEDGE_ACCESS },
      defaultsApplied: false,
    };
  }
  if (actor.kind === 'principal') {
    if (!isCanonicalPrincipalId(actor.principalId)) return null;
    const row = rows[actor.principalId];
    if (!row) {
      return {
        permissionClass: [...DEFAULT_PERMISSION_CLASS],
        knowledgeAccess: { ...DEFAULT_KNOWLEDGE_ACCESS },
        defaultsApplied: true,
      };
    }
    return {
      permissionClass: [...row.permissionClass],
      knowledgeAccess: { ...row.knowledgeAccess },
      defaultsApplied: false,
    };
  }
  if (actor.kind === 'worker') {
    if (typeof actor.workerId !== 'string' || actor.workerId.trim() === '') return null;
    if (!isCanonicalPrincipalId(actor.parentPrincipalId)) return null;
    const row = rows[actor.parentPrincipalId];
    if (!row) {
      return {
        permissionClass: [...DEFAULT_PERMISSION_CLASS],
        knowledgeAccess: { ...DEFAULT_KNOWLEDGE_ACCESS },
        defaultsApplied: true,
      };
    }
    return {
      permissionClass: [...row.permissionClass],
      knowledgeAccess: { ...row.knowledgeAccess },
      defaultsApplied: false,
    };
  }
  if (actor.kind === 'angel') {
    // D21: validated by isApprovedAngel(). A non-string/empty
    // id, an id naming no entry, or an UNVERIFIED Angel all
    // return null — the gate's step 2 turns that into DENIED
    // (an UNVERIFIED Angel is distinguished there as "Angel not
    // approved", A-OQ-12). An approved Angel reads under the
    // Angel class (D22) and the Angel table (D23).
    if (typeof actor.angelId !== 'string' || actor.angelId.trim() === '') return null;
    if (!isApprovedAngel(actor.angelId)) return null;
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

export function actorLabel(actor: KnowledgeActor): string {
  if (!actor || typeof actor !== 'object') return 'unknown actor';
  if (actor.kind === 'star') return 'star';
  if (actor.kind === 'principal') return actor.principalId;
  if (actor.kind === 'angel') return getAngel(actor.angelId)?.name ?? actor.angelId;
  return `worker ${actor.workerId} of ${actor.parentPrincipalId}`;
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
  rows: RegistryRowMap = loadRegistryRows(),
): GateVerdict {
  // Step 1 — Registration.
  const registration = KNOWLEDGE_SOURCES.find((r) => r.domain === request.domain);
  if (!registration) return { verdict: 'NOT_REGISTERED', reason: 'domain not registered' };
  const refusal = REGISTRATION_REFUSALS.get(request.domain);
  if (refusal)
    return { verdict: 'NOT_REGISTERED', reason: `registration refused — ${refusal}` };

  // Step 2 — Actor. An Angel id naming an UNVERIFIED entry is
  // denied as "Angel not approved" (A-OQ-12 — the denial names
  // the Angel and the reason); "unknown actor" remains only for
  // ids naming no entry at all, and for empty ids.
  if (request.actor.kind === 'angel') {
    const entry =
      typeof request.actor.angelId === 'string' ? getAngel(request.actor.angelId) : null;
    if (entry !== null && !isApprovedAngel(request.actor.angelId)) {
      return {
        verdict: 'DENIED',
        axis: 'actor',
        reason: 'Angel not approved',
        deniedFor: entry.name,
      };
    }
  }
  const access = resolveActorAccess(request.actor, rows);
  if (!access) {
    return {
      verdict: 'DENIED',
      axis: 'actor',
      reason: 'unknown actor',
      deniedFor: actorLabel(request.actor),
    };
  }

  // Step 3 — Axis 1: permission class must include READ_ONLY.
  if (!access.permissionClass.includes('READ_ONLY')) {
    return {
      verdict: 'DENIED',
      axis: 'permissionClass',
      reason: 'permission class does not include READ_ONLY',
      deniedFor: actorLabel(request.actor),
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
      deniedFor: actorLabel(request.actor),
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
      deniedFor: actorLabel(request.actor),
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
    );
    const beneficiaryLevel = beneficiary?.knowledgeAccess[request.domain as keyof KnowledgeAccess];
    if (beneficiaryLevel !== 'READ') {
      return {
        verdict: 'DENIED',
        axis: 'knowledgeAccess',
        reason: `${request.domain} is ${beneficiaryLevel} for ${request.onBehalfOf}`,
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
  if (actor.kind === 'principal') return actor.principalId;
  if (actor.kind === 'angel') return 'angel';
  return actor.parentPrincipalId;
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
 *  address the protocol index carries (checked by the test). */
const SECRET_KEY_RE =
  /password|passwd|private[_-]?key|seed|secret|api[_-]?key|access[_-]?token|auth[_-]?token|bearer|credential|client[_-]?secret/i;

export function findSecretShapedKey(value: unknown, seen = new Set<object>()): string | null {
  if (!value || typeof value !== 'object') return null;
  if (seen.has(value as object)) return null;
  seen.add(value as object);
  if (Array.isArray(value)) {
    for (const item of value) {
      const hit = findSecretShapedKey(item, seen);
      if (hit) return hit;
    }
    return null;
  }
  for (const key of Object.keys(value as Record<string, unknown>)) {
    if (SECRET_KEY_RE.test(key)) return key;
    const hit = findSecretShapedKey((value as Record<string, unknown>)[key], seen);
    if (hit) return hit;
  }
  return null;
}

/** Wrap a value in its KnowledgeRecord. The single place every
 *  adapter builds its return — so the secret guard applies to
 *  every domain, and no function returns a bare record. A
 *  secret-shaped field turns an OK into a FAILED refusal. */
function wrapRecord<T>(
  domain: KnowledgeDomain,
  record: T,
  provenance: KnowledgeProvenance,
  result: KnowledgeResult = 'OK',
): KnowledgeRecord<T> {
  if (result === 'OK' && record !== null && record !== undefined) {
    const secretKey = findSecretShapedKey(record);
    if (secretKey) {
      return {
        domain,
        record: null,
        result: 'FAILED',
        provenance: {
          source: provenance.source,
          sourceRef: provenance.sourceRef,
          fetchedAt: null,
          freshness: 'UNKNOWN',
          truth: 'NO_DATA',
          note: `Record refused — secret-shaped field '${secretKey}' present; the record is never returned.`,
        },
      };
    }
  }
  return { domain, record, provenance, result };
}

function emptyRecord<T>(
  domain: KnowledgeDomain,
  source: string,
  sourceRef: string,
  note: string,
): KnowledgeRecord<T[]> {
  return {
    domain,
    record: [],
    result: 'EMPTY',
    provenance: { source, sourceRef, fetchedAt: null, freshness: 'UNKNOWN', truth: 'NO_DATA', note },
  };
}

function noDataRecord<T>(
  domain: KnowledgeDomain,
  source: string,
  sourceRef: string,
  note: string,
  freshness: KnowledgeFreshness = 'UNKNOWN',
): KnowledgeRecord<T> {
  return {
    domain,
    record: null,
    result: 'NO_DATA',
    provenance: { source, sourceRef, fetchedAt: null, freshness, truth: 'NO_DATA', note },
  };
}

function failedRecord<T>(
  domain: KnowledgeDomain,
  source: string,
  sourceRef: string,
  note: string,
): KnowledgeRecord<T> {
  return {
    domain,
    record: null,
    result: 'FAILED',
    provenance: { source, sourceRef, fetchedAt: null, freshness: 'UNKNOWN', truth: 'NO_DATA', note },
  };
}

function unknownRecord<T>(
  domain: KnowledgeDomain,
  source: string,
  sourceRef: string,
  note: string,
): KnowledgeRecord<T> {
  return {
    domain,
    record: null,
    result: 'UNKNOWN',
    provenance: { source, sourceRef, fetchedAt: null, freshness: 'UNKNOWN', truth: 'UNKNOWN', note },
  };
}

/** The denial shape (§7.2, pinned): result 'DENIED', record
 *  null, provenance with the axis named. */
function denialRecord(
  request: KnowledgeReadRequest,
  gate: Extract<GateVerdict, { verdict: 'DENIED' }>,
): KnowledgeRecord<null> {
  const level =
    gate.axis === 'knowledgeAccess'
      ? gate.reason.includes('PROHIBITED')
        ? 'PROHIBITED'
        : gate.reason.includes('RESTRICTED')
          ? 'RESTRICTED'
          : undefined
      : undefined;
  // UNVERIFIED Angel (A-OQ-12): the note names the Angel and the
  // reason — never "unknown actor" for an Angel the registry
  // knows. Actor, Domain, Reason every time.
  const note =
    gate.axis === 'actor' && gate.reason === 'Angel not approved'
      ? `Not permitted for ${gate.deniedFor} — Angel not approved for ${request.domain}.`
      : denialNote(gate.deniedFor, gate.axis, request.domain, level);
  return {
    domain: request.domain,
    record: null,
    result: 'DENIED',
    provenance: {
      source: request.domain,
      sourceRef: knowledgeQueryKey(request),
      fetchedAt: null,
      freshness: 'UNKNOWN',
      truth: 'NO_DATA',
      note,
    },
  };
}

/** The stable query key — the provenance sourceRef for a read.
 *  The caller already knows what it asked for; the key is never
 *  put in a KNOWLEDGE_DENIED event detail (the event must not
 *  become a way to probe for a record's existence). */
export function knowledgeQueryKey(request: KnowledgeReadRequest): string {
  const q = request.query;
  switch (request.domain) {
    case 'encyclopedia':
      if (q.kind === 'byId') return `encyclopedia:byId:${(q as { id: string }).id}`;
      if (q.kind === 'children') return `encyclopedia:children:${(q as { parentId: string }).parentId}`;
      if (q.kind === 'title') return `encyclopedia:title:${(q as { q: string }).q}`;
      return 'encyclopedia:counts';
    case 'worldEngine':
      if (q.kind === 'stats') return 'worldEngine:stats';
      return `worldEngine:${q.kind}:${(q as { id: string }).id}`;
    case 'lendingIntelligence':
      if (q.kind === 'borrow') return `lendingIntelligence:borrow:${(q as { protocol: string }).protocol}`;
      return `lendingIntelligence:${q.kind}`;
    case 'search':
      if (q.kind === 'projectKnowledge') return 'search:projectKnowledge';
      return `search:${q.kind}:${(q as { q: string }).q}`;
    case 'resourceEngine':
      return 'resourceEngine:status';
    case 'financialExecution':
      return 'financialExecution:none';
    default:
      return `${request.domain}:read`;
  }
}

/** Cite a record's provenance in words (§9.2), e.g. "From the
 *  Encyclopedia (UNVERIFIED, frozen 2026-11-24)". STAR answers
 *  use this so every cited record carries its source, its
 *  fetched/import date, and its truth state. */
export function provenanceCite(res: KnowledgeRecord<unknown>): string {
  const p = res.provenance;
  const label =
    res.domain === 'encyclopedia'
      ? 'the Encyclopedia'
      : res.domain === 'worldEngine'
        ? 'the World Engine'
        : res.domain === 'lendingIntelligence'
          ? 'Lending Intelligence'
          : res.domain === 'search'
            ? 'Search'
            : res.domain === 'resourceEngine'
              ? 'the Resource Engine'
              : 'Financial Execution';
  const when = p.fetchedAt ? p.fetchedAt.slice(0, 10) : 'no fetch date recorded';
  const fresh =
    p.freshness === 'FROZEN'
      ? `frozen ${when}`
      : p.freshness === 'LIVE'
        ? `read ${when}`
        : p.freshness === 'CACHED'
          ? `cached ${when}`
          : p.freshness === 'STALE'
            ? `stale since ${when}`
            : `freshness unknown (${when})`;
  return `From ${label} (${p.truth}, ${fresh})`;
}

/* --- §6.1 Encyclopedia --------------------------------------------------- */

const LEVEL_RANK: Record<string, number> = {
  FAMILY: 0,
  MAJOR_ACTIVITY: 1,
  TYPE: 2,
  STRATEGY: 3,
  ACTION: 4,
  SUB_ACTION: 5,
};

function byLevelThenTitle(a: EncyclopediaIndexEntry, b: EncyclopediaIndexEntry): number {
  const ra = LEVEL_RANK[a.level] ?? 99;
  const rb = LEVEL_RANK[b.level] ?? 99;
  return ra - rb || a.title.localeCompare(b.title);
}

function encyclopediaProvenance(
  sourceRef: string,
  note: string,
): KnowledgeProvenance {
  return {
    source: 'encyclopedia/index',
    sourceRef,
    fetchedAt: ENCYCLOPEDIA_FREEZE_DATE,
    freshness: 'FROZEN',
    truth: 'UNVERIFIED',
    note,
  };
}

/** The EncyclopediaIndexEntry verbatim, or NO_DATA. */
export function encyclopediaById(id: string): KnowledgeRecord<EncyclopediaIndexEntry> {
  if (typeof id !== 'string' || id.trim() === '') {
    return failedRecord('encyclopedia', 'encyclopedia/index', 'encyclopedia:byId:', 'empty query');
  }
  const entry = ENCYCLOPEDIA_INDEX.find((e) => e.id === id);
  if (!entry) {
    return noDataRecord(
      'encyclopedia',
      'encyclopedia/index',
      `encyclopedia:byId:${id}`,
      `no encyclopedia record with id ${id}`,
    );
  }
  return wrapRecord(
    'encyclopedia',
    entry,
    encyclopediaProvenance(
      `encyclopedia:byId:${id}`,
      `Encyclopedia record ${id} (${entry.level}), frozen import ${ENCYCLOPEDIA_FREEZE_DATE}; UNVERIFIED.`,
    ),
  );
}

/** All index entries whose parent is parentId, ordered by level
 *  then title. parentId '' is the root — the 28 families. A
 *  parent that exists and has no children is EMPTY; a parent
 *  with no record at all is NO_DATA. */
export function encyclopediaChildren(parentId: string): KnowledgeRecord<EncyclopediaIndexEntry[]> {
  const children = ENCYCLOPEDIA_INDEX.filter((e) => e.parent === parentId).sort(byLevelThenTitle);
  if (children.length > 0) {
    return wrapRecord(
      'encyclopedia',
      children,
      encyclopediaProvenance(
        `encyclopedia:children:${parentId}`,
        `${children.length} child record(s) of ${parentId === '' ? 'the encyclopedia root' : parentId}, frozen import ${ENCYCLOPEDIA_FREEZE_DATE}; UNVERIFIED.`,
      ),
    );
  }
  if (parentId !== '' && !ENCYCLOPEDIA_INDEX.some((e) => e.id === parentId)) {
    return noDataRecord(
      'encyclopedia',
      'encyclopedia/index',
      `encyclopedia:children:${parentId}`,
      `no encyclopedia record with id ${parentId}`,
    );
  }
  return emptyRecord(
    'encyclopedia',
    'encyclopedia/index',
    `encyclopedia:children:${parentId}`,
    parentId === ''
      ? 'the encyclopedia root holds no records'
      : `no children recorded for ${parentId}`,
  );
}

/** Substring match over titles only, at most 20 matches,
 *  ordered by level then title. A lookup, not a ranking — no
 *  score, no "best match". */
export function encyclopediaSearchTitle(q: string): KnowledgeRecord<EncyclopediaIndexEntry[]> {
  if (typeof q !== 'string' || q.trim() === '') {
    return failedRecord('encyclopedia', 'encyclopedia/index', 'encyclopedia:title:', 'empty query');
  }
  const needle = q.trim().toLowerCase();
  const matches = ENCYCLOPEDIA_INDEX.filter((e) => e.title.toLowerCase().includes(needle)).sort(
    byLevelThenTitle,
  );
  if (matches.length === 0) {
    return noDataRecord(
      'encyclopedia',
      'encyclopedia/index',
      `encyclopedia:title:${q}`,
      `no encyclopedia record with title matching "${q}"`,
    );
  }
  const capped = matches.slice(0, 20);
  return wrapRecord(
    'encyclopedia',
    capped,
    encyclopediaProvenance(
      `encyclopedia:title:${q}`,
      matches.length > 20
        ? `${matches.length} matches for "${q}" — showing 20 (cap 20), frozen import ${ENCYCLOPEDIA_FREEZE_DATE}; UNVERIFIED.`
        : `${matches.length} match(es) for "${q}", frozen import ${ENCYCLOPEDIA_FREEZE_DATE}; UNVERIFIED.`,
    ),
  );
}

/** The generated counts, verbatim — 28 families, 60 majors,
 *  334 types, 404 strategies, 1,014 actions, 0 sub-actions,
 *  total 1,840. (Extension for the §9.2 STAR migration; see the
 *  module header.) */
export function encyclopediaCounts(): KnowledgeRecord<typeof ENCYCLOPEDIA_COUNTS> {
  const c = ENCYCLOPEDIA_COUNTS;
  return wrapRecord(
    'encyclopedia',
    c,
    encyclopediaProvenance(
      'encyclopedia:counts',
      `Encyclopedia counts — ${c.total} records (${c.families} families, ${c.majors} major activities, ${c.types} types, ${c.strategies} strategies, ${c.actions} actions, ${c.subActions} sub-actions), frozen import ${ENCYCLOPEDIA_FREEZE_DATE}; UNVERIFIED.`,
    ),
  );
}

/* --- §6.2 World Engine (via the bridge) ----------------------------------- */

function worldEngineTruth(verificationStatus: string | null): KnowledgeTruth {
  if (verificationStatus === 'VERIFIED') return 'VERIFIED';
  if (verificationStatus === 'UNVERIFIED') return 'UNVERIFIED';
  return 'UNKNOWN';
}

function worldEngineProvenance(
  sourceRef: string,
  truth: KnowledgeTruth,
  note: string,
): KnowledgeProvenance {
  return {
    source: 'world-engine/resolver',
    sourceRef,
    fetchedAt: WORLD_ENGINE_RUN_DATE,
    freshness: 'FROZEN',
    truth,
    note,
  };
}

/** Map a bridge failure to the layer's failure model: a source
 *  that is absent or throws is FAILED (the layer could not
 *  read); inputs that are present but are not the frozen inputs
 *  are UNKNOWN (the layer cannot determine whether the frozen
 *  records exist). */
function worldEngineFailure<T>(
  id: string,
  kind: string,
  e: unknown,
): KnowledgeRecord<T> {
  const message = e instanceof Error ? e.message : String(e);
  if (e instanceof WorldEngineBridgeError && e.kind === 'INDETERMINATE') {
    return unknownRecord('worldEngine', 'world-engine/resolver', `worldEngine:${kind}:${id}`, message);
  }
  return failedRecord('worldEngine', 'world-engine/resolver', `worldEngine:${kind}:${id}`, `read failed — ${message}`);
}

function worldEngineNodeRead(id: string): KnowledgeRecord<WorldEngineNode> {
  if (typeof id !== 'string' || id.trim() === '') {
    return failedRecord('worldEngine', 'world-engine/resolver', 'worldEngine:node:', 'empty query');
  }
  try {
    const node = worldEngineNode(id);
    if (!node) {
      return noDataRecord(
        'worldEngine',
        'world-engine/resolver',
        `worldEngine:node:${id}`,
        `no World Engine node with id ${id}`,
      );
    }
    return wrapRecord(
      'worldEngine',
      node,
      worldEngineProvenance(
        `worldEngine:node:${node.nodeId}`,
        worldEngineTruth(node.verificationStatus),
        `World Engine node ${node.nodeId} (${node.kind}), frozen run ${WORLD_ENGINE_RUN_DATE}; truth carried from the source record.`,
      ),
    );
  } catch (e) {
    return worldEngineFailure(id, 'node', e);
  }
}

export interface WorldEngineRelatedResult {
  node: WorldEngineNode;
  neighbors: WorldEngineNeighbor[];
}

function worldEngineRelatedRead(id: string): KnowledgeRecord<WorldEngineRelatedResult> {
  if (typeof id !== 'string' || id.trim() === '') {
    return failedRecord('worldEngine', 'world-engine/resolver', 'worldEngine:related:', 'empty query');
  }
  try {
    const related = worldEngineRelated(id);
    if (!related) {
      return noDataRecord(
        'worldEngine',
        'world-engine/resolver',
        `worldEngine:related:${id}`,
        `no World Engine node with id ${id}`,
      );
    }
    if (related.neighbors.length === 0) {
      return {
        domain: 'worldEngine',
        record: { node: related.node, neighbors: [] },
        result: 'EMPTY',
        provenance: worldEngineProvenance(
          `worldEngine:related:${related.node.nodeId}`,
          worldEngineTruth(related.node.verificationStatus),
          `World Engine node ${related.node.nodeId} exists and has no neighbors (depth 1), frozen run ${WORLD_ENGINE_RUN_DATE}.`,
        ),
      };
    }
    return wrapRecord(
      'worldEngine',
      related,
      worldEngineProvenance(
        `worldEngine:related:${related.node.nodeId}`,
        worldEngineTruth(related.node.verificationStatus),
        `${related.neighbors.length} direct neighbor(s) of ${related.node.nodeId} (depth 1), frozen run ${WORLD_ENGINE_RUN_DATE}; truth carried from the source records.`,
      ),
    );
  } catch (e) {
    return worldEngineFailure(id, 'related', e);
  }
}

function worldEngineStatsRead(): KnowledgeRecord<ReturnType<typeof worldEngineStats>> {
  const stats = worldEngineStats();
  return wrapRecord(
    'worldEngine',
    stats,
    worldEngineProvenance(
      'worldEngine:stats',
      'UNVERIFIED',
      `World Engine frozen-run statistics only — ${stats.nodeCount} nodes, ${stats.edgeCount} edges, ${stats.unresolvedCount} unresolved; no per-record provenance.`,
    ),
  );
}

/* --- §6.3 Lending Intelligence (exactly the five governed fetchers) -------- */

function observationRecord<T>(
  source: string,
  sourceRef: string,
  obs: Observation<T>,
): KnowledgeRecord<T> {
  if (obs.status === 'NO_DATA' || obs.value === null) {
    return noDataRecord(
      'lendingIntelligence',
      source,
      sourceRef,
      obs.note || 'No value for this query — the source has nothing to report.',
    );
  }
  // An empty array is the source answering with no value for the
  // asked thing — NO_DATA, never OK with zero rows (spec §16:
  // "a protocol with no borrow field" is the NO_DATA example,
  // and the governed fetchers return the empty value exactly
  // when the field the query needs is gone). The observation's
  // own note already says so ("NO DATA, nothing derived").
  if (Array.isArray(obs.value) && obs.value.length === 0) {
    return noDataRecord(
      'lendingIntelligence',
      source,
      sourceRef,
      obs.note || 'No value for this query — the source has nothing to report.',
    );
  }
  const freshness: KnowledgeFreshness =
    obs.status === 'LIVE' ? 'LIVE' : obs.status === 'CACHED' ? 'CACHED' : 'STALE';
  const note =
    obs.status === 'CACHED'
      ? `${obs.note} Served from the governor cache inside its 10-minute TTL.`
      : obs.note;
  return wrapRecord('lendingIntelligence', obs.value, {
    source,
    sourceRef,
    fetchedAt: obs.fetchedAt ? new Date(obs.fetchedAt).toISOString() : null,
    freshness,
    truth: 'UNVERIFIED',
    note: note || 'Provider figure — UNVERIFIED.',
  });
}

/** The supply strip: top pools by TVL, same recorded selection
 *  as the panel. Supply APY (base rate only) + protocol + chain
 *  + TVL, per row, each with its Observation. */
export async function lendingYields(): Promise<KnowledgeRecord<PoolYield[]>> {
  return observationRecord('lending/defillama-yields', 'yields:defillama', await fetchYields());
}

/** USDC/DAI/USDT (and any further stablecoins the fetcher
 *  records) with price + provenance. */
export async function lendingStablecoins(): Promise<KnowledgeRecord<StablecoinObs[]>> {
  return observationRecord(
    'lending/defillama-stablecoins',
    'stablecoins:defillama',
    await fetchStablecoins(),
  );
}

/** Protocol identity rows (verified versioned slugs). */
export async function lendingProtocols(): Promise<KnowledgeRecord<ProtocolIndexEntry[]>> {
  return observationRecord(
    'lending/defillama-protocols',
    'protocols:defillama',
    await fetchProtocolIndex(),
  );
}

/** Morpho borrow rows (24H AVG window) with supply alongside
 *  from the same source row. Borrow is never derived from
 *  supply — both figures come from the source row, verbatim. */
export async function lendingBorrowMorpho(): Promise<KnowledgeRecord<BorrowRow[]>> {
  return observationRecord('lending/morpho-borrow', 'borrow:morpho', await fetchMorphoBorrowApy());
}

/** Kamino borrow rows (CURRENT window) with supply alongside
 *  from the same source row. */
export async function lendingBorrowKamino(): Promise<KnowledgeRecord<BorrowRow[]>> {
  return observationRecord('lending/kamino-borrow', 'borrow:kamino', await fetchKaminoBorrowApy());
}

/** Borrow for one protocol, by name. Morpho and Kamino route to
 *  their governed fetchers; an uncovered protocol returns
 *  NO_DATA with the reason named — never a derived rate, never
 *  a value from another protocol. */
export async function lendingBorrow(protocol: string): Promise<KnowledgeRecord<BorrowRow[]>> {
  const name = typeof protocol === 'string' ? protocol.trim().toLowerCase() : '';
  if (name === 'morpho' || name === 'morpho-blue') return lendingBorrowMorpho();
  if (name === 'kamino') return lendingBorrowKamino();
  if (name === 'aave-v2') {
    return noDataRecord(
      'lendingIntelligence',
      'lending/borrow',
      `lendingIntelligence:borrow:${protocol}`,
      'no borrow coverage for aave-v2 — NO DATA either way (no governed borrow fetcher)',
    );
  }
  if (name === 'compound-v3') {
    return noDataRecord(
      'lendingIntelligence',
      'lending/borrow',
      `lendingIntelligence:borrow:${protocol}`,
      'no borrow coverage for compound-v3 — on-chain only, no keyless native fetcher',
    );
  }
  if (name === 'sparklend') {
    return noDataRecord(
      'lendingIntelligence',
      'lending/borrow',
      `lendingIntelligence:borrow:${protocol}`,
      'no borrow coverage for sparklend — aggregator-only, no protocol-native borrow feed',
    );
  }
  return noDataRecord(
    'lendingIntelligence',
    'lending/borrow',
    `lendingIntelligence:borrow:${protocol}`,
    `no borrow coverage for ${protocol} — not a governed fetcher`,
  );
}

/* --- §6.4 Search (three surfaces, stated separately) ----------------------- */

export interface NavigationTarget {
  kind: 'world' | 'workspace';
  id: string;
  label: string;
}

/** Navigation targets: worlds by label (max 8) + workspaces by
 *  title (max 5) — the existing caps in src/app-search-state.ts.
 *  Verified by construction (the screens exist). */
export function searchNavigation(q: string): KnowledgeRecord<NavigationTarget[]> {
  if (typeof q !== 'string' || q.trim() === '') {
    return failedRecord('search', 'search/navigation', 'search:navigation:', 'empty query');
  }
  const needle = q.trim().toLowerCase();
  const worlds: NavigationTarget[] = WORLDS.filter((w: WorldDef) =>
    w.label.toLowerCase().includes(needle),
  )
    .slice(0, 8)
    .map((w: WorldDef) => ({ kind: 'world' as const, id: w.id, label: w.label }));
  const workspaces: NavigationTarget[] = CRYPTO_WORKSPACES.filter((w) =>
    w.title.toLowerCase().includes(needle),
  )
    .slice(0, 5)
    .map((w) => ({ kind: 'workspace' as const, id: w.id, label: w.title }));
  const targets = [...worlds, ...workspaces];
  if (targets.length === 0) {
    return noDataRecord(
      'search',
      'search/navigation',
      `search:navigation:${q}`,
      `no navigation target matches "${q}"`,
    );
  }
  return wrapRecord('search', targets, {
    source: 'search/navigation',
    sourceRef: `search:navigation:${q}`,
    fetchedAt: new Date().toISOString(),
    freshness: 'LIVE',
    truth: 'VERIFIED',
    note: `${targets.length} navigation target(s) for "${q}" (worlds max 8, workspaces max 5); targets are verified by construction.`,
  });
}

/** RecallItems from recallFor — Bot Memory (ACTIVE only),
 *  active lessons, active project knowledge, open tasks — each
 *  with score + why + at. The exclusion guard is inherited:
 *  the personal-details archive, personal mail, and phone/SMS
 *  are never returned. No matches → NO_DATA, never a "closest"
 *  invented answer. */
export function searchRecall(q: string, budget = 8): KnowledgeRecord<RecallItem[]> {
  if (typeof q !== 'string' || q.trim() === '') {
    return failedRecord('search', 'search/recall', 'search:recall:', 'empty query');
  }
  const requested = Number.isFinite(budget) && budget > 0 ? Math.floor(budget) : 8;
  const capped = Math.min(requested, 8);
  const items = recallFor(q, capped);
  if (items.length === 0) {
    return noDataRecord(
      'search',
      'search/recall',
      `search:recall:${q}`,
      `no recalled record matches "${q}"`,
    );
  }
  return wrapRecord('search', items, {
    source: 'search/recall',
    sourceRef: `search:recall:${q}`,
    fetchedAt: new Date().toISOString(),
    freshness: 'LIVE',
    truth: 'UNVERIFIED',
    note:
      requested > 8
        ? `${items.length} recalled record(s) for "${q}" (budget capped at 8); learned records stay UNVERIFIED.`
        : `${items.length} recalled record(s) for "${q}"; learned records stay UNVERIFIED.`,
  });
}

/** Web search is a link-out: the DuckDuckGo URL plus the note
 *  "open in browser — results are not read in-app". The layer
 *  never claims a web result. */
export function searchWeb(q: string): KnowledgeRecord<{ url: string }> {
  if (typeof q !== 'string' || q.trim() === '') {
    return failedRecord('search', 'search/web-link-out', 'search:web:', 'empty query');
  }
  return wrapRecord('search', { url: webSearchUrl(q) }, {
    source: 'search/web-link-out',
    sourceRef: `search:web:${q}`,
    fetchedAt: null,
    freshness: 'UNKNOWN',
    truth: 'NO_DATA',
    note: 'open in browser — results are not read in-app',
  });
}

/** The distilled project-knowledge feed summary, verbatim from
 *  the existing summary function. (Extension for the §9.2 STAR
 *  migration; see the module header.) */
export function searchProjectKnowledge(): KnowledgeRecord<ProjectKnowledgeSummary> {
  const summary = projectKnowledgeSummary();
  return wrapRecord('search', summary, {
    source: 'search/project-knowledge',
    sourceRef: 'search:projectKnowledge',
    fetchedAt: new Date().toISOString(),
    freshness: 'LIVE',
    truth: 'UNVERIFIED',
    note: `Project-knowledge feed — ${summary.active} active distilled record(s); distilled summaries with a source reference, never raw inbox or Drive access.`,
  });
}

/* --- The single entry point (D1) ------------------------------------------- */

/** An empty query (empty id, empty title string, empty
 *  question) returns FAILED "empty query" — never a broad dump
 *  of the domain (§20.1). parentId '' is NOT empty here: it is
 *  the encyclopedia root (the 28 families). */
function emptyQueryReason(query: KnowledgeQuery): string | null {
  switch (query.kind) {
    case 'byId':
      return (query as { id: string }).id.trim() === '' ? 'empty query' : null;
    case 'title':
    case 'navigation':
    case 'recall':
    case 'web':
      return (query as { q: string }).q.trim() === '' ? 'empty query' : null;
    default:
      return null;
  }
}

/** Run the gate and the pre-adapter validation. Returns an
 *  early outcome (denial / not-registered / not-connected /
 *  empty query — each already event-logged where the spec
 *  requires it) or the gate verdict to proceed with. */
function gateAndPrepare(
  request: KnowledgeReadRequest,
): { record: KnowledgeRecord<unknown> } | { gate: Extract<GateVerdict, { verdict: 'ALLOWED' }> } {
  const gate = checkAccess(request);
  if (gate.verdict === 'NOT_REGISTERED') {
    // A configuration state, not an actor's act — no event (§7.1).
    return {
      record: failedRecord(
        request.domain,
        request.domain,
        knowledgeQueryKey(request),
        gate.reason,
      ),
    };
  }
  if (gate.verdict === 'DENIED') {
    recordKnowledgeEvent({
      kind: 'KNOWLEDGE_DENIED',
      principalId: eventPrincipalId(request, gate.deniedFor),
      angelId: eventAngelId(request),
      by: request.by,
      detail: `Read denied — domain ${request.domain}, axis ${gate.axis}, actor ${gate.deniedFor}.`,
    });
    return { record: denialRecord(request, gate) };
  }
  if (gate.verdict === 'NOT_CONNECTED') {
    // NOT a denial — the actor is permitted, the source is not
    // there. Not logged as a denial (§18.2).
    return {
      record: noDataRecord(
        request.domain,
        request.domain,
        knowledgeQueryKey(request),
        gate.reason,
      ),
    };
  }
  const emptyReason = emptyQueryReason(request.query);
  if (emptyReason) {
    recordKnowledgeEvent({
      kind: 'KNOWLEDGE_FAILED',
      principalId: eventPrincipalId(request),
      angelId: eventAngelId(request),
      by: request.by,
      detail: `Read failed — domain ${request.domain}: empty query.`,
    });
    return {
      record: failedRecord(
        request.domain,
        request.domain,
        knowledgeQueryKey(request),
        emptyReason,
      ),
    };
  }
  return { gate };
}

/** Post-adapter bookkeeping shared by both entry points: a
 *  FAILED or UNKNOWN adapter result is logged as
 *  KNOWLEDGE_FAILED with the domain and the cause (§16, §18);
 *  EMPTY is not logged. A principal with no Registry row reads
 *  under the defaults, and the provenance note says so (§10). */
function finishRead(
  request: KnowledgeReadRequest,
  gate: Extract<GateVerdict, { verdict: 'ALLOWED' }>,
  rec: KnowledgeRecord<unknown>,
): KnowledgeRecord<unknown> {
  if (rec.result === 'FAILED' || rec.result === 'UNKNOWN') {
    recordKnowledgeEvent({
      kind: 'KNOWLEDGE_FAILED',
      principalId: eventPrincipalId(request),
      angelId: eventAngelId(request),
      by: request.by,
      detail: `Read failed — domain ${request.domain}: ${rec.provenance.note}`,
    });
  }
  if (
    gate.access.defaultsApplied &&
    (request.actor.kind === 'principal' || request.actor.kind === 'worker')
  ) {
    const id =
      request.actor.kind === 'principal' ? request.actor.principalId : request.actor.parentPrincipalId;
    rec.provenance.note += ` Defaults applied — no Registry row stored for ${id}.`;
  }
  return rec;
}

function failedWithCause(
  request: KnowledgeReadRequest,
  cause: string,
): KnowledgeRecord<unknown> {
  recordKnowledgeEvent({
    kind: 'KNOWLEDGE_FAILED',
    principalId: eventPrincipalId(request),
    angelId: eventAngelId(request),
    by: request.by,
    detail: `Read failed — domain ${request.domain}: ${cause}.`,
  });
  return failedRecord(request.domain, request.domain, knowledgeQueryKey(request), cause);
}

/** Dispatch to the domain's adapter. Lending is async; every
 *  other domain is synchronous. */
async function dispatch(request: KnowledgeReadRequest): Promise<KnowledgeRecord<unknown>> {
  switch (request.domain) {
    case 'encyclopedia': {
      const q = request.query as EncyclopediaQuery;
      if (q.kind === 'byId') return encyclopediaById(q.id);
      if (q.kind === 'children') return encyclopediaChildren(q.parentId);
      if (q.kind === 'title') return encyclopediaSearchTitle(q.q);
      return encyclopediaCounts();
    }
    case 'worldEngine': {
      const q = request.query as WorldEngineQuery;
      if (q.kind === 'node') return worldEngineNodeRead(q.id);
      if (q.kind === 'related') return worldEngineRelatedRead(q.id);
      return worldEngineStatsRead();
    }
    case 'lendingIntelligence': {
      const q = request.query as LendingQuery;
      if (q.kind === 'yields') return lendingYields();
      if (q.kind === 'stablecoins') return lendingStablecoins();
      if (q.kind === 'protocols') return lendingProtocols();
      if (q.kind === 'borrowMorpho') return lendingBorrowMorpho();
      if (q.kind === 'borrowKamino') return lendingBorrowKamino();
      return lendingBorrow(q.protocol);
    }
    case 'search': {
      const q = request.query as SearchQuery;
      if (q.kind === 'navigation') return searchNavigation(q.q);
      if (q.kind === 'recall') return searchRecall(q.q, q.budget);
      if (q.kind === 'web') return searchWeb(q.q);
      return searchProjectKnowledge();
    }
    case 'resourceEngine':
      return noDataRecord(
        request.domain,
        request.domain,
        knowledgeQueryKey(request),
        'Resource Engine not connected',
      );
    case 'financialExecution':
      return failedRecord(
        request.domain,
        request.domain,
        knowledgeQueryKey(request),
        'Financial Execution has no read surface',
      );
    default:
      return failedRecord(
        request.domain,
        request.domain,
        knowledgeQueryKey(request),
        'domain not registered',
      );
  }
}

/** Synchronous dispatch — the same adapters, except lending,
 *  which is refused (its adapters are async network fetches;
 *  the sync entry point never performs a synchronous fetch). */
function dispatchSync(request: KnowledgeReadRequest): KnowledgeRecord<unknown> {
  if (request.domain === 'lendingIntelligence') {
    throw new Error('lending reads are asynchronous — call knowledgeRead');
  }
  switch (request.domain) {
    case 'encyclopedia': {
      const q = request.query as EncyclopediaQuery;
      if (q.kind === 'byId') return encyclopediaById(q.id);
      if (q.kind === 'children') return encyclopediaChildren(q.parentId);
      if (q.kind === 'title') return encyclopediaSearchTitle(q.q);
      return encyclopediaCounts();
    }
    case 'worldEngine': {
      const q = request.query as WorldEngineQuery;
      if (q.kind === 'node') return worldEngineNodeRead(q.id);
      if (q.kind === 'related') return worldEngineRelatedRead(q.id);
      return worldEngineStatsRead();
    }
    case 'search': {
      const q = request.query as SearchQuery;
      if (q.kind === 'navigation') return searchNavigation(q.q);
      if (q.kind === 'recall') return searchRecall(q.q, q.budget);
      if (q.kind === 'web') return searchWeb(q.q);
      return searchProjectKnowledge();
    }
    case 'resourceEngine':
      return noDataRecord(
        request.domain,
        request.domain,
        knowledgeQueryKey(request),
        'Resource Engine not connected',
      );
    case 'financialExecution':
      return failedRecord(
        request.domain,
        request.domain,
        knowledgeQueryKey(request),
        'Financial Execution has no read surface',
      );
    default:
      return failedRecord(
        request.domain,
        request.domain,
        knowledgeQueryKey(request),
        'domain not registered',
      );
  }
}

/** The single entry point (D1): one gate, one provenance
 *  shape, one truth rule, for every workforce read. */
export async function knowledgeRead(
  request: KnowledgeReadRequest,
): Promise<KnowledgeRecord<unknown>> {
  const prep = gateAndPrepare(request);
  if ('record' in prep) return prep.record;
  try {
    const rec = await dispatch(request);
    return finishRead(request, prep.gate, rec);
  } catch (e) {
    return failedWithCause(
      request,
      `read failed — ${e instanceof Error ? e.message : String(e)}`,
    );
  }
}

/** The synchronous entry point over the same gate and the same
 *  adapters, for synchronous callers (STAR local intents, STAR
 *  snapshot). Lending is refused with FAILED, never fetched
 *  synchronously. See the module header. */
export function knowledgeReadSync(request: KnowledgeReadRequest): KnowledgeRecord<unknown> {
  const prep = gateAndPrepare(request);
  if ('record' in prep) return prep.record;
  try {
    const rec = dispatchSync(request);
    return finishRead(request, prep.gate, rec);
  } catch (e) {
    return failedWithCause(
      request,
      `read failed — ${e instanceof Error ? e.message : String(e)}`,
    );
  }
}

/* --- §7A Angel reads of the five ruled rows (D24, mechanism (b)) ------- */

/** The return of an Angel call-site read: 'OK' the row was
 *  read, 'DENIED' the table refused the read — never NO_DATA
 *  (a denial is not an absence, D5). Every return carries the
 *  four-field provenance + note (G1-OQ-1), the same shape as a
 *  KnowledgeRecord's provenance. The rows are not knowledge
 *  domains, so the return names its `row`, not a `domain`. */
export interface AngelReadResult<T> {
  result: 'OK' | 'DENIED';
  row: AngelSource;
  data: T | null;
  provenance: KnowledgeProvenance;
}

/** The Angel-table check verdict. A knowledgeAccess denial
 *  carries the `level` the row holds (RESTRICTED / PROHIBITED),
 *  so the denial note can name it — parallel to the gate's
 *  denial notes (A-OQ-12). */
export type AngelTableCheck =
  | { verdict: 'ALLOWED' }
  | {
      verdict: 'DENIED';
      axis: 'actor' | 'permissionClass' | 'knowledgeAccess';
      reason: string;
      deniedFor: string;
      level?: 'RESTRICTED' | 'PROHIBITED';
    };

export type AngelTable = Partial<
  Record<AngelSource, 'READ' | 'RESTRICTED' | 'PROHIBITED'>
>;

/** The shared Angel-table check (D22–D24): pure, exported for
 *  the pins. Checks, in order: (1) the id names an Angel at
 *  all; (2) the Angel is approved; (3) the Angel class includes
 *  READ_ONLY; (4) the table row for the source is READ. The
 *  check reads the table at read time, every time — it never
 *  caches a verdict, so a mid-session tightening denies the
 *  next read. The optional `table` / `permissionClass`
 *  overrides exist so a tightened table can be pinned as a pure
 *  function (same pattern as checkAccess's optional `rows`). */
export function angelTableCheck(
  angelId: string,
  row: AngelSource,
  table: AngelTable = DEFAULT_ANGEL_TABLE,
  permissionClass: Permission[] = DEFAULT_ANGEL_PERMISSION_CLASS,
): AngelTableCheck {
  const label = getAngel(angelId)?.name ?? angelId;
  if (typeof angelId !== 'string' || angelId.trim() === '') {
    return { verdict: 'DENIED', axis: 'actor', reason: 'unknown actor', deniedFor: 'unknown actor' };
  }
  const entry = getAngel(angelId);
  if (!entry) {
    return { verdict: 'DENIED', axis: 'actor', reason: 'unknown actor', deniedFor: 'unknown actor' };
  }
  if (!isApprovedAngel(angelId)) {
    return { verdict: 'DENIED', axis: 'actor', reason: 'Angel not approved', deniedFor: entry.name };
  }
  if (!permissionClass.includes('READ_ONLY')) {
    return {
      verdict: 'DENIED',
      axis: 'permissionClass',
      reason: 'permission class does not include READ_ONLY',
      deniedFor: entry.name,
    };
  }
  const level = table[row];
  if (level !== 'READ') {
    return {
      verdict: 'DENIED',
      axis: 'knowledgeAccess',
      reason:
        level === undefined
          ? `${row} has no row for this actor`
          : `${row} is ${level}`,
      deniedFor: entry.name,
      ...(level === undefined ? {} : { level }),
    };
  }
  return { verdict: 'ALLOWED' };
}

/** Build the DENIED return for a caller-side Angel denial, and
 *  record the matching KNOWLEDGE_DENIED event — attributed to
 *  the Angel (principalId 'angel', by 'angel', angelId the
 *  Angel). The note names the actor, the source, the axis — and
 *  the level, when the axis is knowledgeAccess — parallel to
 *  the gate's denial notes (A-OQ-12); never a sought record id. */
function angelDeniedResult<T>(
  angelId: string,
  row: AngelSource,
  check: Extract<AngelTableCheck, { verdict: 'DENIED' }>,
): AngelReadResult<T> {
  const label = getAngel(angelId)?.name ?? angelId;
  recordKnowledgeEvent({
    kind: 'KNOWLEDGE_DENIED',
    principalId: 'angel',
    angelId,
    by: 'angel',
    detail: `Read denied — ${row}, axis ${check.axis}, actor ${label}.`,
  });
  return {
    result: 'DENIED',
    row,
    data: null,
    provenance: {
      source: row,
      sourceRef: row,
      fetchedAt: null,
      freshness: 'UNKNOWN',
      truth: 'NO_DATA',
      note: `Not permitted for ${label} — ${check.axis} denies ${row}${check.level ? ` (${check.level})` : ''}.`,
    },
  };
}

/** Build the OK return for a caller-side Angel read. */
function angelOkResult<T>(
  row: AngelSource,
  data: T,
  truth: 'VERIFIED' | 'UNVERIFIED',
  note: string,
): AngelReadResult<T> {
  return {
    result: 'OK',
    row,
    data,
    provenance: {
      source: row,
      sourceRef: row,
      fetchedAt: new Date().toISOString(),
      freshness: 'LIVE',
      truth,
      note,
    },
  };
}

/** Telemetry row data: runs, mission events and registry events
 *  as stored. Truth UNVERIFIED — the returned objects describe
 *  activity whose external claims are not verified (same as the
 *  coordinationRecord precedent). */
export interface AngelTelemetryData {
  runs: MissionTelemetryRun[];
  missionEvents: MissionEvent[];
  registryEvents: RegistryEvent[];
}

/** Registry row data: all 12 principals' rows — permission
 *  class + knowledge-access table (stored row, or the defaults
 *  where no row is stored). NOT the full principalRecordFor
 *  join: roles/tasks/queues are not part of the ruled
 *  Registry-row content. Truth VERIFIED — the rows ARE the
 *  authoritative stored records. */
export interface AngelRegistryRow {
  principalId: string;
  displayName: string;
  permissionClass: Permission[];
  knowledgeAccess: KnowledgeAccess;
  defaultsApplied: boolean;
}

/** Knowledge Layer row data: source registrations, the audit
 *  view (newest 20 events), and the gate outcomes for this
 *  Angel's reads (KNOWLEDGE_DENIED events with a matching
 *  angelId). Truth VERIFIED — registrations and audit events as
 *  stored. */
export interface AngelKnowledgeData {
  registrations: KnowledgeSourceRegistration[];
  auditView: KnowledgeEvent[];
  gateOutcomes: KnowledgeEvent[];
}

/** Missions row data: all missions (scope (a)) with a progress
 *  line each. Truth UNVERIFIED — mission records describe
 *  activity whose external claims are not verified. */
export interface AngelMissionData {
  missions: Array<{ mission: Mission; progress: string }>;
}

/** Angel Telemetry READ (A-OQ-6 is the Knowledge row; the
 *  Telemetry row is D23). The loaders are unchanged and
 *  ungated — the check happens here, at the caller, before
 *  them (D24). */
export function angelReadTelemetry(
  angelId: string,
  table?: AngelTable,
): AngelReadResult<AngelTelemetryData> {
  const check = angelTableCheck(angelId, 'telemetry', table);
  if (check.verdict === 'DENIED') return angelDeniedResult(angelId, 'telemetry', check);
  const label = getAngel(angelId)?.name ?? angelId;
  return angelOkResult(
    'telemetry',
    {
      runs: loadTelemetryRuns(),
      missionEvents: loadMissionEvents(),
      registryEvents: loadRegistryEvents(),
    },
    'UNVERIFIED',
    `Telemetry as stored — runs, mission events and registry events — read by ${label}.`,
  );
}

/** Angel Registry READ (A-OQ-4(a): all 12 principals' rows). */
export function angelReadRegistry(
  angelId: string,
  table?: AngelTable,
): AngelReadResult<AngelRegistryRow[]> {
  const check = angelTableCheck(angelId, 'registry', table);
  if (check.verdict === 'DENIED') return angelDeniedResult(angelId, 'registry', check);
  const label = getAngel(angelId)?.name ?? angelId;
  const rows = loadRegistryRows();
  const data: AngelRegistryRow[] = TRIBE_PRINCIPALS.map((p) => {
    const row = rows[p.id];
    return {
      principalId: p.id,
      displayName: p.displayName,
      permissionClass: row ? [...row.permissionClass] : [...DEFAULT_PERMISSION_CLASS],
      knowledgeAccess: row ? { ...row.knowledgeAccess } : { ...DEFAULT_KNOWLEDGE_ACCESS },
      defaultsApplied: !row,
    };
  });
  return angelOkResult(
    'registry',
    data,
    'VERIFIED',
    `Registry rows for all 12 principals as stored (defaults where no row is stored) — read by ${label}.`,
  );
}

/** Angel Knowledge Layer READ (A-OQ-6(a): all three contents). */
export function angelReadKnowledge(
  angelId: string,
  table?: AngelTable,
): AngelReadResult<AngelKnowledgeData> {
  const check = angelTableCheck(angelId, 'knowledgeLayer', table);
  if (check.verdict === 'DENIED') return angelDeniedResult(angelId, 'knowledgeLayer', check);
  const label = getAngel(angelId)?.name ?? angelId;
  const events = loadKnowledgeEvents();
  return angelOkResult(
    'knowledgeLayer',
    {
      registrations: KNOWLEDGE_SOURCES.map((s) => ({ ...s })),
      // Newest 20, newest first — the same slice the audit view
      // renders (loadKnowledgeEvents returns stored order).
      auditView: events.slice(-20).reverse(),
      gateOutcomes: events.filter(
        (e) => e.kind === 'KNOWLEDGE_DENIED' && e.angelId === angelId,
      ),
    },
    'VERIFIED',
    `Knowledge Layer registrations, audit view and this Angel's gate outcomes as stored — read by ${label}.`,
  );
}

/** Angel Missions READ (A-OQ-5(a): all missions — states,
 *  queues, assignments, history). */
export function angelReadMissions(
  angelId: string,
  table?: AngelTable,
): AngelReadResult<AngelMissionData> {
  const check = angelTableCheck(angelId, 'missions', table);
  if (check.verdict === 'DENIED') return angelDeniedResult(angelId, 'missions', check);
  const label = getAngel(angelId)?.name ?? angelId;
  const tasks = loadTasks();
  return angelOkResult(
    'missions',
    {
      missions: loadMissions().map((m) => ({
        mission: m,
        progress: missionProgressLine(m, tasks),
      })),
    },
    'UNVERIFIED',
    `All missions with progress lines as stored — read by ${label}.`,
  );
}

/** Angel Security READ (D23): the Angel Security store as
 *  loaded — alerts, remediations, holds and history. Truth
 *  VERIFIED — the store records as stored. */
export function angelReadSecurity(
  angelId: string,
  table?: AngelTable,
): AngelReadResult<ReturnType<typeof loadAngelStore>> {
  const check = angelTableCheck(angelId, 'security', table);
  if (check.verdict === 'DENIED') return angelDeniedResult(angelId, 'security', check);
  const label = getAngel(angelId)?.name ?? angelId;
  return angelOkResult(
    'security',
    loadAngelStore(),
    'VERIFIED',
    `Angel Security store as stored — alerts, remediations, holds and history — read by ${label}.`,
  );
}

/** One audit-trail view row for an Angel read: the view
 *  surface is actor / action / reason (the KL §19.2
 *  precedent), plus the record id, the timestamp, and the
 *  gate type. Inputs and outputs are NOT part of the view —
 *  the view is the surface, and it carries what the audit
 *  needs. */
export interface AngelAuditTrailRow {
  recordId: string;
  at: number;
  actor: AuditActor;
  action: AuditAction;
  reason: string;
  gateType: AuditGateType;
}

/** Angel audit-trail READ (OQ-P3-4, option (a), reconciled
 *  with A-OQ-6(a)): the audit trail's read-only view —
 *  newest 20 records, actor/action/reason — is the Angel's
 *  audit surface. It is part of the Knowledge Layer READ
 *  row's audit-view content, so the check is the
 *  knowledgeLayer row. Financial-target records are never
 *  readable by Angels: they are excluded, not redacted
 *  (P3 §6). Registrations are covered by A-OQ-6(a) — "all
 *  three contents" — and already returned by
 *  angelReadKnowledge; the catalog stays excluded (a planning
 *  document, in neither ruling's scope). Truth VERIFIED —
 *  the records as stored. */
export interface AngelAuditTrailData {
  auditView: AngelAuditTrailRow[];
}

export function angelReadAuditTrail(
  angelId: string,
  table?: AngelTable,
): AngelReadResult<AngelAuditTrailData> {
  const check = angelTableCheck(angelId, 'knowledgeLayer', table);
  if (check.verdict === 'DENIED') return angelDeniedResult(angelId, 'knowledgeLayer', check);
  const label = getAngel(angelId)?.name ?? angelId;
  const auditView: AngelAuditTrailRow[] = loadAuditEvents()
    .filter((e) => e.target.kind !== 'financial')
    .slice(-20)
    .reverse()
    .map((e) => ({
      recordId: e.recordId,
      at: e.at,
      actor: e.actor,
      action: e.action,
      reason: e.reason,
      gateType: e.gateType,
    }));
  return angelOkResult(
    'knowledgeLayer',
    { auditView },
    'VERIFIED',
    `Audit trail view as stored — newest 20 non-financial records, actor/action/reason — read by ${label}. Financial-target records are never readable by Angels and are excluded, not redacted.`,
  );
}

/* --- §8 Ref resolution for WF-2 missions ---------------------------------- */

/** A resolved ref's record. Missions and tasks are workforce
 *  state, not knowledge domains — their records carry the same
 *  four-field provenance with the store as the source, and the
 *  resolution names 'mission' / 'task' as the domain. */
export type RefRecord = Omit<KnowledgeRecord<unknown>, 'domain'> & {
  domain: KnowledgeDomain | 'mission' | 'task';
};

export type RefResolution =
  | {
      ref: string;
      status: 'RESOLVED';
      domain: KnowledgeDomain | 'mission' | 'task';
      record: RefRecord;
    }
  | { ref: string; status: 'UNRESOLVED'; reason: string }
  | { ref: string; status: 'DENIED'; reason: string };

/** Build a mission/task coordination record: the same
 *  four-field provenance as any layer return (source = the
 *  store, fetchedAt = read time, LIVE, UNVERIFIED — the record
 *  is verified as a record; its content claims are not
 *  externally verified), with the secret guard applied. */
function coordinationRecord(
  domain: 'mission' | 'task',
  value: Record<string, unknown>,
  source: string,
  sourceRef: string,
  note: string,
): RefRecord {
  const secretKey = findSecretShapedKey(value);
  if (secretKey) {
    return {
      domain,
      record: null,
      result: 'FAILED',
      provenance: {
        source,
        sourceRef,
        fetchedAt: null,
        freshness: 'UNKNOWN',
        truth: 'NO_DATA',
        note: `Record refused — secret-shaped field '${secretKey}' present; the record is never returned.`,
      },
    };
  }
  return {
    domain,
    record: value,
    result: 'OK',
    provenance: {
      source,
      sourceRef,
      fetchedAt: new Date().toISOString(),
      freshness: 'LIVE',
      truth: 'UNVERIFIED',
      note,
    },
  };
}

/** Resolve a mission's refs, in order, first hit wins (§8.2):
 *  Encyclopedia index → World Engine graph node → mission store
 *  → task store. Anything else is UNRESOLVED with the ref named
 *  — never a phantom node, never a "closest match". Resolving a
 *  ref is a read: the gate applies to the domain the ref names
 *  (steps 1–2 run through knowledgeRead, so a denial is logged
 *  there as KNOWLEDGE_DENIED and the resolution is DENIED).
 *  Ownership (Dec 4 amendment, D-A1–D-A3) is enforced here, in
 *  the layer — never by the caller. Step 0: a principal, a worker
 *  through its parent principal, or STAR onBehalfOf a beneficiary
 *  resolves refs only for a mission they hold; otherwise the whole
 *  call returns [] (existence-neutral, identical to a missing
 *  mission) plus one KNOWLEDGE_DENIED (domain mission, axis
 *  ownership). Steps 3–4: a ref naming a mission/task the actor
 *  does not hold is per-ref DENIED ("Not permitted for
 *  <principal> — ownership denies mission/task.") plus one
 *  KNOWLEDGE_DENIED — checked before existence, so an unheld
 *  mission/task is DENIED, never UNRESOLVED. STAR with no
 *  onBehalfOf is unrestricted. A denial event's detail names the
 *  domain and the axis, never the sought record id. Each
 *  resolution is a knowledge event (KNOWLEDGE_REF_RESOLVED /
 *  KNOWLEDGE_REF_UNRESOLVED, §8.4) with the mission id and the
 *  ref. The mission keeps its refs as strings — a resolution is
 *  a read result, never written back. A mission that does not
 *  exist has no refs to resolve: []. */
/** Ref-resolution ownership (Dec 4 amendment, D-A2/D-A3).
 *  A principal holds a mission when the mission's principalId is
 *  the principal's canonical id — the missionQueueFor()
 *  derivation, union of the four queue buckets, any state
 *  including terminal; a mission with principalId null is held by
 *  no one, and reassignment ends the hold. A principal holds a
 *  task when task.principal matches, or task.missionId names a
 *  mission the principal holds; a standalone unowned task is held
 *  by no one. The held set is read from the stores at read time,
 *  once per resolveMissionRefs call (open-mandate follow-up,
 *  Dec 4) — never cached across calls. */
function refEffectivePrincipal(
  actor: KnowledgeActor,
  onBehalfOf?: string,
): string | null {
  // null = unrestricted: STAR with no beneficiary. STAR
  // onBehalfOf reads against the beneficiary's held set (D14 —
  // otherwise onBehalfOf would launder another principal's
  // records); a worker reads through its parent principal.
  if (actor.kind === 'star') return onBehalfOf ?? null;
  return actorEventPrincipal(actor);
}

/** Held mission ids for a principal, from the stores at read
 *  time (missionQueueFor derivation — the one held-set rule,
 *  OQ-R2-1 option (a)). */
function heldMissionIds(principalId: string): Set<string> {
  const queue = missionQueueFor(principalId, loadMissions());
  return new Set(
    [...queue.queued, ...queue.active, ...queue.blocked, ...queue.completed].map(
      (m) => m.id,
    ),
  );
}

function holdsMission(principalId: string, missionId: string, held?: Set<string>): boolean {
  return (held ?? heldMissionIds(principalId)).has(missionId);
}

/** D-A3, either-condition-sufficient: the task's own principal
 *  match, or a link to a mission the principal holds. */
function holdsTask(
  principalId: string,
  task: { principal: string | null; missionId: string | null },
  held?: Set<string>,
): boolean {
  if (task.principal === principalId) return true;
  if (task.missionId !== null && holdsMission(principalId, task.missionId, held)) return true;
  return false;
}

/** Shared denial reason text for steps 3–4 (open-mandate
 *  follow-up, Dec 4): byte-identical to the strings Build 1
 *  emitted — `Not permitted for <principal> — ownership denies
 *  mission.` / `… denies task.` */
function ownershipDenialReason(principalId: string, domain: 'mission' | 'task'): string {
  return `Not permitted for ${principalId} — ownership denies ${domain}.`;
}

/** One KNOWLEDGE_DENIED for an ownership denial. The detail
 *  names the domain and the axis — never the sought record id
 *  (at steps 3–4 the sought record id IS the ref). */
function recordRefOwnershipDenial(
  principalId: string,
  domain: 'mission' | 'task',
  by: 'owner' | 'star' | 'system',
): void {
  recordKnowledgeEvent({
    kind: 'KNOWLEDGE_DENIED',
    principalId,
    by,
    detail: `Ref resolution denied — ownership denies ${domain}.`,
  });
}

export async function resolveMissionRefs(
  missionId: string,
  actor: KnowledgeActor,
  by: 'owner' | 'star' | 'system' = 'star',
  // Optional beneficiary for STAR reads (D14): when STAR resolves
  // refs onBehalfOf a principal, the beneficiary's held set
  // governs step 0 and steps 3–4, and denials are attributed to
  // the beneficiary. No existing caller passes it; a principal
  // or worker actor ignores it (their own held set governs).
  onBehalfOf?: string,
): Promise<RefResolution[]> {
  const mission = loadMissions().find((m) => m.id === missionId);
  if (!mission) return [];
  // A-OQ-7 (OPEN): Angels are never mission assignees, and
  // whether an Angel may resolve a mission's refs is undecided.
  // Until ruled, Angel actors are denied — existence-neutral,
  // identical to a missing mission, plus exactly one
  // KNOWLEDGE_DENIED attributed to the Angel.
  if (actor.kind === 'angel') {
    recordKnowledgeEvent({
      kind: 'KNOWLEDGE_DENIED',
      principalId: 'angel',
      angelId: actor.angelId,
      by: 'angel',
      detail: 'Ref resolution denied — Angels do not resolve mission refs (A-OQ-7 open).',
    });
    return [];
  }
  const principalId = actorEventPrincipal(actor);
  // Step 0 — mission-level ownership (D-A1): resolve refs only
  // for a mission the effective principal holds. Otherwise the
  // whole call is [], existence-neutral (identical to a missing
  // mission), plus exactly one KNOWLEDGE_DENIED.
  const effectivePrincipal = refEffectivePrincipal(actor, onBehalfOf);
  // Open-mandate follow-up (Dec 4): one held-set derivation per
  // call, threaded through steps 0/3/4 — never re-derived per ref,
  // never cached across calls. undefined = unrestricted (STAR with
  // no beneficiary): the guarded branches below never read it.
  const held = effectivePrincipal !== null ? heldMissionIds(effectivePrincipal) : undefined;
  if (effectivePrincipal !== null && !holdsMission(effectivePrincipal, missionId, held)) {
    recordRefOwnershipDenial(effectivePrincipal, 'mission', by);
    return [];
  }
  // Steps 1–2 pass onBehalfOf through (STAR only) so the gate's
  // no-laundering step checks the beneficiary's table too.
  const onBehalfOfRead =
    actor.kind === 'star' && onBehalfOf !== undefined ? { onBehalfOf } : {};
  const resolutions: RefResolution[] = [];
  for (const ref of mission.refs) {
    // Step 1 — Encyclopedia index.
    const enc = await knowledgeRead({ actor, domain: 'encyclopedia', query: { kind: 'byId', id: ref }, by, ...onBehalfOfRead });
    if (enc.result === 'OK') {
      resolutions.push({ ref, status: 'RESOLVED', domain: 'encyclopedia', record: enc });
      recordKnowledgeEvent({
        kind: 'KNOWLEDGE_REF_RESOLVED',
        principalId,
        by,
        detail: `Ref ${ref} of mission ${missionId} resolved via encyclopedia.`,
      });
      continue;
    }
    if (enc.result === 'DENIED') {
      resolutions.push({ ref, status: 'DENIED', reason: enc.provenance.note });
      continue;
    }
    // Step 2 — World Engine graph node.
    const we = await knowledgeRead({ actor, domain: 'worldEngine', query: { kind: 'node', id: ref }, by, ...onBehalfOfRead });
    if (we.result === 'OK') {
      resolutions.push({ ref, status: 'RESOLVED', domain: 'worldEngine', record: we });
      recordKnowledgeEvent({
        kind: 'KNOWLEDGE_REF_RESOLVED',
        principalId,
        by,
        detail: `Ref ${ref} of mission ${missionId} resolved via worldEngine.`,
      });
      continue;
    }
    if (we.result === 'DENIED') {
      resolutions.push({ ref, status: 'DENIED', reason: we.provenance.note });
      continue;
    }
    // Step 3 — Mission store. Ownership before existence: a ref
    // naming a mission the effective principal does not hold is
    // DENIED, never UNRESOLVED, and the record is never built.
    const other = loadMissions().find((m) => m.id === ref);
    if (other) {
      if (effectivePrincipal !== null && !holdsMission(effectivePrincipal, other.id, held)) {
        resolutions.push({
          ref,
          status: 'DENIED',
          reason: ownershipDenialReason(effectivePrincipal, 'mission'),
        });
        recordRefOwnershipDenial(effectivePrincipal, 'mission', by);
        continue;
      }
      const record = coordinationRecord(
        'mission',
        {
          id: other.id,
          title: other.title,
          state: other.state,
          progress: missionProgressLine(other, loadTasks()),
        },
        'mission/store',
        ref,
        'Mission record from the mission store; content UNVERIFIED.',
      );
      resolutions.push({ ref, status: 'RESOLVED', domain: 'mission', record });
      recordKnowledgeEvent({
        kind: 'KNOWLEDGE_REF_RESOLVED',
        principalId,
        by,
        detail: `Ref ${ref} of mission ${missionId} resolved via mission store.`,
      });
      continue;
    }
    // Step 4 — Task store. Ownership before existence, as step 3.
    const task = loadTasks().find((t) => t.id === ref);
    if (task) {
      if (effectivePrincipal !== null && !holdsTask(effectivePrincipal, task, held)) {
        resolutions.push({
          ref,
          status: 'DENIED',
          reason: ownershipDenialReason(effectivePrincipal, 'task'),
        });
        recordRefOwnershipDenial(effectivePrincipal, 'task', by);
        continue;
      }
      const record = coordinationRecord(
        'task',
        {
          id: task.id,
          title: task.title,
          state: task.state,
          missionId: task.missionId,
          principal: task.principal,
        },
        'task/store',
        ref,
        'Task record from the task store; content UNVERIFIED.',
      );
      resolutions.push({ ref, status: 'RESOLVED', domain: 'task', record });
      recordKnowledgeEvent({
        kind: 'KNOWLEDGE_REF_RESOLVED',
        principalId,
        by,
        detail: `Ref ${ref} of mission ${missionId} resolved via task store.`,
      });
      continue;
    }
    // Miss everywhere: UNRESOLVED with the ref named.
    resolutions.push({
      ref,
      status: 'UNRESOLVED',
      reason: `no record with id ${ref} in any id space`,
    });
    recordKnowledgeEvent({
      kind: 'KNOWLEDGE_REF_UNRESOLVED',
      principalId,
      by,
      detail: `Ref ${ref} of mission ${missionId} unresolved — no record with id ${ref} in any id space.`,
    });
  }
  return resolutions;
}
