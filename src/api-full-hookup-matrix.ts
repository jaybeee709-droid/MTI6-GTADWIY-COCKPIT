/* MTI6 full API hookup matrix (lane B, base 0b2eaeb).
 *
 * One row per provider/seam covering EVERY row of
 * src/function-connection-master.ts, EVERY family of
 * src/gateway-action-census.ts, and EVERY census orphan —
 * coverage is derived and validated below, never hand-counted.
 * Each row classifies: key env NAME(s) only (never values),
 * transport (HTTPS / socket / RPC / wireless / GraphQL / SSE /
 * webhook / local), gateway action(s), fallback, honest status,
 * and the next test that could move the status.
 *
 * Status precedence (newest record wins, conflicts named):
 *  1. Owner update 2026-12-24: DexPaprika, Cesium, Guardian,
 *     Mapbox, Eden AI, OpenAQ and Ollama keys are NOW STORED
 *     -> KEY_STORED (not connected, not
 *     tested). This supersedes Cesium/Guardian NOT_CONNECTED
 *     in the master registry; DexPaprika was already KEY_STORED.
 *  2. Dec 26 gateway re-verification: CoinGecko, Groq,
 *     OpenWeather, Finnhub, Alpha Vantage and NASA FIRMS answered
 *     through the gateway with stored keys. That is a dated
 *     recorded measurement, not a current live claim.
 *  3. Owner update 2026-12-26 evening: GNews, CourtListener,
 *     OpenChargeMap and FRED newly KEY_STORED in Netlify secrets;
 *     EIA, Congress.gov, Census ACS, NREL, NPS and USDA QuickStats
 *     already present there -> KEY_STORED (not connected/tested).
 *     NASA api.nasa.gov key also present; the gateway nasa row
 *     stays RECORDED_LIVE for the separate NASA FIRMS leg.
 *     NYT registrations closed / no account and RIDB phone-
 *     required: both stay NOT_CONNECTED, honestly blocked.
 *  4. gateway-live-tests.ts dated 2026-12-16/18 measurements
 *     for legs the master does not name (keyless feeds etc.).
 * RECORDED_LIVE means a dated measurement is on record and was
 * NOT remeasured here — never shortened to plain live/connected.
 * KEY_STORED is not connected: KEY_STORED -> BACKEND_CONFIGURED
 * -> CONNECTION_TESTED -> PROVIDER_AVAILABLE -> routing
 * authorized. CONFIGURED_UNTESTED = handler/config wired in
 * code, no dated measured result on record for that leg.
 * Nothing here fetches, probes, signs up, or executes.
 * Execution DISABLED, main FROZEN, money OWNER_ONLY.
 * DeepSeek is REVOKED and absent. */

import { FUNCTION_CONNECTION_MASTER } from './function-connection-master.ts';
import {
  GATEWAY_ACTION_CENSUS, GATEWAY_CENSUS_ORPHANS,
} from './gateway-action-census.ts';

export const HOOKUP_STATUSES = [
  'KEY_STORED', 'CONFIGURED_UNTESTED', 'WIRED_KEYLESS_UNTESTED',
  'CONNECTION_TESTED', 'RATE_LIMITED', 'UPSTREAM_ERROR', 'RECORDED_LIVE',
  'LOCAL_ONLY', 'NOT_CONNECTED',
] as const;
export type HookupStatus = (typeof HOOKUP_STATUSES)[number];

export const HOOKUP_TRANSPORTS = [
  'HTTPS', 'WEBSOCKET', 'SOCKET', 'RPC', 'WIRELESS',
  'GRAPHQL', 'SSE', 'WEBHOOK', 'LOCAL',
] as const;
export type HookupTransport = (typeof HOOKUP_TRANSPORTS)[number];

export interface ApiHookupRow {
  id: string;
  provider: string;
  /** Source coverage: every master id / census family / orphan
   *  appears in exactly one row (validator-enforced). */
  masterIds: string[];
  censusFamilies: string[];
  orphanIds: string[];
  /** Env NAMES only, canonical first; [] = keyless/local/none. */
  keyEnvNames: string[];
  transport: HookupTransport;
  transportDetail: string;
  /** Verified gateway actions; [] = no gateway action exists. */
  gatewayActions: string[];
  fallback: string;
  status: HookupStatus;
  statusBasis: string;
  nextTest: string;
  liveClaim: false;
  execution: 'DISABLED';
}

const REC = 'RECORDED_LIVE' as const;
const KEY = 'KEY_STORED' as const;
const CFG = 'CONFIGURED_UNTESTED' as const;
/* Lane 20 reclassify: keyless legs have nothing configured —
 * WIRED_KEYLESS_UNTESTED, never CONFIGURED (implies a key). */
const WKU = 'WIRED_KEYLESS_UNTESTED' as const;
/* Dated 2026-12-27 probes: CONNECTION_TESTED is that date/leg
 * only — never LIVE, never STAR-routing authorized. */
const CT = 'CONNECTION_TESTED' as const;
const CT_BASIS = 'CONNECTION_TESTED 2026-12-27 (dated probe, see dated-probes records); not LIVE, not STAR-routing authorized, recheck dated before relying.';
const RL = 'RATE_LIMITED' as const;
const UE = 'UPSTREAM_ERROR' as const;
const NC = 'NOT_CONNECTED' as const;
const REC_BASIS = 'Dated measurement on record (2026-12-16/18 gateway records; six legs re-verified 2026-12-26), not remeasured here; no current live claim.';
const REC_2026_12_26_BASIS = 'Dated gateway measurement re-verified 2026-12-26 with the stored key; not remeasured here and no current live claim.';
const KEY_BASIS = 'Key stored per record; KEY_STORED is not connected and not connection-tested.';

/* ---- classification per gateway census family ---- */
interface Cls {
  transport: HookupTransport; detail: string; fallback: string;
  status: HookupStatus; basis: string; nextTest: string;
}
const C = (transport: HookupTransport, detail: string, fallback: string,
  status: HookupStatus, basis: string, nextTest: string): Cls =>
  ({ transport, detail, fallback, status, basis, nextTest });

