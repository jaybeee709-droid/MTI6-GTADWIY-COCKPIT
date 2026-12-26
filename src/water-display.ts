/* Water display modes (owner Dec 26 02:12 EST): waters in all
 * maps carry natural colour with a glow. Settings modes:
 * Natural / Smooth / Bright Glow, tied to Eye Comfort (night
 * dims glow, smooth is soft), persisted, applies all maps. */
export type WaterDisplayMode = 'natural' | 'smooth' | 'bright';
export const WATER_DISPLAY_KEY = 'mti6_water_display_v1';
export const WATER_DISPLAY_EVENT = 'mti6:water-display';
export const WATER_DISPLAY_MODES: Array<{ id: WaterDisplayMode; label: string; blurb: string }> = [
  { id: 'natural', label: '🌊 Natural', blurb: 'Real-life water colour, gentle glow' },
  { id: 'smooth', label: '🫧 Smooth', blurb: 'Soft and easy on the eyes, slow movement' },
  { id: 'bright', label: '✨ Bright Glow', blurb: 'Water shining bright with strong glow' },
];
export function loadWaterDisplay(): WaterDisplayMode {
  try {
    const v = window.localStorage.getItem(WATER_DISPLAY_KEY);
    return v === 'smooth' || v === 'bright' ? v : 'natural';
  } catch { return 'natural'; }
}
export function applyWaterDisplay(mode: WaterDisplayMode): void {
  try {
    document.documentElement.dataset.waterDisplay = mode;
    const eye = document.documentElement.getAttribute('data-eye-comfort');
    const dim = eye === 'night' || eye === 'late' ? 0.45 : 1;
    const glow = (mode === 'bright' ? 0.75 : mode === 'smooth' ? 0.22 : 0.4) * dim;
    document.documentElement.style.setProperty('--mti6-water-glow', String(glow));
    document.documentElement.style.setProperty('--mti6-water-color', '#0B4F6C');
  } catch { /* ignore */ }
}
export function setWaterDisplay(mode: WaterDisplayMode): void {
  try { window.localStorage.setItem(WATER_DISPLAY_KEY, mode); } catch { /* ignore */ }
  applyWaterDisplay(mode);
  try { window.dispatchEvent(new CustomEvent(WATER_DISPLAY_EVENT, { detail: { mode } })); } catch { /* ignore */ }
}
