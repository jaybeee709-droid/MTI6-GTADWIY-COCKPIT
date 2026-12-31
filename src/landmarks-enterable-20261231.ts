// Landmarks enterable Dec31 2026. Daniel: Pyramids, Eiffel Tower, Statue of
// Liberty, every place everything enterable, break in if locked at closing
// time, theme parks, stadiums, everything.
// IN-PLATFORM SIMULATION ONLY (Free Roam): avatar entry in sim, labelled
// SIMULATION / RECONSTRUCTION. Never real break-in, lockpicking or trespass
// instructions or facilitation. No real restricted area is described.
export type LandmarkType =
  | 'pyramid' | 'tower' | 'statue' | 'castle' | 'palace' | 'museum'
  | 'theme-park' | 'stadium' | 'arena' | 'zoo' | 'aquarium' | 'monument'
  | 'temple' | 'cathedral' | 'bridge' | 'observatory-deck' | 'fort'
  | 'historic-house' | 'market-hall' | 'theatre' | 'library-landmark'
  | 'train-station-landmark' | 'lighthouse' | 'dam-visitor' | 'cave-show';

export interface LandmarkTypeSpec {
  type: LandmarkType;
  exterior: string[];
  interiorRooms: string[];
  fixtures: string[];
  materials: string[];
  restrictedZones: string[];
}

const spec = (
  type: LandmarkType, exterior: string[], interiorRooms: string[],
  fixtures: string[], materials: string[], restrictedZones: string[],
): LandmarkTypeSpec => ({ type, exterior, interiorRooms, fixtures, materials, restrictedZones });

