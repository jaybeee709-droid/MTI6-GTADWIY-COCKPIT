/* Interior depth per enterable category (Dec 31, 2026).
 * AUDIT / NO DUPLICATES: enterable-places.ts owns the 21 categories
 * + enterableInfoLabel; interiors-realism-pipeline.ts owns room
 * programs for 6 place types + footprint generation + materials;
 * floor-plan-sources.ts owns lawful floor-plan sources + privacy
 * resolution; enterable-buildings/everything own sim/game entry.
 * This module only adds depth the audit found missing: a generic
 * room set (rooms/fixtures/materials) for EACH of the 21 categories,
 * joined by categoryId. It builds no engine, generates no layout,
 * fetches nothing.
 * LAW: generic spec only, labelled RECONSTRUCTION in info, never
 * the exact real inside. VERIFIED only with a lawful floor-plan
 * source named below + provenance on record (verifiedToday 0).
 * Private/restricted parts: NO_DATA, refused, never reconstructed
 * as fact. Real place counts UNKNOWN, never zero-for-absence.
 * Fallback ends NO_DATA. Execution DISABLED, canExecute false. */
import {
  ENTERABLE_PLACE_CATEGORIES, enterableInfoLabel,
  type EnterableInfoLabel,
} from './enterable-places.ts';

export const INTERIOR_DEPTH_EXECUTION = 'DISABLED' as const;
export const interiorDepthCanExecute = (): false => false;
export const INTERIOR_DEPTH_LABEL: EnterableInfoLabel = 'RECONSTRUCTION';
export const INTERIOR_DEPTH_INFO =
  'RECONSTRUCTION — generic room set (rooms/fixtures/materials) bot-built wisely; not the exact real inside. Exact only VERIFIED with a lawful floor-plan source on record.';
/** Lawful floor-plan source ids from floor-plan-sources.ts.
 *  listing-plans is REFUSED there and never used here. */
export const INTERIOR_DEPTH_LAWFUL_SOURCES = [
  'osm-indoor', 'overture-buildings', 'nps-maps', 'recreation-gov',
  'venue-official', 'library-museum', 'private-home', 'bot-generated',
] as const;
export type InteriorDepthSource = typeof INTERIOR_DEPTH_LAWFUL_SOURCES[number];

export type InteriorRoomAccess = 'PUBLIC' | 'GENERIC_ONLY' | 'REFUSED_NO_DATA';
export interface InteriorRoomSpec {
  kind: string; label: string; access: InteriorRoomAccess;
  fixtures: string[]; floorMaterial: string; wallMaterial: string;
}
export interface InteriorDepthRow {
  categoryId: string; categoryLabel: string;
  label: EnterableInfoLabel;
  rooms: InteriorRoomSpec[];
  /** Named lawful source that could make this exact/VERIFIED. */
  verifiedSource: InteriorDepthSource;
  verifiedSourceNote: string;
  /** Real places with a verified interior on record: unmeasured. */
  realPlaceCount: 'UNKNOWN';
  fallbacks: string[]; canExecute: false;
}
const FB = ['lawful-floor-plan-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const R = (kind: string, label: string, access: InteriorRoomAccess,
  fixtures: string[], floorMaterial: string, wallMaterial: string): InteriorRoomSpec =>
  ({ kind, label, access, fixtures, floorMaterial, wallMaterial });
const P = 'PUBLIC' as const, G = 'GENERIC_ONLY' as const, X = 'REFUSED_NO_DATA' as const;

