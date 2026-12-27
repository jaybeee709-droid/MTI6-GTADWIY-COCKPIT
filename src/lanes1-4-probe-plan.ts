/* Lanes 1-2 dated probe plan (2026-12-27, base 6e831e7).
 *
 * Audit first, no duplication: the gateway catalog/read actions
 * below ALREADY exist (netlify/functions/mti6-proxy-universal.mjs
 * CATALOG_LEGS + keyless legs, mti6-proxy-newapis.mjs,
 * mti6-proxy-flights.mjs, transit/weather/camera handlers) and
 * src/avatar-realistic-apis.ts / src/api-full-hookup-matrix.ts
 * already record KEY_STORED. What was missing:
 *  - Lane 1: src/api-hookup-probes.ts has NO probe definition
 *    for the six KEY_STORED voice/avatar catalogs, so a dated
 *    catalog answer had no shape/source classifier to pass.
 *  - Lane 2: several api-hookup-probes rows still say
 *    NOT_CONNECTED/"no key yet" (GNews, OpenChargeMap, ...)
 *    although the 2026-12-26 evening census + matrix record
 *    KEY_STORED; OpenSky / MTA GTFS-RT / OSRM gateway actions
 *    have no probe definition at all; Transport for NSW is
 *    KEY_STORED on record with NO gateway action and NO env
 *    NAME in the repo, so it is STATUS_ONLY here — no action
 *    or env name is invented for it.
 * This module is the plan + pure classifier only. It makes NO
 * network call, reads NO env value, holds NO key, spends NO
 * credits/minutes, and runs no inference/session/TTS/STT.
 *
 * Truth rules: KEY_STORED != connected. Only a dated,
 * source-matched, shape-matched measured envelope promotes a
 * leg, and only to CONNECTION_TESTED for that date — never
 * LIVE, never STAR-routing authorized. 429/402/quota is a
 * HARD STOP (NEVER_AUTO retry; later batch steps NOT_RUN).
 * Execution DISABLED. DeepSeek excluded. */

export type Lanes14Lane = 1 | 2;
export type Lanes14Category =
  | 'voice-avatar-catalog' | 'news' | 'civic' | 'weather'
  | 'aircraft' | 'transit' | 'traffic';
export type Lanes14Access = 'CATALOG_ONLY' | 'READ_ONLY' | 'STATUS_ONLY';
export type Lanes14RecordedState =
  | 'KEY_STORED_NOT_CONNECTED'
  | 'KEY_STORED_NO_GATEWAY_ACTION'
  | 'RECORDED_LIVE_NOT_REMEASURED'
  | 'CONFIGURED_UNTESTED'
  | 'UNKNOWN_NOT_REMEASURED'
  | 'NOT_CONNECTED_NO_GATEWAY_ACTION'
  | 'NOT_CONNECTED_NO_KEY';

export type Lanes14ShapeKind =
  | 'array' | 'nonNegInt' | 'positiveNumber' | 'finiteNumber'
  | 'nonEmptyString' | 'boolean' | 'trueBoolean';
export interface Lanes14ShapeCheck { path: string; kind: Lanes14ShapeKind }

export interface Lanes14Probe {
  id: string;
  lane: Lanes14Lane;
  category: Lanes14Category;
  provider: string;
  /** Verified existing gateway action, or null = status-only. */
  action: string | null;
  access: Lanes14Access;
  recordedState: Lanes14RecordedState;
  /** Env NAME only, never a value. Null = keyless/none recorded. */
  envName: string | null;
  payload: Record<string, unknown> | null;
  expectedSource: string | null;
  shape: Lanes14ShapeCheck[];
  stateEquals: string | null;
  quotaCaution: string;
  note: string;
  execution: 'DISABLED';
  liveClaim: false;
  remeasured: false;
}

type Input = Omit<Lanes14Probe,
  'execution' | 'liveClaim' | 'remeasured' | 'stateEquals' | 'envName'>
  & Partial<Pick<Lanes14Probe, 'stateEquals' | 'envName'>>;
