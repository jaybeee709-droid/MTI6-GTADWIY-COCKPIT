/* MTI6 HOW-TO-GET playbook (Jan 2, 2027, base 24c9257).
 * Daniel Jan2 5:46AM: "Everything u kno how to get from these
 * sources providers in all sections put it in our repo too as u
 * use them to build towns but put them in the repo so my bots
 * and the the other chat know how to build the towns and
 * platform add the stuff that on to the stuff thats there in
 * the repo to make it better"
 * EXTENDS docs/TOWN-BUILD-METHOD-2027-01-02.md (landed) and
 * docs/SOURCES-2027-01-02.md (sources lane, staged
 * lanes-sources-20270102, integrates with this lane) — neither
 * duplicated nor replaced. This module is the per-section
 * recipe book: which source, exactly how to get it, fallback
 * ending NO_DATA, licence, dated probe before LIVE, trap,
 * cost exact, rate UNKNOWN unless proven.
 * Counts imported from actual registries on this head:
 * gateway 229 actions / 160 families, auth A-G, 20 provider
 * categories, 22 database categories / 86 sources, torrent
 * 11 + onion 8 name-only, RSS news 7, town method 12 steps.
 * No connectivity invented: connected 0, live 0 here, no
 * signup/key/probe claimed, no secrets. Execution DISABLED,
 * canExecute false everywhere. */

import { GATEWAY_CENSUS_COUNTS } from './gateway-action-census.ts';
import { AUTH_CLASSES, PROVIDER_CATEGORIES } from './universal-connector-registry.ts';
import { globalDbCounts } from './global-database-categories.ts';
import { lawfulTorrentOnionCounts } from './lawful-torrent-onion-catalog-20261231.ts';
import { newsScanCounts } from './news-scan-sources-20261231.ts';
import { townBuildMethodCounts, TOWN_PIPELINE } from './town-build-method-20270102.ts';

export const HOWTO_DATE = '2027-01-02' as const;
export const HOWTO_BASE = '24c9257' as const;
export const HOWTO_EXECUTION = 'DISABLED' as const;
export function howToCanExecute(): false { return false; }

export const HOWTO_LAW =
  'How to get it, every section: repo first so nothing duplicates; official API/feed/dataset ' +
  'first, permitted public page last, link-out when there is no lawful fetch; keyless wired ' +
  'through the gateway, free-key in Daniel tap queue (check existing account first, key to ' +
  'Netlify env/secure box, NAME only in repo), OAuth/partner faded, paid and do-not-get named ' +
  'with exact cost, name-only NEVER_FETCH for lawful torrent/IPFS + official Tor onion ' +
  'services; licence recorded and dated probe passed before anything is called LIVE (stored ' +
  'key is not connected, catalog is not live); fallback chain always ends NO_DATA; UNKNOWN ' +
  'never zero; bots prepare, Daniel approves and signs; execution DISABLED.';

export type HowHookup =
  | 'KEYLESS_GATEWAY' | 'FREE_KEY_DANIEL_TAP' | 'OAUTH_PARTNER_FADED'
  | 'PAID_NAMED' | 'DO_NOT_GET_NAMED' | 'LINK_OUT_ONLY' | 'NAME_ONLY_NEVER_FETCH';

export interface SourceRecipe {
  source: string;
  gets: string;
  /** Exactly how to get it, step by step. */
  how: string;
  hookup: HowHookup;
  /** Universal Connector auth class A-G. */
  authClass: string;
  /** Fallback chain, last entry always NO_DATA. */
  fallback: string[];
  licence: string;
  probeRule: string;
  trap: string;
  /** Exact cost class, never blanket FREE. */
  cost: 'UNKNOWN' | 'FREEMIUM' | 'FREE_WITH_LIMITS' | 'PAID_NAMED' | 'DO_NOT_GET';
  rateLimit: 'UNKNOWN';
  repoEvidence: string[];
  live: 0;
  canExecute: false;
}

export interface SectionPlaybook {
  id: string;
  title: string;
  /** Clean-sections / whole-app home this extends, never a copy. */
  sectionHome: string;
  recipes: SourceRecipe[];
}

