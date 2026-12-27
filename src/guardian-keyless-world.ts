/* Guardian keyless world runtime — Lane A (2026-12-26).
 *
 * One coherent runtime slice for the Guardian-first keyless list:
 * NOAA/NWS, NASA GIBS, MTA GTFS-RT, DefiLlama, OpenSky, USGS,
 * OpenStreetMap, Open-Meteo. Existing seams already cover parts
 * (live-feeds-keyless alerts/tide/SWPC/Open-Meteo/USGS/DefiLlama,
 * cesium GIBS catalog + keyless-satellite-sectors plans, OSM seam +
 * proxy, sovereign DefiLlama). This module fills the real gaps:
 *   1. NWS forecast leg (points -> forecast, two-step, host-locked)
 *   2. MTA keyless GTFS-RT leg (feed plans + protobuf inspection)
 *   3. OpenSky anonymous leg (bbox plan + states parser)
 *   4. GIBS dated-layer plan consumer (age/truth classification)
 *   5. Guardian fallback decision with 429 hard stop + NO_DATA floor
 *
 * Honest states, enforced in code:
 *   - keyless != tested live: new legs are NOT_TESTED_LIVE until a
 *     dated probe/fetch actually answers; parsers alone prove nothing.
 *   - dated imagery is DATED / NEAR_LIVE_DATED, never LIVE.
 *   - forecasts and GTFS-RT trip updates are PREDICTED, never LIVE.
 *   - HTTP 429 is a hard stop for that provider: no retry, fall to
 *     the next Guardian leg or the NO_DATA floor.
 *   - empty/malformed payloads are NO_DATA, never 0, never guessed.
 * Observation only. CAN_EXECUTE=false; no execution of any kind. */

export const GUARDIAN_WORLD_CAN_EXECUTE = false as const;

export type GuardianCapability =
  | 'weather' | 'imagery' | 'transit' | 'defi'
  | 'flights' | 'earthquakes' | 'maps';

export type GuardianTemporal =
  | 'OBSERVED'            // payload parsed; live only if just fetched
  | 'PREDICTED'           // forecast / trip-update prediction
  | 'DATED'               // dated imagery/product
  | 'NEAR_LIVE_DATED'     // ~10-min dated imagery, still not live
  | 'UNKNOWN';

export type GuardianState =
  | 'PARSED' | 'NO_DATA' | 'ERROR' | 'RATE_LIMITED_STOP' | 'PLAN_ONLY';

export interface GuardianReading {
  provider: string;
  capability: GuardianCapability;
  state: GuardianState;
  temporal: GuardianTemporal;
  value: string | null;
  detail: string;
  attribution: string;
  /** Set only by fetchGuardian after a real answer; parsers leave null. */
  fetchedAt: string | null;
}

export interface GuardianPlan {
  provider: string;
  capability: GuardianCapability;
  url: string;
  temporal: GuardianTemporal;
  attribution: string;
  note: string;
}

const noData = (
  provider: string, capability: GuardianCapability,
  temporal: GuardianTemporal, attribution: string, detail: string,
): GuardianReading => ({
  provider, capability, state: 'NO_DATA', temporal,
  value: null, detail, attribution, fetchedAt: null,
});

