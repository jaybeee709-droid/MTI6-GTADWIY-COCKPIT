// GTADWIY Realistic Combat & Cinematic Action Engine (owner Dec 20).
// Grounded, animation-driven fictional game combat. Supernatural powers removed.
// Fictional equipment/shops use game currency only; real-world weapon purchasing,
// sourcing and acquisition are NOT offered. Simulation only. CAN_EXECUTE=false.
import { CHARACTERS } from './special-moves';
export { CHARACTERS };
export const COMBAT_CAN_EXECUTE = false as const;
export const COMBAT_HONESTY =
  'GAME SIMULATION: grounded cinematic combat, fictional equipment, game currency only. ' +
  'No supernatural powers, no real-world weapon purchasing/sourcing, no operational or financial authority. CAN_EXECUTE=false.';

// 1. Supernatural removed -> grounded replacement (impact/timing/animation/camera).
export const REMOVED_SUPERNATURAL = [
  ['Energy powers', 'Impact timing, stagger and camera shake'],
  ['Elemental powers', 'Environmental interaction (props, surfaces, weather mood)'],
  ['Dimensional powers', 'Contextual movement: doors, cover, grapple position'],
  ['Magic attacks', 'Technique, combinations and counter timing'],
  ['Supernatural transformations', 'Stance, gear and loadout changes'],
  ['Teleportation', 'Dodges, rolls, sprints and vehicle movement'],
] as const;

// 2. Fighting styles (9). Every character/bot can equip any style; personality differs.
export const MECHANICS = ['Light attacks', 'Heavy attacks', 'Charged attacks', 'Blocking', 'Dodging',
  'Counterattacks', 'Grappling', 'Reversals', 'Staggering', 'Knockdowns', 'Stun recovery',
  'Contextual finishing sequences'] as const; // 12
export const FIGHTING_STYLES = [
  { id: 'boxing', name: 'Boxing', focus: 'Punching combinations and evasive movement', combo: ['Jab', 'Cross', 'Hook', 'Slip counter'] },
  { id: 'kickboxing', name: 'Kickboxing', focus: 'Punch-and-kick combinations', combo: ['Jab', 'Low kick', 'Cross', 'Roundhouse'] },
  { id: 'muay-thai', name: 'Muay Thai', focus: 'Close-range clinch, knees and elbows (animation)', combo: ['Teep', 'Clinch knee', 'Elbow', 'Push kick'] },
  { id: 'wrestling', name: 'Wrestling', focus: 'Grappling and takedown sequences', combo: ['Collar tie', 'Single-leg', 'Takedown', 'Control'] },
  { id: 'judo', name: 'Judo', focus: 'Throwing and counter animations', combo: ['Grip break', 'Off-balance', 'Hip throw', 'Pin'] },
  { id: 'bjj', name: 'Brazilian Jiu-Jitsu', focus: 'Ground-combat sequences', combo: ['Guard pull', 'Sweep', 'Pass', 'Control hold'] },
  { id: 'street', name: 'Street Fighting', focus: 'Unorthodox cinematic combinations', combo: ['Shove', 'Wild hook', 'Prop grab', 'Rush finish'] },
  { id: 'military', name: 'Military-Inspired', focus: 'Fictional close-combat animations', combo: ['Parry', 'Arm drag', 'Sweep', 'Restrain'] },
  { id: 'mma', name: 'Mixed Martial Arts', focus: 'Customizable hybrid fighting', combo: ['Jab', 'Leg kick', 'Level change', 'Ground control'] },
] as const; // 9

export const COMBAT_METERS = ['Condition', 'Stamina', 'Balance', 'Focus', 'Guard integrity'] as const; // 5
export const COMBAT_STATUSES = ['DAZED', 'Winded', 'Off-balance', 'Guard broken', 'Grappled', 'Pinned',
  'Slowed by terrain', 'Exhausted'] as const; // 8 grounded statuses
export const FINISH_ENVIRONMENTS = ['Arena', 'Gym', 'Fictional street', 'Rooftop', 'Warehouse', 'Outdoor park'] as const; // 6
export const FINISH_POSITIONS = ['Standing', 'Clinch', 'Ground top', 'Ground bottom', 'Cornered', 'Near boundary'] as const; // 6
// 3. Dazed opponent -> contextual finish prompt (non-graphic cinematic sequences).
export const FINISH_FACTORS = ['Equipped fighting style', 'Character identity', 'Current equipment category',
  'Nearby environment', 'Player position', 'Unlocked move library'] as const; // 6
