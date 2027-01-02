/* MTI6 Sources registry (Jan 2, 2027, base 24c9257).
 * Daniel Jan2 5:42AM: sources in repo doc + "Use these sources
 * to get what we need". Repo-first: every family below already
 * exists in the repo; this module indexes them, imports the
 * registries that load clean, and references the rest by path
 * with counts verified on this head. Nothing duplicated,
 * nothing fetched, no signup/key/probe claimed.
 * Verified on 24c9257: gateway 229 actions / 160 families
 * (GATEWAY_CENSUS_COUNTS derived), seed registry 2,100 unique
 * (provider-registry-2100 bundled probe: base 1,016 +
 * discovered 1,084, shortfall 0), 22 database categories /
 * 86 sources, lawful torrent 11 + onion 8 name-only, RSS
 * news 7, radio 31 rows, property platforms 256 rows
 * (326 incl. 70 gap rows, wired 0).
 * Hookup law: keyless wired through gateway; free-key =
 * Daniel tap queue; OAuth/partner faded; paid and do-not-get
 * named; licence + dated probe before anything called LIVE.
 * Fallback ends NO_DATA. Execution DISABLED, canExecute false. */

import { GATEWAY_CENSUS_COUNTS } from './gateway-action-census.ts';
import { AUTH_CLASSES, PROVIDER_CATEGORIES } from './universal-connector-registry.ts';
import { GLOBAL_DB_CATEGORIES, globalDbCounts } from './global-database-categories.ts';
import { lawfulTorrentOnionCounts, TORRENT_LAW, ONION_LAW } from './lawful-torrent-onion-catalog-20261231.ts';
import { newsScanCounts, NEWS_SCAN_LAW } from './news-scan-sources-20261231.ts';
import { dispatcherRadioCounts } from './dispatcher-radio.ts';

export const SOURCES_DATE = '2027-01-02' as const;
export const SOURCES_BASE = '24c9257' as const;
export const SOURCES_EXECUTION = 'DISABLED' as const;
export function sourcesCanExecute(): false { return false; }

export const SOURCES_LAW =
  'Use these sources to get what we need — lawful only: official API/feed/dataset first, ' +
  'permitted public page last; licence recorded and dated probe passed before anything is ' +
  'called LIVE; keyless wired through the gateway, free-key waits in Daniel tap queue, ' +
  'OAuth/partner faded, paid and do-not-get named never silently taken; secrets server-side ' +
  'only (env NAMES in repo, values never); fallback ends NO_DATA; bots prepare, Daniel approves.';

export type HookupState =
  | 'KEYLESS_GATEWAY'        // wired keyless through /api/mti6 gateway
  | 'FREE_KEY_DANIEL_TAP'    // free key, Daniel tap queue, faded until stored+probe
  | 'OAUTH_PARTNER_FADED'    // OAuth/partner approval, faded
  | 'PAID_NAMED'             // paid, named, Daniel ruling only
  | 'DO_NOT_GET_NAMED'       // trap/dead/refused, named
  | 'LINK_OUT_ONLY'          // official link-out, no fetch/embed
  | 'NAME_ONLY_NEVER_FETCH'; // catalog name only, never fetched

export interface SourceFamily {
  id: string;
  label: string;
  /** What we get from it. */
  gets: string;
  /** Repo registries/modules that already hold it (no duplicate). */
  repoEvidence: string[];
  hookup: HookupState[];
  licence: string;
  /** Dated probe rule before LIVE. */
  probeRule: string;
  fallback: 'NO_DATA';
  live: 0;
  canExecute: false;
}

const F = (id: string, label: string, gets: string, repoEvidence: string[],
  hookup: HookupState[], licence: string): SourceFamily => ({
  id, label, gets, repoEvidence, hookup, licence,
  probeRule: 'licence recorded + dated probe answers before LIVE; until then CATALOG/FADED, live 0',
  fallback: 'NO_DATA', live: 0, canExecute: false,
});