const isNum = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v);
const validLatLon = (lat: number, lon: number): boolean =>
  isNum(lat) && isNum(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;

/* ------------------------------------------------------------------ */
/* Provider table: existing seam vs gap filled here, honest state.     */
/* ------------------------------------------------------------------ */

export interface GuardianProviderRow {
  id: string;
  label: string;
  capability: GuardianCapability;
  existingSeam: string;
  gapFilledHere: string;
  /** Dated evidence already in repo; never upgraded by this lane. */
  priorEvidence: string;
  /** State of the NEW leg built here. */
  newLegState: 'NOT_TESTED_LIVE' | 'PLAN_ONLY_NOT_TESTED_LIVE';
  temporal: GuardianTemporal;
  attribution: string;
}

export const GUARDIAN_PROVIDERS: GuardianProviderRow[] = [
  { id: 'noaa-nws', label: 'NOAA / NWS weather', capability: 'weather',
    existingSeam: 'live-feeds-keyless: alerts, CO-OPS tide, SWPC scales',
    gapFilledHere: 'forecast leg: /points -> forecast (host-locked) + period parser',
    priorEvidence: 'alerts/tide/SWPC probe-verified 2026-12-19/20 (keyless feeds header)',
    newLegState: 'NOT_TESTED_LIVE', temporal: 'PREDICTED',
    attribution: 'NOAA / National Weather Service' },
  { id: 'nasa-gibs', label: 'NASA GIBS imagery', capability: 'imagery',
    existingSeam: 'cesium-viewer Blue Marble, cesium-yahawah GIBS_CATALOG, keyless-satellite-sectors plans',
    gapFilledHere: 'dated-layer plan consumer: date/age/truth classification, future-date refusal',
    priorEvidence: 'catalog/sector plans in repo; no dated probe recorded in this lane',
    newLegState: 'PLAN_ONLY_NOT_TESTED_LIVE', temporal: 'DATED',
    attribution: 'NASA GIBS / ESDIS' },
  { id: 'mta-gtfs-rt', label: 'MTA Realtime GTFS', capability: 'transit',
    existingSeam: 'registry rows only (earth-provider-registry NOT_CONNECTED); transit proxy is keyed Transitland',
    gapFilledHere: 'keyless GTFS-RT feed plans (subway/LIRR/Metro-North) + protobuf feed inspection',
    priorEvidence: 'none: no MTA fetch/parse existed before this lane',
    newLegState: 'NOT_TESTED_LIVE', temporal: 'PREDICTED',
    attribution: 'MTA GTFS-RT (predicted arrivals, not live positions)' },
  { id: 'defillama', label: 'DefiLlama', capability: 'defi',
    existingSeam: 'live-data-defillama (yields/protocols/fees), live-feeds-keyless chains, sovereign proxy',
    gapFilledHere: 'Guardian plan + chains parser under the shared 429/NO_DATA contract',
    priorEvidence: 'chains feed probe-verified 2026-12-19/20 (keyless feeds header)',
    newLegState: 'NOT_TESTED_LIVE', temporal: 'OBSERVED',
    attribution: 'DefiLlama public API' },
  { id: 'opensky', label: 'OpenSky flights', capability: 'flights',
    existingSeam: 'registry/rotation rows only; anonymous quota noted, NOT_VERIFIED live',
    gapFilledHere: 'anonymous bbox states plan + states parser, proxy-preferred note',
    priorEvidence: 'none: no OpenSky fetch/parse existed before this lane',
    newLegState: 'NOT_TESTED_LIVE', temporal: 'OBSERVED',
    attribution: 'OpenSky Network (anonymous, credit-limited)' },
  { id: 'usgs', label: 'USGS earthquakes', capability: 'earthquakes',
    existingSeam: 'live-feeds-keyless M2.5+ day feed',
    gapFilledHere: 'Guardian plan + GeoJSON parser under the shared contract',
    priorEvidence: 'quakes feed probe-verified 2026-12-19/20 (keyless feeds header)',
    newLegState: 'NOT_TESTED_LIVE', temporal: 'OBSERVED',
    attribution: 'USGS Earthquake Hazards Program' },
  { id: 'openstreetmap', label: 'OpenStreetMap', capability: 'maps',
    existingSeam: 'openstreetmap-seam (Nominatim contract) + mti6-proxy-osm',
    gapFilledHere: 'tile plan consumer with attribution + usage-policy guardrails',
    priorEvidence: 'seam state NOT_CONNECTED/UNMEASURED in openstreetmap-seam.ts',
    newLegState: 'PLAN_ONLY_NOT_TESTED_LIVE', temporal: 'DATED',
    attribution: '© OpenStreetMap contributors' },
  { id: 'open-meteo', label: 'Open-Meteo weather', capability: 'weather',
    existingSeam: 'live-feeds-keyless current weather + air quality (Bronx)',
    gapFilledHere: 'parameterized Guardian fallback plan + current parser (any lat/lon)',
    priorEvidence: 'current/air feeds probe-verified 2026-12-19/20 (keyless feeds header)',
    newLegState: 'NOT_TESTED_LIVE', temporal: 'OBSERVED',
    attribution: 'Open-Meteo (CC BY 4.0)' },
];

/* Guardian fallback order per capability. Always ends at NO_DATA. */
export const GUARDIAN_FALLBACK: Record<GuardianCapability, string[]> = {
  weather: ['noaa-nws', 'open-meteo'],
  imagery: ['nasa-gibs', 'openstreetmap'],
  transit: ['mta-gtfs-rt'],
  defi: ['defillama'],
  flights: ['opensky'],
  earthquakes: ['usgs'],
  maps: ['openstreetmap', 'nasa-gibs'],
};

/* ------------------------------------------------------------------ */
/* NOAA/NWS forecast leg (gap 1). Forecast = PREDICTED, never LIVE.    */
/* ------------------------------------------------------------------ */

export function nwsPointsPlan(lat: number, lon: number): GuardianPlan | null {
  if (!validLatLon(lat, lon)) return null;
  return {
    provider: 'noaa-nws', capability: 'weather', temporal: 'PREDICTED',
    url: `https://api.weather.gov/points/${lat.toFixed(4)},${lon.toFixed(4)}`,
    attribution: 'NOAA / National Weather Service',
    note: 'Step 1 of 2. NWS asks for an identifying User-Agent; keyless, US only.',
  };
}

/** Step 2: only follow a forecast URL that stays on api.weather.gov. */
export function nwsForecastPlan(pointsJson: unknown): GuardianPlan | null {
  const url = (pointsJson as any)?.properties?.forecast;
  if (typeof url !== 'string') return null;
  let parsed: URL;
  try { parsed = new URL(url); } catch { return null; }
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'api.weather.gov') return null;
  return {
    provider: 'noaa-nws', capability: 'weather', temporal: 'PREDICTED',
    url: parsed.toString(),
    attribution: 'NOAA / National Weather Service',
    note: 'Step 2 of 2. Periods are a forecast (predicted), not observed weather.',
  };
}

