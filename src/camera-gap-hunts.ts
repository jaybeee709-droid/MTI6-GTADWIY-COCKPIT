/* Camera gap hunts (Lane J, 2026-12-30, base 4b6b650).
 * Repo-first audit — ALREADY IN, not rebuilt here:
 * - src/research2928-worldcams.ts WORLD_CAM_ROWS: 179 countries
 *   (177 spine + Hong Kong + Singapore), derived classes
 *   12 WIRED_KEYLESS + 28 CATALOG_OFFICIAL_LINK +
 *   10 KEYED_OR_AGREEMENT_FADED + 129 NO_DATA_GAP.
 * - src/world-camera-engine.ts WORLD_TRAFFIC_COVERAGE_179 +
 *   12 subject CAMERA_CATEGORIES (transit/airport/construction
 *   UNKNOWN_GAP; harbor/beach/wildlife/tourist CATALOG_LINK_OUT;
 *   mountain/weather WIRED_PARTIAL; national-park FADED_BLOCKED).
 * - src/world-camera-network.ts REGION_DISCOVERY: per-continent
 *   lawful authority-type hunt lists + exclusions.
 * - src/cameras-place-picker.ts country->state->town picker:
 *   non-US admin-1 absent, named NO_DATA state/town gaps,
 *   counts wired/catalog/faded/gap at every level.
 * - src/world-landmarks-feeds.ts 6 WORLD_LANDMARK_GAPS +
 *   7 FEED_GAPS; packages world-feeds 2 WORLD_FEED_GAPS.
 * MISSING, built here only: one hunt board joining those gaps
 * into categories with derived counts, a lawful source hunt,
 * provider name (recorded or UNKNOWN), hookup method
 * (HLS/RTSP/WMS/HTTPS-stills/LINK_OUT), state GAP honest, and
 * fallback ending NO_DATA. Catalogues ZERO new feeds, invents
 * ZERO counts (every count derived from rows above), fetches
 * nothing. Private/enforcement/credential cameras never hunted.
 * A still is NEAR-LIVE at best, never live video.
 * Execution DISABLED. */
import { WORLD_CAM_ROWS, WORLD_CAM_REGION_NAMES, type WorldCamRegion } from './research2928-worldcams.ts';
import { WORLD_TRAFFIC_COVERAGE_179, CAMERA_CATEGORIES } from './world-camera-engine.ts';
import { REGION_DISCOVERY } from './world-camera-network.ts';

export const CAMERA_GAP_HUNTS_CAN_EXECUTE = false as const;
export const CAMERA_GAP_HUNTS_DATE = '2026-12-30' as const;

export type CameraHookup = 'HLS' | 'RTSP' | 'WMS_WMTS' | 'HTTPS_STILLS' | 'LINK_OUT';
export interface CameraGapHunt {
  id: string;
  category: string;
  /* Derived from repo rows; null = UNKNOWN total (never zero). */
  gapCount: number | null;
  countEvidence: string;
  state: 'GAP';
  /* Recorded provider/authority name, or UNKNOWN — never invented. */
  provider: string;
  hookups: CameraHookup[];
  lawfulHunt: string[];
  exclusions: string;
  /* Ordered fallback; always ends NO_DATA. */
  fallback: string[];
  canExecute: false;
}
const EXCL = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated/login-wall feeds, undocumented backends, scraped HLS/RTSP. Public map alone is not a licence.';
const FB = (hookup: string) => [
  `official public ${hookup} with recorded licence + attribution`,
  'official portal LINK_OUT (view at source)',
  'catalog row only, UNMEASURED',
  'NO_DATA',
];
const hunt = (h: Omit<CameraGapHunt, 'state' | 'exclusions' | 'canExecute'>): CameraGapHunt =>
  ({ ...h, state: 'GAP', exclusions: EXCL, canExecute: false });

