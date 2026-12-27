/* Get lane B (2026-12-27): next keyless gateway legs.
 * Registry only — fetches nothing. Dated Deploy Preview
 * probe 2026-12-27 ~10:01 EST (parent record,
 * dated-probes-get-b-2026-12-27.ts): 6 legs
 * CONNECTION_TESTED for that date/leg only; commons.search
 * and loc.search UPSTREAM_ERROR (gateway 502, not retried,
 * not connection-tested). Never LIVE, never STAR-routing
 * authorized. Execution DISABLED.
 * Handler: netlify/functions/mti6-proxy-keyless-getb.mjs.
 * Detail: docs/API-GET-B-KEYLESS-2026-12-27.md.
 * Duplicates skipped: Frankfurter (fx.rates) and USAspending
 * (usaspending.awards) already gateway legs. REST Countries
 * skipped: official v5 docs require an API key on every
 * endpoint. CDC Socrata deferred: anonymous SODA works but
 * licence/methodology is per-dataset; needs a named allowlisted
 * dataset before wiring. */

export type ApiGetBState = 'CONNECTION_TESTED' | 'UPSTREAM_ERROR';
export const API_GET_B_TESTED_AT = '2026-12-27' as const;
export const API_GET_B_CAN_EXECUTE = false as const;

export interface ApiGetBLeg {
  action: string;
  provider: string;
  upstream: string;
  auth: 'KEYLESS';
  attribution: string;
  licence: string;
  fallback: string;
  state: ApiGetBState;
  probeOwed: string;
  truth: string;
}

const L = (l: Omit<ApiGetBLeg, 'auth'>): ApiGetBLeg =>
  ({ ...l, auth: 'KEYLESS' });
const CT = 'CONNECTION_TESTED' as const;
const UE = 'UPSTREAM_ERROR' as const;
const DONE = 'Answered Deploy Preview 2026-12-27 ~10:01 EST; recheck dated before relying';
const ERR = 'Gateway 502 UPSTREAM_ERROR on Deploy Preview 2026-12-27 ~10:01 EST; not retried, no fallback hop; later dated recheck only';

export const API_GET_B_LEGS: ApiGetBLeg[] = [
  L({ action: 'commons.search', provider: 'Wikimedia Commons', state: UE,
    upstream: 'https://commons.wikimedia.org/w/api.php (generator=search, namespace 6)',
    attribution: 'Wikimedia Commons + each file author',
    licence: 'Per file (CC/public domain); licence+artist carried, null = UNKNOWN',
    fallback: 'Openverse leg, then NO_DATA media rows (caller decision, no auto-hop on 429)',
    probeOwed: ERR,
    truth: 'File metadata/URLs only, no image bytes; descriptive User-Agent sent' }),
  L({ action: 'openverse.images', provider: 'Openverse', state: CT,
    upstream: 'https://api.openverse.org/v1/images/',
    attribution: 'Openverse + each creator (attribution string per row)',
    licence: 'Per work CC as reported; Openverse does not verify licence status',
    fallback: 'Wikimedia Commons leg, then NO_DATA media rows',
    probeOwed: DONE,
    truth: 'Anonymous limits (headers report 20/min, 200/day); guard far below; 429 hard stop' }),
  L({ action: 'openfda.enforcement', provider: 'openFDA', state: CT,
    upstream: 'https://api.fda.gov/{drug|food|device}/enforcement.json',
    attribution: 'openFDA / U.S. Food and Drug Administration',
    licence: 'CC0 unless otherwise noted (openFDA licence page)',
    fallback: 'NO_DATA enforcement rows; no substitute safety verdict',
    probeOwed: DONE,
    truth: 'Answered no-key on dated probe (official page publishes no-key limits 240/min + 1,000/day/IP beside a key-required line); unvalidated reports, not medical advice' }),
  L({ action: 'loc.search', provider: 'Library of Congress', state: UE,
    upstream: 'https://www.loc.gov/{photos|maps|books}/?fo=json',
    attribution: 'Library of Congress + item contributors',
    licence: 'Per item rights; Library generally does not own rights; null = UNKNOWN',
    fallback: 'Internet Archive / Open Library legs, then NO_DATA catalogue rows',
    probeOwed: ERR,
    truth: 'Official: no API key/authentication; JSON API 20 req/min, guard far below; format endpoints only' }),
  L({ action: 'sunrise.times', provider: 'Sunrise-Sunset.org', state: CT,
    upstream: 'https://api.sunrise-sunset.org/json',
    attribution: 'Sun data by Sunrise-Sunset.org (https://sunrise-sunset.org) — link required',
    licence: 'Free with required attribution link, reasonable volume',
    fallback: 'Local solar calculation seam if built, then NO_DATA sun times',
    probeOwed: DONE,
    truth: 'Computed UTC sun times; absent field null, never invented' }),
  L({ action: 'usgs.volcanoes', provider: 'USGS Volcano Hazards (HANS)', state: CT,
    upstream: 'https://volcanoes.usgs.gov/hans-public/api/volcano/getElevatedVolcanoes',
    attribution: 'U.S. Geological Survey Volcano Hazards Program',
    licence: 'US government data, public domain (credit USGS)',
    fallback: 'GDACS disasters leg, then NO_DATA volcano rows (GDACS is not a volcano alert substitute)',
    probeOwed: DONE,
    truth: 'Elevated-only list; empty = measured zero elevated, not UNKNOWN, not an all-clear' }),
  L({ action: 'swpc.kp', provider: 'NOAA SWPC', state: CT,
    upstream: 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json',
    attribution: 'NOAA / NWS Space Weather Prediction Center',
    licence: 'US government work, public domain',
    fallback: 'NO_DATA Kp rows; no substitute index invented',
    probeOwed: DONE,
    truth: '3-hour Kp periods, recent preliminary/revisable; absent Kp null, reported 0 is real' }),
  L({ action: 'grants.search', provider: 'Grants.gov', state: CT,
    upstream: 'https://api.grants.gov/v1/api/search2 (POST)',
    attribution: 'Grants.gov (official U.S. source)',
    licence: 'US federal listings, public; verify on official notice',
    fallback: 'USAspending awards leg (different data), then NO_DATA grant rows',
    probeOwed: DONE,
    truth: 'Official: authentication not required for search2; eligibility/amount null = UNKNOWN; no application, no return promised' }),
];