export function parseNwsForecast(json: unknown): GuardianReading {
  const periods = (json as any)?.properties?.periods;
  if (!Array.isArray(periods) || periods.length === 0 || !periods[0]?.name) {
    return noData('noaa-nws', 'weather', 'PREDICTED',
      'NOAA / National Weather Service',
      'Forecast payload had no periods — NO_DATA, never guessed.');
  }
  const p = periods[0];
  const temp = isNum(p.temperature) ? `${p.temperature}°${p.temperatureUnit ?? 'F'}` : 'NO_DATA';
  return {
    provider: 'noaa-nws', capability: 'weather', state: 'PARSED',
    temporal: 'PREDICTED', fetchedAt: null,
    value: `${p.name}: ${temp}, ${p.shortForecast ?? 'NO_DATA'} (predicted)`,
    detail: `${periods.length} forecast periods; generated ${(json as any)?.properties?.generatedAt ?? 'NO_DATA'}. Predicted, not live.`,
    attribution: 'NOAA / National Weather Service',
  };
}

/* Open-Meteo: Guardian weather fallback, parameterized. */
export function openMeteoPlan(lat: number, lon: number): GuardianPlan | null {
  if (!validLatLon(lat, lon)) return null;
  return {
    provider: 'open-meteo', capability: 'weather', temporal: 'OBSERVED',
    url: `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}`
      + '&current=temperature_2m,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph',
    attribution: 'Open-Meteo (CC BY 4.0)',
    note: 'Keyless fallback when NWS has no coverage or is stopped (429).',
  };
}

