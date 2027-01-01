/**
 * Probe ledger Jan 1, 2027 — Lane A dated probes of the 5 keyless legs in
 * src/research-20270101.ts. Each probeUrl was requested exactly ONCE on
 * 2027-01-01 via `curl -sS -m 15` (keyless public GET, no signup, no key,
 * no retry). Evidence recorded: HTTP status, content-type, byte count,
 * sha256 prefix, and shape keys/counts only — no payload values stored,
 * and for ORCAPOT no IP list stored (count + hash only).
 *
 * Honesty rules: CONNECTION_TESTED only on HTTP 200 + parseable expected
 * shape; anything else is FAIL/UNKNOWN, never upgraded. A dated probe is
 * not LIVE: UOGW is a daily snapshot, PerilScore a static versioned
 * dataset, ORCAPOT a rolling 30-day alert-only signal, Sofia surface-only
 * with official reuse terms still unread. CoinMarketCap returned 429:
 * hard stop, no retry was made. Execution stays disabled everywhere.
 */
export const PROBE_LEDGER20270101_DATE = '2027-01-01' as const;
export const PROBE_LEDGER20270101_CAN_EXECUTE = false as const;
export const PROBE_LEDGER20270101_METHOD =
  'GET once via curl -sS -m 15, keyless public, no signup/key, no retry' as const;

export type ProbeState20270101 = 'CONNECTION_TESTED' | 'FAIL' | 'UNKNOWN';

export interface ProbeEntry20270101 {
  id: string;
  name: string;
  probeUrl: string;
  probedOn: '2027-01-01';
  method: typeof PROBE_LEDGER20270101_METHOD;
  httpStatus: number;
  contentType: string;
  bytes: number;
  /** First 16 hex chars of the body sha256; body itself is not stored. */
  sha256Prefix16: string;
  state: ProbeState20270101;
  /** Shape keys / structural counts only — never payload values. */
  shapeKeys: readonly string[];
  shapeNote: string;
  freshnessLabel: string;
  notes: string;
  liveClaim: false;
  canExecute: false;
}

const entry = (
  e: Omit<ProbeEntry20270101, 'probedOn' | 'method' | 'liveClaim' | 'canExecute'>,
): ProbeEntry20270101 => ({
  ...e,
  probedOn: PROBE_LEDGER20270101_DATE,
  method: PROBE_LEDGER20270101_METHOD,
  liveClaim: false,
  canExecute: false,
});

