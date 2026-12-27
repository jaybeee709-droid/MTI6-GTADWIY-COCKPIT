/* API lane B (2026-12-27): keyless database gateway legs.
 * Registry only — fetches nothing. All 8 legs answered on
 * Deploy Preview 2026-12-27 ~08:35 EST (parent record):
 * CONNECTION_TESTED for that date/leg only, never LIVE,
 * never STAR-routing authorized. Execution DISABLED.
 * Handler: netlify/functions/mti6-proxy-keylessdb.mjs.
 * Detail: docs/API-LANE-B-KEYLESS-DB-2026-12-27.md. */

export const API_LANE_B_STATE = 'CONNECTION_TESTED' as const;
export const API_LANE_B_TESTED_AT = '2026-12-27' as const;
export const API_LANE_B_CAN_EXECUTE = false as const;

export interface ApiLaneBLeg {
  action: string;
  provider: string;
  upstream: string;
  auth: 'KEYLESS';
  attribution: string;
  licence: string;
  state: typeof API_LANE_B_STATE;
  curlEvidence20261227: string;
  probeOwed: string;
  truth: string;
}

const L = (l: Omit<ApiLaneBLeg, 'auth' | 'state'>): ApiLaneBLeg =>
  ({ ...l, auth: 'KEYLESS', state: API_LANE_B_STATE });

export const API_LANE_B_LEGS: ApiLaneBLeg[] = [
  L({ action: 'edgar.submissions', provider: 'SEC EDGAR',
    upstream: 'https://data.sec.gov/submissions/CIK##########.json',
    attribution: 'SEC EDGAR', licence: 'US government filings, public; fair access <=10 req/s, declared User-Agent',
    curlEvidence20261227: 'HTTP 200, 163474 bytes, submissions shape confirmed',
    probeOwed: 'Answered Deploy Preview 2026-12-27 ~08:35 EST; recheck dated before relying',
    truth: 'Issuer-reported filings; observation only, no advice/execution' }),
  L({ action: 'usaspending.awards', provider: 'USAspending.gov',
    upstream: 'https://api.usaspending.gov/api/v2/search/spending_by_award/',
    attribution: 'USAspending.gov', licence: 'US federal spending data, public',
    curlEvidence20261227: 'TIMEOUT 20s, 0 bytes, no retry (2026-12-13 timeout also on record)',
    probeOwed: 'Answered Deploy Preview 2026-12-27 ~08:35 EST (earlier curl timeouts superseded); recheck dated',
    truth: 'Obligations != outlays; null amount = NO_DATA, never $0' }),
  L({ action: 'nyc.socrata', provider: 'NYC Open Data (Socrata)',
    upstream: 'https://data.cityofnewyork.us/resource/{dataset}.json',
    attribution: 'NYC Open Data / dataset owner', licence: 'Per dataset; unstated = HOLD, never assumed CC',
    curlEvidence20261227: 'HTTP 200, 1740 bytes (h9gi-nx95, $limit=2)',
    probeOwed: 'Answered Deploy Preview 2026-12-27 ~08:35 EST; per-dataset licence still gates reuse',
    truth: 'Anonymous shared throttle; structured $where only; null = UNKNOWN' }),
  L({ action: 'digitraffic.marine', provider: 'Digitraffic Marine',
    upstream: 'https://meri.digitraffic.fi/api/{ais/v1/locations|port-call/v1/port-calls|sse/v1/measurements}',
    attribution: 'Source: Fintraffic, Digitraffic Marine', licence: 'CC BY 4.0; Digitraffic-User header + gzip required',
    curlEvidence20261227: 'HTTP 406 gzip-required (handler sets Accept-Encoding: gzip); shape unmeasured',
    probeOwed: 'Answered Deploy Preview 2026-12-27 ~08:35 EST; recheck dated',
    truth: 'Finland/Baltic only; aggregate counts, no vessel identifiers' }),
  L({ action: 'crossref.work', provider: 'Crossref',
    upstream: 'https://api.crossref.org/works/{doi}',
    attribution: 'Crossref', licence: 'Bibliographic facts; abstract/full text rights-holder\'s',
    curlEvidence20261227: 'HTTP 200, 13648 bytes (DOI work shape)',
    probeOwed: 'Answered Deploy Preview 2026-12-27 ~08:35 EST; 429 hard stop, no fallback hop',
    truth: 'Retracted null = UNKNOWN, not clean; cited-by Crossref-only' }),
  L({ action: 'arxiv.search', provider: 'arXiv',
    upstream: 'https://export.arxiv.org/api/query',
    attribution: 'arXiv.org', licence: 'Metadata CC0; e-print licence is author\'s',
    curlEvidence20261227: 'HTTP 200, 2962 bytes Atom (id_list shape)',
    probeOwed: 'Answered Deploy Preview 2026-12-27 ~08:35 EST; 429 hard stop, no fallback hop',
    truth: 'Preprints not peer-reviewed; cited-by null, never 0' }),
  L({ action: 'openalex.work', provider: 'OpenAlex',
    upstream: 'https://api.openalex.org/works/{doi|W-id}',
    attribution: 'OpenAlex', licence: 'Metadata CC0',
    curlEvidence20261227: 'HTTP 200, 32217 bytes (DOI work shape)',
    probeOwed: 'Answered Deploy Preview 2026-12-27 ~08:35 EST; 429 hard stop, no fallback hop',
    truth: 'Cited-by OpenAlex-reported only; retracted null = UNKNOWN' }),
  L({ action: 'fred.csv', provider: 'FRED public CSV',
    upstream: 'https://fred.stlouisfed.org/graph/fredgraph.csv',
    attribution: 'FRED, Federal Reserve Bank of St. Louis', licence: 'Per-series; check series page before reuse',
    curlEvidence20261227: 'TIMEOUT 20s, 0 bytes, no retry',
    probeOwed: 'Answered Deploy Preview 2026-12-27 ~08:35 EST via gateway (direct CSV timed out ~08:02 same day); recheck dated',
    truth: '"." = not reported -> null, never zero; keyed fred.series separate' }),
];

export function apiLaneBProblems(legs: ApiLaneBLeg[] = API_LANE_B_LEGS): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const l of legs) {
    if (seen.has(l.action)) problems.push(`duplicate ${l.action}`);
    seen.add(l.action);
    if (l.state !== 'CONNECTION_TESTED') problems.push(`${l.action} state not dated-tested`);
    if (!l.probeOwed || !l.licence || !l.attribution) problems.push(`${l.action} missing probe/licence/attribution`);
    if (/live|connected/i.test(l.truth) && !/not|never/i.test(l.truth))
      problems.push(`${l.action} live claim`);
  }
  if (legs.length !== 8) problems.push(`expected 8 legs, got ${legs.length}`);
  return problems;
}
