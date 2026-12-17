/* MTI6 Data Families Expansion — the data lane Daniel gave plain
 * go-ahead to finish 2026-12-16 20:47 EST.
 *
 * universal-network-expansion already records 27 data families
 * (crypto prices, weather, maps, news, ...). This module expands
 * BEYOND those: one seam per additional data family MTI6 may one
 * day read, each with free-first candidate sources.
 *
 * Hard rules, every seam, no exceptions:
 *  - status NOT_CONNECTED, health UNMEASURED, verification
 *    UNVERIFIED, execution DISABLED. A candidate existing, a free
 *    tier existing, or an account existing is NOT a connection.
 *  - costUsd 0 and freeFirst true: free/keyless/open-data sources
 *    only. Paid tiers need Daniel's specific yes (money gate);
 *    never auto-upgrade, never add a card.
 *  - Licence is UNVERIFIED until checked per source: free access
 *    != commercial-use rights, and MTI6 has earning surfaces, so
 *    commercialUseAllowed stays null (UNKNOWN, not assumed).
 *  - Quota is UNKNOWN (null), never treated as unlimited.
 *  - Sensitive families (health, precise location, social graph,
 *    identity-adjacent) are OWNER_ONLY_EXPLICIT; STAR/bots never
 *    activate them silently and never collect personal data.
 *  - Observation only: no seam here can trade, send, post, upload,
 *    sign, or move anything. Execution-class capabilities are
 *    refused by construction in the validator.
 *  - No key, token, account number, or personal record is recorded
 *    here. DeepSeek is excluded everywhere.
 */

export type DataFamilyCategory =
  | 'earth-space'        // astronomy, ocean, climate, geology, energy
  | 'markets-observation'// commodities, fees, NFT metadata, retail prices
  | 'human-society'      // jobs, education, health-public, civic, food
  | 'media-knowledge'    // sports, entertainment, language, search, patents
  | 'infrastructure';    // logistics, IoT sensors, web status, archives

export interface DataFamilyExpansionSeam {
  id: string;
  family: string;
  category: DataFamilyCategory;
  /** Free-first candidate sources; none connected, none verified. */
  candidates: string[];
  /** Read-only capabilities this family would serve. */
  readCapabilities: string[];
  status: 'NOT_CONNECTED';
  healthState: 'UNMEASURED';
  verificationState: 'UNVERIFIED';
  execution: 'DISABLED';
  costUsd: 0;
  freeFirst: true;
  /** null = licence UNVERIFIED for commercial/earning use. */
  commercialUseAllowed: null;
  /** null = quota UNKNOWN, never unlimited. */
  quotaRemaining: null;
  sensitive: boolean;
  activation: 'OWNER_ONLY_EXPLICIT' | 'OWNER_CONFIGURED';
  licenceNote: string;
  ownerStep: string;
  boundary: string;
}

const LIC = 'Licence UNVERIFIED: check terms/quota/attribution per source before activation; free access != commercial-use rights in MTI6 earning context.';
const OBS = 'Observation only: read and label, never act, post, upload, or transact from this seam.';

type Row = [string, string, DataFamilyCategory, string[], string[],
  boolean, string, string];
const S = (r: Row): DataFamilyExpansionSeam => ({
  id: r[0], family: r[1], category: r[2], candidates: r[3],
  readCapabilities: r[4], status: 'NOT_CONNECTED',
  healthState: 'UNMEASURED', verificationState: 'UNVERIFIED',
  execution: 'DISABLED', costUsd: 0, freeFirst: true,
  commercialUseAllowed: null, quotaRemaining: null,
  sensitive: r[5],
  activation: r[5] ? 'OWNER_ONLY_EXPLICIT' : 'OWNER_CONFIGURED',
  licenceNote: LIC, ownerStep: r[6], boundary: r[7],
});

