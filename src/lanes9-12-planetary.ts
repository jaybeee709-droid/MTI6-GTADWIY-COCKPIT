/* Lane 11 (Dec 27): Microsoft Planetary Computer STAC search
 * consumer. Registry/census rows + a generic stacSearchPlan already
 * exist (discovery-stac-registry, satellite-live-feed-census); this
 * adds the PC-specific consumer: collection allowlist with licence,
 * validated search plan, item parser, and SAS-signing plan. Pure
 * plan+parse, nothing fetches. Search is keyless; asset hrefs need
 * short-lived SAS signing (plan only, signed URLs never stored or
 * logged). Imagery is dated HISTORICAL, never live. Planetary
 * Computer Pro is a separate PAID product — never used here. */
import { stacSearchPlan } from './satellite-live-feed-census';

export const PC_STAC_ROOT = 'https://planetarycomputer.microsoft.com/api/stac/v1';
export const PC_SIGN_ENDPOINT = 'https://planetarycomputer.microsoft.com/api/sas/v1/sign';
export const PC_DOCS = 'https://planetarycomputer.microsoft.com/docs/quickstarts/reading-stac/';
export const PC_MAX_LIMIT = 100; // own cap, well under upstream 1000

export interface PcCollection {
  id: string; label: string; licence: string; attribution: string;
  cadence: string; truth: string;
}
export const PC_COLLECTIONS: PcCollection[] = [
  { id: 'sentinel-2-l2a', label: 'Sentinel-2 L2A surface reflectance',
    licence: 'Copernicus Sentinel data terms (free, attribution)',
    attribution: 'Contains modified Copernicus Sentinel data',
    cadence: 'revisit days, cloud-dependent',
    truth: 'Dated scene, days old at best, never live' },
  { id: 'landsat-c2-l2', label: 'Landsat Collection 2 Level-2',
    licence: 'USGS public domain, acknowledgment requested',
    attribution: 'USGS/NASA Landsat',
    cadence: '16-day revisit per satellite',
    truth: 'Dated scene, never live; complements USGS Landsat STAC' },
  { id: 'sentinel-1-rtc', label: 'Sentinel-1 RTC (radar)',
    licence: 'Copernicus Sentinel data terms (free, attribution)',
    attribution: 'Contains modified Copernicus Sentinel data',
    cadence: 'revisit days',
    truth: 'Dated radar scene, all-weather but not optical, never live' },
  { id: 'cop-dem-glo-30', label: 'Copernicus DEM GLO-30',
    licence: 'Copernicus DEM licence (free with attribution, restrictions apply)',
    attribution: 'Copernicus DEM © ESA / Airbus',
    cadence: 'static product',
    truth: 'Static terrain model, never live terrain' },
  { id: 'naip', label: 'NAIP aerial imagery (USA)',
    licence: 'USDA public domain',
    attribution: 'USDA Farm Service Agency NAIP',
    cadence: 'multi-year cycles per state',
    truth: 'Dated aerial mosaic, years old in places, never live' },
  { id: 'era5-pds', label: 'ERA5 climate reanalysis',
    licence: 'Copernicus Climate Data Store licence (attribution)',
    attribution: 'Copernicus Climate Change Service / ECMWF',
    cadence: 'hourly reanalysis, delayed',
    truth: 'Reanalysis model output, DELAYED, not a live observation' },
];
export const pcCollection = (id: string) => PC_COLLECTIONS.find((c) => c.id === id);

export type Bbox = [number, number, number, number];
export interface PcSearchPlan {
  url: string; method: 'POST'; body: Record<string, unknown>;
  auth: string; collection: PcCollection;
  state: 'PLAN_ONLY_NOT_CONNECTED'; truth: string;
}
export function pcSearchPlan(collectionId: string, bbox: Bbox,
  datetime: string, opts: { limit?: number; maxCloud?: number } = {}):
  PcSearchPlan | { error: string } {
  const col = pcCollection(collectionId);
  if (!col) return { error: `collection ${collectionId} not in allowlist — check its licence first, then add it deliberately` };
  const [w, s, e, n] = bbox;
  if (!bbox.every(Number.isFinite) || w >= e || s >= n
    || Math.abs(w) > 180 || Math.abs(e) > 180 || Math.abs(s) > 90 || Math.abs(n) > 90)
    return { error: 'invalid bbox' };
  if ((e - w) * (n - s) > 100) return { error: 'bbox too large — search a place, no bulk harvest' };
  if (!/^\d{4}-\d{2}-\d{2}(T[\d:.]+Z)?\/(\d{4}-\d{2}-\d{2}(T[\d:.]+Z)?|\.\.)$/.test(datetime)
    && !/^\d{4}-\d{2}-\d{2}/.test(datetime))
    return { error: 'datetime must be an ISO date or start/end interval' };
  const limit = Math.min(Math.max(1, opts.limit ?? 10), PC_MAX_LIMIT);
  const base = stacSearchPlan('planetary-computer', collectionId, bbox, datetime, limit);
  const body: Record<string, unknown> = { ...base.body,
    sortby: [{ field: 'properties.datetime', direction: 'desc' }] };
  if (opts.maxCloud !== undefined) {
    if (!(opts.maxCloud >= 0 && opts.maxCloud <= 100)) return { error: 'maxCloud 0-100' };
    body.query = { 'eo:cloud_cover': { lt: opts.maxCloud } };
  }
  return { url: base.url, method: 'POST', body, auth: base.auth, collection: col,
    state: 'PLAN_ONLY_NOT_CONNECTED',
    truth: `${col.label}: ${col.truth}. Licence: ${col.licence}.` };
}

