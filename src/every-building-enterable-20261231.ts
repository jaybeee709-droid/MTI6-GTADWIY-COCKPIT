/* Every building enterable — Dec 31, 2026 (Daniel: "every building,
 * every home business whatever is enterable too").
 *
 * LAW, plain: EVERY lawful building footprint (OpenStreetMap
 * building=* / official municipal footprint / open building dataset)
 * becomes an enterable MTI6 record — home, business, school,
 * hospital, whatever it is. Exterior is reconstructed from the
 * footprint; interior is a GENERIC reconstruction by building type
 * (rooms/fixtures/materials), labelled RECONSTRUCTION in the info,
 * never claimed as the real inside. VERIFIED interior only with a
 * lawful floor-plan / official source named for that building.
 * Private home real interior + occupants: REFUSED, NO_DATA — generic
 * reconstruction only, never the real private inside. Restricted
 * areas (military, prison, utility, data-center, secure zones):
 * NO_DATA, no invented detail. Building counts stay UNKNOWN until a
 * footprint source is actually measured for an area — UNKNOWN is
 * never zero. Fallback chain always ends NO_DATA. canExecute false,
 * execution DISABLED: entering a reconstruction moves no money,
 * signs nothing, touches no real building.
 *
 * No duplicates: enterable-places.ts owns the 21 place categories,
 * enterable-buildings.ts the Free-Roam simulated buildings,
 * interior-depth-20261231.ts room sets per category,
 * openstreetmap-seam.ts the Nominatim contract. This module adds
 * only the footprint -> enterable-record rule for EVERY building
 * type, joined by buildingType id, no new engine/fetch. */

export const EVERY_BUILDING_CAN_EXECUTE = false as const;
export const EVERY_BUILDING_LABEL =
  'RECONSTRUCTION — generic interior by building type, not the real inside. Real private/restricted interior NO_DATA.';

export type BuildingSensitivity = 'PUBLIC' | 'GENERIC_ONLY' | 'PRIVATE_HOME' | 'RESTRICTED';
export type InteriorLabel = 'RECONSTRUCTION' | 'VERIFIED' | 'NO_DATA';

export const EVERY_BUILDING_FOOTPRINT_SOURCES = [
  'osm-building-footprint',       // OSM building=* ways/relations, ODbL, attribution
  'overture-buildings',           // Overture Maps buildings theme, CDLA/ODbL per source
  'official-municipal-footprint', // city/county open-data building footprints, licence per city
  'open-buildings-dataset',       // open ML footprint datasets, licence per release, UNVERIFIED geometry
  'owner-provided',               // Daniel/owner supplied footprint or plan
] as const;

export const EVERY_BUILDING_VERIFIED_SOURCES = [
  'osm-indoor',          // OSM indoor mapping, ODbL
  'venue-official',      // venue/operator official floor plan
  'official-public-plan',// government/library/museum/NPS published plan
  'owner-provided-plan', // owner supplied plan for their own building
] as const;
// Listing photos/plans, scraped interiors, people data: REFUSED, never a source.

export interface BuildingTypeRow {
  buildingType: string;
  label: string;
  /** OSM building=* / amenity values that map here (examples, not exhaustive). */
  osmValues: string[];
  sensitivity: BuildingSensitivity;
  exterior: string[];
  rooms: string[];
  fixtures: string[];
  materials: string[];
  /** Zones always NO_DATA even inside a generic reconstruction. */
  refusedZones: string[];
  verifiedSource: string;
  realBuildingCount: 'UNKNOWN';
  fallbacks: string[];
  canExecute: false;
}

const FALLBACKS = ['lawful-footprint-source', 'official-open-data', 'generic-type-reconstruction', 'NO_DATA'];
const MAT = ['painted drywall', 'tile', 'sealed concrete', 'wood-look laminate'];

