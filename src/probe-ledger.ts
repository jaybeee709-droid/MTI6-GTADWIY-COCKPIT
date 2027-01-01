/* REPLAY 2027-01-01 onto c27e294: Model kept; entries superseded by c27 140-family probe definitions + dated-probe-run-plan-20261231; re-derive before use. */
/* Bot18/30 dated-probe ledger (2026-12-30): plan + results
 * model for the 18 Dec 29 research2928 legs (2 cameras + 4
 * markets + 7 security + 5 worldcams) and the 15 Dec 30 Lane K
 * keyless legs (src/keyless-hookups-20261230.ts).
 *
 * UPSTREAM ONLY, NO PROMOTION. A dated upstream answer — even
 * HTTP 200 with the right shape — proves only that the upstream
 * answered once. It never mints CONNECTION_TESTED, LIVE, or
 * STAR routing, and every leg stays CONFIGURED_UNTESTED until
 * a dated gateway probe through an authorized Deploy Preview
 * session (preview answered HTTP 401 before the handler on
 * 2026-12-29; no per-leg gateway evidence exists for either
 * cohort). This module deliberately exports no promotion
 * function: applyUpstreamProbe() can only move a planned entry
 * to UPSTREAM_OK/FAIL_GATEWAY_OWED.
 *
 * Evidence: docs/PROBES-CI-PREVIEW-2026-12-29.md (one bounded
 * keyless request per leg, 2026-12-29 16:06-16:07 EST, no
 * retry, no 429) for the 18; probeOwed fields in
 * src/keyless-hookups-20261230.ts for the 15 (planned, NOT
 * run — measured fields are null, UNKNOWN never zero).
 * Execution DISABLED, CAN_EXECUTE=false. Fetches nothing. */

export const PROBE_LEDGER_DATE = '2026-12-30' as const;
export const PROBE_LEDGER_CAN_EXECUTE = false as const;
export const PROBE_LEDGER_LEG_STATE = 'CONFIGURED_UNTESTED' as const;

export type ProbeCohort =
  | 'DEC29_RESEARCH2928_18' | 'DEC30_LANEK_KEYLESS_15';
export type ProbeVerdict =
  | 'UPSTREAM_OK_GATEWAY_OWED'
  | 'UPSTREAM_FAIL_GATEWAY_OWED'
  | 'PROBE_PLANNED_NOT_RUN';
export type ProbeGatewayState =
  | 'GATEWAY_OWED_PREVIEW_401_2026-12-29'
  | 'GATEWAY_OWED_NOT_ATTEMPTED';

export interface ProbePlan {
  method: 'GET' | 'POST';
  /** One bounded request only; smallest payload the handler allows. */
  boundedRequest: string;
  /** Pacing / quota guard for this leg; 429/402 = hard stop, no retry. */
  pacing: string;
  /** Set when something must exist before the probe may run. */
  precondition: string | null;
}
export interface ProbeResult {
  measuredAt: string | null;      // null = not run (never invented)
  upstreamStatus: number | null;  // null = no response / not run
  elapsedSec: number | null;
  bytes: number | null;           // null = UNKNOWN, never 0
  shapeObserved: string | null;
  verdict: ProbeVerdict;
}
export interface ProbeLedgerEntry {
  action: string;
  cohort: ProbeCohort;
  attempt: number;
  legState: typeof PROBE_LEDGER_LEG_STATE;
  gateway: ProbeGatewayState;
  plan: ProbePlan;
  result: ProbeResult;
  /** Sub-variant still owed before any promotion claim, or null. */
  subVariantOwed: string | null;
  nextStep: string;
  promoted: false;
  connectionTested: false;
  live: false;
  starRoutingAuthorized: false;
  canExecute: false;
}

const GATEWAY_NEXT =
  'One dated gateway probe through an authorized Deploy Preview session; upstream result alone promotes nothing';
const HARD_STOP = '429/402 hard stop, no retry, no fallback hop';

type Row18 = [action: string, method: 'GET' | 'POST', request: string,
  status: number | null, sec: number, bytes: number | null,
  shape: string, subVariant: string | null];