export const LANDMARK_TYPES: LandmarkTypeSpec[] = [
  spec('pyramid', ['sloped stone faces', 'apex', 'entrance passage mouth'], ['descending passage (sim)', 'gallery chamber (sim)', 'burial chamber (sim)', 'antechamber (sim)'], ['stone blocks', 'torches (sim light)', 'sarcophagus replica'], ['limestone', 'granite', 'sand'], ['sealed/undiscovered chambers', 'active excavation']),
  spec('tower', ['tapered shaft', 'observation levels', 'lift core'], ['ticket hall', 'lift lobby', 'observation deck', 'restaurant level (sim)', 'summit platform'], ['railings', 'telescopes', 'lift cabins'], ['iron lattice', 'steel', 'glass'], ['maintenance shafts', 'antenna plant']),
  spec('statue', ['pedestal', 'figure exterior', 'crown/appendage platform'], ['pedestal museum', 'stair core (sim)', 'crown viewing level (sim)', 'base gallery'], ['exhibits', 'stairs', 'viewing slits'], ['copper skin', 'steel armature', 'stone pedestal'], ['armature interior', 'torch/appendage closed zones']),
  spec('castle', ['curtain walls', 'towers', 'gatehouse', 'courtyard'], ['great hall', 'keep chambers', 'chapel', 'dungeon exhibit (sim)', 'wall walk'], ['banners', 'fireplace', 'portcullis (sim prop)'], ['stone', 'timber', 'slate'], ['private residence wings', 'unsafe ruins']),
  spec('palace', ['facade', 'courtyard', 'gardens'], ['state rooms', 'throne room (sim)', 'gallery', 'chapel', 'servants wing exhibit'], ['chandeliers', 'tapestries', 'throne replica'], ['marble', 'gilt wood', 'plaster'], ['occupied royal/private apartments']),
  spec('museum', ['entrance steps', 'atrium facade'], ['atrium', 'galleries', 'exhibition halls', 'cafe', 'gift shop', 'lecture theatre'], ['display cases', 'plinths', 'benches'], ['stone', 'glass', 'timber'], ['collection stores', 'conservation labs']),
  spec('theme-park', ['entrance gates', 'themed lands', 'ride silhouettes'], ['main street (sim)', 'ride queues (sim)', 'dark ride interiors (sim)', 'food courts', 'arcades', 'show theatres'], ['ride vehicles (sim)', 'turnstiles', 'signage'], ['painted fibreglass', 'steel track', 'themed plaster'], ['ride maintenance bays', 'backstage plant', 'control rooms']),
  spec('stadium', ['bowl exterior', 'floodlights', 'turnstiles'], ['concourse', 'seating bowl', 'pitch/field (sim)', 'tunnel (sim)', 'hospitality boxes', 'museum'], ['seats', 'scoreboard', 'goals/posts (sim)'], ['concrete', 'steel roof', 'grass/turf'], ['dressing rooms in use', 'security control', 'plant rooms']),
  spec('arena', ['roof shell', 'entrance plaza'], ['concourse', 'seating bowl', 'court/ice (sim)', 'suites', 'concessions'], ['scoreboard cube', 'seats', 'hoops/boards (sim)'], ['steel', 'glass', 'concrete'], ['locker rooms in use', 'rigging grid']),
  spec('zoo', ['entrance', 'habitat fences', 'paths'], ['habitat viewing houses', 'reptile house', 'aquarium wing', 'cafe', 'education centre'], ['viewing glass', 'enrichment props', 'signage'], ['mesh', 'rockwork', 'timber'], ['animal night houses', 'keeper-only areas', 'vet hospital']),
  spec('aquarium', ['entrance', 'tank facade'], ['ocean tunnel (sim)', 'gallery tanks', 'touch pool (sim)', 'theatre', 'cafe'], ['acrylic tunnels', 'reef props', 'lighting rigs'], ['acrylic', 'concrete', 'steel'], ['life-support plant', 'quarantine tanks', 'dive lockers']),
  spec('monument', ['plinth', 'inscriptions', 'steps'], ['base chamber', 'stair/lift core (sim)', 'viewing level (sim)'], ['plaques', 'railings', 'eternal flame (sim prop)'], ['granite', 'bronze', 'marble'], ['sealed crypts in use']),
  spec('temple', ['columns', 'steps', 'roofline'], ['cella/naos (sim)', 'portico', 'treasury exhibit', 'courtyard'], ['altar replica', 'statue replica', 'offering tables'], ['marble', 'limestone', 'tile'], ['active sacred restricted sanctums']),
  spec('cathedral', ['towers/spire', 'west front', 'buttresses'], ['nave', 'transept', 'choir', 'crypt exhibit', 'tower climb (sim)', 'chapter house'], ['pews', 'stained glass', 'organ loft'], ['stone', 'stained glass', 'lead roof'], ['sacristy in use', 'bell chamber during ringing']),
  spec('bridge', ['deck', 'towers/piers', 'cables/arch'], ['walkway', 'tower viewing level (sim)', 'museum/anchorage exhibit', 'under-deck viewpoint (sim)'], ['railings', 'cables', 'plaques'], ['steel', 'stone', 'concrete'], ['cable anchor chambers', 'maintenance gantries in use']),
  spec('observatory-deck', ['skyscraper shaft', 'deck glazing'], ['lift lobby', 'observation floor', 'sky bar (sim)', 'exhibit level'], ['floor-to-ceiling glass', 'telescopes', 'glass floor panel (sim)'], ['glass', 'steel', 'stone lobby'], ['plant floors', 'private office floors']),
  spec('fort', ['ramparts', 'bastions', 'gate'], ['parade ground', 'barracks exhibit', 'powder magazine exhibit', 'casemates (sim)', 'rampart walk'], ['cannon replicas', 'flagpole', 'museum cases'], ['stone', 'earthworks', 'timber'], ['active military areas']),
  spec('historic-house', ['facade', 'gardens', 'stables'], ['entrance hall', 'drawing room', 'library', 'dining room', 'bedrooms exhibit', 'kitchen exhibit'], ['period furniture replicas', 'fireplaces', 'portraits'], ['brick/stone', 'timber', 'plaster'], ['private family wings']),
  spec('market-hall', ['arched roof', 'stall fronts'], ['market floor', 'food stalls (sim)', 'gallery level', 'cellars exhibit'], ['stalls', 'counters', 'hanging signs'], ['iron', 'glass', 'tile'], ['cold stores', 'service yards']),
  spec('theatre', ['marquee', 'foyer facade'], ['foyer', 'auditorium', 'stage (sim)', 'boxes', 'bar'], ['seats', 'curtain', 'footlights (sim)'], ['plaster gilt', 'velvet', 'timber stage'], ['fly tower in use', 'dressing rooms in use']),
  spec('library-landmark', ['steps', 'reading room windows'], ['reading room', 'stacks exhibit', 'atrium', 'exhibition gallery', 'cafe'], ['long tables', 'lamps', 'shelves'], ['stone', 'timber', 'glass dome'], ['closed stacks', 'rare book vaults']),
  spec('train-station-landmark', ['train shed roof', 'clock tower', 'concourse facade'], ['concourse', 'platforms (sim)', 'waiting rooms', 'shops', 'undercroft exhibit'], ['departure boards', 'benches', 'trains (sim props)'], ['iron and glass', 'brick', 'stone'], ['signalling rooms', 'live track areas']),
  spec('lighthouse', ['tower stripes', 'lantern room', 'keeper cottage'], ['stair core (sim)', 'lantern gallery (sim)', 'keeper rooms exhibit', 'museum room'], ['lens replica', 'stairs', 'lamp (sim)'], ['stone/iron', 'glass lens', 'painted render'], ['active lamp plant']),
  spec('dam-visitor', ['dam wall', 'reservoir', 'spillway'], ['visitor centre', 'crest walkway (sim)', 'powerhouse viewing gallery (sim)', 'exhibit hall'], ['turbine models', 'viewing glass', 'plaques'], ['concrete', 'steel', 'glass'], ['turbine hall floor', 'control rooms', 'galleries inside dam']),
  spec('cave-show', ['entrance portal', 'visitor building'], ['entrance passage (sim)', 'great chamber (sim)', 'stalactite gallery (sim)', 'underground lake viewpoint (sim)'], ['walkways', 'lighting (sim)', 'formations'], ['limestone', 'steel walkway', 'timber'], ['unlit wild passages', 'bat roosts']),
];

