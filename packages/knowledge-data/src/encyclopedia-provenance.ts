/* Encyclopedia record provenance seam (Evidence 2, 2026-12-15).
 * Pure types/functions; promotes nothing. Records carry no
 * provenance fields in the frozen index — this sidecar seam
 * records import provenance, evidence observations (NO_MATCH
 * retained, never discarded), identity anchor state and ruling
 * refs keyed by recordId. truthState is the literal
 * 'UNVERIFIED': promotion is unrepresentable in this layer and
 * still requires an owner ruling per record class. */

import type { EncyclopediaIndexEntry } from './encyclopedia-data';
import {
  EVIDENCE_SOURCE,
  normalizeIdentity,
  slugifyIdentity,
  type EvidenceMatchState,
  type ProtocolIndexLookup,
  type ProtocolIndexRow,
} from './encyclopedia-evidence';

export interface ImportProvenance {
  source: string;
  importBatch: string;
  sourceFile: string;
  artifactSha256: string | null;
  /** APPROVED only where frozen sources say so (88 records);
   *  never inferred from level. UNKNOWN until sidecar data lands. */
  ownerApprovalStatus: 'APPROVED' | 'PENDING' | 'UNKNOWN';
  verificationStatus: 'UNVERIFIED';
}

export interface EvidenceObservation {
  source: { registryId: string; label: string; endpoint: string };
  observedAt: string | null;
  snapshot: {
    indexRows: number;
    payloadSha256: string | null;
    readState: 'READ' | 'EMPTY' | 'UNREACHABLE';
  };
  method: {
    kind: 'EXACT_NORMALIZED_NAME_OR_SLUG';
    version: 1;
    normalizedTitle: string;
    slugTitle: string;
  };
  /** Null when readState is not READ — absence of a read never
   *  masquerades as NO_MATCH. */
  state: EvidenceMatchState | null;
  candidates: { row: ProtocolIndexRow; matchedBy: ('NAME' | 'SLUG')[] }[];
}

export type IdentityAnchor =
  | { state: 'UNKNOWN' }
  | { state: 'CANDIDATE'; registryId: string; externalId: string; externalSlug: string };
/* No MATCHED variant: representable only with a ruling, and even
 * then anchor != verification. */

export interface RulingRef {
  rulingId: string;
  ruledAt: string;
  scope: 'RECORD' | 'RECORD_CLASS' | 'MAPPING_ROW';
  decision: 'ADOPT_MAPPING' | 'REJECT_MAPPING' | 'ANCHOR_MATCHED' | 'ANCHOR_REJECTED';
  noteRef: string;
}

export interface RecordProvenance {
  schemaVersion: 1;
  recordId: string;
  level: string;
  titleSnapshot: string;
  import: ImportProvenance;
  observations: EvidenceObservation[];
  anchor: IdentityAnchor;
  ruling: RulingRef | null;
  truthState: 'UNVERIFIED';
}

/** Import provenance is UNKNOWN per record until the generator
 *  sidecar lands — never inferred from level or blanket header. */
export function importProvenanceOf(_entry: EncyclopediaIndexEntry): ImportProvenance {
  return {
    source: 'UNKNOWN', importBatch: 'UNKNOWN', sourceFile: 'UNKNOWN',
    artifactSha256: null, ownerApprovalStatus: 'UNKNOWN',
    verificationStatus: 'UNVERIFIED',
  };
}

