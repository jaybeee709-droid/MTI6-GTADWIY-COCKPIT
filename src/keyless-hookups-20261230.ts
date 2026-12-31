/* Lane K keyless hookups (2026-12-30, base 5c00fee).
 * Owner: every hookup except API keys/wallets. Repo-first audit of
 * provider seed 999/2100, hookup matrix 179, gateway census
 * 207 actions/140 families, global-database-categories 86,
 * universal-connector profiles, and research queues
 * (research30 legs/catalog/cameras, research2928) for MISSED
 * lawful keyless legs: public no-key / downloadable / RSS /
 * GeoJSON / repo / manual / local.
 *
 * "Wired-new" here = a gateway leg DEFINITION for a source with
 * no gateway census family/action yet (some have client-side
 * seams already; those are named, never rebuilt or re-claimed).
 * Every leg is CONFIGURED_UNTESTED with a dated probe owed;
 * wired is not connected, never LIVE, never STAR routing.
 * UNKNOWN licence = catalog/gap, never wired. Keyed/OAuth/paid/
 * approval = faded tap-queue only. No signup, no key fetch, no
 * wallet, no execution. CAN_EXECUTE=false, UNKNOWN never zero.
 * Shared census/matrix/panel rows are integrator-only; exact
 * rows are exported below (KEYLESS_HOOKUP_INTEGRATOR_ROWS).
 * URL/licence evidence: repo records + official docs read
 * 2026-12-30 (see docs/KEYLESS-HOOKUPS-2026-12-30.md). */

export const KEYLESS_HOOKUP_DATE = '2026-12-30' as const;
export const KEYLESS_HOOKUP_STATE = 'CONFIGURED_UNTESTED' as const;
export const KEYLESS_HOOKUP_CAN_EXECUTE = false as const;

/* Audit snapshot at base 5c00fee (derived in-repo, restated as
 * the audit denominator only — integrator re-derives live). */
export const KEYLESS_HOOKUP_AUDIT = {
  providerSeed: 999, providerTarget: 2100, providerShortfall: 1101,
  hookupMatrixRows: 179,
  gatewayActions: 207, gatewayFamilies: 140, gatewayKeylessFamilies: 88,
  globalDbCategories: 22, globalDbSources: 86,
  globalDbByStatus: { WIRED: 28, CATALOG: 13, FADED: 18, DISCOVERED: 25, DO_NOT_GET: 2 },
  universalProfiles: 14, universalAuthA: 6,
  research30Legs: 6, research30Catalog: 5,
} as const;

export type KeylessParserKind =
  | 'JSON' | 'ODATA_JSON' | 'GEOJSON' | 'STAC_JSON' | 'CSV'
  | 'RSS_XML' | 'MEDIAWIKI_JSON' | 'SOCRATA_JSON';

export interface KeylessHookupLeg {
  id: string; provider: string; category: string;
  /** URL template, no secret; {PARAM} = allowlisted integrator input. */
  urlTemplate: string;
  method: 'GET';
  licence: string; attribution: string;
  freshness: string; parserKind: KeylessParserKind;
  guardNotes: string; fallback: string;
  evidence: string;
  state: typeof KEYLESS_HOOKUP_STATE;
  probeOwed: string;
  canExecute: false;
}
const L = (l: Omit<KeylessHookupLeg, 'method' | 'state' | 'canExecute'>): KeylessHookupLeg =>
  ({ ...l, method: 'GET', state: KEYLESS_HOOKUP_STATE, canExecute: false });

