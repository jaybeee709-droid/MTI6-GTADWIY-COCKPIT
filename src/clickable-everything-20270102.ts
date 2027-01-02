/* Clickable Everything 2027-01-02 — Daniel: "The pics and
 * videos and live cams come up when u click them place or
 * thing or object right everything is clickable and info
 * comes up grass trees and or the type cars and all train
 * bus truck trailer camber boats plans helicopters anything
 * or object"
 * Yes: every place, thing, and object is clickable. Click
 * grass, a tree, a car type, a train, bus, truck, trailer,
 * camper, boat, plane, helicopter, building, home,
 * business, landmark, sign, road, water, sky, animal,
 * anonymous public person, anything — pics, videos, and
 * live cams for that thing come up with its info.
 *
 * Extends Bot Video (sources, quality, info modes), Living
 * Media (badges, tap anything, screen parts), Satellite
 * Zoom (zoom bands, surfaces, toggles), and Transport
 * Models (exact type only when named, else GENERIC).
 * Duplicates none of them. Sources per object type follow
 * docs/SOURCES-2027-01-02.md and
 * docs/HOW-TO-GET-FROM-SOURCES-2027-01-02.md (companion
 * docs landing with this lane) and the landed
 * docs/GLOBAL-SOURCE-REGISTRY-2026-12-30.md.
 *
 * Honest: prepared design and rules. No pic, video, or
 * camera is claimed connected or LIVE today; LIVE only on
 * a dated probe, live 0. Exact type only when a lawful
 * source names it, else GENERIC or UNKNOWN. Private is
 * NO_DATA. People anonymous public only, no facial
 * recognition, identification, or tracking. Execution
 * DISABLED, canExecute false every row. */
import { BOT_VIDEO_SOURCES, BOT_VIDEO_QUALITY,
  BOT_VIDEO_INFO_MODES, NO_DATA } from './bot-video-20270102';
import { LIVING_MEDIA_BADGES, LIVING_MEDIA_SCREEN }
  from './living-media-20270102';
import { SATELLITE_ZOOM_BANDS, SATELLITE_TOGGLES }
  from './satellite-zoom-20270101';
import { TRANSPORT_MODELS, FIDELITY_TIERS }
  from './transport-models-20270102';

export const CLICKABLE_CAN_EXECUTE = false as const;
export const CLICKABLE_DATE = '2027-01-02' as const;
export { NO_DATA };

export type ClickableState = 'PREPARED' | 'NO_DATA';
export type ClickableGroup = 'nature' | 'vehicles' | 'places'
  | 'people-animals' | 'anything';

export interface ClickableObject {
  id: string;
  name: string;
  group: ClickableGroup;
  clickBrings: string;
  sources: string;
  exactTypeRule: string;
  privacyRule: string;
  state: ClickableState;
  count: 'UNKNOWN';
  fallback: typeof NO_DATA;
  canExecute: false;
}

const BRINGS = 'Pics, videos, and live cams for this thing come up, with info bubble, info screen, and zoom; quality changeable in the pic or video';
const EXACT = 'Exact type only when a lawful source names it, else GENERIC or UNKNOWN, never guessed';
const PUBLIC = 'Public exterior only; private is NO_DATA, never pulled around a wall';

/* Every place, thing, or object Daniel can see is a
 * clickable row. Anything not named falls into the
 * anything-object catch-all, never a dead tap. */
