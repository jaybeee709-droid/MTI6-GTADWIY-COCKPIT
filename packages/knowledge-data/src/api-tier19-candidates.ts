// API Tier 19 CANDIDATES — hunt catalog only (Wave 10, 2026-12-15).
//
// SEPARATE surface, by design, following the Tier 15/16/17/18
// pattern: this file is NOT part of api-tier-metadata.ts, NOT
// in API_TIER_PROVIDERS, and NOT in API_TIER_KEYLESS_COUNT or
// KEYED_SEAMS. Those counts are DERIVED in api-tier-metadata.ts
// (reduce over tiers / KEYED_SEAMS.length) and are never
// re-asserted as literals here. The Tier 15–18 candidate
// catalogs are likewise separate and uncounted; Tier 19
// candidates are disjoint from the keyless providers, the
// keyed seams, and the Tier 15–18 candidates (pinned by
// checker). Panel stays 84 keyless + 7 keyed seams.
//
// Nothing here is wired: no fetcher, no parser, no panel leg,
// no LIVE claim, health UNMEASURED. Every candidate is
// NOT_CONNECTED until a future authorized wave live-probes it
// keyless, writes a governed fetcher + parser, mounts it
// fetch-on-demand, and only then moves it into the tier
// registry with counts updated honestly in the same commit.
// Two candidates carry recorded browser risks a probe must
// settle before any wiring claim: Exoplanet Archive TAP is
// reported to send no CORS headers, and crates.io requires a
// descriptive User-Agent a browser fetch cannot set — either
// may honestly stay unwired rather than be claimed.
//
// Selection: free-first, no-key public APIs fitting the
// existing panel taxonomy (discoveryLane values already in
// use: CULTURE / SPACE / SCHOLARLY / DEV / GEO / MACRO),
// official public docs checked 2026-12-15 (docsUrl per
// candidate). No signups, no keys, no accounts, no live probe
// calls were made for this catalog. KEY STORED is not
// CONNECTED: even where a provider also offers optional
// registered/keyed access upstream (Openverse OAuth2,
// OpenAlex free key), a stored key would never count as a
// connection — these seams stay NONE_REQUIRED and
// NOT_CONNECTED regardless, and no key is ever requested.
// Limits are UNKNOWN unless the official docs state a number;
// UNKNOWN is never read as unlimited. Earlier-wave exclusions
// were not re-carried (Library of Congress and arXiv no-CORS /
// blocked probes, Gutendex failures, Frankfurter already wired
// outside the tiers). DeepSeek is excluded from every provider
// tier and role and does not appear here.

export type Tier19CandidateStatus = 'NOT_CONNECTED';
export type Tier19VerificationState = 'DOCS_VERIFIED' | 'UNVERIFIED';
export type Tier19HealthState = 'UNMEASURED';