export interface NamedLandmark {
  id: string;
  name: string;
  country: string;
  type: LandmarkType;
}

const lm = (id: string, name: string, country: string, type: LandmarkType): NamedLandmark =>
  ({ id, name, country, type });

export const NAMED_LANDMARKS: NamedLandmark[] = [
  lm('giza-pyramids', 'Pyramids of Giza', 'Egypt', 'pyramid'),
  lm('eiffel-tower', 'Eiffel Tower', 'France', 'tower'),
  lm('statue-of-liberty', 'Statue of Liberty', 'United States', 'statue'),
  lm('colosseum', 'Colosseum', 'Italy', 'arena'),
  lm('taj-mahal', 'Taj Mahal', 'India', 'monument'),
  lm('great-wall-mutianyu', 'Great Wall (Mutianyu)', 'China', 'fort'),
  lm('machu-picchu', 'Machu Picchu', 'Peru', 'fort'),
  lm('angkor-wat', 'Angkor Wat', 'Cambodia', 'temple'),
  lm('parthenon', 'Parthenon', 'Greece', 'temple'),
  lm('stonehenge', 'Stonehenge', 'United Kingdom', 'monument'),
  lm('big-ben', 'Elizabeth Tower (Big Ben)', 'United Kingdom', 'tower'),
  lm('tower-of-london', 'Tower of London', 'United Kingdom', 'castle'),
  lm('buckingham-palace', 'Buckingham Palace', 'United Kingdom', 'palace'),
  lm('british-museum', 'British Museum', 'United Kingdom', 'museum'),
  lm('louvre', 'Louvre Museum', 'France', 'museum'),
  lm('notre-dame-paris', 'Notre-Dame de Paris', 'France', 'cathedral'),
  lm('versailles', 'Palace of Versailles', 'France', 'palace'),
  lm('sagrada-familia', 'Sagrada Familia', 'Spain', 'cathedral'),
  lm('alhambra', 'Alhambra', 'Spain', 'palace'),
  lm('neuschwanstein', 'Neuschwanstein Castle', 'Germany', 'castle'),
  lm('cologne-cathedral', 'Cologne Cathedral', 'Germany', 'cathedral'),
  lm('st-peters-basilica', "St Peter's Basilica", 'Vatican City', 'cathedral'),
  lm('kremlin', 'Moscow Kremlin', 'Russia', 'fort'),
  lm('st-basils', "Saint Basil's Cathedral", 'Russia', 'cathedral'),
  lm('hagia-sophia', 'Hagia Sophia', 'Turkiye', 'cathedral'),
  lm('burj-khalifa', 'Burj Khalifa', 'United Arab Emirates', 'observatory-deck'),
  lm('sydney-opera-house', 'Sydney Opera House', 'Australia', 'theatre'),
  lm('sydney-harbour-bridge', 'Sydney Harbour Bridge', 'Australia', 'bridge'),
  lm('golden-gate-bridge', 'Golden Gate Bridge', 'United States', 'bridge'),
  lm('empire-state-building', 'Empire State Building', 'United States', 'observatory-deck'),
  lm('washington-monument', 'Washington Monument', 'United States', 'monument'),
  lm('mount-rushmore', 'Mount Rushmore', 'United States', 'monument'),
  lm('grand-central-terminal', 'Grand Central Terminal', 'United States', 'train-station-landmark'),
  lm('nypl-main', 'New York Public Library (Main)', 'United States', 'library-landmark'),
  lm('met-museum', 'Metropolitan Museum of Art', 'United States', 'museum'),
  lm('disneyland-california', 'Disneyland Park', 'United States', 'theme-park'),
  lm('magic-kingdom', 'Magic Kingdom', 'United States', 'theme-park'),
  lm('universal-studios-florida', 'Universal Studios Florida', 'United States', 'theme-park'),
  lm('disneyland-paris', 'Disneyland Paris', 'France', 'theme-park'),
  lm('tokyo-disneyland', 'Tokyo Disneyland', 'Japan', 'theme-park'),
  lm('wembley-stadium', 'Wembley Stadium', 'United Kingdom', 'stadium'),
  lm('camp-nou', 'Camp Nou', 'Spain', 'stadium'),
  lm('maracana', 'Maracana Stadium', 'Brazil', 'stadium'),
  lm('yankee-stadium', 'Yankee Stadium', 'United States', 'stadium'),
  lm('madison-square-garden', 'Madison Square Garden', 'United States', 'arena'),
  lm('o2-arena-london', 'The O2 Arena', 'United Kingdom', 'arena'),
  lm('bronx-zoo', 'Bronx Zoo', 'United States', 'zoo'),
  lm('london-zoo', 'London Zoo', 'United Kingdom', 'zoo'),
  lm('georgia-aquarium', 'Georgia Aquarium', 'United States', 'aquarium'),
  lm('okinawa-churaumi-aquarium', 'Okinawa Churaumi Aquarium', 'Japan', 'aquarium'),
  lm('christ-the-redeemer', 'Christ the Redeemer', 'Brazil', 'statue'),
  lm('cn-tower', 'CN Tower', 'Canada', 'tower'),
  lm('space-needle', 'Space Needle', 'United States', 'tower'),
  lm('tokyo-tower', 'Tokyo Tower', 'Japan', 'tower'),
  lm('petronas-towers', 'Petronas Towers', 'Malaysia', 'observatory-deck'),
  lm('table-mountain-cableway', 'Table Mountain Cableway Station', 'South Africa', 'observatory-deck'),
  lm('edinburgh-castle', 'Edinburgh Castle', 'United Kingdom', 'castle'),
  lm('mont-saint-michel', 'Mont-Saint-Michel Abbey', 'France', 'cathedral'),
  lm('potala-palace', 'Potala Palace', 'China', 'palace'),
  lm('forbidden-city', 'Forbidden City', 'China', 'palace'),
  lm('hoover-dam', 'Hoover Dam', 'United States', 'dam-visitor'),
  lm('mammoth-cave', 'Mammoth Cave', 'United States', 'cave-show'),
  lm('phare-de-cordouan', 'Cordouan Lighthouse', 'France', 'lighthouse'),
  lm('borough-market', 'Borough Market', 'United Kingdom', 'market-hall'),
  lm('chatsworth-house', 'Chatsworth House', 'United Kingdom', 'historic-house'),
];

