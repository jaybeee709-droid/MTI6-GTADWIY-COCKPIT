/* MTI6 — F2-OPEN-1 remainder: pinned bypass surface (Wave4
 * SECURITY-F2F4, 2026-12-15). SHADOW ONLY; enforcement OFF.
 *
 * The adapter leg is closed (10 per-domain adapters are
 * module-private in knowledge-layer.ts). What remains OPEN is
 * direct import of the encyclopedia source data, skipping the
 * 7-step Knowledge gate. This module does NOT close that and
 * does not pretend to: it pins the exact importer set, classifies
 * each importer, and lets the checker
 * (scripts/wave4-security-f2f4-test.mjs) fail closed on any NEW
 * direct importer or any workforce-pattern importer outside the
 * named remainder. Shrinking the remainder — routing an importer
 * through knowledgeReadSync or ruling it an owner surface — is
 * Daniel's call, one importer at a time; each removal updates
 * this pin in the same commit.
 *
 * Classification is a claim about today's code, not a grant:
 * - gated-home: the gate itself; the one legitimate importer.
 * - source-shim: re-export shim, no reads of its own.
 * - owner-surface: cockpit display code Daniel looks at; still
 *   a gate bypass in the strict sense, allowlisted by name only.
 * - workforce-remainder: workforce-adjacent code reading source
 *   data directly. OPEN defect, named, never silently blessed.
 */

export type KnowledgeImporterClass =
  | 'gated-home'
  | 'source-shim'
  | 'owner-surface'
  | 'workforce-remainder';

export interface KnowledgeDirectImporter {
  path: string;
  classification: KnowledgeImporterClass;
  note: string;
  /** Exact symbols in the import clause (Wave5 evidence depth).
   *  Widening what an importer reads must update this pin in the
   *  same commit — a silent symbol widening fails the checker. */
  symbols: readonly string[];
}

/** Every src file importing encyclopedia-data directly, pinned
 *  2026-12-15 against base 37fc125, symbols pinned Wave5
 *  against 9693a2b. Checker compares exact set + symbols. */
