/* Town batch EASTCOAST1 x20 (owner Jan 2, 2027: South Beach Miami + whole east coast of United States, 20 at a time, south to north).
 * Batch 1 of east-coast series: South Beach Miami..Cocoa Beach (Florida); duplicate-checked exact town names all 0 hits in src/, no substitutions, on Bronx pattern:
 * 21 enterable + 12 exterior per town, labels only via
 * enterableInfoLabel (RECONSTRUCTION labelled, private/restricted
 * NO_DATA), counts UNKNOWN never zero, platforms
 * official-link only (Zillow/Redfin/Realtor link-out), camera hunts
 * USA -> Florida -> town lawful official only, fallback NO_DATA.
 * Neighborhoods whole community ghetto to suburbs, respectful.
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

export const TOWN_EASTCOAST1_EXECUTION = 'DISABLED' as const;
export const townEastCoast1CanExecute = (): false => false;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export interface TownEastCoast1PlatformDef { id: string; provider: string; url: string; note: string }
const LOCAL_PLATFORMS: TownEastCoast1PlatformDef[] = [];
const ALL_PLATFORMS: TownEastCoast1PlatformDef[] = [
  ...EXTERIOR_PLATFORMS.map((p) => ({ id: p.id, provider: p.provider, url: p.url, note: p.note })),
  ...LOCAL_PLATFORMS,
];

export interface TownEastCoast1Def {
  id: string; town: string; area: string; region: string;
  country: string; platformIds: string[];
  lawfulSources: string; cameraHunts: string[];
}
const S = (x: string) => `Official venue/agency public map or plan, ${x}, OSM/Overture footprints — provenance recorded per place.`;
export const TOWN_EASTCOAST1_DEFS: TownEastCoast1Def[] = [
  { id: 'south-beach-miami', town: 'South Beach Miami', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / South Beach Miami data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','South Beach Miami public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'miami-beach', town: 'Miami Beach', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Miami Beach data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Miami Beach public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'brickell-miami', town: 'Brickell Miami', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Brickell Miami data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Brickell Miami public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'wynwood-miami', town: 'Wynwood Miami', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Wynwood Miami data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Wynwood Miami public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'coral-gables', town: 'Coral Gables', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Coral Gables data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Coral Gables public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'coconut-grove', town: 'Coconut Grove', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Coconut Grove data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Coconut Grove public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'key-west', town: 'Key West', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Key West data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Key West public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'key-largo', town: 'Key Largo', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Key Largo data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Key Largo public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'fort-lauderdale', town: 'Fort Lauderdale', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Fort Lauderdale data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Fort Lauderdale public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'hollywood-florida', town: 'Hollywood Florida', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Hollywood Florida data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Hollywood Florida public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'boca-raton', town: 'Boca Raton', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Boca Raton data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Boca Raton public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'delray-beach', town: 'Delray Beach', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Delray Beach data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Delray Beach public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'west-palm-beach', town: 'West Palm Beach', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / West Palm Beach data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','West Palm Beach public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'palm-beach', town: 'Palm Beach', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Palm Beach data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Palm Beach public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'jupiter-florida', town: 'Jupiter Florida', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Jupiter Florida data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Jupiter Florida public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'stuart-florida', town: 'Stuart Florida', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Stuart Florida data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Stuart Florida public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'port-st-lucie', town: 'Port St Lucie', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Port St Lucie data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Port St Lucie public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'vero-beach', town: 'Vero Beach', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Vero Beach data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Vero Beach public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'melbourne-florida', town: 'Melbourne Florida', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Melbourne Florida data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Melbourne Florida public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
  { id: 'cocoa-beach', town: 'Cocoa Beach', area: 'City', region: 'Florida', country: 'United States of America', platformIds: ['zillow','redfin','realtor'], lawfulSources: S('Florida open data / Cocoa Beach data where published; whole community ghetto to suburbs, respectful, no poverty tourism'), cameraHunts: ['Florida DOT FL511 official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.','Cocoa Beach public transport public exterior webcams only — never platform CCTV.','City/county official public webcams only, licence recorded per feed.'] },
];

export interface TownEastCoast1EnterableRow {
  townId: string; categoryId: string; label: string; botCreator: string;
  townCount: 'UNKNOWN'; patternLabel: EnterableInfoLabel; patternReason: string;
  privateLabel: EnterableInfoLabel; exactSourceNeeded: string;
  huntOwed: string; lawfulSources: string; fallback: string[]; canExecute: false;
}
export interface TownEastCoast1ExteriorRow {
  townId: string; categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}
export interface TownEastCoast1Town {
  id: string; town: string; area: string; region: string; country: string;
  pickerPath: string[];
  enterable: TownEastCoast1EnterableRow[]; exterior: TownEastCoast1ExteriorRow[];
  platforms: { id: string; provider: string; town: string; use: 'OFFICIAL_LINK_ONLY'; url: string; rateLimit: 'UNKNOWN'; limitLeft: 'UNKNOWN'; note: string; canExecute: false }[];
  cameras: {
    path: string[]; townState: 'GAP_HUNT_OWED';
    countryCoverage: { cls: string; provider: string; note: string };
    hunts: string[]; exclusions: string; pickerGapHunts: string[];
    fallback: string[]; canExecute: false;
  };
  canExecute: false;
}

export const TOWN_EASTCOAST1: TownEastCoast1Town[] = TOWN_EASTCOAST1_DEFS.map((d) => {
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
export function townEastCoast1CameraCounts(
  townId: string, model?: CamerasPlacePickerModel | null,
) {
  const def = TOWN_EASTCOAST1_DEFS.find((d) => d.id === townId);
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

export function townEastCoast1Counts() {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let enterable = 0, exterior = 0, platforms = 0, privateRefused = 0, unknown = 0;
  for (const t of TOWN_EASTCOAST1) {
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
    towns: TOWN_EASTCOAST1.length,
    townNames: TOWN_EASTCOAST1.map((t) => t.town),
    countries: [...new Set(TOWN_EASTCOAST1.map((t) => t.country))],
    enterableRows: enterable, exteriorRows: exterior, platformRows: platforms,
    categoriesPerTown: {
      enterable: ENTERABLE_PLACE_CATEGORIES.length,
      exterior: EXTERIOR_HUNT_CATEGORIES.length,
    },
    labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown: unknown,
    connected: 0, live: 0, execution: TOWN_EASTCOAST1_EXECUTION,
  };
}

export function townEastCoast1Problems(): string[] {
  const out: string[] = [];
  if (TOWN_EASTCOAST1.length !== 20) out.push('towns must be 20');
  if (new Set(TOWN_EASTCOAST1.map((t) => t.id)).size !== 20) out.push('town ids unique');
  for (const t of TOWN_EASTCOAST1) {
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
    const cam = townEastCoast1CameraCounts(t.id, null);
    if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
      out.push(`${t.id}: camera counts UNKNOWN without picker evidence`);
    if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
      out.push(`${t.id}: camera fallback NO_DATA`);
    if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
      out.push(`${t.id}: camera hunts + exclusions required`);
    if (t.canExecute !== false) out.push(`${t.id}: canExecute false`);
  }
  if (townEastCoast1CanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_EASTCOAST1_RULES = [
  'BRONX PATTERN EVERY TOWN, WHOLE WORLD: 21 enterable + 12 exterior categories, counts UNKNOWN until lawful measured source — never zero-for-absence, never invented places/prices/photos.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED honestly 0 per town today; public no-source RECONSTRUCTION labelled in info; private/restricted NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: Zillow/Redfin/Realtor per town; search on official site, nothing copied into MTI6.',
  'NEIGHBORHOODS WHOLE COMMUNITY: ghetto to suburbs, projects to penthouses, respectful, no poverty tourism, people anonymous, badge every visual.',
  'CAMERAS country -> region -> town: official link-out until rights recorded, transit public exterior only, private/enforcement never hunted, town counts UNKNOWN without picker evidence.',
  'Fallback always ends NO_DATA; execution DISABLED.',
] as const;