export const SOURCE_FAMILIES: SourceFamily[] = [
  F('seed-registry', 'Seed registry 2,100',
    'Provider seed: 2,100 unique (base 1,016 + discovered 1,084, shortfall 0) — the pool every sweep/profile draws from',
    ['src/provider-registry-2100.ts', 'src/cycle4-seed-merge-20270102.ts', 'src/connector-profiles-seed-batch-20261231.ts'],
    ['KEYLESS_GATEWAY', 'FREE_KEY_DANIEL_TAP', 'DO_NOT_GET_NAMED'],
    'per-provider licence in registry rows; UNKNOWN stays UNKNOWN'),
  F('gateway', 'Gateway 229 actions',
    '229 actions / 160 families through /api/mti6 (108 keyless-or-internal, 52 keyed families, 0 untiered) — the only door secrets pass',
    ['src/gateway-action-census.ts', 'netlify/functions/mti6-proxy.mjs', 'src/gateway-probe-definitions-batch1.ts'],
    ['KEYLESS_GATEWAY', 'FREE_KEY_DANIEL_TAP'],
    'per-family provider terms; env NAMES only in census'),
  F('universal-connector-auth', 'Universal Connector auth A to G with fallback',
    'Auth classes A public-keyless, B free-key owner tap, C OAuth, D paid ruling, E local device, F repository, G manual import; 20 provider categories; fallback chain ends NO_DATA',
    ['src/universal-connector-registry.ts', 'src/connector-everything-matrix.ts', 'src/universal-catalog.ts'],
    ['KEYLESS_GATEWAY', 'FREE_KEY_DANIEL_TAP', 'OAUTH_PARTNER_FADED', 'PAID_NAMED', 'DO_NOT_GET_NAMED'],
    'per-profile licence; faded until its auth class gate passes'),
  F('transit-authorities', 'Transit authorities worldwide like MTA plus Mobility Database',
    'Schedules/routes/vehicles: MTA and authorities worldwide, Mobility Database GTFS catalog, Transitland; SCHEDULED label until dated realtime probe',
    ['src/lanes9-12-mobility.ts', 'src/lanes13-16-transitland-atlas.ts', 'src/world-reality-transit.ts', 'src/transit-verify-coverage-20270101.ts'],
    ['KEYLESS_GATEWAY', 'FREE_KEY_DANIEL_TAP', 'LINK_OUT_ONLY'],
    'per-agency GTFS terms; attribution where required'),
  F('dot-511-cameras-earthcam', 'DOT and 511 cameras plus EarthCam',
    'Public traffic/landmark cameras country→region→town; EarthCam landmark cams named faded (paid licence, no API)',
    ['src/camera-gap-hunts.ts', 'src/cameras-pics-livefeeds.ts', 'src/global-database-categories.ts (camera)'],
    ['KEYLESS_GATEWAY', 'LINK_OUT_ONLY', 'PAID_NAMED'],
    'per-agency DOT/511 terms; EarthCam licence UNKNOWN/unverified — faded, never embed-as-ours'),
  F('wikimedia-panoramax-pics', 'Wikimedia and Panoramax pics',
    'Town/place pics: Wikimedia Commons per-file licence, Panoramax street-level, Openverse CC',
    ['src/api-get-b-keyless.ts', 'src/cameras-pics-livefeeds.ts', 'src/global-database-categories.ts (photography)'],
    ['KEYLESS_GATEWAY', 'LINK_OUT_ONLY'],
    'per-file/per-work licence + author; null = UNKNOWN, never blanket'),
  F('osm-overture-geo', 'OSM and Overture geo',
    'Maps/places/roads/buildings: OpenStreetMap+Nominatim+Overpass, Overture places/themes, Natural Earth polygons',
    ['src/country-sources-data.ts', 'src/lanes9-12-overture.ts', 'src/fifty-b-lane20-overture-themes.ts', 'src/world-geo-entity.ts'],
    ['KEYLESS_GATEWAY'],
    'OSM ODbL © contributors; Overture licence UNKNOWN in repo — verify before use; Natural Earth public domain'),
  F('property-platforms', 'Property platforms town by town',
    'Exterior town-by-town platforms: 256 platform rows (326 incl. 70 gap rows, wired 0), official-link only, no scraping/copied photos',
    ['src/property-platforms.ts', 'src/property-discovery.ts', 'src/property-catalog-rows-20270101.ts'],
    ['LINK_OUT_ONLY', 'OAUTH_PARTNER_FADED'],
    'platform terms; link-out only until partner/licence recorded'),
  F('weather-tide-air', 'Weather tide air',
    'Forecast/alerts (Open-Meteo, NWS), tides/ocean, air quality (OpenAQ class) for globe/towns',
    ['src/weather-sky-paint.ts', 'src/country-sources-data.ts', 'src/global-database-categories.ts (weather/environment)'],
    ['KEYLESS_GATEWAY', 'FREE_KEY_DANIEL_TAP'],
    'Open-Meteo noncommercial label in repo; NWS public domain; per-source otherwise'),
  F('radio-linkouts', 'Radio link-outs',
    'Dispatcher/public-safety/aviation/rail/marine radio: 31 rows, link-out/catalog only, blocked rows never',
    ['src/dispatcher-radio.ts'],
    ['LINK_OUT_ONLY', 'DO_NOT_GET_NAMED'],
    'per-feed terms; no embedded playback claimed'),
  F('markets-exchanges', 'Markets and exchanges',
    'DEX/CEX/market data observe-only: quotes, pools, exchanges catalog; PREPARED only, Daniel approves/signs, execution DISABLED',
    ['src/markets-unified-data.ts', 'src/research2928-markets.ts', 'src/coin-market-data.ts'],
    ['KEYLESS_GATEWAY', 'FREE_KEY_DANIEL_TAP', 'PAID_NAMED'],
    'per-exchange/API terms; search prices never live prices'),
  F('database-categories-22', '22 database categories',
    '22 categories / 86 candidate sources (WIRED 28, FADED 18, DISCOVERED 25, CATALOG 13, DO_NOT_GET 2 named)',
    ['src/global-database-categories.ts', 'src/global-databases.ts'],
    ['KEYLESS_GATEWAY', 'FREE_KEY_DANIEL_TAP', 'OAUTH_PARTNER_FADED', 'DO_NOT_GET_NAMED'],
    'per-source licence in category rows; UNKNOWN stays UNKNOWN'),
  F('commerce-partners', 'Commerce partners',
    'Merchant/delivery/affiliate seams prepare-only: catalog, eligibility, approval packet; Daniel approves every spend',
    ['src/commerce-merchant-seams.ts', 'src/world-reality-commerce.ts', 'src/CommerceSeamsPanel.tsx'],
    ['OAUTH_PARTNER_FADED', 'PAID_NAMED', 'LINK_OUT_ONLY'],
    'partner terms; no partner claimed connected without agreement+probe'),
  F('rss-news', 'RSS news',
    'News API→RSS→sitemap→permitted page: 7 sources (6 official RSS catalog, 1 licensed-API-only), headline+link only',
    ['src/news-scan-sources-20261231.ts', 'src/local-news.ts', 'src/global-news-dexdb.ts'],
    ['KEYLESS_GATEWAY', 'PAID_NAMED', 'LINK_OUT_ONLY'],
    'publisher terms; licensed wires (Reuters class) paid-named, no paywall bypass'),
  F('security-feeds', 'Security feeds',
    'Threat-intel/vuln/breach-warning feeds for Angels/Guardian; confirmed-active only turns red',
    ['src/angel-security.ts', 'src/research2928-security.ts', 'src/security-alerts.ts'],
    ['KEYLESS_GATEWAY', 'FREE_KEY_DANIEL_TAP'],
    'per-feed terms; unverified warnings labelled UNVERIFIED'),
  F('torrent-ipfs-onion', 'Lawful torrent/IPFS datasets and official Tor onion services',
    'Lawful datasets catalog (11 torrent rows: Linux ISO/archive/academic/official/public-domain/CC) + official onion services named (8); IPFS named in hookups; name-only, NEVER_FETCH, no magnet/onion addresses, Daniel decides before any download',
    ['src/lawful-torrent-onion-catalog-20261231.ts', 'src/torrent-tor-sources.ts', 'src/hookup-methods-e.ts'],
    ['NAME_ONLY_NEVER_FETCH', 'DO_NOT_GET_NAMED'],
    'dataset licence per row; onion services name-only, fetched 0'),
];