export const KNOWLEDGE_DIRECT_IMPORTERS: readonly KnowledgeDirectImporter[] = [
  { path: 'src/knowledge-layer.ts', classification: 'gated-home', note: 'The 7-step gate home; adapters module-private here.', symbols: ['ENCYCLOPEDIA_COUNTS', 'ENCYCLOPEDIA_INDEX', 'EncyclopediaIndexEntry'] },
  { path: 'src/encyclopedia-data.ts', classification: 'source-shim', note: 'Re-export shim over packages/knowledge-data; no reads.', symbols: ['*'] },
  { path: 'src/command-console.ts', classification: 'owner-surface', note: 'Owner command console display index.', symbols: ['ENCYCLOPEDIA_INDEX'] },
  { path: 'src/platform-evidence-depth.ts', classification: 'owner-surface', note: 'Evidence/depth display counts.', symbols: ['ENCYCLOPEDIA_INDEX'] },
  { path: 'src/screens/CryptoWorkspaces-detail.tsx', classification: 'owner-surface', note: 'Owner screen.', symbols: ['CANONICAL_60', 'ENCYCLOPEDIA_FAMILIES', 'ENCYCLOPEDIA_INDEX'] },
  { path: 'src/screens/CryptoWorkspaces-surface.tsx', classification: 'owner-surface', note: 'Owner screen.', symbols: ['CANONICAL_60', 'ENCYCLOPEDIA_INDEX'] },
  { path: 'src/screens/OpportunityDashboardScreen.tsx', classification: 'owner-surface', note: 'Owner screen.', symbols: ['CANONICAL_60'] },
  { path: 'src/screens/lending-catalog-map.ts', classification: 'owner-surface', note: 'Owner screen catalog map.', symbols: ['ENCYCLOPEDIA_INDEX'] },
  { path: 'src/worlds/CryptoWorld-core.tsx', classification: 'owner-surface', note: 'Owner world surface.', symbols: ['CANONICAL_60', 'ENCYCLOPEDIA_FAMILIES'] },
  { path: 'src/worlds/OtherWorlds-encyclopedia.tsx', classification: 'owner-surface', note: 'Owner encyclopedia surface.', symbols: ['CANONICAL_60', 'ENCYCLOPEDIA_COUNTS', 'ENCYCLOPEDIA_FAMILIES', 'ENCYCLOPEDIA_INDEX'] },
  { path: 'src/worlds/OtherWorlds-opportunities.tsx', classification: 'owner-surface', note: 'Owner world surface.', symbols: ['CANONICAL_60'] },
  { path: 'src/worlds/OtherWorlds-positions.tsx', classification: 'owner-surface', note: 'Owner world surface.', symbols: ['CANONICAL_60'] },
  { path: 'src/encyclopedia-adoption.ts', classification: 'owner-surface', note: 'Encyclopedia screen adoption contract (next-wave); display/nav only, execution DISABLED.', symbols: ['ENCYCLOPEDIA_COUNTS', 'ENCYCLOPEDIA_INDEX', 'EncyclopediaIndexEntry'] },
  { path: 'src/mission-executors.ts', classification: 'workforce-remainder', note: 'OPEN: mission executor code reads CANONICAL_60/index directly, no gate.', symbols: ['CANONICAL_60', 'ENCYCLOPEDIA_COUNTS', 'ENCYCLOPEDIA_FAMILIES', 'ENCYCLOPEDIA_INDEX'] },
  { path: 'src/worker-runtime-core.ts', classification: 'workforce-remainder', note: 'OPEN: worker runtime core reads counts/index directly, no gate.', symbols: ['CANONICAL_60', 'ENCYCLOPEDIA_COUNTS', 'ENCYCLOPEDIA_FAMILIES', 'ENCYCLOPEDIA_INDEX'] },
] as const;

/** F2-OPEN-1 stays OPEN while any workforce-remainder importer
 *  exists. Derived, never a hand-set boolean. */
export function f2Open1Remainder(): readonly KnowledgeDirectImporter[] {
  return KNOWLEDGE_DIRECT_IMPORTERS.filter((i) => i.classification === 'workforce-remainder');
}

export function f2Open1State(): 'OPEN' | 'OWNER_SURFACES_ONLY' {
  return f2Open1Remainder().length > 0 ? 'OPEN' : 'OWNER_SURFACES_ONLY';
}

/** Workforce-pattern paths must never import knowledge source
 *  data directly. A new match outside the pinned remainder is a
 *  checker failure, not a convention someone must remember. */
const WORKFORCE_PATH = /(^|\/)(workforce\/|worker-|mission-|bot-|tool-router-|star-)/;

export function isWorkforcePatternPath(path: string): boolean {
  return WORKFORCE_PATH.test(path);
}

/** Classify a candidate importer path against the pin.
 *  Unpinned workforce-pattern => 'unpinned-workforce' (refuse);
 *  unpinned anything else => 'unpinned' (needs a ruling + pin). */
/** Normalize a candidate path before classification (Wave6):
 *  './src/x', 'src//x', backslash separators, and a leading '/'
 *  must not evade the pin or the workforce pattern. */
export function normalizeImporterPath(path: string): string {
  if (typeof path !== 'string') return '';
  /* Wave30: evasion spellings must land on the same pin —
   * surrounding whitespace, percent-encoded separators/dots,
   * repeated ./, and . / .. segments resolved lexically
   * (src/workforce/../mission-executors.ts is the remainder
   * importer, src/screens/../workforce/x is workforce-pattern).
   * .. above the root is dropped, never kept as a segment. */
  const decoded = path.trim()
    .replace(/%2f/gi, '/').replace(/%5c/gi, '\\').replace(/%2e/gi, '.');
  const parts: string[] = [];
  for (const seg of decoded.replace(/\\/g, '/').split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') { parts.pop(); continue; }
    parts.push(seg);
  }
  return parts.join('/');
}

