/* One town end-to-end pattern: Bronx, NY (owner Dec 30-31, 2026:
 * enterable exact only when VERIFIED else bot-built labelled
 * RECONSTRUCTION in info; cameras country->state->town->categories
 * with counts; exterior town-by-town official links/lawful facts
 * only, no scraping past rules or copied photos).
 *
 * AUDIT / NO DUPLICATES: this file builds no new engine. It joins
 * enterable-places.ts (21 categories + enterableInfoLabel),
 * exterior-town-fill.ts (15 platforms / 12 hunt categories),
 * camera-gap-hunts.ts (lawful hunts, 129 gaps) and the
 * cameras-place-picker.ts hierarchy (type-only import: that module
 * uses extensionless imports, so the picker model is injected by
 * the panel instead of imported at runtime here).
 *
 * HONESTY: no Bronx listing, price, photo, place, menu or feed is
 * invented. Every town count is UNKNOWN (never zero-for-absence)
 * until a lawful measured source lands. VERIFIED is honestly 0:
 * no verified Bronx source is on record in these registries.
 * Fallback always ends NO_DATA. Execution DISABLED. */
import {
  ENTERABLE_PLACE_CATEGORIES, enterableInfoLabel,
  type EnterableInfoLabel,
} from './enterable-places.ts';
import {
  EXTERIOR_PLATFORMS, EXTERIOR_HUNT_CATEGORIES,
} from './exterior-town-fill.ts';
import { CAMERA_GAP_HUNTS } from './camera-gap-hunts.ts';
import { WORLD_CAM_ROWS } from './research2928-worldcams.ts';
import type { CamerasPlacePickerModel } from './cameras-place-picker';

export const TOWN_BRONX_EXECUTION = 'DISABLED' as const;
export const townBronxCanExecute = (): false => false;

export const TOWN_BRONX = {
  town: 'Bronx', state: 'New York', country: 'United States of America',
  pickerPath: ['United States of America', 'New York', 'Bronx'],
  patternFor: 'Every next town copies this shape: same 21 enterable + 12 exterior categories, its own lawful sources, counts UNKNOWN until measured, labels only via enterableInfoLabel.',
} as const;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];

/* ---- 1. Enterable: all 21 categories, pattern row each ---- */
export interface TownEnterableRow {
  categoryId: string; label: string; botCreator: string;
  /** Places catalogued in Bronx for this category: unmeasured. */
  townCount: 'UNKNOWN';
  /** Public pattern, no verified source on record. */
  patternLabel: EnterableInfoLabel; patternReason: string;
  /** Same category, private/restricted, no owner source: refused. */
  privateLabel: EnterableInfoLabel;
  exactSourceNeeded: string; huntOwed: string; lawfulSources: string;
  fallback: string[]; canExecute: false;
}
export const TOWN_BRONX_ENTERABLE: TownEnterableRow[] =
  ENTERABLE_PLACE_CATEGORIES.map((c) => {
    const pattern = enterableInfoLabel({ categoryId: c.id });
    const priv = enterableInfoLabel({ categoryId: c.id, sensitivity: 'PRIVATE' });
    return {
      categoryId: c.id, label: c.label, botCreator: c.botCreator,
      townCount: 'UNKNOWN',
      patternLabel: pattern.label, patternReason: pattern.reason,
      privateLabel: priv.label,
      exactSourceNeeded: c.exactSourceNeeded,
      huntOwed: `Bronx ${c.label}: lawful public source hunt owed before any exact/VERIFIED claim; until then bot-built RECONSTRUCTION labelled in info.`,
      lawfulSources: 'Official venue/agency public map or plan, NYC Open Data, OSM/Overture footprints — provenance recorded per place.',
      fallback: FB, canExecute: false,
    };
  });

/* ---- 2. Exterior: all 12 hunt categories + 7 US platforms ---- */
export interface TownExteriorRow {
  categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}
