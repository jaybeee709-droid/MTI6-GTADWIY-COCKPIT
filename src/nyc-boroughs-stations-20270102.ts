/* Lane I scaleup (2027-01-02): ALL NYC boroughs deep — Bronx,
 * Queens, Brooklyn, Manhattan, Staten Island (owner: even Staten
 * Island, Rikers Island, boat, jail, everywhere NYC, all train
 * stations). Standalone, no imports, no fetch, no keys, no signup.
 *
 * DEPTH-2 SLICES (done in this file, recorded):
 *  1. Borough + neighbourhood + island nodes (named starter sets,
 *     universe counts UNKNOWN/source-needed, never exhaustive).
 *  2. Restricted places (Rikers Island + borough detention):
 *     public catalog EXTERIOR ONLY. No interior layout, no
 *     security detail, no inmate/staff data — refused by code.
 *  3. Boats: Staten Island Ferry route/terminals + schedule
 *     model; NYC Ferry system node; vessel roster UNKNOWN.
 *  4. Train stations: subway / Staten Island Railway / LIRR /
 *     Metro-North / PATH / Amtrak / AirTrain JFK — searchable
 *     picker model, lines, named major stations only.
 *  5. Arrival-count model: predicted vs scheduled counts.
 *  6. Counts audit: every partition sums; gaps named.
 *
 * HONESTY LAW:
 * - Station/neighbourhood UNIVERSE counts are 'UNKNOWN' with a
 *   named source needed (official static GTFS / agency station
 *   list / NYC Open Data neighbourhood layer). No station list
 *   is invented or claimed complete; named majors are a starter
 *   picker set and search results say so (complete:false).
 * - Predicted != scheduled != observed != live. Nothing here is
 *   live; counts are over caller-supplied rows only. Absent =
 *   NO_DATA (count null where a count would imply measurement),
 *   answered-empty is distinct, UNKNOWN never zero.
 * - Population/area/fare/fleet figures: UNKNOWN, verify current
 *   official source — not recalled into the catalog.
 * - Repo-first: town-batch-ny-metro.ts already carries Queens/
 *   Brooklyn/Manhattan town rows (Bronx is its pattern town);
 *   Staten Island + Rikers + ferry + station picker were absent
 *   there — this lane fills those, rebuilds none of it.
 * - Execution DISABLED; catalog/picker model only.
 */
export const NYC_LANE_DATE = '2027-01-02' as const;
export const NYC_CAN_EXECUTE = false as const;
export const UNKNOWN = 'UNKNOWN' as const;
export type Unknown = typeof UNKNOWN;
export type CountOrUnknown = number | Unknown;

export type BoroughId =
  | 'bronx' | 'queens' | 'brooklyn' | 'manhattan' | 'staten-island';
export const BOROUGH_IDS: readonly BoroughId[] = [
  'bronx', 'queens', 'brooklyn', 'manhattan', 'staten-island',
] as const;

/* ---- Slice 1: boroughs, neighbourhoods, islands ---- */
export interface BoroughNode {
  id: BoroughId; name: string; county: string;
  population: Unknown; areaSqMi: Unknown;
  neighbourhoodUniverse: number; // official NTA total, see nyc-neighborhood-universe-20270102.ts
  neighbourhoodSourceNeeded: string;
  neighbourhoodsNamed: readonly string[]; // starter set, NOT complete
  note: string;
}
const NBHD_SOURCE =
  'NYC Open Data 9nt8-h7nd 2020 NTAs v26d, rows updated 2026-12-28, pulled 2027-01-02; full picker in nyc-neighborhood-universe-20270102.ts';

export const BOROUGHS: readonly BoroughNode[] = [
  { id: 'bronx', name: 'Bronx', county: 'Bronx County',
    population: UNKNOWN, areaSqMi: UNKNOWN,
    neighbourhoodUniverse: 50, neighbourhoodSourceNeeded: NBHD_SOURCE,
    neighbourhoodsNamed: ['Mott Haven', 'Hunts Point', 'Melrose',
      'Fordham', 'Kingsbridge', 'Riverdale', 'Norwood', 'Wakefield',
      'Pelham Bay', 'Throggs Neck', 'Parkchester', 'Tremont',
      'Highbridge', 'Morris Heights', 'City Island'],
    note: 'Pattern borough for town end-to-end; neighbourhood set is starter-named only.' },
  { id: 'queens', name: 'Queens', county: 'Queens County',
    population: UNKNOWN, areaSqMi: UNKNOWN,
    neighbourhoodUniverse: 82, neighbourhoodSourceNeeded: NBHD_SOURCE,
    neighbourhoodsNamed: ['Astoria', 'Long Island City', 'Sunnyside',
      'Woodside', 'Jackson Heights', 'Elmhurst', 'Corona', 'Flushing',
      'Bayside', 'Douglaston', 'Forest Hills', 'Rego Park',
      'Kew Gardens', 'Jamaica', 'Ridgewood', 'Maspeth',
      'Middle Village', 'Ozone Park', 'Howard Beach', 'Far Rockaway'],
    note: 'Includes Rockaway peninsula; JFK/LGA airport nodes are catalog gaps below, not invented here.' },
  { id: 'brooklyn', name: 'Brooklyn', county: 'Kings County',
    population: UNKNOWN, areaSqMi: UNKNOWN,
    neighbourhoodUniverse: 69, neighbourhoodSourceNeeded: NBHD_SOURCE,
    neighbourhoodsNamed: ['Williamsburg', 'Greenpoint', 'Bushwick',
      'Bedford-Stuyvesant', 'Crown Heights', 'Flatbush', 'Bay Ridge',
      'Bensonhurst', 'Sunset Park', 'Park Slope', 'Brooklyn Heights',
      'DUMBO', 'Red Hook', 'Fort Greene', 'Prospect Heights',
      'East New York', 'Brownsville', 'Canarsie', 'Brighton Beach',
      'Coney Island'],
    note: 'Starter-named only; no neighbourhood claimed exhaustive.' },
  { id: 'manhattan', name: 'Manhattan', county: 'New York County',
    population: UNKNOWN, areaSqMi: UNKNOWN,
    neighbourhoodUniverse: 38, neighbourhoodSourceNeeded: NBHD_SOURCE,
    neighbourhoodsNamed: ['Inwood', 'Washington Heights', 'Harlem',
      'Morningside Heights', 'Upper West Side', 'Upper East Side',
      'Midtown', 'Hell\u2019s Kitchen', 'Murray Hill', 'Gramercy',
      'Chelsea', 'Greenwich Village', 'East Village', 'SoHo',
      'Tribeca', 'Chinatown', 'Lower East Side', 'Financial District',
      'Battery Park City', 'Roosevelt Island'],
    note: 'Harlem is a Manhattan neighbourhood, not a sixth borough.' },
  { id: 'staten-island', name: 'Staten Island', county: 'Richmond County',
    population: UNKNOWN, areaSqMi: UNKNOWN,
    neighbourhoodUniverse: 23, neighbourhoodSourceNeeded: NBHD_SOURCE,
    neighbourhoodsNamed: ['St. George', 'New Brighton', 'West Brighton',
      'Port Richmond', 'Stapleton', 'Rosebank', 'Grymes Hill',
      'Dongan Hills', 'South Beach', 'Midland Beach', 'New Dorp',
      'Great Kills', 'Eltingville', 'Annadale', 'Huguenot',
      'Castleton Corners', 'Bulls Head', 'Travis', 'Tottenville'],
    note: 'Owner-named explicitly: Staten Island is a full borough node, ferry + SIR below.' },
] as const;

