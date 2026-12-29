/* Research Dec 28-29 lane B cameras (2026-12-29).
 * Registry only — fetches nothing. NEAR-LIVE stills, never
 * LIVE VIDEO, no ID/plate/tracking. New legs are
 * CONFIGURED_UNTESTED until a dated Deploy Preview probe;
 * wired is not connected, never LIVE, never STAR-routing
 * authorized. Execution DISABLED.
 * Handler: netlify/functions/mti6-proxy-research2928-cameras.mjs.
 * Detail: docs/RESEARCH2928-CAMERAS-2026-12-29.md.
 * Already present (not duplicated): Hong Kong TD
 * cameras.hongkong + Caltrans cameras.california gateway
 * legs; Austin map fetcher fetchAtd (gateway leg is new). */

export const RESEARCH2928_CAMERAS_STATE = 'CONFIGURED_UNTESTED' as const;
export const RESEARCH2928_CAMERAS_CAN_EXECUTE = false as const;

export interface Research2928CameraLeg {
  action: string; provider: string; upstream: string;
  auth: 'KEYLESS'; media: 'NEAR-LIVE_STILL'; attribution: string;
  licence: string; fallback: string;
  state: typeof RESEARCH2928_CAMERAS_STATE;
  probeOwed: string; truth: string;
}
const L = (l: Omit<Research2928CameraLeg, 'auth' | 'media' | 'state'>): Research2928CameraLeg =>
  ({ ...l, auth: 'KEYLESS', media: 'NEAR-LIVE_STILL', state: RESEARCH2928_CAMERAS_STATE });

export const RESEARCH2928_CAMERAS_LEGS: Research2928CameraLeg[] = [
  L({ action: 'austin.cameras', provider: 'City of Austin Traffic Cameras (Socrata)',
    upstream: 'https://data.austintexas.gov/resource/b4k4-adkb.json',
    attribution: 'City of Austin, Texas - data.austintexas.gov',
    licence: 'PUBLIC_DOMAIN (dataset licenseId, verified 2026-12-29)',
    fallback: 'Existing map fetcher fetchAtd (ArcGIS), then NO_DATA camera rows',
    probeOwed: 'Dated Deploy Preview probe (limit 1, TURNED_ON)',
    truth: 'Dataset verified 2026-12-29: 1,011 rows, screenshots every ~5 min, image host cctv.austinmobility.io pinned; capturedAt UNKNOWN, never live video; was WIRED_MAP only, no prior gateway action' }),
  L({ action: 'iceland.webcams', provider: 'Vegagerdin (Icelandic Road and Coastal Administration)',
    upstream: 'https://gagnaveita.vegagerdin.is/api/vefmyndavelar2014_1',
    attribution: 'Vegagerdin / Icelandic Road and Coastal Administration (vefmyndavelar)',
    licence: 'CC BY secondary-reported only — CONFIRM official terms before redistribution',
    fallback: 'NO_DATA webcam rows; no substitute Iceland feed invented',
    probeOwed: 'Dated Deploy Preview probe (limit 1) + official licence confirmation',
    truth: 'Keyless JSON ~499 views, fields Maelist_nr/Myndavel/Slod/Breidd/Lengd secondary-listed; metadata + pinned vegagerdin.is image URL only, licenceConfirmRequired=true, capturedAt UNKNOWN, never live video' }),
];

export const RESEARCH2928_CAMERAS_ALREADY_PRESENT = [
  { provider: 'Hong Kong TD traffic snapshots',
    evidence: 'Gateway cameras.hongkong in netlify/functions/mti6-proxy-cameras-keyless.mjs (parseHongKong, static.data.gov.hk XML), census src/gateway-action-census.ts cameras family, CONNECTION_TESTED 2026-12-27; registry hongkong-td in src/world-camera-registry.ts. Proposed hktd.snapshots NOT built (duplicate).' },
  { provider: 'Caltrans CWWP2 CCTV',
    evidence: 'Gateway cameras.california in netlify/functions/mti6-proxy-cameras.mjs (Caltrans ArcGIS CCTV, bbox-bounded), census cameras family; src/world-camera-registry.ts caltrans WIRED_GATEWAY, bulk streaming 10+ needs agreement. Proposed caltrans.cameras NOT built (duplicate).' },
  { provider: 'Austin traffic cameras (map)',
    evidence: 'src/worlds/WorldGlobe-camera-sources-2.ts fetchAtd (ArcGIS) + src/world-camera-registry.ts atd WIRED_MAP + src/ultra-hd-earth.ts Socrata URL; catalog-only in src/provider-hookups.ts. No gateway action existed, so austin.cameras gateway leg built; map fetcher untouched.' },
] as const;

export const RESEARCH2928_CAMERAS_WARNINGS = [
  { provider: 'Port of Rotterdam public webcams',
    warning: 'DO_NOT_BUILD: public webcams end 2026-12-31 (espionage advice; +26 Dutch traffic cameras offline, research queue 2026-12-28). No action, no catalog leg; existing Rotterdam YouTube stream entries in src/worlds/WorldGlobe-streams-data.ts are a separate surface for integrator/owner review, untouched here.' },
] as const;

export function research2928CamerasProblems(
  legs: Research2928CameraLeg[] = RESEARCH2928_CAMERAS_LEGS): string[] {
  const problems: string[] = []; const seen = new Set<string>();
  for (const l of legs) {
    if (seen.has(l.action)) problems.push(`duplicate ${l.action}`);
    seen.add(l.action);
    if (l.state !== 'CONFIGURED_UNTESTED') problems.push(`${l.action} state promoted`);
    if (l.media !== 'NEAR-LIVE_STILL') problems.push(`${l.action} media not NEAR-LIVE_STILL`);
    if (!l.probeOwed || !l.licence || !l.attribution || !l.fallback)
      problems.push(`${l.action} missing probe/licence/attribution/fallback`);
    if (/hktd|caltrans|rotterdam/i.test(l.action))
      problems.push(`${l.action} duplicates existing leg or do-not-build warning`);
  }
  if (legs.length !== 2) problems.push(`expected 2 legs, got ${legs.length}`);
  return problems;
}
