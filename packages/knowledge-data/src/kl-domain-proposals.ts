/**
 * Knowledge Layer domain proposals — decision packets + adapter
 * prep for two candidate domains (Lane 39, 2026-12-15):
 *   - 'miningKnowledge' (from MINING_KNOWLEDGE_DOMAIN_PROPOSAL)
 *   - 'entityUniverse'  (from ENTITY_UNIVERSE, generated frozen)
 *
 * BOTH ARE PROPOSED_NOT_WIRED. The frozen KnowledgeDomain union
 * in knowledge-gate.ts is untouched; neither domain is in
 * KNOWLEDGE_SOURCES, no access table carries a row for either,
 * and knowledgeRead() cannot serve them (an unregistered domain
 * is refused at the gate — that refusal is the correct current
 * behavior, pinned by test). This module only prepares what an
 * owner ruling would need: evidence, options, a draft
 * registration that passes the layer's own validator shape, a
 * draft access table, pure record-mapping adapter drafts, a
 * change inventory, and a test plan. Nothing here reads through
 * the gate, bypasses it, or grants anyone anything.
 *
 * Honesty: mining entries stay UNVERIFIED concepts / labelled
 * VENDOR_CLAIM; entities stay UNVERIFIED frozen records. A
 * domain ruling changes who may read governed, never the truth
 * state of the records.
 */
import {
  findSecretShapedKey,
  validateKnowledgeRegistration,
  type KnowledgeAccessLevel,
  type KnowledgeProvenance,
  type KnowledgeSourceRegistration,
} from './knowledge-gate';
import { MINING_KNOWLEDGE, MINING_KNOWLEDGE_DOMAIN_PROPOSAL } from './mining-knowledge';
import { ENTITY_UNIVERSE, type CanonicalEntity } from './entity-data';

export const ENTITY_FREEZE_DATE = '2026-12-04';

export type ProposedKnowledgeDomain = 'miningKnowledge' | 'entityUniverse';
export const PROPOSED_KNOWLEDGE_DOMAINS: ProposedKnowledgeDomain[] = [
  'miningKnowledge',
  'entityUniverse',
];

/** Draft registration: identical shape to a live registration
 *  except `domain` is a proposed literal outside the frozen
 *  union. It must still satisfy validateKnowledgeRegistration —
 *  a packet whose draft would be refused at load is not ready
 *  for a ruling. Status is NOT_CONNECTED: until ruled and wired,
 *  no reads are served. */
export type DraftKnowledgeRegistration = Omit<KnowledgeSourceRegistration, 'domain'> & {
  domain: ProposedKnowledgeDomain;
};

export interface ProposedAccessTable {
  star: KnowledgeAccessLevel;
  principalDefault: KnowledgeAccessLevel;
  workerCeiling: KnowledgeAccessLevel;
  angelDefault: KnowledgeAccessLevel;
  note: string;
}

export interface KlDomainDecisionPacket {
  domain: ProposedKnowledgeDomain;
  status: 'PROPOSED_NOT_WIRED';
  question: string;
  evidence: string[];
  overlap: string;
  options: { id: 'A' | 'B' | 'C'; label: string; effect: string }[];
  recommendation: string;
  draftRegistration: DraftKnowledgeRegistration;
  proposedAccess: ProposedAccessTable;
  changeInventory: string[];
  testPlan: string[];
  risks: string[];
  rulingNeeded: string;
}

const miningCategories = new Set(MINING_KNOWLEDGE.map((k) => k.category)).size;
const entityRegistries = [...new Set(ENTITY_UNIVERSE.map((e) => e.registry))].sort();