/* ---- 1. The 129 gap countries, by region (derived) ---- */
const gapRows = WORLD_CAM_ROWS.filter((r) => r.cls === 'NO_DATA_GAP');
const REGIONS = Object.keys(WORLD_CAM_REGION_NAMES) as WorldCamRegion[];
export const GAP_COUNTRIES_BY_REGION = REGIONS.map((region) => {
  const rows = gapRows.filter((r) => r.region === region);
  return {
    region, regionName: WORLD_CAM_REGION_NAMES[region],
    gapCountries: rows.map((r) => r.country),
    namedAuthority: rows.filter((r) => r.provider !== 'UNKNOWN').length,
    unknownAuthority: rows.filter((r) => r.provider === 'UNKNOWN').length,
  };
});
const regionHunts: CameraGapHunt[] = GAP_COUNTRIES_BY_REGION.map((g) => {
  const disc = REGION_DISCOVERY.find((d) => d.continent === g.region);
  return hunt({
    id: `gap-countries-${g.region.toLowerCase()}`,
    category: `Gap countries — ${g.regionName}`,
    gapCount: g.gapCountries.length,
    countEvidence: `src/research2928-worldcams.ts WORLD_CAM_ROWS NO_DATA_GAP in ${g.region} (derived; named authority ${g.namedAuthority}, UNKNOWN authority ${g.unknownAuthority})`,
    provider: g.namedAuthority
      ? `Named authority on ${g.namedAuthority} gap rows (see WORLD_CAM_ROWS provider); rest UNKNOWN`
      : 'UNKNOWN — no authority recorded yet',
    hookups: ['HTTPS_STILLS', 'HLS', 'LINK_OUT'],
    lawfulHunt: disc ? [...disc.huntAuthorityTypes] : [],
    fallback: FB('DOT/511 stills or HLS'),
  });
});

/* ---- 2. Subject-category gaps (engine coverage, derived) ---- */
const SUBJECT_HUNTS: Record<string, { provider: string; hookups: CameraHookup[]; lawfulHunt: string[] }> = {
  transit: {
    provider: 'UNKNOWN — no transit camera source catalogued',
    hookups: ['HTTPS_STILLS', 'LINK_OUT'],
    lawfulHunt: ['transit agency public station-plaza/exterior webcams (never platform CCTV)', 'transit authority open-data camera layer with licence'],
  },
  airport: {
    provider: 'UNKNOWN — doc mention only, no leg catalogued',
    hookups: ['HLS', 'LINK_OUT'],
    lawfulHunt: ['airport authority public landside/approach webcams (never airside security)', 'official airport YouTube/live page LINK_OUT unless embed licence recorded'],
  },
  construction: {
    provider: 'UNKNOWN — nothing catalogued',
    hookups: ['HTTPS_STILLS', 'LINK_OUT'],
    lawfulHunt: ['public agency project page camera with recorded reuse rights', 'owner/contractor feed only with written permission recorded'],
  },
  'harbor-marina': {
    provider: 'Panomax / Webcamtaxi (catalog link-out, recorded)',
    hookups: ['HLS', 'LINK_OUT'],
    lawfulHunt: ['port/harbor authority public channel & marina webcams', 'partner embed only after approval (owner decision)'],
  },
  beach: {
    provider: 'Surfline / Webcamtaxi / explore.org (catalog link-out, recorded)',
    hookups: ['HLS', 'LINK_OUT'],
    lawfulHunt: ['municipal beach / lifeguard public webcams', 'surf operator public page LINK_OUT, commercial terms respected'],
  },
  mountain: {
    provider: 'USGS Ashcam wired; feratel/Panomax blocked-approval (recorded)',
    hookups: ['HTTPS_STILLS', 'LINK_OUT'],
    lawfulHunt: ['national weather service mountain-pass cameras', 'ski operator public webcams LINK_OUT / partner approval'],
  },
  'national-park': {
    provider: 'NPS webcams key stored, untested (recorded)',
    hookups: ['HTTPS_STILLS', 'HLS', 'LINK_OUT'],
    lawfulHunt: ['park service official webcam API/page with licence', 'dated probe of stored NPS key before any wired claim'],
  },
  weather: {
    provider: 'Finland Digitraffic road-weather wired (recorded); elsewhere UNKNOWN',
    hookups: ['HTTPS_STILLS', 'WMS_WMTS', 'LINK_OUT'],
    lawfulHunt: ['national weather service road-weather cameras', 'official WMS/WMTS weather imagery layers, dated stills never live video'],
  },
  wildlife: {
    provider: 'explore.org / Cornell Lab Bird Cams (catalog link-out, recorded)',
    hookups: ['HLS', 'LINK_OUT'],
    lawfulHunt: ['conservation org official embed per cam', 'park/reserve public wildlife webcam page LINK_OUT'],
  },
  tourist: {
    provider: 'EarthCam / SkylineWebcams / feratel / Panomax (link-out/blocked, recorded)',
    hookups: ['HLS', 'LINK_OUT'],
    lawfulHunt: ['tourism board landmark webcams LINK_OUT unless licence allows embed', 'municipal landmark public webcam with recorded terms'],
  },
};
const subjectHunts: CameraGapHunt[] = CAMERA_CATEGORIES
  .filter((c) => c.coverage !== 'WIRED')
  .map((c) => {
    const s = SUBJECT_HUNTS[c.id];
    return hunt({
      id: `gap-subject-${c.id}`,
      category: `Subject — ${c.label} (${c.coverage})`,
      /* No per-category country census exists in repo: UNKNOWN. */
      gapCount: null,
      countEvidence: `src/world-camera-engine.ts CAMERA_CATEGORIES ${c.id}=${c.coverage}; no country census, gap total UNKNOWN (never zero)`,
      provider: s?.provider ?? 'UNKNOWN',
      hookups: s?.hookups ?? ['LINK_OUT'],
      lawfulHunt: s?.lawfulHunt ?? [],
      fallback: FB(c.id),
    });
  });

