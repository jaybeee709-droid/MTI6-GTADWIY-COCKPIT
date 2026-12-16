// API Tier 24 CANDIDATES — hunt catalog only (Wave42, 2026-12-16).
//
// SEPARATE surface, by design, following the Tier 15-23
// pattern: this file is NOT part of api-tier-metadata.ts, NOT
// in API_TIER_PROVIDERS, and NOT in API_TIER_KEYLESS_COUNT or
// KEYED_SEAMS. Those counts are DERIVED in api-tier-metadata.ts
// and are never re-asserted as literals here. Tier 24
// candidates are disjoint from the keyless providers, the
// keyed seams, and the Tier 15-23 candidates in base 3f35e5f
// (pinned by the Wave42 checker, which re-reads every earlier
// tier catalog). Panel stays 84 keyless + 7 keyed seams.
//
// Nothing here is wired: no fetcher, no parser, no panel leg,
// no LIVE claim, health UNMEASURED. Every candidate is
// NOT_CONNECTED until a future authorized wave verifies the
// official docs, live-probes it keyless, writes a governed
// fetcher + parser, mounts it fetch-on-demand, and only then
// moves it into the tier registry with counts updated honestly
// in the same commit.
//
// HONESTY: official docs were NOT re-checked for this
// catalog, so every candidate is verificationState UNVERIFIED
// with docsCheckedAt NOT_CHECKED_THIS_WAVE — no DOCS_VERIFIED
// claim is borrowed from an earlier wave. Endpoints are
// candidate shapes from the providers' long-standing public
// APIs; a future wave must verify each against official docs
// before probing. Limits are UNKNOWN for every candidate;
// UNKNOWN is never read as unlimited. No signups, no keys, no
// accounts, no probe calls were made. KEY STORED is not
// CONNECTED: these seams stay NONE_REQUIRED and NOT_CONNECTED
// regardless, and no key is ever requested. DeepSeek is
// excluded from every provider tier and role and does not
// appear here.

export type Tier24CandidateStatus = 'NOT_CONNECTED';
export type Tier24VerificationState = 'DOCS_VERIFIED' | 'UNVERIFIED';
export type Tier24HealthState = 'UNMEASURED';

export interface Tier24Candidate {
  id: string;
  name: string;
  provider: string;
  /** Candidate endpoint shape only — never fetched by this catalog. */
  endpoint: string;
  costClass: 'FREE_WITH_LIMITS';
  credentialState: 'NONE_REQUIRED';
  status: Tier24CandidateStatus;
  healthState: Tier24HealthState;
  verificationState: Tier24VerificationState;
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
const PRIOR = 'Fresh Tier 24 hunt (Wave42) 2026-12-16: candidate shape recorded only, docs UNVERIFIED, no probe made.';

function cand(
  id: string, name: string, provider: string, endpoint: string,
  docsUrl: string, docsNote: string, discoveryLane: string,
): Tier24Candidate {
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

export const TIER24_CANDIDATES: Tier24Candidate[] = [
  cand('datamuse-word-relations',
    'Datamuse — word relation lookup',
    'Datamuse',
    'https://api.datamuse.com/words?ml={query}',
    'https://www.datamuse.com/api/',
    'Candidate shape only, UNVERIFIED this wave: word-relation lists are distinct from DictionaryAPI definitions and PoetryDB already wired or catalogued. Scores, if returned, are recorded ranking metadata, never a quality verdict.',
    'LANGUAGE'),
  cand('agify-name-age-estimate',
    'Agify — name-based age estimate',
    'Agify',
    'https://api.agify.io?name={name}',
    'https://agify.io/documentation',
    'Candidate shape only, UNVERIFIED this wave: an explicitly supplied name only, never harvested from owner data. An estimate is a statistical guess about a name, never a fact about a person, and must be labelled as such on any future surface.',
    'DEMOGRAPHICS'),
  cand('open-notify-people-in-space',
    'Open Notify — people currently in space (recorded list)',
    'Open Notify',
    'http://api.open-notify.org/astros.json',
    'http://open-notify.org/Open-Notify-API/People-In-Space/',
    'Candidate shape only, UNVERIFIED this wave: a recorded crew list is distinct from the wired ISS position feed, TLE element sets and Launch Library launches. Plain-http shape and freshness are UNMEASURED; a list is never a live position claim.',
    'SPACE'),
  cand('catfact-fact-lookup',
    'Catfact.ninja — cat fact lookup',
    'Catfact.ninja',
    'https://catfact.ninja/fact',
    'https://catfact.ninja/',
    'Candidate shape only, UNVERIFIED this wave: a single recorded fact string, distinct from Dog CEO breed lists in this tier and from encyclopedia content already in the cockpit. A fact string is unverified third-party text, never canonical knowledge.',
    'REFERENCE'),
  cand('dog-ceo-breed-list',
    'Dog CEO — breed list',
    'Dog CEO',
    'https://dog.ceo/api/breeds/list/all',
    'https://dog.ceo/dog-api/documentation',
    'Candidate shape only, UNVERIFIED this wave: a breed-name list is distinct from GBIF/WoRMS taxonomy and iNaturalist observations already wired or catalogued. Breed names are recorded labels, never a care or health claim.',
    'REFERENCE'),
  cand('quotable-random-quote',
    'Quotable — random quote lookup',
    'Quotable',
    'https://api.quotable.io/random',
    'https://github.com/lukePeavey/quotable',
    'Candidate shape only, UNVERIFIED this wave: a quote string with attribution as recorded by the provider, distinct from PoetryDB poems and Gutendex books already catalogued. Attribution is UNVERIFIED third-party text, never presented as checked.',
    'CULTURE'),
];

export const TIER24_CANDIDATE_COUNT = TIER24_CANDIDATES.length;