export const MINING_DOMAIN_PACKET: KlDomainDecisionPacket = {
  domain: 'miningKnowledge',
  status: 'PROPOSED_NOT_WIRED',
  question:
    'Admit miningKnowledge as a governed Knowledge Layer domain so STAR/Tribes read the 32 mining entries through knowledgeRead(), or keep it an owner-facing surface + pure advisor functions only?',
  evidence: [
    `${MINING_KNOWLEDGE.length} entries / ${miningCategories} categories, every entry provenance-labelled (WELL_ESTABLISHED_CONCEPT / VENDOR_CLAIM / GENERAL_INFORMATION) and checked 2026-12-14`,
    'Proposal already recorded in-code: MINING_KNOWLEDGE_DOMAIN_PROPOSAL (status PROPOSED_NOT_WIRED)',
    'STAR advisor intents already answer from these entries outside the gate (owner surface); governed bot reads are the only thing a ruling adds',
    'Gate machinery is domain-generic (checkAccess needs no logic change); real risk is duplicated KnowledgeAccess model (knowledge-gate.ts + src/tribe-registry.ts) and stored-row migration — adding the key without default-fill silently drops stored rows and widens permissions back to defaults',
  ],
  overlap:
    'No overlap with encyclopedia (protocol-neutral taxonomy, 2,784 UNVERIFIED) or lendingIntelligence (live provider figures). Mining knowledge is curated concepts/strategy, not taxonomy and not live data.',
  options: [
    { id: 'A', label: 'Admit as governed domain', effect: 'Extend frozen union + access tables + registration; STAR/Tribe/worker reads go through the 7-step gate with provenance and DENIED existence-neutral.' },
    { id: 'B', label: 'Keep surface-only (status quo)', effect: 'Owner panel + advisor keep working; bots have no governed mining read path and must not scrape the registry ad hoc.' },
    { id: 'C', label: 'Reject domain, fold into search', effect: 'Entries become search/recall material only; loses per-domain access control and provenance typing.' },
  ],
  recommendation:
    'A when bot mining work starts in earnest; B is safe until then. Nothing breaks either way — the packet exists so the ruling is one tap, not a redesign.',
  draftRegistration: {
    name: 'Mining Knowledge',
    domain: 'miningKnowledge',
    status: 'NOT_CONNECTED',
    owner: 'packages/knowledge-data/src/mining-knowledge.ts',
    permissionClass: ['READ_ONLY'],
    freshnessPolicy: 'curated registry — checkedAt per entry, no TTL; re-check on edit',
    provenancePolicy:
      'source mining-knowledge/registry; fetchedAt = entry checkedAt; freshness FROZEN; truth UNVERIFIED (VENDOR_CLAIM entries labelled in-record, never upgraded)',
    readAdapter:
      'PROPOSED: miningKnowledgeById / miningKnowledgeByCategory / miningKnowledgeSearch over MINING_KNOWLEDGE (draft mapping in kl-domain-proposals.ts)',
    tests: 'PROPOSED: kl-domain-proposals-test.mjs (draft) + knowledge gate tests extended on wiring',
  },
  proposedAccess: {
    star: 'READ',
    principalDefault: 'READ',
    workerCeiling: 'READ',
    angelDefault: 'READ',
    note: 'Read-only curated concepts; no row is more sensitive than encyclopedia. Worker ceiling = parent, as everywhere.',
  },
  changeInventory: [
    'knowledge-gate.ts: add miningKnowledge to KnowledgeDomain union, KnowledgeAccess, DEFAULT_KNOWLEDGE_ACCESS, DEFAULT_ANGEL_KNOWLEDGE_ACCESS, KNOWLEDGE_SOURCES registration (status LIVE on wiring)',
    'src/knowledge-layer.ts: MiningKnowledgeQuery type + adapter dispatch (async+sync) + knowledgeQueryKey + provenanceCite label (else-branch mislabels unknown domains Financial Execution) + emptyQueryReason',
    'src/tribe-registry.ts: mirror KnowledgeAccess/default + KNOWLEDGE_DOMAINS entry (drives UI pickers + Tool Router validation) + stored-row default-fill migration BEFORE validation (silent permission widening otherwise)',
    'tribe-registry access rows: default row gains miningKnowledge READ (migration = default fill, no stored-row rewrite)',
    'mobile: gate is shared package code — access table change rides along; no mobile-only fork',
  ],
  testPlan: [
    'gate: unregistered today -> NOT_REGISTERED refusal pinned (this lane)',
    'on wiring: READ actor OK with provenance; RESTRICTED/DENIED existence-neutral; onBehalfOf stricter-wins; worker ceiling',
    'truth: VENDOR_CLAIM entry never surfaces as VERIFIED',
  ],
  risks: [
    'Access-table widening touches every registry row shape — default-fill must be tested against stored rows missing the key (undefined level must deny, never allow)',
    'Advisor answers outside the gate could drift from governed reads — single registry already prevents content drift',
  ],
  rulingNeeded: MINING_KNOWLEDGE_DOMAIN_PROPOSAL.rulingNeeded,
};