const PROBE = 'licence recorded + dated probe answers through gateway before LIVE; until then CATALOG/FADED, live 0';
const R = (source: string, gets: string, how: string, hookup: HowHookup, authClass: string,
  fallback: string[], licence: string, trap: string,
  cost: SourceRecipe['cost'], repoEvidence: string[]): SourceRecipe => ({
  source, gets, how, hookup, authClass,
  fallback: [...fallback, 'NO_DATA'], licence, probeRule: PROBE, trap, cost,
  rateLimit: 'UNKNOWN', repoEvidence, live: 0, canExecute: false,
});

export const SECTION_PLAYBOOKS: SectionPlaybook[] = [
  {
    id: 'world-globe', title: 'World Globe', sectionHome: 'src/clean-sections-20270101.ts world-globe',
    recipes: [
      R('OSM + Nominatim + Overpass', 'Places, roads, building footprints, town shapes for globe/towns',
        'Keyless through gateway action; cache result; attribution on screen; heavy Overpass queries queued, never hammered',
        'KEYLESS_GATEWAY', 'A', ['Overture places', 'Natural Earth polygons', 'cached last good'],
        'ODbL, © OpenStreetMap contributors', 'Bulk scraping / tile abuse gets blocked; share-alike on derived databases',
        'FREE_WITH_LIMITS', ['src/country-sources-data.ts', 'src/world-geo-entity.ts']),
      R('Overture Maps', 'Places/buildings/themes geo layers',
        'Dataset download catalogued; licence verified in repo before any use; until then reference only',
        'LINK_OUT_ONLY', 'F', ['OSM', 'Natural Earth'],
        'UNKNOWN in repo — verify before use', 'Assuming licence from memory; name match is not identity',
        'UNKNOWN', ['src/lanes9-12-overture.ts', 'src/fifty-b-lane20-overture-themes.ts']),
      R('Open-Meteo + NWS', 'Weather forecast/alerts on globe and town screens',
        'Keyless gateway fetch by lat/lon; dated response labelled with its time, never called live without probe',
        'KEYLESS_GATEWAY', 'A', ['second weather provider in matrix', 'cached dated forecast'],
        'Open-Meteo noncommercial label in repo; NWS public domain', 'Commercial-use label ignored; stale forecast shown as now',
        'FREE_WITH_LIMITS', ['src/weather-sky-paint.ts', 'src/country-sources-data.ts']),
      R('Transit authorities + Mobility Database', 'GTFS schedules/routes worldwide (MTA class), SCHEDULED playback',
        'Mobility Database catalog -> agency GTFS feed -> timetable playback labelled SCHEDULED; realtime only after dated GTFS-RT probe',
        'KEYLESS_GATEWAY', 'A', ['Transitland', 'agency official page link-out', 'no timetable = no icon'],
        'per-agency GTFS terms, attribution where required', 'Schedule position presented as tracked live vehicle',
        'FREE_WITH_LIMITS', ['src/lanes9-12-mobility.ts', 'src/world-reality-transit.ts']),
      R('Satellite / earth observation (22-db satellite+space)', 'Dated imagery layers, zoom bands',
        'Catalogued dataset/provider; image always carries its capture date; dated never real-time',
        'FREE_KEY_DANIEL_TAP', 'B', ['Natural Earth', 'OSM render'],
        'per-provider; UNKNOWN stays UNKNOWN', 'Old satellite image sold as live movement',
        'FREEMIUM', ['src/global-database-categories.ts', 'src/satellite-live-feed-census.ts']),
    ],
  },
  {
    id: 'crypto-dex-cex', title: 'Crypto DEX/CEX', sectionHome: 'src/clean-sections-20270101.ts dex + cex',
    recipes: [
      R('DEX aggregator / pool APIs (keyless legs)', 'Quotes, pools, pairs observe-only; PREPARED swap packet',
        'Keyless gateway quote; packet ends PREPARED; Daniel approves/signs in own wallet; bots never sign',
        'KEYLESS_GATEWAY', 'A', ['second aggregator', 'cached dated quote'],
        'per-provider API terms', 'Quote shown as executed trade; search price shown as live price',
        'FREE_WITH_LIMITS', ['src/markets-unified-data.ts', 'src/dex-cex-readiness-20261231.ts']),
      R('Free-key market APIs (CoinGecko class)', 'Prices/history with limits; Demo limits shrink 2027-01-20',
        'Check existing account first -> Daniel tap signup -> key to Netlify env NAME only -> dated probe -> governor respects limits',
        'FREE_KEY_DANIEL_TAP', 'B', ['keyless pool API', 'cached dated price'],
        'provider terms; attribution where required', 'Limit shrink surprises; key in frontend/git/chat',
        'FREEMIUM', ['src/api-keys-wallets-together-queue.ts', 'src/coin-market-data.ts']),
      R('CEX public market data', 'Spot/orderbook/tape/funding observe-only, no KYC exchange leg',
        'Public endpoints through gateway where lawful; account/KYC leg never built; view-only ruling owed where noted',
        'KEYLESS_GATEWAY', 'A', ['DEX data', 'catalog row only'],
        'per-exchange terms', 'Drifting into KYC trading leg Daniel ruled out',
        'FREE_WITH_LIMITS', ['src/unique-dex-cex-dashboards-20261231.ts', 'src/dex-cex-modes-20270101.ts']),
      R('Wallets Rabby / Phantom (public watch)', 'Public address watch only; signing stays Daniel tap in wallet',
        'Daniel installs/creates, shares PUBLIC address only; never seed/private key; ladder MONITOR..OWNER APPROVAL, EXECUTE not enabled',
        'FREE_KEY_DANIEL_TAP', 'E', ['manual address paste by Daniel', 'no wallet = NO_DATA balances'],
        'wallet app terms', 'Seed phrase asked/stored; bot signing pressure',
        'FREE_WITH_LIMITS', ['src/api-keys-wallets-together-queue.ts']),
      R('Paid market data (named)', 'Deeper history/orderflow if ever ruled',
        'Exact price named in queue; Daniel ruling naming provider+ceiling before card/trial; faded until then',
        'PAID_NAMED', 'D', ['free-key tier', 'keyless legs'],
        'paid licence terms', 'Trial-that-charges started silently',
        'PAID_NAMED', ['src/research2928-markets.ts']),
    ],
  },
  {
    id: 'earnings', title: 'Earnings World', sectionHome: 'src/clean-sections-20270101.ts earnings',
    recipes: [
      R('Earnings catalog 466 sources', 'Every earning app/website row: trap, payout UNKNOWN, official link',
        'Sweep -> dedupe vs catalog -> row with cost/trap/fallback; official link-out; DISCOVERED->PURSUED only Daniel approves',
        'LINK_OUT_ONLY', 'G', ['catalog row only'],
        'platform terms; no copied listings', 'Fake payout/APY; casino/gambling dressed as earning',
        'UNKNOWN', ['src/earnings-world.ts', 'src/earnings-world-catalog-wiring.ts']),
      R('Commerce partners / affiliate seams', 'Merchant/delivery/affiliate eligibility + approval packet',
        'Partner/OAuth faded until agreement recorded + dated read probe; prepare packet, Daniel approves every spend',
        'OAUTH_PARTNER_FADED', 'C', ['official link-out', 'catalog row'],
        'partner terms', 'Claiming partner connected without agreement',
        'UNKNOWN', ['src/commerce-merchant-seams.ts', 'src/world-reality-commerce.ts']),
      R('Property platforms town by town', 'Exterior/housing earning + town fill, official-link only',
        'Per town 3 platform rows (US Zillow/Redfin/Realtor class); search on official site; nothing copied in',
        'LINK_OUT_ONLY', 'G', ['OSM/Overture footprint reconstruction'],
        'platform terms', 'Scraped listings/photos/prices; ToS evasion',
        'UNKNOWN', ['src/property-platforms.ts', 'src/exterior-town-fill.ts']),
      R('RSS news for earning signals', 'Headline+link only, API->RSS->sitemap->permitted page',
        'Official RSS catalog 6 + licensed-API-only 1; headline/link/timestamp; licensed wires paid-named',
        'KEYLESS_GATEWAY', 'A', ['sitemap', 'permitted page headline+link'],
        'publisher terms; no paywall bypass', 'Full-text scraping; Reuters-class wire taken unlicensed',
        'FREEMIUM', ['src/news-scan-sources-20261231.ts']),
    ],
  },
  {
    id: 'bot-operations', title: 'Bot Operations', sectionHome: 'src/clean-sections-20270101.ts bot-operations',
    recipes: [
      R('Gateway 229 actions / 160 families', 'The only door: keyless 108 families, keyed 52, untiered 0',
        'Client -> /api/mti6 gateway -> env secret -> provider; census row first, probe defined before call claimed',
        'KEYLESS_GATEWAY', 'A', ['cached last good', 'catalog row'],
        'per-family provider terms; env NAMES only', 'Secret in frontend; stored key called connected',
        'FREE_WITH_LIMITS', ['src/gateway-action-census.ts', 'netlify/functions/mti6-proxy.mjs']),
      R('Brain providers (Groq/OpenRouter/Gemini class)', 'STAR/Tribe inference, quality NO_DATA until eval authorized',
        'Free-key Daniel tap queue (NVIDIA/SambaNova class); routing-authorized empty until Daniel rules; 429/402 hard stop',
        'FREE_KEY_DANIEL_TAP', 'B', ['next brain in ladder', 'record-system only, honest NOT_CONNECTED'],
        'provider terms', 'Spending inference / claiming better-than-anybody unmeasured',
        'FREEMIUM', ['src/api-keys-wallets-together-queue.ts']),
      R('Seed registry 2,100 + sweeps/profiles', 'Provider pool: sweeps find, profiles hook up, matrix assigns',
        'Sweep 120 new deduped -> profile next sweep 120 -> hookup validated in 113 -> cost exact, trap, fallback NO_DATA',
        'KEYLESS_GATEWAY', 'F', ['catalog row'],
        'per-provider licence in rows', 'Duplicate provider rebuilt; blanket FREE cost',
        'UNKNOWN', ['src/provider-registry-2100.ts', 'src/connector-everything-matrix.ts']),
      R('Lawful torrent/IPFS + official Tor onion services', 'Dataset catalog names only for bot research queue',
        'Name-only NEVER_FETCH: no magnet/onion addresses, fetched 0; Daniel decides before any lawful download',
        'NAME_ONLY_NEVER_FETCH', 'F', ['official HTTPS dataset page'],
        'dataset licence per row', 'Fetching unknown/scam sources; onion service fetched',
        'DO_NOT_GET', ['src/lawful-torrent-onion-catalog-20261231.ts']),
      R('Radio link-outs', 'Dispatcher/aviation/rail/marine listening links, 31 rows',
        'Link-out/catalog only; blocked rows never; no embedded playback claimed',
        'LINK_OUT_ONLY', 'G', ['catalog row'],
        'per-feed terms', 'Private/encrypted feeds hunted',
        'UNKNOWN', ['src/dispatcher-radio.ts']),
    ],
  },
  {
    id: 'creator-studio', title: 'Creator Studio', sectionHome: 'src/clean-sections-20270101.ts creator-studio',
    recipes: [
      R('Wikimedia Commons + Openverse pics', 'Licensed town/place/design imagery with author+licence per file',
        'Keyless gateway search; record per-file licence+author; null licence = UNKNOWN, do not use as ours',
        'KEYLESS_GATEWAY', 'A', ['Panoramax', 'bot-generated labelled AI-GENERATED'],
        'per-file CC licence', 'Blanket "Wikimedia is free" assumption',
        'FREE_WITH_LIMITS', ['src/api-get-b-keyless.ts', 'src/cameras-pics-livefeeds.ts']),
      R('Panoramax street-level', 'Street pics for towns/places, badge every visual',
        'Keyless/catalogued fetch where licence recorded; AUTHENTIC badge only with provenance',
        'KEYLESS_GATEWAY', 'A', ['Wikimedia', 'RECONSTRUCTION visual'],
        'per-work licence', 'Generated image passed as authentic photo',
        'FREE_WITH_LIMITS', ['src/cameras-pics-livefeeds.ts']),
      R('Video sources YouTube/Facebook/Instagram/web', 'Bot video playback + info bubbles, quality settings',
        'Official embed/link-out only; no login/paywall/DRM/private bypass; LIVE only dated proven feed',
        'LINK_OUT_ONLY', 'G', ['official page link', 'catalog row'],
        'platform terms', 'Private/paywalled video ripped; fake LIVE badge',
        'UNKNOWN', ['src/live-feeds-20270102.ts']),
      R('AI media generation providers', 'Story video / enhanced pics, labelled AI-GENERATED/AI-ENHANCED',
        'Free-key Daniel tap queue; generated always badged; real vs generated never mixed unlabelled',
        'FREE_KEY_DANIEL_TAP', 'B', ['licensed authentic pic', 'no visual = NO_DATA'],
        'provider terms + output rights check', 'AI visual presented as real town photo',
        'FREEMIUM', ['src/creator-studio-20270101.ts']),
    ],
  },
  {
    id: 'yahawah-game', title: 'Yahawah World Game', sectionHome: 'src/clean-sections-20270101.ts game-world',
    recipes: [
      R('Real activity only (no source = NO_DATA)', 'Game graphs/levels from measured platform activity',
        'Read measured counts from platform registries; no fake XP/winrate/score; unmeasured UNKNOWN band',
        'KEYLESS_GATEWAY', 'A', ['honest NO_DATA screen'],
        'own platform data', 'Invented XP/score to fill screen',
        'FREE_WITH_LIMITS', ['src/clean-sections-20270101.ts']),
      R('Town/place reconstructions as game world', 'Enterable pattern places, SIMULATION locked entry in-platform',
        'Reuse town batches labelled RECONSTRUCTION; locked entry SIMULATION only, never real break-in instructions',
        'LINK_OUT_ONLY', 'F', ['FICTIONAL labelled place'],
        'own reconstruction', 'Real private interior as game fact',
        'UNKNOWN', ['src/town-build-method-20270102.ts', 'src/enterable-places.ts']),
      R('Weather/geo ambience (Open-Meteo/OSM)', 'Game world weather/map dressing, dated',
        'Same keyless gateway legs as World Globe; dated label carried into game screen',
        'KEYLESS_GATEWAY', 'A', ['static labelled backdrop'],
        'as World Globe rows', 'Dated weather shown as live game weather',
        'FREE_WITH_LIMITS', ['src/weather-sky-paint.ts']),
    ],
  },
  {
    id: 'security-settings', title: 'Security and Settings', sectionHome: 'src/clean-sections-20270101.ts security-settings',
    recipes: [
      R('Security feeds / threat intel', 'Vuln/breach warnings for Angels; red only confirmed-active',
        'Keyless/free-key feeds through gateway; unverified labelled UNVERIFIED; provenance+date on every warning',
        'KEYLESS_GATEWAY', 'A', ['second feed', 'no warning = UNKNOWN not green'],
        'per-feed terms', 'Relayed warning shown as confirmed event; absence green',
        'FREEMIUM', ['src/angel-security.ts', 'src/security-alerts.ts']),
      R('Secure credentials existence only', 'Names/status/location masked; values in Netlify env/Vault only',
        'Settings shows existence; bots never see values; Daniel tap sign-in assist allowlisted only; 5 gates never handed over',
        'FREE_KEY_DANIEL_TAP', 'B', ['existence-only row'],
        'own vault/env', 'Password/personal values in bot hands, chat, files, repo',
        'UNKNOWN', ['src/api-keys-wallets-together-queue.ts']),
      R('Do-not-get named list', 'Trap/dead/refused providers + refused hookups (telnet/ftp-plain/gopher class)',
        'Named in matrix/db categories (DO_NOT_GET 2 in 22-db); never silently taken; new trap added named',
        'DO_NOT_GET_NAMED', 'D', ['lawful alternative family'],
        'n/a refused', 'Quietly using a refused/insecure method',
        'DO_NOT_GET', ['src/global-database-categories.ts', 'src/zero-hookup-providers-20261231.ts']),
      R('Paid security/licence named (EarthCam class)', 'Landmark cameras etc. only under paid licence ruling',
        'Exact price + licence named; faded until Daniel ruling; never embed-as-ours',
        'PAID_NAMED', 'D', ['DOT/511 public cameras', 'link-out'],
        'UNKNOWN/unverified until recorded', 'Embedding paid feed as MTI6 live',
        'PAID_NAMED', ['src/camera-gap-hunts.ts']),
    ],
  },
  {
    id: 'towns-cameras-pics-live', title: 'Towns / Cameras / Pics / Live Feeds',
    sectionHome: 'docs/TOWN-BUILD-METHOD-2027-01-02.md + src/cameras-pics-livefeeds.ts',
    recipes: [
      R('Town batch pattern 20 at a time', '21 enterable + 12 exterior + 3 platforms per town; 420/240/60 per batch',
        'Fetch first -> exact town duplicate check -> North/South variant verified 0 -> lane build -> test -> integrate -> build -> smoke 92/92 -> push development only',
        'LINK_OUT_ONLY', 'F', ['variant town', 'next region batch'],
        'own reconstruction; sources per row', 'Duplicate town rebuilt; VERIFIED claimed without source',
        'UNKNOWN', ['src/town-build-method-20270102.ts', 'docs/TOWN-BUILD-METHOD-2027-01-02.md']),
      R('DOT / 511 cameras country->region->town', 'Public traffic cameras, counts UNKNOWN without picker evidence',
        'Official DOT/511 hunt per town, link-out until rights recorded; transit public exterior only; private/enforcement excluded',
        'LINK_OUT_ONLY', 'A', ['city official webcam hunt', 'GAP_HUNT_OWED row'],
        'per-agency DOT/511 terms', 'Private CCTV/doorbell/plate/face feeds; scraped HLS/RTSP',
        'FREE_WITH_LIMITS', ['src/camera-gap-hunts.ts', 'src/cameras-pics-livefeeds.ts']),
      R('Wikimedia/Panoramax town pics', 'Welcome/whole-town pics ghetto to suburbs, badged',
        'Per-file licence+author recorded; badge AUTHENTIC/AI-GENERATED/RECONSTRUCTION/UNVERIFIED on every visual',
        'KEYLESS_GATEWAY', 'A', ['generated labelled visual', 'no pic = NO_DATA'],
        'per-file licence', 'Copied listing photos; poverty-tourism framing',
        'FREE_WITH_LIMITS', ['src/api-get-b-keyless.ts']),
      R('Weather/tide/air per town', 'Town screen conditions, dated',
        'Keyless gateway by town lat/lon; tide/air free-key where required; dated label always',
        'KEYLESS_GATEWAY', 'A', ['regional dated reading', 'cached dated'],
        'per-source as World Globe', 'Stale reading as live town condition',
        'FREEMIUM', ['src/weather-sky-paint.ts', 'src/global-database-categories.ts']),
      R('Live feeds families (10) + transport SCHEDULED', 'Cameras/satellite/news/transport/ocean/sky/town-life hunts, LIVE 0',
        'Hunt steps per family; LIVE only dated probe of public feed; planes/boats/trains SCHEDULED timetable playback',
        'KEYLESS_GATEWAY', 'A', ['SCHEDULED labelled', 'catalog row'],
        'per-feed licence', 'Catalog/schedule/satellite called LIVE',
        'FREE_WITH_LIMITS', ['src/live-feeds-20270102.ts']),
      R('Property platforms per town', 'Exterior rows official-link only, 256 platform rows wired 0',
        '3 platforms for town country; search on official site; no listing/price/photo copied',
        'LINK_OUT_ONLY', 'G', ['OSM footprint reconstruction'],
        'platform terms', 'Scraping past rules; copied photos/plans',
        'UNKNOWN', ['src/property-platforms.ts', 'src/exterior-town-fill.ts']),
    ],
  },
];

