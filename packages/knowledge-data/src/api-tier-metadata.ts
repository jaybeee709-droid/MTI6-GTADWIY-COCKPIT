// API tier provider metadata — SINGLE HOME shared web + mobile
// (mobile parity lane, Dec 15, 2026; census gap: mobile API-tier
// panel had no shared metadata home). Moved verbatim from
// src/live-data-tier1..14.ts, which now re-export these arrays;
// fetchers stay web-side. 84 keyless providers (Tiers 1-14 x 6)
// + 7 keyed seams (metadata below; key values never anywhere —
// env var NAMES only, owner places keys himself).
// PROVIDER UNIVERSES — documented seam (audit2 'x3+'): this
// file is the ONE home for governed keyless tier provider
// METADATA (84) + keyed seams (7). The other universes are
// different surfaces, never conflated or merged blindly:
// api-registry catalogs (assigned-principal registry book),
// federated-data (per-category route federation), resource-
// catalog (generated governance records), provider-adapters
// (map/imagery adapter contracts). Counts stay per-surface.
// Probe evidence per provider recorded at probe time; limits
// UNKNOWN where no rate-limit headers were shown, never assumed
// unlimited. DISCOVERED/probed != VERIFIED.

export type ApiTierCostClass = 'FREE_KEYLESS' | 'FREE_WITH_LIMITS';

export interface ApiTierProvider {
  id: string;
  name: string;
  provider: string;
  endpoint: string;
  costClass: ApiTierCostClass;
  credentialState: 'NONE_REQUIRED';
  /** Live-probe date (build environment, keyless). */
  probedAt: string;
  /** What the probe actually showed — status, CORS, limits. */
  probeResult: string;
  ttlMs: number;
  /** Bot discovery lane this provider feeds (review only). */
  discoveryLane?: string;
}

export const TIER1_PROVIDERS: ApiTierProvider[] = [
  {
    id: 'beefy-apy-tvl',
    name: 'Beefy Finance APY + TVL API',
    provider: 'Beefy',
    endpoint: 'https://api.beefy.finance/apy · https://api.beefy.finance/tvl',
    costClass: 'FREE_KEYLESS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200 both, CORS *, ~247 KB /apy + ~237 KB /tvl, no rate-limit headers (limit UNKNOWN). /vaults also 200 but 4.2 MB — not fetched. APY map contains nulls and garbage extremes (up to ~1e218); parser sanity-filters and counts exclusions.',
    ttlMs: 30 * 60_000,
  },
  {
    id: 'open-meteo-air-quality',
    name: 'Open-Meteo Air Quality API (CAMS)',
    provider: 'Open-Meteo (data: Copernicus CAMS)',
    endpoint: 'https://air-quality-api.open-meteo.com/v1/air-quality',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, rate-limit headers present (600 per 60s window at probe). Free tier is non-commercial with attribution; exact quota beyond the probe headers is not claimed.',
    ttlMs: 30 * 60_000,
  },
  {
    id: 'open-meteo-marine',
    name: 'Open-Meteo Marine API',
    provider: 'Open-Meteo',
    endpoint: 'https://marine-api.open-meteo.com/v1/marine',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, rate-limit headers present (600 per 60s window at probe). Inland points still answer with modelled values — the grid point returned is carried in the value.',
    ttlMs: 30 * 60_000,
  },
  {
    id: 'open-meteo-flood',
    name: 'Open-Meteo Flood API (GloFAS)',
    provider: 'Open-Meteo (data: Copernicus GloFAS)',
    endpoint: 'https://flood-api.open-meteo.com/v1/flood',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, rate-limit headers present (600 per 60s window at probe). River discharge is a modelled forecast (GloFAS), not a gauge measurement.',
    ttlMs: 3 * 60 * 60_000,
  },
  {
    id: 'nasa-eonet',
    name: 'NASA EONET — Earth Observatory Natural Event Tracker (API v3)',
    provider: 'NASA (Earth Observatory)',
    endpoint: 'https://eonet.gsfc.nasa.gov/api/v3/events',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200 keyless, CORS *, X-RateLimit-Limit: 60 at probe (window not stated in headers). Catalog records FREE_KEYLESS; the observed limit makes FREE_WITH_LIMITS the exact class here.',
    ttlMs: 30 * 60_000,
  },
  {
    id: 'blockchair-stats',
    name: 'Blockchair Public API — chain stats',
    provider: 'Blockchair',
    endpoint: 'https://api.blockchair.com/{chain}/stats',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200 keyless for bitcoin and ethereum stats, CORS *, no rate-limit headers at probe (keyless tier is rate-limited by Blockchair policy; exact limit UNKNOWN from probe). Read-only observation; no broadcast capability is exposed.',
    ttlMs: 5 * 60_000,
  },
];

export const TIER2_PROVIDERS: ApiTierProvider[] = [
  {
    id: 'noaa-swpc-kp',
    name: 'NOAA Space Weather Prediction Center — Planetary K-index',
    provider: 'NOAA SWPC',
    endpoint: 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json',
    costClass: 'FREE_KEYLESS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, ~4.6 KB array of 3-hourly Kp entries, no rate-limit headers (limit UNKNOWN).',
    ttlMs: 30 * 60_000,
  },
  {
    id: 'open-meteo-geocoding',
    name: 'Open-Meteo Geocoding API',
    provider: 'Open-Meteo (data: GeoNames)',
    endpoint: 'https://geocoding-api.open-meteo.com/v1/search',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS * with Origin header. Free tier is non-commercial with attribution; exact quota beyond the Open-Meteo family probe headers is not claimed.',
    ttlMs: 24 * 60 * 60_000,
  },
  {
    id: 'open-meteo-elevation',
    name: 'Open-Meteo Elevation API',
    provider: 'Open-Meteo',
    endpoint: 'https://api.open-meteo.com/v1/elevation',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, rate-limit headers present (600 per 60s window at probe). Elevation is from a digital elevation model, not a survey.',
    ttlMs: 24 * 60 * 60_000,
  },
  {
    id: 'mempool-fees',
    name: 'mempool.space — recommended Bitcoin fees',
    provider: 'mempool.space',
    endpoint: 'https://mempool.space/api/v1/fees/recommended',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, 74-byte payload, no rate-limit headers at probe (public read API is rate-limited by policy; exact limit UNKNOWN from probe). Read-only; no broadcast capability is exposed.',
    ttlMs: 2 * 60_000,
  },
  {
    id: 'blockscout-eth-stats',
    name: 'Blockscout — Ethereum chain stats',
    provider: 'Blockscout',
    endpoint: 'https://eth.blockscout.com/api/v2/stats',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, x-ratelimit-limit: 10 at probe (window as reported by provider). coin_price in the payload is deliberately not parsed — prices belong to the governed price chain.',
    ttlMs: 5 * 60_000,
  },
  {
    id: 'treasury-debt-to-penny',
    name: 'US Treasury FiscalData — Debt to the Penny',
    provider: 'US Department of the Treasury (FiscalData)',
    endpoint:
      'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny',
    costClass: 'FREE_KEYLESS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers (limit UNKNOWN). Amounts arrive as decimal strings and are kept raw — float conversion would lose cents at this magnitude.',
    ttlMs: 6 * 60 * 60_000,
  },
];