export const LANDMARK_VERIFIED_SOURCES = [
  'osm-indoor', 'venue-official', 'official-public-plan', 'owner-provided-plan',
] as const;

export const LANDMARKS_CAN_EXECUTE = false;

export interface LandmarkRecord {
  id: string;
  name: string;
  country: string;
  type: LandmarkType;
  enterable: true;
  mode: 'SIMULATION';
  exteriorLabel: 'RECONSTRUCTION';
  interiorLabel: 'RECONSTRUCTION' | 'VERIFIED';
  infoLabel: string;
  exterior: string[];
  rooms: string[];
  fixtures: string[];
  materials: string[];
  openClosedState: 'UNKNOWN';
  openingHours: 'UNKNOWN';
  afterHoursEntry: 'SIMULATION_ONLY';
  afterHoursNote: string;
  restrictedZones: string[];
  restrictedInterior: 'NO_DATA';
  verifiedToday: 0;
  realCount: 'UNKNOWN';
  fallbacks: string[];
  canExecute: false;
  connected: 0;
  live: 0;
}

export function landmarkTypeSpec(type: LandmarkType): LandmarkTypeSpec {
  const found = LANDMARK_TYPES.find((r) => r.type === type);
  if (!found) throw new Error(`unknown landmark type ${type}`);
  return found;
}

