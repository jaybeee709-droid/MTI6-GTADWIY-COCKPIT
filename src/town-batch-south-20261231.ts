/* Town batch South/West (owner Dec 31, 2026: keep going, complete
 * everything). Next 10 towns: Atlanta, Charlotte, Miami, Orlando,
 * Tampa, New Orleans, Houston, Dallas, Austin, Phoenix on the Bronx end-to-end pattern
 * (town-end-to-end-bronx.ts): same 21 enterable + 12 exterior
 * categories per town, labels only via enterableInfoLabel
 * (RECONSTRUCTION labelled in info, private/restricted NO_DATA),
 * counts UNKNOWN until a lawful measured source lands (never
 * zero-for-absence), 7 US platforms official-link only, camera
 * hunts per town lawful official only, fallback ends NO_DATA.
 *
 * NO DUPLICATES / NO INVENTION: joins enterable-places.ts,
 * exterior-town-fill.ts, camera-gap-hunts.ts,
 * research2928-worldcams.ts; picker type-only like Bronx.
 * No place, listing, price, photo, menu or feed invented for
 * any town. VERIFIED honestly 0 per town today.
 * Execution DISABLED. */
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

export const TOWN_SOUTH_EXECUTION = 'DISABLED' as const;
export const townSouthCanExecute = (): false => false;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export interface TownSouthDef {
  id: string; town: string; area: string; county: string;
  state: string; stateCode: string;
  lawfulSources: string; cameraHunts: string[];
}
const GA_SOURCES = 'Official venue/agency public map or plan, Georgia GIS / Atlanta open data where published, OSM/Overture footprints — provenance recorded per place.';
const NC_SOURCES = 'Official venue/agency public map or plan, NC OneMap / Charlotte open data where published, OSM/Overture footprints — provenance recorded per place.';
const FL_SOURCES = 'Official venue/agency public map or plan, Florida FGDL / city-county open data where published, OSM/Overture footprints — provenance recorded per place.';
const LA_SOURCES = 'Official venue/agency public map or plan, Louisiana GIS / New Orleans open data where published, OSM/Overture footprints — provenance recorded per place.';
const TX_SOURCES = 'Official venue/agency public map or plan, TxGIO / city open data where published, OSM/Overture footprints — provenance recorded per place.';
const AZ_SOURCES = 'Official venue/agency public map or plan, AZGeo / Phoenix open data where published, OSM/Overture footprints — provenance recorded per place.';
const GA_CAM = [
  'GDOT / 511 Georgia official cameras — link-out only until rights/licence recorded.',
  'MARTA public exterior/station-plaza webcams only — never platform CCTV.',
  'City official public webcams only, licence recorded per feed.',
];
const NC_CAM = [
  'NCDOT / DriveNC 511 official cameras — link-out only until rights/licence recorded.',
  'CATS public exterior/station-plaza webcams only — never platform CCTV.',
  'City official public webcams only, licence recorded per feed.',
];
const FL_CAM = [
  'FDOT / FL511 official cameras — link-out only until rights/licence recorded.',
  'Local transit public exterior webcams only (Miami-Dade Transit / LYNX / HART) — never platform CCTV.',
  'City-county official public webcams only, licence recorded per feed.',
];
const LA_CAM = [
  'LaDOTD / 511 Louisiana official cameras — link-out only until rights/licence recorded.',
  'RTA New Orleans public exterior webcams only — never platform CCTV.',
  'City official public webcams only, licence recorded per feed.',
];
const TX_CAM = [
  'TxDOT / DriveTexas 511 official cameras — link-out only until rights/licence recorded.',
  'Local transit public exterior webcams only (METRO Houston / DART / CapMetro) — never platform CCTV.',
  'City official public webcams only, licence recorded per feed.',
];
const AZ_CAM = [
  'ADOT / AZ511 official cameras — link-out only until rights/licence recorded.',
  'Valley Metro public exterior/station-plaza webcams only — never platform CCTV.',
  'City official public webcams only, licence recorded per feed.',
];