/** Step-by-step for bots + other chats: build towns with sources. */
export const BUILD_TOWNS_WITH_SOURCES = [
  'Fetch origin/development first; another worker pushes too; main f785c45 untouched, PR #1 HOLD',
  'Read docs/TOWN-BUILD-METHOD-2027-01-02.md + docs/SOURCES-2027-01-02.md + this playbook before building',
  'Check repo first: exact town: name search in src/, provider name search before sweep/profile — no duplicates',
  'Pick 20 towns one region run (east coast south to north class); substitute North/South variants verified 0 hits',
  'Per town sources: OSM/Overture geo, DOT/511 camera hunt, Wikimedia/Panoramax pics, weather/tide/air, property platforms link-out, transit GTFS SCHEDULED',
  'Rows: 21 enterable RECONSTRUCTION / VERIFIED 0 / private NO_DATA + 12 exterior + 3 platforms; counts UNKNOWN 33/town, 660/batch',
  'Neighbourhoods whole community ghetto to suburbs, respectful, people anonymous, badge every visual',
  'Lane in own worktree, no push, no Drive/email save until 97%; lane test read directly, counts provisional',
  'Integrate fetch-first on current head, rerun tests, build exit 0 read, smoke 92/92 read, stage exactly lane files',
  'Push development only (approval card is not Daniel withholding); verify remote + main unmoved; sync record + memory; clean; next 20',
] as const;