export const API_GET_B_SKIPPED = [
  { provider: 'Frankfurter', reason: 'Duplicate: fx.rates gateway leg already wired (keyless ECB reference).' },
  { provider: 'USAspending', reason: 'Duplicate: usaspending.awards gateway leg already wired and CONNECTION_TESTED 2026-12-27.' },
  { provider: 'REST Countries', reason: 'Not keyless: official v5 docs state every endpoint requires an API key (bearer); v1-v4 taken down. Needs owner-approved free signup before any leg.' },
  { provider: 'CDC Socrata (data.cdc.gov)', reason: 'Deferred: anonymous SODA access works (app token optional), but licence/methodology/suppression is per-dataset; wire only with a named allowlisted dataset and its terms recorded.' },
] as const;

export function apiGetBProblems(legs: ApiGetBLeg[] = API_GET_B_LEGS): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const l of legs) {
    if (seen.has(l.action)) problems.push(`duplicate ${l.action}`);
    seen.add(l.action);
    if (l.action === 'commons.search' || l.action === 'loc.search') {
      if (l.state !== 'UPSTREAM_ERROR' || !/502/.test(l.probeOwed)
        || !/not retried/.test(l.probeOwed))
        problems.push(`${l.action} must stay UPSTREAM_ERROR 502, not retried`);
    } else if (l.state !== 'CONNECTION_TESTED'
      || !/2026-12-27/.test(l.probeOwed))
      problems.push(`${l.action} state not dated-tested`);
    if (!l.probeOwed || !l.licence || !l.attribution || !l.fallback)
      problems.push(`${l.action} missing probe/licence/attribution/fallback`);
    if (/deepseek/i.test(l.action + l.provider)) problems.push('deepseek excluded');
  }
  if (legs.length !== 8) problems.push(`expected 8 legs, got ${legs.length}`);
  return problems;
}

export const API_GET_B_COUNTS = (() => {
  const byState: Record<string, number> = {};
  for (const l of API_GET_B_LEGS)
    byState[l.state] = (byState[l.state] ?? 0) + 1;
  return { total: API_GET_B_LEGS.length, byState,
    connectionTested: byState.CONNECTION_TESTED ?? 0,
    upstreamError: byState.UPSTREAM_ERROR ?? 0,
    liveClaims: 0, starRoutingAuthorized: 0,
    execution: 'DISABLED' as const };
})();