export type IslandAccess =
  | 'PUBLIC' | 'PUBLIC_SEASONAL_VERIFY' | 'RESTRICTED_EXTERIOR_ONLY'
  | 'RESIDENTIAL_PUBLIC_STREETS';
export interface IslandNode {
  id: string; name: string; borough: BoroughId; access: IslandAccess;
  interiorDetail: 'PUBLIC_CATALOG' | 'REFUSED';
  note: string;
}
export const ISLANDS: readonly IslandNode[] = [
  { id: 'rikers-island', name: 'Rikers Island', borough: 'queens',
    access: 'RESTRICTED_EXTERIOR_ONLY', interiorDetail: 'REFUSED',
    note: 'Jail complex: public catalog exterior only (slice 2). No interior/security detail, ever.' },
  { id: 'roosevelt-island', name: 'Roosevelt Island', borough: 'manhattan',
    access: 'RESIDENTIAL_PUBLIC_STREETS', interiorDetail: 'PUBLIC_CATALOG',
    note: 'Tram + F train catalog gaps named below.' },
  { id: 'governors-island', name: 'Governors Island', borough: 'manhattan',
    access: 'PUBLIC_SEASONAL_VERIFY', interiorDetail: 'PUBLIC_CATALOG',
    note: 'Ferry access; hours/season verify current official source.' },
  { id: 'city-island', name: 'City Island', borough: 'bronx',
    access: 'RESIDENTIAL_PUBLIC_STREETS', interiorDetail: 'PUBLIC_CATALOG',
    note: 'Bronx island neighbourhood; bridge access.' },
  { id: 'hart-island', name: 'Hart Island', borough: 'bronx',
    access: 'RESTRICTED_EXTERIOR_ONLY', interiorDetail: 'REFUSED',
    note: 'Restricted public-burial island: exterior catalog only, no detail beyond public record label.' },
  { id: 'randalls-wards-island', name: 'Randalls and Wards Islands',
    borough: 'manhattan', access: 'PUBLIC', interiorDetail: 'PUBLIC_CATALOG',
    note: 'Parkland + facilities; any detention/health facility detail is exterior-only.' },
  { id: 'broad-channel', name: 'Broad Channel', borough: 'queens',
    access: 'RESIDENTIAL_PUBLIC_STREETS', interiorDetail: 'PUBLIC_CATALOG',
    note: 'Jamaica Bay island neighbourhood, A/S subway.' },
] as const;

/* ---- Slice 2: restricted places, exterior-only catalog ---- */
export const RESTRICTED_ALLOWED_FIELDS = [
  'name', 'borough', 'kind', 'exteriorLabel', 'publicAgencyLabel',
  'officialLinkOut', 'accessLabel',
] as const;
export const RESTRICTED_REFUSED_FIELDS = [
  'interiorLayout', 'floorPlan', 'cellBlocks', 'securityPosts',
  'cameraPositions', 'perimeterDetail', 'inmateData', 'staffData',
  'transportSchedule', 'entryProcedure',
] as const;