export const TIER3_PROVIDERS: ApiTierProvider[] = [
  {
    id: 'bls-cpi-unemployment',
    name: 'US Bureau of Labor Statistics — CPI + unemployment (public API v2)',
    provider: 'US Bureau of Labor Statistics',
    endpoint: 'https://api.bls.gov/publicAPI/v2/timeseries/data/{series}?latest=true',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe. Unregistered BLS tier is query-limited by policy; exact limit UNKNOWN from probe. CPI series CUSR0000SA0 and unemployment LNS14000000 both answered with latest values.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'worldbank-gdp',
    name: 'World Bank — GDP (current US$) indicator NY.GDP.MKTP.CD',
    provider: 'World Bank',
    endpoint: 'https://api.worldbank.org/v2/country/{ISO3}/indicator/NY.GDP.MKTP.CD',
    costClass: 'FREE_KEYLESS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers (limit UNKNOWN). Latest reported year can lag the calendar year; null-value years are skipped, never zero-filled.',
    ttlMs: 24 * 60 * 60_000,
  },
  {
    id: 'ripestat-network-info',
    name: 'RIPEstat — network-info (ASN + prefix for an IP/host)',
    provider: 'RIPE NCC (RIPEstat)',
    endpoint: 'https://stat.ripe.net/data/network-info/data.json?resource={ip}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe).',
    ttlMs: 60 * 60_000,
  },
  {
    id: 'noaa-coops-tide-level',
    name: 'NOAA CO-OPS — observed water level at a tide station',
    provider: 'NOAA Center for Operational Oceanographic Products and Services',
    endpoint: 'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter',
    costClass: 'FREE_KEYLESS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers (limit UNKNOWN). Station 8518750 (The Battery) answered a preliminary (q=p) water level in feet MLLW. Already a server harvester probe target; first client fetcher here.',
    ttlMs: 15 * 60_000,
  },
  {
    id: 'sunrise-sunset',
    name: 'Sunrise-Sunset — sun times for a point',
    provider: 'Sunrise-Sunset.org',
    endpoint: 'https://api.sunrise-sunset.org/json',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe. Attribution required by the provider; carried in the observation note and panel copy.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'gbif-occurrences-near',
    name: 'GBIF — species occurrence records near a point (5 km)',
    provider: 'GBIF (Global Biodiversity Information Facility)',
    endpoint: 'https://api.gbif.org/v1/occurrence/search',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (GBIF rate-limits by policy; exact limit UNKNOWN from probe). Occurrence coordinates are not parsed or carried.',
    ttlMs: 24 * 60 * 60_000,
  },
];

export const TIER4_PROVIDERS: ApiTierProvider[] = [
  {
    id: 'crossref-works',
    name: 'Crossref — scholarly works search (DOI metadata)',
    provider: 'Crossref',
    endpoint: 'https://api.crossref.org/works?query={topic}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (polite-pool fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "bitcoin" answered total-results plus DOI/title rows.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'wikimedia-pageviews',
    name: 'Wikimedia — English Wikipedia daily pageviews per article',
    provider: 'Wikimedia Foundation',
    endpoint: 'https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/all-agents/{article}/daily/{start}/{end}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (Wikimedia fair-use limits apply by policy; exact limit UNKNOWN from probe). Article "Bitcoin" answered daily view counts.',
    ttlMs: 12 * 60 * 60_000,
  },
  {
    id: 'inaturalist-observations-near',
    name: 'iNaturalist — recent species observations near a point (5 km)',
    provider: 'iNaturalist (California Academy of Sciences / National Geographic)',
    endpoint: 'https://api.inaturalist.org/v1/observations?lat={lat}&lng={lon}&radius=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (iNaturalist rate-limits by policy; exact limit UNKNOWN from probe). Observer identity and observation coordinates are not parsed or carried.',
    ttlMs: 60 * 60_000,
  },
  {
    id: 'openfoodfacts-product',
    name: 'Open Food Facts — product record by barcode',
    provider: 'Open Food Facts',
    endpoint: 'https://world.openfoodfacts.org/api/v2/product/{barcode}.json',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Barcode 3017620422003 answered a product record; source grades are not requested or carried.',
    ttlMs: 24 * 60 * 60_000,
  },
  {
    id: 'internet-archive-search',
    name: 'Internet Archive — advanced search (item metadata)',
    provider: 'Internet Archive',
    endpoint: 'https://archive.org/advancedsearch.php?q={topic}&output=json',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "bitcoin" answered numFound plus identifier/title rows.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'openlibrary-search',
    name: 'Open Library — book search',
    provider: 'Open Library (Internet Archive)',
    endpoint: 'https://openlibrary.org/search.json?q={topic}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "bitcoin" answered numFound plus title/author/year rows.',
    ttlMs: 6 * 60 * 60_000,
  },
];