const ROWS_18: Row18[] = [
  ['austin.cameras', 'GET', 'Socrata b4k4-adkb, TURNED_ON, $limit=1',
    200, 2.19, 297, 'array[1], camera_id/camera_status/location/location_name/modified_date/screenshot_address — matches parser', null],
  ['iceland.webcams', 'GET', 'gagnaveita.vegagerdin.is/api/vefmyndavelar2014_1',
    200, 2.85, 136467, 'array[493], Breidd/Lengd/Maelist_nr/Myndavel/NrVegur/PntX/PntY/Skyring/Slod/Vegheiti — matches parser',
    'Official licence confirmation (still secondary-reported)'],
  ['trifecta.sentiment', 'GET', 'trifectasignals.com/fear-gauge.json',
    null, 1.80, null, 'none — connection closed without response; DELAYED, never LIVE', null],
  ['bis.rates', 'GET', 'stats.bis.org WS_XRU/D.JP.JPY.A lastNObservations=3 format=csv',
    503, 1.97, null, 'HTML error page, no CSV; handler would map to 502 UPSTREAM_ERROR (503 is not a 429 hard stop)',
    'WS_EER dataset variant'],
  ['commodityorigins.index', 'GET', 'commodityorigins.com/data/index.json',
    200, 1.66, 94081, 'object categories[11]/commodities[120]/generated_at/license/site',
    'slug=coffee row filter + price vintage row-confirm'],
  ['fxtrusts.headlines', 'GET', 'fxtrusts.com/api/v1/market-news?limit=3&category=forex',
    200, 2.52, 5728, 'object articles[3]/attribution/cached/expired/ok/rateLimit/stale/updatedAt',
    'summary/insights drop row-confirm'],
  ['carpathian.threats', 'GET', 'api.carpathian.ai/public/threat-intel/blocklist.txt (kind=ip)',
    200, 1.87, 39789, '~2814 lines, header comment first — matches parser',
    'kind=path (paths.csv) variant'],
  ['scamblocklist.check', 'GET', 'raw.githubusercontent.com/durablenapkin/scamblocklist/master/hosts.txt',
    200, 1.23, 58944, '~2160 lines, HOSTS format with header comment', null],
  ['shadowwhisperer.check', 'GET', 'raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/Scam (category=scam)',
    200, 1.64, 112410, '~6199 lines, comment header',
    'category=malware variant'],
  ['epss.score', 'GET', 'api.first.org/data/v1/epss?cve=CVE-2021-44228',
    200, 1.27, 203, 'object data[1]/total/version', null],
  ['osv.query', 'POST', 'api.osv.dev/v1/query {lodash, npm, 4.17.20}',
    null, 25.66, null, 'none — read timeout at 25s probe cap, past the gateway 10s upstream timeout', null],
  ['hibp.breaches', 'GET', 'haveibeenpwned.com/api/v3/breaches?domain=adobe.com',
    200, 1.30, 1059, 'array[1], Name/Title/Domain/BreachDate/DataClasses/flags', null],
  ['hibp.range', 'GET', 'api.pwnedpasswords.com/range/21BD1, Add-Padding: true',
    200, 1.41, 76324, '~1943 suffix:count lines (padding included)', null],
  ['cameras.singapore', 'GET', 'api.data.gov.sg/v1/transport/traffic-images',
    200, 2.28, 1046, 'object api_info/items[1]',
    'Inner cameras[] count shape-confirm'],
  ['cameras.calgary', 'GET', 'data.calgary.ca/resource/k7p9-kppz.json?$limit=1',
    200, 2.05, 365, 'array[1], camera_location/camera_url/point/quadrant; parser title fields absent — title falls back, lat/lon from point',
    'Row-level parse confirm (title fallback)'],
  ['cameras.livetrafficcam', 'GET', 'livetrafficcam.com/api/cams.json?state=TX',
    200, 1.62, 2544, 'object cams[7]', null],
  ['cameras.quebec', 'GET', 'ws.mapserver.transports.gouv.qc.ca WFS getfeature ms:infos_cameras count=1 geojson',
    200, 1.50, 913, 'GeoJSON bbox/features[1]/name/type', null],
  ['cameras.taiwan', 'GET', 'tisvcloud.freeway.gov.tw/history/motc20/CCTV.xml',
    null, 11.09, null, 'none — connection closed without response, past the gateway 10s upstream timeout', null],
];

/* Dec 30 Lane K 15: plan only, from each leg's probeOwed +
 * guardNotes. precondition != null = do not probe yet. */
type Row15 = [action: string, request: string, pacing: string,
  precondition: string | null];
