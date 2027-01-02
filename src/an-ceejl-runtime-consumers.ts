/* C/E/J/L runtime consumers (Jan 1, 2027, base aa50353).
 * A-N census had C world-geo-entity, E global-source-registry,
 * J master-fallback-engine, L method-fetchers as INVENTORY_ONLY:
 * AnSurfacePanel displayed exported array lengths, nothing called
 * their validators/parsers/selectors. This module is the runtime
 * consumer: every export below dynamically imports its lane
 * module on first use (lazy chunk, never entry) and calls the
 * real functions on caller-supplied records.
 *
 * Honesty: no records supplied = NO_DATA (never a fabricated
 * entity/record/candidate/payload, never 0-as-value, never
 * LIVE). Stage records, licence declarations and measurements
 * are never invented to make a verdict pass. Grants/RQ5/keys:
 * untouched — fallback selection proposes only, grants stay
 * DISABLED_OWNER_GATED, execution DISABLED. */

import type {
  GeoEntity, GeoPresentation, GeoStageRecord,
} from './world-geo-entity.ts';
import type {
  DiscoveryCandidate, GlobalSourceRecord, HierarchyNodeRef,
} from './global-source-registry.ts';
import type {
  AuthorizedSnapshot, FallbackCandidate, FallbackOutcome,
  FallbackRequest,
} from './master-fallback-engine.ts';
import type {
  FetchLike, LicenceClass, SourceDeclaration,
} from './method-fetchers.ts';

export const CEEJL_RUNTIME_CAN_EXECUTE = false as const;
export const CEEJL_RUNTIME_DATE = '2027-01-01' as const;
export const CEEJL_LANES = [
  { lane: 'C', module: 'world-geo-entity' },
  { lane: 'E', module: 'global-source-registry' },
  { lane: 'J', module: 'master-fallback-engine' },
  { lane: 'L', module: 'method-fetchers' },
] as const;

/* ---------------- Lane C: geo pipeline gate -------------------- */

export interface GeoRuntimeVerdict {
  lane: 'C';
  state: 'NO_DATA' | 'EVALUATED';
  presentation: GeoPresentation | null;
  globeEligible: boolean;
  freshness: string | null;
  freshnessLabel: string | null;
  furthestStage: string | null;
  violations: string[];
  label: string;
}

/** Globe gate for one entity. Missing stage records stay missing
 *  (validateGeoPipeline reports them; presentation caps at
 *  CATALOG_ONLY) — PASS stages are never fabricated here. */
export async function evaluateGeoEntity(
  entity: GeoEntity | null | undefined,
  stages: GeoStageRecord[] | undefined,
  nowMs: number,
): Promise<GeoRuntimeVerdict> {
  if (!entity) {
    return { lane: 'C', state: 'NO_DATA', presentation: null,
      globeEligible: false, freshness: null, freshnessLabel: null,
      furthestStage: null, violations: [],
      label: 'NO_DATA — no geo entity supplied; nothing plotted, '
        + 'no coordinate invented' };
  }
  const m = await import('./world-geo-entity.ts');
  const r = m.validateGeoPipeline(entity, stages ?? [], nowMs);
  return { lane: 'C', state: 'EVALUATED',
    presentation: r.presentation, globeEligible: r.globeEligible,
    freshness: r.freshness.freshness,
    freshnessLabel: r.freshness.label,
    furthestStage: r.furthestStage, violations: r.violations,
    label: `${entity.id}: ${r.presentation} — ${r.freshness.label}` };
}

