/* API Lane C — cameras/traffic (2026-12-27). Dated probe record +
 * next-step records. Preview probes: POST /api/mti6 on Deploy
 * Preview #1, sequential, one each, read-only, no 429 seen.
 * Catalogue probes: one small keyless GET per source (Finland
 * gzip recheck + Spain structure inspect + Ashcam AVO mirror are
 * the only second requests, each a named fix/fallback). Stills
 * are never live video; CONNECTION_TESTED is that leg/date only,
 * never LIVE, never STAR routing. Execution DISABLED. */
export type LaneCState = 'CONNECTION_TESTED' | 'BLOCKED_AGREEMENT'
  | 'CATALOGUE_TESTED_GATEWAY_WIRED_UNTESTED' | 'LOCATION_ONLY_NO_IMAGE_FIELD'
  | 'UPSTREAM_BLOCKED' | 'NOT_CONFIGURED' | 'AUTH_REJECTED'
  | 'MEASURED_NO_DATA' | 'UPSTREAM_ERROR';
export interface LaneCProbe {
  id: string; action: string | null; state: LaneCState;
  measuredAt: '2026-12-27'; evidence: string; next: string;
}
const R = (id: string, action: string | null, state: LaneCState,
  evidence: string, next: string): LaneCProbe =>
  ({ id, action, state, measuredAt: '2026-12-27', evidence, next });
