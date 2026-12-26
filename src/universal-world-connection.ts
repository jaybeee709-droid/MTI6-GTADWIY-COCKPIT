/* Universal World Connection System (owner Dec 26 2026, pasted
 * proposal verified against repo). What already existed: 30
 * hookup types (provider-hookup-types), satellite/live-feed
 * census (satellite-live-feed-census), Earth provider registry,
 * universal connection encyclopedia, API hookup matrix, Cesium
 * viewer + Free-Roam/Drone. What was missing, added here: ONE
 * normalized provider record shape across those registries, the
 * 7 world engines, a Guardian decision (allow / step-down /
 * park / refuse) that runs BEFORE any adapter, and per-tile
 * provenance. Pure records + planners: no network, no keys, no
 * accounts, no credits. KEY_STORED is not connected; dated is
 * not live; simulated people/animals are never real; RPC never
 * paints scenery; execution DISABLED. */

import { SAT_PROVIDERS, type SatProvider } from './satellite-live-feed-census';
import { EARTH_PROVIDERS, type EarthProvider } from './earth-provider-registry';
import { HOOKUP_TYPES } from './provider-hookup-types';

export const UWC_CAN_EXECUTE = false as const;

/* ---- 7 engines: CesiumJS renders, providers supply ---- */
export interface WorldEngine {
  id: string; name: string; responsibility: string;
  renders: boolean; truth: string;
}
export const WORLD_ENGINES: WorldEngine[] = [
  { id: 'earth', name: 'Earth Engine', responsibility: 'continents, oceans, terrain, satellite imagery', renders: true, truth: 'imagery dated unless a measured near-live leg says so' },
  { id: 'geographic', name: 'Geographic Engine', responsibility: 'countries, cities, streets, buildings', renders: true, truth: 'footprints real, appearance dated or approximated, labelled' },
  { id: 'visual-reality', name: 'Visual Reality Engine', responsibility: 'materials, lighting, sky, water, vegetation', renders: true, truth: 'local render of real-clock sun/sky; not a provider feed' },
  { id: 'live-intelligence', name: 'Live Intelligence Engine', responsibility: 'aircraft, ships, traffic, weather, cameras', renders: false, truth: 'live only after a real timestamped message from a connected leg' },
  { id: 'population', name: 'Population Engine', responsibility: 'people, animals, vehicles, game characters', renders: true, truth: 'SIMULATED game content unless a verified feed supplies it' },
  { id: 'free-roam', name: 'Free-Roam Engine', responsibility: 'ground-level exploration and interaction', renders: true, truth: 'same coordinates as drone; interiors only where data exists' },
  { id: 'drone', name: 'Drone Engine', responsibility: 'virtual aerial exploration', renders: true, truth: 'virtual camera, never presented as live drone footage' },
];

/* ---- one normalized provider record ---- */
export type UwcState =
  | 'WIRED_FREE' | 'KEY_STORED_NOT_CONNECTED' | 'NOT_CONNECTED'
  | 'SKIP_PAID' | 'PARK_VERIFY' | 'DEAD' | 'APPROVAL_REQUIRED';
export type UwcFreshness = 'LIVE_MEASURED' | 'NEAR_LIVE' | 'DATED' | 'STATIC' | 'SIMULATED' | 'UNKNOWN';

export interface UniversalWorldProvider {
  id: string; name: string; source: 'satellite-census' | 'earth-registry';
  coverage: string; categories: string[]; engines: string[];
  connectionMethods: string[]; auth: string; envName: string | null;
  cost: string; rateLimit: string; licence: string;
  freshness: UwcFreshness; precision: string; updateFrequency: string;
  state: UwcState; guardian: string; fallback: string; note: string;
}

const engineForSat = (p: SatProvider): string[] =>
  p.category === 'LIVE_FEED' || p.category === 'TRACKING'
    ? ['live-intelligence']
    : p.category === 'CATALOG' || p.category === 'GNSS'
      ? ['geographic']
      : ['earth'];

const fromSat = (p: SatProvider): UniversalWorldProvider => ({
  id: `sat:${p.id}`, name: p.name, source: 'satellite-census',
  coverage: p.coverage, categories: [p.category], engines: engineForSat(p),
  connectionMethods: p.transports, auth: p.auth, envName: p.env,
  cost: p.state === 'SKIP_PAID' ? 'paid — skipped' : 'free tier or keyless (see census)',
  rateLimit: 'UNKNOWN until measured on the leg',
  licence: p.attribution,
  freshness: p.datedNotLive ? 'DATED' : 'UNKNOWN',
  precision: 'UNKNOWN', updateFrequency: p.cadence,
  state: p.state, guardian: 'read-only display; quota step-down, never charge',
  fallback: 'free floor: NASA GIBS + Esri + OSM, then 2D built-in geography',
  note: p.note,
});