type Seed = [string, string, string[], BuildingSensitivity, string[], string[], string[]];
const S: Seed[] = [
  ['detached-home', 'Home / house', ['house', 'detached', 'bungalow', 'cabin'], 'PRIVATE_HOME',
    ['roof', 'porch', 'yard fence', 'driveway'], ['living room', 'kitchen', 'bedroom', 'bathroom', 'hallway'],
    ['sofa', 'table', 'bed', 'shower', 'stove']],
  ['apartment-block', 'Apartment block', ['apartments', 'residential'], 'PRIVATE_HOME',
    ['balconies', 'entrance canopy', 'parking court'], ['lobby', 'corridor', 'generic unit living room', 'generic unit kitchen', 'laundry room'],
    ['mailboxes', 'lift', 'sofa', 'washer', 'dryer']],
  ['townhouse', 'Townhouse / terrace', ['terrace', 'semidetached_house'], 'PRIVATE_HOME',
    ['stoop', 'shared walls', 'small yard'], ['living room', 'kitchen', 'bedroom', 'bathroom', 'stairs'],
    ['sofa', 'table', 'bed', 'bath', 'wardrobe']],
  ['mobile-home', 'Mobile / manufactured home', ['static_caravan', 'mobile_home'], 'PRIVATE_HOME',
    ['skirting', 'steps', 'awning'], ['living area', 'kitchenette', 'bedroom', 'bathroom'],
    ['bench sofa', 'compact stove', 'bed', 'shower']],
  ['dormitory', 'Dormitory / hostel', ['dormitory', 'hostel'], 'GENERIC_ONLY',
    ['entrance', 'bike racks', 'courtyard'], ['lobby', 'corridor', 'generic bunk room', 'shared bathroom', 'common room'],
    ['bunk beds', 'lockers', 'desks', 'showers', 'sofas']],
  ['hotel', 'Hotel', ['hotel'], 'GENERIC_ONLY',
    ['canopy entrance', 'signage', 'drop-off loop'], ['lobby', 'reception', 'corridor', 'generic guest room', 'breakfast room'],
    ['front desk', 'bed', 'shower', 'tables', 'lift']],
  ['motel', 'Motel', ['motel'], 'GENERIC_ONLY',
    ['parking court', 'walkway', 'sign pole'], ['office', 'generic guest room', 'bathroom'],
    ['counter', 'bed', 'shower', 'television']],
  ['retail-shop', 'Shop / retail', ['retail', 'shop', 'kiosk'], 'PUBLIC',
    ['storefront', 'sign band', 'display windows'], ['sales floor', 'checkout', 'stock room', 'office'],
    ['shelves', 'counter', 'till', 'stock racks']],
  ['supermarket', 'Supermarket / grocery', ['supermarket'], 'PUBLIC',
    ['entrance doors', 'cart bay', 'loading dock'], ['aisles', 'produce area', 'checkout row', 'stock room'],
    ['shelving', 'freezers', 'checkouts', 'carts']],
  ['mall', 'Shopping mall', ['mall'], 'PUBLIC',
    ['entrances', 'parking decks', 'signage'], ['atrium', 'corridors', 'generic store units', 'food court', 'restrooms'],
    ['benches', 'planters', 'tables', 'escalators']],
  ['restaurant', 'Restaurant', ['restaurant', 'fast_food'], 'PUBLIC',
    ['storefront', 'patio', 'signage'], ['dining room', 'kitchen', 'counter', 'restrooms', 'storage'],
    ['tables', 'chairs', 'range', 'prep counters', 'sinks']],
  ['cafe-bar', 'Cafe / bar', ['cafe', 'bar', 'pub'], 'PUBLIC',
    ['storefront', 'patio seating'], ['seating area', 'counter', 'kitchenette', 'restrooms'],
    ['counter', 'espresso machine', 'stools', 'tables']],
  ['office', 'Office building', ['office', 'commercial'], 'GENERIC_ONLY',
    ['glazed facade', 'entrance plaza'], ['lobby', 'open office floor', 'meeting rooms', 'break room', 'restrooms'],
    ['desks', 'chairs', 'whiteboards', 'lift', 'kitchenette']],
  ['warehouse', 'Warehouse / storage', ['warehouse', 'storage', 'hangar'], 'GENERIC_ONLY',
    ['loading docks', 'roller doors', 'yard'], ['storage floor', 'racking aisles', 'office corner', 'restrooms'],
    ['pallet racks', 'forklift lane', 'dock levellers', 'shrink-wrap station']],
  ['factory', 'Factory / industrial', ['industrial', 'factory', 'manufacture'], 'GENERIC_ONLY',
    ['chimneys', 'loading yard', 'fence line'], ['production hall', 'workshop bays', 'office', 'locker room', 'canteen'],
    ['workbenches', 'machines (generic)', 'lockers', 'tables']],
  ['school', 'School', ['school', 'kindergarten', 'college'], 'GENERIC_ONLY',
    ['playground', 'flagpole', 'bus loop'], ['entrance hall', 'classrooms', 'gymnasium', 'cafeteria', 'library corner'],
    ['desks', 'whiteboards', 'lockers', 'lunch tables', 'hoops']],
  ['university', 'University building', ['university'], 'GENERIC_ONLY',
    ['quad frontage', 'steps', 'signage'], ['lecture hall', 'seminar rooms', 'library stacks', 'labs (generic)', 'cafe'],
    ['tiered seats', 'desks', 'shelves', 'benches', 'whiteboards']],
  ['hospital', 'Hospital', ['hospital'], 'GENERIC_ONLY',
    ['emergency canopy', 'entrance plaza', 'helipad marker'], ['reception', 'waiting area', 'generic ward room', 'corridors', 'cafeteria'],
    ['reception desk', 'waiting chairs', 'hospital bed (generic)', 'lift', 'handrails']],
  ['clinic', 'Clinic / health centre', ['clinic', 'doctors', 'dentist'], 'GENERIC_ONLY',
    ['entrance', 'parking'], ['waiting room', 'reception', 'generic exam room', 'restrooms'],
    ['chairs', 'exam table (generic)', 'counter', 'shelves']],
  ['place-of-worship', 'Place of worship', ['church', 'mosque', 'synagogue', 'temple', 'chapel', 'cathedral'], 'PUBLIC',
    ['tower or dome', 'steps', 'notice board'], ['entrance vestibule', 'main hall', 'seating rows', 'community room'],
    ['pews or chairs', 'lectern', 'notice boards', 'tables']],
  ['library', 'Library', ['library'], 'PUBLIC',
    ['entrance steps', 'signage'], ['reading room', 'stacks', 'study tables', 'children corner', 'desk'],
    ['shelves', 'tables', 'chairs', 'service desk', 'computers']],
  ['museum', 'Museum / gallery', ['museum', 'gallery'], 'PUBLIC',
    ['entrance plaza', 'banners'], ['lobby', 'exhibition halls', 'cafe', 'shop corner', 'restrooms'],
    ['display cases', 'plinths', 'benches', 'ticket desk']],
  ['theatre-cinema', 'Theatre / cinema', ['theatre', 'cinema'], 'PUBLIC',
    ['marquee', 'poster cases', 'entrance doors'], ['lobby', 'auditorium', 'concessions', 'restrooms'],
    ['rows of seats', 'screen or stage', 'counter', 'ticket desk']],
  ['sports-arena', 'Sports arena / stadium', ['stadium', 'sports_hall', 'grandstand'], 'PUBLIC',
    ['gates', 'floodlights', 'concourse ring'], ['concourse', 'seating bowl', 'concessions', 'locker rooms (generic)'],
    ['tiered seats', 'counters', 'benches', 'lockers']],
  ['gym', 'Gym / sports centre', ['sports_centre', 'fitness_centre'], 'PUBLIC',
    ['entrance', 'signage'], ['reception', 'weights floor', 'studio room', 'changing rooms'],
    ['racks', 'treadmills (generic)', 'mats', 'lockers', 'showers']],
  ['government', 'Government / civic building', ['government', 'civic', 'public', 'townhall'], 'GENERIC_ONLY',
    ['steps', 'flagpoles', 'columns'], ['public lobby', 'service counters', 'waiting area', 'meeting rooms'],
    ['counters', 'queue rails', 'chairs', 'notice boards']],
  ['police-fire-station', 'Police / fire station', ['police', 'fire_station'], 'RESTRICTED',
    ['apparatus bays', 'flagpole', 'public entrance'], [],
    []],
  ['bank', 'Bank / finance office', ['bank'], 'GENERIC_ONLY',
    ['storefront', 'signage', 'ATM wall'], ['lobby', 'teller counter', 'waiting area', 'offices (generic)'],
    ['counter', 'chairs', 'desks', 'queue rails']],
  ['post-office', 'Post office', ['post_office'], 'PUBLIC',
    ['storefront', 'drop boxes'], ['counter hall', 'parcel shelves', 'waiting area'],
    ['counter', 'shelves', 'scales', 'queue rails']],
  ['transit-station', 'Transit station', ['train_station', 'station', 'transportation'], 'PUBLIC',
    ['canopy', 'platforms', 'signage'], ['concourse', 'ticket hall', 'waiting room', 'platforms', 'restrooms'],
    ['benches', 'ticket machines', 'departure boards', 'gates']],
  ['airport-terminal', 'Airport terminal', ['terminal', 'aerodrome'], 'GENERIC_ONLY',
    ['curbside canopy', 'signage', 'jet bridges (exterior)'], ['check-in hall', 'departures lounge (generic)', 'food court', 'baggage hall (generic)'],
    ['check-in counters', 'seating rows', 'departure boards', 'belts (generic)']],
  ['parking-garage', 'Parking garage', ['parking', 'garage', 'garages'], 'PUBLIC',
    ['ramps', 'open decks', 'entrance barrier'], ['parking decks', 'ramps', 'stair core', 'pay area'],
    ['bay markings', 'columns', 'pay machines', 'railings']],
  ['farm-barn', 'Farm building / barn', ['barn', 'farm_auxiliary', 'stable', 'cowshed', 'greenhouse'], 'GENERIC_ONLY',
    ['big doors', 'yard', 'fencing'], ['main bay', 'stalls (generic)', 'feed store', 'workbench corner'],
    ['stall partitions', 'hay racks', 'workbench', 'troughs']],
  ['utility-plant', 'Utility / power building', ['power', 'service', 'transformer_tower', 'water_tower'], 'RESTRICTED',
    ['fence line', 'warning signage', 'vents'], [],
    []],
  ['data-center', 'Data center', ['data_center'], 'RESTRICTED',
    ['blank facade', 'fence line', 'generator yard (exterior)'], [],
    []],
  ['military', 'Military building', ['military', 'barracks', 'bunker'], 'RESTRICTED',
    ['perimeter fence', 'gatehouse (exterior)'], [],
    []],
  ['prison', 'Prison / detention', ['prison'], 'RESTRICTED',
    ['perimeter wall', 'gatehouse (exterior)'], [],
    []],
  ['mixed-use', 'Mixed-use building', ['mixed_use', 'building'], 'GENERIC_ONLY',
    ['storefronts at grade', 'residential entrance', 'balconies'], ['retail unit (generic)', 'lobby', 'corridor', 'generic unit', 'office floor (generic)'],
    ['shelves', 'mailboxes', 'lift', 'desks', 'sofa']],
  ['unknown-building', 'Building (type unknown)', ['yes', 'construction', 'ruins', 'shed', 'roof'], 'GENERIC_ONLY',
    ['walls', 'roof', 'door', 'windows'], ['entrance', 'main room', 'side room', 'restroom (generic)'],
    ['table', 'chairs', 'shelves', 'counter']],
];

