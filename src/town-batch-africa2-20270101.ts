/* Town batch AFRICA2-149 (owner Jan 1, 2027: keep building).
 * Next 10 towns (139 -> 149): Addis Ababa, Dar es Salaam, Kampala,
 * Lusaka, Harare, Maputo, Luanda, Kinshasa, Dakar, Abidjan on Bronx
 * pattern: 21 enterable + 12 exterior per town, labels only via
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

export const TOWN_AFRICA2_EXECUTION = 'DISABLED' as const;
export const townAfrica2CanExecute = (): false => false;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export interface TownAfrica2PlatformDef { id: string; provider: string; url: string; note: string }
const LOCAL_PLATFORMS: TownAfrica2PlatformDef[] = [
  { id: 'jiji-et', provider: 'Jiji Ethiopia', url: 'https://jiji.com.et/', note: 'Ethiopia official site; link out only.' },
  { id: 'propertyethiopia-et', provider: 'Property Ethiopia', url: 'https://www.propertyethiopia.com/', note: 'Ethiopia official site; link out only.' },
  { id: 'betoch-et', provider: 'Betoch Ethiopia', url: 'https://www.betoch.com/', note: 'Ethiopia official site; link out only.' },
  { id: 'zoomtanzania-tz', provider: 'Zoom Tanzania', url: 'https://www.zoomtanzania.com/', note: 'Tanzania official site; link out only.' },
  { id: 'jiji-tz', provider: 'Jiji Tanzania', url: 'https://www.jiji.co.tz/', note: 'Tanzania official site; link out only.' },
  { id: 'tanzaniarealestate-tz', provider: 'Tanzania Real Estate', url: 'https://www.tanzaniarealestate.com/', note: 'Tanzania official site; link out only.' },
  { id: 'property24-ug', provider: 'Property24 Uganda', url: 'https://www.property24.ug/', note: 'Uganda official site; link out only.' },
  { id: 'jiji-ug', provider: 'Jiji Uganda', url: 'https://jiji.ug/', note: 'Uganda official site; link out only.' },
  { id: 'lamudi-ug', provider: 'Lamudi Uganda', url: 'https://www.lamudi.co.ug/', note: 'Uganda official site; link out only.' },
  { id: 'property24-zm', provider: 'Property24 Zambia', url: 'https://www.property24.co.zm/', note: 'Zambia official site; link out only.' },
  { id: 'zambiaproperty-zm', provider: 'Zambia Property', url: 'https://www.zambiaproperty.com/', note: 'Zambia official site; link out only.' },
  { id: 'privateproperty-zm', provider: 'Private Property Zambia', url: 'https://www.privatepropertyzambia.com/', note: 'Zambia official site; link out only.' },
  { id: 'property-zw', provider: 'Property.co.zw Zimbabwe', url: 'https://www.property.co.zw/', note: 'Zimbabwe official site; link out only.' },
  { id: 'privateproperty-zw', provider: 'Private Property Zimbabwe', url: 'https://www.privateproperty.co.zw/', note: 'Zimbabwe official site; link out only.' },
  { id: 'zimbabweproperty-zw', provider: 'Zimbabwe Property', url: 'https://www.zimbabweproperty.com/', note: 'Zimbabwe official site; link out only.' },
  { id: 'casa24-mz', provider: 'Casa24 Mozambique', url: 'https://www.casa24.co.mz/', note: 'Mozambique official site; link out only.' },
  { id: 'imomoz-mz', provider: 'ImoMoz Mozambique', url: 'https://www.imomoz.com/', note: 'Mozambique official site; link out only.' },
  { id: 'properstar-mz', provider: 'Properstar Mozambique', url: 'https://www.properstar.com/mozambique', note: 'Mozambique official site; link out only.' },
  { id: 'imoangola-ao', provider: 'ImoAngola', url: 'https://www.imoangola.com/', note: 'Angola official site; link out only.' },
  { id: 'casasapo-ao', provider: 'Casa Sapo Angola', url: 'https://casa.sapo.ao/', note: 'Angola official site; link out only.' },
  { id: 'properstar-ao', provider: 'Properstar Angola', url: 'https://www.properstar.com/angola', note: 'Angola official site; link out only.' },
  { id: 'immordc-cd', provider: 'Immo RDC', url: 'https://www.immordc.com/', note: 'DR Congo official site; link out only.' },
  { id: 'properstar-cd', provider: 'Properstar DR Congo', url: 'https://www.properstar.com/democratic-republic-of-the-congo', note: 'DR Congo official site; link out only.' },
  { id: 'jumiahouse-cd', provider: 'Jumia House DR Congo', url: 'https://house.jumia.cd/', note: 'DR Congo official site; link out only.' },
  { id: 'expatdakar-sn', provider: 'Expat-Dakar Senegal', url: 'https://www.expat-dakar.com/', note: 'Senegal official site; link out only.' },
  { id: 'immobilier-sn', provider: 'Immobilier Senegal', url: 'https://www.immobilier-senegal.com/', note: 'Senegal official site; link out only.' },
  { id: 'properstar-sn', provider: 'Properstar Senegal', url: 'https://www.properstar.com/senegal', note: 'Senegal official site; link out only.' },
  { id: 'jumiahouse-ci', provider: 'Jumia House Cote dIvoire', url: 'https://house.jumia.ci/', note: 'Cote dIvoire official site; link out only.' },
  { id: 'venterapide-ci', provider: 'VenteRapide Cote dIvoire', url: 'https://www.venterapide.com/', note: 'Cote dIvoire official site; link out only.' },
  { id: 'properstar-ci', provider: 'Properstar Cote dIvoire', url: 'https://www.properstar.com/cote-divoire', note: 'Cote dIvoire official site; link out only.' },
];
const ALL_PLATFORMS: TownAfrica2PlatformDef[] = [
  ...EXTERIOR_PLATFORMS.map((p) => ({ id: p.id, provider: p.provider, url: p.url, note: p.note })),
  ...LOCAL_PLATFORMS,
];

export interface TownAfrica2Def {
  id: string; town: string; area: string; region: string;
  country: string; platformIds: string[];
  lawfulSources: string; cameraHunts: string[];
}
const S = (x: string) => `Official venue/agency public map or plan, ${x}, OSM/Overture footprints — provenance recorded per place.`;
export const TOWN_AFRICA2_DEFS: TownAfrica2Def[] = [
  { id: 'addis-ababa', town: 'Addis Ababa', area: 'Capital city', region: 'Addis Ababa', country: 'Ethiopia', platformIds: ['jiji-et','propertyethiopia-et','betoch-et'], lawfulSources: S('Ethiopia / Addis Ababa open data where published'), cameraHunts: ['Ethiopian Roads Administration / Addis Ababa City Roads Authority official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Addis Ababa Light Rail public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'dar-es-salaam', town: 'Dar es Salaam', area: 'City', region: 'Dar es Salaam Region', country: 'Tanzania', platformIds: ['zoomtanzania-tz','jiji-tz','tanzaniarealestate-tz'], lawfulSources: S('Tanzania / Dar es Salaam open data where published'), cameraHunts: ['TANROADS Tanzania / DART official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','DART Dar es Salaam public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'kampala', town: 'Kampala', area: 'Capital city', region: 'Central Region', country: 'Uganda', platformIds: ['property24-ug','jiji-ug','lamudi-ug'], lawfulSources: S('Uganda / Kampala open data where published'), cameraHunts: ['UNRA Uganda / KCCA official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Kampala public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'lusaka', town: 'Lusaka', area: 'Capital city', region: 'Lusaka Province', country: 'Zambia', platformIds: ['property24-zm','zambiaproperty-zm','privateproperty-zm'], lawfulSources: S('Zambia / Lusaka open data where published'), cameraHunts: ['RDA Zambia / RTSA official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Lusaka public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'harare', town: 'Harare', area: 'Capital city', region: 'Harare Province', country: 'Zimbabwe', platformIds: ['property-zw','privateproperty-zw','zimbabweproperty-zw'], lawfulSources: S('Zimbabwe / Harare open data where published'), cameraHunts: ['ZINARA Zimbabwe unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.','Harare public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'maputo', town: 'Maputo', area: 'Capital city', region: 'Maputo City', country: 'Mozambique', platformIds: ['casa24-mz','imomoz-mz','properstar-mz'], lawfulSources: S('Mozambique / Maputo open data where published'), cameraHunts: ['ANE Mozambique / INATRO official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Maputo public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'luanda', town: 'Luanda', area: 'Capital city', region: 'Luanda Province', country: 'Angola', platformIds: ['imoangola-ao','casasapo-ao','properstar-ao'], lawfulSources: S('Angola / Luanda open data where published'), cameraHunts: ['INEA Angola unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.','Luanda public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'kinshasa', town: 'Kinshasa', area: 'Capital city', region: 'Kinshasa', country: 'DR Congo', platformIds: ['immordc-cd','properstar-cd','jumiahouse-cd'], lawfulSources: S('DR Congo / Kinshasa open data where published'), cameraHunts: ['Office des Routes DR Congo unverified — hunt owed, link-out only if official source verified; enforcement cameras never hunted.','Kinshasa public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'dakar', town: 'Dakar', area: 'Capital city', region: 'Dakar Region', country: 'Senegal', platformIds: ['expatdakar-sn','immobilier-sn','properstar-sn'], lawfulSources: S('Senegal / Dakar open data where published'), cameraHunts: ['AGEROUTE Senegal / CETUD official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Dakar BRT / TER public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'abidjan', town: 'Abidjan', area: 'City', region: 'Abidjan Autonomous District', country: 'Cote dIvoire', platformIds: ['jumiahouse-ci','venterapide-ci','properstar-ci'], lawfulSources: S('Cote dIvoire / Abidjan open data where published'), cameraHunts: ['AGEROUTE Cote dIvoire / OSER official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Abidjan public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
];

export interface TownAfrica2EnterableRow {
  townId: string; categoryId: string; label: string; botCreator: string;
  townCount: 'UNKNOWN'; patternLabel: EnterableInfoLabel; patternReason: string;
  privateLabel: EnterableInfoLabel; exactSourceNeeded: string;
  huntOwed: string; lawfulSources: string; fallback: string[]; canExecute: false;
}
export interface TownAfrica2ExteriorRow {
  townId: string; categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}
export interface TownAfrica2Town {
  id: string; town: string; area: string; region: string; country: string;
  pickerPath: string[];
  enterable: TownAfrica2EnterableRow[]; exterior: TownAfrica2ExteriorRow[];
  platforms: { id: string; provider: string; town: string; use: 'OFFICIAL_LINK_ONLY'; url: string; rateLimit: 'UNKNOWN'; limitLeft: 'UNKNOWN'; note: string; canExecute: false }[];
  cameras: {
    path: string[]; townState: 'GAP_HUNT_OWED';
    countryCoverage: { cls: string; provider: string; note: string };
    hunts: string[]; exclusions: string; pickerGapHunts: string[];
    fallback: string[]; canExecute: false;
  };
  canExecute: false;
}

export const TOWN_AFRICA2: TownAfrica2Town[] = TOWN_AFRICA2_DEFS.map((d) => {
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
export function townAfrica2CameraCounts(
  townId: string, model?: CamerasPlacePickerModel | null,
) {
  const def = TOWN_AFRICA2_DEFS.find((d) => d.id === townId);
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

export function townAfrica2Counts() {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let enterable = 0, exterior = 0, platforms = 0, privateRefused = 0, unknown = 0;
  for (const t of TOWN_AFRICA2) {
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
    towns: TOWN_AFRICA2.length,
    townNames: TOWN_AFRICA2.map((t) => t.town),
    countries: [...new Set(TOWN_AFRICA2.map((t) => t.country))],
    enterableRows: enterable, exteriorRows: exterior, platformRows: platforms,
    categoriesPerTown: {
      enterable: ENTERABLE_PLACE_CATEGORIES.length,
      exterior: EXTERIOR_HUNT_CATEGORIES.length,
    },
    labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown: unknown,
    connected: 0, live: 0, execution: TOWN_AFRICA2_EXECUTION,
  };
}

export function townAfrica2Problems(): string[] {
  const out: string[] = [];
  if (TOWN_AFRICA2.length !== 10) out.push('towns must be 10');
  if (new Set(TOWN_AFRICA2.map((t) => t.id)).size !== 10) out.push('town ids unique');
  for (const t of TOWN_AFRICA2) {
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
    const cam = townAfrica2CameraCounts(t.id, null);
    if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
      out.push(`${t.id}: camera counts UNKNOWN without picker evidence`);
    if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
      out.push(`${t.id}: camera fallback NO_DATA`);
    if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
      out.push(`${t.id}: camera hunts + exclusions required`);
    if (t.canExecute !== false) out.push(`${t.id}: canExecute false`);
  }
  if (townAfrica2CanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_AFRICA2_RULES = [
  'BRONX PATTERN EVERY TOWN, WHOLE WORLD: 21 enterable + 12 exterior categories, counts UNKNOWN until lawful measured source — never zero-for-absence, never invented places/prices/photos.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED honestly 0 per town today; public no-source RECONSTRUCTION labelled in info; private/restricted NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: 3 country-correct platforms per town; search on official site, nothing copied into MTI6.',
  'CAMERAS country -> region -> town: official link-out until rights recorded, transit public exterior only, private/enforcement never hunted, town counts UNKNOWN without picker evidence.',
  'Fallback always ends NO_DATA; execution DISABLED.',
] as const;