export const DATA_FAMILY_EXPANSION_SEAMS: DataFamilyExpansionSeam[] = [
  /* --- Earth & space --- */
  S(['datax.astronomy-space', 'Astronomy / space weather / launches',
    'earth-space', ['NASA open APIs', 'NOAA SWPC', 'launch-library style feeds'],
    ['space-weather-read', 'launch-schedule-read', 'near-earth-object-read'],
    false, 'Daniel approves free NASA key signup if a key is needed; key dashboard-to-Netlify only.',
    `${OBS} Forecasts labelled forecast, never as measured fact.`]),
  S(['datax.ocean-tides', 'Ocean / tides / currents',
    'earth-space', ['NOAA tides & currents', 'Copernicus Marine open data'],
    ['tide-read', 'current-read', 'sea-level-read'],
    false, 'Daniel approves source pick; keyless/public legs first.',
    `${OBS} Station coverage labelled; no station = NO_DATA, never interpolated as fact.`]),
  S(['datax.climate-history', 'Climate history / reanalysis',
    'earth-space', ['NOAA climate data', 'Copernicus ERA5 (account-gated)'],
    ['climate-history-read', 'anomaly-read'],
    false, 'Daniel approves any account-gated source before signup.',
    `${OBS} Historical/reanalysis labelled with period; never presented as live weather.`]),
  S(['datax.hydrology-rivers', 'Hydrology / river gauges / floods',
    'earth-space', ['USGS water services', 'national flood feeds'],
    ['river-gauge-read', 'flood-status-read'],
    false, 'Daniel approves source pick; public gauge legs first.',
    `${OBS} Flood alerts are advisory display only; official warnings stay with authorities.`]),
  S(['datax.geology-minerals', 'Geology / minerals / mining regions',
    'earth-space', ['USGS mineral resources', 'open geological surveys'],
    ['mineral-region-read', 'geology-read'],
    false, 'Daniel approves source pick.',
    `${OBS} Regional data only; no claim about any specific property or claim.`]),
  S(['datax.energy-grid', 'Energy grid / generation mix / outages',
    'earth-space', ['EIA open data', 'grid operator public feeds', 'outage maps (public)'],
    ['generation-mix-read', 'grid-status-read', 'outage-area-read'],
    false, 'Daniel approves free EIA key signup if needed; key dashboard-to-Netlify only.',
    `${OBS} Outage data is area-level public data; Daniel's own service status stays in his carrier account, not here.`]),
  S(['datax.agriculture-crops', 'Agriculture / crops / soil',
    'earth-space', ['USDA open data', 'FAO open data', 'soil survey open data'],
    ['crop-condition-read', 'soil-read', 'commodity-report-read'],
    false, 'Daniel approves source pick.',
    `${OBS} Reports labelled by release date; estimates never shown as measured yields.`]),
  S(['datax.wildlife-biodiversity', 'Wildlife / biodiversity observations',
    'earth-space', ['GBIF', 'iNaturalist open data'],
    ['species-observation-read', 'biodiversity-read'],
    true, 'Daniel rules before any location-bearing observation feed is enabled.',
    `${OBS} Precise locations of sensitive species/people are never collected or shown.`]),

  /* --- Markets observation (never execution) --- */
  S(['datax.commodities', 'Commodities (metals/energy/agri) observation',
    'markets-observation', ['FRED commodity series', 'EIA prices', 'free metals quotes'],
    ['commodity-price-read', 'commodity-history-read'],
    false, 'Daniel approves free key signup if a source needs one.',
    `${OBS} Prices are observation; no order, contract, or position is ever placed.`]),
  S(['datax.mempool-fees', 'Mempool / network fees observation',
    'markets-observation', ['mempool.space public API', 'chain fee estimators (public)'],
    ['mempool-read', 'fee-estimate-read'],
    false, 'Daniel approves source pick; keyless legs first.',
    `${OBS} Fee estimates labelled estimate; nothing is broadcast or signed.`]),
  S(['datax.nft-metadata', 'NFT / token metadata observation',
    'markets-observation', ['OpenSea public metadata', 'chain indexers (public)'],
    ['nft-metadata-read', 'collection-stats-read'],
    false, 'Daniel approves any free key signup; observation scope only.',
    `${OBS} Floor/stats labelled source + time; no buy/list/transfer capability exists.`]),
  S(['datax.validator-staking', 'Validator / staking network observation',
    'markets-observation', ['beacon-chain public APIs', 'validator registries (public)'],
    ['validator-status-read', 'staking-network-read'],
    false, 'Daniel approves source pick.',
    `${OBS} Network stats only; Daniel's own staking (none recorded) is never assumed; no delegation action.`]),
  S(['datax.bridge-status', 'Bridge / cross-chain status observation',
    'markets-observation', ['bridge public status pages', 'LI.FI/Relay quote seams (existing)'],
    ['bridge-status-read', 'route-quote-read'],
    false, 'Daniel approves source pick; quotes stay in existing quote seams.',
    `${OBS} Status/quotes only; bridging itself is execution and stays DISABLED.`]),
  S(['datax.retail-prices', 'Retail / product price observation',
    'markets-observation', ['open price datasets', 'store public catalogues (terms-checked)'],
    ['product-price-read', 'price-history-read'],
    false, 'Daniel approves each store/source and its terms before any read.',
    `${OBS} No purchase, cart, or checkout action; prices labelled with source + time, stale labelled stale.`]),
  S(['datax.real-estate-public', 'Real estate public records observation',
    'markets-observation', ['county open records', 'Census housing data'],
    ['housing-stats-read', 'public-record-read'],
    true, 'Daniel rules before any address-level public-record feed is enabled.',
    `${OBS} Aggregate stats first; no person's address, ownership, or finances are collected.`]),

  /* --- Human society --- */
  S(['datax.jobs-labor', 'Jobs / labor market observation',
    'human-society', ['BLS open data', 'USAJobs public API', 'open job feeds (terms-checked)'],
    ['labor-stats-read', 'job-listing-read'],
    false, 'Daniel approves source pick; listings read-only.',
    `${OBS} No application is ever submitted by bots; listings are for Daniel to act on himself.`]),
  S(['datax.education', 'Education / courses / schools data',
    'human-society', ['College Scorecard open data', 'open course catalogues'],
    ['school-stats-read', 'course-catalogue-read'],
    false, 'Daniel approves source pick.',
    `${OBS} No enrollment, no student record; public aggregate data only.`]),
  S(['datax.health-public', 'Public health statistics (aggregate only)',
    'human-society', ['CDC open data', 'WHO open data'],
    ['public-health-stats-read'],
    true, 'Daniel rules explicitly before this family is ever enabled.',
    `${OBS} Aggregate public statistics only; Daniel's personal health data is never collected, inferred, or stored here.`]),
  S(['datax.civic-elections', 'Civic / elections / representatives',
    'human-society', ['official election open data', 'representative lookup (public)'],
    ['election-info-read', 'representative-read'],
    true, 'Daniel rules before any address-based lookup is enabled.',
    `${OBS} Official sources labelled; no voter record, no political profiling, no registration action by bots.`]),
  S(['datax.food-nutrition', 'Food / nutrition / recalls',
    'human-society', ['USDA FoodData Central', 'FDA recall feeds', 'Open Food Facts'],
    ['nutrition-read', 'food-recall-read'],
    false, 'Daniel approves free key signup if needed.',
    `${OBS} Recall display is advisory; official notices stay authoritative. No dietary/medical advice generated from this seam.`]),
  S(['datax.demographics', 'Demographics / population',
    'human-society', ['Census API', 'World Bank open data'],
    ['population-read', 'demographic-stats-read'],
    false, 'Daniel approves source pick; keyless legs first.',
    `${OBS} Aggregate statistics with vintage year labelled; never individual-level data.`]),

  /* --- Media & knowledge --- */
  S(['datax.sports', 'Sports scores / schedules observation',
    'media-knowledge', ['open sports data feeds', 'league public schedules (terms-checked)'],
    ['score-read', 'schedule-read'],
    false, 'Daniel approves source pick and its terms.',
    `${OBS} Scores labelled live/final/delayed honestly; no betting capability or odds-as-advice.`]),
  S(['datax.entertainment-metadata', 'Entertainment metadata (film/music/books)',
    'media-knowledge', ['Open Library', 'MusicBrainz', 'TMDB (free key, terms-checked)'],
    ['media-metadata-read', 'catalogue-search-read'],
    false, 'Daniel approves any free key signup; key dashboard-to-Netlify only.',
    `${OBS} Metadata only; no streaming, downloading, or account action.`]),
  S(['datax.language-translation', 'Language / translation / dictionary',
    'media-knowledge', ['LibreTranslate (self-host candidate)', 'Wiktionary open data'],
    ['translate-read', 'dictionary-read'],
    false, 'Daniel approves source/hosting pick; local-first preferred.',
    `${OBS} Daniel's private text is never sent to a third-party translator without his explicit say-so per use.`]),
  S(['datax.web-search', 'Web search observation',
    'media-knowledge', ['SerpApi free seam (existing queue)', 'Brave Search candidate', 'SearXNG self-host candidate'],
    ['web-search-read'],
    true, 'Daniel approves provider and query scope; search queries can reveal intent.',
    `${OBS} Results labelled source + time; searching is not browsing/signing-in, which stays Browser-Manager gated.`]),
  S(['datax.social-public', 'Public social observation',
    'media-knowledge', ['public feeds (terms-checked)', 'RSS bridges'],
    ['public-post-read', 'trend-read'],
    true, 'Daniel rules explicitly before any social source is enabled.',
    `${OBS} Public content only, terms-checked; no posting, messaging, following, or profile collection by bots.`]),
  S(['datax.patents-legal', 'Patents / legal public records',
    'media-knowledge', ['USPTO open data', 'CourtListener open data'],
    ['patent-read', 'case-record-read'],
    false, 'Daniel approves source pick.',
    `${OBS} Public records display only; not legal advice, no filing action.`]),
  S(['datax.wikipedia-knowledge', 'Encyclopedic knowledge (open)',
    'media-knowledge', ['Wikipedia/Wikidata APIs', 'DBpedia'],
    ['knowledge-read', 'entity-read'],
    false, 'Daniel approves source pick; attribution preserved.',
    `${OBS} Open-knowledge reads keep attribution + revision time; never merged into canonical encyclopedia without review.`]),

  /* --- Infrastructure --- */
  S(['datax.logistics-shipping', 'Logistics / shipping / ports observation',
    'infrastructure', ['port authority public feeds', 'open freight statistics'],
    ['port-status-read', 'freight-stats-read'],
    false, 'Daniel approves source pick.',
    `${OBS} Aggregate/public status only; Daniel's own packages/accounts are never tracked here.`]),
  S(['datax.iot-sensors-public', 'Public IoT / sensor networks observation',
    'infrastructure', ['public sensor networks (air/noise/radiation, terms-checked)'],
    ['sensor-read'],
    true, 'Daniel rules before any sensor feed near his home is enabled.',
    `${OBS} Public sensors only; no sensor is installed, paired, or read from Daniel's devices by this seam.`]),
  S(['datax.web-status', 'Web / service status observation',
    'infrastructure', ['provider status pages (public)', 'Cloudflare Radar candidate'],
    ['service-status-read', 'internet-outage-read'],
    false, 'Daniel approves source pick.',
    `${OBS} Status labelled source + time; an outage claim needs a dated source, never invented.`]),
  S(['datax.archives-wayback', 'Web archives observation',
    'infrastructure', ['Internet Archive / Wayback CDX'],
    ['archive-snapshot-read'],
    false, 'Daniel approves source pick.',
    `${OBS} Snapshot reads labelled capture time; nothing is uploaded or saved to archives by bots.`]),
  S(['datax.time-calendars', 'Time / calendars / holidays',
    'infrastructure', ['NTP/time services', 'public holiday datasets'],
    ['time-read', 'holiday-read'],
    false, 'Daniel approves source pick; device clock stays primary.',
    `${OBS} Holiday data labelled country/region; no calendar account is read by this seam.`]),
  S(['datax.units-reference', 'Units / reference constants',
    'infrastructure', ['local reference tables', 'NIST open reference'],
    ['unit-convert-read', 'constant-read'],
    false, 'Local tables first; Daniel approves any external source.',
    `${OBS} Conversions labelled exact/approximate; reference data never silently changes canonical values.`]),
];

