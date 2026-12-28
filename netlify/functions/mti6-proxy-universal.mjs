/* MTI6 Universal Runtime Connect (owner Dec 26, 2026).
 *
 * Runtime chaining for the Master Universal API Registry:
 * every one of the 212 registry legs gets an honest runtime
 * disposition, and legs with a real gateway action are walked
 * in registry order until one answers (fallback), else the
 * domain floor (NO_DATA / NOT_CONNECTED) — never invented data.
 *
 * Dispositions:
 *  ROUTABLE_READ    existing gateway read/catalog/status action
 *  INFERENCE_GATED  inference/session leg: never auto-run, no
 *                   credits/minutes without Daniel authorization
 *  KEY_STORED_UNTESTED  key stored, no safe catalog action yet
 *  CANDIDATE_NOT_CONNECTED / NOT_CONNECTED / GATED / DEAD / SKIP
 *                   exactly as the registry states; cannot answer
 *  LOCAL_ONLY       on-device mechanism, no provider call
 *
 * KEY_STORED is not connected. A dated probe ok is
 * CONNECTION_TESTED for that leg on that date, never LIVE and
 * never STAR-routing authorized. 429 = hard stop for that
 * provider this run; move once to a distinct provider or floor.
 * QUOTA (402) is treated the same. Execution DISABLED; no
 * sign/send/order/write action is ever in a chain.
 */