export interface RestrictedNode {
  id: string; name: string; borough: BoroughId;
  kind: 'JAIL_COMPLEX' | 'DETENTION_COMPLEX' | 'RESTRICTED_ISLAND';
  exteriorOnly: true;
  interiorDetail: 'REFUSED'; securityDetail: 'REFUSED';
  publicAgencyLabel: string; // label only; verify current operator
  officialLinkOut: 'LINK_OUT_ONLY_VERIFY_CURRENT';
  status: 'VERIFY_CURRENT_OFFICIAL'; // open/closing claims not recalled
  note: string;
}
export const RESTRICTED_NODES: readonly RestrictedNode[] = [
  { id: 'rikers-island-jails', name: 'Rikers Island jail complex',
    borough: 'queens', kind: 'JAIL_COMPLEX', exteriorOnly: true,
    interiorDetail: 'REFUSED', securityDetail: 'REFUSED',
    publicAgencyLabel: 'NYC Department of Correction (label, verify current)',
    officialLinkOut: 'LINK_OUT_ONLY_VERIFY_CURRENT',
    status: 'VERIFY_CURRENT_OFFICIAL',
    note: 'Exterior catalog node only. Individual facility list on the island = gap, source-needed; not invented.' },
  { id: 'manhattan-detention', name: 'Manhattan Detention Complex',
    borough: 'manhattan', kind: 'DETENTION_COMPLEX', exteriorOnly: true,
    interiorDetail: 'REFUSED', securityDetail: 'REFUSED',
    publicAgencyLabel: 'NYC Department of Correction (label, verify current)',
    officialLinkOut: 'LINK_OUT_ONLY_VERIFY_CURRENT',
    status: 'VERIFY_CURRENT_OFFICIAL',
    note: 'Borough jail exterior catalog only.' },
  { id: 'brooklyn-detention', name: 'Brooklyn Detention Complex',
    borough: 'brooklyn', kind: 'DETENTION_COMPLEX', exteriorOnly: true,
    interiorDetail: 'REFUSED', securityDetail: 'REFUSED',
    publicAgencyLabel: 'NYC Department of Correction (label, verify current)',
    officialLinkOut: 'LINK_OUT_ONLY_VERIFY_CURRENT',
    status: 'VERIFY_CURRENT_OFFICIAL',
    note: 'Borough jail exterior catalog only.' },
  { id: 'hart-island-restricted', name: 'Hart Island (restricted)',
    borough: 'bronx', kind: 'RESTRICTED_ISLAND', exteriorOnly: true,
    interiorDetail: 'REFUSED', securityDetail: 'REFUSED',
    publicAgencyLabel: 'City agency label verify current',
    officialLinkOut: 'LINK_OUT_ONLY_VERIFY_CURRENT',
    status: 'VERIFY_CURRENT_OFFICIAL',
    note: 'Exterior label only; no burial-record or layout detail.' },
] as const;

/** Any field outside the allowed public-catalog set is refused. */
export function restrictedFieldVerdict(field: string):
  { field: string; verdict: 'ALLOWED_PUBLIC_CATALOG' | 'REFUSED' } {
  return (RESTRICTED_ALLOWED_FIELDS as readonly string[]).includes(field)
    ? { field, verdict: 'ALLOWED_PUBLIC_CATALOG' }
    : { field, verdict: 'REFUSED' };
}

/* ---- Slice 3: boats / ferries ---- */
export interface FerryRoute {
  id: string; name: string; operatorLabel: string;
  terminalsNamed: readonly { name: string; borough: BoroughId }[];
  terminalUniverse: CountOrUnknown; vesselRoster: Unknown;
  scheduleTruth: 'SCHEDULED_PUBLIC_TIMETABLE_VERIFY_CURRENT';
  fare: Unknown; // verify current official; never recalled as fact
  sourceNeeded: string; note: string;
}
export const FERRY_ROUTES: readonly FerryRoute[] = [
  { id: 'staten-island-ferry', name: 'Staten Island Ferry',
    operatorLabel: 'NYC DOT (label, verify current)',
    terminalsNamed: [
      { name: 'Whitehall Terminal', borough: 'manhattan' },
      { name: 'St. George Terminal', borough: 'staten-island' },
    ],
    terminalUniverse: 2, vesselRoster: UNKNOWN,
    scheduleTruth: 'SCHEDULED_PUBLIC_TIMETABLE_VERIFY_CURRENT',
    fare: UNKNOWN,
    sourceNeeded: 'Official NYC DOT Staten Island Ferry schedule + vessel roster (dated)',
    note: 'Boat catalog: route + both terminals named; boat names/count UNKNOWN until official roster lands. Departures are scheduled, never live position.' },
  { id: 'nyc-ferry-system', name: 'NYC Ferry (system node)',
    operatorLabel: 'NYC Ferry (label, verify current)',
    terminalsNamed: [],
    terminalUniverse: UNKNOWN, vesselRoster: UNKNOWN,
    scheduleTruth: 'SCHEDULED_PUBLIC_TIMETABLE_VERIFY_CURRENT',
    fare: UNKNOWN,
    sourceNeeded: 'Official NYC Ferry route/landing list + GTFS (dated)',
    note: 'System node only: routes/landings not invented here; gap named below.' },
  { id: 'governors-island-ferry', name: 'Governors Island ferry',
    operatorLabel: 'Verify current official operator',
    terminalsNamed: [
      { name: 'Battery Maritime Building area (verify)', borough: 'manhattan' },
      { name: 'Governors Island', borough: 'manhattan' },
    ],
    terminalUniverse: UNKNOWN, vesselRoster: UNKNOWN,
    scheduleTruth: 'SCHEDULED_PUBLIC_TIMETABLE_VERIFY_CURRENT',
    fare: UNKNOWN,
    sourceNeeded: 'Official Governors Island ferry schedule (dated, seasonal)',
    note: 'Seasonal public ferry; schedule verify current.' },
] as const;

/* ---- Slice 4: train stations — systems, lines, named majors ---- */
export type RailSystemId =
  | 'subway' | 'sir' | 'lirr' | 'metro-north' | 'path' | 'amtrak'
  | 'airtrain-jfk';
