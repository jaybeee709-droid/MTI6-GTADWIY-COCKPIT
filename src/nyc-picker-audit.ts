/* NYC picker audit (Jan 2, 2027, Lane A). Pure audit data only:
 * no shared-file edits, no picker behaviour change, no invented
 * place/coordinate. Findings measured against base d17d587:
 *  1. Duplicate New York node in src/town-cameras.ts buildTowns().
 *  2. Borough/neighbourhood town nodes needed vs the ny-metro
 *     batch (src/town-batch-ny-metro.ts TOWN_BATCH_DEFS).
 *  3. REAL_PHOTO_PACK (src/real-photo-pack.ts) lat/lng null gaps.
 * Null coordinate = UNKNOWN, never invented (pack's own rule).
 * Execution DISABLED. */
import { REAL_PHOTO_PACK } from './real-photo-pack.ts';
import { TOWN_BATCH_DEFS } from './town-batch-ny-metro.ts';

export const NYC_PICKER_AUDIT_EXECUTION = 'DISABLED' as const;
export const nycPickerAuditCanExecute = (): false => false;

/* ---- 1. Duplicate NY node ------------------------------------
 * buildTowns() adds stream towns first, then exchange towns,
 * deduped only by id = slug(country):slug(town). The two NYC
 * spellings slug differently, so both survive as picker nodes
 * for the same city. ALIAS maps 'New York City' -> 'New York'
 * but canonCountry() is applied to the country field only,
 * never to town, so it cannot merge them. The stream node also
 * carries state '' (parsePlace has no state leg), so it is
 * invisible to statesOf() and to townsOf(towns, 'USA',
 * 'New York'), while the exchange node is the one filed under
 * state 'New York'. First add() wins per id, so each node's
 * lat/lon is its first catalog row (below). Fix owed in a
 * shared file (not this lane): canonicalise town
 * 'New York' -> 'New York City' (or reverse) and fill state
 * 'New York' for USA stream towns before dedupe. */
export interface DuplicateNyNode {
  source: 'live-stream' | 'exchange';
  evidence: string;
  town: string; state: string; country: string; id: string;
  lat: number; lon: number; assignedBy: 'catalog';
}
export const DUPLICATE_NY_NODES: DuplicateNyNode[] = [
  {
    source: 'live-stream',
    evidence: "src/worlds/WorldGlobe-streams-data.ts place 'New York, USA' (3 streams: Times Square, Statue of Liberty, Brooklyn Bridge); buildTowns stream leg sets state ''",
    town: 'New York', state: '', country: 'USA', id: 'usa:new-york',
    lat: 40.758, lon: -73.9855, assignedBy: 'catalog',
  },
  {
    source: 'exchange',
    evidence: "src/one-map.ts EXCHANGES town 'New York City', state 'New York', country 'USA' (NYSE, Nasdaq, Gemini); buildTowns exchange leg keeps catalog state",
    town: 'New York City', state: 'New York', country: 'USA',
    id: 'usa:new-york-city', lat: 40.71, lon: -74.01,
    assignedBy: 'catalog',
  },
];
export const DUPLICATE_NY_FIX_OWED =
  "Shared-file fix owed (not this lane): canonicalise the town spelling and fill state 'New York' on the stream leg in buildTowns() so one node survives dedupe; until then the picker shows both usa:new-york (no state) and usa:new-york-city (state New York). Geo-city leg is runtime data, unmeasured here.";

/* ---- 2. Borough town nodes needed ----------------------------
 * Needed picker towns: the five boroughs + Harlem (Manhattan
 * neighbourhood row, not a sixth borough). The ny-metro batch
 * defines Queens/Brooklyn/Manhattan/Harlem; Bronx and Staten
 * Island are missing FROM THAT BATCH — Bronx is defined in
 * src/town-end-to-end-bronx.ts and Staten Island in
 * src/town-batch2-20261231.ts, but neither batch is wired into
 * buildTowns(), whose catalog sources are only live-stream
 * towns + exchange towns (+ runtime geo cities, unmeasured).
 * So no borough is a buildTowns picker town today; wiring any
 * of them in is a shared-file change owed, not done here. */
