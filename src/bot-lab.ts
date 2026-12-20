/* Bot Lab (owner Dec 19): choose ONE bot, change him head to toe —
 * skin, eyes, hair style+colour, beard style+colour, glasses,
 * earrings, necklace, crown, robe, trim, jewelry, gems, weapon —
 * and save looks as presets. Per-bot overrides only: a bot the
 * owner has not touched keeps his ruled identity (12 Black skin
 * shades, brown eyes, robot Angels). Saved on this device,
 * mti6_bot_lab_v1, validated on load. Presentation only — a look
 * never changes a bot's role, permissions, or claims. */
export const BOT_LAB_KEY = 'mti6_bot_lab_v1';

export type LabHair = 'braids' | 'twists' | 'plaits' | 'afro' | 'long';
export type LabBeard = 'long' | 'full' | 'pointed' | 'none';
export type LabWeapon = 'sword' | 'axe' | 'spear' | 'bow' | 'staff' | 'shield' | 'none';
export type LabGlasses = 'none' | 'round' | 'square' | 'shades' | 'gold';
export type LabOutfit = 'royal-robe' | 'tailored-suit' | 'streetwear' | 'athletic' | 'denim' | 'leather' | 'none';
export type LabCrown = 'royal' | 'tall' | 'halo' | 'sun' | 'laurel' | 'gem-band';

export interface BotLabLook {
  skin?: string; eyes?: string;
  hair?: string; hairStyle?: LabHair;
  beard?: string; beardStyle?: LabBeard;
  glasses?: LabGlasses; glassesColor?: string;
  earrings?: boolean; necklace?: boolean; crown?: boolean;
  wings?: boolean; armorOn?: boolean; capeOn?: boolean;
  robe?: string; trim?: string; jewelry?: string; gem?: string;
  armor?: string; cape?: string; wingsColor?: string;
  outfit?: LabOutfit; outfitColor?: string; outfitAccent?: string;
  crownDesign?: LabCrown; crownColor?: string; crownJewel?: string;
  weapon?: LabWeapon;
  angelMetal?: string; angelGlow?: string; worker?: string;
}
export interface BotLabPreset { id: string; name: string; look: BotLabLook; }
export interface BotLabStore {
  looks: Record<string, BotLabLook>;
  presets: BotLabPreset[];
}

const HEX = /^#[0-9a-fA-F]{6}$/;
const COLOR_FIELDS = ['skin', 'eyes', 'hair', 'beard', 'glassesColor', 'robe', 'trim', 'jewelry', 'gem', 'armor', 'cape', 'wingsColor', 'crownColor', 'crownJewel', 'outfitColor', 'outfitAccent', 'angelMetal', 'angelGlow', 'worker'] as const;
const oneOf = <T extends string>(v: unknown, allowed: readonly T[]): T | undefined =>
  typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : undefined;

export function normalizeLook(input: unknown): BotLabLook {
  const out: BotLabLook = {};
  if (!input || typeof input !== 'object') return out;
  const r = input as Record<string, unknown>;
  for (const f of COLOR_FIELDS) {
    if (typeof r[f] === 'string' && HEX.test(r[f] as string)) out[f] = (r[f] as string).toLowerCase();
  }
  out.hairStyle = oneOf(r.hairStyle, ['braids', 'twists', 'plaits', 'afro', 'long'] as const);
  out.beardStyle = oneOf(r.beardStyle, ['long', 'full', 'pointed', 'none'] as const);
  out.weapon = oneOf(r.weapon, ['sword', 'axe', 'spear', 'bow', 'staff', 'shield', 'none'] as const);
  out.glasses = oneOf(r.glasses, ['none', 'round', 'square', 'shades', 'gold'] as const);
  out.outfit = oneOf(r.outfit, ['royal-robe', 'tailored-suit', 'streetwear', 'athletic', 'denim', 'leather', 'none'] as const);
  out.crownDesign = oneOf(r.crownDesign, ['royal', 'tall', 'halo', 'sun', 'laurel', 'gem-band'] as const);
  for (const f of ['earrings', 'necklace', 'crown', 'wings', 'armorOn', 'capeOn'] as const) {
    if (typeof r[f] === 'boolean') out[f] = r[f];
  }
  for (const k of Object.keys(out) as Array<keyof BotLabLook>) if (out[k] === undefined) delete out[k];
  return out;
}
export function normalizeBotLab(input: unknown): BotLabStore {
  const out: BotLabStore = { looks: {}, presets: [] };
  if (!input || typeof input !== 'object') return out;
  const r = input as Record<string, unknown>;
  if (r.looks && typeof r.looks === 'object' && !Array.isArray(r.looks)) {
    for (const [id, look] of Object.entries(r.looks as Record<string, unknown>).slice(0, 64)) {
      if (/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(id)) out.looks[id] = normalizeLook(look);
    }
  }
  for (const p of Array.isArray(r.presets) ? r.presets.slice(0, 50) : []) {
    if (!p || typeof p !== 'object') continue;
    const pr = p as Record<string, unknown>;
    const name = typeof pr.name === 'string' ? pr.name.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 60) : '';
    if (!name || typeof pr.id !== 'string') continue;
    out.presets.push({ id: pr.id.slice(0, 80), name, look: normalizeLook(pr.look) });
  }
  return out;
}
export function loadBotLab(): BotLabStore {
  try {
    const raw = localStorage.getItem(BOT_LAB_KEY);
    return raw ? normalizeBotLab(JSON.parse(raw)) : { looks: {}, presets: [] };
  } catch { return { looks: {}, presets: [] }; }
}
export function saveBotLab(s: BotLabStore): void {
  try { localStorage.setItem(BOT_LAB_KEY, JSON.stringify(normalizeBotLab(s))); } catch { /* live preview already applied */ }
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('mti6:bot-lab'));
}
export function labLookFor(botId: string): BotLabLook {
  return loadBotLab().looks[botId] ?? {};
}

