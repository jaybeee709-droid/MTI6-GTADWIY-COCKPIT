/* Lanes 3-4 keyless consumers (2026-12-27, base 6e831e7).
 *
 * Audit first, no duplication. Already wired elsewhere and NOT
 * repeated here: Wikipedia pageviews (live-data-tier4),
 * Wikidata entity SEARCH (live-data-tier5), World Bank GDP
 * NY.GDP.MKTP.CD (live-data-tier3), Overpass label/indoor
 * queries (drone-floorplans / floor-plan-sources).
 * Missing safe slices added here, all keyless, observation
 * only, through the existing governed() governor (TTL cache,
 * in-flight dedupe, STALE-labelled last-known, NO_DATA floor;
 * fetchJson/fetchText note 429 into host cooldown = hard stop,
 * no retry loop anywhere in this module):
 *  Lane 3: Wikipedia REST summary, Wikidata entity by QID
 *          (label/description/sitelinks only — a QID never
 *          promotes an MTI6 record to VERIFIED), World Bank
 *          population SP.POP.TOTL + country metadata.
 *  Lane 4: Overpass public-POI consumer (amenity/shop/leisure/
 *          tourism nodes+ways, private/access=no dropped),
 *          USGS Water instantaneous values, NOAA NDBC buoy
 *          realtime text. USGS Water timed out at earlier
 *          probes (tier4/5 records) and NDBC was catalog-only,
 *          so both stay UNMEASURED until a dated fetch answers;
 *          parsers below are fixture-tested only.
 * UNKNOWN is null, never 0. Answered-but-empty is a value.
 * Execution DISABLED; nothing here prepares/signs/executes. */
import {
  governed, fetchJson, fetchText, isRecord, num, type Observation,
} from './live-data-core';

export interface Lanes14ConsumerRow {
  id: string;
  lane: 3 | 4;
  provider: string;
  endpoint: string;
  access: 'KEYLESS';
  state: 'CONNECTION_TESTED' | 'CONFIGURED_UNTESTED';
  /** Dated probe date for CONNECTION_TESTED rows; null = untested. */
  testedAt: '2026-12-27' | null;
  ttlMs: number;
  attribution: string;
  note: string;
  execution: 'DISABLED';
  liveClaim: false;
}
/* Dated keyless probes 2026-12-27 ~08:02 EST: Wikipedia,
 * Wikidata, World Bank x2 and Overpass answered
 * (CONNECTION_TESTED that date/leg only, never LIVE/STAR).
 * USGS Water + NDBC 44025 answered on dated recheck
 * 2026-12-27 ~08:40 EST (41001 404 met=n, default fixed). */
const TESTED_2026_12_27 = new Set(['wikipedia-summary',
  'wikidata-entity', 'worldbank-population', 'worldbank-country',
  'overpass-poi', 'usgs-water-iv', 'noaa-ndbc-buoy']);
const C = (r: Omit<Lanes14ConsumerRow, 'access' | 'state' | 'testedAt'
  | 'execution' | 'liveClaim'>): Lanes14ConsumerRow => ({
  ...r, access: 'KEYLESS',
  state: TESTED_2026_12_27.has(r.id)
    ? 'CONNECTION_TESTED' : 'CONFIGURED_UNTESTED',
  testedAt: TESTED_2026_12_27.has(r.id) ? '2026-12-27' : null,
  execution: 'DISABLED', liveClaim: false,
});

