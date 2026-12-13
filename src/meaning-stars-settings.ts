/* Meaning Stars settings persistence (web): localStorage only,
 * normalized through the shared contract on every load/save so a
 * corrupt or hand-edited store can never smuggle an invalid
 * density/filter/celebration/time into a surface. IndexedDB is
 * untouched (stays v3). */
import {
  MEANING_STARS_SETTINGS_DEFAULT,
  normalizeMeaningStarsSettings,
  type MeaningStarsSettings,
} from './meaning-stars-victory';

export const MEANING_STARS_SETTINGS_KEY = 'mti6_meaning_stars_settings_v1';

export function loadMeaningStarsSettings(): MeaningStarsSettings {
  try {
    const raw = localStorage.getItem(MEANING_STARS_SETTINGS_KEY);
    if (!raw) return JSON.parse(JSON.stringify(MEANING_STARS_SETTINGS_DEFAULT)) as MeaningStarsSettings;
    return normalizeMeaningStarsSettings(JSON.parse(raw)).settings;
  } catch {
    return JSON.parse(JSON.stringify(MEANING_STARS_SETTINGS_DEFAULT)) as MeaningStarsSettings;
  }
}

export function saveMeaningStarsSettings(
  next: MeaningStarsSettings,
): MeaningStarsSettings {
  const { settings } = normalizeMeaningStarsSettings(next);
  try { localStorage.setItem(MEANING_STARS_SETTINGS_KEY, JSON.stringify(settings)); }
  catch { /* storage unavailable: settings stay session-only */ }
  return settings;
}
