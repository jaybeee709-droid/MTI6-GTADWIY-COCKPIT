/* World Globe — camera sources, set 2 (split from WorldGlobe.tsx, v262).
 * The generic ArcGIS fetcher, the state ArcGIS/proxy/CARS fetchers, and the
 * fetchFor dispatcher (one branch per CAMERA_SOURCES id). Each fetcher takes
 * the map centre as its first parameter; fetchFor(s, centre) picks by id. */
import { fetchCaltrans, fetchFl511, fetchGdot, fetchNycdot, fetchTfl, fetchWindy } from './WorldGlobe-camera-sources-1';
import { CAMERA_MAX_DIST_M, type CameraSource } from './WorldGlobe-camera-data';
import { haversineM, type CameraCentre, type CameraFetchResult, type CameraRecord } from './WorldGlobe-data';

// v236 — one generic direct ArcGIS fetcher for the state
// camera services that send ACAO *. Each source is a thin
// config: the service URL, a where clause, the fields, its
// bbox, and a mapper from (attributes, geometry) to a
// CameraRecord (null = skip this feature).
const str = (v: unknown): string | null => (typeof v === 'string' && v.length > 0 ? v : null);

export const fetchArcGis = async (
  centre: CameraCentre,
  base: string,
  where: string,
  outFields: string,
  bbox: [number, number, number, number],
  map: (a: Record<string, unknown>, lon: number | null, lat: number | null) => CameraRecord | null,
): Promise<CameraFetchResult> => {
  const box = {
    minLon: Math.max(bbox[0], centre.lon - 0.6),
    minLat: Math.max(bbox[1], centre.lat - 0.45),
    maxLon: Math.min(bbox[2], centre.lon + 0.6),
    maxLat: Math.min(bbox[3], centre.lat + 0.45),
  };
  const params = new URLSearchParams({
    where,
    outFields,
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
    res = await fetch(`${base}?${params.toString()}`, { signal: controller.signal });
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
      const rec = map(a, lon, lat);
      if (!rec) continue;
      const dist = haversineM(centre.lat, centre.lon, rec.lat, rec.lon);
      if (dist > CAMERA_MAX_DIST_M) continue;
      out.push({ rec, dist });
    }
  }
  return out;
};

// v237 — shared proxy-camera reader for the two new
// proxy actions (Louisiana + Utah). The proxy returns
// { cameras: [{ id, name, lat, lon, area, imageUrl }] }.
export const fetchProxyCameras = async (
  centre: CameraCentre,
  action: string,
  payload: Record<string, number>,
  prefix: string,
  source: CameraRecord['source'],
  area: string,
  detail: string | null,
): Promise<CameraFetchResult> => {
  const res = await fetch('/api/mti6', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, payload }),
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
      const id = typeof c.id === 'string' || typeof c.id === 'number' ? String(c.id) : null;
      const name = typeof c.name === 'string' ? c.name : null;
      const imageUrl = typeof c.imageUrl === 'string' ? c.imageUrl : null;
      if (lat === null || lon === null || !id || !name || !imageUrl) continue;
      const dist = haversineM(centre.lat, centre.lon, lat, lon);
      if (dist > CAMERA_MAX_DIST_M) continue;
      out.push({
        rec: { id: `${prefix}-${id}`, label: name, lat, lon, area, imageUrl, source, detail, openLabel: null },
        dist,
      });
    }
  }
  return out;
};

