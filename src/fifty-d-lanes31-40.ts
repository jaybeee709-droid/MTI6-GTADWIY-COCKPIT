/* Fifty lanes 31-40 depth (2026-12-27, base 9fd9b8e).
 * Depth on existing keyless consumers, NOT duplicates:
 *  31 lanes1-4 summary/entity label -> disambiguation links +
 *     Wikidata claims (explicitly unparsed there)
 *  32 lanes1-4 latest WB value -> full series w/ null gaps + meta
 *  33 lanes1-4 radius POI -> bbox caps/query + remark/partial
 *  34 lanes1-4 latest IV -> full IV series + provisional flags
 *  35 lanes1-4 NDBC latest + live-feeds CO-OPS observed ->
 *     NDBC history + CO-OPS predictions (PREDICTED, not observed)
 *  36 guardian first forecast period + tier5 alerts -> all
 *     periods, alert severity/expiry, points metadata
 *  37 guardian/tier1 current/air/marine -> hourly+daily aligned
 *     arrays + WMO weather-code labels
 *  38 guardian/live-feeds quake count + tier1 EONET events ->
 *     quake feature depth + EONET category summary
 *  39 live-data-defillama yields/protocols/fees -> chain TVL
 *     history + protocol chain split (observation only)
 *  40 guardian MTA feed plans + protobuf inspection -> entity
 *     kind classification + freshness, always PREDICTED labels
 * Pure parsers/planners only: no fetch in this module, so every
 * depth leg is CONFIGURED_UNTESTED (40 NOT_CONNECTED: trip
 * decode + browser CORS still unverified) until a dated probe
 * answers. Dated != live; stills != live video; KEY_STORED !=
 * connected; UNKNOWN is null, never 0. Execution DISABLED. */
import { isRecord, num } from './live-data-core';
import { parseOverpassPois } from './lanes1-4-keyless-consumers';
import { MTA_GTFS_RT_FEEDS, mtaGtfsRtPlan } from './guardian-keyless-world';

export type FiftyDState = 'NOT_CONNECTED' | 'CONFIGURED_UNTESTED';
export interface FiftyDLane {
  lane: number; id: string; label: string; state: FiftyDState;
  access: 'KEYLESS'; buildsOn: string; probeOwed: string;
  truth: string; execution: 'DISABLED'; liveClaim: false;
}
const L = (r: Omit<FiftyDLane, 'access' | 'execution' | 'liveClaim'>): FiftyDLane =>
  ({ ...r, access: 'KEYLESS', execution: 'DISABLED', liveClaim: false });