export const FINISH_TYPES = [
  { id: 'quick', name: 'Quick cinematic finish', xbox: 'A', ps: 'Cross', keys: '1 / Tap' },
  { id: 'heavy', name: 'Heavy cinematic finish', xbox: 'B', ps: 'Circle', keys: '2 / Hold' },
  { id: 'grapple', name: 'Grappling finish', xbox: 'X', ps: 'Square', keys: '3 / Swipe' },
  { id: 'environment', name: 'Environmental finish', xbox: 'Y', ps: 'Triangle', keys: '4 / Swipe up' },
  { id: 'equipment', name: 'Equipped-item finish', xbox: 'R1', ps: 'R1', keys: '5 / Double-tap' },
  { id: 'signature', name: 'Character signature finish', xbox: 'R2', ps: 'R2', keys: '6 / Hold + tap' },
] as const; // 6; library = 13 characters x 6 = 78 sequences, rotated so repeats are avoided
export const FINISH_LIBRARY_SIZE = CHARACTERS.length * FINISH_TYPES.length; // 78
export function finishSequence(character: string, styleName: string, finishId: string, environment: string) {
  const f = FINISH_TYPES.find((x) => x.id === finishId) ?? FINISH_TYPES[0];
  return `${character} — ${f.name} (${styleName}, ${environment}): cinematic camera, opponent down and dazed, non-graphic. Game simulation.`;
}
export function nextFinish(lastId: string, seed: number) { // deterministic rotation, never repeats last
  const pool = FINISH_TYPES.filter((f) => f.id !== lastId);
  return pool[Math.abs(seed) % pool.length];
}

// 4. Fictional game equipment + in-game shops (game currency only, invented names, no real brands).
export const EQUIPMENT_CATEGORIES = [
  { id: 'handguns', name: 'Handguns (fictional)', customize: 'Appearance and fictional performance attributes' },
  { id: 'long-guns', name: 'Long guns (fictional)', customize: 'Appearance and game statistics' },
  { id: 'melee', name: 'Melee equipment', customize: 'Models, finishes, and animations' },
  { id: 'props', name: 'Improvised props', customize: 'Contextual environmental interactions' },
  { id: 'collectibles', name: 'Collectibles', customize: 'Rare fictional designs' },
  { id: 'custom', name: 'Custom equipment', customize: 'Unique cosmetic configurations' },
] as const; // 6
export const GAME_SHOPS = [
  { id: 'harbor-supply', name: 'Harbor Supply (in-game)', sells: 'Melee equipment, props', currency: 'Game coins' },
  { id: 'crown-armory', name: 'Crown Armory (in-game, fictional)', sells: 'Fictional handguns/long guns, collectibles', currency: 'Game coins' },
  { id: 'custom-works', name: 'Custom Works (in-game)', sells: 'Cosmetic customization, custom designs', currency: 'Game coins' },
  { id: 'training-hall', name: 'Training Hall (in-game)', sells: 'Style unlocks, combo library', currency: 'Game coins' },
] as const; // 4
export const SHOP_FIELDS = ['Inventory', 'Equipment previews', 'Cosmetic customization', 'Character restrictions',
  'Unlock requirements', 'Purchasing history (game)', 'Item condition', 'Fictional resale value', 'Custom designs'] as const; // 9
export const REAL_WORLD_WEAPONS = 'OUTSIDE THE GAME: real-world weapon purchasing, inventory sourcing and acquisition are not offered, linked, or automated here.';

// 5. Cinematic combo presets + custom combo creator.
export const COMBO_PRESETS = [
  { id: 'aggressive', name: 'AGGRESSIVE', traits: 'Fast combinations, forward-moving animations, heavy finish preference' },
  { id: 'technical', name: 'TECHNICAL', traits: 'Precise timing, defensive counters, grappling combinations' },
  { id: 'power', name: 'POWER', traits: 'Slower animations, strong visual impact, increased stagger effects' },
  { id: 'speed', name: 'SPEED', traits: 'Rapid movement, quick combinations, evasive techniques' },
  { id: 'balanced', name: 'BALANCED', traits: 'Equal offensive and defensive options' },
] as const; // 5
export const COMBO_CREATOR_STEPS = ['Choose a fighting style', 'Select compatible animations',
  'Arrange moves into a combination', 'Assign button sequences', 'Choose character voice lines',
  'Preview the sequence', 'Save it to a loadout'] as const; // 7
export const COMBO_MOVES = ['Jab', 'Cross', 'Hook', 'Uppercut', 'Low kick', 'Roundhouse', 'Knee', 'Elbow',
  'Clinch', 'Throw', 'Takedown', 'Sweep', 'Block', 'Slip', 'Counter', 'Restrain'] as const; // 16
export function validateCombo(moves: string[]) {
  if (moves.length < 2) return 'NO_DATA: pick at least 2 moves.';
  if (moves.length > 8) return 'Too long: max 8 moves per combo.';
  return `Combo ready (${moves.length} moves): ${moves.join(' → ')} — preview/save in game loadout.`;
}

// 6. Combat voice / dialogue.
export const DIALOGUE_CATEGORIES = ['Combat introductions', 'Challenges', 'Taunts', 'Counterattack reactions',
  'Combo announcements', 'Victory lines', 'Defeat reactions', 'Companion commands', 'Signature move phrases'] as const; // 9
export const SAMPLE_LINES = ['You picked the wrong fight!', 'Not so fast!', "Let's finish this!", "You're done!", 'Stay down!'] as const;
export const VOICE_SETTINGS = ['Voice identity', 'Accent customization', 'Vocabulary', 'Dialogue frequency',
  'Personality settings', 'Signature phrases', 'Profanity filter (default ON)', 'Custom voice-line assignments'] as const; // 8