/** Step-by-step for bots + other chats: build platform sections with sources. */
export const BUILD_PLATFORM_WITH_SOURCES = [
  'Check repo first: section home in clean-sections/whole-app, existing registry/panel — extend, never duplicate module',
  'Pick source family from SOURCES doc; recipe here gives hookup state + auth class A-G + fallback ending NO_DATA',
  'Keyless: wire through gateway census action, quota guard steps down never charges, dated probe before LIVE',
  'Free-key: check existing account (all Daniel emails) -> Daniel tap queue one step at a time -> key Netlify env NAME only -> dated probe',
  'OAuth/partner: faded until Daniel authorizes/agreement recorded + dated read probe; paid: exact price named, Daniel ruling; do-not-get: named, never taken',
  'Licence recorded per source/file; UNKNOWN stays UNKNOWN; cost exact never blanket FREE; rate UNKNOWN unless measured',
  'Honest states PREPARED/CATALOG/FADED/NO_DATA/NOT_CONNECTED; absence never green; UNKNOWN never zero; no fake activity/balances/scores',
  'Reserved gates stay Daniel: money-signing, production/main, passwords/personal values, destructive, credentials — bots prepare, Daniel approves/signs',
  'Lane test -> integrate fetch-first -> build -> smoke 92/92 -> push development only -> verify -> sync+memory -> clean',
] as const;