export const KEYLESS_HOOKUP_LEGS: KeylessHookupLeg[] = [
  L({ id: 'worldbank.indicator', provider: 'World Bank Indicators API v2', category: 'education/business',
    urlTemplate: 'https://api.worldbank.org/v2/country/{ISO3}/indicator/{INDICATOR}?format=json&per_page={N}',
    licence: 'CC BY 4.0 for World Bank datasets unless indicator metadata says otherwise (official terms, read 2026-12-30); per-indicator licence check in probe',
    attribution: 'The World Bank: {dataset}: {data source if known}',
    freshness: 'ANNUAL_LAGGED_NOT_LIVE; source lastupdated stamp surfaced, absent = UNKNOWN',
    parserKind: 'JSON',
    guardNotes: 'Keyless (official docs: authentication no longer necessary); bounded per_page, one country+indicator per call, 429 hard stop, absent value = null never 0. Client seams exist (live-data-tier3) — gateway leg is the missing piece.',
    fallback: 'NO_DATA indicator rows; UNESCO UIS leg for education, never an invented series',
    evidence: 'global-database-categories education DISCOVERED; official data.worldbank.org summary terms',
    probeOwed: 'Dated Deploy Preview probe (one ISO3 + one indicator, format=json) recording lastupdated + licence label' }),
  L({ id: 'unesco-uis.indicator', provider: 'UNESCO UIS Data API', category: 'education',
    urlTemplate: 'https://api.uis.unesco.org/api/public/{INDICATOR_DATA_PATH_FROM_OFFICIAL_OPENAPI}?indicator={CODE}&geoUnit={ISO3}',
    licence: 'CC BY-SA 4.0 (official UIS API docs + terms, read 2026-12-30); share-alike on adaptations',
    attribution: 'Source: UNESCO Institute for Statistics (UIS), with extraction date',
    freshness: 'RELEASE_SNAPSHOT_NOT_LIVE; data version/extraction date surfaced',
    parserKind: 'JSON',
    guardNotes: 'Keyless, no rate limit stated by UIS — still bounded (1-2 indicators, one geo unit), cache, 429/400 hard stop; exact path confirmed in probe against official OpenAPI schema.',
    fallback: 'NO_DATA rows; World Bank leg, never a blended series',
    evidence: 'global-database-categories education DISCOVERED; api.uis.unesco.org official documentation',
    probeOwed: 'Dated probe confirming exact endpoint path from official OpenAPI schema + one indicator/geoUnit reply' }),
  L({ id: 'who-gho.indicator', provider: 'WHO Global Health Observatory OData', category: 'health',
    urlTemplate: 'https://ghoapi.azureedge.net/api/{INDICATOR}?$top={N}&$filter=SpatialDim%20eq%20%27{ISO3}%27',
    licence: 'CC BY 4.0 for WHO datasets unless indicated otherwise (official data.who.int terms, read 2026-12-30); third-party-credited datasets excluded',
    attribution: 'World Health Organization {year}, data.who.int, {indicator} (accessed {date}); no WHO emblem, no endorsement',
    freshness: 'ANNUAL_SURVEY_LAGGED_NOT_LIVE; TimeDim surfaced per row',
    parserKind: 'ODATA_JSON',
    guardNotes: 'Keyless OData; allowlisted indicator codes only, $top bounded, never de-anonymise or present as personal health data; public aggregate stats only.',
    fallback: 'NO_DATA rows; CDC Socrata leg for US only, never substituted for global',
    evidence: 'global-database-categories health DISCOVERED; official WHO dataset terms',
    probeOwed: 'Dated probe (one indicator, $top small) recording licence/attribution fields present' }),
  L({ id: 'cdc-socrata.dataset', provider: 'CDC Open Data (Socrata SODA)', category: 'health',
    urlTemplate: 'https://data.cdc.gov/resource/{ALLOWLISTED_DATASET_ID}.json?$limit={N}',
    licence: 'Per-dataset; CDC/US-gov material generally public domain with credit + no-endorsement note — dataset licence recorded before any display (repo deferral note, api-get-b-keyless)',
    attribution: 'Data: CDC / data.cdc.gov, {dataset name}; use does not imply CDC/HHS endorsement',
    freshness: 'PER_DATASET_CADENCE; dataset updated-at surfaced, provisional data labelled provisional',
    parserKind: 'SOCRATA_JSON',
    guardNotes: 'Anonymous SODA keyless (app token optional, never fetched here); ALLOWLISTED dataset ids only — arbitrary id = NO_DATA; suppressed/small counts stay suppressed, never zero-filled.',
    fallback: 'NO_DATA rows; WHO GHO for global context, never a substitute US series',
    evidence: 'global-database-categories health DISCOVERED; src/api-get-b-keyless.ts CDC deferral with allowlist condition',
    probeOwed: 'Integrator names ONE allowlisted dataset + its licence/methodology first, then dated probe $limit small' }),
  L({ id: 'gdelt.doc', provider: 'GDELT DOC 2.0', category: 'news',
    urlTemplate: 'https://api.gdeltproject.org/api/v2/doc/doc?query={QUERY}&mode=ArtList&format=json&maxrecords={N}&timespan={SPAN}',
    licence: 'GDELT terms: unlimited/unrestricted academic, commercial or governmental use without fee, citation + link required (official terms via gdeltproject.org, read 2026-12-30); article content remains publishers’',
    attribution: 'Data: The GDELT Project (https://www.gdeltproject.org/); headlines link out to publishers',
    freshness: 'NEAR_REALTIME_INDEX_NOT_LIVE_WIRE; article seendate surfaced, tone is GDELT coding not fact',
    parserKind: 'JSON',
    guardNotes: 'Keyless; pace at most 1 request/5s, cache 15min+, maxrecords bounded, 429 hard stop with no retry hop; metadata/link-out only, never article text. Client seams exist (local-news) — no gateway family yet.',
    fallback: 'NO_DATA headlines; AlterLab/official RSS legs, never scraped article text',
    evidence: 'global-database-categories news GDELT WIRED (country leg) but no gateway census family at 5c00fee',
    probeOwed: 'Dated probe (one query, maxrecords 5) respecting 5s pacing; record 429 behaviour honestly if hit' }),
  L({ id: 'panoramax.search', provider: 'Panoramax meta-catalogue', category: 'photography',
    urlTemplate: 'https://api.panoramax.xyz/api/search?ids={PICTURE_ID}',
    licence: 'Per-picture licence (mostly CC BY-SA 4.0; IGN Licence Ouverte 2.0 on its instance) — licence + author surfaced per picture, UNKNOWN licence = not displayable',
    attribution: '© Panoramax contributors; per-picture author + licence as returned',
    freshness: 'DATED_STREET_LEVEL_STILL_NOT_LIVE; capture date surfaced, coverage partial (France-heavy)',
    parserKind: 'STAC_JSON',
    guardNotes: 'Keyless meta-catalogue read; ids form documented in OSM wiki, bbox search path confirmed in probe before use; bounded results, no bulk harvest, no face/plate identification or tracking; upload/token paths never used.',
    fallback: 'NO_DATA pictures; Openverse/Commons legs, never a stock-photo substitute labelled as street level',
    evidence: 'global-database-categories photography DISCOVERED; OSM wiki Panoramax federation/API record',
    probeOwed: 'Dated probe confirming search path/shape (ids first, bbox only if documented) + per-picture licence fields' }),
  L({ id: 'overture.stac', provider: 'Overture Maps STAC catalogue', category: 'geographic',
    urlTemplate: 'https://stac.overturemaps.org/catalog.json',
    licence: 'Per-theme/per-source: places CDLA Permissive 2.0 / Apache-2.0 / CC0 by source; buildings/base/transportation/divisions ODbL 1.0; addresses mixed by source — sources column governs',
    attribution: '© OpenStreetMap contributors, Overture Maps Foundation; per-theme attribution as documented',
    freshness: 'MONTHLY_RELEASE_SNAPSHOT_NOT_LIVE; release id surfaced, never presented as current ground truth',
    parserKind: 'STAC_JSON',
    guardNotes: 'Keyless catalogue read only in this leg; GeoParquet bulk download is a separate owner-ruled file-dataset step (bounded bbox extract, never whole-planet pull); ODbL share-alike flagged before any derived database is shared.',
    fallback: 'NO_DATA release rows; OSM/Nominatim/Overpass legs already wired carry place search',
    evidence: 'global-database-categories geographic DISCOVERED; Overture docs/attribution + STAC catalogue',
    probeOwed: 'Dated probe of catalog.json recording latest release id + theme list; no bulk download in probe' }),
  L({ id: 'copernicus.csv-catalogue', provider: 'Copernicus Data Space CSV Catalogue', category: 'satellite',
    urlTemplate: 'https://api.csv.dataspace.copernicus.eu/odata/v1/Csvs?$top={N}',
    licence: 'Copernicus data: free, full and open access with attribution (Copernicus legal notice); catalogue metadata leg only — product download needs a free account (owner tap, separate)',
    attribution: 'Contains modified Copernicus Sentinel data {year}; catalogue: Copernicus Data Space Ecosystem',
    freshness: 'DAILY_CATALOGUE_INDEX_NOT_LIVE_IMAGERY; ingestion/content dates surfaced per product row',
    parserKind: 'ODATA_JSON',
    guardNotes: 'Official docs: no authentication required for CSV catalogue OData; bounded $top, metadata only, s3:// asset paths never fetched keyless and never presented as imagery; still = dated, never LIVE VIDEO.',
    fallback: 'NO_DATA catalogue rows; NASA GIBS/Esri dated imagery legs already wired',
    evidence: 'global-database-categories satellite DISCOVERED; documentation.dataspace.copernicus.eu CSV Catalogue API',
    probeOwed: 'Dated probe ($top small) confirming no-auth reply shape; download path stays tap-queue' }),
  L({ id: 'digitraffic.rail', provider: 'Digitraffic rail (Fintraffic)', category: 'transport',
    urlTemplate: 'https://rata.digitraffic.fi/api/v1/live-trains/station/{STATION}?departing_trains={N}&arriving_trains=0&arrived_trains=0&departed_trains=0',
    licence: 'CC BY 4.0 (official digitraffic.fi railway page, read 2026-12-30)',
    attribution: 'Data © Fintraffic / digitraffic.fi, CC BY 4.0',
    freshness: 'NEAR_REALTIME_FINLAND_ONLY; scheduled vs estimated times labelled, stale = STALE never live',
    parserKind: 'JSON',
    guardNotes: 'Keyless; send Digitraffic-User header + gzip per official guidance, bounded station board, cache short, 429 hard stop. Train-locations client seam exists (wireless-live) — station-board gateway leg is new.',
    fallback: 'NO_DATA departures; GTFS schedule labelled schedule-only, never animated as live',
    evidence: 'global-database-categories transport CATALOG (Digitraffic trains/roads); official Digitraffic rail docs',
    probeOwed: 'Dated probe (station HKI, small N) recording gzip/header behaviour' }),
  L({ id: 'digitraffic.road', provider: 'Digitraffic road messages (Fintraffic)', category: 'transport',
    urlTemplate: 'https://tie.digitraffic.fi/api/traffic-message/v2/{traffic-announcements|roadworks|weight-restrictions|exempted-transports}',
    licence: 'CC BY 4.0 (Digitraffic open data, official road-traffic docs read 2026-12-30)',
    attribution: 'Data © Fintraffic / digitraffic.fi, CC BY 4.0',
    freshness: 'NEAR_REALTIME_FINLAND_ONLY; message release/version times surfaced',
    parserKind: 'GEOJSON',
    guardNotes: 'Keyless v2 only (v1 deprecated, removal 2027-04-13 — never wire v1); response can be multi-MB, so integrator bounds by area/type server-side and caps rows; Digitraffic-User header + gzip.',
    fallback: 'NO_DATA messages; 511/DOT legs per region, never invented incidents',
    evidence: 'global-database-categories transport CATALOG; official Digitraffic road docs + v1 deprecation notice',
    probeOwed: 'Dated probe (one message type) recording payload size + bounding strategy before panel use' }),
  L({ id: 'wikivoyage.search', provider: 'Wikivoyage (MediaWiki API)', category: 'tourism',
    urlTemplate: 'https://en.wikivoyage.org/w/api.php?action=query&list=search&srsearch={QUERY}&format=json&srlimit={N}',
    licence: 'CC BY-SA 3.0 text (official Wikivoyage reuse page, read 2026-12-30); images per-file licence, UNKNOWN = not displayable',
    attribution: 'Wikivoyage contributors, CC BY-SA 3.0, link back to the article',
    freshness: 'COMMUNITY_GUIDE_NOT_LIVE; page revision date surfaced where available',
    parserKind: 'MEDIAWIKI_JSON',
    guardNotes: 'Keyless read; descriptive User-Agent, search/extract bounded, at most one article fetch per 30s per reuse guidance, share-alike on redistributed text; no mirror/framing.',
    fallback: 'NO_DATA guides; NPS leg (key stored, tap/probe) for US parks, never invented guide content',
    evidence: 'global-database-categories tourism DISCOVERED; en.wikivoyage.org reuse/API guidance',
    probeOwed: 'Dated probe (one search, small limit) recording UA/rate behaviour' }),
  L({ id: 'celestrak.gp', provider: 'CelesTrak GP orbital elements', category: 'space',
    urlTemplate: 'https://celestrak.org/NORAD/elements/gp.php?CATNR={NORAD_ID}&FORMAT=CSV',
    licence: 'US-government GP/SATCAT data via CelesTrak under its published usage policy (official celestrak.org usage policy, read 2026-12-30); no bulk redistribution as own data',
    attribution: 'Orbital elements: CelesTrak (celestrak.org), USSF catalogue data',
    freshness: 'EPOCH_ELEMENTS_UPDATED_~2H; propagated position is PREDICTED from epoch, never live-measured',
    parserKind: 'CSV',
    guardNotes: 'Keyless; CSV preferred over JSON per usage policy, cache at least one 2h update cycle, single-object/small-group queries only, stop on any non-200 and report — never retry-loop; 6-digit catalogue numbers need OMM/CSV not TLE.',
    fallback: 'NO_DATA elements; WhereTheISS leg already wired for ISS position',
    evidence: 'global-database-categories space CATALOG; official CelesTrak GP documentation + usage policy',
    probeOwed: 'Dated probe (one CATNR, FORMAT=CSV) recording epoch + cache headers' }),
  L({ id: 'dexscreener.pairs', provider: 'DexScreener pairs', category: 'crypto-dex-cex',
    urlTemplate: 'https://api.dexscreener.com/latest/dex/search?q={QUERY}',
    licence: 'DexScreener API Terms (2023-08-18): commercial and non-commercial use allowed; revocable, no competing product, no reselling/making API available to third parties',
    attribution: 'DEX pair data: DexScreener (dexscreener.com)',
    freshness: 'NEAR_REALTIME_INDEX; pair timestamps/liquidity surfaced, thin liquidity flagged, never a price promise',
    parserKind: 'JSON',
    guardNotes: 'Keyless, documented 300 req/min pair endpoints — MTI6 stays far below, tap-to-fetch + cache, 429 hard stop; observation only, CAN_EXECUTE=false, no trade/route from this leg. Client seams exist (live-feeds-keyless) — gateway leg is new.',
    fallback: 'NO_DATA pairs; DefiLlama/GeckoTerminal legs, UNKNOWN never zero liquidity',
    evidence: 'global-database-categories crypto CATALOG; docs.dexscreener.com API terms/reference',
    probeOwed: 'Dated probe (one search query) recording rate/attribution behaviour' }),
  L({ id: 'geckoterminal.pools', provider: 'GeckoTerminal pools (CoinGecko)', category: 'crypto-dex-cex',
    urlTemplate: 'https://api.geckoterminal.com/api/v2/networks/{NETWORK}/trending_pools?page=1',
    licence: 'CoinGecko API Terms govern keyless GeckoTerminal endpoints; attribution required; keyless tier not recommended for production (official docs.coingecko.com keyless page, read 2026-12-30)',
    attribution: 'Powered by CoinGecko / GeckoTerminal, visible where pool data shows',
    freshness: 'NEAR_REALTIME_INDEX; pool reserve/volume timestamps surfaced',
    parserKind: 'JSON',
    guardNotes: 'Keyless shared-IP pool ~5 calls/min dynamic — tap-to-fetch only, long cache, never scheduled polling, 429 hard stop no retry; observation only. Client seam exists (live-feeds-keyless) — gateway leg is new.',
    fallback: 'NO_DATA pools; DexScreener/DefiLlama legs, never blended pool numbers',
    evidence: 'global-database-categories crypto CATALOG; official CoinGecko keyless public API docs',
    probeOwed: 'Dated single probe (one network) — do not re-probe inside the shared-pool minute' }),
  L({ id: 'official-rss.feed', provider: 'Official RSS/Atom feeds (allowlisted)', category: 'news',
    urlTemplate: 'https://{ALLOWLISTED_OFFICIAL_FEED_HOST}/{ALLOWLISTED_FEED_PATH}',
    licence: 'Publisher terms per feed; headline/snippet/link-out only unless a feed licence explicitly allows more — licence recorded per allowlisted feed',
    attribution: 'Headline via {publisher}, link to original article',
    freshness: 'FEED_PUBLISH_TIME; item pubDate surfaced, absent = UNKNOWN_FRESHNESS never LIVE',
    parserKind: 'RSS_XML',
    guardNotes: 'Keyless public feeds only from an integrator allowlist of official paper/TV/gov feeds; no arbitrary URL fetch (SSRF guard), bounded items, article text never scraped, paywall/login feeds excluded.',
    fallback: 'NO_DATA headlines; GDELT/AlterLab legs, never a scraped substitute',
    evidence: 'global-database-categories news CATALOG (official RSS chain); universal-connector FILE_DATASET/MANUAL families',
    probeOwed: 'Integrator allowlists first feeds with licence notes, then dated probe per feed host' }),
];