export const DATA_FAMILY_EXPANSION_COUNT = DATA_FAMILY_EXPANSION_SEAMS.length;

export function dataFamilyExpansionByCategory(): Record<DataFamilyCategory, number> {
  const out: Record<DataFamilyCategory, number> = {
    'earth-space': 0, 'markets-observation': 0, 'human-society': 0,
    'media-knowledge': 0, 'infrastructure': 0,
  };
  for (const s of DATA_FAMILY_EXPANSION_SEAMS) out[s.category] += 1;
  return out;
}

/** Existing 27 families (universal-network-expansion) + this expansion. */
export const DATA_FAMILY_TOTAL_WITH_EXISTING = 27 + DATA_FAMILY_EXPANSION_COUNT;

/* Anchored at capability start so read names like public-post-read
 * (reading public posts) are not mistaken for posting. */
const EXECUTION_CAPABILITY = /^(sign|broadcast|send|trade|swap|bridge-execute|withdraw|transfer|execute|post|upload|purchase|checkout|apply|enroll|delegate)(-|$)/i;

/** Activation is never automatic: checklist always starts with Daniel. */
export function dataFamilyActivationChecklist(id: string): string[] | null {
  const s = DATA_FAMILY_EXPANSION_SEAMS.find((x) => x.id === id);
  if (!s) return null;
  return [
    `Daniel rules: enable ${s.family} (${s.activation}).`,
    'Verify licence, quota, cost ($0), and terms for the chosen candidate; record commercial-use answer.',
    'Free signup/key only if needed, under Daniel-approved account; key dashboard-to-Netlify secret, never chat/code.',
    'Gateway seam + dated live test before any LIVE claim; until then NOT_CONNECTED/UNMEASURED.',
  ];
}

