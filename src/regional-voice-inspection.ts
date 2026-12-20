// GTADWIY Regional Voice & Universal Inspection Engine (owner Dec 20, LW-9..LW-16).
// Regional voices are optional fictional-NPC presets — never a rule that everyone
// from a place talks alike, never stereotypes. Inspection windows show fictional
// game entities (SIMULATED) separate from real-world info (VERIFIED only with a
// source, else NO_DATA / UNKNOWN / NOT_CONNECTED). A real passerby never gets an
// invented profile; description is click-only; no tracking people, no owner ID
// for real vehicles. CAN_EXECUTE=false.
export const INSPECT_CAN_EXECUTE = false as const;
export const INSPECT_HONESTY =
  'GAME SIMULATION: regional voices and entity profiles are fictional NPC/game data (SIMULATED). ' +
  'Real-world fields show only with a verified source, else NO_DATA / UNKNOWN / NOT_CONNECTED — never invented, never zero. ' +
  'No tracking people; description only when you click. CAN_EXECUTE=false.';

// LW-9/LW-10/LW-15 Regional voice libraries (10) — optional presets per area.
export const REGIONAL_VOICES = [
  { id: 'nyc', langPrefix: 'en-US', region: 'New York City', styles: ['NYC-influenced English', 'Multiple local speech styles'], languages: ['English', 'Spanish'] },
  { id: 'bronx', langPrefix: 'en-US', region: 'Bronx', styles: ['Locally researched Bronx speech variations'], languages: ['English', 'Spanish'] },
  { id: 'brooklyn', langPrefix: 'en-US', region: 'Brooklyn', styles: ['Brooklyn-influenced speech variations'], languages: ['English', 'Russian', 'Yiddish'] },
  { id: 'south', langPrefix: 'en-US', region: 'Southern United States', styles: ['Regional Southern accents (varied)'], languages: ['English'] },
  { id: 'texas', langPrefix: 'en-US', region: 'Texas', styles: ['Texas regional voice variations'], languages: ['English', 'Spanish'] },
  { id: 'california', langPrefix: 'en-US', region: 'California', styles: ['West Coast speech variations'], languages: ['English', 'Spanish'] },
  { id: 'louisiana', langPrefix: 'fr', region: 'Louisiana', styles: ['Regional English', 'French options', 'Creole language options'], languages: ['English', 'French', 'Louisiana Creole'] },
  { id: 'uk', langPrefix: 'en-GB', region: 'United Kingdom', styles: ['London', 'Birmingham', 'Liverpool', 'Scottish', 'Other regional varieties'], languages: ['English', 'Welsh', 'Scots Gaelic'] },
  { id: 'caribbean', langPrefix: 'en', region: 'Caribbean', styles: ['Country-specific speech varieties'], languages: ['English', 'Spanish', 'French Creole', 'Patois'] },
  { id: 'latin-america', langPrefix: 'es', region: 'Latin America', styles: ['Country-specific Spanish varieties', 'Other local language varieties'], languages: ['Spanish', 'Portuguese', 'Indigenous languages'] },
] as const; // 10
export function regionalVoiceTruth(regionId: string, deviceLangs: string[]): string {
  const lib = REGIONAL_VOICES.find((r) => r.id === regionId) ?? REGIONAL_VOICES[0];
  const match = deviceLangs.some((l) => l.toLowerCase().startsWith(lib.langPrefix.toLowerCase()));
  return match
    ? `Device voice available for ${lib.langPrefix} — regional preset can use it.`
    : `NO_DATA: no ${lib.langPrefix} device voice here — fallback voice + pitch/rate only, accent never faked.`;
}
export const VOICE_RULE =
  'Voice libraries are optional presets researched respectfully — no exaggerated accents, no stereotypes. ' +
  'Every NPC keeps a unique voice identity; nobody is forced to sound like their region.';