export interface RailSystem {
  id: RailSystemId; name: string; operatorLabel: string;
  scope: 'NYC_ONLY' | 'NYC_PLUS_BEYOND_CITY';
  linesNamed: readonly string[]; // starter labels, verify current
  lineUniverse: Unknown;
  stationUniverseNyc: Unknown; stationUniverseSystem: Unknown;
  sourceNeeded: string;
  arrivalTruth: 'PREDICTED_ARRIVAL' | 'SCHEDULED' | 'PREDICTED_OR_SCHEDULED_VERIFY_FEED';
  note: string;
}
export const RAIL_SYSTEMS: readonly RailSystem[] = [
  { id: 'subway', name: 'NYC Subway', operatorLabel: 'MTA NYC Transit (label)',
    scope: 'NYC_ONLY',
    linesNamed: ['1', '2', '3', '4', '5', '6', '7', 'A', 'C', 'E', 'B',
      'D', 'F', 'M', 'G', 'J', 'Z', 'L', 'N', 'Q', 'R', 'W', 'S'],
    lineUniverse: UNKNOWN, stationUniverseNyc: UNKNOWN,
    stationUniverseSystem: UNKNOWN,
    sourceNeeded: 'MTA static GTFS stops.txt (dated, provenanced) — station universe + stop_ids from there only',
    arrivalTruth: 'PREDICTED_ARRIVAL',
    note: 'GTFS-RT arrivals are predicted, never train positions/live. S = shuttle label, verify current service pattern.' },
  { id: 'sir', name: 'Staten Island Railway', operatorLabel: 'MTA (label)',
    scope: 'NYC_ONLY', linesNamed: ['SIR'],
    lineUniverse: UNKNOWN, stationUniverseNyc: UNKNOWN,
    stationUniverseSystem: UNKNOWN,
    sourceNeeded: 'MTA SIR static GTFS / official station list (dated)',
    arrivalTruth: 'PREDICTED_OR_SCHEDULED_VERIFY_FEED',
    note: 'Staten Island rail spine St. George–Tottenville; named majors only here.' },
  { id: 'lirr', name: 'Long Island Rail Road', operatorLabel: 'MTA LIRR (label)',
    scope: 'NYC_PLUS_BEYOND_CITY',
    linesNamed: ['Babylon', 'City Terminal Zone', 'Far Rockaway',
      'Hempstead', 'Long Beach', 'Montauk', 'Oyster Bay', 'Port Jefferson',
      'Port Washington', 'Ronkonkoma', 'West Hempstead'],
    lineUniverse: UNKNOWN, stationUniverseNyc: UNKNOWN,
    stationUniverseSystem: UNKNOWN,
    sourceNeeded: 'MTA LIRR static GTFS (dated); NYC subset = stops inside city boundary, counted from that file',
    arrivalTruth: 'PREDICTED_OR_SCHEDULED_VERIFY_FEED',
    note: 'Branch labels starter-named; most stations are outside NYC — universes split NYC vs system, both UNKNOWN.' },
  { id: 'metro-north', name: 'Metro-North Railroad',
    operatorLabel: 'MTA Metro-North (label)', scope: 'NYC_PLUS_BEYOND_CITY',
    linesNamed: ['Hudson', 'Harlem', 'New Haven', 'Port Jervis',
      'Pascack Valley'],
    lineUniverse: UNKNOWN, stationUniverseNyc: UNKNOWN,
    stationUniverseSystem: UNKNOWN,
    sourceNeeded: 'MTA Metro-North static GTFS (dated); NYC subset counted from that file',
    arrivalTruth: 'PREDICTED_OR_SCHEDULED_VERIFY_FEED',
    note: 'West-of-Hudson lines have no NYC stations named here; verify current.' },
  { id: 'path', name: 'PATH', operatorLabel: 'Port Authority (label)',
    scope: 'NYC_PLUS_BEYOND_CITY',
    linesNamed: ['Hoboken–World Trade Center', 'Journal Square–33 St',
      'Hoboken–33 St', 'Newark–World Trade Center'],
    lineUniverse: UNKNOWN, stationUniverseNyc: UNKNOWN,
    stationUniverseSystem: UNKNOWN,
    sourceNeeded: 'PATH official station list / GTFS (dated); NJ stations are beyond-city universe',
    arrivalTruth: 'PREDICTED_OR_SCHEDULED_VERIFY_FEED',
    note: 'NYC side is Manhattan only; NJ stations not named in this NYC lane.' },
  { id: 'amtrak', name: 'Amtrak', operatorLabel: 'Amtrak (label)',
    scope: 'NYC_PLUS_BEYOND_CITY',
    linesNamed: ['Northeast Regional', 'Acela', 'Empire Service',
      'Lake Shore Limited', 'Maple Leaf', 'Adirondack',
      'Ethan Allen Express', 'Crescent', 'Cardinal', 'Palmetto',
      'Carolinian', 'Pennsylvanian', 'Silver Meteor', 'Floridian'],
    lineUniverse: UNKNOWN, stationUniverseNyc: UNKNOWN,
    stationUniverseSystem: UNKNOWN,
    sourceNeeded: 'Amtrak official station/service list for New York (dated); service names verify current',
    arrivalTruth: 'PREDICTED_OR_SCHEDULED_VERIFY_FEED',
    note: 'Service labels starter-named, verify current; no timetable recalled.' },
  { id: 'airtrain-jfk', name: 'AirTrain JFK', operatorLabel: 'Port Authority (label)',
    scope: 'NYC_ONLY', linesNamed: ['Jamaica', 'Howard Beach', 'Airport loop'],
    lineUniverse: UNKNOWN, stationUniverseNyc: UNKNOWN,
    stationUniverseSystem: UNKNOWN,
    sourceNeeded: 'Port Authority AirTrain JFK official station list (dated); terminal stations from there only',
    arrivalTruth: 'SCHEDULED',
    note: 'Queens airport rail; terminal station list is a named gap, not invented.' },
] as const;

export interface NamedStation {
  id: string; name: string; system: RailSystemId; borough: BoroughId;
  lines: readonly string[]; // starter labels at this station, verify
  major: true; complete: false; // named-major set is never the universe
  stopId: null; // only from provenanced static GTFS join, never invented
}
const st = (id: string, name: string, system: RailSystemId,
  borough: BoroughId, lines: readonly string[]): NamedStation =>
  ({ id, name, system, borough, lines, major: true, complete: false,
     stopId: null });