export function observationForRecord(
  entry: EncyclopediaIndexEntry,
  lookup: ProtocolIndexLookup | null,
  opts: { observedAt?: string | null; payloadSha256?: string | null; unreachable?: boolean } = {},
): EvidenceObservation {
  const base = {
    source: {
      registryId: EVIDENCE_SOURCE.registryId,
      label: EVIDENCE_SOURCE.label,
      endpoint: EVIDENCE_SOURCE.endpoint,
    },
    observedAt: opts.observedAt ?? null,
    method: {
      kind: 'EXACT_NORMALIZED_NAME_OR_SLUG' as const, version: 1 as const,
      normalizedTitle: normalizeIdentity(entry.title),
      slugTitle: slugifyIdentity(entry.title),
    },
  };
  if (opts.unreachable || !lookup) {
    return { ...base, snapshot: { indexRows: 0, payloadSha256: null, readState: 'UNREACHABLE' }, state: null, candidates: [] };
  }
  if (lookup.rows === 0) {
    return { ...base, snapshot: { indexRows: 0, payloadSha256: opts.payloadSha256 ?? null, readState: 'EMPTY' }, state: null, candidates: [] };
  }
  const nameHits = lookup.byName.get(normalizeIdentity(entry.title)) ?? [];
  const slugHits = lookup.bySlug.get(slugifyIdentity(entry.title)) ?? [];
  const byId = new Map<string, { row: ProtocolIndexRow; matchedBy: ('NAME' | 'SLUG')[] }>();
  for (const row of nameHits) byId.set(row.id, { row, matchedBy: ['NAME'] });
  for (const row of slugHits) {
    const prev = byId.get(row.id);
    if (prev) { if (!prev.matchedBy.includes('SLUG')) prev.matchedBy.push('SLUG'); }
    else byId.set(row.id, { row, matchedBy: ['SLUG'] });
  }
  const candidates = [...byId.values()];
  return {
    ...base,
    snapshot: { indexRows: lookup.rows, payloadSha256: opts.payloadSha256 ?? null, readState: 'READ' },
    state: candidates.length === 1 ? 'MATCH_CANDIDATE' : candidates.length > 1 ? 'AMBIGUOUS' : 'NO_MATCH',
    candidates,
  };
}

/** Anchor is CANDIDATE only on exactly one candidate from a READ
 *  snapshot; AMBIGUOUS is never auto-picked. */
export function anchorFromObservation(obs: EvidenceObservation): IdentityAnchor {
  if (obs.snapshot.readState !== 'READ' || obs.state !== 'MATCH_CANDIDATE' || obs.candidates.length !== 1) {
    return { state: 'UNKNOWN' };
  }
  const row = obs.candidates[0].row;
  return { state: 'CANDIDATE', registryId: obs.source.registryId, externalId: row.id, externalSlug: row.slug };
}

export function provenanceForRecord(
  entry: EncyclopediaIndexEntry,
  observations: EvidenceObservation[] = [],
): RecordProvenance {
  const latest = observations[observations.length - 1];
  return {
    schemaVersion: 1, recordId: entry.id, level: entry.level,
    titleSnapshot: entry.title, import: importProvenanceOf(entry),
    observations, anchor: latest ? anchorFromObservation(latest) : { state: 'UNKNOWN' },
    ruling: null, truthState: 'UNVERIFIED',
  };
}

export function provenanceHonestyViolations(all: RecordProvenance[]): string[] {
  const v: string[] = [];
  for (const p of all) {
    if (p.truthState !== 'UNVERIFIED') v.push(`${p.recordId} promoted`);
    if (p.import.verificationStatus !== 'UNVERIFIED') v.push(`${p.recordId} import verified`);
    for (const o of p.observations) {
      if (o.snapshot.readState !== 'READ' && o.state !== null) {
        v.push(`${p.recordId} state claimed without READ`);
      }
      if (o.state === 'MATCH_CANDIDATE' && o.candidates.length !== 1) {
        v.push(`${p.recordId} candidate count != 1`);
      }
      if (o.state === 'AMBIGUOUS' && o.candidates.length < 2) {
        v.push(`${p.recordId} ambiguous <2`);
      }
    }
    if (p.anchor.state === 'CANDIDATE' && !p.observations.some(
      (o) => o.state === 'MATCH_CANDIDATE' && o.candidates[0]?.row.id === (p.anchor as { externalId: string }).externalId,
    )) v.push(`${p.recordId} anchor without observation`);
    if (p.ruling && p.anchor.state === 'UNKNOWN' && p.ruling.decision === 'ANCHOR_MATCHED') {
      v.push(`${p.recordId} ruling matched but anchor UNKNOWN`);
    }
  }
  return v;
}