export const PROBE_LEDGER20270101: readonly ProbeEntry20270101[] = [
  entry({
    id: 'coinmarketcap.keyless',
    name: 'CoinMarketCap Keyless Public API',
    probeUrl: 'https://pro-api.coinmarketcap.com/public-api/v2/simple/price?symbol=BTC,ETH&convert=USD',
    httpStatus: 429,
    contentType: 'application/json',
    bytes: 371,
    sha256Prefix16: '6f7ad4de24a4ecf8',
    state: 'FAIL',
    shapeKeys: [
      'status', 'status.credit_count', 'status.elapsed',
      'status.error_code', 'status.error_message', 'status.timestamp',
    ],
    shapeNote: 'JSON error envelope only; no price keys present. Error message value not stored.',
    freshnessLabel: 'FAIL 2027-01-01 — no data retrieved, never LIVE',
    notes:
      'HTTP 429 rate limit on the single probe = hard stop, no retry made. ' +
      'Shared egress IP pool may be throttled; licence UNKNOWN for keyless/commercial ' +
      '(personal/prototype only until terms verified); never sole provider. ' +
      'Stays CONFIGURED_UNTESTED in research-20270101 until a later dated probe returns 200.',
  }),
  entry({
    id: 'uogw.weather',
    name: 'UOGW Unified Open Global Weather',
    probeUrl: 'https://raw.githubusercontent.com/Midwest-Stratospheric/Unified-Open-Global-Weather/main/data/latest/hub-endpoints.json',
    httpStatus: 200,
    contentType: 'text/plain; charset=utf-8',
    bytes: 3040,
    sha256Prefix16: '00a3c9bb6d610275',
    state: 'CONNECTION_TESTED',
    shapeKeys: [
      'anomaly_guide', 'charts', 'data_hub', 'date_utc', 'endpoints',
      'generated_at_utc', 'raw_base', 'repository', 'schema',
      'endpoints.anomaly_methods', 'endpoints.anomaly_report',
      'endpoints.casey_hourly', 'endpoints.catalog', 'endpoints.charts_markdown',
      'endpoints.charts_status', 'endpoints.global_cities',
      'endpoints.ndbc_realtime', 'endpoints.research_summary',
      'endpoints.rolling_baseline', 'endpoints.science_analytics',
      'endpoints.science_package',
    ],
    shapeNote: 'JSON body (served as text/plain by raw host) parsed; 9 top-level keys, 12 endpoint keys. Values not stored.',
    freshnessLabel: 'DAILY SNAPSHOT — never LIVE, never warnings; show payload date_utc',
    notes:
      'Hub-endpoints index only was probed, not the datasets behind it. ' +
      'CC BY 4.0 curated layer with attribution; anomaly flags research-only, not NWS warnings; ' +
      'cache, no polling (files change daily).',
  }),
  entry({
    id: 'perilscore.hazard',
    name: 'PerilScore open hazard',
    probeUrl: 'https://api.perilscore.com/v1/lookup?lat=40.015&lon=-105.2705',
    httpStatus: 200,
    contentType: 'application/json',
    bytes: 10815,
    sha256Prefix16: '28411baf0f039c6e',
    state: 'CONNECTION_TESTED',
    shapeKeys: [
      'coastal_proximity', 'confidence', 'county', 'data_source',
      'dataset_version', 'disclaimer', 'explorer_url', 'fire_stations',
      'formatted_address', 'h3_cell', 'hazards', 'latitude', 'links',
      'location', 'longitude', 'mode', 'notes', 'observed_at', 'rights_tier',
      'schema_version', 'source', 'state', 'success', 'summary',
      'hazards.earthquake', 'hazards.flood', 'hazards.hail',
      'hazards.hurricane', 'hazards.tornado', 'hazards.wildfire',
    ],
    shapeNote: 'JSON parsed; 24 top-level keys, 6 hazard keys, fire_stations array present. Values not stored; nulls in payload stay null, never zero-filled.',
    freshnessLabel: 'STATIC VERSIONED DATASET — never LIVE; pin dataset_version',
    notes:
      'CC BY 4.0 with credit; US only, gaps named; screening only, ' +
      'not insurance/underwriting. Stay well under ~30/IP/min soft ceiling.',
  }),
  entry({
    id: 'sofia.gtfs',
    name: 'Sofia GTFS / GTFS-RT (surface only)',
    probeUrl: 'https://gtfs.sofiatraffic.bg/api/v1/vehicle-positions',
    httpStatus: 200,
    contentType: 'application/octet-stream',
    bytes: 40977,
    sha256Prefix16: '75a77712f4d2622f',
    state: 'CONNECTION_TESTED',
    shapeKeys: [
      'protobuf field 1 (header) x1',
      'protobuf field 2 (entity) x358',
    ],
    shapeNote:
      'Binary body; top-level protobuf wire walk consumed all 40977 bytes ' +
      '(1 header field + 358 entity fields). Wire-level shape only — ' +
      'positions were not decoded and no vehicle data is stored.',
    freshnessLabel: 'CONNECTION_TESTED 2027-01-01 (wire-level) — surface vehicles only, freshness not decoded, never claim LIVE or metro',
    notes:
      'Official reuse terms still unread (captcha) — verification owed before any ' +
      'redistribution claim; CC BY 4.0 is secondary-indicated only. Metro absent from ' +
      'realtime = timetable/NO_DATA, never interpolated. Self-cap >=30s per feed.',
  }),
  entry({
    id: 'orcapot.aibot',
    name: 'ORCAPOT AI-bot IP feed (alert-only)',
    probeUrl: 'https://orcapot.com/api/v1/public/aibot',
    httpStatus: 200,
    contentType: 'text/plain; charset=utf-8',
    bytes: 18190,
    sha256Prefix16: '2c20c370785309d9',
    state: 'CONNECTION_TESTED',
    shapeKeys: [
      'plain-text lines: 1314',
      'ipv4_or_cidr lines: 1314',
    ],
    shapeNote:
      'Plain-text list, not JSON: all 1314 lines classified IPv4/CIDR-shaped. ' +
      'Count + hash + date only — the IP list itself is not stored anywhere in MTI6.',
    freshnessLabel: 'ROLLING 30-DAY WINDOW — never LIVE',
    notes:
      'Alert-only: licence UNSTATED/UNKNOWN, no redistribution, no auto-block, ' +
      'no permanent blocklist. Honeypot-decoy hits are not proven malice. ' +
      'Self-cap daily fetch, expire with the 30-day window.',
  }),
];

