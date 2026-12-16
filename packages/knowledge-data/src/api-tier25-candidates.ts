// API Tier 25 CANDIDATES — hunt catalog only (Wave49, 2026-12-16).
//
// SEPARATE surface, by design, following the Tier 15-23
// pattern: this file is NOT part of api-tier-metadata.ts, NOT
// in API_TIER_PROVIDERS, and NOT in API_TIER_KEYLESS_COUNT or
// KEYED_SEAMS. Those counts are DERIVED in api-tier-metadata.ts
// and are never re-asserted as literals here. Tier 25
// candidates are disjoint from the keyless providers, the
// keyed seams, and the Tier 15-23 candidates in this base
// 3f35e5f (pinned by checker). PARALLEL-WAVE ASSUMPTION:
// Wave42 runs in parallel and is assumed to take the next API
// tier (Tier 24), so Wave49 takes the subsequent tier number,
// Tier 25, with candidate ids chosen disjoint from every
// Tier 15-23 id/name in base; disjointness against Wave42's
// Tier 24 picks must be re-checked at integration — a
// collision there is a rename, never a silent double-count.
// Panel stays 84 keyless + 7 keyed seams.
//
// Nothing here is wired: no fetcher, no parser, no panel leg,
// no LIVE claim, health UNMEASURED. Every candidate is
// NOT_CONNECTED until a future authorized wave verifies the
// official docs, live-probes it keyless, writes a governed
// fetcher + parser, mounts it fetch-on-demand, and only then
// moves it into the tier registry with counts updated honestly
// in the same commit.
//
// HONESTY DELTA vs Tier 15-23: official docs were NOT
// re-checked for this catalog, so every candidate is
// verificationState UNVERIFIED with docsCheckedAt
// NOT_CHECKED_THIS_WAVE — no DOCS_VERIFIED claim is borrowed
// from an earlier wave. Endpoints are candidate shapes from
// the providers' long-standing public APIs; a future wave
// must verify each against official docs before probing.
// Limits are UNKNOWN for every candidate; UNKNOWN is never
// read as unlimited. No signups, no keys, no accounts, no
// probe calls were made. KEY STORED is not CONNECTED: these
// seams stay NONE_REQUIRED and NOT_CONNECTED regardless, and
// no key is ever requested. DeepSeek is excluded from every
// provider tier and role and does not appear here.

export type Tier25CandidateStatus = 'NOT_CONNECTED';
export type Tier25VerificationState = 'DOCS_VERIFIED' | 'UNVERIFIED';
export type Tier25HealthState = 'UNMEASURED';

export interface Tier25Candidate {
  id: string;
  name: string;
  provider: string;
  /** Candidate endpoint shape only — never fetched by this catalog. */
  endpoint: string;
  costClass: 'FREE_WITH_LIMITS';
  credentialState: 'NONE_REQUIRED';
  status: Tier25CandidateStatus;
  healthState: Tier25HealthState;
  verificationState: Tier25VerificationState;
  docsUrl: string;
  docsCheckedAt: string;
  docsNote: string;
  limitsNote: string;
  priorEvidence: string;
  discoveryLane: string;
  nextStep: string;
}

const NEXT_STEP =
  'Future authorized wave only: verify official docs first (this catalog is UNVERIFIED), ' +
  'then re-probe keyless with Origin header (429 = hard stop, no retry, no signup, no key — ' +
  'KEY STORED would not count as CONNECTED), write governed fetcher + parser dropping ' +
  'identity/score fields, mount fetch-on-demand in ApiTierPanel, then move metadata into ' +
  'api-tier-metadata.ts and update derived counts honestly. Until then NOT_CONNECTED / UNMEASURED / NO_DATA.';

const LIMITS = 'Limits UNKNOWN — official docs not re-checked this wave; UNKNOWN is never unlimited.';
const PRIOR = 'Fresh Tier 25 hunt (Wave49, after assumed Wave42 Tier 24) 2026-12-16: candidate shape recorded only, docs UNVERIFIED, no probe made.';

