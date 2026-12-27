/* Yahawah's World — the five former "construction sites" + global
 * shopping, BUILT as honest simulation (owner Dec 27: "Fix this"
 * on the screenshot showing all five planned/not built).
 *
 * TRUTH, plain: Daniel can now DO all six things on that screen —
 * walk a simulated 3D-style interior, shop inside a simulated shop
 * and in global shopping with fake game credits, travel between
 * places in simulated journeys, see STAR/Tribe/worker avatars
 * walking the simulated city, and view the city skyline in
 * realistic simulated tiers. Every one is SIMULATED game content,
 * labelled on screen. Real interiors, real merchant links, real
 * travel, live avatar telemetry and photoreal provider imagery
 * stay NOT_CONNECTED / gated exactly as before — nothing here
 * connects, charges, or executes. CAN_EXECUTE=false. */

import { ENTERABLE_BUILDINGS, buildBuildingInterior } from './enterable-buildings';
import { CUSTOM_SHOPS, SHOPS_TRUTH } from './custom-shops';
import { AZ_CATALOG, AZ_WEARABLES } from './az-custom-studio';
import { ROAM_PEOPLE } from './freeroam-talk';
import { GTADWIY_PLACES, GTADWIY_MOVEMENT_MODES } from './gtadwiy';

export const BUILT_CAN_EXECUTE = false as const;
export const BUILT_SIM_LABEL = 'SIMULATED — built and playable in game; real-world version NOT_CONNECTED';

export type BuiltSystemId =
  | 'interiors-3d' | 'shopping-interiors' | 'simulated-travel'
  | 'avatar-presence' | 'photoreal-city' | 'global-shopping';

export interface BuiltSystem {
  id: BuiltSystemId;
  label: string;
  state: 'BUILT_SIMULATED';
  realConnection: 'NOT_CONNECTED';
  doNow: string;
  realNote: string;
}

export const BUILT_SYSTEMS: BuiltSystem[] = [
  { id: 'interiors-3d', label: '3D Building Interiors', state: 'BUILT_SIMULATED', realConnection: 'NOT_CONNECTED',
    doNow: 'Walk in: door, rooms, floors, stairs/lift, furniture, SIM occupants.',
    realNote: 'Bot-built simulated rooms. The real inside of any real building stays NOT_CONNECTED.' },
  { id: 'shopping-interiors', label: 'Shopping Interiors', state: 'BUILT_SIMULATED', realConnection: 'NOT_CONNECTED',
    doNow: 'Enter a shop, browse the shelves, buy with fake game credits, delivery anywhere in game.',
    realNote: 'No real merchant, no real money. Real purchasing stays gated, never in game.' },
  { id: 'simulated-travel', label: 'Simulated Travel', state: 'BUILT_SIMULATED', realConnection: 'NOT_CONNECTED',
    doNow: 'Pick a place and a way to move — fly, walk, drive, teleport, zoom — and take the journey.',
    realNote: 'Game journey over named places. No real trip is booked or taken.' },
  { id: 'avatar-presence', label: 'Avatar Presence', state: 'BUILT_SIMULATED', realConnection: 'NOT_CONNECTED',
    doNow: 'STAR, Tribe and worker avatars walk the simulated city streets; tap one to see who they are.',
    realNote: 'Simulated bot avatars, labelled SIM. Live bot telemetry stays NOT_CONNECTED.' },
  { id: 'photoreal-city', label: 'Photoreal City', state: 'BUILT_SIMULATED', realConnection: 'NOT_CONNECTED',
    doNow: 'City skyline in day, sunset and night tiers with lit windows and moving traffic lights.',
    realNote: 'Realistic simulated art, never called photoreal. Photoreal provider imagery needs its key/tap.' },
  { id: 'global-shopping', label: 'Global Shopping', state: 'BUILT_SIMULATED', realConnection: 'NOT_CONNECTED',
    doNow: 'A–Z ride/fly/float/wear catalog, fake credits, delivered wherever you are in game.',
    realNote: 'No merchant links recorded; real orders gated. Fake credits never convert to money.' },
];