const REFUSED_BY_SENSITIVITY: Record<string, string[]> = {
  PUBLIC: ['staff-only secure areas', 'plant rooms'],
  GENERIC_ONLY: ['real occupants', 'secure or staff-only areas', 'real records'],
  PRIVATE_HOME: ['real interior', 'occupants', 'personal belongings', 'security systems'],
  RESTRICTED: ['entire real interior', 'operations', 'occupants', 'security systems'],
};

export const EVERY_BUILDING_TYPES: BuildingTypeRow[] = S.map(
  ([buildingType, label, osmValues, sensitivity, exterior, rooms, fixtures]) => ({
    buildingType, label, osmValues, sensitivity, exterior, rooms, fixtures,
    materials: MAT,
    refusedZones: REFUSED_BY_SENSITIVITY[sensitivity],
    verifiedSource: sensitivity === 'PRIVATE_HOME' ? 'owner-provided-plan' : 'venue-official',
    realBuildingCount: 'UNKNOWN',
    fallbacks: FALLBACKS,
    canExecute: false,
  }),
);

export const everyBuildingType = (id: string): BuildingTypeRow | null =>
  EVERY_BUILDING_TYPES.find((r) => r.buildingType === id) ?? null;

/** Map an OSM building=/amenity= value to a type; unknown -> generic, never dropped. */
export function buildingTypeForOsmValue(value: string): BuildingTypeRow {
  const v = (value || '').trim().toLowerCase();
  return EVERY_BUILDING_TYPES.find((r) => r.osmValues.includes(v))
    ?? (everyBuildingType('unknown-building') as BuildingTypeRow);
}

