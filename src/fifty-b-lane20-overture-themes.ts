/* Fifty lane 20 (Dec 27): Overture themes depth over lanes9-12-overture
 * (theme table, bbox-capped plan, STAC select, licence gate). New
 * here: theme->MTI6 consumer routing, per-theme required-field schema
 * expectations, record confidence/quality gates (places confidence,
 * building height/class presence), and release-freshness labelling.
 * Monthly snapshot = DELAYED, never live; bulk download refused by
 * the lane-10 caps; footprints are not interiors; private homes are
 * never inferred; ODbL share-alike carried per theme/record. */
import { isRec, num } from './lanes5-8-core';
import { OVERTURE_THEMES, type OvertureTheme } from './lanes9-12-overture';

export const OVERTURE_THEMES_STATE = 'PLAN_ONLY_NOT_CONNECTED' as const;
export const OVERTURE_THEMES_CAN_EXECUTE = false as const;

export interface ThemeConsumer {
  theme: OvertureTheme; consumer: string; requiredFields: string[];
  qualityGate: string; truth: string;
}
export const THEME_CONSUMERS: ThemeConsumer[] = [
  { theme: 'buildings', consumer: 'Free-Roam/Drone footprints (SIM interiors only)',
    requiredFields: ['id', 'geometry', 'sources'],
    qualityGate: 'height/class optional — absent = UNKNOWN, never invented storeys',
    truth: 'Footprint snapshot; not a floor plan, not occupancy' },
  { theme: 'places', consumer: 'Shops/POI layer beside OSM',
    requiredFields: ['id', 'geometry', 'names', 'sources'],
    qualityGate: 'confidence < 0.5 held for review; closed places linger',
    truth: 'POI snapshot; verify open status/hours against second source' },
  { theme: 'transportation', consumer: 'Road/rail/path routing graph backdrop',
    requiredFields: ['id', 'geometry', 'class', 'sources'],
    qualityGate: 'connector refs must resolve inside the extract',
    truth: 'Network snapshot; not live traffic or closures' },
  { theme: 'base', consumer: 'Land/water/infrastructure backdrop',
    requiredFields: ['id', 'geometry', 'sources'],
    qualityGate: 'bathymetry is reference depth, not navigation data',
    truth: 'Backdrop snapshot; never live conditions' },
  { theme: 'divisions', consumer: 'Admin boundary + place-name reference',
    requiredFields: ['id', 'geometry', 'names', 'sources'],
    qualityGate: 'boundary vintage follows release month',
    truth: 'Reference boundaries, not legal authority' },
  { theme: 'addresses', consumer: 'Address points where published',
    requiredFields: ['id', 'geometry', 'sources'],
    qualityGate: 'uneven country coverage; gaps are NO_DATA, not "no address"',
    truth: 'Address snapshot; never infer private-home occupants' },
];
export function themeConsumer(theme: OvertureTheme): ThemeConsumer {
  return THEME_CONSUMERS.find((t) => t.theme === theme)!;
}
/** Schema check for one decoded GeoParquet row (as plain object).
 * Missing required field = hold; extra fields ignored. */
export function overtureRowGate(theme: OvertureTheme, row: unknown):
  { ok: boolean; missing: string[]; holdReason: string | null } {
  if (!isRec(row)) return { ok: false, missing: themeConsumer(theme).requiredFields, holdReason: 'not a record' };
  const missing = themeConsumer(theme).requiredFields.filter((f) => row[f] == null || row[f] === '');
  if (missing.length) return { ok: false, missing, holdReason: `missing ${missing.join(',')}` };
  if (theme === 'places') {
    const conf = num(row.confidence);
    if (conf !== null && conf < 0.5) return { ok: false, missing: [], holdReason: `places confidence ${conf} < 0.5 — review` };
    if (conf === null) return { ok: false, missing: [], holdReason: 'places confidence UNKNOWN — review' };
  }
  return { ok: true, missing: [], holdReason: null };
}
/** Release freshness: yyyy-mm-dd.n pinned release vs caller now.
 * >45 days = STALE_SNAPSHOT (still usable, labelled); invalid = hold. */
export function overtureReleaseAge(release: string, nowMs: number):
  { ageDays: number | null; label: 'CURRENT_SNAPSHOT' | 'STALE_SNAPSHOT' | 'UNKNOWN_RELEASE' } {
  const m = release.match(/^(\d{4})-(\d{2})-(\d{2})\.\d+$/);
  if (!m) return { ageDays: null, label: 'UNKNOWN_RELEASE' };
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const ageDays = Math.floor((nowMs - t) / 86_400_000);
  return { ageDays, label: ageDays > 45 ? 'STALE_SNAPSHOT' : 'CURRENT_SNAPSHOT' };
}
export function overtureThemesProblems(): string[] {
  const v: string[] = [];
  for (const t of OVERTURE_THEMES) {
    const c = THEME_CONSUMERS.find((x) => x.theme === t.theme);
    if (!c || !c.consumer || !c.requiredFields.length) v.push(`no-consumer:${t.theme}`);
  }
  if (THEME_CONSUMERS.length !== OVERTURE_THEMES.length) v.push('theme-count-mismatch');
  return v;
}
export const OVERTURE_THEMES_TRUTH = 'Overture monthly snapshot, DELAYED never live; per-theme licence/share-alike from lanes9-12-overture; plan only, NOT_CONNECTED';