const P = (i: Input): Lanes14Probe => ({
  stateEquals: null, envName: null, ...i,
  execution: 'DISABLED', liveClaim: false, remeasured: false,
});
const S = (path: string, kind: Lanes14ShapeKind): Lanes14ShapeCheck =>
  ({ path, kind });
const NYC = { lat: 40.71, lon: -74.01 };
/* Catalog envelope shape from handleCatalogLeg: state CATALOG,
 * count + bounded items, connectionTested date stamped server
 * side. count 0 classifies MEASURED_NO_DATA (see classifier). */
const CATALOG_SHAPE = [S('count', 'nonNegInt'), S('items', 'array')];
const RESULTS_SHAPE = [S('results', 'array')];

export const LANES1_4_PROBES: Lanes14Probe[] = [
  /* ---- Lane 1: KEY_STORED voice/avatar catalogs only ---- */
  P({ id: 'simli-faces', lane: 1, category: 'voice-avatar-catalog',
    provider: 'Simli', action: 'simli.faces', access: 'CATALOG_ONLY',
    recordedState: 'KEY_STORED_NOT_CONNECTED', envName: 'MTI6_SIMLI_API_KEY',
    payload: {}, expectedSource: 'simli', shape: CATALOG_SHAPE,
    stateEquals: 'CATALOG',
    quotaCaution: 'Face catalog list only; never start a session or spend free minutes.',
    note: 'Key stored 2026-12-26 evening (presence only), not connected. Dated catalog ok = CONNECTION_TESTED for the key leg only.' }),
  P({ id: 'tavus-replicas', lane: 1, category: 'voice-avatar-catalog',
    provider: 'Tavus', action: 'tavus.replicas', access: 'CATALOG_ONLY',
    recordedState: 'KEY_STORED_NOT_CONNECTED', envName: 'MTI6_TAVUS_API_KEY',
    payload: {}, expectedSource: 'tavus', shape: CATALOG_SHAPE,
    stateEquals: 'CATALOG',
    quotaCaution: 'Replica catalog list only; never create a conversation (30s minimum charge reported).',
    note: 'Key stored 2026-12-26 evening, not connected; catalog only, no CVI session.' }),
  P({ id: 'anam-avatars', lane: 1, category: 'voice-avatar-catalog',
    provider: 'Anam', action: 'anam.avatars', access: 'CATALOG_ONLY',
    recordedState: 'KEY_STORED_NOT_CONNECTED', envName: 'MTI6_ANAM_API_KEY',
    payload: {}, expectedSource: 'anam', shape: CATALOG_SHAPE,
    stateEquals: 'CATALOG',
    quotaCaution: 'Avatar catalog list only (perPage 5 server-side); never start a session.',
    note: 'Key stored 2026-12-26 evening, not connected; free tier non-commercial/watermarked.' }),
  P({ id: 'elevenlabs-voices', lane: 1, category: 'voice-avatar-catalog',
    provider: 'ElevenLabs', action: 'elevenlabs.voices', access: 'CATALOG_ONLY',
    recordedState: 'KEY_STORED_NOT_CONNECTED', envName: 'MTI6_ELEVENLABS_API_KEY',
    payload: {}, expectedSource: 'elevenlabs', shape: CATALOG_SHAPE,
    stateEquals: 'CATALOG',
    quotaCaution: 'Voice catalog list only; never synthesize speech or spend credits.',
    note: 'Key stored 2026-12-26 evening, not connected; free tier non-commercial.' }),
  P({ id: 'deepgram-projects', lane: 1, category: 'voice-avatar-catalog',
    provider: 'Deepgram', action: 'deepgram.projects', access: 'CATALOG_ONLY',
    recordedState: 'KEY_STORED_NOT_CONNECTED', envName: 'MTI6_DEEPGRAM_API_KEY',
    payload: {}, expectedSource: 'deepgram', shape: CATALOG_SHAPE,
    stateEquals: 'CATALOG',
    quotaCaution: 'Project catalog list only; never transcribe or synthesize (credit spend).',
    note: 'Key stored 2026-12-26 evening, not connected. Empty project list = MEASURED_NO_DATA, still key-accepted evidence, not a voice claim.' }),
  P({ id: 'cartesia-voices', lane: 1, category: 'voice-avatar-catalog',
    provider: 'Cartesia', action: 'cartesia.voices', access: 'CATALOG_ONLY',
    recordedState: 'KEY_STORED_NOT_CONNECTED', envName: 'MTI6_CARTESIA_API_KEY',
    payload: {}, expectedSource: 'cartesia', shape: CATALOG_SHAPE,
    stateEquals: 'CATALOG',
    quotaCaution: 'Voice catalog list only (limit 5 server-side); never synthesize or spend credits.',
    note: 'Key stored 2026-12-26 evening, not connected; free tier non-commercial.' }),

  /* ---- Lane 2: news ---- */
  P({ id: 'guardian-search', lane: 2, category: 'news',
    provider: 'The Guardian', action: 'guardian.search', access: 'READ_ONLY',
    recordedState: 'KEY_STORED_NOT_CONNECTED', envName: 'MTI6_GUARDIAN_API_KEY',
    payload: { q: 'technology', pageSize: 1 }, expectedSource: 'guardian',
    shape: RESULTS_SHAPE,
    quotaCaution: 'Free developer tier; one smallest headlines read; 429 hard stop.',
    note: 'Key stored 2026-12-24, gateway leg wired, not connection-tested until dated probe.' }),
  P({ id: 'gnews-headlines', lane: 2, category: 'news',
    provider: 'GNews', action: 'gnews.topHeadlines', access: 'READ_ONLY',
    recordedState: 'KEY_STORED_NOT_CONNECTED', envName: 'MTI6_GNEWS_API_KEY',
    payload: { limit: 1 }, expectedSource: 'gnews', shape: RESULTS_SHAPE,
    quotaCaution: 'Free ~100/day; limit 1; 429 hard stop, never auto-retry.',
    note: 'KEY_STORED 2026-12-26 evening census; supersedes stale NOT_CONNECTED/"no key yet" probe row. Not connected until dated probe.' }),

  /* ---- Lane 2: civic ---- */
  P({ id: 'courtlistener-search', lane: 2, category: 'civic',
    provider: 'CourtListener', action: 'courtlistener.search', access: 'READ_ONLY',
    recordedState: 'KEY_STORED_NOT_CONNECTED', envName: 'MTI6_COURTLISTENER_API_KEY',
    payload: { q: 'technology', limit: 1 }, expectedSource: 'courtlistener',
    shape: RESULTS_SHAPE,
    quotaCaution: 'Free key; one smallest public-case search; 429 hard stop.',
    note: 'KEY_STORED 2026-12-26 evening; public case observation only, not legal advice.' }),
  P({ id: 'congress-bills', lane: 2, category: 'civic',
    provider: 'Congress.gov', action: 'congress.bills', access: 'READ_ONLY',
    recordedState: 'KEY_STORED_NOT_CONNECTED', envName: 'MTI6_CONGRESS_API_KEY',
    payload: { limit: 1 }, expectedSource: 'congress', shape: RESULTS_SHAPE,
    quotaCaution: 'Free key; limit 1; 429 hard stop.',
    note: 'Key present 2026-12-26 evening census; not connected until dated probe.' }),
  P({ id: 'census-population', lane: 2, category: 'civic',
    provider: 'Census ACS', action: 'census.population', access: 'READ_ONLY',
    recordedState: 'KEY_STORED_NOT_CONNECTED', envName: 'MTI6_CENSUS_API_KEY',
    payload: { state: '36' }, expectedSource: 'census', shape: RESULTS_SHAPE,
    quotaCaution: 'Free key; one state read; ACS figures are dated estimates, never live counts.',
    note: 'Key present 2026-12-26 evening census; not connected until dated probe.' }),

  /* ---- Lane 2: weather / environment ---- */
  P({ id: 'openweather-current', lane: 2, category: 'weather',
    provider: 'OpenWeather', action: 'openweather.current', access: 'READ_ONLY',
    recordedState: 'RECORDED_LIVE_NOT_REMEASURED', envName: 'MTI6_OPENWEATHER_API_KEY',
    payload: { ...NYC, units: 'metric' }, expectedSource: 'openweather',
    shape: [S('temp', 'finiteNumber')],
    quotaCaution: 'Free current weather only, never One Call; one fixed point.',
    note: 'Measured LIVE via gateway 2026-12-18 on record; not remeasured here, recheck dated before relying.' }),
  P({ id: 'openaq-locations', lane: 2, category: 'weather',
    provider: 'OpenAQ', action: 'openaq.locations', access: 'READ_ONLY',
    recordedState: 'KEY_STORED_NOT_CONNECTED', envName: 'MTI6_OPENAQ_API_KEY',
    payload: { ...NYC, limit: 1 }, expectedSource: 'openaq',
    shape: [S('locations', 'array')],
    quotaCaution: 'Free key 60/min recorded; limit 1; 429 hard stop.',
    note: 'Key stored 2026-12-24, not connected; one home (Netlify), no app-box duplicate.' }),

  /* ---- Lane 2: aircraft ---- */
  P({ id: 'adsb-lol-flights', lane: 2, category: 'aircraft',
    provider: 'adsb.lol (keyless)', action: 'flights.nearby', access: 'READ_ONLY',
    recordedState: 'UNKNOWN_NOT_REMEASURED',
    payload: { ...NYC, dist: 25 }, expectedSource: 'adsb.lol',
    shape: [S('aircraft', 'array')],
    quotaCaution: 'Keyless community feed; small radius, never poll; 429 hard stop.',
    note: 'Empty aircraft array is an answered observation, never invented traffic. Keyless ok proves no key.' }),
  P({ id: 'opensky-states', lane: 2, category: 'aircraft',
    provider: 'OpenSky Network (keyless)', action: 'opensky.states', access: 'READ_ONLY',
    recordedState: 'CONFIGURED_UNTESTED',
    payload: { lamin: 40.4, lomin: -74.3, lamax: 41.0, lomax: -73.7 },
    expectedSource: 'opensky', shape: [S('aircraft', 'array')],
    quotaCaution: 'Keyless anonymous limits are tight; one small bbox, never poll; 429 hard stop.',
    note: 'Gateway leg wired; proxy record says OpenSky was unreachable from the host twice, so untested here. states:null = UNKNOWN count, never zero.' }),

  /* ---- Lane 2: transit ---- */
  P({ id: 'transitland-stops', lane: 2, category: 'transit',
    provider: 'Transitland', action: 'transit.stopsNear', access: 'READ_ONLY',
    recordedState: 'RECORDED_LIVE_NOT_REMEASURED', envName: 'TRANSITLAND_API_KEY',
    payload: { ...NYC, radius: 500, limit: 1 }, expectedSource: 'transitland',
    shape: [S('stops', 'array')],
    quotaCaution: 'Monthly quota; limit 1; 429 hard stop until reset.',
    note: 'Recorded live before, not remeasured; stops only, no journey routing probed.' }),
  P({ id: 'mta-gtfs-rt', lane: 2, category: 'transit',
    provider: 'MTA GTFS Realtime (keyless)', action: 'mta.gtfsRt', access: 'READ_ONLY',
    recordedState: 'CONFIGURED_UNTESTED',
    payload: { feed: 'subway-1234567' }, expectedSource: 'mta-gtfs-rt',
    shape: [S('bytes', 'positiveNumber')], stateEquals: 'PREDICTED',
    quotaCaution: 'Keyless protobuf feed; one feed read, never poll; 429 hard stop.',
    note: 'Gateway leg wired, no dated probe on record. Arrivals are PREDICTED, never live positions.' }),
  P({ id: 'transport-nsw', lane: 2, category: 'transit',
    provider: 'Transport for NSW', action: 'cameras.nsw', access: 'READ_ONLY',
    recordedState: 'KEY_STORED_NOT_CONNECTED', envName: 'MTI6_NSW_API_KEY',
    payload: { limit: 1 }, expectedSource: 'transport-nsw', shape: RESULTS_SHAPE,
    quotaCaution: 'Free key, limit 1 camera-metadata read; stills only, never live video; 429 hard stop.',
    note: 'Key stored in Netlify 2026-12-26 (MTI6_NSW_API_KEY, presence only). Gateway leg cameras.nsw wired 2026-12-27; not connected until its dated probe answers.' }),

  /* ---- Lane 2: traffic ---- */
  P({ id: 'windy-cameras', lane: 2, category: 'traffic',
    provider: 'Windy webcams', action: 'cameras.windy', access: 'READ_ONLY',
    recordedState: 'RECORDED_LIVE_NOT_REMEASURED', envName: 'MTI6_WINDY_API_KEY',
    payload: { ...NYC, radiusKm: 10, limit: 1 }, expectedSource: 'windy',
    shape: [S('webcams', 'array')],
    quotaCaution: 'limit 1; free image URLs expire ~10 min, never cache/republish.',
    note: 'Recorded live 2026-12-18, not remeasured. Stills are dated, never LIVE VIDEO.' }),
  P({ id: 'osrm-route', lane: 2, category: 'traffic',
    provider: 'OSRM (keyless)', action: 'osrm.route', access: 'READ_ONLY',
    recordedState: 'CONFIGURED_UNTESTED',
    payload: { fromLat: 40.71, fromLon: -74.01, toLat: 40.78, toLon: -73.97 },
    expectedSource: 'osrm',
    shape: [S('distanceM', 'positiveNumber')], stateEquals: 'PREDICTED',
    quotaCaution: 'Public demo router, fair use; one short route; 429 hard stop.',
    note: 'Gateway leg wired, untested. Duration is PREDICTED with no live traffic.' }),
  P({ id: 'mapbox-geocode', lane: 2, category: 'traffic',
    provider: 'Mapbox temporary geocode', action: 'mapbox.geocodeTemporary',
    access: 'READ_ONLY', recordedState: 'KEY_STORED_NOT_CONNECTED',
    envName: 'MTI6_MAPBOX_PUBLIC_TOKEN',
    payload: { query: 'New York', limit: 1 }, expectedSource: 'mapbox',
    shape: [S('features', 'array')], stateEquals: 'TEMPORARY_RESULT',
    quotaCaution: 'Temporary geocoding only; results must not be stored.',
    note: 'Public token stored 2026-12-24, not connected. Geocode leg only — proves nothing about Mapbox traffic tiles.' }),
  P({ id: 'openchargemap-poi', lane: 2, category: 'traffic',
    provider: 'OpenChargeMap', action: 'openchargemap.poi', access: 'READ_ONLY',
    recordedState: 'KEY_STORED_NOT_CONNECTED', envName: 'MTI6_OPENCHARGEMAP_API_KEY',
    payload: { limit: 1 }, expectedSource: 'openchargemap', shape: RESULTS_SHAPE,
    quotaCaution: 'Free key; limit 1 EV-charging POI read; 429 hard stop.',
    note: 'KEY_STORED 2026-12-26 evening; supersedes stale NOT_CONNECTED probe row. Availability is as reported, never guaranteed.' }),
  P({ id: 'tomtom-traffic', lane: 2, category: 'traffic',
    provider: 'TomTom Traffic', action: 'tomtom.flow', access: 'READ_ONLY',
    recordedState: 'NOT_CONNECTED_NO_KEY', envName: 'MTI6_TOMTOM_API_KEY',
    payload: { lat: 40.71, lon: -74.01 }, expectedSource: 'tomtom',
    shape: [S('currentSpeedKmh', 'finiteNumber')],
    quotaCaution: 'Leg wired 2026-12-27 (fifty lane 4); no account/key on record, answers NOT_CONFIGURED until owner places MTI6_TOMTOM_API_KEY. No signup authorized here.',
    note: 'Wired is not connected; dated probe owed after key placement. OSRM routing carries meanwhile; no traffic claim until measured.' }),
];