/* [categoryId, verifiedSource, sourceNote, rooms] — generic only. */
const ROWS: Array<[string, InteriorDepthSource, string, InteriorRoomSpec[]]> = [
  ['homes-public', 'private-home', 'Owner-provided plan/photos with owner consent only; listing plans REFUSED.', [
    R('living', 'Living room (generic)', G, ['sofa', 'table', 'lamp'], 'oak-plank', 'warm-plaster'),
    R('kitchen', 'Kitchen (generic)', G, ['counters', 'sink', 'stove'], 'stone-tile', 'warm-plaster'),
    R('bedroom', 'Bedroom (generic)', G, ['bed', 'wardrobe'], 'oak-plank', 'soft-plaster'),
    R('bathroom', 'Bathroom (generic)', G, ['tub/shower', 'toilet', 'basin'], 'ceramic-tile', 'glazed-tile'),
    R('real-private-interior', 'Real private home interior', X, [], 'NO_DATA', 'NO_DATA')]],
  ['stores', 'osm-indoor', 'OSM indoor (ODbL) or verified public plan with provenance.', [
    R('sales-floor', 'Sales floor', P, ['aisle shelving', 'display tables', 'signage'], 'polished-concrete', 'painted-block'),
    R('checkout', 'Checkout', P, ['till counter', 'queue rails'], 'polished-concrete', 'painted-block'),
    R('fitting-rooms', 'Fitting rooms', P, ['cubicles', 'mirrors', 'hooks'], 'carpet-tile', 'soft-plaster'),
    R('restroom', 'Customer restroom', P, ['cubicles', 'basins'], 'ceramic-tile', 'glazed-tile'),
    R('stockroom', 'Stockroom / office', X, [], 'NO_DATA', 'NO_DATA')]],
  ['restaurants', 'osm-indoor', 'OSM indoor or verified public plan; real menu only official source.', [
    R('dining', 'Dining room', P, ['tables', 'chairs', 'host stand'], 'oak-plank', 'warm-plaster'),
    R('bar', 'Bar / counter', P, ['counter', 'stools', 'shelving'], 'stone-tile', 'warm-plaster'),
    R('restroom', 'Customer restroom', P, ['cubicles', 'basins'], 'ceramic-tile', 'glazed-tile'),
    R('kitchen', 'Kitchen (generic only)', G, ['pass counter', 'generic cooking line'], 'sealed-concrete', 'glazed-tile'),
    R('office-store', 'Office / dry store', X, [], 'NO_DATA', 'NO_DATA')]],
  ['hotels', 'venue-official', 'Venue official map link-only, or verified public plan.', [
    R('lobby', 'Lobby', P, ['reception desk', 'seating', 'lift lobby'], 'stone-tile', 'warm-plaster'),
    R('corridor', 'Guest corridor (generic)', G, ['room doors', 'carpet runner'], 'carpet-tile', 'soft-plaster'),
    R('guest-room', 'Guest room (generic)', G, ['bed', 'desk', 'wardrobe'], 'carpet-tile', 'soft-plaster'),
    R('bathroom', 'Guest bathroom (generic)', G, ['shower', 'toilet', 'basin'], 'ceramic-tile', 'glazed-tile'),
    R('real-guest-room', 'Real occupied guest room', X, [], 'NO_DATA', 'NO_DATA')]],
  ['transit-stations', 'osm-indoor', 'OSM indoor or official agency station plan.', [
    R('concourse', 'Concourse', P, ['ticket machines', 'departure boards', 'gates'], 'stone-tile', 'painted-block'),
    R('platform', 'Platform', P, ['platform edge', 'benches', 'signage'], 'sealed-concrete', 'painted-block'),
    R('waiting', 'Waiting area', P, ['seating', 'information desk'], 'stone-tile', 'warm-plaster'),
    R('restroom', 'Public restroom', P, ['cubicles', 'basins'], 'ceramic-tile', 'glazed-tile'),
    R('staff-tunnel', 'Staff / tunnel-restricted areas', X, [], 'NO_DATA', 'NO_DATA')]],
  ['airports', 'venue-official', 'Official airport terminal map, link-only.', [
    R('check-in-hall', 'Check-in hall', P, ['check-in desks', 'bag drop', 'boards'], 'stone-tile', 'warm-plaster'),
    R('departures', 'Departures lounge (public)', P, ['seating', 'retail frontage', 'boards'], 'polished-concrete', 'warm-plaster'),
    R('arrivals', 'Arrivals hall (public)', P, ['meeting point', 'information desk'], 'stone-tile', 'warm-plaster'),
    R('restroom', 'Public restroom', P, ['cubicles', 'basins'], 'ceramic-tile', 'glazed-tile'),
    R('airside-secure', 'Airside / secure areas', X, [], 'NO_DATA', 'NO_DATA')]],
  ['hospitals-public', 'venue-official', 'Official public wayfinding map, link-only.', [
    R('lobby', 'Main lobby', P, ['reception', 'seating', 'wayfinding signs'], 'stone-tile', 'warm-plaster'),
    R('waiting', 'Public waiting area', P, ['seating rows', 'information desk'], 'vinyl-wood', 'soft-plaster'),
    R('cafe', 'Public cafe / shop', P, ['counter', 'tables'], 'stone-tile', 'warm-plaster'),
    R('restroom', 'Public restroom', P, ['cubicles', 'basins', 'grab rails'], 'ceramic-tile', 'glazed-tile'),
    R('wards-clinical', 'Wards / clinical areas', X, [], 'NO_DATA', 'NO_DATA')]],
  ['schools-public', 'library-museum', 'Official public campus map, link-only.', [
    R('lobby', 'Entrance lobby', P, ['reception', 'notice boards', 'seating'], 'polished-concrete', 'painted-block'),
    R('gym-hall', 'Gym / assembly hall (public events)', P, ['court markings', 'bleachers', 'stage'], 'oak-plank', 'painted-block'),
    R('library-public', 'Library (public hours)', P, ['shelving', 'reading tables'], 'carpet-tile', 'soft-plaster'),
    R('classroom', 'Classroom (generic only)', G, ['desks', 'board'], 'vinyl-wood', 'soft-plaster'),
    R('student-areas', 'Student-only / office areas', X, [], 'NO_DATA', 'NO_DATA')]],
  ['museums', 'library-museum', 'Institution visitor floor plan, link-only.', [
    R('foyer', 'Foyer / ticketing', P, ['ticket desk', 'cloakroom', 'seating'], 'stone-tile', 'warm-plaster'),
    R('gallery', 'Gallery (generic)', P, ['plinths', 'wall cases', 'bench'], 'oak-plank', 'warm-plaster'),
    R('education-room', 'Education / activity room', P, ['tables', 'storage wall'], 'carpet-tile', 'soft-plaster'),
    R('cafe-shop', 'Cafe / museum shop', P, ['counter', 'shelving', 'tables'], 'stone-tile', 'warm-plaster'),
    R('storage-restricted', 'Storage / restricted areas', X, [], 'NO_DATA', 'NO_DATA')]],
  ['stadiums', 'venue-official', 'Official venue seating/concourse map, link-only.', [
    R('concourse', 'Concourse', P, ['concession counters', 'signage', 'gates'], 'sealed-concrete', 'painted-block'),
    R('seating-bowl', 'Seating bowl (generic)', P, ['seat rows', 'aisles', 'vomitories'], 'sealed-concrete', 'painted-block'),
    R('hospitality-public', 'Public hospitality area', P, ['tables', 'bar counter'], 'carpet-tile', 'warm-plaster'),
    R('restroom', 'Public restroom', P, ['cubicles', 'basins'], 'ceramic-tile', 'glazed-tile'),
    R('locker-team', 'Locker / team / restricted areas', X, [], 'NO_DATA', 'NO_DATA')]],
  ['offices-public', 'osm-indoor', 'OSM indoor or verified public plan; tenant floors owner-shared only.', [
    R('lobby', 'Lobby', P, ['reception desk', 'seating', 'lift bank'], 'stone-tile', 'warm-plaster'),
    R('floor-plate', 'Generic floor plate', G, ['desk rows', 'meeting pods', 'kitchenette'], 'carpet-tile', 'soft-plaster'),
    R('meeting-room', 'Meeting room (generic)', G, ['table', 'screen wall', 'chairs'], 'carpet-tile', 'soft-plaster'),
    R('restroom', 'Restroom (generic)', G, ['cubicles', 'basins'], 'ceramic-tile', 'glazed-tile'),
    R('tenant-floor', 'Real tenant floor', X, [], 'NO_DATA', 'NO_DATA')]],
  ['warehouses', 'private-home', 'Owner-provided or verified public plan only.', [
    R('loading-bay', 'Loading bay (generic)', G, ['dock doors', 'levellers', 'cage area'], 'sealed-concrete', 'painted-block'),
    R('racking-aisles', 'Racking aisles (generic)', G, ['pallet racking', 'aisle markings'], 'sealed-concrete', 'painted-block'),
    R('packing', 'Packing area (generic)', G, ['benches', 'conveyor section'], 'sealed-concrete', 'painted-block'),
    R('office-welfare', 'Office / welfare (generic)', G, ['desks', 'lockers', 'kitchenette'], 'vinyl-wood', 'soft-plaster'),
    R('real-tenant', 'Real tenant interior / inventory', X, [], 'NO_DATA', 'NO_DATA')]],
  ['farms', 'private-home', 'Owner-provided or verified public source only.', [
    R('barn', 'Barn (generic)', G, ['stalls', 'hay store', 'wide doors'], 'sealed-concrete', 'timber-panel'),
    R('equipment-shed', 'Equipment shed (generic)', G, ['workbench', 'tool wall'], 'sealed-concrete', 'painted-block'),
    R('farm-shop', 'Farm shop (public)', P, ['counter', 'shelving', 'crates'], 'stone-tile', 'warm-plaster'),
    R('yard', 'Yard / tracks (generic)', G, ['gates', 'hardstanding'], 'gravel', 'none-outdoor'),
    R('real-private-farm', 'Real private farm interior', X, [], 'NO_DATA', 'NO_DATA')]],
  ['boats', 'venue-official', 'Verified public deck plan or owner-provided photos.', [
    R('deck', 'Open deck', P, ['rails', 'seating', 'wheelhouse front'], 'marine-deck', 'painted-steel'),
    R('saloon', 'Saloon / cabin (generic)', G, ['settee berths', 'table', 'galley'], 'marine-ply', 'marine-panel'),
    R('berth-cabin', 'Berth cabin (generic)', G, ['bunks', 'locker'], 'marine-ply', 'marine-panel'),
    R('heads', 'Heads (generic)', G, ['marine toilet', 'basin'], 'marine-vinyl', 'marine-panel'),
    R('real-private-boat', 'Real private boat interior', X, [], 'NO_DATA', 'NO_DATA')]],
  ['planes', 'venue-official', 'Verified public cabin/seat plan.', [
    R('cabin', 'Passenger cabin (generic)', G, ['seat rows', 'overhead bins', 'aisle'], 'aircraft-carpet', 'cabin-panel'),
    R('galley', 'Galley (generic)', G, ['carts', 'counters'], 'aircraft-vinyl', 'cabin-panel'),
    R('lavatory', 'Lavatory (generic)', G, ['toilet', 'basin', 'mirror'], 'aircraft-vinyl', 'cabin-panel'),
    R('boarding-door', 'Boarding door area', P, ['door frame', 'crew seat (generic)'], 'aircraft-carpet', 'cabin-panel'),
    R('cockpit', 'Cockpit / restricted areas', X, [], 'NO_DATA', 'NO_DATA')]],
  ['trains', 'venue-official', 'Official public car/seat plan.', [
    R('passenger-saloon', 'Passenger saloon (generic)', G, ['seat bays', 'tables', 'luggage racks'], 'rail-carpet', 'rail-panel'),
    R('vestibule', 'Vestibule / doors', P, ['sliding doors', 'grab poles'], 'rail-vinyl', 'rail-panel'),
    R('accessible-bay', 'Accessible bay', P, ['wheelchair space', 'priority seats'], 'rail-carpet', 'rail-panel'),
    R('toilet', 'Onboard toilet (generic)', G, ['toilet', 'basin', 'grab rails'], 'rail-vinyl', 'rail-panel'),
    R('cab', 'Driving cab / restricted areas', X, [], 'NO_DATA', 'NO_DATA')]],
  ['buses', 'venue-official', 'Official public vehicle plan.', [
    R('cabin', 'Passenger cabin (generic)', G, ['seat rows', 'grab rails', 'bell pushes'], 'bus-vinyl', 'bus-panel'),
    R('wheelchair-bay', 'Wheelchair bay', P, ['tip-up seats', 'backrest pad'], 'bus-vinyl', 'bus-panel'),
    R('door-area', 'Door / boarding area', P, ['entry doors', 'validator (generic)'], 'bus-vinyl', 'bus-panel'),
    R('rear-bench', 'Rear bench (generic)', G, ['bench seats', 'window line'], 'bus-vinyl', 'bus-panel'),
    R('driver-cab', 'Driver cab / restricted areas', X, [], 'NO_DATA', 'NO_DATA')]],
  ['cars', 'venue-official', 'Verified public model interior source or owner photos; never a real owner/plate.', [
    R('front-cabin', 'Front cabin (generic)', G, ['front seats', 'dash', 'console'], 'car-carpet', 'car-trim'),
    R('rear-bench', 'Rear bench (generic)', G, ['bench seat', 'headrests'], 'car-carpet', 'car-trim'),
    R('boot', 'Boot / trunk (generic)', G, ['load floor', 'side trim'], 'car-carpet', 'car-trim'),
    R('door-cards', 'Door cards (generic)', G, ['handles', 'pockets', 'speakers'], 'car-carpet', 'car-trim'),
    R('real-private-car', 'Real private car interior', X, [], 'NO_DATA', 'NO_DATA')]],
  ['caves-public', 'nps-maps', 'Official public cave survey/map with access status; closed caves refused.', [
    R('entrance-chamber', 'Entrance chamber (public route)', P, ['path', 'handrail', 'interpretation sign'], 'natural-rock', 'natural-rock'),
    R('show-passage', 'Show passage (public route)', P, ['walkway', 'lighting (generic)'], 'natural-rock', 'natural-rock'),
    R('visitor-centre', 'Visitor centre', P, ['desk', 'exhibits (generic)', 'seating'], 'stone-tile', 'warm-plaster'),
    R('restroom', 'Visitor restroom', P, ['cubicles', 'basins'], 'ceramic-tile', 'glazed-tile'),
    R('closed-cave', 'Closed / restricted cave routes', X, [], 'NO_DATA', 'NO_DATA')]],
  ['underwater', 'nps-maps', 'Verified public chart/survey; protected wrecks refused as fact.', [
    R('water-column', 'Water column (simulated swim)', G, ['light rays (simulated)', 'particulates (simulated)'], 'none-water', 'none-water'),
    R('seabed', 'Seabed (generic)', G, ['sand ripples', 'rock outcrop'], 'natural-sand', 'natural-rock'),
    R('reef-generic', 'Reef (generic, not a real site)', G, ['generic coral forms', 'generic fish shoal'], 'natural-rock', 'none-water'),
    R('dive-entry', 'Public dive entry (generic)', P, ['entry steps', 'buoy line'], 'natural-rock', 'none-water'),
    R('protected-wreck', 'Protected wreck / restricted interiors', X, [], 'NO_DATA', 'NO_DATA')]],
  ['underground', 'osm-indoor', 'OSM indoor or official public underground map.', [
    R('public-tunnel', 'Public tunnel / underpass', P, ['walkway', 'lighting', 'signage'], 'sealed-concrete', 'painted-block'),
    R('underground-station', 'Underground station (public)', P, ['platform', 'benches', 'boards'], 'stone-tile', 'painted-block'),
    R('museum-vault', 'Underground museum space (public)', P, ['exhibit bays', 'bench'], 'stone-tile', 'warm-plaster'),
    R('stair-lift', 'Stairs / lift core', P, ['stairs', 'lift doors', 'handrails'], 'stone-tile', 'painted-block'),
    R('utility-secure', 'Utility / secure tunnels', X, [], 'NO_DATA', 'NO_DATA')]],
];

