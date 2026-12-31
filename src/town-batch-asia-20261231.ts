/* Town batch ASIA2 (owner Dec 31, 2026: finish everything).
 * Next 10 towns: Mumbai, Delhi, Bangkok, Hong Kong, Shanghai,
 * Beijing, Jakarta, Manila, Kuala Lumpur, Ho Chi Minh City on
 * Bronx pattern: 21 enterable + 12 exterior per town, labels
 * only via enterableInfoLabel (RECONSTRUCTION labelled,
 * private/restricted NO_DATA), counts UNKNOWN never zero,
 * country platforms official-link only (3 local link-out per
 * town), camera hunts lawful official only, fallback NO_DATA.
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

export const TOWN_ASIA_EXECUTION = 'DISABLED' as const;
export const townAsiaCanExecute = (): false => false;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export interface TownAsiaPlatformDef { id: string; provider: string; url: string; note: string }
const LOCAL_PLATFORMS: TownAsiaPlatformDef[] = [
  { id: 'magicbricks-in', provider: 'Magicbricks', url: 'https://www.magicbricks.com/', note: 'India official site; link out only.' },
  { id: '99acres-in', provider: '99acres', url: 'https://www.99acres.com/', note: 'India official site; link out only.' },
  { id: 'housing-in', provider: 'Housing.com', url: 'https://housing.com/', note: 'India official site; link out only.' },
  { id: 'ddproperty-th', provider: 'DDproperty Thailand', url: 'https://www.ddproperty.com/', note: 'Thailand official site; link out only.' },
  { id: 'hipflat-th', provider: 'Hipflat', url: 'https://www.hipflat.co.th/en', note: 'Thailand official site; link out only.' },
  { id: 'fazwaz-th', provider: 'FazWaz', url: 'https://www.fazwaz.com/', note: 'Thailand official site; link out only.' },
  { id: '28hse-hk', provider: '28Hse', url: 'https://www.28hse.com/en', note: 'Hong Kong official site; link out only.' },
  { id: 'midland-hk', provider: 'Midland Realty', url: 'https://www.midland.com.hk/en/', note: 'Hong Kong official site; link out only.' },
  { id: 'centaline-hk', provider: 'Centaline Property', url: 'https://hk.centanet.com/findproperty/en', note: 'Hong Kong official site; link out only.' },
  { id: 'lianjia-cn', provider: 'Lianjia', url: 'https://www.lianjia.com/', note: 'China official site; link out only, local access rules apply.' },
  { id: 'anjuke-cn', provider: 'Anjuke', url: 'https://www.anjuke.com/', note: 'China official site; link out only, local access rules apply.' },
  { id: 'fang-cn', provider: 'Fang.com', url: 'https://www.fang.com/', note: 'China official site; link out only, local access rules apply.' },
  { id: 'rumah123-id', provider: 'Rumah123', url: 'https://www.rumah123.com/', note: 'Indonesia official site; link out only.' },
  { id: 'pinhome-id', provider: 'Pinhome', url: 'https://www.pinhome.id/', note: 'Indonesia official site; link out only.' },
  { id: '99co-id', provider: '99.co Indonesia', url: 'https://www.99.co/id', note: 'Indonesia official site; link out only.' },
  { id: 'lamudi-ph', provider: 'Lamudi Philippines', url: 'https://www.lamudi.com.ph/', note: 'Philippines official site; link out only.' },
  { id: 'dotproperty-ph', provider: 'Dot Property Philippines', url: 'https://www.dotproperty.com.ph/', note: 'Philippines official site; link out only.' },
  { id: 'myproperty-ph', provider: 'MyProperty.ph', url: 'https://www.myproperty.ph/', note: 'Philippines official site; link out only.' },
  { id: 'propertyguru-my', provider: 'PropertyGuru Malaysia', url: 'https://www.propertyguru.com.my/', note: 'Malaysia official site; link out only.' },
  { id: 'iproperty-my', provider: 'iProperty Malaysia', url: 'https://www.iproperty.com.my/', note: 'Malaysia official site; link out only.' },
  { id: 'mudah-my', provider: 'Mudah.my Property', url: 'https://www.mudah.my/', note: 'Malaysia official site; link out only.' },
  { id: 'batdongsan-vn', provider: 'Batdongsan', url: 'https://batdongsan.com.vn/', note: 'Vietnam official site; link out only.' },
  { id: 'chotot-vn', provider: 'Cho Tot Nha', url: 'https://nha.chotot.com/', note: 'Vietnam official site; link out only.' },
  { id: 'rever-vn', provider: 'Rever', url: 'https://rever.vn/', note: 'Vietnam official site; link out only.' },
];
const ALL_PLATFORMS: TownAsiaPlatformDef[] = [
  ...EXTERIOR_PLATFORMS.map((p) => ({ id: p.id, provider: p.provider, url: p.url, note: p.note })),
  ...LOCAL_PLATFORMS,
];

export interface TownAsiaDef {
  id: string; town: string; area: string; region: string;
  country: string; platformIds: string[];
  lawfulSources: string; cameraHunts: string[];
}
const S = (x: string) => `Official venue/agency public map or plan, ${x}, OSM/Overture footprints — provenance recorded per place.`;
export const TOWN_ASIA_DEFS: TownAsiaDef[] = [
  { id: 'mumbai', town: 'Mumbai', area: 'Maharashtra capital city', region: 'Maharashtra', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('data.gov.in / Maharashtra open data where published'), cameraHunts: ['MMRDA / Mumbai official public webcams unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.', 'Mumbai Metro / BEST public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'delhi', town: 'Delhi', area: 'National capital territory', region: 'Delhi', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('data.gov.in / Delhi open data where published'), cameraHunts: ['Delhi official public webcams unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.', 'DMRC public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'bangkok', town: 'Bangkok', area: 'Capital city', region: 'Bangkok', country: 'Thailand', platformIds: ['ddproperty-th','hipflat-th','fazwaz-th'], lawfulSources: S('data.go.th / BMA open data where published'), cameraHunts: ['BMA / EXAT official traffic cameras unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.', 'BTS / MRT public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'hong-kong', town: 'Hong Kong', area: 'Special administrative region', region: 'Hong Kong', country: 'Hong Kong', platformIds: ['28hse-hk','midland-hk','centaline-hk'], lawfulSources: S('data.gov.hk open data'), cameraHunts: ['Transport Department official traffic snapshots — link-out only until rights/licence recorded.', 'MTR public exterior webcams only — never platform CCTV.', 'Official public webcams only, licence recorded per feed.'] },
  { id: 'shanghai', town: 'Shanghai', area: 'Direct-administered municipality', region: 'Shanghai', country: 'China', platformIds: ['lianjia-cn','anjuke-cn','fang-cn'], lawfulSources: S('Shanghai open data where published'), cameraHunts: ['Shanghai official traffic data unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.', 'Shanghai Metro public exterior webcams only — never platform CCTV.', 'Official public webcams only, licence recorded per feed.'] },
  { id: 'beijing', town: 'Beijing', area: 'Capital municipality', region: 'Beijing', country: 'China', platformIds: ['lianjia-cn','anjuke-cn','fang-cn'], lawfulSources: S('Beijing open data where published'), cameraHunts: ['Beijing official traffic data unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.', 'Beijing Subway public exterior webcams only — never platform CCTV.', 'Official public webcams only, licence recorded per feed.'] },
  { id: 'jakarta', town: 'Jakarta', area: 'Capital special region', region: 'Jakarta', country: 'Indonesia', platformIds: ['rumah123-id','pinhome-id','99co-id'], lawfulSources: S('data.go.id / Jakarta open data where published'), cameraHunts: ['Dishub Jakarta official traffic data unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.', 'TransJakarta / MRT Jakarta public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'manila', town: 'Manila', area: 'Metro Manila capital city', region: 'Metro Manila', country: 'Philippines', platformIds: ['lamudi-ph','dotproperty-ph','myproperty-ph'], lawfulSources: S('data.gov.ph / MMDA open data where published'), cameraHunts: ['MMDA official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'MRT / LRT public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'kuala-lumpur', town: 'Kuala Lumpur', area: 'Federal territory capital', region: 'Kuala Lumpur', country: 'Malaysia', platformIds: ['propertyguru-my','iproperty-my','mudah-my'], lawfulSources: S('data.gov.my / DBKL open data where published'), cameraHunts: ['DBKL / PLUS official traffic cameras unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.', 'MRT / LRT public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'ho-chi-minh-city', town: 'Ho Chi Minh City', area: 'Direct-administered municipality', region: 'Ho Chi Minh City', country: 'Vietnam', platformIds: ['batdongsan-vn','chotot-vn','rever-vn'], lawfulSources: S('Vietnam open data / HCMC open data where published'), cameraHunts: ['HCMC official traffic data unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.', 'Metro Line 1 public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
];

export interface TownAsiaEnterableRow {
  townId: string; categoryId: string; label: string; botCreator: string;
  townCount: 'UNKNOWN'; patternLabel: EnterableInfoLabel; patternReason: string;
  privateLabel: EnterableInfoLabel; exactSourceNeeded: string;
  huntOwed: string; lawfulSources: string; fallback: string[]; canExecute: false;
}
export interface TownAsiaExteriorRow {
  townId: string; categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}
export interface TownAsiaTown {
  id: string; town: string; area: string; region: string; country: string;
  pickerPath: string[];
  enterable: TownAsiaEnterableRow[]; exterior: TownAsiaExteriorRow[];
  platforms: { id: string; provider: string; town: string; use: 'OFFICIAL_LINK_ONLY'; url: string; rateLimit: 'UNKNOWN'; limitLeft: 'UNKNOWN'; note: string; canExecute: false }[];
  cameras: {
    path: string[]; townState: 'GAP_HUNT_OWED';
    countryCoverage: { cls: string; provider: string; note: string };
    hunts: string[]; exclusions: string; pickerGapHunts: string[];
    fallback: string[]; canExecute: false;
  };
  canExecute: false;
}

export const TOWN_ASIA: TownAsiaTown[] = TOWN_ASIA_DEFS.map((d) => {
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
export function townAsiaCameraCounts(
  townId: string, model?: CamerasPlacePickerModel | null,
) {
  const def = TOWN_ASIA_DEFS.find((d) => d.id === townId);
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

export function townAsiaCounts() {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let enterable = 0, exterior = 0, platforms = 0, privateRefused = 0, unknown = 0;
  for (const t of TOWN_ASIA) {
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
    towns: TOWN_ASIA.length,
    townNames: TOWN_ASIA.map((t) => t.town),
    countries: [...new Set(TOWN_ASIA.map((t) => t.country))],
    enterableRows: enterable, exteriorRows: exterior, platformRows: platforms,
    categoriesPerTown: {
      enterable: ENTERABLE_PLACE_CATEGORIES.length,
      exterior: EXTERIOR_HUNT_CATEGORIES.length,
    },
    labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown: unknown,
    connected: 0, live: 0, execution: TOWN_ASIA_EXECUTION,
  };
}

export function townAsiaProblems(): string[] {
  const out: string[] = [];
  if (TOWN_ASIA.length !== 10) out.push('towns must be 10');
  if (new Set(TOWN_ASIA.map((t) => t.id)).size !== 10) out.push('town ids unique');
  for (const t of TOWN_ASIA) {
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
    const cam = townAsiaCameraCounts(t.id, null);
    if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
      out.push(`${t.id}: camera counts UNKNOWN without picker evidence`);
    if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
      out.push(`${t.id}: camera fallback NO_DATA`);
    if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
      out.push(`${t.id}: camera hunts + exclusions required`);
    if (t.canExecute !== false) out.push(`${t.id}: canExecute false`);
  }
  if (townAsiaCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_ASIA_RULES = [
  'BRONX PATTERN EVERY TOWN, WHOLE WORLD: 21 enterable + 12 exterior categories, counts UNKNOWN until lawful measured source — never zero-for-absence, never invented places/prices/photos.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED honestly 0 per town today; public no-source RECONSTRUCTION labelled in info; private/restricted NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: 3 country-correct platforms per town; search on official site, nothing copied into MTI6.',
  'CAMERAS country -> region -> town: official link-out until rights recorded, transit public exterior only, private/enforcement never hunted, town counts UNKNOWN without picker evidence.',
  'Fallback always ends NO_DATA; execution DISABLED.',
] as const;
