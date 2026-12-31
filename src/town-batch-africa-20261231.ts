/* Town batch AFRICA/SAMERICA (owner Dec 31, 2026: finish everything).
 * Next 10 towns: Lagos, Cairo, Johannesburg, Nairobi, Accra,
 * Sao Paulo, Rio de Janeiro, Buenos Aires, Santiago, Bogota on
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

export const TOWN_AFRICA_EXECUTION = 'DISABLED' as const;
export const townAfricaCanExecute = (): false => false;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export interface TownAfricaPlatformDef { id: string; provider: string; url: string; note: string }
const LOCAL_PLATFORMS: TownAfricaPlatformDef[] = [
  { id: 'propertypro-ng', provider: 'PropertyPro Nigeria', url: 'https://propertypro.ng/', note: 'Nigeria official site; link out only.' },
  { id: 'privateproperty-ng', provider: 'Private Property Nigeria', url: 'https://www.privateproperty.com.ng/', note: 'Nigeria official site; link out only.' },
  { id: 'nigeriapropertycentre-ng', provider: 'Nigeria Property Centre', url: 'https://nigeriapropertycentre.com/', note: 'Nigeria official site; link out only.' },
  { id: 'aqarmap-eg', provider: 'Aqarmap', url: 'https://aqarmap.com.eg/en', note: 'Egypt official site; link out only.' },
  { id: 'propertyfinder-eg', provider: 'Property Finder Egypt', url: 'https://www.propertyfinder.eg/en', note: 'Egypt official site; link out only.' },
  { id: 'dubizzle-eg', provider: 'dubizzle Egypt Property', url: 'https://www.dubizzle.com.eg/en/property-for-sale/residential/', note: 'Egypt official site; link out only.' },
  { id: 'property24-za', provider: 'Property24', url: 'https://www.property24.com/', note: 'South Africa official site; link out only.' },
  { id: 'privateproperty-za', provider: 'Private Property South Africa', url: 'https://www.privateproperty.co.za/', note: 'South Africa official site; link out only.' },
  { id: 'gumtree-za', provider: 'Gumtree South Africa Property', url: 'https://www.gumtree.co.za/s-property/v1c9145p1', note: 'South Africa official site; link out only.' },
  { id: 'buyrentkenya-ke', provider: 'BuyRentKenya', url: 'https://www.buyrentkenya.com/', note: 'Kenya official site; link out only.' },
  { id: 'property24-ke', provider: 'Property24 Kenya', url: 'https://www.property24.co.ke/', note: 'Kenya official site; link out only.' },
  { id: 'pigia-ke', provider: 'PigiaMe Property', url: 'https://www.pigiame.co.ke/real-estate', note: 'Kenya official site; link out only.' },
  { id: 'meqasa-gh', provider: 'MeQasa', url: 'https://meqasa.com/', note: 'Ghana official site; link out only.' },
  { id: 'tonaton-gh', provider: 'Tonaton Property', url: 'https://tonaton.com/en/ads/ghana/property', note: 'Ghana official site; link out only.' },
  { id: 'jiji-gh', provider: 'Jiji Ghana Real Estate', url: 'https://jiji.com.gh/real-estate', note: 'Ghana official site; link out only.' },
  { id: 'zapimoveis-br', provider: 'ZAP Imoveis', url: 'https://www.zapimoveis.com.br/', note: 'Brazil official site; link out only.' },
  { id: 'vivareal-br', provider: 'Viva Real', url: 'https://www.vivareal.com.br/', note: 'Brazil official site; link out only.' },
  { id: 'quintoandar-br', provider: 'QuintoAndar', url: 'https://www.quintoandar.com.br/', note: 'Brazil official site; link out only.' },
  { id: 'zonaprop-ar', provider: 'ZonaProp', url: 'https://www.zonaprop.com.ar/', note: 'Argentina official site; link out only.' },
  { id: 'argenprop-ar', provider: 'Argenprop', url: 'https://www.argenprop.com/', note: 'Argentina official site; link out only.' },
  { id: 'mercadolibre-ar', provider: 'Mercado Libre Inmuebles', url: 'https://inmuebles.mercadolibre.com.ar/', note: 'Argentina official site; link out only.' },
  { id: 'portalinmobiliario-cl', provider: 'Portal Inmobiliario', url: 'https://www.portalinmobiliario.com/', note: 'Chile official site; link out only.' },
  { id: 'yapo-cl', provider: 'Yapo Inmuebles', url: 'https://www.yapo.cl/inmuebles', note: 'Chile official site; link out only.' },
  { id: 'toctoc-cl', provider: 'TocToc', url: 'https://www.toctoc.com/', note: 'Chile official site; link out only.' },
  { id: 'fincaraiz-co', provider: 'Finca Raiz', url: 'https://www.fincaraiz.com.co/', note: 'Colombia official site; link out only.' },
  { id: 'metrocuadrado-co', provider: 'Metrocuadrado', url: 'https://www.metrocuadrado.com/', note: 'Colombia official site; link out only.' },
  { id: 'ciencuadras-co', provider: 'Ciencuadras', url: 'https://www.ciencuadras.com/', note: 'Colombia official site; link out only.' },
];
const ALL_PLATFORMS: TownAfricaPlatformDef[] = [
  ...EXTERIOR_PLATFORMS.map((p) => ({ id: p.id, provider: p.provider, url: p.url, note: p.note })),
  ...LOCAL_PLATFORMS,
];

export interface TownAfricaDef {
  id: string; town: string; area: string; region: string;
  country: string; platformIds: string[];
  lawfulSources: string; cameraHunts: string[];
}
const S = (x: string) => `Official venue/agency public map or plan, ${x}, OSM/Overture footprints — provenance recorded per place.`;
export const TOWN_AFRICA_DEFS: TownAfricaDef[] = [
  { id: 'lagos', town: 'Lagos', area: 'Lagos State capital city', region: 'Lagos State', country: 'Nigeria', platformIds: ['propertypro-ng','privateproperty-ng','nigeriapropertycentre-ng'], lawfulSources: S('Nigeria / Lagos open data where published'), cameraHunts: ['LASTMA / Lagos official traffic data unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.', 'LAMATA public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'cairo', town: 'Cairo', area: 'Capital governorate', region: 'Cairo Governorate', country: 'Egypt', platformIds: ['aqarmap-eg','propertyfinder-eg','dubizzle-eg'], lawfulSources: S('Egypt open data where published'), cameraHunts: ['Cairo official traffic data unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.', 'Cairo Metro public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'johannesburg', town: 'Johannesburg', area: 'Gauteng metropolitan municipality', region: 'Gauteng', country: 'South Africa', platformIds: ['property24-za','privateproperty-za','gumtree-za'], lawfulSources: S('data.gov.za / City of Joburg open data where published'), cameraHunts: ['JMPD / SANRAL official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.', 'Gautrain / Rea Vaya public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'nairobi', town: 'Nairobi', area: 'Capital county', region: 'Nairobi County', country: 'Kenya', platformIds: ['buyrentkenya-ke','property24-ke','pigia-ke'], lawfulSources: S('opendata.go.ke / Nairobi County open data where published'), cameraHunts: ['KeNHA / Nairobi official traffic data unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.', 'Nairobi commuter rail public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'accra', town: 'Accra', area: 'Greater Accra capital', region: 'Greater Accra', country: 'Ghana', platformIds: ['meqasa-gh','tonaton-gh','jiji-gh'], lawfulSources: S('data.gov.gh / Accra open data where published'), cameraHunts: ['Ghana Highway Authority official traffic data unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.', 'Accra public transport exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'sao-paulo', town: 'Sao Paulo', area: 'Sao Paulo state capital', region: 'Sao Paulo', country: 'Brazil', platformIds: ['zapimoveis-br','vivareal-br','quintoandar-br'], lawfulSources: S('dados.gov.br / Sao Paulo open data where published'), cameraHunts: ['CET-SP official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.', 'Metro SP / CPTM public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'rio-de-janeiro', town: 'Rio de Janeiro', area: 'Rio de Janeiro state capital', region: 'Rio de Janeiro', country: 'Brazil', platformIds: ['zapimoveis-br','vivareal-br','quintoandar-br'], lawfulSources: S('dados.gov.br / Rio open data where published'), cameraHunts: ['CET-Rio / COR official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'MetroRio public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'buenos-aires', town: 'Buenos Aires', area: 'Autonomous capital city', region: 'Buenos Aires', country: 'Argentina', platformIds: ['zonaprop-ar','argenprop-ar','mercadolibre-ar'], lawfulSources: S('datos.gob.ar / Buenos Aires Data where published'), cameraHunts: ['Buenos Aires official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'Subte public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'santiago', town: 'Santiago', area: 'Metropolitan Region capital', region: 'Metropolitan Region', country: 'Chile', platformIds: ['portalinmobiliario-cl','yapo-cl','toctoc-cl'], lawfulSources: S('datos.gob.cl / Santiago open data where published'), cameraHunts: ['UOCT official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.', 'Metro de Santiago public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'bogota', town: 'Bogota', area: 'Capital District', region: 'Bogota Capital District', country: 'Colombia', platformIds: ['fincaraiz-co','metrocuadrado-co','ciencuadras-co'], lawfulSources: S('datos.gov.co / Bogota open data where published'), cameraHunts: ['Bogota Movilidad official traffic data — link-out only until rights recorded; enforcement cameras never hunted.', 'TransMilenio public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
];

export interface TownAfricaEnterableRow {
  townId: string; categoryId: string; label: string; botCreator: string;
  townCount: 'UNKNOWN'; patternLabel: EnterableInfoLabel; patternReason: string;
  privateLabel: EnterableInfoLabel; exactSourceNeeded: string;
  huntOwed: string; lawfulSources: string; fallback: string[]; canExecute: false;
}
export interface TownAfricaExteriorRow {
  townId: string; categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}
export interface TownAfricaTown {
  id: string; town: string; area: string; region: string; country: string;
  pickerPath: string[];
  enterable: TownAfricaEnterableRow[]; exterior: TownAfricaExteriorRow[];
  platforms: { id: string; provider: string; town: string; use: 'OFFICIAL_LINK_ONLY'; url: string; rateLimit: 'UNKNOWN'; limitLeft: 'UNKNOWN'; note: string; canExecute: false }[];
  cameras: {
    path: string[]; townState: 'GAP_HUNT_OWED';
    countryCoverage: { cls: string; provider: string; note: string };
    hunts: string[]; exclusions: string; pickerGapHunts: string[];
    fallback: string[]; canExecute: false;
  };
  canExecute: false;
}

export const TOWN_AFRICA: TownAfricaTown[] = TOWN_AFRICA_DEFS.map((d) => {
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
export function townAfricaCameraCounts(
  townId: string, model?: CamerasPlacePickerModel | null,
) {
  const def = TOWN_AFRICA_DEFS.find((d) => d.id === townId);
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

export function townAfricaCounts() {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let enterable = 0, exterior = 0, platforms = 0, privateRefused = 0, unknown = 0;
  for (const t of TOWN_AFRICA) {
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
    towns: TOWN_AFRICA.length,
    townNames: TOWN_AFRICA.map((t) => t.town),
    countries: [...new Set(TOWN_AFRICA.map((t) => t.country))],
    enterableRows: enterable, exteriorRows: exterior, platformRows: platforms,
    categoriesPerTown: {
      enterable: ENTERABLE_PLACE_CATEGORIES.length,
      exterior: EXTERIOR_HUNT_CATEGORIES.length,
    },
    labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown: unknown,
    connected: 0, live: 0, execution: TOWN_AFRICA_EXECUTION,
  };
}

export function townAfricaProblems(): string[] {
  const out: string[] = [];
  if (TOWN_AFRICA.length !== 10) out.push('towns must be 10');
  if (new Set(TOWN_AFRICA.map((t) => t.id)).size !== 10) out.push('town ids unique');
  for (const t of TOWN_AFRICA) {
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
    const cam = townAfricaCameraCounts(t.id, null);
    if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
      out.push(`${t.id}: camera counts UNKNOWN without picker evidence`);
    if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
      out.push(`${t.id}: camera fallback NO_DATA`);
    if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
      out.push(`${t.id}: camera hunts + exclusions required`);
    if (t.canExecute !== false) out.push(`${t.id}: canExecute false`);
  }
  if (townAfricaCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_AFRICA_RULES = [
  'BRONX PATTERN EVERY TOWN, WHOLE WORLD: 21 enterable + 12 exterior categories, counts UNKNOWN until lawful measured source — never zero-for-absence, never invented places/prices/photos.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED honestly 0 per town today; public no-source RECONSTRUCTION labelled in info; private/restricted NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: 3 country-correct platforms per town; search on official site, nothing copied into MTI6.',
  'CAMERAS country -> region -> town: official link-out until rights recorded, transit public exterior only, private/enforcement never hunted, town counts UNKNOWN without picker evidence.',
  'Fallback always ends NO_DATA; execution DISABLED.',
] as const;
