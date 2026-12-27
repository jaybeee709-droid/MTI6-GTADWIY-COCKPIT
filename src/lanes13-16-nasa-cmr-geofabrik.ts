/* Lane 14 — NASA CMR + Geofabrik discovery consumers
 * (Dec 27, 2026).
 *
 * Existing state audited at 6e831e7: the discovery registry
 * already lists 'NASA Earthdata / CMR' and 'Geofabrik' as
 * NOT_CONNECTED catalogs, STAC_22 lists the NASA CMR STAC
 * index/root, and the 760 seed already contains 'Geofabrik',
 * 'NASA Earthdata' and 'NASA Earthdata Search'. This lane adds
 * the missing CONSUMERS: pure parsers + bounded request plans
 * for CMR collection/granule search JSON and the Geofabrik
 * index-v1.json region index. Collections, granules and
 * regions are complements/discovery units, NOT new providers,
 * so they never inflate the 760 -> 2,100 count.
 *
 * Evidence (checked Dec 27 via public docs): CMR search at
 * cmr.earthdata.nasa.gov/search (collections/granules,
 * .json/.umm_json) is public metadata search with no key;
 * downloading granule files requires a free Earthdata Login
 * and some collections carry a EULA/restriction, so download
 * licence/access stays per-collection UNKNOWN_TRIAGE unless
 * the record itself evidences it. NASA-led data is CC0 unless
 * marked restricted — a catalog default, not per-collection
 * proof. Geofabrik publishes daily OSM extracts plus a
 * machine-readable GeoJSON index (index-v1.json /
 * index-v1-nogeom.json: id, parent, name, iso codes, urls);
 * public files need no login and carry no contributor
 * user/uid/changeset fields; the full-metadata internal
 * server needs an OSM login and is excluded here. OSM data
 * licence is ODbL 1.0 with attribution/share-alike.
 */
import { PLAN_GUARD, type FetchPlan } from './lanes13-16-triage-core.ts';

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj =>
  (v && typeof v === 'object' && !Array.isArray(v) ? v as Obj : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown): string | null =>
  (typeof v === 'string' && v.trim() ? v.trim() : null);

/* ---------------- NASA CMR ---------------- */

export interface CmrRecord {
  conceptId: string;
  kind: 'COLLECTION' | 'GRANULE';
  shortName: string | null;
  version: string | null;
  title: string | null;
  provider: string | null;
  timeStart: string | null;
  timeEnd: string | null;
  downloadLinks: string[];
  browseLinks: string[];
  cloudHosted: boolean | null;
  /** Search/discovery is keyless; download is a separate gate. */
  searchAccess: 'KEYLESS_VERIFIED';
  downloadAccess: 'FREE_ACCOUNT_LOGIN' | 'UNKNOWN_TRIAGE';
  licence: 'CC0_CATALOG_DEFAULT_NOT_PER_COLLECTION' | 'UNKNOWN_TRIAGE';
  freshness: 'HISTORICAL';
  status: 'NOT_CONNECTED';
  execution: 'DISABLED';
}

export interface CmrParseResult {
  records: CmrRecord[];
  /** CMR-Hits header value when caller supplies it; else UNKNOWN. */
  totalHits: number | 'UNKNOWN';
  counts: {
    total: number; collections: number; granules: number;
    withDownloadLink: number; withoutDownloadLink: number;
    downloadLogin: number; downloadUnknownTriage: number;
    duplicates: number; rejected: number;
  };
  problems: string[];
}

export interface CmrSearchPlanInput {
  kind: 'collections' | 'granules';
  keyword?: string;
  shortName?: string;
  provider?: string;
  platform?: string;
  instrument?: string;
  temporal?: string;
  boundingBox?: string;
  pageSize?: number;
}

/** Bounded CMR search URL plan. Builds a string; calls nothing. */
export function cmrSearchPlan(input: CmrSearchPlanInput): FetchPlan {
  const q = new URLSearchParams();
  if (input.keyword) q.set('keyword', input.keyword);
  if (input.shortName) q.set('short_name', input.shortName);
  if (input.provider) q.set('provider', input.provider);
  if (input.platform) q.set('platform', input.platform);
  if (input.instrument) q.set('instrument', input.instrument);
  if (input.temporal) q.set('temporal', input.temporal);
  if (input.boundingBox) q.set('bounding_box', input.boundingBox);
  const pageSize = Math.min(Math.max(input.pageSize ?? 20, 1), 100);
  q.set('page_size', String(pageSize));
  return {
    lane: 14,
    purpose: `CMR ${input.kind} metadata discovery (search only, no granule download)`,
    method: 'GET',
    url: `https://cmr.earthdata.nasa.gov/search/${input.kind}.json?${q.toString()}`,
    auth: 'KEYLESS', envVarName: null,
    licence: 'Search metadata public; NASA-led data CC0 unless restricted, per-collection check before download/use',
    quota: 'UNKNOWN', status: 'NOT_CONNECTED', executed: false,
    guard: `${PLAN_GUARD} Granule download needs free Earthdata Login (owner step, not done here); dated imagery is HISTORICAL, never live.`,
  };
}