export const FIFTY_D_LANES: FiftyDLane[] = [
  L({ lane: 31, id: 'wikipedia-wikidata-depth', label: 'Wikipedia/Wikidata depth',
    state: 'CONFIGURED_UNTESTED', buildsOn: 'lanes1-4-keyless-consumers summary + entity label',
    probeOwed: 'Dated fetch: disambiguation page links + one QID claims payload',
    truth: 'Disambiguation is a choice list, never an answer; claims are sourced statements, never VERIFIED promotion.' }),
  L({ lane: 32, id: 'worldbank-indicators-depth', label: 'World Bank indicators depth',
    state: 'CONFIGURED_UNTESTED', buildsOn: 'lanes1-4 World Bank population/country; tier3 GDP',
    probeOwed: 'Dated fetch: one indicator series with null-gap years + indicator metadata',
    truth: 'Null years stay gaps, never 0; latest year can lag the calendar year.' }),
  L({ lane: 33, id: 'overpass-depth', label: 'Overpass depth (bbox caps)',
    state: 'CONFIGURED_UNTESTED', buildsOn: 'lanes1-4 Overpass radius POI consumer',
    probeOwed: 'Dated fetch: one capped bbox query; record remark/timeout behaviour',
    truth: 'Bbox span/area capped; remark = partial answer, never complete; private/no-access dropped.' }),
  L({ lane: 34, id: 'usgs-water-depth', label: 'USGS Water depth',
    state: 'CONFIGURED_UNTESTED', buildsOn: 'lanes1-4 USGS Water instantaneous values (latest)',
    probeOwed: 'Dated fetch: one site IV series (earlier probes timed out: UNMEASURED)',
    truth: 'Provisional (P qualifier), subject to revision; -999999 sentinel is UNKNOWN, never 0.' }),
  L({ lane: 35, id: 'noaa-buoy-tides-depth', label: 'NOAA buoy/tides depth',
    state: 'CONFIGURED_UNTESTED', buildsOn: 'lanes1-4 NDBC latest row; live-feeds CO-OPS observed water level',
    probeOwed: 'Dated fetch: NDBC realtime2 history + CO-OPS predictions for one station',
    truth: 'Tide predictions are PREDICTED, observed water level is OBSERVED; MM fields UNKNOWN, never 0.' }),
  L({ lane: 36, id: 'nws-forecast-alerts-depth', label: 'NWS forecast/alerts depth',
    state: 'CONFIGURED_UNTESTED', buildsOn: 'guardian-keyless-world NWS forecast leg; tier5 NWS alerts',
    probeOwed: 'Dated fetch: points -> hourly forecast + active alerts for one area',
    truth: 'Forecast periods are PREDICTED, never observed; alert severity is the source wording.' }),
  L({ lane: 37, id: 'open-meteo-depth', label: 'Open-Meteo depth',
    state: 'CONFIGURED_UNTESTED', buildsOn: 'guardian current; tier1 air-quality/marine/flood; tier2 geocoding/elevation',
    probeOwed: 'Dated fetch: hourly + daily forecast arrays for one lat/lon',
    truth: 'Model output, not a local sensor; misaligned arrays are NO_DATA, never zipped by guess.' }),
  L({ lane: 38, id: 'usgs-quakes-eonet-depth', label: 'USGS quakes / EONET depth',
    state: 'CONFIGURED_UNTESTED', buildsOn: 'guardian/live-feeds quake count; tier1 EONET event parser',
    probeOwed: 'Dated fetch: quake GeoJSON features + EONET open events recount',
    truth: 'Magnitude can be null (UNKNOWN, never 0); EONET is curated/dated, never live video.' }),
  L({ lane: 39, id: 'defillama-depth', label: 'DefiLlama depth (observation only)',
    state: 'CONFIGURED_UNTESTED', buildsOn: 'live-data-defillama yields/protocols/fees/dex volumes',
    probeOwed: 'Dated fetch: one chain TVL history + one protocol chain split',
    truth: 'TVL history is observation only; a change % is not a return, APY, or execution signal.' }),
  L({ lane: 40, id: 'mta-gtfsrt-depth', label: 'MTA GTFS-RT depth (predicted labels)',
    state: 'NOT_CONNECTED', buildsOn: 'guardian-keyless-world MTA feed plans + protobuf inspection',
    probeOwed: 'Dated fetch via proxy/CORS check + trip-update decode before any arrival is shown',
    truth: 'Trip updates are PREDICTED arrivals, never live positions; stale/future headers flagged.' }),
];
export const FIFTY_D_COUNTS = {
  total: FIFTY_D_LANES.length,
  configuredUntested: FIFTY_D_LANES.filter((r) => r.state === 'CONFIGURED_UNTESTED').length,
  notConnected: FIFTY_D_LANES.filter((r) => r.state === 'NOT_CONNECTED').length,
} as const;
export function fiftyDLanesCanExecute(): false { return false; }
export function fiftyDLaneProblems(rows: FiftyDLane[] = FIFTY_D_LANES): string[] {
  const p: string[] = []; const ids = new Set<string>(); const lanes = new Set<number>();
  for (const r of rows) {
    if (ids.has(r.id)) p.push(`dup id ${r.id}`); ids.add(r.id);
    if (lanes.has(r.lane)) p.push(`dup lane ${r.lane}`); lanes.add(r.lane);
    if (r.lane < 31 || r.lane > 40) p.push(`lane out of range ${r.lane}`);
    if (r.access !== 'KEYLESS' || r.execution !== 'DISABLED' || r.liveClaim !== false)
      p.push(`truth flags ${r.id}`);
    if (!r.buildsOn || !r.probeOwed || !r.truth || !r.label) p.push(`incomplete ${r.id}`);
    if (/deepseek/i.test(r.id + r.label)) p.push('deepseek excluded');
  }
  if (rows === FIFTY_D_LANES && (rows.length !== 10
    || FIFTY_D_COUNTS.configuredUntested + FIFTY_D_COUNTS.notConnected !== 10))
    p.push('counts do not sum to 10');
  return p;
}
const str = (v: unknown): string | null =>
  (typeof v === 'string' && v !== '' ? v : null);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/* 31 Wikipedia disambiguation + Wikidata claims */
