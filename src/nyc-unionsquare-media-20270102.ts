/* NYC boroughs + Union Square / 14th St media (lane A, 2027-01-02).
 * Owner: whole NYC + 14th St Union Square, every lawful source,
 * no pirate/private. Pure registry module: fetches nothing, no
 * signup/key/scraping, official links only. Execution DISABLED.
 *
 * DEDUPE / REPO-FIRST (base cycle8 integrate, read-only reference;
 * NYC lane in lanes-20270102-nyc untouched): this module builds no
 * new engine and re-lists no home rows. It joins by reference:
 * - Bronx node: src/town-end-to-end-bronx.ts (21+12 pattern).
 * - Queens/Brooklyn/Manhattan/Harlem: src/town-batch-ny-metro.ts
 *   (Harlem = Manhattan neighborhood row, not a borough).
 * - Staten Island: src/town-batch2-20261231.ts (completes five).
 * - Cameras: src/world-camera-registry.ts rows nycdot
 *   (BLOCKED_AGREEMENT), 511ny (BLOCKED_APPROVAL, do not
 *   re-apply), earthcam (LINK_OUT catalog), windy (gateway wired,
 *   dated stills, never live video).
 * - Pics: src/real-photo-pack.ts REAL_PHOTO_PACK, 25 credited
 *   Wikimedia Commons photos (attribution + sourceUrl ship with
 *   each image; stills are dated, never LIVE).
 * - Data: gateway nyc.socrata (NYC Open Data keyless anonymous,
 *   src/gateway-action-census.ts family nyc).
 * - Picker: src/cameras-place-picker.ts country>state>town shape;
 *   paths below extend it with NYC > borough > neighborhood.
 * Citywide source rows are counted ONCE in totals even though
 * they apply to every node; per-node counts are derived views and
 * must never be summed across nodes. Harlem / Union Square are
 * Manhattan subnodes: their pic counts are subsets of Manhattan,
 * never added on top (both honestly 0 in the pack today).
 *
 * HONESTY: wired = consumer leg exists in repo (still UNMEASURED
 * per node until fetched/playing there); catalog = listed, view
 * at official source only; faded = blocked, inert, tap explains
 * what turns it on; gap = named missing coverage. UNKNOWN never
 * zero; a measured 0 (pics in pack) is labelled as measured. */

export const NYCUS_EXECUTION = 'DISABLED' as const;
export const nycUsCanExecute = (): false => false;

export type NycUsNodeId =
  | 'bronx' | 'queens' | 'brooklyn' | 'manhattan' | 'harlem'
  | 'staten-island' | 'union-square-14th';

export interface NycUsNode {
  id: NycUsNodeId; label: string;
  kind: 'borough' | 'neighborhood';
  county: string;
  parentId: NycUsNodeId | null;
  pickerPath: string[];
  /** Home module that already owns this node's town pattern. */
  homeRef: string;
  /** Credited pics in REAL_PHOTO_PACK for this node (measured
   *  2027-01-02 from base cycle8; subnodes are Manhattan subsets). */
  creditedPicsInPack: number;
  canExecute: false;
}

