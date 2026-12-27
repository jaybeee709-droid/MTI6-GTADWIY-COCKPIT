/* Fifty lanes 16-19 (Dec 27): camera depth over lanes9-12-cameras
 * (catalogue plan+parse for Seattle/King, Finland/HK, Spain/DriveBC,
 * USGS Ashcam). New here, pure over Lane9Camera records: freshness
 * classification per source cadence, cross-source dedupe (Seattle/
 * King/WSDOT overlap), grouping, and honest labels. Stills are NEVER
 * live video; a still with no capturedAt is age UNKNOWN, never
 * "current"; stale stills are labelled, not silently dropped or
 * freshened. No scraping, no private/enforcement cameras, no stream
 * derivation. All sources remain CONSUMER_READY_UNTESTED. */
import type { Lane9Camera, Lane9Id } from './lanes9-12-cameras';

export const FIFTY_CAMERA_CAN_EXECUTE = false as const;
/** Expected refresh cadence (minutes) from lanes9-12 source notes.
 * Fresh = within 3x cadence; beyond = STALE; no timestamp = UNKNOWN. */
export const CAMERA_CADENCE_MIN: Partial<Record<Lane9Id, number>> = {
  'seattle-sdot': 5, 'kingcounty-cams': 5, 'finland-digitraffic': 10,
  'hongkong-td': 2, 'spain-dgt': 60, 'drivebc': 10, 'usgs-ashcam': 60,
};
export type Freshness = 'FRESH' | 'STALE' | 'UNKNOWN_AGE' | 'LINK_OUT';
export function cameraFreshness(cam: Lane9Camera, nowMs: number): Freshness {
  if (cam.media === 'LINK_OUT') return 'LINK_OUT';
  const t = cam.capturedAt ? Date.parse(cam.capturedAt) : NaN;
  if (!Number.isFinite(t)) return 'UNKNOWN_AGE';
  const cadence = CAMERA_CADENCE_MIN[cam.sourceId] ?? 15;
  return nowMs - t <= cadence * 3 * 60_000 ? 'FRESH' : 'STALE';
}
export function cameraLabel(cam: Lane9Camera, nowMs: number): string {
  const f = cameraFreshness(cam, nowMs);
  if (f === 'LINK_OUT') return 'View at operator source (link-out, not embedded)';
  if (f === 'UNKNOWN_AGE') return 'Still snapshot, age UNKNOWN — never live video';
  if (f === 'STALE') return `STALE still from ${cam.capturedAt} — not current conditions`;
  return `Still snapshot ${cam.capturedAt} — not live video`;
}
/** Lane 16: Seattle/King overlap (county catalogue carries WSDOT +
 * city rows). Same physical camera = within ~60 m AND same normalized
 * name token set overlap; keep the fresher/known-age record, count
 * dropped. Name-only or place-only matches are NOT merged. */
const normName = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ')
  .split(/\s+/).filter((w) => w.length > 2 && !['camera', 'cam', 'traffic'].includes(w));
function sameCamera(a: Lane9Camera, b: Lane9Camera): boolean {
  const dLat = (a.lat - b.lat) * 111_320;
  const dLon = (a.lon - b.lon) * 111_320 * Math.cos((a.lat * Math.PI) / 180);
  if (Math.hypot(dLat, dLon) > 60) return false;
  const ta = new Set(normName(a.name));
  return normName(b.name).some((w) => ta.has(w));
}
export function dedupeCameras(cams: Lane9Camera[], nowMs: number):
  { kept: Lane9Camera[]; duplicatesDropped: number } {
  const rank = (c: Lane9Camera) => ({ FRESH: 0, STALE: 1, UNKNOWN_AGE: 2, LINK_OUT: 3 })[cameraFreshness(c, nowMs)];
  const kept: Lane9Camera[] = []; let dropped = 0;
  for (const c of cams) {
    const i = kept.findIndex((k) => k.sourceId !== c.sourceId && sameCamera(k, c));
    if (i === -1) { kept.push(c); continue; }
    dropped++;
    if (rank(c) < rank(kept[i])) kept[i] = c;
  }
  return { kept, duplicatesDropped: dropped };
}
/** Lanes 17-19 grouping keys, from published names/codes only. */
export function cameraGroup(cam: Lane9Camera): string {
  if (cam.sourceId === 'drivebc') {
    const hwy = cam.name.match(/\b(?:Hwy|Highway|BC)\s*[- ]?(\d{1,3})\b/i);
    return hwy ? `BC Highway ${hwy[1]}` : 'DriveBC other';
  }
  if (cam.sourceId === 'usgs-ashcam') {
    // webcamCode prefix is the volcano slug, e.g. kilauea-v3-cam.
    return cam.id.split('-')[0] || 'unknown-volcano';
  }
  if (cam.sourceId === 'hongkong-td') return cam.id.slice(0, 2).toUpperCase() || 'HK';
  if (cam.sourceId === 'finland-digitraffic') return 'Finland road weather';
  if (cam.sourceId === 'spain-dgt') return 'Spain DGT (excl. Catalonia/Basque)';
  return cam.sourceId;
}
export function groupCameras(cams: Lane9Camera[]):
  Array<{ group: string; count: number; withImage: number }> {
  const m = new Map<string, { group: string; count: number; withImage: number }>();
  for (const c of cams) {
    const g = cameraGroup(c);
    const row = m.get(g) ?? { group: g, count: 0, withImage: 0 };
    row.count++; if (c.imageUrl) row.withImage++;
    m.set(g, row);
  }
  return [...m.values()].sort((a, b) => b.count - a.count);
}
export const CAMERA_LANE_NOTES: Record<number, string> = {
  16: 'Seattle SDOT + King County stills; cross-source dedupe; image host pin for Seattle still owed at probe',
  17: 'Finland Digitraffic weathercam presets + Hong Kong TD snapshots; HK "No Service" frame cannot be detected by parser — UI must label unavailable honestly',
  18: 'Spain DGT DATEX II stills (Catalonia/Basque excluded at source) + DriveBC stills grouped by highway; stale labelled by age',
  19: 'USGS Ashcam volcano stills grouped by volcano; NOT a safety/alerting source — official USGS volcano pages govern',
};
export const ASHCAM_DISCLAIMER = 'Ashcam stills are observation only, not a safety source; follow official USGS volcano alerts';