const ROWS_15: Row15[] = [
  ['worldbank.indicator', 'One ISO3 + one indicator, format=json, bounded per_page; record lastupdated + licence label', HARD_STOP, null],
  ['unesco-uis.indicator', 'Confirm exact endpoint path from official OpenAPI schema, then one indicator/geoUnit reply', `1-2 indicators, one geo unit, cache; ${HARD_STOP}`, null],
  ['who-gho.indicator', 'One allowlisted indicator, $top small; record licence/attribution fields present', HARD_STOP, null],
  ['cdc-socrata.dataset', 'One allowlisted dataset, $limit small',
    HARD_STOP, 'Integrator names ONE allowlisted dataset + its licence/methodology first'],
  ['gdelt.doc', 'One query, maxrecords 5; record 429 behaviour honestly if hit',
    `At most 1 request/5s, cache 15min+; ${HARD_STOP}`, null],
  ['panoramax.search', 'Confirm search path/shape (ids first, bbox only if documented) + per-picture licence fields', `Bounded results, no bulk harvest; ${HARD_STOP}`, null],
  ['overture.stac', 'catalog.json only; record latest release id + theme list, no bulk download', HARD_STOP, null],
  ['copernicus.csv-catalogue', 'Csvs OData $top small; confirm no-auth reply shape, metadata only (download stays tap-queue)', HARD_STOP, null],
  ['digitraffic.rail', 'Station HKI, small N; record Digitraffic-User header + gzip behaviour', `Cache short; ${HARD_STOP}`, null],
  ['digitraffic.road', 'One v2 message type; record payload size + bounding strategy before panel use (never v1)', HARD_STOP, null],
  ['wikivoyage.search', 'One search, small limit; record descriptive-UA/rate behaviour',
    `At most one article fetch per 30s; ${HARD_STOP}`, null],
  ['celestrak.gp', 'One CATNR, FORMAT=CSV; record epoch + cache headers',
    'Cache at least one 2h update cycle; stop on any non-200 and report, never retry-loop', null],
  ['dexscreener.pairs', 'One search query; record rate/attribution behaviour',
    `Far below documented 300/min, tap-to-fetch + cache; ${HARD_STOP}`, null],
  ['geckoterminal.pools', 'One network, trending_pools page=1 — single probe only',
    `Shared-IP keyless pool ~5/min: tap-to-fetch, long cache, never scheduled polling, do not re-probe inside the shared-pool minute; ${HARD_STOP}`, null],
  ['official-rss.feed', 'One allowlisted official feed host; headline/snippet/link-out only',
    HARD_STOP, 'Integrator allowlists first feeds with per-feed licence notes first'],
];

const base = {
  attempt: 1, legState: PROBE_LEDGER_LEG_STATE,
  promoted: false, connectionTested: false, live: false,
  starRoutingAuthorized: false, canExecute: false,
} as const;

export const PROBE_LEDGER_ENTRIES: ProbeLedgerEntry[] = [
  ...ROWS_18.map(([action, method, boundedRequest, upstreamStatus,
    elapsedSec, bytes, shapeObserved, subVariantOwed]): ProbeLedgerEntry => ({
    ...base, action, cohort: 'DEC29_RESEARCH2928_18',
    gateway: 'GATEWAY_OWED_PREVIEW_401_2026-12-29',
    plan: { method, boundedRequest, pacing: HARD_STOP, precondition: null },
    result: {
      measuredAt: '2026-12-29', upstreamStatus, elapsedSec, bytes,
      shapeObserved,
      verdict: upstreamStatus === 200
        ? 'UPSTREAM_OK_GATEWAY_OWED' : 'UPSTREAM_FAIL_GATEWAY_OWED',
    },
    subVariantOwed,
    nextStep: upstreamStatus === 200 ? GATEWAY_NEXT
      : `Single later upstream recheck (never a retry loop), then ${GATEWAY_NEXT.charAt(0).toLowerCase()}${GATEWAY_NEXT.slice(1)}`,
  })),
  ...ROWS_15.map(([action, boundedRequest, pacing, precondition]): ProbeLedgerEntry => ({
    ...base, action, cohort: 'DEC30_LANEK_KEYLESS_15',
    gateway: 'GATEWAY_OWED_NOT_ATTEMPTED',
    plan: { method: 'GET', boundedRequest, pacing, precondition },
    result: {
      measuredAt: null, upstreamStatus: null, elapsedSec: null,
      bytes: null, shapeObserved: null, verdict: 'PROBE_PLANNED_NOT_RUN',
    },
    subVariantOwed: null,
    nextStep: precondition
      ? `${precondition}; then one dated upstream probe, then ${GATEWAY_NEXT.charAt(0).toLowerCase()}${GATEWAY_NEXT.slice(1)}`
      : `One dated upstream probe, then ${GATEWAY_NEXT.charAt(0).toLowerCase()}${GATEWAY_NEXT.slice(1)}`,
  })),
];