export interface FootprintInput {
  footprintId: string;           // source id, e.g. OSM way id — provenance, never invented here
  footprintSource: string;       // one of EVERY_BUILDING_FOOTPRINT_SOURCES
  osmBuildingValue: string;      // building=* value, '' if untagged
  verifiedPlanSource?: string;   // named lawful plan source, only if it truly exists
}

export interface EnterableBuildingRecord {
  footprintId: string;
  buildingType: string;
  enterable: true;               // every building gets a record you can enter (reconstruction)
  exteriorLabel: 'RECONSTRUCTION';
  interiorLabel: InteriorLabel;  // VERIFIED only with named lawful plan; RESTRICTED = NO_DATA
  rooms: string[];               // generic only; empty when NO_DATA
  refusedZones: string[];
  infoLabel: string;
  realBuildingCount: 'UNKNOWN';
  fallbacks: string[];
  canExecute: false;
}

/** The rule Daniel asked for: footprint in -> enterable record out, every time. */
export function enterableRecordForFootprint(input: FootprintInput): EnterableBuildingRecord {
  const row = buildingTypeForOsmValue(input.osmBuildingValue);
  const sourceOk = (EVERY_BUILDING_FOOTPRINT_SOURCES as readonly string[]).includes(input.footprintSource);
  const verified = !!input.verifiedPlanSource
    && (EVERY_BUILDING_VERIFIED_SOURCES as readonly string[]).includes(input.verifiedPlanSource)
    && row.sensitivity !== 'RESTRICTED';
  const interiorLabel: InteriorLabel = !sourceOk || row.sensitivity === 'RESTRICTED'
    ? 'NO_DATA'
    : verified ? 'VERIFIED' : 'RECONSTRUCTION';
  return {
    footprintId: input.footprintId,
    buildingType: row.buildingType,
    enterable: true,
    exteriorLabel: 'RECONSTRUCTION',
    interiorLabel,
    rooms: interiorLabel === 'NO_DATA' ? [] : row.rooms,
    refusedZones: row.refusedZones,
    infoLabel: interiorLabel === 'VERIFIED'
      ? `VERIFIED interior — lawful plan source: ${input.verifiedPlanSource}.`
      : interiorLabel === 'NO_DATA'
        ? 'NO_DATA interior — restricted or unprovenanced footprint; exterior reconstruction only.'
        : EVERY_BUILDING_LABEL,
    realBuildingCount: 'UNKNOWN',
    fallbacks: FALLBACKS,
    canExecute: false,
  };
}