export const LANES1_4_CONSUMERS: Lanes14ConsumerRow[] = [
  C({ id: 'wikipedia-summary', lane: 3, provider: 'Wikipedia REST summary',
    endpoint: 'https://en.wikipedia.org/api/rest_v1/page/summary/{title}',
    ttlMs: 24 * 60 * 60 * 1000,
    attribution: 'Wikipedia contributors, CC BY-SA; link back required',
    note: 'Extract is a dated encyclopedia summary, not verified truth. Pageviews already wired in tier4, not duplicated.' }),
  C({ id: 'wikidata-entity', lane: 3, provider: 'Wikidata entity (QID)',
    endpoint: 'https://www.wikidata.org/wiki/Special:EntityData/{QID}.json',
    ttlMs: 24 * 60 * 60 * 1000,
    attribution: 'Wikidata, CC0',
    note: 'Label/description/sitelink count only; claims are not parsed and a QID never promotes a record to VERIFIED. Search already wired in tier5.' }),
  C({ id: 'worldbank-population', lane: 3, provider: 'World Bank population',
    endpoint: 'https://api.worldbank.org/v2/country/{ISO3}/indicator/SP.POP.TOTL',
    ttlMs: 24 * 60 * 60 * 1000,
    attribution: 'World Bank, CC BY 4.0',
    note: 'Latest reported year wins; null years skipped so lag never reads as 0 people. GDP already wired in tier3.' }),
  C({ id: 'worldbank-country', lane: 3, provider: 'World Bank country metadata',
    endpoint: 'https://api.worldbank.org/v2/country/{ISO3}',
    ttlMs: 7 * 24 * 60 * 60 * 1000,
    attribution: 'World Bank, CC BY 4.0',
    note: 'Region/income/lending classification as reported; classification is not a risk or return claim.' }),
  C({ id: 'overpass-poi', lane: 4, provider: 'OSM Overpass public POI',
    endpoint: 'https://overpass-api.de/api/interpreter',
    ttlMs: 60 * 60 * 1000,
    attribution: '© OpenStreetMap contributors, ODbL',
    note: 'Small radius (<=1000m), out 50, owner-tap scale only. access=private/no dropped; unmapped = NO_DATA, never invented. Label/indoor Overpass already wired elsewhere.' }),
  C({ id: 'usgs-water-iv', lane: 4, provider: 'USGS Water instantaneous values',
    endpoint: 'https://waterservices.usgs.gov/nwis/iv/',
    ttlMs: 15 * 60 * 1000,
    attribution: 'USGS, US public domain; provisional data',
    note: 'Streamflow 00060 / gage height 00065. Provisional, subject to revision. Dated recheck 2026-12-27: HTTP 200 CONNECTION_TESTED (dated-rechecks-2026-12-27).' }),
  C({ id: 'noaa-ndbc-buoy', lane: 4, provider: 'NOAA NDBC buoy realtime',
    endpoint: 'https://www.ndbc.noaa.gov/data/realtime2/{station}.txt',
    ttlMs: 30 * 60 * 1000,
    attribution: 'NOAA National Data Buoy Center, US public domain',
    note: 'MM = missing in source, parsed as null never 0. Observation time is carried; a stale buoy row is never relabelled current. Default 44025 (met=y, dated 2026-12-27 CONNECTION_TESTED); 41001 is met=n and 404s.' }),
];

export const LANES1_4_CONSUMER_COUNTS = {
  total: LANES1_4_CONSUMERS.length,
  connectionTested: LANES1_4_CONSUMERS
    .filter((r) => r.state === 'CONNECTION_TESTED').length,
  configuredUntested: LANES1_4_CONSUMERS
    .filter((r) => r.state === 'CONFIGURED_UNTESTED').length,
  lane3: LANES1_4_CONSUMERS.filter((r) => r.lane === 3).length,
  lane4: LANES1_4_CONSUMERS.filter((r) => r.lane === 4).length,
} as const;

const row = (id: string): Lanes14ConsumerRow => {
  const r = LANES1_4_CONSUMERS.find((x) => x.id === id);
  if (!r) throw new Error(`unknown lanes1-4 consumer ${id}`);
  return r;
};
const str = (v: unknown): string | null =>
  (typeof v === 'string' && v !== '' ? v : null);