export const TOWN_SOUTH_DEFS: TownSouthDef[] = [
  { id: 'atlanta', town: 'Atlanta', area: 'Fulton County city', county: 'Fulton County', state: 'Georgia', stateCode: 'GA', lawfulSources: GA_SOURCES, cameraHunts: GA_CAM },
  { id: 'charlotte', town: 'Charlotte', area: 'Mecklenburg County city', county: 'Mecklenburg County', state: 'North Carolina', stateCode: 'NC', lawfulSources: NC_SOURCES, cameraHunts: NC_CAM },
  { id: 'miami', town: 'Miami', area: 'Miami-Dade County city', county: 'Miami-Dade County', state: 'Florida', stateCode: 'FL', lawfulSources: FL_SOURCES, cameraHunts: FL_CAM },
  { id: 'orlando', town: 'Orlando', area: 'Orange County city', county: 'Orange County', state: 'Florida', stateCode: 'FL', lawfulSources: FL_SOURCES, cameraHunts: FL_CAM },
  { id: 'tampa', town: 'Tampa', area: 'Hillsborough County city', county: 'Hillsborough County', state: 'Florida', stateCode: 'FL', lawfulSources: FL_SOURCES, cameraHunts: FL_CAM },
  { id: 'new-orleans', town: 'New Orleans', area: 'Orleans Parish city', county: 'Orleans Parish', state: 'Louisiana', stateCode: 'LA', lawfulSources: LA_SOURCES, cameraHunts: LA_CAM },
  { id: 'houston', town: 'Houston', area: 'Harris County city', county: 'Harris County', state: 'Texas', stateCode: 'TX', lawfulSources: TX_SOURCES, cameraHunts: TX_CAM },
  { id: 'dallas', town: 'Dallas', area: 'Dallas County city', county: 'Dallas County', state: 'Texas', stateCode: 'TX', lawfulSources: TX_SOURCES, cameraHunts: TX_CAM },
  { id: 'austin', town: 'Austin', area: 'Travis County city', county: 'Travis County', state: 'Texas', stateCode: 'TX', lawfulSources: TX_SOURCES, cameraHunts: TX_CAM },
  { id: 'phoenix', town: 'Phoenix', area: 'Maricopa County city', county: 'Maricopa County', state: 'Arizona', stateCode: 'AZ', lawfulSources: AZ_SOURCES, cameraHunts: AZ_CAM },
];


export interface TownSouthEnterableRow {
  townId: string; categoryId: string; label: string; botCreator: string;
  townCount: 'UNKNOWN';
  patternLabel: EnterableInfoLabel; patternReason: string;
  privateLabel: EnterableInfoLabel;
  exactSourceNeeded: string; huntOwed: string; lawfulSources: string;
  fallback: string[]; canExecute: false;
}
export interface TownSouthExteriorRow {
  townId: string; categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}

const US_PLATFORM_IDS = ['trulia', 'hotpads', 'zillow', 'redfin', 'realtor', 'rentals-com', 'apartments-com'];
const usaRow = WORLD_CAM_ROWS.find((r) => r.country === 'United States of America') ?? null;

export interface TownSouthTown {
  id: string; town: string; area: string; county: string;
  state: string; stateCode: string; country: 'United States of America';
  pickerPath: string[];
  enterable: TownSouthEnterableRow[];
  exterior: TownSouthExteriorRow[];
  platforms: { id: string; town: string; use: 'OFFICIAL_LINK_ONLY'; url: string; rateLimit: string; limitLeft: string; note: string; canExecute: false }[];
  cameras: {
    path: string[]; townState: 'GAP_HUNT_OWED';
    countryCoverage: { cls: string; provider: string; note: string };
    hunts: string[]; exclusions: string; pickerGapHunts: string[];
    fallback: string[]; canExecute: false;
  };
  canExecute: false;
}

