/* Lane 9 (Dec 27): keyless camera CONSUMERS for the CANDIDATE_FREE
 * legs already catalogued in world-camera-registry.ts (seattle-sdot,
 * kingcounty-cams, quebec511, taiwan-motc, finland-digitraffic,
 * hongkong-td, spain-dgt, drivebc) + USGS Ashcam stills (new; the
 * registry only had USGS YouTube link-out). No duplicate registry:
 * ids/licence/attribution mirror that file. Pure plan+parse only —
 * nothing fetches, nothing is claimed live or connected. State is
 * CONSUMER_READY_UNTESTED until a dated gateway/map probe lands.
 * Rules: public/official only, stills never live video, Québec clip
 * + Taiwan MJPEG stay LINK_OUT (embed terms unconfirmed / stream is
 * not a still), no scraping, no private/enforcement cameras, image
 * URLs pinned to official HTTPS hosts, per-query cap, no bulk. */

export type Lane9Id = 'seattle-sdot' | 'kingcounty-cams' | 'quebec511'
  | 'taiwan-motc' | 'finland-digitraffic' | 'hongkong-td' | 'spain-dgt'
  | 'drivebc' | 'usgs-ashcam';
export interface Lane9Source {
  id: Lane9Id; label: string; media: 'STILL' | 'LINK_OUT';
  state: 'CONSUMER_READY_UNTESTED'; access: 'KEYLESS';
  catalogueUrl: string; docsUrl: string; licence: string;
  attribution: string; refresh: string; imageHosts: string[];
  headers?: Record<string, string>; note: string;
}
const S = (s: Lane9Source): Lane9Source => s;
export const LANE9_SOURCES: Lane9Source[] = [
  S({ id: 'seattle-sdot', label: 'Seattle SDOT traffic cameras', media: 'STILL',
    state: 'CONSUMER_READY_UNTESTED', access: 'KEYLESS',
    catalogueUrl: 'https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/SDOT_Traffic_Cameras/FeatureServer/0/query?where=1%3D1&outFields=OBJECTID%2CLOCATION%2CUNITID%2CSERVSTAT%2COWNERSHIP&f=geojson',
    docsUrl: 'https://data.seattle.gov/d/arwg-tb5h', licence: 'PDDL (Seattle GIS)',
    attribution: 'SDOT / WSDOT', refresh: 'minutes', imageHosts: [],
    note: 'Dated probe 2026-12-27: layer fields OBJECTID/LOCATION/UNITID/SERVSTAT/OWNERSHIP, NO image field — LOCATION_ONLY, still URL never derived. Creator/Editor staff fields never fetched.' }),
  S({ id: 'kingcounty-cams', label: 'King County traffic cameras', media: 'STILL',
    state: 'CONSUMER_READY_UNTESTED', access: 'KEYLESS',
    catalogueUrl: 'https://gismaps.kingcounty.gov/arcgis/rest/services/RoadAlerts/KingCo_Traffic_Cameras/MapServer/4/query?where=1%3D1&outFields=OBJECTID%2CLocation%2CImageURL%2CCurrentStatus&f=geojson',
    docsUrl: 'https://gismaps.kingcounty.gov/arcgis/rest/services/RoadAlerts/KingCo_Traffic_Cameras/MapServer',
    licence: 'Public ArcGIS service; King County copyright text — attribution required',
    attribution: 'King County Roads Services', refresh: 'minutes',
    imageHosts: ['info.kingcounty.gov'],
    note: 'Layer 4. Dated probe 2026-12-27: ImageURL on info.kingcounty.gov confirmed; explicit public outFields only (asset/staff columns never fetched).' }),
  S({ id: 'quebec511', label: 'Québec 511 cameras', media: 'LINK_OUT',
    state: 'CONSUMER_READY_UNTESTED', access: 'KEYLESS',
    catalogueUrl: 'https://ws.mapserver.transports.gouv.qc.ca/swtq?service=wfs&version=2.0.0&request=getfeature&typename=ms:infos_cameras&srsname=EPSG:4326&outputformat=geojson',
    docsUrl: 'https://ouvert.canada.ca/data/dataset/d2f1dce5-35c5-4bb5-a54c-3b8ec9ac9de9',
    licence: 'CC BY 4.0 dataset (locations/metadata); video embed unconfirmed',
    attribution: 'MTMD / Québec 511', refresh: '2-4 min loops at source',
    imageHosts: [],
    note: 'METADATA + viewer link-out only. CC BY covers locations, not clip embedding; never derive still/clip URLs from camera codes.' }),
  S({ id: 'taiwan-motc', label: 'Taiwan freeway cameras', media: 'LINK_OUT',
    state: 'CONSUMER_READY_UNTESTED', access: 'KEYLESS',
    catalogueUrl: 'https://tisvcloud.freeway.gov.tw/history/motc20/CCTV.xml',
    docsUrl: 'https://data.gov.tw/', licence: 'Open Government Data License Taiwan v1.0',
    attribution: 'MOTC Freeway Bureau', refresh: 'catalogue daily; MJPEG at source',
    imageHosts: [],
    note: 'MOTC 2.0 CCTV.xml publishes MJPEG streams, not stills. Stream stays LINK_OUT; do not rewrite stream paths into derived JPEG paths (not in the published table).' }),
  S({ id: 'finland-digitraffic', label: 'Finland road weather cameras', media: 'STILL',
    state: 'CONSUMER_READY_UNTESTED', access: 'KEYLESS',
    catalogueUrl: 'https://tie.digitraffic.fi/api/weathercam/v1/stations',
    docsUrl: 'https://www.digitraffic.fi/en/road-traffic/', licence: 'CC BY 4.0',
    attribution: 'Source: Fintraffic / digitraffic.fi, license CC BY 4.0',
    refresh: '~10 min', imageHosts: ['weathercam.digitraffic.fi'],
    headers: { 'Digitraffic-User': 'MTI6-GTADWIY-COCKPIT' },
    note: 'GeoJSON stations (811 GATHERING, dated probe 2026-12-27); gzip Accept-Encoding required upstream (406 without); keep gathering + inCollection presets. One preset = one still.' }),
  S({ id: 'hongkong-td', label: 'Hong Kong traffic snapshots', media: 'STILL',
    state: 'CONSUMER_READY_UNTESTED', access: 'KEYLESS',
    catalogueUrl: 'https://static.data.gov.hk/td/traffic-snapshot-images/code/Traffic_Camera_Locations_En.xml',
    docsUrl: 'https://data.gov.hk/en-data/dataset/hk-td-tis_2-traffic-snapshot-images',
    licence: 'DATA.GOV.HK terms, reuse with credit', attribution: 'Transport Department / DATA.GOV.HK',
    refresh: '2 min, 320x240', imageHosts: ['tdcctv.data.one.gov.hk'],
    note: 'Location XML + {key}.JPG stills. A "No Service" frame is unavailable, label honestly — parser cannot detect it, UI must.' }),
  S({ id: 'spain-dgt', label: 'Spain DGT cameras', media: 'STILL',
    state: 'CONSUMER_READY_UNTESTED', access: 'KEYLESS',
    catalogueUrl: 'https://nap.dgt.es/datex2/v3/dgt/DevicePublication/camaras_datex2_v37.xml',
    docsUrl: 'https://nap.dgt.es/en/organization/dgt?organization=dgt',
    licence: 'CC BY (NAP listing)', attribution: 'DGT (nap.dgt.es)',
    refresh: 'hourly per NAP record (excl. Catalonia/Basque)',
    imageHosts: ['etraffic.dgt.es'],
    note: 'DATEX II v3.7 device blocks (1983 devices, dated probe 2026-12-27): deviceUrl on etraffic.dgt.es, latitude/longitude, roadName/province. capturedAt UNKNOWN.' }),
  S({ id: 'drivebc', label: 'DriveBC webcams', media: 'STILL',
    state: 'CONSUMER_READY_UNTESTED', access: 'KEYLESS',
    catalogueUrl: 'https://www.drivebc.ca/api/webcams/',
    docsUrl: 'https://open.canada.ca/data/en/dataset/6b39a910-6c77-476f-ac96-7b4f18849b1c',
    licence: 'Open Government Licence – British Columbia',
    attribution: 'DriveBC. Contains information licensed under the Open Government Licence – British Columbia',
    refresh: 'minutes', imageHosts: ['www.drivebc.ca'],
    note: 'JSON catalogue (1072 cams, dated probe 2026-12-27): location.coordinates GeoJSON point, links.imageDisplay, last_update_attempt, marked_stale labelled by age, never called live.' }),
  S({ id: 'usgs-ashcam', label: 'USGS Ashcam volcano stills', media: 'STILL',
    state: 'CONSUMER_READY_UNTESTED', access: 'KEYLESS',
    catalogueUrl: 'https://volcview.wr.usgs.gov/ashcam-api/webcamApi/webcams',
    docsUrl: 'https://volcview.wr.usgs.gov/ashcam-api/webcamApi/',
    licence: 'USGS federal work, public domain; credit USGS (no explicit terms page on volcview — confirm before rebroadcast)',
    attribution: 'USGS Volcano Hazards Program / Ashcam', refresh: 'minutes-hours per cam',
    imageHosts: ['volcview.wr.usgs.gov', 'avo-volcview.wr.usgs.gov'],
    note: 'Stills only (currentImageUrl + newestImage date). Read endpoints only — Ashcam write/admin endpoints are never called. Not a safety source. External (non-USGS) cams in catalogue dropped unless image host is USGS.' }),
];
export const lane9ById = (id: Lane9Id) => LANE9_SOURCES.find((s) => s.id === id)!;