// v237 — Castle Rock CARS platform (keyless JSON, server-side
// bounds filter). One fetcher, five states. The static preview
// URL (public.carsprogram.org) is a JPEG; the HLS url field
// is the live video and is NOT used inline.
export const fetchCars = async (
  centre: CameraCentre,
  base: string,
  prefix: string,
  source: CameraRecord['source'],
  area: string,
  bbox: [number, number, number, number],
): Promise<CameraFetchResult> => {
  const box = {
    minLon: Math.max(bbox[0], centre.lon - 0.6),
    minLat: Math.max(bbox[1], centre.lat - 0.45),
    maxLon: Math.min(bbox[2], centre.lon + 0.6),
    maxLat: Math.min(bbox[3], centre.lat + 0.45),
  };
  const params = new URLSearchParams({
    publicOnly: 'true',
    bounds: `[${box.minLon},${box.minLat},${box.maxLon},${box.maxLat}]`,
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  let res: Response;
  try {
    res = await fetch(`${base}?${params.toString()}`, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as unknown;
  const out: { rec: CameraRecord; dist: number }[] = [];
  if (Array.isArray(data)) {
    for (const raw of data) {
      if (!raw || typeof raw !== 'object') continue;
      const c = raw as Record<string, unknown>;
      if (c.public !== true) continue;
      const id = typeof c.id === 'number' ? c.id : null;
      const name = typeof c.name === 'string' ? c.name : null;
      const loc = c.location && typeof c.location === 'object' ? (c.location as Record<string, unknown>) : null;
      const lat = loc && typeof loc.latitude === 'number' ? loc.latitude : null;
      const lon = loc && typeof loc.longitude === 'number' ? loc.longitude : null;
      const views = Array.isArray(c.views) ? c.views : [];
      const first = views.length > 0 && views[0] && typeof views[0] === 'object' ? (views[0] as Record<string, unknown>) : null;
      const imageUrl = first && typeof first.videoPreviewUrl === 'string' ? first.videoPreviewUrl : null;
      if (id === null || !name || lat === null || lon === null || !imageUrl) continue;
      const dist = haversineM(centre.lat, centre.lon, lat, lon);
      if (dist > CAMERA_MAX_DIST_M) continue;
      const route = loc && typeof loc.routeId === 'string' ? loc.routeId : null;
      const city = loc && typeof loc.cityReference === 'string' ? loc.cityReference : null;
      out.push({
        rec: {
          id: `${prefix}-${id}`,
          label: name,
          lat,
          lon,
          area,
          imageUrl,
          source,
          detail: [route, city].filter((x) => x !== null).join(' · ') || null,
          openLabel: null,
        },
        dist,
      });
    }
  }
  return out;
};

export const fetchKytc = async (centre: CameraCentre) =>
  fetchArcGis(centre,
    'https://services2.arcgis.com/CcI36Pduqd0OR4W9/arcgis/rest/services/trafficCamerasCur_Prd/FeatureServer/0/query',
    '1=1',
    'OBJECTID,id,name,description,direction,snapshot,latitude,longitude,highway,county',
    [-89.6, 36.5, -81.9, 39.2],
    (a, lon, lat) => {
      const id = typeof a.OBJECTID === 'number' ? a.OBJECTID : null;
      const imageUrl = str(a.snapshot);
      const label = str(a.description) ?? str(a.name);
      const la = lat ?? (typeof a.latitude === 'number' ? a.latitude : null);
      const lo = lon ?? (typeof a.longitude === 'number' ? a.longitude : null);
      if (id === null || !imageUrl || !label || la === null || lo === null) return null;
      return { id: `cam-ky-${id}`, label, lat: la, lon: lo, area: str(a.county), imageUrl, source: 'KYTC', detail: [str(a.highway), str(a.county), str(a.direction)].filter((x) => x !== null).join(' · ') || null, openLabel: null };
    },
  );

export const fetchOrtTrip = async (centre: CameraCentre) =>
  fetchArcGis(centre,
    'https://services.arcgis.com/uUvqNMGPm7axC2dD/arcgis/rest/services/TripCheck_Cameras/FeatureServer/0/query',
    '1=1',
    'ObjectId,attributes_title,attributes_route,attributes_filename,attributes_latitude,attributes_longitude,attributes_cameraId',
    [-124.6, 41.9, -116.5, 46.3],
    (a, lon, lat) => {
      const id = typeof a.ObjectId === 'number' ? a.ObjectId : null;
      const raw = str(a.attributes_filename);
      const imageUrl = raw !== null ? encodeURI(raw) : null;
      const label = str(a.attributes_title);
      const la = typeof a.attributes_latitude === 'number' ? a.attributes_latitude : lat;
      const lo = typeof a.attributes_longitude === 'number' ? a.attributes_longitude : lon;
      if (id === null || !imageUrl || !label || la === null || lo === null) return null;
      return { id: `cam-or-${id}`, label, lat: la, lon: lo, area: 'Oregon', imageUrl, source: 'OR-TRIPCHECK', detail: str(a.attributes_route), openLabel: null };
    },
  );

export const fetchIadot = async (centre: CameraCentre) =>
  fetchArcGis(centre,
    'https://services.arcgis.com/8lRhdTsQyJpO52F1/arcgis/rest/services/Traffic_Cameras_View/FeatureServer/0/query',
    '1=1',
    'FID,device_id,Desc_,Route,ImageURL,latitude,longitude',
    [-96.7, 40.4, -90.1, 43.5],
    (a, lon, lat) => {
      const id = typeof a.FID === 'number' ? a.FID : null;
      const imageUrl = str(a.ImageURL);
      const label = str(a.Desc_);
      const la = typeof a.latitude === 'number' ? a.latitude : lat;
      const lo = typeof a.longitude === 'number' ? a.longitude : lon;
      if (id === null || !imageUrl || !label || la === null || lo === null) return null;
      return { id: `cam-ia-${id}`, label, lat: la, lon: lo, area: 'Iowa', imageUrl, source: 'IADOT', detail: str(a.Route), openLabel: null };
    },
  );

export const fetchIdot = async (centre: CameraCentre) =>
  fetchArcGis(centre,
    'https://services2.arcgis.com/aIrBD8yn1TDTEXoz/arcgis/rest/services/TrafficCamerasTM_Public/FeatureServer/0/query',
    '1=1',
    'OBJECTID,ImgPath,CameraLocation,CameraDirection,y,x,SnapShot',
    [-91.5, 36.9, -87.5, 42.5],
    (a, lon, lat) => {
      const id = typeof a.OBJECTID === 'number' ? a.OBJECTID : null;
      const imageUrl = str(a.SnapShot);
      const label = str(a.CameraLocation);
      const la = typeof a.y === 'number' ? a.y : lat;
      const lo = typeof a.x === 'number' ? a.x : lon;
      if (id === null || !imageUrl || !label || la === null || lo === null) return null;
      const dir = str(a.CameraDirection);
      return { id: `cam-il-${id}`, label, lat: la, lon: lo, area: 'Illinois', imageUrl, source: 'IDOT', detail: dir !== null ? `DIR ${dir}` : null, openLabel: null };
    },
  );

export const fetchWsdotArc = async (centre: CameraCentre) =>
  fetchArcGis(centre,
    'https://services3.arcgis.com/NJJAMXTzj98caILi/arcgis/rest/services/WashdotTrafficCams/FeatureServer/0/query',
    '1=1',
    'OBJECTID,RawHTMLCode,Hyperlink,TextDescription,Name',
    [-124.8, 45.5, -116.9, 49.1],
    (a, lon, lat) => {
      const id = typeof a.OBJECTID === 'number' ? a.OBJECTID : null;
      const imageUrl = str(a.Hyperlink);
      const label = str(a.TextDescription) ?? str(a.Name);
      if (id === null || !imageUrl || !label || lat === null || lon === null) return null;
      return { id: `cam-wa-${id}`, label, lat, lon, area: 'Washington', imageUrl, source: 'WSDOT-ARC', detail: null, openLabel: null };
    },
  );

export const fetchModot = async (centre: CameraCentre) =>
  fetchArcGis(centre,
    'https://services2.arcgis.com/jWXb6JPWtBjOCalT/arcgis/rest/services/MODOT_Traffic_Cameras/FeatureServer/1/query',
    '1=1',
    'OBJECTID,CAM_ID__,DESCRIPTION,X,Y,URL1,URL2,STREAM_ERROR',
    [-95.8, 35.9, -89.1, 40.6],
    (a, lon, lat) => {
      const id = typeof a.OBJECTID === 'number' ? a.OBJECTID : null;
      const imageUrl = str(a.URL2);
      const label = str(a.DESCRIPTION);
      const la = typeof a.Y === 'number' ? a.Y : lat;
      const lo = typeof a.X === 'number' ? a.X : lon;
      if (id === null || !imageUrl || imageUrl === '<Null>' || a.STREAM_ERROR !== 'N' || !label || la === null || lo === null) return null;
      return { id: `cam-mo-${id}`, label, lat: la, lon: lo, area: 'Missouri', imageUrl, source: 'MODOT', detail: 'VIDEO · MODOT', openLabel: 'OPEN VIDEO' };
    },
  );

export const fetchMdChart = async (centre: CameraCentre): Promise<CameraFetchResult> => {
  // Maryland CHART sends no CORS header, so it goes through
  // the proxy (cameras.maryland). It serves VIDEO, not
  // stills — the snapshot block shows a link.
  const box = {
    minLon: Math.max(-79.5, centre.lon - 0.6),
    minLat: Math.max(37.9, centre.lat - 0.45),
    maxLon: Math.min(-75.0, centre.lon + 0.6),
    maxLat: Math.min(39.8, centre.lat + 0.45),
  };
  const res = await fetch('/api/mti6', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'cameras.maryland', payload: box }),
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
      out.push({
        rec: {
          id: `cam-md-${id}`,
          label: name,
          lat,
          lon,
          area: 'Maryland',
          imageUrl,
          source: 'MD-CHART',
          detail: 'VIDEO · MARYLAND CHART',
          openLabel: 'OPEN VIDEO',
        },
        dist,
      });
    }
  }
  return out;
};

export const fetchAtd = async (centre: CameraCentre) =>
  fetchArcGis(centre,
    'https://services.arcgis.com/0L95CJ0VTaxqcmED/arcgis/rest/services/TRANSPORTATION_traffic_cameras/FeatureServer/0/query',
    "CAMERA_STATUS = 'TURNED_ON'",
    'OBJECTID,LOCATION_NAME,CAMERA_STATUS,SCREENSHOT_ADDRESS',
    [-98.0, 30.1, -97.6, 30.5],
    (a, lon, lat) => {
      const id = typeof a.OBJECTID === 'number' ? a.OBJECTID : null;
      const imageUrl = str(a.SCREENSHOT_ADDRESS);
      const label = str(a.LOCATION_NAME);
      if (id === null || !imageUrl || !label || lat === null || lon === null) return null;
      return { id: `cam-atx-${id}`, label, lat, lon, area: 'Austin, TX', imageUrl, source: 'ATD', detail: 'AUSTIN', openLabel: null };
    },
  );

export const fetchMctx = async (centre: CameraCentre) =>
  fetchArcGis(centre,
    'https://services1.arcgis.com/PRoAPGnMSUqvTrzq/arcgis/rest/services/MCTX_Live_Cameras/FeatureServer/0/query',
    'FEEDURL IS NOT NULL',
    'OBJECTID,SITENAME,FEEDURL,FACING',
    [-95.8, 30.0, -95.2, 30.5],
    (a, lon, lat) => {
      const id = typeof a.OBJECTID === 'number' ? a.OBJECTID : null;
      const imageUrl = str(a.FEEDURL);
      const label = str(a.SITENAME);
      if (id === null || !imageUrl || !label || lat === null || lon === null) return null;
      const facing = str(a.FACING);
      return { id: `cam-mctx-${id}`, label, lat, lon, area: 'Montgomery Co, TX', imageUrl, source: 'MCTX', detail: facing !== null ? `FACING ${facing}` : 'MONTGOMERY CO, TX', openLabel: 'OPEN CAMERA FEED' };
    },
  );

export const fetchMto = async (centre: CameraCentre) =>
  fetchArcGis(centre,
    'https://services.arcgis.com/6iGx1Dq91oKtcE7x/arcgis/rest/services/MTO_Cameras/FeatureServer/0/query',
    "Status = 'Enabled'",
    'OBJECTID,Id,Name,Url,Status,Description,RoadwayName,CityName',
    [-95.2, 41.7, -74.3, 56.9],
    (a, lon, lat) => {
      const id = typeof a.OBJECTID === 'number' ? a.OBJECTID : null;
      const imageUrl = str(a.Url);
      const label = str(a.Name) ?? str(a.Description);
      if (id === null || !imageUrl || !label || lat === null || lon === null) return null;
      return { id: `cam-on-${id}`, label, lat, lon, area: 'Ontario', imageUrl, source: 'MTO', detail: [str(a.RoadwayName), str(a.CityName)].filter((x) => x !== null).join(' · ') || null, openLabel: null };
    },
  );

export const fetchNzta = async (centre: CameraCentre) =>
  fetchArcGis(centre,
    'https://services.arcgis.com/XTtANUDT8Va4DLwI/arcgis/rest/services/LiveCamerasNZTA_Public_View/FeatureServer/0/query',
    "offline = 'false'",
    'ObjectId,id,name,direction,description,imageurl,region,lat,lon',
    [166.0, -47.5, 178.6, -34.4],
    (a, lon, lat) => {
      const id = typeof a.ObjectId === 'number' ? a.ObjectId : null;
      const imageUrl = str(a.imageurl);
      const label = str(a.name);
      const la = typeof a.lat === 'number' ? a.lat : lat;
      const lo = typeof a.lon === 'number' ? a.lon : lon;
      if (id === null || !imageUrl || !label || la === null || lo === null) return null;
      return { id: `cam-nz-${id}`, label, lat: la, lon: lo, area: 'New Zealand', imageUrl, source: 'NZTA', detail: [str(a.direction), str(a.region)].filter((x) => x !== null).join(' · ') || null, openLabel: null };
    },
  );

// v237 — Texas statewide (TxDOT). The service's url field
// is a Windy CDN image — but the attributes' latitude and
// longitude are SWAPPED, so only geometry x/y are used.
export const fetchTxdot = async (centre: CameraCentre) =>
  fetchArcGis(centre,
    'https://services7.arcgis.com/bF49JeI2xZRhCsD9/arcgis/rest/services/TxDoT_Cameras/FeatureServer/0/query',
    "url <> '' AND status = 'Active'",
    'OBJECTID,Camera_ID,Equipment_Name,url,roadway,status,city,county',
    [-106.6, 25.8, -93.5, 36.6],
    (a, lon, lat) => {
      const id = typeof a.OBJECTID === 'number' ? a.OBJECTID : null;
      const imageUrl = str(a.url);
      const label = str(a.Equipment_Name) ?? str(a.roadway);
      if (id === null || !imageUrl || !label || lat === null || lon === null) return null;
      return { id: `cam-tx-${id}`, label, lat, lon, area: str(a.county) ?? 'Texas', imageUrl, source: 'TXDOT', detail: [str(a.city), str(a.county)].filter((x) => x !== null).join(' · ') || 'TEXAS STATEWIDE', openLabel: null };
    },
  );

// v237 — Colorado (CDOT). Still images only; the image
// URLs are plain HTTP, so they open in a new tab.
export const fetchCdot = async (centre: CameraCentre) =>
  fetchArcGis(centre,
    'https://services.arcgis.com/DO4gTjwJVIJ7O9Ca/arcgis/rest/services/CDOT_Traffic_Cameras_V2/FeatureServer/0/query',
    "CameraType = 'Still'",
    'CameraViewId,CameraId,CameraName,CameraType,URL_Cam,RoadName,Direction,Latitude,Longitude',
    [-109.1, 36.9, -102.0, 41.0],
    (a, lon, lat) => {
      const id = typeof a.CameraViewId === 'number' ? a.CameraViewId : null;
      const imageUrl = str(a.URL_Cam);
      const label = str(a.CameraName);
      const la = typeof a.Latitude === 'number' ? a.Latitude : lat;
      const lo = typeof a.Longitude === 'number' ? a.Longitude : lon;
      if (id === null || !imageUrl || !label || la === null || lo === null) return null;
      return { id: `cam-co-${id}`, label, lat: la, lon: lo, area: 'Colorado', imageUrl, source: 'CDOT', detail: [str(a.RoadName), str(a.Direction)].filter((x) => x !== null).join(' · ') || null, openLabel: null };
    },
  );

// v237 — Hawaii (a second, public service — the first
// Honolulu service needs an ArcGIS token and is not used).
// Snapshots are plain HTTP Akamai images: new-tab links.
export const fetchHidot = async (centre: CameraCentre) =>
  fetchArcGis(centre,
    'https://services.arcgis.com/6I1ysurtNWNxkuwd/arcgis/rest/services/HawaiiTrafficCameras/FeatureServer/0/query',
    '1=1',
    'OBJECTID,URL,Camera_Description,camerastill',
    [-160.3, 18.9, -154.8, 22.3],
    (a, lon, lat) => {
      const id = typeof a.OBJECTID === 'number' ? a.OBJECTID : null;
      const imageUrl = str(a.URL);
      const label = str(a.Camera_Description);
      if (id === null || !imageUrl || !label || lat === null || lon === null) return null;
      return { id: `cam-hi-${id}`, label, lat, lon, area: 'Hawaii', imageUrl, source: 'HI-DOT', detail: 'HAWAII', openLabel: null };
    },
  );

// v237 — Louisiana 511 (Baton Rouge + St. George, merged
// server-side by cameras.louisiana). The image URL is the
// 511LA Cctv page URL — an image, like Ontario's.
export const fetchLa511 = async (centre: CameraCentre) => {
  const box = {
    minLon: Math.max(-91.4, centre.lon - 0.6),
    minLat: Math.max(30.2, centre.lat - 0.45),
    maxLon: Math.min(-90.8, centre.lon + 0.6),
    maxLat: Math.min(30.7, centre.lat + 0.45),
  };
  return fetchProxyCameras(centre,'cameras.louisiana', box, 'cam-la', 'LA-511', 'Louisiana', 'BATON ROUGE + ST. GEORGE');
};

// v237 — Utah UDOT (IBI, via proxy cameras.utah). The
// listing returns a fixed set of 10 featured cameras — the
// card says so honestly; the full statewide list needs the
// free UDOT developer key.
export const fetchUtibi = async (centre: CameraCentre) =>
  fetchProxyCameras(centre,'cameras.utah', {}, 'cam-ut', 'UT-IBI', 'Utah', 'FEATURED — 10 CAMERAS ONLY');

export const fetchCarsMn = async (centre: CameraCentre) => fetchCars(centre,'https://mntg.carsprogram.org/cameras_v1/api/cameras', 'cam-mn', 'CARS-MN', 'Minnesota', [-97.3, 43.4, -89.4, 49.1]);

export const fetchCarsIn = async (centre: CameraCentre) => fetchCars(centre,'https://intg.carsprogram.org/cameras_v1/api/cameras', 'cam-in', 'CARS-IN', 'Indiana', [-88.1, 37.7, -84.8, 41.8]);

export const fetchCarsKs = async (centre: CameraCentre) => fetchCars(centre,'https://kstg.carsprogram.org/cameras_v1/api/cameras', 'cam-ks', 'CARS-KS', 'Kansas', [-102.1, 36.9, -94.6, 40.0]);

export const fetchCarsMa = async (centre: CameraCentre) => fetchCars(centre,'https://matg.carsprogram.org/cameras_v1/api/cameras', 'cam-ma', 'CARS-MA', 'Massachusetts', [-73.5, 41.2, -69.9, 42.9]);

export const fetchCarsNe = async (centre: CameraCentre) => fetchCars(centre,'https://netg.carsprogram.org/cameras_v1/api/cameras', 'cam-ne', 'CARS-NE', 'Nebraska', [-104.1, 39.9, -95.3, 43.0]);

export const fetchToronto = async (centre: CameraCentre) =>
  fetchArcGis(centre,
    'https://gis.toronto.ca/arcgis/rest/services/cot_geospatial2/FeatureServer/3/query',
    '1=1', 'REC_ID,MAINROAD,CROSSROAD,IMAGEURL,LATITUDE,LONGITUDE',
    [-79.7, 43.5, -79.1, 43.9],
    (a, lon, lat) => {
      const imageUrl = str(a.IMAGEURL);
      const la = typeof a.LATITUDE === 'number' ? a.LATITUDE : lat;
      const lo = typeof a.LONGITUDE === 'number' ? a.LONGITUDE : lon;
      if (!imageUrl || la === null || lo === null) return null;
      const main = str(a.MAINROAD); const cross = str(a.CROSSROAD);
      return { id: `cam-toronto-${String(a.REC_ID ?? `${la}-${lo}`)}`,
        label: [main, cross].filter(Boolean).join(' / ') || 'TORONTO CAMERA',
        lat: la, lon: lo, area: 'Toronto', imageUrl, source: 'TORONTO',
        detail: 'City of Toronto open data — still', openLabel: null };
    });

export const fetchFor = (s: CameraSource, centre: CameraCentre): Promise<CameraFetchResult> => {
  switch (s.id) {
    case 'nycdot': return fetchNycdot(centre);
    case 'windy': return fetchWindy(centre);
    case 'caltrans': return fetchCaltrans(centre);
    case 'gdot': return fetchGdot(centre);
    case 'tfl': return fetchTfl(centre);
    case 'fl511': return fetchFl511(centre);
    case 'kytc': return fetchKytc(centre);
    case 'ortrip': return fetchOrtTrip(centre);
    case 'iadot': return fetchIadot(centre);
    case 'idot': return fetchIdot(centre);
    case 'wsdotarc': return fetchWsdotArc(centre);
    case 'modot': return fetchModot(centre);
    case 'mdchart': return fetchMdChart(centre);
    case 'atd': return fetchAtd(centre);
    case 'mctx': return fetchMctx(centre);
    case 'mto': return fetchMto(centre);
    case 'nzta': return fetchNzta(centre);
    case 'txdot': return fetchTxdot(centre);
    case 'cdot': return fetchCdot(centre);
    case 'hidot': return fetchHidot(centre);
    case 'la511': return fetchLa511(centre);
    case 'utibi': return fetchUtibi(centre);
    case 'carsmn': return fetchCarsMn(centre);
    case 'carsin': return fetchCarsIn(centre);
    case 'carsks': return fetchCarsKs(centre);
    case 'carsma': return fetchCarsMa(centre);
    case 'carsne': return fetchCarsNe(centre);
    case 'toronto': return fetchToronto(centre);
  }
};
