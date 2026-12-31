/* Town batch EUROPE2 (owner Dec 31, 2026: finish everything).
 * Next 10 towns: Vienna, Prague, Warsaw, Budapest, Athens, Lisbon, Dublin, Stockholm, Copenhagen, Oslo on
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

export const TOWN_EUROPE_EXECUTION = 'DISABLED' as const;
export const townEuropeCanExecute = (): false => false;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export interface TownEuropePlatformDef { id: string; provider: string; url: string; note: string }
const LOCAL_PLATFORMS: TownEuropePlatformDef[] = [
  { id: 'willhaben-at', provider: 'willhaben Immobilien', url: 'https://www.willhaben.at/iad/immobilien', note: 'Austria official site; link out only.' },
  { id: 'immoscout24-at', provider: 'ImmoScout24 Austria', url: 'https://www.immobilienscout24.at/', note: 'Austria official site; link out only.' },
  { id: 'derstandard-at', provider: 'derStandard Immobilien', url: 'https://immobilien.derstandard.at/', note: 'Austria official site; link out only.' },
  { id: 'sreality-cz', provider: 'Sreality', url: 'https://www.sreality.cz/', note: 'Czechia official site; link out only.' },
  { id: 'bezrealitky-cz', provider: 'Bezrealitky', url: 'https://www.bezrealitky.cz/', note: 'Czechia official site; link out only.' },
  { id: 'reality-idnes-cz', provider: 'Reality iDNES', url: 'https://reality.idnes.cz/', note: 'Czechia official site; link out only.' },
  { id: 'otodom-pl', provider: 'Otodom', url: 'https://www.otodom.pl/', note: 'Poland official site; link out only.' },
  { id: 'olx-pl', provider: 'OLX Nieruchomosci', url: 'https://www.olx.pl/nieruchomosci/', note: 'Poland official site; link out only.' },
  { id: 'morizon-pl', provider: 'Morizon', url: 'https://www.morizon.pl/', note: 'Poland official site; link out only.' },
  { id: 'ingatlan-hu', provider: 'Ingatlan.com', url: 'https://ingatlan.com/', note: 'Hungary official site; link out only.' },
  { id: 'alberlet-hu', provider: 'Alberlet.hu', url: 'https://www.alberlet.hu/', note: 'Hungary official site; link out only.' },
  { id: 'otthoncentrum-hu', provider: 'Otthon Centrum', url: 'https://www.oc.hu/', note: 'Hungary official site; link out only.' },
  { id: 'spitogatos-gr', provider: 'Spitogatos', url: 'https://www.spitogatos.gr/', note: 'Greece official site; link out only.' },
  { id: 'xe-gr', provider: 'XE Property', url: 'https://www.xe.gr/property/', note: 'Greece official site; link out only.' },
  { id: 'indomio-gr', provider: 'Indomio Greece', url: 'https://www.indomio.gr/', note: 'Greece official site; link out only.' },
  { id: 'idealista-pt', provider: 'Idealista Portugal', url: 'https://www.idealista.pt/', note: 'Portugal official site; link out only.' },
  { id: 'imovirtual-pt', provider: 'Imovirtual', url: 'https://www.imovirtual.com/', note: 'Portugal official site; link out only.' },
  { id: 'casasapo-pt', provider: 'Casa Sapo', url: 'https://casa.sapo.pt/', note: 'Portugal official site; link out only.' },
  { id: 'daft-ie', provider: 'Daft.ie', url: 'https://www.daft.ie/', note: 'Ireland official site; link out only.' },
  { id: 'myhome-ie', provider: 'MyHome.ie', url: 'https://www.myhome.ie/', note: 'Ireland official site; link out only.' },
  { id: 'property-ie', provider: 'Property.ie', url: 'https://www.property.ie/', note: 'Ireland official site; link out only.' },
  { id: 'hemnet-se', provider: 'Hemnet', url: 'https://www.hemnet.se/', note: 'Sweden official site; link out only.' },
  { id: 'booli-se', provider: 'Booli', url: 'https://www.booli.se/', note: 'Sweden official site; link out only.' },
  { id: 'blocket-se', provider: 'Blocket Bostad', url: 'https://www.blocket.se/bostad', note: 'Sweden official site; link out only.' },
  { id: 'boliga-dk', provider: 'Boliga', url: 'https://www.boliga.dk/', note: 'Denmark official site; link out only.' },
  { id: 'boligsiden-dk', provider: 'Boligsiden', url: 'https://www.boligsiden.dk/', note: 'Denmark official site; link out only.' },
  { id: 'home-dk', provider: 'Home.dk', url: 'https://home.dk/', note: 'Denmark official site; link out only.' },
  { id: 'finn-no', provider: 'FINN Eiendom', url: 'https://www.finn.no/realestate/', note: 'Norway official site; link out only.' },
  { id: 'hjem-no', provider: 'Hjem.no', url: 'https://hjem.no/', note: 'Norway official site; link out only.' },
  { id: 'krogsveen-no', provider: 'Krogsveen', url: 'https://www.krogsveen.no/', note: 'Norway official site; link out only.' },
];
const ALL_PLATFORMS: TownEuropePlatformDef[] = [
  ...EXTERIOR_PLATFORMS.map((p) => ({ id: p.id, provider: p.provider, url: p.url, note: p.note })),
  ...LOCAL_PLATFORMS,
];

export interface TownEuropeDef {
  id: string; town: string; area: string; region: string;
  country: string; platformIds: string[];
  lawfulSources: string; cameraHunts: string[];
}
const S = (x: string) => `Official venue/agency public map or plan, ${x}, OSM/Overture footprints — provenance recorded per place.`;
export const TOWN_EUROPE_DEFS: TownEuropeDef[] = [
  { id: 'vienna', town: 'Vienna', area: 'Capital federal state', region: 'Vienna', country: 'Austria', platformIds: ['willhaben-at','immoscout24-at','derstandard-at'], lawfulSources: S('data.gv.at / Vienna open data where published'), cameraHunts: ['ASFINAG / Vienna official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.', 'Wiener Linien public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'prague', town: 'Prague', area: 'Capital city region', region: 'Prague', country: 'Czechia', platformIds: ['sreality-cz','bezrealitky-cz','reality-idnes-cz'], lawfulSources: S('data.gov.cz / Prague open data where published'), cameraHunts: ['TSK Prague official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'DPP Prague public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'warsaw', town: 'Warsaw', area: 'Capital city', region: 'Masovian', country: 'Poland', platformIds: ['otodom-pl','olx-pl','morizon-pl'], lawfulSources: S('dane.gov.pl / Warsaw open data where published'), cameraHunts: ['GDDKiA / ZDM Warsaw official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'Warsaw public transport public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'budapest', town: 'Budapest', area: 'Capital city', region: 'Budapest', country: 'Hungary', platformIds: ['ingatlan-hu','alberlet-hu','otthoncentrum-hu'], lawfulSources: S('Hungary / Budapest open data where published'), cameraHunts: ['Budapest Kozut official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'BKK Budapest public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'athens', town: 'Athens', area: 'Capital municipality', region: 'Attica', country: 'Greece', platformIds: ['spitogatos-gr','xe-gr','indomio-gr'], lawfulSources: S('data.gov.gr / Athens open data where published'), cameraHunts: ['Athens official traffic data unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.', 'Athens public transport public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'lisbon', town: 'Lisbon', area: 'Capital municipality', region: 'Lisbon', country: 'Portugal', platformIds: ['idealista-pt','imovirtual-pt','casasapo-pt'], lawfulSources: S('dados.gov.pt / Lisbon open data where published'), cameraHunts: ['Infraestruturas de Portugal official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'Metro Lisboa public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'dublin', town: 'Dublin', area: 'Capital city', region: 'Leinster', country: 'Ireland', platformIds: ['daft-ie','myhome-ie','property-ie'], lawfulSources: S('data.gov.ie / Dublin open data where published'), cameraHunts: ['TII Ireland official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.', 'Dublin public transport public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'stockholm', town: 'Stockholm', area: 'Capital municipality', region: 'Stockholm County', country: 'Sweden', platformIds: ['hemnet-se','booli-se','blocket-se'], lawfulSources: S('dataportal.se / Stockholm open data where published'), cameraHunts: ['Trafikverket official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.', 'SL Stockholm public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'copenhagen', town: 'Copenhagen', area: 'Capital municipality', region: 'Capital Region', country: 'Denmark', platformIds: ['boliga-dk','boligsiden-dk','home-dk'], lawfulSources: S('data.gov.dk / Copenhagen open data where published'), cameraHunts: ['Vejdirektoratet official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'Copenhagen Metro public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'oslo', town: 'Oslo', area: 'Capital municipality', region: 'Oslo', country: 'Norway', platformIds: ['finn-no','hjem-no','krogsveen-no'], lawfulSources: S('data.norge.no / Oslo open data where published'), cameraHunts: ['Statens vegvesen official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.', 'Ruter Oslo public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
];

export interface TownEuropeEnterableRow {
  townId: string; categoryId: string; label: string; botCreator: string;
  townCount: 'UNKNOWN'; patternLabel: EnterableInfoLabel; patternReason: string;
  privateLabel: EnterableInfoLabel; exactSourceNeeded: string;
  huntOwed: string; lawfulSources: string; fallback: string[]; canExecute: false;
}
export interface TownEuropeExteriorRow {
  townId: string; categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}
export interface TownEuropeTown {
  id: string; town: string; area: string; region: string; country: string;
  pickerPath: string[];
  enterable: TownEuropeEnterableRow[]; exterior: TownEuropeExteriorRow[];
  platforms: { id: string; provider: string; town: string; use: 'OFFICIAL_LINK_ONLY'; url: string; rateLimit: 'UNKNOWN'; limitLeft: 'UNKNOWN'; note: string; canExecute: false }[];
  cameras: {
    path: string[]; townState: 'GAP_HUNT_OWED';
    countryCoverage: { cls: string; provider: string; note: string };
    hunts: string[]; exclusions: string; pickerGapHunts: string[];
    fallback: string[]; canExecute: false;
  };
  canExecute: false;
}

export const TOWN_EUROPE: TownEuropeTown[] = TOWN_EUROPE_DEFS.map((d) => {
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
export function townEuropeCameraCounts(
  townId: string, model?: CamerasPlacePickerModel | null,
) {
  const def = TOWN_EUROPE_DEFS.find((d) => d.id === townId);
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

export function townEuropeCounts() {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let enterable = 0, exterior = 0, platforms = 0, privateRefused = 0, unknown = 0;
  for (const t of TOWN_EUROPE) {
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
    towns: TOWN_EUROPE.length,
    townNames: TOWN_EUROPE.map((t) => t.town),
    countries: [...new Set(TOWN_EUROPE.map((t) => t.country))],
    enterableRows: enterable, exteriorRows: exterior, platformRows: platforms,
    categoriesPerTown: {
      enterable: ENTERABLE_PLACE_CATEGORIES.length,
      exterior: EXTERIOR_HUNT_CATEGORIES.length,
    },
    labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown: unknown,
    connected: 0, live: 0, execution: TOWN_EUROPE_EXECUTION,
  };
}

export function townEuropeProblems(): string[] {
  const out: string[] = [];
  if (TOWN_EUROPE.length !== 10) out.push('towns must be 10');
  if (new Set(TOWN_EUROPE.map((t) => t.id)).size !== 10) out.push('town ids unique');
  for (const t of TOWN_EUROPE) {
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
    const cam = townEuropeCameraCounts(t.id, null);
    if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
      out.push(`${t.id}: camera counts UNKNOWN without picker evidence`);
    if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
      out.push(`${t.id}: camera fallback NO_DATA`);
    if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
      out.push(`${t.id}: camera hunts + exclusions required`);
    if (t.canExecute !== false) out.push(`${t.id}: canExecute false`);
  }
  if (townEuropeCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_EUROPE_RULES = [
  'BRONX PATTERN EVERY TOWN, WHOLE WORLD: 21 enterable + 12 exterior categories, counts UNKNOWN until lawful measured source — never zero-for-absence, never invented places/prices/photos.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED honestly 0 per town today; public no-source RECONSTRUCTION labelled in info; private/restricted NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: 3 country-correct platforms per town; search on official site, nothing copied into MTI6.',
  'CAMERAS country -> region -> town: official link-out until rights recorded, transit public exterior only, private/enforcement never hunted, town counts UNKNOWN without picker evidence.',
  'Fallback always ends NO_DATA; execution DISABLED.',
] as const;