export const TOWN_SOUTH: TownSouthTown[] = TOWN_SOUTH_DEFS.map((d) => ({
  id: d.id, town: d.town, area: d.area, county: d.county,
  state: d.state, stateCode: d.stateCode, country: 'United States of America',
  pickerPath: ['United States of America', d.state, d.town],
  enterable: ENTERABLE_PLACE_CATEGORIES.map((c) => {
    const pattern = enterableInfoLabel({ categoryId: c.id });
    const priv = enterableInfoLabel({ categoryId: c.id, sensitivity: 'PRIVATE' });
    return {
      townId: d.id, categoryId: c.id, label: c.label, botCreator: c.botCreator,
      townCount: 'UNKNOWN' as const,
      patternLabel: pattern.label, patternReason: pattern.reason,
      privateLabel: priv.label,
      exactSourceNeeded: c.exactSourceNeeded,
      huntOwed: `${d.town} ${c.label}: lawful public source hunt owed before any exact/VERIFIED claim; until then bot-built RECONSTRUCTION labelled in info.`,
      lawfulSources: d.lawfulSources,
      fallback: FB, canExecute: false as const,
    };
  }),
  exterior: EXTERIOR_HUNT_CATEGORIES.map((c) => ({
    townId: d.id, categoryId: c.id, label: c.label,
    townCount: 'UNKNOWN' as const, buildingCount: 'UNKNOWN' as const,
    huntOwed: `${d.town} ${c.label}: ${c.hunt}`,
    lawfulSources: `${c.lawfulSources} ${d.town}: ${d.lawfulSources}`,
    refused: c.refused, floorplanRule: c.floorplanRule,
    fallback: c.fallback, canExecute: false as const,
  })),
  platforms: EXTERIOR_PLATFORMS
    .filter((p) => US_PLATFORM_IDS.includes(p.id))
    .map((p) => ({
      id: p.id, town: `${d.town}, ${d.stateCode}`, use: 'OFFICIAL_LINK_ONLY' as const,
      url: p.url, rateLimit: p.rateLimit, limitLeft: p.limitLeft,
      note: `${p.note} ${d.town} search happens on the official site; no listing, price or photo copied into MTI6.`,
      canExecute: false as const,
    })),
  cameras: {
    path: ['United States of America', d.state, d.town],
    townState: 'GAP_HUNT_OWED' as const,
    countryCoverage: usaRow
      ? { cls: usaRow.cls, provider: usaRow.provider, note: usaRow.note }
      : { cls: 'NO_DATA_GAP', provider: 'UNKNOWN', note: 'No USA coverage row on record.' },
    hunts: d.cameraHunts,
    exclusions: EXCLUSIONS,
    pickerGapHunts: CAMERA_GAP_HUNTS.filter((h) => h.id.startsWith('gap-picker')).map((h) => h.id),
    fallback: CAM_FB, canExecute: false as const,
  },
  canExecute: false as const,
}));

/** Town camera counts only from injected picker evidence. */
export function townSouthCameraCounts(
  townId: string, model?: CamerasPlacePickerModel | null,
) {
  const def = TOWN_SOUTH_DEFS.find((d) => d.id === townId);
  const country = model?.countries.find((c) => c.name === 'USA' || c.name === 'United States of America');
  const state = def ? country?.states.find((s) => s.name === def.state) : undefined;
  const town = def ? state?.towns.find((t) => t.town.town === def.town) : undefined;
  if (!town) {
    return {
      wired: 'UNKNOWN' as const, catalog: 'UNKNOWN' as const,
      faded: 'UNKNOWN' as const, gap: 'UNKNOWN' as const,
      source: `No ${def?.town ?? townId} town node in picker model / none injected: counts UNKNOWN (never zero-for-absence), hunt owed.`,
    };
  }
  const c = town.countsByMedia['live-cameras'];
  return {
    wired: c.wired, catalog: c.catalog, faded: c.faded, gap: c.gap,
    source: `Derived from injected cameras-place-picker model for ${def?.town}.`,
  };
}

export function townSouthCounts() {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let enterable = 0, exterior = 0, platforms = 0, privateRefused = 0, unknown = 0;
  for (const t of TOWN_SOUTH) {
    enterable += t.enterable.length; exterior += t.exterior.length;
    platforms += t.platforms.length;
    for (const r of t.enterable) {
      labelSplit[r.patternLabel]++;
      if (r.privateLabel === 'NO_DATA') privateRefused++;
      if (r.townCount === 'UNKNOWN') unknown++;
    }
    unknown += t.exterior.filter((r) => r.townCount === 'UNKNOWN').length;
  }
  return {
    towns: TOWN_SOUTH.length,
    townNames: TOWN_SOUTH.map((t) => t.town),
    enterableRows: enterable, exteriorRows: exterior, platformRows: platforms,
    categoriesPerTown: {
      enterable: ENTERABLE_PLACE_CATEGORIES.length,
      exterior: EXTERIOR_HUNT_CATEGORIES.length,
    },
    labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown: unknown,
    connected: 0, live: 0, execution: TOWN_SOUTH_EXECUTION,
  };
}