export function everyBuildingProblems(): string[] {
  const p: string[] = [];
  const ids = new Set<string>();
  for (const r of EVERY_BUILDING_TYPES) {
    if (ids.has(r.buildingType)) p.push(`duplicate type ${r.buildingType}`);
    ids.add(r.buildingType);
    if (!r.osmValues.length) p.push(`${r.buildingType}: no OSM values`);
    if (!r.exterior.length) p.push(`${r.buildingType}: no exterior spec`);
    if (r.sensitivity !== 'RESTRICTED' && (r.rooms.length < 3 || r.fixtures.length < 3))
      p.push(`${r.buildingType}: generic rooms/fixtures too thin`);
    if (r.sensitivity === 'RESTRICTED' && (r.rooms.length || r.fixtures.length))
      p.push(`${r.buildingType}: restricted type invents interior detail`);
    if (!r.refusedZones.length) p.push(`${r.buildingType}: no refused zones`);
    if (!(EVERY_BUILDING_VERIFIED_SOURCES as readonly string[]).includes(r.verifiedSource))
      p.push(`${r.buildingType}: verified source not lawful-named`);
    if (r.realBuildingCount !== 'UNKNOWN') p.push(`${r.buildingType}: count not UNKNOWN`);
    if (r.fallbacks[r.fallbacks.length - 1] !== 'NO_DATA') p.push(`${r.buildingType}: fallback not NO_DATA`);
    if (r.canExecute !== false) p.push(`${r.buildingType}: canExecute not false`);
  }
  if (!ids.has('unknown-building')) p.push('unknown-building fallback type missing');
  return p;
}

export function everyBuildingCounts() {
  const bySensitivity: Record<string, number> = {};
  let rooms = 0, fixtures = 0, osmValues = 0;
  for (const r of EVERY_BUILDING_TYPES) {
    bySensitivity[r.sensitivity] = (bySensitivity[r.sensitivity] ?? 0) + 1;
    rooms += r.rooms.length; fixtures += r.fixtures.length; osmValues += r.osmValues.length;
  }
  return {
    buildingTypes: EVERY_BUILDING_TYPES.length,
    bySensitivity,
    genericRooms: rooms,
    genericFixtures: fixtures,
    osmValuesMapped: osmValues,
    footprintSources: EVERY_BUILDING_FOOTPRINT_SOURCES.length,
    verifiedSources: EVERY_BUILDING_VERIFIED_SOURCES.length,
    verifiedToday: 0,
    realBuildingCount: 'UNKNOWN' as const,
    connected: 0,
    live: 0,
    execution: 'DISABLED' as const,
  };
}
