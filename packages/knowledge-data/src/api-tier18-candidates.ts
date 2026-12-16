// API Tier 18 CANDIDATES — hunt catalog only (Wave 6, 2026-12-15).
//
// SEPARATE surface, by design, following the Tier 15/16/17
// pattern: this file is NOT part of api-tier-metadata.ts, NOT
// in API_TIER_PROVIDERS, and NOT in API_TIER_KEYLESS_COUNT or
// KEYED_SEAMS. Those counts are DERIVED in api-tier-metadata.ts
// (reduce over tiers / KEYED_SEAMS.length) and are never
// re-asserted as literals here. The Tier 15, Tier 16 and
// Tier 17 candidate catalogs are likewise separate and
// uncounted; Tier 18 candidates are disjoint from the keyless
// providers, the keyed seams, and the Tier 15/16/17 candidates
// (pinned by checker).
//
// Nothing here is wired: no fetcher, no parser, no panel leg,
// no LIVE claim, health UNMEASURED. Every candidate is
// NOT_CONNECTED until a future authorized wave live-probes it
// keyless, writes a governed fetcher + parser, mounts it
// fetch-on-demand, and only then moves it into the tier
// registry with counts updated honestly in the same commit.
//
// Selection: free-first, no-key public APIs fitting the
// existing panel taxonomy (discoveryLane values already in
// use: CULTURE / SPACE / SCHOLARLY / DEV / GEO / MACRO),
// official public docs checked 2026-12-15 (docsUrl per
// candidate). No signups, no keys, no accounts, no live probe
// calls were made for this catalog. KEY STORED is not
// CONNECTED: even where a provider also offers keyed write
// operations upstream (RubyGems), a stored key would never
// count as a connection — these seams stay NONE_REQUIRED and
// NOT_CONNECTED regardless, and no key is ever requested.
// Limits are UNKNOWN unless the official docs state a number;
// UNKNOWN is never read as unlimited. Earlier-wave exclusions
// were not re-carried (Library of Congress and arXiv no-CORS /
// blocked probes, Gutendex failures, Frankfurter already wired
// outside the tiers). DeepSeek is excluded from every provider
// tier and role and does not appear here.

export type Tier18CandidateStatus = 'NOT_CONNECTED';
export type Tier18VerificationState = 'DOCS_VERIFIED' | 'UNVERIFIED';
export type Tier18HealthState = 'UNMEASURED';