export function classifyWikipediaSummaryKind(raw: unknown):
  'standard' | 'disambiguation' | 'no-extract' | 'malformed' {
  if (!isRecord(raw)) return 'malformed';
  if (raw.type === 'disambiguation') return 'disambiguation';
  return str(raw.extract) ? 'standard' : 'no-extract';
}
/** MediaWiki query links payload for a disambiguation page. */
export function parseWikipediaDisambiguationLinks(raw: unknown): string[] | null {
  if (!isRecord(raw) || !isRecord(raw.query) || !isRecord(raw.query.pages)) return null;
  const out: string[] = [];
  for (const page of Object.values(raw.query.pages)) {
    if (!isRecord(page)) continue;
    for (const link of arr(page.links)) {
      if (!isRecord(link) || link.ns !== 0) continue;
      const t = str(link.title);
      if (t && !out.includes(t)) out.push(t);
      if (out.length >= 50) return out;
    }
  }
  return out;
}
export interface WikidataClaim {
  property: string; rank: string | null; valueKind: string;
  value: string | number | null; qualifierCount: number;
}
export function parseWikidataClaims(qid: string, raw: unknown,
  properties?: string[]): WikidataClaim[] | null {
  if (!/^Q[1-9]\d*$/.test(qid) || !isRecord(raw) || !isRecord(raw.entities)
    || !isRecord(raw.entities[qid])) return null;
  const claims = (raw.entities[qid] as Record<string, unknown>).claims;
  if (!isRecord(claims)) return null;
  const out: WikidataClaim[] = [];
  for (const [property, list] of Object.entries(claims)) {
    if (!/^P[1-9]\d*$/.test(property)) continue;
    if (properties && !properties.includes(property)) continue;
    for (const c of arr(list)) {
      if (!isRecord(c) || !isRecord(c.mainsnak)) continue;
      const snak = c.mainsnak; const dv = isRecord(snak.datavalue) ? snak.datavalue : {};
      const v = dv.value; let value: string | number | null = null;
      if (typeof v === 'string') value = v;
      else if (isRecord(v) && typeof v.id === 'string') value = v.id;
      else if (isRecord(v) && typeof v.amount === 'string') {
        const n = Number(v.amount); value = Number.isFinite(n) ? n : null;
      } else if (isRecord(v) && typeof v.time === 'string') value = v.time;
      out.push({ property, rank: str(c.rank),
        valueKind: str(snak.datatype) ?? str(dv.type) ?? 'unknown', value,
        qualifierCount: isRecord(c.qualifiers) ? Object.keys(c.qualifiers).length : 0 });
      if (out.length >= 100) return out;
    }
  }
  return out;
}

/* 32 World Bank series (null gaps preserved) + metadata */
export interface WorldBankPoint { year: string; value: number | null }
export function parseWorldBankSeries(raw: unknown):
  { points: WorldBankPoint[]; reported: number; gaps: number;
    sourceUpdatedAt: string | null } | null {
  if (!Array.isArray(raw) || raw.length < 2 || !Array.isArray(raw[1])) return null;
  const points: WorldBankPoint[] = [];
  for (const item of raw[1] as unknown[]) {
    if (!isRecord(item)) continue;
    const year = str(item.date);
    if (!year || !/^\d{4}$/.test(year)) continue;
    points.push({ year, value: num(item.value) });
  }
  points.sort((a, b) => a.year.localeCompare(b.year));
  const meta = isRecord(raw[0]) ? raw[0] : {};
  return { points, reported: points.filter((x) => x.value !== null).length,
    gaps: points.filter((x) => x.value === null).length,
    sourceUpdatedAt: str(meta.lastupdated) };
}
export function worldBankSeriesPlan(iso3: string, indicator: string,
  fromYear: number, toYear: number): string | null {
  const code = iso3.trim().toUpperCase(); const ind = indicator.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(code) || !/^[A-Z0-9.]{3,40}$/.test(ind)) return null;
  if (!Number.isInteger(fromYear) || !Number.isInteger(toYear)
    || fromYear < 1960 || toYear < fromYear || toYear - fromYear > 70) return null;
  return `https://api.worldbank.org/v2/country/${code}/indicator/${ind}`
    + `?format=json&date=${fromYear}:${toYear}&per_page=100`;
}
export function parseWorldBankIndicatorMeta(raw: unknown):
  { id: string | null; name: string | null; unit: string | null;
    sourceNote: string | null } | null {
  if (!Array.isArray(raw) || !Array.isArray(raw[1]) || !isRecord(raw[1][0])) return null;
  const m = raw[1][0] as Record<string, unknown>;
  return { id: str(m.id), name: str(m.name), unit: str(m.unit),
    sourceNote: str(m.sourceNote) };
}

