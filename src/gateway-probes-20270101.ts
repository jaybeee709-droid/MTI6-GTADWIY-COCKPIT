/* Lane A dated gateway probes 2027-01-01 (base aa50353 = live dev
 * 73daa27; gateway 227 actions / 158 families, 20 keyless legs
 * wired Jan1 = 15K + 5 Jan1).
 *
 * METHOD: the 15K legs were called ONCE each through the exact
 * wired handler (netlify/functions/mti6-proxy-keyless20270101.mjs
 * handleKeyless20270101Leg) with real fetch to the fixed upstream
 * host, 2027-01-01T21:57-21:58Z, 1.2s pacing, no retry, 429 =
 * hard stop (none hit in this run). Deploy Preview gateway probe
 * NOT attempted: preview is behind the 401 deploy wall, so every
 * leg still owes a dated gateway probe through an authorized
 * preview session. CONNECTION_TESTED_DIRECT below means direct
 * upstream evidence only — never LIVE, never STAR routing, leg
 * state stays CONFIGURED_UNTESTED in the gateway census until
 * the gateway probe lands. Execution DISABLED, canExecute=false.
 *
 * The 5 Jan1 legs were NOT re-probed: 4 already CONNECTION_TESTED
 * direct 2027-01-01 (uogw/perilscore/sofia/orcapot, per handler
 * META) and CoinMarketCap already FAIL 429 that day — hard stop,
 * explicitly not re-probed.
 *
 * DISCLOSURE: a first probe run was interrupted by a service
 * restart with results lost; an unknown subset of the 15K legs
 * may have received one extra bounded call before the recorded
 * run. No 429 was observed in the recorded run. Recorded counts
 * are from the recorded run only (12 upstream calls: 9x200,
 * 1x400, 2x timeout; 3 legs zero upstream by design).
 *
 * SHARED-FILE FIXES NEEDED (not edited here, disjoint lane):
 * 1. who.indicator upstream 400 — handler filters
 *    `SpatialDimension eq 'USA'`; src/keyless-hookups-20261230.ts
 *    template says SpatialDim. Verify field name, fix handler.
 * 2. unesco.indicator rowsOf misses records[12] -> 1 empty row.
 *    Add "records" to rowsOf keys (or per-leg extractor).
 * 3. wikivoyage.search rowsOf misses query.search[] -> row is
 *    {batchcomplete} only. Per-leg extractor needed.
 * 4. panoramax.search / geckoterminal.trending: nested
 *    properties/attributes dropped by scalarRow (ids/type only).
 *    Connection proven; field completeness owed.
 * 5. gdelt.articles + copernicus.stac: no response inside the
 *    gateway 10s upstream timeout. Single later dated recheck
 *    (never a retry loop); consider per-leg timeout review.
 * 6. cdc.dataset / rss.feed: server allowlists still empty =
 *    inert by design. Integrator names entries + licences first.
 * 7. Census/matrix pins: 11 CONNECTION_TESTED_DIRECT + 2
 *    shape-gap + 4 FAIL + 2 blocked + 1 local-only = 20; update
 *    gateway-action-census / api-full-hookup-matrix extraSteps
 *    and handler META probe strings at integration. */

export const GATEWAY_PROBES_20270101_DATE = '2027-01-01' as const;
export const GATEWAY_PROBES_20270101_CAN_EXECUTE = false as const;
export const GATEWAY_PROBES_20270101_PREVIEW =
  'GATEWAY_OWED_PREVIEW_401_WALL_NOT_ATTEMPTED' as const;

export type GatewayProbeVerdict =
  | 'CONNECTION_TESTED_DIRECT'
  | 'UPSTREAM_OK_HANDLER_SHAPE_GAP'
  | 'FAIL'
  | 'BLOCKED_PRECONDITION'
  | 'LOCAL_ONLY_NO_UPSTREAM';

export interface GatewayProbeEntry {
  action: string;
  cohort: 'KEYLESS_15K' | 'JAN1_5_CARRIED';
  verdict: GatewayProbeVerdict;
  /** null = UNKNOWN / not called / not recorded — never 0-filled. */
  upstreamStatus: number | null;
  bytes: number | null;
  elapsedMs: number | null;
  handlerStatus: number | null;
  handlerCount: number | null;
  upstreamCalls: number;
  evidence: string;
  nextStep: string;
  gatewayProbeOwed: true;
  live: false;
  canExecute: false;
}

const GW = 'Dated gateway probe through authorized Deploy Preview session (401 wall today)';
const E = (
  action: string,
  cohort: GatewayProbeEntry['cohort'],
  verdict: GatewayProbeVerdict,
  upstreamStatus: number | null,
  bytes: number | null,
  elapsedMs: number | null,
  handlerStatus: number | null,
  handlerCount: number | null,
  upstreamCalls: number,
  evidence: string,
  nextStep: string,
): GatewayProbeEntry => ({
  action, cohort, verdict, upstreamStatus, bytes, elapsedMs,
  handlerStatus, handlerCount, upstreamCalls, evidence, nextStep,
  gatewayProbeOwed: true, live: false, canExecute: false,
});