export interface Tier19Candidate {
  id: string;
  name: string;
  provider: string;
  /** Candidate endpoint shape only — never fetched by this catalog. */
  endpoint: string;
  costClass: 'FREE_WITH_LIMITS';
  credentialState: 'NONE_REQUIRED';
  status: Tier19CandidateStatus;
  /** No LOAD has measured these candidates: never a zero count. */
  healthState: Tier19HealthState;
  verificationState: Tier19VerificationState;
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

export const TIER19_CANDIDATES: Tier19Candidate[] = [
  {
    id: 'openverse-image-search',
    name: 'Openverse — openly licensed image search (API v1)',
    provider: 'Openverse (WordPress.org project)',
    endpoint: 'https://api.openverse.org/v1/images/?q={query}&page_size=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://api.openverse.org/v1/',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official Openverse API documentation: free and open access for anonymous and ' +
      'registered users, image search at GET /v1/images/ with q and page_size, every ' +
      'result carrying its Creative Commons licence and attribution. The candidate ' +
      'caps page_size at 5, well under the anonymous page cap, and a future parser ' +
      'must carry licence + attribution with every image and drop creator identity ' +
      'beyond the attribution string the licence requires — an Openverse result is ' +
      'never assumed public domain. Optional OAuth2 registration raises limits ' +
      'upstream; this seam never registers and a stored credential would not count ' +
      'as CONNECTED. Distinct from Wikimedia Commons file search (Tier 18 ' +
      'candidate), Wikimedia pageviews and the museum collection searches.',
    limitsNote:
      'Official docs state anonymous rate limits: 20 requests/min burst and ' +
      '200 requests/day sustained, pagination depth capped for anonymous requests.',
    priorEvidence:
      'Fresh Tier 19 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'CULTURE',
    nextStep: NEXT_STEP,
  },
  {
    id: 'nasa-exoplanet-archive-tap',
    name: 'NASA Exoplanet Archive — TAP composite-parameters query',
    provider: 'NASA Exoplanet Archive (IPAC/Caltech)',
    endpoint:
      'https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=' +
      'select+top+5+pl_name,hostname,disc_year,discoverymethod+from+pscomppars&format=json',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://exoplanetarchive.ipac.caltech.edu/docs/TAP/usingTAP.html',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official Exoplanet Archive TAP documentation: programmatic access to archive ' +
      'tables via synchronous ADQL queries at /TAP/sync?query= with JSON output; ' +
      'pscomppars holds one composite row per planet, ps one row per published ' +
      'parameter set. The candidate pins TOP 5 and four named columns on ' +
      'pscomppars only — never select *, never an unbounded table pull — and a ' +
      'future parser carries discovery year/method as recorded catalogue facts, ' +
      'never a habitability verdict. Browser CORS is UNMEASURED until the future ' +
      'probe and is reported absent; if no CORS header answers, this stays ' +
      'unwired rather than claimed. Distinct from JPL Horizons ephemeris (Tier 18 ' +
      'candidate), JPL close approaches, CelesTrak GP elements and the wired ISS ' +
      'position / NASA image library / NASA POWER legs.',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 19 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'SPACE',
    nextStep: NEXT_STEP,
  },
  {
    id: 'openalex-works-search',
    name: 'OpenAlex — scholarly works search (REST API)',
    provider: 'OpenAlex (OurResearch)',
    endpoint:
      'https://api.openalex.org/works?search={query}&per_page=5' +
      '&select=id,display_name,publication_year,doi',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://help.openalex.org/api/',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official OpenAlex API reference: query the OpenAlex graph over HTTP, free to ' +
      'start with no key required and no account needed; /works lists, searches and ' +
      'selects fields. The candidate caps per_page at 5 and pins a narrow select ' +
      'list; a future parser drops author identity and never reads citation counts ' +
      'as a quality or impact score. A free API key raises the daily budget ' +
      'upstream; this seam never requests one, sends no mailto identity, and a ' +
      'stored key would not count as CONNECTED. Distinct from Crossref, Europe ' +
      'PMC, DataCite, DOAJ and PubMed already wired, INSPIRE-HEP (Tier 18 ' +
      'candidate) and OpenCitations counts (Tier 17 candidate).',
    limitsNote:
      'Official docs state a no-key daily usage budget below the free-key budget; ' +
      'exact per-second limit for this seam UNKNOWN until probed, never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 19 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'SCHOLARLY',
    nextStep: NEXT_STEP,
  },
  {
    id: 'crates-io-crate-metadata',
    name: 'crates.io — Rust crate metadata by name (API v1)',
    provider: 'crates.io (Rust package registry)',
    endpoint: 'https://crates.io/api/v1/crates/{crate}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://crates.io/data-access',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official crates.io data-access policy: the API may be used within stated ' +
      'limits, including a maximum request rate and a User-Agent header identifying ' +
      'the application. Read metadata for one named crate needs no key; publishing ' +
      'and owner operations are authenticated upstream and this seam never ' +
      'authenticates. Recorded browser risk: a browser fetch cannot set the ' +
      'User-Agent header, so the future probe must settle whether the governed ' +
      'fetcher can satisfy the policy at all — if it cannot, this stays unwired ' +
      'rather than claimed. A future parser drops owner identity and carries ' +
      'version/download counts only as reported, never a safety verdict. Distinct ' +
      'from npm downloads and GitHub repository search already wired, PyPI ' +
      'metadata (Tier 17 candidate) and RubyGems metadata (Tier 18 candidate).',
    limitsNote:
      'Official policy states a maximum of 1 request per second for API use.',
    priorEvidence:
      'Fresh Tier 19 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'DEV',
    nextStep: NEXT_STEP,
  },
  {
    id: 'rest-countries-name-lookup',
    name: 'REST Countries — country lookup by name (v3.1)',
    provider: 'REST Countries (restcountries.com)',
    endpoint:
      'https://restcountries.com/v3.1/name/{name}' +
      '?fields=name,cca2,cca3,capital,region,population',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://restcountries.com',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official REST Countries documentation (current version 3.1): search by ' +
      'country name at /v3.1/name/{name}, partial or fullText, with a fields ' +
      'filter to limit payload. The candidate queries one user-typed country name ' +
      'with six pinned fields only — the /all catalogue endpoint is never fetched ' +
      '— and sends no device location, home address or any PII. A future parser ' +
      'carries population as a dated reference figure as published, never a live ' +
      'count, and treats an ambiguous partial match as a list to show, never a ' +
      'guess. Distinct from Open-Meteo geocoding and Zippopotam already wired, ' +
      'Photon place search (Tier 18 candidate) and the keyed LocationIQ seam.',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 19 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'GEO',
    nextStep: NEXT_STEP,
  },
  {
    id: 'dbnomics-series-observations',
    name: 'DBnomics — one economic series with observations (Web API v22)',
    provider: 'DBnomics (France Stratégie / CEPREMAP)',
    endpoint:
      'https://api.db.nomics.world/v22/series/{provider}/{dataset}/{series}' +
      '?observations=1&metadata=0',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://docs.db.nomics.world/web-api/',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official DBnomics Web API documentation: the API at api.db.nomics.world/v22 ' +
      'queries focused subsets — provider/dataset/series — with observations=1 for ' +
      'values, designed for focused data, not large dataset downloads. The ' +
      'candidate addresses exactly one named series with metadata=0; whole-dataset ' +
      'and provider-catalogue pulls are never fetched. Values are carried with ' +
      'period, unit and original provider as published (DBnomics mirrors can lag ' +
      'the publisher — indexed/updated stamps travel with the figure), never an ' +
      'MTI6 valuation, and nothing here prepares or executes a transaction; ' +
      'execution stays DISABLED. Distinct from ECB reference rates and World Bank ' +
      'GDP already wired, Bank of Canada Valet (Tier 18 candidate), BIS policy ' +
      'rates (Tier 17 candidate) and OECD SDMX (Tier 16 candidate) — same-family ' +
      'sources reached through DBnomics must be named as mirrors, never ' +
      'double-counted as independent legs.',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 19 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'MACRO',
    nextStep: NEXT_STEP,
  },
];

/** Candidate count ONLY — derived, never added to panel counts. */
export const TIER19_CANDIDATE_COUNT = TIER19_CANDIDATES.length;
