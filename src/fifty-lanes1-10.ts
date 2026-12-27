/* Fifty lanes 1-10 (2026-12-27, base dated-probes tree).
 * Audit first: dated probes already measured Anam AUTH_REJECTED,
 * Mapbox NOT_CONFIGURED (presence false), OpenSky UPSTREAM_ERROR,
 * Simli MEASURED_NO_DATA count 0, TomTom NOT_MEASURED_NO_ACTION
 * (src/dated-probes-2026-12-27.ts); keyless consumers for
 * Wikipedia/Wikidata/World Bank/Overpass/USGS Water/NOAA NDBC
 * already exist CONFIGURED_UNTESTED (lanes1-4-keyless-consumers);
 * FRED CSV parser exists (lanes5-8-lane5) with no governed
 * consumer; keyed FRED gateway leg exists (fred.series).
 * This module adds only the missing honest slices: recheck /
 * presence / retry records with pure classifiers, the TomTom
 * leg record (gateway handler in mti6-proxy-universal.mjs),
 * dated probe plans for the keyless consumers, and a governed
 * FRED CSV consumer. No secret values, no accounts, no credits,
 * no scraping, no network call at import. KEY_STORED is never
 * connected; only a dated measured answer promotes a leg, and
 * only to CONNECTION_TESTED for that date — never LIVE, never
 * STAR routing. 429/402 = hard stop, never auto-retry.
 * Execution DISABLED. DeepSeek excluded. */
import { governed, fetchText, isRecord, num, type Observation }
  from './live-data-core';
import { fredCsvUrl, parseFredCsv, type FredPoint }
  from './lanes5-8-lane5';

export type FiftyLaneState =
  | 'AUTH_REJECTED' | 'NOT_CONFIGURED' | 'UPSTREAM_ERROR'
  | 'MEASURED_NO_DATA' | 'NOT_CONNECTED_NO_KEY'
  | 'CONFIGURED_UNTESTED' | 'NOT_CONNECTED';
export interface FiftyLaneRecord {
  lane: number; id: string; provider: string;
  state: FiftyLaneState; measuredAt: string | null;
  evidence: string; next: string;
  /** Env NAME only, never a value. Null = keyless/none. */
  envName: string | null;
  action: string | null;
  execution: 'DISABLED'; liveClaim: false;
}
const R = (r: Omit<FiftyLaneRecord, 'execution' | 'liveClaim'>):
  FiftyLaneRecord => ({ ...r, execution: 'DISABLED', liveClaim: false });
const D = '2026-12-27';

