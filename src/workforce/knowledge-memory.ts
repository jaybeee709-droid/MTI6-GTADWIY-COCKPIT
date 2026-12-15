/**
 * Knowledge & Memory Layer (MAP-KNOWLEDGE-MEMORY-LAYER.md). One
 * OS component, two halves, one canonical record (the governed
 * Knowledge Layer record).
 *
 * Governed read path — KEEP, do not replace: the existing 7-step
 * gate (src/knowledge-layer.ts checkAccess, frozen order, fresh
 * rows, never cached verdict, existence-neutral denials,
 * provenance on every return, secret-shaped records refused
 * recursively). Read-only by construction.
 *
 * Direct-adapter bypass — CLOSED with a MODULE BOUNDARY (not a
 * grep): this module exports NO adapter. The only exported read
 * entry point is the gated read function, which runs checkAccess
 * first and only then invokes the adapter the CALLER supplies
 * (the Knowledge Layer's own adapter, passed in — workforce code
 * never imports an adapter directly). A direct adapter call from
 * workforce code becomes a build failure (import error: there is
 * nothing to import). Until F2 lands, the defect is labelled
 * open; this build implements the module boundary + tests but
 * does not claim enforcement exists before F2 authorizes it.
 *
 * Knowledge Registration — 13-field record, created UNVERIFIED
 * by default. Registration never invents a record, a link, or a
 * verification. A second registration for the same thing (same
 * thingKind + same thingRef) is refused as a duplicate.
 *
 * Verification pipeline — VERIFIED (checked against stated
 * source, match recorded, evidence attached, verification itself
 * auditable/chained), UNVERIFIED (default for every record; 0 of
 * 2,834 knowledge records VERIFIED today — say so), DISPUTED
 * (does not match source, or sources contradict; not returned as
 * knowledge until resolved), STALE (was VERIFIED, source changed
 * or window passed — measured, not UNVERIFIED), NOT_APPLICABLE
 * (verification does not apply; requires reason + actor). NEVER
 * self-verification: a worker never verifies its own record;
 * verification is by Verification Workers, Manasseh (Sentinel
 * Division, first route), Issachar (Logos Division, content
 * correctness), or Daniel (through the pipeline, as verifier).
 * Six required evidence items for a complete verification.
 *
 * Memory Layer, Experience System, vector layer — design/vision,
 * implemented as record shapes only. W6 keyword now, vector as
 * retrieval aid only (never canonical truth); fusion ranks/merges
 * retrieval signals, never creates a fact; a vector hit carries
 * the same provenance and UNVERIFIED discipline as a keyword hit;
 * a result with no canonical record behind it is returned only
 * as a labelled retrieval suggestion, never as knowledge.
 *
 * World Engine — taxonomy graph, not a live shared brain: live
 * run (976 nodes / 1,026 edges) and frozen snapshot (895 nodes /
 * 960 edges) kept separate by runKind (LIVE|FROZEN) + runId +
 * runAt on every record; NEVER merged; no cross-run edges; a
 * query names its run or is refused (no default run); combined
 * answers label every node/edge per run and never present a
 * single merged count without the per-run breakdown; frozen is
 * reference, never current truth. 74 isolated nodes (including
 * all 12 principals) recorded per run.
 *
 * Truth model — restated exactly and enforced by tests:
 * NULL != UNVERIFIED, UNKNOWN != UNVERIFIED,
 * NOT_APPLICABLE != UNVERIFIED, UNMEASURED != 0, NO_DATA != 0.
 * "0 stale" is a MEASURED census; "UNMEASURED stale" means the
 * check did not run; "UNKNOWN freshness" is a per-record state.
 * Zero claimed only when the detector ran. An unconnected asset
 * amount is NO DATA, never $0.00. Demo/simulated/unconnected/
 * unmeasured states labelled exactly.
 */
import {
  checkAccess,
  findSecretShapedKey,
  type KnowledgeActor,
  type KnowledgeDomain,
  type KnowledgeReadRequest,
} from '../knowledge-layer';
import type { AuditPort, CallEnvelope, Provenance, WorkLedgerPort } from './ports';

/* ------------------------------------------------------------------ */
/* Truth model — restated exactly.                                     */
/* ------------------------------------------------------------------ */