const earthState = (p: EarthProvider): UwcState =>
  p.status === 'APPROVAL_REQUIRED' ? 'APPROVAL_REQUIRED'
  : p.status === 'KEY_REQUIRED' ? 'KEY_STORED_NOT_CONNECTED'
  : p.status === 'NOT_CONNECTED' ? 'NOT_CONNECTED'
  : p.status === 'RESTRICTED' ? 'PARK_VERIFY'
  : 'WIRED_FREE';

const fromEarth = (p: EarthProvider): UniversalWorldProvider => ({
  id: `earth:${p.provider.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  name: p.provider, source: 'earth-registry',
  coverage: p.coverage, categories: [p.category],
  engines: p.layers.some(l => ['planes', 'ships', 'traffic', 'transit', 'cameras', 'weather'].includes(l))
    ? ['live-intelligence'] : ['earth', 'geographic'],
  connectionMethods: [p.endpoint], auth: p.auth, envName: null,
  cost: p.cost, rateLimit: 'UNKNOWN until measured on the leg',
  licence: p.license,
  freshness: /dated|static/i.test(p.refresh) ? 'DATED'
    : /near-live|10 min/i.test(p.refresh) ? 'NEAR_LIVE' : 'UNKNOWN',
  precision: 'UNKNOWN', updateFrequency: p.refresh,
  state: earthState(p), guardian: p.permissions, fallback: p.fallback,
  note: p.dataType,
});

export const UNIVERSAL_WORLD_PROVIDERS: UniversalWorldProvider[] = [
  ...SAT_PROVIDERS.map(fromSat),
  ...EARTH_PROVIDERS.map(fromEarth),
];

export const uwcCounts = () => {
  const by = (s: UwcState) => UNIVERSAL_WORLD_PROVIDERS.filter(p => p.state === s).length;
  return {
    total: UNIVERSAL_WORLD_PROVIDERS.length,
    wiredFree: by('WIRED_FREE'), keyStored: by('KEY_STORED_NOT_CONNECTED'),
    notConnected: by('NOT_CONNECTED'), skipPaid: by('SKIP_PAID'),
    park: by('PARK_VERIFY'), dead: by('DEAD'), approval: by('APPROVAL_REQUIRED'),
    hookupTypes: HOOKUP_TYPES.length, engines: WORLD_ENGINES.length,
  };
};

/* ---- Guardian decision: provider -> Guardian -> adapter ->
 * World Engine -> renderer. Nothing reaches an adapter without
 * this. It never connects, spends, or executes. ---- */
export type GuardianVerdict = 'ALLOW_READ' | 'STEP_DOWN_FALLBACK' | 'PARK_VERIFY' | 'REFUSE';
export interface GuardianRequest {
  purpose: 'scenery' | 'live-overlay' | 'data' | 'execute' | 'simulate';
  ownerTapped?: boolean;       // device/wireless/ULTRA tap
  httpStatus?: number;         // last measured response, if any
  measuredLiveAt?: string;     // dated evidence, ISO
}
export interface GuardianDecision {
  verdict: GuardianVerdict; label: string; reasons: string[];
  fallback: string; canExecute: false;
}

export function guardianDecision(
  p: UniversalWorldProvider, req: GuardianRequest,
): GuardianDecision {
  const base = { fallback: p.fallback, canExecute: false as const };
  if (req.purpose === 'execute')
    return { ...base, verdict: 'REFUSE', label: 'EXECUTION DISABLED', reasons: ['financial/device execution is gated off by design'] };
  if (req.httpStatus === 429)
    return { ...base, verdict: 'STEP_DOWN_FALLBACK', label: 'RATE LIMITED — HARD STOP', reasons: ['429 is a hard stop for this provider; use fallback, do not retry around it'] };
  if (p.state === 'DEAD')
    return { ...base, verdict: 'REFUSE', label: 'DEAD — DO NOT GET', reasons: [p.note] };
  if (p.state === 'SKIP_PAID')
    return { ...base, verdict: 'REFUSE', label: 'PAID — SKIPPED', reasons: ['free-first; a card step needs the owner specific yes per named service'] };
  if (p.connectionMethods.some(m => /rpc/i.test(m)) && req.purpose === 'scenery')
    return { ...base, verdict: 'REFUSE', label: 'RPC NEVER PAINTS SCENERY', reasons: ['RPC is chain observation only'] };
  if (p.state === 'PARK_VERIFY' || p.state === 'APPROVAL_REQUIRED')
    return { ...base, verdict: 'PARK_VERIFY', label: 'PARK — VERIFY FIRST', reasons: ['licence/coverage/access unverified; verify before any activation'] };
  if (p.state === 'KEY_STORED_NOT_CONNECTED')
    return { ...base, verdict: 'STEP_DOWN_FALLBACK', label: 'KEY STORED — NOT CONNECTED', reasons: ['a stored key is not a connection; dated read-only test required first'] };
  if (p.state === 'NOT_CONNECTED')
    return { ...base, verdict: 'STEP_DOWN_FALLBACK', label: 'NOT CONNECTED', reasons: ['seam/record only; no measured leg yet'] };
  if (/device|gps|bluetooth|nfc|wireless/i.test(p.auth) && !req.ownerTapped)
    return { ...base, verdict: 'PARK_VERIFY', label: 'OWNER TAP REQUIRED', reasons: ['wireless/device features are owner-explicit, never silent'] };
  const label = req.purpose === 'simulate' ? 'SIMULATED — LABELLED SIM'
    : p.freshness === 'DATED' ? 'DATED IMAGERY — NOT LIVE'
    : req.measuredLiveAt ? `LIVE MEASURED ${req.measuredLiveAt}`
    : 'READ-ONLY — FRESHNESS UNMEASURED';
  return { ...base, verdict: 'ALLOW_READ', label, reasons: ['wired free leg, read-only display, attribution kept'] };
}

/* ---- per-tile provenance: every element names its origin ---- */
export interface TileElementOrigin { element: string; origin: string; truth: string; }
export const TILE_PROVENANCE: TileElementOrigin[] = [
  { element: 'building footprint', origin: 'OpenStreetMap / Cesium OSM Buildings', truth: 'real footprint, dated' },
  { element: 'building appearance', origin: 'Google Photorealistic 3D Tiles via Cesium ion (ULTRA tap)', truth: 'dated photo mesh; KEY_STORED until preview load measured' },
  { element: 'terrain', origin: 'Cesium World Terrain / elevation dataset', truth: 'real elevation, dated' },
  { element: 'satellite background', origin: 'Esri dated aerial / NASA GIBS near-live', truth: 'dated or near-live stills, never live video' },
  { element: 'streets and labels', origin: 'OpenStreetMap', truth: 'dated, attribution required' },
  { element: 'sky, sun, water shine', origin: 'CesiumJS local render, real clock', truth: 'rendered, not a feed' },
  { element: 'grass, bugs, birds, critters', origin: 'local procedural simulation', truth: 'SIMULATED ambient, never real live' },
  { element: 'pedestrians and vehicles', origin: 'Population Engine simulation', truth: 'SIMULATED unless a verified feed supplies them' },
  { element: 'aircraft and ship positions', origin: 'verified ADS-B / AIS legs when connected', truth: 'live only after a real timestamped message; else NO_DATA' },
  { element: 'weather', origin: 'connected weather provider when measured', truth: 'dated measurement until re-measured' },
  { element: 'traffic and cameras', origin: 'authorized provider only', truth: 'NOT_CONNECTED shows nothing, never fake' },
];

export function uwcViolations(): string[] {
  const v: string[] = [];
  const ids = new Set<string>();
  for (const p of UNIVERSAL_WORLD_PROVIDERS) {
    if (ids.has(p.id)) v.push(`duplicate id ${p.id}`);
    ids.add(p.id);
    if (!p.coverage || !p.licence || !p.fallback) v.push(`${p.id} missing coverage/licence/fallback`);
    if (p.state === 'WIRED_FREE' && p.freshness === 'LIVE_MEASURED')
      v.push(`${p.id} claims LIVE_MEASURED without dated evidence in record`);
    if (/deepseek/i.test(p.name)) v.push(`${p.id} DeepSeek excluded`);
    const d = guardianDecision(p, { purpose: 'execute' });
    if (d.verdict !== 'REFUSE' || d.canExecute !== false) v.push(`${p.id} execution not refused`);
  }
  if (WORLD_ENGINES.length !== 7) v.push('engines must be 7');
  if (!TILE_PROVENANCE.every(t => /SIMULATED|dated|NO_DATA|NOT_CONNECTED|rendered|measured|KEY_STORED/i.test(t.truth)))
    v.push('every tile element must carry an honest truth label');
  return v;
}
