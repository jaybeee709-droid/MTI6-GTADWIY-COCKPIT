// API Tier 25 NOT_CONNECTED seam prep (Wave49, 2026-12-16).
//
// SEAM PREP ONLY — nothing here is wired, following the Tier
// 15-21 pattern. This module records, per Tier 25 candidate, the
// exact seam a future authorized wiring wave would have to
// fill (fetcher, parser, panel leg, metadata move, count
// change) and pins every seam NOT_CONNECTED with
// fetcher/panelLeg null and health UNMEASURED until that wave
// live-probes keyless and Daniel authorizes the wiring.
// No fetch, no signup, no key, no account, no panel mount,
// no LIVE claim. KEY STORED is not CONNECTED: a stored key or
// token (none is needed or held for these seams) would never
// move a seam out of NOT_CONNECTED by itself.
//
// Counts are DERIVED, never asserted as literals: current
// keyless/keyed counts come from api-tier-metadata.ts (reduce
// over tiers / KEYED_SEAMS.length), candidate and duplicate
// counts from the seam array itself. The preview below is
// arithmetic on paper, not a current count claim. Tier 15-23
// candidates stay separate uncounted catalogs; Wave42 is a
// parallel wave assumed to take Tier 24 (not in base 3f35e5f)
// and disjointness against its picks must be re-checked at
// integration. Wiring order is a future
// authorized choice, so no combined total is previewed here.

import { TIER25_CANDIDATES } from './api-tier25-candidates';
import {
  API_TIER_KEYED_COUNT,
  API_TIER_KEYLESS_COUNT,
} from './api-tier-metadata';

export type Tier25SeamStatus = 'NOT_CONNECTED';
export type Tier25SeamHealth = 'UNMEASURED';

export interface Tier25Seam {
  candidateId: string;
  name: string;
  status: Tier25SeamStatus;
  /** No LOAD has measured this seam: UNMEASURED, never zero. */
  healthState: Tier25SeamHealth;
  /** Null until a future authorized wave writes the governed fetcher. */
  fetcher: null;
  /** Proposed future home — a name on paper, not a file that exists. */
  proposedFetcherHome: string;
  /** Null until a future authorized wave mounts a panel leg. */
  panelLeg: null;
  proposedPanelLeg: string;
  /** Candidate catalog only; metadata move is a future-wave step. */
  metadataHome: 'candidate-catalog-only';
  /** KEY STORED != CONNECTED, pinned per seam. */
  keyStoredCountsAsConnected: false;
  /** Existing wired capability this candidate duplicates, if any. */
  duplicateOf: string | null;
  /** Counts as a new provider only if not a duplicate. */
  countsAsNewProvider: boolean;
  /** Ordered gates a future wiring wave must clear, in order. */
  wiringGate: string[];
}

const WIRING_GATE = [
  'Daniel authorizes the Tier 25 wiring wave (this seam prep is not that authorization)',
  'Verify official docs first — this catalog is UNVERIFIED, no DOCS_VERIFIED claim is borrowed',
  'Re-probe keyless with Origin header; 429 = hard stop, no retry, no signup, no key (KEY STORED != CONNECTED)',
  'Write governed fetcher + parser (identity/score fields dropped, UNKNOWN never zero, health UNMEASURED until measured)',
  'Mount fetch-on-demand panel leg with ProvenanceChip; nothing fetches on mount',
  'Move metadata into api-tier-metadata.ts and update derived counts honestly in the same commit',
  'Tier test + panel-truth + health-honesty checkers green before any LIVE claim',
];

// Duplicate audit (2026-12-16, against keyless tiers, keyed
// seams, and Tier 15-23 candidates in base 3f35e5f): no exact
// duplicate. arXiv preprints are not Crossref/OpenAlex/
// Semantic Scholar/INSPIRE-HEP/Europe PMC; ORCID records are
// not ROR/GLEIF; Chess.com profiles are not MLB teams;
// OpenTDB questions are not PoetryDB/Gutendex/DictionaryAPI;
// PokeAPI fictional species are not GBIF/iNaturalist/WoRMS;
// Dog CEO breed labels are not GBIF/ChecklistBank. Wave42
// Tier 24 is not in this base: re-check disjointness at
// integration, rename on any collision, never double-count.
// Recorded risks (ORCID personal-field dropping, Chess.com
// explicit-username-only) may keep those seams unwired after
// probing — that is an honest outcome, not a failure.
const DUPLICATE_OF: Record<string, string> = {};

