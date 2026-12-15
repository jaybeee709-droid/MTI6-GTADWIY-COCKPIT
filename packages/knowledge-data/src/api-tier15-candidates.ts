// API Tier 15 CANDIDATES — hunt catalog only (2026-12-15).
//
// SEPARATE surface, by design: this file is NOT part of
// api-tier-metadata.ts, NOT in API_TIER_PROVIDERS, and NOT in
// API_TIER_KEYLESS_COUNT (84, Tiers 1-14 x 6) or KEYED_SEAMS
// (7). Nothing here is wired: no fetcher, no parser, no panel
// leg, no LIVE claim. Every candidate is NOT_CONNECTED until a
// future authorized wave live-probes it keyless, writes a
// governed fetcher + parser, mounts it fetch-on-demand, and
// only then moves it into the tier registry (84 -> 90 would be
// that wave's honest count change, never this catalog's).
//
// Selection: free-first, keyless, official/public docs checked
// 2026-12-15 (docsUrl per candidate). All six were documented
// clean reserves in earlier tier waves (probed keyless, not
// selected to keep those waves at six) — that prior probe
// evidence is recorded as history, not as a current LIVE state.
// Limits are UNKNOWN unless the official docs state a number;
// UNKNOWN is never read as unlimited. No signups, no keys, no
// keyed calls were made for this catalog. DeepSeek is excluded
// from every provider tier and role and does not appear here.

export type Tier15CandidateStatus = 'NOT_CONNECTED';
export type Tier15VerificationState = 'DOCS_VERIFIED' | 'UNVERIFIED';

export interface Tier15Candidate {
  id: string;
  name: string;
  provider: string;
  /** Candidate endpoint shape only — never fetched by this catalog. */
  endpoint: string;
  costClass: 'FREE_WITH_LIMITS';
  credentialState: 'NONE_REQUIRED';
  status: Tier15CandidateStatus;
  verificationState: Tier15VerificationState;
  /** Official public docs checked for this catalog. */
  docsUrl: string;
  docsCheckedAt: string;
  /** What the official docs actually state; limits UNKNOWN unless stated. */
  docsNote: string;
  limitsNote: string;
  /** Earlier-wave reserve/probe history — history, not LIVE. */
  priorEvidence: string;
  discoveryLane: string;
  /** What a future wiring wave must still do before any LIVE claim. */
  nextStep: string;
}

const NEXT_STEP =
  'Future authorized wave only: re-probe keyless with Origin header (429 = hard stop, no retry), ' +
  'write governed fetcher + parser dropping identity/score fields, mount fetch-on-demand in ApiTierPanel, ' +
  'then move metadata into api-tier-metadata.ts and update counts honestly. Until then NOT_CONNECTED / NO_DATA.';

