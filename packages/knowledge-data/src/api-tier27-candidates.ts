// API Tier 27 CANDIDATES — hunt catalog only (Wave72, 2026-12-16).
//
// SEPARATE surface, by design, following the Tier 15-26
// pattern: this file is NOT part of api-tier-metadata.ts, NOT
// in API_TIER_PROVIDERS, and NOT in API_TIER_KEYLESS_COUNT or
// KEYED_SEAMS. Those counts are DERIVED in api-tier-metadata.ts
// and are never re-asserted as literals here. Tier 27
// candidates are disjoint from the keyless providers, the
// keyed seams, and the Tier 15-26 candidates in this base
// 55a8f4f (pinned by checker): Tier 24 (Wave42) and Tier 25
// (Wave49) are both in base, so Wave56 takes the next tier,
// Tier 27. Parallel later waves may also hunt a next tier —
// disjointness must be re-checked at integration; a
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
// HONESTY DELTA vs Tier 15-26: official docs were NOT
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

export type Tier27CandidateStatus = 'NOT_CONNECTED';
export type Tier27VerificationState = 'DOCS_VERIFIED' | 'UNVERIFIED';
export type Tier27HealthState = 'UNMEASURED';

export interface Tier27Candidate {
  id: string;
  name: string;
  provider: string;
  /** Candidate endpoint shape only — never fetched by this catalog. */
  endpoint: string;
  costClass: 'FREE_WITH_LIMITS';
  credentialState: 'NONE_REQUIRED';
  status: Tier27CandidateStatus;
  healthState: Tier27HealthState;
  verificationState: Tier27VerificationState;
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
const PRIOR = 'Fresh Tier 27 hunt (Wave56, after Tier 26 in base 55a8f4f) 2026-12-16: candidate shape recorded only, docs UNVERIFIED, no probe made.';

function cand(
  id: string, name: string, provider: string, endpoint: string,
  docsUrl: string, docsNote: string, discoveryLane: string,
): Tier27Candidate {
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

export const TIER27_CANDIDATES: Tier27Candidate[] = [
  cand('xkcd-comic-lookup',
    'xkcd — comic metadata by number',
    'xkcd',
    'https://xkcd.com/{num}/info.0.json',
    'https://xkcd.com/json.html',
    'Candidate shape only, UNVERIFIED this wave: comic metadata is distinct from Gutendex books and PoetryDB already catalogued. Comic text/title is recorded vendor content, never an MTI6 claim.',
    'CULTURE'),
  cand('jokeapi-joke-lookup',
    'JokeAPI — joke lookup by category',
    'JokeAPI',
    'https://v2.jokeapi.dev/joke/{category}',
    'https://jokeapi.dev/',
    'Candidate shape only, UNVERIFIED this wave: joke text is distinct from Advice Slip and Quotable already catalogued; a future wave must pin safe-mode filtering before any probe and drop nothing silently. Joke text is recorded content, never MTI6 speech.',
    'CULTURE'),
  cand('dadjoke-random',
    'icanhazdadjoke — random dad joke',
    'icanhazdadjoke',
    'https://icanhazdadjoke.com/',
    'https://icanhazdadjoke.com/api',
    'Candidate shape only, UNVERIFIED this wave: a random dad joke is distinct from JokeAPI category lookup in this same tier (different provider, different shape) and from CatFact. Recorded content only.',
    'CULTURE'),
  cand('zenquotes-random',
    'ZenQuotes — random quote',
    'ZenQuotes',
    'https://zenquotes.io/api/random',
    'https://docs.zenquotes.io/',
    'Candidate shape only, UNVERIFIED this wave: vendor quote text is distinct from Quotable and Forismatic-style surfaces; attribution travels with the quote, never adopted as MTI6 advice.',
    'CULTURE'),
  cand('rickandmorty-character-lookup',
    'Rick and Morty API — character lookup',
    'Rick and Morty API',
    'https://rickandmortyapi.com/api/character/{id}',
    'https://rickandmortyapi.com/documentation',
    'Candidate shape only, UNVERIFIED this wave: fictional character records are distinct from PokeAPI species records already catalogued; fictional data must be labelled FICTIONAL and never presented as a real person.',
    'CULTURE'),
  cand('dnd5e-spell-lookup',
    'D&D 5e API — spell lookup',
    'D&D 5e API',
    'https://www.dnd5eapi.co/api/spells/{index}',
    'https://www.dnd5eapi.co/docs/',
    'Candidate shape only, UNVERIFIED this wave: game-rule records are distinct from every real-world surface; game data must be labelled GAME_FICTION and never presented as a real-world measurement or instruction.',
    'CULTURE'),
];

export const TIER27_CANDIDATE_COUNT = TIER27_CANDIDATES.length;
