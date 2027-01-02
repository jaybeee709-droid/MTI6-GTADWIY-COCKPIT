/* Entity Record Click 2027-01-02 — Daniel: "Add this to
 * what u doing. How: every thing gets an entity record —
 * type, place, source, truth label. Click opens pop-up
 * with info, pics, videos, live cams tabs and zoom. Exact
 * type only when source proves it, otherwise generic or
 * unknown. Live only with dated feed proof, stills
 * labelled still. Bots fill each neighbourhood, Angel
 * checks before it shows, area streaming loads current
 * place full and neighbours behind."
 *
 * Extends Clickable Everything (companion lane staged
 * lanes-clickable-20270102, landing with this: 23 clickable
 * objects, click flow, badges), Living Media (badges,
 * screen), Bot Video (sources, quality), Neighborhoods
 * (areas, shelves), and Angel QA + Area Streaming
 * (STREAM_ZONES, QA_CHECK_KINDS, planAreaStreaming,
 * popInGuard). Duplicates none of them; imports the landed
 * registries, clickable object ids carried as the type
 * vocabulary until that lane lands on head.
 *
 * Honest: prepared design and rules. No entity, pic,
 * video, or cam is claimed connected or LIVE today;
 * LIVE only with dated feed proof, live 0. A still is
 * labelled STILL. Exact type only when a source proves
 * it, else GENERIC or UNKNOWN. Angel check fail means
 * not shown / NO_DATA. Area streaming is a plan,
 * NOT_CONNECTED, no fake streaming. Private NO_DATA,
 * people anonymous, no facial recognition,
 * identification, or tracking. Execution DISABLED,
 * canExecute false every row. */
import { BOT_VIDEO_SOURCES, BOT_VIDEO_QUALITY, NO_DATA }
  from './bot-video-20270102';
import { LIVING_MEDIA_BADGES, LIVING_MEDIA_SCREEN }
  from './living-media-20270102';
import { NEIGHBORHOOD_AREAS, NEIGHBORHOOD_SHELVES }
  from './neighborhoods-20270102';
import { STREAM_ZONES, QA_CHECK_KINDS, AREA_LOAD_STATES }
  from './angel-qa-streaming';

export const ENTITY_RECORD_CAN_EXECUTE = false as const;
export const ENTITY_RECORD_DATE = '2027-01-02' as const;
export { NO_DATA };

export type EntityState = 'PREPARED' | 'NO_DATA' | 'NOT_CONNECTED';
export type TruthLabel = 'VERIFIED' | 'UNVERIFIED' | 'RECONSTRUCTION'
  | 'SIMULATION' | 'SCHEDULED' | 'STILL' | 'LIVE' | 'NO_DATA';
export type TypeProof = 'EXACT_SOURCE_PROVED' | 'GENERIC' | 'UNKNOWN';

/* Every thing gets an entity record. These are the fields
 * every record carries; a record missing one does not show. */
export interface EntityField {
  id: string;
  name: string;
  rule: string;
  fallback: typeof NO_DATA;
  canExecute: false;
}

export const ENTITY_FIELDS: EntityField[] = [
  { id: 'id', name: 'Entity id',
    rule: 'Stable id per thing; name or ticker matching alone never resolves identity, two anchors plus provenance',
    fallback: NO_DATA, canExecute: false },
  { id: 'type', name: 'Type',
    rule: 'Exact type only when a source proves it, otherwise GENERIC or UNKNOWN, never guessed',
    fallback: NO_DATA, canExecute: false },
  { id: 'place', name: 'Place',
    rule: 'Country, region, town, neighbourhood, and spot where lawful; private place detail is NO_DATA',
    fallback: NO_DATA, canExecute: false },
  { id: 'source', name: 'Source',
    rule: 'Lawful source named per record with licence; UNKNOWN licence stays UNKNOWN',
    fallback: NO_DATA, canExecute: false },
  { id: 'truth-label', name: 'Truth label',
    rule: 'VERIFIED, UNVERIFIED, RECONSTRUCTION, SIMULATION, SCHEDULED, STILL, LIVE, or NO_DATA on every record and visual',
    fallback: NO_DATA, canExecute: false },
  { id: 'provenance', name: 'Provenance',
    rule: 'Where it came from, when, and which bot filled it; discovery is not verification',
    fallback: NO_DATA, canExecute: false },
  { id: 'badge', name: 'Badge',
    rule: 'Living Media badge on every pic, video, and cam; stills labelled STILL, never dressed as live',
    fallback: NO_DATA, canExecute: false },
  { id: 'count', name: 'Count',
    rule: 'Count UNKNOWN until measured; unmeasured is never zero, absence never green',
    fallback: NO_DATA, canExecute: false },
];

/* Type vocabulary: the 23 clickable objects from the
 * companion Clickable Everything lane, grass to anything.
 * Each becomes entity records at a place, from a source. */
