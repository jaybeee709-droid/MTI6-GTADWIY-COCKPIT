/* Transport Models 2027-01-02 — Daniel: get the feeds,
 * scheduled routes labelled SCHEDULED so never fake live,
 * everywhere transportation routes we can see the model of
 * it, the exact object moving; pick up things we can't see
 * for security; sites/providers for extra stuff to see/do.
 * Exact model only when a lawful source names the type;
 * otherwise a generic silhouette labelled GENERIC, never
 * claimed exact. Security from public signals only; hidden
 * stays NO_DATA. Extends planes-boats-20270102 +
 * live-movement-20261231 — duplicates none. Counts UNKNOWN;
 * fallback NO_DATA; canExecute false. */
import { MOVEMENT_LAYERS, NO_DATA } from './live-movement-20261231';
import type { MovementLayerId } from './live-movement-20261231';
import { VEHICLE_LANES } from './planes-boats-20270102';

export const TRANSPORT_MODELS_CAN_EXECUTE = false as const;
export const TRANSPORT_MODELS_DATE = '2027-01-02' as const;
export { NO_DATA };

export type TransportKind = 'planes' | 'boats' | 'trains' | 'transit' | 'cars' | 'bikes';
export type ModelState = 'SCHEDULED' | 'CATALOG' | 'NOT_CONNECTED' | 'NO_DATA';
export type Fidelity = 'EXACT_TYPE' | 'FAMILY' | 'GENERIC_SILHOUETTE' | 'NO_DATA';

export interface TransportModel {
  kind: TransportKind; title: string; layerId: MovementLayerId;
  modelOf: string; exactWhen: string; genericWhen: string;
  movesHow: string; heading: string; scaleByZoom: string;
  labelShown: string; state: ModelState; liveEvidence: string;
  securityPublic: string;
  count: 'UNKNOWN'; fallback: typeof NO_DATA; canExecute: false;
}