/** Golden crown with jewels (owner Dec 19): EVERYBODY wears one
 * by default — STAR, all 12 Tribes, all 7 Angels, the worker.
 * Only an explicit Bot Lab crown:false (owner toggled it off, or
 * a preset he applied that says so) takes it off. */
export function crownOn(look: BotLabLook): boolean {
  return look.crown ?? true;
}
/** Ornate photo look (owner Dec 19 late, his reference photos):
 * feather wings, ornate gold/silver armor, luxurious cape —
 * ON by default for STAR/Tribes, feather wings behind robot
 * Angels (robot body retained). Bot Lab toggles take them off;
 * colours differ per bot (his robe/trim/gem variant). */
export function wingsOn(look: BotLabLook): boolean { return look.wings ?? true; }
export function armorOn(look: BotLabLook): boolean { return look.armorOn ?? true; }
export function capeOn(look: BotLabLook): boolean { return look.capeOn ?? true; }

/** CSS variables for one bot's figure — per-bot look beats the
 * platform-wide Design colour, identity colour is the fallback. */
export function labVars(look: BotLabLook): Record<string, string> {
  const v: Record<string, string> = {};
  const map: Array<[keyof BotLabLook, string]> = [
    ['skin', '--mti6-bot-skin'], ['eyes', '--mti6-bot-eyes'], ['hair', '--mti6-bot-hair'],
    ['beard', '--mti6-bot-beard'], ['robe', '--mti6-bot-robe'], ['trim', '--mti6-bot-trim'],
    ['jewelry', '--mti6-bot-jewelry'], ['gem', '--mti6-bot-gem'],
    /* Ornate/catalog colours (Dec 19 scout finding): BotEmbodiment
     * reads these vars, so labVars must set them or armor/cape/
     * wings/crown/outfit colours save but never show on the figure. */
    ['armor', '--mti6-bot-armor'], ['cape', '--mti6-bot-cape'],
    ['wingsColor', '--mti6-bot-wings'], ['crownColor', '--mti6-bot-crown'],
    ['crownJewel', '--mti6-bot-crown-jewel'],
    ['outfitColor', '--mti6-bot-outfit'], ['outfitAccent', '--mti6-bot-outfit-accent'],
    ['angelMetal', '--mti6-bot-angel-metal'], ['angelGlow', '--mti6-bot-angel-glow'],
    ['worker', '--mti6-bot-worker'],
  ];
  for (const [f, css] of map) if (look[f]) v[css] = look[f] as string;
  if (look.robe) v['--mti6-bot-star-robe'] = look.robe;
  return v;
}