export async function evaluateGeoEntities(
  entities: GeoEntity[] | null | undefined,
  stagesById: Record<string, GeoStageRecord[]> | undefined,
  nowMs: number,
) {
  if (!entities?.length) {
    return { lane: 'C' as const, state: 'NO_DATA' as const,
      verdicts: [] as GeoRuntimeVerdict[],
      byPresentation: {} as Record<string, number>,
      label: 'NO_DATA — no geo entities supplied to the globe gate' };
  }
  const verdicts: GeoRuntimeVerdict[] = [];
  for (const e of entities) {
    verdicts.push(await evaluateGeoEntity(e, stagesById?.[e.id], nowMs));
  }
  const byPresentation: Record<string, number> = {};
  for (const v of verdicts) {
    const k = v.presentation ?? 'NO_DATA';
    byPresentation[k] = (byPresentation[k] ?? 0) + 1;
  }
  return { lane: 'C' as const, state: 'EVALUATED' as const,
    verdicts, byPresentation,
    label: `${verdicts.length} entit${verdicts.length === 1 ? 'y' : 'ies'} `
      + 'through the geo pipeline gate' };
}

/* ---------------- Lane E: source registry ---------------------- */

const CONNECTED_AVAILABILITY = new Set([
  'API_WIRED_UNTESTED', 'API_CONNECTION_TESTED',
  'API_RECORDED_LIVE', 'API_LOCAL_ONLY',
]);

/** Validate + count supplied source records and re-derive each
 *  display state from architecture alone. Architecture carries no
 *  measurement, so derivation can never yield LIVE here; a dated
 *  measurement must arrive as an observation (Lane E section 4). */
export async function evaluateSourceRecords(
  records: GlobalSourceRecord[] | null | undefined,
  nowMs: number,
) {
  const m = await import('./global-source-registry.ts');
  if (!records?.length) {
    return { lane: 'E' as const, state: 'NO_DATA' as const,
      counts: m.globalSourceCounts([]), problems: [] as string[],
      derived: [] as { id: string; state: string;
        mayClaimLive: boolean; basis: string }[],
      label: 'NO_DATA — registry seeds zero rows by design; '
        + 'no source records supplied, none invented' };
  }
  const derived = records.map((r) => {
    const v = m.deriveGlobalSourceState({
      simulated: r.state === 'SIMULATED',
      connected: CONNECTED_AVAILABILITY.has(r.apiAvailability),
      upstreamOffline: r.state === 'OFFLINE',
      verified: r.verification?.state === 'VERIFIED',
      referenceOnly: r.state === 'REFERENCE',
      measuredAtMs: null, ttlMs: r.freshness?.ttlMs ?? null,
      nowMs, hasValue: false,
    });
    return { id: r.id, state: v.state,
      mayClaimLive: v.mayClaimLive, basis: v.basis };
  });
  return { lane: 'E' as const, state: 'EVALUATED' as const,
    counts: m.globalSourceCounts(records),
    problems: m.globalSourceRegistryProblems(records, nowMs),
    derived,
    label: `${records.length} source record(s) validated; states `
      + 're-derived without a measurement (never LIVE)' };
}

export async function evaluateDiscoveryCandidates(
  candidates: DiscoveryCandidate[] | null | undefined,
) {
  if (!candidates?.length) {
    return { lane: 'E' as const, state: 'NO_DATA' as const,
      verdicts: [] as { id: string; state: string;
        nextStep: string | null; blockers: string[];
        ownerStepRequired: string[] }[],
      label: 'NO_DATA — no discovery candidates in the pipeline' };
  }
  const m = await import('./global-source-registry.ts');
  return { lane: 'E' as const, state: 'EVALUATED' as const,
    verdicts: candidates.map((c) => ({ id: c.id,
      ...m.evaluateDiscoveryCandidate(c) })),
    label: `${candidates.length} discovery candidate(s) evaluated; `
      + 'owner approval is never inferred from silence' };
}

export async function checkHierarchyPath(
  path: HierarchyNodeRef[] | null | undefined,
) {
  const m = await import('./global-source-registry.ts');
  const problems = m.hierarchyPathProblems(path ?? []);
  return { lane: 'E' as const,
    state: path?.length ? 'EVALUATED' as const : 'NO_DATA' as const,
    problems,
    label: path?.length
      ? `hierarchy path ${problems.length ? 'has problems' : 'descends cleanly'}`
      : 'NO_DATA — empty hierarchy path is UNKNOWN coverage, '
        + 'never a global claim' };
}