// Per-character voice characteristics (13), adjustable per NPC or per town.
export const VOICE_CHARACTERISTICS = ['Accent', 'Language', 'Speaking speed', 'Pitch', 'Volume', 'Vocabulary',
  'Conversational style', 'Emotional expression', 'Dialogue frequency', 'Voice age characteristics',
  'Personality', 'Contextual greetings', 'Regional expressions'] as const; // 13

// Town Environment Studio → People → Voices & Conversations gauges (10).
export const VOICE_GAUGES = [
  { id: 'accent', name: 'Regional accent influence', low: 'Subtle', high: 'Strong' },
  { id: 'expressions', name: 'Local expressions', low: 'Infrequent', high: 'Frequent' },
  { id: 'conversation', name: 'Conversation frequency', low: 'Quiet', high: 'Talkative' },
  { id: 'volume', name: 'Speaking volume', low: 'Soft', high: 'Loud' },
  { id: 'speed', name: 'Conversation speed', low: 'Slow', high: 'Fast' },
  { id: 'background', name: 'Background conversations', low: 'Sparse', high: 'Dense' },
  { id: 'languages', name: 'Language variety', low: 'Limited', high: 'Extensive' },
  { id: 'variety', name: 'Voice variety', low: 'Similar', high: 'Highly varied' },
  { id: 'reactions', name: 'Voice reactions', low: 'Reserved', high: 'Expressive' },
  { id: 'greetings', name: 'Greeting frequency', low: 'Occasional', high: 'Frequent' },
] as const; // 10
export const VOICE_GAUGE_ACTIONS = ['AUTO REGIONAL', 'CUSTOM VOICES', 'PREVIEW', 'RESET'] as const;

// Deterministic per-NPC voice identity from seed + region + gauges (fictional).
export interface NpcVoice { region: string; style: string; language: string; pitch: number; rate: number; volume: number; personality: string; greeting: string; }
const PERSONALITIES = ['Friendly', 'Reserved', 'Cheerful', 'Calm', 'Energetic', 'Thoughtful'] as const;
export function npcVoice(seed: number, regionId: string, gauges: Record<string, number>): NpcVoice {
  const lib = REGIONAL_VOICES.find((r) => r.id === regionId) ?? REGIONAL_VOICES[0];
  const s = Math.abs(seed);
  const speed = gauges.speed ?? 50, volume = gauges.volume ?? 50, variety = gauges.variety ?? 50;
  return {
    region: lib.region,
    style: lib.styles[s % lib.styles.length],
    language: lib.languages[0], // authored primary; other languages owner-picked, never seed-assigned
    pitch: Math.round((0.8 + ((s >> 3) % 9) * 0.05 * (0.5 + variety / 100)) * 100) / 100,
    rate: Math.round((0.7 + speed / 100 * 0.7 + ((s >> 5) % 5) * 0.03) * 100) / 100,
    volume: Math.round(Math.max(0.1, Math.min(1, volume / 100)) * 100) / 100,
    personality: PERSONALITIES[(s >> 4) % PERSONALITIES.length],
    greeting: `Hey, welcome to the neighborhood. (fictional NPC, ${lib.region} preset)`,
  };
}

// LW-16 Contextual interaction buttons (7) — owner configures which appear.
export const INTERACTION_BUTTONS = [
  { id: 'info', label: 'ℹ️ INFO', fn: 'Open information window' },
  { id: 'talk', label: '💬 TALK', fn: 'Start conversation (fictional NPC)' },
  { id: 'listen', label: '👂 LISTEN', fn: 'Hear available NPC dialogue' },
  { id: 'star', label: '⭐ STAR', fn: 'Ask STAR about the selected entity' },
  { id: 'interact', label: '🎮 INTERACT', fn: 'Permitted gameplay interactions' },
  { id: 'map', label: '📍 MAP', fn: "Show the entity's game location" },
  { id: 'customize', label: '⚙️ CUSTOMIZE', fn: 'Modify fictional NPC settings when permitted' },
] as const; // 7