export function parseOpenMeteoCurrent(json: unknown): GuardianReading {
  const c = (json as any)?.current;
  if (!c || !isNum(c.temperature_2m)) {
    return noData('open-meteo', 'weather', 'OBSERVED', 'Open-Meteo (CC BY 4.0)',
      'Current-weather payload empty — NO_DATA.');
  }
  return {
    provider: 'open-meteo', capability: 'weather', state: 'PARSED',
    temporal: 'OBSERVED', fetchedAt: null,
    value: `${c.temperature_2m}°F · wind ${isNum(c.wind_speed_10m) ? c.wind_speed_10m : 'NO_DATA'} mph at ${c.time ?? 'NO_DATA'}`,
    detail: 'Model current conditions as reported by Open-Meteo; live only if just fetched.',
    attribution: 'Open-Meteo (CC BY 4.0)',
  };
}

/* ------------------------------------------------------------------ */
/* MTA GTFS-RT keyless leg (gap 2). Trip updates are PREDICTED.        */
/* Feed paths are the published keyless api-endpoint.mta.info feeds;   */
/* CORS/proxy need is UNVERIFIED in this lane — plan says so.          */
/* ------------------------------------------------------------------ */

export const MTA_GTFS_RT_FEEDS: Record<string, string> = {
  'subway-1234567': 'nyct%2Fgtfs',
  'subway-ace': 'nyct%2Fgtfs-ace',
  'subway-bdfm': 'nyct%2Fgtfs-bdfm',
  'subway-g': 'nyct%2Fgtfs-g',
  'subway-jz': 'nyct%2Fgtfs-jz',
  'subway-nqrw': 'nyct%2Fgtfs-nqrw',
  'subway-l': 'nyct%2Fgtfs-l',
  'subway-si': 'nyct%2Fgtfs-si',
  'lirr': 'lirr%2Fgtfs-lirr',
  'metro-north': 'mnr%2Fgtfs-mnr',
};

export function mtaGtfsRtPlan(feedId: string): GuardianPlan | null {
  const path = MTA_GTFS_RT_FEEDS[feedId];
  if (!path) return null;
  return {
    provider: 'mta-gtfs-rt', capability: 'transit', temporal: 'PREDICTED',
    url: `https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/${path}`,
    attribution: 'MTA GTFS-RT (predicted arrivals, not live positions)',
    note: 'Keyless protobuf feed. Browser CORS unverified — route via proxy if blocked. '
      + 'Bus leg not included: exact keyless path unverified, not invented.',
  };
}

/* Minimal protobuf wire inspection of a GTFS-RT FeedMessage:
 * field 1 = header (sub-field 3 = timestamp), field 2 = entity
 * (repeated). Counts entities and reads the header timestamp only;
 * it does not decode trip semantics, so nothing predicted is ever
 * presented as a live position. Malformed bytes -> NO_DATA. */
function readVarint(bytes: Uint8Array, pos: number): [number, number] | null {
  let result = 0; let shift = 0; let p = pos;
  while (p < bytes.length && shift < 64) {
    const b = bytes[p++];
    result += (b & 0x7f) * 2 ** shift;
    if ((b & 0x80) === 0) return [result, p];
    shift += 7;
  }
  return null;
}

function skipField(bytes: Uint8Array, pos: number, wire: number): number | null {
  if (wire === 0) { const r = readVarint(bytes, pos); return r ? r[1] : null; }
  if (wire === 1) return pos + 8 <= bytes.length ? pos + 8 : null;
  if (wire === 5) return pos + 4 <= bytes.length ? pos + 4 : null;
  if (wire === 2) {
    const r = readVarint(bytes, pos);
    if (!r) return null;
    const end = r[1] + r[0];
    return end <= bytes.length ? end : null;
  }
  return null;
}