/* ---------------- Lane J: fallback selection ------------------- */

export interface FallbackRuntimeVerdict {
  lane: 'J';
  state: 'NO_DATA' | 'SELECTED' | 'STALE_SNAPSHOT';
  outcome: FallbackOutcome | null;
  problems: string[];
  grants: 'DISABLED_OWNER_GATED';
  canExecute: false;
  label: string;
}

/** Capability-compatible fallback selection over caller-supplied
 *  candidates. Proposes only: Tool Router grants stay owner-gated
 *  and nothing is routed, fetched or executed here. No compatible
 *  candidate + no authorized snapshot = the engine's own NO_DATA. */
export async function runFallbackSelection(
  request: FallbackRequest | null | undefined,
  candidates: FallbackCandidate[] | null | undefined,
  snapshot?: AuthorizedSnapshot,
): Promise<FallbackRuntimeVerdict> {
  const base = { lane: 'J' as const,
    grants: 'DISABLED_OWNER_GATED' as const, canExecute: false as const };
  if (!request) {
    return { ...base, state: 'NO_DATA', outcome: null, problems: [],
      label: 'NO_DATA — no fallback request supplied; '
        + 'no capability/coverage invented' };
  }
  const m = await import('./master-fallback-engine.ts');
  const list = candidates ?? [];
  const outcome = m.selectFallback(request, list, snapshot);
  return { ...base, state: outcome.kind, outcome,
    problems: m.validateSelection(request, list, outcome, snapshot),
    label: outcome.label
      + ' · grants DISABLED_OWNER_GATED, selection is a proposal only' };
}

/** Which router seam + gate owns a method id. Unknown = NO_DATA. */
export async function routerSeamForMethod(methodId: string) {
  const m = await import('./master-fallback-engine.ts');
  const method = m.METHOD_REGISTRY.find((x) => x.id === methodId);
  if (!method) {
    return { lane: 'J' as const, state: 'NO_DATA' as const,
      method: null, seam: null,
      label: `NO_DATA — method "${methodId}" is not in the registry; `
        + 'recognize-never-invent' };
  }
  const seam = m.ROUTER_SEAMS.find((s) => s.id === method.router) ?? null;
  return { lane: 'J' as const, state: 'EVALUATED' as const,
    method, seam,
    label: `${method.id}: ${method.status} via ${method.router} `
      + `(${seam?.status ?? 'seam missing'}); gate: ${method.gate}` };
}

/* ---------------- Lane L: method parsers ----------------------- */

export type RuntimePayloadKind =
  | 'rss-atom' | 'geojson' | 'ogc-capabilities' | 'csv'
  | 'json-dataset' | 'gtfs-rt-json' | 'stac' | 'hls'
  | 'github-repo' | 'gtfs-static' | 'manual-import';

export interface PayloadRuntimeVerdict {
  lane: 'L';
  state: 'NO_DATA' | 'PARSED' | 'REFUSED';
  kind: RuntimePayloadKind;
  summary: Record<string, unknown>;
  problems: string[];
  /** True until a licence+attribution declaration passes
   *  sourceProblems — parsing is not permission to display. */
  displayBlocked: boolean;
  displayBlockReasons: string[];
  freshnessLabel: string;
  label: string;
}

const isEmptyInput = (input: unknown): boolean =>
  input == null
  || (typeof input === 'string' && !input.trim())
  || (typeof input === 'object'
    && Object.keys(input as object).length === 0);

/** Parse a caller-supplied payload with the real Lane L parser.
 *  Empty input = NO_DATA before any parser runs. */