/* ---- Already in: checked, cited, NOT rebuilt ---------------- */
export interface KeylessHookupRow {
  id: string; name: string;
  disposition: 'ALREADY' | 'TAP' | 'AVOID' | 'GAP';
  truth: string; evidence: string; nextStep: string;
  faded: boolean; inert: boolean; canExecute: false;
}
const R = (r: Omit<KeylessHookupRow, 'canExecute'>): KeylessHookupRow =>
  ({ ...r, canExecute: false });

export const KEYLESS_HOOKUP_ALREADY: KeylessHookupRow[] = [
  R({ id: 'already-commons', name: 'Wikimedia Commons search', disposition: 'ALREADY', faded: false, inert: false,
    truth: 'Keyless MediaWiki leg already defined (commons.search); per-file licence governs display.',
    evidence: 'src/api-get-b-keyless.ts; gateway census commons family',
    nextStep: 'Dated probe record already owed there; no duplicate leg.' }),
  R({ id: 'already-edgar', name: 'SEC EDGAR filings', disposition: 'ALREADY', faded: false, inert: false,
    truth: 'Keyless official filings leg already in gateway census (edgar family).',
    evidence: 'src/gateway-action-census.ts edgar; global-db business DISCOVERED is stale vs census',
    nextStep: 'None in this lane.' }),
  R({ id: 'already-archive', name: 'Internet Archive search', disposition: 'ALREADY', faded: false, inert: false,
    truth: 'Keyless search leg already defined; per-item licence UNKNOWN stays UNKNOWN.',
    evidence: 'gateway census archive family; global-db education CATALOG',
    nextStep: 'Per-item licence ledger before display-as-ours.' }),
  R({ id: 'already-sports-f1', name: 'OpenF1 + Jolpica F1', disposition: 'ALREADY', faded: false, inert: false,
    truth: 'Both keyless legs configured untested in matrix; dated probes owed there.',
    evidence: 'src/api-full-hookup-matrix.ts openf1/jolpica WIRED_KEYLESS_UNTESTED',
    nextStep: 'One dated probe each, 429 hard stop.' }),
  R({ id: 'already-launchlibrary', name: 'Launch Library 2', disposition: 'ALREADY', faded: false, inert: false,
    truth: 'Keyless leg configured untested in matrix.',
    evidence: 'src/api-full-hookup-matrix.ts launchlibrary WIRED_KEYLESS_UNTESTED',
    nextStep: 'Dated probe owed there.' }),
  R({ id: 'already-opensky', name: 'OpenSky Network', disposition: 'ALREADY', faded: false, inert: false,
    truth: 'Gateway family exists; 2026-12-27 gateway 502 recorded, not retried; adsb.lol carries aviation.',
    evidence: 'gateway census opensky; global-db aviation DISCOVERED',
    nextStep: 'Single-bbox dated recheck only.' }),
  R({ id: 'already-nyc-socrata', name: 'NYC Open Data (Socrata)', disposition: 'ALREADY', faded: false, inert: false,
    truth: 'Gateway nyc family exists; universal profile CATALOG_ONLY is the profile view, not a missing leg.',
    evidence: 'gateway census nyc; universal-connector nyc-open-data profile',
    nextStep: 'None in this lane.' }),
  R({ id: 'already-kraken-ws', name: 'Kraken public WebSocket', disposition: 'ALREADY', faded: false, inert: false,
    truth: 'Keyless WS profile KEYLESS_WIRED_UNMEASURED; REST licence is separate (gap row below).',
    evidence: 'universal-connector kraken-ws profile',
    nextStep: 'Dated measurement owed there.' }),
  R({ id: 'already-research30', name: 'Research30 six keyless legs', disposition: 'ALREADY', faded: false, inert: false,
    truth: 'AllRatesToday, PocketWorld, envstreams-licensed, DryScout, AlterLab, phishfeed already CONFIGURED_UNTESTED with handler.',
    evidence: 'src/research30-legs.ts; gateway census families allratestoday..phishfeed',
    nextStep: 'Dated Deploy Preview probes owed there.' }),
  R({ id: 'already-manual-import', name: 'Manual CSV/file import', disposition: 'ALREADY', faded: true, inert: true,
    truth: 'Owner-supplied file/paste route already profiled MANUAL_IMPORT_ONLY; freshness = import date.',
    evidence: 'universal-connector manual-csv-import profile (auth G)',
    nextStep: 'Panel import surface is integrator work; no new leg definition.' }),
  R({ id: 'already-github-openmeteo', name: 'GitHub public API + Open-Meteo', disposition: 'ALREADY', faded: false, inert: false,
    truth: 'Both auth-A profiles CONNECTED_MEASURED in universal registry; gateway families exist.',
    evidence: 'universal-connector profiles; gateway census github/openmeteo',
    nextStep: 'None in this lane.' }),
  R({ id: 'already-semanticscholar', name: 'Semantic Scholar', disposition: 'ALREADY', faded: true, inert: true,
    truth: 'Gateway family exists; unauthenticated pool RATE_LIMITED 429 recorded — hard stop, no retry, no fallback hop invented.',
    evidence: 'src/api-full-hookup-matrix.ts semanticscholar RATE_LIMITED',
    nextStep: 'Owner key tap only if he rules; otherwise stays faded.' }),
];