export function lanes14ProbeById(id: string): Lanes14Probe | null {
  return LANES1_4_PROBES.find((p) => p.id === id) ?? null;
}

export const LANES1_4_PROBE_COUNTS = (() => {
  const byLane = { 1: 0, 2: 0 } as Record<Lanes14Lane, number>;
  const byCategory = {} as Record<string, number>;
  const byState = {} as Record<string, number>;
  const byAccess = {} as Record<string, number>;
  for (const p of LANES1_4_PROBES) {
    byLane[p.lane] += 1;
    byCategory[p.category] = (byCategory[p.category] ?? 0) + 1;
    byState[p.recordedState] = (byState[p.recordedState] ?? 0) + 1;
    byAccess[p.access] = (byAccess[p.access] ?? 0) + 1;
  }
  return {
    total: LANES1_4_PROBES.length,
    byLane, byCategory, byState, byAccess,
    withAction: LANES1_4_PROBES.filter((p) => p.action !== null).length,
    statusOnly: LANES1_4_PROBES.filter((p) => p.access === 'STATUS_ONLY').length,
    keyStored: LANES1_4_PROBES
      .filter((p) => p.recordedState.startsWith('KEY_STORED')).length,
  };
})();

const BANNED_KEYS = new Set([
  'recipient', 'refundto', 'referrer', 'transactionrequest', 'steps',
  'privatekey', 'seedphrase', 'mnemonic', 'apikey', 'api_key', 'secret',
  'password', 'authorization', 'sign', 'signature', 'execute',
  'broadcast', 'token', 'accesstoken', 'session', 'text', 'audio',
]);
function bannedKey(v: unknown, depth = 0): string | null {
  if (depth > 6 || v === null || typeof v !== 'object') return null;
  if (Array.isArray(v)) {
    for (const x of v) { const h = bannedKey(x, depth + 1); if (h) return h; }
    return null;
  }
  for (const [k, inner] of Object.entries(v)) {
    if (BANNED_KEYS.has(k.toLowerCase())) return k;
    const h = bannedKey(inner, depth + 1); if (h) return h;
  }
  return null;
}