export const CLICKABLE_OBJECTS: ClickableObject[] = [
  { id: 'grass', name: 'Grass and ground cover', group: 'nature',
    clickBrings: BRINGS,
    sources: 'Wikimedia and Panoramax pics, OSM and Overture land cover, satellite dated imagery, weather and air for the place',
    exactTypeRule: EXACT, privacyRule: PUBLIC,
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'trees', name: 'Trees and plants', group: 'nature',
    clickBrings: BRINGS,
    sources: 'Wikimedia and Panoramax pics, OSM and Overture trees and parks, satellite dated imagery',
    exactTypeRule: 'Species only when a lawful source names it, else GENERIC tree or UNKNOWN',
    privacyRule: PUBLIC,
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'water', name: 'Water: river, lake, sea, beach', group: 'nature',
    clickBrings: BRINGS,
    sources: 'Wikimedia and Panoramax pics, DOT and 511 and EarthCam cams where public, weather tide and air, OSM and Overture water',
    exactTypeRule: EXACT, privacyRule: PUBLIC,
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'sky', name: 'Sky, clouds, sun, moon, stars', group: 'nature',
    clickBrings: BRINGS,
    sources: 'Weather and air sources, satellite dated imagery, Wikimedia pics; sky cams only public and dated',
    exactTypeRule: EXACT, privacyRule: PUBLIC,
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'animals', name: 'Animals and birds', group: 'people-animals',
    clickBrings: BRINGS,
    sources: 'Wikimedia and Panoramax pics, public nature cams link-out, OSM and Overture habitat places',
    exactTypeRule: 'Species only when a lawful source names it, else GENERIC animal or UNKNOWN',
    privacyRule: 'Wild and public only; private pets and private land are NO_DATA',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'car-types', name: 'Cars and car types', group: 'vehicles',
    clickBrings: BRINGS,
    sources: 'DOT and 511 traffic cams public exterior, Wikimedia and Panoramax pics, OSM and Overture roads',
    exactTypeRule: 'Car type, make, or model only when a lawful source names it, else GENERIC car; plates never read or shown',
    privacyRule: 'Anonymous public traffic only; no plate reading, no owner identification, no tracking',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'train', name: 'Trains and stations', group: 'vehicles',
    clickBrings: BRINGS,
    sources: 'Transit authorities worldwide like MTA plus Mobility Database schedules, station public cams, Wikimedia pics',
    exactTypeRule: 'Exact train type only when the authority names it, else GENERIC train; timetable position labelled SCHEDULED',
    privacyRule: PUBLIC,
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'bus', name: 'Buses and bus stops', group: 'vehicles',
    clickBrings: BRINGS,
    sources: 'Transit authorities like MTA plus Mobility Database, DOT and 511 cams, Wikimedia and Panoramax pics',
    exactTypeRule: 'Route and bus type only when the authority names it, else GENERIC bus; schedule labelled SCHEDULED',
    privacyRule: 'Anonymous public only; riders never identified or tracked',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'truck', name: 'Trucks', group: 'vehicles',
    clickBrings: BRINGS,
    sources: 'DOT and 511 traffic cams public exterior, Wikimedia pics, OSM and Overture freight roads',
    exactTypeRule: 'Truck type only when a lawful source names it, else GENERIC truck; plates and cargo never read',
    privacyRule: 'Anonymous public traffic only; no identification, no tracking',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'trailer', name: 'Trailers', group: 'vehicles',
    clickBrings: BRINGS,
    sources: 'DOT and 511 traffic cams public exterior, Wikimedia pics',
    exactTypeRule: 'Trailer type only when a lawful source names it, else GENERIC trailer',
    privacyRule: 'Anonymous public traffic only; contents private NO_DATA',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'camper', name: 'Campers and RVs', group: 'vehicles',
    clickBrings: BRINGS,
    sources: 'Wikimedia and Panoramax pics, DOT and 511 cams, OSM and Overture campgrounds public places',
    exactTypeRule: 'Camper type only when a lawful source names it, else GENERIC camper',
    privacyRule: 'Exterior public only; inside a camper is private NO_DATA, never entered real',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'boats', name: 'Boats, ships, ferries', group: 'vehicles',
    clickBrings: BRINGS,
    sources: 'Ferry and port authority schedules, public harbor cams, Wikimedia pics, weather tide and air',
    exactTypeRule: 'Exact vessel type only when a lawful source names it, else GENERIC boat; timetable position labelled SCHEDULED',
    privacyRule: PUBLIC,
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'planes', name: 'Planes and airports', group: 'vehicles',
    clickBrings: BRINGS,
    sources: 'Airport and aviation public sources, scheduled routes labelled SCHEDULED, Wikimedia pics, weather',
    exactTypeRule: 'Exact plane type only when a lawful source names it, else GENERIC plane',
    privacyRule: 'Public flights and places only; private aircraft and people NO_DATA',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'helicopters', name: 'Helicopters', group: 'vehicles',
    clickBrings: BRINGS,
    sources: 'Aviation public sources, Wikimedia pics, weather and air',
    exactTypeRule: 'Exact helicopter type only when a lawful source names it, else GENERIC helicopter',
    privacyRule: 'Public only; private flights and people NO_DATA, no tracking a person',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'bikes', name: 'Bikes, motorcycles, scooters', group: 'vehicles',
    clickBrings: BRINGS,
    sources: 'DOT and 511 cams, transit and Mobility Database bike share public, Wikimedia and Panoramax pics',
    exactTypeRule: EXACT, privacyRule: 'Anonymous public only; riders never identified or tracked',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'buildings', name: 'Buildings', group: 'places',
    clickBrings: BRINGS,
    sources: 'OSM and Overture buildings, Wikimedia and Panoramax pics, property platforms town by town official-link only',
    exactTypeRule: EXACT,
    privacyRule: 'Exterior public; interior RECONSTRUCTION labelled in the info, real private interior NO_DATA',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'homes', name: 'Homes and houses', group: 'places',
    clickBrings: BRINGS,
    sources: 'Property platforms town by town official-link only, OSM and Overture, Panoramax street pics public',
    exactTypeRule: EXACT,
    privacyRule: 'Exterior public only; who lives there and real interior are private NO_DATA, locked stays locked real, SIMULATION only labelled in-platform',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'businesses', name: 'Businesses and shops', group: 'places',
    clickBrings: BRINGS,
    sources: 'OSM and Overture places, Wikimedia and Panoramax pics, commerce partners official-link, RSS news headline and link',
    exactTypeRule: EXACT, privacyRule: PUBLIC,
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'landmarks', name: 'Landmarks and venues', group: 'places',
    clickBrings: BRINGS,
    sources: 'Wikimedia pics and history, OSM and Overture, public venue cams link-out, RSS news headline and link',
    exactTypeRule: EXACT,
    privacyRule: 'Enterable pattern RECONSTRUCTION labelled; exact only when VERIFIED, after-hours SIMULATION only',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'signs', name: 'Signs, billboards, town welcome signs', group: 'places',
    clickBrings: BRINGS,
    sources: 'Panoramax and Wikimedia pics, OSM and Overture; click the town name photo for town info',
    exactTypeRule: 'Sign text only when readable in a lawful pic, else UNKNOWN, never invented',
    privacyRule: PUBLIC,
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'roads', name: 'Roads, streets, bridges, tunnels', group: 'places',
    clickBrings: BRINGS,
    sources: 'DOT and 511 cameras plus EarthCam link-out, OSM and Overture roads, transit and Mobility Database',
    exactTypeRule: EXACT, privacyRule: 'Anonymous public traffic only; no identification, no tracking',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'people', name: 'People, anonymous public only', group: 'people-animals',
    clickBrings: 'Info about the public place and activity only, pics and cams of the place, never the person identity',
    sources: 'Public place cams and pics only, anonymous; no people database, no social lookup',
    exactTypeRule: 'Never a name, face match, or identity; person type UNKNOWN always',
    privacyRule: 'Anonymous public only; no facial recognition, no identification, no tracking, private people NO_DATA',
    state: 'NO_DATA', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'anything-object', name: 'Anything or object, catch-all', group: 'anything',
    clickBrings: BRINGS,
    sources: 'Wikimedia and Panoramax pics first, then OSM and Overture, DOT and 511 and EarthCam cams, weather tide air, RSS news; sources doc recipes per section',
    exactTypeRule: 'Named only when a lawful source names it, else GENERIC object or UNKNOWN, bots say plainly not known yet',
    privacyRule: PUBLIC,
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
];

/* What a click does, in order. No dead taps: worst case
 * is an honest NO_DATA bubble with the hunt named. */
export const CLICK_FLOW = [
  'Tap or click the place, thing, or object on globe, map, satellite, free-roam, drone, pic, or video',
  'Info bubble comes up on the thing: name or GENERIC or UNKNOWN, badge, one plain line',
  'Pics for that thing come up, source and date and licence shown, quality changeable in the pic',
  'Videos for that thing come up through the official player or link-out, quality changeable in the video',
  'Live cams for that thing or place come up only when public and rights recorded; LIVE only on a dated probe, else labelled still, SCHEDULED, or NO_DATA',
  'Info screen opens full screen no scroll: information bottom half, live videos toggle top right, tap anything inside again',
  'Zoom up on the thing; satellite dated never real-time, free-roam and drone toggles any time',
  'Ask STAR or the bots by chat, text, voice on Daniel tap, or sign on Daniel tap for more on that thing',
  'If nothing lawful is found, honest NO_DATA with the source hunt named, never invented pics, cams, or info',
] as const;

/* Badges: Living Media six carried, SCHEDULED added for
 * timetable-estimated things. Colour law stands. */
export const CLICKABLE_BADGES = [
  ...LIVING_MEDIA_BADGES.map((b) => ({
    id: b.id, label: b.label, meaning: b.meaning,
    colour: b.colour, canExecute: false as const })),
  { id: 'scheduled', label: 'SCHEDULED',
    meaning: 'Position or time estimated from a timetable, not tracked live',
    colour: 'amber paper', canExecute: false as const },
];

export const CLICKABLE_LAWS = [
  'Everything clickable: place, thing, or object, grass to helicopter to anything, no dead taps',
  'Click brings pics, videos, and live cams for that thing plus info bubble, screen, and zoom',
  'Quality changeable in the pic or video where the source offers it, enhanced badged AI-ENHANCED, never upscaled and claimed real',
  'Badge every visual: AUTHENTIC, LIVE, AI-GENERATED, AI-ENHANCED, RECONSTRUCTION, UNVERIFIED, or SCHEDULED',
  'LIVE only on a dated probe or playing authorized feed, live 0 today; a still is labelled a still',
  'Exact type only when a lawful source names it, else GENERIC or UNKNOWN; discovery is not verification',
  'Private is NO_DATA: real interiors, private people, plates, cargo, contents; locked stays locked real, SIMULATION only labelled in-platform, no break-in',
  'People anonymous public only; no facial recognition, no identification, no tracking anyone',
  'Sources lawful and named per object type, licence shown, UNKNOWN licence stays UNKNOWN; fallback ends NO_DATA',
  'Counts UNKNOWN until measured, absence never green, red only confirmed active alerts, canExecute false',
] as const;

export const CLICKABLE_TRUTH = {
  connected: 0, live: 0, count: 'UNKNOWN' as const,
  execution: 'DISABLED' as const,
  note: 'Prepared clickable design; no pic, video, or cam claimed connected or LIVE today',
};

export interface ClickableCounts {
  objects: number; groups: number; flowSteps: number;
  badges: number; laws: number;
  videoSources: number; qualityLevels: number;
  infoModes: number; screenParts: number;
  zoomBands: number; toggles: number;
  transportKinds: number; fidelityTiers: number;
  prepared: number; noData: number;
  connected: number; live: number;
  count: 'UNKNOWN'; execution: 'DISABLED';
}

export function clickableCounts(): ClickableCounts {
  return {
    objects: CLICKABLE_OBJECTS.length,
    groups: new Set(CLICKABLE_OBJECTS.map((o) => o.group)).size,
    flowSteps: CLICK_FLOW.length,
    badges: CLICKABLE_BADGES.length,
    laws: CLICKABLE_LAWS.length,
    videoSources: BOT_VIDEO_SOURCES.length,
    qualityLevels: BOT_VIDEO_QUALITY.length,
    infoModes: BOT_VIDEO_INFO_MODES.length,
    screenParts: LIVING_MEDIA_SCREEN.length,
    zoomBands: SATELLITE_ZOOM_BANDS.length,
    toggles: SATELLITE_TOGGLES.length,
    transportKinds: TRANSPORT_MODELS.length,
    fidelityTiers: FIDELITY_TIERS.length,
    prepared: CLICKABLE_OBJECTS.filter((o) => o.state === 'PREPARED').length,
    noData: CLICKABLE_OBJECTS.filter((o) => o.state === 'NO_DATA').length,
    connected: 0, live: 0, count: 'UNKNOWN', execution: 'DISABLED',
  };
}

export function validateClickableEverything(): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const row of CLICKABLE_OBJECTS) {
    if (ids.has(row.id)) problems.push(`duplicate id ${row.id}`);
    ids.add(row.id);
    if (row.canExecute !== false) problems.push(`canExecute ${row.id}`);
    if (row.fallback !== NO_DATA) problems.push(`fallback ${row.id}`);
    if (row.count !== 'UNKNOWN') problems.push(`count ${row.id}`);
    if (!row.sources || !row.clickBrings) problems.push(`empty ${row.id}`);
  }
  for (const need of ['grass', 'trees', 'car-types', 'train', 'bus',
    'truck', 'trailer', 'camper', 'boats', 'planes', 'helicopters',
    'buildings', 'homes', 'businesses', 'landmarks', 'signs', 'roads',
    'water', 'sky', 'animals', 'people', 'anything-object'])
    if (!ids.has(need)) problems.push(`missing ${need}`);
  const labels = CLICKABLE_BADGES.map((b) => b.label);
  for (const need of ['AUTHENTIC', 'LIVE', 'AI-GENERATED',
    'AI-ENHANCED', 'RECONSTRUCTION', 'UNVERIFIED', 'SCHEDULED'])
    if (!labels.includes(need)) problems.push(`badge ${need}`);
  return problems;
}
