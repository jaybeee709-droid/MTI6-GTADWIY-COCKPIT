/* World Globe — camera sources, set 1 (split from WorldGlobe.tsx, v262).
 * Per-source fetchers that were closures over mapView inside queryCameras;
 * each now takes the map centre as a parameter and returns CameraRecords
 * with their distance from it. Gateway sources go through /api/mti6. */
import { CAMERA_MAX_DIST_M } from './WorldGlobe-camera-data';
import { haversineM, type CameraCentre, type CameraFetchResult, type CameraRecord } from './WorldGlobe-data';

export const fetchNycdot = async (centre: CameraCentre): Promise<CameraFetchResult> => {
  const res = await fetch('/api/mti6', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'cameras.nyc', payload: {} }),
  });
  const env = (await res.json().catch(() => null)) as
    | { ok?: boolean; data?: unknown; error?: { code?: string } }
    | null;
  if (!env || !env.ok) throw new Error(env?.error?.code ?? 'UPSTREAM_ERROR');
  const data = env.data as { cameras?: unknown[] } | null;
  const out: { rec: CameraRecord; dist: number }[] = [];
  if (data && Array.isArray(data.cameras)) {
    for (const raw of data.cameras) {
      if (!raw || typeof raw !== 'object') continue;
      const c = raw as Record<string, unknown>;
      const lat = typeof c.lat === 'number' ? c.lat : null;
      const lon = typeof c.lon === 'number' ? c.lon : null;
      const id = typeof c.id === 'string' ? c.id : null;
      const name = typeof c.name === 'string' ? c.name : null;
      const imageUrl = typeof c.imageUrl === 'string' ? c.imageUrl : null;
      if (lat === null || lon === null || !id || !name || !imageUrl) continue;
      const dist = haversineM(centre.lat, centre.lon, lat, lon);
      if (dist > CAMERA_MAX_DIST_M) continue;
      out.push({
        rec: {
          id: `cam-nyc-${id}`,
          label: name,
          lat,
          lon,
          area: typeof c.area === 'string' ? c.area : null,
          imageUrl,
          source: 'NYCDOT',
          detail: typeof c.area === 'string' ? c.area : null,
          openLabel: null,
        },
        dist,
      });
    }
  }
  return out;
};

export const fetchCaltrans = async (centre: CameraCentre): Promise<CameraFetchResult> => {
  const box = {
    minLon: Math.max(-124.5, centre.lon - 0.6),
    minLat: Math.max(32.5, centre.lat - 0.45),
    maxLon: Math.min(-114.0, centre.lon + 0.6),
    maxLat: Math.min(42.0, centre.lat + 0.45),
  };
  const res = await fetch('/api/mti6', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'cameras.california', payload: box }),
  });
  const env = (await res.json().catch(() => null)) as
    | { ok?: boolean; data?: unknown; error?: { code?: string } }
    | null;
  if (!env || !env.ok) throw new Error(env?.error?.code ?? 'UPSTREAM_ERROR');
  const data = env.data as { cameras?: unknown[] } | null;
  const out: { rec: CameraRecord; dist: number }[] = [];
  if (data && Array.isArray(data.cameras)) {
    for (const raw of data.cameras) {
      if (!raw || typeof raw !== 'object') continue;
      const c = raw as Record<string, unknown>;
      const lat = typeof c.lat === 'number' ? c.lat : null;
      const lon = typeof c.lon === 'number' ? c.lon : null;
      const id = typeof c.id === 'number' ? c.id : null;
      const name = typeof c.name === 'string' ? c.name : null;
      const imageUrl = typeof c.imageUrl === 'string' ? c.imageUrl : null;
      if (lat === null || lon === null || id === null || !name || !imageUrl) continue;
      const dist = haversineM(centre.lat, centre.lon, lat, lon);
      if (dist > CAMERA_MAX_DIST_M) continue;
      const route = typeof c.route === 'string' ? c.route : null;
      const county = typeof c.county === 'string' ? c.county : null;
      const nearby = typeof c.nearbyPlace === 'string' ? c.nearbyPlace : null;
      out.push({
        rec: {
          id: `cam-ca-${id}`,
          label: name,
          lat,
          lon,
          area: county,
          imageUrl,
          source: 'CALTRANS',
          detail: [route, county, nearby].filter((x) => x !== null).join(' · ') || null,
          openLabel: null,
        },
        dist,
      });
    }
  }
  return out;
};

