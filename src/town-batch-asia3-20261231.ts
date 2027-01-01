/* Town batch ASIA3-119 (owner Dec 31, 2026: finish everything).
 * Next 10 towns (109 -> 119): Colombo, Yangon, Hanoi, Phnom Penh,
 * Vientiane, Taipei, Osaka, Kyoto, Nagoya, Busan on Bronx pattern.
 * Ho Chi Minh already in asia batch, checked duplicate, excluded:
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

export const TOWN_ASIA3_EXECUTION = 'DISABLED' as const;
export const townAsia3CanExecute = (): false => false;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export interface TownAsia3PlatformDef { id: string; provider: string; url: string; note: string }
const LOCAL_PLATFORMS: TownAsia3PlatformDef[] = [
  { id: 'ikman-lk', provider: 'ikman.lk Property', url: 'https://ikman.lk/en/ads/sri-lanka/property', note: 'Sri Lanka official site; link out only.' },
  { id: 'lankapropertyweb-lk', provider: 'LankaPropertyWeb', url: 'https://www.lankapropertyweb.com/', note: 'Sri Lanka official site; link out only.' },
  { id: 'house-lk', provider: 'House.lk', url: 'https://house.lk/', note: 'Sri Lanka official site; link out only.' },
  { id: 'imyanmarhouse-mm', provider: 'iMyanmarHouse', url: 'https://www.imyanmarhouse.com/', note: 'Myanmar official site; link out only.' },
  { id: 'shweproperty-mm', provider: 'ShweProperty', url: 'https://www.shweproperty.com/', note: 'Myanmar official site; link out only.' },
  { id: 'property-mm', provider: 'Property.com.mm', url: 'https://www.property.com.mm/', note: 'Myanmar official site; link out only.' },
  { id: 'batdongsan-vn', provider: 'Batdongsan.com.vn', url: 'https://batdongsan.com.vn/', note: 'Vietnam official site; link out only.' },
  { id: 'chotot-vn', provider: 'Cho Tot Nha', url: 'https://www.chotot.com/', note: 'Vietnam official site; link out only.' },
  { id: 'muaban-vn', provider: 'Muaban.net', url: 'https://muaban.net/', note: 'Vietnam official site; link out only.' },
  { id: 'khmer24-kh', provider: 'Khmer24 Property', url: 'https://www.khmer24.com/en/property.html', note: 'Cambodia official site; link out only.' },
  { id: 'realestate-kh', provider: 'Realestate.com.kh', url: 'https://www.realestate.com.kh/', note: 'Cambodia official site; link out only.' },
  { id: 'cambodianproperty-kh', provider: 'Cambodian Property', url: 'https://www.cambodianproperty.com/', note: 'Cambodia official site; link out only.' },
  { id: 'laoproperty-la', provider: 'Lao Property', url: 'https://laoproperty.com/', note: 'Laos official site; link out only.' },
  { id: 'yula-la', provider: 'Yula.la Real Estate', url: 'https://yula.la/', note: 'Laos official site; link out only.' },
  { id: 'laorealestate-la', provider: 'Lao Real Estate', url: 'https://www.laorealestate.com/', note: 'Laos official site; link out only.' },
  { id: '591-tw', provider: '591 Taiwan Housing', url: 'https://www.591.com.tw/', note: 'Taiwan official site; link out only.' },
  { id: 'rakuya-tw', provider: 'Rakuya', url: 'https://www.rakuya.com.tw/', note: 'Taiwan official site; link out only.' },
  { id: 'housefun-tw', provider: 'HouseFun', url: 'https://www.housefun.com.tw/', note: 'Taiwan official site; link out only.' },
  { id: 'suumo-jp', provider: 'SUUMO', url: 'https://suumo.jp/', note: 'Japan official site; link out only.' },
  { id: 'homes-jp', provider: "HOME\'S Japan", url: 'https://www.homes.co.jp/', note: 'Japan official site; link out only.' },
  { id: 'athome-jp', provider: 'athome Japan', url: 'https://www.athome.co.jp/', note: 'Japan official site; link out only.' },
  { id: 'zigbang-kr', provider: 'Zigbang', url: 'https://www.zigbang.com/', note: 'South Korea official site; link out only.' },
  { id: 'dabang-kr', provider: 'Dabang', url: 'https://www.dabangapp.com/', note: 'South Korea official site; link out only.' },
  { id: 'naverland-kr', provider: 'Naver Real Estate', url: 'https://land.naver.com/', note: 'South Korea official site; link out only.' },
];
const ALL_PLATFORMS: TownAsia3PlatformDef[] = [
  ...EXTERIOR_PLATFORMS.map((p) => ({ id: p.id, provider: p.provider, url: p.url, note: p.note })),
  ...LOCAL_PLATFORMS,
];

export interface TownAsia3Def {
  id: string; town: string; area: string; region: string;
  country: string; platformIds: string[];
  lawfulSources: string; cameraHunts: string[];
}
const S = (x: string) => `Official venue/agency public map or plan, ${x}, OSM/Overture footprints — provenance recorded per place.`;
export const TOWN_ASIA3_DEFS: TownAsia3Def[] = [
  { id: 'colombo', town: 'Colombo', area: 'Commercial capital city', region: 'Western Province', country: 'Sri Lanka', platformIds: ['ikman-lk','lankapropertyweb-lk','house-lk'], lawfulSources: S('Sri Lanka / Colombo open data where published'), cameraHunts: ['Road Development Authority Sri Lanka official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Colombo public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'yangon', town: 'Yangon', area: 'Commercial capital city', region: 'Yangon Region', country: 'Myanmar', platformIds: ['imyanmarhouse-mm','shweproperty-mm','property-mm'], lawfulSources: S('Myanmar / Yangon open data where published'), cameraHunts: ['Ministry of Construction Myanmar official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Yangon Bus Service public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'hanoi', town: 'Hanoi', area: 'Capital city', region: 'Hanoi', country: 'Vietnam', platformIds: ['batdongsan-vn','chotot-vn','muaban-vn'], lawfulSources: S('Vietnam / Hanoi open data where published'), cameraHunts: ['Vietnam Directorate for Roads official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Hanoi Metro public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'phnom-penh', town: 'Phnom Penh', area: 'Capital city', region: 'Phnom Penh', country: 'Cambodia', platformIds: ['khmer24-kh','realestate-kh','cambodianproperty-kh'], lawfulSources: S('Cambodia / Phnom Penh open data where published'), cameraHunts: ['Ministry of Public Works and Transport Cambodia official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Phnom Penh public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'vientiane', town: 'Vientiane', area: 'Capital city', region: 'Vientiane Prefecture', country: 'Laos', platformIds: ['laoproperty-la','yula-la','laorealestate-la'], lawfulSources: S('Laos / Vientiane open data where published'), cameraHunts: ['Ministry of Public Works and Transport Laos official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Vientiane public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'taipei', town: 'Taipei', area: 'Capital city', region: 'Taipei City', country: 'Taiwan', platformIds: ['591-tw','rakuya-tw','housefun-tw'], lawfulSources: S('data.taipei / Taiwan open data where published'), cameraHunts: ['Taiwan Highway Bureau official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Taipei Metro public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'osaka', town: 'Osaka', area: 'Designated city', region: 'Osaka Prefecture', country: 'Japan', platformIds: ['suumo-jp','homes-jp','athome-jp'], lawfulSources: S('Japan / Osaka open data where published'), cameraHunts: ['MLIT Japan Kinki Regional Development Bureau official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Osaka Metro public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'kyoto', town: 'Kyoto', area: 'Designated city', region: 'Kyoto Prefecture', country: 'Japan', platformIds: ['suumo-jp','homes-jp','athome-jp'], lawfulSources: S('Japan / Kyoto open data where published'), cameraHunts: ['MLIT Japan Kinki Regional Development Bureau official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Kyoto City Subway public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'nagoya', town: 'Nagoya', area: 'Designated city', region: 'Aichi Prefecture', country: 'Japan', platformIds: ['suumo-jp','homes-jp','athome-jp'], lawfulSources: S('Japan / Nagoya open data where published'), cameraHunts: ['MLIT Japan Chubu Regional Development Bureau official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Nagoya Municipal Subway public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'busan', town: 'Busan', area: 'Metropolitan city', region: 'Busan', country: 'South Korea', platformIds: ['zigbang-kr','dabang-kr','naverland-kr'], lawfulSources: S('data.go.kr / Busan open data where published'), cameraHunts: ['Korea Expressway Corporation official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Busan Metro public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
];

export interface TownAsia3EnterableRow {
  townId: string; categoryId: string; label: string; botCreator: string;
  townCount: 'UNKNOWN'; patternLabel: EnterableInfoLabel; patternReason: string;
  privateLabel: EnterableInfoLabel; exactSourceNeeded: string;
  huntOwed: string; lawfulSources: string; fallback: string[]; canExecute: false;
}
export interface TownAsia3ExteriorRow {
  townId: string; categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}
export interface TownAsia3Town {
  id: string; town: string; area: string; region: string; country: string;
  pickerPath: string[];
  enterable: TownAsia3EnterableRow[]; exterior: TownAsia3ExteriorRow[];
  platforms: { id: string; provider: string; town: string; use: 'OFFICIAL_LINK_ONLY'; url: string; rateLimit: 'UNKNOWN'; limitLeft: 'UNKNOWN'; note: string; canExecute: false }[];
  cameras: {
    path: string[]; townState: 'GAP_HUNT_OWED';
    countryCoverage: { cls: string; provider: string; note: string };
    hunts: string[]; exclusions: string; pickerGapHunts: string[];
    fallback: string[]; canExecute: false;
  };
  canExecute: false;
}

export const TOWN_ASIA3: TownAsia3Town[] = TOWN_ASIA3_DEFS.map((d) => {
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
export function townAsia3CameraCounts(
  townId: string, model?: CamerasPlacePickerModel | null,
) {
  const def = TOWN_ASIA3_DEFS.find((d) => d.id === townId);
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

export function townAsia3Counts() {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let enterable = 0, exterior = 0, platforms = 0, privateRefused = 0, unknown = 0;
  for (const t of TOWN_ASIA3) {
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
    towns: TOWN_ASIA3.length,
    townNames: TOWN_ASIA3.map((t) => t.town),
    countries: [...new Set(TOWN_ASIA3.map((t) => t.country))],
    enterableRows: enterable, exteriorRows: exterior, platformRows: platforms,
    categoriesPerTown: {
      enterable: ENTERABLE_PLACE_CATEGORIES.length,
      exterior: EXTERIOR_HUNT_CATEGORIES.length,
    },
    labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown: unknown,
    connected: 0, live: 0, execution: TOWN_ASIA3_EXECUTION,
  };
}

export function townAsia3Problems(): string[] {
  const out: string[] = [];
  if (TOWN_ASIA3.length !== 10) out.push('towns must be 10');
  if (new Set(TOWN_ASIA3.map((t) => t.id)).size !== 10) out.push('town ids unique');
  for (const t of TOWN_ASIA3) {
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
    const cam = townAsia3CameraCounts(t.id, null);
    if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
      out.push(`${t.id}: camera counts UNKNOWN without picker evidence`);
    if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
      out.push(`${t.id}: camera fallback NO_DATA`);
    if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
      out.push(`${t.id}: camera hunts + exclusions required`);
    if (t.canExecute !== false) out.push(`${t.id}: canExecute false`);
  }
  if (townAsia3CanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_ASIA3_RULES = [
  'BRONX PATTERN EVERY TOWN, WHOLE WORLD: 21 enterable + 12 exterior categories, counts UNKNOWN until lawful measured source — never zero-for-absence, never invented places/prices/photos.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED honestly 0 per town today; public no-source RECONSTRUCTION labelled in info; private/restricted NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: 3 country-correct platforms per town; search on official site, nothing copied into MTI6.',
  'CAMERAS country -> region -> town: official link-out until rights recorded, transit public exterior only, private/enforcement never hunted, town counts UNKNOWN without picker evidence.',
  'Fallback always ends NO_DATA; execution DISABLED.',
] as const;