/** The only promotion path, stated — never performed here. */
export const PROBE_LEDGER_PROMOTION = {
  upstreamCanPromote: false,
  requires: 'Dated gateway probe per leg through an authorized Deploy Preview session (owner session; preview was 401 deploy-protected 2026-12-29)',
  previewEvidence: 'Deploy Preview root + gateway.ping POST /api/mti6 both HTTP 401 "Login Redirect" 2026-12-29 16:17 EST; handler never reached, no per-leg gateway calls burned',
} as const;

/** Derived counts — parts sum to total, never hand-typed. */
export function probeLedgerCounts(
  entries: ProbeLedgerEntry[] = PROBE_LEDGER_ENTRIES,
) {
  const by = (f: (e: ProbeLedgerEntry) => boolean) => entries.filter(f).length;
  const dec29 = by((e) => e.cohort === 'DEC29_RESEARCH2928_18');
  const dec30 = by((e) => e.cohort === 'DEC30_LANEK_KEYLESS_15');
  return {
    total: entries.length, dec29, dec30,
    upstreamOkGatewayOwed: by((e) => e.result.verdict === 'UPSTREAM_OK_GATEWAY_OWED'),
    upstreamFailGatewayOwed: by((e) => e.result.verdict === 'UPSTREAM_FAIL_GATEWAY_OWED'),
    plannedNotRun: by((e) => e.result.verdict === 'PROBE_PLANNED_NOT_RUN'),
    preconditionBlocked: by((e) => e.plan.precondition !== null),
    subVariantOwed: by((e) => e.subVariantOwed !== null),
    gatewayOwed: entries.length, // every entry, both cohorts
    promoted: by((e) => e.promoted !== false),
    connectionTested: by((e) => e.connectionTested !== false),
    liveClaims: by((e) => e.live !== false),
    starRoutingAuthorized: by((e) => e.starRoutingAuthorized !== false),
    canExecute: PROBE_LEDGER_CAN_EXECUTE,
  };
}

/** Run order: failed-18 single rechecks, then ready planned-15,
 * then precondition-blocked, then upstream-OK legs (gateway
 * probe only — no upstream re-probe needed). Stable in-cohort. */
export function probeLedgerPlanOrder(
  entries: ProbeLedgerEntry[] = PROBE_LEDGER_ENTRIES,
): { action: string; step: string }[] {
  const rank = (e: ProbeLedgerEntry) =>
    e.result.verdict === 'UPSTREAM_FAIL_GATEWAY_OWED' ? 0
    : e.result.verdict === 'PROBE_PLANNED_NOT_RUN'
      ? (e.plan.precondition ? 2 : 1) : 3;
  const step = (e: ProbeLedgerEntry) =>
    rank(e) === 0 ? 'SINGLE_UPSTREAM_RECHECK_THEN_GATEWAY'
    : rank(e) === 1 ? 'DATED_UPSTREAM_PROBE_THEN_GATEWAY'
    : rank(e) === 2 ? 'PRECONDITION_FIRST_DO_NOT_PROBE_YET'
    : 'GATEWAY_PROBE_ONLY_NO_UPSTREAM_REPROBE';
  return entries.map((e, i) => ({ e, i }))
    .sort((a, b) => rank(a.e) - rank(b.e) || a.i - b.i)
    .map(({ e }) => ({ action: e.action, step: step(e) }));
}

/** Record one dated upstream answer on a PLANNED entry. Pure:
 * returns a new entry; verdict moves, nothing promotes. A 429
 * is a recorded hard-stop failure, never retried by this model.
 * Already-measured entries refuse — a recheck is planRecheck(). */
export function applyUpstreamProbe(
  entry: ProbeLedgerEntry,
  r: { measuredAt: string; upstreamStatus: number | null;
       elapsedSec: number; bytes: number | null; shapeObserved: string },
): ProbeLedgerEntry {
  if (entry.result.verdict !== 'PROBE_PLANNED_NOT_RUN')
    throw new Error(`${entry.action}: already measured — use planRecheck, never overwrite dated evidence`);
  if (entry.plan.precondition)
    throw new Error(`${entry.action}: precondition unmet (${entry.plan.precondition}) — do not probe yet`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.measuredAt))
    throw new Error(`${entry.action}: measuredAt must be a dated YYYY-MM-DD`);
  return {
    ...entry,
    result: {
      ...r,
      verdict: r.upstreamStatus === 200
        ? 'UPSTREAM_OK_GATEWAY_OWED' : 'UPSTREAM_FAIL_GATEWAY_OWED',
    },
    nextStep: r.upstreamStatus === 429
      ? `429 hard stop recorded ${r.measuredAt}: no retry, no fallback hop; provider stays faded until a later dated recheck is ruled`
      : GATEWAY_NEXT,
    // promoted/connectionTested/live/star/canExecute stay false.
  };
}