export const TIER25_SEAMS: Tier25Seam[] = TIER25_CANDIDATES.map((c) => ({
  candidateId: c.id,
  name: c.name,
  status: 'NOT_CONNECTED',
  healthState: 'UNMEASURED',
  fetcher: null,
  proposedFetcherHome: 'src/live-data-tier25.ts (proposed, does not exist)',
  panelLeg: null,
  proposedPanelLeg: 'ApiTierPanel Tier 25 leg (proposed, not mounted)',
  metadataHome: 'candidate-catalog-only',
  keyStoredCountsAsConnected: false,
  duplicateOf: DUPLICATE_OF[c.id] ?? null,
  countsAsNewProvider: !(c.id in DUPLICATE_OF),
  wiringGate: WIRING_GATE,
}));

/**
 * Honest count preview — derived arithmetic on paper, NOT a
 * current count claim. Current counts stay whatever
 * api-tier-metadata.ts derives until a wiring wave lands.
 * keylessIfTier25WiredAlone assumes Tier 25 wired against the
 * current derived keyless count with Tier 15-24 still
 * uncounted; it is not a promise about wiring order.
 */
export const TIER25_COUNT_PREVIEW = {
  currentKeyless: API_TIER_KEYLESS_COUNT,
  currentKeyedSeams: API_TIER_KEYED_COUNT,
  candidates: TIER25_SEAMS.length,
  duplicateCandidates: TIER25_SEAMS.filter((s) => s.duplicateOf).length,
  netNewIfWired: TIER25_SEAMS.filter((s) => s.countsAsNewProvider).length,
  keylessIfTier25WiredAlone:
    API_TIER_KEYLESS_COUNT +
    TIER25_SEAMS.filter((s) => s.countsAsNewProvider).length,
} as const;

/** Self-check: returns problems; empty means the seam prep is honest. */
export function validateTier25Seams(
  seams: Tier25Seam[] = TIER25_SEAMS,
): string[] {
  const bad: string[] = [];
  if (seams.length !== TIER25_CANDIDATES.length) bad.push('seam-count');
  const candidateIds = new Set(TIER25_CANDIDATES.map((c) => c.id));
  if (candidateIds.size !== TIER25_CANDIDATES.length) bad.push('candidate-ids-not-unique');
  for (const s of seams) {
    if (!candidateIds.has(s.candidateId)) bad.push(`${s.candidateId}:unknown-candidate`);
    if (s.status !== 'NOT_CONNECTED') bad.push(`${s.candidateId}:status`);
    if (s.healthState !== 'UNMEASURED') bad.push(`${s.candidateId}:health-not-unmeasured`);
    if (s.fetcher !== null) bad.push(`${s.candidateId}:fetcher-wired`);
    if (s.panelLeg !== null) bad.push(`${s.candidateId}:panel-mounted`);
    if (s.metadataHome !== 'candidate-catalog-only') bad.push(`${s.candidateId}:metadata-moved`);
    if (s.keyStoredCountsAsConnected !== false) bad.push(`${s.candidateId}:key-stored-counted`);
    if (s.duplicateOf && s.countsAsNewProvider) bad.push(`${s.candidateId}:duplicate-counted`);
    if (!s.wiringGate.some((g) => g.includes('429'))) bad.push(`${s.candidateId}:gate-429`);
    if (!s.wiringGate.some((g) => g.includes('KEY STORED'))) bad.push(`${s.candidateId}:gate-key-stored`);
  }
  // Derived-count relations only — no asserted totals.
  const p = TIER25_COUNT_PREVIEW;
  if (p.currentKeyless !== API_TIER_KEYLESS_COUNT) bad.push('preview-current-keyless-not-derived');
  if (p.currentKeyedSeams !== API_TIER_KEYED_COUNT) bad.push('preview-current-keyed-not-derived');
  if (p.candidates !== TIER25_SEAMS.length) bad.push('preview-candidates-not-derived');
  if (p.duplicateCandidates !== TIER25_SEAMS.filter((s) => s.duplicateOf).length) {
    bad.push('preview-duplicates-not-derived');
  }
  if (p.netNewIfWired !== p.candidates - p.duplicateCandidates) bad.push('preview-net-new-arithmetic');
  if (p.keylessIfTier25WiredAlone !== p.currentKeyless + p.netNewIfWired) {
    bad.push('preview-keyless-arithmetic');
  }
  return bad;
}