/* 33 Overpass bbox caps */
export interface Bbox { south: number; west: number; north: number; east: number }
export const OVERPASS_MAX_SPAN_DEG = 0.25;
export function validateOverpassBbox(b: Bbox): string | null {
  if (!b || ![b.south, b.west, b.north, b.east].every(Number.isFinite)) return 'non-finite bbox';
  if (Math.abs(b.south) > 90 || Math.abs(b.north) > 90
    || Math.abs(b.west) > 180 || Math.abs(b.east) > 180) return 'bbox out of range';
  if (b.south >= b.north || b.west >= b.east) return 'bbox inverted (antimeridian not supported)';
  if (b.north - b.south > OVERPASS_MAX_SPAN_DEG
    || b.east - b.west > OVERPASS_MAX_SPAN_DEG) return 'bbox span exceeds 0.25 degree cap';
  return null;
}
const OVERPASS_KINDS = ['amenity', 'shop', 'leisure', 'tourism'] as const;
export function overpassBboxQuery(b: Bbox, kinds: string[] = [...OVERPASS_KINDS]): string | null {
  if (validateOverpassBbox(b)) return null;
  const ks = kinds.filter((k) => (OVERPASS_KINDS as readonly string[]).includes(k));
  if (!ks.length) return null;
  const box = `(${b.south.toFixed(5)},${b.west.toFixed(5)},${b.north.toFixed(5)},${b.east.toFixed(5)})`;
  const parts = ks.flatMap((k) => [`node${box}[name][${k}];`, `way${box}[name][${k}];`]).join('');
  return `[out:json][timeout:15];(${parts});out center 100;`;
}
export function parseOverpassDepth(raw: unknown):
  { pois: ReturnType<typeof parseOverpassPois>; partial: boolean;
    remark: string | null; byKind: Record<string, number> } | null {
  const pois = parseOverpassPois(raw);
  if (!pois || !isRecord(raw)) return null;
  const remark = str(raw.remark);
  const byKind: Record<string, number> = {};
  for (const p of pois) byKind[p.kind] = (byKind[p.kind] ?? 0) + 1;
  return { pois, partial: remark !== null, remark, byKind };
}

/* 34 USGS Water full series */
export interface UsgsWaterPoint { dateTime: string | null; value: number | null;
  qualifiers: string[]; provisional: boolean }
export function parseUsgsWaterSeries(raw: unknown):
  { siteCode: string | null; parameterCode: string | null; unit: string | null;
    points: UsgsWaterPoint[] }[] | null {
  if (!isRecord(raw) || !isRecord(raw.value) || !Array.isArray(raw.value.timeSeries))
    return null;
  return (raw.value.timeSeries as unknown[]).filter(isRecord).map((ts) => {
    const info = isRecord(ts.sourceInfo) ? ts.sourceInfo : {};
    const codes = arr(info.siteCode)[0]; const variable = isRecord(ts.variable) ? ts.variable : {};
    const varCodes = arr(variable.variableCode)[0];
    const unit = isRecord(variable.unit) ? variable.unit : {};
    const series = isRecord(arr(ts.values)[0]) ? arr((arr(ts.values)[0] as Record<string, unknown>).value) : [];
    const points = series.filter(isRecord).slice(-200).map((pt) => {
      const n = typeof pt.value === 'string' ? Number(pt.value) : null;
      const qualifiers = arr(pt.qualifiers).filter((x): x is string => typeof x === 'string');
      return { dateTime: str(pt.dateTime),
        value: n !== null && Number.isFinite(n) && n !== -999999 ? n : null,
        qualifiers, provisional: qualifiers.includes('P') };
    });
    return { siteCode: isRecord(codes) ? str(codes.value) : null,
      parameterCode: isRecord(varCodes) ? str(varCodes.value) : null,
      unit: str(unit.unitCode), points };
  });
}
export function usgsWaterPlan(sites: string[], params: string[] = ['00060', '00065']): string | null {
  const s = [...new Set(sites.map((x) => x.trim()))];
  const p = params.filter((x) => ['00060', '00065', '00010', '00095'].includes(x));
  if (!s.length || s.length > 5 || !s.every((x) => /^\d{8,15}$/.test(x)) || !p.length) return null;
  return `https://waterservices.usgs.gov/nwis/iv/?format=json&sites=${s.join(',')}`
    + `&parameterCd=${p.join(',')}&siteStatus=all`;
}