/** A failed leg's single later recheck: new attempt, result
 * cleared to nulls, prior dated evidence stays in the old entry
 * (caller keeps both). OK/planned entries cannot recheck. */
export function planRecheck(entry: ProbeLedgerEntry): ProbeLedgerEntry {
  if (entry.result.verdict !== 'UPSTREAM_FAIL_GATEWAY_OWED')
    throw new Error(`${entry.action}: only UPSTREAM_FAIL entries get a recheck plan`);
  return {
    ...entry, attempt: entry.attempt + 1,
    result: {
      measuredAt: null, upstreamStatus: null, elapsedSec: null,
      bytes: null, shapeObserved: null, verdict: 'PROBE_PLANNED_NOT_RUN',
    },
    nextStep: `Single dated upstream recheck (attempt ${entry.attempt + 1}), then gateway probe; never a retry loop`,
  };
}

export function probeLedgerProblems(
  entries: ProbeLedgerEntry[] = PROBE_LEDGER_ENTRIES,
): string[] {
  const p: string[] = []; const seen = new Set<string>();
  for (const e of entries) {
    if (seen.has(e.action)) p.push(`duplicate ${e.action}`);
    seen.add(e.action);
    if (e.legState !== 'CONFIGURED_UNTESTED') p.push(`${e.action} leg state promoted`);
    if (e.promoted || e.connectionTested || e.live
      || e.starRoutingAuthorized || e.canExecute)
      p.push(`${e.action} promoted/live/star/execute flag set`);
    if (!e.plan.boundedRequest || !e.plan.pacing || !e.nextStep)
      p.push(`${e.action} missing plan/pacing/nextStep`);
    if (/api[_-]?key=|token=|secret=|password=/i.test(e.plan.boundedRequest))
      p.push(`${e.action} secret-shaped probe request`);
    const r = e.result;
    if (r.verdict === 'PROBE_PLANNED_NOT_RUN'
      && (r.measuredAt !== null || r.upstreamStatus !== null
        || r.elapsedSec !== null || r.bytes !== null || r.shapeObserved !== null))
      p.push(`${e.action} planned but carries measured fields (invented evidence)`);
    if (r.verdict === 'UPSTREAM_OK_GATEWAY_OWED'
      && (r.upstreamStatus !== 200 || !r.measuredAt || !r.shapeObserved))
      p.push(`${e.action} UPSTREAM_OK without dated HTTP 200 + shape`);
    if (r.verdict === 'UPSTREAM_FAIL_GATEWAY_OWED'
      && (!r.measuredAt || r.upstreamStatus === 200 || !r.shapeObserved))
      p.push(`${e.action} UPSTREAM_FAIL without dated failure evidence`);
    if (r.bytes === 0) p.push(`${e.action} bytes 0 — UNKNOWN must be null`);
    if (e.cohort === 'DEC29_RESEARCH2928_18'
      && (r.measuredAt !== '2026-12-29'
        || e.gateway !== 'GATEWAY_OWED_PREVIEW_401_2026-12-29'))
      p.push(`${e.action} Dec29 cohort must carry 2026-12-29 upstream + 401 gateway-owed`);
    if (e.cohort === 'DEC30_LANEK_KEYLESS_15'
      && e.gateway !== 'GATEWAY_OWED_NOT_ATTEMPTED')
      p.push(`${e.action} Dec30 cohort gateway state overstated`);
  }
  const c = probeLedgerCounts(entries);
  if (c.dec29 !== 18 || c.dec30 !== 15 || c.total !== 33)
    p.push(`cohorts must be 18+15=33, got ${c.dec29}+${c.dec30}=${c.total}`);
  if (c.upstreamOkGatewayOwed !== 14 || c.upstreamFailGatewayOwed !== 4
    || c.plannedNotRun !== 15)
    p.push(`verdicts must be 14 OK + 4 FAIL + 15 planned, got ${c.upstreamOkGatewayOwed}+${c.upstreamFailGatewayOwed}+${c.plannedNotRun}`);
  if (c.dec29 + c.dec30 !== c.total
    || c.upstreamOkGatewayOwed + c.upstreamFailGatewayOwed
      + c.plannedNotRun !== c.total)
    p.push('counts do not sum to total');
  if (c.promoted || c.connectionTested || c.liveClaims
    || c.starRoutingAuthorized)
    p.push('promotion counts must all be 0');
  if (PROBE_LEDGER_CAN_EXECUTE !== false) p.push('CAN_EXECUTE promoted');
  if (PROBE_LEDGER_PROMOTION.upstreamCanPromote !== false)
    p.push('upstream must never promote');
  return p;
}