// v251 (F6) — Windy webcams worldwide via the gateway
// (cameras.windy). The gateway answers NOT_CONFIGURED when
// the Windy key is absent; that failure is reported per
// source like any other, never a fake camera. Image URLs
// expire ~10 min after fetch (free tier), so every query
// re-fetches — nothing is cached.
export const fetchWindy = async (centre: CameraCentre): Promise<CameraFetchResult> => {
  const res = await fetch('/api/mti6', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'cameras.windy', payload: { lat: centre.lat, lon: centre.lon, radiusKm: 50, limit: 20 } }),
  });
  const env = (await res.json().catch(() => null)) as
    | { ok?: boolean; data?: unknown; error?: { code?: string } }
    | null;
  if (!env || !env.ok) throw new Error(env?.error?.code ?? 'UPSTREAM_ERROR');
  const data = env.data as { webcams?: unknown[] } | null;
  const out: { rec: CameraRecord; dist: number }[] = [];
  if (data && Array.isArray(data.webcams)) {
    for (const raw of data.webcams) {
      if (!raw || typeof raw !== 'object') continue;
      const c = raw as Record<string, unknown>;
      const lat = typeof c.lat === 'number' ? c.lat : null;
      const lon = typeof c.lon === 'number' ? c.lon : null;
      const id = typeof c.id === 'string' ? c.id : null;
      const title = typeof c.title === 'string' ? c.title : null;
      const imageUrl = typeof c.imageUrl === 'string' ? c.imageUrl : null;
      const url = typeof c.linkBackUrl === 'string' ? c.linkBackUrl : null;
      if (lat === null || lon === null || !id || !title || !imageUrl || !url) continue;
      const dist = haversineM(centre.lat, centre.lon, lat, lon);
      if (dist > CAMERA_MAX_DIST_M) continue;
      out.push({
        rec: {
          id: `cam-windy-${id}`,
          label: title,
          lat,
          lon,
          area: null,
          imageUrl,
          source: 'WINDY',
          detail: url,
          openLabel: null,
          updatedAt: typeof c.updatedAt === 'string' ? c.updatedAt : null,
          timelapseUrl: typeof c.timelapseUrl === 'string' ? c.timelapseUrl : null,
        },
        dist,
      });
    }
  }
  return out;
};