export interface Tier18Candidate {
  id: string;
  name: string;
  provider: string;
  /** Candidate endpoint shape only — never fetched by this catalog. */
  endpoint: string;
  costClass: 'FREE_WITH_LIMITS';
  credentialState: 'NONE_REQUIRED';
  status: Tier18CandidateStatus;
  /** No LOAD has measured these candidates: never a zero count. */
  healthState: Tier18HealthState;
  verificationState: Tier18VerificationState;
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

export const TIER18_CANDIDATES: Tier18Candidate[] = [
  {
    id: 'wikimedia-commons-file-search',
    name: 'Wikimedia Commons — freely licensed file search (MediaWiki Action API)',
    provider: 'Wikimedia Commons (commons.wikimedia.org)',
    endpoint:
      'https://commons.wikimedia.org/w/api.php?action=query&generator=search' +
      '&gsrsearch={query}&gsrnamespace=6&gsrlimit=5&prop=imageinfo' +
      '&iiprop=url|size|mime|extmetadata&format=json&formatversion=2&origin=*',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://www.mediawiki.org/wiki/API%3aCross-site_requests',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official MediaWiki API documentation: unauthenticated cross-site requests may be made ' +
      'from any origin by setting the origin request parameter to *, processed as logged out ' +
      'with no credentials; the documented example reads image names from Wikimedia Commons. ' +
      'The candidate pins namespace 6 (File) and gsrlimit 5, and a future parser must carry ' +
      'the extmetadata licence fields with every file and drop artist identity detail beyond ' +
      'the licence/attribution string the source requires — a Commons file is never assumed ' +
      'public domain. Distinct from Wikimedia pageviews and Wikidata entity search already ' +
      'wired, and from the museum collection searches (Cleveland wired; Met, V&A and Art ' +
      'Institute candidates).',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 18 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'CULTURE',
    nextStep: NEXT_STEP,
  },
  {
    id: 'jpl-horizons-ephemeris',
    name: 'JPL Horizons — observer ephemeris for one target body (API v1.3)',
    provider: 'NASA/JPL Solar System Dynamics Horizons system',
    endpoint:
      "https://ssd.jpl.nasa.gov/api/horizons.api?format=json&COMMAND='{targetId}'" +
      "&OBJ_DATA='YES'&MAKE_EPHEM='YES'&EPHEM_TYPE='OBSERVER'&CENTER='500@399'" +
      "&START_TIME='{startDate}'&STOP_TIME='{stopDate}'&STEP_SIZE='1 d'&QUANTITIES='1,9'",
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://ssd-api.jpl.nasa.gov/doc/horizons.html',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official Horizons API documentation (version 1.3, 2025 June): GET access to the ' +
      'Horizons system with settings as URL parameters, format json or text, COMMAND target ' +
      'selection, and no output unless MAKE_EPHEM and/or OBJ_DATA is YES; the optional ' +
      'EMAIL_ADDR parameter is never sent (no PII leaves MTI6). A future fetcher queries one ' +
      'numeric target, a short date window and a capped step only, parses the text table ' +
      'inside the JSON result without presenting computed ephemeris values as observed ' +
      'positions, and treats an ambiguous-name response as NO_DATA, never a guess. Browser ' +
      'CORS is UNMEASURED until the future probe; if no CORS header answers, this stays ' +
      'unwired rather than claimed. Distinct from JPL close approaches (Tier 16 candidate), ' +
      'CelesTrak GP elements (Tier 17 candidate) and the wired ISS position leg.',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 18 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'SPACE',
    nextStep: NEXT_STEP,
  },
  {
    id: 'inspirehep-literature-search',
    name: 'INSPIRE-HEP — high-energy physics literature search (REST API)',
    provider: 'INSPIRE-HEP (CERN / DESY / Fermilab / SLAC)',
    endpoint:
      'https://inspirehep.net/api/literature?q={query}&size=5' +
      '&fields=titles,arxiv_eprints,earliest_date,dois',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://github.com/inspirehep/rest-api-doc/blob/HEAD/README.md',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official INSPIRE REST API documentation: the API is RESTful, returns JSON by ' +
      'default, currently allows only read-only GET operations, and literature search is ' +
      'the website path prefixed with /api/. The candidate caps size at 5 and pins a ' +
      'narrow fields list; a future parser drops author identity and any email fields ' +
      '(downloading email addresses is not permitted under the INSPIRE terms) and never ' +
      'reads citation counts as a quality or impact score. Distinct from Crossref, Europe ' +
      'PMC, DataCite, DOAJ and PubMed already wired, and from OpenCitations counts ' +
      '(Tier 17 candidate); arXiv itself stays excluded from earlier no-CORS probes and ' +
      'is not re-carried here.',
    limitsNote:
      'Official docs state rate limits per IP address: 15 requests in a 5s window.',
    priorEvidence:
      'Fresh Tier 18 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'SCHOLARLY',
    nextStep: NEXT_STEP,
  },
  {
    id: 'rubygems-gem-metadata',
    name: 'RubyGems.org — gem metadata by name (API v1)',
    provider: 'RubyGems.org API',
    endpoint: 'https://rubygems.org/api/v1/gems/{gem}.json',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://guides.rubygems.org/rubygems-org-api/',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official RubyGems guides: GET /api/v1/gems/[GEM NAME].json returns basic ' +
      'information about the given gem, shown unauthenticated; only some API calls ' +
      'require an Authorization header (pushing gems, listing owned gems, owner ' +
      'changes) and this seam never authenticates or requests a key — KEY STORED would ' +
      'not count as CONNECTED. A future parser drops author/owner identity fields and ' +
      'carries version and download counts only as reported, never a safety or quality ' +
      'verdict. Distinct from npm downloads and GitHub repository search already wired ' +
      'and from PyPI project metadata (Tier 17 candidate).',
    limitsNote:
      'Official rate-limit guide states a general guideline of 10 requests per second ' +
      'for the API and website, per client IP.',
    priorEvidence:
      'Fresh Tier 18 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'DEV',
    nextStep: NEXT_STEP,
  },
  {
    id: 'photon-place-search',
    name: 'Photon — OpenStreetMap place search (komoot public instance)',
    provider: 'Photon geocoder (komoot, OpenStreetMap data)',
    endpoint: 'https://photon.komoot.io/api/?q={query}&limit=5&lang=en',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://github.com/komoot/photon',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official Photon project documentation: Photon is an open-source geocoder built ' +
      'for OpenStreetMap data, started by komoot, which provides the public demo server ' +
      'at photon.komoot.io; the API may be used while requests stay within a reasonable ' +
      'limit, extensive usage will be throttled or banned, and availability is not ' +
      'guaranteed. The candidate caps limit at 5 and sends only a user-typed place ' +
      'query — never device location, a home address or any PII — and a future parser ' +
      'carries OpenStreetMap attribution (ODbL) with results and reads GeoJSON ' +
      'coordinates in [longitude, latitude] order. Distinct from Open-Meteo geocoding ' +
      'and Zippopotam already wired and from the keyed LocationIQ seam; a stored ' +
      'LocationIQ key never counts as this seam being connected.',
    limitsNote:
      'Exact numeric limit UNKNOWN from official docs checked (reasonable-use / ' +
      'throttling stated); never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 18 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'GEO',
    nextStep: NEXT_STEP,
  },
  {
    id: 'bank-of-canada-valet-observations',
    name: 'Bank of Canada Valet — observations for one series (JSON)',
    provider: 'Bank of Canada Valet API',
    endpoint:
      'https://www.bankofcanada.ca/valet/observations/{series}/json?recent=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://www.bankofcanada.ca/valet/static/swagger/api-en.yml',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official Bank of Canada Valet API (OpenAPI specification published by the Bank): ' +
      'observations for named series in JSON/CSV/XML with recent or date-range ' +
      'parameters, no registration or key documented. The candidate queries one series ' +
      'with recent capped at 5 only — the full series/group list endpoints are ' +
      'unbounded catalogues and are never fetched. Values are carried with observation ' +
      'date and series unit as published (exchange-rate series are daily indicative ' +
      'averages, never a trading quote or an MTI6 valuation), and nothing here prepares ' +
      'or executes a transaction; execution stays DISABLED. Distinct from ECB reference ' +
      'rates already wired, BIS policy rates (Tier 17 candidate), OECD SDMX (Tier 16 ' +
      'candidate), World Bank GDP and Eurostat unemployment.',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Fresh Tier 18 hunt 2026-12-15: official docs checked only, no probe made.',
    discoveryLane: 'MACRO',
    nextStep: NEXT_STEP,
  },
];

/** Candidate count ONLY — derived, never added to panel counts. */
export const TIER18_CANDIDATE_COUNT = TIER18_CANDIDATES.length;
