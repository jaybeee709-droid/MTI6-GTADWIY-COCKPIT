// API Tier 17 CANDIDATES — hunt catalog only (Wave 5, 2026-12-15).
//
// SEPARATE surface, by design, following the Tier 15/16 pattern:
// this file is NOT part of api-tier-metadata.ts, NOT in
// API_TIER_PROVIDERS, and NOT in API_TIER_KEYLESS_COUNT or
// KEYED_SEAMS. Those counts are DERIVED in api-tier-metadata.ts
// (reduce over tiers / KEYED_SEAMS.length) and are never
// re-asserted as literals here. The Tier 15 and Tier 16 candidate
// catalogs are likewise separate and uncounted; Tier 17 candidates
// are disjoint from the keyless providers, the keyed seams, and
// the Tier 15/16 candidates (pinned by checker).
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
// already in use: CULTURE / SPACE / MACRO / SCHOLARLY / DEV /
// ENVIRONMENT), official public docs checked 2026-12-15
// (docsUrl per candidate). No signups, no keys, no accounts,
// no live probe calls were made for this catalog. KEY STORED is
// not CONNECTED: even where a provider offers or encourages an
// optional token upstream (OpenCitations), a stored token would
// never count as a connection — these seams stay NONE_REQUIRED
// and NOT_CONNECTED regardless, and no token is ever requested.
// Limits are UNKNOWN unless the official docs state a number;
// UNKNOWN is never read as unlimited. DeepSeek is excluded from
// every provider tier and role and does not appear here.

export type Tier17CandidateStatus = 'NOT_CONNECTED';
export type Tier17VerificationState = 'DOCS_VERIFIED' | 'UNVERIFIED';
export type Tier17HealthState = 'UNMEASURED';