/* ---- 3. Picker / place gaps (counts UNKNOWN in repo) ---- */
const pickerHunts: CameraGapHunt[] = [
  hunt({
    id: 'gap-picker-admin1', category: 'Picker — non-US state/province (admin-1)',
    gapCount: null,
    countEvidence: 'src/place-completeness.ts: non-US admin-1 absent, world admin-1 total not measured; src/cameras-place-picker.ts named NO_DATA state gap',
    provider: 'UNKNOWN — lawful admin-1 source not joined yet',
    hookups: ['WMS_WMTS', 'LINK_OUT'],
    lawfulHunt: ['official national statistics/mapping agency admin-1 boundaries', 'open-licence admin-1 dataset with provenance per country'],
    fallback: ['joined admin-1 layer with licence', 'named NO_DATA state gap in picker', 'NO_DATA'],
  }),
  hunt({
    id: 'gap-picker-towns', category: 'Picker — town camera coverage',
    gapCount: null,
    countEvidence: 'src/cameras-place-picker.ts: town totals UNKNOWN, town with nothing catalogued stays NO_DATA; routes are not results',
    provider: 'UNKNOWN per town until a public source is recorded',
    hookups: ['HTTPS_STILLS', 'HLS', 'RTSP', 'LINK_OUT'],
    lawfulHunt: ['town/city open-data traffic camera layer', 'official DOT 511 cameras covering the town', 'RTSP only via gateway transcode, credential URLs refused'],
    fallback: FB('town camera'),
  }),
  hunt({
    id: 'gap-landmark-photos', category: 'Landmark verified photos',
    gapCount: 6,
    countEvidence: 'src/world-landmarks-feeds.ts WORLD_LANDMARK_GAPS (6 named landmarks, pictureless GAP)',
    provider: 'UNKNOWN — no verified photo+credit recorded yet',
    hookups: ['LINK_OUT'],
    lawfulHunt: ['Wikimedia Commons verified photo with credit + licence recorded', 'official tourism/landmark photo with reuse licence'],
    fallback: ['verified credited photo', 'named GAP, pictureless', 'NO_DATA'],
  }),
  hunt({
    id: 'gap-named-feeds', category: 'Named feed gaps (511NY/EarthCam/Autobahn/Hawaii/DC…)',
    gapCount: 7,
    countEvidence: 'src/world-landmarks-feeds.ts FEED_GAPS (7 named gaps; enforcement row excluded on purpose)',
    provider: 'Recorded per gap row (511NY blocked-approval, EarthCam link-out, Hawaii token-gated…)',
    hookups: ['HLS', 'HTTPS_STILLS', 'LINK_OUT'],
    lawfulHunt: ['owner approval/agreement where blocked (511NY)', 'official token/key placement by owner where gated', 'link-out only where no embed permission'],
    fallback: FB('named feed'),
  }),
];