export function townSouthProblems(): string[] {
  const out: string[] = [];
  if (TOWN_SOUTH.length !== 10) out.push('towns must be 10');
  if (new Set(TOWN_SOUTH.map((t) => t.id)).size !== 10) out.push('town ids unique');
  for (const t of TOWN_SOUTH) {
    if (new Set(t.enterable.map((r) => r.categoryId)).size !== ENTERABLE_PLACE_CATEGORIES.length)
      out.push(`${t.id}: enterable categories not exactly once`);
    if (new Set(t.exterior.map((r) => r.categoryId)).size !== EXTERIOR_HUNT_CATEGORIES.length)
      out.push(`${t.id}: exterior categories not exactly once`);
    if (t.platforms.length !== 7) out.push(`${t.id}: US platforms must be 7`);
    for (const r of t.enterable) {
      if (r.townCount !== 'UNKNOWN') out.push(`${t.id}/${r.categoryId}: count UNKNOWN until measured`);
      if (r.patternLabel === 'VERIFIED') out.push(`${t.id}/${r.categoryId}: VERIFIED without source`);
      if (r.privateLabel !== 'NO_DATA') out.push(`${t.id}/${r.categoryId}: private must refuse NO_DATA`);
      if (r.fallback[r.fallback.length - 1] !== 'NO_DATA') out.push(`${t.id}/${r.categoryId}: fallback NO_DATA`);
      if (r.canExecute !== false || !r.huntOwed || !r.lawfulSources)
        out.push(`${t.id}/${r.categoryId}: honest row required`);
    }
    for (const r of t.exterior) {
      if (r.townCount !== 'UNKNOWN' || r.buildingCount !== 'UNKNOWN')
        out.push(`${t.id}/${r.categoryId}: exterior counts UNKNOWN`);
      if (!r.floorplanRule.includes('RECONSTRUCTION'))
        out.push(`${t.id}/${r.categoryId}: reconstruction label required`);
      if (r.fallback[r.fallback.length - 1] !== 'NO_DATA' || r.canExecute !== false)
        out.push(`${t.id}/${r.categoryId}: fallback/execute honest`);
    }
    for (const p of t.platforms) {
      if (p.use !== 'OFFICIAL_LINK_ONLY' || !p.url.startsWith('https://'))
        out.push(`${t.id}/${p.id}: official https link-out only`);
      if (p.rateLimit !== 'UNKNOWN' || p.limitLeft !== 'UNKNOWN')
        out.push(`${t.id}/${p.id}: rate/limit UNKNOWN honest`);
    }
    const cam = townSouthCameraCounts(t.id, null);
    if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
      out.push(`${t.id}: camera counts UNKNOWN without picker evidence`);
    if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
      out.push(`${t.id}: camera fallback NO_DATA`);
    if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
      out.push(`${t.id}: camera hunts + exclusions required`);
    if (t.canExecute !== false) out.push(`${t.id}: canExecute false`);
  }
  if (townSouthCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_SOUTH_RULES = [
  'BRONX PATTERN EVERY TOWN: 21 enterable + 12 exterior categories, counts UNKNOWN until lawful measured source — never zero-for-absence, never invented places/prices/photos.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED honestly 0 per town today; public no-source RECONSTRUCTION labelled in info; private/restricted NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: 7 US platforms per town; search on official site, nothing copied into MTI6.',
  'CAMERAS USA -> state -> town: state 511 link-out until rights recorded, transit public exterior only, private/enforcement never hunted, town counts UNKNOWN without picker evidence.',
  'Fallback always ends NO_DATA; execution DISABLED; restricted places refused NO_DATA, never exact reconstruction.',
] as const;