export function classifyKnowledgeImporter(
  path: string,
): KnowledgeImporterClass | 'unpinned-workforce' | 'unpinned' {
  const normalized = normalizeImporterPath(path);
  const pinned = KNOWLEDGE_DIRECT_IMPORTERS.find((i) => i.path === normalized);
  if (pinned) return pinned.classification;
  return isWorkforcePatternPath(normalized) ? 'unpinned-workforce' : 'unpinned';
}

/* --- Wave5 evidence depth (2026-12-15, base 9693a2b) ---
 * The Wave4 pin covered only static imports of the
 * encyclopedia-data module in src/. That left three evasion/evidence gaps, now pinned
 * WITHOUT closing the importer question (Daniel's ruling):
 *  1. sibling shims (encyclopedia-core/-explorer/-evidence/
 *     -evidence-depth) re-export the same source data — importing
 *     one was invisible to the pin;
 *  2. dynamic import()/require() of any encyclopedia module, and
 *     direct src imports of packages/knowledge-data encyclopedia
 *     modules bypassing the shims (both measured ZERO today);
 *  3. who reaches the two remainder importers, and what shape of
 *     read they do — the evidence a ruling actually needs.
 * Classification below is still a claim, not a grant. */

export interface KnowledgeAdjacentImporter {
  path: string;
  /** Sibling shim module imported (basename, no extension). */
  module: string;
  classification: KnowledgeImporterClass;
  symbols: readonly string[];
  note: string;
}

/** Every src import of a sibling encyclopedia shim, pinned exact.
 *  A workforce-pattern path appearing here fails the checker
 *  unless it is one of the two named remainder importers. */
export const KNOWLEDGE_ADJACENT_IMPORTERS: readonly KnowledgeAdjacentImporter[] = [
  { path: 'src/encyclopedia-core.ts', module: 'encyclopedia-core', classification: 'source-shim', symbols: ['*'], note: 'Re-export shim over packages/knowledge-data; no reads.' },
  { path: 'src/encyclopedia-evidence-depth.ts', module: 'encyclopedia-evidence-depth', classification: 'source-shim', symbols: ['*'], note: 'Re-export shim; no reads.' },
  { path: 'src/encyclopedia-evidence.ts', module: 'encyclopedia-evidence', classification: 'source-shim', symbols: ['*'], note: 'Re-export shim; no reads.' },
  { path: 'src/encyclopedia-explorer.ts', module: 'encyclopedia-explorer', classification: 'source-shim', symbols: ['*'], note: 'Re-export shim; no reads.' },
  { path: 'src/encyclopedia-provenance.ts', module: 'encyclopedia-provenance', classification: 'source-shim', symbols: ['*'], note: 'Re-export shim; no reads.' },
  { path: 'src/screens/EncyclopediaEvidencePanel.tsx', module: 'encyclopedia-evidence', classification: 'owner-surface', symbols: ['EVIDENCE_SOURCE', 'categoryCoverage', 'evidenceCoverage', 'trimProtocolIndex', 'CategoryCoverage', 'EvidenceCoverage', 'FamilyEvidence'], note: 'Owner evidence panel.' },
  { path: 'src/screens/EncyclopediaEvidencePanel.tsx', module: 'encyclopedia-evidence-depth', classification: 'owner-surface', symbols: ['depthHeadline', 'familyDepth'], note: 'Owner evidence panel.' },
  { path: 'src/worlds/GlobeUniverseCards.tsx', module: 'encyclopedia-core', classification: 'owner-surface', symbols: ['ENCYCLOPEDIA_COUNTS'], note: 'Owner globe cards; counts only, but still ungated.' },
  { path: 'src/worlds/OtherWorlds-encyclopedia.tsx', module: 'encyclopedia-explorer', classification: 'owner-surface', symbols: ['ENCYCLOPEDIA_LEVELS', 'ancestryOf', 'descendantCensus', 'encyclopediaById', 'encyclopediaCensusAudit', 'encyclopediaChildrenOf', 'citationOf', 'provenanceOf', 'relatedOf', 'searchEncyclopedia', 'searchFacets', 'verificationChecklist', 'verificationQueue', 'EncyclopediaLevel'], note: 'Owner encyclopedia surface; widest ungated read in the app, allowlisted by name only.' },
  { path: 'src/encyclopedia-adoption.ts', module: 'encyclopedia-explorer', classification: 'owner-surface', symbols: ['ENCYCLOPEDIA_LEVELS', 'EncyclopediaLevel', 'ancestryOf', 'citationOf', 'descendantCensus', 'encyclopediaById', 'encyclopediaChildrenOf', 'encyclopediaDeadEnds', 'provenanceOf', 'searchEncyclopedia', 'searchFacets'], note: 'Owner encyclopedia adoption contract; display/nav only.' },
  { path: 'src/dex-cex-operational-areas.ts', module: 'encyclopedia-core', classification: 'owner-surface', symbols: ['CANONICAL_60', 'ENCYCLOPEDIA_FAMILIES'], note: 'DEX/CEX operational areas; canonical/family constants only, ungated (pinned 2027-01-02 recount).' },
  { path: 'src/global-news-dexdb.ts', module: 'encyclopedia-core', classification: 'owner-surface', symbols: ['CANONICAL_60', 'ENCYCLOPEDIA_FAMILIES'], note: 'Global news/DEX database; canonical/family constants only, ungated (pinned 2027-01-02 recount).' },
  { path: 'src/inventory-fill-batch3.ts', module: 'encyclopedia-core', classification: 'owner-surface', symbols: ['CANONICAL_60', 'ENCYCLOPEDIA_COUNTS', 'ENCYCLOPEDIA_FAMILIES'], note: 'Inventory fill audit; counts/family constants only, ungated (pinned 2027-01-02 recount).' },
] as const;

