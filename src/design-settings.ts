/* Design Settings (owner Dec 19 evening): "I can always go in
 * settings anywhere in the app and can change everything color
 * ... choose any colors for anything thats out or on my platform
 * ... design it from the screens to the bots."
 *
 * Model: OVERRIDES ONLY. A slot the owner has not touched keeps
 * the platform default (appearance theme for screens, ruled
 * identity colours for bots — 12 Black skin shades, brown eyes,
 * robot Angels). Picking a colour sets that slot everywhere at
 * once via CSS variables; clearing it hands the slot back to the
 * default. Status meanings are not slots here: green verified /
 * red alert / amber caution keep their meaning (colour law) —
 * everything else is the owner's to paint.
 *
 * Persisted localStorage mti6_design_settings_v1, hex-validated
 * on load (no CSS injection through a colour slot). Applies live,
 * no save step; the cockpit is the preview. */
export const DESIGN_KEY = 'mti6_design_settings_v1';

export type DesignGroup = 'Screens' | 'Bots' | 'STAR App';
export interface DesignSlot {
  id: string; label: string; group: DesignGroup;
  cssVar: string; fallback: string; hint: string;
}
const S = (id: string, label: string, group: DesignGroup, cssVar: string, fallback: string, hint: string): DesignSlot =>
  ({ id, label, group, cssVar, fallback, hint });

export const DESIGN_SLOTS: DesignSlot[] = [
  S('bg', 'Background', 'Screens', '--mti6-bg', '#050505', 'Behind every screen'),
  S('surface', 'Panels', 'Screens', '--mti6-surface', '#101010', 'Cards and panels'),
  S('surface2', 'Raised panels', 'Screens', '--mti6-surface2', '#151515', 'Cards on cards'),
  S('topbar', 'Top bar', 'Screens', '--mti6-design-topbar', '#101010', 'Bar across the top'),
  S('strip', 'Pinned strip', 'Screens', '--mti6-design-strip', '#0b0b0b', 'STAR Assist / Browser strip'),
  S('accent', 'Accent', 'Screens', '--mti6-accent', '#00B7FF', 'Command lines and highlights'),
  S('text', 'Text', 'Screens', '--mti6-text', '#FFFFFF', 'Main words'),
  S('muted', 'Muted text', 'Screens', '--mti6-muted', '#B8B8B8', 'Small helper words'),
  S('heading', 'Headings', 'Screens', '--mti6-design-heading', '#FFFFFF', 'Titles'),
  S('link', 'Links', 'Screens', '--mti6-design-link', '#00B7FF', 'Tappable links'),
  S('border', 'Borders', 'Screens', '--mti6-border', '#202020', 'Lines around panels'),
  S('button', 'Buttons', 'Screens', '--mti6-design-button', '#151515', 'Button fill in the strip'),
  S('buttonText', 'Button text', 'Screens', '--mti6-design-button-text', '#FFFFFF', 'Words on buttons'),
  S('input', 'Input boxes', 'Screens', '--mti6-design-input', '#000000', 'Search and typing boxes'),
  S('robe', 'Tribe robes', 'Bots', '--mti6-bot-robe', '#6d28d9', 'All 12 Tribes at once'),
  S('robeTrim', 'Robe trim', 'Bots', '--mti6-bot-trim', '#e8b64c', 'Embroidery and belt'),
  S('jewelry', 'Jewelry', 'Bots', '--mti6-bot-jewelry', '#e8b64c', 'Chains and arm bands'),
  S('gem', 'Gems', 'Bots', '--mti6-bot-gem', '#e11d48', 'Jewels in the jewelry'),
  S('hair', 'Hair', 'Bots', '--mti6-bot-hair', '#17110b', 'Braids, afro, long hair'),
  S('beard', 'Beards', 'Bots', '--mti6-bot-beard', '#17110b', 'Long beards'),
  S('skin', 'Skin (all Tribes)', 'Bots', '--mti6-bot-skin', '#7a4a28', 'Unset = 12 different shades stay'),
  S('eyes', 'Eyes', 'Bots', '--mti6-bot-eyes', '#4a2a12', 'Unset = brown eyes stay'),
  S('weapon', 'Weapon metal', 'Bots', '--mti6-bot-weapon', '#e5e7eb', 'Swords, axes, spears'),
  S('angelMetal', 'Angel robot metal', 'Bots', '--mti6-bot-angel-metal', '#374151', 'Robot Angel bodies'),
  S('angelGlow', 'Angel glow', 'Bots', '--mti6-bot-angel-glow', '#00B7FF', 'Angel glowing eyes and center chest core'),
  S('worker', 'Worker bots', 'Bots', '--mti6-bot-worker', '#334155', 'Worker mech bodies'),
  S('starRobe', 'STAR robe', 'Bots', '--mti6-bot-star-robe', '#6d28d9', 'STAR himself'),
  S('starGlow', 'STAR glow', 'Bots', '--mti6-star-glow', '#8B5CFF', 'STAR orb and aura'),
  S('armor', 'Ornate armor', 'Bots', '--mti6-bot-armor', '#e8b64c', 'Gold/silver armor plates'),
  S('cape', 'Capes', 'Bots', '--mti6-bot-cape', '#4c1d95', 'Luxurious capes'),
  S('wings', 'Feather wings', 'Bots', '--mti6-bot-wings', '#f8fafc', 'Angel/Tribe feather wings'),
  S('crown', 'Crown metal', 'Bots', '--mti6-bot-crown', '#f5c542', 'Golden crowns, everybody'),
  S('crownJewel', 'Crown jewels', 'Bots', '--mti6-bot-crown-jewel', '#e11d48', 'Jewels in the crowns'),
  S('outfit', 'Outfits', 'Bots', '--mti6-bot-outfit', '#6d28d9', 'Bot Lab custom clothes'),
  S('outfitAccent', 'Outfit accent', 'Bots', '--mti6-bot-outfit-accent', '#e8b64c', 'Outfit trim and details'),
  S('assistantBg', 'Assistant background', 'STAR App', '--mti6-design-assistant-bg', '#0A0A0A', 'Inside the STAR App'),
  S('assistantBubble', 'STAR messages', 'STAR App', '--mti6-design-assistant-bubble', '#17112b', 'STAR reply bubbles'),
  S('assistantUser', 'Your messages', 'STAR App', '--mti6-design-assistant-user', '#0b2a3a', 'Your message bubbles'),
  S('assistantAccent', 'Assistant accent', 'STAR App', '--mti6-design-assistant-accent', '#8B5CFF', 'Send button and highlights'),
];
export const DESIGN_SLOT_IDS = DESIGN_SLOTS.map((s) => s.id);