export const GATEWAY_PROBES_20270101: GatewayProbeEntry[] = [
  E('worldbank.indicator', 'KEYLESS_15K', 'CONNECTION_TESTED_DIRECT', 200, 1106, 799, 200, 5, 1,
    'GET api.worldbank.org US/SP.POP.TOTL per_page=5 -> [meta, rows[5]], handler RESULTS count 5, value null preserved by design', GW),
  E('unesco.indicator', 'KEYLESS_15K', 'UPSTREAM_OK_HANDLER_SHAPE_GAP', 200, 1340, 878, 200, 1, 1,
    'GET api.uis.unesco.org CR.1/USA -> {hints[0],records[12],indicatorMetadata[0]} but handler rowsOf misses records[]: 1 empty row', `Fix rowsOf records[] (shared), then ${GW}`),
  E('who.indicator', 'KEYLESS_15K', 'FAIL', 400, 2371, 1502, 502, null, 1,
    'GET ghoapi.azureedge.net WHOSIS_000001 $filter SpatialDimension eq USA -> HTTP 400 OData error; handler 502 UPSTREAM_ERROR, NO_DATA', `Verify SpatialDim vs SpatialDimension + fix handler (shared), single later recheck, then ${GW}`),
  E('cdc.dataset', 'KEYLESS_15K', 'BLOCKED_PRECONDITION', null, null, 1, 403, null, 0,
    'Handler 403 NOT_ALLOWLISTED, zero upstream calls: server allowlist empty, inert by design', 'Integrator names ONE allowlisted dataset + licence, then dated probe + gateway probe'),
  E('gdelt.articles', 'KEYLESS_15K', 'FAIL', null, null, 10004, 502, null, 1,
    'GET api.gdeltproject.org query=Bronx maxrecords=5 -> no response inside 10s gateway timeout; handler 502, no retry', `Single later dated recheck (pacing 1/5s), then ${GW}`),
  E('panoramax.search', 'KEYLESS_15K', 'CONNECTION_TESTED_DIRECT', 200, 30706, 806, 200, 5, 1,
    'GET api.panoramax.xyz bbox Paris limit=5 -> {features[5],links[0]}, handler RESULTS count 5; nested properties/licence dropped by scalarRow (field gap)', `Nested-field extractor (shared), then ${GW}`),
  E('overture.catalog', 'KEYLESS_15K', 'CONNECTION_TESTED_DIRECT', 200, 10979, 789, 200, 7, 1,
    'GET stac.overturemaps.org/catalog.json -> STAC catalog links[7], handler RESULTS count 7 (rel/href/type/title)', GW),
  E('copernicus.stac', 'KEYLESS_15K', 'FAIL', null, null, 10122, 502, null, 1,
    'POST stac.dataspace.copernicus.eu/v1/search sentinel-2-l2a limit=3 -> no response inside 10s gateway timeout; handler 502, no retry', `Single later dated recheck; review per-leg timeout, then ${GW}`),
  E('digitraffic.trains', 'KEYLESS_15K', 'CONNECTION_TESTED_DIRECT', 200, 273751, 823, 200, 20, 1,
    'GET rata.digitraffic.fi station HKI (Digitraffic-User header) -> array[20] trains, handler RESULTS count 20; upstream timestamps, never LIVE label', GW),
  E('wikivoyage.search', 'KEYLESS_15K', 'UPSTREAM_OK_HANDLER_SHAPE_GAP', 200, 1696, 678, 200, 1, 1,
    'GET en.wikivoyage.org search Bronx limit=5 -> {batchcomplete,continue,query} but handler misses query.search[]: row {batchcomplete} only', `Per-leg query.search extractor (shared), then ${GW}`),
  E('celestrak.group', 'KEYLESS_15K', 'CONNECTION_TESTED_DIRECT', 200, 7594, 472, 200, 18, 1,
    'GET celestrak.org GROUP=stations FORMAT=json -> array[18] GP elements with EPOCH, handler RESULTS count 18; epoch elements, not live position', GW),
  E('dexscreener.search', 'KEYLESS_15K', 'CONNECTION_TESTED_DIRECT', 200, 26125, 509, 200, 30, 1,
    'GET api.dexscreener.com search q=ETH -> {schemaVersion,pairs[30]}, handler RESULTS count 30, QUOTE_ONLY observation', GW),
  E('geckoterminal.trending', 'KEYLESS_15K', 'CONNECTION_TESTED_DIRECT', 200, 32120, 343, 200, 20, 1,
    'GET api.geckoterminal.com networks/base/trending_pools -> {data[20]}, handler RESULTS count 20 id/type only, attributes nested-dropped (field gap); shared-pool ~5/min, do not re-probe inside the minute', `Nested attributes extractor (shared), then ${GW}`),
  E('rss.feed', 'KEYLESS_15K', 'BLOCKED_PRECONDITION', null, null, 1, 403, null, 0,
    'Handler 403 NOT_ALLOWLISTED, zero upstream calls: server feed allowlist empty, inert by design', 'Integrator allowlists first feeds + per-feed licence, then dated probe + gateway probe'),
  E('rss.parse', 'KEYLESS_15K', 'LOCAL_ONLY_NO_UPSTREAM', null, null, 56, 200, 1, 0,
    'Local 1-item RSS fixture parsed by handler (title/link/published), zero upstream by design; proves parser only, no publisher connection', 'Connection evidence only via an allowlisted rss.feed probe'),
  E('coinmarketcap.keyless', 'JAN1_5_CARRIED', 'FAIL', 429, null, null, null, null, 0,
    'Carried: direct probe 2027-01-01 FAIL 429 hard stop (handler META); NOT re-probed this run; licence UNKNOWN personal/prototype, never sole provider', 'Later dated recheck only, never a retry loop'),
  E('uogw.weather', 'JAN1_5_CARRIED', 'CONNECTION_TESTED_DIRECT', null, null, null, null, null, 0,
    'Carried: CONNECTION_TESTED direct 2027-01-01 (handler META); daily snapshot, never LIVE/warnings; not re-probed', GW),
  E('perilscore.hazard', 'JAN1_5_CARRIED', 'CONNECTION_TESTED_DIRECT', null, null, null, null, null, 0,
    'Carried: CONNECTION_TESTED direct 2027-01-01 (handler META); static versioned dataset, never LIVE; not re-probed', GW),
  E('sofia.gtfs', 'JAN1_5_CARRIED', 'CONNECTION_TESTED_DIRECT', null, null, null, null, null, 0,
    'Carried: CONNECTION_TESTED direct 2027-01-01 wire-level (handler META); surface only, freshness not decoded, never LIVE; not re-probed', GW),
  E('orcapot.aibot', 'JAN1_5_CARRIED', 'CONNECTION_TESTED_DIRECT', null, null, null, null, null, 0,
    'Carried: CONNECTION_TESTED direct 2027-01-01 (handler META); alert-only verdict, list never returned, never LIVE; not re-probed', GW),
];