/* The exact object moving — exact only from a named type. */
export const TRANSPORT_MODELS: TransportModel[] = [
  { kind: 'planes', title: 'Plane model', layerId: 'planes',
    modelOf: 'aircraft body, wings, tail, engines as the named aircraft type',
    exactWhen: 'timetable or broadcast names the aircraft type code',
    genericWhen: 'type unnamed: generic jet silhouette labelled GENERIC, never claimed exact',
    movesHow: 'model flies the route arc, banks into turns, climbs and descends by scheduled phase',
    heading: 'nose points along route heading', scaleByZoom: 'icon far out, full 3D model zoomed in',
    labelShown: 'SCHEDULED — model position estimated from timetable, not tracked',
    state: 'SCHEDULED', liveEvidence: 'none dated; dated ADS-B probe owed for LIVE',
    securityPublic: 'public broadcast identity and route only; no passengers or crew',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { kind: 'boats', title: 'Boat / ship model', layerId: 'ships',
    modelOf: 'hull, superstructure, masts as the named vessel type',
    exactWhen: 'sailing board or broadcast names the vessel type',
    genericWhen: 'type unnamed: generic hull silhouette labelled GENERIC, never claimed exact',
    movesHow: 'model sails the sea lane, wake behind, never over land',
    heading: 'bow points along sea-lane heading', scaleByZoom: 'icon far out, full 3D model zoomed in',
    labelShown: 'SCHEDULED — model position estimated from timetable, not tracked',
    state: 'SCHEDULED', liveEvidence: 'none dated; dated AIS probe owed for LIVE',
    securityPublic: 'public broadcast identity and route only; no cargo or crew',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { kind: 'trains', title: 'Train model', layerId: 'trains',
    modelOf: 'locomotive and carriages as the named train class',
    exactWhen: 'rail timetable names the train class or consist',
    genericWhen: 'class unnamed: generic train silhouette labelled GENERIC, never claimed exact',
    movesHow: 'model runs the rail line station to station by scheduled time',
    heading: 'front points along track heading', scaleByZoom: 'icon far out, full 3D model zoomed in',
    labelShown: 'SCHEDULED — model position estimated from timetable, not tracked',
    state: 'SCHEDULED', liveEvidence: 'none dated; dated rail feed probe owed for LIVE',
    securityPublic: 'public unit and route only; no driver or passengers',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { kind: 'transit', title: 'Bus / tram model', layerId: 'transit',
    modelOf: 'bus or tram body as the named vehicle type',
    exactWhen: 'agency feed names the vehicle type',
    genericWhen: 'type unnamed: generic bus silhouette labelled GENERIC, never claimed exact',
    movesHow: 'model drives the route streets stop to stop by scheduled time',
    heading: 'front points along street heading', scaleByZoom: 'icon far out, full 3D model zoomed in',
    labelShown: 'SCHEDULED — model position estimated from timetable, not tracked',
    state: 'SCHEDULED', liveEvidence: 'none dated; dated agency feed probe owed for LIVE',
    securityPublic: 'public unit and route only; no driver or passengers',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { kind: 'cars', title: 'Car model', layerId: 'cars',
    modelOf: 'car body shape from public traffic flow only, never a named private car',
    exactWhen: 'never exact for private cars: no plate, no owner, no named vehicle',
    genericWhen: 'always generic car silhouettes labelled GENERIC showing traffic flow',
    movesHow: 'generic models flow along roads at measured or scheduled traffic pace',
    heading: 'front points along road heading', scaleByZoom: 'flow dots far out, generic models zoomed in',
    labelShown: 'CATALOG — generic traffic models, not tracked cars',
    state: 'CATALOG', liveEvidence: 'none dated; dated traffic feed probe owed for LIVE',
    securityPublic: 'public traffic flow only; no plates, no driver identity, enforcement excluded',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { kind: 'bikes', title: 'Bike / scooter model', layerId: 'bikes',
    modelOf: 'bike or scooter as the named share-system type',
    exactWhen: 'share feed names the bike or scooter type at a dock',
    genericWhen: 'type unnamed: generic bike silhouette labelled GENERIC, never claimed exact',
    movesHow: 'models sit at docks; dock counts change, riders never shown moving',
    heading: 'parked at dock heading', scaleByZoom: 'dock icon far out, generic models zoomed in',
    labelShown: 'CATALOG — dock models and counts, riders never tracked',
    state: 'CATALOG', liveEvidence: 'none dated; dated share feed probe owed for LIVE',
    securityPublic: 'dock counts only; never rider identity or trip',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
];

export interface FidelityTier {
  id: Fidelity; title: string; shownWhen: string; labelShown: string;
  honestLimit: string; canExecute: false;
}

export const FIDELITY_TIERS: FidelityTier[] = [
  { id: 'EXACT_TYPE', title: 'Exact type model', shownWhen: 'lawful source names the type code, class or vessel type', labelShown: 'type name shown beside the model', honestLimit: 'exact type, not the exact individual vehicle unless broadcast identity is public', canExecute: false },
  { id: 'FAMILY', title: 'Family model', shownWhen: 'source names only the family, size or category', labelShown: 'family name shown, labelled FAMILY', honestLimit: 'close shape, details may differ from the real vehicle', canExecute: false },
  { id: 'GENERIC_SILHOUETTE', title: 'Generic silhouette', shownWhen: 'no type named at all', labelShown: 'labelled GENERIC', honestLimit: 'shape only to show movement; never claimed as the exact object', canExecute: false },
  { id: 'NO_DATA', title: 'No model', shownWhen: 'no lawful source for the route or vehicle', labelShown: 'NO_DATA, honest empty', honestLimit: 'no invented vehicle, route or movement', canExecute: false },
];

export interface ModelToggle {
  id: string; title: string; pushAnytime: true; does: string;
  honestLimit: string; state: ModelState; canExecute: false;
}

export const TRANSPORT_MODEL_TOGGLES: ModelToggle[] = [
  { id: 'models-3d', title: '3D models', pushAnytime: true, does: 'exact-type or generic models moving instead of flat icons', honestLimit: 'GENERIC labelled when type unnamed', state: 'SCHEDULED', canExecute: false },
  { id: 'scheduled-routes', title: 'Scheduled routes', pushAnytime: true, does: 'route line under every moving model, labelled SCHEDULED', honestLimit: 'planned route only; real path UNKNOWN without a feed', state: 'SCHEDULED', canExecute: false },
  { id: 'live-only', title: 'Live only', pushAnytime: true, does: 'only dated-probe LIVE models', honestLimit: 'honest empty today: LIVE 0', state: 'NO_DATA', canExecute: false },
  { id: 'security-signals', title: 'Security signals', pushAnytime: true, does: 'public alerts and anomalies beside routes', honestLimit: 'public signals only; hidden stays NO_DATA', state: 'CATALOG', canExecute: false },
  { id: 'provider-sites', title: 'Provider sites', pushAnytime: true, does: 'extra see-and-do providers through the Universal Connector', honestLimit: 'catalogued honest until key or probe proves live', state: 'CATALOG', canExecute: false },
];

/* Security: what bots can lawfully pick up — public only. */
export const SECURITY_PUBLIC_SIGNALS = [
  'public broadcast identity, route and schedule changes',
  'official alerts: weather, closures, delays, cancellations',
  'anomaly vs schedule: missing departure, route deviation in public feed',
  'public camera and traffic flow at public places, people anonymous',
  'provider and official site notices through the Universal Connector',
  'hidden or private things: NO_DATA, never invented, never tracked',
] as const;

export const TRANSPORT_MODEL_LAWS = [
  'SCHEDULED routes labelled SCHEDULED on model, route and popup everywhere — never fake live',
  'LIVE only with dated probe evidence from a real feed; otherwise SCHEDULED, CATALOG or NOT_CONNECTED',
  'Exact model only when a lawful source names the type; unnamed means GENERIC silhouette, never claimed exact',
  'Private cars never exact: no plates, no owners, no driver or passenger identity anywhere',
  'Security picks up public signals and patterns only; what cannot be seen stays NO_DATA, never invented',
  'Extra see-and-do sites and providers come through the Universal Connector, catalogued with hookup, cost, trap and fallback, never called connected before key or probe',
  'No source means no model and no route: NO_DATA, never an invented vehicle',
  'Counts UNKNOWN until measured; unknown is never zero; absence never green',
  'Maps, globe, toggles, icons and settings stay the same; models move on top',
  'Fallback ends NO_DATA; canExecute false; nothing dispatches or moves a real vehicle',
] as const;

export function transportModelLayerStates(): { kind: TransportKind; layerId: MovementLayerId; resolves: boolean }[] {
  const ids = new Set(MOVEMENT_LAYERS.map((l) => l.id));
  return TRANSPORT_MODELS.map((m) => ({ kind: m.kind, layerId: m.layerId, resolves: ids.has(m.layerId) }));
}

export function validateTransportModels(): string[] {
  const errs: string[] = [];
  const ids = new Set(MOVEMENT_LAYERS.map((l) => l.id));
  for (const m of TRANSPORT_MODELS) {
    if (!ids.has(m.layerId)) errs.push('layer ref ' + m.kind);
    if (!m.labelShown.includes('SCHEDULED') && !m.labelShown.includes('CATALOG')) errs.push('label ' + m.kind);
    if (!m.genericWhen.includes('GENERIC') && !m.genericWhen.includes('generic')) errs.push('generic ' + m.kind);
    if (m.count !== 'UNKNOWN' || m.fallback !== NO_DATA || m.canExecute !== false) errs.push('law ' + m.kind);
  }
  for (const v of VEHICLE_LANES) {
    if (!TRANSPORT_MODELS.some((m) => m.layerId === v.layerId)) errs.push('planes-boats lane missing model ' + v.kind);
  }
  if (!TRANSPORT_MODEL_LAWS.some((l) => l.includes('never fake live'))) errs.push('never-fake-live law missing');
  if (!SECURITY_PUBLIC_SIGNALS.some((s) => s.includes('NO_DATA'))) errs.push('security NO_DATA missing');
  return errs;
}

export const TRANSPORT_MODELS_COUNTS = {
  kinds: TRANSPORT_MODELS.length,
  scheduled: TRANSPORT_MODELS.filter((m) => m.state === 'SCHEDULED').length,
  catalog: TRANSPORT_MODELS.filter((m) => m.state === 'CATALOG').length,
  fidelityTiers: FIDELITY_TIERS.length,
  toggles: TRANSPORT_MODEL_TOGGLES.length,
  securitySignals: SECURITY_PUBLIC_SIGNALS.length,
  laws: TRANSPORT_MODEL_LAWS.length,
  live: 0, connected: 0, count: 'UNKNOWN' as const, execution: 'DISABLED' as const,
};