export interface DesignSettings { overrides: Record<string, string>; presetId: string | null; }
export const EMPTY_DESIGN: DesignSettings = { overrides: {}, presetId: null };

const HEX = /^#[0-9a-fA-F]{6}$/;
export function normalizeDesign(input: unknown): DesignSettings {
  const out: DesignSettings = { overrides: {}, presetId: null };
  if (!input || typeof input !== 'object') return out;
  const rec = input as Record<string, unknown>;
  const ov = rec.overrides;
  if (ov && typeof ov === 'object' && !Array.isArray(ov)) {
    for (const slot of DESIGN_SLOTS) {
      const v = (ov as Record<string, unknown>)[slot.id];
      if (typeof v === 'string' && HEX.test(v)) out.overrides[slot.id] = v.toLowerCase();
    }
  }
  if (typeof rec.presetId === 'string' && DESIGN_PRESETS.some((p) => p.id === rec.presetId)) {
    out.presetId = rec.presetId;
  }
  return out;
}
export function loadDesign(): DesignSettings {
  try {
    const raw = localStorage.getItem(DESIGN_KEY);
    return raw ? normalizeDesign(JSON.parse(raw)) : { ...EMPTY_DESIGN, overrides: {} };
  } catch { return { ...EMPTY_DESIGN, overrides: {} }; }
}
export function saveDesign(s: DesignSettings): void {
  try { localStorage.setItem(DESIGN_KEY, JSON.stringify(normalizeDesign(s))); } catch { /* live apply already happened */ }
}

/** Paint the overrides onto :root. Unset design-only vars are
 * removed (their CSS fallback / identity colour returns); unset
 * shared screen vars are left to the appearance theme — callers
 * re-apply appearance first when clearing (panel does). */
