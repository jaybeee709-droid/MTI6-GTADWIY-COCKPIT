/* Town batch LATAM-139 (owner Jan 1, 2027: keep building).
 * Next 10 towns (129 -> 139): Lima, Quito, La Paz, Asuncion,
 * Montevideo, Caracas, Panama City, San Jose (Costa Rica),
 * Guatemala City, Santo Domingo on Bronx pattern:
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

export const TOWN_LATAM_EXECUTION = 'DISABLED' as const;
export const townLatamCanExecute = (): false => false;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export interface TownLatamPlatformDef { id: string; provider: string; url: string; note: string }
const LOCAL_PLATFORMS: TownLatamPlatformDef[] = [
  { id: 'urbania-pe', provider: 'Urbania Peru', url: 'https://urbania.pe/', note: 'Peru official site; link out only.' },
  { id: 'adondevivir-pe', provider: 'Adondevivir Peru', url: 'https://www.adondevivir.com/', note: 'Peru official site; link out only.' },
  { id: 'properati-pe', provider: 'Properati Peru', url: 'https://www.properati.com.pe/', note: 'Peru official site; link out only.' },
  { id: 'plusvalia-ec', provider: 'Plusvalia Ecuador', url: 'https://www.plusvalia.com/', note: 'Ecuador official site; link out only.' },
  { id: 'properati-ec', provider: 'Properati Ecuador', url: 'https://www.properati.com.ec/', note: 'Ecuador official site; link out only.' },
  { id: 'olx-ec', provider: 'OLX Ecuador', url: 'https://www.olx.com.ec/', note: 'Ecuador official site; link out only.' },
  { id: 'ultracasas-bo', provider: 'UltraCasas Bolivia', url: 'https://www.ultracasas.com/', note: 'Bolivia official site; link out only.' },
  { id: 'infocasas-bo', provider: 'InfoCasas Bolivia', url: 'https://www.infocasas.com.bo/', note: 'Bolivia official site; link out only.' },
  { id: 'properati-bo', provider: 'Properati Bolivia', url: 'https://www.properati.com.bo/', note: 'Bolivia official site; link out only.' },
  { id: 'infocasas-py', provider: 'InfoCasas Paraguay', url: 'https://www.infocasas.com.py/', note: 'Paraguay official site; link out only.' },
  { id: 'clasipar-py', provider: 'Clasipar Paraguay', url: 'https://clasipar.paraguay.com/', note: 'Paraguay official site; link out only.' },
  { id: 'properati-py', provider: 'Properati Paraguay', url: 'https://www.properati.com.py/', note: 'Paraguay official site; link out only.' },
  { id: 'infocasas-uy', provider: 'InfoCasas Uruguay', url: 'https://www.infocasas.com.uy/', note: 'Uruguay official site; link out only.' },
  { id: 'mercadolibre-uy', provider: 'Mercado Libre Uruguay Inmuebles', url: 'https://inmuebles.mercadolibre.com.uy/', note: 'Uruguay official site; link out only.' },
  { id: 'properati-uy', provider: 'Properati Uruguay', url: 'https://www.properati.com.uy/', note: 'Uruguay official site; link out only.' },
  { id: 'tuinmueble-ve', provider: 'TuInmueble Venezuela', url: 'https://www.tuinmueble.com/', note: 'Venezuela official site; link out only.' },
  { id: 'mercadolibre-ve', provider: 'Mercado Libre Venezuela Inmuebles', url: 'https://inmuebles.mercadolibre.com.ve/', note: 'Venezuela official site; link out only.' },
  { id: 'properati-ve', provider: 'Properati Venezuela', url: 'https://www.properati.com.ve/', note: 'Venezuela official site; link out only.' },
  { id: 'encuentra24-pa', provider: 'Encuentra24 Panama', url: 'https://www.encuentra24.com/panama-es/bienes-raices', note: 'Panama official site; link out only.' },
  { id: 'compreoalquile-pa', provider: 'CompreoAlquile Panama', url: 'https://www.compreoalquile.com/', note: 'Panama official site; link out only.' },
  { id: 'properati-pa', provider: 'Properati Panama', url: 'https://www.properati.com.pa/', note: 'Panama official site; link out only.' },
  { id: 'encuentra24-cr', provider: 'Encuentra24 Costa Rica', url: 'https://www.encuentra24.com/costa-rica-es/bienes-raices', note: 'Costa Rica official site; link out only.' },
  { id: 'crmls-cr', provider: 'Costa Rica MLS', url: 'https://www.crmls.com/', note: 'Costa Rica official site; link out only.' },
  { id: 'properati-cr', provider: 'Properati Costa Rica', url: 'https://www.properati.co.cr/', note: 'Costa Rica official site; link out only.' },
  { id: 'encuentra24-gt', provider: 'Encuentra24 Guatemala', url: 'https://www.encuentra24.com/guatemala-es/bienes-raices', note: 'Guatemala official site; link out only.' },
  { id: 'properati-gt', provider: 'Properati Guatemala', url: 'https://www.properati.com.gt/', note: 'Guatemala official site; link out only.' },
  { id: 'olx-gt', provider: 'OLX Guatemala', url: 'https://www.olx.com.gt/', note: 'Guatemala official site; link out only.' },
  { id: 'supercasas-do', provider: 'SuperCasas Dominican Republic', url: 'https://www.supercasas.com/', note: 'Dominican Republic official site; link out only.' },
  { id: 'corotos-do', provider: 'Corotos Dominican Republic', url: 'https://www.corotos.com.do/', note: 'Dominican Republic official site; link out only.' },
  { id: 'properati-do', provider: 'Properati Dominican Republic', url: 'https://www.properati.com.do/', note: 'Dominican Republic official site; link out only.' },
];
const ALL_PLATFORMS: TownLatamPlatformDef[] = [
  ...EXTERIOR_PLATFORMS.map((p) => ({ id: p.id, provider: p.provider, url: p.url, note: p.note })),
  ...LOCAL_PLATFORMS,
];

export interface TownLatamDef {
  id: string; town: string; area: string; region: string;
  country: string; platformIds: string[];
  lawfulSources: string; cameraHunts: string[];
}
const S = (x: string) => `Official venue/agency public map or plan, ${x}, OSM/Overture footprints — provenance recorded per place.`;
export const TOWN_LATAM_DEFS: TownLatamDef[] = [
  { id: 'lima', town: 'Lima', area: 'Capital city', region: 'Lima Province', country: 'Peru', platformIds: ['urbania-pe','adondevivir-pe','properati-pe'], lawfulSources: S('Peru / Lima open data where published'), cameraHunts: ['MTC Peru / ATU Lima official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Lima Metro / Metropolitano public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'quito', town: 'Quito', area: 'Capital city', region: 'Pichincha', country: 'Ecuador', platformIds: ['plusvalia-ec','properati-ec','olx-ec'], lawfulSources: S('Ecuador / Quito open data where published'), cameraHunts: ['ANT Ecuador / EPMMOP Quito official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Quito Metro public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'la-paz', town: 'La Paz', area: 'Seat of government city', region: 'La Paz Department', country: 'Bolivia', platformIds: ['ultracasas-bo','infocasas-bo','properati-bo'], lawfulSources: S('Bolivia / La Paz open data where published'), cameraHunts: ['ABC Bolivia unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.','Mi Teleferico La Paz public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'asuncion', town: 'Asuncion', area: 'Capital city', region: 'Capital District', country: 'Paraguay', platformIds: ['infocasas-py','clasipar-py','properati-py'], lawfulSources: S('Paraguay / Asuncion open data where published'), cameraHunts: ['MOPC Paraguay official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Asuncion public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'montevideo', town: 'Montevideo', area: 'Capital city', region: 'Montevideo Department', country: 'Uruguay', platformIds: ['infocasas-uy','mercadolibre-uy','properati-uy'], lawfulSources: S('Uruguay / Montevideo open data where published'), cameraHunts: ['MTOP Uruguay / Intendencia de Montevideo official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Montevideo STM bus public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'caracas', town: 'Caracas', area: 'Capital city', region: 'Capital District', country: 'Venezuela', platformIds: ['tuinmueble-ve','mercadolibre-ve','properati-ve'], lawfulSources: S('Venezuela / Caracas open data where published'), cameraHunts: ['INTT Venezuela unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.','Caracas Metro public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'panama-city', town: 'Panama City', area: 'Capital city', region: 'Panama Province', country: 'Panama', platformIds: ['encuentra24-pa','compreoalquile-pa','properati-pa'], lawfulSources: S('Panama open data where published'), cameraHunts: ['ATTT Panama / MOP Panama official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Panama Metro public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'san-jose-cr', town: 'San Jose', area: 'Capital city, Costa Rica', region: 'San Jose Province', country: 'Costa Rica', platformIds: ['encuentra24-cr','crmls-cr','properati-cr'], lawfulSources: S('Costa Rica / San Jose open data where published'), cameraHunts: ['MOPT Costa Rica / COSEVI official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','San Jose public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'guatemala-city', town: 'Guatemala City', area: 'Capital city', region: 'Guatemala Department', country: 'Guatemala', platformIds: ['encuentra24-gt','properati-gt','olx-gt'], lawfulSources: S('Guatemala open data where published'), cameraHunts: ['CIV Guatemala unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.','Transmetro Guatemala City public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'santo-domingo', town: 'Santo Domingo', area: 'Capital city', region: 'Distrito Nacional', country: 'Dominican Republic', platformIds: ['supercasas-do','corotos-do','properati-do'], lawfulSources: S('Dominican Republic / Santo Domingo open data where published'), cameraHunts: ['INTRANT Dominican Republic / MOPC RD official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Santo Domingo Metro public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
];

export interface TownLatamEnterableRow {
  townId: string; categoryId: string; label: string; botCreator: string;
  townCount: 'UNKNOWN'; patternLabel: EnterableInfoLabel; patternReason: string;
  privateLabel: EnterableInfoLabel; exactSourceNeeded: string;
  huntOwed: string; lawfulSources: string; fallback: string[]; canExecute: false;
}
export interface TownLatamExteriorRow {
  townId: string; categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}
export interface TownLatamTown {
  id: string; town: string; area: string; region: string; country: string;
  pickerPath: string[];
  enterable: TownLatamEnterableRow[]; exterior: TownLatamExteriorRow[];
  platforms: { id: string; provider: string; town: string; use: 'OFFICIAL_LINK_ONLY'; url: string; rateLimit: 'UNKNOWN'; limitLeft: 'UNKNOWN'; note: string; canExecute: false }[];
  cameras: {
    path: string[]; townState: 'GAP_HUNT_OWED';
    countryCoverage: { cls: string; provider: string; note: string };
    hunts: string[]; exclusions: string; pickerGapHunts: string[];
    fallback: string[]; canExecute: false;
  };
  canExecute: false;
}

export const TOWN_LATAM: TownLatamTown[] = TOWN_LATAM_DEFS.map((d) => {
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
export function townLatamCameraCounts(
  townId: string, model?: CamerasPlacePickerModel | null,
) {
  const def = TOWN_LATAM_DEFS.find((d) => d.id === townId);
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

export function townLatamCounts() {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let enterable = 0, exterior = 0, platforms = 0, privateRefused = 0, unknown = 0;
  for (const t of TOWN_LATAM) {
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
    towns: TOWN_LATAM.length,
    townNames: TOWN_LATAM.map((t) => t.town),
    countries: [...new Set(TOWN_LATAM.map((t) => t.country))],
    enterableRows: enterable, exteriorRows: exterior, platformRows: platforms,
    categoriesPerTown: {
      enterable: ENTERABLE_PLACE_CATEGORIES.length,
      exterior: EXTERIOR_HUNT_CATEGORIES.length,
    },
    labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown: unknown,
    connected: 0, live: 0, execution: TOWN_LATAM_EXECUTION,
  };
}

export function townLatamProblems(): string[] {
  const out: string[] = [];
  if (TOWN_LATAM.length !== 10) out.push('towns must be 10');
  if (new Set(TOWN_LATAM.map((t) => t.id)).size !== 10) out.push('town ids unique');
  for (const t of TOWN_LATAM) {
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
    const cam = townLatamCameraCounts(t.id, null);
    if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
      out.push(`${t.id}: camera counts UNKNOWN without picker evidence`);
    if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
      out.push(`${t.id}: camera fallback NO_DATA`);
    if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
      out.push(`${t.id}: camera hunts + exclusions required`);
    if (t.canExecute !== false) out.push(`${t.id}: canExecute false`);
  }
  if (townLatamCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_LATAM_RULES = [
  'BRONX PATTERN EVERY TOWN, WHOLE WORLD: 21 enterable + 12 exterior categories, counts UNKNOWN until lawful measured source — never zero-for-absence, never invented places/prices/photos.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED honestly 0 per town today; public no-source RECONSTRUCTION labelled in info; private/restricted NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: 3 country-correct platforms per town; search on official site, nothing copied into MTI6.',
  'CAMERAS country -> region -> town: official link-out until rights recorded, transit public exterior only, private/enforcement never hunted, town counts UNKNOWN without picker evidence.',
  'Fallback always ends NO_DATA; execution DISABLED.',
] as const;