export function builtSystemsCensus() {
  return {
    total: BUILT_SYSTEMS.length,
    builtSimulated: BUILT_SYSTEMS.filter((s) => s.state === 'BUILT_SIMULATED').length,
    realConnected: BUILT_SYSTEMS.filter((s) => s.realConnection !== 'NOT_CONNECTED').length,
    enterableBuildings: ENTERABLE_BUILDINGS.length,
    shops: CUSTOM_SHOPS.length,
    catalogItems: AZ_CATALOG.length + AZ_WEARABLES.length,
    walkers: ROAM_PEOPLE.length,
    places: GTADWIY_PLACES.length,
    movementModes: GTADWIY_MOVEMENT_MODES.length,
  };
}

/* ---- Interiors: reuse the Dec 26 enterable-building generator ---- */
export function interiorFor(buildingId: string) {
  const b = ENTERABLE_BUILDINGS.find((x) => x.id === buildingId) ?? ENTERABLE_BUILDINGS[0];
  return buildBuildingInterior(b);
}

/* ---- Shopping: fake credits only, session wallet ---- */
export const STARTING_FAKE_CREDITS = 5000;
export interface ShopShelfItem { id: string; name: string; kind: string; credits: number; styleRef: string }
export function shopShelves(shopId: string): ShopShelfItem[] {
  const shop = CUSTOM_SHOPS.find((s) => s.id === shopId) ?? CUSTOM_SHOPS[0];
  const pool = [...AZ_CATALOG, ...AZ_WEARABLES];
  // Deterministic shelf per shop: stride through the catalog.
  const start = CUSTOM_SHOPS.indexOf(shop) * 7;
  const out: ShopShelfItem[] = [];
  for (let i = 0; out.length < 8 && i < pool.length * 2; i++) {
    const item = pool[(start + i * 11) % pool.length];
    if (!out.some((x) => x.id === item.id)) {
      out.push({ id: item.id, name: item.name, kind: item.kind, credits: item.baseCredits, styleRef: item.styleRef });
    }
  }
  return out;
}
export function buyWithFakeCredits(wallet: number, item: ShopShelfItem):
  { ok: true; wallet: number; receipt: string } | { ok: false; reason: 'NOT_ENOUGH_FAKE_CREDITS'; needed: number; have: number } {
  if (wallet < item.credits) return { ok: false, reason: 'NOT_ENOUGH_FAKE_CREDITS', needed: item.credits, have: wallet };
  return { ok: true, wallet: wallet - item.credits, receipt: `${item.name} bought for ${item.credits} fake game credits — simulated delivery in game. No real money moved.` };
}
export const SHOPPING_TRUTH_LINE = SHOPS_TRUTH.fakeMoney;

/* ---- Simulated travel between named places ---- */
export type TravelMode = (typeof GTADWIY_MOVEMENT_MODES)[number]['id'];
const MODE_SPEED: Record<string, number> = { fly: 220, walk: 5, drive: 45, teleport: 99999, zoom: 400 };
export interface Journey {
  fromId: string; toId: string; mode: TravelMode;
  distanceKm: number; minutes: number; truth: 'SIMULATED_JOURNEY'; realTrip: false;
}
function hashPair(a: string, b: string): number {
  let h = 2166136261;
  const s = [a, b].sort().join('>');
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % 900 + 12; // 12–911 game km, deterministic
}
export function planJourney(fromId: string, toId: string, mode: TravelMode): Journey | null {
  const from = GTADWIY_PLACES.find((p) => p.id === fromId);
  const to = GTADWIY_PLACES.find((p) => p.id === toId);
  if (!from || !to || from.id === to.id) return null;
  const distanceKm = hashPair(from.id, to.id);
  const speed = MODE_SPEED[mode] ?? 45;
  const minutes = mode === 'teleport' ? 0 : Math.max(1, Math.round((distanceKm / speed) * 60));
  return { fromId: from.id, toId: to.id, mode, distanceKm, minutes, truth: 'SIMULATED_JOURNEY', realTrip: false };
}
export function journeyProgress(j: Journey, elapsedSeconds: number): { pct: number; arrived: boolean } {
  if (j.mode === 'teleport') return { pct: 100, arrived: true };
  // Game time runs fast so Daniel sees the trip: 1 real second = 2 game minutes.
  const pct = Math.min(100, Math.floor(((elapsedSeconds * 2) / Math.max(1, j.minutes)) * 100));
  return { pct, arrived: pct >= 100 };
}