const NYC_PATH = ['United States of America', 'New York', 'New York City'];
export const NYCUS_NODES: NycUsNode[] = [
  { id: 'bronx', label: 'Bronx', kind: 'borough', county: 'Bronx County', parentId: null, pickerPath: [...NYC_PATH, 'Bronx'], homeRef: 'src/town-end-to-end-bronx.ts', creditedPicsInPack: 10, canExecute: false },
  { id: 'queens', label: 'Queens', kind: 'borough', county: 'Queens County', parentId: null, pickerPath: [...NYC_PATH, 'Queens'], homeRef: 'src/town-batch-ny-metro.ts', creditedPicsInPack: 2, canExecute: false },
  { id: 'brooklyn', label: 'Brooklyn', kind: 'borough', county: 'Kings County', parentId: null, pickerPath: [...NYC_PATH, 'Brooklyn'], homeRef: 'src/town-batch-ny-metro.ts', creditedPicsInPack: 4, canExecute: false },
  { id: 'manhattan', label: 'Manhattan', kind: 'borough', county: 'New York County', parentId: null, pickerPath: [...NYC_PATH, 'Manhattan'], homeRef: 'src/town-batch-ny-metro.ts', creditedPicsInPack: 6, canExecute: false },
  { id: 'harlem', label: 'Harlem', kind: 'neighborhood', county: 'New York County', parentId: 'manhattan', pickerPath: [...NYC_PATH, 'Manhattan', 'Harlem'], homeRef: 'src/town-batch-ny-metro.ts', creditedPicsInPack: 0, canExecute: false },
  { id: 'staten-island', label: 'Staten Island', kind: 'borough', county: 'Richmond County', parentId: null, pickerPath: [...NYC_PATH, 'Staten Island'], homeRef: 'src/town-batch2-20261231.ts', creditedPicsInPack: 3, canExecute: false },
  { id: 'union-square-14th', label: 'Union Square / 14th Street', kind: 'neighborhood', county: 'New York County', parentId: 'manhattan', pickerPath: [...NYC_PATH, 'Manhattan', 'Union Square / 14th Street'], homeRef: 'NEW in this module (no home town row in base cycle8)', creditedPicsInPack: 0, canExecute: false },
];

export type NycUsBucket = 'wired' | 'catalog' | 'faded' | 'gap';
export interface NycUsMediaRow {
  id: string; label: string; bucket: NycUsBucket;
  kind: 'live-cameras' | 'pics' | 'place-data' | 'official-info';
  status: string;
  /** Nodes this row serves; 'ALL' = citywide, counted once. */
  appliesTo: NycUsNodeId[] | 'ALL';
  /** Official link only; null when no lawful link to offer. */
  link: string | null;
  credit: string;
  /** Home registry row this joins, or NEW/GAP provenance. */
  homeRef: string;
  /** What turns it on (faded/gap) or its honest limit (wired/catalog). */
  turnsOn: string;
  fallback: string[];
  canExecute: false;
}

