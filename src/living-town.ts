// GTADWIY Living World town simulation (owner Dec 20): gauges, town entry,
// pedestrians, police, traffic, weather modes, inheritance, intelligence.
// Fictional game simulation. No tracking people: pedestrians are invented NPCs,
// described only when clicked (clothing colours). Real weather/intelligence is
// LIVE only with a measured timestamp, else NOT_CONNECTED / NO_DATA, never zero.
// Inheritance is game-only; real assets never transfer here. CAN_EXECUTE=false.
export const LIVING_CAN_EXECUTE = false as const;
export const LIVING_HONESTY =
  'GAME SIMULATION: fictional town, invented pedestrians/police/traffic. Gauges are simulated, ' +
  'not measured. No tracking people. Real weather/news LIVE only with timestamp + source, else NOT_CONNECTED. CAN_EXECUTE=false.';

// 1. World gauges (8) — simulated 0-100 dials, derived from town state, labelled SIMULATED.
export const GAUGES = [
  { id: 'mood', name: 'Town mood', low: 'Tense', high: 'Celebrating' },
  { id: 'safety', name: 'Safety', low: 'Unsafe', high: 'Safe' },
  { id: 'traffic', name: 'Traffic density', low: 'Empty roads', high: 'Gridlock' },
  { id: 'weather', name: 'Weather severity', low: 'Calm', high: 'Severe' },
  { id: 'economy', name: 'Local economy', low: 'Quiet shops', high: 'Booming' },
  { id: 'crime', name: 'Crime pressure', low: 'Peaceful', high: 'Hot' },
  { id: 'emergency', name: 'Emergency load', low: 'Idle crews', high: 'Overloaded' },
  { id: 'heat', name: 'Police heat (game)', low: 'Unnoticed', high: 'Wanted' },
] as const; // 8
export interface TownState {
  townId: string; inside: boolean; weatherId: string; modeId: string;
  gauges: Record<string, number>; heir: string; log: string[];
}
export function gaugeBand(v: number) { return v < 25 ? 'LOW' : v < 55 ? 'MEDIUM' : v < 80 ? 'HIGH' : 'EXTREME'; }
export function tickTown(s: TownState, seed: number): TownState {
  // Deterministic gentle drift; heat decays when calm, traffic follows weather/mode.
  const g = { ...s.gauges };
  GAUGES.forEach((gauge, i) => {
    const drift = ((seed >> (i * 3)) % 11) - 5;
    g[gauge.id] = Math.max(0, Math.min(100, (g[gauge.id] ?? 50) + drift));
  });
  if ((g.crime ?? 50) < 40) g.heat = Math.max(0, (g.heat ?? 0) - 6);
  const w = WEATHER_MODES.find((x) => x.id === s.weatherId);
  if (w) g.weather = w.severity;
  return { ...s, gauges: g };
}

// 2. Town entry (6 fictional towns, districts, local rules).
export const TOWNS = [
  { id: 'harbor-city', name: 'Harbor City', districts: ['Docks', 'Old Town', 'Market Row', 'Heights'], rule: 'Boats yield in the channel; market closes at dusk.' },
  { id: 'crown-heights-game', name: 'Crown Heights (game)', districts: ['Crown Plaza', 'Bot Row', 'Gardens'], rule: 'Bots greet at the plaza; quiet after 10pm.' },
  { id: 'desert-junction', name: 'Desert Junction', districts: ['Depot', 'Strip', 'Oasis'], rule: 'Carry water; dust storms close the strip.' },
  { id: 'pine-valley', name: 'Pine Valley', districts: ['Mill', 'Lakefront', 'Cabins'], rule: 'Slow near the lake; wildlife crossing.' },
  { id: 'neon-district', name: 'Neon District', districts: ['Arcade Row', 'Clubs', 'Garages'], rule: 'Street races only on closed nights.' },
  { id: 'farm-belt', name: 'Farm Belt', districts: ['Silos', 'Fairgrounds', 'Homesteads'], rule: 'Tractors have right of way.' },
] as const; // 6 towns, 20 districts total (4+3+3+3+3+4)
export const TOWN_ENTRY_STEPS = ['Approach town sign', 'Welcome banner + local rule', 'Gauges load for this town',
  'Pedestrians/traffic/police spawn (fictional)', 'Minimap districts unlock', 'Intelligence brief from STAR'] as const; // 6

// 3. Pedestrians — invented NPCs, routines, click-only description.
export const PEDESTRIAN_ROUTINES = ['Commute', 'Shopping', 'Park walk', 'Work shift', 'School run (game)',
  'Cafe sit', 'Jogging', 'Dog walk (game)', 'Market browsing', 'Bus wait'] as const; // 10
export const PEDESTRIAN_RULE =
  'Pedestrians are fictional NPCs. Description only when clicked: clothing colours and routine. ' +
  'No identity, face, name, plate, GPS or wifi — no tracking people.';
export function pedestrianCard(seed: number) {
  const colours = ['red jacket', 'blue coat', 'green hoodie', 'gold scarf', 'black cap', 'white sneakers'];
  const routine = PEDESTRIAN_ROUTINES[Math.abs(seed) % PEDESTRIAN_ROUTINES.length];
  return `Pedestrian (fictional): ${colours[Math.abs(seed >> 2) % colours.length]}, routine: ${routine}. Click-only description.`;
}

// 4. Police (fictional game presence + services; heat is a game gauge).
export const POLICE_UNITS = ['Patrol car', 'Foot patrol', 'Motorcycle unit', 'Harbor patrol', 'Station desk', 'Traffic unit'] as const; // 6
export const POLICE_SERVICES = ['Report (game)', 'Escort request (game)', 'Traffic direction', 'Road closure notice',
  'Lost-and-found (game)', 'Station tour'] as const; // 6