export async function parseRuntimePayload(
  kind: RuntimePayloadKind,
  input: unknown,
  opts: { source?: SourceDeclaration;
    dataAtMs?: number | null; nowMs: number },
): Promise<PayloadRuntimeVerdict> {
  const m = await import('./method-fetchers.ts');
  const declaration: SourceDeclaration = opts.source
    ?? { licence: 'UNKNOWN' as LicenceClass, attribution: '' };
  const displayBlockReasons = m.sourceProblems(declaration);
  const fresh = m.freshnessLabel(
    opts.dataAtMs ?? null, declaration.maxAgeMs, opts.nowMs);
  const common = { lane: 'L' as const, kind,
    displayBlocked: displayBlockReasons.length > 0,
    displayBlockReasons, freshnessLabel: fresh.words };
  if (isEmptyInput(input)) {
    return { ...common, state: 'NO_DATA', summary: {}, problems: [],
      label: `NO_DATA — no ${kind} payload supplied; parser not fed `
        + 'fabricated input' };
  }
  const text = typeof input === 'string' ? input : '';
  let summary: Record<string, unknown> = {};
  let problems: string[] = [];
  switch (kind) {
    case 'rss-atom': {
      const r = m.parseRssAtom(text);
      summary = { feedKind: r.kind, title: r.title, items: r.items.length };
      problems = r.problems; break;
    }
    case 'geojson': {
      const r = m.parseGeoJson(input);
      summary = { geoKind: r.kind, features: r.featureCount,
        geometryTypes: r.geometryTypes, bbox: r.bbox };
      problems = r.problems; break;
    }
    case 'ogc-capabilities': {
      const r = m.parseOgcCapabilities(text);
      summary = { service: r.service, version: r.version,
        layers: r.layers, featureTypes: r.featureTypes };
      problems = r.problems; break;
    }
    case 'csv': {
      const r = m.parseCsv(text);
      summary = { headers: r.headers, rows: r.rows.length };
      problems = r.problems; break;
    }
    case 'json-dataset': {
      const r = m.parseJsonDataset(input);
      summary = { columns: r.columns, rows: r.rows.length };
      problems = r.problems; break;
    }
    case 'gtfs-rt-json': {
      const r = m.parseGtfsRtJson(input);
      summary = { version: r.version, entities: r.entities,
        tripUpdates: r.tripUpdates, vehicles: r.vehicles,
        alerts: r.alerts, headerTimestampMs: r.headerTimestampMs };
      problems = r.problems; break;
    }
    case 'stac': {
      const r = m.parseStac(input);
      summary = { stacKind: r.kind, id: r.id, items: r.itemCount,
        licence: r.licence, assets: r.assetKeys };
      problems = r.problems; break;
    }
    case 'hls': {
      const r = m.parseHlsPlaylist(text);
      summary = { hlsKind: r.kind, variants: r.variants.length,
        segments: r.segments, hasEndList: r.hasEndList };
      problems = r.problems; break;
    }
    case 'github-repo': {
      const r = m.parseGithubRepoMetadata(input);
      summary = { fullName: r.fullName, stars: r.stars,
        licenceSpdx: r.licenceSpdx, archived: r.archived };
      problems = r.problems; break;
    }
    case 'gtfs-static': {
      const r = m.validateGtfsStatic(
        input as Record<string, string>);
      summary = { files: r.files, counts: r.counts, gtfsLabel: r.label };
      problems = r.problems; break;
    }
    case 'manual-import': {
      const r = m.classifyManualImport(input as {
        name: string; sizeBytes: number; headText?: string });
      summary = { importKind: r.kind, nextStep: r.nextStep };
      problems = r.problems; break;
    }
  }
  const refused = problems.length > 0
    && Object.values(summary).every((v) =>
      v === null || v === 0 || (Array.isArray(v) && v.length === 0));
  return { ...common, state: refused ? 'REFUSED' : 'PARSED',
    summary, problems,
    label: `${kind} parsed by Lane L parser`
      + (problems.length ? ` with problems: ${problems.join(', ')}` : ' clean')
      + (common.displayBlocked
        ? ' · DISPLAY BLOCKED until licence + attribution declared'
        : ' · licence/attribution declared')
      + ` · ${fresh.words}` };
}