export const ENTITY_DOMAIN_PACKET: KlDomainDecisionPacket = {
  domain: 'entityUniverse',
  status: 'PROPOSED_NOT_WIRED',
  question:
    'Admit entityUniverse as a governed Knowledge Layer domain so STAR/Tribes resolve canonical entities (chains/assets/protocols) through knowledgeRead(), or keep ENTITY_UNIVERSE a direct-import registry?',
  evidence: [
    `${ENTITY_UNIVERSE.length} canonical entities across registries: ${entityRegistries.join(', ')}`,
    'Generated 2026-12-04 from frozen entity batches under owner generator-amendment authorization; DO NOT HAND-EDIT, every entity UNVERIFIED',
    'Identity fields are exactly what frozen records carry — absent fields stay absent, never filled',
  ],
  overlap:
    'Encyclopedia overlap low (activity taxonomy, zero id collision, 56 activityRefs bridge). WorldEngine overlap HIGH: frozen graph already ingests all 50 entities (895 nodes) and gated node/related reads resolve entity ids, but projection drops definition/symbol/chainId/formerName/typed refs and has no registry listing or title search. Search has no entity kind. Justified only as governed identity-registry closing the 12-file direct-import bypass (STAR/worker reads), not as new corpus; 50 already counted inside WorldEngine 895 — never double-count.',
  options: [
    { id: 'A', label: 'Admit as governed domain', effect: 'Entity resolution becomes a gated read with frozen provenance; bots stop importing the raw registry ad hoc.' },
    { id: 'B', label: 'Keep direct-import registry (status quo)', effect: 'Works today for UI; no per-actor control, no audit-shaped reads, drift risk as consumers multiply.' },
    { id: 'C', label: 'Fold into encyclopedia domain', effect: 'One less domain, but mixes generated identity records into the frozen taxonomy provenance story — muddies both.' },
  ],
  recommendation:
    'A when a second bot consumer needs entity resolution; B until then. Recommendation against C: provenance stories differ (2026-12-04 entity freeze vs 2026-11-24 encyclopedia freeze).',
  draftRegistration: {
    name: 'Entity Universe',
    domain: 'entityUniverse',
    status: 'NOT_CONNECTED',
    owner: 'packages/knowledge-data/src/entity-data.ts (generated)',
    permissionClass: ['READ_ONLY'],
    freshnessPolicy: 'frozen generated import — no TTL; regenerate only under owner authorization',
    provenancePolicy:
      'source entity-universe/frozen-batches; fetchedAt = ENTITY_FREEZE_DATE 2026-12-04; freshness FROZEN; truth UNVERIFIED',
    readAdapter:
      'PROPOSED: entityById / entitiesByRegistry / entitySearch over ENTITY_UNIVERSE (draft mapping in kl-domain-proposals.ts)',
    tests: 'PROPOSED: kl-domain-proposals-test.mjs (draft) + knowledge gate tests extended on wiring',
  },
  proposedAccess: {
    star: 'READ',
    principalDefault: 'READ',
    workerCeiling: 'READ',
    angelDefault: 'READ',
    note: 'Public identity records, UNVERIFIED; same sensitivity class as encyclopedia.',
  },
  changeInventory: [
    'knowledge-gate.ts: add entityUniverse to KnowledgeDomain union, KnowledgeAccess, DEFAULT_KNOWLEDGE_ACCESS, DEFAULT_ANGEL_KNOWLEDGE_ACCESS, KNOWLEDGE_SOURCES registration (status LIVE on wiring)',
    'src/knowledge-layer.ts: EntityQuery type + adapter dispatch in knowledgeRead',
    'src/tribe-registry.ts: mirror access model + KNOWLEDGE_DOMAINS entry + stored-row default-fill migration (same widening risk as mining packet)',
    'consumers importing ENTITY_UNIVERSE directly (12 files incl. star-context, worker-runtime-core): migrate bot/STAR/worker reads to knowledgeRead; UI imports may stay; decide entity-vs-worldEngine authority for identity fields vs relationships',
    'mobile: shared gate package — no fork',
  ],
  testPlan: [
    'gate: unregistered today -> NOT_REGISTERED refusal pinned (this lane)',
    'on wiring: byId/registry/search OK with frozen provenance; unknown id EMPTY/NO_DATA honest, never fabricated entity',
    'generated-file guard: adapter never mutates ENTITY_UNIVERSE',
  ],
  risks: [
    'Two identity sources (entity vs encyclopedia refs) could disagree — adapter returns records as-is, never reconciles silently',
    'Access-table widening default-fill risk, same as mining packet',
  ],
  rulingNeeded:
    'Owner ruling to extend frozen KnowledgeDomain union + access tables before any STAR/Tribe governed entity read.',
};

