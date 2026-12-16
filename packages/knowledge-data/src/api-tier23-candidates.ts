// API Tier 23 CANDIDATES — hunt catalog only (Wave35, 2026-12-16).
//
// SEPARATE surface, by design, following the Tier 15-21
// pattern: this file is NOT part of api-tier-metadata.ts, NOT
// in API_TIER_PROVIDERS, and NOT in API_TIER_KEYLESS_COUNT or
// KEYED_SEAMS. Those counts are DERIVED in api-tier-metadata.ts
// and are never re-asserted as literals here. Tier 23
// candidates are disjoint from the keyless providers, the
// keyed seams, and the Tier 15-21 candidates in this base
// 5373c23 (pinned by checker). PARALLEL-WAVE ASSUMPTION:
// Wave28 runs in parallel and is assumed to take the next API
// tier (Tier 22), so Wave35 takes the subsequent tier number,
// Tier 23, with candidate ids chosen disjoint from every
// Tier 15-21 id/name in base; disjointness against Wave28's
// Tier 22 picks must be re-checked at integration — a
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
// HONESTY DELTA vs Tier 15-21: official docs were NOT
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

export type Tier23CandidateStatus = 'NOT_CONNECTED';
export type Tier23VerificationState = 'DOCS_VERIFIED' | 'UNVERIFIED';
export type Tier23HealthState = 'UNMEASURED';

export interface Tier23Candidate {
  id: string;
  name: string;
  provider: string;
  /** Candidate endpoint shape only — never fetched by this catalog. */
  endpoint: string;
  costClass: 'FREE_WITH_LIMITS';
  credentialState: 'NONE_REQUIRED';
  status: Tier23CandidateStatus;
  healthState: Tier23HealthState;
  verificationState: Tier23VerificationState;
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
const PRIOR = 'Fresh Tier 23 hunt (Wave35, after assumed Wave28 Tier 22) 2026-12-16: candidate shape recorded only, docs UNVERIFIED, no probe made.';

function cand(
  id: string, name: string, provider: string, endpoint: string,
  docsUrl: string, docsNote: string, discoveryLane: string,
): Tier23Candidate {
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

export const TIER23_CANDIDATES: Tier23Candidate[] = [
  cand('gutendex-books-search',
    'Gutendex — Project Gutenberg book search',
    'Gutendex',
    'https://gutendex.com/books?search={query}',
    'https://gutendex.com/',
    'Candidate shape only, UNVERIFIED this wave: public-domain book metadata search is distinct from Open Library search, Internet Archive item search and PoetryDB title lookup already wired or catalogued. Download counts, if returned, are recorded metadata, never a quality score or a reading recommendation.',
    'CULTURE'),
  cand('tle-satellite-lookup',
    'TLE API — satellite two-line element lookup by NORAD id',
    'TLE API (Ivan Stanojevic)',
    'https://tle.ivanstanojevic.me/api/tle/{noradId}',
    'https://tle.ivanstanojevic.me/',
    'Candidate shape only, UNVERIFIED this wave: a TLE element-set lookup is distinct from CelesTrak GP elements, Launch Library upcoming launches and the wired ISS position feed. An element set is recorded orbital data with an epoch, never a live position claim; staleness must travel with any future surface. CORS is UNMEASURED here.',
    'SPACE'),
  cand('global-names-resolver',
    'Global Names Resolver — scientific name resolution',
    'Global Names Architecture',
    'https://resolver.globalnames.org/name_resolvers.json?names={query}',
    'https://resolver.globalnames.org/',
    'Candidate shape only, UNVERIFIED this wave: name-string resolution across sources is distinct from ChecklistBank name search, WoRMS marine taxonomy, GBIF occurrences and Paleobiology Database fossil taxa already wired or catalogued. A resolved name is recorded matching, never a current live observation.',
    'SCHOLARLY'),
  cand('packagist-package-search',
    'Packagist — PHP package search',
    'Packagist',
    'https://packagist.org/search.json?q={query}',
    'https://packagist.org/apidoc',
    'Candidate shape only, UNVERIFIED this wave: PHP package metadata search is distinct from PyPI, RubyGems, crates.io and Maven Central metadata already catalogued and from wired npm downloads. Download counts, if returned, are recorded metadata, never a safety or quality verdict.',
    'DEV'),
  cand('geojs-ip-geolocation',
    'GeoJS — IP geolocation lookup',
    'GeoJS',
    'https://get.geojs.io/v1/ip/geo/{ip}.json',
    'https://www.geojs.io/docs/v1/endpoints/geo/',
    'Candidate shape only, UNVERIFIED this wave: IP geolocation is distinct from wired ipwho explicit-IP lookup, Zippopotam postal lookup and Photon/Nominatim place search already wired or catalogued. A future parser must only ever look up an explicitly supplied IP, never harvest the owner IP silently, and location is an estimate, never a measured position.',
    'GEO'),
  cand('imf-datamapper-indicator',
    'IMF DataMapper — macro indicator by country',
    'International Monetary Fund',
    'https://www.imf.org/external/datamapper/api/v1/{indicator}/{country}',
    'https://www.imf.org/external/datamapper/api/help',
    'Candidate shape only, UNVERIFIED this wave: IMF indicator series are distinct from OECD/BIS SDMX, Bank of Canada Valet, DBnomics, DataUSA and wired World Bank/Eurostat/ECB series already wired or catalogued. Values are recorded statistics with their year, never a forecast or advice.',
    'MACRO'),
];

export const TIER23_CANDIDATE_COUNT = TIER23_CANDIDATES.length;
