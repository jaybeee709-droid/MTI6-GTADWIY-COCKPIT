// API Tier 26 NOT_CONNECTED seam prep (Wave56, 2026-12-16).
//
// SEAM PREP ONLY — nothing here is wired, following the Tier
// 15-25 pattern. This module records, per Tier 26 candidate, the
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
// arithmetic on paper, not a current count claim. Tier 15-25
// candidates stay separate uncounted catalogs; disjointness
// against any parallel later-wave tier hunt must be
// re-checked at integration. Wiring order is a future
// authorized choice, so no combined total is previewed here.

import { TIER26_CANDIDATES } from './api-tier26-candidates';
import {
  API_TIER_KEYED_COUNT,
  API_TIER_KEYLESS_COUNT,
} from './api-tier-metadata';

export type Tier26SeamStatus = 'NOT_CONNECTED';
export type Tier26SeamHealth = 'UNMEASURED';

export interface Tier26Seam {
  candidateId: string;
  name: string;
  status: Tier26SeamStatus;
  /** No LOAD has measured this seam: UNMEASURED, never zero. */
  healthState: Tier26SeamHealth;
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
  'Daniel authorizes the Tier 26 wiring wave (this seam prep is not that authorization)',
  'Verify official docs first — this catalog is UNVERIFIED, no DOCS_VERIFIED claim is borrowed',
  'Re-probe keyless with Origin header; 429 = hard stop, no retry, no signup, no key (KEY STORED != CONNECTED)',
  'Write governed fetcher + parser (identity/score fields dropped, UNKNOWN never zero, health UNMEASURED until measured)',
  'Mount fetch-on-demand panel leg with ProvenanceChip; nothing fetches on mount',
  'Move metadata into api-tier-metadata.ts and update derived counts honestly in the same commit',
  'Tier test + panel-truth + health-honesty checkers green before any LIVE claim',
];

// Duplicate audit (2026-12-16, against keyless tiers, keyed
// seams, and Tier 15-25 candidates in base e95dee7): no exact
// duplicate — GitLab projects are not GitHub/package
// registries; Bible verse text is not PoetryDB/Gutendex;
// JSONPlaceholder is fixture-only and must stay labelled
// SAMPLE_FIXTURE; Advice Slip is not Quotable; Bored API is
// not OpenTDB/Dog CEO; Numbers API trivia is not
// DictionaryAPI/Datamuse and its http shape needs an https
// route verified before any probe. Re-check disjointness
// against parallel waves at integration, rename on any
// collision, never double-count.
const DUPLICATE_OF: Record<string, string> = {};

export const TIER26_SEAMS: Tier26Seam[] = TIER26_CANDIDATES.map((c) => ({
  candidateId: c.id,
  name: c.name,
  status: 'NOT_CONNECTED',
  healthState: 'UNMEASURED',
  fetcher: null,
  proposedFetcherHome: 'src/live-data-tier26.ts (proposed, does not exist)',
  panelLeg: null,
  proposedPanelLeg: 'ApiTierPanel Tier 26 leg (proposed, not mounted)',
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
 * keylessIfTier26WiredAlone assumes Tier 26 wired against the
 * current derived keyless count with Tier 15-25 still
 * uncounted; it is not a promise about wiring order.
 */
export const TIER26_COUNT_PREVIEW = {
  currentKeyless: API_TIER_KEYLESS_COUNT,
  currentKeyedSeams: API_TIER_KEYED_COUNT,
  candidates: TIER26_SEAMS.length,
  duplicateCandidates: TIER26_SEAMS.filter((s) => s.duplicateOf).length,
  netNewIfWired: TIER26_SEAMS.filter((s) => s.countsAsNewProvider).length,
  keylessIfTier26WiredAlone:
    API_TIER_KEYLESS_COUNT +
    TIER26_SEAMS.filter((s) => s.countsAsNewProvider).length,
} as const;

/** Self-check: returns problems; empty means the seam prep is honest. */
export function validateTier26Seams(
  seams: Tier26Seam[] = TIER26_SEAMS,
): string[] {
  const bad: string[] = [];
  if (seams.length !== TIER26_CANDIDATES.length) bad.push('seam-count');
  const candidateIds = new Set(TIER26_CANDIDATES.map((c) => c.id));
  if (candidateIds.size !== TIER26_CANDIDATES.length) bad.push('candidate-ids-not-unique');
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
  const p = TIER26_COUNT_PREVIEW;
  if (p.currentKeyless !== API_TIER_KEYLESS_COUNT) bad.push('preview-current-keyless-not-derived');
  if (p.currentKeyedSeams !== API_TIER_KEYED_COUNT) bad.push('preview-current-keyed-not-derived');
  if (p.candidates !== TIER26_SEAMS.length) bad.push('preview-candidates-not-derived');
  if (p.duplicateCandidates !== TIER26_SEAMS.filter((s) => s.duplicateOf).length) {
    bad.push('preview-duplicates-not-derived');
  }
  if (p.netNewIfWired !== p.candidates - p.duplicateCandidates) bad.push('preview-net-new-arithmetic');
  if (p.keylessIfTier26WiredAlone !== p.currentKeyless + p.netNewIfWired) {
    bad.push('preview-keyless-arithmetic');
  }
  return bad;
}