function cand(
  id: string, name: string, provider: string, endpoint: string,
  docsUrl: string, docsNote: string, discoveryLane: string,
): Tier25Candidate {
  return {
    id, name, provider, endpoint,
    costClass: 'FREE_WITH_LIMITS', credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED', healthState: 'UNMEASURED',
    verificationState: 'UNVERIFIED', docsUrl,
    docsCheckedAt: 'NOT_CHECKED_THIS_WAVE',
    docsNote, limitsNote: LIMITS, priorEvidence: PRIOR,
    discoveryLane, nextStep: NEXT_STEP,
  };
}

export const TIER25_CANDIDATES: Tier25Candidate[] = [
  cand('arxiv-paper-search',
    'arXiv — paper search by query',
    'arXiv (Cornell)',
    'https://export.arxiv.org/api/query?search_query=all:{query}',
    'https://info.arxiv.org/help/api/index.html',
    'Candidate shape only, UNVERIFIED this wave: preprint metadata search is distinct from Crossref works, OpenAlex works, Semantic Scholar papers, INSPIRE-HEP literature and Europe PMC already wired or catalogued. A preprint record is recorded metadata, never peer-review status, quality, or a reading recommendation.',
    'SCHOLARLY'),
  cand('orcid-record-search',
    'ORCID — public record search by name',
    'ORCID',
    'https://pub.orcid.org/v3.0/search/?q={query}',
    'https://info.orcid.org/documentation/features/public-api/',
    'Candidate shape only, UNVERIFIED this wave: researcher-record search is distinct from ROR organizations, GLEIF LEI search and Crossref/OpenAlex author fields already wired or catalogued. A future parser must treat results as recorded self-claimed profile data, never identity proof, and drop personal fields beyond name/id.',
    'SCHOLARLY'),
  cand('chesscom-player-profile',
    'Chess.com — public player profile lookup',
    'Chess.com',
    'https://api.chess.com/pub/player/{username}',
    'https://www.chess.com/news/view/published-data-api',
    'Candidate shape only, UNVERIFIED this wave: a public profile lookup is distinct from MLB teams catalogue and every wired sports surface. Ratings, if returned, are recorded vendor figures with their date, never a skill verdict about a person, and only an explicitly supplied username may ever be looked up.',
    'SPORTS'),
  cand('opentdb-questions',
    'Open Trivia Database — trivia questions by category',
    'Open Trivia Database',
    'https://opentdb.com/api.php?amount=10&category={categoryId}',
    'https://opentdb.com/api_config.php',
    'Candidate shape only, UNVERIFIED this wave: trivia question sets are distinct from PoetryDB titles, Gutendex books and DictionaryAPI word lookup already catalogued. Questions are recorded content, never a knowledge or intelligence score for the owner.',
    'CULTURE'),
  cand('pokeapi-pokemon-lookup',
    'PokeAPI — Pokemon species lookup by name',
    'PokeAPI',
    'https://pokeapi.co/api/v2/pokemon/{name}',
    'https://pokeapi.co/docs/v2',
    'Candidate shape only, UNVERIFIED this wave: fictional-species game data is distinct from GBIF/iNaturalist real-species observations and WoRMS marine taxonomy already wired or catalogued, and must never be presented as real-world biology.',
    'CULTURE'),
  cand('dogceo-breed-list',
    'Dog CEO — random image by breed',
    'Dog CEO',
    'https://dog.ceo/api/breed/{breed}/images/random',
    'https://dog.ceo/dog-api/documentation/',
    'Candidate shape only, UNVERIFIED this wave: a breed image lookup is distinct from GBIF occurrences, iNaturalist observations and ChecklistBank name search already wired or catalogued. Breed names are recorded labels, never animal-health, temperament, or ownership advice.',
    'ENVIRONMENT'),
];

export const TIER25_CANDIDATE_COUNT = TIER25_CANDIDATES.length;
