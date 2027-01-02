/* Town batch ASIA13-369 x20 (owner Jan 1, 2027: 20 at a time).
 * Next 20 towns (349 -> 369): Dibrugarh..Dhemaji (India, Assam); Guwahati already in prior towns, skipped, duplicate-checked 0 in prior town batches, on Bronx pattern:
 * 21 enterable + 12 exterior per town, labels only via
 * enterableInfoLabel (RECONSTRUCTION labelled, private/restricted
 * NO_DATA), counts UNKNOWN never zero, country platforms
 * official-link only (3 local link-out per town), camera hunts
 * lawful official only, fallback NO_DATA.
 * No place/listing/price/photo invented. VERIFIED 0.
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

export const TOWN_ASIA13_EXECUTION = 'DISABLED' as const;
export const townAsia13CanExecute = (): false => false;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export interface TownAsia13PlatformDef { id: string; provider: string; url: string; note: string }
const LOCAL_PLATFORMS: TownAsia13PlatformDef[] = [
  { id: 'magicbricks-in', provider: 'Magicbricks India', url: 'https://www.magicbricks.com/', note: 'India official site; link out only.' },
  { id: '99acres-in', provider: '99acres India', url: 'https://www.99acres.com/', note: 'India official site; link out only.' },
  { id: 'housing-in', provider: 'Housing India', url: 'https://housing.com/', note: 'India official site; link out only.' },
];
const ALL_PLATFORMS: TownAsia13PlatformDef[] = [
  ...EXTERIOR_PLATFORMS.map((p) => ({ id: p.id, provider: p.provider, url: p.url, note: p.note })),
  ...LOCAL_PLATFORMS,
];

export interface TownAsia13Def {
  id: string; town: string; area: string; region: string;
  country: string; platformIds: string[];
  lawfulSources: string; cameraHunts: string[];
}
const S = (x: string) => `Official venue/agency public map or plan, ${x}, OSM/Overture footprints — provenance recorded per place.`;
export const TOWN_ASIA13_DEFS: TownAsia13Def[] = [
  { id: 'dibrugarh', town: 'Dibrugarh', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Dibrugarh open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Dibrugarh public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'silchar', town: 'Silchar', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Silchar open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Silchar public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'jorhat', town: 'Jorhat', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Jorhat open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Jorhat public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'nagaon', town: 'Nagaon', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Nagaon open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Nagaon public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'tinsukia', town: 'Tinsukia', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Tinsukia open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Tinsukia public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'tezpur', town: 'Tezpur', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Tezpur open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Tezpur public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'bongaigaon', town: 'Bongaigaon', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Bongaigaon open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Bongaigaon public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'dhubri', town: 'Dhubri', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Dhubri open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Dhubri public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'diphu', town: 'Diphu', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Diphu open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Diphu public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'north-lakhimpur', town: 'North Lakhimpur', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / North Lakhimpur open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','North Lakhimpur public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'karimganj', town: 'Karimganj', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Karimganj open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Karimganj public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'goalpara', town: 'Goalpara', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Goalpara open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Goalpara public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'barpeta', town: 'Barpeta', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Barpeta open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Barpeta public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'mangaldai', town: 'Mangaldai', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Mangaldai open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Mangaldai public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'sibsagar', town: 'Sibsagar', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Sibsagar open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Sibsagar public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'hailakandi', town: 'Hailakandi', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Hailakandi open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Hailakandi public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'kokrajhar', town: 'Kokrajhar', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Kokrajhar open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Kokrajhar public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'morigaon', town: 'Morigaon', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Morigaon open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Morigaon public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'golaghat', town: 'Golaghat', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Golaghat open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Golaghat public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'dhemaji', town: 'Dhemaji', area: 'City', region: 'Assam', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Dhemaji open data where published'), cameraHunts: ['India NHAI / Assam PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Dhemaji public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
];

export interface TownAsia13EnterableRow {
  townId: string; categoryId: string; label: string; botCreator: string;
  townCount: 'UNKNOWN'; patternLabel: EnterableInfoLabel; patternReason: string;
  privateLabel: EnterableInfoLabel; exactSourceNeeded: string;
  huntOwed: string; lawfulSources: string; fallback: string[]; canExecute: false;
}
export interface TownAsia13ExteriorRow {
  townId: string; categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}
export interface TownAsia13Town {
  id: string; town: string; area: string; region: string; country: string;
  pickerPath: string[];
  enterable: TownAsia13EnterableRow[]; exterior: TownAsia13ExteriorRow[];
  platforms: { id: string; provider: string; town: string; use: 'OFFICIAL_LINK_ONLY'; url: string; rateLimit: 'UNKNOWN'; limitLeft: 'UNKNOWN'; note: string; canExecute: false }[];
  cameras: {
    path: string[]; townState: 'GAP_HUNT_OWED';
    countryCoverage: { cls: string; provider: string; note: string };
    hunts: string[]; exclusions: string; pickerGapHunts: string[];
    fallback: string[]; canExecute: false;
  };
  canExecute: false;
}

export const TOWN_ASIA13: TownAsia13Town[] = TOWN_ASIA13_DEFS.map((d) => {
  const countryRow = WORLD_CAM_ROWS.find((r) => r.country === d.country) ?? null;
  return {
    id: d.id, town: d.town, area: d.area, region: d.region, country: d.country,
    pickerPath: [d.country, d.region, d.town],
    enterable: ENTERABLE_PLACE_CATEGORIES.map((c) => {
      const pattern = enterableInfoLabel({ categoryId: c.id });
      const priv = enterableInfoLabel({ categoryId: c.id, sensitivity: 'PRIVATE' });
      return {
        townId: d.id, categoryId: c.id, label: c.label, botCreator: c.botCreator,
        townCount: 'UNKNOWN' as const, patternLabel: pattern.label, patternReason: pattern.reason,
        privateLabel: priv.label, exactSourceNeeded: c.exactSourceNeeded,
        huntOwed: `${d.town} ${c.label}: lawful public source hunt owed before any exact/VERIFIED claim; until then bot-built RECONSTRUCTION labelled in info.`,
        lawfulSources: d.lawfulSources, fallback: FB, canExecute: false as const,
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
    platforms: d.platformIds.map((pid) => {
      const p = ALL_PLATFORMS.find((x) => x.id === pid);
      if (!p) throw new Error(`unknown platform ${pid}`);
      return {
        id: p.id, provider: p.provider, town: `${d.town}, ${d.country}`,
        use: 'OFFICIAL_LINK_ONLY' as const, url: p.url,
        rateLimit: 'UNKNOWN' as const, limitLeft: 'UNKNOWN' as const,
        note: `${p.note} ${d.town} search happens on the official site; no listing, price or photo copied into MTI6.`,
        canExecute: false as const,
      };
    }),
    cameras: {
      path: [d.country, d.region, d.town],
      townState: 'GAP_HUNT_OWED' as const,
      countryCoverage: countryRow
        ? { cls: countryRow.cls, provider: countryRow.provider, note: countryRow.note }
        : { cls: 'NO_DATA_GAP', provider: 'UNKNOWN', note: `No ${d.country} coverage row on record.` },
      hunts: d.cameraHunts, exclusions: EXCLUSIONS,
      pickerGapHunts: CAMERA_GAP_HUNTS.filter((h) => h.id.startsWith('gap-picker')).map((h) => h.id),
      fallback: CAM_FB, canExecute: false as const,
    },
    canExecute: false as const,
  };
});

/** Town camera counts only from injected picker evidence. */
export function townAsia13CameraCounts(
  townId: string, model?: CamerasPlacePickerModel | null,
) {
  const def = TOWN_ASIA13_DEFS.find((d) => d.id === townId);
  const country = def ? model?.countries.find((c) => c.name === def.country) : undefined;
  const region = def ? country?.states.find((s) => s.name === def.region) : undefined;
  const town = def ? region?.towns.find((t) => t.town.town === def.town) : undefined;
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

export function townAsia13Counts() {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let enterable = 0, exterior = 0, platforms = 0, privateRefused = 0, unknown = 0;
  for (const t of TOWN_ASIA13) {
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
    towns: TOWN_ASIA13.length,
    townNames: TOWN_ASIA13.map((t) => t.town),
    countries: [...new Set(TOWN_ASIA13.map((t) => t.country))],
    enterableRows: enterable, exteriorRows: exterior, platformRows: platforms,
    categoriesPerTown: {
      enterable: ENTERABLE_PLACE_CATEGORIES.length,
      exterior: EXTERIOR_HUNT_CATEGORIES.length,
    },
    labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown: unknown,
    connected: 0, live: 0, execution: TOWN_ASIA13_EXECUTION,
  };
}

export function townAsia13Problems(): string[] {
  const out: string[] = [];
  if (TOWN_ASIA13.length !== 20) out.push('towns must be 20');
  if (new Set(TOWN_ASIA13.map((t) => t.id)).size !== 20) out.push('town ids unique');
  for (const t of TOWN_ASIA13) {
    if (new Set(t.enterable.map((r) => r.categoryId)).size !== ENTERABLE_PLACE_CATEGORIES.length)
      out.push(`${t.id}: enterable categories not exactly once`);
    if (new Set(t.exterior.map((r) => r.categoryId)).size !== EXTERIOR_HUNT_CATEGORIES.length)
      out.push(`${t.id}: exterior categories not exactly once`);
    const want = 3;
    if (t.platforms.length !== want) out.push(`${t.id}: country platforms must be ${want}`);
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
    const cam = townAsia13CameraCounts(t.id, null);
    if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
      out.push(`${t.id}: camera counts UNKNOWN without picker evidence`);
    if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
      out.push(`${t.id}: camera fallback NO_DATA`);
    if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
      out.push(`${t.id}: camera hunts + exclusions required`);
    if (t.canExecute !== false) out.push(`${t.id}: canExecute false`);
  }
  if (townAsia13CanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_ASIA13_RULES = [
  'BRONX PATTERN EVERY TOWN, WHOLE WORLD: 21 enterable + 12 exterior categories, counts UNKNOWN until lawful measured source — never zero-for-absence, never invented places/prices/photos.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED honestly 0 per town today; public no-source RECONSTRUCTION labelled in info; private/restricted NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: 3 country-correct platforms per town; search on official site, nothing copied into MTI6.',
  'CAMERAS country -> region -> town: official link-out until rights recorded, transit public exterior only, private/enforcement never hunted, town counts UNKNOWN without picker evidence.',
  'Fallback always ends NO_DATA; execution DISABLED.',
] as const;