/** Add onto existing stuff to make it better — honest gaps/next. */
export const GAPS_AND_IMPROVEMENTS = [
  'SOURCES doc/module integrates with this lane (staged, not on 24c9257) — land together, then cross-link from town method',
  'Gateway probe-defined families only 12/160, no-probe 148: dated probe definitions are the biggest LIVE unlock, run only when authorized',
  'Property platforms 256 rows wired 0 + 70 gap rows: partner/licence path or keep link-out honestly',
  'Camera gap countries remain (48 claimed by intervening cycle work, verify on head): DOT/511 hunts town by town',
  'Overture + EarthCam licence UNKNOWN: verify and record before any use beyond reference/link-out',
  'Brain quality NO_DATA, routing-authorized empty: Groq single-arm eval decision is Daniel tap, not bot spend',
  'Bot tick frozen 1648 LOCKED duplicate caller: live proof is count past 1648, hunt caller not stack fixes',
  'Union Square worked example not landed as town yet: ship in east-coast New York batch, no substitution needed',
  'Rate limits UNKNOWN everywhere here: measure on dated probes, then record limit-left like APIs in hookup categories',
  'VERIFIED town rows 0: first lawful verified source per category earns promotion with provenance, never by name match',
] as const;

export function howToCounts() {
  const db = globalDbCounts();
  const tor = lawfulTorrentOnionCounts();
  const news = newsScanCounts();
  const town = townBuildMethodCounts();
  const recipes = SECTION_PLAYBOOKS.flatMap((s) => s.recipes);
  const byHookup: Record<string, number> = {};
  for (const r of recipes) byHookup[r.hookup] = (byHookup[r.hookup] ?? 0) + 1;
  return {
    sections: SECTION_PLAYBOOKS.length,
    sectionIds: SECTION_PLAYBOOKS.map((s) => s.id),
    recipes: recipes.length, byHookup,
    gatewayActions: GATEWAY_CENSUS_COUNTS.actions,
    gatewayFamilies: GATEWAY_CENSUS_COUNTS.families,
    gatewayKeylessOrInternal: GATEWAY_CENSUS_COUNTS.keylessOrInternalFamilies,
    gatewayKeyed: GATEWAY_CENSUS_COUNTS.keyedFamilies,
    gatewayProbeDefined: GATEWAY_CENSUS_COUNTS.probeDefinedFamilies,
    authClasses: AUTH_CLASSES.length,
    authClassIds: AUTH_CLASSES.map((a) => a.id).join(''),
    providerCategories: PROVIDER_CATEGORIES.length,
    dbCategories: db.categories, dbSources: db.sources,
    torrentRows: tor.torrents, onionRows: tor.onions,
    onionAddressesListed: tor.onionAddressesListed, onionFetched: tor.onionFetched,
    newsSources: news.total,
    townPipelineSteps: TOWN_PIPELINE.length,
    townPerBatch: town.perBatch,
    buildTownsSteps: BUILD_TOWNS_WITH_SOURCES.length,
    buildPlatformSteps: BUILD_PLATFORM_WITH_SOURCES.length,
    gaps: GAPS_AND_IMPROVEMENTS.length,
    connected: 0, live: 0, execution: 'DISABLED' as const,
  };
}

