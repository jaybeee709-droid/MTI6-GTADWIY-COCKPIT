// API Tier 28 CANDIDATES — hunt catalog only (Wave73, 2026-12-16).
//
// SEPARATE surface, by design, following the Tier 15-26
// pattern: this file is NOT part of api-tier-metadata.ts, NOT
// in API_TIER_PROVIDERS, and NOT in API_TIER_KEYLESS_COUNT or
// KEYED_SEAMS. Those counts are DERIVED in api-tier-metadata.ts
// and are never re-asserted as literals here. Tier 28
// candidates are disjoint from the keyless providers, the
// keyed seams, and the Tier 15-26 candidates in this base
// 55a8f4f (pinned by checker): Tier 24 (Wave42) and Tier 25
// (Wave49) are both in base, so Wave56 takes the next tier,
// Tier 28. Parallel later waves may also hunt a next tier —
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

export type Tier28CandidateStatus = 'NOT_CONNECTED';
export type Tier28VerificationState = 'DOCS_VERIFIED' | 'UNVERIFIED';
export type Tier28HealthState = 'UNMEASURED';

export interface Tier28Candidate {
  id: string;
  name: string;
  provider: string;
  /** Candidate endpoint shape only — never fetched by this catalog. */
  endpoint: string;
  costClass: 'FREE_WITH_LIMITS';
  credentialState: 'NONE_REQUIRED';
  status: Tier28CandidateStatus;
  healthState: Tier28HealthState;
  verificationState: Tier28VerificationState;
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
const PRIOR = 'Fresh Tier 28 hunt (Wave56, after Tier 26 in base 55a8f4f) 2026-12-16: candidate shape recorded only, docs UNVERIFIED, no probe made.';

function cand(
  id: string, name: string, provider: string, endpoint: string,
  docsUrl: string, docsNote: string, discoveryLane: string,
): Tier28Candidate {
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

export const TIER28_CANDIDATES: Tier28Candidate[] = [
  cand('affirmations-random',
    'Affirmations — random affirmation',
    'affirmations.dev',
    'https://www.affirmations.dev/',
    'https://github.com/annthurium/affirmations',
    'Candidate shape only, UNVERIFIED this wave: affirmation text is distinct from Advice Slip/ZenQuotes already catalogued. Vendor text is recorded content, never MTI6 advice, health guidance, or a decision input.',
    'CULTURE'),
  cand('kanye-quote-random',
    'Kanye.rest — random quote',
    'Kanye.rest',
    'https://api.kanye.rest/',
    'https://kanye.rest/',
    'Candidate shape only, UNVERIFIED this wave: a random attributed quote is distinct from Quotable/ZenQuotes; attribution is vendor-claimed and UNVERIFIED, text is recorded content only, never endorsed.',
    'CULTURE'),
  cand('ron-swanson-quote',
    'Ron Swanson Quotes — random quote',
    'Ron Swanson Quotes API',
    'https://ron-swanson-quotes.herokuapp.com/v2/quotes',
    'https://github.com/jamesseanwright/ron-swanson-quotes',
    'Candidate shape only, UNVERIFIED this wave: fictional-character quote text, labelled FICTIONAL, distinct from real-person quote surfaces. Note the recorded host shape must be re-verified before any probe.',
    'CULTURE'),
  cand('forismatic-quote',
    'Forismatic — quote lookup',
    'Forismatic',
    'https://api.forismatic.com/api/1.0/?method=getQuote&format=json&lang=en',
    'https://forismatic.com/en/api/',
    'Candidate shape only, UNVERIFIED this wave: quote text with vendor attribution, distinct from Quotable/ZenQuotes already catalogued; attribution UNVERIFIED, never MTI6 advice.',
    'CULTURE'),
  cand('spacex-launch-lookup',
    'SpaceX API — launch lookup',
    'SpaceX API (r-spacex)',
    'https://api.spacexdata.com/v5/launches/{id}',
    'https://github.com/r-spacex/SpaceX-API',
    'Candidate shape only, UNVERIFIED this wave: launch records are distinct from Open Notify people-in-space and TLE satellite elements already catalogued. A launch record is recorded metadata, never a live-tracking or safety claim; community API, provenance labelled.',
    'SPACE'),
  cand('randomuser-fixture-sample',
    'RandomUser — sample user fixture',
    'RandomUser',
    'https://randomuser.me/api/',
    'https://randomuser.me/documentation',
    'Candidate shape only, UNVERIFIED this wave: generated sample-person fixture for parser testing, distinct from every real-data surface. Fixture data must be labelled SAMPLE_FIXTURE, identity fields dropped by any future parser, and never presented as a real person.',
    'DEVELOPER'),
];

export const TIER28_CANDIDATE_COUNT = TIER28_CANDIDATES.length;
