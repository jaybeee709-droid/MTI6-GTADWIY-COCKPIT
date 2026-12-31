/* Town batch EUROPE2-99 (owner Dec 31, 2026: finish everything).
 * Next 10 towns (89 -> 99): Zurich, Brussels, Helsinki, Reykjavik,
 * Bucharest, Sofia, Zagreb, Belgrade, Kiev, Minsk on Bronx pattern:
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

export const TOWN_EUROPE2_EXECUTION = 'DISABLED' as const;
export const townEurope2CanExecute = (): false => false;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export interface TownEurope2PlatformDef { id: string; provider: string; url: string; note: string }
const LOCAL_PLATFORMS: TownEurope2PlatformDef[] = [
  { id: 'homegate-ch', provider: 'Homegate', url: 'https://www.homegate.ch/', note: 'Switzerland official site; link out only.' },
  { id: 'immoscout24-ch', provider: 'ImmoScout24 Switzerland', url: 'https://www.immoscout24.ch/', note: 'Switzerland official site; link out only.' },
  { id: 'comparis-ch', provider: 'Comparis Immobilien', url: 'https://www.comparis.ch/immobilien/', note: 'Switzerland official site; link out only.' },
  { id: 'immoweb-be', provider: 'Immoweb', url: 'https://www.immoweb.be/', note: 'Belgium official site; link out only.' },
  { id: 'zimmo-be', provider: 'Zimmo', url: 'https://www.zimmo.be/', note: 'Belgium official site; link out only.' },
  { id: 'immovlan-be', provider: 'ImmoVlan', url: 'https://immo.vlan.be/', note: 'Belgium official site; link out only.' },
  { id: 'etuovi-fi', provider: 'Etuovi', url: 'https://www.etuovi.com/', note: 'Finland official site; link out only.' },
  { id: 'oikotie-fi', provider: 'Oikotie Asunnot', url: 'https://asunnot.oikotie.fi/', note: 'Finland official site; link out only.' },
  { id: 'vuokraovi-fi', provider: 'Vuokraovi', url: 'https://www.vuokraovi.com/', note: 'Finland official site; link out only.' },
  { id: 'fasteignir-is', provider: 'Fasteignir.is', url: 'https://fasteignir.is/', note: 'Iceland official site; link out only.' },
  { id: 'mbl-fasteignir-is', provider: 'Mbl Fasteignir', url: 'https://www.mbl.is/fasteignir/', note: 'Iceland official site; link out only.' },
  { id: 'visir-fasteignir-is', provider: 'Visir Fasteignir', url: 'https://www.visir.is/fasteignir', note: 'Iceland official site; link out only.' },
  { id: 'imobiliare-ro', provider: 'Imobiliare.ro', url: 'https://www.imobiliare.ro/', note: 'Romania official site; link out only.' },
  { id: 'storia-ro', provider: 'Storia.ro', url: 'https://www.storia.ro/', note: 'Romania official site; link out only.' },
  { id: 'olx-ro', provider: 'OLX Imobiliare Romania', url: 'https://www.olx.ro/imobiliare/', note: 'Romania official site; link out only.' },
  { id: 'imot-bg', provider: 'Imot.bg', url: 'https://www.imot.bg/', note: 'Bulgaria official site; link out only.' },
  { id: 'alo-bg', provider: 'Alo.bg Imoti', url: 'https://www.alo.bg/imoti/', note: 'Bulgaria official site; link out only.' },
  { id: 'imoti-net-bg', provider: 'Imoti.net', url: 'https://www.imoti.net/', note: 'Bulgaria official site; link out only.' },
  { id: 'njuskalo-hr', provider: 'Njuskalo Nekretnine', url: 'https://www.njuskalo.hr/nekretnine', note: 'Croatia official site; link out only.' },
  { id: 'index-oglasi-hr', provider: 'Index Oglasi Nekretnine', url: 'https://www.index.hr/oglasi/nekretnine/', note: 'Croatia official site; link out only.' },
  { id: 'crozilla-hr', provider: 'Crozilla', url: 'https://www.crozilla.com/', note: 'Croatia official site; link out only.' },
  { id: 'halooglasi-rs', provider: 'Halo Oglasi Nekretnine', url: 'https://www.halooglasi.com/nekretnine', note: 'Serbia official site; link out only.' },
  { id: '4zida-rs', provider: '4zida', url: 'https://www.4zida.rs/', note: 'Serbia official site; link out only.' },
  { id: 'nekretnine-rs', provider: 'Nekretnine.rs', url: 'https://www.nekretnine.rs/', note: 'Serbia official site; link out only.' },
  { id: 'olx-ua', provider: 'OLX Nieruchomist Ukraine', url: 'https://www.olx.ua/uk/nedvizhimost/', note: 'Ukraine official site; link out only.' },
  { id: 'lun-ua', provider: 'Lun.ua', url: 'https://lun.ua/', note: 'Ukraine official site; link out only.' },
  { id: 'domria-ua', provider: 'Dom.ria', url: 'https://dom.ria.com/', note: 'Ukraine official site; link out only.' },
  { id: 'realt-by', provider: 'Realt.by', url: 'https://realt.by/', note: 'Belarus official site; link out only.' },
  { id: 'onliner-by', provider: 'Onliner Dom', url: 'https://r.onliner.by/', note: 'Belarus official site; link out only.' },
  { id: 'kufar-by', provider: 'Kufar Nedvizhimost', url: 'https://re.kufar.by/', note: 'Belarus official site; link out only.' },
];
const ALL_PLATFORMS: TownEurope2PlatformDef[] = [
  ...EXTERIOR_PLATFORMS.map((p) => ({ id: p.id, provider: p.provider, url: p.url, note: p.note })),
  ...LOCAL_PLATFORMS,
];

export interface TownEurope2Def {
  id: string; town: string; area: string; region: string;
  country: string; platformIds: string[];
  lawfulSources: string; cameraHunts: string[];
}
const S = (x: string) => `Official venue/agency public map or plan, ${x}, OSM/Overture footprints — provenance recorded per place.`;
export const TOWN_EUROPE2_DEFS: TownEurope2Def[] = [
  { id: 'zurich', town: 'Zurich', area: 'City municipality', region: 'Zurich', country: 'Switzerland', platformIds: ['homegate-ch','immoscout24-ch','comparis-ch'], lawfulSources: S('opendata.swiss / Zurich open data where published'), cameraHunts: ['ASTRA Switzerland official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'VBZ Zurich public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'brussels', town: 'Brussels', area: 'Capital region city', region: 'Brussels-Capital', country: 'Belgium', platformIds: ['immoweb-be','zimmo-be','immovlan-be'], lawfulSources: S('data.gov.be / Brussels open data where published'), cameraHunts: ['Brussels Mobility official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'STIB Brussels public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'helsinki', town: 'Helsinki', area: 'Capital municipality', region: 'Uusimaa', country: 'Finland', platformIds: ['etuovi-fi','oikotie-fi','vuokraovi-fi'], lawfulSources: S('avoindata.fi / Helsinki Region Infoshare where published'), cameraHunts: ['Fintraffic official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.', 'HSL Helsinki public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'reykjavik', town: 'Reykjavik', area: 'Capital municipality', region: 'Capital Region', country: 'Iceland', platformIds: ['fasteignir-is','mbl-fasteignir-is','visir-fasteignir-is'], lawfulSources: S('Iceland / Reykjavik open data where published'), cameraHunts: ['Vegagerdin Iceland official road cameras — link-out only until rights recorded; enforcement cameras never hunted.', 'Straeto Reykjavik public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'bucharest', town: 'Bucharest', area: 'Capital municipality', region: 'Bucharest', country: 'Romania', platformIds: ['imobiliare-ro','storia-ro','olx-ro'], lawfulSources: S('data.gov.ro / Bucharest open data where published'), cameraHunts: ['CNAIR Romania official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'STB Bucharest public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'sofia', town: 'Sofia', area: 'Capital municipality', region: 'Sofia City', country: 'Bulgaria', platformIds: ['imot-bg','alo-bg','imoti-net-bg'], lawfulSources: S('data.egov.bg / Sofia open data where published'), cameraHunts: ['Road Infrastructure Agency Bulgaria official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'Sofia public transport public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'zagreb', town: 'Zagreb', area: 'Capital city', region: 'Zagreb', country: 'Croatia', platformIds: ['njuskalo-hr','index-oglasi-hr','crozilla-hr'], lawfulSources: S('data.gov.hr / Zagreb open data where published'), cameraHunts: ['HAC Croatia official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.', 'ZET Zagreb public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'belgrade', town: 'Belgrade', area: 'Capital city', region: 'Belgrade', country: 'Serbia', platformIds: ['halooglasi-rs','4zida-rs','nekretnine-rs'], lawfulSources: S('data.gov.rs / Belgrade open data where published'), cameraHunts: ['JP Putevi Srbije official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'Belgrade public transport public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'kiev', town: 'Kiev', area: 'Capital city', region: 'Kiev', country: 'Ukraine', platformIds: ['olx-ua','lun-ua','domria-ua'], lawfulSources: S('data.gov.ua / Kiev open data where published'), cameraHunts: ['Ukravtodor official traffic data unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.', 'Kiev public transport public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'minsk', town: 'Minsk', area: 'Capital city', region: 'Minsk', country: 'Belarus', platformIds: ['realt-by','onliner-by','kufar-by'], lawfulSources: S('Belarus / Minsk open data where published'), cameraHunts: ['Belavtodor official traffic data unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.', 'Minsk public transport public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
];

export interface TownEurope2EnterableRow {
  townId: string; categoryId: string; label: string; botCreator: string;
  townCount: 'UNKNOWN'; patternLabel: EnterableInfoLabel; patternReason: string;
  privateLabel: EnterableInfoLabel; exactSourceNeeded: string;
  huntOwed: string; lawfulSources: string; fallback: string[]; canExecute: false;
}
export interface TownEurope2ExteriorRow {
  townId: string; categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}
export interface TownEurope2Town {
  id: string; town: string; area: string; region: string; country: string;
  pickerPath: string[];
  enterable: TownEurope2EnterableRow[]; exterior: TownEurope2ExteriorRow[];
  platforms: { id: string; provider: string; town: string; use: 'OFFICIAL_LINK_ONLY'; url: string; rateLimit: 'UNKNOWN'; limitLeft: 'UNKNOWN'; note: string; canExecute: false }[];
  cameras: {
    path: string[]; townState: 'GAP_HUNT_OWED';
    countryCoverage: { cls: string; provider: string; note: string };
    hunts: string[]; exclusions: string; pickerGapHunts: string[];
    fallback: string[]; canExecute: false;
  };
  canExecute: false;
}

export const TOWN_EUROPE2: TownEurope2Town[] = TOWN_EUROPE2_DEFS.map((d) => {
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
export function townEurope2CameraCounts(
  townId: string, model?: CamerasPlacePickerModel | null,
) {
  const def = TOWN_EUROPE2_DEFS.find((d) => d.id === townId);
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

export function townEurope2Counts() {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let enterable = 0, exterior = 0, platforms = 0, privateRefused = 0, unknown = 0;
  for (const t of TOWN_EUROPE2) {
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
    towns: TOWN_EUROPE2.length,
    townNames: TOWN_EUROPE2.map((t) => t.town),
    countries: [...new Set(TOWN_EUROPE2.map((t) => t.country))],
    enterableRows: enterable, exteriorRows: exterior, platformRows: platforms,
    categoriesPerTown: {
      enterable: ENTERABLE_PLACE_CATEGORIES.length,
      exterior: EXTERIOR_HUNT_CATEGORIES.length,
    },
    labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown: unknown,
    connected: 0, live: 0, execution: TOWN_EUROPE2_EXECUTION,
  };
}

export function townEurope2Problems(): string[] {
  const out: string[] = [];
  if (TOWN_EUROPE2.length !== 10) out.push('towns must be 10');
  if (new Set(TOWN_EUROPE2.map((t) => t.id)).size !== 10) out.push('town ids unique');
  for (const t of TOWN_EUROPE2) {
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
    const cam = townEurope2CameraCounts(t.id, null);
    if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
      out.push(`${t.id}: camera counts UNKNOWN without picker evidence`);
    if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
      out.push(`${t.id}: camera fallback NO_DATA`);
    if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
      out.push(`${t.id}: camera hunts + exclusions required`);
    if (t.canExecute !== false) out.push(`${t.id}: canExecute false`);
  }
  if (townEurope2CanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_EUROPE2_RULES = [
  'BRONX PATTERN EVERY TOWN, WHOLE WORLD: 21 enterable + 12 exterior categories, counts UNKNOWN until lawful measured source — never zero-for-absence, never invented places/prices/photos.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED honestly 0 per town today; public no-source RECONSTRUCTION labelled in info; private/restricted NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: 3 country-correct platforms per town; search on official site, nothing copied into MTI6.',
  'CAMERAS country -> region -> town: official link-out until rights recorded, transit public exterior only, private/enforcement never hunted, town counts UNKNOWN without picker evidence.',
  'Fallback always ends NO_DATA; execution DISABLED.',
] as const;