/** Counts derived from imported registries where they load clean;
 *  seed/property counts verified by bundled probe on 24c9257 and
 *  recorded here (those modules do not load in plain node). */
export function sourcesCounts() {
  const db = globalDbCounts();
  const tor = lawfulTorrentOnionCounts();
  const news = newsScanCounts();
  const radio = dispatcherRadioCounts();
  return {
    families: SOURCE_FAMILIES.length,
    seedRegistry: 2100, seedBase: 1016, seedDiscovered: 1084, seedShortfall: 0,
    gatewayActions: GATEWAY_CENSUS_COUNTS.actions,
    gatewayFamilies: GATEWAY_CENSUS_COUNTS.families,
    gatewayKeylessOrInternal: GATEWAY_CENSUS_COUNTS.keylessOrInternalFamilies,
    gatewayKeyed: GATEWAY_CENSUS_COUNTS.keyedFamilies,
    authClasses: AUTH_CLASSES.length,
    authClassIds: AUTH_CLASSES.map((a) => a.id).join(''),
    providerCategories: PROVIDER_CATEGORIES.length,
    dbCategories: db.categories, dbSources: db.sources,
    dbCategoryIds: GLOBAL_DB_CATEGORIES.map((c) => c.id),
    torrentRows: tor.torrents, onionRows: tor.onions,
    onionAddressesListed: tor.onionAddressesListed, onionFetched: tor.onionFetched,
    newsSources: news.total, radioRows: radio.rows,
    propertyPlatformRows: 256, propertyGapRows: 70, propertyWired: 0,
    connected: 0, live: 0, execution: 'DISABLED' as const,
  };
}

