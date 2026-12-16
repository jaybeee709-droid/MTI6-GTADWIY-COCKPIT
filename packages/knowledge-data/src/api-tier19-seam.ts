// API Tier 19 NOT_CONNECTED seam prep (Wave 10, 2026-12-15).
//
// SEAM PREP ONLY — nothing here is wired, following the Tier
// 15/16/17 pattern. This module records, per Tier 19 candidate, the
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
// arithmetic on paper, not a current count claim. Tier 15–18 candidates stay separate uncounted catalogs; wiring
// order between Tier 15, 16, 17, 18 and 19 is a future
// authorized choice, so no combined total is previewed here.

import { TIER19_CANDIDATES } from './api-tier19-candidates';
import {
  API_TIER_KEYED_COUNT,
  API_TIER_KEYLESS_COUNT,
} from './api-tier-metadata';

export type Tier19SeamStatus = 'NOT_CONNECTED';
export type Tier19SeamHealth = 'UNMEASURED';

export interface Tier19Seam {
  candidateId: string;
  name: string;
  status: Tier19SeamStatus;
  /** No LOAD has measured this seam: UNMEASURED, never zero. */
  healthState: Tier19SeamHealth;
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
  'Daniel authorizes the Tier 19 wiring wave (this seam prep is not that authorization)',
  'Re-probe keyless with Origin header; 429 = hard stop, no retry, no signup, no key (KEY STORED != CONNECTED)',
  'Write governed fetcher + parser (identity/score fields dropped, UNKNOWN never zero, health UNMEASURED until measured)',
  'Mount fetch-on-demand panel leg with ProvenanceChip; nothing fetches on mount',
  'Move metadata into api-tier-metadata.ts and update derived counts honestly in the same commit',
  'Tier test + panel-truth + health-honesty checkers green before any LIVE claim',
];

// Duplicate audit (2026-12-15, against keyless tiers, keyed
// seams, Tier 15–18 candidates, and wired surfaces outside
// the tiers): no exact duplicate. Openverse image search is
// not Wikimedia Commons file search, pageviews or the museum
// searches; Exoplanet Archive TAP is not JPL Horizons/close
// approaches, CelesTrak or the wired NASA legs; OpenAlex works
// search is not Crossref/Europe PMC/DataCite/DOAJ/PubMed,
// INSPIRE-HEP or OpenCitations; crates.io metadata is not npm
// downloads, GitHub search, PyPI or RubyGems metadata; REST
// Countries name lookup is not Open-Meteo geocoding,
// Zippopotam, Photon or the keyed LocationIQ seam; DBnomics
// series observations are not ECB/World Bank wired legs or
// the Bank of Canada/BIS/OECD candidates, and DBnomics mirrors
// of those publishers are named as mirrors, never independent
// legs. Same-family is recorded in the candidate docsNote,
// never silently double-counted. Browser risks recorded in
// the catalog (Exoplanet CORS reported absent, crates.io
// User-Agent unsettable from browser fetch) may keep those
// seams unwired after probing — that is an honest outcome,
// not a wiring failure to paper over.
const DUPLICATE_OF: Record<string, string> = {};

export const TIER19_SEAMS: Tier19Seam[] = TIER19_CANDIDATES.map((c) => ({
  candidateId: c.id,
  name: c.name,
  status: 'NOT_CONNECTED',
  healthState: 'UNMEASURED',
  fetcher: null,
  proposedFetcherHome: 'src/live-data-tier19.ts (proposed, does not exist)',
  panelLeg: null,
  proposedPanelLeg: 'ApiTierPanel Tier 19 leg (proposed, not mounted)',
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
 * keylessIfTier19WiredAlone assumes Tier 19 wired against the
 * current derived keyless count with Tier 15–18 still
 * uncounted; it is not a promise about wiring order.
 */
export const TIER19_COUNT_PREVIEW = {
  currentKeyless: API_TIER_KEYLESS_COUNT,
  currentKeyedSeams: API_TIER_KEYED_COUNT,
  candidates: TIER19_SEAMS.length,
  duplicateCandidates: TIER19_SEAMS.filter((s) => s.duplicateOf).length,
  netNewIfWired: TIER19_SEAMS.filter((s) => s.countsAsNewProvider).length,
  keylessIfTier19WiredAlone:
    API_TIER_KEYLESS_COUNT +
    TIER19_SEAMS.filter((s) => s.countsAsNewProvider).length,
} as const;

/** Self-check: returns problems; empty means the seam prep is honest. */
export function validateTier19Seams(
  seams: Tier19Seam[] = TIER19_SEAMS,
): string[] {
  const bad: string[] = [];
  if (seams.length !== TIER19_CANDIDATES.length) bad.push('seam-count');
  const candidateIds = new Set(TIER19_CANDIDATES.map((c) => c.id));
  if (candidateIds.size !== TIER19_CANDIDATES.length) bad.push('candidate-ids-not-unique');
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
  const p = TIER19_COUNT_PREVIEW;
  if (p.currentKeyless !== API_TIER_KEYLESS_COUNT) bad.push('preview-current-keyless-not-derived');
  if (p.currentKeyedSeams !== API_TIER_KEYED_COUNT) bad.push('preview-current-keyed-not-derived');
  if (p.candidates !== TIER19_SEAMS.length) bad.push('preview-candidates-not-derived');
  if (p.duplicateCandidates !== TIER19_SEAMS.filter((s) => s.duplicateOf).length) {
    bad.push('preview-duplicates-not-derived');
  }
  if (p.netNewIfWired !== p.candidates - p.duplicateCandidates) bad.push('preview-net-new-arithmetic');
  if (p.keylessIfTier19WiredAlone !== p.currentKeyless + p.netNewIfWired) {
    bad.push('preview-keyless-arithmetic');
  }
  return bad;
}
