/* Town batch ASIA15-409 x20 (owner Jan 1, 2027: 20 at a time).
 * Next 20 towns (389 -> 409): Agartala..Campbell Bay (India, Tripura/Arunachal Pradesh/Sikkim/Andaman and Nicobar Islands); duplicate-checked 0 in prior town batches, on Bronx pattern:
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

export const TOWN_ASIA15_EXECUTION = 'DISABLED' as const;
export const townAsia15CanExecute = (): false => false;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export interface TownAsia15PlatformDef { id: string; provider: string; url: string; note: string }
const LOCAL_PLATFORMS: TownAsia15PlatformDef[] = [
  { id: 'magicbricks-in', provider: 'Magicbricks India', url: 'https://www.magicbricks.com/', note: 'India official site; link out only.' },
  { id: '99acres-in', provider: '99acres India', url: 'https://www.99acres.com/', note: 'India official site; link out only.' },
  { id: 'housing-in', provider: 'Housing India', url: 'https://housing.com/', note: 'India official site; link out only.' },
];
const ALL_PLATFORMS: TownAsia15PlatformDef[] = [
  ...EXTERIOR_PLATFORMS.map((p) => ({ id: p.id, provider: p.provider, url: p.url, note: p.note })),
  ...LOCAL_PLATFORMS,
];

export interface TownAsia15Def {
  id: string; town: string; area: string; region: string;
  country: string; platformIds: string[];
  lawfulSources: string; cameraHunts: string[];
}
const S = (x: string) => `Official venue/agency public map or plan, ${x}, OSM/Overture footprints — provenance recorded per place.`;
export const TOWN_ASIA15_DEFS: TownAsia15Def[] = [
  { id: 'agartala', town: 'Agartala', area: 'City', region: 'Tripura', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Agartala open data where published'), cameraHunts: ['India NHAI / Tripura PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Agartala public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'udaipur-tripura', town: 'Udaipur Tripura', area: 'City', region: 'Tripura', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Udaipur Tripura open data where published'), cameraHunts: ['India NHAI / Tripura PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Udaipur Tripura public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'dharmanagar', town: 'Dharmanagar', area: 'City', region: 'Tripura', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Dharmanagar open data where published'), cameraHunts: ['India NHAI / Tripura PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Dharmanagar public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'kailashahar', town: 'Kailashahar', area: 'City', region: 'Tripura', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Kailashahar open data where published'), cameraHunts: ['India NHAI / Tripura PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Kailashahar public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'belonia', town: 'Belonia', area: 'City', region: 'Tripura', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Belonia open data where published'), cameraHunts: ['India NHAI / Tripura PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Belonia public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'itanagar', town: 'Itanagar', area: 'City', region: 'Arunachal Pradesh', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Itanagar open data where published'), cameraHunts: ['India NHAI / Arunachal Pradesh PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Itanagar public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'naharlagun', town: 'Naharlagun', area: 'City', region: 'Arunachal Pradesh', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Naharlagun open data where published'), cameraHunts: ['India NHAI / Arunachal Pradesh PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Naharlagun public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'pasighat', town: 'Pasighat', area: 'City', region: 'Arunachal Pradesh', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Pasighat open data where published'), cameraHunts: ['India NHAI / Arunachal Pradesh PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Pasighat public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'tawang', town: 'Tawang', area: 'City', region: 'Arunachal Pradesh', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Tawang open data where published'), cameraHunts: ['India NHAI / Arunachal Pradesh PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Tawang public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'ziro', town: 'Ziro', area: 'City', region: 'Arunachal Pradesh', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Ziro open data where published'), cameraHunts: ['India NHAI / Arunachal Pradesh PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Ziro public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'gangtok', town: 'Gangtok', area: 'City', region: 'Sikkim', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Gangtok open data where published'), cameraHunts: ['India NHAI / Sikkim PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Gangtok public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'namchi', town: 'Namchi', area: 'City', region: 'Sikkim', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Namchi open data where published'), cameraHunts: ['India NHAI / Sikkim PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Namchi public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'gyalshing', town: 'Gyalshing', area: 'City', region: 'Sikkim', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Gyalshing open data where published'), cameraHunts: ['India NHAI / Sikkim PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Gyalshing public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'mangan', town: 'Mangan', area: 'City', region: 'Sikkim', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Mangan open data where published'), cameraHunts: ['India NHAI / Sikkim PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Mangan public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'port-blair', town: 'Port Blair', area: 'City', region: 'Andaman and Nicobar Islands', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Port Blair open data where published'), cameraHunts: ['India NHAI / Andaman and Nicobar Islands PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Port Blair public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'diglipur', town: 'Diglipur', area: 'City', region: 'Andaman and Nicobar Islands', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Diglipur open data where published'), cameraHunts: ['India NHAI / Andaman and Nicobar Islands PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Diglipur public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'rangat', town: 'Rangat', area: 'City', region: 'Andaman and Nicobar Islands', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Rangat open data where published'), cameraHunts: ['India NHAI / Andaman and Nicobar Islands PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Rangat public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'mayabunder', town: 'Mayabunder', area: 'City', region: 'Andaman and Nicobar Islands', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Mayabunder open data where published'), cameraHunts: ['India NHAI / Andaman and Nicobar Islands PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Mayabunder public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'car-nicobar', town: 'Car Nicobar', area: 'City', region: 'Andaman and Nicobar Islands', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Car Nicobar open data where published'), cameraHunts: ['India NHAI / Andaman and Nicobar Islands PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Car Nicobar public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'campbell-bay', town: 'Campbell Bay', area: 'City', region: 'Andaman and Nicobar Islands', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Campbell Bay open data where published'), cameraHunts: ['India NHAI / Andaman and Nicobar Islands PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Campbell Bay public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
];

export interface TownAsia15EnterableRow {
  townId: string; categoryId: string; label: string; botCreator: string;
  townCount: 'UNKNOWN'; patternLabel: EnterableInfoLabel; patternReason: string;
  privateLabel: EnterableInfoLabel; exactSourceNeeded: string;
  huntOwed: string; lawfulSources: string; fallback: string[]; canExecute: false;
}
export interface TownAsia15ExteriorRow {
  townId: string; categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}
export interface TownAsia15Town {
  id: string; town: string; area: string; region: string; country: string;
  pickerPath: string[];
  enterable: TownAsia15EnterableRow[]; exterior: TownAsia15ExteriorRow[];
  platforms: { id: string; provider: string; town: string; use: 'OFFICIAL_LINK_ONLY'; url: string; rateLimit: 'UNKNOWN'; limitLeft: 'UNKNOWN'; note: string; canExecute: false }[];
  cameras: {
    path: string[]; townState: 'GAP_HUNT_OWED';
    countryCoverage: { cls: string; provider: string; note: string };
    hunts: string[]; exclusions: string; pickerGapHunts: string[];
    fallback: string[]; canExecute: false;
  };
  canExecute: false;
}

export const TOWN_ASIA15: TownAsia15Town[] = TOWN_ASIA15_DEFS.map((d) => {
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
export function townAsia15CameraCounts(
  townId: string, model?: CamerasPlacePickerModel | null,
) {
  const def = TOWN_ASIA15_DEFS.find((d) => d.id === townId);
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

export function townAsia15Counts() {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let enterable = 0, exterior = 0, platforms = 0, privateRefused = 0, unknown = 0;
  for (const t of TOWN_ASIA15) {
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
    towns: TOWN_ASIA15.length,
    townNames: TOWN_ASIA15.map((t) => t.town),
    countries: [...new Set(TOWN_ASIA15.map((t) => t.country))],
    enterableRows: enterable, exteriorRows: exterior, platformRows: platforms,
    categoriesPerTown: {
      enterable: ENTERABLE_PLACE_CATEGORIES.length,
      exterior: EXTERIOR_HUNT_CATEGORIES.length,
    },
    labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown: unknown,
    connected: 0, live: 0, execution: TOWN_ASIA15_EXECUTION,
  };
}

export function townAsia15Problems(): string[] {
  const out: string[] = [];
  if (TOWN_ASIA15.length !== 20) out.push('towns must be 20');
  if (new Set(TOWN_ASIA15.map((t) => t.id)).size !== 20) out.push('town ids unique');
  for (const t of TOWN_ASIA15) {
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
    const cam = townAsia15CameraCounts(t.id, null);
    if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
      out.push(`${t.id}: camera counts UNKNOWN without picker evidence`);
    if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
      out.push(`${t.id}: camera fallback NO_DATA`);
    if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
      out.push(`${t.id}: camera hunts + exclusions required`);
    if (t.canExecute !== false) out.push(`${t.id}: canExecute false`);
  }
  if (townAsia15CanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_ASIA15_RULES = [
  'BRONX PATTERN EVERY TOWN, WHOLE WORLD: 21 enterable + 12 exterior categories, counts UNKNOWN until lawful measured source — never zero-for-absence, never invented places/prices/photos.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED honestly 0 per town today; public no-source RECONSTRUCTION labelled in info; private/restricted NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: 3 country-correct platforms per town; search on official site, nothing copied into MTI6.',
  'CAMERAS country -> region -> town: official link-out until rights recorded, transit public exterior only, private/enforcement never hunted, town counts UNKNOWN without picker evidence.',
  'Fallback always ends NO_DATA; execution DISABLED.',
] as const;
