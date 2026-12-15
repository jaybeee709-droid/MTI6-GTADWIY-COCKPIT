// API Tier 16 CANDIDATES — hunt catalog only (Wave 4, 2026-12-15).
//
// SEPARATE surface, by design, following the Tier 15 pattern:
// this file is NOT part of api-tier-metadata.ts, NOT in
// API_TIER_PROVIDERS, and NOT in API_TIER_KEYLESS_COUNT or
// KEYED_SEAMS. Those counts are DERIVED in api-tier-metadata.ts
// (reduce over tiers / KEYED_SEAMS.length) and are never
// re-asserted as literals here. The Tier 15 candidate catalog
// is likewise separate and uncounted; Tier 16 candidates are
// disjoint from the keyless providers, the keyed seams, and
// the Tier 15 candidates (pinned by checker).
//
// Nothing here is wired: no fetcher, no parser, no panel leg,
// no LIVE claim, health UNMEASURED. Every candidate is
// NOT_CONNECTED until a future authorized wave live-probes it
// keyless, writes a governed fetcher + parser, mounts it
// fetch-on-demand, and only then moves it into the tier
// registry with counts updated honestly in the same commit.
//
// Selection: free-first, no-key or key-optional public APIs
// fitting the existing panel taxonomy (discoveryLane values
// already in use: CULTURE / SPACE / ENVIRONMENT / TRANSPORT /
// MACRO / DISASTER), official public docs checked 2026-12-15
// (docsUrl per candidate). No signups, no keys, no accounts,
// no keyed calls were made for this catalog. KEY STORED is
// not CONNECTED: even where a provider offers an optional key
// upstream, a stored key would never count as a connection —
// these seams stay NONE_REQUIRED and NOT_CONNECTED regardless.
// Limits are UNKNOWN unless the official docs state a number;
// UNKNOWN is never read as unlimited. Earlier-wave reserve
// evidence is history, not a current LIVE state. DeepSeek is
// excluded from every provider tier and role and does not
// appear here.

export type Tier16CandidateStatus = 'NOT_CONNECTED';
export type Tier16VerificationState = 'DOCS_VERIFIED' | 'UNVERIFIED';
export type Tier16HealthState = 'UNMEASURED';

export interface Tier16Candidate {
  id: string;
  name: string;
  provider: string;
  /** Candidate endpoint shape only — never fetched by this catalog. */
  endpoint: string;
  costClass: 'FREE_WITH_LIMITS';
  credentialState: 'NONE_REQUIRED';
  status: Tier16CandidateStatus;
  /** No LOAD has measured these candidates: never a zero count. */
  healthState: Tier16HealthState;
  verificationState: Tier16VerificationState;
  /** Official public docs checked for this catalog. */
  docsUrl: string;
  docsCheckedAt: string;
  /** What the official docs actually state; limits UNKNOWN unless stated. */
  docsNote: string;
  limitsNote: string;
  /** Earlier-wave reserve / fresh-hunt history — history, not LIVE. */
  priorEvidence: string;
  discoveryLane: string;
  /** What a future wiring wave must still do before any LIVE claim. */
  nextStep: string;
}

const NEXT_STEP =
  'Future authorized wave only: re-probe keyless with Origin header (429 = hard stop, no retry, ' +
  'no signup, no key — KEY STORED would not count as CONNECTED), write governed fetcher + parser ' +
  'dropping identity/score fields, mount fetch-on-demand in ApiTierPanel, then move metadata into ' +
  'api-tier-metadata.ts and update derived counts honestly. Until then NOT_CONNECTED / UNMEASURED / NO_DATA.';