// LW-13 Universal resizable window controls (13).
export const WINDOW_CONTROLS = ['Minimize', 'Maximize', 'Resize', 'Drag', 'Pin', 'Close', 'Expand sections',
  'Collapse sections', 'Scroll details', 'Copy information', 'Ask STAR', 'Open related', 'Save to favorites'] as const; // 13

export const SOURCE_STATUSES = ['VERIFIED', 'SIMULATED', 'NO_DATA', 'UNKNOWN', 'NOT_CONNECTED'] as const;

// LW-12 Universal entity selector — fictional game entities, real fields separate.
export type EntityKind = 'person' | 'vehicle' | 'building' | 'other';
export interface GameEntity {
  id: string; kind: EntityKind; name: string; icon: string; status: 'SIMULATED';
  game: [string, string][]; real: [string, string][]; actions: string[]; related: string[];
  map: { x: number; y: number }; seed: number;
}
export const GAME_ENTITIES: GameEntity[] = [
  { id: 'npc-marcus', kind: 'person', name: 'Marcus (fictional NPC)', icon: '👤', status: 'SIMULATED', seed: 11, map: { x: 30, y: 40 },
    game: [['Occupation', 'Store employee (game)'], ['Current activity', 'Walking'], ['Personality', 'Friendly'], ['Conversation', 'Available'], ['Home area', 'Fictional game profile'], ['Related missions', 'One available (game)']],
    real: [['Real person profile', 'NO_DATA — real passersby never get invented profiles']],
    actions: ['Talk', 'Information', 'Quest (game)'], related: ['bld-store'] },
  { id: 'npc-companion', kind: 'person', name: 'Companion bot (game)', icon: '🤖', status: 'SIMULATED', seed: 23, map: { x: 55, y: 30 },
    game: [['Assignment', 'Follow owner (game)'], ['Fighting style', 'Balanced preset'], ['Status', 'Ready (simulation)']],
    real: [['Live bot heartbeat', 'NO_DATA unless measured ≤60s']],
    actions: ['Command', 'Information', 'Customize look'], related: ['npc-marcus'] },
  { id: 'veh-car', kind: 'vehicle', name: 'Custom sports car (game)', icon: '🚗', status: 'SIMULATED', seed: 37, map: { x: 70, y: 55 },
    game: [['Category', 'Sports car'], ['Colour', 'Electric blue (custom)'], ['Modifications', 'Owner configuration'], ['Condition', 'Game condition: good'], ['Ownership', 'Fictional game ownership']],
    real: [['Real vehicle / owner', 'UNKNOWN — never identify a real owner']],
    actions: ['Inspect', 'Customize', 'Enter if permitted', 'Save'], related: ['bld-garage'] },
  { id: 'veh-bus', kind: 'vehicle', name: 'City bus (game)', icon: '🚌', status: 'SIMULATED', seed: 41, map: { x: 20, y: 70 },
    game: [['Category', 'Bus'], ['Route', 'Fictional game route'], ['Passengers', 'Fictional NPCs']],
    real: [['Live transit', 'NOT_CONNECTED — public transit API seam only']],
    actions: ['Inspect', 'Board (game)', 'Save'], related: ['bld-store'] },
  { id: 'bld-store', kind: 'building', name: 'Corner store (game + public seam)', icon: '🏪', status: 'SIMULATED', seed: 53, map: { x: 42, y: 62 },
    game: [['Interior', 'Enterable (game)'], ['NPCs inside', 'Fictional staff'], ['Inventory', 'Game items, game coins'], ['Missions', 'Delivery quest (game)']],
    real: [['Business name / hours', 'NO_DATA until a public source verifies'], ['Source status', 'UNKNOWN']],
    actions: ['Enter (game)', 'Information', 'Save'], related: ['npc-marcus', 'veh-car'] },
  { id: 'bld-garage', kind: 'building', name: 'Garage (game)', icon: '🏢', status: 'SIMULATED', seed: 59, map: { x: 78, y: 72 },
    game: [['Interior', 'Enterable (game)'], ['Services', 'Repair/customize (game coins)']],
    real: [['Real business details', 'NO_DATA']],
    actions: ['Enter (game)', 'Customize vehicle', 'Save'], related: ['veh-car'] },
  { id: 'oth-tree', kind: 'other', name: 'Street tree (game)', icon: '🌳', status: 'SIMULATED', seed: 61, map: { x: 15, y: 25 },
    game: [['Type', 'Environmental feature'], ['Interaction', 'Shade / sit (game)']],
    real: [['Species (real)', 'UNKNOWN without a verified source']],
    actions: ['Inspect', 'Save'], related: ['bld-store'] },
  { id: 'oth-animal', kind: 'other', name: 'Dog (game animal)', icon: '🐕', status: 'SIMULATED', seed: 67, map: { x: 62, y: 82 },
    game: [['Type', 'Fictional animal'], ['Activity', 'Walking with NPC (game)']],
    real: [['Real animal', 'NO_DATA — never tracked']],
    actions: ['Inspect', 'Greet (game)', 'Save'], related: ['npc-marcus'] },
]; // 8 entities, 4 kinds