export const TIER5_PROVIDERS: ApiTierProvider[] = [
  {
    id: 'stellar-horizon-ledger',
    name: 'Stellar Horizon — latest closed ledger',
    provider: 'Stellar Development Foundation (Horizon public instance)',
    endpoint: 'https://horizon.stellar.org/ledgers?order=desc&limit=1',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS echoes the request Origin, no rate-limit headers at probe (public Horizon instance is rate-limited by policy; exact limit UNKNOWN from probe). Answered the latest ledger sequence, close time and transaction counts.',
    ttlMs: 60_000,
  },
  {
    id: 'hedera-mirror-supply',
    name: 'Hedera Mirror Node — network HBAR supply (raw tinybar)',
    provider: 'Hedera (public mirror node)',
    endpoint: 'https://mainnet-public.mirrornode.hedera.com/api/v1/network/supply',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (public mirror node is rate-limited by policy; exact limit UNKNOWN from probe). Answered released/total supply as raw tinybar strings with a source timestamp.',
    ttlMs: 5 * 60_000,
  },
  {
    id: 'gleif-lei-search',
    name: 'GLEIF — LEI legal-entity search by legal name',
    provider: 'Global Legal Entity Identifier Foundation (GLEIF)',
    endpoint: 'https://api.gleif.org/api/v1/lei-records?filter[entity.legalName]={name}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "Coinbase" answered a pagination total plus LEI/legal-name rows; a no-match query answered total 0. Street-address lines and postal codes are not parsed or carried.',
    ttlMs: 24 * 60 * 60_000,
  },
  {
    id: 'nws-active-alerts',
    name: 'NOAA/NWS — active weather alerts by US area code',
    provider: 'National Weather Service (api.weather.gov)',
    endpoint: 'https://api.weather.gov/alerts/active?area={state}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (NWS fair-use limits apply by policy; exact limit UNKNOWN from probe). Area NY answered an empty FeatureCollection with title/updated; the unfiltered feed answered 375 active features. Alert geometry is not parsed or carried.',
    ttlMs: 10 * 60_000,
  },
  {
    id: 'nager-next-holidays',
    name: 'Nager.Date — next public holidays by country (ISO2)',
    provider: 'Nager.Date',
    endpoint: 'https://date.nager.at/api/v3/NextPublicHolidays/{countryCode}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Country US answered the upcoming holiday list with dates and local/English names; an unknown country code answered HTTP 500, which the governor surfaces as NO_DATA/STALE, never as an empty list.',
    ttlMs: 24 * 60 * 60_000,
  },
  {
    id: 'wikidata-entity-search',
    name: 'Wikidata — entity search (QID identity anchors)',
    provider: 'Wikidata (Wikimedia Foundation)',
    endpoint: 'https://www.wikidata.org/w/api.php?action=wbsearchentities&search={topic}&language=en&format=json&origin=*',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (Wikimedia fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "bitcoin" answered QID/label/description rows (Bitcoin = Q131723). A QID is an identity anchor only — it never promotes a record to VERIFIED.',
    ttlMs: 24 * 60 * 60_000,
  },
];

export const TIER6_PROVIDERS: ApiTierProvider[] = [
  {
    id: 'pubmed-esearch',
    name: 'PubMed — biomedical literature search (NCBI E-utilities)',
    provider: 'NCBI / National Library of Medicine',
    endpoint: 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term={topic}&retmode=json',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, x-ratelimit-limit 3 at probe (keyless E-utilities ceiling). Term "bitcoin" answered count 474 plus PubMed IDs.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'openfda-drug-enforcement',
    name: 'openFDA — drug enforcement (recall) reports, most recent',
    provider: 'US Food and Drug Administration',
    endpoint: 'https://api.fda.gov/drug/enforcement.json?limit={n}&sort=report_date:desc',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (openFDA keyless limits apply by policy; exact limit UNKNOWN from probe). Answered meta total plus status/classification/report_date rows.',
    ttlMs: 12 * 60 * 60_000,
  },
  {
    id: 'stackexchange-search',
    name: 'Stack Exchange — Stack Overflow question search',
    provider: 'Stack Exchange',
    endpoint: 'https://api.stackexchange.com/2.3/search/advanced?q={topic}&site=stackoverflow',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (keyless daily quota applies by policy; exact limit UNKNOWN from probe). Query "bitcoin" answered question rows; owner identity is not parsed or carried.',
    ttlMs: 60 * 60_000,
  },
  {
    id: 'devto-articles',
    name: 'DEV Community — published articles by tag',
    provider: 'DEV Community (Forem)',
    endpoint: 'https://dev.to/api/articles?tag={tag}&per_page={n}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Tag "bitcoin" answered article rows; author identity is not parsed or carried.',
    ttlMs: 60 * 60_000,
  },
  {
    id: 'hdx-datasets',
    name: 'HDX — humanitarian dataset search (CKAN)',
    provider: 'Humanitarian Data Exchange (UN OCHA)',
    endpoint: 'https://data.humdata.org/api/3/action/package_search?q={topic}&rows={n}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "population" answered count plus dataset rows.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'eurostat-unemployment',
    name: 'Eurostat — monthly unemployment rate by country (une_rt_m)',
    provider: 'Eurostat (European Commission)',
    endpoint: 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/une_rt_m?geo={geo}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Geo DE answered the last 3 monthly values; geo EA20 answered an empty value set, so only country geos are requested.',
    ttlMs: 24 * 60 * 60_000,
  },
];

export const TIER7_PROVIDERS: ApiTierProvider[] = [
  {
    id: 'fema-disaster-declarations',
    name: 'FEMA — disaster declarations summaries, most recent',
    provider: 'US Federal Emergency Management Agency (OpenFEMA)',
    endpoint: 'https://www.fema.gov/api/open/v2/DisasterDeclarationsSummaries?$top=20&$orderby=declarationDate desc',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Rows arrive one per designated area — the same disasterNumber+state repeated — so the parser dedupes and carries both counts.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'carbon-intensity-uk',
    name: 'UK Carbon Intensity — current half-hour grid intensity (NESO)',
    provider: 'National Energy System Operator (NESO), Great Britain',
    endpoint: 'https://api.carbonintensity.org.uk/intensity',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered forecast 168 gCO2/kWh, actual null (half-hour not settled), index "moderate" — actual renders UNKNOWN, never zero.',
    ttlMs: 30 * 60_000,
  },
  {
    id: 'clinicaltrials-search',
    name: 'ClinicalTrials.gov — study search (NLM)',
    provider: 'US National Library of Medicine / NIH',
    endpoint: 'https://clinicaltrials.gov/api/v2/studies?query.term={topic}&pageSize=5&format=json&countTotal=true',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Term "bitcoin" answered totalCount 1; contacts, facility locations and sponsor module are not parsed or carried.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'federal-register-documents',
    name: 'Federal Register — document search (OFR/NARA)',
    provider: 'Office of the Federal Register / National Archives',
    endpoint: 'https://www.federalregister.gov/api/v1/documents.json?per_page=5&order=newest&conditions[term]={topic}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Term "bitcoin" answered count 746 plus title/type/document_number/publication_date/agencies rows; abstracts and excerpts are not carried.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'tfl-tube-status',
    name: 'TfL — London Underground line status',
    provider: 'Transport for London (Unified API)',
    endpoint: 'https://api.tfl.gov.uk/Line/Mode/tube/Status',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered 11 Tube lines with statusSeverityDescription per line; disruption reason text, numeric severity codes and crowding are not parsed or carried.',
    ttlMs: 5 * 60_000,
  },
  {
    id: 'lido-steth-apr',
    name: 'Lido — stETH staking APR, simple moving average as reported',
    provider: 'Lido (eth-api)',
    endpoint: 'https://eth-api.lido.fi/v1/protocol/steth/apr/sma',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, x-ratelimit-limit 100 at probe. Answered smaApr plus 7 daily apr points and meta symbol stETH; the contract address in meta is not carried. APR is variable as reported, never a guaranteed return.',
    ttlMs: 60 * 60_000,
  },
];

export const TIER8_PROVIDERS: ApiTierProvider[] = [
  {
    id: 'aptos-ledger-info',
    name: 'Aptos — mainnet ledger info (fullnode)',
    provider: 'Aptos Labs public fullnode',
    endpoint: 'https://fullnode.mainnet.aptoslabs.com/v1/',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS reflected the request Origin (not *), no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered chain_id 1, epoch/ledger_version/block_height as strings — carried raw; encryption_key and git_hash are not carried.',
    ttlMs: 60_000,
  },
  {
    id: 'npm-downloads',
    name: 'npm — package downloads, last week',
    provider: 'npm registry download counts API',
    endpoint: 'https://api.npmjs.org/downloads/point/last-week/{package}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Package "react" answered downloads plus start/end dates. A download count is usage as reported — never earnings or revenue.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'ror-organizations',
    name: 'ROR — research organization search',
    provider: 'Research Organization Registry (ROR)',
    endpoint: 'https://api.ror.org/v2/organizations?query={organization}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). "Harvard University" answered number_of_results plus items with ror_display names; domains, external_ids, links, relationships and lat/lng are not carried. Search is fuzzy — the reported total is the source count, not exact matches.',
    ttlMs: 24 * 60 * 60_000,
  },
  {
    id: 'pubchem-compound',
    name: 'PubChem — compound properties by name (NIH)',
    provider: 'US National Library of Medicine / NIH (PubChem PUG REST)',
    endpoint: 'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{compound}/property/MolecularFormula,MolecularWeight,IUPACName/JSON',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). "aspirin" answered CID 2244, formula C9H8O4, molecular weight as a string, IUPAC name. Registry metadata only — not medical or safety advice.',
    ttlMs: 24 * 60 * 60_000,
  },
  {
    id: 'nasa-image-library',
    name: 'NASA Image Library — image search',
    provider: 'NASA (images-api.nasa.gov)',
    endpoint: 'https://images-api.nasa.gov/search?q={topic}&media_type=image&page_size=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Topic "moon" answered collection items with title/date_created/center/nasa_id; descriptions, keywords, secondary creator and asset hrefs are not carried.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'nasa-power-daily',
    name: 'NASA POWER — daily solar resource + temperature at a point',
    provider: 'NASA POWER (Prediction Of Worldwide Energy Resources)',
    endpoint: 'https://power.larc.nasa.gov/api/temporal/daily/point?parameters=ALLSKY_SFC_SW_DWN,T2M&community=RE&longitude={lon}&latitude={lat}&start={yyyymmdd}&end={yyyymmdd}&format=JSON',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). New York reference point answered 7 daily ALLSKY_SFC_SW_DWN (kW-hr/m^2/day) and T2M (C) values with header fill_value -999 — fill reads UNKNOWN, never a measurement. Modelled resource data, not a site survey or a yield promise.',
    ttlMs: 12 * 60 * 60_000,
  },
];