/** Measured-zero evasion channels, pinned at zero: any nonzero
 *  count is a checker failure until pinned + ruled on. */
export const KNOWLEDGE_EVASION_CHANNELS = {
  dynamicImportOrRequire: 0,
  directPackageEncyclopediaImportFromSrc: 0,
  /* Wave6 channels, measured zero at e2056f6: */
  workersOrNetlifyEncyclopediaImport: 0,
  defaultOrNamespaceEncyclopediaImport: 0,
  dynamicImportOrRequireOutsideSrc: 0,
} as const;

/** Legacy JS encyclopedia batches loaded for side effects by
 *  the World Engine bridge — a separate ungated channel from
 *  the TS source data, pinned exact (Wave6). Owner surface;
 *  retiring the legacy batches is its own slice. */
export const KNOWLEDGE_LEGACY_JS_SIDE_EFFECT_IMPORTS: readonly {
  path: string;
  specifiers: readonly string[];
}[] = [
  {
    path: 'src/world-engine-bridge.ts',
    specifiers: [
      '../js/data/encyclopedia-batch-a.js',
      '../js/data/encyclopedia-batch-b.js',
      '../js/data/encyclopedia-canonical-60.js',
    ],
  },
] as const;

export interface RemainderReachability {
  importer: string;
  /** src files importing the remainder module (comments excluded). */
  reachedFrom: readonly string[];
  /** Executor ids whose run() reads the ungated symbols. */
  readingExecutors: readonly string[];
  readShape: string;
}

/** Reachability + read-shape evidence for the OPEN remainder.
 *  Both modules are pure read-only string-evidence executors:
 *  no writes, no fetch, no execution. The reads are whole-index
 *  census/audit walks (parent-link resolution, duplicate titles,
 *  zero-strategy majors, empty families) — a shape the gated
 *  encyclopedia domain does NOT offer today (its query kinds are
 *  byId / children / title / counts), so "just route it through
 *  knowledgeReadSync" needs a new gated census query kind first.
 *  That, or ruling these owner-only surfaces, is Daniel's call. */
