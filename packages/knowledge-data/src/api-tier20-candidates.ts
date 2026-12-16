// API Tier 20 CANDIDATES — hunt catalog only (Wave 14, 2026-12-16).
//
// SEPARATE surface, by design, following the Tier 15/16/17/18/19
// pattern: this file is NOT part of api-tier-metadata.ts, NOT
// in API_TIER_PROVIDERS, and NOT in API_TIER_KEYLESS_COUNT or
// KEYED_SEAMS. Those counts are DERIVED in api-tier-metadata.ts
// (reduce over tiers / KEYED_SEAMS.length) and are never
// re-asserted as literals here. The Tier 15–19 candidate
// catalogs are likewise separate and uncounted; Tier 20
// candidates are disjoint from the keyless providers, the
// keyed seams, and the Tier 15–19 candidates (pinned by
// checker). Panel stays 84 keyless + 7 keyed seams.
//
// Nothing here is wired: no fetcher, no parser, no panel leg,
// no LIVE claim, health UNMEASURED. Every candidate is
// NOT_CONNECTED until a future authorized wave live-probes it
// keyless, writes a governed fetcher + parser, mounts it
// fetch-on-demand, and only then moves it into the tier
// registry with counts updated honestly in the same commit.
// Two candidates carry recorded browser/policy risks a probe
// must settle before any wiring claim: Maven Central search
// is reported to send no CORS headers, and Nominatim's usage
// policy caps the whole application at 1 request/second with
// no autocomplete — either may honestly stay unwired rather
// than be claimed or policy-breached.
//
// Selection: free-first, no-key public APIs fitting the
// existing panel taxonomy (discoveryLane values already in
// use: CULTURE / SPACE / SCHOLARLY / DEV / GEO / MACRO),
// official public docs checked 2026-12-16 (docsUrl per
// candidate). No signups, no keys, no accounts, no live probe
// calls were made for this catalog. KEY STORED is not
// CONNECTED: even where a provider also offers optional
// registered/keyed access upstream (Semantic Scholar API key,
// Launch Library higher Patreon rates), a stored key would
// never count as a connection — these seams stay
// NONE_REQUIRED and NOT_CONNECTED regardless, and no key is
// ever requested. Limits are UNKNOWN unless the official docs
// state a number; UNKNOWN is never read as unlimited.
// Earlier-wave exclusions were not re-carried (Library of
// Congress and arXiv no-CORS / blocked probes, Gutendex
// failures, Frankfurter already wired outside the tiers), and
// Le Système Solaire was checked and excluded this hunt: its
// docs now state a mandatory bearer token, so it is not a
// keyless candidate. DeepSeek is excluded from every provider
// tier and role and does not appear here.

export type Tier20CandidateStatus = 'NOT_CONNECTED';
export type Tier20VerificationState = 'DOCS_VERIFIED' | 'UNVERIFIED';
export type Tier20HealthState = 'UNMEASURED';