export const ENTITY_TYPES = [
  'grass', 'trees', 'water', 'sky', 'animals', 'car-types',
  'train', 'bus', 'truck', 'trailer', 'camper', 'boats',
  'planes', 'helicopters', 'bikes', 'buildings', 'homes',
  'businesses', 'landmarks', 'signs', 'roads', 'people',
  'anything-object',
] as const;

export const TRUTH_LABELS: { id: TruthLabel; meaning: string;
  canExecute: false }[] = [
  { id: 'VERIFIED', meaning: 'Proved by dated evidence; honestly 0 promoted today', canExecute: false },
  { id: 'UNVERIFIED', meaning: 'Discovered or imported, not yet proved', canExecute: false },
  { id: 'RECONSTRUCTION', meaning: 'Bot-built place or interior, labelled in the info, never claimed real', canExecute: false },
  { id: 'SIMULATION', meaning: 'Locked-place entry in-platform only, labelled; real locked stays locked, no break-in', canExecute: false },
  { id: 'SCHEDULED', meaning: 'Position or time estimated from a timetable, not tracked live', canExecute: false },
  { id: 'STILL', meaning: 'A still pic or frozen frame, labelled still with its date', canExecute: false },
  { id: 'LIVE', meaning: 'Live only with dated feed proof or playing authorized feed; live 0 today', canExecute: false },
  { id: 'NO_DATA', meaning: 'Nothing lawful found, private, or Angel check failed; honest empty, never invented', canExecute: false },
];

/* Click opens the pop-up. Tabs in order, zoom always. */
export interface PopupTab {
  id: string;
  name: string;
  shows: string;
  rule: string;
  fallback: typeof NO_DATA;
  canExecute: false;
}

export const POPUP_TABS: PopupTab[] = [
  { id: 'info', name: 'Info',
    shows: 'Entity record: type or GENERIC or UNKNOWN, place, source, truth label, provenance, one plain line',
    rule: 'Exact type only when source proves it; counts UNKNOWN until measured',
    fallback: NO_DATA, canExecute: false },
  { id: 'pics', name: 'Pics',
    shows: 'Pics of this thing, source author date licence shown, quality changeable in the pic',
    rule: 'Stills labelled STILL; AI-ENHANCED badged, never upscaled and claimed real',
    fallback: NO_DATA, canExecute: false },
  { id: 'videos', name: 'Videos',
    shows: 'Videos of this thing through official player or link-out, quality changeable in the video',
    rule: 'No login, paywall, DRM, or private bypass; bot story video badged AI-GENERATED',
    fallback: NO_DATA, canExecute: false },
  { id: 'live-cams', name: 'Live cams',
    shows: 'Public cams for this thing or place where rights recorded, live videos toggle top right',
    rule: 'LIVE only with dated feed proof; a frozen frame is STILL, timetable is SCHEDULED, else NO_DATA',
    fallback: NO_DATA, canExecute: false },
  { id: 'zoom', name: 'Zoom',
    shows: 'Zoom up on the thing on globe, map, satellite, free-roam, or drone; tap anything inside again',
    rule: 'Satellite dated never real-time; information bottom half, full screen no scroll',
    fallback: NO_DATA, canExecute: false },
];

/* Bots fill each neighbourhood. STAR leads, Tribe
 * assignments only, identity permanent. Areas and shelves
 * imported from Neighborhoods, never retyped. */
export interface FillAssignment {
  id: string;
  bot: string;
  fills: string;
  rule: string;
  state: EntityState;
  fallback: typeof NO_DATA;
  canExecute: false;
}

export const FILL_ASSIGNMENTS: FillAssignment[] = [
  { id: 'star-coordinate', bot: 'STAR',
    fills: 'Coordinates the fill, town welcome pic, story video, Ask STAR answers on every entity',
    rule: 'STAR is he/him, above the Tribe; assignments only, identity permanent',
    state: 'PREPARED', fallback: NO_DATA, canExecute: false },
  { id: 'tribe-places', bot: 'JUDAH, REUBEN, GAD',
    fills: 'Buildings, homes exterior, businesses, landmarks, signs, roads entity records per neighbourhood',
    rule: 'Exterior public and official-link property only; real private interior NO_DATA',
    state: 'PREPARED', fallback: NO_DATA, canExecute: false },
  { id: 'tribe-nature', bot: 'ASHER, NAPHTALI, MANASSEH',
    fills: 'Grass, trees, water, sky, animals entity records, weather tide air for the place',
    rule: 'Species exact only when source proves it, else GENERIC or UNKNOWN',
    state: 'PREPARED', fallback: NO_DATA, canExecute: false },
  { id: 'tribe-vehicles', bot: 'SIMEON, LEVI, ISSACHAR',
    fills: 'Car types, train, bus, truck, trailer, camper, boats, planes, helicopters, bikes records',
    rule: 'Exact type only when authority or lawful source names it; plates, cargo, contents never read',
    state: 'PREPARED', fallback: NO_DATA, canExecute: false },
  { id: 'tribe-media', bot: 'ZEBULUN, JOSEPH, BENJAMIN',
    fills: 'Pics, videos, live cam hunts per entity, neighbourhood shelves ghetto to suburbs whole community',
    rule: 'Lawful sources named, licence shown, respectful, people anonymous, no poverty tourism',
    state: 'PREPARED', fallback: NO_DATA, canExecute: false },
];