/* ---------------- Lane 3: Wikipedia summary ---------------- */
export interface WikipediaSummary {
  title: string | null;
  description: string | null;
  extract: string | null;
  pageUrl: string | null;
  thumbnailUrl: string | null;
  /** Source revision timestamp if reported; null = UNKNOWN. */
  timestamp: string | null;
}
export function parseWikipediaSummary(raw: unknown): WikipediaSummary | null {
  if (!isRecord(raw) || str(raw.type) === 'disambiguation') return null;
  const extract = str(raw.extract);
  if (!extract) return null;
  const urls = isRecord(raw.content_urls) && isRecord(raw.content_urls.desktop)
    ? raw.content_urls.desktop : {};
  const thumb = isRecord(raw.thumbnail) ? raw.thumbnail : {};
  const pageUrl = str(urls.page);
  return {
    title: str(raw.title), description: str(raw.description), extract,
    pageUrl: pageUrl && pageUrl.startsWith('https://en.wikipedia.org/')
      ? pageUrl : null,
    thumbnailUrl: str(thumb.source), timestamp: str(raw.timestamp),
  };
}
export function fetchWikipediaSummary(
  title = 'Bitcoin',
): Promise<Observation<WikipediaSummary>> {
  const r = row('wikipedia-summary');
  const t = title.trim().slice(0, 120);
  return governed(`wiki:summary:${t.toLowerCase()}`, r.ttlMs,
    ['Wikipedia'], async () => {
      if (!t) return null;
      const raw = await fetchJson(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t.replace(/ /g, '_'))}`);
      const value = parseWikipediaSummary(raw);
      return value ? { value, source: 'Wikipedia',
        note: 'Wikipedia summary extract (CC BY-SA, link back). Encyclopedia text, not verified truth.' } : null;
    });
}

/* ---------------- Lane 3: Wikidata entity ---------------- */
export interface WikidataEntity {
  qid: string;
  label: string | null;
  description: string | null;
  /** Count of sitelinks reported; null = UNKNOWN. */
  sitelinkCount: number | null;
  enwikiTitle: string | null;
}
export function parseWikidataEntity(
  qid: string, raw: unknown,
): WikidataEntity | null {
  if (!/^Q[1-9]\d*$/.test(qid) || !isRecord(raw)
    || !isRecord(raw.entities) || !isRecord(raw.entities[qid])) return null;
  const e = raw.entities[qid] as Record<string, unknown>;
  const pick = (o: unknown): string | null => {
    if (!isRecord(o)) return null;
    const en = o.en;
    return isRecord(en) ? str(en.value) : null;
  };
  const sitelinks = isRecord(e.sitelinks) ? e.sitelinks : null;
  const enwiki = sitelinks && isRecord(sitelinks.enwiki)
    ? sitelinks.enwiki : null;
  return {
    qid, label: pick(e.labels), description: pick(e.descriptions),
    sitelinkCount: sitelinks ? Object.keys(sitelinks).length : null,
    enwikiTitle: enwiki ? str(enwiki.title) : null,
  };
}
export function fetchWikidataEntity(
  qid = 'Q131723',
): Promise<Observation<WikidataEntity>> {
  const r = row('wikidata-entity');
  const q = qid.trim().toUpperCase();
  return governed(`wikidata:entity:${q}`, r.ttlMs, ['Wikidata'], async () => {
    if (!/^Q[1-9]\d*$/.test(q)) return null;
    const raw = await fetchJson(
      `https://www.wikidata.org/wiki/Special:EntityData/${q}.json`);
    const value = parseWikidataEntity(q, raw);
    return value ? { value, source: 'Wikidata',
      note: 'Wikidata identity anchor (CC0). Label/sitelinks only; never promotes an MTI6 record to VERIFIED.' } : null;
  });
}

/* ---------------- Lane 3: World Bank ---------------- */
export interface WorldBankIndicator {
  countryIso3: string;
  indicator: string;
  year: string | null;
  value: number | null;
  sourceUpdatedAt: string | null;
}
/** Newest non-null year wins; null-value years skipped. */
export function parseWorldBankIndicator(
  countryIso3: string, indicator: string, raw: unknown,
): WorldBankIndicator | null {
  if (!Array.isArray(raw) || raw.length < 2 || !Array.isArray(raw[1]))
    return null;
  const meta = isRecord(raw[0]) ? raw[0] : {};
  let best: WorldBankIndicator | null = null;
  for (const item of raw[1] as unknown[]) {
    if (!isRecord(item)) continue;
    const value = num(item.value);
    if (value === null) continue;
    const year = str(item.date);
    if (best && year !== null && best.year !== null && year <= best.year)
      continue;
    best = { countryIso3, indicator, year, value,
      sourceUpdatedAt: str(meta.lastupdated) };
  }
  return best;
}
export function fetchWorldBankPopulation(
  countryIso3 = 'USA',
): Promise<Observation<WorldBankIndicator>> {
  const r = row('worldbank-population');
  const code = countryIso3.trim().toUpperCase();
  return governed(`macro:worldbank-population:${code}`, r.ttlMs,
    ['World Bank'], async () => {
      if (!/^[A-Z]{3}$/.test(code)) return null;
      const raw = await fetchJson(
        `https://api.worldbank.org/v2/country/${code}/indicator/SP.POP.TOTL?format=json&per_page=10`);
      const value = parseWorldBankIndicator(code, 'SP.POP.TOTL', raw);
      return value ? { value, source: 'World Bank',
        note: 'World Bank total population for the year shown (CC BY 4.0); latest reported year can lag the calendar year.' } : null;
    });
}