/* ---- Tap queue: keyed/OAuth/paid/approval, faded inert ------ */
export const KEYLESS_HOOKUP_TAP: KeylessHookupRow[] = [
  ['tap-geonames', 'GeoNames', 'Free account/username required; licence verify before use.'],
  ['tap-flickr', 'Flickr', 'API key required; licence per-photo, never blanket.'],
  ['tap-windy', 'Windy Webcams + weather', 'Free key required; webcam terms link-back/credit/no cache, stills never live video.'],
  ['tap-cesium', 'Cesium ion', 'Owner token; Community quota steps down, never charges.'],
  ['tap-marinetraffic', 'MarineTraffic', 'Keyed/paid tiers; no key fetch without owner ruling.'],
  ['tap-aishub', 'AISHub / Open Waters', 'Keyed; coverage shrinking 2027-01-01, verify before any tap.'],
  ['tap-guardian', 'Guardian API', 'Free key, owner tap; key paste + TEST LIVE owed per repo queue.'],
  ['tap-opencorporates', 'OpenCorporates', 'Keyed; global company registry gap stays faded until tap.'],
  ['tap-courtlistener', 'CourtListener', 'Free account; stored is not connected until masked paste + dated test.'],
  ['tap-key-stored-probes', 'OpenAQ / EIA / NREL / NPS / Congress / Census / NASA APOD', 'Keys already stored per matrix KEY_STORED rows — not connected, not tested; dated probes are the owner-visible next step, no new signup.'],
  ['tap-openchargemap', 'OpenChargeMap', 'Free key queue; EV charger leg faded until tap + probe.'],
  ['tap-entsoe', 'ENTSO-E / grid operators', 'Keyed/token; no live grid truth wired.'],
  ['tap-ridb', 'RIDB recreation.gov', 'Phone-required signup blocked; owner phone tap only, never bypassed.'],
  ['tap-opentripmap', 'OpenTripMap', 'Keyed POI; Wikivoyage keyless leg covers guides meanwhile.'],
  ['tap-reliefweb', 'ReliefWeb API v2', 'Pre-approved appname required since 2025-11-01 (official apidoc); owner request form + approval email, then dated probe. Repo handler already skipped it for this reason.'],
  ['tap-datagov', 'data.gov catalog API', 'Official GSA docs require api.data.gov key (x-api-key); old CKAN keyless path conflicts with 2026 catalog migration reports — tap-queue, never wire on conflicting evidence.'],
  ['tap-thesportsdb', 'TheSportsDB', 'Shared free test key in URL is testing-only; production/livescores premium — owner ruling before any paid tier.'],
  ['tap-earthcam', 'EarthCam', 'No public API; embed needs paid licence — owner ruling, never embed-as-ours.'],
  ['tap-noozra', 'Noozra headlines', 'Key + saved card, personal/non-commercial free tier (research30 catalog); AlterLab covers headlines.'],
  ['tap-copernicus-download', 'Copernicus product download', 'Catalogue leg wired-new above; byte download needs free account + credentials — owner tap only.'],
].map(([id, name, truth]) => R({ id, name, disposition: 'TAP', faded: true, inert: true,
  truth, evidence: 'global-database-categories / research30 catalog / official docs read 2026-12-30',
  nextStep: 'Owner tap only: official signup screen prepared, secure paste, then dated TEST LIVE; skip on hard captcha/charge/ID beyond ruling.' }));