export interface Tier20Candidate {
  id: string;
  name: string;
  provider: string;
  /** Candidate endpoint shape only — never fetched by this catalog. */
  endpoint: string;
  costClass: 'FREE_WITH_LIMITS';
  credentialState: 'NONE_REQUIRED';
  status: Tier20CandidateStatus;
  /** No LOAD has measured these candidates: never a zero count. */
  healthState: Tier20HealthState;
  verificationState: Tier20VerificationState;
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

export const TIER20_CANDIDATES: Tier20Candidate[] = [
  {
    id: 'poetrydb-title-lookup',
    name: 'PoetryDB — public-domain poem lookup by title',
    provider: 'PoetryDB (thundercomb)',
    endpoint: 'https://poetrydb.org/title/{title}/title,author,linecount',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://github.com/thundercomb/poetrydb',
    docsCheckedAt: '2026-12-16',
    docsNote:
      'Official PoetryDB README/API reference: path-shaped queries ' +
      '/<input field>/<search term>[/<output fields>] over author, title, lines and ' +
      'linecount, no key or signup. The candidate looks up one user-typed title and ' +
      'pins output fields to title,author,linecount — the full-text lines field and ' +
      'the /author and /title catalogue listings are never fetched by this seam, and ' +
      'a future parser carries poem text only if a later wave separately authorizes ' +
      'it, never assuming a returned poem is public domain beyond what the corpus ' +
      'states. Distinct from Open Library search, Internet Archive search, Openverse ' +
      'image search (Tier 19 candidate) and the museum collection searches.',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 20 hunt 2026-12-16: official docs checked only, no probe made.',
    discoveryLane: 'CULTURE',
    nextStep: NEXT_STEP,
  },
  {
    id: 'launch-library-upcoming',
    name: 'Launch Library 2 — upcoming launches (list mode)',
    provider: 'The Space Devs (Launch Library 2)',
    endpoint:
      'https://ll.thespacedevs.com/2.3.0/launches/upcoming/' +
      '?format=json&limit=5&mode=list',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://ll.thespacedevs.com/docs/',
    docsCheckedAt: '2026-12-16',
    docsNote:
      'Official Launch Library 2 API documentation: launches database with list / ' +
      'normal / detailed modes, limit controlling result count (max 100), JSON via ' +
      'format=json. The candidate pins limit=5 and mode=list on upcoming launches ' +
      'only — never the full database, never detailed mode — and a future parser ' +
      'carries launch window/status as recorded schedule facts, never a success ' +
      'prediction. Higher rates exist upstream for Patreon supporters; this seam ' +
      'never pays, registers, or sends a token, and a stored token would not count ' +
      'as CONNECTED. Distinct from ISS position, CelesTrak GP elements, JPL ' +
      'Horizons/close approaches (Tier 18 candidate) and NASA Exoplanet Archive ' +
      'TAP (Tier 19 candidate).',
    limitsNote:
      'Official docs state 15 non-authenticated requests/hour; higher rates are ' +
      'Patreon-gated upstream and never used by this seam.',
    priorEvidence:
      'Fresh Tier 20 hunt 2026-12-16: official docs checked only, no probe made.',
    discoveryLane: 'SPACE',
    nextStep: NEXT_STEP,
  },
  {
    id: 'semantic-scholar-paper-search',
    name: 'Semantic Scholar — paper relevance search (Graph API)',
    provider: 'Semantic Scholar (Allen Institute for AI)',
    endpoint:
      'https://api.semanticscholar.org/graph/v1/paper/search' +
      '?query={query}&limit=5&fields=title,year,externalIds',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://www.semanticscholar.org/product/api/tutorial',
    docsCheckedAt: '2026-12-16',
    docsNote:
      'Official Semantic Scholar API tutorial: Academic Graph API at ' +
      'api.semanticscholar.org/graph/v1, paper relevance search with query, fields ' +
      'and limit; users without API keys share one unauthenticated pool and may be ' +
      'throttled under heavy use, while an individual key starts at 1 request/second. ' +
      'The candidate caps limit at 5 and pins fields to title,year,externalIds; a ' +
      'future parser drops author identity and never reads citation counts as a ' +
      'quality or impact score. This seam never requests a key, and a stored key ' +
      'would not count as CONNECTED. Distinct from OpenAlex works search (Tier 19 ' +
      'candidate), Crossref, Europe PMC, DataCite, DOAJ and PubMed already wired, ' +
      'INSPIRE-HEP (Tier 18 candidate) and OpenCitations counts (Tier 17 candidate).',
    limitsNote:
      'Official docs state unauthenticated requests share a 1,000 requests/second ' +
      'pool across all unauthenticated users and may be throttled further; that ' +
      'shared pool is not this seam budget, never assumed available.',
    priorEvidence:
      'Fresh Tier 20 hunt 2026-12-16: official docs checked only, no probe made.',
    discoveryLane: 'SCHOLARLY',
    nextStep: NEXT_STEP,
  },
  {
    id: 'maven-central-artifact-search',
    name: 'Maven Central — artifact search by coordinates (Solr)',
    provider: 'Maven Central (Sonatype)',
    endpoint:
      'https://search.maven.org/solrsearch/select' +
      '?q=g:{groupId}+AND+a:{artifactId}&rows=5&wt=json',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://central.sonatype.com/search-api/',
    docsCheckedAt: '2026-12-16',
    docsNote:
      'Official Sonatype Central search API documentation: Solr-backed search at ' +
      'search.maven.org/solrsearch/select with field queries (g: groupId, a: ' +
      'artifactId), rows and wt=json, no key or account for search; publishing is ' +
      'authenticated upstream and this seam never authenticates. The candidate ' +
      'queries one user-typed group/artifact pair with rows=5 — never a bare ' +
      'fuzzy catalogue pull — and a future parser drops maintainer identity and ' +
      'carries version data only as reported, never a safety verdict. Recorded ' +
      'browser risk: CORS is UNMEASURED until the future probe and is reported ' +
      'absent; if no CORS header answers, this stays unwired rather than claimed. ' +
      'Distinct from npm downloads and GitHub repository search already wired, ' +
      'PyPI metadata (Tier 17 candidate), RubyGems metadata (Tier 18 candidate) ' +
      'and crates.io metadata (Tier 19 candidate).',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 20 hunt 2026-12-16: official docs checked only, no probe made.',
    discoveryLane: 'DEV',
    nextStep: NEXT_STEP,
  },
  {
    id: 'nominatim-place-search',
    name: 'Nominatim — OpenStreetMap place search (policy-bound)',
    provider: 'OpenStreetMap Foundation (Nominatim)',
    endpoint:
      'https://nominatim.openstreetmap.org/search' +
      '?q={query}&format=jsonv2&limit=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://operations.osmfoundation.org/policies/nominatim/',
    docsCheckedAt: '2026-12-16',
    docsNote:
      'Official Nominatim usage policy (operations.osmfoundation.org): the public ' +
      'server is free with no key, under strict conditions — absolute maximum 1 ' +
      'request/second for the whole application, valid HTTP Referer or User-Agent ' +
      'identifying the application, attribution displayed, results cached, ' +
      'autocomplete and systematic/bulk queries strictly forbidden. The candidate ' +
      'is one user-submitted query with limit=5, never search-as-you-type, never ' +
      'reverse-grid or list harvesting, and sends no device location, home address ' +
      'or any PII beyond the user-typed query itself. A future wiring wave must ' +
      'prove the fetch-on-demand panel can honour the 1/second whole-app cap and ' +
      'attribution, or this seam stays unwired rather than policy-breached. ' +
      'Distinct from Open-Meteo geocoding and Zippopotam already wired, Photon ' +
      'place search (Tier 18 candidate), REST Countries (Tier 19 candidate) and ' +
      'the keyed LocationIQ seam.',
    limitsNote:
      'Official usage policy states an absolute maximum of 1 request per second ' +
      'per application, no autocomplete, no systematic queries.',
    priorEvidence:
      'Fresh Tier 20 hunt 2026-12-16: official policy checked only, no probe made.',
    discoveryLane: 'GEO',
    nextStep: NEXT_STEP,
  },
  {
    id: 'datausa-population-cube',
    name: 'DataUSA — ACS population cube, nation latest year',
    provider: 'DataUSA (MIT Media Lab / Deloitte, Tesseract)',
    endpoint:
      'https://api.datausa.io/tesseract/data.jsonrecords' +
      '?cube=acs_yg_total_population_1&drilldowns=Nation,Year' +
      '&measures=Population&time=year.latest',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://datausa.io/about/api',
    docsCheckedAt: '2026-12-16',
    docsNote:
      'Official DataUSA API documentation: Tesseract data endpoint ' +
      'api.datausa.io/tesseract/data.{format} queries named cubes with drilldowns, ' +
      'measures and filters as JSON records, no key. The candidate pins exactly one ' +
      'cube (acs_yg_total_population_1), Nation+Year drilldowns, the Population ' +
      'measure and time=year.latest — the Year drilldown is mandatory shape, ' +
      'because omitting time can sum a measure across every year in the cube; ' +
      'whole-cube and multi-measure pulls are never fetched. Values are carried ' +
      'with cube, geography and year as published (ACS estimates, not a live ' +
      'count), never an MTI6 valuation, and nothing here prepares or executes a ' +
      'transaction; execution stays DISABLED. Distinct from ECB reference rates ' +
      'and World Bank GDP already wired, DBnomics series (Tier 19 candidate), ' +
      'Bank of Canada Valet (Tier 18 candidate), BIS policy rates (Tier 17 ' +
      'candidate) and OECD SDMX (Tier 16 candidate).',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 20 hunt 2026-12-16: official docs checked only, no probe made.',
    discoveryLane: 'MACRO',
    nextStep: NEXT_STEP,
  },
];

/** Candidate count ONLY — derived, never added to panel counts. */
export const TIER20_CANDIDATE_COUNT = TIER20_CANDIDATES.length;