export const LANE_C_PREVIEW_PROBES: LaneCProbe[] = [
  R('gateway-status', 'gateway.status', 'CONNECTION_TESTED',
    '200; 118 actions; camera actions nyc/california/maryland/louisiana/utah/windy/nsw only — Seattle/King/Finland/HK/Spain/DriveBC/Ashcam had NO gateway action',
    'Lane C wires 7 keyless legs (125 actions); preview re-probe owed post-deploy'),
  R('california', 'cameras.california', 'CONNECTION_TESTED',
    '200; 82 stills in LA bbox; image host cwwp2.dot.ca.gov', 'dated stills, never live video'),
  R('louisiana', 'cameras.louisiana', 'CONNECTION_TESTED',
    '200; 88 stills in Baton Rouge bbox; image host 511la.org', 'dated stills, never live video'),
  R('utah', 'cameras.utah', 'CONNECTION_TESTED',
    '200; 10 featured stills; image host www.udottraffic.utah.gov', 'statewide list still needs free UDOT key (owner step)'),
  R('maryland', 'cameras.maryland', 'CONNECTION_TESTED',
    '200; 80 rows in Baltimore bbox; chart.maryland.gov VIDEO links, not stills',
    'link-out only; never inline as still/live in MTI6'),
  R('nyc', 'cameras.nyc', 'BLOCKED_AGREEMENT',
    '403 BLOCKED_AGREEMENT; no upstream fetch', 'awaiting NYC DOT signature since 2026-12-18'),
  R('nsw', 'cameras.nsw', 'CONNECTION_TESTED',
    '253 stills measured 2026-12-27 (parent record; not re-probed this lane)',
    'CC BY 4.0 attribution carried; stills never live video'),
];
export const LANE_C_CATALOGUE_PROBES: LaneCProbe[] = [
  R('seattle-sdot', 'cameras.seattle', 'LOCATION_ONLY_NO_IMAGE_FIELD',
    '200 GeoJSON; fields OBJECTID/LOCATION/UNITID/SERVSTAT/OWNERSHIP + Creator/Editor; NO image field',
    'wired LOCATION_ONLY; still URL never derived; find official image publication before any still claim'),
  R('kingcounty-cams', 'cameras.kingcounty', 'CATALOGUE_TESTED_GATEWAY_WIRED_UNTESTED',
    '200 GeoJSON; ImageURL on info.kingcounty.gov; asset/staff columns present in layer',
    'wired with explicit public outFields only; preview probe owed'),
  R('finland-digitraffic', 'cameras.finland', 'CATALOGUE_TESTED_GATEWAY_WIRED_UNTESTED',
    '406 without gzip, then 200 with Accept-Encoding gzip: 811 GATHERING stations, presets inCollection, Digitraffic-User sent',
    'wired; fetch negotiates gzip; preview probe owed'),
  R('hongkong-td', 'cameras.hongkong', 'CATALOGUE_TESTED_GATEWAY_WIRED_UNTESTED',
    '200 XML; 1015 images; url on tdcctv.data.one.gov.hk, 2-min snapshots',
    'wired; No Service frame labelled unavailable in UI; preview probe owed'),
  R('spain-dgt', 'cameras.spain', 'CATALOGUE_TESTED_GATEWAY_WIRED_UNTESTED',
    '200 DATEX II XML 3.7MB; 1983 device blocks, deviceUrl on etraffic.dgt.es (parser fixed from cctvCamera guess)',
    'wired, guard budget low (MB catalogue); preview probe owed'),
  R('drivebc', 'cameras.drivebc', 'CATALOGUE_TESTED_GATEWAY_WIRED_UNTESTED',
    '200 JSON 1.2MB; 1072 cams; location.coordinates point (parser fixed), links.imageDisplay, last_update_attempt, marked_stale',
    'wired, stale labelled; preview probe owed'),
  R('usgs-ashcam', 'cameras.ashcam', 'UPSTREAM_BLOCKED',
    '403 "Your request was blocked" on volcview and AVO mirror from probe host; shape documented, parser pinned to USGS hosts',
    'wired honestly (UPSTREAM_BLOCKED mapping, block never evaded); preview probe owed — Netlify egress may differ; not a safety source'),
];
/* Next steps only — no key handling in this lane. */
export const LANE_C_NEXT_STEP_RECORDS: LaneCProbe[] = [
  R('tomtom', 'tomtom.flow', 'NOT_CONFIGURED',
    'flow leg wired; no key in Netlify (MTI6_TOMTOM_API_KEY absent on record); not probed this lane',
    'owner/browser: free account + key placement by NAME, presence check, then one dated tomtom.flow probe; OSRM carries routing, no traffic claim until measured'),
  R('anam', 'anam.avatars', 'AUTH_REJECTED',
    'dated probe 2026-12-27: gateway AUTH_REJECTED; key present is not connected',
    'browser task (not this lane): re-copy key dashboard-to-Netlify by NAME MTI6_ANAM_API_KEY, then one catalog recheck; no session/credits'),
  R('mapbox', 'mapbox.geocodeTemporary', 'NOT_CONFIGURED',
    'dated probe 2026-12-27: 503 NOT_CONFIGURED, gateway.status presence false',
    'browser task: place pk public token as MTI6_MAPBOX_PUBLIC_TOKEN in Netlify (sk/tk refused in code), then one temporary-geocode recheck with attribution'),
  R('simli', 'simli.faces', 'MEASURED_NO_DATA',
    'dated probe 2026-12-27: catalog answered, count 0 faces — key accepted, measured zero',
    'no action until faces exist on account; catalog recheck only, no session/minutes without Daniel yes'),
  R('opensky', 'opensky.states', 'UPSTREAM_ERROR',
    'dated probe 2026-12-27: gateway 502 UPSTREAM_ERROR, not retried; adsb.lol CONNECTION_TESTED carries aircraft',
    'one later dated recheck (small bbox, 429 hard stop); states:null stays UNKNOWN count, never zero'),
];
export const LANE_C_COUNTS = {
  previewProbes: LANE_C_PREVIEW_PROBES.length,
  catalogueProbes: LANE_C_CATALOGUE_PROBES.length,
  nextStepRecords: LANE_C_NEXT_STEP_RECORDS.length,
  gatewayActionsBefore: 118, gatewayActionsAfter: 125,
  newKeylessLegs: 7, liveClaims: 0, execution: 'DISABLED' as const,
};
export function laneCProblems(): string[] {
  const p: string[] = []; const ids = new Set<string>();
  for (const r of [...LANE_C_PREVIEW_PROBES, ...LANE_C_CATALOGUE_PROBES,
    ...LANE_C_NEXT_STEP_RECORDS]) {
    if (ids.has(r.id)) p.push(`dup ${r.id}`); ids.add(r.id);
    if (r.measuredAt !== '2026-12-27') p.push(`undated ${r.id}`);
    if (!r.evidence || !r.next) p.push(`thin ${r.id}`);
  }
  if (LANE_C_COUNTS.gatewayActionsAfter - LANE_C_COUNTS.gatewayActionsBefore
    !== LANE_C_COUNTS.newKeylessLegs) p.push('action delta != legs');
  return p;
}
export const LANE_C_CAN_EXECUTE = false as const;