export function applyDesign(raw: DesignSettings): void {
  if (typeof document === 'undefined') return;
  const s = normalizeDesign(raw);
  const root = document.documentElement;
  for (const slot of DESIGN_SLOTS) {
    const v = s.overrides[slot.id];
    if (v) root.style.setProperty(slot.cssVar, v);
    else if (slot.cssVar.startsWith('--mti6-design-') || slot.cssVar.startsWith('--mti6-bot-')) {
      root.style.removeProperty(slot.cssVar);
    }
  }
  root.dataset.mti6Design = Object.keys(s.overrides).length ? 'on' : 'off';
  /* Per-slot flags so CSS rules for optional slots (buttons,
   * inputs, headings…) only fire when the owner set that slot. */
  for (const slot of DESIGN_SLOTS) {
    const key = `design_${slot.id}`;
    if (s.overrides[slot.id]) root.dataset[key] = 'on'; else delete root.dataset[key];
  }
  root.dataset.mti6DesignScreens = DESIGN_SLOTS.some((x) => x.group === 'Screens' && s.overrides[x.id]) ? 'on' : 'off';
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('mti6:design'));
}

/* One-tap whole-platform looks. A preset is just a set of slot
 * overrides — every colour stays individually changeable after. */
export interface DesignPreset { id: string; label: string; overrides: Record<string, string>; }
export const DESIGN_PRESETS: DesignPreset[] = [
  { id: 'royal-gold', label: '👑 Royal Gold', overrides: { bg: '#0a0703', surface: '#171106', surface2: '#201809', accent: '#e8b64c', border: '#3a2c12', robe: '#4c1d95', robeTrim: '#e8b64c', jewelry: '#f5c542', gem: '#e11d48', assistantAccent: '#e8b64c' } },
  { id: 'electric-blue', label: '⚡ Electric Blue', overrides: { bg: '#02060d', surface: '#071527', surface2: '#0b2038', accent: '#00b7ff', border: '#123a5c', robe: '#1e3a8a', robeTrim: '#38bdf8', jewelry: '#c8cfd8', gem: '#00b7ff', angelGlow: '#00b7ff', assistantAccent: '#00b7ff' } },
  { id: 'purple-star', label: '★ Purple STAR', overrides: { bg: '#070510', surface: '#120e24', surface2: '#1b1538', accent: '#8b5cff', border: '#2a2145', robe: '#6d28d9', robeTrim: '#c4b5fd', jewelry: '#e8b64c', gem: '#8b5cff', starGlow: '#8b5cff', assistantAccent: '#8b5cff' } },
  { id: 'emerald', label: '💚 Emerald', overrides: { bg: '#02120b', surface: '#06231a', surface2: '#0a3325', accent: '#34d399', border: '#14532d', robe: '#065f46', robeTrim: '#e8b64c', jewelry: '#f5c542', gem: '#10b981', assistantAccent: '#34d399' } },
  { id: 'crimson', label: '🟥 Crimson Court', overrides: { bg: '#120404', surface: '#240808', surface2: '#330d0d', accent: '#f87171', border: '#5c1a1a', robe: '#7f1d1d', robeTrim: '#e8b64c', jewelry: '#f5c542', gem: '#dc2626', assistantAccent: '#f87171' } },
  { id: 'sunset', label: '🌇 Sunset', overrides: { bg: '#140a06', surface: '#26140a', surface2: '#361d0e', accent: '#fb923c', border: '#5c3418', robe: '#9a3412', robeTrim: '#fbbf24', jewelry: '#f5c542', gem: '#f97316', assistantAccent: '#fb923c' } },
  { id: 'ice', label: '🧊 Ice', overrides: { bg: '#eef4f8', surface: '#ffffff', surface2: '#e2edf5', topbar: '#ffffff', strip: '#e2edf5', accent: '#0369a1', text: '#0b1c2c', muted: '#3d5a73', heading: '#0b1c2c', border: '#b9d2e4', button: '#ffffff', buttonText: '#0b1c2c', input: '#ffffff', robe: '#155e75', robeTrim: '#a5f3fc', jewelry: '#c8cfd8', gem: '#38bdf8', assistantBg: '#f4f9fc', assistantBubble: '#e0f2fe', assistantUser: '#bae6fd', assistantAccent: '#0369a1' } },
  { id: 'midnight-mono', label: '🌑 Midnight Mono', overrides: { bg: '#000000', surface: '#0d0d0d', surface2: '#171717', accent: '#e5e7eb', border: '#2e2e2e', robe: '#1f2937', robeTrim: '#e5e7eb', jewelry: '#c8cfd8', gem: '#9ca3af', angelMetal: '#1f2937', assistantAccent: '#e5e7eb' } },
];