export const TIER9_PROVIDERS: ApiTierProvider[] = [
  {
    id: 'near-mainnet-status',
    name: 'NEAR — mainnet status (FastNear public RPC)',
    provider: 'FastNear public RPC',
    endpoint: 'https://rpc.mainnet.fastnear.com/status',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered chain_id mainnet, protocol_version and sync_info latest_block_height/latest_block_time/syncing; validator/node keys, rpc_addr, block hashes and state root are not carried. rpc.mainnet.near.org closed the connection at probe and is not wired.',
    ttlMs: 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
  {
    id: 'cosmos-hub-node-info',
    name: 'Cosmos Hub — node info (cosmos.directory REST)',
    provider: 'cosmos.directory public REST (Cosmos Hub)',
    endpoint: 'https://rest.cosmos.directory/cosmoshub/cosmos/base/tendermint/v1beta1/node_info',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered default_node_info network/version/protocol_version and application_version name/version (~29 KB payload, mostly build_deps — dropped); default_node_id, listen_addr, moniker, git_commit and build_deps are not carried. Node identity/version only — no height is claimed from this endpoint.',
    ttlMs: 6 * 60 * 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
  {
    id: 'europepmc-search',
    name: 'Europe PMC — literature search (EBI)',
    provider: 'European Bioinformatics Institute (Europe PMC)',
    endpoint: 'https://www.ebi.ac.uk/europepmc/webservices/rest/search?query={topic}&format=json&pageSize=5&resultType=lite',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Topic "bitcoin" answered hitCount plus lite results (id/source/title/journalTitle/pubYear/citedByCount/isOpenAccess); author strings and ISSN are not carried. Citation counts are as reported — never a quality or safety verdict.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'SCHOLARLY',
  },
  {
    id: 'datacite-dois',
    name: 'DataCite — DOI / dataset search',
    provider: 'DataCite REST API',
    endpoint: 'https://api.datacite.org/dois?query={topic}&page[size]=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS reflected the request Origin (valid CORS for the browser fetch), no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "bitcoin" answered meta.total plus data attributes (doi/titles/publisher/publicationYear/types/state); creators, contributors, funding and geoLocations are not carried. One shape re-probe answered HTTP 500 before the encoded-bracket form answered 200 — a failed fetch reads NO_DATA, never invented.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'SCHOLARLY',
  },
  {
    id: 'cloudflare-doh',
    name: 'Cloudflare DNS-over-HTTPS — record lookup (via MTI6 gateway)',
    provider: 'Cloudflare 1.1.1.1 DNS-over-HTTPS, reached server-side via /api/mti6 dns.lookup',
    endpoint: 'https://cloudflare-dns.com/dns-query?name={hostname}&type={A|AAAA|CNAME|MX|TXT}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). example.com type A answered Status 0 with Answer rows (name/type/TTL/data) and AD flag. The upstream answers HTTP 400 to a plain application/json Accept, so the browser never calls it directly: the gateway dns.lookup action sets application/dns-json server-side, validates hostname + record type, and calls the fixed upstream only. Until that gateway action is deployed the leg reads NO_DATA — never a direct-browser claim.',
    ttlMs: 5 * 60_000,
    discoveryLane: 'DNS_IDENTITY',
  },
  {
    id: 'rdap-verisign-domain',
    name: 'RDAP — .com/.net domain lookup (Verisign)',
    provider: 'Verisign RDAP service',
    endpoint: 'https://rdap.verisign.com/com/v1/domain/{domain}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). example.com answered ldhName, status list, events (registration/expiration), nameserver ldhNames and secureDNS; entities (registrant/registrar contacts) and links are not carried. The shape re-probe dropped the connection — recorded honestly; a failed fetch reads NO_DATA/STALE. Only .com/.net are served by this leg; other TLDs read NO_DATA, never a guessed registry.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'DOMAIN_IDENTITY',
  },
];

export const TIER10_PROVIDERS: ApiTierProvider[] = [
  {
    id: 'algorand-algonode-status',
    name: 'Algorand — node status (AlgoNode public API)',
    provider: 'AlgoNode public API (Algorand mainnet)',
    endpoint: 'https://mainnet-api.algonode.cloud/v2/status',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered last-round, last-version, next-version/next-version-round, time-since-last-round and catchpoint counters (literal zeros as reported). Node status only — no account or asset data is read.',
    ttlMs: 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
  {
    id: 'arweave-network-info',
    name: 'Arweave — network info (arweave.net gateway)',
    provider: 'Arweave public gateway (arweave.net)',
    endpoint: 'https://arweave.net/info',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered network, height, peers, queue_length, version/release; git_hash and the current block hash are not carried.',
    ttlMs: 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
  {
    id: 'uniprot-protein-search',
    name: 'UniProt — protein search (EBI)',
    provider: 'European Bioinformatics Institute (UniProtKB)',
    endpoint: 'https://rest.uniprot.org/uniprotkb/search?query={topic}&format=json&size=5&fields=accession,id,protein_name,organism_name,length',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "insulin" answered results with primaryAccession, uniProtkbId, entryType, organism scientific/common name and protein description; sequence and organism lineage are not carried. Catalogue metadata only, not medical advice.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'SCHOLARLY',
  },
  {
    id: 'hackernews-algolia-search',
    name: 'Hacker News — story search (Algolia HN API)',
    provider: 'Algolia Hacker News Search API',
    endpoint: 'https://hn.algolia.com/api/v1/search?query={topic}&tags=story&hitsPerPage=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS reflected the request Origin (valid CORS for the browser fetch), no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "bitcoin" answered nbHits plus hits (title/points/num_comments/created_at/objectID); author handles, highlight markup and child comment ids are not carried. Points are as reported — never a quality or investment verdict.',
    ttlMs: 60 * 60_000,
    discoveryLane: 'COMMUNITY_SIGNAL',
  },
  {
    id: 'cleveland-museum-search',
    name: 'Cleveland Museum of Art — Open Access search',
    provider: 'Cleveland Museum of Art Open Access API',
    endpoint: 'https://openaccess-api.clevelandart.org/api/artworks/?q={topic}&limit=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "monet" answered info.total plus data rows (id/title/creation_date/department/technique/creator description); creator biographies, provenance, creditline, inscriptions and image URLs are not carried.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'CULTURE',
  },
  {
    id: 'iss-position',
    name: 'ISS — live position (wheretheiss.at)',
    provider: 'wheretheiss.at satellite API',
    endpoint: 'https://api.wheretheiss.at/v1/satellites/25544',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered latitude/longitude/altitude/velocity/visibility/footprint with a Unix timestamp; solar lat/lon and daynum are not carried. Position is as reported at fetch time — a moving target, never a prediction.',
    ttlMs: 60_000,
    discoveryLane: 'SPACE',
  },
];

export const TIER11_PROVIDERS: ApiTierProvider[] = [
  {
    id: 'zippopotam-postal-lookup',
    name: 'Zippopotam — postal code lookup',
    provider: 'Zippopotam.us postal API',
    endpoint: 'https://api.zippopotam.us/{country}/{postal}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). US 90210 answered country, post code and places (place name, state, latitude/longitude as strings). Place catalogue only — no address or person data is read.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'GEO',
  },
  {
    id: 'github-repo-search',
    name: 'GitHub — repository search (unauthenticated)',
    provider: 'GitHub REST API (search)',
    endpoint: 'https://api.github.com/search/repositories?q={topic}&per_page=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, rate-limit headers returned: x-ratelimit-limit 10 (unauthenticated search requests per minute, exact limit as reported). Query "bitcoin" answered total_count plus items (full_name/description/language/stars/forks/pushed_at); owner objects, avatar and API URLs are not carried. Stars are as reported — never a quality or investment verdict.',
    ttlMs: 60 * 60_000,
    discoveryLane: 'DEV',
  },
  {
    id: 'huggingface-model-search',
    name: 'Hugging Face — model search',
    provider: 'Hugging Face Hub API',
    endpoint: 'https://huggingface.co/api/models?search={topic}&limit=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS reflected the request Origin (valid CORS for the browser fetch), no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "llama" answered model rows (id/pipeline_tag/library_name/likes/downloads/createdAt); internal _id, tag lists and trendingScore are not carried — a source score is never carried. Likes/downloads as reported, never a quality verdict.',
    ttlMs: 60 * 60_000,
    discoveryLane: 'AI_MODELS',
  },
  {
    id: 'mastodon-trending-tags',
    name: 'Mastodon — trending tags (mastodon.social)',
    provider: 'Mastodon API (mastodon.social instance)',
    endpoint: 'https://mastodon.social/api/v1/trends/tags?limit=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, rate-limit headers returned: x-ratelimit-limit 300 (window not stated in headers, exact window UNKNOWN). Answered tag rows (name plus 7-day history of accounts/uses as strings); tag URLs are not carried. One instance only — never a whole-network claim. Uses are as reported, never a quality verdict.',
    ttlMs: 60 * 60_000,
    discoveryLane: 'COMMUNITY_SIGNAL',
  },
  {
    id: 'rainviewer-radar-frames',
    name: 'RainViewer — radar frame index',
    provider: 'RainViewer public weather-maps API',
    endpoint: 'https://api.rainviewer.com/public/weather-maps.json',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered version, generated time, radar past/nowcast frame lists and satellite infrared list; tile host and frame paths are not carried — frame counts and times only, no tiles fetched, no weather claim at any point.',
    ttlMs: 10 * 60_000,
    discoveryLane: 'WEATHER_RADAR',
  },
  {
    id: 'kaspa-blockdag-info',
    name: 'Kaspa — blockDAG info (api.kaspa.org)',
    provider: 'Kaspa public API (api.kaspa.org)',
    endpoint: 'https://api.kaspa.org/info/blockdag',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered networkName, blockCount/headerCount/virtualDaaScore as strings, difficulty and pastMedianTime; tip, virtual-parent, pruning-point and sink hashes are not carried (tip count only). Node status only — no account or asset data is read.',
    ttlMs: 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
];

export const TIER12_PROVIDERS: ApiTierProvider[] = [
  {
    id: 'tzkt-tezos-head',
    name: 'TzKT — Tezos head block',
    provider: 'TzKT indexer API (api.tzkt.io)',
    endpoint: 'https://api.tzkt.io/v1/head',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered chain, cycle, level, protocol, timestamp, voting epoch/period and synced flag; block hash and quote prices are not carried. Indexer head status only — no account or asset data is read.',
    ttlMs: 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
  {
    id: 'multiversx-network-stats',
    name: 'MultiversX — network stats',
    provider: 'MultiversX public API (api.multiversx.com)',
    endpoint: 'https://api.multiversx.com/stats',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered shards, blocks, accounts, transactions, epoch and round counters. Network counters only — no account or asset data is read.',
    ttlMs: 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
  {
    id: 'pyth-hermes-feed-catalogue',
    name: 'Pyth — Hermes price-feed catalogue',
    provider: 'Pyth Network Hermes API',
    endpoint: 'https://hermes.pyth.network/v2/price_feeds?query={topic}&asset_type=crypto',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS reflected the request Origin (valid CORS for the browser fetch), no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "BTC" answered feed rows (symbol/display_symbol/description/asset_type/quote_currency, market open flag); feed ids and schedule strings are not carried. Catalogue only — no price value is read here.',
    ttlMs: 60 * 60_000,
    discoveryLane: 'PRICE_ORACLE',
  },
  {
    id: 'deribit-btc-index',
    name: 'Deribit — BTC index price',
    provider: 'Deribit public API',
    endpoint: 'https://www.deribit.com/api/v2/public/get_index_price?index_name=btc_usd',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS reflected the request Origin (valid CORS for the browser fetch), no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered index_price and estimated_delivery_price with testnet flag. One venue index as reported — never a valuation or investment verdict.',
    ttlMs: 60_000,
    discoveryLane: 'DERIVATIVES_INDEX',
  },
  {
    id: 'doaj-article-search',
    name: 'DOAJ — open-access article search',
    provider: 'Directory of Open Access Journals API',
    endpoint: 'https://doaj.org/api/search/articles/{topic}?pageSize=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Tier 11 probe timed out; re-probed clean this wave. Query "bitcoin" answered total plus bibjson rows (title/year/journal title/publisher); author names, affiliations and identifiers are not carried. Catalogue metadata only, never a quality verdict.',
    ttlMs: 60 * 60_000,
    discoveryLane: 'RESEARCH',
  },
  {
    id: 'mlb-teams-catalogue',
    name: 'MLB — teams catalogue',
    provider: 'MLB Stats API (statsapi.mlb.com)',
    endpoint: 'https://statsapi.mlb.com/api/v1/teams?sportId=1',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered 30 team rows (name/abbreviation/location/league/division/firstYearOfPlay); venue and spring-league objects and API links are not carried. Catalogue only — no scores, standings, or person data is read.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'SPORTS',
  },
];

/* Tier 13 metadata moved here Dec 15, 2026 (duplicate-
 * registries unify): it was the only tier whose provider
 * metadata lived web-side in src/live-data-tier13.ts while
 * Tiers 1-12 shared this home, so mobile read 72 while web
 * read 78. Fetchers stay web-side; values verbatim. */
export const TIER13_PROVIDERS: ApiTierProvider[] = [
  {
    id: 'emsc-seismicportal-events',
    name: 'EMSC SeismicPortal — recent events',
    provider: 'EMSC SeismicPortal FDSN event service',
    endpoint: 'https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered GeoJSON features (time/region/lat/lon/depth/mag/magtype); source ids and auth codes are not carried. Agency-reported events only — never a verified-alert claim by itself.',
    ttlMs: 5 * 60_000,
    discoveryLane: 'DISASTER',
  },
  {
    id: 'mbta-service-alerts',
    name: 'MBTA — service alerts',
    provider: 'MBTA V3 API (api-v3.mbta.com)',
    endpoint: 'https://api-v3.mbta.com/alerts?page[limit]=5&fields[alert]=header,effect,severity,updated_at,active_period',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 200, CORS *, anonymous rate limit 20/min returned in headers. Sparse fieldset is mandatory (full alert objects were ~71 KB for 3 rows; sparse ~1.6 KB). Answered header/effect/severity/updated_at/active_period; alert ids and links are not carried. Severity is the agency scale as reported, never an MTI6 score.',
    ttlMs: 5 * 60_000,
    discoveryLane: 'TRANSPORT',
  },
  {
    id: 'digitraffic-marine-ais',
    name: 'Digitraffic — marine AIS summary (Finland)',
    provider: 'Fintraffic Digitraffic marine API',
    endpoint: 'https://meri.digitraffic.fi/api/ais/v1/locations',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (exact limit UNKNOWN from probe); gzip required by the service (browsers send it automatically), ~34 KB wire / ~347 KB parsed, Cache-Control max-age=60. Summary counts only; vessel MMSI identifiers are never carried. Finland waters only — never a global shipping claim.',
    ttlMs: 5 * 60_000,
    discoveryLane: 'TRANSPORT',
  },
  {
    id: 'stacks-hiro-status',
    name: 'Stacks — Hiro API status',
    provider: 'Hiro Stacks Blockchain API (api.hiro.so)',
    endpoint: 'https://api.hiro.so/extended/v1/status',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 301 to /extended then 200, CORS * on both hops, no rate-limit headers at probe (exact limit UNKNOWN from probe). Answered server_version, status and chain_tip heights; block hashes are not carried. Indexer status only — no account or asset data is read.',
    ttlMs: 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
  {
    id: 'xrpl-server-info',
    name: 'XRP Ledger — server_info (xrplcluster)',
    provider: 'XRPL cluster public server (xrplcluster.com)',
    endpoint: 'https://xrplcluster.com (POST server_info)',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 200, CORS *, explicit rate policy returned (2000/10s, 10000/60s, 500000/3600s). Answered build_version, server_state, complete_ledgers, validated ledger seq, peers and uptime; host id, node public key and ports are not carried. One public server as it reports itself — observation only.',
    ttlMs: 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
  {
    id: 'ensembl-gene-lookup',
    name: 'Ensembl — gene lookup by symbol',
    provider: 'Ensembl REST API (rest.ensembl.org)',
    endpoint: 'https://rest.ensembl.org/lookup/symbol/homo_sapiens/{symbol}?content-type=application/json',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 200, CORS *, rate limit 55,000/hour returned in headers. Tier 12 probe timed out; re-probed clean this wave. Query BRCA2 answered display_name/object_type/biotype/species/assembly/seq_region/start/end/strand; canonical transcript id and description accession are not carried. Catalogue metadata only, never a clinical claim.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'RESEARCH',
  },
];

export const TIER14_PROVIDERS: ApiTierProvider[] = [
  {
    id: 'brightsky-current-weather',
    name: 'Bright Sky — current weather (DWD open data)',
    provider: 'Bright Sky API (api.brightsky.dev, data: Deutscher Wetterdienst)',
    endpoint: 'https://api.brightsky.dev/current_weather?lat=52.52&lon=13.405',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (exact limit UNKNOWN from probe). Berlin reference point answered current weather (timestamp/condition/temperature/humidity/pressure/wind/visibility) plus source stations; source ids are not carried, station name is. DWD/Germany coverage only — never a global weather claim.',
    ttlMs: 30 * 60_000,
    discoveryLane: 'WEATHER',
  },
  {
    id: 'swiss-transport-stationboard',
    name: 'Swiss transport — stationboard (Zürich HB)',
    provider: 'transport.opendata.ch (Swiss public transport open data)',
    endpoint: 'https://transport.opendata.ch/v1/stationboard?station=Z%C3%BCrich%20HB&limit=5 (fields[] filter mandatory)',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (exact limit UNKNOWN from probe). fields[] filter is mandatory (full stationboard was ~37 KB for 5 rows with pass lists; filtered ~1.2 KB). Answered departure/platform/delay/category/number/operator/destination; station and trip ids are not carried. Switzerland timetable only.',
    ttlMs: 5 * 60_000,
    discoveryLane: 'TRANSPORT',
  },
  {
    id: 'toncenter-masterchain-info',
    name: 'TON — masterchain info (TON Center)',
    provider: 'TON Center API v2 (toncenter.com)',
    endpoint: 'https://toncenter.com/api/v2/getMasterchainInfo',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 200 keyless, CORS *, no rate-limit headers at probe (exact keyless limit UNKNOWN from probe; an optional X-API-Key exists upstream but is never used or fetched here). Answered last masterchain seqno/workchain/shard; root/file/state hashes are not carried. Chain observation only — no account or asset data is read.',
    ttlMs: 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
  {
    id: 'rcsb-pdb-entry',
    name: 'RCSB PDB — entry lookup by PDB id',
    provider: 'RCSB Protein Data Bank data API (data.rcsb.org)',
    endpoint: 'https://data.rcsb.org/rest/v1/core/entry/{pdbId}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (exact limit UNKNOWN from probe); ~26 KB for entry 4HHB. Answered struct title, experimental method, combined resolution, polymer entity count and deposit/release dates; author names and citation details are not carried. Catalogue metadata only, never a clinical claim.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'RESEARCH',
  },
  {
    id: 'ipwho-explicit-ip-lookup',
    name: 'ipwho.is — explicit-IP lookup',
    provider: 'ipwho.is geolocation API',
    endpoint: 'https://ipwho.is/{ip} (explicit IP parameter only)',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (exact limit UNKNOWN from probe). Explicit 8.8.8.8 answered country/region/city/lat/lon/ASN/org/timezone. The bare endpoint is never called: no auto-lookup of the user own IP, ever — only an explicitly entered IP is queried, and geolocation is approximate registry data, never a person location claim.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'NETWORK_IDENTITY',
  },
  {
    id: 'ecb-exr-reference-rate',
    name: 'ECB — euro reference exchange rate (EXR)',
    provider: 'European Central Bank Data Portal SDMX API (data-api.ecb.europa.eu)',
    endpoint: 'https://data-api.ecb.europa.eu/service/data/EXR/D.USD.EUR.SP00.A?format=jsondata&lastNObservations=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 200, CORS *, Cache-Control max-age=30, no rate-limit headers at probe (exact limit UNKNOWN from probe). SDMX-JSON answered dated USD-per-EUR daily reference observations with series dimensions. ECB daily reference rate as published — never a tradable quote, never an MTI6 valuation.',
    ttlMs: 6 * 60 * 60_000,
    discoveryLane: 'MACRO',
  },
];

export const API_TIER_PROVIDERS: { tier: number; providers: ApiTierProvider[] }[] = [
  { tier: 1, providers: TIER1_PROVIDERS },
  { tier: 2, providers: TIER2_PROVIDERS },
  { tier: 3, providers: TIER3_PROVIDERS },
  { tier: 4, providers: TIER4_PROVIDERS },
  { tier: 5, providers: TIER5_PROVIDERS },
  { tier: 6, providers: TIER6_PROVIDERS },
  { tier: 7, providers: TIER7_PROVIDERS },
  { tier: 8, providers: TIER8_PROVIDERS },
  { tier: 9, providers: TIER9_PROVIDERS },
  { tier: 10, providers: TIER10_PROVIDERS },
  { tier: 11, providers: TIER11_PROVIDERS },
  { tier: 12, providers: TIER12_PROVIDERS },
  { tier: 13, providers: TIER13_PROVIDERS },
  { tier: 14, providers: TIER14_PROVIDERS },
];

export const API_TIER_KEYLESS_COUNT = API_TIER_PROVIDERS.reduce(
  (sum, t) => sum + t.providers.length, 0,
);

export type KeyedSeamCostClass = 'FREE_KEY_REQUIRED';

export interface KeyedSeamMetadata {
  id: string;
  name: string;
  provider: string;
  /** Gateway action(s) on POST /api/mti6. */
  gatewayActions: string[];
  /** Netlify env var the owner places. Name only — never a value. */
  envVar: string;
  costClass: KeyedSeamCostClass;
  limitsNote: string;
  quoteOnly: boolean;
  /** Where the client leg lives. */
  clientLeg: string;
}

export const KEYED_SEAMS: KeyedSeamMetadata[] = [
  {
    id: 'lifi',
    name: 'LI.FI — route quote (quote-only)',
    provider: 'LI.FI',
    gatewayActions: ['lifi.quote'],
    envVar: 'MTI6_LIFI_API_KEY',
    costClass: 'FREE_KEY_REQUIRED',
    limitsNote: 'Free key tier; exact limits UNKNOWN until the placed key plan is known. Keyless quote tier answered 429 at probe (2026-12-13) — not used.',
    quoteOnly: true,
    clientLeg: 'live-data-keyed-seams.ts fetchLifiQuoteSeam',
  },
  {
    id: 'relay',
    name: 'Relay — route quote (quote-only)',
    provider: 'Relay',
    gatewayActions: ['relay.quote'],
    envVar: 'MTI6_RELAY_API_KEY',
    costClass: 'FREE_KEY_REQUIRED',
    limitsNote: 'Free key tier; exact limits UNKNOWN until the placed key plan is known. Keyless quote timed out at probe (2026-12-13) — not used.',
    quoteOnly: true,
    clientLeg: 'live-data-keyed-seams.ts fetchRelayQuoteSeam',
  },
  {
    id: 'openaq',
    name: 'OpenAQ — monitoring stations near a point',
    provider: 'OpenAQ v3',
    gatewayActions: ['openaq.locations'],
    envVar: 'MTI6_OPENAQ_API_KEY',
    costClass: 'FREE_KEY_REQUIRED',
    limitsNote: 'Free key tier; exact limits UNKNOWN until the placed key plan is known. Without X-API-Key the upstream answered 401 at probe (2026-12-13).',
    quoteOnly: false,
    clientLeg: 'live-data-keyed-seams.ts fetchOpenAqLocationsSeam',
  },
  {
    id: 'nasa-firms',
    name: 'NASA FIRMS — active-fire detections in a box',
    provider: 'NASA FIRMS (MODAPS)',
    gatewayActions: ['nasa.firmsArea'],
    envVar: 'MTI6_NASA_FIRMS_MAP_KEY',
    costClass: 'FREE_KEY_REQUIRED',
    limitsNote: 'Free MAP_KEY; exact limits UNKNOWN until the placed key plan is known. The MAP_KEY rides the upstream URL path server-side and is never logged or returned.',
    quoteOnly: false,
    clientLeg: 'live-data-keyed-seams.ts fetchNasaFirmsAreaSeam',
  },
  {
    id: 'coinmarketcap',
    name: 'CoinMarketCap — Basic market observation',
    provider: 'CoinMarketCap Basic',
    gatewayActions: ['cmc.keyInfo', 'cmc.quotesLatest', 'cmc.listingsLatest', 'cmc.globalMetrics'],
    envVar: 'MTI6_CMC_API_KEY',
    costClass: 'FREE_KEY_REQUIRED',
    limitsNote: 'Basic free tier; exact limits UNKNOWN until the placed key plan is known.',
    quoteOnly: false,
    clientLeg: 'live-data-cmc.ts fetchCmcQuotes (existing)',
  },
  {
    id: 'helius',
    name: 'Helius — Solana read-only observation',
    provider: 'Helius (Solana RPC)',
    gatewayActions: ['solana.balance', 'solana.tokenAccounts', 'solana.networkStatus'],
    envVar: 'MTI6_HELIUS_API_KEY',
    costClass: 'FREE_KEY_REQUIRED',
    limitsNote: 'Free key tier; exact limits UNKNOWN until the placed key plan is known. Public addresses only; no signing or broadcasting exists.',
    quoteOnly: false,
    clientLeg: 'helius-solana.ts (existing)',
  },
  {
    id: 'locationiq',
    name: 'LocationIQ — geocoding via geo.geocode',
    provider: 'LocationIQ',
    gatewayActions: ['geo.geocode'],
    envVar: 'MTI6_LOCATIONIQ_KEY',
    costClass: 'FREE_KEY_REQUIRED',
    limitsNote: 'Free key tier; exact limits UNKNOWN until the placed key plan is known. Note: two LocationIQ tokens were revoked 2026-12-11; a fresh token must be placed for this seam to answer.',
    quoteOnly: false,
    clientLeg: 'useGlobePlace.ts geo.geocode caller (existing)',
  },
];

export const API_TIER_KEYED_COUNT = KEYED_SEAMS.length;