export const FIFTY_LANES_1_10: FiftyLaneRecord[] = [
  R({ lane: 1, id: 'anam-recheck', provider: 'Anam',
    state: 'AUTH_REJECTED', measuredAt: D, action: 'anam.avatars',
    envName: 'MTI6_ANAM_API_KEY',
    evidence: 'Dated catalog probe 2026-12-27: gateway 502 AUTH_REJECTED. A key presence claim exists; the stored value was refused. No value is recorded here.',
    next: 'Owner re-copies the key dashboard-to-Netlify by NAME (MTI6_ANAM_API_KEY), never chat; then exactly one anam.avatars catalog probe, classified by classifyCatalogEnvelope. No session, no credits.' }),
  R({ lane: 2, id: 'mapbox-presence', provider: 'Mapbox',
    state: 'NOT_CONFIGURED', measuredAt: D,
    action: 'mapbox.geocodeTemporary',
    envName: 'MTI6_MAPBOX_PUBLIC_TOKEN',
    evidence: 'Dated probe 2026-12-27: 503 NOT_CONFIGURED and gateway.status mapbox presence false. This measured absence supersedes the 2026-12-24 KEY_STORED record (lane-10-mapbox) until presence measures true; cause (name/context/scope) is UNKNOWN, not guessed.',
    next: 'Place a public pk token as MTI6_MAPBOX_PUBLIC_TOKEN in Netlify (temporary/no-store geocoding only, results never stored), confirm presence boolean true in gateway.status, then one dated probe. Presence is not connection.' }),
  R({ lane: 3, id: 'opensky-retry', provider: 'OpenSky Network',
    state: 'UPSTREAM_ERROR', measuredAt: D, action: 'opensky.states',
    envName: null,
    evidence: 'Dated probe 2026-12-27: gateway 502 UPSTREAM_ERROR, deliberately not retried. Keyless leg; adsb.lol connection-tested same day carries aircraft meanwhile.',
    next: 'One later single-bbox opensky.states recheck per openskyRetryDecision (min gap, never auto-loop, 429/402 hard stop). Failure stays UPSTREAM_ERROR; no positions invented.' }),
  R({ lane: 4, id: 'tomtom-leg', provider: 'TomTom Traffic',
    state: 'NOT_CONNECTED_NO_KEY', measuredAt: null,
    action: 'tomtom.flow', envName: 'MTI6_TOMTOM_API_KEY',
    evidence: 'No account/key on record; dated probe row was NOT_MEASURED_NO_ACTION because no gateway action existed. Leg now wired (flow segment read, key server-side only) and answers NOT_CONFIGURED until a key is placed. Wired is not connected.',
    next: 'Owner free-account/key placement as MTI6_TOMTOM_API_KEY in Netlify (separate authorization), presence check, then one dated tomtom.flow probe. OSRM routing carries meanwhile; no traffic claim until measured.' }),
  R({ lane: 5, id: 'simli-faces-empty', provider: 'Simli',
    state: 'MEASURED_NO_DATA', measuredAt: D, action: 'simli.faces',
    envName: 'MTI6_SIMLI_API_KEY',
    evidence: 'Dated catalog probe 2026-12-27: catalog answered, count 0. Key accepted for the catalog leg; the account simply has no faces. Empty is a measured value, not an error and not a session.',
    next: 'No retry needed. A face appears only if the owner creates one in Simli (separate step); then one catalog recheck. Never start a session or spend minutes to test.' }),
  R({ lane: 6, id: 'wikipedia-wikidata-probe-plan',
    provider: 'Wikipedia / Wikidata', state: 'CONFIGURED_UNTESTED',
    measuredAt: null, action: null, envName: null,
    evidence: 'Keyless consumers exist (wikipedia-summary, wikidata-entity in lanes1-4-keyless-consumers), fixture-tested parsers, no dated live fetch measured yet.',
    next: 'Run KEYLESS_PROBE_PLAN rows wikipedia-summary + wikidata-entity once each on a dated pass; pass = parser shape matched, recorded CONNECTION_TESTED for that date only.' }),
  R({ lane: 7, id: 'worldbank-probe-plan', provider: 'World Bank',
    state: 'CONFIGURED_UNTESTED', measuredAt: null, action: null,
    envName: null,
    evidence: 'Keyless consumers exist (worldbank-population SP.POP.TOTL, worldbank-country), no dated fetch measured. GDP leg in tier3 is separate and not duplicated.',
    next: 'Dated probe plan rows worldbank-population + worldbank-country, one fetch each; year lag carried, null years never 0.' }),
  R({ lane: 8, id: 'overpass-usgs-probe-plan',
    provider: 'OSM Overpass / USGS Water',
    state: 'CONFIGURED_UNTESTED', measuredAt: null, action: null,
    envName: null,
    evidence: 'Keyless consumers exist (overpass-poi public-POI only, usgs-water-iv provisional IV). USGS Water timed out at earlier probes, so it stays UNMEASURED until a dated fetch answers.',
    next: 'Dated probe plan rows overpass-poi (small radius, private dropped) + usgs-water-iv, one fetch each; timeout stays UNMEASURED, sentinel -999999 stays UNKNOWN.' }),
  R({ lane: 9, id: 'noaa-buoy-probe-plan', provider: 'NOAA NDBC buoy',
    state: 'CONFIGURED_UNTESTED', measuredAt: null, action: null,
    envName: null,
    evidence: 'Keyless consumer exists (noaa-ndbc-buoy realtime2 text, MM=null), catalog-only before, no dated fetch measured.',
    next: 'Dated probe plan row noaa-ndbc-buoy, one station fetch; observation time carried, stale row never relabelled current.' }),
  R({ lane: 10, id: 'fred-csv-consumer', provider: 'FRED public CSV',
    state: 'NOT_CONNECTED', measuredAt: null, action: null,
    envName: null,
    evidence: 'fredgraph.csv parser existed (lanes5-8-lane5) with status NOT_CONNECTED and no governed consumer; keyed fred.series gateway leg is separate (KEY_STORED record, not duplicated). Consumer added here, still unmeasured: CORS/dated fetch owed.',
    next: 'One dated anonymous CSV fetch (e.g. GDP) through fetchFredCsvSeries; pass records CONNECTION_TESTED for the CSV leg only, per-series licence checked before reuse.' }),
];