/* ---- Avoid: do-not-get / terms-barred for MTI6 display ------ */
export const KEYLESS_HOOKUP_AVOID: KeylessHookupRow[] = [
  R({ id: 'avoid-newsapi', name: 'NewsAPI.org', disposition: 'AVOID', faded: true, inert: true,
    truth: 'Free tier dev-only, no production use (repo DO_NOT_GET); never queue.',
    evidence: 'global-db news DO_NOT_GET; universal-connector newsapi-org DO_NOT_GET',
    nextStep: 'None. GDELT/AlterLab/RSS legs cover headlines.' }),
  R({ id: 'avoid-aisstream', name: 'AISStream', disposition: 'AVOID', faded: true, inert: true,
    truth: 'Shutting down 2026-12-31, new keys disabled; never foundation/fallback.',
    evidence: 'global-db maritime DO_NOT_GET; universal-connector aisstream DEAD_ENDING',
    nextStep: 'None. Digitraffic AIS + per-region official AIS only.' }),
  R({ id: 'avoid-coinbase-display', name: 'Coinbase Exchange market-data display', disposition: 'AVOID', faded: true, inert: true,
    truth: 'Keyless public data, but Market Data Terms limit use to own personal/research purposes and bar redistribution/display outside the organisation without written consent — MTI6 display would breach; link-out only.',
    evidence: 'Coinbase Market Data Terms summary read 2026-12-30; global-db crypto CATALOG',
    nextStep: 'Written consent or authorised redistribution partner only; otherwise never wire for display.' }),
];