export interface GtfsRtInspection {
  state: 'PARSED' | 'NO_DATA';
  entityCount: number | null;
  headerTimestamp: number | null;
  detail: string;
}

export function inspectGtfsRt(bytes: Uint8Array): GtfsRtInspection {
  const fail = (detail: string): GtfsRtInspection =>
    ({ state: 'NO_DATA', entityCount: null, headerTimestamp: null, detail });
  if (!bytes || bytes.length === 0) return fail('Empty GTFS-RT body — NO_DATA.');
  let pos = 0; let entities = 0; let headerTs: number | null = null; let sawHeader = false;
  while (pos < bytes.length) {
    const tag = readVarint(bytes, pos);
    if (!tag) return fail('Malformed protobuf tag — NO_DATA, not guessed.');
    const [tagValue, afterTag] = tag;
    const field = Math.floor(tagValue / 8); const wire = tagValue % 8;
    if (field === 0) return fail('Invalid protobuf field 0 — NO_DATA.');
    if ((field === 1 || field === 2) && wire === 2) {
      const len = readVarint(bytes, afterTag);
      if (!len) return fail('Malformed length prefix — NO_DATA.');
      const start = len[1]; const end = start + len[0];
      if (end > bytes.length) return fail('Truncated GTFS-RT message — NO_DATA.');
      if (field === 2) {
        entities++;
      } else {
        sawHeader = true;
        let hp = start;
        while (hp < end) {
          const htag = readVarint(bytes, hp);
          if (!htag || htag[1] > end) break;
          const hField = Math.floor(htag[0] / 8); const hWire = htag[0] % 8;
          if (hField === 3 && hWire === 0) {
            const v = readVarint(bytes, htag[1]);
            if (v && v[1] <= end) headerTs = v[0];
            hp = v ? v[1] : end;
          } else {
            const next = skipField(bytes, htag[1], hWire);
            if (next === null || next > end) break;
            hp = next;
          }
        }
      }
      pos = end;
    } else {
      const next = skipField(bytes, afterTag, wire);
      if (next === null) return fail('Malformed protobuf field — NO_DATA.');
      pos = next;
    }
  }
  if (!sawHeader) return fail('No GTFS-RT header field — not a feed message, NO_DATA.');
  return {
    state: 'PARSED', entityCount: entities, headerTimestamp: headerTs,
    detail: `${entities} feed entities (trip updates/alerts are predicted, not live positions)`
      + (headerTs ? `; header timestamp ${new Date(headerTs * 1000).toISOString()}` : '; header timestamp NO_DATA'),
  };
}

/* ------------------------------------------------------------------ */
/* NASA GIBS dated-layer plan consumer (gap 3). Dated, never LIVE.     */
/* ------------------------------------------------------------------ */

export interface GibsLayerLike {
  id: string; label: string; layer: string; dateMode: string; truth: string;
}