/** Keyless fetch (injected fetch only — no implicit network, no
 *  keys) then parse. 429 = HARD_STOP, never retried. Without an
 *  injected fetch this is honest NO_DATA/NOT_CONNECTED. */
export async function fetchAndParseKeyless(
  url: string,
  kind: RuntimePayloadKind,
  fetchFn: FetchLike | null | undefined,
  opts: { source?: SourceDeclaration;
    dataAtMs?: number | null; nowMs: number },
) {
  if (!fetchFn) {
    return { lane: 'L' as const, state: 'NO_DATA' as const, kind,
      verdict: null as PayloadRuntimeVerdict | null,
      label: 'NO_DATA — no fetch injected; this consumer never '
        + 'fetches implicitly and holds no keys' };
  }
  const m = await import('./method-fetchers.ts');
  const out = await m.fetchKeylessText(url, fetchFn);
  if (out.state !== 'OK') {
    return { lane: 'L' as const, state: out.state, kind,
      verdict: null as PayloadRuntimeVerdict | null,
      label: `${out.state} — ${out.detail}` };
  }
  const verdict = await parseRuntimePayload(kind, out.text, opts);
  return { lane: 'L' as const, state: verdict.state, kind, verdict,
    label: verdict.label };
}

export async function methodFetcherFor(methodId: string) {
  const m = await import('./method-fetchers.ts');
  const row = m.METHOD_FETCHERS.find((x) => x.id === methodId);
  return { lane: 'L' as const,
    state: row ? 'EVALUATED' as const : 'NO_DATA' as const,
    row: row ?? null,
    label: row
      ? `${row.id}: ${row.status}; gate: ${row.gate}`
      : `NO_DATA — no Lane L fetcher row for "${methodId}"` };
}

/* ---------------- unified runtime check ------------------------ */

/** Run every lane's real honesty validator + counts. Data state
 *  stays NO_DATA: this check supplies no records of its own. */
export async function runCeejlRuntimeCheck() {
  const [c, e, j, l] = await Promise.all([
    import('./world-geo-entity.ts'),
    import('./global-source-registry.ts'),
    import('./master-fallback-engine.ts'),
    import('./method-fetchers.ts'),
  ]);
  const lanes = [
    { lane: 'C', module: 'world-geo-entity',
      honestyViolations: c.worldGeoHonestyViolations(),
      counts: { kinds: c.GEO_ENTITY_KINDS.length,
        pipelineStages: c.GEO_PIPELINE_STAGES.length },
      dataState: 'NO_DATA',
      label: 'geo pipeline gate ready; NO_DATA until entities supplied' },
    { lane: 'E', module: 'global-source-registry',
      honestyViolations: e.globalSourceHonestyViolations(),
      counts: e.globalSourceCounts([]),
      dataState: 'NO_DATA',
      label: 'source validator ready; registry seeds zero rows (NO_DATA)' },
    { lane: 'J', module: 'master-fallback-engine',
      honestyViolations: j.masterFallbackProblems(),
      counts: j.masterFallbackCounts(),
      dataState: 'NO_DATA',
      label: 'fallback selector ready; NO_DATA until candidates supplied; '
        + 'grants DISABLED_OWNER_GATED' },
    { lane: 'L', module: 'method-fetchers',
      honestyViolations: l.methodFetcherProblems(),
      counts: l.methodFetcherCounts(),
      dataState: 'NO_DATA',
      label: 'parsers ready; NO_DATA until a payload is supplied' },
  ];
  return { date: CEEJL_RUNTIME_DATE,
    canExecute: CEEJL_RUNTIME_CAN_EXECUTE, lanes,
    clean: lanes.every((x) => x.honestyViolations.length === 0) };
}