// LW-14 STAR contextual inspection — explain from labelled data only.
export function starExplain(e: GameEntity): string {
  return `STAR: ${e.icon} ${e.name} — status ${e.status}. Game: ${e.game.map(([k, v]) => `${k}: ${v}`).join('; ')}. ` +
    `Real-world: ${e.real.map(([k, v]) => `${k}: ${v}`).join('; ')}. Actions: ${e.actions.join(' / ')}.`;
}
export function parseInspectCommand(text: string): { target: string } | null {
  const t = text.toLowerCase();
  if (t.includes('voice') || t.includes('conversation')) return { target: 'voices' };
  if (t.includes('building') || t.includes('store') || t.includes('garage')) return { target: 'bld-store' };
  if (t.includes('car') || t.includes('vehicle') || t.includes('bus')) return { target: 'veh-car' };
  if (t.includes('character') || t.includes('person') || t.includes('npc') || t.includes('pedestrian')) return { target: 'npc-marcus' };
  if (t.includes('animal') || t.includes('dog') || t.includes('tree')) return { target: 'oth-animal' };
  return null;
}

// Audio layers — device voices now; licensed/premium honest NOT_CONNECTED.
export const AUDIO_LAYERS = [
  { id: 'basic', name: 'Basic — device voices (Web Speech API)', status: 'AVAILABLE_WHERE_SUPPORTED' },
  { id: 'advanced', name: 'Advanced — licensed regional voice libraries', status: 'NOT_CONNECTED' },
  { id: 'premium', name: 'Premium — neural character voices', status: 'NOT_CONNECTED' },
] as const;
export const AUDIO_RULE =
  'Every voice must be authorized for use, especially any custom recording that could resemble a real person. ' +
  'Microphone stays under owner control (push-to-talk / voice activation).';

// LW modules 9-16 (8).
export const INSPECT_MODULES = [
  ['LW-9', 'Regional Voice Engine'], ['LW-10', 'Regional Language Library'], ['LW-11', 'NPC Dialogue Engine'],
  ['LW-12', 'Universal Entity Selector'], ['LW-13', 'Resizable Information Profiles'],
  ['LW-14', 'STAR Contextual Inspection'], ['LW-15', 'Geographic Voice Assignment'], ['LW-16', 'Universal Interaction Buttons'],
] as const; // 8