/* 35 NDBC history + CO-OPS predicted vs observed */
export function parseNdbcHistory(station: string, text: unknown, limit = 24):
  { station: string; observedAt: string | null; windSpeedMs: number | null;
    waveHeightM: number | null; pressureHpa: number | null }[] | null {
  if (typeof text !== 'string') return null;
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '');
  const header = lines.find((l) => l.startsWith('#YY'));
  if (!header) return null;
  const cols = header.replace(/^#/, '').trim().split(/\s+/);
  const cap = Math.min(100, Math.max(1, Math.trunc(limit) || 24));
  const out = [];
  for (const line of lines.filter((l) => !l.startsWith('#')).slice(0, cap)) {
    const vals = line.trim().split(/\s+/);
    if (vals.length < cols.length) continue;
    const get = (name: string): number | null => {
      const i = cols.indexOf(name); const v = i >= 0 ? vals[i] : undefined;
      if (!v || v === 'MM') return null;
      const n = Number(v); return Number.isFinite(n) ? n : null;
    };
    const pad = (n: number | null) => (n === null ? null : String(Math.trunc(n)).padStart(2, '0'));
    const yy = get('YY');
    out.push({ station,
      observedAt: yy !== null && pad(get('MM')) && pad(get('DD'))
        ? `${Math.trunc(yy)}-${pad(get('MM'))}-${pad(get('DD'))}T${pad(get('hh')) ?? '00'}:${pad(get('mm')) ?? '00'}:00Z` : null,
      windSpeedMs: get('WSPD'), waveHeightM: get('WVHT'), pressureHpa: get('PRES') });
  }
  return out.length ? out : null;
}
export interface CoOpsPoint { time: string | null; valueFt: number | null;
  kind: 'PREDICTED' | 'OBSERVED'; hilo: string | null }
function parseCoOps(raw: unknown, kind: CoOpsPoint['kind']): CoOpsPoint[] | null {
  if (!isRecord(raw) || !Array.isArray(raw.data)) return null;
  return (raw.data as unknown[]).filter(isRecord).slice(0, 100).map((d) => {
    const n = typeof d.v === 'string' && d.v.trim() !== '' ? Number(d.v) : num(d.v);
    return { time: str(d.t), valueFt: n !== null && Number.isFinite(n) ? n : null,
      kind, hilo: str(d.type) };
  });
}
export const parseCoOpsPredictions = (raw: unknown) => parseCoOps(raw, 'PREDICTED');
export const parseCoOpsObserved = (raw: unknown) => parseCoOps(raw, 'OBSERVED');
export function coOpsPredictionsPlan(station: string, beginDate: string): string | null {
  if (!/^\d{7}$/.test(station) || !/^\d{8}$/.test(beginDate)) return null;
  return 'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter'
    + `?begin_date=${beginDate}&range=48&station=${station}&product=predictions`
    + '&datum=MLLW&time_zone=gmt&units=english&interval=hilo&format=json';
}