export const REMAINDER_REACHABILITY: readonly RemainderReachability[] = [
  {
    importer: 'src/mission-executors.ts',
    reachedFrom: ['src/screens/MissionTelemetryPanel.tsx', 'src/worker-runtime.ts'],
    readingExecutors: ['taxonomy-gaps', 'encyclopedia-audit'],
    readShape: 'whole-index census/audit walk; graph-health and ui-inventory executors in the same file do not read encyclopedia symbols',
  },
  {
    importer: 'src/worker-runtime-core.ts',
    reachedFrom: ['src/worker-runtime-executors-1.ts', 'src/worker-runtime-executors-2.ts', 'src/worker-runtime.ts'],
    readingExecutors: ['coverage-report', 'link-integrity'],
    readShape: 'whole-index census/audit walk inside the EXECUTORS registry; Runtime is HOLD, so no live worker runs these today',
  },
] as const;

/* --- Wave6 evidence depth (2026-12-15, base e2056f6) ---
 * The Wave4/5 pins covered src/ only. Two importer populations
 * sat outside the pin: mobile/ (importing packages/knowledge-
 * data encyclopedia modules directly, including the mobile STAR
 * local brain reading the whole index) and package-internal
 * consumers inside packages/knowledge-data itself. Both are
 * now pinned exact-set + symbols. Classification is still a
 * claim, not a grant, and F2-OPEN-1 stays OPEN: the mobile
 * STAR read joins the parked ruling question, it is not
 * blessed here. */

export type KnowledgeExternalImporterClass =
  | 'mobile-owner-surface'
  | 'mobile-star'
  | 'package-internal';

export interface KnowledgeExternalImporter {
  path: string;
  module: string;
  classification: KnowledgeExternalImporterClass;
  symbols: readonly string[];
  note: string;
}

/** Every mobile/ import of a packages encyclopedia module. */
export const KNOWLEDGE_MOBILE_IMPORTERS: readonly KnowledgeExternalImporter[] = [
  { path: 'mobile/src/data/registry.ts', module: 'encyclopedia-core', classification: 'mobile-owner-surface', symbols: ['ENCYCLOPEDIA_COUNTS'], note: 'Mobile registry counts; ungated, allowlisted by name only.' },
  { path: 'mobile/src/screens/EncyclopediaScreen.tsx', module: 'encyclopedia-core', classification: 'mobile-owner-surface', symbols: ['ENCYCLOPEDIA_COUNTS'], note: 'Mobile owner encyclopedia screen.' },
  { path: 'mobile/src/screens/EncyclopediaScreen.tsx', module: 'encyclopedia-explorer', classification: 'mobile-owner-surface', symbols: ['ENCYCLOPEDIA_LEVELS', 'ancestryOf', 'citationOf', 'descendantCensus', 'encyclopediaChildrenOf', 'provenanceOf', 'relatedOf', 'searchEncyclopedia', 'searchFacets', 'verificationChecklist', 'EncyclopediaLevel'], note: 'Mobile owner encyclopedia screen; widest mobile ungated read.' },
  { path: 'mobile/src/screens/EncyclopediaScreen.tsx', module: 'encyclopedia-evidence-depth', classification: 'mobile-owner-surface', symbols: ['depthHeadline'], note: 'Mobile owner encyclopedia screen.' },
  { path: 'mobile/src/screens/KnowledgeScreen.tsx', module: 'encyclopedia-data', classification: 'mobile-owner-surface', symbols: ['ENCYCLOPEDIA_COUNTS'], note: 'Mobile owner knowledge screen; counts only.' },
  { path: 'mobile/src/star/localBrain.ts', module: 'encyclopedia-data', classification: 'mobile-star', symbols: ['ENCYCLOPEDIA_COUNTS', 'ENCYCLOPEDIA_INDEX'], note: 'OPEN-adjacent: mobile STAR local brain (DEMO) gate-checks counts, then reads ENCYCLOPEDIA_INDEX directly — a whole-index read no gated query kind offers.' },
] as const;