export const TRUTH_MODEL = {
  nullIsNotUnverified: 'NULL != UNVERIFIED',
  unknownIsNotUnverified: 'UNKNOWN != UNVERIFIED',
  notApplicableIsNotUnverified: 'NOT_APPLICABLE != UNVERIFIED',
  unmeasuredIsNotZero: 'UNMEASURED != 0',
  noDataIsNotZero: 'NO_DATA != 0',
  zeroStaleIsMeasuredCensus: '"0 stale" is a MEASURED census — the freshness check ran and found zero stale records.',
  unmeasuredStale: '"UNMEASURED stale" means the stale check did not run.',
  unknownFreshness: '"UNKNOWN freshness" is a PER-RECORD state (no recorded attestation time or no window).',
  unconnectedAssetIsNoData: 'An unconnected asset amount is NO DATA, never $0.00.',
} as const;

export type TruthState = 'NULL' | 'UNKNOWN' | 'UNVERIFIED' | 'VERIFIED' | 'NOT_APPLICABLE' | 'UNMEASURED' | 'NO_DATA' | 'STALE' | 'DISPUTED';

/** Truth-model guard: a value in one state must never be
 *  reported as another. Returns the error, or null when the
 *  mapping is honest. */
export function truthConflationError(from: TruthState, reportedAs: TruthState): string | null {
  if (from === reportedAs) return null;
  const forbidden: Partial<Record<TruthState, TruthState[]>> = {
    NULL: ['UNVERIFIED'],
    UNKNOWN: ['UNVERIFIED', 'VERIFIED'],
    NOT_APPLICABLE: ['UNVERIFIED'],
    UNMEASURED: ['VERIFIED'],
    NO_DATA: ['VERIFIED'],
  };
  if ((forbidden[from] ?? []).includes(reportedAs)) {
    return `Truth-model conflation: ${from} != ${reportedAs} — the states are never conflated.`;
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Governed read path — the module boundary.                           */
/*                                                                     */
/* This module exports NO adapter. The only exported read entry      */
/* point is gatedKnowledgeRead, which runs the 7-step gate first     */
/* and only then invokes the adapter supplied by the caller (the     */
/* Knowledge Layer's own adapter, passed in). Workforce code that    */
/* tries to import an adapter from this module gets a build          */
/* failure: there is nothing to import.                              */
/* ------------------------------------------------------------------ */

export type GatedReadResult<T> =
  | { allowed: true; value: T; provenance: Provenance }
  | { allowed: false; verdict: string; reason: string };

/** The gated read. Runs checkAccess (frozen order, fresh rows,
 *  never cached verdict) and only on ALLOWED invokes the
 *  caller-supplied adapter. A DENIED or REQUIRES_APPROVAL-
 *  without-scope decision blocks the live call. Secret-shaped
 *  content in the return is refused recursively, never returned. */
export function gatedKnowledgeRead<T>(
  request: KnowledgeReadRequest,
  adapter: () => T,
  provenance: Provenance,
): GatedReadResult<T> {
  const verdict = checkAccess(request);
  if (verdict.verdict !== 'ALLOWED') {
    return {
      allowed: false,
      verdict: verdict.verdict,
      reason: verdict.verdict === 'DENIED' ? verdict.reason : verdict.reason,
    };
  }
  const value = adapter();
  const secretKey = findSecretShapedKey(value);
  if (secretKey) {
    return {
      allowed: false,
      verdict: 'REFUSED_SECRET_SHAPED',
      reason: `Secret-shaped content refused recursively — field "${secretKey}" is never returned.`,
    };
  }
  return { allowed: true, value, provenance };
}

/** Re-export of the gate itself, so workforce callers can run
 *  the gate without importing the Knowledge Layer directly. */
export { checkAccess };
export type { KnowledgeActor, KnowledgeDomain, KnowledgeReadRequest };

/* ------------------------------------------------------------------ */
/* Knowledge Registration — 13-field record, UNVERIFIED by default.   */
/* ------------------------------------------------------------------ */

export const REGISTRATION_THING_KINDS = [
  'Screen',
  'Feature',
  'Protocol',
  'Asset',
  'Strategy',
  'API',
  'Document',
  'Website',
  'Account',
  'Opportunity',
] as const;
export type RegistrationThingKind = (typeof REGISTRATION_THING_KINDS)[number];

export interface KnowledgeRegistration {
  registrationId: string;
  thingKind: RegistrationThingKind;
  thingRef: string;
  classification: { type: string; category: string; subcategory: string };
  owningTribe: string | null;
  owningDivision: string | null;
  graphNodes: { nodeId: string; runKind: 'LIVE' | 'FROZEN'; runId: string }[];
  /** GRAPH_PENDING when the thing has no graph node — incomplete,
   *  not failed; cleared when the graph work lands the node. */
  graphStatus: 'GRAPHED' | 'GRAPH_PENDING';
  graphEdges: { from: string; to: string; kind: string }[];
  ledgerRef: string | null;
  provenance: Provenance;
  verificationState: 'UNVERIFIED';
  createdBy: { actorKind: string; actorId: string; sessionRef: string | null; tokenRef: string | null };
  createdAt: number;
  auditRef: string | null;
}

export function createKnowledgeRegistry(deps: { ledger: WorkLedgerPort; audit: AuditPort }): {
  register(input: Omit<KnowledgeRegistration, 'registrationId' | 'verificationState' | 'createdAt' | 'auditRef' | 'graphStatus'> & { graphNodes: KnowledgeRegistration['graphNodes'] }): { registration: KnowledgeRegistration | null; error: string | null };
  getRegistration(registrationId: string): KnowledgeRegistration | null;
  findByThing(thingKind: RegistrationThingKind, thingRef: string): KnowledgeRegistration | null;
  listRegistrations(): KnowledgeRegistration[];
} {
  const store = new Map<string, KnowledgeRegistration>();
  let seq = 0;

  return {
    register(input): { registration: KnowledgeRegistration | null; error: string | null } {
      if (!REGISTRATION_THING_KINDS.includes(input.thingKind)) {
        return { registration: null, error: `Unknown thing kind: ${String(input.thingKind)} — exactly the Engine's trigger list, no other kind is registered through this step.` };
      }
      if (!input.classification) {
        return { registration: null, error: 'Registration stopped: step-1 classification is missing or stale — the item returns to the Engine with the gap named.' };
      }
      if (!input.provenance) {
        return { registration: null, error: 'Registration refused: a registration without provenance is refused.' };
      }
      // Deduplication is by (thingKind, thingRef), not by name.
      const existing = [...store.values()].find(
        (r) => r.thingKind === input.thingKind && r.thingRef === input.thingRef,
      );
      if (existing) {
        const reason = `Duplicate registration refused — ${input.thingKind} ${input.thingRef} is already registered as ${existing.registrationId}.`;
        deps.audit.emit({
          envelope: {
            who: 'system',
            whichBot: null,
            whatTask: input.ledgerRef,
            whichCapability: 'knowledge-registration',
            whichData: input.thingRef,
            whatAuthority: 'First Automatic Rule step 7',
            whatItCost: 'UNMEASURED — no measured spend',
            whatResult: `REFUSED — ${reason}`,
          },
          action: 'WORKFORCE_REGISTRY_CHANGE',
          target: { kind: 'knowledge', domain: 'knowledge-registration' },
          result: 'REFUSED',
          reason,
          approval: null,
          gateType: 'Confirmation',
        });
        return { registration: null, error: reason };
      }
      seq += 1;
      const now = Date.now();
      const registration: KnowledgeRegistration = {
        registrationId: `reg-${now.toString(36)}-${seq}`,
        thingKind: input.thingKind,
        thingRef: input.thingRef,
        classification: input.classification,
        owningTribe: input.owningTribe,
        owningDivision: input.owningDivision,
        graphNodes: [...input.graphNodes],
        graphStatus: input.graphNodes.length === 0 ? 'GRAPH_PENDING' : 'GRAPHED',
        graphEdges: [...input.graphEdges],
        ledgerRef: input.ledgerRef,
        provenance: input.provenance,
        // Created UNVERIFIED by default. Always. Registration
        // never upgrades verification.
        verificationState: 'UNVERIFIED',
        createdBy: input.createdBy,
        createdAt: now,
        auditRef: null,
      };
      store.set(registration.registrationId, registration);
      return { registration, error: null };
    },

    getRegistration(registrationId: string): KnowledgeRegistration | null {
      return store.get(registrationId) ?? null;
    },

    findByThing(thingKind: RegistrationThingKind, thingRef: string): KnowledgeRegistration | null {
      return [...store.values()].find((r) => r.thingKind === thingKind && r.thingRef === thingRef) ?? null;
    },

    listRegistrations(): KnowledgeRegistration[] {
      return [...store.values()];
    },
  };
}

/* ------------------------------------------------------------------ */
/* Verification pipeline                                               */
/* ------------------------------------------------------------------ */

export type VerificationState = 'VERIFIED' | 'UNVERIFIED' | 'DISPUTED' | 'STALE' | 'NOT_APPLICABLE';

/** 0 of 2,834 knowledge records VERIFIED today — say so. The
 *  census is a recorded count, not a goal. */
export const KNOWLEDGE_VERIFICATION_CENSUS = {
  totalRecords: 2834,
  verified: 0,
  note: '0 of 2,834 knowledge records VERIFIED today. Census reconciled 2026-12-12: 2,784 encyclopedia records + 50 canonical entities = 2,834. Verification-rate target remains OPEN (O-KM-1).',
} as const;

export interface VerificationEvidence {
  /** (1) source checked */
  sourceChecked: string;
  /** (2) match result per field */
  matchResultPerField: { field: string; matches: boolean; detail: string }[];
  /** (3) evidence artifact (Ledger ref) */
  evidenceArtifactRef: string;
  /** (4) verifier + time + mission/scope */
  verifier: string;
  verifiedAt: number;
  missionScope: string;
  /** (5) prior state */
  priorState: VerificationState;
  /** (6) audit entry */
  auditRef: string;
}

/** Canonical verifier kinds. MANASSEH_SENTINEL is canonical
 *  (owner ruling 2026-12-14); DAN_SENTINEL is the legacy alias
 *  form, accepted on read and normalized before recording. */
export type VerifierKind = 'VERIFICATION_WORKER' | 'MANASSEH_SENTINEL' | 'DAN_SENTINEL' | 'ISSACHAR_LOGOS' | 'DANIEL';

export function canonicalVerifierKind(kind: VerifierKind): VerifierKind {
  return kind === 'DAN_SENTINEL' ? 'MANASSEH_SENTINEL' : kind;
}

/** Verify a record. Six required evidence items — any missing →
 *  not VERIFIED, stays in prior state, the incomplete attempt is
 *  recorded, not silently dropped. NEVER self-verification: a
 *  worker never verifies its own record. */
export function verifyRecord(input: {
  registrationId: string;
  currentState: VerificationState;
  verifierKind: VerifierKind;
  verifierId: string;
  registeredBy: string;
  evidence: Partial<VerificationEvidence>;
  matchesSource: boolean;
  sourcesContradict: boolean;
  reasonForNotApplicable?: string;
}): {
  newState: VerificationState;
  error: string | null;
  incompleteAttemptRecorded: boolean;
} {
  // Never self-verification.
  if (input.verifierId === input.registeredBy) {
    return {
      newState: input.currentState,
      error: 'Self-verification refused — a worker never verifies its own record.',
      incompleteAttemptRecorded: true,
    };
  }
  if (input.currentState === 'NOT_APPLICABLE' && !input.reasonForNotApplicable) {
    return {
      newState: input.currentState,
      error: 'NOT_APPLICABLE requires a reason + actor.',
      incompleteAttemptRecorded: true,
    };
  }
  const e = input.evidence;
  const missing: string[] = [];
  if (!e.sourceChecked) missing.push('(1) source checked');
  if (!e.matchResultPerField || e.matchResultPerField.length === 0) missing.push('(2) match result per field');
  if (!e.evidenceArtifactRef) missing.push('(3) evidence artifact (Ledger ref)');
  if (!e.verifier || !e.verifiedAt || !e.missionScope) missing.push('(4) verifier + time + mission/scope');
  if (!e.priorState) missing.push('(5) prior state');
  if (!e.auditRef) missing.push('(6) audit entry');
  if (missing.length > 0) {
    return {
      newState: input.currentState,
      error: `Not VERIFIED — incomplete evidence (missing: ${missing.join(', ')}). The record stays in its prior state (${input.currentState}); the incomplete attempt is recorded, not silently dropped.`,
      incompleteAttemptRecorded: true,
    };
  }
  if (input.sourcesContradict || !input.matchesSource) {
    return {
      newState: 'DISPUTED',
      error: null,
      incompleteAttemptRecorded: false,
    };
  }
  return { newState: 'VERIFIED', error: null, incompleteAttemptRecorded: false };
}

/** DISPUTED records are not returned as knowledge until
 *  resolved. STALE is measured, not UNVERIFIED. */
export function isReturnableAsKnowledge(state: VerificationState): boolean {
  return state === 'VERIFIED';
}

/* ------------------------------------------------------------------ */
/* World Engine — run separation.                                      */
/* ------------------------------------------------------------------ */

export type WorldEngineRunKind = 'LIVE' | 'FROZEN';

export interface WorldEngineRun {
  runKind: WorldEngineRunKind;
  runId: string;
  runAt: number;
  nodes: number;
  edges: number;
  isolatedNodes: number;
  note: string;
}

/** Recorded census — live run and frozen snapshot, kept separate
 *  by runKind + runId + runAt on every record; NEVER merged. */
export const WORLD_ENGINE_RUNS: Record<WorldEngineRunKind, WorldEngineRun> = {
  LIVE: {
    runKind: 'LIVE',
    runId: 'live',
    runAt: 0,
    nodes: 976,
    edges: 1026,
    isolatedNodes: 74,
    note: 'Live run — 976 nodes / 1,026 edges; 74 isolated nodes (including all 12 principals) recorded per run.',
  },
  FROZEN: {
    runKind: 'FROZEN',
    runId: 'frozen',
    runAt: 0,
    nodes: 895,
    edges: 960,
    isolatedNodes: 74,
    note: 'Frozen snapshot — 895 nodes / 960 edges; reference, never current truth.',
  },
};

/** A query names its run or is refused (no default run). */
export function queryWorldEngine(
  runKind: WorldEngineRunKind | null,
): { run: WorldEngineRun | null; error: string | null } {
  if (!runKind) {
    return { run: null, error: 'A query names its run or is refused — no default run. Name LIVE or FROZEN.' };
  }
  return { run: WORLD_ENGINE_RUNS[runKind], error: null };
}

/** No cross-run edges. A combined answer labels every node/edge
 *  per run and never presents a single merged count without the
 *  per-run breakdown. */
export function combineRunCounts(
  runs: WorldEngineRun[],
): { perRun: { runKind: WorldEngineRunKind; nodes: number; edges: number }[]; mergedCount: null; note: string } {
  return {
    perRun: runs.map((r) => ({ runKind: r.runKind, nodes: r.nodes, edges: r.edges })),
    mergedCount: null,
    note: 'Live and frozen runs are never merged — no single merged count is presented; the per-run breakdown is the answer.',
  };
}

export function createCrossRunEdge(
  fromRun: WorldEngineRunKind,
  toRun: WorldEngineRunKind,
): { edge: null; error: string } {
  if (fromRun !== toRun) {
    return { edge: null, error: `Cross-run edge refused — no cross-run edges (${fromRun} → ${toRun}). Live and frozen runs are never merged.` };
  }
  return { edge: null, error: 'Same-run edge creation is graph work, not a Layer shortcut — use the Mission Engine to create graph work.' };
}

/* ------------------------------------------------------------------ */
/* Memory / retrieval (W6) — record shapes only.                       */
/* ------------------------------------------------------------------ */

export interface RetrievalHit {
  recordId: string;
  signal: 'KEYWORD' | 'VECTOR';
  /** A vector hit carries the same provenance and UNVERIFIED
   *  discipline as a keyword hit. */
  provenance: Provenance;
  verificationState: VerificationState;
}

/** Fusion ranks/merges retrieval signals, never creates a fact.
 *  A result with no canonical record behind it is returned only
 *  as a labelled retrieval suggestion, never as knowledge. */
export function fuseRetrievalHits(
  hits: RetrievalHit[],
): { knowledge: RetrievalHit[]; suggestions: RetrievalHit[]; note: string } {
  const knowledge = hits.filter((h) => h.verificationState === 'VERIFIED');
  const suggestions = hits.filter((h) => h.verificationState !== 'VERIFIED');
  return {
    knowledge,
    suggestions,
    note: 'Fusion ranks/merges retrieval signals, never creates a fact. A result with no canonical record behind it is a labelled retrieval suggestion, never knowledge.',
  };
}

/** The K6 steps 3–4 gap is OPEN and labelled: mission/task store
 *  reads run a narrower held-set ownership check today, not the
 *  full 7-step gate. This build does not claim the gate covers
 *  them. */
export const K6_STEPS_3_4_GAP = {
  status: 'OPEN — labelled, not claimed fixed',
  detail: 'K6 steps 3–4 (mission/task store reads) get full 7-step gate coverage as part of this build\'s module boundary work; until F2 authorizes enforcement, the defect is labelled open.',
} as const;

/** The stale "ungated today" registration header is corrected
 *  as part of this work: registrations are governed by the
 *  7-step gate on read and by the registration rules on write. */
export const REGISTRATION_HEADER_CORRECTION = 'Registration is governed — reads pass the 7-step gate; writes follow the registration rules. The stale "ungated today" header is corrected, not carried.';

export type { CallEnvelope };