export interface Tier17Candidate {
  id: string;
  name: string;
  provider: string;
  /** Candidate endpoint shape only — never fetched by this catalog. */
  endpoint: string;
  costClass: 'FREE_WITH_LIMITS';
  credentialState: 'NONE_REQUIRED';
  status: Tier17CandidateStatus;
  /** No LOAD has measured these candidates: never a zero count. */
  healthState: Tier17HealthState;
  verificationState: Tier17VerificationState;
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

export const TIER17_CANDIDATES: Tier17Candidate[] = [
  {
    id: 'artic-artwork-search',
    name: 'Art Institute of Chicago — artwork search (API v1)',
    provider: 'Art Institute of Chicago API',
    endpoint:
      'https://api.artic.edu/api/v1/artworks/search?q={query}' +
      '&fields=id,title,artist_display,date_display,is_public_domain&limit=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://api.artic.edu/docs/',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official docs: the API may be accessed without authentication over HTTPS; listing, ' +
      'detail and search endpoints per resource, fields parameter to limit payload, page/limit ' +
      'pagination. The museum asks as a courtesy for an AIC-User-Agent header naming the ' +
      'project and a contact email — a future fetcher sends the application name only, never ' +
      'Daniel\'s email or any PII, and stops if that ever becomes mandatory. Images are a ' +
      'separate IIIF service; only artworks tagged public domain may be shown as images, and ' +
      'the parser must carry is_public_domain rather than assume rights. A different museum ' +
      'than Cleveland (Tier 10), the Met (Tier 15 candidate) and the V&A (Tier 16 candidate).',
    limitsNote:
      'Official docs state anonymous users are throttled to 60 requests per minute; ' +
      'scraping guidance is no more than one request per second, single thread.',
    priorEvidence:
      'Fresh Tier 17 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'CULTURE',
    nextStep: NEXT_STEP,
  },
  {
    id: 'celestrak-gp-elements',
    name: 'CelesTrak — GP orbital elements by catalog number (OMM JSON)',
    provider: 'CelesTrak GP data service (USSF 18 SDS data via Space Track)',
    endpoint: 'https://celestrak.org/NORAD/elements/gp.php?CATNR={catalogNumber}&FORMAT=JSON',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://celestrak.org/NORAD/documentation/gp-data-formats.php',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official CelesTrak documentation (updated 2026-06-23): GP queries take the form ' +
      'gp.php?{QUERY}=VALUE[&FORMAT=VALUE] with CATNR (single catalog number, 1 to 9 digits), ' +
      'INTDES, GROUP, NAME or SPECIAL; FORMAT=JSON returns OMM keywords as JSON and must be ' +
      'pinned explicitly because the default format is CSV (since 2026-05-09) and TLE cannot ' +
      'carry catalog numbers above 99999. A future fetcher queries one CATNR only — GROUP and ' +
      'NAME forms are unbounded and are never fetched — carries the element epoch with the ' +
      'mean elements, and never presents SGP4 mean elements as a current position or a ' +
      'conjunction/hazard verdict. Usage policy adherence is required by the docs. Distinct ' +
      'from the wired ISS position leg and from JPL close approaches (Tier 16 candidate).',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 17 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'SPACE',
    nextStep: NEXT_STEP,
  },
  {
    id: 'bis-sdmx-policy-rates',
    name: 'BIS — central bank policy rates (SDMX API v2)',
    provider: 'Bank for International Settlements statistics API (stats.bis.org)',
    endpoint:
      'https://stats.bis.org/api/v2/data/dataflow/BIS/WS_CBPOL/1.0/{freq}.{refArea}' +
      '?lastNObservations=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://data.bis.org/help/legal',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official BIS terms page: use of BIS statistics is unrestricted provided the BIS is ' +
      'cited as source, no endorsement is implied, and nothing is construed as investment ' +
      'recommendation; the BIS provides an SDMX RESTful API (documentation at ' +
      'stats.bis.org/api-doc/v2/) on an as-is basis and reserves the right to limit or ' +
      'suspend any IP address at any time. No key or registration is documented. The series ' +
      'key must stay narrow (one frequency, one reference area, lastNObservations capped); ' +
      'the SDMX-JSON Accept media type must be pinned and verified at probe time, and values ' +
      'are carried with period and unit as published, never an MTI6 valuation or rate call. ' +
      'Distinct from ECB reference rates (Tier 14), OECD SDMX (Tier 16 candidate), World ' +
      'Bank GDP (Tier 3) and Eurostat unemployment (Tier 6).',
    limitsNote:
      'Exact limit UNKNOWN from official docs checked (IP limiting reserved); never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 17 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'MACRO',
    nextStep: NEXT_STEP,
  },
  {
    id: 'opencitations-citation-count',
    name: 'OpenCitations Index — citation count by DOI (API v2)',
    provider: 'OpenCitations Index REST API',
    endpoint: 'https://api.opencitations.net/index/v2/citation-count/doi:{doi}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://api.opencitations.net/index/v2',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official API documentation (Index v2.2.0): GET operations for citation/reference counts ' +
      'and lists by PID (DOI, PMID, ISSN, ISBN, OMID), JSON by default. An access token is ' +
      'encouraged for application use but not required — this seam never requests or stores ' +
      'one (KEY STORED would not count as CONNECTED). Only the count operation is a ' +
      'candidate: the citations/references list operations have no pagination and can return ' +
      'unbounded edge lists, so they are never fetched; large-scale retrieval belongs to the ' +
      'database dumps per the docs. The count is citations recorded in the OpenCitations ' +
      'Index as reported, never a quality or impact score. Distinct from Crossref, Europe ' +
      'PMC, DataCite and DOAJ already wired in earlier tiers.',
    limitsNote:
      'Official docs state API calls are rate-limited to 180 requests/minute per IP address.',
    priorEvidence:
      'Fresh Tier 17 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'SCHOLARLY',
    nextStep: NEXT_STEP,
  },
  {
    id: 'pypi-project-metadata',
    name: 'PyPI — project metadata by package name (JSON API)',
    provider: 'Python Package Index (PyPI) JSON API',
    endpoint: 'https://pypi.org/pypi/{project}/json',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://docs.pypi.org/api/json/',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official PyPI documentation: GET /pypi/<project>/json returns metadata (info) about a ' +
      'project at its latest version plus releases and project URLs; no authentication is ' +
      'documented for the read route. Parser must drop identity fields (author/maintainer ' +
      'emails, ownership roles), cap the releases history instead of carrying it whole, and ' +
      'never read the deprecated downloads value (-1) as a count — downloads are NO_DATA ' +
      'from this source, never zero or negative. Metadata is as provided at upload time per ' +
      'the docs, not a safety or quality verdict. Distinct from npm downloads and GitHub ' +
      'repository search already wired in earlier tiers.',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 17 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'DEV',
    nextStep: NEXT_STEP,
  },
  {
    id: 'checklistbank-col-name-search',
    name: 'Catalogue of Life — ChecklistBank name search (latest COL release)',
    provider: 'ChecklistBank API (Catalogue of Life)',
    endpoint:
      'https://api.checklistbank.org/dataset/3LR/nameusage/search?q={scientificName}&limit=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://www.checklistbank.org/about/API',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official ChecklistBank API guide: most of the JSON API is open and can be used ' +
      'anonymously; authentication is for writing and private datasets only, and this seam ' +
      'never authenticates. Name-usage search is scoped by dataset key — 3LR is the latest ' +
      'public Catalogue of Life release alias, which moves over time, so a future parser ' +
      'records the resolved release alongside results and never treats the alias as a fixed ' +
      'version. Searches page with limit/offset (default limit 10, maximum 1000); the ' +
      'candidate caps limit at 5 and drops authorship identity detail beyond the name ' +
      'string. Accepted-name status is the checklist taxonomy as reported, never an MTI6 ' +
      'verdict. Distinct from GBIF/iNaturalist occurrence records, OBIS marine occurrences ' +
      '(Tier 15 candidate) and WoRMS marine taxonomy (Tier 15 candidate).',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 17 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'ENVIRONMENT',
    nextStep: NEXT_STEP,
  },
];

/** Candidate count ONLY — derived, never added to panel counts. */
export const TIER17_CANDIDATE_COUNT = TIER17_CANDIDATES.length;