/** Derived counts — parts sum to total, never hand-typed. */
export function gatewayProbes20270101Counts(
  entries: GatewayProbeEntry[] = GATEWAY_PROBES_20270101,
) {
  const by = (f: (e: GatewayProbeEntry) => boolean) => entries.filter(f).length;
  return {
    total: entries.length,
    keyless15k: by((e) => e.cohort === 'KEYLESS_15K'),
    jan1Carried: by((e) => e.cohort === 'JAN1_5_CARRIED'),
    connectionTestedDirect: by((e) => e.verdict === 'CONNECTION_TESTED_DIRECT'),
    shapeGap: by((e) => e.verdict === 'UPSTREAM_OK_HANDLER_SHAPE_GAP'),
    fail: by((e) => e.verdict === 'FAIL'),
    blockedPrecondition: by((e) => e.verdict === 'BLOCKED_PRECONDITION'),
    localOnly: by((e) => e.verdict === 'LOCAL_ONLY_NO_UPSTREAM'),
    upstreamCallsRecordedRun: entries.reduce((n, e) => n + e.upstreamCalls, 0),
    gatewayProbeOwed: by((e) => e.gatewayProbeOwed),
    liveClaims: by((e) => e.live !== false),
    canExecute: GATEWAY_PROBES_20270101_CAN_EXECUTE,
  };
}

export function gatewayProbes20270101Problems(
  entries: GatewayProbeEntry[] = GATEWAY_PROBES_20270101,
): string[] {
  const p: string[] = [];
  const c = gatewayProbes20270101Counts(entries);
  if (c.total !== 20) p.push(`total ${c.total} != 20`);
  if (c.keyless15k + c.jan1Carried !== c.total) p.push('cohorts do not sum');
  if (c.connectionTestedDirect + c.shapeGap + c.fail
    + c.blockedPrecondition + c.localOnly !== c.total) p.push('verdicts do not sum');
  if (new Set(entries.map((e) => e.action)).size !== entries.length) p.push('duplicate actions');
  for (const e of entries) {
    if (e.live !== false || e.canExecute !== false) p.push(`${e.action}: live/execute claim`);
    if (!e.gatewayProbeOwed) p.push(`${e.action}: gateway probe not owed`);
    if (e.verdict === 'CONNECTION_TESTED_DIRECT' && e.cohort === 'KEYLESS_15K'
      && e.upstreamStatus !== 200) p.push(`${e.action}: tested without 200 evidence`);
    if (e.upstreamCalls > 1) p.push(`${e.action}: >1 upstream call in recorded run`);
    if (!e.evidence || !e.nextStep) p.push(`${e.action}: missing evidence/nextStep`);
  }
  const cmc = entries.find((e) => e.action === 'coinmarketcap.keyless');
  if (!cmc || cmc.upstreamCalls !== 0 || cmc.upstreamStatus !== 429) {
    p.push('CMC must be carried 429 with 0 calls this run');
  }
  return p;
}