export const TOWN_BRONX_EXTERIOR: TownExteriorRow[] =
  EXTERIOR_HUNT_CATEGORIES.map((c) => ({
    categoryId: c.id, label: c.label,
    townCount: 'UNKNOWN', buildingCount: 'UNKNOWN',
    huntOwed: `Bronx ${c.label}: ${c.hunt}`,
    lawfulSources: `${c.lawfulSources} Bronx: NYC Open Data / official agency pages where licence allows.`,
    refused: c.refused, floorplanRule: c.floorplanRule,
    fallback: c.fallback, canExecute: false,
  }));

const US_PLATFORM_IDS = ['trulia', 'hotpads', 'zillow', 'redfin', 'realtor', 'rentals-com', 'apartments-com'];
export const TOWN_BRONX_PLATFORMS = EXTERIOR_PLATFORMS
  .filter((p) => US_PLATFORM_IDS.includes(p.id))
  .map((p) => ({
    ...p, town: 'Bronx, NY',
    use: 'OFFICIAL_LINK_ONLY' as const,
    note: `${p.note} Bronx search happens on the official site; no listing, price or photo copied into MTI6.`,
    canExecute: false as const,
  }));

/* ---- 3. Cameras: USA -> New York -> Bronx ---- */
const usaRow = WORLD_CAM_ROWS.find((r) => r.country === 'United States of America') ?? null;
export interface TownCameraCounts {
  wired: number | 'UNKNOWN'; catalog: number | 'UNKNOWN';
  faded: number | 'UNKNOWN'; gap: number | 'UNKNOWN';
  source: string;
}
/** Town counts derive only from an injected picker model that
 *  actually contains Bronx; otherwise UNKNOWN, never zero. */
export function townBronxCameraCounts(
  model?: CamerasPlacePickerModel | null,
): TownCameraCounts {
  const country = model?.countries.find((c) => c.name === 'USA' || c.name === TOWN_BRONX.country);
  const state = country?.states.find((s) => s.name === TOWN_BRONX.state);
  const town = state?.towns.find((t) => t.town.town === TOWN_BRONX.town);
  if (!town) {
    return {
      wired: 'UNKNOWN', catalog: 'UNKNOWN', faded: 'UNKNOWN', gap: 'UNKNOWN',
      source: 'No Bronx town node in picker model / none injected: town camera counts UNKNOWN (never zero-for-absence), hunt owed.',
    };
  }
  const c = town.countsByMedia['live-cameras'];
  return {
    wired: c.wired, catalog: c.catalog, faded: c.faded, gap: c.gap,
    source: 'Derived from injected cameras-place-picker model, live-cameras counts for Bronx town node.',
  };
}

export const TOWN_BRONX_CAMERAS = {
  path: TOWN_BRONX.pickerPath,
  countryCoverage: usaRow
    ? { cls: usaRow.cls, provider: usaRow.provider, note: usaRow.note }
    : { cls: 'NO_DATA_GAP', provider: 'UNKNOWN', note: 'No USA coverage row on record.' },
  /** Recorded in repo: NYC/NY agreement-blocked, 511NY blocked
   *  until approved (world-landmarks-feeds gap-511ny). */
  townState: 'GAP_HUNT_OWED' as const,
  hunts: [
    'NYSDOT / 511NY official cameras — application/agreement blocked until approved; link-out only until rights recorded.',
    'MTA public exterior/station-plaza webcams only — never platform CCTV.',
    'NYC Open Data official camera layers with licence + attribution recorded.',
  ],
  exclusions: 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.',
  pickerGapHunts: CAMERA_GAP_HUNTS
    .filter((h) => h.id.startsWith('gap-picker'))
    .map((h) => h.id),
  fallback: ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'],
  canExecute: false as const,
};

export function townBronxCounts(model?: CamerasPlacePickerModel | null) {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  for (const r of TOWN_BRONX_ENTERABLE) labelSplit[r.patternLabel]++;
  return {
    town: 'Bronx, NY',
    enterableCategories: TOWN_BRONX_ENTERABLE.length,
    exteriorCategories: TOWN_BRONX_EXTERIOR.length,
    platforms: TOWN_BRONX_PLATFORMS.length,
    labelSplit,
    privateRefused: TOWN_BRONX_ENTERABLE.filter((r) => r.privateLabel === 'NO_DATA').length,
    verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown:
      TOWN_BRONX_ENTERABLE.filter((r) => r.townCount === 'UNKNOWN').length
      + TOWN_BRONX_EXTERIOR.filter((r) => r.townCount === 'UNKNOWN').length,
    cameras: townBronxCameraCounts(model),
    connected: 0, live: 0, execution: TOWN_BRONX_EXECUTION,
  };
}

