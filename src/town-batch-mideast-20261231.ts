/* Town batch MIDEAST-109 (owner Dec 31, 2026: finish everything).
 * Next 10 towns (99 -> 109): Istanbul, Ankara, Tel Aviv, Riyadh,
 * Doha, Kuwait City, Muscat, Karachi, Dhaka, Kathmandu on Bronx pattern:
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

export const TOWN_MIDEAST_EXECUTION = 'DISABLED' as const;
export const townMideastCanExecute = (): false => false;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export interface TownMideastPlatformDef { id: string; provider: string; url: string; note: string }
const LOCAL_PLATFORMS: TownMideastPlatformDef[] = [
  { id: 'sahibinden-tr', provider: 'Sahibinden Emlak', url: 'https://www.sahibinden.com/emlak', note: 'Turkey official site; link out only.' },
  { id: 'hepsiemlak-tr', provider: 'Hepsiemlak', url: 'https://www.hepsiemlak.com/', note: 'Turkey official site; link out only.' },
  { id: 'emlakjet-tr', provider: 'Emlakjet', url: 'https://www.emlakjet.com/', note: 'Turkey official site; link out only.' },
  { id: 'yad2-il', provider: 'Yad2 Real Estate', url: 'https://www.yad2.co.il/realestate', note: 'Israel official site; link out only.' },
  { id: 'madlan-il', provider: 'Madlan', url: 'https://www.madlan.co.il/', note: 'Israel official site; link out only.' },
  { id: 'komo-il', provider: 'Komo Real Estate', url: 'https://www.komo.co.il/', note: 'Israel official site; link out only.' },
  { id: 'aqar-sa', provider: 'Aqar.fm', url: 'https://sa.aqar.fm/', note: 'Saudi Arabia official site; link out only.' },
  { id: 'bayut-sa', provider: 'Bayut Saudi Arabia', url: 'https://www.bayut.sa/', note: 'Saudi Arabia official site; link out only.' },
  { id: 'propertyfinder-sa', provider: 'Property Finder Saudi Arabia', url: 'https://www.propertyfinder.sa/', note: 'Saudi Arabia official site; link out only.' },
  { id: 'propertyfinder-qa', provider: 'Property Finder Qatar', url: 'https://www.propertyfinder.qa/', note: 'Qatar official site; link out only.' },
  { id: 'bayut-qa', provider: 'Bayut Qatar', url: 'https://www.bayut.qa/', note: 'Qatar official site; link out only.' },
  { id: 'qatarliving-qa', provider: 'Qatar Living Properties', url: 'https://www.qatarliving.com/properties', note: 'Qatar official site; link out only.' },
  { id: '4sale-kw', provider: '4Sale Real Estate Kuwait', url: 'https://www.4sale.com.kw/', note: 'Kuwait official site; link out only.' },
  { id: 'propertyfinder-kw', provider: 'Property Finder Kuwait', url: 'https://www.propertyfinder.com.kw/', note: 'Kuwait official site; link out only.' },
  { id: 'opensooq-kw', provider: 'OpenSooq Kuwait Real Estate', url: 'https://kw.opensooq.com/en/real-estate', note: 'Kuwait official site; link out only.' },
  { id: 'bayut-om', provider: 'Bayut Oman', url: 'https://www.bayut.om/', note: 'Oman official site; link out only.' },
  { id: 'propertyfinder-om', provider: 'Property Finder Oman', url: 'https://www.propertyfinder.om/', note: 'Oman official site; link out only.' },
  { id: 'opensooq-om', provider: 'OpenSooq Oman Real Estate', url: 'https://om.opensooq.com/en/real-estate', note: 'Oman official site; link out only.' },
  { id: 'zameen-pk', provider: 'Zameen.com', url: 'https://www.zameen.com/', note: 'Pakistan official site; link out only.' },
  { id: 'graana-pk', provider: 'Graana', url: 'https://www.graana.com/', note: 'Pakistan official site; link out only.' },
  { id: 'olx-pk', provider: 'OLX Pakistan Property', url: 'https://www.olx.com.pk/property/', note: 'Pakistan official site; link out only.' },
  { id: 'bproperty-bd', provider: 'Bproperty', url: 'https://www.bproperty.com/', note: 'Bangladesh official site; link out only.' },
  { id: 'bikroy-bd', provider: 'Bikroy Property', url: 'https://bikroy.com/en/ads/bangladesh/property', note: 'Bangladesh official site; link out only.' },
  { id: 'pbazaar-bd', provider: 'Pbazaar', url: 'https://www.pbazaar.com/', note: 'Bangladesh official site; link out only.' },
  { id: 'nepalhomes-np', provider: 'NepalHomes', url: 'https://nepalhomes.com/', note: 'Nepal official site; link out only.' },
  { id: 'basobaas-np', provider: 'Basobaas', url: 'https://basobaas.com/', note: 'Nepal official site; link out only.' },
  { id: 'hamrobazaar-np', provider: 'Hamrobazaar Real Estate', url: 'https://hamrobazaar.com/', note: 'Nepal official site; link out only.' },
];
const ALL_PLATFORMS: TownMideastPlatformDef[] = [
  ...EXTERIOR_PLATFORMS.map((p) => ({ id: p.id, provider: p.provider, url: p.url, note: p.note })),
  ...LOCAL_PLATFORMS,
];

export interface TownMideastDef {
  id: string; town: string; area: string; region: string;
  country: string; platformIds: string[];
  lawfulSources: string; cameraHunts: string[];
}
const S = (x: string) => `Official venue/agency public map or plan, ${x}, OSM/Overture footprints — provenance recorded per place.`;
export const TOWN_MIDEAST_DEFS: TownMideastDef[] = [
  { id: 'istanbul', town: 'Istanbul', area: 'Metropolitan city', region: 'Istanbul', country: 'Turkey', platformIds: ['sahibinden-tr','hepsiemlak-tr','emlakjet-tr'], lawfulSources: S('Turkey / Istanbul open data where published'), cameraHunts: ['KGM Turkey official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'Istanbul Metro public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'ankara', town: 'Ankara', area: 'Capital metropolitan city', region: 'Ankara', country: 'Turkey', platformIds: ['sahibinden-tr','hepsiemlak-tr','emlakjet-tr'], lawfulSources: S('Turkey / Ankara open data where published'), cameraHunts: ['KGM Turkey official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'Ankara Metro public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'tel-aviv', town: 'Tel Aviv', area: 'City municipality', region: 'Tel Aviv District', country: 'Israel', platformIds: ['yad2-il','madlan-il','komo-il'], lawfulSources: S('data.gov.il / Tel Aviv open data where published'), cameraHunts: ['Netivei Israel official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'Tel Aviv light rail public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'riyadh', town: 'Riyadh', area: 'Capital city', region: 'Riyadh Region', country: 'Saudi Arabia', platformIds: ['aqar-sa','bayut-sa','propertyfinder-sa'], lawfulSources: S('Saudi open data / Riyadh data where published'), cameraHunts: ['Saudi Ministry of Transport official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'Riyadh Metro public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'doha', town: 'Doha', area: 'Capital municipality', region: 'Doha', country: 'Qatar', platformIds: ['propertyfinder-qa','bayut-qa','qatarliving-qa'], lawfulSources: S('Qatar open data / Doha data where published'), cameraHunts: ['Ashghal Qatar official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'Doha Metro public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'kuwait-city', town: 'Kuwait City', area: 'Capital city', region: 'Capital Governorate', country: 'Kuwait', platformIds: ['4sale-kw','propertyfinder-kw','opensooq-kw'], lawfulSources: S('Kuwait open data where published'), cameraHunts: ['Kuwait Ministry of Public Works official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'Kuwait public transport public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'muscat', town: 'Muscat', area: 'Capital governorate city', region: 'Muscat Governorate', country: 'Oman', platformIds: ['bayut-om','propertyfinder-om','opensooq-om'], lawfulSources: S('Oman open data / Muscat data where published'), cameraHunts: ['Oman Ministry of Transport official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'Muscat public transport public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'karachi', town: 'Karachi', area: 'Metropolitan city', region: 'Sindh', country: 'Pakistan', platformIds: ['zameen-pk','graana-pk','olx-pk'], lawfulSources: S('Pakistan open data / Karachi data where published'), cameraHunts: ['National Highway Authority Pakistan official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'Karachi public transport public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'dhaka', town: 'Dhaka', area: 'Capital city', region: 'Dhaka Division', country: 'Bangladesh', platformIds: ['bproperty-bd','bikroy-bd','pbazaar-bd'], lawfulSources: S('Bangladesh open data / Dhaka data where published'), cameraHunts: ['Roads and Highways Department Bangladesh official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'Dhaka Metro Rail public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'kathmandu', town: 'Kathmandu', area: 'Capital metropolitan city', region: 'Bagmati', country: 'Nepal', platformIds: ['nepalhomes-np','basobaas-np','hamrobazaar-np'], lawfulSources: S('Nepal open data / Kathmandu data where published'), cameraHunts: ['Department of Roads Nepal official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'Kathmandu public transport public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
];

export interface TownMideastEnterableRow {
  townId: string; categoryId: string; label: string; botCreator: string;
  townCount: 'UNKNOWN'; patternLabel: EnterableInfoLabel; patternReason: string;
  privateLabel: EnterableInfoLabel; exactSourceNeeded: string;
  huntOwed: string; lawfulSources: string; fallback: string[]; canExecute: false;
}
export interface TownMideastExteriorRow {
  townId: string; categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}
export interface TownMideastTown {
  id: string; town: string; area: string; region: string; country: string;
  pickerPath: string[];
  enterable: TownMideastEnterableRow[]; exterior: TownMideastExteriorRow[];
  platforms: { id: string; provider: string; town: string; use: 'OFFICIAL_LINK_ONLY'; url: string; rateLimit: 'UNKNOWN'; limitLeft: 'UNKNOWN'; note: string; canExecute: false }[];
  cameras: {
    path: string[]; townState: 'GAP_HUNT_OWED';
    countryCoverage: { cls: string; provider: string; note: string };
    hunts: string[]; exclusions: string; pickerGapHunts: string[];
    fallback: string[]; canExecute: false;
  };
  canExecute: false;
}

export const TOWN_MIDEAST: TownMideastTown[] = TOWN_MIDEAST_DEFS.map((d) => {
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
export function townMideastCameraCounts(
  townId: string, model?: CamerasPlacePickerModel | null,
) {
  const def = TOWN_MIDEAST_DEFS.find((d) => d.id === townId);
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

export function townMideastCounts() {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let enterable = 0, exterior = 0, platforms = 0, privateRefused = 0, unknown = 0;
  for (const t of TOWN_MIDEAST) {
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
    towns: TOWN_MIDEAST.length,
    townNames: TOWN_MIDEAST.map((t) => t.town),
    countries: [...new Set(TOWN_MIDEAST.map((t) => t.country))],
    enterableRows: enterable, exteriorRows: exterior, platformRows: platforms,
    categoriesPerTown: {
      enterable: ENTERABLE_PLACE_CATEGORIES.length,
      exterior: EXTERIOR_HUNT_CATEGORIES.length,
    },
    labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown: unknown,
    connected: 0, live: 0, execution: TOWN_MIDEAST_EXECUTION,
  };
}

export function townMideastProblems(): string[] {
  const out: string[] = [];
  if (TOWN_MIDEAST.length !== 10) out.push('towns must be 10');
  if (new Set(TOWN_MIDEAST.map((t) => t.id)).size !== 10) out.push('town ids unique');
  for (const t of TOWN_MIDEAST) {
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
    const cam = townMideastCameraCounts(t.id, null);
    if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
      out.push(`${t.id}: camera counts UNKNOWN without picker evidence`);
    if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
      out.push(`${t.id}: camera fallback NO_DATA`);
    if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
      out.push(`${t.id}: camera hunts + exclusions required`);
    if (t.canExecute !== false) out.push(`${t.id}: canExecute false`);
  }
  if (townMideastCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_MIDEAST_RULES = [
  'BRONX PATTERN EVERY TOWN, WHOLE WORLD: 21 enterable + 12 exterior categories, counts UNKNOWN until lawful measured source — never zero-for-absence, never invented places/prices/photos.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED honestly 0 per town today; public no-source RECONSTRUCTION labelled in info; private/restricted NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: 3 country-correct platforms per town; search on official site, nothing copied into MTI6.',
  'CAMERAS country -> region -> town: official link-out until rights recorded, transit public exterior only, private/enforcement never hunted, town counts UNKNOWN without picker evidence.',
  'Fallback always ends NO_DATA; execution DISABLED.',
] as const;
