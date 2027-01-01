/* Town batch ASIA4-189 x20 (owner Jan 1, 2027: 20 at a time).
 * Next 20 towns (169 -> 189): Tashkent..Lucknow on Bronx pattern:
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

export const TOWN_ASIA4_EXECUTION = 'DISABLED' as const;
export const townAsia4CanExecute = (): false => false;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export interface TownAsia4PlatformDef { id: string; provider: string; url: string; note: string }
const LOCAL_PLATFORMS: TownAsia4PlatformDef[] = [
  { id: 'olx-uz', provider: 'OLX Uzbekistan', url: 'https://www.olx.uz/', note: 'Uzbekistan official site; link out only.' },
  { id: 'uybor-uz', provider: 'Uybor Uzbekistan', url: 'https://uybor.uz/', note: 'Uzbekistan official site; link out only.' },
  { id: 'properstar-uz', provider: 'Properstar Uzbekistan', url: 'https://www.properstar.com/uzbekistan', note: 'Uzbekistan official site; link out only.' },
  { id: 'krisha-kz', provider: 'Krisha Kazakhstan', url: 'https://krisha.kz/', note: 'Kazakhstan official site; link out only.' },
  { id: 'olx-kz', provider: 'OLX Kazakhstan', url: 'https://www.olx.kz/', note: 'Kazakhstan official site; link out only.' },
  { id: 'properstar-kz', provider: 'Properstar Kazakhstan', url: 'https://www.properstar.com/kazakhstan', note: 'Kazakhstan official site; link out only.' },
  { id: 'house-kg', provider: 'House.kg Kyrgyzstan', url: 'https://www.house.kg/', note: 'Kyrgyzstan official site; link out only.' },
  { id: 'lalafo-kg', provider: 'Lalafo Kyrgyzstan', url: 'https://lalafo.kg/', note: 'Kyrgyzstan official site; link out only.' },
  { id: 'properstar-kg', provider: 'Properstar Kyrgyzstan', url: 'https://www.properstar.com/kyrgyzstan', note: 'Kyrgyzstan official site; link out only.' },
  { id: 'somon-tj', provider: 'Somon Tajikistan', url: 'https://somon.tj/', note: 'Tajikistan official site; link out only.' },
  { id: 'properstar-tj', provider: 'Properstar Tajikistan', url: 'https://www.properstar.com/tajikistan', note: 'Tajikistan official site; link out only.' },
  { id: 'lamudi-tj', provider: 'Lamudi Tajikistan', url: 'https://www.lamudi.com.tj/', note: 'Tajikistan official site; link out only.' },
  { id: 'properstar-tm', provider: 'Properstar Turkmenistan', url: 'https://www.properstar.com/turkmenistan', note: 'Turkmenistan official site; link out only.' },
  { id: 'lamudi-tm', provider: 'Lamudi Turkmenistan', url: 'https://www.lamudi.com.tm/', note: 'Turkmenistan official site; link out only.' },
  { id: 'opensooq-tm', provider: 'OpenSooq Turkmenistan', url: 'https://tm.opensooq.com/', note: 'Turkmenistan official site; link out only.' },
  { id: 'bina-az', provider: 'Bina Azerbaijan', url: 'https://bina.az/', note: 'Azerbaijan official site; link out only.' },
  { id: 'tap-az', provider: 'Tap Azerbaijan', url: 'https://tap.az/', note: 'Azerbaijan official site; link out only.' },
  { id: 'properstar-az', provider: 'Properstar Azerbaijan', url: 'https://www.properstar.com/azerbaijan', note: 'Azerbaijan official site; link out only.' },
  { id: 'myhome-ge', provider: 'MyHome Georgia', url: 'https://www.myhome.ge/', note: 'Georgia official site; link out only.' },
  { id: 'ss-ge', provider: 'SS Georgia', url: 'https://ss.ge/', note: 'Georgia official site; link out only.' },
  { id: 'properstar-ge', provider: 'Properstar Georgia', url: 'https://www.properstar.com/georgia', note: 'Georgia official site; link out only.' },
  { id: 'list-am', provider: 'List Armenia', url: 'https://www.list.am/', note: 'Armenia official site; link out only.' },
  { id: 'properstar-am', provider: 'Properstar Armenia', url: 'https://www.properstar.com/armenia', note: 'Armenia official site; link out only.' },
  { id: 'lamudi-am', provider: 'Lamudi Armenia', url: 'https://www.lamudi.am/', note: 'Armenia official site; link out only.' },
  { id: 'properstar-af', provider: 'Properstar Afghanistan', url: 'https://www.properstar.com/afghanistan', note: 'Afghanistan official site; link out only.' },
  { id: 'lamudi-af', provider: 'Lamudi Afghanistan', url: 'https://www.lamudi.com.af/', note: 'Afghanistan official site; link out only.' },
  { id: 'opensooq-af', provider: 'OpenSooq Afghanistan', url: 'https://af.opensooq.com/', note: 'Afghanistan official site; link out only.' },
  { id: 'zameen-pk', provider: 'Zameen Pakistan', url: 'https://www.zameen.com/', note: 'Pakistan official site; link out only.' },
  { id: 'graana-pk', provider: 'Graana Pakistan', url: 'https://www.graana.com/', note: 'Pakistan official site; link out only.' },
  { id: 'olx-pk', provider: 'OLX Pakistan', url: 'https://www.olx.com.pk/', note: 'Pakistan official site; link out only.' },
  { id: 'magicbricks-in', provider: 'Magicbricks India', url: 'https://www.magicbricks.com/', note: 'India official site; link out only.' },
  { id: '99acres-in', provider: '99acres India', url: 'https://www.99acres.com/', note: 'India official site; link out only.' },
  { id: 'housing-in', provider: 'Housing India', url: 'https://housing.com/', note: 'India official site; link out only.' },
];
const ALL_PLATFORMS: TownAsia4PlatformDef[] = [
  ...EXTERIOR_PLATFORMS.map((p) => ({ id: p.id, provider: p.provider, url: p.url, note: p.note })),
  ...LOCAL_PLATFORMS,
];

export interface TownAsia4Def {
  id: string; town: string; area: string; region: string;
  country: string; platformIds: string[];
  lawfulSources: string; cameraHunts: string[];
}
const S = (x: string) => `Official venue/agency public map or plan, ${x}, OSM/Overture footprints — provenance recorded per place.`;
export const TOWN_ASIA4_DEFS: TownAsia4Def[] = [
  { id: 'tashkent', town: 'Tashkent', area: 'City', region: 'Tashkent City', country: 'Uzbekistan', platformIds: ['olx-uz','uybor-uz','properstar-uz'], lawfulSources: S('Uzbekistan / Tashkent open data where published'), cameraHunts: ['Uzbekistan Ministry of Transport unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Tashkent public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'almaty', town: 'Almaty', area: 'City', region: 'Almaty City', country: 'Kazakhstan', platformIds: ['krisha-kz','olx-kz','properstar-kz'], lawfulSources: S('Kazakhstan / Almaty open data where published'), cameraHunts: ['Kazakhstan KazAvtoZhol unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Almaty public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'astana', town: 'Astana', area: 'City', region: 'Astana City', country: 'Kazakhstan', platformIds: ['krisha-kz','olx-kz','properstar-kz'], lawfulSources: S('Kazakhstan / Astana open data where published'), cameraHunts: ['Kazakhstan KazAvtoZhol unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Astana public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'bishkek', town: 'Bishkek', area: 'City', region: 'Bishkek City', country: 'Kyrgyzstan', platformIds: ['house-kg','lalafo-kg','properstar-kg'], lawfulSources: S('Kyrgyzstan / Bishkek open data where published'), cameraHunts: ['Kyrgyzstan Ministry of Transport unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Bishkek public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'dushanbe', town: 'Dushanbe', area: 'City', region: 'Dushanbe City', country: 'Tajikistan', platformIds: ['somon-tj','properstar-tj','lamudi-tj'], lawfulSources: S('Tajikistan / Dushanbe open data where published'), cameraHunts: ['Tajikistan Ministry of Transport unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Dushanbe public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'ashgabat', town: 'Ashgabat', area: 'City', region: 'Ashgabat City', country: 'Turkmenistan', platformIds: ['properstar-tm','lamudi-tm','opensooq-tm'], lawfulSources: S('Turkmenistan / Ashgabat open data where published'), cameraHunts: ['Turkmenistan Ministry of Transport unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Ashgabat public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'baku', town: 'Baku', area: 'City', region: 'Baku City', country: 'Azerbaijan', platformIds: ['bina-az','tap-az','properstar-az'], lawfulSources: S('Azerbaijan / Baku open data where published'), cameraHunts: ['Azerbaijan State Agency of Automobile Roads unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Baku public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'tbilisi', town: 'Tbilisi', area: 'City', region: 'Tbilisi City', country: 'Georgia', platformIds: ['myhome-ge','ss-ge','properstar-ge'], lawfulSources: S('Georgia / Tbilisi open data where published'), cameraHunts: ['Georgia Roads Department unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Tbilisi public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'yerevan', town: 'Yerevan', area: 'City', region: 'Yerevan City', country: 'Armenia', platformIds: ['list-am','properstar-am','lamudi-am'], lawfulSources: S('Armenia / Yerevan open data where published'), cameraHunts: ['Armenia Ministry of Territorial Administration unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Yerevan public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'kabul', town: 'Kabul', area: 'City', region: 'Kabul Province', country: 'Afghanistan', platformIds: ['properstar-af','lamudi-af','opensooq-af'], lawfulSources: S('Afghanistan / Kabul open data where published'), cameraHunts: ['Afghanistan Ministry of Public Works unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Kabul public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'islamabad', town: 'Islamabad', area: 'City', region: 'Islamabad Capital Territory', country: 'Pakistan', platformIds: ['zameen-pk','graana-pk','olx-pk'], lawfulSources: S('Pakistan / Islamabad open data where published'), cameraHunts: ['Pakistan National Highway Authority unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Islamabad public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'lahore', town: 'Lahore', area: 'City', region: 'Punjab', country: 'Pakistan', platformIds: ['zameen-pk','graana-pk','olx-pk'], lawfulSources: S('Pakistan / Lahore open data where published'), cameraHunts: ['Pakistan National Highway Authority / Punjab transport unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Lahore public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'faisalabad', town: 'Faisalabad', area: 'City', region: 'Punjab', country: 'Pakistan', platformIds: ['zameen-pk','graana-pk','olx-pk'], lawfulSources: S('Pakistan / Faisalabad open data where published'), cameraHunts: ['Pakistan National Highway Authority / Punjab transport unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Faisalabad public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'chennai', town: 'Chennai', area: 'City', region: 'Tamil Nadu', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Chennai open data where published'), cameraHunts: ['India NHAI / Tamil Nadu highways unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Chennai public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'hyderabad', town: 'Hyderabad', area: 'City', region: 'Telangana', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Hyderabad open data where published'), cameraHunts: ['India NHAI / Telangana roads unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Hyderabad public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'bangalore', town: 'Bangalore', area: 'City', region: 'Karnataka', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Bangalore open data where published'), cameraHunts: ['India NHAI / Karnataka PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Bangalore public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'pune', town: 'Pune', area: 'City', region: 'Maharashtra', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Pune open data where published'), cameraHunts: ['India NHAI / Maharashtra PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Pune public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'ahmedabad', town: 'Ahmedabad', area: 'City', region: 'Gujarat', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Ahmedabad open data where published'), cameraHunts: ['India NHAI / Gujarat roads unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Ahmedabad public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'jaipur', town: 'Jaipur', area: 'City', region: 'Rajasthan', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Jaipur open data where published'), cameraHunts: ['India NHAI / Rajasthan PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Jaipur public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'lucknow', town: 'Lucknow', area: 'City', region: 'Uttar Pradesh', country: 'India', platformIds: ['magicbricks-in','99acres-in','housing-in'], lawfulSources: S('India / Lucknow open data where published'), cameraHunts: ['India NHAI / Uttar Pradesh PWD unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Lucknow public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
];

export interface TownAsia4EnterableRow {
  townId: string; categoryId: string; label: string; botCreator: string;
  townCount: 'UNKNOWN'; patternLabel: EnterableInfoLabel; patternReason: string;
  privateLabel: EnterableInfoLabel; exactSourceNeeded: string;
  huntOwed: string; lawfulSources: string; fallback: string[]; canExecute: false;
}
export interface TownAsia4ExteriorRow {
  townId: string; categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}
export interface TownAsia4Town {
  id: string; town: string; area: string; region: string; country: string;
  pickerPath: string[];
  enterable: TownAsia4EnterableRow[]; exterior: TownAsia4ExteriorRow[];
  platforms: { id: string; provider: string; town: string; use: 'OFFICIAL_LINK_ONLY'; url: string; rateLimit: 'UNKNOWN'; limitLeft: 'UNKNOWN'; note: string; canExecute: false }[];
  cameras: {
    path: string[]; townState: 'GAP_HUNT_OWED';
    countryCoverage: { cls: string; provider: string; note: string };
    hunts: string[]; exclusions: string; pickerGapHunts: string[];
    fallback: string[]; canExecute: false;
  };
  canExecute: false;
}

export const TOWN_ASIA4: TownAsia4Town[] = TOWN_ASIA4_DEFS.map((d) => {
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
export function townAsia4CameraCounts(
  townId: string, model?: CamerasPlacePickerModel | null,
) {
  const def = TOWN_ASIA4_DEFS.find((d) => d.id === townId);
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

export function townAsia4Counts() {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let enterable = 0, exterior = 0, platforms = 0, privateRefused = 0, unknown = 0;
  for (const t of TOWN_ASIA4) {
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
    towns: TOWN_ASIA4.length,
    townNames: TOWN_ASIA4.map((t) => t.town),
    countries: [...new Set(TOWN_ASIA4.map((t) => t.country))],
    enterableRows: enterable, exteriorRows: exterior, platformRows: platforms,
    categoriesPerTown: {
      enterable: ENTERABLE_PLACE_CATEGORIES.length,
      exterior: EXTERIOR_HUNT_CATEGORIES.length,
    },
    labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown: unknown,
    connected: 0, live: 0, execution: TOWN_ASIA4_EXECUTION,
  };
}

export function townAsia4Problems(): string[] {
  const out: string[] = [];
  if (TOWN_ASIA4.length !== 20) out.push('towns must be 20');
  if (new Set(TOWN_ASIA4.map((t) => t.id)).size !== 20) out.push('town ids unique');
  for (const t of TOWN_ASIA4) {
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
    const cam = townAsia4CameraCounts(t.id, null);
    if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
      out.push(`${t.id}: camera counts UNKNOWN without picker evidence`);
    if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
      out.push(`${t.id}: camera fallback NO_DATA`);
    if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
      out.push(`${t.id}: camera hunts + exclusions required`);
    if (t.canExecute !== false) out.push(`${t.id}: canExecute false`);
  }
  if (townAsia4CanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_ASIA4_RULES = [
  'BRONX PATTERN EVERY TOWN, WHOLE WORLD: 21 enterable + 12 exterior categories, counts UNKNOWN until lawful measured source — never zero-for-absence, never invented places/prices/photos.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED honestly 0 per town today; public no-source RECONSTRUCTION labelled in info; private/restricted NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: 3 country-correct platforms per town; search on official site, nothing copied into MTI6.',
  'CAMERAS country -> region -> town: official link-out until rights recorded, transit public exterior only, private/enforcement never hunted, town counts UNKNOWN without picker evidence.',
  'Fallback always ends NO_DATA; execution DISABLED.',
] as const;
