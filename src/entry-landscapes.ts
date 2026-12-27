/* Six moving HD landscape sections (owner Dec 26 22:26 EST):
 * after Google/password + PIN screen, six sections rotate to
 * the next landscape — major cities with vehicles/planes/people,
 * countryside/farmland, islands, forests/rivers/lakes/oceans,
 * monuments (Pentagon, Eiffel Tower, pyramids), Bible places.
 * Each scene is GENERATED moving artwork (animated in-browser),
 * labelled SIMULATED on every tile — beautiful, never claimed
 * a real photo or a live feed. Real live/photo sources live in
 * social-live-feeds + world-camera-registry. Daniel customizes
 * sections/speed/motion in Settings and on the game menu;
 * prefs are local only and change no canonical data. */

export type LandscapeSectionId =
  | 'major-cities' | 'countryside' | 'islands'
  | 'wild-water' | 'monuments' | 'bible-places';

export interface LandscapeScene {
  place: string; detail: string;
  sky: [string, string]; ground: string; accent: string;
  movers: Array<'car' | 'plane' | 'person' | 'animal' | 'boat' | 'bird'>;
}
export interface LandscapeSection {
  id: LandscapeSectionId; name: string; icon: string;
  scenes: LandscapeScene[];
}

const S = (place: string, detail: string, sky: [string, string],
  ground: string, accent: string, movers: LandscapeScene['movers']): LandscapeScene =>
  ({ place, detail, sky, ground, accent, movers });

export const LANDSCAPE_SECTIONS: LandscapeSection[] = [
  { id: 'major-cities', name: 'Major Cities', icon: '🏙️', scenes: [
    S('New York City', 'Manhattan traffic, planes overhead, people moving', ['#0b2a5b', '#f2a65a'], '#1b2432', '#ffd479', ['car', 'plane', 'person', 'car']),
    S('Tokyo', 'Neon streets, trains of cars, crowds', ['#1a1040', '#ff5e8a'], '#141a2e', '#7fe7ff', ['car', 'person', 'plane']),
    S('London', 'Thames, red buses, city flow', ['#274156', '#c9d6df'], '#22303c', '#ff3b30', ['car', 'boat', 'person']),
    S('Dubai', 'Towers, highways, desert light', ['#7a3b12', '#ffd479'], '#3a2a18', '#00b7ff', ['car', 'plane', 'person']),
    S('Los Angeles', 'Freeways, palms, jets climbing', ['#123a6d', '#ffb36b'], '#26303a', '#32d74b', ['car', 'plane', 'car']),
    S('Paris', 'Boulevards and the tower beyond', ['#2c3e70', '#f6c177'], '#2a2f3a', '#ffd479', ['car', 'person', 'bird']),
  ] },
  { id: 'countryside', name: 'Countryside & Farmland', icon: '🌾', scenes: [
    S('Heartland Farmland', 'Golden fields, barn, horses grazing', ['#2e6db4', '#ffe3a3'], '#8a6d2f', '#32d74b', ['animal', 'bird', 'car']),
    S('Green Valleys', 'Rolling hills, sheep, country road', ['#3a7ca5', '#d9f2c2'], '#3f7a3a', '#ffffff', ['animal', 'animal', 'bird']),
    S('Mountain Farms', 'Cabins under peaks, eagles circling', ['#35507a', '#f2c894'], '#4a5d3a', '#ffd479', ['bird', 'animal', 'person']),
    S('Rice Terraces', 'Water steps shining at dawn', ['#274b73', '#ffd9a0'], '#5d8a4a', '#7fe7ff', ['person', 'bird', 'animal']),
  ] },
  { id: 'islands', name: 'Islands', icon: '🏝️', scenes: [
    S('Kingston, Jamaica', 'Harbor boats, palms, island streets', ['#0e5a8a', '#ffe3a3'], '#1e6b52', '#ffd479', ['boat', 'car', 'person']),
    S('San Juan, Puerto Rico', 'Old town colors by the sea', ['#14608f', '#ffc98a'], '#2a6b5e', '#ff5e8a', ['boat', 'person', 'bird']),
    S('Santorini', 'White villages over blue water', ['#1c5d99', '#ffe8c2'], '#e8e2d4', '#00b7ff', ['boat', 'bird', 'person']),
    S('Bora Bora', 'Lagoon, reef, slow boats', ['#0b6e99', '#c2f2e0'], '#1e7a6b', '#ffd479', ['boat', 'bird', 'boat']),
  ] },
  { id: 'wild-water', name: 'Forests, Rivers, Lakes, Oceans', icon: '🌲', scenes: [
    S('Amazon River', 'Rainforest canopy, river traffic', ['#14532d', '#b7e4c7'], '#1b4332', '#ffd479', ['boat', 'bird', 'animal']),
    S('Great Lakes', 'Freshwater sea, ships on the horizon', ['#1d4e79', '#dbeafe'], '#155e75', '#ffffff', ['boat', 'bird', 'plane']),
    S('Redwood Forest', 'Giant trees, deer in the light', ['#1e3a2f', '#f2e2a0'], '#2d4a22', '#ffb36b', ['animal', 'bird', 'person']),
    S('Open Ocean', 'Waves, whales, distant sails', ['#0a3d62', '#a8dadc'], '#0e5a7a', '#ffffff', ['boat', 'animal', 'bird']),
    S('Waterfall Country', 'Falls into a green gorge', ['#27567d', '#e0f2e9'], '#2f6b4f', '#7fe7ff', ['bird', 'person', 'animal']),
  ] },
  { id: 'monuments', name: 'Monuments & Ancient Sites', icon: '🏛️', scenes: [
    S('The Pentagon', 'Five sides by the Potomac, jets above', ['#274156', '#dbeafe'], '#3a4a3a', '#ffd479', ['plane', 'car', 'person']),
    S('Eiffel Tower', 'Paris iron lace at golden hour', ['#3b2f63', '#ffb36b'], '#2a2f3a', '#ffd479', ['person', 'car', 'bird']),
    S('Pyramids of Giza', 'Ancient stone, camels crossing', ['#7a4a12', '#ffe3a3'], '#c2a15c', '#ffffff', ['animal', 'person', 'bird']),
    S('Great Wall', 'Stone spine over green ridges', ['#2e5d4b', '#f2e2a0'], '#3f6b4a', '#ff3b30', ['person', 'bird', 'person']),
    S('Colosseum', 'Rome arches in evening light', ['#5b2a3a', '#ffb36b'], '#4a3a2e', '#ffd479', ['person', 'car', 'bird']),
  ] },
  { id: 'bible-places', name: 'Bible Places', icon: '🕊️', scenes: [
    S('Jerusalem', 'Old city walls, golden dome light', ['#6b4a1f', '#ffe3a3'], '#8a6d3f', '#ffffff', ['person', 'bird', 'person']),
    S('Sea of Galilee', 'Fishing boats at sunrise', ['#2c5d7c', '#ffd9a0'], '#1e6b7a', '#ffd479', ['boat', 'bird', 'person']),
    S('Jordan River', 'Green banks in dry land', ['#3a6b4f', '#f2e2a0'], '#4a7a3a', '#7fe7ff', ['bird', 'animal', 'person']),
    S('Mount Sinai', 'Desert mountain, dawn fire sky', ['#5b2a1f', '#ffb36b'], '#8a5a2f', '#ffffff', ['animal', 'bird', 'person']),
    S('Bethlehem', 'Hill town under evening stars', ['#1a2450', '#c9a7ff'], '#4a4030', '#ffd479', ['person', 'animal', 'bird']),
  ] },
];