export function lanes14ProbeProblems(
  probes: Lanes14Probe[] = LANES1_4_PROBES,
): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const p of probes) {
    if (ids.has(p.id)) problems.push(`dup id ${p.id}`);
    ids.add(p.id);
    if (p.execution !== 'DISABLED' || p.liveClaim !== false
      || p.remeasured !== false) problems.push(`truth flags ${p.id}`);
    if (/deepseek/i.test(p.id + p.provider)) problems.push('deepseek excluded');
    if (p.envName !== null && !/^[A-Z][A-Z0-9_]*$/.test(p.envName))
      problems.push(`env not a bare NAME ${p.id}`);
    if (p.access === 'STATUS_ONLY') {
      if (p.action !== null || p.payload !== null || p.shape.length !== 0)
        problems.push(`status-only shape ${p.id}`);
    } else if (p.action === null || p.payload === null || p.shape.length === 0) {
      problems.push(`runnable probe incomplete ${p.id}`);
    }
    if (p.lane === 1 && (p.access !== 'CATALOG_ONLY'
      || JSON.stringify(p.payload) !== '{}'
      || !p.recordedState.startsWith('KEY_STORED')))
      problems.push(`lane1 must be catalog-only KEY_STORED ${p.id}`);
    if (p.payload !== null) {
      const b = bannedKey(p.payload);
      if (b) problems.push(`banned payload key ${p.id}:${b}`);
      if (/api[-_]?key=|bearer\s|sk-[a-z0-9]/i.test(JSON.stringify(p.payload)))
        problems.push(`secret-looking payload ${p.id}`);
    }
    if (!p.quotaCaution || !p.note) problems.push(`incomplete plan ${p.id}`);
  }
  const c = LANES1_4_PROBE_COUNTS;
  const sum = (o: Record<string, number>) =>
    Object.values(o).reduce((a, b) => a + b, 0);
  if (probes === LANES1_4_PROBES
    && (sum(c.byLane) !== c.total || sum(c.byCategory) !== c.total
      || sum(c.byState) !== c.total || sum(c.byAccess) !== c.total
      || c.withAction + c.statusOnly !== c.total))
    problems.push('counts do not sum to total');
  return problems;
}