export interface WorldBankCountry {
  iso3: string;
  name: string | null;
  region: string | null;
  incomeLevel: string | null;
  capitalCity: string | null;
  longitude: number | null;
  latitude: number | null;
}
export function parseWorldBankCountry(
  iso3: string, raw: unknown,
): WorldBankCountry | null {
  if (!Array.isArray(raw) || raw.length < 2 || !Array.isArray(raw[1])
    || !isRecord(raw[1][0])) return null;
  const c = raw[1][0] as Record<string, unknown>;
  const nested = (o: unknown): string | null =>
    (isRecord(o) ? str(o.value) : null);
  const coord = (v: unknown): number | null => {
    const n = typeof v === 'string' ? Number(v) : num(v);
    return n !== null && Number.isFinite(n) ? n : null;
  };
  return {
    iso3, name: str(c.name), region: nested(c.region),
    incomeLevel: nested(c.incomeLevel), capitalCity: str(c.capitalCity),
    longitude: coord(c.longitude), latitude: coord(c.latitude),
  };
}
export function fetchWorldBankCountry(
  countryIso3 = 'USA',
): Promise<Observation<WorldBankCountry>> {
  const r = row('worldbank-country');
  const code = countryIso3.trim().toUpperCase();
  return governed(`macro:worldbank-country:${code}`, r.ttlMs,
    ['World Bank'], async () => {
      if (!/^[A-Z]{3}$/.test(code)) return null;
      const raw = await fetchJson(
        `https://api.worldbank.org/v2/country/${code}?format=json`);
      const value = parseWorldBankCountry(code, raw);
      return value ? { value, source: 'World Bank',
        note: 'World Bank country classification as reported (CC BY 4.0); not a risk or return claim.' } : null;
    });
}

/* ---------------- Lane 4: Overpass public POI ---------------- */
export interface OverpassPoi {
  id: string;
  name: string;
  kind: string;
  lat: number;
  lon: number;
}
/** Bounded query: public POI kinds only, radius capped. */
export function overpassPoiQuery(
  lat: number, lon: number, radiusM = 600,
): string | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)
    || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  const r = Math.min(1000, Math.max(50, Math.round(radiusM)));
  const around = `(around:${r},${lat.toFixed(5)},${lon.toFixed(5)})`;
  return `[out:json][timeout:10];(`
    + `node${around}[name][amenity];way${around}[name][amenity];`
    + `node${around}[name][shop];way${around}[name][shop];`
    + `node${around}[name][leisure];way${around}[name][leisure];`
    + `node${around}[name][tourism];way${around}[name][tourism];`
    + `);out center 50;`;
}
export function parseOverpassPois(raw: unknown): OverpassPoi[] | null {
  if (!isRecord(raw) || !Array.isArray(raw.elements)) return null;
  const out: OverpassPoi[] = [];
  for (const e of raw.elements as unknown[]) {
    if (!isRecord(e) || !isRecord(e.tags)) continue;
    const t = e.tags;
    /* Privacy hard filter: private/no-access places dropped. */
    if (t.access === 'private' || t.access === 'no') continue;
    const name = str(t.name);
    const center = isRecord(e.center) ? e.center : {};
    const lat = num(e.lat) ?? num(center.lat);
    const lon = num(e.lon) ?? num(center.lon);
    if (!name || lat === null || lon === null) continue;
    const kind = str(t.amenity) ?? str(t.shop) ?? str(t.leisure)
      ?? str(t.tourism) ?? 'place';
    out.push({ id: `${String(e.type ?? 'node')}-${String(e.id ?? '')}`,
      name, kind, lat, lon });
    if (out.length >= 50) break;
  }
  return out;
}
export function fetchOverpassPois(
  lat: number, lon: number, radiusM = 600,
): Promise<Observation<OverpassPoi[]>> {
  const r = row('overpass-poi');
  const q = overpassPoiQuery(lat, lon, radiusM);
  return governed(
    `overpass:poi:${lat.toFixed(3)},${lon.toFixed(3)}:${radiusM}`,
    r.ttlMs, ['OpenStreetMap'], async () => {
      if (!q) return null;
      const raw = await fetchJson(
        `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(q)}`,
        20000);
      const value = parseOverpassPois(raw);
      return value ? { value, source: 'OpenStreetMap',
        note: 'Public POIs as mapped in OSM (ODbL). Unmapped places are absent, never invented; empty = answered, none mapped here.' } : null;
    });
}