/* 36 NWS periods / alerts / points */
export function parseNwsPeriods(raw: unknown):
  { name: string | null; startTime: string | null; temperature: number | null;
    temperatureUnit: string | null; shortForecast: string | null;
    precipChancePct: number | null; temporal: 'PREDICTED' }[] | null {
  if (!isRecord(raw) || !isRecord(raw.properties) || !Array.isArray(raw.properties.periods))
    return null;
  return (raw.properties.periods as unknown[]).filter(isRecord).slice(0, 60).map((p) => ({
    name: str(p.name), startTime: str(p.startTime), temperature: num(p.temperature),
    temperatureUnit: str(p.temperatureUnit), shortForecast: str(p.shortForecast),
    precipChancePct: isRecord(p.probabilityOfPrecipitation)
      ? num(p.probabilityOfPrecipitation.value) : null,
    temporal: 'PREDICTED' as const }));
}
const SEVERITY_RANK: Record<string, number> = { Extreme: 4, Severe: 3, Moderate: 2, Minor: 1, Unknown: 0 };
export function parseNwsAlertsDepth(raw: unknown, nowIso: string):
  { event: string | null; severity: string | null; urgency: string | null;
    expires: string | null; expired: boolean }[] | null {
  if (!isRecord(raw) || !Array.isArray(raw.features)) return null;
  const now = Date.parse(nowIso);
  const rows = (raw.features as unknown[]).filter(isRecord).map((f) => {
    const p = isRecord(f.properties) ? f.properties : {};
    const expires = str(p.expires);
    return { event: str(p.event), severity: str(p.severity), urgency: str(p.urgency),
      expires, expired: expires !== null && Number.isFinite(now) && Date.parse(expires) <= now };
  });
  return rows.sort((a, b) =>
    (SEVERITY_RANK[b.severity ?? 'Unknown'] ?? 0) - (SEVERITY_RANK[a.severity ?? 'Unknown'] ?? 0));
}
export function parseNwsPointsMeta(raw: unknown):
  { gridId: string | null; gridX: number | null; gridY: number | null;
    timeZone: string | null; forecastHourlyUrl: string | null } | null {
  if (!isRecord(raw) || !isRecord(raw.properties)) return null;
  const p = raw.properties; const hourly = str(p.forecastHourly);
  let hostOk = false;
  try { hostOk = hourly !== null && new URL(hourly).hostname === 'api.weather.gov'; } catch { hostOk = false; }
  return { gridId: str(p.gridId), gridX: num(p.gridX), gridY: num(p.gridY),
    timeZone: str(p.timeZone), forecastHourlyUrl: hostOk ? hourly : null };
}

/* 37 Open-Meteo hourly/daily aligned arrays */
const WMO: Record<number, string> = { 0: 'clear', 1: 'mainly clear', 2: 'partly cloudy',
  3: 'overcast', 45: 'fog', 48: 'rime fog', 51: 'light drizzle', 53: 'drizzle',
  55: 'dense drizzle', 61: 'light rain', 63: 'rain', 65: 'heavy rain', 71: 'light snow',
  73: 'snow', 75: 'heavy snow', 80: 'light showers', 81: 'showers', 82: 'violent showers',
  95: 'thunderstorm', 96: 'thunderstorm with hail', 99: 'thunderstorm with heavy hail' };
export const weatherCodeLabel = (code: number | null): string | null =>
  (code === null ? null : WMO[code] ?? null);
function aligned(raw: unknown, section: string):
  { time: string[]; series: Record<string, (number | null)[]> } | null {
  if (!isRecord(raw) || !isRecord(raw[section])) return null;
  const s = raw[section] as Record<string, unknown>;
  if (!Array.isArray(s.time) || !s.time.every((t) => typeof t === 'string')) return null;
  const series: Record<string, (number | null)[]> = {};
  for (const [k, v] of Object.entries(s)) {
    if (k === 'time') continue;
    if (!Array.isArray(v) || v.length !== s.time.length) return null; // misaligned = NO_DATA
    series[k] = v.map((x) => num(x));
  }
  return { time: s.time as string[], series };
}
export const parseOpenMeteoHourly = (raw: unknown) => aligned(raw, 'hourly');
export const parseOpenMeteoDaily = (raw: unknown) => aligned(raw, 'daily');
export function openMeteoDepthPlan(lat: number, lon: number): string | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180)
    return null;
  return `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}`
    + '&hourly=temperature_2m,precipitation_probability,weather_code'
    + '&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=7&timezone=auto';
}

