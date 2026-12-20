/* Owner Dec 19: appearance changeable anytime he commands.
 * Presets change styling only — skin shade, face, robe colours,
 * jewel and weapon identity stay per Tribe. Brown eyes all. */
export type TribePreset = 'royal' | 'warrior' | 'ceremonial' | 'afro' | 'braided';
export const TRIBE_PRESETS: Array<{ id: TribePreset; label: string }> = [
  { id: 'royal', label: '👑 Royal Ancient' },
  { id: 'warrior', label: '⚔️ Warrior' },
  { id: 'ceremonial', label: '✨ Ceremonial' },
  { id: 'afro', label: '👑 Afro Crown' },
  { id: 'braided', label: '👑 Braided King' },
];
const KEY = 'mti6_tribe_appearance_v1';
export interface TribeAppearance { global: TribePreset; overrides: Record<string, TribePreset>; }
export function loadAppearance(): TribeAppearance {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const p = JSON.parse(raw); if (p && typeof p.global === 'string') return { global: p.global, overrides: p.overrides ?? {} }; }
  } catch { /* defaults */ }
  return { global: 'royal', overrides: {} };
}
export function saveAppearance(a: TribeAppearance): void {
  try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* storage unavailable */ }
}
export const BROWN_EYES = '#4a2a12';