/* ---- Gap: licence UNKNOWN / personal-only / undocumented ---- */
export const KEYLESS_HOOKUP_GAP: KeylessHookupRow[] = [
  ['gap-skyline', 'Skyline Webcams', 'Licence UNKNOWN/unverified; catalog link-out only, never embed-as-ours.'],
  ['gap-adsb-exchange', 'ADS-B Exchange', 'Terms UNKNOWN in repo and not verified lawful for MTI6; DISCOVERED only, adsb.lol carries.'],
  ['gap-511-mixed', '511 / DOT incident feeds (mixed)', 'Per-state terms; 511NY approval-required; wire per-agency only after terms recorded.'],
  ['gap-rainviewer', 'RainViewer radar', 'Keyless but free API is personal/educational/small-community only, attribution required, commercial terms case-by-case — faded until owner ruling/commercial terms; client seams must not be presented as commercial-cleared.'],
  ['gap-nhl-mlb', 'NHL / MLB official stats APIs', 'Keyless but undocumented; terms personal/non-commercial/non-bulk — catalog faded, scores never invented.'],
  ['gap-kraken-rest', 'Kraken public REST', 'Keyless public endpoints, but no reuse licence stated; market-data licensing contact exists — ask before display/redistribution. WS profile already-in is separate.'],
  ['gap-cams', 'Copernicus Atmosphere / CAMS', 'Auth/licence UNKNOWN in repo; DISCOVERED until terms proven.'],
  ['gap-oaio', 'OAIO sentiment', 'Licence UNKNOWN/conflicting (research30); never a trading signal.'],
  ['gap-zachlagden', 'zachlagden malicious list', 'Mixed upstream licences incl. CC BY-NC/GPL, too large for bounded verdict; warn-tier link-out only.'],
  ['gap-envstreams-19', 'Live Environment Streams 19 unlicensed sources', 'No licence found/unclear/unread; never surfaced by the licensed-subset leg.'],
  ['gap-bot-ops-internal', 'Bot Ops internal registries', 'Heartbeat/Tool Router/Bot DNA are internal truth surfaces (WORKERS ACTIVE = fresh heartbeats only, ships 0/NOT_CONNECTED); no external keyless leg to wire.'],
  ['gap-external-bot-apis', 'External bot/agent APIs', 'Keyed mostly, licence UNKNOWN per provider; never claim worker counts without heartbeats.'],
].map(([id, name, truth]) => R({ id, name, disposition: 'GAP', faded: true, inert: true,
  truth, evidence: 'global-database-categories / research30 catalog / official terms read 2026-12-30',
  nextStep: 'Licence/terms audit from primary source first; only then propose wiring or tap-queue.' }));