export const NAMED_STATIONS: readonly NamedStation[] = [
  /* Subway — Manhattan */
  st('subway-times-sq-42', 'Times Sq–42 St', 'subway', 'manhattan',
    ['1', '2', '3', '7', 'A', 'C', 'E', 'N', 'Q', 'R', 'W', 'S']),
  st('subway-grand-central-42', 'Grand Central–42 St', 'subway',
    'manhattan', ['4', '5', '6', '7', 'S']),
  st('subway-14-union-sq', '14 St–Union Sq', 'subway', 'manhattan',
    ['4', '5', '6', 'L', 'N', 'Q', 'R', 'W']),
  st('subway-fulton-st', 'Fulton St', 'subway', 'manhattan',
    ['2', '3', '4', '5', 'A', 'C', 'J', 'Z']),
  st('subway-34-penn', '34 St–Penn Station', 'subway', 'manhattan',
    ['1', '2', '3', 'A', 'C', 'E']),
  st('subway-34-herald-sq', '34 St–Herald Sq', 'subway', 'manhattan',
    ['B', 'D', 'F', 'M', 'N', 'Q', 'R', 'W']),
  st('subway-wtc', 'World Trade Center / Cortlandt', 'subway',
    'manhattan', ['E', 'R', 'W']),
  st('subway-125-harlem', '125 St (Harlem)', 'subway', 'manhattan',
    ['2', '3', '4', '5', '6', 'A', 'B', 'C', 'D']),
  st('subway-inwood-207', 'Inwood–207 St', 'subway', 'manhattan', ['A']),
  st('subway-bowling-green', 'Bowling Green', 'subway', 'manhattan',
    ['4', '5']),
  /* Subway — Bronx */
  st('subway-161-yankee', '161 St–Yankee Stadium', 'subway', 'bronx',
    ['4', 'B', 'D']),
  st('subway-149-grand-concourse', '149 St–Grand Concourse', 'subway',
    'bronx', ['2', '4', '5']),
  st('subway-fordham-rd', 'Fordham Rd', 'subway', 'bronx', ['4', 'B', 'D']),
  st('subway-wakefield-241', 'Wakefield–241 St', 'subway', 'bronx', ['2']),
  st('subway-woodlawn', 'Woodlawn', 'subway', 'bronx', ['4']),
  st('subway-norwood-205', 'Norwood–205 St', 'subway', 'bronx', ['D']),
  st('subway-pelham-bay-park', 'Pelham Bay Park', 'subway', 'bronx', ['6']),
  /* Subway — Queens */
  st('subway-flushing-main', 'Flushing–Main St', 'subway', 'queens', ['7']),
  st('subway-jackson-hts-roosevelt', 'Jackson Hts–Roosevelt Av',
    'subway', 'queens', ['E', 'F', 'M', 'R', '7']),
  st('subway-court-sq', 'Court Sq', 'subway', 'queens', ['E', 'M', 'G', '7']),
  st('subway-astoria-ditmars', 'Astoria–Ditmars Blvd', 'subway', 'queens',
    ['N', 'W']),
  st('subway-forest-hills-71', 'Forest Hills–71 Av', 'subway', 'queens',
    ['E', 'F', 'M', 'R']),
  st('subway-jamaica-center', 'Jamaica Center–Parsons/Archer', 'subway',
    'queens', ['E', 'J', 'Z']),
  st('subway-jamaica-179', 'Jamaica–179 St', 'subway', 'queens', ['F']),
  st('subway-far-rockaway-mott', 'Far Rockaway–Mott Av', 'subway',
    'queens', ['A']),
  st('subway-middle-village', 'Middle Village–Metropolitan Av',
    'subway', 'queens', ['M']),
  /* Subway — Brooklyn */
  st('subway-atlantic-barclays', 'Atlantic Av–Barclays Ctr', 'subway',
    'brooklyn', ['2', '3', '4', '5', 'B', 'D', 'N', 'Q', 'R']),
  st('subway-jay-st-metrotech', 'Jay St–MetroTech', 'subway', 'brooklyn',
    ['A', 'C', 'F', 'R']),
  st('subway-coney-island-stillwell', 'Coney Island–Stillwell Av',
    'subway', 'brooklyn', ['D', 'F', 'N', 'Q']),
  st('subway-brighton-beach', 'Brighton Beach', 'subway', 'brooklyn',
    ['B', 'Q']),
  st('subway-bay-ridge-95', 'Bay Ridge–95 St', 'subway', 'brooklyn', ['R']),
  st('subway-canarsie-rockaway', 'Canarsie–Rockaway Pkwy', 'subway',
    'brooklyn', ['L']),
  st('subway-bedford-nostrand', 'Bedford–Nostrand Avs', 'subway',
    'brooklyn', ['G']),
  /* SIR — Staten Island */
  st('sir-st-george', 'St. George', 'sir', 'staten-island', ['SIR']),
  st('sir-stapleton', 'Stapleton', 'sir', 'staten-island', ['SIR']),
  st('sir-new-dorp', 'New Dorp', 'sir', 'staten-island', ['SIR']),
  st('sir-great-kills', 'Great Kills', 'sir', 'staten-island', ['SIR']),
  st('sir-eltingville', 'Eltingville', 'sir', 'staten-island', ['SIR']),
  st('sir-huguenot', 'Huguenot', 'sir', 'staten-island', ['SIR']),
  st('sir-tottenville', 'Tottenville', 'sir', 'staten-island', ['SIR']),
  /* LIRR — NYC named majors */
  st('lirr-penn', 'Penn Station (LIRR)', 'lirr', 'manhattan',
    ['City Terminal Zone']),
  st('lirr-grand-central-madison', 'Grand Central Madison', 'lirr',
    'manhattan', ['City Terminal Zone']),
  st('lirr-atlantic-terminal', 'Atlantic Terminal', 'lirr', 'brooklyn',
    ['City Terminal Zone']),
  st('lirr-jamaica', 'Jamaica (LIRR)', 'lirr', 'queens',
    ['City Terminal Zone']),
  st('lirr-woodside', 'Woodside (LIRR)', 'lirr', 'queens',
    ['Port Washington']),
  st('lirr-flushing-main', 'Flushing–Main St (LIRR)', 'lirr', 'queens',
    ['Port Washington']),
  st('lirr-bayside', 'Bayside (LIRR)', 'lirr', 'queens',
    ['Port Washington']),
  st('lirr-forest-hills', 'Forest Hills (LIRR)', 'lirr', 'queens',
    ['City Terminal Zone']),
  st('lirr-far-rockaway', 'Far Rockaway (LIRR)', 'lirr', 'queens',
    ['Far Rockaway']),
  st('lirr-east-new-york', 'East New York (LIRR)', 'lirr', 'brooklyn',
    ['City Terminal Zone']),
  st('lirr-hunterspoint', 'Hunterspoint Av (LIRR)', 'lirr', 'queens',
    ['City Terminal Zone']),
  /* Metro-North — NYC named majors */
  st('mnr-grand-central', 'Grand Central Terminal', 'metro-north',
    'manhattan', ['Hudson', 'Harlem', 'New Haven']),
  st('mnr-harlem-125', 'Harlem–125 St (Metro-North)', 'metro-north',
    'manhattan', ['Hudson', 'Harlem', 'New Haven']),
  st('mnr-yankees-153', 'Yankees–E 153 St', 'metro-north', 'bronx',
    ['Hudson']),
  st('mnr-fordham', 'Fordham (Metro-North)', 'metro-north', 'bronx',
    ['Harlem', 'New Haven']),
  st('mnr-botanical-garden', 'Botanical Garden', 'metro-north', 'bronx',
    ['Harlem']),
  st('mnr-woodlawn', 'Woodlawn (Metro-North)', 'metro-north', 'bronx',
    ['Harlem']),
  st('mnr-wakefield', 'Wakefield (Metro-North)', 'metro-north', 'bronx',
    ['Harlem']),
  st('mnr-riverdale', 'Riverdale (Metro-North)', 'metro-north', 'bronx',
    ['Hudson']),
  st('mnr-spuyten-duyvil', 'Spuyten Duyvil', 'metro-north', 'bronx',
    ['Hudson']),
  st('mnr-marble-hill', 'Marble Hill', 'metro-north', 'manhattan',
    ['Hudson']),
  /* PATH — NYC (Manhattan) named */
  st('path-wtc', 'World Trade Center (PATH)', 'path', 'manhattan',
    ['Hoboken–World Trade Center', 'Newark–World Trade Center']),
  st('path-christopher', 'Christopher St (PATH)', 'path', 'manhattan',
    ['Hoboken–33 St', 'Journal Square–33 St']),
  st('path-9-st', '9 St (PATH)', 'path', 'manhattan',
    ['Hoboken–33 St', 'Journal Square–33 St']),
  st('path-14-st', '14 St (PATH)', 'path', 'manhattan',
    ['Hoboken–33 St', 'Journal Square–33 St']),
  st('path-23-st', '23 St (PATH)', 'path', 'manhattan',
    ['Hoboken–33 St', 'Journal Square–33 St']),
  st('path-33-st', '33 St (PATH)', 'path', 'manhattan',
    ['Hoboken–33 St', 'Journal Square–33 St']),
  /* Amtrak — NYC named major */
  st('amtrak-moynihan-penn', 'Moynihan Train Hall at Penn Station',
    'amtrak', 'manhattan', ['Northeast Regional', 'Acela']),
  /* AirTrain JFK — Queens named majors (terminals = gap) */
  st('airtrain-jamaica', 'Jamaica (AirTrain JFK)', 'airtrain-jfk',
    'queens', ['Jamaica']),
  st('airtrain-howard-beach', 'Howard Beach (AirTrain JFK)',
    'airtrain-jfk', 'queens', ['Howard Beach']),
  st('airtrain-federal-circle', 'Federal Circle (AirTrain JFK)',
    'airtrain-jfk', 'queens', ['Jamaica', 'Howard Beach']),
] as const;

