/* Lane 10 (Dec 27): Overture Maps consumer plan/code for buildings,
 * places, transportation (+ base/divisions/addresses noted).
 * Registry row exists in discovery-stac-registry.ts (NOT_CONNECTED);
 * this is the missing consumer: STAC-first file selection, bbox-capped
 * GeoParquet read plan (DuckDB SQL string, never executed here), and
 * per-theme licence/provenance gates. No bulk download: a plan whose
 * bbox exceeds the cap is refused, releases are pinned (old releases
 * are removed upstream), footprints are not interiors and private
 * homes are never inferred. Monthly snapshot = DELAYED, never live. */

export type OvertureTheme = 'buildings' | 'places' | 'transportation'
  | 'base' | 'divisions' | 'addresses';
export interface OvertureThemeInfo {
  theme: OvertureTheme; types: string[]; licence: string;
  shareAlike: boolean; attribution: string; use: string; caution: string;
}
export const OVERTURE_THEMES: OvertureThemeInfo[] = [
  { theme: 'buildings', types: ['building', 'building_part'], licence: 'ODbL 1.0',
    shareAlike: true, attribution: '© OpenStreetMap contributors, Overture Maps Foundation',
    use: 'Free-Roam/Drone footprints + height/class where present',
    caution: 'Footprint != interior/floor plan; ML footprints may be wrong; private homes never inferred.' },
  { theme: 'places', types: ['place'], licence: 'CDLA-Permissive 2.0 (Foursquare-sourced records Apache 2.0)',
    shareAlike: false, attribution: 'Overture Maps Foundation; per-source notices in sources[]',
    use: 'Shops/businesses/POI layer, complements OSM',
    caution: 'Fastest-changing theme; closed places linger — verify status/hours against a second source; check per-record sources[].license.' },
  { theme: 'transportation', types: ['segment', 'connector'], licence: 'ODbL 1.0',
    shareAlike: true, attribution: '© OpenStreetMap contributors, Overture Maps Foundation',
    use: 'Road/rail/path segments + connectors for routing graph',
    caution: 'Largely OSM-derived; not live traffic, closures, or transit schedules (Mobility Database lane).' },
  { theme: 'base', types: ['land', 'land_use', 'land_cover', 'water', 'infrastructure', 'bathymetry'],
    licence: 'ODbL 1.0', shareAlike: true,
    attribution: '© OpenStreetMap contributors, Overture Maps Foundation',
    use: 'Land/water/infrastructure backdrop', caution: 'Snapshot, never live conditions.' },
  { theme: 'divisions', types: ['division', 'division_area', 'division_boundary'],
    licence: 'ODbL 1.0', shareAlike: true,
    attribution: '© OpenStreetMap contributors, Overture Maps Foundation',
    use: 'Admin boundaries + place names', caution: 'Boundaries are reference, not legal authority.' },
  { theme: 'addresses', types: ['address'], licence: 'Per-source (see sources[])',
    shareAlike: false, attribution: 'Overture Maps Foundation; per-source notices',
    use: 'Address points where published',
    caution: 'Coverage uneven by country; never use to infer private-home occupants.' },
];
export const overtureTheme = (t: OvertureTheme) => OVERTURE_THEMES.find((x) => x.theme === t)!;

export const OVERTURE_STAC_CATALOG = 'https://stac.overturemaps.org/catalog.json';
export const OVERTURE_DOCS = 'https://docs.overturemaps.org/getting-data/cloud-sources/';
/** Hard caps: read-in-place for a place, never planet bulk. */
export const OVERTURE_MAX_BBOX_DEG2 = 1.0; // ~111km x 111km at equator
export const OVERTURE_MAX_FILES = 64;

export type Bbox = [number, number, number, number];
export function overtureBboxProblem(bbox: Bbox): string | null {
  const [w, s, e, n] = bbox;
  if (!bbox.every(Number.isFinite) || w >= e || s >= n
    || Math.abs(w) > 180 || Math.abs(e) > 180 || Math.abs(s) > 90 || Math.abs(n) > 90)
    return 'invalid bbox';
  if ((e - w) * (n - s) > OVERTURE_MAX_BBOX_DEG2)
    return `bbox ${(e - w) * (n - s)} deg2 exceeds cap ${OVERTURE_MAX_BBOX_DEG2} — no bulk download`;
  return null;
}
const RELEASE_RE = /^\d{4}-\d{2}-\d{2}\.\d+$/;
export interface OverturePlan {
  theme: OvertureTheme; type: string; release: string; bbox: Bbox;
  stacCatalog: string; s3Glob: string; azureGlob: string;
  duckdbSql: string; licence: string; shareAlike: boolean;
  attribution: string; state: 'PLAN_ONLY_NOT_CONNECTED'; truth: string;
}
/** Build a read-in-place plan. SQL is a string for a future worker
 * with DuckDB; this module never runs it and downloads nothing. */