export interface Lane9Camera {
  sourceId: Lane9Id; id: string; name: string; lat: number; lon: number;
  media: 'STILL' | 'LINK_OUT'; imageUrl: string | null; linkUrl: string | null;
  capturedAt: string | null; attribution: string; licence: string;
  truth: string;
}
export const LANE9_MAX = 40;
export interface Lane9Plan { url: string; method: 'GET'; headers: Record<string, string>;
  auth: 'KEYLESS'; cap: number; truth: string; }
export function lane9Plan(id: Lane9Id, cap = LANE9_MAX): Lane9Plan {
  const s = lane9ById(id);
  return { url: s.catalogueUrl, method: 'GET', headers: { ...(s.headers ?? {}) },
    auth: 'KEYLESS', cap: Math.min(Math.max(1, cap), LANE9_MAX),
    truth: `${s.label}: catalogue plan only, NOT_CONNECTED, stills/link-out never live video` };
}

const num = (v: unknown): number | null => {
  const n = typeof v === 'string' ? Number(v) : typeof v === 'number' ? v : NaN;
  return Number.isFinite(n) ? n : null;
};
const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');
function pinnedImage(s: Lane9Source, raw: string): string | null {
  if (!raw) return null;
  let u: URL;
  try { u = new URL(raw.replace(/^http:\/\//, 'https://')); } catch { return null; }
  if (u.protocol !== 'https:') return null;
  if (s.imageHosts.length && !s.imageHosts.includes(u.hostname)) return null;
  if (/\.(mp4|m3u8|mjpeg)$/i.test(u.pathname)) return null; // stream != still
  return u.toString();
}
const mk = (s: Lane9Source, p: Partial<Lane9Camera> & { id: string; lat: number; lon: number }): Lane9Camera => ({
  sourceId: s.id, name: p.id, media: s.media, imageUrl: null, linkUrl: null,
  capturedAt: null, attribution: s.attribution, licence: s.licence,
  truth: s.media === 'STILL' ? 'STILL snapshot, age from capturedAt or UNKNOWN, never live video'
    : 'LINK_OUT: view at operator source only', ...p,
});
function finish(rows: Lane9Camera[], cap: number, bbox?: [number, number, number, number]) {
  const seen = new Set<string>(); const out: Lane9Camera[] = [];
  for (const r of rows) {
    if (!Number.isFinite(r.lat) || !Number.isFinite(r.lon)
      || Math.abs(r.lat) > 90 || Math.abs(r.lon) > 180) continue;
    if (bbox && (r.lon < bbox[0] || r.lat < bbox[1] || r.lon > bbox[2] || r.lat > bbox[3])) continue;
    const k = `${r.sourceId}:${r.id}`;
    if (seen.has(k)) continue; seen.add(k); out.push(r);
    if (out.length >= Math.min(cap, LANE9_MAX)) break;
  }
  return out;
}
type Obj = Record<string, unknown>;
const asObj = (v: unknown): Obj => (v && typeof v === 'object' ? v as Obj : {});

/** GeoJSON catalogue (Seattle/King/Québec WFS/Finland stations). */
export function parseLane9GeoJson(id: Lane9Id, payload: unknown,
  cap = LANE9_MAX, bbox?: [number, number, number, number]): Lane9Camera[] {
  const s = lane9ById(id);
  const feats = asObj(payload).features;
  if (!Array.isArray(feats)) return [];
  const rows: Lane9Camera[] = [];
  for (const f of feats) {
    const feat = asObj(f); const props = asObj(feat.properties);
    const coords = asObj(feat.geometry).coordinates;
    if (!Array.isArray(coords)) continue;
    const lon = num(coords[0]); const lat = num(coords[1]);
    if (lat === null || lon === null) continue;
    if (id === 'finland-digitraffic') {
      const status = str(props.collectionStatus) || str(props.state);
      if (status && !/GATHERING/i.test(status)) continue;
      const presets = Array.isArray(props.presets) ? props.presets : [];
      for (const pr of presets) {
        const p = asObj(pr);
        if (p.inCollection === false) continue;
        const pid = str(p.id) || str(p.presetId);
        if (!pid) continue;
        rows.push(mk(s, { id: pid, lat, lon,
          name: str(props.name) || pid,
          imageUrl: pinnedImage(s, str(p.imageUrl) || `https://weathercam.digitraffic.fi/${pid}.jpg`),
          capturedAt: str(p.measuredTime) || null }));
      }
      continue;
    }
    const cid = str(props.id) || str(props.ID) || str(props.OBJECTID)
      || String(num(props.OBJECTID) ?? '') || str(props.name);
    if (!cid) continue;
    const imgRaw = str(props.ImageURL) || str(props.imageurl) || str(props.IMAGEURL)
      || str(props.imageUrl) || str(props.url) || str(props.URL);
    const linkRaw = str(props.lien) || str(props.link) || str(props.viewerUrl)
      || (s.media === 'LINK_OUT' ? imgRaw : '');
    rows.push(mk(s, { id: cid, lat, lon,
      name: str(props.Location) || str(props.LOCATION) || str(props.name) || str(props.NAME) || str(props.description) || cid,
      imageUrl: s.media === 'STILL' ? pinnedImage(s, imgRaw) : null,
      linkUrl: linkRaw.startsWith('https://') ? linkRaw : null }));
  }
  return finish(rows, cap, bbox);
}

/** DriveBC JSON array / Ashcam {webcams:[...]}. */
export function parseLane9Json(id: 'drivebc' | 'usgs-ashcam', payload: unknown,
  cap = LANE9_MAX, bbox?: [number, number, number, number]): Lane9Camera[] {
  const s = lane9ById(id);
  const list = Array.isArray(payload) ? payload : asObj(payload).webcams;
  if (!Array.isArray(list)) return [];
  const rows: Lane9Camera[] = [];
  for (const raw of list) {
    const r = asObj(raw);
    if (id === 'drivebc') {
      const loc = asObj(r.location); const links = asObj(r.links);
      const coords = Array.isArray(loc.coordinates) ? loc.coordinates : [];
      const lat = num(coords[1]) ?? num(loc.latitude) ?? num(r.latitude);
      const lon = num(coords[0]) ?? num(loc.longitude) ?? num(r.longitude);
      const cid = String(num(r.id) ?? str(r.id));
      if (lat === null || lon === null || !cid) continue;
      const rel = str(links.imageDisplay) || str(links.image);
      rows.push(mk(s, { id: cid, lat, lon, name: str(r.name) || cid,
        imageUrl: pinnedImage(s, rel.startsWith('/') ? `https://www.drivebc.ca${rel.split('?')[0]}` : rel),
        capturedAt: str(r.last_update_attempt) || null }));
    } else {
      if (r.hasImages === false) continue;
      const lat = num(r.latitude); const lon = num(r.longitude);
      const cid = str(r.webcamCode);
      if (lat === null || lon === null || !cid) continue;
      const newest = asObj(r.newestImage);
      rows.push(mk(s, { id: cid, lat, lon, name: str(r.webcamName) || cid,
        imageUrl: pinnedImage(s, str(r.currentImageUrl)),
        capturedAt: str(newest.imageDate) || str(r.newestImageDate) || null }));
    }
  }
  return finish(rows.filter((r) => r.imageUrl), cap, bbox);
}

const tag = (xml: string, name: string): string => {
  const m = xml.match(new RegExp(`<(?:[\\w-]+:)?${name}[^>]*>([^<]*)<`, 'i'));
  return m ? m[1].trim() : '';
};
const blocks = (xml: string, name: string): string[] =>
  [...xml.matchAll(new RegExp(`<(?:[\\w-]+:)?${name}[\\s>][\\s\\S]*?</(?:[\\w-]+:)?${name}>`, 'gi'))]
    .map((m) => m[0]);

/** XML catalogues: Hong Kong locations, Taiwan CCTV.xml, Spain DATEX II. */
export function parseLane9Xml(id: 'hongkong-td' | 'taiwan-motc' | 'spain-dgt',
  xml: string, cap = LANE9_MAX, bbox?: [number, number, number, number]): Lane9Camera[] {
  const s = lane9ById(id);
  if (!xml || xml.length > 20_000_000) return [];
  const rows: Lane9Camera[] = [];
  if (id === 'hongkong-td') {
    for (const b of blocks(xml, 'image')) {
      const key = tag(b, 'key'); const lat = num(tag(b, 'latitude'));
      const lon = num(tag(b, 'longitude'));
      if (!key || lat === null || lon === null) continue;
      rows.push(mk(s, { id: key, lat, lon,
        name: tag(b, 'description') || key,
        imageUrl: pinnedImage(s, tag(b, 'url') || `https://tdcctv.data.one.gov.hk/${key}.JPG`) }));
    }
  } else if (id === 'taiwan-motc') {
    for (const b of blocks(xml, 'CCTV')) {
      const cid = tag(b, 'CCTVID') || tag(b, 'cctvid');
      const lat = num(tag(b, 'PositionLat')); const lon = num(tag(b, 'PositionLon'));
      const stream = tag(b, 'VideoStreamURL') || tag(b, 'videostreamurl');
      if (!cid || lat === null || lon === null) continue;
      rows.push(mk(s, { id: cid, lat, lon, name: tag(b, 'RoadName') || cid,
        imageUrl: null, linkUrl: stream.startsWith('https://') ? stream : null }));
    }
  } else {
    for (const b of blocks(xml, 'device')) {
      if (tag(b, 'typeOfDevice') !== 'camera') continue;
      const lat = num(tag(b, 'latitude')); const lon = num(tag(b, 'longitude'));
      const url = tag(b, 'deviceUrl') || tag(b, 'url');
      const cid = (b.match(/\bid="([^"]+)"/)?.[1] ?? '') || url;
      if (!cid || lat === null || lon === null) continue;
      rows.push(mk(s, { id: cid, lat, lon,
        name: [tag(b, 'roadName'), tag(b, 'province')].filter(Boolean).join(' ') || cid,
        imageUrl: pinnedImage(s, url) }));
    }
  }
  return finish(rows, cap, bbox);
}

export function lane9Problems(): string[] {
  const v: string[] = []; const ids = new Set<string>();
  for (const s of LANE9_SOURCES) {
    if (ids.has(s.id)) v.push(`dup:${s.id}`); ids.add(s.id);
    if (s.access !== 'KEYLESS' || !s.licence || !s.attribution) v.push(`thin:${s.id}`);
    if (!s.catalogueUrl.startsWith('https://')) v.push(`http:${s.id}`);
    if (s.media === 'STILL' && s.id !== 'seattle-sdot' && !s.imageHosts.length)
      v.push(`unpinned:${s.id}`);
  }
  if (LANE9_SOURCES.length !== 9) v.push('count!=9');
  return v;
}
export const LANE9_CAN_EXECUTE = false as const;