export interface GibsDatedPlan extends GuardianPlan {
  dateISO: string;
  ageDays: number;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function gibsDatedPlan(
  layer: GibsLayerLike, dateISO: string,
  z: number, y: number, x: number, todayISO: string,
): GibsDatedPlan | GuardianReading {
  const fail = (detail: string): GuardianReading =>
    noData('nasa-gibs', 'imagery', 'DATED', 'NASA GIBS / ESDIS', detail);
  if (!layer?.layer || layer.truth === 'SLOT_ONLY' || layer.truth === 'KEY_SLOT') {
    return fail(`GIBS layer ${layer?.id ?? 'unknown'} is a slot with no verified layer id — NO_DATA, id never invented.`);
  }
  if (!ISO_DATE.test(dateISO) || !ISO_DATE.test(todayISO)) {
    return fail('GIBS date must be YYYY-MM-DD — NO_DATA.');
  }
  const ageDays = Math.round(
    (Date.parse(`${todayISO}T00:00:00Z`) - Date.parse(`${dateISO}T00:00:00Z`)) / 86_400_000,
  );
  if (!Number.isFinite(ageDays) || ageDays < 0) {
    return fail('GIBS date is in the future — refused, dated imagery cannot be from tomorrow.');
  }
  if (![z, y, x].every((n) => Number.isInteger(n) && n >= 0) || z > 9) {
    return fail('Tile z/y/x outside the GIBS Level9 grid — NO_DATA.');
  }
  const nearLive = layer.dateMode === 'near-real-time';
  return {
    provider: 'nasa-gibs', capability: 'imagery',
    temporal: nearLive ? 'NEAR_LIVE_DATED' : 'DATED',
    url: `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${layer.layer}`
      + `/default/${dateISO}/GoogleMapsCompatible_Level9/${z}/${y}/${x}.jpg`,
    attribution: 'NASA GIBS / ESDIS',
    note: nearLive
      ? 'Near-real-time dated imagery (~10-min cadence class) — still dated, never live video.'
      : `Dated imagery from ${dateISO} (${ageDays} day(s) old) — never presented as live.`,
    dateISO, ageDays,
  };
}

/* ------------------------------------------------------------------ */
/* OpenSky anonymous leg (gap 4). Credit-limited; 429 = hard stop.     */
/* ------------------------------------------------------------------ */

export interface BBox { lamin: number; lomin: number; lamax: number; lomax: number }

export function openSkyPlan(bbox: BBox): GuardianPlan | null {
  const { lamin, lomin, lamax, lomax } = bbox ?? ({} as BBox);
  if (!validLatLon(lamin, lomin) || !validLatLon(lamax, lomax)) return null;
  if (lamin >= lamax || lomin >= lomax) return null;
  return {
    provider: 'opensky', capability: 'flights', temporal: 'OBSERVED',
    url: `https://opensky-network.org/api/states/all?lamin=${lamin}&lomin=${lomin}&lamax=${lamax}&lomax=${lomax}`,
    attribution: 'OpenSky Network (anonymous, credit-limited)',
    note: 'Anonymous quota is small (~400 credits/day class, registry note); '
      + 'browser CORS unverified — proxy-preferred. 429 stops this leg, no retry.',
  };
}

export function parseOpenSkyStates(json: unknown): GuardianReading {
  const states = (json as any)?.states;
  if (!Array.isArray(states)) {
    return noData('opensky', 'flights', 'OBSERVED',
      'OpenSky Network (anonymous, credit-limited)',
      'States payload missing/null — NO_DATA (not zero aircraft).');
  }
  if (states.length === 0) {
    return {
      provider: 'opensky', capability: 'flights', state: 'PARSED',
      temporal: 'OBSERVED', fetchedAt: null,
      value: '0 aircraft states in bbox (recorded empty)',
      detail: `Feed time ${(json as any)?.time ?? 'NO_DATA'}.`,
      attribution: 'OpenSky Network (anonymous, credit-limited)',
    };
  }
  const first = states[0];
  const callsign = typeof first?.[1] === 'string' ? first[1].trim() : '';
  return {
    provider: 'opensky', capability: 'flights', state: 'PARSED',
    temporal: 'OBSERVED', fetchedAt: null,
    value: `${states.length} aircraft states${callsign ? ` · e.g. ${callsign}` : ''}`,
    detail: 'Reported ADS-B states as parsed; live only if just fetched, positions can lag.',
    attribution: 'OpenSky Network (anonymous, credit-limited)',
  };
}

/* ------------------------------------------------------------------ */
/* USGS / DefiLlama / OSM plans+parsers under the shared contract.     */
/* ------------------------------------------------------------------ */

export function usgsQuakesPlan(): GuardianPlan {
  return {
    provider: 'usgs', capability: 'earthquakes', temporal: 'OBSERVED',
    url: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson',
    attribution: 'USGS Earthquake Hazards Program',
    note: 'Keyless GeoJSON summary feed, M2.5+ past day.',
  };
}

export function parseUsgsQuakes(json: unknown): GuardianReading {
  const features = (json as any)?.features;
  if (!Array.isArray(features)) {
    return noData('usgs', 'earthquakes', 'OBSERVED',
      'USGS Earthquake Hazards Program', 'GeoJSON features missing — NO_DATA.');
  }
  const top = features[0]?.properties;
  return {
    provider: 'usgs', capability: 'earthquakes', state: 'PARSED',
    temporal: 'OBSERVED', fetchedAt: null,
    value: features.length
      ? `${features.length} quakes M2.5+ past day · latest M${top?.mag ?? 'NO_DATA'} ${top?.place ?? ''}`.trim()
      : '0 quakes M2.5+ in past day (recorded empty)',
    detail: 'USGS summary feed as parsed; live only if just fetched.',
    attribution: 'USGS Earthquake Hazards Program',
  };
}

export function defillamaChainsPlan(): GuardianPlan {
  return {
    provider: 'defillama', capability: 'defi', temporal: 'OBSERVED',
    url: 'https://api.llama.fi/v2/chains',
    attribution: 'DefiLlama public API',
    note: 'Observation only — TVL reading never authorizes any transaction.',
  };
}

export function parseDefillamaChains(json: unknown): GuardianReading {
  if (!Array.isArray(json) || !json[0]?.name || !isNum(json[0]?.tvl)) {
    return noData('defillama', 'defi', 'OBSERVED', 'DefiLlama public API',
      'Chains payload empty — NO_DATA, never $0.');
  }
  return {
    provider: 'defillama', capability: 'defi', state: 'PARSED',
    temporal: 'OBSERVED', fetchedAt: null,
    value: `Top: ${json[0].name} $${(json[0].tvl / 1e9).toFixed(2)}B TVL · ${json.length} chains tracked`,
    detail: 'DefiLlama aggregate as parsed; observation only, no execution.',
    attribution: 'DefiLlama public API',
  };
}

export function osmTilePlan(z: number, x: number, y: number): GuardianPlan | null {
  if (![z, x, y].every((n) => Number.isInteger(n) && n >= 0) || z > 19) return null;
  const max = 2 ** z;
  if (x >= max || y >= max) return null;
  return {
    provider: 'openstreetmap', capability: 'maps', temporal: 'DATED',
    url: `https://tile.openstreetmap.org/${z}/${x}/${y}.png`,
    attribution: '© OpenStreetMap contributors',
    note: 'Dated community map tiles. Usage policy: attribution required, '
      + 'no bulk/systematic downloading; Nominatim geocoding stays behind the OSM seam/proxy at 1 req/s.',
  };
}

/* ------------------------------------------------------------------ */
/* Guardian decision: fallback order, 429 hard stop, NO_DATA floor.    */
/* ------------------------------------------------------------------ */

export interface GuardianAttempt {
  provider: string;
  /** HTTP status, or 'OK' | 'EMPTY' | 'NETWORK_ERROR'. */
  outcome: number | 'OK' | 'EMPTY' | 'NETWORK_ERROR';
}

export interface GuardianDecision {
  action: 'USE' | 'TRY_NEXT' | 'STOP_NO_DATA';
  provider: string | null;
  stoppedProviders: string[];
  detail: string;
}

export function guardianDecide(
  capability: GuardianCapability, attempts: GuardianAttempt[],
): GuardianDecision {
  const order = GUARDIAN_FALLBACK[capability] ?? [];
  const stopped: string[] = [];
  const tried = new Set<string>();
  for (const a of attempts) {
    tried.add(a.provider);
    if (a.outcome === 'OK') {
      return { action: 'USE', provider: a.provider, stoppedProviders: stopped,
        detail: `${a.provider} answered with usable data.` };
    }
    if (a.outcome === 429) stopped.push(a.provider); // hard stop, never retry
  }
  const next = order.find((p) => !tried.has(p) && !stopped.includes(p));
  if (next) {
    return { action: 'TRY_NEXT', provider: next, stoppedProviders: stopped,
      detail: stopped.length
        ? `${stopped.join(', ')} hit 429 — hard stop, no retry. Guardian falls to ${next}.`
        : `Guardian falls to next leg: ${next}.` };
  }
  return { action: 'STOP_NO_DATA', provider: null, stoppedProviders: stopped,
    detail: 'Every Guardian leg exhausted or stopped — NO_DATA floor, nothing fabricated.' };
}

/* Fetch one plan. 429 -> RATE_LIMITED_STOP with NO retry. The parser
 * decides PARSED vs NO_DATA; only a real answer sets fetchedAt. */
export async function fetchGuardian(
  plan: GuardianPlan,
  parse: (json: unknown) => GuardianReading,
  fetchFn: typeof fetch = fetch,
): Promise<GuardianReading> {
  const base = {
    provider: plan.provider, capability: plan.capability,
    temporal: plan.temporal, attribution: plan.attribution,
  };
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 12000);
    const r = await fetchFn(plan.url, {
      signal: ctl.signal, headers: { accept: 'application/json' },
    });
    clearTimeout(t);
    if (r.status === 429) {
      return { ...base, state: 'RATE_LIMITED_STOP', value: null, fetchedAt: new Date().toISOString(),
        detail: 'HTTP 429 — hard stop for this provider, no retry. Guardian falls to the next leg or NO_DATA.' };
    }
    if (!r.ok) {
      return { ...base, state: 'ERROR', value: null, fetchedAt: new Date().toISOString(),
        detail: `HTTP ${r.status} — source answered with an error, no value claimed.` };
    }
    const reading = parse(await r.json());
    return { ...reading, fetchedAt: new Date().toISOString() };
  } catch (e) {
    return { ...base, state: 'ERROR', value: null, fetchedAt: null,
      detail: `Fetch failed (${e instanceof Error ? e.name : 'unknown'}) — NO_DATA until it answers.` };
  }
}