export const TIER16_CANDIDATES: Tier16Candidate[] = [
  {
    id: 'va-museum-object-search',
    name: 'V&A Museum — Collections object search (API v2)',
    provider: 'Victoria and Albert Museum Collections API',
    endpoint: 'https://api.vam.ac.uk/v2/objects/search?q={query}&page_size=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://developers.vam.ac.uk/guide/v2/quick-start.html',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official guide documents keyless GET search over object records (q across all fields, ' +
      'page_size/page_offset pagination). V&A terms: API use is for non-commercial personal and ' +
      'educational purposes with credit (© Victoria and Albert Museum, London), content must not ' +
      'be cached or stored for more than four weeks, image URLs returned by the API must be used ' +
      'rather than local copies, and the V&A reserves the right to require API keys in future — ' +
      'if that happens this seam stops; no signup or key is ever fetched for it. A different ' +
      'museum than Cleveland (Tier 10) and the Met (Tier 15 candidate).',
    limitsNote:
      'Official terms guideline: no more than 3,000 API calls per day at no more frequently ' +
      'than one request per second.',
    priorEvidence:
      'Tier 11 documented reserve: answered 200 + CORS *, not selected (museum search already ' +
      'wired via Cleveland Museum in Tier 10).',
    discoveryLane: 'CULTURE',
    nextStep: NEXT_STEP,
  },
  {
    id: 'jpl-ssd-close-approaches',
    name: 'JPL SSD — asteroid/comet close approaches (CAD API)',
    provider: 'NASA Jet Propulsion Laboratory Small-Body Database (CNEOS)',
    endpoint:
      'https://ssd-api.jpl.nasa.gov/cad.api?date-min=now&date-max=%2B60&dist-max=0.05&sort=date&limit=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://ssd-api.jpl.nasa.gov/doc/cad.html',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official JPL docs (CAD API version 1.5): GET close-approach data for asteroids/comets in ' +
      'the Small-Body Database, defaults NEO Earth approaches under 0.05 au in the next 60 days; ' +
      'no key or registration is documented. Parser must check the payload signature version, ' +
      'carry dist with its dist_min/dist_max 3-sigma bounds and t_sigma_f uncertainty, label ' +
      'cd/jd times as TDB (not UTC), and treat a zero-count 200 as an answered-empty value. ' +
      'Approach geometry as computed by JPL — never an impact or hazard verdict by MTI6.',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 16 hunt 2026-12-15: official docs checked only, no probe made. Distinct from ' +
      'NASA EONET / Image Library / POWER already wired in earlier tiers.',
    discoveryLane: 'SPACE',
    nextStep: NEXT_STEP,
  },
  {
    id: 'uk-ea-flood-warnings',
    name: 'UK Environment Agency — flood warnings in force (England)',
    provider: 'Environment Agency flood-monitoring API (real-time data API, Beta)',
    endpoint: 'https://environment.data.gov.uk/flood-monitoring/id/floods?_limit=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://www.api.gov.uk/ea/flood-monitoring/',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official API Catalogue entry: near real-time flood warnings/alerts, flood areas, water ' +
      'level/flow measurements and station information, open data under the Open Government ' +
      'Licence with no requirement for registration; attribution statement required and the ' +
      'service is Beta. England only — an answered-empty list means no warnings in force in ' +
      'England at fetch time, never a UK-wide or global all-clear. Agency severity as reported, ' +
      'never an MTI6 score. Distinct from Open-Meteo modelled flood forecast (Tier 1) and ' +
      'NOAA CO-OPS tide levels (Tier 3).',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 16 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'ENVIRONMENT',
    nextStep: NEXT_STEP,
  },
  {
    id: 'digitraffic-rail-station-board',
    name: 'Digitraffic Rail — station departure board (Finland)',
    provider: 'Fintraffic Digitraffic railway API (rata.digitraffic.fi)',
    endpoint:
      'https://rata.digitraffic.fi/api/v1/live-trains/station/{stationCode}' +
      '?departing_trains=5&arriving_trains=0&arrived_trains=0&departed_trains=0',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://www.digitraffic.fi/en/railway-traffic/',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official Digitraffic railway page: train data for Finland (next departures/arrivals per ' +
      'station, schedules, cancellations) under CC BY 4.0. Official instructions: send a ' +
      'Digitraffic-User header naming the application only (never PII such as a name or email), ' +
      'gzip compression is mandatory (406 without it; browsers send it automatically), and most ' +
      'caches are one minute. Parser must cap timetable rows and drop train GPS locations and ' +
      'passenger-message text. Finland only. Same provider family as Digitraffic marine AIS ' +
      '(Tier 13) but a different capability and host; not a duplicate leg.',
    limitsNote:
      'Official instructions state a general restriction of 60 requests/min per IP without the ' +
      'Digitraffic-User header; the higher with-header limit is UNKNOWN.',
    priorEvidence:
      'Fresh Tier 16 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'TRANSPORT',
    nextStep: NEXT_STEP,
  },
  {
    id: 'oecd-sdmx-macro-series',
    name: 'OECD — SDMX macro series (Data Explorer API)',
    provider: 'OECD SDMX REST API (sdmx.oecd.org)',
    endpoint:
      'https://sdmx.oecd.org/public/rest/data/OECD.SDD.STES,DSD_STES@DF_CLI/{dimensionSelection}' +
      '?dimensionAtObservation=AllDimensions&format=jsondata&lastNObservations=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://www.oecd.org/en/data/insights/data-explainers/2024/09/api.html',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official OECD API page: programmatic SDMX access free of charge subject to OECD Terms ' +
      'and Conditions, rate limiting introduced, queries built as agency,dataset,version/' +
      'dimension-selection with JSON via format=jsondata. The dimension selection must be exact ' +
      'and narrow — the unfiltered all-datasets form is never fetched — and a no-match query ' +
      'must not be read as an answered-empty value. Values as published with their periods and ' +
      'units, never an MTI6 valuation. Distinct from World Bank GDP (Tier 3), Eurostat ' +
      'unemployment (Tier 6) and ECB reference rates (Tier 14).',
    limitsNote:
      'Rate limiting is stated on the official page but the exact limit is UNKNOWN from the ' +
      'page checked; never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 16 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'MACRO',
    nextStep: NEXT_STEP,
  },
  {
    id: 'geonet-volcanic-alert-levels',
    name: 'GeoNet — volcanic alert levels (New Zealand)',
    provider: 'GeoNet API (Earth Sciences New Zealand)',
    endpoint: 'https://api.geonet.org.nz/volcano/val',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://api.geonet.org.nz/',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official GeoNet API docs: GET /volcano/val returns the current Volcanic Alert Level for ' +
      'volcanoes in New Zealand as GeoJSON (volcanoID, volcanoTitle, level, aviation colour ' +
      'code, activity, hazards), data freely available under the GeoNet Data Policy, versioned ' +
      'via the Accept header (application/vnd.geo+json;version=2 must be pinned — an unversioned ' +
      'request routes to the highest version). The alert level is the agency scale as reported, ' +
      'never an MTI6 score or verified-alert claim. New Zealand only. Distinct from EMSC ' +
      'seismic events (Tier 13).',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 16 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'DISASTER',
    nextStep: NEXT_STEP,
  },
];

/** Candidate count ONLY — derived, never added to panel counts. */
export const TIER16_CANDIDATE_COUNT = TIER16_CANDIDATES.length;