export const PROBE_LEDGER20270101_COUNTS = {
  total: PROBE_LEDGER20270101.length,
  connectionTested: PROBE_LEDGER20270101.filter((e) => e.state === 'CONNECTION_TESTED').length,
  fail: PROBE_LEDGER20270101.filter((e) => e.state === 'FAIL').length,
  unknown: PROBE_LEDGER20270101.filter((e) => e.state === 'UNKNOWN').length,
} as const;

const EXPECTED_IDS = [
  'coinmarketcap.keyless', 'uogw.weather', 'perilscore.hazard',
  'sofia.gtfs', 'orcapot.aibot',
] as const;

export function validateProbeLedger20270101(): string[] {
  const e: string[] = [];
  const c = PROBE_LEDGER20270101_COUNTS;
  if (c.total !== 5) e.push(`total!=5 (${c.total})`);
  if (c.connectionTested + c.fail + c.unknown !== c.total) e.push('counts do not sum to total');
  const ids = PROBE_LEDGER20270101.map((x) => x.id);
  if (new Set(ids).size !== ids.length) e.push('duplicate ids');
  for (const id of EXPECTED_IDS) if (!ids.includes(id)) e.push(`missing ${id}`);
  for (const x of PROBE_LEDGER20270101) {
    if (x.probedOn !== '2027-01-01') e.push(`undated ${x.id}`);
    if (!x.probeUrl.startsWith('https://')) e.push(`probeUrl ${x.id}`);
    if (x.liveClaim || x.canExecute) e.push(`live/execute claim ${x.id}`);
    if (/^LIVE\b/.test(x.freshnessLabel)) e.push(`freshness LIVE claim ${x.id}`);
    if (x.bytes <= 0 || !x.contentType || !/^[0-9a-f]{16}$/.test(x.sha256Prefix16)) {
      e.push(`evidence incomplete ${x.id}`);
    }
    if (x.state === 'CONNECTION_TESTED' && (x.httpStatus !== 200 || x.shapeKeys.length === 0)) {
      e.push(`CONNECTION_TESTED without 200+shape ${x.id}`);
    }
    if (x.state !== 'CONNECTION_TESTED' && x.httpStatus === 200 && x.shapeKeys.length > 0) {
      e.push(`200+shape not CONNECTION_TESTED ${x.id}`);
    }
  }
  const byId = (id: string) => PROBE_LEDGER20270101.find((x) => x.id === id);
  const cmc = byId('coinmarketcap.keyless');
  if (!cmc || cmc.httpStatus !== 429 || cmc.state !== 'FAIL' || !/hard stop, no retry/.test(cmc.notes)) {
    e.push('CMC 429 hard-stop FAIL not recorded honestly');
  }
  for (const id of ['uogw.weather', 'perilscore.hazard', 'orcapot.aibot']) {
    const x = byId(id);
    if (!x || !/never LIVE/.test(x.freshnessLabel)) e.push(`${id} must be never LIVE`);
  }
  const orca = byId('orcapot.aibot');
  if (!orca || !/alert-only/i.test(orca.notes) || !/not stored/.test(orca.shapeNote)) {
    e.push('ORCAPOT alert-only / list-not-stored missing');
  }
  if (orca && orca.shapeKeys.some((k) => /\d{1,3}(\.\d{1,3}){3}/.test(k))) {
    e.push('ORCAPOT shapeKeys leak an IP literal');
  }
  const sofia = byId('sofia.gtfs');
  if (!sofia || !/terms still unread/.test(sofia.notes) || !/surface/.test(sofia.freshnessLabel)) {
    e.push('Sofia terms-owed / surface-only note missing');
  }
  return e;
}