/* ---- Integrator rows (shared files, NOT edited in this lane) - */
export const KEYLESS_HOOKUP_INTEGRATOR_ROWS = KEYLESS_HOOKUP_LEGS.map((l) => ({
  censusFamily: l.id.split('.')[0],
  censusAction: l.id,
  handler: 'netlify/functions/mti6-proxy-keyless-20261230.mjs (integrator creates; one upstream call per action, allowlisted params, bounded rows, 429 hard stop)',
  provider: l.provider,
  keyEnvNames: [] as string[],
  matrixStatus: 'WIRED_KEYLESS_UNTESTED',
  legState: KEYLESS_HOOKUP_STATE,
  panel: `Render CONFIGURED_UNTESTED + attribution "${l.attribution}" + freshness "${l.freshness}"; faded/inert until dated probe passes`,
  probeOwed: l.probeOwed,
}));

export function keylessHookupCounts() {
  const wiredNew = KEYLESS_HOOKUP_LEGS.length;
  const already = KEYLESS_HOOKUP_ALREADY.length;
  const tap = KEYLESS_HOOKUP_TAP.length;
  const avoid = KEYLESS_HOOKUP_AVOID.length;
  const gap = KEYLESS_HOOKUP_GAP.length;
  return { wiredNew, already, tap, avoid, gap,
    total: wiredNew + already + tap + avoid + gap,
    canExecute: KEYLESS_HOOKUP_CAN_EXECUTE };
}