/* Angel checks before it shows. Only MICHAEL, GABRIEL,
 * RAPHAEL, URIEL approved, separate registry, no wings.
 * QA kinds imported from Angel QA streaming. Fail, blocked,
 * or unmeasured means not shown / NO_DATA, never PASS. */
export interface AngelGate {
  id: string;
  angel: string;
  checks: string;
  rule: string;
  state: EntityState;
  fallback: typeof NO_DATA;
  canExecute: false;
}

export const ANGEL_GATES: AngelGate[] = [
  { id: 'michael-truth', angel: 'MICHAEL',
    checks: 'Truth label, exact-type proof, LIVE dated feed proof, still labelled STILL',
    rule: 'Fail means not shown, record held NO_DATA until fixed and rechecked',
    state: 'PREPARED', fallback: NO_DATA, canExecute: false },
  { id: 'gabriel-source', angel: 'GABRIEL',
    checks: 'Source lawful and named, licence recorded, provenance present, no scam source',
    rule: 'UNKNOWN licence stays UNKNOWN; scam or private source is out, not shown',
    state: 'PREPARED', fallback: NO_DATA, canExecute: false },
  { id: 'raphael-privacy', angel: 'RAPHAEL',
    checks: 'Private NO_DATA, people anonymous, no facial recognition, identification, or tracking',
    rule: 'Any private or identifying detail fails the gate, not shown',
    state: 'PREPARED', fallback: NO_DATA, canExecute: false },
  { id: 'uriel-appearance', angel: 'URIEL',
    checks: 'Appearance, spawn, LOD, texture, pop-in QA kinds before the area shows',
    rule: 'UNMEASURED never counts as PASS; summary held until measured',
    state: 'PREPARED', fallback: NO_DATA, canExecute: false },
];

/* Area streaming: current place full, neighbours behind.
 * Zones and load states imported from Angel QA streaming.
 * Plan only, NOT_CONNECTED, no fake streaming. */
export interface StreamPriority {
  id: string;
  zone: string;
  loads: string;
  rule: string;
  state: EntityState;
  fallback: typeof NO_DATA;
  canExecute: false;
}

export const STREAM_PRIORITIES: StreamPriority[] = [
  { id: 'current-full', zone: 'CURRENT',
    loads: 'Current place full: every entity record, pics, videos, live cams tabs ready on click',
    rule: 'Angel-checked before it shows; pop-in guard holds summary until ready',
    state: 'NOT_CONNECTED', fallback: NO_DATA, canExecute: false },
  { id: 'neighbour-behind', zone: 'NEIGHBOR',
    loads: 'Neighbouring places behind current, lower detail, fill while Daniel looks at current',
    rule: 'Neighbours never steal the current place budget; honest loading, never fake full',
    state: 'NOT_CONNECTED', fallback: NO_DATA, canExecute: false },
  { id: 'far-summary', zone: 'FAR',
    loads: 'Far places summary only: name, counts UNKNOWN, welcome pic hunt named',
    rule: 'Summary labelled, zoom or travel promotes it to neighbour then current',
    state: 'NOT_CONNECTED', fallback: NO_DATA, canExecute: false },
  { id: 'unloaded-honest', zone: 'UNLOADED',
    loads: 'Unloaded places show honest NO_DATA with the hunt named, no invented fill',
    rule: 'No fake streaming, no green absence; loader wiring NOT_CONNECTED today',
    state: 'NOT_CONNECTED', fallback: NO_DATA, canExecute: false },
];

export const ENTITY_RECORD_LAWS = [
  'Every thing gets an entity record: id, type, place, source, truth label, provenance, badge, count UNKNOWN',
  'Click opens pop-up with info, pics, videos, live cams tabs and zoom; quality changeable in pic or video',
  'Exact type only when source proves it, otherwise GENERIC or UNKNOWN; discovery is not verification',
  'Live only with dated feed proof, live 0 today; stills labelled STILL, timetable SCHEDULED, reconstruction and simulation labelled',
  'Bots fill each neighbourhood ghetto to suburbs whole community; STAR leads, Tribe assignments only, identity permanent',
  'Angel checks before it shows: MICHAEL, GABRIEL, RAPHAEL, URIEL separate, no wings; fail means not shown / NO_DATA',
  'Area streaming loads current place full and neighbours behind, far summary, unloaded honest; plan NOT_CONNECTED, no fake streaming',
  'Private is NO_DATA: real interiors, private people, plates, cargo, contents; locked stays locked real, no break-in',
  'People anonymous public only; no facial recognition, no identification, no tracking anyone',
  'Counts UNKNOWN until measured, absence never green, red only confirmed active alerts, fallback ends NO_DATA, canExecute false',
] as const;