/* ---------------- dated-probe classifier ---------------- */

export interface Lanes14Measured {
  httpStatus?: number | null;
  envelope?: {
    ok?: unknown; source?: unknown; data?: unknown;
    error?: { code?: unknown } | null;
  } | null;
  /** YYYY-MM-DD the runner actually measured this. */
  measuredAt?: string | null;
}
export type Lanes14ClassifiedState =
  | 'CONNECTION_TESTED' | 'MEASURED_NO_DATA' | 'NOT_CONFIGURED'
  | 'AUTH_REJECTED' | 'RATE_LIMITED_HARD_STOP' | 'UPSTREAM_ERROR'
  | 'SHAPE_MISMATCH' | 'SOURCE_MISMATCH' | 'UNDATED_OK'
  | 'NOT_MEASURED_NO_ACTION' | 'NOT_RUN_HARD_STOP' | 'UNKNOWN_ID';
export interface Lanes14Classification {
  id: string;
  state: Lanes14ClassifiedState;
  live: false;
  execution: 'DISABLED';
  measured: boolean;
  hardStop: boolean;
  retry: 'NEVER_AUTO' | 'MANUAL_ONLY';
  reason: string;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v);
function atPath(data: unknown, path: string): unknown {
  let cur: unknown = data;
  for (const part of path.split('.')) {
    if (Array.isArray(cur)) cur = cur[Number(part)];
    else if (isRecord(cur)) cur = cur[part];
    else return undefined;
  }
  return cur;
}
function kindMatches(kind: Lanes14ShapeKind, v: unknown): boolean {
  switch (kind) {
    case 'array': return Array.isArray(v);
    case 'nonNegInt': return Number.isInteger(v) && (v as number) >= 0;
    case 'positiveNumber':
      return typeof v === 'number' && Number.isFinite(v) && v > 0;
    case 'finiteNumber': return typeof v === 'number' && Number.isFinite(v);
    case 'nonEmptyString': return typeof v === 'string' && v.length > 0;
    case 'boolean': return typeof v === 'boolean';
    case 'trueBoolean': return v === true;
  }
}
function validDate(v: string | null | undefined): boolean {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}
const RATE_CODES = new Set(
  ['RATE_LIMITED', 'QUOTA', 'QUOTA_EXHAUSTED', 'TOO_MANY_REQUESTS']);