export function overturePlan(theme: OvertureTheme, type: string,
  release: string, bbox: Bbox): OverturePlan | { error: string } {
  const info = overtureTheme(theme);
  if (!info.types.includes(type)) return { error: `type ${type} not in theme ${theme}` };
  if (!RELEASE_RE.test(release)) return { error: 'release must be pinned yyyy-mm-dd.n (resolve latest from STAC first, never guess)' };
  const bp = overtureBboxProblem(bbox);
  if (bp) return { error: bp };
  const [w, s, e, n] = bbox;
  const s3Glob = `s3://overturemaps-us-west-2/release/${release}/theme=${theme}/type=${type}/*.parquet`;
  const azureGlob = `https://overturemapswestus2.blob.core.windows.net/release/${release}/theme=${theme}/type=${type}/*.parquet`;
  const duckdbSql = [
    `INSTALL spatial; LOAD spatial; INSTALL httpfs; LOAD httpfs;`,
    `SELECT id, geometry, sources FROM read_parquet('${s3Glob}', hive_partitioning=1)`,
    `WHERE bbox.xmin <= ${e} AND bbox.xmax >= ${w} AND bbox.ymin <= ${n} AND bbox.ymax >= ${s}`,
    `LIMIT 50000; -- bbox pushdown first; STAC file list preferred over glob`,
  ].join('\n');
  return { theme, type, release, bbox, stacCatalog: OVERTURE_STAC_CATALOG,
    s3Glob, azureGlob, duckdbSql, licence: info.licence,
    shareAlike: info.shareAlike, attribution: info.attribution,
    state: 'PLAN_ONLY_NOT_CONNECTED',
    truth: `Overture ${release} monthly snapshot, DELAYED never live; ${info.caution}` };
}

export interface OvertureStacFile { href: string; bbox: Bbox | null; theme: string | null; }
type Obj = Record<string, unknown>;
const asObj = (v: unknown): Obj => (v && typeof v === 'object' ? v as Obj : {});
/** Select only GeoParquet assets whose STAC bbox intersects the AOI.
 * Assets without a bbox are refused (cannot prove they are small). */
export function selectOvertureFiles(stacItem: unknown, aoi: Bbox,
  cap = OVERTURE_MAX_FILES): OvertureStacFile[] {
  if (overtureBboxProblem(aoi)) return [];
  const assets = asObj(asObj(stacItem).assets);
  const out: OvertureStacFile[] = [];
  for (const a of Object.values(assets)) {
    const asset = asObj(a); const href = typeof asset.href === 'string' ? asset.href : '';
    if (!/\.parquet($|\?)/.test(href)) continue;
    const bb = Array.isArray(asset.bbox) && asset.bbox.length === 4
      ? asset.bbox as Bbox : null;
    if (!bb) continue;
    if (bb[2] < aoi[0] || bb[0] > aoi[2] || bb[3] < aoi[1] || bb[1] > aoi[3]) continue;
    const theme = href.match(/theme=([a-z]+)/)?.[1] ?? null;
    out.push({ href, bbox: bb, theme });
    if (out.length >= Math.min(cap, OVERTURE_MAX_FILES)) break;
  }
  return out;
}

/** Per-record provenance gate: ODbL rows in a permissive extract
 * flip the extract to share-alike; unknown licence = hold. */
export function overtureRecordLicence(sources: unknown):
  { licence: string; shareAlike: boolean; hold: boolean } {
  if (!Array.isArray(sources) || !sources.length)
    return { licence: 'UNKNOWN', shareAlike: false, hold: true };
  const licences = sources.map((s) => String(asObj(s).license ?? '')).filter(Boolean);
  if (!licences.length) return { licence: 'UNKNOWN', shareAlike: false, hold: true };
  const odbl = licences.some((l) => /ODbL/i.test(l));
  return { licence: [...new Set(licences)].join(' + '), shareAlike: odbl, hold: false };
}
export function overtureProblems(): string[] {
  const v: string[] = [];
  for (const t of OVERTURE_THEMES)
    if (!t.licence || !t.attribution || !t.types.length) v.push(`thin:${t.theme}`);
  if (!OVERTURE_THEMES.find((t) => t.theme === 'places' && !t.shareAlike)) v.push('places-licence');
  return v;
}
export const OVERTURE_CAN_EXECUTE = false as const;