export function townBronxProblems(): string[] {
  const out: string[] = [];
  const ids = (rows: { categoryId: string }[]) => rows.map((r) => r.categoryId);
  if (new Set(ids(TOWN_BRONX_ENTERABLE)).size !== ENTERABLE_PLACE_CATEGORIES.length)
    out.push('enterable categories not exactly once');
  if (new Set(ids(TOWN_BRONX_EXTERIOR)).size !== EXTERIOR_HUNT_CATEGORIES.length)
    out.push('exterior categories not exactly once');
  if (TOWN_BRONX_PLATFORMS.length !== 7) out.push('US platforms must be 7');
  for (const r of TOWN_BRONX_ENTERABLE) {
    if (r.townCount !== 'UNKNOWN') out.push(`${r.categoryId}: town count must stay UNKNOWN until measured`);
    if (r.patternLabel === 'VERIFIED') out.push(`${r.categoryId}: VERIFIED without verified source`);
    if (r.privateLabel !== 'NO_DATA') out.push(`${r.categoryId}: private must refuse NO_DATA`);
    if (r.fallback[r.fallback.length - 1] !== 'NO_DATA') out.push(`${r.categoryId}: fallback must end NO_DATA`);
    if (r.canExecute !== false) out.push(`${r.categoryId}: canExecute must be false`);
    if (!r.huntOwed || !r.lawfulSources) out.push(`${r.categoryId}: hunt + lawful sources required`);
  }
  for (const r of TOWN_BRONX_EXTERIOR) {
    if (r.townCount !== 'UNKNOWN' || r.buildingCount !== 'UNKNOWN')
      out.push(`${r.categoryId}: exterior counts UNKNOWN until measured`);
    if (!r.floorplanRule.includes('RECONSTRUCTION')) out.push(`${r.categoryId}: reconstruction label required`);
    if (r.fallback[r.fallback.length - 1] !== 'NO_DATA') out.push(`${r.categoryId}: fallback must end NO_DATA`);
    if (r.canExecute !== false) out.push(`${r.categoryId}: canExecute must be false`);
  }
  for (const p of TOWN_BRONX_PLATFORMS) {
    if (p.use !== 'OFFICIAL_LINK_ONLY' || !p.url.startsWith('https://'))
      out.push(`${p.id}: official https link-out only`);
    if (p.rateLimit !== 'UNKNOWN' || p.limitLeft !== 'UNKNOWN')
      out.push(`${p.id}: rate/limit UNKNOWN honest`);
  }
  const cam = townBronxCameraCounts(null);
  if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
    out.push('camera town counts must be UNKNOWN without picker evidence');
  if (TOWN_BRONX_CAMERAS.fallback[TOWN_BRONX_CAMERAS.fallback.length - 1] !== 'NO_DATA')
    out.push('camera fallback must end NO_DATA');
  if (townBronxCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_BRONX_RULES = [
  'ONE TOWN PATTERN: 21 enterable + 12 exterior categories every town, counts UNKNOWN until a lawful measured source lands — never zero-for-absence, never invented.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED needs verified source + public/owner consent (Bronx honestly 0 today); public no-source = RECONSTRUCTION labelled in info; private/restricted = NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: 7 US platforms link out for Bronx; no scraping past rules, no copied listing photos/plans/prices.',
  'CAMERAS USA -> New York -> Bronx: country wired via State DOTs/511, NYC/NY agreement-blocked and 511NY blocked until approved; town counts UNKNOWN without picker evidence; private/enforcement cameras never hunted.',
  'Fallback always ends NO_DATA; execution DISABLED; next towns copy this shape with their own lawful sources.',
] as const;