/* Self-audit: honesty invariants over the static tables. */
export function guardianWorldProblems(): string[] {
  const problems: string[] = [];
  if (GUARDIAN_WORLD_CAN_EXECUTE !== false) problems.push('execution-enabled');
  if (GUARDIAN_PROVIDERS.length !== 8) problems.push('provider-count');
  for (const row of GUARDIAN_PROVIDERS) {
    if (!row.attribution) problems.push(`no-attribution:${row.id}`);
    if (!GUARDIAN_FALLBACK[row.capability]?.includes(row.id)) {
      problems.push(`not-in-fallback:${row.id}`);
    }
    if ((row.id === 'nasa-gibs' || row.id === 'openstreetmap')
      && row.temporal !== 'DATED') problems.push(`imagery-not-dated:${row.id}`);
    if ((row.id === 'noaa-nws' || row.id === 'mta-gtfs-rt')
      && row.temporal !== 'PREDICTED') problems.push(`prediction-not-labelled:${row.id}`);
  }
  for (const [cap, order] of Object.entries(GUARDIAN_FALLBACK)) {
    if (order.length === 0) problems.push(`empty-fallback:${cap}`);
  }
  return problems;
}

export function guardianWorldSummary(): {
  providers: number; notTestedLive: number; planOnly: number; canExecute: false;
} {
  return {
    providers: GUARDIAN_PROVIDERS.length,
    notTestedLive: GUARDIAN_PROVIDERS.filter((p) => p.newLegState === 'NOT_TESTED_LIVE').length,
    planOnly: GUARDIAN_PROVIDERS.filter((p) => p.newLegState === 'PLAN_ONLY_NOT_TESTED_LIVE').length,
    canExecute: false,
  };
}