/* ---- Slice 5a: searchable station picker model ---- */
const norm = (s: string): string => s.toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();

export interface StationSearchResult {
  query: string;
  state: 'ROWS' | 'NO_MATCH_IN_NAMED_SET' | 'PICKER_ROOTS';
  complete: false; // named-major set only; universe UNKNOWN
  universeNote: string;
  stations: NamedStation[];
  counts: { namedTotal: number; matched: number; shown: number;
    truncated: number };
  countsSum: boolean;
}
export function searchStations(
  query: string,
  opts: { borough?: BoroughId; system?: RailSystemId; line?: string;
    limit?: number } = {},
): StationSearchResult {
  const limit = Math.max(0, Math.floor(opts.limit ?? 25));
  const q = norm(query ?? '');
  const pool = NAMED_STATIONS.filter((s) =>
    (!opts.borough || s.borough === opts.borough) &&
    (!opts.system || s.system === opts.system) &&
    (!opts.line || s.lines.includes(opts.line)));
  const matched = q === '' ? [...pool] : pool.filter((s) => {
    const hay = norm(`${s.name} ${s.system} ${s.borough} ${s.lines.join(' ')}`);
    return q.split(' ').every((tok) => hay.includes(tok));
  });
  const shown = matched.slice(0, limit);
  return {
    query: query ?? '',
    state: q === '' && !opts.borough && !opts.system && !opts.line
      ? 'PICKER_ROOTS'
      : matched.length === 0 ? 'NO_MATCH_IN_NAMED_SET' : 'ROWS',
    complete: false,
    universeNote:
      'Named major stations only — full station universe UNKNOWN, source-needed per system (official static GTFS / agency list). No match here does NOT mean no such station.',
    stations: shown,
    counts: { namedTotal: NAMED_STATIONS.length, matched: matched.length,
      shown: shown.length, truncated: matched.length - shown.length },
    countsSum: shown.length + (matched.length - shown.length)
      === matched.length,
  };
}

