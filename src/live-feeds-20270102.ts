/* Live Feeds Everywhere 2027-01-02 — Daniel: live feeds
 * everywhere, get them, do not miss no parts of the world.
 * Any satellite, database, etc that will help we do not
 * have, family. Make sure we getting all the source and
 * news we need from all the sites and the ones I told u
 * to get my boys on. Every source open too.
 *
 * Extends Neighborhoods (ghetto to suburbs, whole
 * community), Living Media (badges, media sections),
 * Live Movement (moving layers), Satellite Zoom
 * (toggles, dated imagery), and Cameras/Pics/Live Feeds
 * (country to town categories). Duplicates none of them;
 * this module is the hunt-and-coverage layer over them:
 * every feed family, every level of the world, every
 * source the boys sweep, through the Universal Connector.
 *
 * Honest: catalogued and prepared, never called connected
 * before a key or a dated probe. LIVE blue #00B7FF only
 * playing or dated check; satellite dated, never
 * real-time; SCHEDULED labelled; absence never green;
 * unmeasured UNKNOWN, never zero. Our rules: no scams,
 * no stealing, no hurting people; sites not known to
 * scam people, look anywhere at what a site is good for,
 * if pulling scams we out. Unknown places (Tor, torrents,
 * seeds) name-only, never fetched. Execution DISABLED,
 * canExecute false every row. */
import { NEIGHBORHOOD_AREAS, NO_DATA }
  from './neighborhoods-20270102';
import { LIVING_MEDIA_BADGES, LIVING_MEDIA_SECTIONS }
  from './living-media-20270102';
import { MOVEMENT_LAYERS } from './live-movement-20261231';
import { SATELLITE_TOGGLES } from './satellite-zoom-20270101';
import { CAMERAS_PICS_LIVEFEEDS_CATEGORIES }
  from './cameras-pics-livefeeds';

export const LIVE_FEEDS_CAN_EXECUTE = false as const;
export const LIVE_FEEDS_DATE = '2027-01-02' as const;
export { NO_DATA };

export type LiveFeedState = 'PREPARED' | 'NO_DATA';

export interface LiveFeedFamily {
  id: string;
  name: string;
  getsWhat: string;
  sourceHow: string;
  honestRule: string;
  state: LiveFeedState;
  count: 'UNKNOWN';
  fallback: typeof NO_DATA;
  canExecute: false;
}

/* Every feed family Daniel asked for. Each one hunts
 * through the Universal Connector: official source
 * first, keyless first, exact cost, trap named, fallback
 * ends NO_DATA. Catalogued is not connected. */