const FB = ['official public source with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const row = (r: Omit<NycUsMediaRow, 'fallback' | 'canExecute'>): NycUsMediaRow =>
  ({ ...r, fallback: FB, canExecute: false });

export const NYCUS_MEDIA: NycUsMediaRow[] = [
  /* ---- wired: consumer leg exists in repo today ---- */
  row({ id: 'real-photo-pack', label: 'Credited real photos (Wikimedia Commons pack)', bucket: 'wired', kind: 'pics', status: 'WIRED pics — 25 credited dated stills, never LIVE', appliesTo: ['bronx', 'queens', 'brooklyn', 'manhattan', 'staten-island'], link: null, credit: 'Per-photo attribution + Commons sourceUrl in REAL_PHOTO_PACK; render verbatim with each image', homeRef: 'src/real-photo-pack.ts REAL_PHOTO_PACK', turnsOn: 'Already wired; Harlem + Union Square have 0 in pack (gap rows below).' }),
  row({ id: 'nyc-socrata', label: 'NYC Open Data (Socrata, keyless anonymous)', bucket: 'wired', kind: 'place-data', status: 'WIRED gateway nyc.socrata — data, not cameras', appliesTo: 'ALL', link: 'https://opendata.cityofnewyork.us/', credit: 'NYC Open Data / Socrata', homeRef: 'src/gateway-action-census.ts family nyc; src/keyless-hookups-20261230.ts already-nyc-socrata', turnsOn: 'Already wired keyless; any camera layer needs licence + attribution recorded before use.' }),
  row({ id: 'windy', label: 'Windy public webcams (gateway stills)', bucket: 'wired', kind: 'live-cameras', status: 'WIRED gateway dated stills — UNMEASURED per node, never live video', appliesTo: 'ALL', link: 'https://api.windy.com/webcams/docs', credit: 'Webcams provided by windy.com', homeRef: 'src/world-camera-registry.ts windy (RECORDED_LIVE_DATED 2026-12-18)', turnsOn: 'Already wired; NYC node coverage UNMEASURED until a dated fetch per node. No cache/archive.' }),

  /* ---- catalog: listed, view at official source only ---- */
  row({ id: 'earthcam', label: 'EarthCam (commercial catalog)', bucket: 'catalog', kind: 'live-cameras', status: 'CATALOG LINK_OUT — no embed/rebroadcast without permission', appliesTo: 'ALL', link: 'https://www.earthcam.com/', credit: 'EarthCam', homeRef: 'src/world-camera-registry.ts earthcam (LINK_OUT)', turnsOn: 'Link-out only; embed needs EarthCam permission + owner yes.' }),
  row({ id: 'mta-official', label: 'MTA official site / developers', bucket: 'catalog', kind: 'official-info', status: 'CATALOG official info — never platform CCTV', appliesTo: 'ALL', link: 'https://www.mta.info/', credit: 'MTA', homeRef: 'town camera hunts in src/town-batch-ny-metro.ts (MTA public exterior only)', turnsOn: 'Info link only; a public exterior webcam joins only with licence recorded.' }),
  row({ id: 'nycdot-datafeeds-info', label: 'NYC DOT data feeds (official info page)', bucket: 'catalog', kind: 'official-info', status: 'CATALOG official info — camera ingest itself is faded below', appliesTo: 'ALL', link: 'https://www.nyc.gov/html/dot/html/about/datafeeds.shtml', credit: 'NYCDOT', homeRef: 'official link recorded in base cycle8 src', turnsOn: 'Info link only; does not unblock camera ingest.' }),
  row({ id: 'union-square-partnership', label: 'Union Square Partnership (official district site)', bucket: 'catalog', kind: 'official-info', status: 'CATALOG official info for Union Square / 14th St district', appliesTo: ['union-square-14th'], link: 'https://www.unionsquarenyc.org/', credit: 'Union Square Partnership', homeRef: 'NEW catalog row; official site verified 2027-01-02 (also linked from nyc.gov 14th St plan release)', turnsOn: 'Info link only; no media copied, no scraping.' }),
  row({ id: 'nyc-cecm-union-square', label: 'NYC CECM Union Square Plaza (official city page)', bucket: 'catalog', kind: 'official-info', status: 'CATALOG official info — plaza/permits, not a camera feed', appliesTo: ['union-square-14th'], link: 'https://www.nyc.gov/site/cecm/permitting/union-square.page', credit: 'City of New York (CECM / NYC DOT plaza, NYC Parks permits)', homeRef: 'NEW catalog row; official nyc.gov page verified 2027-01-02', turnsOn: 'Info link only.' }),

  /* ---- faded: blocked, inert, tap explains ---- */
  row({ id: 'nycdot', label: 'NYCDOT traffic cameras', bucket: 'faded', kind: 'live-cameras', status: 'BLOCKED_AGREEMENT — inert, no ingest', appliesTo: 'ALL', link: null, credit: 'NYCDOT', homeRef: 'src/world-camera-registry.ts nycdot', turnsOn: 'Signed NYC DOT data-sharing agreement (requested 2026-12-18). Reachability is not rights.' }),
  row({ id: '511ny', label: '511NY cameras', bucket: 'faded', kind: 'live-cameras', status: 'BLOCKED_APPROVAL — inert, do not re-apply', appliesTo: 'ALL', link: 'https://511ny.org/', credit: 'powered by 511NY', homeRef: 'src/world-camera-registry.ts 511ny', turnsOn: 'Existing application approval only. Do NOT re-apply; link-out to official portal meanwhile.' }),

  /* ---- gap: named missing lawful coverage ---- */
  row({ id: 'gap-harlem-pics', label: 'Harlem credited pics', bucket: 'gap', kind: 'pics', status: 'GAP — measured 0 Harlem pics in REAL_PHOTO_PACK', appliesTo: ['harlem'], link: null, credit: 'Credit per Commons file page when added', homeRef: 'src/real-photo-pack.ts (no Harlem-area entry; Harlem River bridge is Bronx-area)', turnsOn: 'Add Commons-verified Harlem photos with attribution + licence, like existing pack entries.' }),
  row({ id: 'gap-union-square-pics', label: 'Union Square / 14th St credited pics', bucket: 'gap', kind: 'pics', status: 'GAP — measured 0 Union Square pics in REAL_PHOTO_PACK', appliesTo: ['union-square-14th'], link: null, credit: 'Credit per Commons file page when added', homeRef: 'src/real-photo-pack.ts (no Union Square entry)', turnsOn: 'Add Commons-verified Union Square / 14th St photos with attribution + licence.' }),
  row({ id: 'gap-union-square-live', label: 'Union Square / 14th St lawful public live cam', bucket: 'gap', kind: 'live-cameras', status: 'GAP — no lawful public feed catalogued for the square itself', appliesTo: ['union-square-14th'], link: null, credit: 'UNKNOWN until a source is recorded', homeRef: 'NEW gap; EarthCam catalog + NYCDOT/511NY faded rows are the only nearby routes', turnsOn: 'An official public feed with recorded licence, or NYCDOT agreement / 511NY approval landing.' }),
  row({ id: 'gap-borough-picker-counts', label: 'Per-borough picker camera counts', bucket: 'gap', kind: 'live-cameras', status: 'GAP — town camera counts UNKNOWN, never zero-for-absence', appliesTo: 'ALL', link: null, credit: 'UNKNOWN until measured', homeRef: 'src/cameras-place-picker.ts + town camera counts (Bronx UNKNOWN without picker evidence)', turnsOn: 'Picker town nodes for each borough with measured lawful sources.' }),
  row({ id: 'gap-mta-exterior-webcams', label: 'MTA public exterior / station-plaza webcams', bucket: 'gap', kind: 'live-cameras', status: 'GAP — none catalogued; platform CCTV never hunted', appliesTo: 'ALL', link: null, credit: 'UNKNOWN until a source is recorded', homeRef: 'town camera hunts in src/town-batch-ny-metro.ts', turnsOn: 'Official MTA public exterior feed with licence recorded per feed.' }),
];

export const NYCUS_EXCLUSIONS =
  'Never hunt: pirate/restreamed feeds, private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP, copied photos without credit. No signup, no key fetching, no scraping in this lane.';

export interface NycUsCounts { wired: number; catalog: number; faded: number; gap: number; total: number }
const countRows = (rows: NycUsMediaRow[]): NycUsCounts => ({
  wired: rows.filter((r) => r.bucket === 'wired').length,
  catalog: rows.filter((r) => r.bucket === 'catalog').length,
  faded: rows.filter((r) => r.bucket === 'faded').length,
  gap: rows.filter((r) => r.bucket === 'gap').length,
  total: rows.length,
});

/** Unique source rows, citywide counted once. wired+catalog+faded+gap = total. */
export const nycUsCounts = (): NycUsCounts => countRows(NYCUS_MEDIA);

/** Derived per-node view. Do NOT sum across nodes (citywide rows repeat). */
export const nycUsNodeCounts = (id: NycUsNodeId): NycUsCounts =>
  countRows(NYCUS_MEDIA.filter((r) => r.appliesTo === 'ALL' || r.appliesTo.includes(id)));

export const nycUsSummary = () => ({
  nodes: NYCUS_NODES.length,
  boroughs: NYCUS_NODES.filter((n) => n.kind === 'borough').length,
  neighborhoods: NYCUS_NODES.filter((n) => n.kind === 'neighborhood').length,
  media: nycUsCounts(),
  creditedPicsInPack: NYCUS_NODES
    .filter((n) => n.kind === 'borough')
    .reduce((sum, n) => sum + n.creditedPicsInPack, 0),
  perNode: Object.fromEntries(NYCUS_NODES.map((n) => [n.id, nycUsNodeCounts(n.id)])),
  connected: 0, live: 0, execution: NYCUS_EXECUTION,
});

export function nycUsProblems(): string[] {
  const out: string[] = [];
  const nodeIds = NYCUS_NODES.map((n) => n.id);
  const want: NycUsNodeId[] = ['bronx', 'queens', 'brooklyn', 'manhattan', 'harlem', 'staten-island', 'union-square-14th'];
  if (JSON.stringify(nodeIds) !== JSON.stringify(want)) out.push('nodes must be the 7 requested, in order, exactly once');
  if (NYCUS_NODES.filter((n) => n.kind === 'borough').length !== 5) out.push('exactly 5 boroughs (Harlem/Union Square are neighborhoods)');
  for (const n of NYCUS_NODES) {
    if (n.pickerPath[0] !== 'United States of America' || n.pickerPath[1] !== 'New York' || n.pickerPath[2] !== 'New York City')
      out.push(`${n.id}: picker path must start USA > New York > New York City`);
    if (n.kind === 'neighborhood' && n.parentId !== 'manhattan') out.push(`${n.id}: neighborhood parent must be manhattan`);
    if (!n.homeRef || n.canExecute !== false) out.push(`${n.id}: homeRef + canExecute false required`);
  }
  const ids = NYCUS_MEDIA.map((r) => r.id);
  if (new Set(ids).size !== ids.length) out.push('media row ids must be unique (dedupe)');
  const c = nycUsCounts();
  if (c.wired + c.catalog + c.faded + c.gap !== c.total) out.push('counts must sum to total');
  const pics = nycUsSummary().creditedPicsInPack;
  if (pics !== 25) out.push(`credited pics in pack must sum to 25 boroughs-only, got ${pics}`);
  for (const r of NYCUS_MEDIA) {
    if (r.link !== null && !r.link.startsWith('https://')) out.push(`${r.id}: official https link or null only`);
    if (!r.credit || !r.homeRef || !r.turnsOn) out.push(`${r.id}: credit + homeRef + turnsOn required`);
    if (r.fallback[r.fallback.length - 1] !== 'NO_DATA') out.push(`${r.id}: fallback must end NO_DATA`);
    if (r.canExecute !== false) out.push(`${r.id}: canExecute must be false`);
    if (r.appliesTo !== 'ALL' && r.appliesTo.some((id) => !nodeIds.includes(id)))
      out.push(`${r.id}: appliesTo names an unknown node`);
  }
  const byId = (id: string) => NYCUS_MEDIA.find((r) => r.id === id);
  if (!byId('nycdot')?.status.includes('BLOCKED_AGREEMENT')) out.push('nycdot must stay BLOCKED_AGREEMENT faded');
  if (!byId('511ny')?.status.includes('BLOCKED_APPROVAL') || !byId('511ny')?.status.includes('do not re-apply'))
    out.push('511ny must stay BLOCKED_APPROVAL, do not re-apply');
  if (byId('earthcam')?.bucket !== 'catalog') out.push('earthcam must stay catalog link-out');
  if (nycUsCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const NYCUS_RULES = [
  'WHOLE NYC + UNION SQUARE: 5 boroughs + Harlem + Union Square/14th St nodes, picker USA > New York > New York City > borough > neighborhood.',
  'LAWFUL ONLY: official links, credited Commons pics, blocked stays faded inert; no pirate/private, no signup/key/scraping.',
  'NYCDOT BLOCKED_AGREEMENT and 511NY BLOCKED_APPROVAL (do not re-apply) are gates, not failures; EarthCam catalog link-out only.',
  'DEDUPE: citywide rows counted once; per-node counts are views, never summed; Harlem/Union Square pics are Manhattan subsets.',
  'Counts wired+catalog+faded+gap = total unique rows; fallback ends NO_DATA; execution DISABLED; nothing claimed LIVE.',
] as const;