/* ---- Pure classifiers (fixture-tested, no network) ---- */
export type CatalogVerdict =
  | 'CONNECTION_TESTED' | 'MEASURED_NO_DATA' | 'AUTH_REJECTED'
  | 'NOT_CONFIGURED' | 'RATE_LIMITED_HARD_STOP' | 'UPSTREAM_ERROR'
  | 'SHAPE_MISMATCH';
/** Classify a gateway catalog envelope (Anam recheck, Simli).
 *  Count 0 with a matched shape is MEASURED_NO_DATA, never an
 *  error; a refused key is AUTH_REJECTED, never "no data". */
export function classifyCatalogEnvelope(
  expectedSource: string, env: unknown,
): CatalogVerdict {
  if (!isRecord(env)) return 'SHAPE_MISMATCH';
  const err = isRecord(env.error) ? env.error : null;
  const code = err && typeof err.code === 'string' ? err.code
    : typeof env.code === 'string' ? env.code : null;
  if (code === 'AUTH_REJECTED') return 'AUTH_REJECTED';
  if (code === 'NOT_CONFIGURED') return 'NOT_CONFIGURED';
  if (code === 'RATE_LIMITED' || code === 'QUOTA')
    return 'RATE_LIMITED_HARD_STOP';
  if (code) return 'UPSTREAM_ERROR';
  const data = isRecord(env.data) ? env.data : env;
  if (env.source !== undefined && env.source !== expectedSource)
    return 'SHAPE_MISMATCH';
  if (data.state !== 'CATALOG' || !Array.isArray(data.items)
    || typeof data.count !== 'number' || !Number.isInteger(data.count)
    || data.count < 0) return 'SHAPE_MISMATCH';
  return data.count === 0 ? 'MEASURED_NO_DATA' : 'CONNECTION_TESTED';
}

/** Mapbox presence record: boolean only, never a value. A stored
 *  claim with measured presence false is NOT_CONFIGURED. */
export function classifyPresence(
  presence: unknown, storedClaim: boolean,
): 'PRESENT_UNTESTED' | 'NOT_CONFIGURED' | 'UNKNOWN' {
  if (presence === true) return 'PRESENT_UNTESTED';
  if (presence === false) return 'NOT_CONFIGURED';
  void storedClaim; // a claim never overrides an unmeasured boolean
  return 'UNKNOWN';
}

/** OpenSky retry decision: one manual recheck after a minimum
 *  gap; 429/402 never auto-retries; success is the only exit. */
