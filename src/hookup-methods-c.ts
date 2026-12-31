/* Lane C hookup methods (2026-12-30): 3D Tiles, WMS/WMTS,
 * GTFS Realtime, HLS. Checked against development 8759ebd first:
 * WMS/WMTS, GTFS-RT and HLS already have seam parsers in
 * src/method-fetchers.ts; 3D Tiles had provider/design rows but
 * no method row. This file adds ONLY the missing unified method
 * rows (provider examples + fallback + honest state), pointing
 * at existing coverage. No network, no secrets, no execution. */

export const HOOKUP_METHODS_C_EXECUTION = 'DISABLED' as const;

export type HookupMethodCState =
  | 'SEAM_PARSER_BUILT'      // parser exists, no measured leg claimed here
  | 'KEY_STORED_UNMEASURED'  // key recorded, dated load still owed
  | 'WIRED_EVIDENCED';       // existing gateway leg, dated evidence in repo

export interface HookupMethodC {
  id: '3d-tiles' | 'wms-wmts' | 'gtfs-realtime' | 'hls';
  label: string;
  intendedUse: string;
  state: HookupMethodCState;
  /** Existing repo coverage — never duplicated here. */
  existing: string[];
  /** What was actually missing and this row supplies. */
  gapFilled: string;
  providerExamples: string[];
  authClass: 'KEYLESS' | 'KEY_REQUIRED' | 'MIXED_PER_PROVIDER';
  fallback: string[];
  truthRule: string;
  gate: string;
}

const R = (r: HookupMethodC): HookupMethodC => r;

