// API Tier 22 CANDIDATES — hunt catalog only (Wave 28, 2026-12-16).
//
// SEPARATE surface, by design, following the Tier 15-21
// pattern: this file is NOT part of api-tier-metadata.ts, NOT
// in API_TIER_PROVIDERS, and NOT in API_TIER_KEYLESS_COUNT or
// KEYED_SEAMS. Those counts are DERIVED in api-tier-metadata.ts
// and are never re-asserted as literals here. Tier 22
// candidates are disjoint from the keyless providers, the
// keyed seams, and the Tier 15-21 candidates in this base
// (pinned by checker) — a collision is a rename, never a
// silent double-count. Panel stays 84 keyless + 7 keyed seams.
//
// Nothing here is wired: no fetcher, no parser, no panel leg,
// no LIVE claim, health UNMEASURED. Every candidate is
// NOT_CONNECTED until a future authorized wave verifies the
// official docs, live-probes it keyless, writes a governed
// fetcher + parser, mounts it fetch-on-demand, and only then
// moves it into the tier registry with counts updated honestly
// in the same commit.
//
// HONESTY DELTA vs earlier tiers: official docs were NOT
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

export type Tier22CandidateStatus = 'NOT_CONNECTED';
export type Tier22VerificationState = 'DOCS_VERIFIED' | 'UNVERIFIED';
export type Tier22HealthState = 'UNMEASURED';

export interface Tier22Candidate {
  id: string;
  name: string;
  provider: string;
  /** Candidate endpoint shape only — never fetched by this catalog. */
  endpoint: string;
  costClass: 'FREE_WITH_LIMITS';
  credentialState: 'NONE_REQUIRED';
  status: Tier22CandidateStatus;
  healthState: Tier22HealthState;
  verificationState: Tier22VerificationState;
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
const PRIOR = 'Fresh Tier 22 hunt 2026-12-16: candidate shape recorded only, docs UNVERIFIED, no probe made.';

function cand(
  id: string, name: string, provider: string, endpoint: string,
  docsUrl: string, docsNote: string, discoveryLane: string,
): Tier22Candidate {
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

export const TIER22_CANDIDATES: Tier22Candidate[] = [
  cand('usgs-earthquake-event-search',
    'USGS Earthquake Catalog — event search (GeoJSON)',
    'U.S. Geological Survey',
    'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&limit=5&orderby=time',
    'https://earthquake.usgs.gov/fdsnws/event/1/',
    'Candidate shape only, UNVERIFIED this wave: USGS catalog events are distinct from EMSC SeismicPortal events and NWS alerts already wired. A future parser must carry magnitude/depth as recorded measurements with their source time, never an all-clear or safety verdict for any place.',
    'DISASTER'),
  cand('open-meteo-forecast-point',
    'Open-Meteo — point forecast',
    'Open-Meteo',
    'https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&hourly=temperature_2m&forecast_days=1',
    'https://open-meteo.com/en/docs',
    'Candidate shape only, UNVERIFIED this wave: the point forecast leg is distinct from the Open-Meteo air-quality, marine, flood, geocoding and elevation legs already wired. Forecast values are model output for a coordinate, never an observation and never a guarantee about conditions.',
    'WEATHER'),
  cand('frankfurter-reference-rates',
    'Frankfurter — FX reference rates',
    'Frankfurter (ECB reference data)',
    'https://api.frankfurter.app/latest?from=USD&to=EUR,GBP',
    'https://www.frankfurter.app/docs/',
    'Candidate shape only, UNVERIFIED this wave: daily reference rates are distinct from the ECB EXR leg already wired and are observation only — never a tradable quote, conversion advice, or a return figure. A future parser must carry the rate date and never present a reference rate as a live price.',
    'MACRO'),
  cand('overpass-amenity-query',
    'OpenStreetMap Overpass — bounded amenity query',
    'OpenStreetMap / Overpass API',
    'https://overpass-api.de/api/interpreter?data={boundedQuery}',
    'https://wiki.openstreetmap.org/wiki/Overpass_API',
    'Candidate shape only, UNVERIFIED this wave: Overpass element query is distinct from Photon and Nominatim place search already catalogued. Recorded browser risk: Overpass is a heavy shared service — a future wave must bound every query (small radius, capped output, timeout) and may honestly stay unwired rather than burden it.',
    'GEO'),
  cand('open-brewery-db-search',
    'Open Brewery DB — brewery search',
    'Open Brewery DB',
    'https://api.openbrewerydb.org/v1/breweries/search?query={query}&per_page=5',
    'https://www.openbrewerydb.org/documentation',
    'Candidate shape only, UNVERIFIED this wave: brewery directory records are distinct from the museum, music and newspaper catalogues already catalogued or wired. Directory presence is a recorded listing only, never a recommendation or a current open/closed claim.',
    'CULTURE'),
  cand('dictionaryapi-word-lookup',
    'Free Dictionary API — word lookup',
    'dictionaryapi.dev',
    'https://api.dictionaryapi.dev/api/v2/entries/en/{word}',
    'https://dictionaryapi.dev/',
    'Candidate shape only, UNVERIFIED this wave: dictionary entries are distinct from PoetryDB title lookup and the scholarly search legs already catalogued. Definitions are recorded dictionary text with their source attribution, never an authoritative ruling on usage.',
    'CULTURE'),
];

export const TIER22_CANDIDATE_COUNT = TIER22_CANDIDATES.length;