/* ---- Avatar presence: simulated walkers on city streets ---- */
export interface CityWalker {
  id: string; name: string; role: string; kind: string;
  truth: 'SIMULATED_BOT'; lane: number; speed: number; offset: number;
}
export function cityWalkers(): CityWalker[] {
  return ROAM_PEOPLE.map((p, i) => ({
    id: p.id, name: p.name, role: p.role, kind: p.kind,
    truth: 'SIMULATED_BOT' as const,
    lane: i % 3, speed: 4 + (i % 5), offset: (i * 17) % 100,
  }));
}
/** Position 0–100 across the street scene at a tick; wraps around. */
export function walkerX(w: CityWalker, tick: number): number {
  return (w.offset + tick * w.speed) % 104 - 2;
}

/* ---- Photoreal-city tiers: realistic simulated skyline ---- */
export type CityTier = 'DAY' | 'SUNSET' | 'NIGHT';
export const CITY_TIERS: Array<{ id: CityTier; label: string; truth: string }> = [
  { id: 'DAY', label: '☀️ Day city', truth: 'SIMULATED realistic art — not a photograph' },
  { id: 'SUNSET', label: '🌇 Sunset city', truth: 'SIMULATED realistic art — not a photograph' },
  { id: 'NIGHT', label: '🌃 Night city', truth: 'SIMULATED realistic art — lit windows, not live cameras' },
];
export interface SkylineBuilding { x: number; w: number; h: number; windows: number; litSeed: number }
export function skyline(seed = 7): SkylineBuilding[] {
  const out: SkylineBuilding[] = [];
  let x = 0;
  for (let i = 0; x < 100 && i < 40; i++) {
    const w = 4 + ((seed * (i + 3) * 37) % 6);
    const h = 22 + ((seed * (i + 5) * 53) % 62);
    out.push({ x, w, h, windows: Math.floor(h / 6), litSeed: (seed + i * 29) % 10 });
    x += w + 0.7;
  }
  return out;
}
export const PHOTOREAL_TRUTH =
  'Photoreal provider imagery (Cesium/Google mesh) is KEY_STORED preview-only and loads only on Daniel tap in Free-Roam Earth — this skyline is simulated art and is never called photoreal.';

export function builtSystemsViolations(): string[] {
  const v: string[] = [];
  if (BUILT_SYSTEMS.some((s) => s.state !== 'BUILT_SIMULATED')) v.push('unbuilt-system');
  if (BUILT_SYSTEMS.some((s) => s.realConnection !== 'NOT_CONNECTED')) v.push('fake-real-connection');
  const c = builtSystemsCensus();
  if (c.total !== 6 || c.builtSimulated !== 6 || c.realConnected !== 0) v.push('census-mismatch');
  if (buyWithFakeCredits(0, { id: 'x', name: 'X', kind: 'k', credits: 1, styleRef: 's' }).ok) v.push('free-buy');
  if (planJourney('bronx', 'bronx', 'fly') !== null) v.push('same-place-journey');
  const j = planJourney('bronx', 'manhattan', 'drive');
  if (!j || j.realTrip !== false || journeyProgress(j, 99999).arrived !== true) v.push('journey-broken');
  if (cityWalkers().some((w) => w.truth !== 'SIMULATED_BOT')) v.push('unlabelled-walker');
  if (interiorFor('house').realInterior !== 'NOT_CONNECTED') v.push('interior-claims-real');
  return v;
}