export interface BoroughTownNode {
  town: string;
  kind: 'borough' | 'neighbourhood';
  inNyMetroBatch: boolean;
  definedIn: string;
  inBuildTownsCatalogSources: false;
  geoCityLeg: 'UNKNOWN_RUNTIME';
  actionOwed: string;
}
const borough = (
  town: string, kind: BoroughTownNode['kind'], definedIn: string,
): BoroughTownNode => ({
  town, kind,
  inNyMetroBatch: TOWN_BATCH_DEFS.some((d) => d.town === town),
  definedIn,
  inBuildTownsCatalogSources: false,
  geoCityLeg: 'UNKNOWN_RUNTIME',
  actionOwed: `Wire a '${town}' town node (state 'New York', country 'USA') into the picker catalog via a shared-file change; counts stay UNKNOWN until picker evidence lands.`,
});
export const BOROUGH_TOWN_NODES_NEEDED: BoroughTownNode[] = [
  borough('Bronx', 'borough', 'src/town-end-to-end-bronx.ts (TOWN_BRONX); missing from ny-metro batch'),
  borough('Queens', 'borough', 'src/town-batch-ny-metro.ts TOWN_BATCH_DEFS'),
  borough('Brooklyn', 'borough', 'src/town-batch-ny-metro.ts TOWN_BATCH_DEFS'),
  borough('Manhattan', 'borough', 'src/town-batch-ny-metro.ts TOWN_BATCH_DEFS'),
  borough('Harlem', 'neighbourhood', 'src/town-batch-ny-metro.ts TOWN_BATCH_DEFS (Manhattan neighborhood)'),
  borough('Staten Island', 'borough', 'src/town-batch2-20261231.ts TOWN_BATCH2_DEFS; missing from ny-metro batch'),
];

/* ---- 3. REAL_PHOTO_PACK coordinate gaps ----------------------
 * Derived from the pack itself. A gap = lat null and/or lng
 * null. knownCoordsInFile is null for every gap: the only
 * coordinates mentioned for a gap photo in the file are the
 * rejected Panoramio mis-tag in yankee-stadium-real's note,
 * which the pack explicitly refuses — copying it (or any
 * outside knowledge) would invent a pin. Fill owed per photo:
 * Commons-recorded coordinates from its sourceUrl file page,
 * or stay UNKNOWN. */
export interface PhotoCoordGap {
  id: string; title: string; area: string;
  lat: null; lng: null;
  knownCoordsInFile: null;
  rejectedCoordsInNote: boolean;
  fillOwed: string;
}
export const PHOTO_COORD_GAPS: PhotoCoordGap[] = REAL_PHOTO_PACK
  .filter((p) => p.lat === null || p.lng === null)
  .map((p) => ({
    id: p.id, title: p.title, area: p.area,
    lat: null, lng: null, knownCoordsInFile: null,
    rejectedCoordsInNote: /mis-tag/.test(p.note ?? ''),
    fillOwed: 'Commons-recorded coordinates from the sourceUrl file page, or stay UNKNOWN — never invent a pin.',
  }));

export function nycPickerAuditCounts() {
  const gapsByArea: Record<string, number> = {};
  for (const g of PHOTO_COORD_GAPS) {
    const area = g.area.split(' — ')[0];
    gapsByArea[area] = (gapsByArea[area] ?? 0) + 1;
  }
  return {
    duplicateNyNodes: DUPLICATE_NY_NODES.length,
    boroughTownNodesNeeded: BOROUGH_TOWN_NODES_NEEDED.length,
    inNyMetroBatch: BOROUGH_TOWN_NODES_NEEDED.filter((b) => b.inNyMetroBatch).length,
    missingFromNyMetroBatch: BOROUGH_TOWN_NODES_NEEDED
      .filter((b) => !b.inNyMetroBatch).map((b) => b.town),
    inBuildTownsCatalogSources: BOROUGH_TOWN_NODES_NEEDED
      .filter((b) => b.inBuildTownsCatalogSources).length,
    photosTotal: REAL_PHOTO_PACK.length,
    photosWithCoords: REAL_PHOTO_PACK
      .filter((p) => p.lat !== null && p.lng !== null).length,
    photoCoordGaps: PHOTO_COORD_GAPS.length,
    photoCoordPartial: REAL_PHOTO_PACK
      .filter((p) => (p.lat === null) !== (p.lng === null)).length,
    gapsByArea,
    execution: NYC_PICKER_AUDIT_EXECUTION,
  };
}