/* 38 USGS quake features + EONET summary */
export function parseUsgsQuakeFeatures(raw: unknown):
  { id: string | null; mag: number | null; place: string | null; timeMs: number | null;
    depthKm: number | null; tsunami: boolean | null; alert: string | null;
    status: string | null }[] | null {
  if (!isRecord(raw) || !Array.isArray(raw.features)) return null;
  return (raw.features as unknown[]).filter(isRecord).slice(0, 100).map((f) => {
    const p = isRecord(f.properties) ? f.properties : {};
    const coords = isRecord(f.geometry) ? arr(f.geometry.coordinates) : [];
    return { id: str(f.id), mag: num(p.mag), place: str(p.place), timeMs: num(p.time),
      depthKm: num(coords[2]), tsunami: p.tsunami === 1 ? true : p.tsunami === 0 ? false : null,
      alert: str(p.alert), status: str(p.status) };
  });
}
export function summarizeEonetEvents(events: unknown):
  { total: number; byCategory: Record<string, number>; withPoint: number } | null {
  if (!Array.isArray(events)) return null;
  const byCategory: Record<string, number> = {}; let withPoint = 0;
  for (const e of events) {
    if (!isRecord(e)) continue;
    for (const c of arr(e.categories)) if (typeof c === 'string')
      byCategory[c] = (byCategory[c] ?? 0) + 1;
    if (num(e.lat) !== null && num(e.lon) !== null) withPoint++;
  }
  return { total: events.length, byCategory, withPoint };
}

/* 39 DefiLlama TVL depth (observation only) */
export function parseDefiLlamaChainTvlHistory(raw: unknown):
  { points: { dateSec: number; tvlUsd: number }[];
    changePctFirstToLast: number | null; observationOnly: true } | null {
  if (!Array.isArray(raw)) return null;
  const points = (raw as unknown[]).filter(isRecord)
    .map((d) => ({ dateSec: num(d.date), tvlUsd: num(d.tvl) }))
    .filter((d): d is { dateSec: number; tvlUsd: number } =>
      d.dateSec !== null && d.tvlUsd !== null)
    .sort((a, b) => a.dateSec - b.dateSec).slice(-365);
  if (!points.length) return null;
  const first = points[0].tvlUsd; const last = points[points.length - 1].tvlUsd;
  return { points, observationOnly: true,
    changePctFirstToLast: first > 0 ? ((last - first) / first) * 100 : null };
}
export function parseDefiLlamaProtocolChains(raw: unknown):
  { name: string | null; tvlUsd: number | null;
    chains: { chain: string; tvlUsd: number }[]; observationOnly: true } | null {
  if (!isRecord(raw) || !isRecord(raw.currentChainTvls)) return null;
  const chains = Object.entries(raw.currentChainTvls)
    .map(([chain, v]) => ({ chain, tvlUsd: num(v) }))
    .filter((c): c is { chain: string; tvlUsd: number } => c.tvlUsd !== null)
    .sort((a, b) => b.tvlUsd - a.tvlUsd).slice(0, 20);
  return { name: str(raw.name), tvlUsd: num(raw.tvl), chains, observationOnly: true };
}

/* 40 MTA GTFS-RT predicted labels + freshness */
export { MTA_GTFS_RT_FEEDS, mtaGtfsRtPlan };
export function classifyGtfsRtFreshness(headerTimestampSec: number | null, nowSec: number):
  { label: 'PREDICTED'; ageSec: number | null; stale: boolean | null; future: boolean } {
  if (headerTimestampSec === null || !Number.isFinite(headerTimestampSec)
    || !Number.isFinite(nowSec))
    return { label: 'PREDICTED', ageSec: null, stale: null, future: false };
  const ageSec = Math.trunc(nowSec - headerTimestampSec);
  return { label: 'PREDICTED', ageSec, stale: ageSec > 120, future: ageSec < -60 };
}
/** Decoded-like entities (post-protobuf); kinds only, no arrivals invented. */
export function classifyGtfsRtEntities(entities: unknown):
  { total: number; tripUpdates: number; vehiclePositions: number; alerts: number;
    label: 'PREDICTED' } | null {
  if (!Array.isArray(entities)) return null;
  let tripUpdates = 0; let vehiclePositions = 0; let alerts = 0;
  for (const e of entities) {
    if (!isRecord(e)) continue;
    if (isRecord(e.tripUpdate)) tripUpdates++;
    if (isRecord(e.vehicle)) vehiclePositions++;
    if (isRecord(e.alert)) alerts++;
  }
  return { total: entities.length, tripUpdates, vehiclePositions, alerts, label: 'PREDICTED' };
}
export const mtaPredictedLabel = (feedId: string): string | null =>
  (mtaGtfsRtPlan(feedId)
    ? `${feedId}: predicted arrivals (GTFS-RT trip updates), not live positions`
    : null);