/** Picker tree: borough -> system -> named stations (counts sum). */
export function stationPickerTree(): {
  borough: BoroughId; namedStations: number;
  systems: { system: RailSystemId; namedStations: number;
    stationIds: string[] }[];
}[] {
  return BOROUGH_IDS.map((borough) => {
    const inBorough = NAMED_STATIONS.filter((s) => s.borough === borough);
    const systems = RAIL_SYSTEMS.map((sys) => {
      const rows = inBorough.filter((s) => s.system === sys.id);
      return { system: sys.id, namedStations: rows.length,
        stationIds: rows.map((s) => s.id) };
    }).filter((r) => r.namedStations > 0);
    return { borough, namedStations: inBorough.length, systems };
  });
}

/* ---- Slice 5b: predicted vs scheduled arrival counts ---- */
export const ARRIVAL_MAX_FEED_AGE_SEC = 180;
export interface ArrivalCountRow {
  stationId: string; system: RailSystemId; line: string;
  truth: 'PREDICTED_ARRIVAL' | 'SCHEDULED';
  arrivalEpochSec: number | null; // null = absent, never 0
  tripId?: string | null;
  scheduleRelationship?: 'SCHEDULED' | 'CANCELED' | 'ADDED' | 'UNSCHEDULED';
  latitude?: unknown; longitude?: unknown; // stripped, never painted
}
export interface ArrivalCounts {
  stationId: string;
  state: 'ROWS' | 'NO_DATA' | 'EMPTY_ANSWERED' | 'STALE_NO_DATA';
  isLive: false; canPaintObserved: false;
  nextPredictedMin: number | null; // null = absent, never 0-for-absence
  nextScheduledMin: number | null;
  counts: { input: number; shown: number; predicted: number;
    scheduled: number; refused: number; deduped: number;
    staleWithheld: number; positionsStripped: number };
  countsSum: boolean; note: string;
}
export function summarizeStationArrivals(args: {
  stationId: string; rows: readonly ArrivalCountRow[];
  nowEpochSec: number; feedTimestampEpochSec?: number | null;
  feedAnsweredEmpty?: boolean;
}): ArrivalCounts {
  const { stationId, rows, nowEpochSec } = args;
  const known = NAMED_STATIONS.some((s) => s.id === stationId);
  const feedTs = args.feedTimestampEpochSec ?? null;
  const stale = feedTs !== null &&
    Math.abs(nowEpochSec - feedTs) > ARRIVAL_MAX_FEED_AGE_SEC;
  let predicted = 0, scheduled = 0, refused = 0, deduped = 0,
    staleWithheld = 0, positionsStripped = 0;
  let nextP: number | null = null, nextS: number | null = null;
  const seen = new Set<string>();
  for (const r of rows) {
    if (r.latitude !== undefined || r.longitude !== undefined) {
      positionsStripped++;
    }
    if (!known || r.stationId !== stationId ||
        r.scheduleRelationship === 'CANCELED' ||
        r.arrivalEpochSec === null ||
        !Number.isFinite(r.arrivalEpochSec) ||
        r.arrivalEpochSec < nowEpochSec - 60) { refused++; continue; }
    const key = `${r.system}|${r.line}|${r.truth}|${r.arrivalEpochSec}|${r.tripId ?? ''}`;
    if (seen.has(key)) { deduped++; continue; }
    seen.add(key);
    if (stale && r.truth === 'PREDICTED_ARRIVAL') {
      staleWithheld++; continue;
    }
    const mins = Math.max(0,
      Math.round((r.arrivalEpochSec - nowEpochSec) / 60));
    if (r.truth === 'PREDICTED_ARRIVAL') {
      predicted++; nextP = nextP === null ? mins : Math.min(nextP, mins);
    } else {
      scheduled++; nextS = nextS === null ? mins : Math.min(nextS, mins);
    }
  }
  const shown = predicted + scheduled;
  const state = shown > 0 ? 'ROWS'
    : stale && staleWithheld > 0 ? 'STALE_NO_DATA'
    : args.feedAnsweredEmpty && rows.length === 0 ? 'EMPTY_ANSWERED'
    : 'NO_DATA';
  return {
    stationId, state, isLive: false, canPaintObserved: false,
    nextPredictedMin: nextP, nextScheduledMin: nextS,
    counts: { input: rows.length, shown, predicted, scheduled, refused,
      deduped, staleWithheld, positionsStripped },
    countsSum: shown + refused + deduped + staleWithheld === rows.length,
    note: known
      ? 'Predicted = feed estimate, scheduled = timetable; neither is a live position. Absent = NO_DATA, never 0 / never "no service".'
      : 'Unknown stationId in named set: all rows refused; universe UNKNOWN, source-needed.',
  };
}