export const HOOKUP_METHODS_C: HookupMethodC[] = [
  R({
    id: '3d-tiles', label: '3D Tiles',
    intendedUse: 'Geographic 3D assets (photoreal mesh, 3D buildings)',
    state: 'KEY_STORED_UNMEASURED',
    existing: [
      'src/map-tile-photoreal-design.ts Google Photorealistic 3D Tiles via Cesium ion (asset 2275207)',
      'src/global-databases.ts Cesium OSM Buildings + Google Photorealistic rows (FADED)',
      'src/worlds/SecureCredentialsPanel.tsx Cesium KEY_STORED, dated tiles load owed',
      'src/master-universal-api-registry.ts connection-methods lists 3D Tiles (seam only)',
    ],
    gapFilled: 'No method-fetcher row existed for 3D Tiles; this row is that method record.',
    providerExamples: [
      'Google Photorealistic 3D Tiles via Cesium ion',
      'Cesium OSM Buildings tileset via Cesium ion',
    ],
    authClass: 'KEY_REQUIRED',
    fallback: [
      'Cesium OSM Buildings (never stacked under Google mesh)',
      'OSM building footprints / extruded 2.5D',
      'Aerial/satellite imagery layer',
      'Honest NO_DATA label',
    ],
    truthRule: 'Dated imagery, never live; streamed only, never cached/mirrored; explicit owner tap before token spend.',
    gate: 'Dated preview tiles load measured before any LIVE/connected label; token stays server-side env only.',
  }),
  R({
    id: 'wms-wmts', label: 'WMS / WMTS',
    intendedUse: 'Geographic imagery (OGC map tiles)',
    state: 'SEAM_PARSER_BUILT',
    existing: [
      'src/method-fetchers.ts ogc-wms + ogc-wmts SEAM_PARSER_BUILT (parseOgcCapabilities, ogcRequestUrl)',
      'src/worlds/OneMapCryptoGlobe.tsx NASA GIBS WMTS tile URLs already painted',
      'src/provider-hookups.ts XYZ/WMTS/WMS tiles method listed',
    ],
    gapFilled: 'Unified method row with provider examples + fallback; parser already existed.',
    providerExamples: [
      'NASA GIBS WMTS (keyless, already in map)',
      'USGS / national mapping agency WMS services (per-provider licence)',
      'Copernicus / EEA WMS services (per-provider licence)',
    ],
    authClass: 'MIXED_PER_PROVIDER',
    fallback: [
      'WMTS cached tiles for same layer',
      'XYZ raster tiles (OSM/Natural Earth keyless)',
      'Static basemap',
      'Honest NO_DATA label',
    ],
    truthRule: 'Layer date shown; near-live satellite is never labelled live; attribution per provider.',
    gate: 'Read exact layer id from GetCapabilities, then a measured dated leg per provider.',
  }),
  R({
    id: 'gtfs-realtime', label: 'GTFS Realtime',
    intendedUse: 'Transit updates (predicted arrivals, vehicle positions where published)',
    state: 'WIRED_EVIDENCED',
    existing: [
      'src/method-fetchers.ts gtfs-rt SEAM_PARSER_BUILT (parseGtfsRtJson)',
      'src/transport-live-layers.ts mta-gtfs-rt KEYLESS_WIRED, gateway mta.gtfsRt, feed bytes CONNECTION_TESTED 2026-12-27',
      'src/world-reality-transit.ts agency GTFS/GTFS-RT class rows (MTA, TfL, SNCF)',
      'Mobility Database GTFS catalog rows (catalog only, not a feed)',
    ],
    gapFilled: 'Unified method row with provider examples + fallback; MTA leg and parser already existed.',
    providerExamples: [
      'MTA GTFS-RT (keyless, wired; predicted arrivals, not train positions)',
      'SNCF GTFS-RT (keyless catalog in repo)',
      'Per-agency GTFS-RT via Mobility Database index (licence per agency)',
    ],
    authClass: 'MIXED_PER_PROVIDER',
    fallback: [
      'Agency GTFS static schedule, labelled SCHEDULED',
      'Mobility Database catalog row (feed discovery only)',
      'Official agency link-out',
      'Honest NO_DATA label',
    ],
    truthRule: 'Predicted arrivals are never painted as live vehicle positions; header timestamp age shown.',
    gate: 'Measured dated leg per new agency; licence checked per agency before display.',
  }),
  R({
    id: 'hls', label: 'HLS',
    intendedUse: 'Authorized live video (cameras, streams)',
    state: 'SEAM_PARSER_BUILT',
    existing: [
      'src/method-fetchers.ts hls SEAM_PARSER_BUILT (parseHlsPlaylist)',
      'src/live-video.ts classifyLive taxonomy + fallback chain',
      'src/world-camera-registry.ts HLS rows (Maryland CHART link, Caltrans stills-first, DriveNC schema)',
      'src/provider-hookups.ts Caltrans HLS/MP4/MJPEG gateway wired listing',
    ],
    gapFilled: 'Unified method row with provider examples + fallback; parser and camera rows already existed.',
    providerExamples: [
      'Maryland CHART HLS video links (link shown, never fake still)',
      'Caltrans CWWP2 HLS where supplied (stills wired first)',
      'Official DOT 511 HLS per state (own free key/agreement each)',
    ],
    authClass: 'MIXED_PER_PROVIDER',
    fallback: [
      'Official embed where licensed',
      'JPEG still, labelled NEAR-LIVE_STILL with timestamp',
      'Official link-out',
      'Honest NOT_CONNECTED label',
    ],
    truthRule: 'LIVE only while actually playing via classifyLive; never scrape HLS from directories (SkylineWebcams link-out only).',
    gate: 'Official stream + embedding licence per camera; bulk streaming agreements honoured (e.g. Caltrans 10+).',
  }),
];

export function hookupMethodsCProblems(
  rows: HookupMethodC[] = HOOKUP_METHODS_C,
): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const r of rows) {
    if (ids.has(r.id)) problems.push(`duplicate:${r.id}`);
    ids.add(r.id);
    if (!r.existing.length) problems.push(`no-existing-coverage:${r.id}`);
    if (!r.providerExamples.length) problems.push(`no-provider-example:${r.id}`);
    if (r.fallback.length < 2) problems.push(`fallback-too-short:${r.id}`);
    if (!/NO_DATA|NOT_CONNECTED|link-out/.test(r.fallback.join(' ')))
      problems.push(`fallback-must-end-honest:${r.id}`);
    if (!r.truthRule || !r.gate) problems.push(`missing-truth-or-gate:${r.id}`);
  }
  for (const id of ['3d-tiles', 'wms-wmts', 'gtfs-realtime', 'hls'])
    if (!ids.has(id)) problems.push(`missing-method:${id}`);
  return problems;
}

export function hookupMethodsCCounts() {
  const by = (s: HookupMethodCState) =>
    HOOKUP_METHODS_C.filter((r) => r.state === s).length;
  return {
    methods: HOOKUP_METHODS_C.length,
    seamParserBuilt: by('SEAM_PARSER_BUILT'),
    keyStoredUnmeasured: by('KEY_STORED_UNMEASURED'),
    wiredEvidenced: by('WIRED_EVIDENCED'),
    execution: HOOKUP_METHODS_C_EXECUTION,
  };
}