export function landmarkRecord(
  landmark: NamedLandmark, verifiedPlanSource?: string,
): LandmarkRecord {
  const s = landmarkTypeSpec(landmark.type);
  const verified = !!verifiedPlanSource
    && (LANDMARK_VERIFIED_SOURCES as readonly string[]).includes(verifiedPlanSource);
  return {
    id: landmark.id, name: landmark.name, country: landmark.country, type: landmark.type,
    enterable: true, mode: 'SIMULATION',
    exteriorLabel: 'RECONSTRUCTION',
    interiorLabel: verified ? 'VERIFIED' : 'RECONSTRUCTION',
    infoLabel: verified
      ? `SIMULATION interior VERIFIED via ${verifiedPlanSource}`
      : 'SIMULATION / RECONSTRUCTION - generic interior, not the real place',
    exterior: s.exterior, rooms: s.interiorRooms, fixtures: s.fixtures, materials: s.materials,
    openClosedState: 'UNKNOWN', openingHours: 'UNKNOWN',
    afterHoursEntry: 'SIMULATION_ONLY',
    afterHoursNote: 'Locked/closed in real life stays locked. Avatar may enter after hours inside the simulation only; no real entry method is shown or taught.',
    restrictedZones: s.restrictedZones, restrictedInterior: 'NO_DATA',
    verifiedToday: 0, realCount: 'UNKNOWN',
    fallbacks: ['official-hours-source', 'NO_DATA'],
    canExecute: false, connected: 0, live: 0,
  };
}

export function landmarkById(id: string): LandmarkRecord | null {
  const found = NAMED_LANDMARKS.find((r) => r.id === id);
  return found ? landmarkRecord(found) : null;
}

export function landmarksCounts() {
  const rooms = LANDMARK_TYPES.reduce((n, r) => n + r.interiorRooms.length, 0);
  const fixtures = LANDMARK_TYPES.reduce((n, r) => n + r.fixtures.length, 0);
  return {
    types: LANDMARK_TYPES.length,
    namedLandmarks: NAMED_LANDMARKS.length,
    countries: new Set(NAMED_LANDMARKS.map((r) => r.country)).size,
    genericRooms: rooms,
    genericFixtures: fixtures,
    verifiedToday: 0,
    realCount: 'UNKNOWN' as const,
    openClosedUnknown: NAMED_LANDMARKS.length,
    afterHoursSimulationOnly: NAMED_LANDMARKS.length,
    execution: 'DISABLED' as const,
    connected: 0,
    live: 0,
  };
}

export function landmarksProblems(): string[] {
  const problems: string[] = [];
  const typeIds = LANDMARK_TYPES.map((r) => r.type);
  if (new Set(typeIds).size !== typeIds.length) problems.push('duplicate landmark type');
  const ids = NAMED_LANDMARKS.map((r) => r.id);
  if (new Set(ids).size !== ids.length) problems.push('duplicate landmark id');
  for (const r of LANDMARK_TYPES) {
    if (r.exterior.length < 2) problems.push(`${r.type} exterior thin`);
    if (r.interiorRooms.length < 3) problems.push(`${r.type} rooms thin`);
    if (r.fixtures.length < 2 || r.materials.length < 3) problems.push(`${r.type} fixtures/materials thin`);
    if (r.restrictedZones.length < 1) problems.push(`${r.type} restricted zones missing`);
  }
  for (const r of NAMED_LANDMARKS) {
    if (!typeIds.includes(r.type)) problems.push(`${r.id} type unmapped`);
    if (!r.name || !r.country) problems.push(`${r.id} name/country missing`);
    const rec = landmarkRecord(r);
    if (rec.mode !== 'SIMULATION' || rec.afterHoursEntry !== 'SIMULATION_ONLY') problems.push(`${r.id} sim label missing`);
    if (rec.openClosedState !== 'UNKNOWN' || rec.openingHours !== 'UNKNOWN') problems.push(`${r.id} hours invented`);
    if (rec.restrictedInterior !== 'NO_DATA') problems.push(`${r.id} restricted not NO_DATA`);
    if (rec.fallbacks[rec.fallbacks.length - 1] !== 'NO_DATA') problems.push(`${r.id} fallback not NO_DATA`);
    if (rec.canExecute !== false || rec.connected !== 0 || rec.live !== 0) problems.push(`${r.id} execution/connected wrong`);
  }
  return problems;
}