const FAMILY_CLS: Record<string, Cls> = {
  gateway: C('HTTPS', 'Netlify function dispatcher, server-side proxy', 'Per-leg NO_DATA; presence booleans only', CFG,
    'Dispatcher wired in code; gateway.status probes no upstream, so no leg is proven by it.',
    'Enforce gateway auth, then dated per-provider probe naming the answering leg.'),
  transit: C('HTTPS', 'HTTPS REST via gateway', 'NO_DATA when unmeasured', REC, REC_BASIS,
    'Re-measure transit.stopsNear with a dated probe before relying on it.'),
  star: C('HTTPS', 'HTTPS inference via gateway (OpenRouter primary config)', 'Anthropic/Gemini fallback legs, then local STAR fallback', CFG,
    'STAR/OpenRouter and Gemini configured-untested on record; Anthropic keys lapsed 2026-12-18 by owner ruling, no replacement.',
    'Probe each leg separately and name the answering source; STAR routing needs its own owner authorization.'),
  market: C('HTTPS', 'HTTPS REST via gateway (CoinGecko)', 'Sovereign price chain, then labelled stale cache, then NO_DATA', REC, REC_2026_12_26_BASIS,
    'Re-measure market.prices; shares the CoinGecko key with crypto.*.'),
  geo: C('HTTPS', 'HTTPS REST via gateway (Geoapify primary)', 'LocationIQ leg (token validity unverified, earlier token revoked) then NO_DATA', REC, REC_BASIS,
    'Dated geo.geocode probe naming which chain leg answered; never reuse a revoked LocationIQ token.'),
  flights: C('HTTPS', 'HTTPS REST via gateway (adsb.lol keyless)', 'NO_DATA when unmeasured', REC, REC_BASIS,
    'Re-measure flights.nearby with a dated probe.'),
  cameras: C('HTTPS', 'HTTPS feeds via gateway (keyless state/city + keyed Windy)', 'Per-feed NO_DATA; one feed answering proves nothing about the others', REC,
    'Windy, NYCDOT and Utah measured 2026-12-18 on record, not remeasured. Lane C 7 keyless legs CONNECTION_TESTED 2026-12-27 ~08:35 EST on Deploy Preview: Seattle LOCATION_ONLY (no image field), King/Finland/Hong Kong/Spain/DriveBC/USGS Ashcam dated stills, never live video. One feed answering proves nothing about the others.',
    'Recheck dated per feed; Seattle stays LOCATION_ONLY until an official image publication exists.'),
  disasters: C('HTTPS', 'HTTPS REST via gateway (GDACS keyless)', 'NO_DATA when unmeasured', REC, REC_BASIS,
    'Re-measure disasters.gdacs with a dated probe.'),
  streams: C('HTTPS', 'HTTPS REST via gateway (Twitch)', 'NO_DATA when unmeasured', REC, REC_BASIS,
    'Re-measure streams.twitch with a dated probe.'),
  crypto: C('HTTPS', 'HTTPS REST via gateway (CoinGecko)', 'Sovereign price chain, then NO_DATA; observation only', REC, REC_2026_12_26_BASIS,
    'Re-measure crypto.simplePrice; watch free Demo limit change; no trading.'),
  appLock: C('LOCAL', 'Server-side owner lock check via gateway action', 'Locked state; never bypassed', CFG,
    'Lock handler wired; only the configured-boolean status surface is safe to probe.',
    'Probe appLock.status only; never probe verify with a real password.'),
  browser: C('HTTPS', 'Browser Manager Stage 0 shadow seam', 'Refusal (REFUSED_NOT_STAGE_0); no fetch', NC,
    'Dispatch refuses even for an owner session; live fetch needs a separate owner ruling.',
    'No probe until owner live-fetch ruling; then shadow-then-measured fetch test.'),
  fx: C('HTTPS', 'HTTPS REST via gateway (Frankfurter keyless ECB rates)', 'NO_DATA; a rate is never invented', REC, REC_BASIS,
    'Re-measure fx.rates with a dated probe.'),
  onchain: C('RPC', 'JSON-RPC/REST read via gateway (Alchemy primary)', 'Etherscan leg, then public RPC legs; probe must name the answering leg', CFG,
    'Alchemy/Etherscan keyed legs unmeasured on record (a keyless fallback answering proves nothing about them).',
    'Dated onchain.nativeBalance probe per leg; public-address observation only, no signing/broadcasting.'),
  github: C('HTTPS', 'HTTPS REST via gateway (GitHub public API keyless)', 'NO_DATA when unmeasured', REC, REC_BASIS,
    'Re-measure github.repoIntel with a dated probe.'),
  solana: C('RPC', 'JSON-RPC HTTPS via gateway (Helius keyed reads, Jupiter keyless quote)', 'Solana public RPC fallback (recorded live); keyed Helius leg unproven', REC,
    'Solana public RPC fallback recorded live 2026-12-18, not remeasured; Helius keyed leg configured-untested.',
    'Split dated probe: keyless Jupiter quote / public RPC vs keyed Helius reads, naming the leg.'),
  rpc: C('RPC', 'JSON-RPC HTTPS keyless endpoint probes via gateway', 'Health-scored read-only endpoint failover; never a write path', REC, REC_BASIS,
    'Re-measure rpc.federation per endpoint; chainId/blockNumber-style reads only.'),
  cmc: C('HTTPS', 'HTTPS REST via gateway (CoinMarketCap Basic)', 'Sovereign price chain, then NO_DATA', REC, REC_BASIS,
    'Re-measure cmc.keyInfo with a dated probe; free Basic limits apply.'),
  lifi: C('HTTPS', 'HTTPS REST via gateway (quote/Earn vault observation)', 'No execution fallback; quote dropped to observation only', KEY, KEY_BASIS,
    'Verify env NAME presence, then dated lifi.quote probe; any DEX/execution flip needs owner ruling.'),
  relay: C('HTTPS', 'HTTPS REST via gateway (Relay quote observation)', 'None wired: handler answers NOT_CONFIGURED without the key', NC,
    'Not connected on record; keyless public tier exists but no keyless fallback is wired.',
    'Owner signup/key placement by env NAME, then dated relay.quote probe; quote only.'),
  openaq: C('HTTPS', 'HTTPS REST via gateway', 'NO_DATA when unmeasured', KEY,
    'Owner update 2026-12-24: OpenAQ key stored in Netlify. KEY_STORED is not connected and not connection-tested.',
    'Dated openaq.locations probe after redeploy; do not paste a second copy in the app box.'),
  nasa: C('HTTPS', 'HTTPS REST via gateway (NASA FIRMS)', 'NO_DATA when unmeasured', REC,
    REC_2026_12_26_BASIS + ' Separate NASA api.nasa.gov key verified present in Netlify secrets 2026-12-26 evening (KEY_STORED, no APOD gateway leg wired, not connected/tested); FIRMS recorded-live state is unchanged. Keyless nasa.eonet CONNECTION_TESTED 2026-12-27 ~09:25 EST on Deploy Preview (next lane C, dated only, not LIVE/STAR-authorized); that leg does not inherit FIRMS recorded state and this row stays RECORDED_LIVE for FIRMS.',
    'Re-measure nasa.firmsArea with a dated probe; wire + dated-test an APOD leg before any api.nasa.gov connected claim.'),
  groq: C('HTTPS', 'HTTPS inference via gateway', 'Local STAR fallback; provider output labelled as such', REC, REC_2026_12_26_BASIS,
    'Re-measure groq.chat; STAR routing still needs its own owner authorization.'),
  openweather: C('HTTPS', 'HTTPS REST via gateway (free current weather only)', 'NO_DATA; weather is never invented', REC, REC_2026_12_26_BASIS,
    'Re-measure openweather.current with a dated probe; never One Call.'),
  dexpaprika: C('HTTPS', 'HTTPS REST via gateway (DEX pools/tokens observation)', 'None wired, even though a keyless tier exists', KEY,
    'Owner update 2026-12-24: key now stored. KEY_STORED is not connected and not connection-tested.',
    'Verify env NAME presence in Netlify, then dated dexpaprika.token probe with matched shape.'),
  alphavantage: C('HTTPS', 'HTTPS REST via gateway (stocks/FX observation)', 'NO_DATA; small free quota (25/day per code notes)', REC,
    REC_2026_12_26_BASIS,
    'Re-measure alphavantage.quote sparingly; confirm canonical env NAME leg answered.'),
  finnhub: C('HTTPS', 'HTTPS REST quote via gateway; WSS snapshot via separate relay service', 'REST quote leg; WS relay leg stays NOT_CONNECTED until a snapshot is measured', REC,
    'finnhub.quote re-verified through gateway 2026-12-26, not remeasured here; finnhub.wsSnapshot relay leg unmeasured.',
    'Re-measure finnhub.quote; deploy relay + env NAMEs, then dated wsSnapshot measurement.'),
  serpapi: C('HTTPS', 'HTTPS REST via gateway (search-results observation)', 'NO_DATA; guard budget 0 (parked)', NC,
    'Not connected; owner phone verification open and guard budget parked until owner ruling.',
    'Owner phone verification + ruling to unpark budget, key by env NAME, then dated serpapi.search probe.'),
  sovereign: C('HTTPS', 'Internal recorded state; prices chain over HTTPS', 'CoinGecko -> CoinMarketCap -> DefiLlama -> CoinPaprika -> labelled stale cache -> NO_DATA', CFG,
    'Only sovereign.prices calls upstream; permissions/route/health/cache serve recorded state.',
    'Dated sovereign.prices probe naming the answering lane; EXECUTE/SIGN/BROADCAST stay forbidden.'),
  acquisition: C('LOCAL', 'Internal recorded catalog; key-vault NAMES only', 'Recorded-state reads; never fetches upstream', CFG,
    'Handler wired over recorded state; it never signs up, scrapes, or returns a key value.',
    'Fixture/status read of acquisition.priority; no upstream probe exists to run.'),
  bots: C('LOCAL', 'Server bot runtime over Netlify Blobs; research legs HTTPS', 'Status/run-ledger reads; scheduled tick only on published production', CFG,
    'Runtime handler wired; tick writes a run ledger and is owner-tier.',
    'Probe bots.serverStatus/serverRuns only; never probe bots.tick as a read test.'),
  dns: C('HTTPS', 'DNS-over-HTTPS JSON via gateway (Cloudflare keyless)', 'NO_DATA when unmeasured; lookup only', REC, REC_BASIS,
    'Re-measure dns.lookup with a dated probe.'),
  osm: C('HTTPS', 'HTTPS geocode via gateway (Nominatim keyless)', 'NO_DATA; NOT_CONFIGURED until identifying contact config is set', CT,
    CT_BASIS + ' osm.geocode answered 2026-12-27 ~08:02 EST (2 results, New York); osm.reverse not probed. 1 request/second policy, no bulk.',
    'Dated osm.reverse probe within usage policy; recheck geocode dated.'),
  arrowspace: C('LOCAL', 'Offline index artifact (not loaded)', 'Existing-search fallback; answers NOT_CONFIGURED', NC,
    'Dispatcher passes empty config; no key and no external call.',
    'Load the index artifact server-side, then dated arrowspace.search fixture test.'),
  coinbase: C('HTTPS', 'HTTPS REST via gateway (CDP view-only scope)', 'Fail-closed: zero upstream calls without owner proof wiring', NC,
    'Not connected; account existence unverified and dispatch passes no owner proof yet.',
    'Owner confirms account, view-only key by env NAME, wire owner-session check, then dated read probe; no trading.'),
  assemblyai: C('HTTPS', 'HTTPS job submission via gateway (transcription)', 'NO_DATA; no local transcription claim', NC,
    'Not connected until the key NAME is placed and one genuine dated call succeeds; submits an upstream job, not a pure read.',
    'Place key by env NAME, then one owner-approved dated transcription job test.'),
  mapbox: C('HTTPS', 'HTTPS temporary geocoding via gateway (public token)', 'OSM/geocode chain legs, then NO_DATA', KEY,
    'Owner update 2026-12-24: Mapbox public token stored in Netlify. KEY_STORED is not connected and not connection-tested; temporary/no-store only.',
    'Dated mapbox.geocodeTemporary probe after redeploy; confirm the gateway reads the stored public-token NAME.'),
  nvidia: C('HTTPS', 'HTTPS inference via gateway (prototype chat)', 'Local STAR fallback', NC,
    'Not connected until env presence plus one genuine dated call; prototype only.',
    'Place key by env NAME, then dated nvidia.chat probe; STAR routing needs separate authorization.'),
  flash: C('LOCAL', 'Internal durable flash gate (HALTED)', 'Status only; no tap issuance exposed', CFG,
    'Gate handler wired and halted; authorize path not exposed until gateway owner auth is enforced.',
    'Probe flash.status only.'),
  session: C('LOCAL', 'Pure internal session-policy validator', 'Fixture verdicts; no provider leg', CFG,
    'Pure validator over the payload; fixture tests are its proof, not a provider probe.',
    'Run session.policy fixture tests.'),
  oracle: C('LOCAL', 'Pure internal freshness validator (Chainlink/Pyth/RedStone/API3 slots)', 'Stale/fixture inputs rejected; executed:false always', CFG,
    'No network in module; a fixture price can never masquerade as a live connection.',
    'Run oracle.freshness fixture tests per oracle slot.'),
  paper: C('LOCAL', 'Paper arena ledger over Netlify Blobs; CoinGecko fills HTTPS', 'Paper only; no signing/orders/wallet fallback', CFG,
    'Ledger handler wired; arenaStart/arenaTick write, so they are not read probes.',
    'Probe paper.arenaStatus only.'),
  memory: C('LOCAL', 'Cloud memory over Netlify Blobs via gateway', 'Local storage fallback, labelled session-only when applicable', CFG,
    'Handler wired and guard-tiered Dec 26 (status=status; load/save/clear=owner); no dated measured round-trip claimed here.',
    'Probe memory.status/load only; save/clear stay owner-tier writes.'),
  simli: C('HTTPS', 'HTTPS catalog via gateway (faces list)', 'Tavus/Anam catalog, then local avatar', KEY, KEY_BASIS,
    'Dated simli.faces catalog probe; no session/minutes without Daniel authorization.'),
  tavus: C('HTTPS', 'HTTPS catalog via gateway (replicas list)', 'Simli/Anam catalog, then local avatar', KEY, KEY_BASIS,
    'Dated tavus.replicas catalog probe; no session/minutes without Daniel authorization.'),
  anam: C('HTTPS', 'HTTPS catalog via gateway (avatars list)', 'Simli/Tavus catalog, then local avatar', KEY, KEY_BASIS,
    'Dated anam.avatars catalog probe; no session/credits without Daniel authorization.'),
  elevenlabs: C('HTTPS', 'HTTPS catalog via gateway (voices list)', 'Deepgram/Cartesia catalog, then browser speech', KEY, KEY_BASIS,
    'Dated elevenlabs.voices catalog probe; no inference/credits without Daniel authorization.'),
  deepgram: C('HTTPS', 'HTTPS catalog via gateway (projects list)', 'ElevenLabs/Cartesia catalog, then browser speech', KEY, KEY_BASIS,
    'Dated deepgram.projects catalog probe; no inference/credits without Daniel authorization.'),
  cartesia: C('HTTPS', 'HTTPS catalog via gateway (voices list)', 'ElevenLabs/Deepgram catalog, then browser speech', KEY, KEY_BASIS,
    'Dated cartesia.voices catalog probe; no inference/credits without Daniel authorization.'),
  nws: C('HTTPS', 'Keyless HTTPS via gateway (points -> forecast)', 'Open-Meteo current, then NO_DATA', CT,
    CT_BASIS + ' nws.forecast answered 2026-12-27 ~08:02 EST, PREDICTED 4 periods; forecast is predicted, never observed.',
    'Recheck dated before relying; 429 hard stop.'),
  openmeteo: C('HTTPS', 'Keyless HTTPS via gateway (current conditions)', 'NOAA/NWS forecast, then NO_DATA', CT,
    CT_BASIS + ' openmeteo.current answered 2026-12-27 ~08:02 EST; CC BY 4.0 attribution carried. openmeteo.airQuality/geocode wired 2026-12-27 (get3 lane B) CONFIGURED_UNTESTED, dated probe owed; row status is the current leg only.',
    'Recheck current dated + probe airQuality/geocode; 429 hard stop.'),
  usgs: C('HTTPS', 'Keyless HTTPS via gateway (usgs.quakes significant-day + usgs.volcanoes HANS elevated)', 'GDACS disasters, then NO_DATA', CT,
    CT_BASIS + ' usgs.quakes answered 2026-12-27 ~08:02 EST, measured count 0 (real measured zero, not UNKNOWN). usgs.volcanoes answered 2026-12-27 ~10:01 EST (get lane B); elevated-only, empty = measured zero.',
    'Recheck both legs dated before relying; 429 hard stop.'),
  defillama: C('HTTPS', 'Keyless HTTPS via gateway (chains/TVL)', 'LI.FI earn vaults, then NO_DATA', CT,
    CT_BASIS + ' defillama.chains answered 2026-12-27 ~08:02 EST, 426 chains; observation only, TVL is not a return promise.',
    'Recheck dated before relying; 429 hard stop.'),
  opensky: C('HTTPS', 'Keyless HTTPS via gateway (states bbox)', 'adsb.lol flights, then NO_DATA', WKU,
    'Keyless leg wired 2026-12-26; anonymous credit-limited, states:null is UNKNOWN not zero.',
    'Dated opensky.states probe with a small bbox.'),
  mta: C('HTTPS', 'Keyless HTTPS protobuf via gateway (GTFS-RT)', 'Transitland stops, then NO_DATA', WKU,
    'Keyless leg wired 2026-12-26; arrivals PREDICTED-only decode consumer src/mta-arrivals.ts (Jan 2, vehicle positions dropped), bus leg tap-queue faded.',
    'Dated mta.gtfsRt preview probe; arrivals board from decoded TripUpdates, never positions.'),
  osrm: C('HTTPS', 'Keyless HTTPS via gateway (public demo router)', 'Mapbox/OSM, then NO_DATA', WKU,
    'Keyless leg wired 2026-12-26; demo server fair use, duration PREDICTED, no live traffic.',
    'Dated osrm.route probe.'),
  universal: C('LOCAL', 'Internal gateway chaining over registry legs', 'Per-domain NO_DATA/NOT_CONNECTED floor', CFG,
    'Runtime chaining wired 2026-12-26; status probes nothing, route/probe walk read/catalog legs only.',
    'Dated universal.probe per domain; inference/session legs never auto-run.'),
  guardian: C('HTTPS', 'HTTPS REST via gateway (guardian.search)', 'Other news legs, then NO_DATA headlines', KEY,
    'Owner update 2026-12-24: Guardian key stored in Netlify and gateway leg wired; KEY_STORED is not connection-tested.',
    'Dated guardian.search probe after redeploy; measured headlines only.'),
  cesium: C('HTTPS', 'HTTPS 3D tiles / ion token; cesium.status presence-only + cesium.token owner/preview hand-off', '2D World Map / OSM base; 3D NO_DATA until measured', KEY,
    'Token stored in Netlify 2026-12-24, URL-restricted to Deploy Preview origin only. Wired 2026-12-26: explicit ULTRA tap fetches it via owner-session gateway leg (memory only, no re-paste); other contexts refuse honestly. Not connection-tested.',
    'Dated preview ULTRA tiles load test (Daniel tap); hand-off alone never proves connection. Production needs own token/restriction.'),
  edenai: C('HTTPS', 'HTTPS model catalog via gateway (edenai.models, no inference)', 'Groq/Ollama catalog legs, then NO_DATA; STAR routing not authorized', KEY, KEY_BASIS,
    'Catalog may answer keyless, so edenai.models never proves the key; dated authenticated call required before any connected claim.'),
  ollama: C('HTTPS', 'HTTPS model list via gateway (ollama.models, no inference)', 'Groq/Eden catalog legs, then NO_DATA; STAR routing not authorized', KEY, KEY_BASIS,
    'Dated ollama.models probe after redeploy; Bearer-required endpoint, measured model rows = connection evidence.'),
  huggingface: C('HTTPS', 'HTTPS Inference Providers model catalog via gateway (huggingface.models, no inference)', 'Groq/Ollama/Eden catalog legs, then NO_DATA; STAR routing not authorized', KEY,
    'Fine-grained Inference token stored in Netlify 2026-12-28 from existing Danieljrich169@gmail.com account @Daniel57930 (all emails checked first, no duplicate); KEY_STORED is not connected and not connection-tested.',
    'Dated huggingface.models probe in Deploy Preview; router catalog may answer keyless so it never proves the token; inference only after Daniel routing yes, 429/402 hard stop.'),
  nyt: C('HTTPS', 'HTTPS REST via gateway (nyt.topStories)', 'Guardian/GNews headline legs, then NO_DATA', NC,
    'BLOCKED 2026-12-26 evening: NYT developer registrations closed and no account exists; no key. NOT_CONNECTED, honestly blocked — do not retry signup until registrations reopen.',
    'No probe until registrations reopen and Daniel gets an account/key (Netlify MTI6_NYT_API_KEY); Guardian/GNews legs serve headlines meanwhile.'),
  openchargemap: C('HTTPS', 'HTTPS REST via gateway (openchargemap.poi)', 'NO_DATA charging points', KEY,
    'Verified in Netlify secrets 2026-12-26 evening (presence only, value never reported): key stored. KEY_STORED is not connected and not connection-tested. (newly stored 2026-12-26 evening.)',
    'Dated openchargemap.poi probe after redeploy; measured rows only, 429 hard stop; no inference/credits.'),
  nrel: C('HTTPS', 'HTTPS REST via gateway (nrel.stations)', 'NO_DATA stations', KEY,
    'Verified in Netlify secrets 2026-12-26 evening (presence only, value never reported): key stored. KEY_STORED is not connected and not connection-tested. (already present 2026-12-26 evening.)',
    'Dated nrel.stations probe after redeploy; measured rows only, 429 hard stop; no inference/credits.'),
  nps: C('HTTPS', 'HTTPS REST via gateway (nps.parks)', 'NO_DATA parks', KEY,
    'Verified in Netlify secrets 2026-12-26 evening (presence only, value never reported): key stored. KEY_STORED is not connected and not connection-tested. (already present 2026-12-26 evening.)',
    'Dated nps.parks probe after redeploy; measured rows only, 429 hard stop; no inference/credits.'),
  gnews: C('HTTPS', 'HTTPS REST via gateway (gnews.topHeadlines)', 'Guardian/NYT headline legs, then NO_DATA', KEY,
    'Verified in Netlify secrets 2026-12-26 evening (presence only, value never reported): key stored. KEY_STORED is not connected and not connection-tested. (newly stored 2026-12-26 evening.)',
    'Dated gnews.topHeadlines probe after redeploy; measured rows only, 429 hard stop; no inference/credits.'),
  fred: C('HTTPS', 'HTTPS REST via gateway (fred.series keyed + fred.csv keyless)', 'NO_DATA series metadata/points', KEY,
    'Verified in Netlify secrets 2026-12-26 evening (presence only, value never reported): key stored. KEY_STORED is not connected and not connection-tested. (newly stored 2026-12-26 evening.) Keyless fred.csv CONNECTION_TESTED 2026-12-27 ~08:35 EST via Deploy Preview (direct CSV timed out ~08:02 same day); keyed fred.series stays KEY_STORED, not connected/tested, so this row stays KEY_STORED.',
    'Dated fred.series probe (keyed leg untested); recheck fred.csv dated; measured rows only, 429 hard stop; no inference/credits.'),
  eia: C('HTTPS', 'HTTPS REST via gateway (eia.prices)', 'NO_DATA energy prices', KEY,
    'Verified in Netlify secrets 2026-12-26 evening (presence only, value never reported): key stored. KEY_STORED is not connected and not connection-tested. (already present 2026-12-26 evening.)',
    'Dated eia.prices probe after redeploy; measured rows only, 429 hard stop; no inference/credits.'),
  ridb: C('HTTPS', 'HTTPS REST via gateway (ridb.facilities)', 'NO_DATA facilities', NC,
    'BLOCKED 2026-12-26 evening: RIDB signup requires a phone number; no key obtained. NOT_CONNECTED, honestly blocked — phone step is Daniel tap only, never bypassed.',
    'No probe until Daniel completes the phone-required signup and a key is stored (Netlify MTI6_RIDB_API_KEY); NPS leg serves parks meanwhile.'),
  congress: C('HTTPS', 'HTTPS REST via gateway (congress.bills)', 'NO_DATA bills', KEY,
    'Verified in Netlify secrets 2026-12-26 evening (presence only, value never reported): key stored. KEY_STORED is not connected and not connection-tested. (already present 2026-12-26 evening.)',
    'Dated congress.bills probe after redeploy; measured rows only, 429 hard stop; no inference/credits.'),
  courtlistener: C('HTTPS', 'HTTPS REST via gateway (courtlistener.search)', 'NO_DATA cases', KEY,
    'Verified in Netlify secrets 2026-12-26 evening (presence only, value never reported): key stored. KEY_STORED is not connected and not connection-tested. (newly stored 2026-12-26 evening.)',
    'Dated courtlistener.search probe after redeploy; measured rows only, 429 hard stop; no inference/credits.'),
  usda: C('HTTPS', 'HTTPS REST via gateway (usda.counts)', 'NO_DATA counts', KEY,
    'Verified in Netlify secrets 2026-12-26 evening (presence only, value never reported): key stored. KEY_STORED is not connected and not connection-tested. (already present 2026-12-26 evening.)',
    'Dated usda.counts probe after redeploy; measured rows only, 429 hard stop; no inference/credits.'),
  tomtom: C('HTTPS', 'HTTPS REST via gateway (tomtom.flow segment speeds)', 'OSRM routing without traffic, then NO_DATA', NC,
    'Leg wired 2026-12-27 (fifty lane 4); no account/key on record, answers NOT_CONFIGURED until MTI6_TOMTOM_API_KEY is placed. Wired is not connected.',
    'Owner key placement in Netlify, presence check, then one dated tomtom.flow probe; 429 hard stop.'),
  edgar: C('HTTPS', 'HTTPS REST via gateway (edgar.submissions, declared UA)', 'NO_DATA filings', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~08:35 EST. Keyless leg wired 2026-12-27 (API lane B), anonymous shape curl HTTP 200 is not the preview probe.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  usaspending: C('HTTPS', 'HTTPS REST via gateway (usaspending.awards POST)', 'NO_DATA awards', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~08:35 EST. Keyless leg wired 2026-12-27 anonymous curl timed out 2026-12-27, no retry.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  nyc: C('HTTPS', 'HTTPS REST via gateway (nyc.socrata SODA)', 'NO_DATA rows', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~08:35 EST. Keyless leg wired 2026-12-27 licence per dataset, unstated = hold.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  digitraffic: C('HTTPS', 'HTTPS REST via gateway (digitraffic.marine, gzip + Digitraffic-User)', 'NO_DATA aggregate; SIM boats labelled SIM', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~08:35 EST. Keyless leg wired 2026-12-27 curl 406 gzip-required, handler sets gzip. CC BY 4.0, aggregate only.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  crossref: C('HTTPS', 'HTTPS REST via gateway (crossref.work)', 'NO_DATA scholarly record', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~08:35 EST. Keyless leg wired 2026-12-27 Not connected/live; retracted null = UNKNOWN.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  arxiv: C('HTTPS', 'HTTPS Atom via gateway (arxiv.search)', 'NO_DATA preprints', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~08:35 EST. Keyless leg wired 2026-12-27 Preprints not peer-reviewed.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  openalex: C('HTTPS', 'HTTPS REST via gateway (openalex.work)', 'NO_DATA scholarly record', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~08:35 EST. Keyless leg wired 2026-12-27 metadata CC0.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  gbif: C('HTTPS', 'HTTPS REST via gateway (gbif.occurrences)', 'NO_DATA occurrences', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~09:25 EST (next lane C). Per-dataset licence, coordinates/recorder dropped.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  inaturalist: C('HTTPS', 'HTTPS REST via gateway (inaturalist.observations)', 'NO_DATA observations; GBIF leg separate, no hop', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~09:25 EST (next lane C). Per-observation licence; observer/coords/photos dropped.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  openlibrary: C('HTTPS', 'HTTPS REST via gateway (openlibrary.search)', 'NO_DATA catalogue rows', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~09:25 EST (next lane C). Catalogue metadata only. openlibrary.isbn wired 2026-12-27 (get3 lane B) CONFIGURED_UNTESTED, dated probe owed; row status is the search leg only.',
    'Recheck search dated + probe isbn; 429 hard stop, no fallback hop.'),
  archive: C('HTTPS', 'HTTPS REST via gateway (archive.search metadata)', 'NO_DATA catalogue rows', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~09:25 EST (next lane C). Metadata only, per-item rights.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  europepmc: C('HTTPS', 'HTTPS REST via gateway (europepmc.search)', 'NO_DATA literature rows', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~09:25 EST (next lane C). Metadata only, per-article licence; not medical advice.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  pubmed: C('HTTPS', 'HTTPS REST via gateway (pubmed.search E-utilities)', 'NO_DATA IDs', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~09:25 EST (next lane C). IDs/count only; tool sent, no email; not medical advice.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  semanticscholar: C('HTTPS', 'HTTPS REST via gateway (semanticscholar.search, unauthenticated shared pool)', 'NO_DATA paper rows', RL,
    'RATE_LIMITED 2026-12-27 ~09:25 EST on Deploy Preview: upstream 429, hard stop, not retried, no fallback hop; not connection-tested, not LIVE, not STAR-routing authorized. Keyless leg wired 2026-12-27 (next lane C), unauthenticated shared pool, key optional upstream, none used.',
    'Later dated semanticscholar.search recheck only; 429 hard stop, no fallback hop.'),
  commons: C('HTTPS', 'HTTPS REST via gateway (commons.search MediaWiki)', 'Openverse leg, then NO_DATA media rows', UE,
    'UPSTREAM_ERROR 2026-12-27 ~10:01 EST on Deploy Preview: gateway 502, not retried, no fallback hop; not connection-tested, not LIVE, not STAR-routing authorized. Keyless leg wired 2026-12-27 (get lane B); per-file licence/artist.',
    'Later dated commons.search recheck only; 429 hard stop, no fallback hop.'),
  openverse: C('HTTPS', 'HTTPS REST via gateway (openverse.images anonymous)', 'Wikimedia Commons leg, then NO_DATA media rows', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~10:01 EST (get lane B). Anonymous tier, per-work licence as reported not verified.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  openfda: C('HTTPS', 'HTTPS REST via gateway (openfda.enforcement, no key)', 'NO_DATA enforcement rows; no substitute verdict', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~10:01 EST (get lane B), no key used. Unvalidated reports, not medical advice.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  loc: C('HTTPS', 'HTTPS REST via gateway (loc.search JSON API)', 'Internet Archive/Open Library legs, then NO_DATA catalogue rows', UE,
    'UPSTREAM_ERROR 2026-12-27 ~10:01 EST on Deploy Preview: gateway 502, not retried, no fallback hop; not connection-tested, not LIVE, not STAR-routing authorized. Keyless leg wired 2026-12-27 (get lane B); official no key/auth, per-item rights.',
    'Later dated loc.search recheck only; 429 hard stop, no fallback hop.'),
  sunrise: C('HTTPS', 'HTTPS REST via gateway (sunrise.times)', 'NO_DATA sun times (no local calc seam yet)', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~10:01 EST (get lane B). Attribution link required wherever shown.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  swpc: C('HTTPS', 'HTTPS JSON via gateway (swpc.kp planetary K-index)', 'NO_DATA Kp rows', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~10:01 EST (get lane B). Recent Kp preliminary/revisable.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  grants: C('HTTPS', 'HTTPS POST via gateway (grants.search search2)', 'USAspending awards (different data), then NO_DATA grant rows', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~10:01 EST (get lane B). Official authentication not required for search2; eligibility/amount UNKNOWN; no application.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  dbpedia: C('HTTPS', 'HTTPS REST via gateway (dbpedia.lookup)', 'Wikidata leg, then NO_DATA entity rows', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~17:22 EST (get2 lane B), count 3. CC BY-SA 3.0/GFDL, attribute DBpedia + Wikipedia.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  musicbrainz: C('HTTPS', 'HTTPS REST via gateway (musicbrainz.artists)', 'NO_DATA artist rows', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~17:22 EST (get2 lane B), count 3. Core CC0; 1 call/sec, 503/429 hard stop.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  openfoodfacts: C('HTTPS', 'HTTPS REST via gateway (openfoodfacts.product)', 'NO_DATA product row; no substitute verdict', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~17:22 EST (get2 lane B), product returned. ODbL/DbCL; crowd-sourced label data.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  bls: C('HTTPS', 'HTTPS REST via gateway (bls.series)', 'FRED CSV leg (different series), then NO_DATA rows', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~17:22 EST (get2 lane B), count 3. Unregistered v1 only, 25 queries/day upstream, guard 10/day.',
    'Recheck dated sparingly before relying; 429 hard stop, no fallback hop.'),
  fcc: C('HTTPS', 'HTTPS REST via gateway (fcc.block)', 'Census Geocoder leg (different input), then NO_DATA block', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~17:22 EST (get2 lane B), block returned. No match = NO_DATA nulls.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  wikidata: C('HTTPS', 'HTTPS REST via gateway (wikidata.search)', 'DBpedia leg, then NO_DATA entity rows', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~17:22 EST (get2 lane B), count 3. CC0; label search ambiguous without description.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  tvmaze: C('HTTPS', 'HTTPS REST via gateway (tvmaze.shows)', 'NO_DATA show rows', CT,
    CT_BASIS + ' Answered Deploy Preview 2026-12-27 ~17:22 EST (get2 lane B), count 3. CC BY-SA, per-show url attribution.',
    'Recheck dated before relying; 429 hard stop, no fallback hop.'),
  nager: C('HTTPS', 'HTTPS REST via gateway (nager.holidays)', 'NO_DATA holiday rows', WKU,
    'Keyless leg wired 2026-12-27 (get3 lane B), CONFIGURED_UNTESTED; private/non-profit free, commercial sponsorship term. Not connected/live.',
    'Dated Deploy Preview nager.holidays probe; 429 hard stop.'),
  coinpaprika: C('HTTPS', 'HTTPS REST via gateway (coinpaprika.ticker)', 'CoinGecko/CMC keyed legs, then NO_DATA price', WKU,
    'Keyless leg wired 2026-12-27 (get3 lane B), CONFIGURED_UNTESTED; free personal-use plan, observation only. Not connected/live.',
    'Dated Deploy Preview coinpaprika.ticker probe; 429/402 hard stop.'),
  pokeapi: C('HTTPS', 'HTTPS REST via gateway (pokeapi.pokemon)', 'NO_DATA pokemon row', WKU,
    'Keyless leg wired 2026-12-27 (get3 lane B), CONFIGURED_UNTESTED; fair-use cache policy, game IP not licensed. Not connected/live.',
    'Dated Deploy Preview pokeapi.pokemon probe; 429 hard stop.'),
  datamuse: C('HTTPS', 'HTTPS REST via gateway (datamuse.words)', 'NO_DATA word rows', WKU,
    'Keyless leg wired 2026-12-27 (get3 lane B), CONFIGURED_UNTESTED; key reportedly required from 2027-02-01, recheck terms. Not connected/live.',
    'Dated Deploy Preview datamuse.words probe; 429 hard stop.'),
  jokeapi: C('HTTPS', 'HTTPS REST via gateway (jokeapi.joke safe-mode)', 'NO_DATA joke', WKU,
    'Keyless leg wired 2026-12-27 (get3 lane B), CONFIGURED_UNTESTED; safe-mode + blacklist fixed, Dark not offered. Not connected/live.',
    'Dated Deploy Preview jokeapi.joke probe; 429 hard stop.'),
  ecb: C('HTTPS', 'HTTPS via gateway (ecb.fxRate)', 'fx.rates (Frankfurter) named, then NO_DATA', WKU,
    'Keyless leg wired 2026-12-29 (get3-C), CONFIGURED_UNTESTED; direct upstream probe 2026-12-29 HTTP 200 keyless is not gateway promotion. Reference rate not tradable quote; direct probe 2026-12-29 HTTP 200. Not connected/live.',
    'Dated Deploy Preview ecb.fxRate probe; 429/402 hard stop.'),
  boe: C('HTTPS', 'HTTPS via gateway (boe.series)', 'fred.csv / fx.rates named, then NO_DATA', WKU,
    'Keyless leg wired 2026-12-29 (get3-C), CONFIGURED_UNTESTED; direct upstream probe 2026-12-29 HTTP 200 keyless is not gateway promotion. CSV series; empty cell=null; direct probe 2026-12-29 HTTP 200. Not connected/live.',
    'Dated Deploy Preview boe.series probe; 429/402 hard stop.'),
  launchlibrary: C('HTTPS', 'HTTPS via gateway (launchlibrary.upcoming)', 'NO_DATA launch rows', WKU,
    'Keyless leg wired 2026-12-29 (get3-C), CONFIGURED_UNTESTED; direct upstream probe 2026-12-29 HTTP 200 keyless is not gateway promotion. NET scheduled can slip; unauth pool tight, budget 20/day; direct probe 2026-12-29 HTTP 200. Not connected/live.',
    'Dated Deploy Preview launchlibrary.upcoming probe; 429/402 hard stop.'),
  openf1: C('HTTPS', 'HTTPS via gateway (openf1.sessions)', 'jolpica.results named, then NO_DATA', WKU,
    'Keyless leg wired 2026-12-29 (get3-C), CONFIGURED_UNTESTED; direct upstream probe 2026-12-29 HTTP 200 keyless is not gateway promotion. Historical 2023-2025 only, never live timing; direct probe 2026-12-29 HTTP 200. Not connected/live.',
    'Dated Deploy Preview openf1.sessions probe; 429/402 hard stop.'),
  jolpica: C('HTTPS', 'HTTPS via gateway (jolpica.results)', 'openf1.sessions named, then NO_DATA', WKU,
    'Keyless leg wired 2026-12-29 (get3-C), CONFIGURED_UNTESTED; direct upstream probe 2026-12-29 HTTP 200 keyless is not gateway promotion. Ergast successor archive; absent points=null; direct probe 2026-12-29 HTTP 200. Not connected/live.',
    'Dated Deploy Preview jolpica.results probe; 429/402 hard stop.'),
  worms: C('HTTPS', 'HTTPS via gateway (worms.taxon)', 'gbif.occurrences named, then NO_DATA', WKU,
    'Keyless leg wired 2026-12-29 (get3-C), CONFIGURED_UNTESTED; direct upstream probe 2026-12-29 HTTP 200 keyless is not gateway promotion. CC BY cite WoRMS; direct probe 2026-12-29 HTTP 200. Not connected/live.',
    'Dated Deploy Preview worms.taxon probe; 429/402 hard stop.'),
  chembl: C('HTTPS', 'HTTPS via gateway (chembl.molecule)', 'NO_DATA molecule row', WKU,
    'Keyless leg wired 2026-12-29 (get3-C), CONFIGURED_UNTESTED; direct upstream probe 2026-12-29 HTTP 200 keyless is not gateway promotion. CC BY-SA 3.0; research data not medical advice; direct probe 2026-12-29 HTTP 200. Not connected/live.',
    'Dated Deploy Preview chembl.molecule probe; 429/402 hard stop.'),
  rcsb: C('HTTPS', 'HTTPS via gateway (rcsb.entry)', 'alphafold.prediction named, then NO_DATA', WKU,
    'Keyless leg wired 2026-12-29 (get3-C), CONFIGURED_UNTESTED; direct upstream probe 2026-12-29 HTTP 200 keyless is not gateway promotion. CC0 experimental structure; direct probe 2026-12-29 HTTP 200. Not connected/live.',
    'Dated Deploy Preview rcsb.entry probe; 429/402 hard stop.'),
  alphafold: C('HTTPS', 'HTTPS via gateway (alphafold.prediction)', 'rcsb.entry named, then NO_DATA', WKU,
    'Keyless leg wired 2026-12-29 (get3-C), CONFIGURED_UNTESTED; direct upstream probe 2026-12-29 HTTP 200 keyless is not gateway promotion. CC BY 4.0 PREDICTED model never experimental; direct probe 2026-12-29 HTTP 200. Not connected/live.',
    'Dated Deploy Preview alphafold.prediction probe; 429/402 hard stop.'),
  opentargets: C('GRAPHQL', 'GRAPHQL via gateway (opentargets.target)', 'europepmc.search named, then NO_DATA', WKU,
    'Keyless leg wired 2026-12-29 (get3-C), CONFIGURED_UNTESTED; direct upstream probe 2026-12-29 HTTP 200 keyless is not gateway promotion. Server-fixed GraphQL only; not clinical advice; direct probe 2026-12-29 HTTP 200. Not connected/live.',
    'Dated Deploy Preview opentargets.target probe; 429/402 hard stop.'),
  checklistbank: C('HTTPS', 'HTTPS via gateway (checklistbank.datasets)', 'gbif.occurrences named, then NO_DATA', WKU,
    'Keyless leg wired 2026-12-29 (get3-C), CONFIGURED_UNTESTED; direct upstream probe 2026-12-29 HTTP 200 keyless is not gateway promotion. Per-dataset licence null=UNKNOWN; direct probe 2026-12-29 HTTP 200. Not connected/live.',
    'Dated Deploy Preview checklistbank.datasets probe; 429/402 hard stop.'),
  librivox: C('HTTPS', 'HTTPS via gateway (librivox.audiobooks)', 'archive.search / openlibrary.search named, then NO_DATA', WKU,
    'Keyless leg wired 2026-12-29 (get3-C), CONFIGURED_UNTESTED; direct upstream probe 2026-12-29 HTTP 200 keyless is not gateway promotion. Public-domain recordings, metadata only; direct probe 2026-12-29 HTTP 200. Not connected/live.',
    'Dated Deploy Preview librivox.audiobooks probe; 429/402 hard stop.'),
  poetrydb: C('HTTPS', 'HTTPS via gateway (poetrydb.poem)', 'NO_DATA poem rows', WKU,
    'Keyless leg wired 2026-12-29 (get3-C), CONFIGURED_UNTESTED; direct upstream probe 2026-12-29 HTTP 200 keyless is not gateway promotion. Per-poem rights UNKNOWN, lines capped; direct probe 2026-12-29 HTTP 200. Not connected/live.',
    'Dated Deploy Preview poetrydb.poem probe; 429/402 hard stop.'),
  jsonplaceholder: C('HTTPS', 'HTTPS via gateway (jsonplaceholder.post)', 'NO_DATA; test plumbing only', WKU,
    'Keyless leg wired 2026-12-29 (get3-C), CONFIGURED_UNTESTED; direct upstream probe 2026-12-29 HTTP 200 keyless is not gateway promotion. TEST ONLY forever, never promoted/provider/STAR data; direct probe 2026-12-29 HTTP 200 fake. Not connected/live.',
    'Dated Deploy Preview jsonplaceholder.post probe; 429/402 hard stop.'),
  trifecta: C('HTTPS', 'HTTPS REST via gateway (trifecta.sentiment)', 'NO_DATA rows; alert/catalog honesty per registry', WKU,
    'Keyless leg wired 2026-12-29 (research Dec28-29 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview trifecta.sentiment probe; 429 hard stop.'),
  bis: C('HTTPS', 'HTTPS REST via gateway (bis.rates)', 'NO_DATA rows; alert/catalog honesty per registry', WKU,
    'Keyless leg wired 2026-12-29 (research Dec28-29 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview bis.rates probe; 429 hard stop.'),
  commodityorigins: C('HTTPS', 'HTTPS REST via gateway (commodityorigins.index)', 'NO_DATA rows; alert/catalog honesty per registry', WKU,
    'Keyless leg wired 2026-12-29 (research Dec28-29 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview commodityorigins.index probe; 429 hard stop.'),
  fxtrusts: C('HTTPS', 'HTTPS REST via gateway (fxtrusts.headlines)', 'NO_DATA rows; alert/catalog honesty per registry', WKU,
    'Keyless leg wired 2026-12-29 (research Dec28-29 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview fxtrusts.headlines probe; 429 hard stop.'),
  austin: C('HTTPS', 'HTTPS REST via gateway (austin.cameras)', 'NO_DATA rows; alert/catalog honesty per registry', WKU,
    'Keyless leg wired 2026-12-29 (research Dec28-29 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview austin.cameras probe; 429 hard stop.'),
  iceland: C('HTTPS', 'HTTPS REST via gateway (iceland.webcams)', 'NO_DATA rows; alert/catalog honesty per registry', WKU,
    'Keyless leg wired 2026-12-29 (research Dec28-29 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview iceland.webcams probe; 429 hard stop.'),
  carpathian: C('HTTPS', 'HTTPS REST via gateway (carpathian.threats)', 'NO_DATA rows; alert/catalog honesty per registry', WKU,
    'Keyless leg wired 2026-12-29 (research Dec28-29 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview carpathian.threats probe; 429 hard stop.'),
  scamblocklist: C('HTTPS', 'HTTPS REST via gateway (scamblocklist.check)', 'NO_DATA rows; alert/catalog honesty per registry', WKU,
    'Keyless leg wired 2026-12-29 (research Dec28-29 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview scamblocklist.check probe; 429 hard stop.'),
  shadowwhisperer: C('HTTPS', 'HTTPS REST via gateway (shadowwhisperer.check)', 'NO_DATA rows; alert/catalog honesty per registry', WKU,
    'Keyless leg wired 2026-12-29 (research Dec28-29 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview shadowwhisperer.check probe; 429 hard stop.'),
  epss: C('HTTPS', 'HTTPS REST via gateway (epss.score)', 'NO_DATA rows; alert/catalog honesty per registry', WKU,
    'Keyless leg wired 2026-12-29 (research Dec28-29 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview epss.score probe; 429 hard stop.'),
  osv: C('HTTPS', 'HTTPS REST via gateway (osv.query)', 'NO_DATA rows; alert/catalog honesty per registry', WKU,
    'Keyless leg wired 2026-12-29 (research Dec28-29 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview osv.query probe; 429 hard stop.'),
  hibp: C('HTTPS', 'HTTPS REST via gateway (hibp.breaches + hibp.range)', 'NO_DATA rows; alert/catalog honesty per registry', WKU,
    'Keyless leg wired 2026-12-29 (research Dec28-29 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview hibp.breaches + hibp.range probe; 429 hard stop.'),
  allratestoday: C('HTTPS', 'HTTPS REST via gateway (allratestoday.ecb)', 'NO_DATA rows; honesty per research30 registry', WKU,
    'Keyless leg wired 2026-12-30 (research Dec30 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview allratestoday.ecb probe; 429/402 hard stop.'),
  pocketworld: C('HTTPS', 'HTTPS REST via gateway (pocketworld.earth)', 'NO_DATA rows; honesty per research30 registry', WKU,
    'Keyless leg wired 2026-12-30 (research Dec30 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview pocketworld.earth probe; 429/402 hard stop.'),
  envstreams: C('HTTPS', 'HTTPS REST via gateway (envstreams.licensed)', 'NO_DATA rows; honesty per research30 registry', WKU,
    'Keyless leg wired 2026-12-30 (research Dec30 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview envstreams.licensed probe; 429/402 hard stop.'),
  dryscout: C('HTTPS', 'HTTPS REST via gateway (dryscout.flood)', 'NO_DATA rows; honesty per research30 registry', WKU,
    'Keyless leg wired 2026-12-30 (research Dec30 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview dryscout.flood probe; 429/402 hard stop.'),
  alterlab: C('HTTPS', 'HTTPS REST via gateway (alterlab.headlines)', 'NO_DATA rows; honesty per research30 registry', WKU,
    'Keyless leg wired 2026-12-30 (research Dec30 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview alterlab.headlines probe; 429/402 hard stop.'),
  phishfeed: C('HTTPS', 'HTTPS REST via gateway (phishfeed.check)', 'NO_DATA rows; honesty per research30 registry', WKU,
    'Keyless leg wired 2026-12-30 (research Dec30 build), CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview phishfeed.check probe; 429/402 hard stop.'),
  worldbank: C('HTTPS', 'HTTPS via gateway (worldbank.indicator)', 'NO_DATA rows', WKU,
    'Keyless leg wired 2027-01-01, CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  unesco: C('HTTPS', 'HTTPS via gateway (unesco.indicator)', 'NO_DATA rows', WKU,
    'Keyless leg wired 2027-01-01, CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  who: C('HTTPS', 'HTTPS via gateway (who.indicator)', 'NO_DATA rows', WKU,
    'Keyless leg wired 2027-01-01, CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  cdc: C('HTTPS', 'HTTPS via gateway (cdc.dataset)', 'NO_DATA rows', WKU,
    'Keyless leg wired 2027-01-01, CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  gdelt: C('HTTPS', 'HTTPS via gateway (gdelt.articles)', 'NO_DATA rows', WKU,
    'Keyless leg wired 2027-01-01, CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  panoramax: C('HTTPS', 'HTTPS via gateway (panoramax.search)', 'NO_DATA rows', WKU,
    'Keyless leg wired 2027-01-01, CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  overture: C('HTTPS', 'HTTPS via gateway (overture.catalog)', 'NO_DATA rows', WKU,
    'Keyless leg wired 2027-01-01, CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  copernicus: C('HTTPS', 'HTTPS via gateway (copernicus.stac)', 'NO_DATA rows', WKU,
    'Keyless leg wired 2027-01-01, CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  wikivoyage: C('HTTPS', 'HTTPS via gateway (wikivoyage.search)', 'NO_DATA rows', WKU,
    'Keyless leg wired 2027-01-01, CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  celestrak: C('HTTPS', 'HTTPS via gateway (celestrak.group)', 'NO_DATA rows', WKU,
    'Keyless leg wired 2027-01-01, CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  dexscreener: C('HTTPS', 'HTTPS via gateway (dexscreener.search)', 'NO_DATA rows', WKU,
    'Keyless leg wired 2027-01-01, CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  geckoterminal: C('HTTPS', 'HTTPS via gateway (geckoterminal.trending)', 'NO_DATA rows', WKU,
    'Keyless leg wired 2027-01-01, CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  rss: C('HTTPS', 'HTTPS via gateway (rss.feed, rss.parse)', 'NO_DATA rows', WKU,
    'Keyless leg wired 2027-01-01, CONFIGURED_UNTESTED, not connected/live.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  coinmarketcap: C('HTTPS', 'HTTPS REST via gateway (coinmarketcap.keyless)', 'NO_DATA rows', RL,
    'Wired 2027-01-01; direct probe 2027-01-01 FAIL 429 hard stop, not LIVE, not connection-tested; licence UNKNOWN.',
    'Later dated recheck only; 429 hard stop.'),
  uogw: C('HTTPS', 'HTTPS via gateway (uogw.weather)', 'NO_DATA rows', WKU,
    'Wired 2027-01-01 CONFIGURED_UNTESTED gateway; direct CONNECTION_TESTED 2027-01-01; gateway probe owed, not LIVE.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  perilscore: C('HTTPS', 'HTTPS via gateway (perilscore.hazard)', 'NO_DATA rows', WKU,
    'Wired 2027-01-01 CONFIGURED_UNTESTED gateway; direct CONNECTION_TESTED 2027-01-01; gateway probe owed, not LIVE.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  sofia: C('HTTPS', 'HTTPS via gateway (sofia.gtfs)', 'NO_DATA rows', WKU,
    'Wired 2027-01-01 CONFIGURED_UNTESTED gateway; direct CONNECTION_TESTED 2027-01-01; gateway probe owed, not LIVE.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  orcapot: C('HTTPS', 'HTTPS via gateway (orcapot.aibot)', 'NO_DATA rows', WKU,
    'Wired 2027-01-01 CONFIGURED_UNTESTED gateway; direct CONNECTION_TESTED 2027-01-01; gateway probe owed, not LIVE.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  bart: C('HTTPS', 'HTTPS via gateway (bart.gtfsRt)', 'NO_DATA rows', WKU,
    'Wired 2027-01-02 CONFIGURED_UNTESTED gateway; direct CONNECTION_TESTED 2027-01-02 predicted-only; gateway probe owed, not LIVE.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  mbta: C('HTTPS', 'HTTPS via gateway (mbta.gtfsRt)', 'NO_DATA rows', WKU,
    'Wired 2027-01-02 CONFIGURED_UNTESTED gateway; direct CONNECTION_TESTED 2027-01-02 observed-candidate paint blocked; gateway probe owed, not LIVE.',
    'Dated Deploy Preview probe; 429/402 hard stop.'),
  census: C('HTTPS', 'HTTPS REST via gateway (census.population keyed + census.geocode keyless)', 'NO_DATA population / NO_MATCH geocode', KEY,
    'Verified in Netlify secrets 2026-12-26 evening (presence only, value never reported): key stored. KEY_STORED is not connected and not connection-tested. (already present 2026-12-26 evening.) Keyless census.geocode CONNECTION_TESTED 2026-12-27 ~17:22 EST on Deploy Preview (get2 lane B, count 1, dated only, not LIVE/STAR-authorized); keyed census.population stays KEY_STORED, not connected/tested, so this row stays KEY_STORED.',
    'Dated census.population probe (keyed leg untested); recheck census.geocode dated; measured rows only, 429 hard stop; no inference/credits.'),
};

/* ---- classification per census orphan (no gateway action) ---- */
const ORPHAN_CLS: Record<string, Cls> = {
  uphold: C('HTTPS', 'HTTPS REST (view-only) — no handler wired', 'NO_DATA balance; never zero', NC,
    'Not connected; no verified gateway action and no signup-queue entry.',
    'Establish account/key state first, then design handler + dated view-only probe; no transfers.'),
  tailscale: C('WIRELESS', 'WireGuard mesh VPN (device join)', 'No private reach; public legs only', NC,
    'Not connected; device-mesh join needs owner approval tap, never a silent join.',
    'Owner joins devices on free plan, then measure tailnet reach before claiming connected.'),
  socket: C('HTTPS', 'HTTPS REST quote observation — no handler wired', 'LI.FI/Relay quote legs, observation only', NC,
    'Not connected; signup queue records REQUEST_ACCESS, no handler/probe/env read in code.',
    'Affiliate approval first, then handler + dated quote probe; quote only.'),
  newsapi: C('HTTPS', 'HTTPS REST — deliberately not wired', 'Guardian/other news legs, then NO_DATA', NC,
    'Not connected; signup queue records SKIP_NOT_FREE.',
    'No test: do not sign up or wire on the free key unless owner rules otherwise.'),
  dune: C('HTTPS', 'HTTPS REST/GraphQL — deliberately not wired', 'On-chain RPC reads, then NO_DATA', NC,
    'Not connected; signup queue records SKIP_NOT_FREE.',
    'No test: do not start the card trial unless owner rules otherwise.'),
  'wireless-free': C('WIRELESS', 'Device capabilities (Wi-Fi/GPS/Bluetooth/NFC etc.)', 'Per-permission local state; no scan claim from a PWA', NC,
    'Not connected; owner-explicit activation only per capability.',
    'Per-capability owner-tap measured test on the target device.'),
};

/* Master rows folded into a census-family / orphan row.
 * Every other master row becomes its own matrix row. */
const MASTER_FOLD: Record<string, string> = {
  'api.gateway-proxy': 'gateway', 'https.server-proxy-fetch': 'gateway',
  'auth.gateway-enforcement': 'gateway', 'auth.api-key-injection': 'gateway',
  'api.coingecko': 'crypto', 'api.coinmarketcap': 'cmc',
  'api.alpha-vantage': 'alphavantage', 'api.dexpaprika': 'dexpaprika',
  'data.finnhub': 'finnhub', 'socket.ws-relay': 'finnhub',
  'data.openweather': 'openweather', 'data.nasa-firms': 'nasa',
  'data.serpapi': 'serpapi', 'data.openaq': 'openaq',
  'ai.groq': 'groq', 'maps.openstreetmap': 'osm',
  'maps.locationiq': 'geo', 'https.doh-dns': 'dns',
  'rpc.evm-read': 'onchain', 'rpc.solana-read': 'solana',
  'rpc.federation-failover': 'rpc', 'auth.app-lock': 'appLock',
  'storage.netlify-blobs': 'memory', 'wallet.coinbase': 'coinbase',
  'wallet.lifi': 'lifi', 'data.guardian': 'guardian', 'maps.cesium': 'cesium',
  'wireless.tailscale': 'orphan:tailscale',
  'wallet.uphold': 'orphan:uphold',
};

/* Owner 2026-12-24 key-stored update + recorded overrides for
 * master rows that stand as their own matrix row. */
const MASTER_OVERRIDE: Record<string, Partial<Cls>> = {
  'maps.cesium': { status: KEY, basis: 'Owner update 2026-12-24: Cesium ion token stored. KEY_STORED is not connected and not connection-tested.',
    fallback: '2D World Map / OSM base layer; 3D layer shows NO_DATA until measured',
    nextTest: 'Dated measured ULTRA 3D tiles load in Deploy Preview via cesium.token hand-off; production token/restriction is a separate owner step.' },
  'data.guardian': { status: KEY, basis: 'Owner update 2026-12-24: Guardian key stored. KEY_STORED is not connected and not connection-tested.',
    fallback: 'Other news legs, then NO_DATA headlines',
    nextTest: 'Verify MTI6_GUARDIAN_API_KEY presence by NAME in Netlify, wire/confirm gateway leg, then dated headlines probe.' },
  'socket.socketio-mqtt-grpc': { transport: 'SOCKET' },
  'wallet.walletconnect-read': { status: CFG, basis: 'Reown/WalletConnect configured-untested on record (gateway-live-tests); no owner session measured.',
    fallback: 'Watch-only public-address read, then NO_DATA',
    nextTest: 'Owner-approved session plus dated measured account/chain read; signing requests stay refused.' },
};

const FAMILY_TRANSPORT: Record<string, HookupTransport> = {
  API: 'HTTPS', DATA: 'HTTPS', AI: 'HTTPS', MAPS: 'HTTPS',
  WIRELESS: 'WIRELESS', SOCKET: 'WEBSOCKET', RPC: 'RPC',
  HTTPS: 'HTTPS', GRAPHQL: 'GRAPHQL', SSE: 'SSE',
  WEBHOOK: 'WEBHOOK', AUTH: 'LOCAL', STORAGE: 'LOCAL',
  WALLET_READONLY: 'HTTPS',
};

function masterStatus(s: string): { status: HookupStatus; basis: string } {
  if (s === 'RECORDED_LIVE_NOT_REMEASURED') return { status: REC, basis: REC_BASIS };
  if (s === 'KEY_STORED') return { status: KEY, basis: KEY_BASIS };
  if (s === 'LOCAL_ONLY') return { status: 'LOCAL_ONLY', basis: 'LOCAL_ONLY in master registry: on-device mechanism only, no remote provider leg claimed.' };
  return { status: NC, basis: 'NOT_CONNECTED in master registry: seam/candidate may exist, no measured connection claimed.' };
}

function buildMatrix(): ApiHookupRow[] {
  const rows: ApiHookupRow[] = [];
  const folded = new Map<string, string[]>();
  for (const [masterId, target] of Object.entries(MASTER_FOLD)) {
    folded.set(target, [...(folded.get(target) ?? []), masterId]);
  }
  for (const f of GATEWAY_ACTION_CENSUS) {
    const cls = FAMILY_CLS[f.family];
    if (!cls) throw new Error(`unclassified census family: ${f.family}`);
    rows.push({
      id: `gateway.${f.family}`, provider: f.provider,
      masterIds: folded.get(f.family) ?? [],
      censusFamilies: [f.family], orphanIds: [],
      keyEnvNames: [...f.keyEnvNames, ...f.configEnvNames],
      transport: cls.transport, transportDetail: cls.detail,
      gatewayActions: [...f.actions], fallback: cls.fallback,
      status: cls.status, statusBasis: cls.basis, nextTest: cls.nextTest,
      liveClaim: false, execution: 'DISABLED',
    });
  }
  for (const o of GATEWAY_CENSUS_ORPHANS) {
    const cls = ORPHAN_CLS[o.id];
    if (!cls) throw new Error(`unclassified census orphan: ${o.id}`);
    rows.push({
      id: `orphan.${o.id}`, provider: o.provider,
      masterIds: folded.get(`orphan:${o.id}`) ?? [],
      censusFamilies: [], orphanIds: [o.id],
      keyEnvNames: [...o.keyEnvNames],
      transport: cls.transport, transportDetail: cls.detail,
      gatewayActions: [], fallback: cls.fallback,
      status: cls.status, statusBasis: cls.basis, nextTest: cls.nextTest,
      liveClaim: false, execution: 'DISABLED',
    });
  }
  for (const r of FUNCTION_CONNECTION_MASTER) {
    if (r.id in MASTER_FOLD) continue;
    const base = masterStatus(r.status);
    const ov = MASTER_OVERRIDE[r.id] ?? {};
    rows.push({
      id: `master.${r.id}`, provider: r.provider ?? r.name,
      masterIds: [r.id], censusFamilies: [], orphanIds: [],
      keyEnvNames: r.netlifyEnvName ? [r.netlifyEnvName] : [],
      transport: ov.transport ?? FAMILY_TRANSPORT[r.family],
      transportDetail: ov.detail ?? r.transport,
      gatewayActions: [],
      fallback: ov.fallback ?? 'NO_DATA / local seam only; unmeasured data is never invented or shown as zero',
      status: ov.status ?? base.status,
      statusBasis: ov.basis ?? base.basis,
      nextTest: ov.nextTest ?? r.nextAction,
      liveClaim: false, execution: 'DISABLED',
    });
  }
  return rows;
}

export const API_FULL_HOOKUP_MATRIX: ApiHookupRow[] = buildMatrix();

/** Owner-updated 2026-12-24 key-stored providers, pinned. */
export const OWNER_KEY_STORED_2026_12_24 = ['DexPaprika', 'Cesium', 'Guardian', 'Mapbox', 'Eden AI', 'OpenAQ', 'Ollama'] as const;

/** 2026-12-26 evening Netlify-secrets census (presence only):
 *  newly stored GNews/CourtListener/OpenChargeMap/FRED plus
 *  already-present EIA/Congress/Census/NREL/NPS/USDA. Voice/avatar
 *  Simli/Tavus/Anam/ElevenLabs/Deepgram/Cartesia and NASA
 *  api.nasa.gov are KEY_STORED in their own registries (no gateway
 *  census row); NYT/RIDB blocked. KEY_STORED != connected. */
export const OWNER_KEY_STORED_2026_12_26_EVENING = [
  'gateway.gnews', 'gateway.courtlistener', 'gateway.openchargemap',
  'gateway.fred', 'gateway.eia', 'gateway.congress', 'gateway.census',
  'gateway.nrel', 'gateway.nps', 'gateway.usda',
] as const;
export const OWNER_BLOCKED_2026_12_26_EVENING = ['gateway.nyt', 'gateway.ridb'] as const;

export function apiHookupCounts(rows: ApiHookupRow[] = API_FULL_HOOKUP_MATRIX) {
  const byStatus = Object.fromEntries(HOOKUP_STATUSES.map((s) => [s, 0])) as Record<HookupStatus, number>;
  const byTransport = Object.fromEntries(HOOKUP_TRANSPORTS.map((t) => [t, 0])) as Record<HookupTransport, number>;
  for (const r of rows) { byStatus[r.status] += 1; byTransport[r.transport] += 1; }
  return {
    total: rows.length, byStatus, byTransport,
    masterCovered: rows.reduce((n, r) => n + r.masterIds.length, 0),
    censusFamiliesCovered: rows.reduce((n, r) => n + r.censusFamilies.length, 0),
    orphansCovered: rows.reduce((n, r) => n + r.orphanIds.length, 0),
    gatewayActionsCovered: rows.reduce((n, r) => n + r.gatewayActions.length, 0),
    keyedRows: rows.filter((r) => r.keyEnvNames.length).length,
  };
}

/** Structural + truth validator; [] = valid. Executes nothing. */
export function validateApiFullHookupMatrix(
  rows: ApiHookupRow[] = API_FULL_HOOKUP_MATRIX,
): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  const censusActions = new Set(GATEWAY_ACTION_CENSUS.flatMap((f) => f.actions));
  for (const r of rows) {
    if (ids.has(r.id)) errors.push(`duplicate id: ${r.id}`);
    ids.add(r.id);
    if (!HOOKUP_STATUSES.includes(r.status)) errors.push(`${r.id}: unknown status ${r.status}`);
    if (!HOOKUP_TRANSPORTS.includes(r.transport)) errors.push(`${r.id}: unknown transport ${r.transport}`);
    if (!r.provider.trim() || !r.transportDetail.trim()) errors.push(`${r.id}: empty provider/detail`);
    if (!r.fallback.trim()) errors.push(`${r.id}: missing fallback`);
    if (!r.nextTest.trim()) errors.push(`${r.id}: missing nextTest`);
    if (!r.statusBasis.trim()) errors.push(`${r.id}: missing statusBasis`);
    if (r.liveClaim !== false) errors.push(`${r.id}: live claim`);
    if (r.execution !== 'DISABLED') errors.push(`${r.id}: execution not DISABLED`);
    if (r.status === 'KEY_STORED' && r.keyEnvNames.length === 0)
      errors.push(`${r.id}: KEY_STORED with no key env NAME`);
    if (r.status === 'CONNECTION_TESTED'
      && (!/20\d\d-\d\d-\d\d/.test(r.statusBasis) || !/not LIVE/i.test(r.statusBasis)
        || !/not STAR/i.test(r.statusBasis)))
      errors.push(`${r.id}: CONNECTION_TESTED basis must carry date + not LIVE/STAR`);
    if (r.status === 'RATE_LIMITED'
      && (!/20\d\d-\d\d-\d\d/.test(r.statusBasis) || !/429/.test(r.statusBasis)
        || !/not LIVE/i.test(r.statusBasis)
        || !/not connection-tested/i.test(r.statusBasis)))
      errors.push(`${r.id}: RATE_LIMITED basis must carry date + 429 + not LIVE/not connection-tested`);
    if (r.status === 'UPSTREAM_ERROR'
      && (!/20\d\d-\d\d-\d\d/.test(r.statusBasis) || !/502/.test(r.statusBasis)
        || !/not retried/.test(r.statusBasis)
        || !/not LIVE/i.test(r.statusBasis)
        || !/not connection-tested/i.test(r.statusBasis)))
      errors.push(`${r.id}: UPSTREAM_ERROR basis must carry date + 502 + not retried + not LIVE/not connection-tested`);
    if (r.status === 'RECORDED_LIVE' && !/not remeasured|unmeasured/i.test(r.statusBasis))
      errors.push(`${r.id}: RECORDED_LIVE basis must say not remeasured`);
    for (const n of r.keyEnvNames)
      if (!/^[A-Z][A-Z0-9_]*$/.test(n)) errors.push(`${r.id}: env entry not a bare NAME`);
    for (const a of r.gatewayActions)
      if (!censusActions.has(a)) errors.push(`${r.id}: invented gateway action ${a}`);
    const blob = JSON.stringify(r);
    if (/deepseek/i.test(blob)) errors.push(`${r.id}: excluded provider present`);
    if (/(sk-[A-Za-z0-9]|ghp_[A-Za-z0-9]|AKIA[A-Z0-9]|-----BEGIN)/.test(blob))
      errors.push(`${r.id}: secret-shaped value present`);
  }
  const exactlyOnce = (label: string, want: string[], got: string[]) => {
    const counts = new Map<string, number>();
    for (const g of got) counts.set(g, (counts.get(g) ?? 0) + 1);
    for (const w of want) if (counts.get(w) !== 1) errors.push(`${label} not covered exactly once: ${w}`);
    for (const g of counts.keys()) if (!want.includes(g)) errors.push(`${label} unknown entry: ${g}`);
  };
  exactlyOnce('master', FUNCTION_CONNECTION_MASTER.map((r) => r.id), rows.flatMap((r) => r.masterIds));
  exactlyOnce('census family', GATEWAY_ACTION_CENSUS.map((f) => f.family), rows.flatMap((r) => r.censusFamilies));
  exactlyOnce('orphan', GATEWAY_CENSUS_ORPHANS.map((o) => o.id), rows.flatMap((r) => r.orphanIds));
  exactlyOnce('gateway action', [...censusActions], rows.flatMap((r) => r.gatewayActions));
  for (const p of OWNER_KEY_STORED_2026_12_24) {
    const matches = rows.filter((r) => r.provider === p || r.provider.startsWith(p + ' ') || r.provider.startsWith('The ' + p + ' '));
    if (matches.length !== 1) errors.push(`${p}: expected exactly 1 row, found ${matches.length}`);
    else if (matches[0].status !== 'KEY_STORED') errors.push(`${p}: status ${matches[0].status} != KEY_STORED`);
  }
  for (const id of OWNER_KEY_STORED_2026_12_26_EVENING) {
    const r = rows.find((x) => x.id === id);
    if (!r) errors.push(`${id}: evening key-stored row missing`);
    else if (r.status !== 'KEY_STORED') errors.push(`${id}: status ${r.status} != KEY_STORED (2026-12-26 evening census)`);
  }
  for (const id of OWNER_BLOCKED_2026_12_26_EVENING) {
    const r = rows.find((x) => x.id === id);
    if (!r) errors.push(`${id}: evening blocked row missing`);
    else if (r.status !== 'NOT_CONNECTED' || !/BLOCKED/.test(r.statusBasis))
      errors.push(`${id}: must stay NOT_CONNECTED with BLOCKED basis`);
  }
  const counts = apiHookupCounts(rows);
  if (Object.values(counts.byStatus).reduce((a, b) => a + b, 0) !== counts.total)
    errors.push('byStatus does not sum to total');
  if (Object.values(counts.byTransport).reduce((a, b) => a + b, 0) !== counts.total)
    errors.push('byTransport does not sum to total');
  return errors;
}

/** Execution is disabled unconditionally; this matrix authorizes
 *  no probe, signup, trade, or transaction. */
export function apiFullHookupCanExecute(): false {
  return false;
}