export function howToProblems(): string[] {
  const p: string[] = [];
  const c = howToCounts();
  if (c.sections !== 8) p.push(`sections ${c.sections} != 8`);
  if (new Set(c.sectionIds).size !== 8) p.push('duplicate section id');
  if (c.gatewayActions !== 229 || c.gatewayFamilies !== 160) p.push('gateway != 229/160');
  if (c.authClassIds !== 'ABCDEFG') p.push('auth != A-G');
  if (c.dbCategories !== 22) p.push('db categories != 22');
  if (c.onionAddressesListed !== 0 || c.onionFetched !== 0) p.push('onion address/fetch claimed');
  for (const s of SECTION_PLAYBOOKS) {
    if (!s.sectionHome || s.recipes.length < 3) p.push(`${s.id} thin`);
    for (const r of s.recipes) {
      if (!r.source || !r.gets || !r.how || !r.licence || !r.trap || !r.repoEvidence.length)
        p.push(`${s.id}/${r.source} incomplete`);
      if (r.fallback[r.fallback.length - 1] !== 'NO_DATA') p.push(`${s.id}/${r.source} fallback not NO_DATA`);
      if (!/dated probe/.test(r.probeRule)) p.push(`${s.id}/${r.source} probe rule`);
      if (r.rateLimit !== 'UNKNOWN' || r.live !== 0 || r.canExecute !== false)
        p.push(`${s.id}/${r.source} honesty shape`);
      if (!'ABCDEFG'.includes(r.authClass)) p.push(`${s.id}/${r.source} auth class`);
    }
  }
  const blob = JSON.stringify(SECTION_PLAYBOOKS);
  if (/magnet:\?|\.onion\b/.test(blob)) p.push('magnet/onion address present');
  if (!SECTION_PLAYBOOKS.some((s) => s.recipes.some((r) => r.hookup === 'NAME_ONLY_NEVER_FETCH')))
    p.push('no NEVER_FETCH recipe');
  if (!SECTION_PLAYBOOKS.every((s) => s.recipes.some((r) => r.hookup === 'KEYLESS_GATEWAY' || r.hookup === 'LINK_OUT_ONLY')))
    p.push('section without keyless/link-out path');
  if (c.connected !== 0 || c.live !== 0) p.push('connected/live claimed');
  return p;
}