export function dataFamilyExpansionProblems(
  seams: DataFamilyExpansionSeam[] = DATA_FAMILY_EXPANSION_SEAMS,
): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const s of seams) {
    if (ids.has(s.id)) problems.push(`duplicate id: ${s.id}`);
    ids.add(s.id);
    if (!s.id.startsWith('datax.')) problems.push(`id must be datax.*: ${s.id}`);
    if (/deepseek/i.test(s.id + s.family + s.candidates.join(' '))) {
      problems.push(`excluded provider: ${s.id}`);
    }
    if (s.status !== 'NOT_CONNECTED' || s.healthState !== 'UNMEASURED'
      || s.verificationState !== 'UNVERIFIED' || s.execution !== 'DISABLED') {
      problems.push(`must stay NOT_CONNECTED/UNMEASURED/UNVERIFIED/DISABLED: ${s.id}`);
    }
    if (s.costUsd !== 0 || s.freeFirst !== true) {
      problems.push(`must stay $0 free-first: ${s.id}`);
    }
    if (s.commercialUseAllowed !== null || s.quotaRemaining !== null) {
      problems.push(`licence/quota must stay UNKNOWN (null) until verified: ${s.id}`);
    }
    if (s.sensitive && s.activation !== 'OWNER_ONLY_EXPLICIT') {
      problems.push(`sensitive family must be owner-only explicit: ${s.id}`);
    }
    if (!s.candidates.length || !s.readCapabilities.length
      || !s.licenceNote || !s.ownerStep || !s.boundary) {
      problems.push(`incomplete seam: ${s.id}`);
    }
    if (s.readCapabilities.some((c) => EXECUTION_CAPABILITY.test(c))) {
      problems.push(`execution capability in read list: ${s.id}`);
    }
  }
  return problems;
}