export const KL_DOMAIN_PACKETS: KlDomainDecisionPacket[] = [
  MINING_DOMAIN_PACKET,
  ENTITY_DOMAIN_PACKET,
];

/** A draft registration must pass the layer's own validator
 *  shape (domain literal aside) or the packet is not ruling-ready. */
export function draftRegistrationRefusal(packet: KlDomainDecisionPacket): string | null {
  return validateKnowledgeRegistration(
    packet.draftRegistration as unknown as Partial<KnowledgeSourceRegistration>,
  );
}

/* --- Adapter prep: pure record mapping drafts ---------------------------
 * These map source records to the provenance shape a wired
 * adapter would return. They are NOT read paths: result is
 * carried only as a preview for packet review, secret-guarded
 * like wrapRecord. Serving any of this to
 * an actor requires the ruling + gate wiring above. */

export interface DraftKnowledgeRecord<T> {
  domain: ProposedKnowledgeDomain;
  status: 'PROPOSED_NOT_WIRED';
  /** Preview-only mapping for packet review. Null when the
   *  secret-shaped-key guard refuses, matching wrapRecord. */
  record: T | null;
  provenance: KnowledgeProvenance;
}

export function miningKnowledgeRecordDraft(
  entry: (typeof MINING_KNOWLEDGE)[number],
): DraftKnowledgeRecord<(typeof MINING_KNOWLEDGE)[number]> {
  return {
    domain: 'miningKnowledge',
    status: 'PROPOSED_NOT_WIRED',
    record: findSecretShapedKey(entry) ? null : entry,
    provenance: {
      source: 'mining-knowledge/registry',
      sourceRef: `miningKnowledge:byId:${entry.id}`,
      fetchedAt: entry.checkedAt,
      freshness: 'FROZEN',
      truth: 'UNVERIFIED',
      note: `PROPOSED_NOT_WIRED draft mapping; in-record provenance ${entry.provenance}, risk ${entry.risk}; no governed read served`,
    },
  };
}

export function entityRecordDraft(
  entity: CanonicalEntity,
): DraftKnowledgeRecord<CanonicalEntity> {
  return {
    domain: 'entityUniverse',
    status: 'PROPOSED_NOT_WIRED',
    record: findSecretShapedKey(entity) ? null : entity,
    provenance: {
      source: 'entity-universe/frozen-batches',
      sourceRef: `entityUniverse:byId:${entity.id}`,
      fetchedAt: ENTITY_FREEZE_DATE,
      freshness: 'FROZEN',
      truth: 'UNVERIFIED',
      note: `PROPOSED_NOT_WIRED draft mapping; registry ${entity.registry}, batch ${entity.batch}; no governed read served`,
    },
  };
}