export const TIER15_CANDIDATES: Tier15Candidate[] = [
  {
    id: 'met-museum-collection-search',
    name: 'Met Museum — Open Access collection search (v1.1)',
    provider: 'The Metropolitan Museum of Art Collection API',
    endpoint:
      'https://collectionapi.metmuseum.org/public/collection/v1.1/search?q={query}&limit={n} (object IDs only; per-object GET /public/collection/v1/objects/{objectID})',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://metmuseum.github.io/',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official docs: no registration or API key required; paginated v1.1 search (default 100, max 500 IDs); ' +
      'the old v1 search was retired 2026-10-01 and must not be used. Search returns object IDs only, so ' +
      'display needs bounded per-object fetches.',
    limitsNote: 'Official docs state: limit request rate to 80 requests per second.',
    priorEvidence:
      'Tier 11/12/13 documented reserve: v1.1 search answered 200 + CORS *, IDs only; not selected ' +
      '(museum search already wired via Cleveland Museum in Tier 10).',
    discoveryLane: 'RESEARCH',
    nextStep: NEXT_STEP,
  },
  {
    id: 'rxnorm-drug-name-lookup',
    name: 'RxNorm — drug name lookup (NLM RxNav REST)',
    provider: 'U.S. National Library of Medicine (RxNav / RxNorm API)',
    endpoint: 'https://rxnav.nlm.nih.gov/REST/rxcui.json?name={drugName}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://lhncbc.nlm.nih.gov/RxNav/APIs/index.html',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official NLM docs list the RxNorm API over HTTP with sample REST URLs and no key for normal use; ' +
      'an optional UMLS API key may raise the rate limit and unlock licensed-vocabulary functions — that ' +
      'key is never requested, placed, or used by MTI6. Catalogue/terminology metadata only, never a ' +
      'clinical, dosing, or interaction claim.',
    limitsNote:
      'Exact keyless limit UNKNOWN from the official docs page checked (docs say terms may limit ' +
      'requests per second); never assumed unlimited.',
    priorEvidence:
      'Tier 10/11/12/13 documented reserve: answered 200 + CORS *, ~37 KB nested concept groups for ' +
      'the drugs endpoint; the narrower rxcui name lookup is the candidate shape here.',
    discoveryLane: 'RESEARCH',
    nextStep: NEXT_STEP,
  },
  {
    id: 'usgs-water-instantaneous-values',
    name: 'USGS Water — instantaneous values by site',
    provider: 'U.S. Geological Survey Water Services (NWIS IV)',
    endpoint:
      'https://waterservices.usgs.gov/nwis/iv/?format=json&sites={siteId}&parameterCd=00060&period=P1D (explicit site ID only)',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://nwis.waterservices.usgs.gov/docs/instantaneous-values/_print/',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official USGS docs: REST service returning JSON/XML/RDB, CORS supported, URL format ' +
      'https://waterservices.usgs.gov/nwis/iv/?<arguments>; readings usually every 15 minutes, most ' +
      'recent data provisional. A WaterServices decommission/migration was reported for early 2027 — ' +
      're-check the successor service before any wiring; do not translate parameters blindly.',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; request the minimum data needed.',
    priorEvidence:
      'Tier 10 clean reserve; Tier 11 timeout, Tier 12 flaky across two probes, Tier 13 both probes ' +
      'clean (200 + CORS *, slow ~4-6s, site-ID driven); not selected.',
    discoveryLane: 'ENVIRONMENT',
    nextStep: NEXT_STEP,
  },
  {
    id: 'obis-marine-occurrences',
    name: 'OBIS — marine species occurrences',
    provider: 'Ocean Biodiversity Information System (IOC-UNESCO)',
    endpoint: 'https://api.obis.org/v3/occurrence?scientificname={scientificName}&size={n}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://www.obis.org/data/access/',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official OBIS access page lists the API (https://api.obis.org) for programmatic access to smaller ' +
      'subsets, checklists, and statistics in JSON, and warns against parallelizing large downloads; ' +
      'the official manual documents occurrence/taxon/dataset filtering. Keyless use rests on the ' +
      'earlier-wave reserve probe below, not on a no-key statement on the access page. Record-level ' +
      'licences and dataset provenance must be carried if ever wired; occurrence counts are catalogue ' +
      'records, never a population claim.',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Tier 13 documented reserve (probed clean, not selected to keep the wave at six).',
    discoveryLane: 'ENVIRONMENT',
    nextStep: NEXT_STEP,
  },
  {
    id: 'worms-marine-taxonomy',
    name: 'WoRMS — marine taxonomy lookup by name',
    provider: 'World Register of Marine Species (Flanders Marine Institute)',
    endpoint:
      'https://www.marinespecies.org/rest/AphiaRecordsByName/{scientificName}?like=false&marine_only=true',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://www.marinespecies.org/aphia.php?p=webservice',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official WoRMS webservice page offers RESTful (and SOAP) access for AphiaID lookup, spelling, ' +
      'authority, and classification, with SSL enforced on all webservice endpoints; it asks users not ' +
      'to harvest WoRMS completely via the webservice. Taxonomic status is WoRMS current editorial ' +
      'view as reported, never an MTI6 truth claim. Keyless use rests on the earlier-wave reserve ' +
      'probe below.',
    limitsNote: 'Exact limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Tier 13 documented reserve (probed clean, not selected to keep the wave at six).',
    discoveryLane: 'RESEARCH',
    nextStep: NEXT_STEP,
  },
  {
    id: 'blockstream-esplora-btc-tip',
    name: 'Blockstream Esplora — Bitcoin tip height (read-only)',
    provider: 'Blockstream Esplora public API (blockstream.info)',
    endpoint: 'https://blockstream.info/api/blocks/tip/height',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED',
    verificationState: 'DOCS_VERIFIED',
    docsUrl: 'https://raw.githubusercontent.com/blockstream/esplora/refs/heads/master/API.md',
    docsCheckedAt: '2026-12-15',
    docsNote:
      'Official Esplora API documentation (Blockstream/esplora repo) lists the blockstream.info public ' +
      'API base and GET /blocks/tip/height returning the height of the last block. Chain observation ' +
      'only: any broadcast/transaction-submission endpoints upstream are never used, and no account, ' +
      'address, or asset data is read by this candidate shape.',
    limitsNote: 'Exact public-API limit UNKNOWN from official docs checked; never assumed unlimited.',
    priorEvidence:
      'Tier 12 documented reserve: answered 200 + CORS *; not selected (mempool capability already ' +
      'wired via mempool.space fees in Tier 2).',
    discoveryLane: 'CHAIN_OBSERVATION',
    nextStep: NEXT_STEP,
  },
];

/** Candidate count ONLY — never added to the 84 keyless or 7 keyed counts. */
export const TIER15_CANDIDATE_COUNT = TIER15_CANDIDATES.length;
