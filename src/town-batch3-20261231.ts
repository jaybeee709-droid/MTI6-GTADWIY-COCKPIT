/* Town batch 3 (owner Dec 31, 2026: keep going, complete
 * everything). Next 10 towns on the Bronx end-to-end pattern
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

export const TOWN_BATCH3_EXECUTION = 'DISABLED' as const;
export const townBatch3CanExecute = (): false => false;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export interface Town3Def {
  id: string; town: string; area: string; county: string;
  state: string; stateCode: string;
  lawfulSources: string; cameraHunts: string[];
}
const MA_SOURCES = 'Official venue/agency public map or plan, MassGIS, Analyze Boston / city open data where published, OSM/Overture footprints — provenance recorded per place.';
const RI_SOURCES = 'Official venue/agency public map or plan, RIGIS, city open data where published, OSM/Overture footprints — provenance recorded per place.';
const CT_SOURCES = 'Official venue/agency public map or plan, CT Open Data / state GIS, city open data where published, OSM/Overture footprints — provenance recorded per place.';
const PA_SOURCES = 'Official venue/agency public map or plan, WPRDC / PASDA, OSM/Overture footprints — provenance recorded per place.';
const MD_SOURCES = 'Official venue/agency public map or plan, Open Baltimore / Maryland iMAP, OSM/Overture footprints — provenance recorded per place.';
const DC_SOURCES = 'Official venue/agency public map or plan, Open Data DC (OCTO), OSM/Overture footprints — provenance recorded per place. Federal/restricted facilities refused NO_DATA, never reconstructed as exact.';
const VA_SOURCES = 'Official venue/agency public map or plan, VGIN / Virginia open data, city open data where published, OSM/Overture footprints — provenance recorded per place.';
const MA_CAM = [
  'MassDOT / 511 Massachusetts official cameras — link-out only until rights/licence recorded.',
  'MBTA public exterior/station-plaza webcams only — never platform CCTV.',
  'City official public webcams only, licence recorded per feed.',
];
const RI_CAM = [
  'RIDOT / 511 Rhode Island official cameras — link-out only until rights/licence recorded.',
  'RIPTA public exterior webcams only — never platform CCTV.',
  'City official public webcams only, licence recorded per feed.',
];
const CT_CAM = [
  'CTDOT / CTroads 511 official cameras — link-out only until rights/licence recorded.',
  'CTtransit public exterior webcams only — never platform CCTV.',
  'City official public webcams only, licence recorded per feed.',
];
const PA_CAM = [
  'PennDOT / 511PA official cameras — link-out only until rights/licence recorded.',
  'Pittsburgh Regional Transit public exterior webcams only — never platform CCTV.',
  'WPRDC official camera layers with licence + attribution recorded.',
];
const MD_CAM = [
  'MDOT / CHART 511 Maryland official cameras — link-out only until rights/licence recorded.',
  'MTA Maryland public exterior webcams only — never platform CCTV.',
  'Open Baltimore official camera layers with licence + attribution recorded.',
];
const DC_CAM = [
  'DDOT official traffic cameras — link-out only until rights/licence recorded.',
  'WMATA public exterior webcams only — never platform CCTV.',
  'Open Data DC official camera layers with licence + attribution recorded; federal/security cameras never hunted.',
];
const VA_CAM = [
  'VDOT / 511 Virginia official cameras — link-out only until rights/licence recorded.',
  'GRTC / Hampton Roads Transit public exterior webcams only — never platform CCTV.',
  'City official public webcams only, licence recorded per feed.',
];

export const TOWN_BATCH3_DEFS: Town3Def[] = [
  { id: 'boston', town: 'Boston', area: 'Suffolk County city', county: 'Suffolk County', state: 'Massachusetts', stateCode: 'MA', lawfulSources: MA_SOURCES, cameraHunts: MA_CAM },
  { id: 'providence', town: 'Providence', area: 'Providence County city', county: 'Providence County', state: 'Rhode Island', stateCode: 'RI', lawfulSources: RI_SOURCES, cameraHunts: RI_CAM },
  { id: 'hartford', town: 'Hartford', area: 'Hartford County city', county: 'Hartford County', state: 'Connecticut', stateCode: 'CT', lawfulSources: CT_SOURCES, cameraHunts: CT_CAM },
  { id: 'bridgeport', town: 'Bridgeport', area: 'Fairfield County city', county: 'Fairfield County', state: 'Connecticut', stateCode: 'CT', lawfulSources: CT_SOURCES, cameraHunts: CT_CAM },
  { id: 'new-haven', town: 'New Haven', area: 'New Haven County city', county: 'New Haven County', state: 'Connecticut', stateCode: 'CT', lawfulSources: CT_SOURCES, cameraHunts: CT_CAM },
  { id: 'pittsburgh', town: 'Pittsburgh', area: 'Allegheny County city', county: 'Allegheny County', state: 'Pennsylvania', stateCode: 'PA', lawfulSources: PA_SOURCES, cameraHunts: PA_CAM },
  { id: 'baltimore', town: 'Baltimore', area: 'Independent city', county: 'Baltimore city', state: 'Maryland', stateCode: 'MD', lawfulSources: MD_SOURCES, cameraHunts: MD_CAM },
  { id: 'washington-dc', town: 'Washington DC', area: 'District city', county: 'District of Columbia', state: 'District of Columbia', stateCode: 'DC', lawfulSources: DC_SOURCES, cameraHunts: DC_CAM },
  { id: 'richmond', town: 'Richmond', area: 'Independent city', county: 'Richmond city', state: 'Virginia', stateCode: 'VA', lawfulSources: VA_SOURCES, cameraHunts: VA_CAM },
  { id: 'norfolk', town: 'Norfolk', area: 'Independent city', county: 'Norfolk city', state: 'Virginia', stateCode: 'VA', lawfulSources: VA_SOURCES, cameraHunts: VA_CAM },
];


export interface TownBatch3EnterableRow {
  townId: string; categoryId: string; label: string; botCreator: string;
  townCount: 'UNKNOWN';
  patternLabel: EnterableInfoLabel; patternReason: string;
  privateLabel: EnterableInfoLabel;
  exactSourceNeeded: string; huntOwed: string; lawfulSources: string;
  fallback: string[]; canExecute: false;
}
export interface TownBatch3ExteriorRow {
  townId: string; categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}

const US_PLATFORM_IDS = ['trulia', 'hotpads', 'zillow', 'redfin', 'realtor', 'rentals-com', 'apartments-com'];
const usaRow = WORLD_CAM_ROWS.find((r) => r.country === 'United States of America') ?? null;

export interface TownBatch3Town {
  id: string; town: string; area: string; county: string;
  state: string; stateCode: string; country: 'United States of America';
  pickerPath: string[];
  enterable: TownBatch3EnterableRow[];
  exterior: TownBatch3ExteriorRow[];
  platforms: { id: string; town: string; use: 'OFFICIAL_LINK_ONLY'; url: string; rateLimit: string; limitLeft: string; note: string; canExecute: false }[];
  cameras: {
    path: string[]; townState: 'GAP_HUNT_OWED';
    countryCoverage: { cls: string; provider: string; note: string };
    hunts: string[]; exclusions: string; pickerGapHunts: string[];
    fallback: string[]; canExecute: false;
  };
  canExecute: false;
}

export const TOWN_BATCH3: TownBatch3Town[] = TOWN_BATCH3_DEFS.map((d) => ({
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
      id: p.id, town: d.stateCode === 'DC' ? 'Washington, DC' : `${d.town}, ${d.stateCode}`, use: 'OFFICIAL_LINK_ONLY' as const,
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
export function townBatch3CameraCounts(
  townId: string, model?: CamerasPlacePickerModel | null,
) {
  const def = TOWN_BATCH3_DEFS.find((d) => d.id === townId);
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

export function townBatch3Counts() {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let enterable = 0, exterior = 0, platforms = 0, privateRefused = 0, unknown = 0;
  for (const t of TOWN_BATCH3) {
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
    towns: TOWN_BATCH3.length,
    townNames: TOWN_BATCH3.map((t) => t.town),
    enterableRows: enterable, exteriorRows: exterior, platformRows: platforms,
    categoriesPerTown: {
      enterable: ENTERABLE_PLACE_CATEGORIES.length,
      exterior: EXTERIOR_HUNT_CATEGORIES.length,
    },
    labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown: unknown,
    connected: 0, live: 0, execution: TOWN_BATCH3_EXECUTION,
  };
}

export function townBatch3Problems(): string[] {
  const out: string[] = [];
  if (TOWN_BATCH3.length !== 10) out.push('towns must be 10');
  if (new Set(TOWN_BATCH3.map((t) => t.id)).size !== 10) out.push('town ids unique');
  for (const t of TOWN_BATCH3) {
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
    const cam = townBatch3CameraCounts(t.id, null);
    if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
      out.push(`${t.id}: camera counts UNKNOWN without picker evidence`);
    if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
      out.push(`${t.id}: camera fallback NO_DATA`);
    if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
      out.push(`${t.id}: camera hunts + exclusions required`);
    if (t.canExecute !== false) out.push(`${t.id}: canExecute false`);
  }
  if (townBatch3CanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_BATCH3_RULES = [
  'BRONX PATTERN EVERY TOWN: 21 enterable + 12 exterior categories, counts UNKNOWN until lawful measured source — never zero-for-absence, never invented places/prices/photos.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED honestly 0 per town today; public no-source RECONSTRUCTION labelled in info; private/restricted NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: 7 US platforms per town; search on official site, nothing copied into MTI6.',
  'CAMERAS USA -> state/district -> town: state 511/DDOT link-out until rights recorded, transit public exterior only, private/enforcement/federal-security never hunted, town counts UNKNOWN without picker evidence.',
  'Fallback always ends NO_DATA; execution DISABLED; Washington DC federal/restricted places refused NO_DATA, never exact reconstruction.',
] as const;