export const LIVE_FEED_FAMILIES: LiveFeedFamily[] = [
  { id: 'public-cameras', name: 'Public live cameras',
    getsWhat: 'Live moving pics everywhere: streets, towns, landmarks, harbors, mountains, beaches',
    sourceHow: 'Official public camera pages and permitted embeds, country to state to town to category',
    honestRule: 'LIVE only playing or dated check; people anonymous, private and enforcement feeds excluded',
    state: 'NO_DATA', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'satellite', name: 'Satellite imagery',
    getsWhat: 'Satellite pics and layers over the globe and map, zoom in and see everything moving layers on top',
    sourceHow: 'Open satellite and earth-observation sources through the Universal Connector, dated tiles named by source',
    honestRule: 'Satellite is dated imagery, never claimed real-time; capture date on every pic',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'databases', name: 'Databases and datasets',
    getsWhat: 'Any database that helps: places, businesses, transport, weather, earth, science, money',
    sourceHow: 'Official APIs, open datasets, and permitted downloads, provenance on every record',
    honestRule: 'A database row is catalogued until a dated probe proves it answers; counts UNKNOWN until measured',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'news', name: 'News from all sites',
    getsWhat: 'All the news we need from all the sites, every section of the platform, brought to Daniel attention',
    sourceHow: 'API first, then RSS, then sitemap, then permitted page; headline, link, and time only',
    honestRule: 'No paywall bypass, no copied articles; licensed-only sources stay link-out until licensed',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'weather-earth', name: 'Weather and earth',
    getsWhat: 'Weather, storms, quakes, volcanoes, fires, floods, air, and ocean conditions moving on the map',
    sourceHow: 'Official weather and earth agencies keyless first, alerts dated and sourced',
    honestRule: 'Red only confirmed active alerts; a forecast is labelled forecast, never shown as happening now',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'transport', name: 'Planes boats trains cars',
    getsWhat: 'Planes and boats move on the map, trains, transit, cars, bikes, exact model where the type is named',
    sourceHow: 'Public tracking and timetable sources; scheduled routes labelled SCHEDULED, position estimated',
    honestRule: 'LIVE only dated ADS-B or AIS style probe; no timetable, no icon; never fake live',
    state: 'NO_DATA', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'water-ports', name: 'Oceans rivers ports',
    getsWhat: 'Oceans, rivers, lakes, ports, tides, currents, and boats where the public feed allows',
    sourceHow: 'Official hydro, tide, and port sources, public exterior only',
    honestRule: 'Private vessel and private dock detail stays NO_DATA; public signals only',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'sky-space', name: 'Sky and space',
    getsWhat: 'Satellites overhead, space weather, launches, astronomy, and sky cameras',
    sourceHow: 'Official space and astronomy sources, orbit and launch data dated',
    honestRule: 'A predicted pass is labelled predicted; a still of the sky is a still, never live',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'town-life', name: 'Town life ghetto to suburbs',
    getsWhat: 'Every town whole: main places they advertise and the ghettos, projects to penthouses, everyday life',
    sourceHow: 'Town media center per place: live cameras, bot videos, live pics, real pics off live cameras',
    honestRule: 'Respectful, people anonymous, no poverty tourism; badge every visual real versus generated',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'every-source', name: 'Every source open',
    getsWhat: 'Every source that helps any section: providers swept, hookups lined up, keys and wallets with Daniel',
    sourceHow: 'Sweep all search engines for what each section needs; every provider through the Universal Connector',
    honestRule: 'Hookup, cost, trap, and fallback on every row; never called connected before key or probe',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
];

export interface LiveFeedCoverage {
  id: string;
  level: string;
  coversWhat: string;
  gapRule: string;
  state: LiveFeedState;
  count: 'UNKNOWN';
  fallback: typeof NO_DATA;
  canExecute: false;
}

/* No parts of the world missed: the same feed families
 * hunted at every level, gaps named honest, never
 * papered over. Camera gap countries stay a named gap
 * until a lawful public source is found and probed. */
export const LIVE_FEED_COVERAGE: LiveFeedCoverage[] = [
  { id: 'world', level: 'World',
    coversWhat: 'Whole globe: satellite, weather, earth, sky, oceans, news, moving layers',
    gapRule: 'A layer with no lawful source shows NO_DATA on the globe, never a fake feed',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'continent', level: 'Continent and region',
    coversWhat: 'Regional cameras, weather, transport, and news grouped so nothing hides between countries',
    gapRule: 'Region counts UNKNOWN until measured; no region claimed covered on a guess',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'country', level: 'Country',
    coversWhat: 'Every country hunted for public cameras, satellite, databases, and news sources',
    gapRule: 'Gap countries named as gaps and hunted again each sweep, never silently dropped',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'state-region', level: 'State and province',
    coversWhat: 'State, province, and region feeds: traffic, weather, cameras, transport, local news',
    gapRule: 'Official state sources first; a missing state feed is NO_DATA, not a neighbor state feed relabelled',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'town', level: 'Town and city',
    coversWhat: 'Every town built 20 at a time gets the live-videos toggle, media center, and feed hunt',
    gapRule: 'Town with no public camera yet shows bot videos and live pics labelled, live shelf NO_DATA',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'neighborhood', level: 'Neighborhood',
    coversWhat: 'Ghetto to suburbs, projects to penthouses: every area kind gets its own media shelves',
    gapRule: 'No neighborhood left out and none mocked; private homes stay private, NO_DATA',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'street-place', level: 'Street and place',
    coversWhat: 'Streets, buildings, businesses, landmarks enterable, tap anything for information',
    gapRule: 'Exact only when VERIFIED, otherwise RECONSTRUCTION labelled in the info',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'subject', level: 'Every subject',
    coversWhat: 'Crypto, DEX and CEX, earnings, vehicles, science, history: feeds and news per subject too',
    gapRule: 'A subject with no live source shows catalogued rows and NO_DATA, never invented activity',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
];

/* How the boys hunt: same steps every sweep, every
 * section, so a source is never missed twice and never
 * claimed before it proves itself. */
export const LIVE_FEED_HUNT = [
  'Check the repo first so nothing duplicates; a source already catalogued gets profiled, not re-added',
  'Official source first, then permitted public collection; sites not known to scam people, scams we out',
  'Keyless first, free first, exact cost never blanket FREE; paid only on Daniel tap at the exact price',
  'Every provider through the Universal Connector: hookup, runtime and rate-limit-left like APIs, UNKNOWN unmeasured',
  'Check existing accounts before any signup; API keys and wallets done together with Daniel, his tap each step',
  'Dated probe before LIVE or connected; until then CATALOG or NOT_CONNECTED, fallback ends NO_DATA',
] as const;

export const LIVE_FEED_LAWS = [
  'Live feeds everywhere, no parts of the world missed; gaps named honest and hunted again',
  'LIVE blue only playing or dated check; red only confirmed active alerts; absence never green',
  'Satellite dated, never real-time; SCHEDULED labelled SCHEDULED; a still is a still',
  'Badge every visual: authentic, live, AI-generated, AI-enhanced, reconstruction, unverified',
  'Public feeds only, people anonymous, no facial recognition, no tracking, private stays NO_DATA',
  'Recording only where authorized; real live pics off live cameras keep capture time and camera named',
  'News headline, link, and time; no paywall, login, DRM, or rights bypass anywhere',
  'Unknown places Tor, torrents, seeds name-only, never fetched, seeded, or downloaded',
  'Our rules: no scams, no stealing, no hurting people; protect Daniel, family, good people, platform',
  'Settings change quality, design, and interaction; settings never change the gates or personal values',
] as const;

export const LIVE_FEEDS_TRUTH = {
  date: LIVE_FEEDS_DATE,
  families: LIVE_FEED_FAMILIES.length,
  coverageLevels: LIVE_FEED_COVERAGE.length,
  huntSteps: LIVE_FEED_HUNT.length,
  laws: LIVE_FEED_LAWS.length,
  neighborhoodAreas: NEIGHBORHOOD_AREAS.length,
  badges: LIVING_MEDIA_BADGES.length,
  mediaSections: LIVING_MEDIA_SECTIONS.length,
  movementLayers: MOVEMENT_LAYERS.length,
  satelliteToggles: SATELLITE_TOGGLES.length,
  cameraCategories: CAMERAS_PICS_LIVEFEEDS_CATEGORIES.length,
  prepared: [...LIVE_FEED_FAMILIES, ...LIVE_FEED_COVERAGE]
    .filter((r) => r.state === 'PREPARED').length,
  noData: [...LIVE_FEED_FAMILIES, ...LIVE_FEED_COVERAGE]
    .filter((r) => r.state === 'NO_DATA').length,
  connected: 0,
  live: 0,
  count: 'UNKNOWN',
  execution: 'DISABLED',
  canExecute: false,
} as const;

export function validateLiveFeeds(): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const row of [...LIVE_FEED_FAMILIES, ...LIVE_FEED_COVERAGE]) {
    if (ids.has(row.id)) problems.push(`duplicate id ${row.id}`);
    ids.add(row.id);
    if (row.canExecute !== false) problems.push(`canExecute ${row.id}`);
    if (row.fallback !== NO_DATA) problems.push(`fallback ${row.id}`);
    if (row.count !== 'UNKNOWN') problems.push(`count ${row.id}`);
  }
  if (NEIGHBORHOOD_AREAS.length !== 9)
    problems.push('neighborhood areas not 9');
  if (LIVING_MEDIA_BADGES.length !== 6)
    problems.push('badges not 6');
  if (LIVING_MEDIA_SECTIONS.length !== 10)
    problems.push('media sections not 10');
  if (MOVEMENT_LAYERS.length !== 9)
    problems.push('movement layers not 9');
  if (SATELLITE_TOGGLES.length !== 4)
    problems.push('satellite toggles not 4');
  if (CAMERAS_PICS_LIVEFEEDS_CATEGORIES.length === 0)
    problems.push('camera categories empty');
  return problems;
}