export const fetchGdot = async (centre: CameraCentre): Promise<CameraFetchResult> => {
  // Direct ArcGIS query (ACAO *). Snapshots are served
  // over plain HTTP — the snapshot block opens those in a
  // new tab instead of rendering them inline.
  const box = {
    minLon: Math.max(-85.6, centre.lon - 0.6),
    minLat: Math.max(30.3, centre.lat - 0.45),
    maxLon: Math.min(-80.8, centre.lon + 0.6),
    maxLat: Math.min(35.0, centre.lat + 0.45),
  };
  const params = new URLSearchParams({
    where: '1=1',
    outFields: 'ObjectId,name,location_description,county,route,dir,url,subdivision',
    outSR: '4326',
    f: 'json',
    returnGeometry: 'true',
    resultRecordCount: '200',
    geometry: `${box.minLon},${box.minLat},${box.maxLon},${box.maxLat}`,
    geometryType: 'esriGeometryEnvelope',
    spatialRel: 'esriSpatialRelIntersects',
    inSR: '4326',
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  let res: Response;
  try {
    res = await fetch(
      `https://services1.arcgis.com/2iUE8l8JKrP2tygQ/arcgis/rest/services/GDOT_Live_Traffic_Cameras/FeatureServer/0/query?${params.toString()}`,
      { signal: controller.signal },
    );
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { features?: { attributes?: Record<string, unknown>; geometry?: { x?: unknown; y?: unknown } }[] };
  const out: { rec: CameraRecord; dist: number }[] = [];
  if (data && Array.isArray(data.features)) {
    for (const f of data.features) {
      const a = f?.attributes ?? {};
      const lat = typeof f?.geometry?.y === 'number' ? f.geometry.y : null;
      const lon = typeof f?.geometry?.x === 'number' ? f.geometry.x : null;
      const id = typeof a.ObjectId === 'number' ? a.ObjectId : null;
      const imageUrl = typeof a.url === 'string' && a.url.length > 0 ? a.url : null;
      const desc = typeof a.location_description === 'string' && a.location_description.length > 0 ? a.location_description : null;
      const name = typeof a.name === 'string' && a.name.length > 0 ? a.name : null;
      if (lat === null || lon === null || id === null || !imageUrl || (!desc && !name)) continue;
      const dist = haversineM(centre.lat, centre.lon, lat, lon);
      if (dist > CAMERA_MAX_DIST_M) continue;
      const route = typeof a.route === 'string' ? a.route : null;
      const county = typeof a.county === 'string' ? a.county : null;
      const subdiv = typeof a.subdivision === 'string' ? a.subdivision : null;
      out.push({
        rec: {
          id: `cam-ga-${id}`,
          label: desc ?? name ?? 'GDOT CAMERA',
          lat,
          lon,
          area: county,
          imageUrl,
          source: 'GDOT',
          detail: [route, county, subdiv].filter((x) => x !== null).join(' · ') || null,
          openLabel: null,
        },
        dist,
      });
    }
  }
  return out;
};

export const fetchTfl = async (centre: CameraCentre): Promise<CameraFetchResult> => {
  // Direct full-list fetch (ACAO *); 889 cameras, filtered
  // by distance on the client. No key is needed at this rate.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  let res: Response;
  try {
    res = await fetch('https://api.tfl.gov.uk/Place/Type/JamCam', { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as {
    id?: unknown;
    commonName?: unknown;
    lat?: unknown;
    lon?: unknown;
    additionalProperties?: { key?: unknown; value?: unknown }[];
  }[];
  const out: { rec: CameraRecord; dist: number }[] = [];
  if (Array.isArray(data)) {
    for (const cam of data) {
      const lat = typeof cam?.lat === 'number' ? cam.lat : null;
      const lon = typeof cam?.lon === 'number' ? cam.lon : null;
      const id = typeof cam?.id === 'string' ? cam.id : null;
      const name = typeof cam?.commonName === 'string' ? cam.commonName : null;
      if (lat === null || lon === null || !id || !name) continue;
      const props = Array.isArray(cam?.additionalProperties) ? cam.additionalProperties : [];
      const get = (k: string): string | null => {
        const p = props.find((x) => x?.key === k);
        return p && typeof p.value === 'string' ? p.value : null;
      };
      if (get('available') !== 'true') continue;
      const imageUrl = get('imageUrl');
      if (!imageUrl) continue;
      const dist = haversineM(centre.lat, centre.lon, lat, lon);
      if (dist > CAMERA_MAX_DIST_M) continue;
      const view = get('view');
      out.push({
        rec: {
          id: `cam-tfl-${id}`,
          label: name,
          lat,
          lon,
          area: 'London',
          imageUrl,
          source: 'TFL',
          detail: view !== null ? `VIEW: ${view}` : 'LONDON',
          openLabel: null,
        },
        dist,
      });
    }
  }
  return out;
};

export const fetchFl511 = async (centre: CameraCentre): Promise<CameraFetchResult> => {
  // Direct ArcGIS query (ACAO *) against the FL511 traffic
  // camera layer published from the Florida Division of
  // Emergency Management account.
  const box = {
    minLon: Math.max(-87.7, centre.lon - 0.6),
    minLat: Math.max(24.5, centre.lat - 0.45),
    maxLon: Math.min(-79.9, centre.lon + 0.6),
    maxLat: Math.min(31.0, centre.lat + 0.45),
  };
  const params = new URLSearchParams({
    where: '1=1',
    outFields: 'OBJECTID_1,ID,DESCRIPT,COUNTY,HIGHWAY,DIRECTION,LATITUDE,LONGITUDE,IMAGE',
    outSR: '4326',
    f: 'json',
    returnGeometry: 'true',
    resultRecordCount: '200',
    geometry: `${box.minLon},${box.minLat},${box.maxLon},${box.maxLat}`,
    geometryType: 'esriGeometryEnvelope',
    spatialRel: 'esriSpatialRelIntersects',
    inSR: '4326',
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  let res: Response;
  try {
    res = await fetch(
      `https://services.arcgis.com/3wFbqsFPLeKqOlIK/arcgis/rest/services/FL511_Traffic_Cameras/FeatureServer/0/query?${params.toString()}`,
      { signal: controller.signal },
    );
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { features?: { attributes?: Record<string, unknown>; geometry?: { x?: unknown; y?: unknown } }[] };
  const out: { rec: CameraRecord; dist: number }[] = [];
  if (data && Array.isArray(data.features)) {
    for (const f of data.features) {
      const a = f?.attributes ?? {};
      const lat = typeof a.LATITUDE === 'number' ? a.LATITUDE : typeof f?.geometry?.y === 'number' ? f.geometry.y : null;
      const lon = typeof a.LONGITUDE === 'number' ? a.LONGITUDE : typeof f?.geometry?.x === 'number' ? f.geometry.x : null;
      const id = typeof a.ID === 'string' ? a.ID : null;
      const name = typeof a.DESCRIPT === 'string' && a.DESCRIPT.length > 0 ? a.DESCRIPT : null;
      const imageUrl = typeof a.IMAGE === 'string' && a.IMAGE.length > 0 ? a.IMAGE : null;
      if (lat === null || lon === null || !id || !name || !imageUrl) continue;
      const dist = haversineM(centre.lat, centre.lon, lat, lon);
      if (dist > CAMERA_MAX_DIST_M) continue;
      const highway = typeof a.HIGHWAY === 'string' ? a.HIGHWAY : null;
      const county = typeof a.COUNTY === 'string' ? a.COUNTY : null;
      const dir = typeof a.DIRECTION === 'string' ? a.DIRECTION : null;
      out.push({
        rec: {
          id: `cam-fl-${id}`,
          label: name,
          lat,
          lon,
          area: county,
          imageUrl,
          source: 'FL511',
          detail: [highway, county, dir !== null ? `DIR ${dir}` : null].filter((x) => x !== null).join(' · ') || null,
          openLabel: null,
        },
        dist,
      });
    }
  }
  return out;
};