/** Classify ONE measured envelope. Ceiling CONNECTION_TESTED;
 *  LIVE is never returned and KEY_STORED never self-promotes. */
export function classifyLanes14Probe(
  id: string, result: Lanes14Measured,
): Lanes14Classification {
  const base = { id, live: false as const, execution: 'DISABLED' as const,
    retry: 'MANUAL_ONLY' as const };
  const probe = lanes14ProbeById(id);
  if (!probe) return { ...base, state: 'UNKNOWN_ID', measured: false,
    hardStop: false, reason: `Unknown probe id "${id}"; nothing measured.` };
  if (probe.action === null) return { ...base,
    state: 'NOT_MEASURED_NO_ACTION', measured: false, hardStop: false,
    reason: `${probe.provider} has no gateway action; key presence is never CONNECTION_TESTED.` };
  const env = isRecord(result.envelope) ? result.envelope : {};
  const code = isRecord(env.error) && typeof env.error.code === 'string'
    ? env.error.code : null;
  if (result.httpStatus === 429 || result.httpStatus === 402
    || (code !== null && RATE_CODES.has(code))) {
    return { ...base, state: 'RATE_LIMITED_HARD_STOP', measured: true,
      hardStop: true, retry: 'NEVER_AUTO',
      reason: '429/402/quota measured. HARD STOP: no auto-retry, no rotation to evade; batch stops here.' };
  }
  if (env.ok !== true) {
    if (code === 'NOT_CONFIGURED' || code === 'AUTH_REQUIRED'
      || result.httpStatus === 503)
      return { ...base, state: 'NOT_CONFIGURED', measured: true,
        hardStop: false,
        reason: 'NOT_CONFIGURED: no key placed server-side under the recorded NAME; KEY_STORED claim unproven for this leg.' };
    if (code === 'AUTH_REJECTED' || code === 'ACCESS_DENIED'
      || result.httpStatus === 401 || result.httpStatus === 403)
      return { ...base, state: 'AUTH_REJECTED', measured: true,
        hardStop: false,
        reason: 'Stored key rejected. Re-copy dashboard-to-Netlify by NAME only; never in chat.' };
    return { ...base, state: 'UPSTREAM_ERROR', measured: true,
      hardStop: false,
      reason: `Probe failed (${code ?? `HTTP ${result.httpStatus ?? 'unknown'}`}). UNKNOWN, never zero; recorded state does not move.` };
  }
  const sourceSeen = typeof env.source === 'string' ? env.source : null;
  if (probe.expectedSource !== null && sourceSeen !== probe.expectedSource)
    return { ...base, state: 'SOURCE_MISMATCH', measured: true,
      hardStop: false,
      reason: `Ok served by ${sourceSeen ?? 'unnamed source'}, not ${probe.expectedSource}; a fallback never proves this leg.` };
  const data = env.data;
  if (!isRecord(data) || 'transactionRequest' in data || 'steps' in data
    || (probe.stateEquals !== null && data.state !== probe.stateEquals)
    || !probe.shape.every((c) => kindMatches(c.kind, atPath(data, c.path))))
    return { ...base, state: 'SHAPE_MISMATCH', measured: true,
      hardStop: false,
      reason: 'Ok envelope did not match the shape spec (or carried executable material); not a verification.' };
  if (!validDate(result.measuredAt))
    return { ...base, state: 'UNDATED_OK', measured: true, hardStop: false,
      reason: 'Shape-matched ok without a valid measured date; CONNECTION_TESTED requires dated evidence.' };
  const emptyCatalog = probe.access === 'CATALOG_ONLY' && data.count === 0;
  const emptyResults = Array.isArray(data.results) && data.results.length === 0
    && data.state === 'NO_DATA';
  if (emptyCatalog || emptyResults || data.state === 'NO_DATA')
    return { ...base, state: 'MEASURED_NO_DATA', measured: true,
      hardStop: false,
      reason: `Dated (${result.measuredAt}) answered-but-empty: leg answered, no usable rows. Distinct from CONNECTION_TESTED with data; not LIVE.` };
  return { ...base, state: 'CONNECTION_TESTED', measured: true,
    hardStop: false,
    reason: `Dated (${result.measuredAt}) measured ok, source+shape matched. CONNECTION_TESTED only — not LIVE, not STAR routing, no credits authorized.` };
}

/** Sequential batch classification; first 429 stops the rest. */
export function classifyLanes14Batch(
  entries: Array<{ id: string; result: Lanes14Measured }>,
): { classifications: Lanes14Classification[]; hardStopped: boolean;
  hardStopId: string | null; connectionTested: number; liveClaims: 0;
  execution: 'DISABLED' } {
  const classifications: Lanes14Classification[] = [];
  let hardStopId: string | null = null;
  for (const e of entries) {
    if (hardStopId !== null) {
      classifications.push({ id: e.id, state: 'NOT_RUN_HARD_STOP',
        live: false, execution: 'DISABLED', measured: false,
        hardStop: false, retry: 'NEVER_AUTO',
        reason: `Not run: batch hard-stopped at ${hardStopId} (429/quota).` });
      continue;
    }
    const c = classifyLanes14Probe(e.id, e.result);
    classifications.push(c);
    if (c.hardStop) hardStopId = e.id;
  }
  return { classifications, hardStopped: hardStopId !== null, hardStopId,
    connectionTested: classifications
      .filter((c) => c.state === 'CONNECTION_TESTED').length,
    liveClaims: 0, execution: 'DISABLED' };
}

export function lanes14CanExecute(): false { return false; }