export const INTERIOR_DEPTH_ROWS: InteriorDepthRow[] = ROWS.map(
  ([categoryId, verifiedSource, verifiedSourceNote, rooms]) => ({
    categoryId,
    categoryLabel: ENTERABLE_PLACE_CATEGORIES.find((c) => c.id === categoryId)?.label ?? categoryId,
    label: enterableInfoLabel({ categoryId }).label,
    rooms, verifiedSource, verifiedSourceNote,
    realPlaceCount: 'UNKNOWN' as const, fallbacks: [...FB], canExecute: false as const,
  }));

export const interiorDepthRow = (categoryId: string): InteriorDepthRow | null =>
  INTERIOR_DEPTH_ROWS.find((r) => r.categoryId === categoryId) ?? null;

/** Label for a depth row in a sensitivity variant: private/restricted
 *  is NO_DATA 21/21; VERIFIED only with lawful source on record. */
export function interiorDepthLabel(input: {
  categoryId: string; sensitivity?: 'PUBLIC' | 'PRIVATE' | 'RESTRICTED';
  hasVerifiedSource?: boolean; ownerProvided?: boolean;
}): EnterableInfoLabel {
  return enterableInfoLabel(input).label;
}

export function interiorDepthCounts() {
  const rooms = INTERIOR_DEPTH_ROWS.flatMap((r) => r.rooms);
  return {
    categories: INTERIOR_DEPTH_ROWS.length,
    rooms: rooms.length,
    fixtures: rooms.reduce((n, r) => n + r.fixtures.length, 0),
    publicRooms: rooms.filter((r) => r.access === 'PUBLIC').length,
    genericOnlyRooms: rooms.filter((r) => r.access === 'GENERIC_ONLY').length,
    refusedRooms: rooms.filter((r) => r.access === 'REFUSED_NO_DATA').length,
    reconstruction: INTERIOR_DEPTH_ROWS.filter((r) => r.label === 'RECONSTRUCTION').length,
    verifiedToday: 0,
    privateNoData: INTERIOR_DEPTH_ROWS.filter((r) =>
      interiorDepthLabel({ categoryId: r.categoryId, sensitivity: 'PRIVATE' }) === 'NO_DATA').length,
    realPlaceCount: 'UNKNOWN' as const,
    connected: 0, live: 0, execution: INTERIOR_DEPTH_EXECUTION,
  };
}