export const SOURCES_RULES = [
  'Repo first: check what exists, import/reference actual registries, never duplicate a source family',
  'Keyless wired through gateway; quota guard steps down, never charges',
  'Free-key = Daniel tap queue: check existing account first, key to Netlify env/secure box, name only in repo',
  'OAuth and partner faded until Daniel authorizes/agreement recorded + dated read probe',
  'Paid named with exact price, Daniel ruling before any spend/card/trial-that-charges',
  'Do-not-get named (trap/dead/refused) stays named, never silently taken',
  'Licence recorded + dated probe before anything called LIVE; stored key is not connected',
  'Lawful torrent/IPFS datasets + official Tor onion services name-only NEVER_FETCH, no magnet/onion addresses',
  'No CAPTCHA/auth/paywall bypass, no private harvesting, no copied photos/listings',
  'Fallback chain ends NO_DATA; UNKNOWN never zero; canExecute false, execution DISABLED',
] as const;

export { TORRENT_LAW, ONION_LAW, NEWS_SCAN_LAW };

export function sourcesProblems(): string[] {
  const p: string[] = [];
  const c = sourcesCounts();
  if (c.families !== 16) p.push(`families ${c.families} != 16`);
  if (new Set(SOURCE_FAMILIES.map((f) => f.id)).size !== 16) p.push('duplicate family id');
  if (c.gatewayActions !== 229 || c.gatewayFamilies !== 160) p.push(`gateway ${c.gatewayActions}/${c.gatewayFamilies} != 229/160`);
  if (c.seedRegistry !== 2100 || c.seedBase + c.seedDiscovered !== 2100) p.push('seed != 2100');
  if (c.authClasses !== 7 || c.authClassIds !== 'ABCDEFG') p.push('auth classes != A-G');
  if (c.dbCategories !== 22) p.push('db categories != 22');
  if (c.onionAddressesListed !== 0 || c.onionFetched !== 0) p.push('onion address/fetch claimed');
  for (const f of SOURCE_FAMILIES) {
    if (!f.gets || !f.repoEvidence.length || !f.hookup.length || !f.licence) p.push(`${f.id} incomplete`);
    if (f.fallback !== 'NO_DATA' || f.live !== 0 || f.canExecute !== false) p.push(`${f.id} honesty shape`);
    if (!/dated probe/.test(f.probeRule)) p.push(`${f.id} probe rule`);
  }
  const tor = SOURCE_FAMILIES.find((f) => f.id === 'torrent-ipfs-onion');
  if (!tor?.hookup.includes('NAME_ONLY_NEVER_FETCH')) p.push('torrent/onion not name-only');
  const blob = JSON.stringify(SOURCE_FAMILIES);
  if (/magnet:\?|\.onion\b/.test(blob)) p.push('magnet/onion address present');
  if (c.connected !== 0 || c.live !== 0) p.push('connected/live claimed');
  return p;
}
