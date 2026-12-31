/* Town batch WORLD (owner Dec 31, 2026: keep going, complete
 * everything; enterable/exterior/interior status asked). First
 * 10 non-US towns on the Bronx end-to-end pattern: same 21
 * enterable + 12 exterior categories per town, labels only via
 * enterableInfoLabel (RECONSTRUCTION labelled in info,
 * private/restricted NO_DATA), counts UNKNOWN until a lawful
 * measured source lands (never zero-for-absence), country-
 * correct platforms official-link only (Rightmove/Zoopla/
 * SeLoger/ImmoScout24/Idealista from exterior-town-fill.ts;
 * Canada/Mexico/Netherlands + extra UK/FR/DE/ES/IT portals
 * defined here link-out only), camera hunts lawful official
 * only, fallback ends NO_DATA.
 * NO INVENTION: no place/listing/price/photo/menu/feed invented.
 * VERIFIED honestly 0 per town today. Execution DISABLED. */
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

export const TOWN_BATCH_WORLD_EXECUTION = 'DISABLED' as const;
export const townBatchWorldCanExecute = (): false => false;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export interface TownWorldPlatformDef { id: string; provider: string; url: string; note: string }
const LOCAL_PLATFORMS: TownWorldPlatformDef[] = [
  { id: 'realtor-ca', provider: 'REALTOR.ca', url: 'https://www.realtor.ca/', note: 'Canada official site; link out only.' },
  { id: 'rentals-ca', provider: 'Rentals.ca', url: 'https://rentals.ca/', note: 'Canada rentals official site; link out only.' },
  { id: 'zumper', provider: 'Zumper', url: 'https://www.zumper.com/', note: 'US/Canada rentals official site; link out only.' },
  { id: 'inmuebles24', provider: 'Inmuebles24', url: 'https://www.inmuebles24.com/', note: 'Mexico official site; link out only.' },
  { id: 'vivanuncios', provider: 'Vivanuncios', url: 'https://www.vivanuncios.com.mx/', note: 'Mexico official site; link out only.' },
  { id: 'lamudi-mx', provider: 'Lamudi Mexico', url: 'https://www.lamudi.com.mx/', note: 'Mexico official site; link out only.' },
  { id: 'onthemarket', provider: 'OnTheMarket', url: 'https://www.onthemarket.com/', note: 'UK official site; link out only.' },
  { id: 'leboncoin', provider: 'Leboncoin', url: 'https://www.leboncoin.fr/', note: 'France official site; link out only.' },
  { id: 'bienici', provider: 'Bien’ici', url: 'https://www.bienici.com/', note: 'France official site; link out only.' },
  { id: 'immowelt', provider: 'ImmoWelt', url: 'https://www.immowelt.de/', note: 'Germany official site; link out only.' },
  { id: 'wg-gesucht', provider: 'WG-Gesucht', url: 'https://www.wg-gesucht.de/', note: 'Germany rentals official site; link out only.' },
  { id: 'fotocasa', provider: 'Fotocasa', url: 'https://www.fotocasa.es/', note: 'Spain official site; link out only.' },
  { id: 'pisos-com', provider: 'Pisos.com', url: 'https://www.pisos.com/', note: 'Spain official site; link out only.' },
  { id: 'immobiliare-it', provider: 'Immobiliare.it', url: 'https://www.immobiliare.it/', note: 'Italy official site; link out only.' },
  { id: 'casa-it', provider: 'Casa.it', url: 'https://www.casa.it/', note: 'Italy official site; link out only.' },
  { id: 'funda', provider: 'Funda', url: 'https://www.funda.nl/', note: 'Netherlands official site; link out only.' },
  { id: 'pararius', provider: 'Pararius', url: 'https://www.pararius.com/', note: 'Netherlands rentals official site; link out only.' },
  { id: 'huurwoningen', provider: 'Huurwoningen.nl', url: 'https://www.huurwoningen.nl/', note: 'Netherlands rentals official site; link out only.' },
];
const ALL_PLATFORMS: TownWorldPlatformDef[] = [
  ...EXTERIOR_PLATFORMS.map((p) => ({ id: p.id, provider: p.provider, url: p.url, note: p.note })),
  ...LOCAL_PLATFORMS,
];