/** Query-shaped adapter drafts with the layer's failure mapping:
 *  empty query FAILED, absent id NO_DATA, no hits EMPTY. Pure
 *  preview functions — still no governed read served. */
export type DraftQueryResult<T> =
  | { result: 'OK'; records: DraftKnowledgeRecord<T>[] }
  | { result: 'EMPTY' | 'NO_DATA' | 'FAILED'; records: []; note: string };

export function miningKnowledgeQueryDraft(
  q: { kind: 'byId'; id: string } | { kind: 'byCategory'; category: string } | { kind: 'search'; q: string },
): DraftQueryResult<(typeof MINING_KNOWLEDGE)[number]> {
  if (q.kind === 'byId') {
    if (!q.id.trim()) return { result: 'FAILED', records: [], note: 'empty query' };
    const hit = MINING_KNOWLEDGE.find((k) => k.id === q.id);
    return hit
      ? { result: 'OK', records: [miningKnowledgeRecordDraft(hit)] }
      : { result: 'NO_DATA', records: [], note: `no mining knowledge entry '${q.id}'` };
  }
  const hits = q.kind === 'byCategory'
    ? MINING_KNOWLEDGE.filter((k) => k.category === q.category)
    : MINING_KNOWLEDGE.filter((k) => `${k.title} ${k.keywords.join(' ')}`.toLowerCase().includes(q.q.toLowerCase()));
  if (q.kind === 'search' && !q.q.trim()) return { result: 'FAILED', records: [], note: 'empty query' };
  return hits.length
    ? { result: 'OK', records: hits.map(miningKnowledgeRecordDraft) }
    : { result: 'EMPTY', records: [], note: 'no hits — honest empty, never fabricated' };
}

export function entityQueryDraft(
  q: { kind: 'byId'; id: string } | { kind: 'byRegistry'; registry: string } | { kind: 'search'; q: string },
): DraftQueryResult<CanonicalEntity> {
  if (q.kind === 'byId') {
    if (!q.id.trim()) return { result: 'FAILED', records: [], note: 'empty query' };
    const hit = ENTITY_UNIVERSE.find((e) => e.id === q.id);
    return hit
      ? { result: 'OK', records: [entityRecordDraft(hit)] }
      : { result: 'NO_DATA', records: [], note: `no entity '${q.id}'` };
  }
  if (q.kind === 'byRegistry' && !['chains', 'assets', 'protocols'].includes(q.registry))
    return { result: 'NO_DATA', records: [], note: `unknown registry '${q.registry}' — registry is a plain string in the generated data, validated here` };
  const hits = q.kind === 'byRegistry'
    ? ENTITY_UNIVERSE.filter((e) => e.registry === q.registry)
    : ENTITY_UNIVERSE.filter((e) => e.title.toLowerCase().includes(q.q.toLowerCase()));
  if (q.kind === 'search' && !q.q.trim()) return { result: 'FAILED', records: [], note: 'empty query' };
  return hits.length
    ? { result: 'OK', records: hits.map(entityRecordDraft) }
    : { result: 'EMPTY', records: [], note: 'no hits — title search only, alias coverage not claimed (frozen aliases were dropped in generation)' };
}

export function klDomainProposalSummary() {
  return {
    packets: KL_DOMAIN_PACKETS.length,
    domains: PROPOSED_KNOWLEDGE_DOMAINS,
    allProposedNotWired: KL_DOMAIN_PACKETS.every((p) => p.status === 'PROPOSED_NOT_WIRED'),
    draftRefusals: KL_DOMAIN_PACKETS.map((p) => draftRegistrationRefusal(p)),
    miningEntries: MINING_KNOWLEDGE.length,
    entities: ENTITY_UNIVERSE.length,
  };
}