/* ---------------- Lane 4: USGS Water IV ---------------- */
export interface UsgsWaterReading {
  siteCode: string | null;
  siteName: string | null;
  parameterCode: string | null;
  parameterName: string | null;
  unit: string | null;
  /** Latest reported value; null = UNKNOWN (incl. -999999 sentinel). */
  value: number | null;
  dateTime: string | null;
  qualifiers: string[];
}
export function parseUsgsWaterIv(raw: unknown): UsgsWaterReading[] | null {
  if (!isRecord(raw) || !isRecord(raw.value)
    || !Array.isArray(raw.value.timeSeries)) return null;
  const out: UsgsWaterReading[] = [];
  for (const ts of raw.value.timeSeries as unknown[]) {
    if (!isRecord(ts)) continue;
    const info = isRecord(ts.sourceInfo) ? ts.sourceInfo : {};
    const codes = Array.isArray(info.siteCode) && isRecord(info.siteCode[0])
      ? info.siteCode[0] : {};
    const variable = isRecord(ts.variable) ? ts.variable : {};
    const varCodes = Array.isArray(variable.variableCode)
      && isRecord(variable.variableCode[0]) ? variable.variableCode[0] : {};
    const unit = isRecord(variable.unit) ? variable.unit : {};
    const series = Array.isArray(ts.values) && isRecord(ts.values[0])
      && Array.isArray(ts.values[0].value) ? ts.values[0].value : [];
    const last = series.length && isRecord(series[series.length - 1])
      ? series[series.length - 1] as Record<string, unknown> : null;
    const rawVal = last && typeof last.value === 'string'
      ? Number(last.value) : null;
    out.push({
      siteCode: str(codes.value), siteName: str(info.siteName),
      parameterCode: str(varCodes.value),
      parameterName: str(variable.variableName),
      unit: str(unit.unitCode),
      value: rawVal !== null && Number.isFinite(rawVal) && rawVal !== -999999
        ? rawVal : null,
      dateTime: last ? str(last.dateTime) : null,
      qualifiers: last && Array.isArray(last.qualifiers)
        ? last.qualifiers.filter((x): x is string => typeof x === 'string')
        : [],
    });
  }
  return out;
}
export function fetchUsgsWaterIv(
  siteCode = '01646500',
): Promise<Observation<UsgsWaterReading[]>> {
  const r = row('usgs-water-iv');
  const site = siteCode.trim();
  return governed(`usgs-water:${site}`, r.ttlMs, ['USGS Water'], async () => {
    if (!/^\d{8,15}$/.test(site)) return null;
    const raw = await fetchJson(
      `https://waterservices.usgs.gov/nwis/iv/?format=json&sites=${site}&parameterCd=00060,00065&siteStatus=all`);
    const value = parseUsgsWaterIv(raw);
    return value ? { value, source: 'USGS Water',
      note: 'USGS instantaneous values, provisional and subject to revision. Missing/sentinel values are UNKNOWN, never zero.' } : null;
  });
}