export interface TownWorldDef {
  id: string; town: string; area: string; region: string;
  country: string; platformIds: string[];
  lawfulSources: string; cameraHunts: string[];
}
const S = (x: string) => `Official venue/agency public map or plan, ${x}, OSM/Overture footprints — provenance recorded per place.`;
export const TOWN_BATCH_WORLD_DEFS: TownWorldDef[] = [
  { id: 'toronto', town: 'Toronto', area: 'Ontario city', region: 'Ontario', country: 'Canada', platformIds: ['realtor-ca', 'rentals-ca', 'zumper'], lawfulSources: S('Toronto Open Data / Ontario open data'), cameraHunts: ['Ontario 511 / Toronto official cameras — link-out only until rights/licence recorded.', 'TTC public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'montreal', town: 'Montreal', area: 'Quebec city', region: 'Quebec', country: 'Canada', platformIds: ['realtor-ca', 'rentals-ca', 'zumper'], lawfulSources: S('Montreal open data / Données Québec'), cameraHunts: ['Québec 511 official cameras — link-out only until rights/licence recorded.', 'STM public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'vancouver', town: 'Vancouver', area: 'British Columbia city', region: 'British Columbia', country: 'Canada', platformIds: ['realtor-ca', 'rentals-ca', 'zumper'], lawfulSources: S('Vancouver Open Data / BC Data Catalogue'), cameraHunts: ['DriveBC official webcams — link-out only until rights/licence recorded.', 'TransLink public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'mexico-city', town: 'Mexico City', area: 'Capital city', region: 'Ciudad de México', country: 'Mexico', platformIds: ['inmuebles24', 'vivanuncios', 'lamudi-mx'], lawfulSources: S('datos.gob.mx / CDMX open data where published'), cameraHunts: ['SICT / CAPUFE official cameras unverified — hunt owed, link-out only if official source verified.', 'CDMX official public webcams only, licence recorded per feed; enforcement cameras never hunted.', 'Metro/Metrobús public exterior webcams only — never platform CCTV.'] },
  { id: 'london', town: 'London', area: 'Capital city', region: 'England', country: 'United Kingdom', platformIds: ['rightmove', 'zoopla', 'onthemarket'], lawfulSources: S('data.gov.uk / London Datastore / Ordnance Survey open data'), cameraHunts: ['TfL JamCams official open data — link-out only until rights/licence recorded in MTI6.', 'National Highways official cameras — registration/agreement route only, never scraped.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'paris', town: 'Paris', area: 'Capital city', region: 'Île-de-France', country: 'France', platformIds: ['seloger', 'leboncoin', 'bienici'], lawfulSources: S('data.gouv.fr / Paris open data'), cameraHunts: ['Bison Futé / DIR official road data — no open camera-image dataset verified, hunt owed.', 'RATP public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'berlin', town: 'Berlin', area: 'Capital city', region: 'Berlin', country: 'Germany', platformIds: ['immobilienscout24', 'immowelt', 'wg-gesucht'], lawfulSources: S('govdata.de / Berlin open data'), cameraHunts: ['Autobahn GmbH official API — webcam lists empty upstream on roads probed, hunt owed, never scraped.', 'BVG public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'madrid', town: 'Madrid', area: 'Capital city', region: 'Comunidad de Madrid', country: 'Spain', platformIds: ['idealista', 'fotocasa', 'pisos-com'], lawfulSources: S('datos.gob.es / Madrid open data'), cameraHunts: ['DGT official cameras — link-out only until rights/licence recorded in MTI6.', 'EMT Madrid public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'rome', town: 'Rome', area: 'Capital city', region: 'Lazio', country: 'Italy', platformIds: ['idealista', 'immobiliare-it', 'casa-it'], lawfulSources: S('dati.gov.it / Roma open data'), cameraHunts: ['ANAS / Autostrade official cameras — licence unverified, link-out only, never scraped.', 'ATAC public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed.'] },
  { id: 'amsterdam', town: 'Amsterdam', area: 'Capital city', region: 'Noord-Holland', country: 'Netherlands', platformIds: ['funda', 'pararius', 'huurwoningen'], lawfulSources: S('data.overheid.nl / Amsterdam open data'), cameraHunts: ['NDW official road data — no camera images published, camera GAP hunt owed.', 'GVB public exterior webcams only — never platform CCTV.', 'City official public webcams only, licence recorded per feed; enforcement cameras never hunted.'] },
];

export interface TownWorldEnterableRow {
  townId: string; categoryId: string; label: string; botCreator: string;
  townCount: 'UNKNOWN'; patternLabel: EnterableInfoLabel; patternReason: string;
  privateLabel: EnterableInfoLabel; exactSourceNeeded: string;
  huntOwed: string; lawfulSources: string; fallback: string[]; canExecute: false;
}
export interface TownWorldExteriorRow {
  townId: string; categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}
export interface TownBatchWorldTown {
  id: string; town: string; area: string; region: string; country: string;
  pickerPath: string[];
  enterable: TownWorldEnterableRow[]; exterior: TownWorldExteriorRow[];
  platforms: { id: string; provider: string; town: string; use: 'OFFICIAL_LINK_ONLY'; url: string; rateLimit: 'UNKNOWN'; limitLeft: 'UNKNOWN'; note: string; canExecute: false }[];
  cameras: {
    path: string[]; townState: 'GAP_HUNT_OWED';
    countryCoverage: { cls: string; provider: string; note: string };
    hunts: string[]; exclusions: string; pickerGapHunts: string[];
    fallback: string[]; canExecute: false;
  };
  canExecute: false;
}

export const TOWN_BATCH_WORLD: TownBatchWorldTown[] = TOWN_BATCH_WORLD_DEFS.map((d) => {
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
export function townBatchWorldCameraCounts(
  townId: string, model?: CamerasPlacePickerModel | null,
) {
  const def = TOWN_BATCH_WORLD_DEFS.find((d) => d.id === townId);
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

export function townBatchWorldCounts() {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let enterable = 0, exterior = 0, platforms = 0, privateRefused = 0, unknown = 0;
  for (const t of TOWN_BATCH_WORLD) {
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
    towns: TOWN_BATCH_WORLD.length,
    townNames: TOWN_BATCH_WORLD.map((t) => t.town),
    countries: [...new Set(TOWN_BATCH_WORLD.map((t) => t.country))],
    enterableRows: enterable, exteriorRows: exterior, platformRows: platforms,
    categoriesPerTown: {
      enterable: ENTERABLE_PLACE_CATEGORIES.length,
      exterior: EXTERIOR_HUNT_CATEGORIES.length,
    },
    labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown: unknown,
    connected: 0, live: 0, execution: TOWN_BATCH_WORLD_EXECUTION,
  };
}

export function townBatchWorldProblems(): string[] {
  const out: string[] = [];
  if (TOWN_BATCH_WORLD.length !== 10) out.push('towns must be 10');
  if (new Set(TOWN_BATCH_WORLD.map((t) => t.id)).size !== 10) out.push('town ids unique');
  for (const t of TOWN_BATCH_WORLD) {
    if (new Set(t.enterable.map((r) => r.categoryId)).size !== ENTERABLE_PLACE_CATEGORIES.length)
      out.push(`${t.id}: enterable categories not exactly once`);
    if (new Set(t.exterior.map((r) => r.categoryId)).size !== EXTERIOR_HUNT_CATEGORIES.length)
      out.push(`${t.id}: exterior categories not exactly once`);
    if (t.platforms.length !== 3) out.push(`${t.id}: country platforms must be 3`);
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
    const cam = townBatchWorldCameraCounts(t.id, null);
    if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
      out.push(`${t.id}: camera counts UNKNOWN without picker evidence`);
    if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
      out.push(`${t.id}: camera fallback NO_DATA`);
    if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
      out.push(`${t.id}: camera hunts + exclusions required`);
    if (t.canExecute !== false) out.push(`${t.id}: canExecute false`);
  }
  if (townBatchWorldCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_BATCH_WORLD_RULES = [
  'BRONX PATTERN EVERY TOWN, WHOLE WORLD: 21 enterable + 12 exterior categories, counts UNKNOWN until lawful measured source — never zero-for-absence, never invented places/prices/photos.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED honestly 0 per town today; public no-source RECONSTRUCTION labelled in info; private/restricted NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: 3 country-correct platforms per town; search on official site, nothing copied into MTI6.',
  'CAMERAS country -> region -> town: official link-out until rights recorded, transit public exterior only, private/enforcement never hunted, town counts UNKNOWN without picker evidence.',
  'Fallback always ends NO_DATA; execution DISABLED.',
] as const;