// Window state — multiple open at once, persisted on device.
export interface InspectWindow { entityId: string; minimized: boolean; pinned: boolean; maximized: boolean; size: 'S' | 'M' | 'L'; expanded: boolean; x: number; y: number; }
export function openWindow(list: InspectWindow[], entityId: string): InspectWindow[] {
  if (list.some((w) => w.entityId === entityId))
    return list.map((w) => (w.entityId === entityId ? { ...w, minimized: false } : w));
  return [...list, { entityId, minimized: false, pinned: false, maximized: false, size: 'M', expanded: true, x: (list.length % 3) * 24, y: (list.length % 3) * 18 }];
}
export function patchWindow(list: InspectWindow[], entityId: string, patch: Partial<InspectWindow>): InspectWindow[] {
  return list.map((w) => (w.entityId === entityId ? { ...w, ...patch } : w));
}
export function closeWindow(list: InspectWindow[], entityId: string): InspectWindow[] {
  return list.filter((w) => w.entityId !== entityId);
}

export interface InspectState {
  regionId: string; mode: 'auto' | 'custom'; gauges: Record<string, number>;
  buttons: string[]; favorites: string[]; windows: InspectWindow[]; log: string[];
}
export const INSPECT_KEY = 'mti6_regional_voice_inspection_v1';
export function defaultInspectState(): InspectState {
  return {
    regionId: 'bronx', mode: 'auto',
    gauges: Object.fromEntries(VOICE_GAUGES.map((g) => [g.id, 50])),
    buttons: INTERACTION_BUTTONS.map((b) => b.id), favorites: [], windows: [], log: [],
  };
}
export function loadInspect(): InspectState {
  const d = defaultInspectState();
  try {
    const raw = window.localStorage.getItem(INSPECT_KEY);
    if (!raw) return d;
    const p = JSON.parse(raw) as Partial<InspectState>;
    return {
      regionId: REGIONAL_VOICES.some((r) => r.id === p.regionId) ? (p.regionId as string) : d.regionId,
      mode: p.mode === 'custom' ? 'custom' : 'auto',
      gauges: Object.fromEntries(VOICE_GAUGES.map((g) => [g.id, Math.max(0, Math.min(100, Number(p.gauges?.[g.id]) || 50))])),
      buttons: Array.isArray(p.buttons) ? p.buttons.filter((b) => INTERACTION_BUTTONS.some((x) => x.id === b)) : d.buttons,
      favorites: Array.isArray(p.favorites) ? p.favorites.filter((f) => GAME_ENTITIES.some((e) => e.id === f)) : [],
      windows: Array.isArray(p.windows) ? p.windows.filter((w) => GAME_ENTITIES.some((e) => e.id === w?.entityId))
        .map((w) => ({ entityId: w.entityId, minimized: !!w.minimized, pinned: !!w.pinned, maximized: !!w.maximized,
          size: (['S', 'M', 'L'].includes(w.size) ? w.size : 'M') as InspectWindow['size'], expanded: w.expanded !== false,
          x: Math.max(0, Math.min(120, Number(w.x) || 0)), y: Number(w.y) || 0 })) : [],
      log: Array.isArray(p.log) ? p.log.slice(0, 12) : [],
    };
  } catch { return d; }
}
export function saveInspect(s: InspectState): void {
  try { window.localStorage.setItem(INSPECT_KEY, JSON.stringify(s)); } catch { /* device storage unavailable */ }
}

export function validateInspect(): string[] {
  const bad: string[] = [];
  if (REGIONAL_VOICES.length !== 10) bad.push('regions!=10');
  if (VOICE_GAUGES.length !== 10) bad.push('gauges!=10');
  if (INTERACTION_BUTTONS.length !== 7) bad.push('buttons!=7');
  if (WINDOW_CONTROLS.length !== 13) bad.push('window-controls!=13');
  if (INSPECT_MODULES.length !== 8) bad.push('modules!=8');
  for (const e of GAME_ENTITIES) {
    if (e.status !== 'SIMULATED') bad.push(`entity-not-simulated:${e.id}`);
    for (const r of e.related) if (!GAME_ENTITIES.some((x) => x.id === r)) bad.push(`related-missing:${e.id}:${r}`);
  }
  return bad;
}