/** Every packages/knowledge-data-internal encyclopedia import.
 *  Inside the data package the gate cannot apply (the package
 *  is the source home), but the set is pinned so a new internal
 *  consumer — especially a STAR/workforce-shaped one — is a
 *  visible record change, never silent growth. */
export const KNOWLEDGE_PACKAGE_INTERNAL_IMPORTERS: readonly KnowledgeExternalImporter[] = [
  { path: 'packages/knowledge-data/src/encyclopedia-data.ts', module: 'encyclopedia-core', classification: 'package-internal', symbols: ['*'], note: 'Source re-export.' },
  { path: 'packages/knowledge-data/src/encyclopedia-data.ts', module: 'encyclopedia-index', classification: 'package-internal', symbols: ['*'], note: 'Source re-export.' },
  { path: 'packages/knowledge-data/src/encyclopedia-evidence-depth.ts', module: 'encyclopedia-data', classification: 'package-internal', symbols: ['ENCYCLOPEDIA_INDEX'], note: 'Evidence depth derivation.' },
  { path: 'packages/knowledge-data/src/encyclopedia-evidence-depth.ts', module: 'encyclopedia-explorer', classification: 'package-internal', symbols: ['ancestryOf'], note: 'Evidence depth derivation.' },
  { path: 'packages/knowledge-data/src/encyclopedia-evidence-depth.ts', module: 'encyclopedia-evidence', classification: 'package-internal', symbols: ['CATEGORY_MAPPING_CANDIDATES', 'categoryCoverage', 'ProtocolIndexRow'], note: 'Evidence depth derivation.' },
  { path: 'packages/knowledge-data/src/encyclopedia-evidence.ts', module: 'encyclopedia-data', classification: 'package-internal', symbols: ['ENCYCLOPEDIA_INDEX', 'EncyclopediaIndexEntry'], note: 'Evidence derivation.' },
  { path: 'packages/knowledge-data/src/encyclopedia-evidence.ts', module: 'encyclopedia-explorer', classification: 'package-internal', symbols: ['ancestryOf', 'EncyclopediaLevel'], note: 'Evidence derivation.' },
  { path: 'packages/knowledge-data/src/encyclopedia-explorer.ts', module: 'encyclopedia-data', classification: 'package-internal', symbols: ['ENCYCLOPEDIA_COUNTS', 'ENCYCLOPEDIA_INDEX', 'EncyclopediaIndexEntry'], note: 'Explorer derivation over source index.' },
  { path: 'packages/knowledge-data/src/encyclopedia-index.ts', module: 'encyclopedia-core', classification: 'package-internal', symbols: ['EncyclopediaIndexEntry'], note: 'Type-only index entry.' },
  { path: 'packages/knowledge-data/src/encyclopedia-provenance.ts', module: 'encyclopedia-data', classification: 'package-internal', symbols: ['EncyclopediaIndexEntry'], note: 'Type-only provenance.' },
  { path: 'packages/knowledge-data/src/encyclopedia-provenance.ts', module: 'encyclopedia-evidence', classification: 'package-internal', symbols: ['EVIDENCE_SOURCE', 'normalizeIdentity', 'slugifyIdentity', 'EvidenceMatchState', 'ProtocolIndexLookup', 'ProtocolIndexRow'], note: 'Provenance derivation.' },
  { path: 'packages/knowledge-data/src/global-search.ts', module: 'encyclopedia-data', classification: 'package-internal', symbols: ['ENCYCLOPEDIA_INDEX', 'ENCYCLOPEDIA_COUNTS'], note: 'Search index derivation.' },
  { path: 'packages/knowledge-data/src/lifecycle-data.ts', module: 'encyclopedia-core', classification: 'package-internal', symbols: ['CANONICAL_60', 'ENCYCLOPEDIA_FAMILIES'], note: 'Lifecycle derivation.' },
  { path: 'packages/knowledge-data/src/star-knowledge-integrity.ts', module: 'encyclopedia-data', classification: 'package-internal', symbols: ['CANONICAL_60', 'ENCYCLOPEDIA_COUNTS', 'ENCYCLOPEDIA_FAMILIES', 'ENCYCLOPEDIA_INDEX'], note: 'STAR integrity audit derivation; same 4 symbols as the OPEN remainder, inside the source package.' },
  { path: 'packages/knowledge-data/src/structured-depth.ts', module: 'encyclopedia-core', classification: 'package-internal', symbols: ['CANONICAL_60', 'ENCYCLOPEDIA_COUNTS', 'ENCYCLOPEDIA_FAMILIES'], note: 'Structured depth derivation.' },
  { path: 'packages/knowledge-data/src/structured-two-depth.ts', module: 'encyclopedia-data', symbols: ['ENCYCLOPEDIA_COUNTS'], classification: 'package-internal', note: 'Structured depth derivation.' },
  { path: 'packages/knowledge-data/src/encyclopedia-depth2.ts', module: 'encyclopedia-data', classification: 'package-internal', symbols: ['ENCYCLOPEDIA_COUNTS', 'EncyclopediaIndexEntry'], note: 'Depth-2 derivation (pinned 2027-01-02 recount).' },
  { path: 'packages/knowledge-data/src/encyclopedia-depth2.ts', module: 'encyclopedia-explorer', classification: 'package-internal', symbols: ['Ancestry', 'DescendantCensus', 'ENCYCLOPEDIA_LEVELS', 'EncyclopediaLevel', 'EncyclopediaSearch', 'LevelProvenance', 'RelatedRecords', 'VerificationChecklistItem', 'ancestryOf', 'citationOf', 'descendantCensus', 'encyclopediaById', 'encyclopediaChildrenOf', 'encyclopediaHonestyViolations', 'provenanceOf', 'relatedOf', 'searchEncyclopedia', 'searchFacets', 'verificationChecklist'], note: 'Depth-2 derivation (pinned 2027-01-02 recount).' },
] as const;