export const landscapeSection = (id: LandscapeSectionId): LandscapeSection =>
  LANDSCAPE_SECTIONS.find((s) => s.id === id) ?? LANDSCAPE_SECTIONS[0];

/** Scene for a tile at a rotation step — sections rotate in
 *  Daniel's enabled order, scenes advance inside each section. */
export function sceneAt(section: LandscapeSection, step: number): LandscapeScene {
  const n = section.scenes.length;
  return section.scenes[((step % n) + n) % n];
}

export interface LandscapePrefs {
  enabled: LandscapeSectionId[]; // order = tile order, max 6
  rotateMs: number; motion: boolean; labels: boolean;
}
export const LANDSCAPE_PREFS_KEY = 'mti6.entry-landscapes.v1';
export const DEFAULT_LANDSCAPE_PREFS: LandscapePrefs = {
  enabled: LANDSCAPE_SECTIONS.map((s) => s.id),
  rotateMs: 6000, motion: true, labels: true,
};
export function cleanLandscapePrefs(raw: unknown): LandscapePrefs {
  const d = DEFAULT_LANDSCAPE_PREFS;
  if (!raw || typeof raw !== 'object') return { ...d, enabled: [...d.enabled] };
  const r = raw as Partial<LandscapePrefs>;
  const ids = new Set(LANDSCAPE_SECTIONS.map((s) => s.id));
  const enabled = Array.isArray(r.enabled)
    ? [...new Set(r.enabled.filter((x): x is LandscapeSectionId => ids.has(x as LandscapeSectionId)))].slice(0, 6)
    : [...d.enabled];
  return {
    enabled: enabled.length ? enabled : [...d.enabled],
    rotateMs: typeof r.rotateMs === 'number' && r.rotateMs >= 3000 && r.rotateMs <= 30000
      ? r.rotateMs : d.rotateMs,
    motion: r.motion !== false, labels: r.labels !== false,
  };
}
export function loadLandscapePrefs(): LandscapePrefs {
  try { return cleanLandscapePrefs(JSON.parse(localStorage.getItem(LANDSCAPE_PREFS_KEY) ?? 'null')); }
  catch { return cleanLandscapePrefs(null); }
}
export function saveLandscapePrefs(p: LandscapePrefs): LandscapePrefs {
  const clean = cleanLandscapePrefs(p);
  try { localStorage.setItem(LANDSCAPE_PREFS_KEY, JSON.stringify(clean)); } catch { /* device full */ }
  try { window.dispatchEvent(new Event('mti6-landscapes')); } catch { /* non-browser */ }
  return clean;
}

/** Six tiles always: enabled sections first (Daniel's order),
 *  remaining sections fill so the wall is never short. */
/* OFF removes a section from the wall (owner Dec 26 fill):
 * enabled order is tile order, max six, never refilled. */
export function sixTiles(prefs: LandscapePrefs): LandscapeSection[] {
  return prefs.enabled.map(landscapeSection).slice(0, 6);
}

export const LANDSCAPE_TRUTH =
  'SIMULATED generated moving artwork — beautiful scenes made in-app, ' +
  'never a real photo and never a live feed. Real live/photos: official embeds + camera registry.';
