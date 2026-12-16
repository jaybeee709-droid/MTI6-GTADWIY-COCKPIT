// API Tier 26 CANDIDATES — hunt catalog only (Wave56, 2026-12-16).
//
// SEPARATE surface, by design, following the Tier 15-25
// pattern: this file is NOT part of api-tier-metadata.ts, NOT
// in API_TIER_PROVIDERS, and NOT in API_TIER_KEYLESS_COUNT or
// KEYED_SEAMS. Those counts are DERIVED in api-tier-metadata.ts
// and are never re-asserted as literals here. Tier 26
// candidates are disjoint from the keyless providers, the
// keyed seams, and the Tier 15-25 candidates in this base
// e95dee7 (pinned by checker): Tier 24 (Wave42) and Tier 25
// (Wave49) are both in base, so Wave56 takes the next tier,
// Tier 26. Parallel later waves may also hunt a next tier —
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
// HONESTY DELTA vs Tier 15-25: official docs were NOT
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

export type Tier26CandidateStatus = 'NOT_CONNECTED';
export type Tier26VerificationState = 'DOCS_VERIFIED' | 'UNVERIFIED';
export type Tier26HealthState = 'UNMEASURED';

export interface Tier26Candidate {
  id: string;
  name: string;
  provider: string;
  /** Candidate endpoint shape only — never fetched by this catalog. */
  endpoint: string;
  costClass: 'FREE_WITH_LIMITS';
  credentialState: 'NONE_REQUIRED';
  status: Tier26CandidateStatus;
  healthState: Tier26HealthState;
  verificationState: Tier26VerificationState;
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
const PRIOR = 'Fresh Tier 26 hunt (Wave56, after Tier 25 in base e95dee7) 2026-12-16: candidate shape recorded only, docs UNVERIFIED, no probe made.';

function cand(
  id: string, name: string, provider: string, endpoint: string,
  docsUrl: string, docsNote: string, discoveryLane: string,
): Tier26Candidate {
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

export const TIER26_CANDIDATES: Tier26Candidate[] = [
  cand('gitlab-public-project-search',
    'GitLab — public project search',
    'GitLab',
    'https://gitlab.com/api/v4/projects?search={query}',
    'https://docs.gitlab.com/ee/api/projects.html',
    'Candidate shape only, UNVERIFIED this wave: public project search is distinct from GitHub intelligence and package-registry candidates (crates.io, PyPI, RubyGems, Maven, Packagist) already catalogued. A project record is recorded metadata, never code quality, safety, or an install recommendation.',
    'DEVELOPER'),
  cand('bible-api-verse-lookup',
    'Bible API — verse lookup by reference',
    'bible-api.com',
    'https://bible-api.com/{reference}',
    'https://bible-api.com/',
    'Candidate shape only, UNVERIFIED this wave: verse text lookup is distinct from PoetryDB titles and Gutendex books already catalogued. Returned text is recorded content with its translation label, never a doctrinal claim by MTI6.',
    'CULTURE'),
  cand('jsonplaceholder-post-lookup',
    'JSONPlaceholder — sample post lookup',
    'JSONPlaceholder',
    'https://jsonplaceholder.typicode.com/posts/{id}',
    'https://jsonplaceholder.typicode.com/',
    'Candidate shape only, UNVERIFIED this wave: sample/fixture records for parser testing, distinct from every real-data surface. Fixture data must be labelled SAMPLE_FIXTURE and never presented as a real post, person, or measurement.',
    'DEVELOPER'),
  cand('advice-slip-random',
    'Advice Slip — random advice slip',
    'Advice Slip',
    'https://api.adviceslip.com/advice',
    'https://api.adviceslip.com/',
    'Candidate shape only, UNVERIFIED this wave: a random advice string is distinct from Quotable quotes already catalogued. Vendor advice text is recorded content, never MTI6 advice to the owner and never a decision input.',
    'CULTURE'),
  cand('boredapi-activity-suggestion',
    'Bored API — activity suggestion by type',
    'Bored API',
    'https://bored-api.appbrewery.com/random',
    'https://bored-api.appbrewery.com/',
    'Candidate shape only, UNVERIFIED this wave: activity suggestions are distinct from OpenTDB questions and Dog CEO images already catalogued. A suggestion is recorded vendor content, never a health, spending, or schedule recommendation.',
    'CULTURE'),
  cand('numbersapi-trivia-lookup',
    'Numbers API — trivia lookup by number',
    'Numbers API',
    'http://numbersapi.com/{number}',
    'http://numbersapi.com/',
    'Candidate shape only, UNVERIFIED this wave: number trivia text is distinct from DictionaryAPI words and Datamuse relations already catalogued; note the recorded endpoint shape is http, so a future wave must verify an https route before any probe. Trivia is recorded content, never a measurement.',
    'CULTURE'),
];

export const TIER26_CANDIDATE_COUNT = TIER26_CANDIDATES.length;