/** Derived evidence summary for reports/checker. Never hand-set. */
export function f2Open1Evidence(): {
  state: 'OPEN' | 'OWNER_SURFACES_ONLY';
  enforcement: 'OFF';
  directImporters: number;
  adjacentImporters: number;
  mobileImporters: number;
  mobileStarImporters: readonly string[];
  packageInternalImporters: number;
  legacyJsSideEffectSpecifiers: number;
  remainder: readonly string[];
  remainderSymbols: readonly string[];
  gatedEncyclopediaQueryKinds: readonly string[];
  gatedCensusQueryExists: false;
} {
  const remainder = f2Open1Remainder();
  return {
    state: f2Open1State(),
    enforcement: 'OFF',
    directImporters: KNOWLEDGE_DIRECT_IMPORTERS.length,
    adjacentImporters: KNOWLEDGE_ADJACENT_IMPORTERS.length,
    mobileImporters: KNOWLEDGE_MOBILE_IMPORTERS.length,
    mobileStarImporters: KNOWLEDGE_MOBILE_IMPORTERS
      .filter((i) => i.classification === 'mobile-star')
      .map((i) => i.path),
    packageInternalImporters: KNOWLEDGE_PACKAGE_INTERNAL_IMPORTERS.length,
    legacyJsSideEffectSpecifiers: KNOWLEDGE_LEGACY_JS_SIDE_EFFECT_IMPORTS
      .reduce((n, e) => n + e.specifiers.length, 0),
    remainder: remainder.map((i) => i.path),
    remainderSymbols: [...new Set(remainder.flatMap((i) => i.symbols))].sort(),
    gatedEncyclopediaQueryKinds: ['byId', 'children', 'title', 'counts'],
    gatedCensusQueryExists: false,
  };
}