export const POLICE_RULE =
  'Game police only. Heat rises with in-game offences, decays when calm, clears at station (game fine, game coins). ' +
  'Real emergency: call your local emergency number yourself — the game never dials for you.';

// 5. Traffic.
export const TRAFFIC_KINDS = ['Cars', 'Taxis', 'Buses', 'Trucks', 'Motorcycles', 'Bicycles', 'Delivery vans', 'Emergency vehicles'] as const; // 8
export const TRAFFIC_RULES = ['Signals cycle green/amber/red', 'Congestion follows traffic gauge + weather',
  'Emergency vehicles get right of way', 'Bots drive to game traffic rules unless mode says otherwise',
  'Blocked road reroutes traffic (simulation)'] as const; // 5
export function trafficLabel(density: number) {
  return density < 25 ? 'Free flowing' : density < 55 ? 'Moderate' : density < 80 ? 'Heavy' : 'Gridlock (game)';
}

// 6. Weather modes (8) — game weather; real feed seam honest.
export const WEATHER_MODES = [
  { id: 'clear', name: '☀️ Clear', severity: 5, effect: 'Full visibility, normal grip' },
  { id: 'cloudy', name: '☁️ Cloudy', severity: 15, effect: 'Flat light, normal grip' },
  { id: 'rain', name: '🌧️ Rain', severity: 45, effect: 'Wet roads, longer braking, umbrellas out' },
  { id: 'storm', name: '⛈️ Storm', severity: 80, effect: 'Poor visibility, traffic slows, harbour closed' },
  { id: 'snow', name: '❄️ Snow', severity: 65, effect: 'Slippery roads, slow traffic, coats on' },
  { id: 'fog', name: '🌫️ Fog', severity: 55, effect: 'Short sight lines, headlights on' },
  { id: 'heat', name: '🥵 Heatwave', severity: 40, effect: 'Shade seeking, economy dips midday' },
  { id: 'wind', name: '💨 Windy', severity: 35, effect: 'Dust/debris, boats caution' },
] as const; // 8
export const WEATHER_FEED =
  'Game weather is simulated. Real weather shows only from a measured public feed with timestamp + source ' +
  '(Live Feeds); otherwise NOT_CONNECTED / NO_DATA — never invented, never zero.';

// 7. Inheritance — game legacy only.
export const INHERITANCE_KINDS = ['Game houses', 'Game businesses', 'Game vehicles', 'Game coins',
  'Bot team leadership (game)', 'Titles & crowns (game)', 'Saved creations', 'Combo/move library'] as const; // 8
export const INHERITANCE_STEPS = ['Choose heir (character or Tribe bot)', 'List game estate', 'STAR reads the will (game)',
  'Owner confirms in game', 'Estate transfers in simulation', 'Audit log entry'] as const; // 6
export const INHERITANCE_RULE =
  'Inheritance is fictional game legacy only. Real money, property, accounts and assets never transfer here; ' +
  'real estate planning is outside the game and owner-handled. CAN_EXECUTE=false.';

// 8. World intelligence — events/news/signals, honest freshness.
export const INTELLIGENCE_KINDS = ['Town events', 'Weather alerts (game + feed seam)', 'Traffic incidents (game)',
  'Market mood (game)', 'Bot field reports', 'News categories (pinned, STAR Search)', 'Investment signals (paper, NO_DATA until measured)',
  'Emergency notices (game)'] as const; // 8
export const INTELLIGENCE_RULE =
  'Intelligence is labelled GAME / SIMULATED / LIVE-with-timestamp / NO_DATA / NOT_CONNECTED. ' +
  'Bots report what they did and which team is winning (paper); nothing invented, UNKNOWN never zero.';

// Living modes (density of simulation) — owner picks.
export const LIVING_TOWN_MODES = [
  { id: 'quiet', name: 'Quiet', note: 'Few pedestrians/traffic, gauges drift slowly' },
  { id: 'normal', name: 'Normal', note: 'Full routines, signals, services' },
  { id: 'busy', name: 'Busy', note: 'Crowds, heavy traffic, events' },
  { id: 'festival', name: 'Festival', note: 'Celebration: mood high, roads partly closed' },
  { id: 'emergency', name: 'Emergency drill (game)', note: 'Crews active, police directing, notices on' },
] as const; // 5

export const LIVING_STORE_KEY = 'mti6_living_town_v1';
export const DEFAULT_TOWN: TownState = {
  townId: 'harbor-city', inside: false, weatherId: 'clear', modeId: 'normal', heir: 'JUDAH',
  gauges: { mood: 62, safety: 74, traffic: 38, weather: 5, economy: 55, crime: 22, emergency: 18, heat: 0 },
  log: ['Living World ready. Pick a town and enter.'],
};
export function loadTown(): TownState {
  try {
    const raw = localStorage.getItem(LIVING_STORE_KEY);
    if (!raw) return DEFAULT_TOWN;
    const p = JSON.parse(raw) as Partial<TownState>;
    return { ...DEFAULT_TOWN, ...p, gauges: { ...DEFAULT_TOWN.gauges, ...(p.gauges ?? {}) },
      log: Array.isArray(p.log) ? p.log.slice(0, 12) : DEFAULT_TOWN.log };
  } catch { return DEFAULT_TOWN; }
}
export function saveTown(s: TownState) {
  try { localStorage.setItem(LIVING_STORE_KEY, JSON.stringify(s)); } catch { /* NO_DATA, never fake-saved */ }
}