/* ---- Slice 6: gaps named + counts audit (partitions sum) ---- */
export interface NycGap {
  id: string; area: string; gap: string; sourceNeeded: string;
  lawfulOnly: true;
}
export const NYC_GAPS: readonly NycGap[] = [
  { id: 'gap-subway-universe', area: 'subway stations',
    gap: 'Full subway station universe + stop_ids unmeasured',
    sourceNeeded: 'MTA static GTFS stops.txt dated pull', lawfulOnly: true },
  { id: 'gap-sir-universe', area: 'Staten Island Railway',
    gap: 'Full SIR station list unmeasured (majors named only)',
    sourceNeeded: 'MTA SIR official station list / GTFS dated', lawfulOnly: true },
  { id: 'gap-lirr-mnr-nyc-subset', area: 'LIRR + Metro-North',
    gap: 'NYC-subset vs system station counts unmeasured',
    sourceNeeded: 'MTA LIRR/Metro-North static GTFS + city-boundary count', lawfulOnly: true },
  { id: 'gap-path-amtrak-airtrain', area: 'PATH / Amtrak / AirTrain JFK',
    gap: 'PATH NJ stations, Amtrak service currency, AirTrain terminal stations unmeasured',
    sourceNeeded: 'Port Authority + Amtrak official lists dated', lawfulOnly: true },
  { id: 'gap-neighbourhood-universe', area: 'all 5 boroughs',
    gap: 'Neighbourhood universe per borough UNKNOWN (starter-named only)',
    sourceNeeded: NBHD_SOURCE, lawfulOnly: true },
  { id: 'gap-borough-figures', area: 'all 5 boroughs',
    gap: 'Population / area figures not recalled',
    sourceNeeded: 'Census / NYC Open Data dated figures', lawfulOnly: true },
  { id: 'gap-rikers-facilities', area: 'Rikers Island',
    gap: 'Individual facility catalog on Rikers not listed; exterior node only by law of this lane',
    sourceNeeded: 'Public agency catalog page (exterior/public fields only); interior/security NEVER',
    lawfulOnly: true },
  { id: 'gap-borough-jails-bronx-queens-si', area: 'Bronx/Queens/Staten Island detention',
    gap: 'Borough detention catalog nodes for Bronx, Queens, Staten Island not named (status/facility verify)',
    sourceNeeded: 'Public agency catalog (exterior only); do not invent facility list', lawfulOnly: true },
  { id: 'gap-ferry-roster-schedule', area: 'Staten Island Ferry + NYC Ferry',
    gap: 'Vessel roster, current schedule, fare, NYC Ferry routes/landings unmeasured',
    sourceNeeded: 'NYC DOT + NYC Ferry official schedule/roster/GTFS dated', lawfulOnly: true },
  { id: 'gap-airports-tram', area: 'Queens + Roosevelt Island',
    gap: 'JFK/LGA airport nodes and Roosevelt Island Tram not catalogued in this lane',
    sourceNeeded: 'Port Authority / RIOC official public catalog dated', lawfulOnly: true },
  { id: 'gap-bus-bike', area: 'all 5 boroughs',
    gap: 'Bus stops/routes and bike-share docks are outside this train/boat lane — not claimed covered',
    sourceNeeded: 'MTA bus GTFS + bike-share GBFS dated, separate lane', lawfulOnly: true },
  { id: 'gap-arrival-feeds', area: 'station arrivals',
    gap: 'No arrival feed wired here; predicted/scheduled counts are a caller-row model only',
    sourceNeeded: 'Gateway GTFS-RT decode+join + dated preview probe (lane B law)', lawfulOnly: true },
] as const;

export interface NycAudit {
  date: typeof NYC_LANE_DATE; canExecute: false;
  boroughs: number;
  neighbourhoodsNamed: number;
  neighbourhoodsNamedByBorough: Record<BoroughId, number>;
  islands: number; restrictedNodes: number;
  ferryRoutes: number; ferryTerminalsNamed: number;
  railSystems: number; namedStations: number;
  namedStationsBySystem: Record<RailSystemId, number>;
  namedStationsByBorough: Record<BoroughId, number>;
  stationUniverse: Unknown; gaps: number;
  partitionsSum: boolean; note: string;
}
export function nycAudit(): NycAudit {
  const byBoroughNbhd = Object.fromEntries(BOROUGHS.map((b) =>
    [b.id, b.neighbourhoodsNamed.length])) as Record<BoroughId, number>;
  const bySystem = Object.fromEntries(RAIL_SYSTEMS.map((s) =>
    [s.id, NAMED_STATIONS.filter((x) => x.system === s.id).length],
  )) as Record<RailSystemId, number>;
  const byBoroughSt = Object.fromEntries(BOROUGH_IDS.map((b) =>
    [b, NAMED_STATIONS.filter((x) => x.borough === b).length],
  )) as Record<BoroughId, number>;
  const sum = (o: Record<string, number>): number =>
    Object.values(o).reduce((a, n) => a + n, 0);
  const neighbourhoodsNamed = sum(byBoroughNbhd);
  const treeTotal = stationPickerTree()
    .reduce((a, t) => a + t.namedStations, 0);
  return {
    date: NYC_LANE_DATE, canExecute: false,
    boroughs: BOROUGHS.length,
    neighbourhoodsNamed, neighbourhoodsNamedByBorough: byBoroughNbhd,
    islands: ISLANDS.length, restrictedNodes: RESTRICTED_NODES.length,
    ferryRoutes: FERRY_ROUTES.length,
    ferryTerminalsNamed: FERRY_ROUTES
      .reduce((a, r) => a + r.terminalsNamed.length, 0),
    railSystems: RAIL_SYSTEMS.length,
    namedStations: NAMED_STATIONS.length,
    namedStationsBySystem: bySystem,
    namedStationsByBorough: byBoroughSt,
    stationUniverse: UNKNOWN, gaps: NYC_GAPS.length,
    partitionsSum:
      sum(bySystem) === NAMED_STATIONS.length &&
      sum(byBoroughSt) === NAMED_STATIONS.length &&
      treeTotal === NAMED_STATIONS.length &&
      BOROUGHS.length === BOROUGH_IDS.length,
    note: 'Named counts are measured from arrays above; every universe count stays UNKNOWN/source-needed. Staten Island present in boroughs, neighbourhoods, ferry, and SIR stations.',
  };
}