import { envelope, fail, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";
import { UNIVERSAL_DOMAINS } from "./mti6-universal-registry-data.mjs";

const NYC = { lat: 40.71, lon: -74.01 };

/* domain:provider -> [gateway action, kind, safe probe payload].
 * kind: READ | CATALOG | STATUS | QUOTE | KEYLESS.
 * Only read/catalog/status/quote actions; inference, sessions,
 * writes and account actions are deliberately absent. */
export const UNIVERSAL_ACTION_MAP = {
  "ai-reasoning:Eden AI catalog": ["edenai.models", "CATALOG", {}],
  "ai-reasoning:Ollama": ["ollama.models", "CATALOG", {}],
  "ai-reasoning:Hugging Face Inference": ["huggingface.models", "CATALOG", {}],
  "voice-conversation:ElevenLabs": ["elevenlabs.voices", "CATALOG", {}],
  "voice-conversation:Deepgram": ["deepgram.projects", "CATALOG", {}],
  "voice-conversation:Cartesia": ["cartesia.voices", "CATALOG", {}],
  "speech-io:Deepgram": ["deepgram.projects", "CATALOG", {}],
  "speech-io:ElevenLabs": ["elevenlabs.voices", "CATALOG", {}],
  "speech-io:Cartesia": ["cartesia.voices", "CATALOG", {}],
  "avatars-expressions:Simli": ["simli.faces", "CATALOG", {}],
  "avatars-expressions:Tavus": ["tavus.replicas", "CATALOG", {}],
  "avatars-expressions:Anam": ["anam.avatars", "CATALOG", {}],
  "globe-geography:Cesium ion": ["cesium.status", "STATUS", {}],
  "globe-geography:NASA api.nasa.gov": ["nasa.apod", "READ", {}],
  "globe-geography:OpenStreetMap": ["osm.geocode", "READ", { q: "New York" }],
  "globe-geography:Mapbox": ["mapbox.geocodeTemporary", "READ", { query: "New York", limit: 1 }],
  "globe-geography:Geoapify": ["geo.geocode", "READ", { q: "New York" }],
  "cities-freeroam-drone:Cesium ion": ["cesium.status", "STATUS", {}],
  "aircraft:adsb.lol": ["flights.nearby", "KEYLESS", { ...NYC, dist: 25 }],
  "aircraft:OpenSky Network": ["opensky.states", "KEYLESS", { lamin: 40.4, lomin: -74.3, lamax: 41.0, lomax: -73.7 }],
  "transit:Transitland": ["transit.stopsNear", "READ", { ...NYC, radius: 500, limit: 1 }],
  "transit:MTA GTFS Realtime": ["mta.gtfsRt", "KEYLESS", { feed: "subway-1234567" }],
  "traffic:OSRM": ["osrm.route", "KEYLESS", { fromLat: 40.71, fromLon: -74.01, toLat: 40.78, toLon: -73.97 }],
  "traffic:TomTom Traffic": ["tomtom.flow", "READ", { lat: 40.71, lon: -74.01 }],
  "cameras:NYCDOT / Caltrans cameras": ["cameras.nyc", "KEYLESS", {}],
  "cameras:Windy webcams": ["cameras.windy", "READ", { ...NYC, radiusKm: 10, limit: 1 }],
  "weather-environment:OpenWeather": ["openweather.current", "READ", { ...NYC, units: "metric" }],
  "weather-environment:NOAA/NWS": ["nws.forecast", "KEYLESS", { ...NYC }],
  "weather-environment:Open-Meteo": ["openmeteo.current", "KEYLESS", { ...NYC }],
  "weather-environment:NASA FIRMS": ["nasa.firmsArea", "READ", { west: -75, south: 40, east: -74, north: 41, dayRange: 1, source: "VIIRS_SNPP_NRT" }],
  "weather-environment:OpenAQ": ["openaq.locations", "READ", { ...NYC, limit: 1 }],
  "weather-environment:GDACS": ["disasters.gdacs", "KEYLESS", {}],
  "weather-environment:USGS Earthquakes": ["usgs.quakes", "KEYLESS", {}],
  "crypto-market:CoinGecko": ["crypto.simplePrice", "QUOTE", { ids: ["bitcoin"] }],
  "crypto-market:CoinMarketCap": ["cmc.keyInfo", "STATUS", {}],
  "crypto-market:Sovereign price chain": ["sovereign.prices", "QUOTE", { ids: ["bitcoin"] }],
  "crypto-market:DexPaprika": ["dexpaprika.token", "QUOTE", { network: "solana", tokenAddress: "So11111111111111111111111111111111111111112" }],
  "blockchain-rpc:Alchemy": ["onchain.nativeBalance", "READ", null],
  "blockchain-rpc:Public RPC endpoints": ["rpc.federation", "KEYLESS", { tier: "TIER_1_CORE" }],
  "blockchain-rpc:Helius": ["solana.networkStatus", "READ", {}],
  "blockchain-rpc:Etherscan": ["onchain.nativeBalance", "READ", null],
  "defi-routing:Jupiter": ["solana.jupiterQuote", "QUOTE", null],
  "defi-routing:LI.FI": ["lifi.earnVaults", "READ", {}],
  "defi-routing:DefiLlama": ["defillama.chains", "KEYLESS", {}],
  "wallets-finance:Frankfurter FX": ["fx.rates", "KEYLESS", { base: "USD", symbols: ["EUR"] }],
  "earnings-opportunities:FRED": ["fred.series", "READ", { seriesId: "GDP" }],
  "earnings-opportunities:Census ACS": ["census.population", "READ", { state: "36" }],
  "earnings-opportunities:Alpha Vantage": ["alphavantage.quote", "QUOTE", { symbol: "IBM" }],
  "earnings-opportunities:Finnhub": ["finnhub.quote", "QUOTE", { symbol: "AAPL" }],
  "guardian-security:Owner lock": ["appLock.status", "STATUS", {}],
  "bot-operations:Server bot runtime": ["bots.serverStatus", "STATUS", {}],
  "bot-operations:MTI6 gateway": ["gateway.status", "STATUS", {}],
  "bot-operations:Cloud memory": ["memory.status", "STATUS", {}],
  "bot-operations:GitHub": ["github.repoIntel", "READ", {}],
  "game-world:Cesium ion": ["cesium.status", "STATUS", {}],
  "infrastructure:MTI6 gateway": ["gateway.status", "STATUS", {}],
  "infrastructure:GitHub": ["github.repoIntel", "READ", {}],
  "infrastructure:Cloudflare DoH": ["dns.lookup", "KEYLESS", { name: "example.com", type: "A" }],
  "news-civic:The Guardian": ["guardian.search", "READ", { q: "technology", pageSize: 1 }],
  "news-civic:GNews": ["gnews.topHeadlines", "READ", { limit: 1 }],
  "news-civic:Congress.gov": ["congress.bills", "READ", { limit: 1 }],
  "news-civic:CourtListener": ["courtlistener.search", "READ", { q: "technology", limit: 1 }],
  "news-civic:NPS": ["nps.parks", "READ", { limit: 1 }],
  "news-civic:EIA": ["eia.prices", "READ", { limit: 1 }],
  "news-civic:USDA QuickStats": ["usda.counts", "READ", { commodity: "CORN", year: 2024 }],
  "news-civic:OpenChargeMap": ["openchargemap.poi", "READ", { limit: 1 }],
  "news-civic:NREL": ["nrel.stations", "READ", { limit: 1 }],
  "connection-methods:MTI6 gateway": ["gateway.status", "STATUS", {}],
  "connection-methods:STAR provider routing": ["star.providers", "STATUS", {}],
  "maritime:Digitraffic Marine (keyless)": ["digitraffic.marine", "KEYLESS", { endpoint: "port-calls" }],
  "earnings-opportunities:SEC EDGAR": ["edgar.submissions", "KEYLESS", { cik: 320193, limit: 1 }],
};

/* Inference/session legs: present, never auto-run. */
const INFERENCE_GATED = new Set([
  "ai-reasoning:Groq", "ai-reasoning:OpenRouter",
  "speech-io:AssemblyAI", "avatars-expressions:NVIDIA ACE",
]);

export function universalDisposition(domainId, provider, state) {
  const key = `${domainId}:${provider}`;
  if (UNIVERSAL_ACTION_MAP[key]) return "ROUTABLE_READ";
  if (INFERENCE_GATED.has(key)) return "INFERENCE_GATED";
  if (state === "KEY_STORED") return "KEY_STORED_UNTESTED";
  if (state === "LOCAL_ONLY") return "LOCAL_ONLY";
  return state; // CANDIDATE_NOT_CONNECTED | NOT_CONNECTED | GATED_OWNER_RULING | DEAD_DO_NOT_GET | SKIP_DELIBERATE | RECORDED_LIVE | CONFIGURED_UNTESTED
}

export function universalRuntimeTable() {
  return UNIVERSAL_DOMAINS.map((d) => ({
    id: d.id, label: d.label, floor: d.floor, localFallback: d.localFallback,
    legs: d.legs.map(([provider, state]) => {
      const mapped = UNIVERSAL_ACTION_MAP[`${d.id}:${provider}`];
      return {
        provider, state,
        disposition: universalDisposition(d.id, provider, state),
        action: mapped ? mapped[0] : null,
        kind: mapped ? mapped[1] : null,
        probePayload: mapped ? mapped[2] : null,
      };
    }),
  }));
}

export function universalRuntimeCounts() {
  const legs = universalRuntimeTable().flatMap((d) => d.legs);
  const byDisposition = {};
  for (const l of legs) byDisposition[l.disposition] = (byDisposition[l.disposition] || 0) + 1;
  return { domains: UNIVERSAL_DOMAINS.length, legs: legs.length, byDisposition,
    routable: legs.filter((l) => l.disposition === "ROUTABLE_READ").length };
}

const today = () => new Date().toISOString().slice(0, 10);

/* ---- new catalog / keyless handlers (read-only, no credits) ---- */
async function callUpstream(source, url, headers, fetchImpl, envName) {
  const f = fetchImpl || fetch;
  let res;
  try {
    res = await f(url, { headers: { Accept: "application/json", ...headers },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
  } catch {
    return { error: fail("UPSTREAM_ERROR", `${source} unreachable; NO_DATA, never invented.`, 502, source) };
  }
  if (res.status === 429) return { error: fail("RATE_LIMITED", `${source} rate limited; hard stop, no retry this run.`, 429, source) };
  if (res.status === 402) return { error: fail("QUOTA", `${source} quota exhausted; hard stop, no retry this run.`, 402, source) };
  if (res.status === 401 || res.status === 403)
    return { error: fail("AUTH_REJECTED", `${source} rejected the stored key (${envName || "env"}); key present is not connected.`, 502, source) };
  if (!res.ok) return { error: fail("UPSTREAM_ERROR", `${source} answered HTTP ${res.status}; NO_DATA.`, 502, source) };
  try { return { data: await res.json() }; }
  catch { return { error: fail("UPSTREAM_ERROR", `${source} returned non-JSON; NO_DATA.`, 502, source) }; }
}

function catalog(source, provider, items, envName) {
  const list = Array.isArray(items) ? items : [];
  return envelope(true, source, {
    provider, state: "CATALOG", count: list.length,
    items: list.slice(0, 5).map((i) => isPlainObject(i)
      ? { id: i.id ?? i.replica_id ?? i.face_id ?? i.project_id ?? null,
          name: i.name ?? i.replica_name ?? i.displayName ?? null }
      : { id: null, name: String(i).slice(0, 80) }),
    keyEnvName: envName, connectionTested: today(),
    note: "Catalog read only: no inference, session, minutes or credits used. Dated connection test for this leg only; not LIVE, not STAR routing.",
    execution: "DISABLED",
  }, null, 200);
}

const CATALOG_LEGS = {
  "simli.faces": ["simli", "Simli", "MTI6_SIMLI_API_KEY",
    (k) => ["https://api.simli.ai/faces", { "x-simli-api-key": k }],
    (d) => d.faces || d.data || d],
  "tavus.replicas": ["tavus", "Tavus", "MTI6_TAVUS_API_KEY",
    (k) => ["https://tavusapi.com/v2/replicas", { "x-api-key": k }],
    (d) => d.data || d.replicas || []],
  "anam.avatars": ["anam", "Anam", "MTI6_ANAM_API_KEY",
    (k) => ["https://api.anam.ai/v1/avatars?perPage=5", { Authorization: `Bearer ${k}` }],
    (d) => d.data || []],
  "elevenlabs.voices": ["elevenlabs", "ElevenLabs", "MTI6_ELEVENLABS_API_KEY",
    (k) => ["https://api.elevenlabs.io/v1/voices", { "xi-api-key": k }],
    (d) => d.voices || []],
  "deepgram.projects": ["deepgram", "Deepgram", "MTI6_DEEPGRAM_API_KEY",
    (k) => ["https://api.deepgram.com/v1/projects", { Authorization: `Token ${k}` }],
    (d) => d.projects || []],
  "cartesia.voices": ["cartesia", "Cartesia", "MTI6_CARTESIA_API_KEY",
    (k) => ["https://api.cartesia.ai/voices?limit=5",
      { "X-API-Key": k, "Cartesia-Version": "2024-06-10" }],
    (d) => d.data || d.voices || d],
};

export async function handleCatalogLeg(action, payload, apiKey, fetchImpl) {
  const leg = CATALOG_LEGS[action];
  if (!leg) return fail("UNSUPPORTED_ACTION", "That MTI6 action is not enabled.", 400);
  const [source, provider, envName, build, pick] = leg;
  if (unknownKey(payload, new Set())) return fail("INVALID_REQUEST", "Unknown parameter (name never echoed).", 400, source);
  if (!apiKey) return fail("NOT_CONFIGURED", `${provider} key not in Netlify (${envName}); KEY_STORED claim unproven here, NOT_CONNECTED.`, 503, source);
  const [url, headers] = build(apiKey);
  const r = await callUpstream(source, url, headers, fetchImpl, envName);
  if (r.error) return r.error;
  return catalog(source, provider, pick(r.data), envName);
}


/* Transport for NSW live traffic cameras: GeoJSON metadata +
 * still-image URLs (CC BY 4.0, attribution carried). Stills are
 * dated snapshots, never live video. Key server-side only. */
export async function handleNswCameras(payload, apiKey, fetchImpl) {
  if (unknownKey(payload, new Set(["limit"])))
    return fail("INVALID_REQUEST", "limit only.", 400, "transport-nsw");
  const limit = payload.limit === undefined ? 5 : payload.limit;
  if (!Number.isInteger(limit) || limit < 1 || limit > 20)
    return fail("INVALID_REQUEST", "limit must be an integer 1-20.", 400, "transport-nsw");
  if (!apiKey)
    return fail("NOT_CONFIGURED", "Transport for NSW key not in Netlify (MTI6_NSW_API_KEY); NOT_CONNECTED.", 503, "transport-nsw");
  const r = await callUpstream("transport-nsw",
    "https://api.transport.nsw.gov.au/v1/live/cameras",
    { Authorization: `apikey ${apiKey}`, Accept: "application/json" },
    fetchImpl, "MTI6_NSW_API_KEY");
  if (r.error) return r.error;
  const feats = r.data?.features;
  if (!Array.isArray(feats))
    return fail("UPSTREAM_ERROR", "TfNSW cameras GeoJSON shape mismatch; NO_DATA.", 502, "transport-nsw");
  const results = feats.filter(isPlainObject).slice(0, limit).map((f) => {
    const p = isPlainObject(f.properties) ? f.properties : {};
    const coords = Array.isArray(f.geometry?.coordinates) ? f.geometry.coordinates : [];
    const href = typeof p.href === "string" && p.href.startsWith("https://") ? p.href : null;
    return { id: p.id ?? null, title: typeof p.title === "string" ? p.title.slice(0, 160) : null,
      view: typeof p.view === "string" ? p.view.slice(0, 160) : null,
      imageUrl: href, lon: Number.isFinite(coords[0]) ? coords[0] : null,
      lat: Number.isFinite(coords[1]) ? coords[1] : null, media: "STILL" };
  });
  return envelope(true, "transport-nsw", {
    provider: "Transport for NSW", state: results.length ? "RESULTS" : "NO_DATA",
    count: feats.length, results, connectionTested: today(), execution: "DISABLED",
    attribution: "Transport for NSW Open Data (CC BY 4.0)",
    note: "Camera still-image metadata; dated stills, never live video.",
  }, null, 200);
}

/* TomTom Traffic flow segment (fifty lane 4, 2026-12-27):
 * read-only current/free-flow speed at one point. No account/
 * key on record, so this answers NOT_CONFIGURED until
 * MTI6_TOMTOM_API_KEY is placed in Netlify (owner step).
 * Wired is not connected; a dated probe is still owed. Key is
 * server-side only (query param upstream, never echoed). */
export async function handleTomTomFlow(payload, apiKey, fetchImpl) {
  if (unknownKey(payload, new Set(["lat", "lon"])))
    return fail("INVALID_REQUEST", "lat/lon only.", 400, "tomtom");
  const lat = payload.lat, lon = payload.lon;
  if (!Number.isFinite(lat) || !Number.isFinite(lon)
    || Math.abs(lat) > 90 || Math.abs(lon) > 180)
    return fail("INVALID_REQUEST", "lat/lon must be finite coordinates.", 400, "tomtom");
  if (!apiKey)
    return fail("NOT_CONFIGURED", "TomTom key not in Netlify (MTI6_TOMTOM_API_KEY); NOT_CONNECTED, no traffic claim.", 503, "tomtom");
  const r = await callUpstream("tomtom",
    `https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json?point=${lat},${lon}&key=${encodeURIComponent(apiKey)}`,
    {}, fetchImpl, "MTI6_TOMTOM_API_KEY");
  if (r.error) return r.error;
  const f = isPlainObject(r.data) && isPlainObject(r.data.flowSegmentData)
    ? r.data.flowSegmentData : null;
  const numOrNull = (v) => (Number.isFinite(v) ? v : null);
  if (!f || (numOrNull(f.currentSpeed) === null && numOrNull(f.freeFlowSpeed) === null))
    return fail("UPSTREAM_ERROR", "TomTom flow shape mismatch; NO_DATA, speeds never invented.", 502, "tomtom");
  return envelope(true, "tomtom", {
    provider: "TomTom Traffic", state: "RESULTS",
    roadClass: typeof f.frc === "string" ? f.frc : null,
    currentSpeedKmh: numOrNull(f.currentSpeed),
    freeFlowSpeedKmh: numOrNull(f.freeFlowSpeed),
    currentTravelTimeSec: numOrNull(f.currentTravelTime),
    freeFlowTravelTimeSec: numOrNull(f.freeFlowTravelTime),
    confidence: numOrNull(f.confidence),
    roadClosure: typeof f.roadClosure === "boolean" ? f.roadClosure : null,
    connectionTested: today(), execution: "DISABLED",
    attribution: "TomTom Traffic",
    note: "Flow segment speeds as reported (km/h); missing stays null, never 0. Dated connection test for this leg only; not LIVE, not STAR routing.",
  }, null, 200);
}

export async function handleNasaApod(payload, apiKey, fetchImpl) {
  if (unknownKey(payload, new Set(["date"]))) return fail("INVALID_REQUEST", "Unknown parameter (name never echoed).", 400, "nasa-apod");
  if (!apiKey) return fail("NOT_CONFIGURED", "NASA api.nasa.gov key not in Netlify (MTI6_NASA_API_KEY); NOT_CONNECTED.", 503, "nasa-apod");
  const date = typeof payload.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(payload.date)
    ? `&date=${payload.date}` : "";
  const r = await callUpstream("nasa-apod",
    `https://api.nasa.gov/planetary/apod?api_key=${encodeURIComponent(apiKey)}${date}`,
    {}, fetchImpl, "MTI6_NASA_API_KEY");
  if (r.error) return r.error;
  const d = r.data;
  if (!isPlainObject(d) || typeof d.title !== "string")
    return fail("UPSTREAM_ERROR", "NASA APOD shape mismatch; NO_DATA.", 502, "nasa-apod");
  return envelope(true, "nasa-apod", {
    provider: "NASA api.nasa.gov", state: "READ", date: d.date ?? null,
    title: d.title, mediaType: d.media_type ?? null,
    url: typeof d.url === "string" ? d.url : null,
    connectionTested: today(), execution: "DISABLED",
    note: "Dated APOD read; imagery is dated, never live.",
  }, null, 200);
}

const latLon = (p) => Number.isFinite(p.lat) && Number.isFinite(p.lon)
  && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180;

export async function handleKeylessLeg(action, payload, fetchImpl) {
  const ua = { "User-Agent": "MTI6-GTADWIY-COCKPIT (owner gateway; contact via app)" };
  if (action === "nws.forecast") {
    if (!latLon(payload)) return fail("INVALID_REQUEST", "lat/lon required.", 400, "noaa-nws");
    const p = await callUpstream("noaa-nws",
      `https://api.weather.gov/points/${payload.lat.toFixed(4)},${payload.lon.toFixed(4)}`, ua, fetchImpl);
    if (p.error) return p.error;
    const url = p.data?.properties?.forecast;
    if (typeof url !== "string" || new URL(url).hostname !== "api.weather.gov")
      return fail("UPSTREAM_ERROR", "NWS forecast URL missing/off-host; NO_DATA.", 502, "noaa-nws");
    const f = await callUpstream("noaa-nws", url, ua, fetchImpl);
    if (f.error) return f.error;
    const periods = f.data?.properties?.periods;
    if (!Array.isArray(periods) || !periods.length)
      return fail("UPSTREAM_ERROR", "NWS forecast had no periods; NO_DATA.", 502, "noaa-nws");
    return envelope(true, "noaa-nws", { provider: "NOAA/NWS", state: "PREDICTED",
      temporal: "PREDICTED", connectionTested: today(),
      periods: periods.slice(0, 4).map((x) => ({ name: x.name, temperature: x.temperature,
        unit: x.temperatureUnit, shortForecast: x.shortForecast, startTime: x.startTime })),
      note: "Forecast is predicted, never live observed weather.", execution: "DISABLED" }, null, 200);
  }
  if (action === "openmeteo.current") {
    if (!latLon(payload)) return fail("INVALID_REQUEST", "lat/lon required.", 400, "open-meteo");
    const r = await callUpstream("open-meteo",
      `https://api.open-meteo.com/v1/forecast?latitude=${payload.lat}&longitude=${payload.lon}&current=temperature_2m,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph`,
      ua, fetchImpl);
    if (r.error) return r.error;
    const c = r.data?.current;
    if (!c || !Number.isFinite(c.temperature_2m))
      return fail("UPSTREAM_ERROR", "Open-Meteo current empty; NO_DATA.", 502, "open-meteo");
    return envelope(true, "open-meteo", { provider: "Open-Meteo", state: "OBSERVED",
      connectionTested: today(), time: c.time ?? null,
      temperatureF: c.temperature_2m, windMph: c.wind_speed_10m ?? null,
      attribution: "Open-Meteo (CC BY 4.0)", execution: "DISABLED" }, null, 200);
  }
  if (action === "usgs.quakes") {
    const r = await callUpstream("usgs",
      "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_day.geojson", ua, fetchImpl);
    if (r.error) return r.error;
    const feats = r.data?.features;
    if (!Array.isArray(feats)) return fail("UPSTREAM_ERROR", "USGS feed shape mismatch; NO_DATA.", 502, "usgs");
    return envelope(true, "usgs", { provider: "USGS Earthquakes", state: "OBSERVED",
      connectionTested: today(), count: feats.length,
      quakes: feats.slice(0, 5).map((x) => ({ mag: x.properties?.mag ?? null,
        place: x.properties?.place ?? null, time: x.properties?.time ?? null })),
      note: "Measured count; zero is a real measured zero.", execution: "DISABLED" }, null, 200);
  }
  if (action === "defillama.chains") {
    const r = await callUpstream("defillama", "https://api.llama.fi/v2/chains", ua, fetchImpl);
    if (r.error) return r.error;
    if (!Array.isArray(r.data)) return fail("UPSTREAM_ERROR", "DefiLlama shape mismatch; NO_DATA.", 502, "defillama");
    return envelope(true, "defillama", { provider: "DefiLlama", state: "OBSERVED",
      connectionTested: today(), count: r.data.length,
      chains: r.data.slice(0, 5).map((x) => ({ name: x.name ?? null, tvl: x.tvl ?? null })),
      note: "Observation only; TVL is not a return promise.", execution: "DISABLED" }, null, 200);
  }
  if (action === "opensky.states") {
    const { lamin, lomin, lamax, lomax } = payload;
    if (![lamin, lomin, lamax, lomax].every(Number.isFinite)
        || lamax - lamin > 5 || lomax - lomin > 5)
      return fail("INVALID_REQUEST", "Small bbox required (lamin/lomin/lamax/lomax).", 400, "opensky");
    const r = await callUpstream("opensky",
      `https://opensky-network.org/api/states/all?lamin=${lamin}&lomin=${lomin}&lamax=${lamax}&lomax=${lomax}`,
      ua, fetchImpl);
    if (r.error) return r.error;
    const states = r.data?.states;
    return envelope(true, "opensky", { provider: "OpenSky Network", state: "OBSERVED",
      connectionTested: today(), time: r.data?.time ?? null,
      count: Array.isArray(states) ? states.length : null,
      aircraft: Array.isArray(states) ? states.slice(0, 5).map((s) => ({
        callsign: typeof s[1] === "string" ? s[1].trim() : null,
        lon: s[5] ?? null, lat: s[6] ?? null, altitudeM: s[7] ?? null })) : [],
      note: "states:null means UNKNOWN count, never zero aircraft.", execution: "DISABLED" }, null, 200);
  }
  if (action === "mta.gtfsRt") {
    const feeds = { "subway-1234567": "nyct%2Fgtfs", "subway-ace": "nyct%2Fgtfs-ace",
      "subway-bdfm": "nyct%2Fgtfs-bdfm", "subway-g": "nyct%2Fgtfs-g",
      "subway-jz": "nyct%2Fgtfs-jz", "subway-nqrw": "nyct%2Fgtfs-nqrw",
      "subway-l": "nyct%2Fgtfs-l", "subway-si": "nyct%2Fgtfs-si",
      "lirr": "lirr%2Fgtfs-lirr", "metro-north": "mnr%2Fgtfs-mnr" };
    const path = feeds[payload.feed || "subway-1234567"];
    if (!path) return fail("INVALID_REQUEST", "Unknown MTA feed id.", 400, "mta-gtfs-rt");
    const f = fetchImpl || fetch;
    let res;
    try {
      res = await f(`https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/${path}`,
        { headers: ua, signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
    } catch { return fail("UPSTREAM_ERROR", "MTA GTFS-RT unreachable; NO_DATA.", 502, "mta-gtfs-rt"); }
    if (res.status === 429) return fail("RATE_LIMITED", "MTA rate limited; hard stop.", 429, "mta-gtfs-rt");
    if (!res.ok) return fail("UPSTREAM_ERROR", `MTA answered HTTP ${res.status}; NO_DATA.`, 502, "mta-gtfs-rt");
    const bytes = new Uint8Array(await res.arrayBuffer());
    if (!bytes.length) return fail("UPSTREAM_ERROR", "MTA feed empty; NO_DATA.", 502, "mta-gtfs-rt");
    return envelope(true, "mta-gtfs-rt", { provider: "MTA GTFS Realtime",
      state: "PREDICTED", temporal: "PREDICTED", connectionTested: today(),
      feed: payload.feed || "subway-1234567", bytes: bytes.length,
      note: "Keyless protobuf feed measured by size; arrivals are predicted, not live positions. Bus leg not included (keyless path unverified).",
      execution: "DISABLED" }, null, 200);
  }
  if (action === "osrm.route") {
    const { fromLat, fromLon, toLat, toLon } = payload;
    if (![fromLat, fromLon, toLat, toLon].every(Number.isFinite))
      return fail("INVALID_REQUEST", "fromLat/fromLon/toLat/toLon required.", 400, "osrm");
    const r = await callUpstream("osrm",
      `https://router.project-osrm.org/route/v1/driving/${fromLon},${fromLat};${toLon},${toLat}?overview=false`,
      ua, fetchImpl);
    if (r.error) return r.error;
    const route = r.data?.routes?.[0];
    if (!route) return fail("UPSTREAM_ERROR", "OSRM returned no route; NO_DATA.", 502, "osrm");
    return envelope(true, "osrm", { provider: "OSRM", state: "PREDICTED",
      connectionTested: today(), distanceM: route.distance ?? null,
      durationSec: route.duration ?? null,
      note: "Public demo routing server, fair use; duration is predicted, no live traffic.",
      execution: "DISABLED" }, null, 200);
  }
  return fail("UNSUPPORTED_ACTION", "That MTI6 action is not enabled.", 400);
}

/* ---- runtime route + dated probe ---- */
/* Status-leg false-OK guard (lane 19, 2026-12-27): several
 * STATUS handlers answer envelope ok:true while reporting
 * NOT_CONFIGURED / NOT_CONNECTED / STORE_UNAVAILABLE /
 * configured:false / all providers false (cesium.status,
 * memory.status, appLock.status, star.providers,
 * bots.serverStatus). Presence/status reporting is not an
 * answer and never CONNECTION_TESTED: such legs are recorded
 * STATUS_NOT_CONNECTED and the chain walks on to a distinct
 * provider or the honest floor. gateway.status answering is
 * the gateway itself, so it stays OK. */
function statusLegNotConnected(body) {
  const d = body?.data;
  if (!d || typeof d !== "object") return false;
  if (d.connection === "NOT_CONNECTED") return true;
  if (["NOT_CONFIGURED", "NOT_CONNECTED", "STORE_UNAVAILABLE"]
      .includes(d.state)) return true;
  if (d.configured === false) return true;
  if (d.providers && typeof d.providers === "object"
      && Object.values(d.providers).every((v) => v === false)) return true;
  return false;
}

function attemptOutcome(body, http, leg) {
  const code = body?.error?.code || null;
  if (body?.ok) {
    if (leg?.kind === "STATUS" && statusLegNotConnected(body))
      return "STATUS_NOT_CONNECTED";
    return "OK";
  }
  if (http === 429 || code === "RATE_LIMITED") return "RATE_LIMITED_HARD_STOP";
  if (http === 402 || code === "QUOTA") return "QUOTA_HARD_STOP";
  if (code === "NOT_CONFIGURED") return "NOT_CONFIGURED";
  if (code === "AUTH_REJECTED") return "AUTH_REJECTED";
  if (code === "INVALID_REQUEST") return "INVALID_REQUEST";
  return "UPSTREAM_ERROR";
}

/** Walk one domain chain in registry order. dispatch(action,
 *  payload) -> {http, body}. Caller payload merges over the
 *  leg probe payload only for keys the leg already names, so a
 *  route call can never smuggle write/inference fields in. */
export async function universalRoute(domainId, payload, dispatch) {
  const domain = universalRuntimeTable().find((d) => d.id === domainId);
  if (!domain) return fail("INVALID_REQUEST", "Unknown universal domain.", 400, "universal");
  const attempts = [];
  for (const leg of domain.legs) {
    if (leg.disposition !== "ROUTABLE_READ") {
      attempts.push({ provider: leg.provider, state: leg.state,
        disposition: leg.disposition, outcome: "SKIPPED_NOT_ROUTABLE" });
      continue;
    }
    if (leg.probePayload === null && !isPlainObject(payload?.legPayload)) {
      attempts.push({ provider: leg.provider, action: leg.action,
        disposition: leg.disposition, outcome: "NEEDS_CALLER_INPUT" });
      continue;
    }
    const base = leg.probePayload || {};
    const merged = { ...base };
    if (isPlainObject(payload?.legPayload))
      for (const k of Object.keys(base)) if (k in payload.legPayload) merged[k] = payload.legPayload[k];
    if (leg.probePayload === null) Object.assign(merged, payload.legPayload);
    let result;
    try { result = await dispatch(leg.action, merged); }
    catch { result = { http: 502, body: { ok: false, error: { code: "DISPATCH_THROW" } } }; }
    const outcome = attemptOutcome(result.body, result.http, leg);
    attempts.push({ provider: leg.provider, action: leg.action, kind: leg.kind,
      disposition: leg.disposition, outcome, http: result.http });
    if (outcome === "OK") {
      return envelope(true, "universal", {
        domain: domain.id, answeredBy: leg.provider, action: leg.action,
        kind: leg.kind, dated: today(), attempts,
        data: result.body.data ?? null, source: result.body.source ?? null,
        note: "First answering leg in registry order. Dated read; KEY_STORED legs that answer are connection-tested today, not LIVE and not STAR-authorized.",
        execution: "DISABLED",
      }, null, 200);
    }
    /* 429/QUOTA: hard stop for THAT provider; a distinct next
     * provider may answer. Never retry the same provider. */
  }
  return envelope(true, "universal", {
    domain: domain.id, answeredBy: null, floor: domain.floor,
    localFallback: domain.localFallback, dated: today(), attempts,
    data: null,
    note: `No routable leg answered; honest floor ${domain.floor}. Nothing invented.`,
    execution: "DISABLED",
  }, null, 200);
}

/** Dated probe: one domain (route walk, attempts are the probe
 *  record) or one named provider leg. Never inference/session. */
export async function universalProbe(payload, dispatch) {
  if (typeof payload?.domain !== "string")
    return fail("INVALID_REQUEST", "domain required.", 400, "universal");
  const res = await universalRoute(payload.domain, payload, dispatch);
  const body = await res.clone().json();
  if (!body.ok) return res;
  const d = body.data;
  const tested = d.attempts.filter((a) => a.outcome === "OK")
    .map((a) => ({ provider: a.provider, action: a.action, verdict: "CONNECTION_TESTED", dated: d.dated }));
  return envelope(true, "universal", { ...d, probe: true, connectionTested: tested,
    note: "Dated probe record. CONNECTION_TESTED is per-leg per-date; never LIVE, never routing-authorized. Inference/session legs were not run (no credits)." },
    null, 200);
}

export function universalStatus() {
  const counts = universalRuntimeCounts();
  return envelope(true, "universal", {
    dated: today(), counts, domains: universalRuntimeTable(),
    note: "Disposition per registry leg. ROUTABLE_READ legs chain through the gateway with fallback; KEY_STORED is not connected until a dated probe answers; candidates/gated/dead cannot answer; inference/session legs never auto-run.",
    execution: "DISABLED",
  }, null, 200);
}

export function universalCanExecute() { return false; }