/** Parse a CMR .json search response (feed.entry[]) supplied by caller. */
export function parseCmrSearch(
  doc: unknown, kind: 'COLLECTION' | 'GRANULE',
  cmrHitsHeader?: string | number | null,
): CmrParseResult {
  const entries = arr(obj(obj(doc).feed).entry);
  const records: CmrRecord[] = [];
  const problems: string[] = [];
  const seen = new Set<string>();
  let duplicates = 0; let rejected = 0;
  for (const raw of entries) {
    const e = obj(raw);
    const conceptId = str(e.id) ?? '';
    if (!conceptId) { rejected++; problems.push('CMR entry without id rejected'); continue; }
    if (seen.has(conceptId)) { duplicates++; continue; }
    seen.add(conceptId);
    const links = arr(e.links).map(obj);
    const downloadLinks = links
      .filter((l) => /data#|download/i.test(str(l.rel) ?? '') && str(l.href))
      .map((l) => str(l.href)!);
    const browseLinks = links
      .filter((l) => /browse/i.test(str(l.rel) ?? '') && str(l.href))
      .map((l) => str(l.href)!);
    const restricted = /restricted|eula/i.test(
      `${str(e.access_constraint) ?? ''} ${str(e.license) ?? ''}`);
    records.push({
      conceptId, kind,
      shortName: str(e.short_name), version: str(e.version_id),
      title: str(e.title) ?? str(e.dataset_id),
      provider: str(e.data_center) ?? str(e.provider),
      timeStart: str(e.time_start), timeEnd: str(e.time_end),
      downloadLinks, browseLinks,
      cloudHosted: typeof e.cloud_hosted === 'boolean' ? e.cloud_hosted : null,
      searchAccess: 'KEYLESS_VERIFIED',
      downloadAccess: restricted ? 'UNKNOWN_TRIAGE' : 'FREE_ACCOUNT_LOGIN',
      licence: restricted
        ? 'UNKNOWN_TRIAGE' : 'CC0_CATALOG_DEFAULT_NOT_PER_COLLECTION',
      freshness: 'HISTORICAL', status: 'NOT_CONNECTED',
      execution: 'DISABLED',
    });
  }
  const hits = cmrHitsHeader == null ? NaN : Number(cmrHitsHeader);
  return {
    records,
    totalHits: Number.isFinite(hits) && hits >= 0 ? hits : 'UNKNOWN',
    counts: {
      total: records.length + duplicates + rejected,
      collections: records.filter((r) => r.kind === 'COLLECTION').length,
      granules: records.filter((r) => r.kind === 'GRANULE').length,
      withDownloadLink: records.filter((r) => r.downloadLinks.length > 0).length,
      withoutDownloadLink: records.filter((r) => r.downloadLinks.length === 0).length,
      downloadLogin: records.filter((r) => r.downloadAccess === 'FREE_ACCOUNT_LOGIN').length,
      downloadUnknownTriage: records.filter((r) => r.downloadAccess === 'UNKNOWN_TRIAGE').length,
      duplicates, rejected,
    },
    problems,
  };
}

/* ---------------- Geofabrik ---------------- */

export interface GeofabrikRegion {
  id: string;
  parentId: string | null;
  name: string;
  iso3166Alpha2: string[];
  formats: string[];
  pbfUrl: string | null;
  licence: 'ODbL_1_0_ATTRIBUTION_SHARE_ALIKE';
  access: 'FREE_DOWNLOAD_VERIFIED';
  freshness: 'DELAYED_DAILY';
  /** Extract size is not in the index; never invented. */
  sizeBytes: 'UNKNOWN';
  status: 'NOT_CONNECTED';
  execution: 'DISABLED';
}

export interface GeofabrikParseResult {
  regions: GeofabrikRegion[];
  counts: {
    total: number; roots: number; withParent: number;
    withPbf: number; withoutPbf: number;
    duplicates: number; rejected: number; orphanParents: number;
  };
  problems: string[];
}

/** Parse Geofabrik index-v1(-nogeom).json supplied by caller. */
export function parseGeofabrikIndex(doc: unknown): GeofabrikParseResult {
  const features = arr(obj(doc).features);
  const regions: GeofabrikRegion[] = [];
  const problems: string[] = [];
  const seen = new Set<string>();
  let duplicates = 0; let rejected = 0;
  for (const raw of features) {
    const p = obj(obj(raw).properties);
    const id = str(p.id) ?? '';
    const name = str(p.name) ?? '';
    if (!id || !name) { rejected++; problems.push('Geofabrik feature without id/name rejected'); continue; }
    if (seen.has(id)) { duplicates++; continue; }
    seen.add(id);
    const urls = obj(p.urls);
    // Internal full-metadata URLs need an OSM login: excluded.
    const formats = Object.keys(urls)
      .filter((k) => !/internal/i.test(k) && str(urls[k]));
    regions.push({
      id, parentId: str(p.parent), name,
      iso3166Alpha2: arr(p['iso3166-1:alpha2'])
        .map(str).filter((x): x is string => !!x),
      formats, pbfUrl: str(urls.pbf),
      licence: 'ODbL_1_0_ATTRIBUTION_SHARE_ALIKE',
      access: 'FREE_DOWNLOAD_VERIFIED', freshness: 'DELAYED_DAILY',
      sizeBytes: 'UNKNOWN', status: 'NOT_CONNECTED',
      execution: 'DISABLED',
    });
  }
  const ids = new Set(regions.map((r) => r.id));
  const orphanParents = regions
    .filter((r) => r.parentId && !ids.has(r.parentId)).length;
  return {
    regions,
    counts: {
      total: regions.length + duplicates + rejected,
      roots: regions.filter((r) => !r.parentId).length,
      withParent: regions.filter((r) => !!r.parentId).length,
      withPbf: regions.filter((r) => !!r.pbfUrl).length,
      withoutPbf: regions.filter((r) => !r.pbfUrl).length,
      duplicates, rejected, orphanParents,
    },
    problems,
  };
}

/** Parent chain for a region, smallest first; stops on cycle/gap. */
export function geofabrikParentChain(
  result: GeofabrikParseResult, regionId: string,
): string[] {
  const byId = new Map(result.regions.map((r) => [r.id, r]));
  const chain: string[] = [];
  let cur = byId.get(regionId);
  while (cur && !chain.includes(cur.id)) {
    chain.push(cur.id);
    cur = cur.parentId ? byId.get(cur.parentId) : undefined;
  }
  return chain;
}

export const GEOFABRIK_PLANS: FetchPlan[] = [
  {
    lane: 14, purpose: 'Geofabrik region index without geometries (discovery only)',
    method: 'GET', url: 'https://download.geofabrik.de/index-v1-nogeom.json',
    auth: 'KEYLESS', envVarName: null,
    licence: 'OSM data ODbL 1.0, attribution + share-alike; public extracts carry no contributor user/uid/changeset',
    quota: 'UNKNOWN', status: 'NOT_CONNECTED', executed: false,
    guard: `${PLAN_GUARD} Index only; no extract download in this lane, no bulk download ever without a named region + size check.`,
  },
];

export function nasaCmrGeofabrikProblems(
  cmr: CmrParseResult, geo: GeofabrikParseResult,
): string[] {
  // Parse problems (rejected rows) are counted in counts, not
  // validator failures; this checks sums + exclusion only.
  const out: string[] = [];
  const c = cmr.counts;
  if (c.collections + c.granules + c.duplicates + c.rejected !== c.total)
    out.push('CMR kind counts do not sum');
  if (c.withDownloadLink + c.withoutDownloadLink + c.duplicates + c.rejected !== c.total)
    out.push('CMR download-link counts do not sum');
  if (c.downloadLogin + c.downloadUnknownTriage + c.duplicates + c.rejected !== c.total)
    out.push('CMR download-access counts do not sum');
  const g = geo.counts;
  if (g.roots + g.withParent + g.duplicates + g.rejected !== g.total)
    out.push('Geofabrik parent counts do not sum');
  if (g.withPbf + g.withoutPbf + g.duplicates + g.rejected !== g.total)
    out.push('Geofabrik pbf counts do not sum');
  if (/deepseek/i.test(JSON.stringify([cmr, geo])))
    out.push('excluded provider present');
  return out;
}

export function nasaCmrGeofabrikCanExecute(): false { return false; }