export const ENTITY_RECORD_TRUTH = {
  connected: 0, live: 0, verified: 0, count: 'UNKNOWN' as const,
  streaming: 'NOT_CONNECTED' as const,
  execution: 'DISABLED' as const,
  note: 'Prepared entity record design; no entity, pic, video, or cam claimed connected or LIVE today',
};

export interface EntityRecordCounts {
  fields: number; types: number; truthLabels: number;
  popupTabs: number; fillAssignments: number;
  angelGates: number; streamPriorities: number; laws: number;
  badges: number; screenParts: number;
  videoSources: number; qualityLevels: number;
  neighborhoodAreas: number; neighborhoodShelves: number;
  streamZones: number; qaCheckKinds: number;
  areaLoadStates: number;
  prepared: number; notConnected: number;
  connected: number; live: number; verified: number;
  count: 'UNKNOWN'; execution: 'DISABLED';
}

export function entityRecordCounts(): EntityRecordCounts {
  const rows = [...FILL_ASSIGNMENTS, ...ANGEL_GATES,
    ...STREAM_PRIORITIES];
  return {
    fields: ENTITY_FIELDS.length,
    types: ENTITY_TYPES.length,
    truthLabels: TRUTH_LABELS.length,
    popupTabs: POPUP_TABS.length,
    fillAssignments: FILL_ASSIGNMENTS.length,
    angelGates: ANGEL_GATES.length,
    streamPriorities: STREAM_PRIORITIES.length,
    laws: ENTITY_RECORD_LAWS.length,
    badges: LIVING_MEDIA_BADGES.length,
    screenParts: LIVING_MEDIA_SCREEN.length,
    videoSources: BOT_VIDEO_SOURCES.length,
    qualityLevels: BOT_VIDEO_QUALITY.length,
    neighborhoodAreas: NEIGHBORHOOD_AREAS.length,
    neighborhoodShelves: NEIGHBORHOOD_SHELVES.length,
    streamZones: STREAM_ZONES.length,
    qaCheckKinds: QA_CHECK_KINDS.length,
    areaLoadStates: AREA_LOAD_STATES.length,
    prepared: rows.filter((r) => r.state === 'PREPARED').length,
    notConnected: rows.filter((r) => r.state === 'NOT_CONNECTED').length,
    connected: 0, live: 0, verified: 0,
    count: 'UNKNOWN', execution: 'DISABLED',
  };
}

export function validateEntityRecordClick(): string[] {
  const problems: string[] = [];
  const rows = [...ENTITY_FIELDS, ...POPUP_TABS,
    ...FILL_ASSIGNMENTS, ...ANGEL_GATES, ...STREAM_PRIORITIES];
  const ids = new Set<string>();
  for (const row of rows) {
    if (ids.has(row.id)) problems.push(`duplicate id ${row.id}`);
    ids.add(row.id);
    if (row.canExecute !== false) problems.push(`canExecute ${row.id}`);
    if (row.fallback !== NO_DATA) problems.push(`fallback ${row.id}`);
  }
  for (const need of ['id', 'type', 'place', 'source',
    'truth-label', 'provenance', 'badge', 'count'])
    if (!ENTITY_FIELDS.some((f) => f.id === need))
      problems.push(`field ${need}`);
  for (const need of ['info', 'pics', 'videos', 'live-cams', 'zoom'])
    if (!POPUP_TABS.some((t) => t.id === need))
      problems.push(`tab ${need}`);
  for (const need of ['MICHAEL', 'GABRIEL', 'RAPHAEL', 'URIEL'])
    if (!ANGEL_GATES.some((g) => g.angel === need))
      problems.push(`angel ${need}`);
  if (ANGEL_GATES.length !== 4) problems.push('angel gates not 4');
  for (const need of ['CURRENT', 'NEIGHBOR', 'FAR', 'UNLOADED'])
    if (!STREAM_PRIORITIES.some((s) => s.zone === need))
      problems.push(`zone ${need}`);
  for (const need of ['grass', 'trees', 'car-types', 'train',
    'bus', 'truck', 'trailer', 'camper', 'boats', 'planes',
    'helicopters', 'people', 'anything-object'])
    if (!(ENTITY_TYPES as readonly string[]).includes(need))
      problems.push(`type ${need}`);
  return problems;
}