export const CAMERA_GAP_HUNTS: CameraGapHunt[] =
  [...regionHunts, ...subjectHunts, ...pickerHunts];

export function cameraGapHuntsCounts() {
  return {
    hunts: CAMERA_GAP_HUNTS.length,
    regionHunts: regionHunts.length,
    subjectHunts: subjectHunts.length,
    pickerHunts: pickerHunts.length,
    gapCountries: gapRows.length,
    gapByRegion: Object.fromEntries(
      GAP_COUNTRIES_BY_REGION.map((g) => [g.region, g.gapCountries.length])),
    coverage179: { ...WORLD_TRAFFIC_COVERAGE_179 },
    unknownCountHunts: CAMERA_GAP_HUNTS.filter((h) => h.gapCount === null).length,
    newFeedsCatalogued: 0,
    canExecute: false as const,
  };
}
export function cameraGapHuntsProblems(): string[] {
  const p: string[] = [];
  const c = WORLD_TRAFFIC_COVERAGE_179;
  if (gapRows.length !== c.gap) p.push(`derived gap ${gapRows.length} != recorded ${c.gap}`);
  if (c.wired + c.catalog + c.faded + c.gap !== c.total) p.push('179 parts do not sum');
  if (c.wholeWorldDone) p.push('whole-world claimed done with 129 gaps');
  const regionSum = GAP_COUNTRIES_BY_REGION.reduce((n, g) => n + g.gapCountries.length, 0);
  if (regionSum !== gapRows.length) p.push('region gap counts do not sum to gap countries');
  if (new Set(gapRows.map((r) => r.country)).size !== gapRows.length)
    p.push('duplicate gap country');
  const ids = CAMERA_GAP_HUNTS.map((h) => h.id);
  if (new Set(ids).size !== ids.length) p.push('duplicate hunt id');
  for (const h of CAMERA_GAP_HUNTS) {
    if (h.state !== 'GAP') p.push(`${h.id} state not GAP`);
    if (h.canExecute !== false) p.push(`${h.id} canExecute not false`);
    if (h.fallback[h.fallback.length - 1] !== 'NO_DATA')
      p.push(`${h.id} fallback does not end NO_DATA`);
    if (!h.lawfulHunt.length) p.push(`${h.id} no lawful hunt`);
    if (!h.hookups.length) p.push(`${h.id} no hookup`);
    if (!h.provider) p.push(`${h.id} provider blank (use UNKNOWN)`);
    if (h.gapCount !== null && h.gapCount < 0) p.push(`${h.id} negative count`);
    if (/private CCTV/i.test(h.lawfulHunt.join(' ')) && !/never/i.test(h.lawfulHunt.join(' ')))
      p.push(`${h.id} hunt targets private CCTV`);
  }
  for (const cat of CAMERA_CATEGORIES.filter((x) => x.coverage === 'UNKNOWN_GAP'))
    if (!CAMERA_GAP_HUNTS.some((h) => h.id === `gap-subject-${cat.id}`))
      p.push(`UNKNOWN_GAP subject ${cat.id} has no hunt`);
  return p;
}
export const CAMERA_GAP_HUNTS_RULES = [
  '129 GAP COUNTRIES ARE THE OWED LIST: 179 = 12 wired + 28 catalog + 10 faded + 129 gap, whole-world NOT done; counts derived from WORLD_CAM_ROWS, never invented.',
  'LAWFUL HUNTS ONLY: official DOT/511, transit, port, airport landside, weather, park and city open-data sources; licence + attribution recorded before any wired claim.',
  'NEVER HUNT private CCTV, residential, enforcement/plate/face, credential-gated or undocumented feeds; RTSP only via gateway transcode, credential URLs refused; never scrape HLS.',
  'STATE GAP HONEST: provider UNKNOWN where unrecorded, gap total UNKNOWN (null, never zero) where no census exists, fallback always ends NO_DATA.',
  'Picker country->state->town: non-US admin-1 and town coverage stay named NO_DATA gaps until a lawful source is joined; no fabricated place or feed.',
  'A still photo is NEAR-LIVE at best, never live video; catalog/link-out is UNMEASURED until a dated probe.',
] as const;
