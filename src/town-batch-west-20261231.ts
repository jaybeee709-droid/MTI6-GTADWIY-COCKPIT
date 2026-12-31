/* Town batch WEST/ASIA (owner Dec 31, 2026: keep going, complete
 * everything). Next 10 towns: Los Angeles, San Francisco,
 * Seattle, Denver, Chicago, Tokyo, Seoul, Singapore, Sydney,
 * Dubai on Bronx pattern: 21 enterable + 12 exterior per town,
 * labels only via enterableInfoLabel (RECONSTRUCTION labelled,
 * private/restricted NO_DATA), counts UNKNOWN never zero,
 * country platforms official-link only (US 7 registry; SUUMO/
 * Domain/realestate-au registry; KR/SG/AE + extra JP/AU local
 * link-out), camera hunts lawful official only, fallback NO_DATA.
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

export const TOWN_WEST_EXECUTION = 'DISABLED' as const;
export const townWestCanExecute = (): false => false;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export interface TownWestPlatformDef { id: string; provider: string; url: string; note: string }
const LOCAL_PLATFORMS: TownWestPlatformDef[] = [
  { id: 'athome', provider: 'at home', url: 'https://www.athome.co.jp/', note: 'Japan official site; link out only.' },
  { id: 'lifull-homes', provider: 'LIFULL HOME\'S', url: 'https://www.homes.co.jp/', note: 'Japan official site; link out only.' },
  { id: 'zigbang', provider: 'Zigbang', url: 'https://www.zigbang.com/', note: 'South Korea official site; link out only.' },
  { id: 'dabang', provider: 'Dabang', url: 'https://www.dabangapp.com/', note: 'South Korea official site; link out only.' },
  { id: 'naver-realestate', provider: 'Naver Real Estate', url: 'https://land.naver.com/', note: 'South Korea official site; link out only.' },
  { id: 'propertyguru-sg', provider: 'PropertyGuru Singapore', url: 'https://www.propertyguru.com.sg/', note: 'Singapore official site; link out only.' },
  { id: '99co-sg', provider: '99.co Singapore', url: 'https://www.99.co/singapore', note: 'Singapore official site; link out only.' },
  { id: 'edgeprop-sg', provider: 'EdgeProp Singapore', url: 'https://www.edgeprop.sg/', note: 'Singapore official site; link out only.' },
  { id: 'allhomes-au', provider: 'Allhomes', url: 'https://www.allhomes.com.au/', note: 'Australia official site; link out only.' },
  { id: 'bayut-ae', provider: 'Bayut', url: 'https://www.bayut.com/', note: 'UAE official site; link out only.' },
  { id: 'propertyfinder-ae', provider: 'Property Finder UAE', url: 'https://www.propertyfinder.ae/', note: 'UAE official site; link out only.' },
  { id: 'dubizzle-ae', provider: 'dubizzle UAE', url: 'https://dubai.dubizzle.com/', note: 'UAE official site; link out only.' },
];
const ALL_PLATFORMS: TownWestPlatformDef[] = [
  ...EXTERIOR_PLATFORMS.map((p) => ({ id: p.id, provider: p.provider, url: p.url, note: p.note })),
  ...LOCAL_PLATFORMS,
];

export interface TownWestDef {
  id: string; town: string; area: string; region: string;
  country: string; platformIds: string[];
  lawfulSources: string; cameraHunts: string[];
}
const S = (x: string) => `Official venue/agency public map or plan, ${x}, OSM/Overture footprints — provenance recorded per place.`;
export const TOWN_WEST_DEFS: TownWestDef[] = [
  { id: 'los-angeles', town: 'Los Angeles', area: 'Los Angeles County city', region: 'California', country: 'United States of America', platformIds: ['trulia','hotpads','zillow','redfin','realtor','rentals-com','apartments-com'], lawfulSources: S('California open data / LA GeoHub'), cameraHunts: ['Caltrans QuickMap / 511 official cameras — link-out only until rights/licence recorded.', 'LA Metro public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'san-francisco', town: 'San Francisco', area: 'City-county', region: 'California', country: 'United States of America', platformIds: ['trulia','hotpads','zillow','redfin','realtor','rentals-com','apartments-com'], lawfulSources: S('California open data / DataSF'), cameraHunts: ['Caltrans QuickMap / 511 SF Bay official cameras — link-out only until rights recorded.', 'SFMTA/Muni public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'seattle', town: 'Seattle', area: 'King County city', region: 'Washington', country: 'United States of America', platformIds: ['trulia','hotpads','zillow','redfin','realtor','rentals-com','apartments-com'], lawfulSources: S('Washington open data / Seattle open data'), cameraHunts: ['WSDOT 511 official cameras — link-out only until rights/licence recorded.', 'King County Metro / Sound Transit public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'denver', town: 'Denver', area: 'City-county', region: 'Colorado', country: 'United States of America', platformIds: ['trulia','hotpads','zillow','redfin','realtor','rentals-com','apartments-com'], lawfulSources: S('Colorado open data / Denver open data'), cameraHunts: ['CDOT / COtrip 511 official cameras — link-out only until rights recorded.', 'RTD public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'chicago', town: 'Chicago', area: 'Cook County city', region: 'Illinois', country: 'United States of America', platformIds: ['trulia','hotpads','zillow','redfin','realtor','rentals-com','apartments-com'], lawfulSources: S('Illinois open data / Chicago data portal'), cameraHunts: ['IDOT / Illinois 511 official cameras — link-out only until rights recorded.', 'CTA public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed; enforcement cameras never hunted.'] },
  { id: 'tokyo', town: 'Tokyo', area: 'Capital metropolis', region: 'Tokyo Metropolis', country: 'Japan', platformIds: ['suumo','athome','lifull-homes'], lawfulSources: S('e-Stat / Tokyo open data'), cameraHunts: ['MLIT / NEXCO official road cameras unverified — hunt owed, link-out only if official source verified.', 'Tokyo Metro / Toei public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'seoul', town: 'Seoul', area: 'Capital city', region: 'Seoul', country: 'South Korea', platformIds: ['zigbang','dabang','naver-realestate'], lawfulSources: S('data.go.kr / Seoul open data'), cameraHunts: ['ITS Korea / Seoul TOPIS official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'Seoul Metro public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'singapore', town: 'Singapore', area: 'City-state', region: 'Singapore', country: 'Singapore', platformIds: ['propertyguru-sg','99co-sg','edgeprop-sg'], lawfulSources: S('data.gov.sg / URA open data'), cameraHunts: ['LTA DataMall official traffic images — registration/licence route only, never scraped.', 'SMRT/SBS Transit public exterior webcams only — never platform CCTV.', 'Official public webcams only, licence recorded per feed.'] },
  { id: 'sydney', town: 'Sydney', area: 'NSW capital city', region: 'New South Wales', country: 'Australia', platformIds: ['realestate-au','domain-au','allhomes-au'], lawfulSources: S('data.gov.au / NSW open data'), cameraHunts: ['Transport for NSW / Live Traffic official cameras — link-out only until rights recorded.', 'Sydney Trains / Metro public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'dubai', town: 'Dubai', area: 'Emirate city', region: 'Dubai', country: 'United Arab Emirates', platformIds: ['bayut-ae','propertyfinder-ae','dubizzle-ae'], lawfulSources: S('Dubai Data / UAE open data where published'), cameraHunts: ['RTA Dubai official traffic data unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.', 'Dubai Metro public exterior webcams only — never platform CCTV.', 'Official public webcams only, licence recorded per feed.'] },
];

export interface TownWestEnterableRow {
  townId: string; categoryId: string; label: string; botCreator: string;
  townCount: 'UNKNOWN'; patternLabel: EnterableInfoLabel; patternReason: string;
  privateLabel: EnterableInfoLabel; exactSourceNeeded: string;
  huntOwed: string; lawfulSources: string; fallback: string[]; canExecute: false;
}
export interface TownWestExteriorRow {
  townId: string; categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}
export interface TownWestTown {
  id: string; town: string; area: string; region: string; country: string;
  pickerPath: string[];
  enterable: TownWestEnterableRow[]; exterior: TownWestExteriorRow[];
  platforms: { id: string; provider: string; town: string; use: 'OFFICIAL_LINK_ONLY'; url: string; rateLimit: 'UNKNOWN'; limitLeft: 'UNKNOWN'; note: string; canExecute: false }[];
  cameras: {
    path: string[]; townState: 'GAP_HUNT_OWED';
    countryCoverage: { cls: string; provider: string; note: string };
    hunts: string[]; exclusions: string; pickerGapHunts: string[];
    fallback: string[]; canExecute: false;
  };
  canExecute: false;
}

export const TOWN_WEST: TownWestTown[] = TOWN_WEST_DEFS.map((d) => {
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
export function townWestCameraCounts(
  townId: string, model?: CamerasPlacePickerModel | null,
) {
  const def = TOWN_WEST_DEFS.find((d) => d.id === townId);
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

export function townWestCounts() {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let enterable = 0, exterior = 0, platforms = 0, privateRefused = 0, unknown = 0;
  for (const t of TOWN_WEST) {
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
    towns: TOWN_WEST.length,
    townNames: TOWN_WEST.map((t) => t.town),
    countries: [...new Set(TOWN_WEST.map((t) => t.country))],
    enterableRows: enterable, exteriorRows: exterior, platformRows: platforms,
    categoriesPerTown: {
      enterable: ENTERABLE_PLACE_CATEGORIES.length,
      exterior: EXTERIOR_HUNT_CATEGORIES.length,
    },
    labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown: unknown,
    connected: 0, live: 0, execution: TOWN_WEST_EXECUTION,
  };
}

export function townWestProblems(): string[] {
  const out: string[] = [];
  if (TOWN_WEST.length !== 10) out.push('towns must be 10');
  if (new Set(TOWN_WEST.map((t) => t.id)).size !== 10) out.push('town ids unique');
  for (const t of TOWN_WEST) {
    if (new Set(t.enterable.map((r) => r.categoryId)).size !== ENTERABLE_PLACE_CATEGORIES.length)
      out.push(`${t.id}: enterable categories not exactly once`);
    if (new Set(t.exterior.map((r) => r.categoryId)).size !== EXTERIOR_HUNT_CATEGORIES.length)
      out.push(`${t.id}: exterior categories not exactly once`);
    const want = t.country === 'United States of America' ? 7 : 3;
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
    const cam = townWestCameraCounts(t.id, null);
    if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
      out.push(`${t.id}: camera counts UNKNOWN without picker evidence`);
    if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
      out.push(`${t.id}: camera fallback NO_DATA`);
    if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
      out.push(`${t.id}: camera hunts + exclusions required`);
    if (t.canExecute !== false) out.push(`${t.id}: canExecute false`);
  }
  if (townWestCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_WEST_RULES = [
  'BRONX PATTERN EVERY TOWN, WHOLE WORLD: 21 enterable + 12 exterior categories, counts UNKNOWN until lawful measured source — never zero-for-absence, never invented places/prices/photos.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED honestly 0 per town today; public no-source RECONSTRUCTION labelled in info; private/restricted NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: 7 US / 3 country-correct platforms per town; search on official site, nothing copied into MTI6.',
  'CAMERAS country -> region -> town: official link-out until rights recorded, transit public exterior only, private/enforcement never hunted, town counts UNKNOWN without picker evidence.',
  'Fallback always ends NO_DATA; execution DISABLED.',
] as const;