// 7. Bot companion fighting controls (fictional game NPC behaviour only).
export const BOT_FIGHT_CONTROLS = [
  { id: 'style', name: 'Fighting Style', options: FIGHTING_STYLES.map((s) => s.name) },
  { id: 'aggression', name: 'Aggression', options: ['Defensive', 'Balanced', 'Aggressive'] },
  { id: 'teamwork', name: 'Teamwork', options: ['Independent', 'Coordinated'] },
  { id: 'specials', name: 'Special Moves', options: ['Enabled', 'Disabled'] },
  { id: 'finishes', name: 'Finishing Sequences', options: ['Enabled', 'Disabled'] },
  { id: 'dialogue', name: 'Dialogue', options: ['Quiet', 'Normal', 'Frequent'] },
  { id: 'formation', name: 'Formation', options: ['Follow', 'Defensive', 'Squad'] },
  { id: 'equipment', name: 'Equipment', options: EQUIPMENT_CATEGORIES.map((c) => c.name) },
] as const; // 8

// 8. Assignable combat buttons (phone / controller / keyboard / touch), remappable.
export const COMBAT_BUTTONS = [
  { action: 'Light attack', xbox: 'A', ps: 'Cross', keys: 'Left click / J', touch: 'Tap' },
  { action: 'Heavy attack', xbox: 'B', ps: 'Circle', keys: 'Right click / K', touch: 'Hold' },
  { action: 'Block / Counter', xbox: 'X', ps: 'Square', keys: 'Shift / L', touch: 'Two-finger hold' },
  { action: 'Grapple', xbox: 'Y', ps: 'Triangle', keys: 'E', touch: 'Swipe in' },
  { action: 'Switch fighting style', xbox: 'L1', ps: 'L1', keys: 'F4', touch: 'Style button' },
  { action: 'Defensive stance', xbox: 'L2', ps: 'L2', keys: 'Ctrl', touch: 'Stance button' },
  { action: 'Signature combo', xbox: 'R1', ps: 'R1', keys: 'R', touch: 'Combo button' },
  { action: 'Special finishing sequence', xbox: 'R2', ps: 'R2', keys: 'F', touch: 'FINISH prompt' },
  { action: 'Companion command', xbox: 'D-Pad Up', ps: 'D-Pad Up', keys: 'Q (hold)', touch: 'Command wheel' },
  { action: 'Equipment selector', xbox: 'D-Pad Down', ps: 'D-Pad Down', keys: 'Tab', touch: 'Equipment button' },
  { action: 'Previous equipment', xbox: 'D-Pad Left', ps: 'D-Pad Left', keys: '[', touch: 'Swipe left' },
  { action: 'Next equipment', xbox: 'D-Pad Right', ps: 'D-Pad Right', keys: ']', touch: 'Swipe right' },
] as const; // 12

// 9. Satellite GPS minimap: large circular, top-right. Game layer separate from physical GPS.
// No tracking people: companions are your own game bots; places describe only when clicked.
export const MINIMAP_LAYERS = ['Player character', 'Companions (your bots)', 'Fictional equipment shops',
  'Missions', 'Vehicles', 'Roads', 'Buildings', 'Points of interest',
  'Authorized phone GPS position (optional, off by default, your device only)'] as const; // 9
export const MINIMAP_RULE =
  'Circular satellite minimap stays top-right. Selecting an in-game shop opens its fictional inventory. ' +
  'Physical-world GPS layer is separate from game simulation data; no tracking people, no identity/face/plate.';

// Persisted owner settings (device only).
export const COMBAT_STORE_KEY = 'mti6_realistic_combat_v1';
export interface CombatSettings {
  character: string; styleId: string; presetId: string;
  bot: Record<string, string>; remap: Record<string, string>;
  layers: Record<string, boolean>; combo: string[]; lastFinish: string;
}
export const DEFAULT_COMBAT: CombatSettings = {
  character: 'STAR', styleId: 'mma', presetId: 'balanced',
  bot: { aggression: 'Balanced', teamwork: 'Coordinated', specials: 'Enabled', finishes: 'Enabled', dialogue: 'Normal', formation: 'Squad' },
  remap: {}, layers: {}, combo: [], lastFinish: '',
};
export function loadCombat(): CombatSettings {
  try {
    const raw = localStorage.getItem(COMBAT_STORE_KEY);
    if (!raw) return DEFAULT_COMBAT;
    const p = JSON.parse(raw) as Partial<CombatSettings>;
    return { ...DEFAULT_COMBAT, ...p, bot: { ...DEFAULT_COMBAT.bot, ...(p.bot ?? {}) },
      remap: p.remap ?? {}, layers: p.layers ?? {}, combo: Array.isArray(p.combo) ? p.combo.slice(0, 8) : [] };
  } catch { return DEFAULT_COMBAT; }
}
export function saveCombat(s: CombatSettings) {
  try { localStorage.setItem(COMBAT_STORE_KEY, JSON.stringify(s)); } catch { /* device storage unavailable: NO_DATA, never fake-saved */ }
}