export interface PcItem {
  id: string; collection: string; datetime: string | null;
  cloudCover: number | null; bbox: Bbox | null;
  assets: { key: string; href: string; type: string | null }[];
  licence: string; attribution: string; truth: string;
}
type Obj = Record<string, unknown>;
const asObj = (v: unknown): Obj => (v && typeof v === 'object' ? v as Obj : {});
/** Parse a STAC ItemCollection. Items outside the allowlist or with
 * no datetime are kept only with truth saying so; asset hrefs stay
 * unsigned here (signing is a separate short-lived step). */
export function parsePcItems(payload: unknown, cap = PC_MAX_LIMIT): PcItem[] {
  const feats = asObj(payload).features;
  if (!Array.isArray(feats)) return [];
  const out: PcItem[] = [];
  for (const f of feats) {
    const feat = asObj(f); const props = asObj(feat.properties);
    const id = typeof feat.id === 'string' ? feat.id : '';
    const collection = typeof feat.collection === 'string' ? feat.collection : '';
    if (!id || !collection) continue;
    const col = pcCollection(collection);
    const assets = Object.entries(asObj(feat.assets)).map(([key, a]) => {
      const asset = asObj(a);
      return { key, href: typeof asset.href === 'string' ? asset.href : '',
        type: typeof asset.type === 'string' ? asset.type : null };
    }).filter((a) => a.href.startsWith('https://'));
    const dt = typeof props.datetime === 'string' ? props.datetime : null;
    out.push({ id, collection, datetime: dt,
      cloudCover: typeof props['eo:cloud_cover'] === 'number' ? props['eo:cloud_cover'] : null,
      bbox: Array.isArray(feat.bbox) && feat.bbox.length === 4 ? feat.bbox as Bbox : null,
      assets,
      licence: col?.licence ?? 'UNVERIFIED — collection not in allowlist, hold before use',
      attribution: col?.attribution ?? 'UNKNOWN',
      truth: dt ? `Dated imagery ${dt}, never live` : 'UNKNOWN datetime — never present as current' });
    if (out.length >= Math.min(cap, PC_MAX_LIMIT)) break;
  }
  return out;
}

/** SAS signing plan for one asset href. Only Azure Blob https hrefs
 * from a search result may be signed; the signed URL (~45 min) is
 * for immediate read-in-place, never stored, logged, or shared. */
export function pcSignPlan(assetHref: string):
  { url: string; method: 'GET'; auth: 'KEYLESS'; truth: string } | { error: string } {
  let u: URL;
  try { u = new URL(assetHref); } catch { return { error: 'not a URL' }; }
  if (u.protocol !== 'https:' || !/\.blob\.core\.windows\.net$/.test(u.hostname))
    return { error: 'only https Azure Blob asset hrefs from PC search results may be signed' };
  if (u.search) return { error: 'href already carries a query/SAS — re-search for a fresh unsigned href, never re-sign or store' };
  return { url: `${PC_SIGN_ENDPOINT}?href=${encodeURIComponent(assetHref)}`,
    method: 'GET', auth: 'KEYLESS',
    truth: 'Short-lived SAS (~45 min) for immediate read; never store/log/share the signed URL' };
}
export function pcProblems(): string[] {
  const v: string[] = []; const ids = new Set<string>();
  for (const c of PC_COLLECTIONS) {
    if (ids.has(c.id)) v.push(`dup:${c.id}`); ids.add(c.id);
    if (!c.licence || !c.attribution || !/never live|not a live|Static/.test(c.truth))
      v.push(`thin:${c.id}`);
  }
  return v;
}
export const PC_CAN_EXECUTE = false as const;