export function nycPickerAuditProblems(): string[] {
  const out: string[] = [];
  const c = nycPickerAuditCounts();
  /* Duplicate node: exactly the two spellings, distinct ids. */
  if (c.duplicateNyNodes !== 2) out.push('duplicate NY nodes must be 2');
  if (new Set(DUPLICATE_NY_NODES.map((n) => n.id)).size !== 2)
    out.push('duplicate NY node ids must differ (that is the bug)');
  const stream = DUPLICATE_NY_NODES.find((n) => n.source === 'live-stream');
  const exch = DUPLICATE_NY_NODES.find((n) => n.source === 'exchange');
  if (!stream || stream.town !== 'New York' || stream.state !== ''
    || stream.id !== 'usa:new-york')
    out.push("stream node must be town 'New York', state '', id usa:new-york");
  if (!exch || exch.town !== 'New York City' || exch.state !== 'New York'
    || exch.id !== 'usa:new-york-city')
    out.push("exchange node must be town 'New York City', state 'New York', id usa:new-york-city");
  if (!DUPLICATE_NY_FIX_OWED.includes('Shared-file fix owed'))
    out.push('duplicate fix must stay labelled owed, not done here');
  /* Boroughs: 6 needed, 4 in ny-metro, Bronx + Staten missing. */
  if (c.boroughTownNodesNeeded !== 6) out.push('borough town nodes needed must be 6');
  if (JSON.stringify(c.missingFromNyMetroBatch)
    !== JSON.stringify(['Bronx', 'Staten Island']))
    out.push('missing from ny-metro batch must be exactly Bronx + Staten Island');
  if (c.inNyMetroBatch !== 4) out.push('ny-metro batch must hold 4 of the 6');
  for (const b of BOROUGH_TOWN_NODES_NEEDED) {
    if (b.inNyMetroBatch !== TOWN_BATCH_DEFS.some((d) => d.town === b.town))
      out.push(`${b.town}: inNyMetroBatch disagrees with TOWN_BATCH_DEFS`);
    if (b.inBuildTownsCatalogSources !== false || b.geoCityLeg !== 'UNKNOWN_RUNTIME')
      out.push(`${b.town}: must not claim buildTowns picker presence`);
    if (!b.definedIn || !b.actionOwed) out.push(`${b.town}: evidence + action owed required`);
  }
  const harlem = BOROUGH_TOWN_NODES_NEEDED.find((b) => b.town === 'Harlem');
  if (!harlem || harlem.kind !== 'neighbourhood')
    out.push('Harlem is a neighbourhood row, not a borough');
  /* Photos: pinned to the measured pack; gaps = exact nulls. */
  if (c.photosTotal !== 25) out.push(`REAL_PHOTO_PACK must be 25 (now ${c.photosTotal}); re-audit on change`);
  if (c.photoCoordGaps !== 11) out.push(`photo coord gaps must be 11 (now ${c.photoCoordGaps}); re-audit on change`);
  if (c.photosWithCoords !== 14) out.push('photos with coords must be 14');
  if (c.photoCoordPartial !== 0) out.push('no half-null lat/lng pairs allowed');
  const gapIds = new Set(PHOTO_COORD_GAPS.map((g) => g.id));
  if (gapIds.size !== PHOTO_COORD_GAPS.length) out.push('gap ids unique');
  for (const p of REAL_PHOTO_PACK) {
    const isGap = p.lat === null || p.lng === null;
    if (isGap !== gapIds.has(p.id)) out.push(`${p.id}: gap list disagrees with pack`);
  }
  for (const g of PHOTO_COORD_GAPS) {
    if (g.lat !== null || g.lng !== null || g.knownCoordsInFile !== null)
      out.push(`${g.id}: gap coords must stay null/UNKNOWN, never invented`);
    if (!g.title || !g.area || !g.fillOwed)
      out.push(`${g.id}: title/area/fill-owed required`);
  }
  const yankee = PHOTO_COORD_GAPS.find((g) => g.id === 'yankee-stadium-real');
  if (!yankee || yankee.rejectedCoordsInNote !== true)
    out.push('yankee-stadium-real rejected mis-tag must stay flagged, not used');
  if (nycPickerAuditCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const NYC_PICKER_AUDIT_RULES = [
  'AUDIT ONLY: no shared-file edits in this lane; duplicate-node merge and borough picker wiring are owed shared-file changes.',
  'UNKNOWN NEVER INVENTED: null photo lat/lng stays UNKNOWN until Commons-recorded coordinates are sourced; the rejected Panoramio mis-tag is never copied in.',
  'Harlem is a Manhattan neighbourhood row, not a sixth borough.',
  'Counts are catalog counts at base d17d587, never real-world totals; geo-city leg of buildTowns is runtime data, UNKNOWN here.',
  'Execution DISABLED.',
] as const;