export const BOT_LAB_BUILTIN_PRESETS: BotLabPreset[] = [
  { id: 'lab-royal-king', name: '👑 Royal King', look: { hairStyle: 'braids', beardStyle: 'long', crown: true, earrings: true, necklace: true, robe: '#4c1d95', trim: '#e8b64c', jewelry: '#f5c542', gem: '#e11d48', weapon: 'sword' } },
  { id: 'lab-warrior', name: '⚔️ Warrior', look: { hairStyle: 'afro', beardStyle: 'full', crown: false, earrings: true, necklace: false, robe: '#7f1d1d', trim: '#c8cfd8', jewelry: '#c8cfd8', gem: '#dc2626', weapon: 'axe' } },
  { id: 'lab-scholar', name: '👓 Scholar', look: { hairStyle: 'long', beardStyle: 'pointed', glasses: 'round', glassesColor: '#e8b64c', crown: false, necklace: true, robe: '#14532d', trim: '#e8b64c', jewelry: '#e8b64c', gem: '#10b981', weapon: 'staff' } },
  { id: 'lab-ceremonial', name: '✨ Ceremonial White & Gold', look: { hairStyle: 'braids', beardStyle: 'long', crown: true, earrings: true, necklace: true, robe: '#f5f0e1', trim: '#8a6d1f', jewelry: '#e8b64c', gem: '#f59e0b', weapon: 'staff' } },
  { id: 'lab-shades', name: '🕶️ Shades & Gold', look: { hairStyle: 'afro', beardStyle: 'full', glasses: 'shades', glassesColor: '#111827', earrings: true, necklace: true, robe: '#111827', trim: '#f5c542', jewelry: '#f5c542', gem: '#38bdf8', weapon: 'sword' } },
  { id: 'lab-ornate-gold-white', name: '🪽 Ornate Gold & White', look: { wings: true, armorOn: true, capeOn: true, crown: true, earrings: true, necklace: true, robe: '#f5f0e1', cape: '#ffffff', trim: '#8a6d1f', armor: '#e8b64c', jewelry: '#f5c542', gem: '#f59e0b', wingsColor: '#f8fafc', weapon: 'spear' } },
  { id: 'lab-ornate-silver-blue', name: '🪽 Ornate Silver & Blue', look: { wings: true, armorOn: true, capeOn: true, crown: true, necklace: true, robe: '#1f3a6e', cape: '#123a5c', trim: '#c8cfd8', armor: '#c8cfd8', jewelry: '#e5e7eb', gem: '#38bdf8', wingsColor: '#e2e8f0', weapon: 'sword' } },
  { id: 'lab-ornate-crimson', name: '🪽 Ornate Crimson Gold', look: { wings: true, armorOn: true, capeOn: true, crown: true, earrings: true, necklace: true, robe: '#7a1f2b', cape: '#450a0a', trim: '#d9a441', armor: '#d9a441', jewelry: '#f5c542', gem: '#e11d48', wingsColor: '#fef3c7', weapon: 'sword' } },
  { id: 'lab-ornate-emerald', name: '🪽 Ornate Emerald', look: { wings: true, armorOn: true, capeOn: true, crown: true, necklace: true, robe: '#14532d', cape: '#052e16', trim: '#f2c14e', armor: '#e8b64c', jewelry: '#f5c542', gem: '#10b981', wingsColor: '#ecfdf5', weapon: 'axe' } },
  { id: 'lab-ornate-purple', name: '🪽 Ornate Purple Royal', look: { wings: true, armorOn: true, capeOn: true, crown: true, earrings: true, necklace: true, robe: '#4c1d95', cape: '#2e1065', trim: '#e8b64c', armor: '#c8cfd8', jewelry: '#f5c542', gem: '#a855f7', wingsColor: '#ede9fe', weapon: 'staff' } },
  { id: 'lab-ornate-black-gold', name: '🪽 Ornate Black & Gold', look: { wings: true, armorOn: true, capeOn: true, crown: true, earrings: true, necklace: true, robe: '#111827', cape: '#030712', trim: '#d9a441', armor: '#d9a441', jewelry: '#f5c542', gem: '#f59e0b', wingsColor: '#fef3c7', weapon: 'sword' } },
  { id: 'lab-crown-tall-silver', name: '👑 Tall Silver Crown', look: { crown: true, crownDesign: 'tall', crownColor: '#c8cfd8', crownJewel: '#38bdf8', wings: true, armorOn: true, capeOn: true, armor: '#c8cfd8', cape: '#123a5c', robe: '#1f3a6e', trim: '#c8cfd8', jewelry: '#e5e7eb', gem: '#38bdf8', wingsColor: '#e2e8f0' } },
  { id: 'lab-crown-sun-gold', name: '👑 Sun Gold Crown', look: { crown: true, crownDesign: 'sun', crownColor: '#f5c542', crownJewel: '#e11d48', wings: true, armorOn: true, capeOn: true, armor: '#e8b64c', cape: '#450a0a', robe: '#7a1f2b', trim: '#d9a441', jewelry: '#f5c542', gem: '#e11d48', wingsColor: '#fef3c7' } },
  { id: 'lab-crown-halo', name: '👑 Halo Crown', look: { crown: true, crownDesign: 'halo', crownColor: '#f8fafc', crownJewel: '#a855f7', wings: true, armorOn: true, capeOn: true, armor: '#e8b64c', cape: '#2e1065', robe: '#4c1d95', trim: '#e8b64c', jewelry: '#f5c542', gem: '#a855f7', wingsColor: '#ede9fe' } },
  { id: 'lab-crown-laurel', name: '👑 Laurel Crown', look: { crown: true, crownDesign: 'laurel', crownColor: '#d9a441', crownJewel: '#10b981', wings: true, armorOn: true, capeOn: true, armor: '#e8b64c', cape: '#052e16', robe: '#14532d', trim: '#f2c14e', jewelry: '#f5c542', gem: '#10b981', wingsColor: '#ecfdf5' } },
];