export function keylessHookupProblems(): string[] {
  const p: string[] = []; const seen = new Set<string>();
  for (const l of KEYLESS_HOOKUP_LEGS) {
    if (seen.has(l.id)) p.push(`duplicate ${l.id}`); seen.add(l.id);
    if (l.state !== 'CONFIGURED_UNTESTED') p.push(`${l.id} state promoted`);
    if (l.canExecute !== false) p.push(`${l.id} canExecute promoted`);
    if (!l.urlTemplate.startsWith('https://')) p.push(`${l.id} urlTemplate must be https`);
    if (/api[_-]?key=|token=|secret|password/i.test(l.urlTemplate)) p.push(`${l.id} secret-shaped url`);
    if (/^UNKNOWN/i.test(l.licence)) p.push(`${l.id} UNKNOWN licence wired`);
    if (!l.licence || !l.attribution || !l.freshness || !l.guardNotes || !l.fallback || !l.evidence || !l.probeOwed)
      p.push(`${l.id} missing licence/attribution/freshness/guard/fallback/evidence/probe`);
    if (/\bLIVE\b/.test(l.freshness) && !/NOT_LIVE|NEVER|not live/i.test(l.freshness))
      p.push(`${l.id} freshness claims LIVE`);
  }
  for (const row of [...KEYLESS_HOOKUP_ALREADY, ...KEYLESS_HOOKUP_TAP,
    ...KEYLESS_HOOKUP_AVOID, ...KEYLESS_HOOKUP_GAP]) {
    if (seen.has(row.id)) p.push(`duplicate ${row.id}`); seen.add(row.id);
    if (row.canExecute !== false) p.push(`${row.id} canExecute promoted`);
    if (row.disposition !== 'ALREADY' && (!row.faded || !row.inert))
      p.push(`${row.id} must stay faded/inert`);
    if (!row.truth || !row.evidence || !row.nextStep) p.push(`${row.id} incomplete`);
  }
  const c = keylessHookupCounts();
  if (c.wiredNew + c.already + c.tap + c.avoid + c.gap !== c.total)
    p.push('counts do not sum');
  if (KEYLESS_HOOKUP_INTEGRATOR_ROWS.length !== KEYLESS_HOOKUP_LEGS.length)
    p.push('integrator rows != legs');
  if (KEYLESS_HOOKUP_CAN_EXECUTE !== false) p.push('CAN_EXECUTE promoted');
  return p;
}