export function interiorDepthProblems(): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const r of INTERIOR_DEPTH_ROWS) {
    if (ids.has(r.categoryId)) out.push(`duplicate ${r.categoryId}`);
    ids.add(r.categoryId);
    if (!ENTERABLE_PLACE_CATEGORIES.some((c) => c.id === r.categoryId))
      out.push(`${r.categoryId}: not a canonical enterable category`);
    if (r.label !== 'RECONSTRUCTION') out.push(`${r.categoryId}: default label must be RECONSTRUCTION`);
    if (!INTERIOR_DEPTH_LAWFUL_SOURCES.includes(r.verifiedSource))
      out.push(`${r.categoryId}: verified source not lawful/named`);
    if (r.rooms.length < 4) out.push(`${r.categoryId}: room set too thin`);
    if (!r.rooms.some((x) => x.access === 'REFUSED_NO_DATA'))
      out.push(`${r.categoryId}: private/restricted refusal room missing`);
    for (const room of r.rooms) {
      if (room.access === 'REFUSED_NO_DATA'
        && (room.fixtures.length || room.floorMaterial !== 'NO_DATA'))
        out.push(`${r.categoryId}/${room.kind}: refused room must carry no invented detail`);
      if (room.access !== 'REFUSED_NO_DATA'
        && (!room.fixtures.length || !room.floorMaterial || !room.wallMaterial))
        out.push(`${r.categoryId}/${room.kind}: fixtures/materials required`);
    }
    if (r.realPlaceCount !== 'UNKNOWN') out.push(`${r.categoryId}: real count must stay UNKNOWN`);
    if (r.fallbacks[r.fallbacks.length - 1] !== 'NO_DATA') out.push(`${r.categoryId}: fallback must end NO_DATA`);
    if (r.canExecute !== false) out.push(`${r.categoryId}: canExecute`);
  }
  for (const c of ENTERABLE_PLACE_CATEGORIES)
    if (!ids.has(c.id)) out.push(`missing category ${c.id}`);
  if (interiorDepthCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}