export function openskyRetryDecision(
  lastState: string, hoursSinceLastProbe: number | null,
): { decision: 'RECHECK_ONCE' | 'WAIT' | 'NEVER_AUTO' | 'DONE';
    reason: string } {
  if (lastState === 'CONNECTION_TESTED')
    return { decision: 'DONE', reason: 'already connection-tested for its date' };
  if (lastState === 'RATE_LIMITED' || lastState === 'QUOTA')
    return { decision: 'NEVER_AUTO', reason: '429/402 hard stop; owner-timed only' };
  if (hoursSinceLastProbe === null || !Number.isFinite(hoursSinceLastProbe)
    || hoursSinceLastProbe < 6)
    return { decision: 'WAIT', reason: 'minimum 6h gap after UPSTREAM_ERROR; adsb.lol carries meanwhile' };
  return { decision: 'RECHECK_ONCE', reason: 'single small-bbox probe; failure stays UPSTREAM_ERROR, no loop' };
}

/** TomTom flow segment shape (gateway returns this; parser is
 *  pure so fixtures prove it without a key or a call). Speeds
 *  are km/h as reported; missing stays null, never 0. */
export interface TomTomFlow {
  roadClass: string | null;
  currentSpeedKmh: number | null;
  freeFlowSpeedKmh: number | null;
  currentTravelTimeSec: number | null;
  freeFlowTravelTimeSec: number | null;
  confidence: number | null;
  roadClosure: boolean | null;
}
export function parseTomTomFlow(raw: unknown): TomTomFlow | null {
  if (!isRecord(raw) || !isRecord(raw.flowSegmentData)) return null;
  const f = raw.flowSegmentData;
  const flow: TomTomFlow = {
    roadClass: typeof f.frc === 'string' ? f.frc : null,
    currentSpeedKmh: num(f.currentSpeed),
    freeFlowSpeedKmh: num(f.freeFlowSpeed),
    currentTravelTimeSec: num(f.currentTravelTime),
    freeFlowTravelTimeSec: num(f.freeFlowTravelTime),
    confidence: num(f.confidence),
    roadClosure: typeof f.roadClosure === 'boolean' ? f.roadClosure : null,
  };
  return flow.currentSpeedKmh === null && flow.freeFlowSpeedKmh === null
    ? null : flow;
}

/* ---- Lanes 6-9: dated probe plan for keyless consumers ---- */
export interface KeylessProbeRow {
  lane: 6 | 7 | 8 | 9; consumerId: string; provider: string;
  /** Exact one-shot call shape; owner-tap scale, no bulk. */
  probe: string; passShape: string; hardStop: string;
  state: 'CONFIGURED_UNTESTED'; execution: 'DISABLED';
  liveClaim: false;
}
const K = (r: Omit<KeylessProbeRow, 'state' | 'execution' | 'liveClaim'>):
  KeylessProbeRow => ({ ...r, state: 'CONFIGURED_UNTESTED',
    execution: 'DISABLED', liveClaim: false });
export const KEYLESS_PROBE_PLAN: KeylessProbeRow[] = [
  K({ lane: 6, consumerId: 'wikipedia-summary', provider: 'Wikipedia',
    probe: 'fetchWikipediaSummary("Bitcoin") once',
    passShape: 'extract non-empty, pageUrl en.wikipedia.org, CC BY-SA link-back carried',
    hardStop: '429 = host cooldown, no retry loop; disambiguation = NO_DATA' }),
  K({ lane: 6, consumerId: 'wikidata-entity', provider: 'Wikidata',
    probe: 'fetchWikidataEntity("Q131723") once',
    passShape: 'label/description/sitelinkCount parsed; QID never promotes VERIFIED',
    hardStop: '429 = host cooldown; unknown QID = NO_DATA, never invented entity' }),
  K({ lane: 7, consumerId: 'worldbank-population', provider: 'World Bank',
    probe: 'fetchWorldBankPopulation("USA") once',
    passShape: 'newest non-null year + value + sourceUpdatedAt; lag year shown',
    hardStop: '429 = hard stop; all-null years = NO_DATA, never 0 people' }),
  K({ lane: 7, consumerId: 'worldbank-country', provider: 'World Bank',
    probe: 'fetchWorldBankCountry("USA") once',
    passShape: 'name/region/incomeLevel as reported (CC BY 4.0)',
    hardStop: '429 = hard stop; classification is not a risk/return claim' }),
  K({ lane: 8, consumerId: 'overpass-poi', provider: 'OSM Overpass',
    probe: 'fetchOverpassPois(40.71, -74.01, 600) once',
    passShape: 'elements array parsed, access=private/no dropped, <=50 POIs, ODbL attribution',
    hardStop: '429/504 = hard stop that pass; empty = answered, none mapped (NO_DATA floor)' }),
  K({ lane: 8, consumerId: 'usgs-water-iv', provider: 'USGS Water',
    probe: 'fetchUsgsWaterIv("01646500") once',
    passShape: 'timeSeries parsed, provisional label, -999999 sentinel = UNKNOWN',
    hardStop: 'timeout = stays UNMEASURED (earlier probes timed out); no retry loop' }),
  K({ lane: 9, consumerId: 'noaa-ndbc-buoy', provider: 'NOAA NDBC',
    probe: 'fetchNdbcBuoy("44025") once (41001 met=n, 404 dated 2026-12-27)',
    passShape: 'header-driven columns, observedAt UTC carried, MM = null never 0',
    hardStop: '404/timeout = NO_DATA; stale row never relabelled current' }),
];