/* ---------------- Lane 4: NOAA NDBC buoy ---------------- */
export interface NdbcBuoyReading {
  station: string;
  /** UTC observation time from the row; null = UNKNOWN. */
  observedAt: string | null;
  windDirectionDeg: number | null;
  windSpeedMs: number | null;
  gustMs: number | null;
  waveHeightM: number | null;
  dominantWavePeriodSec: number | null;
  pressureHpa: number | null;
  airTempC: number | null;
  waterTempC: number | null;
}
/** Parse realtime2 text: two # header lines, newest row first.
 *  MM = missing -> null. Column order is read from the header,
 *  never assumed. */
export function parseNdbcBuoy(
  station: string, text: unknown,
): NdbcBuoyReading | null {
  if (typeof text !== 'string') return null;
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '');
  const header = lines.find((l) => l.startsWith('#YY'));
  const dataLine = lines.find((l) => !l.startsWith('#'));
  if (!header || !dataLine) return null;
  const cols = header.replace(/^#/, '').trim().split(/\s+/);
  const vals = dataLine.trim().split(/\s+/);
  if (vals.length < cols.length) return null;
  const get = (name: string): number | null => {
    const i = cols.indexOf(name);
    if (i < 0) return null;
    const v = vals[i];
    if (!v || v === 'MM') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const yy = get('YY'); const mo = get('MM'); const dd = get('DD');
  const hh = get('hh'); const mm = get('mm');
  const pad = (n: number | null) =>
    (n === null ? null : String(Math.trunc(n)).padStart(2, '0'));
  const observedAt = yy !== null && pad(mo) && pad(dd) && pad(hh) && pad(mm)
    ? `${Math.trunc(yy)}-${pad(mo)}-${pad(dd)}T${pad(hh)}:${pad(mm)}:00Z`
    : null;
  return {
    station, observedAt,
    windDirectionDeg: get('WDIR'), windSpeedMs: get('WSPD'),
    gustMs: get('GST'), waveHeightM: get('WVHT'),
    dominantWavePeriodSec: get('DPD'), pressureHpa: get('PRES'),
    airTempC: get('ATMP'), waterTempC: get('WTMP'),
  };
}
export function fetchNdbcBuoy(
  station = '44025',
): Promise<Observation<NdbcBuoyReading>> {
  const r = row('noaa-ndbc-buoy');
  const st = station.trim().toLowerCase();
  return governed(`ndbc:${st}`, r.ttlMs, ['NOAA NDBC'], async () => {
    if (!/^[a-z0-9]{4,6}$/.test(st)) return null;
    const text = await fetchText(
      `https://www.ndbc.noaa.gov/data/realtime2/${st}.txt`);
    const value = parseNdbcBuoy(st, text);
    return value ? { value, source: 'NOAA NDBC',
      note: 'NDBC buoy observation at the time shown; MM fields are UNKNOWN, never zero. Not a forecast.' } : null;
  });
}

export function lanes14ConsumerProblems(
  rows: Lanes14ConsumerRow[] = LANES1_4_CONSUMERS,
): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const r of rows) {
    if (ids.has(r.id)) problems.push(`dup id ${r.id}`);
    ids.add(r.id);
    if (r.access !== 'KEYLESS'
      || r.execution !== 'DISABLED' || r.liveClaim !== false)
      problems.push(`truth flags ${r.id}`);
    if ((r.state === 'CONNECTION_TESTED') !== (r.testedAt === '2026-12-27'))
      problems.push(`dated state mismatch ${r.id}`);
    if (!r.endpoint.startsWith('https://')) problems.push(`endpoint ${r.id}`);
    if (/api[-_]?key|token=/i.test(r.endpoint))
      problems.push(`key in endpoint ${r.id}`);
    if (/deepseek/i.test(r.id + r.provider)) problems.push('deepseek excluded');
    if (!(r.ttlMs > 0) || !r.attribution || !r.note)
      problems.push(`incomplete row ${r.id}`);
  }
  if (rows === LANES1_4_CONSUMERS
    && LANES1_4_CONSUMER_COUNTS.lane3 + LANES1_4_CONSUMER_COUNTS.lane4
      !== LANES1_4_CONSUMER_COUNTS.total)
    problems.push('consumer counts do not sum');
  return problems;
}

export function lanes14ConsumersCanExecute(): false { return false; }