/* ---- Lane 10: governed FRED CSV consumer ---- */
export interface FredCsvSeries {
  series: string; latest: FredPoint | null;
  points: FredPoint[]; reportedCount: number;
}
/** Bounded view over parseFredCsv: last <=120 points kept,
 *  latest is the newest REPORTED point ('.' stays null). */
export function boundFredCsv(
  series: string, csv: string,
): FredCsvSeries | null {
  const parsed = parseFredCsv(csv);
  if (!parsed || parsed.points.length === 0) return null;
  return { series: parsed.series ?? series, latest: parsed.latest,
    points: parsed.points.slice(-120),
    reportedCount: parsed.points.filter((p) => p.value !== null).length };
}
export function fetchFredCsvSeries(
  series = 'GDP',
): Promise<Observation<FredCsvSeries>> {
  const id = series.trim().toUpperCase();
  return governed(`fred-csv:${id}`, 24 * 60 * 60 * 1000, ['FRED'],
    async () => {
      const url = fredCsvUrl(id);
      if (!url) return null;
      const text = await fetchText(url);
      const value = boundFredCsv(id, text);
      return value ? { value, source: 'FRED',
        note: 'FRED fredgraph.csv observation; per-series licence (check the series page before reuse). "." = not reported, never zero. Keyless CSV leg only; keyed fred.series is separate.' }
        : null;
    });
}

export const FIFTY_LANES_1_10_COUNTS = {
  total: FIFTY_LANES_1_10.length,
  lanes: FIFTY_LANES_1_10.map((r) => r.lane),
  keylessProbeRows: KEYLESS_PROBE_PLAN.length,
  liveClaims: 0, execution: 'DISABLED' as const,
};
export function fiftyLanes110Problems(): string[] {
  const p: string[] = []; const ids = new Set<string>();
  FIFTY_LANES_1_10.forEach((r, i) => {
    if (r.lane !== i + 1) p.push(`lane order ${r.id}`);
    if (ids.has(r.id)) p.push(`dup ${r.id}`); ids.add(r.id);
    if (r.execution !== 'DISABLED' || r.liveClaim !== false)
      p.push(`truth flags ${r.id}`);
    if (!r.evidence || !r.next) p.push(`incomplete ${r.id}`);
    if (/deepseek/i.test(r.id + r.provider)) p.push('deepseek excluded');
    if (r.envName !== null && !/^MTI6_[A-Z0-9_]+$/.test(r.envName))
      p.push(`env name ${r.id}`);
  });
  for (const k of KEYLESS_PROBE_PLAN) {
    if (k.state !== 'CONFIGURED_UNTESTED' || k.liveClaim !== false)
      p.push(`probe truth ${k.consumerId}`);
  }
  return p;
}
export function fiftyLanes110CanExecute(): false { return false; }
