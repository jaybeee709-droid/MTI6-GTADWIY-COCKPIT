/* MTI6 gateway action census (lane-fn-gateway, base cddbe62;
 * guardian.search + cesium.status added lane A on 0b2eaeb).
 *
 * Manually verified against the code:
 *  - netlify/functions/mti6-proxy.mjs dispatcher allowlist +
 *    switch (227 actions, 158 families after get3-C +14/+14 and research Dec28-29 +18/+12 merged 2026-12-29; was 166/108 at e4800cd; the two lists agree;
 *    cesium.token + 6 API legs added 2026-12-26),
 *    its literal env reads, and each handler module it imports;
 *  - netlify/functions/mti6-proxy-guard.mjs ACTION_TIERS
 *    (207 tiered; memory.status=status and memory.load/save/clear
 *    cesium.token + 6 API legs added 2026-12-26),
 *    its literal env reads, and each handler module it imports;
 *  - netlify/functions/mti6-proxy-guard.mjs ACTION_TIERS
 *    =owner, wired Dec 26 so no gateway action is untiered);
 *  - src/next-fn-gateway-probes.ts (14 probe definitions) and
 *    src/free-signup-queue.ts (14 signup items), cross-referenced
 *    below by id and DERIVED, never re-typed as state.
 *
 * Census only: this module fetches nothing, probes nothing,
 * signs up for nothing, and reads no env. Key entries are env
 * NAMES only (canonical first, accepted aliases after) — no
 * values anywhere. Nothing here claims LIVE or CONNECTED:
 * probe readiness repeats the probe registry's recorded state
 * (KEY_STORED is not connected; recorded-live is not
 * remeasured), and families with no probe definition say so.
 * Execution is DISABLED for every entry; the validator below
 * only checks this census's own honesty shape and can never
 * execute, sign, broadcast, or move money. */

import { GATEWAY_PROBE_REGISTRY } from './next-fn-gateway-probes.ts';
import { FREE_SIGNUP_QUEUE } from './free-signup-queue.ts';

export type GatewayAccess =
  | 'READ_ONLY' | 'QUOTE_ONLY' | 'INFERENCE_ONLY'
  | 'VALIDATOR_ONLY' | 'REFUSED_STAGE_0'
  | 'UPSTREAM_JOB_CREATE' | 'LOCAL_STATE_WRITE'
  | 'PAPER_LEDGER_WRITE';

export interface GatewayFamilyCensus {
  family: string;
  actions: string[];
  /** Handler module under netlify/functions/ (entry = dispatcher). */
  handler: string;
  provider: string;
  /** Env NAMES only, canonical first; [] = keyless/internal. */
  keyEnvNames: string[];
  /** Non-key config env NAMES the code reads, if any. */
  configEnvNames: string[];
  access: GatewayAccess;
  /** No provider/account/financial mutation in this family. */
  readOnly: boolean;
  /** Family writes MTI6 local/durable state (Blobs/meter). */
  localWrite: boolean;
  guardCoverage: 'TIERED' | 'UNTIERED_GAP';
  probeIds: string[];
  signupIds: string[];
  /** Family-specific missing steps, beyond the derived ones. */
  extraSteps: string[];
  liveClaim: false;
  execution: 'DISABLED';
}

type Input = Omit<GatewayFamilyCensus,
  'configEnvNames' | 'localWrite' | 'guardCoverage'
  | 'probeIds' | 'signupIds' | 'extraSteps'
  | 'liveClaim' | 'execution'> & Partial<Pick<GatewayFamilyCensus,
  'configEnvNames' | 'localWrite' | 'guardCoverage'
  | 'probeIds' | 'signupIds' | 'extraSteps'>>;

const F = (i: Input): GatewayFamilyCensus => ({
  configEnvNames: [], localWrite: false, guardCoverage: 'TIERED',
  probeIds: [], signupIds: [], extraSteps: [],
  ...i, liveClaim: false, execution: 'DISABLED',
});

export const GATEWAY_ACTION_CENSUS: GatewayFamilyCensus[] = [
  F({ family: 'gateway', actions: ['gateway.status', 'gateway.ping'],
    handler: 'mti6-proxy.mjs', provider: 'MTI6 gateway (internal)',
    keyEnvNames: [], access: 'READ_ONLY', readOnly: true, localWrite: true,
    extraSteps: ['gateway.status reports env-presence booleans only and flushes outcome-meter shards to Blobs; it probes no upstream, so presence is never connected/live.'] }),
  F({ family: 'transit', actions: ['transit.stopsNear', 'transit.departures'],
    handler: 'mti6-proxy-transit.mjs', provider: 'Transitland',
    keyEnvNames: ['TRANSITLAND_API_KEY'], access: 'READ_ONLY', readOnly: true }),
  F({ family: 'star', actions: ['star.chat', 'star.providers'],
    handler: 'mti6-proxy-star.mjs',
    provider: 'OpenRouter (primary config) with Anthropic/Gemini fallback legs',
    keyEnvNames: ['MTI6_STAR_API_KEY', 'ANTHROPIC_API_KEY', 'GEMINI_API_KEY'],
    configEnvNames: ['MTI6_STAR_BASE_URL', 'MTI6_STAR_MODEL'],
    access: 'INFERENCE_ONLY', readOnly: true,
    extraSteps: ['Probe each fallback leg separately and name the answering source; a fallback answer proves nothing about the primary. star.providers is presence-only.'] }),
  F({ family: 'market', actions: ['market.prices'],
    handler: 'mti6-proxy-pipelines.mjs', provider: 'CoinGecko',
    keyEnvNames: ['MTI6_COINGECKO_API_KEY', 'COINGECKO_API_KEY'],
    access: 'QUOTE_ONLY', readOnly: true,
    extraSteps: ['Shares the CoinGecko key with crypto.*; the coingecko probe definition names crypto.simplePrice, not market.prices.'] }),
  F({ family: 'geo', actions: ['geo.geocode'],
    handler: 'mti6-proxy-pipelines.mjs',
    provider: 'Geoapify, falling back to LocationIQ',
    keyEnvNames: ['MTI6_GEOAPIFY_KEY', 'MTI6_LOCATIONIQ_KEY'],
    access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Probe must name which chain leg answered; neither key configured answers NOT_CONFIGURED.'] }),
  F({ family: 'flights', actions: ['flights.nearby'],
    handler: 'mti6-proxy-flights.mjs', provider: 'adsb.lol (keyless)',
    keyEnvNames: [], access: 'READ_ONLY', readOnly: true }),
  F({ family: 'cameras',
    actions: ['cameras.nyc', 'cameras.california', 'cameras.maryland',
      'cameras.louisiana', 'cameras.utah', 'cameras.windy', 'cameras.nsw',
      'cameras.seattle', 'cameras.kingcounty', 'cameras.finland',
      'cameras.hongkong', 'cameras.spain', 'cameras.drivebc', 'cameras.ashcam',
      'cameras.singapore', 'cameras.calgary', 'cameras.livetrafficcam',
      'cameras.quebec', 'cameras.taiwan', 'cameras.medellin',
      'cameras.ottawa', 'cameras.norway'],
    handler: 'mti6-proxy-cameras.mjs + mti6-proxy-windy-twitch.mjs + mti6-proxy-universal.mjs + mti6-proxy-cameras-keyless.mjs + mti6-proxy-research2928-worldcams.mjs',
    provider: 'NYCDOT / Caltrans / MDOT SHA / Louisiana (Baton Rouge, St. George) / UDOT keyless feeds; Windy webcams keyed; Transport for NSW keyed stills; Lane C keyless Seattle (locations only) / King County / Finland / Hong Kong / Spain / DriveBC / USGS Ashcam stills',
    keyEnvNames: ['MTI6_WINDY_API_KEY', 'MTI6_NSW_API_KEY'], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Split probe: five keyless state/city feeds vs the keyed Windy leg; one answering proves nothing about the others.',
      'cameras.nsw wired 2026-12-27, KEY_STORED on record, dated probe owed; stills never live video.',
      'Lane C 7 keyless legs CONNECTION_TESTED 2026-12-27 ~08:35 EST on Deploy Preview; Seattle LOCATION_ONLY (no image field), King/Finland/Hong Kong/Spain/DriveBC/Ashcam dated stills never live video; not LIVE/STAR-authorized.',
      'Lane E world traffic 2026-12-29: cameras.singapore/calgary/livetrafficcam/quebec/taiwan CONFIGURED_UNTESTED, dated probes owed; coverage 179 rows wired 10/catalog 14/faded 10/gap 145, whole-world not claimed.',
      'Keep-going Dec 29 2026: cameras.medellin/ottawa/norway CONFIGURED_UNTESTED, dated probes owed; coverage 179 = wired 12 + catalog 28 + faded 10 + gap 129, whole-world NOT done. Upstream probes 18 legs: 14 OK / 4 fail / 0 CONNECTION_TESTED (preview 401); CI GREEN exact 6d77152 + 676d4b0.'] }),
  F({ family: 'allratestoday', actions: ['allratestoday.ecb'],
    handler: 'mti6-proxy-research30.mjs', provider: 'AllRatesToday ECB reference (attribution link, REFERENCE_DAILY)',
    keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Research Dec30 2026 CONFIGURED_UNTESTED, dated Deploy Preview probe owed; not connected/live.'] }),
  F({ family: 'pocketworld', actions: ['pocketworld.earth'],
    handler: 'mti6-proxy-research30.mjs', provider: 'PocketWorld aggregator fallback (simulated/stale surfaced)',
    keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Research Dec30 2026 CONFIGURED_UNTESTED, dated Deploy Preview probe owed; not connected/live.'] }),
  F({ family: 'envstreams', actions: ['envstreams.licensed'],
    handler: 'mti6-proxy-research30.mjs', provider: 'Live Environment Streams licensed 5/24 subset only',
    keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Research Dec30 2026 CONFIGURED_UNTESTED, dated Deploy Preview probe owed; not connected/live.'] }),
  F({ family: 'dryscout', actions: ['dryscout.flood'],
    handler: 'mti6-proxy-research30.mjs', provider: 'DryScout historical flood calendar 2016-2025 CC BY',
    keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Research Dec30 2026 CONFIGURED_UNTESTED, dated Deploy Preview probe owed; not connected/live.'] }),
  F({ family: 'alterlab', actions: ['alterlab.headlines'],
    handler: 'mti6-proxy-research30.mjs', provider: 'AlterLab headlines link-out (News via AlterLab)',
    keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Research Dec30 2026 CONFIGURED_UNTESTED, dated Deploy Preview probe owed; not connected/live.'] }),
  F({ family: 'phishfeed', actions: ['phishfeed.check'],
    handler: 'mti6-proxy-research30.mjs', provider: 'jaym2026 phish-feed corroborating warn-tier',
    keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Research Dec30 2026 CONFIGURED_UNTESTED, dated Deploy Preview probe owed; not connected/live.'] }),
  F({ family: 'disasters', actions: ['disasters.gdacs'],
    handler: 'mti6-proxy-flights.mjs', provider: 'GDACS (keyless)',
    keyEnvNames: [], access: 'READ_ONLY', readOnly: true }),
  F({ family: 'streams', actions: ['streams.twitch'],
    handler: 'mti6-proxy-windy-twitch.mjs', provider: 'Twitch',
    keyEnvNames: ['MTI6_TWITCH_CLIENT_ID', 'MTI6_TWITCH_CLIENT_SECRET'],
    access: 'READ_ONLY', readOnly: true }),
  F({ family: 'crypto',
    actions: ['crypto.simplePrice', 'crypto.coinMarkets', 'crypto.coin',
      'crypto.marketChart', 'crypto.search'],
    handler: 'mti6-proxy-pipelines.mjs', provider: 'CoinGecko',
    keyEnvNames: ['MTI6_COINGECKO_API_KEY', 'COINGECKO_API_KEY'],
    access: 'QUOTE_ONLY', readOnly: true, probeIds: ['coingecko'] }),
  F({ family: 'appLock', actions: ['appLock.status', 'appLock.verify'],
    handler: 'mti6-proxy.mjs', provider: 'MTI6 owner lock (internal)',
    keyEnvNames: ['MTI6_APP_LOCK_HASH', 'MTI6_APP_LOCK_PASSWORD'],
    access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Never probe appLock.verify with a real password; status (configured boolean) is the only safe probe surface.'] }),
  F({ family: 'browser', actions: ['browser.fetch'],
    handler: 'mti6-proxy.mjs (dispatch refuses; mti6-proxy-browser.mjs seam unwired)',
    provider: 'Browser Manager Stage 0 (shadow/observe only)',
    keyEnvNames: [],
    configEnvNames: ['MTI6_CONTROL_PLANE_URL', 'VITE_MTI6_CONTROL_PLANE_URL'],
    access: 'REFUSED_STAGE_0', readOnly: true,
    extraSteps: ['Dispatch refuses with REFUSED_NOT_STAGE_0 even for an owner session; live fetch needs a separate Daniel ruling before any probe can run.'] }),
  F({ family: 'fx', actions: ['fx.rates'],
    handler: 'mti6-proxy-fx-onchain.mjs',
    provider: 'Frankfurter (keyless ECB reference rates)',
    keyEnvNames: [], access: 'READ_ONLY', readOnly: true }),
  F({ family: 'onchain', actions: ['onchain.nativeBalance'],
    handler: 'mti6-proxy-fx-onchain.mjs',
    provider: 'Alchemy primary, Etherscan fallback, public RPC legs',
    keyEnvNames: ['ALCHEMY_API_KEY', 'ETHERSCAN_API_KEY'],
    access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Probe must name the answering leg; public-address balance observation only, no signing/broadcasting exists.'] }),
  F({ family: 'github', actions: ['github.repoIntel'],
    handler: 'mti6-proxy-github.mjs',
    provider: 'GitHub public API (keyless, fixed repo + development branch)',
    keyEnvNames: [], access: 'READ_ONLY', readOnly: true }),
  F({ family: 'solana',
    actions: ['solana.jupiterQuote', 'solana.balance',
      'solana.tokenAccounts', 'solana.networkStatus'],
    handler: 'mti6-proxy-jupiter.mjs + mti6-proxy-helius.mjs',
    provider: 'Jupiter keyless quote; Helius keyed Solana reads',
    keyEnvNames: ['MTI6_HELIUS_API_KEY'],
    access: 'QUOTE_ONLY', readOnly: true,
    extraSteps: ['Split probe: keyless Jupiter quote vs keyed Helius reads. An optional Jupiter key name appears in a code comment only; no code reads it.'] }),
  F({ family: 'rpc', actions: ['rpc.federation'],
    handler: 'mti6-proxy-rpc.mjs',
    provider: 'Allowlisted public RPC endpoints (keyless probes)',
    keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Read-only chainId/blockNumber-style probes only; keyed/planned legs are never probed by this handler.'] }),
  F({ family: 'cmc',
    actions: ['cmc.keyInfo', 'cmc.quotesLatest', 'cmc.listingsLatest',
      'cmc.globalMetrics'],
    handler: 'mti6-proxy-cmc.mjs', provider: 'CoinMarketCap Basic',
    keyEnvNames: ['MTI6_CMC_API_KEY'], access: 'READ_ONLY', readOnly: true,
    probeIds: ['coinmarketcap'] }),
  F({ family: 'lifi', actions: ['lifi.quote', 'lifi.earnVaults'],
    handler: 'mti6-proxy-freequeue.mjs + mti6-proxy-lifi-earn.mjs',
    provider: 'LI.FI quote + LI.FI Earn vault discovery',
    keyEnvNames: ['MTI6_LIFI_API_KEY'], access: 'QUOTE_ONLY', readOnly: true,
    probeIds: ['lifi'], signupIds: ['lifi'],
    extraSteps: ['Quote observation only; executable material is dropped by construction. Earn vault reads are a separate leg from the quote probe.'] }),
  F({ family: 'relay', actions: ['relay.quote'],
    handler: 'mti6-proxy-freequeue.mjs', provider: 'Relay Protocol',
    keyEnvNames: ['MTI6_RELAY_API_KEY'], access: 'QUOTE_ONLY', readOnly: true,
    signupIds: ['relay'],
    extraSteps: ['Signup queue records a keyless public quote tier, but the gateway handler answers NOT_CONFIGURED without the key; no keyless fallback is wired.'] }),
  F({ family: 'openaq', actions: ['openaq.locations'],
    handler: 'mti6-proxy-freequeue.mjs', provider: 'OpenAQ',
    keyEnvNames: ['MTI6_OPENAQ_API_KEY', 'MTI6_OPENAQ_KEY'],
    access: 'READ_ONLY', readOnly: true,
    probeIds: ['openaq'], signupIds: ['openaq'] }),
  F({ family: 'nasa', actions: ['nasa.firmsArea', 'nasa.apod', 'nasa.eonet'],
    handler: 'mti6-proxy-freequeue.mjs + mti6-proxy-keyless-knowledge.mjs',
    provider: 'NASA FIRMS/APOD (keyed) + NASA EONET (keyless)',
    keyEnvNames: ['MTI6_NASA_FIRMS_MAP_KEY', 'MTI6_NASA_API_KEY'],
    access: 'READ_ONLY', readOnly: true, probeIds: ['nasa-firms'],
    extraSteps: ['nasa.eonet CONNECTION_TESTED 2026-12-27 ~09:25 EST on Deploy Preview (next lane C keyless; not LIVE/STAR-authorized). Curated events, never a warning.'] }),
  F({ family: 'groq', actions: ['groq.chat'],
    handler: 'mti6-proxy-newapis.mjs', provider: 'Groq',
    keyEnvNames: ['MTI6_GROQ_API_KEY'], access: 'INFERENCE_ONLY',
    readOnly: true, probeIds: ['groq'], signupIds: ['groq'] }),
  F({ family: 'openweather', actions: ['openweather.current'],
    handler: 'mti6-proxy-newapis.mjs',
    provider: 'OpenWeather (free current weather only, never One Call)',
    keyEnvNames: ['MTI6_OPENWEATHER_API_KEY', 'MTI6_OPENWEATHER_KEY'],
    access: 'READ_ONLY', readOnly: true,
    probeIds: ['openweather'], signupIds: ['openweather'],
    extraSteps: ['Signup queue env name is the accepted alias; canonical placement name is MTI6_OPENWEATHER_API_KEY.'] }),
  F({ family: 'dexpaprika', actions: ['dexpaprika.token'],
    handler: 'mti6-proxy-newapis.mjs', provider: 'DexPaprika',
    keyEnvNames: ['MTI6_DEXPAPRIKA_API_KEY', 'MTI6_DEXPAPRIKA_KEY'],
    access: 'QUOTE_ONLY', readOnly: true,
    probeIds: ['dexpaprika'], signupIds: ['dexpaprika'],
    extraSteps: ['No keyless fallback is wired even though the provider offers a keyless tier.'] }),
  F({ family: 'alphavantage', actions: ['alphavantage.quote'],
    handler: 'mti6-proxy-newapis.mjs', provider: 'Alpha Vantage',
    keyEnvNames: ['MTI6_ALPHA_VANTAGE_API_KEY',
      'MTI6_ALPHAVANTAGE_API_KEY', 'MTI6_ALPHAVANTAGE_KEY'],
    access: 'QUOTE_ONLY', readOnly: true,
    probeIds: ['alpha-vantage'], signupIds: ['alphavantage'],
    extraSteps: ['Canonical placement name is MTI6_ALPHA_VANTAGE_API_KEY (the name stored in Netlify, read first); MTI6_ALPHAVANTAGE_API_KEY / MTI6_ALPHAVANTAGE_KEY are fallback aliases only. Free quota is small (25/day per code notes); probe sparingly.'] }),
  F({ family: 'finnhub', actions: ['finnhub.quote', 'finnhub.wsSnapshot'],
    handler: 'mti6-proxy-newapis.mjs + mti6-proxy-wsrelay.mjs',
    provider: 'Finnhub REST quote; Finnhub WS via separate relay service',
    keyEnvNames: ['MTI6_FINNHUB_API_KEY', 'MTI6_FINNHUB_KEY',
      'MTI6_WS_RELAY_TOKEN'],
    configEnvNames: ['MTI6_WS_RELAY_URL'],
    access: 'QUOTE_ONLY', readOnly: true,
    probeIds: ['finnhub'], signupIds: ['finnhub'],
    extraSteps: ['The finnhub probe names finnhub.quote only; finnhub.wsSnapshot additionally needs the relay deployed and its env names placed, and stays NOT_CONFIGURED/NOT_CONNECTED until a snapshot is measured.'] }),
  F({ family: 'serpapi', actions: ['serpapi.search'],
    handler: 'mti6-proxy-newapis.mjs', provider: 'SerpApi',
    keyEnvNames: ['MTI6_SERPAPI_API_KEY', 'MTI6_SERPAPI_KEY'],
    access: 'READ_ONLY', readOnly: true,
    probeIds: ['serpapi'], signupIds: ['serpapi'],
    extraSteps: ['Guard budget for serpapi is 0 (parked until a Daniel ruling in mti6-proxy-guard.mjs); a probe would burn the small free quota.'] }),
  F({ family: 'sovereign',
    actions: ['sovereign.permissions', 'sovereign.route',
      'sovereign.health', 'sovereign.cache', 'sovereign.prices'],
    handler: 'mti6-proxy-sovereign.mjs',
    provider: 'Sovereign Data Federation (internal recorded state; prices chain CoinGecko -> CoinMarketCap -> DefiLlama -> CoinPaprika -> labelled stale cache -> NO_DATA)',
    keyEnvNames: ['MTI6_COINGECKO_API_KEY', 'COINGECKO_API_KEY',
      'MTI6_CMC_API_KEY'],
    access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Only sovereign.prices calls upstream (with the crypto/cmc keys above); permissions/route/health/cache serve recorded state. A prices probe must name the answering lane; EXECUTE/SIGN/BROADCAST are forbidden for every role.'] }),
  F({ family: 'acquisition',
    actions: ['acquisition.priority', 'acquisition.vault',
      'acquisition.harvesters', 'acquisition.archive',
      'acquisition.policy', 'acquisition.cache', 'acquisition.refresh'],
    handler: 'mti6-proxy-acquisition.mjs',
    provider: 'Data Acquisition Federation (internal recorded catalog; key-vault NAMES only)',
    keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Recorded-state reads and a qualitative refresh decision only; this handler never signs up, scrapes, fetches upstream, or returns a key value.'] }),
  F({ family: 'bots',
    actions: ['bots.tick', 'bots.serverStatus', 'bots.serverRuns'],
    handler: 'mti6-bot-runtime-core.mjs (+ mti6-bot-runtime.mjs schedule)',
    provider: 'MTI6 server bot runtime (Netlify Blobs; tick research legs incl. CoinGecko keyed, DexScreener/GeckoTerminal/DefiLlama keyless)',
    keyEnvNames: ['MTI6_COINGECKO_API_KEY', 'COINGECKO_API_KEY'],
    access: 'LOCAL_STATE_WRITE', readOnly: false, localWrite: true,
    extraSteps: ['bots.tick writes a run ledger and is owner-tier; probe bots.serverStatus/serverRuns only. The scheduled function fires only on published production, not Deploy Preview.'] }),
  F({ family: 'dns', actions: ['dns.lookup'],
    handler: 'mti6-proxy-dns.mjs',
    provider: 'Cloudflare DNS-over-HTTPS (keyless)',
    keyEnvNames: [], access: 'READ_ONLY', readOnly: true }),
  F({ family: 'osm', actions: ['osm.geocode', 'osm.reverse'],
    handler: 'mti6-proxy-osm.mjs',
    provider: 'OpenStreetMap Nominatim (keyless)',
    keyEnvNames: [],
    configEnvNames: ['MTI6_OSM_CONTACT', 'MTI6_OSM_REFERER'],
    access: 'READ_ONLY', readOnly: true,
    extraSteps: ['osm.geocode CONNECTION_TESTED 2026-12-27 ~08:02 EST (osm.reverse not probed); NOT_CONFIGURED until the identifying contact config name is set; 1 request/second app-wide policy, no autocomplete/bulk; not LIVE/STAR-authorized.'] }),
  F({ family: 'arrowspace', actions: ['arrowspace.search'],
    handler: 'mti6-proxy-arrowspace.mjs',
    provider: 'ArrowSpace offline index artifact (not loaded)',
    keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Dispatcher passes empty config, so the leg answers NOT_CONFIGURED with existing-search fallback; loading the index artifact server-side is the missing step. No key, no external call.'] }),
  F({ family: 'coinbase', actions: ['coinbase.viewOnly'],
    handler: 'mti6-proxy-coinbase.mjs',
    provider: 'Coinbase CDP (view-only scope proof required)',
    keyEnvNames: ['MTI6_COINBASE_CDP_API_KEY_NAME',
      'COINBASE_CDP_API_KEY_NAME',
      'MTI6_COINBASE_CDP_API_PRIVATE_KEY',
      'COINBASE_CDP_API_PRIVATE_KEY'],
    configEnvNames: ['MTI6_COINBASE_PORTFOLIO_UUID',
      'COINBASE_PORTFOLIO_UUID', 'MTI6_COINBASE_VIEW_ONLY',
      'COINBASE_VIEW_ONLY'],
    access: 'READ_ONLY', readOnly: true, probeIds: ['coinbase'],
    extraSteps: ['Handler fail-closes without server-verified owner proof, which dispatch does not pass yet, so zero upstream calls run today; wiring behind an owner-session check is the missing step before any probe.'] }),
  F({ family: 'assemblyai', actions: ['assemblyai.transcribe'],
    handler: 'mti6-proxy-assemblyai.mjs',
    provider: 'AssemblyAI pre-recorded transcription',
    keyEnvNames: ['MTI6_ASSEMBLYAI_API_KEY'],
    access: 'UPSTREAM_JOB_CREATE', readOnly: false,
    extraSteps: ['Submits an upstream transcription job (not a pure read); NOT_CONNECTED until the key name is placed and one genuine dated call succeeds.'] }),
  F({ family: 'mapbox', actions: ['mapbox.geocodeTemporary'],
    handler: 'mti6-proxy-mapbox-nvidia.mjs',
    provider: 'Mapbox temporary geocoding (public token only)',
    keyEnvNames: ['MTI6_MAPBOX_PUBLIC_TOKEN'],
    access: 'READ_ONLY', readOnly: true,
    extraSteps: ['NOT_CONNECTED until env presence plus one genuine dated call; temporary/no-store results only.'] }),
  F({ family: 'nvidia', actions: ['nvidia.chat'],
    handler: 'mti6-proxy-mapbox-nvidia.mjs',
    provider: 'NVIDIA prototype chat',
    keyEnvNames: ['MTI6_NVIDIA_API_KEY'],
    access: 'INFERENCE_ONLY', readOnly: true,
    extraSteps: ['NOT_CONNECTED until env presence plus one genuine dated call; prototype only.'] }),
  F({ family: 'flash', actions: ['flash.status'],
    handler: 'mti6-proxy-flash-gate.mjs',
    provider: 'MTI6 durable flash gate (internal, HALTED)',
    keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Status only; tap issuance/authorize is not exposed until gateway owner auth is enforced.'] }),
  F({ family: 'session', actions: ['session.policy'],
    handler: 'mti6-proxy-session-policy.mjs',
    provider: 'MTI6 session-policy validator (pure, internal)',
    keyEnvNames: [], access: 'VALIDATOR_ONLY', readOnly: true,
    extraSteps: ['Pure validator over the payload; fixture tests are its proof, not a provider probe.'] }),
  F({ family: 'oracle', actions: ['oracle.freshness'],
    handler: 'mti6-oracle-freshness.mjs',
    provider: 'Oracle freshness validator (pure; Chainlink/Pyth/RedStone/API3 slots, no network in module)',
    keyEnvNames: [], access: 'VALIDATOR_ONLY', readOnly: true,
    extraSteps: ['Pure freshness gate over supplied inputs, executed:false always; a fixture price can never masquerade as a live connection.'] }),
  F({ family: 'paper',
    actions: ['paper.arenaStart', 'paper.arenaStatus', 'paper.arenaTick'],
    handler: 'mti6-paper-arena.mjs',
    provider: 'MTI6 paper arena (Netlify Blobs ledger; CoinGecko fills)',
    keyEnvNames: ['MTI6_COINGECKO_API_KEY', 'COINGECKO_API_KEY'],
    access: 'PAPER_LEDGER_WRITE', readOnly: false, localWrite: true,
    extraSteps: ['Paper only, no signing/orders/wallet; arenaStart/arenaTick write the ledger, so probe paper.arenaStatus only.'] }),
  F({ family: 'guardian', actions: ['guardian.search'],
    handler: 'mti6-proxy-newapis.mjs',
    provider: 'The Guardian Open Platform (headline search)',
    keyEnvNames: ['MTI6_GUARDIAN_API_KEY'],
    access: 'READ_ONLY', readOnly: true,
    extraSteps: ['NOT_CONFIGURED until MTI6_GUARDIAN_API_KEY is placed in Netlify; a dated measured search is required before any connected claim. Fixed HTTPS upstream, key server-side only.'] }),
  F({ family: 'cesium', actions: ['cesium.status', 'cesium.token'],
    handler: 'mti6-proxy-newapis.mjs',
    provider: 'Cesium ion (status presence-only; token hand-off owner+preview only)',
    keyEnvNames: ['MTI6_CESIUM_ION_TOKEN'],
    access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Token stored in Netlify 2026-12-24, URL-restricted to the Deploy Preview origin (editing the restriction would regenerate it). cesium.status stays presence-boolean only; cesium.token hands the client token only to a valid owner session in deploy-preview context and refuses other contexts honestly. KEY_STORED is not connected; a dated measured ion tiles load in preview is still required, and production needs its own token/restriction.'] }),
  F({ family: 'edenai', actions: ['edenai.models'],
    handler: 'mti6-proxy-newapis.mjs',
    provider: 'Eden AI (model catalog observation; no inference)',
    keyEnvNames: ['MTI6_EDENAI_API_KEY'],
    access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Key stored in Netlify 2026-12-24, KEY_STORED not connection-tested. Catalog may answer keyless, so edenai.models never proves the key; no inference/credits, STAR routing needs its own ruling. DeepSeek models excluded.'] }),
  F({ family: 'ollama', actions: ['ollama.models'],
    handler: 'mti6-proxy-newapis.mjs',
    provider: 'Ollama Cloud (model list observation; no inference)',
    keyEnvNames: ['MTI6_OLLAMA_API_KEY'],
    access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Key stored in Netlify 2026-12-24 (Danieljrich169 account), KEY_STORED not connection-tested. ollama.com/api/tags requires the Bearer key, so a dated measured 200 is the connection test. No inference/credits; DeepSeek models excluded.'] }),
  F({ family: 'huggingface', actions: ['huggingface.models'],
    handler: 'mti6-proxy-newapis.mjs',
    provider: 'Hugging Face Inference Providers (model catalog observation; no inference)',
    keyEnvNames: ['MTI6_HUGGINGFACE_API_KEY'],
    access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Fine-grained Inference token stored in Netlify 2026-12-28 from existing Danieljrich169@gmail.com account @Daniel57930 (all emails checked first, no duplicate), KEY_STORED not connection-tested. Router catalog may answer keyless, so huggingface.models never proves the token; no inference/credits, STAR routing needs its own ruling. DeepSeek models excluded.'] }),
  F({ family: 'nyt', actions: ['nyt.topStories'],
    handler: 'mti6-proxy-newapis.mjs', provider: 'NYT Top Stories (headline observation)',
    keyEnvNames: ['MTI6_NYT_API_KEY'], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Dec 26 next batch: paste box ready, no key yet, NOT_CONNECTED. App box default; Netlify NAME read only if Daniel chooses Netlify (one home per key). Dated measured probe after signup+placement.'] }),
  F({ family: 'openchargemap', actions: ['openchargemap.poi'],
    handler: 'mti6-proxy-newapis.mjs', provider: 'OpenChargeMap (EV charging point observation)',
    keyEnvNames: ['MTI6_OPENCHARGEMAP_API_KEY'], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Dec 26 next batch: paste box ready, no key yet, NOT_CONNECTED. App box default; Netlify NAME only if chosen. Dated measured probe after signup+placement.'] }),
  F({ family: 'nrel', actions: ['nrel.stations'],
    handler: 'mti6-proxy-newapis.mjs', provider: 'NREL/NLR (alt-fuel station observation)',
    keyEnvNames: ['MTI6_NREL_API_KEY'], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Dec 26 next batch: paste box ready, no key yet, NOT_CONNECTED. App box first (either home, one only). Dated measured probe after signup+placement.'] }),
  F({ family: 'nps', actions: ['nps.parks'],
    handler: 'mti6-proxy-newapis.mjs', provider: 'NPS (national park observation)',
    keyEnvNames: ['MTI6_NPS_API_KEY'], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Dec 26 next batch: paste box ready, no key yet, NOT_CONNECTED. App box default; Netlify NAME only if chosen. Dated measured probe after signup+placement.'] }),
  F({ family: 'gnews', actions: ['gnews.topHeadlines'],
    handler: 'mti6-proxy-newapis.mjs', provider: 'GNews (headline observation)',
    keyEnvNames: ['MTI6_GNEWS_API_KEY'], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Dec 26 next batch: paste box ready, no key yet, NOT_CONNECTED. App box default; free ~100/day, 429 hard stop. Dated measured probe after signup+placement.'] }),
  F({ family: 'fred', actions: ['fred.series', 'fred.csv'],
    handler: 'mti6-proxy-newapis.mjs + mti6-proxy-keylessdb.mjs', provider: 'FRED (keyed series metadata + keyless public CSV observation)',
    keyEnvNames: ['MTI6_FRED_API_KEY'], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Keyed fred.series KEY_STORED on record, not connected. Keyless fred.csv CONNECTION_TESTED 2026-12-27 ~08:35 EST on Deploy Preview (direct CSV timed out ~08:02 same day); per-series licence; not LIVE/STAR-authorized.'] }),
  F({ family: 'eia', actions: ['eia.prices'],
    handler: 'mti6-proxy-newapis.mjs', provider: 'EIA (energy price observation)',
    keyEnvNames: ['MTI6_EIA_API_KEY'], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Dec 26 get-next batch: paste box ready, no key yet, NOT_CONNECTED. App box default; Netlify NAME only if chosen (one home per key). Dated measured probe after signup+placement.'] }),
  F({ family: 'ridb', actions: ['ridb.facilities'],
    handler: 'mti6-proxy-newapis.mjs', provider: 'RIDB (recreation facility observation)',
    keyEnvNames: ['MTI6_RIDB_API_KEY'], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Dec 26 get-next batch: paste box ready, no key yet, NOT_CONNECTED. App box default; Netlify NAME only if chosen (one home per key). Dated measured probe after signup+placement.'] }),
  F({ family: 'congress', actions: ['congress.bills'],
    handler: 'mti6-proxy-newapis.mjs', provider: 'Congress.gov (bill observation)',
    keyEnvNames: ['MTI6_CONGRESS_API_KEY'], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Dec 26 get-next batch: paste box ready, no key yet, NOT_CONNECTED. App box default; Netlify NAME only if chosen (one home per key). Dated measured probe after signup+placement.'] }),
  F({ family: 'courtlistener', actions: ['courtlistener.search'],
    handler: 'mti6-proxy-newapis.mjs', provider: 'CourtListener (public case search observation)',
    keyEnvNames: ['MTI6_COURTLISTENER_API_KEY'], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Dec 26 get-next batch: paste box ready, no key yet, NOT_CONNECTED. App box default; Netlify NAME only if chosen (one home per key). Dated measured probe after signup+placement.'] }),
  F({ family: 'usda', actions: ['usda.counts'],
    handler: 'mti6-proxy-newapis.mjs', provider: 'USDA QuickStats (record-count observation)',
    keyEnvNames: ['MTI6_USDA_QUICKSTATS_API_KEY'], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Dec 26 get-next batch: paste box ready, no key yet, NOT_CONNECTED. App box default; Netlify NAME only if chosen (one home per key). Dated measured probe after signup+placement.'] }),
  F({ family: 'census', actions: ['census.population', 'census.geocode'],
    handler: 'mti6-proxy-newapis.mjs + mti6-proxy-keyless-get2b.mjs', provider: 'Census ACS (keyed population) + Census Geocoder (keyless address match)',
    keyEnvNames: ['MTI6_CENSUS_API_KEY'], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Dec 26 get-next batch: paste box ready, no key yet, NOT_CONNECTED. App box default; Netlify NAME only if chosen (one home per key). Dated measured probe after signup+placement.',
      'census.geocode CONNECTION_TESTED 2026-12-27 ~17:22 EST on Deploy Preview (get2 lane B, count 1; not LIVE/STAR-authorized); keyless leg. TIGER interpolation, NO_MATCH never guessed; key env above is census.population only, that keyed leg stays KEY_STORED untested.'] }),
  F({ family: 'memory',
    actions: ['memory.status', 'memory.save', 'memory.load', 'memory.clear'],
    handler: 'mti6-cloud-memory.mjs',
    provider: 'MTI6 cloud memory (Netlify Blobs)',
    keyEnvNames: [], access: 'LOCAL_STATE_WRITE',
    readOnly: false, localWrite: true, guardCoverage: 'TIERED',
    extraSteps: ['Guard tiered Dec 26: memory.status=status; memory.load/save/clear=owner. memory.save/clear are writes, so probe memory.status/load only.'] }),
  /* Universal Runtime Connect (2026-12-26 evening): catalog legs
   * for voice/avatar keys stored that evening (no inference/
   * session/credits), keyless world legs, and the universal
   * status/route/probe chaining actions. */
  F({ family: 'simli', actions: ['simli.faces'], handler: 'mti6-proxy-universal.mjs',
    provider: 'Simli', keyEnvNames: ['MTI6_SIMLI_API_KEY'], access: 'READ_ONLY', readOnly: true }),
  F({ family: 'tavus', actions: ['tavus.replicas'], handler: 'mti6-proxy-universal.mjs',
    provider: 'Tavus', keyEnvNames: ['MTI6_TAVUS_API_KEY'], access: 'READ_ONLY', readOnly: true }),
  F({ family: 'anam', actions: ['anam.avatars'], handler: 'mti6-proxy-universal.mjs',
    provider: 'Anam', keyEnvNames: ['MTI6_ANAM_API_KEY'], access: 'READ_ONLY', readOnly: true }),
  F({ family: 'elevenlabs', actions: ['elevenlabs.voices'], handler: 'mti6-proxy-universal.mjs',
    provider: 'ElevenLabs', keyEnvNames: ['MTI6_ELEVENLABS_API_KEY'], access: 'READ_ONLY', readOnly: true }),
  F({ family: 'deepgram', actions: ['deepgram.projects'], handler: 'mti6-proxy-universal.mjs',
    provider: 'Deepgram', keyEnvNames: ['MTI6_DEEPGRAM_API_KEY'], access: 'READ_ONLY', readOnly: true }),
  F({ family: 'cartesia', actions: ['cartesia.voices'], handler: 'mti6-proxy-universal.mjs',
    provider: 'Cartesia', keyEnvNames: ['MTI6_CARTESIA_API_KEY'], access: 'READ_ONLY', readOnly: true }),
  F({ family: 'nws', actions: ['nws.forecast'], handler: 'mti6-proxy-universal.mjs',
    provider: 'NOAA/NWS', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~08:02 EST (PREDICTED forecast); not LIVE/STAR-authorized.'] }),
  F({ family: 'openmeteo', actions: ['openmeteo.current', 'openmeteo.airQuality', 'openmeteo.geocode'],
    handler: 'mti6-proxy-universal.mjs + mti6-proxy-keyless-get3b.mjs',
    provider: 'Open-Meteo current + air quality (CAMS) + geocoding (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['openmeteo.current CONNECTION_TESTED 2026-12-27 ~08:02 EST; not LIVE/STAR-authorized.',
      'openmeteo.airQuality/geocode wired 2026-12-27 (get3 lane B) CONFIGURED_UNTESTED; dated preview probe owed. CC BY 4.0, free non-commercial; CAMS modelled, not station/health advice.'] }),
  F({ family: 'usgs', actions: ['usgs.quakes', 'usgs.volcanoes'],
    handler: 'mti6-proxy-universal.mjs + mti6-proxy-keyless-getb.mjs',
    provider: 'USGS Earthquakes + USGS Volcano Hazards HANS (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['usgs.quakes CONNECTION_TESTED 2026-12-27 ~08:02 EST, measured count 0 (real zero); not LIVE/STAR-authorized.',
      'usgs.volcanoes CONNECTION_TESTED 2026-12-27 ~10:01 EST on Deploy Preview (get lane B; not LIVE/STAR-authorized). Elevated-only list, empty = measured zero.'] }),
  F({ family: 'defillama', actions: ['defillama.chains'], handler: 'mti6-proxy-universal.mjs',
    provider: 'DefiLlama', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~08:02 EST, 426 chains; observation only; not LIVE/STAR-authorized.'] }),
  F({ family: 'opensky', actions: ['opensky.states'], handler: 'mti6-proxy-universal.mjs',
    provider: 'OpenSky Network', keyEnvNames: [], access: 'READ_ONLY', readOnly: true }),
  F({ family: 'mta', actions: ['mta.gtfsRt'], handler: 'mti6-proxy-universal.mjs',
    provider: 'MTA GTFS Realtime', keyEnvNames: [], access: 'READ_ONLY', readOnly: true }),
  F({ family: 'osrm', actions: ['osrm.route'], handler: 'mti6-proxy-universal.mjs',
    provider: 'OSRM', keyEnvNames: [], access: 'READ_ONLY', readOnly: true }),
  F({ family: 'tomtom', actions: ['tomtom.flow'], handler: 'mti6-proxy-universal.mjs',
    provider: 'TomTom Traffic', keyEnvNames: ['MTI6_TOMTOM_API_KEY'], access: 'READ_ONLY', readOnly: true }),
  F({ family: 'edgar', actions: ['edgar.submissions'], handler: 'mti6-proxy-keylessdb.mjs',
    provider: 'SEC EDGAR (keyless, declared User-Agent)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~08:35 EST on Deploy Preview (not LIVE/STAR-authorized). Issuer-reported filings; fair access <=10 req/s.'] }),
  F({ family: 'usaspending', actions: ['usaspending.awards'], handler: 'mti6-proxy-keylessdb.mjs',
    provider: 'USAspending.gov (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~08:35 EST on Deploy Preview (earlier curl timeouts superseded; not LIVE/STAR-authorized). Obligations != outlays.'] }),
  F({ family: 'nyc', actions: ['nyc.socrata'], handler: 'mti6-proxy-keylessdb.mjs',
    provider: 'NYC Open Data / Socrata (keyless anonymous)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~08:35 EST on Deploy Preview (not LIVE/STAR-authorized). Licence per dataset, unstated = hold.'] }),
  F({ family: 'digitraffic', actions: ['digitraffic.marine', 'digitraffic.trains'], handler: 'mti6-proxy-keylessdb.mjs + mti6-proxy-keyless20270101.mjs',
    provider: 'Digitraffic Marine (keyless, CC BY 4.0)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~08:35 EST on Deploy Preview (handler sets Accept-Encoding: gzip + Digitraffic-User; not LIVE/STAR-authorized). Aggregate only, no vessel identifiers.'] }),
  F({ family: 'crossref', actions: ['crossref.work'], handler: 'mti6-proxy-keylessdb.mjs',
    provider: 'Crossref (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~08:35 EST on Deploy Preview (not LIVE/STAR-authorized); 429 = hard stop. Retracted null = UNKNOWN.'] }),
  F({ family: 'arxiv', actions: ['arxiv.search'], handler: 'mti6-proxy-keylessdb.mjs',
    provider: 'arXiv (keyless Atom)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~08:35 EST on Deploy Preview (not LIVE/STAR-authorized); 429 = hard stop. Preprints not peer-reviewed.'] }),
  F({ family: 'openalex', actions: ['openalex.work'], handler: 'mti6-proxy-keylessdb.mjs',
    provider: 'OpenAlex (keyless, metadata CC0)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~08:35 EST on Deploy Preview (not LIVE/STAR-authorized); 429 = hard stop. Cited-by OpenAlex-reported only.'] }),
  F({ family: 'gbif', actions: ['gbif.occurrences'], handler: 'mti6-proxy-keyless-knowledge.mjs',
    provider: 'GBIF (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~09:25 EST on Deploy Preview (next lane C; not LIVE/STAR-authorized); 429 = hard stop. Per-dataset licence, coordinates/recorder dropped.'] }),
  F({ family: 'inaturalist', actions: ['inaturalist.observations'], handler: 'mti6-proxy-keyless-knowledge.mjs',
    provider: 'iNaturalist (keyless reads)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~09:25 EST on Deploy Preview (not LIVE/STAR-authorized); 429 = hard stop. Per-observation licence; observer/coords/photos dropped; ~1 req/s guidance.'] }),
  F({ family: 'openlibrary', actions: ['openlibrary.search', 'openlibrary.isbn'],
    handler: 'mti6-proxy-keyless-knowledge.mjs + mti6-proxy-keyless-get3b.mjs',
    provider: 'Open Library search + ISBN edition (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['openlibrary.search CONNECTION_TESTED 2026-12-27 ~09:25 EST on Deploy Preview (not LIVE/STAR-authorized); 429 = hard stop. Catalogue metadata only.',
      'openlibrary.isbn wired 2026-12-27 (get3 lane B) CONFIGURED_UNTESTED; dated preview probe owed. Cover rights per-cover UNKNOWN.'] }),
  F({ family: 'archive', actions: ['archive.search'], handler: 'mti6-proxy-keyless-knowledge.mjs',
    provider: 'Internet Archive metadata (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~09:25 EST on Deploy Preview (not LIVE/STAR-authorized); 429 = hard stop. Metadata only, per-item rights.'] }),
  F({ family: 'europepmc', actions: ['europepmc.search'], handler: 'mti6-proxy-keyless-knowledge.mjs',
    provider: 'Europe PMC (keyless, EMBL-EBI)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~09:25 EST on Deploy Preview (not LIVE/STAR-authorized); 429 = hard stop. Metadata only, per-article licence.'] }),
  F({ family: 'pubmed', actions: ['pubmed.search'], handler: 'mti6-proxy-keyless-knowledge.mjs',
    provider: 'PubMed E-utilities (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~09:25 EST on Deploy Preview (not LIVE/STAR-authorized); 429 = hard stop. Keyless <=3 req/s; tool sent, no email.'] }),
  F({ family: 'semanticscholar', actions: ['semanticscholar.search'], handler: 'mti6-proxy-keyless-knowledge.mjs',
    provider: 'Semantic Scholar (unauthenticated shared pool)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['RATE_LIMITED 2026-12-27 ~09:25 EST on Deploy Preview: upstream 429, hard stop, not retried, not connection-tested, not LIVE/STAR-authorized. Key optional upstream, none used; later dated recheck only.'] }),
  F({ family: 'commons', actions: ['commons.search'], handler: 'mti6-proxy-keyless-getb.mjs',
    provider: 'Wikimedia Commons (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['UPSTREAM_ERROR 2026-12-27 ~10:01 EST on Deploy Preview: gateway 502, not retried, not connection-tested, not LIVE/STAR-authorized. Per-file licence/artist, null = UNKNOWN; later dated recheck only.'] }),
  F({ family: 'openverse', actions: ['openverse.images'], handler: 'mti6-proxy-keyless-getb.mjs',
    provider: 'Openverse (anonymous tier)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~10:01 EST on Deploy Preview (not LIVE/STAR-authorized); 429 = hard stop. Per-work licence as reported, not verified by Openverse; anonymous 20/min + 200/day headers.'] }),
  F({ family: 'openfda', actions: ['openfda.enforcement'], handler: 'mti6-proxy-keyless-getb.mjs',
    provider: 'openFDA enforcement (no key used)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~10:01 EST on Deploy Preview, no key used (not LIVE/STAR-authorized); 429 = hard stop. Published no-key limits 240/min, 1,000/day/IP. Not medical advice.'] }),
  F({ family: 'loc', actions: ['loc.search'], handler: 'mti6-proxy-keyless-getb.mjs',
    provider: 'Library of Congress JSON API (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['UPSTREAM_ERROR 2026-12-27 ~10:01 EST on Deploy Preview: gateway 502, not retried, not connection-tested, not LIVE/STAR-authorized. Official no key/auth; 20 req/min JSON limit; per-item rights; later dated recheck only.'] }),
  F({ family: 'sunrise', actions: ['sunrise.times'], handler: 'mti6-proxy-keyless-getb.mjs',
    provider: 'Sunrise-Sunset.org (keyless, attribution required)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~10:01 EST on Deploy Preview (not LIVE/STAR-authorized); 429 = hard stop. Attribution link required wherever shown.'] }),
  F({ family: 'swpc', actions: ['swpc.kp'], handler: 'mti6-proxy-keyless-getb.mjs',
    provider: 'NOAA SWPC planetary Kp (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~10:01 EST on Deploy Preview (not LIVE/STAR-authorized); 429 = hard stop. Recent Kp preliminary/revisable.'] }),
  F({ family: 'grants', actions: ['grants.search'], handler: 'mti6-proxy-keyless-getb.mjs',
    provider: 'Grants.gov search2 (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~10:01 EST on Deploy Preview (not LIVE/STAR-authorized); 429 = hard stop. Official: authentication not required for search2; eligibility/amount null = UNKNOWN; no application.'] }),
  F({ family: 'dbpedia', actions: ['dbpedia.lookup'], handler: 'mti6-proxy-keyless-get2b.mjs',
    provider: 'DBpedia Lookup (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~17:22 EST on Deploy Preview (get2 lane B, count 3; not LIVE/STAR-authorized); 429 = hard stop. CC BY-SA 3.0/GFDL, attribute DBpedia + Wikipedia.'] }),
  F({ family: 'musicbrainz', actions: ['musicbrainz.artists'], handler: 'mti6-proxy-keyless-get2b.mjs',
    provider: 'MusicBrainz artist search (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~17:22 EST on Deploy Preview (count 3; not LIVE/STAR-authorized); 429 = hard stop. Core CC0, supplementary CC BY-NC-SA not carried; 1 call/sec, meaningful User-Agent, 503 hard stop.'] }),
  F({ family: 'openfoodfacts', actions: ['openfoodfacts.product'], handler: 'mti6-proxy-keyless-get2b.mjs',
    provider: 'Open Food Facts product (keyless read)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~17:22 EST on Deploy Preview (product returned; not LIVE/STAR-authorized); 429 = hard stop. ODbL/DbCL; custom User-Agent, 15 product reads/min/IP upstream.'] }),
  F({ family: 'bls', actions: ['bls.series'], handler: 'mti6-proxy-keyless-get2b.mjs',
    provider: 'BLS public series (unregistered v1)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~17:22 EST on Deploy Preview (count 3; not LIVE/STAR-authorized); 429 = hard stop. Counts vs 25/day unregistered; v2 registration tier skipped; suppressed value null.'] }),
  F({ family: 'fcc', actions: ['fcc.block'], handler: 'mti6-proxy-keyless-get2b.mjs',
    provider: 'FCC Geo census block (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~17:22 EST on Deploy Preview (block returned; not LIVE/STAR-authorized); 429 = hard stop. No match = NO_DATA nulls.'] }),
  F({ family: 'wikidata', actions: ['wikidata.search'], handler: 'mti6-proxy-keyless-get2b.mjs',
    provider: 'Wikidata entity search (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~17:22 EST on Deploy Preview (count 3; not LIVE/STAR-authorized); 429 = hard stop. CC0 structured data; label search ambiguous without description.'] }),
  F({ family: 'tvmaze', actions: ['tvmaze.shows'], handler: 'mti6-proxy-keyless-get2b.mjs',
    provider: 'TVmaze show search (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['CONNECTION_TESTED 2026-12-27 ~17:22 EST on Deploy Preview (count 3; not LIVE/STAR-authorized); 429 = hard stop. CC BY-SA, per-show url attribution carried.'] }),
  F({ family: 'nager', actions: ['nager.holidays'], handler: 'mti6-proxy-keyless-get3b.mjs',
    provider: 'Nager.Date holidays (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-27 (get3 lane B) CONFIGURED_UNTESTED; dated preview probe owed. Private/non-profit free, commercial sponsorship term.'] }),
  F({ family: 'coinpaprika', actions: ['coinpaprika.ticker'], handler: 'mti6-proxy-keyless-get3b.mjs',
    provider: 'CoinPaprika ticker (keyless free plan)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-27 CONFIGURED_UNTESTED; dated preview probe owed. Was only inside sovereign chain before; personal-use free plan, observation only.'] }),
  F({ family: 'pokeapi', actions: ['pokeapi.pokemon'], handler: 'mti6-proxy-keyless-get3b.mjs',
    provider: 'PokeAPI pokemon (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-27 CONFIGURED_UNTESTED; dated preview probe owed. Fair-use cache policy, game IP not licensed, sprites not carried.'] }),
  F({ family: 'datamuse', actions: ['datamuse.words'], handler: 'mti6-proxy-keyless-get3b.mjs',
    provider: 'Datamuse words (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-27 CONFIGURED_UNTESTED; dated preview probe owed. Key reportedly required from 2027-02-01 — recheck terms before then.'] }),
  F({ family: 'jokeapi', actions: ['jokeapi.joke'], handler: 'mti6-proxy-keyless-get3b.mjs',
    provider: 'JokeAPI safe joke (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-27 CONFIGURED_UNTESTED; dated preview probe owed. Safe-mode + blacklist fixed, Dark not offered, 120/min upstream.'] }),
  F({ family: 'ecb', actions: ['ecb.fxRate'], handler: 'mti6-proxy-keyless-get3c.mjs',
    provider: 'ECB euro reference FX (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 (get3-C) CONFIGURED_UNTESTED; dated Deploy Preview gateway probe owed. Reference rate not tradable quote; direct probe 2026-12-29 HTTP 200.'] }),
  F({ family: 'boe', actions: ['boe.series'], handler: 'mti6-proxy-keyless-get3c.mjs',
    provider: 'Bank of England IADB series (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 (get3-C) CONFIGURED_UNTESTED; dated Deploy Preview gateway probe owed. CSV series; empty cell=null; direct probe 2026-12-29 HTTP 200.'] }),
  F({ family: 'launchlibrary', actions: ['launchlibrary.upcoming'], handler: 'mti6-proxy-keyless-get3c.mjs',
    provider: 'Launch Library 2 upcoming (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 (get3-C) CONFIGURED_UNTESTED; dated Deploy Preview gateway probe owed. NET scheduled can slip; unauth pool tight, budget 20/day; direct probe 2026-12-29 HTTP 200.'] }),
  F({ family: 'openf1', actions: ['openf1.sessions'], handler: 'mti6-proxy-keyless-get3c.mjs',
    provider: 'OpenF1 historical sessions (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 (get3-C) CONFIGURED_UNTESTED; dated Deploy Preview gateway probe owed. Historical 2023-2025 only, never live timing; direct probe 2026-12-29 HTTP 200.'] }),
  F({ family: 'jolpica', actions: ['jolpica.results'], handler: 'mti6-proxy-keyless-get3c.mjs',
    provider: 'Jolpica F1 results archive (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 (get3-C) CONFIGURED_UNTESTED; dated Deploy Preview gateway probe owed. Ergast successor archive; absent points=null; direct probe 2026-12-29 HTTP 200.'] }),
  F({ family: 'worms', actions: ['worms.taxon'], handler: 'mti6-proxy-keyless-get3c.mjs',
    provider: 'WoRMS taxon register (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 (get3-C) CONFIGURED_UNTESTED; dated Deploy Preview gateway probe owed. CC BY cite WoRMS; direct probe 2026-12-29 HTTP 200.'] }),
  F({ family: 'chembl', actions: ['chembl.molecule'], handler: 'mti6-proxy-keyless-get3c.mjs',
    provider: 'ChEMBL molecule (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 (get3-C) CONFIGURED_UNTESTED; dated Deploy Preview gateway probe owed. CC BY-SA 3.0; research data not medical advice; direct probe 2026-12-29 HTTP 200.'] }),
  F({ family: 'rcsb', actions: ['rcsb.entry'], handler: 'mti6-proxy-keyless-get3c.mjs',
    provider: 'RCSB PDB entry (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 (get3-C) CONFIGURED_UNTESTED; dated Deploy Preview gateway probe owed. CC0 experimental structure; direct probe 2026-12-29 HTTP 200.'] }),
  F({ family: 'alphafold', actions: ['alphafold.prediction'], handler: 'mti6-proxy-keyless-get3c.mjs',
    provider: 'AlphaFold prediction (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 (get3-C) CONFIGURED_UNTESTED; dated Deploy Preview gateway probe owed. CC BY 4.0 PREDICTED model never experimental; direct probe 2026-12-29 HTTP 200.'] }),
  F({ family: 'opentargets', actions: ['opentargets.target'], handler: 'mti6-proxy-keyless-get3c.mjs',
    provider: 'Open Targets target (keyless GraphQL)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 (get3-C) CONFIGURED_UNTESTED; dated Deploy Preview gateway probe owed. Server-fixed GraphQL only; not clinical advice; direct probe 2026-12-29 HTTP 200.'] }),
  F({ family: 'checklistbank', actions: ['checklistbank.datasets'], handler: 'mti6-proxy-keyless-get3c.mjs',
    provider: 'ChecklistBank datasets (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 (get3-C) CONFIGURED_UNTESTED; dated Deploy Preview gateway probe owed. Per-dataset licence null=UNKNOWN; direct probe 2026-12-29 HTTP 200.'] }),
  F({ family: 'librivox', actions: ['librivox.audiobooks'], handler: 'mti6-proxy-keyless-get3c.mjs',
    provider: 'LibriVox audiobooks metadata (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 (get3-C) CONFIGURED_UNTESTED; dated Deploy Preview gateway probe owed. Public-domain recordings, metadata only; direct probe 2026-12-29 HTTP 200.'] }),
  F({ family: 'poetrydb', actions: ['poetrydb.poem'], handler: 'mti6-proxy-keyless-get3c.mjs',
    provider: 'PoetryDB poem (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 (get3-C) CONFIGURED_UNTESTED; dated Deploy Preview gateway probe owed. Per-poem rights UNKNOWN, lines capped; direct probe 2026-12-29 HTTP 200.'] }),
  F({ family: 'jsonplaceholder', actions: ['jsonplaceholder.post'], handler: 'mti6-proxy-keyless-get3c.mjs',
    provider: 'JSONPlaceholder TEST ONLY fake post', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 (get3-C) CONFIGURED_UNTESTED; dated Deploy Preview gateway probe owed. TEST ONLY forever, never promoted/provider/STAR data; direct probe 2026-12-29 HTTP 200 fake.'] }),
  F({ family: 'trifecta', actions: ['trifecta.sentiment'], handler: 'mti6-proxy-research2928-markets.mjs',
    provider: 'Trifecta Signals sentiment (keyless, credit link)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 CONFIGURED_UNTESTED; DELAYED daily-close never LIVE, asOf always; dated preview probe owed.'] }),
  F({ family: 'bis', actions: ['bis.rates'], handler: 'mti6-proxy-research2928-markets.mjs',
    provider: 'BIS Data Portal WS_XRU/WS_EER (keyless official)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 CONFIGURED_UNTESTED; REFERENCE_DELAYED never LIVE, cite BIS; CSV headers probe-owed.'] }),
  F({ family: 'commodityorigins', actions: ['commodityorigins.index'], handler: 'mti6-proxy-research2928-markets.mjs',
    provider: 'Commodity Origins index (keyless, CC BY 4.0 derived)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 CONFIGURED_UNTESTED; monthly reference, per-source licence preserved or null; probe owed.'] }),
  F({ family: 'fxtrusts', actions: ['fxtrusts.headlines'], handler: 'mti6-proxy-research2928-markets.mjs',
    provider: 'FxTrusts market news (keyless headlines link-only)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 CONFIGURED_UNTESTED; headline/link only, sentiment is not price; probe owed.'] }),
  F({ family: 'austin', actions: ['austin.cameras'], handler: 'mti6-proxy-research2928-cameras.mjs',
    provider: 'City of Austin traffic cameras (keyless Socrata, public domain)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 CONFIGURED_UNTESTED; NEAR-LIVE stills metadata, attribution City of Austin; Hong Kong/Caltrans already wired as cameras.hongkong/cameras.california, not duplicated. Probe owed.'] }),
  F({ family: 'iceland', actions: ['iceland.webcams'], handler: 'mti6-proxy-research2928-cameras.mjs',
    provider: 'Iceland Vegagerdin road webcams (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 CONFIGURED_UNTESTED; NEAR-LIVE stills metadata only, licence CC BY secondary-reported CONFIRM before redistribution, Icelandic credit; probe owed.'] }),
  F({ family: 'carpathian', actions: ['carpathian.threats'], handler: 'mti6-proxy-research2928-security.mjs',
    provider: 'Carpathian threat feeds (keyless, CC BY 4.0)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 CONFIGURED_UNTESTED; alert-only never sole block; paths.csv layout probe-owed.'] }),
  F({ family: 'scamblocklist', actions: ['scamblocklist.check'], handler: 'mti6-proxy-research2928-security.mjs',
    provider: 'Scam Blocklist (keyless, MIT)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 CONFIGURED_UNTESTED; warn-tier, NOT_LISTED never means safe; probe owed.'] }),
  F({ family: 'shadowwhisperer', actions: ['shadowwhisperer.check'], handler: 'mti6-proxy-research2928-security.mjs',
    provider: 'ShadowWhisperer BlockLists Scam/Malware (keyless, Unlicense)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 CONFIGURED_UNTESTED; Scam/Malware categories only, alert-only; probe owed.'] }),
  F({ family: 'epss', actions: ['epss.score'], handler: 'mti6-proxy-research2928-security.mjs',
    provider: 'FIRST EPSS exploit probability (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 CONFIGURED_UNTESTED; probability is not exploited, pair with CISA KEV; probe owed.'] }),
  F({ family: 'osv', actions: ['osv.query'], handler: 'mti6-proxy-research2928-security.mjs',
    provider: 'OSV.dev package vulnerabilities (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 CONFIGURED_UNTESTED; clean result is NO_DATA not proof safe; probe owed.'] }),
  F({ family: 'hibp', actions: ['hibp.breaches', 'hibp.range'], handler: 'mti6-proxy-research2928-security.mjs',
    provider: 'Have I Been Pwned breaches + Pwned Passwords range (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2026-12-29 CONFIGURED_UNTESTED; range takes 5-char SHA-1 prefix only, never full password/hash; probe owed.'] }),
  F({ family: 'worldbank', actions: ['worldbank.indicator'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'World Bank (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01 CONFIGURED_UNTESTED; dated Deploy Preview probe owed; never LIVE.'] }),
  F({ family: 'unesco', actions: ['unesco.indicator'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'UNESCO UIS (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01 CONFIGURED_UNTESTED; dated Deploy Preview probe owed; never LIVE.'] }),
  F({ family: 'who', actions: ['who.indicator'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'WHO GHO (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01 CONFIGURED_UNTESTED; dated Deploy Preview probe owed; never LIVE.'] }),
  F({ family: 'cdc', actions: ['cdc.dataset'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'CDC Socrata allowlist-gated (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01 fail-closed empty server allowlist (rss.parse local); inert until allowlist named; never LIVE.'] }),
  F({ family: 'gdelt', actions: ['gdelt.articles'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'GDELT (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01 CONFIGURED_UNTESTED; dated Deploy Preview probe owed; never LIVE.'] }),
  F({ family: 'panoramax', actions: ['panoramax.search'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'Panoramax (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01 CONFIGURED_UNTESTED; dated Deploy Preview probe owed; never LIVE.'] }),
  F({ family: 'overture', actions: ['overture.catalog'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'Overture catalog (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01 CONFIGURED_UNTESTED; dated Deploy Preview probe owed; never LIVE.'] }),
  F({ family: 'copernicus', actions: ['copernicus.stac'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'Copernicus STAC (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01 CONFIGURED_UNTESTED; dated Deploy Preview probe owed; never LIVE.'] }),
  F({ family: 'wikivoyage', actions: ['wikivoyage.search'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'Wikivoyage (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01 CONFIGURED_UNTESTED; dated Deploy Preview probe owed; never LIVE.'] }),
  F({ family: 'celestrak', actions: ['celestrak.group'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'CelesTrak (keyless)', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01 CONFIGURED_UNTESTED; dated Deploy Preview probe owed; never LIVE.'] }),
  F({ family: 'dexscreener', actions: ['dexscreener.search'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'DexScreener QUOTE_ONLY', keyEnvNames: [], access: 'QUOTE_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01 CONFIGURED_UNTESTED; dated Deploy Preview probe owed; never LIVE.'] }),
  F({ family: 'geckoterminal', actions: ['geckoterminal.trending'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'GeckoTerminal QUOTE_ONLY', keyEnvNames: [], access: 'QUOTE_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01 CONFIGURED_UNTESTED; dated Deploy Preview probe owed; never LIVE.'] }),
  F({ family: 'rss', actions: ['rss.feed', 'rss.parse'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'RSS allowlist/local parse', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01 fail-closed empty server allowlist (rss.parse local); inert until allowlist named; never LIVE.'] }),
  F({ family: 'coinmarketcap', actions: ['coinmarketcap.keyless'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'CoinMarketCap Keyless QUOTE_ONLY licence UNKNOWN', keyEnvNames: [], access: 'QUOTE_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01; direct probe FAIL 429 2027-01-01 hard stop no retry; licence UNKNOWN personal/prototype never sole provider; not LIVE.'] }),
  F({ family: 'uogw', actions: ['uogw.weather'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'UOGW daily snapshot', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01 CONFIGURED_UNTESTED gateway; direct CONNECTION_TESTED 2027-01-01; gateway probe owed; never LIVE.'] }),
  F({ family: 'perilscore', actions: ['perilscore.hazard'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'PerilScore static', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01 CONFIGURED_UNTESTED gateway; direct CONNECTION_TESTED 2027-01-01; gateway probe owed; never LIVE.'] }),
  F({ family: 'sofia', actions: ['sofia.gtfs'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'Sofia GTFS surface', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01 CONFIGURED_UNTESTED gateway; direct CONNECTION_TESTED 2027-01-01; gateway probe owed; never LIVE.'] }),
  F({ family: 'orcapot', actions: ['orcapot.aibot'], handler: 'mti6-proxy-keyless20270101.mjs',
    provider: 'ORCAPOT alert-only', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-01 CONFIGURED_UNTESTED gateway; direct CONNECTION_TESTED 2027-01-01; gateway probe owed; never LIVE.'] }),
  F({ family: 'bart', actions: ['bart.gtfsRt'], handler: 'mti6-proxy-bart-mbta-gtfsrt.mjs',
    provider: 'BART GTFS-RT predicted-only', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-02 CONFIGURED_UNTESTED gateway; direct CONNECTION_TESTED 2027-01-02; predicted only canPaintObserved false permanently; gateway probe owed; never LIVE.'] }),
  F({ family: 'mbta', actions: ['mbta.gtfsRt'], handler: 'mti6-proxy-bart-mbta-gtfsrt.mjs',
    provider: 'MBTA GTFS-RT observed-candidate', keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Wired 2027-01-02 CONFIGURED_UNTESTED gateway; direct CONNECTION_TESTED 2027-01-02; paint blocked decode+join+probe; gateway probe owed; never LIVE.'] }),
  F({ family: 'universal', actions: ['universal.status', 'universal.route', 'universal.probe'],
    handler: 'mti6-proxy-universal.mjs', provider: 'MTI6 universal runtime (internal)',
    keyEnvNames: [], access: 'READ_ONLY', readOnly: true,
    extraSteps: ['Walks registry chains through existing gateway actions only; inference/session/write legs never auto-run; 429/QUOTA hard-stops that provider.'] }),
];

/* Probe/signup entries with NO gateway action family: named so
 * the gap is explicit, never papered over with an invented
 * action. Actions stay [] until a handler is actually wired. */
export interface GatewayCensusOrphan {
  id: string;
  provider: string;
  actions: [];
  keyEnvNames: string[];
  probeIds: string[];
  signupIds: string[];
  missingSteps: string[];
  liveClaim: false;
  execution: 'DISABLED';
}

const O = (o: Omit<GatewayCensusOrphan,
  'actions' | 'liveClaim' | 'execution'>): GatewayCensusOrphan =>
  ({ ...o, actions: [], liveClaim: false, execution: 'DISABLED' });

export const GATEWAY_CENSUS_ORPHANS: GatewayCensusOrphan[] = [
  O({ id: 'uphold', provider: 'Uphold', keyEnvNames: [],
    probeIds: ['uphold'], signupIds: [],
    missingSteps: ['No verified gateway action and no signup-queue entry; account/key state must be established before any handler or probe is designed.'] }),
  O({ id: 'tailscale', provider: 'Tailscale', keyEnvNames: [],
    probeIds: ['tailscale'], signupIds: ['tailscale'],
    missingSteps: ['No gateway action; device-mesh join needs Daniel approval tap, never a silent join.'] }),
  O({ id: 'socket', provider: 'Socket (Bungee)',
    keyEnvNames: ['MTI6_SOCKET_API_KEY'],
    probeIds: [], signupIds: ['socket'],
    missingSteps: ['Signup queue records REQUEST_ACCESS (affiliate approval); no gateway handler, probe definition, or env read exists in code. Quote observation only if ever wired.'] }),
  O({ id: 'newsapi', provider: 'NewsAPI.org', keyEnvNames: [],
    probeIds: [], signupIds: ['newsapi'],
    missingSteps: ['Signup queue records SKIP_NOT_FREE; do not sign up or wire on the free key.'] }),
  O({ id: 'dune', provider: 'Dune', keyEnvNames: [],
    probeIds: [], signupIds: ['dune'],
    missingSteps: ['Signup queue records SKIP_NOT_FREE; do not start the card trial.'] }),
  O({ id: 'wireless-free', provider: 'Free wireless seams (device capabilities)',
    keyEnvNames: [], probeIds: [], signupIds: ['wireless-free'],
    missingSteps: ['No gateway action; Wi-Fi/GPS/Bluetooth/NFC etc. are per-permission device capabilities, owner-explicit activation only.'] }),
];

/* ---------- derived probe/signup readiness + missing steps ---------- */

export type ProbeReadiness =
  | 'PROBE_DEFINED_KEY_STORED_NOT_CONNECTED'
  | 'PROBE_DEFINED_RECORDED_LIVE_NOT_REMEASURED'
  | 'PROBE_DEFINED_NOT_CONNECTED_OPEN'
  | 'NO_PROBE_DEFINITION';

export type SignupReadiness =
  | 'SIGNUP_QUEUE_ENTRY' | 'NO_SIGNUP_QUEUE_ENTRY'
  | 'NOT_APPLICABLE_KEYLESS_OR_INTERNAL';

const probeById = new Map(GATEWAY_PROBE_REGISTRY.map((p) => [p.id, p]));
const signupById = new Map(FREE_SIGNUP_QUEUE.map((s) => [s.id, s]));

export function probeReadiness(f: GatewayFamilyCensus): ProbeReadiness {
  const states = f.probeIds.map((id) => probeById.get(id)?.recordedState);
  if (states.includes('KEY_STORED_NOT_CONNECTED'))
    return 'PROBE_DEFINED_KEY_STORED_NOT_CONNECTED';
  if (states.includes('NOT_CONNECTED_OPEN'))
    return 'PROBE_DEFINED_NOT_CONNECTED_OPEN';
  if (states.includes('RECORDED_LIVE_NOT_REMEASURED'))
    return 'PROBE_DEFINED_RECORDED_LIVE_NOT_REMEASURED';
  return 'NO_PROBE_DEFINITION';
}

export function signupReadiness(f: GatewayFamilyCensus): SignupReadiness {
  if (f.signupIds.length) return 'SIGNUP_QUEUE_ENTRY';
  return f.keyEnvNames.length
    ? 'NO_SIGNUP_QUEUE_ENTRY'
    : 'NOT_APPLICABLE_KEYLESS_OR_INTERNAL';
}

/** Derived missing steps; [] only when probe + signup are both
 *  already recorded AND no family-specific step remains. A
 *  recorded state is never promoted here. */
export function missingSteps(f: GatewayFamilyCensus): string[] {
  const steps: string[] = [];
  const pr = probeReadiness(f);
  if (pr === 'NO_PROBE_DEFINITION')
    steps.push('Add a dated read-only probe definition to src/next-fn-gateway-probes.ts (none today), then run it only under separate authorization.');
  else if (pr === 'PROBE_DEFINED_KEY_STORED_NOT_CONNECTED')
    steps.push('Key stored per record is not connected: verify env NAME presence in Netlify, then a dated measured probe with matched shape before any CONNECTION_TESTED claim.');
  else if (pr === 'PROBE_DEFINED_NOT_CONNECTED_OPEN')
    steps.push('Open/not connected: finish signup or verification, place the key by env NAME in Netlify, then a dated measured probe.');
  else
    steps.push('Recorded live previously, not remeasured: a fresh dated measured probe is required before any current LIVE claim.');
  const sr = signupReadiness(f);
  if (sr === 'NO_SIGNUP_QUEUE_ENTRY')
    steps.push('No free-signup-queue entry: verify whether an account/key already exists (env NAME presence only) or add a queue entry before any signup.');
  else if (sr === 'SIGNUP_QUEUE_ENTRY')
    for (const id of f.signupIds) {
      const s = signupById.get(id);
      if (s) steps.push(`Signup queue: ${s.id} is ${s.action} and NOT_CONNECTED in the queue record; key placement + dated probe still required.`);
    }
  steps.push(...f.extraSteps);
  return steps;
}

export const GATEWAY_CENSUS_COUNTS = {
  families: GATEWAY_ACTION_CENSUS.length,
  actions: GATEWAY_ACTION_CENSUS.reduce((n, f) => n + f.actions.length, 0),
  keyedFamilies: GATEWAY_ACTION_CENSUS.filter((f) => f.keyEnvNames.length).length,
  keylessOrInternalFamilies:
    GATEWAY_ACTION_CENSUS.filter((f) => !f.keyEnvNames.length).length,
  readOnlyFamilies: GATEWAY_ACTION_CENSUS.filter((f) => f.readOnly).length,
  localWriteFamilies: GATEWAY_ACTION_CENSUS.filter((f) => f.localWrite).length,
  untieredFamilies:
    GATEWAY_ACTION_CENSUS.filter((f) => f.guardCoverage === 'UNTIERED_GAP').length,
  probeDefinedFamilies:
    GATEWAY_ACTION_CENSUS.filter((f) => f.probeIds.length).length,
  noProbeFamilies:
    GATEWAY_ACTION_CENSUS.filter((f) => !f.probeIds.length).length,
  signupQueuedFamilies:
    GATEWAY_ACTION_CENSUS.filter((f) => f.signupIds.length).length,
  orphans: GATEWAY_CENSUS_ORPHANS.length,
} as const;

/** Structural honesty checks; empty array means clean. This
 *  validator executes nothing and authorizes nothing. */
export function gatewayActionCensusProblems(
  census: GatewayFamilyCensus[] = GATEWAY_ACTION_CENSUS,
  orphans: GatewayCensusOrphan[] = GATEWAY_CENSUS_ORPHANS,
): string[] {
  const problems: string[] = [];
  const families = new Set<string>();
  const actions = new Set<string>();
  const probeUse = new Map<string, number>();
  const signupUse = new Map<string, number>();
  const envName = /^[A-Z][A-Z0-9_]+$/;
  for (const f of census) {
    if (families.has(f.family)) problems.push(`duplicate family: ${f.family}`);
    families.add(f.family);
    if (!f.actions.length) problems.push(`family with no actions: ${f.family}`);
    for (const a of f.actions) {
      if (actions.has(a)) problems.push(`duplicate action: ${a}`);
      actions.add(a);
      if (!a.startsWith(`${f.family}.`))
        problems.push(`action outside its family: ${a} in ${f.family}`);
    }
    for (const name of [...f.keyEnvNames, ...f.configEnvNames])
      if (!envName.test(name))
        problems.push(`env entry is not a bare NAME: ${f.family}`);
    if (f.execution !== 'DISABLED')
      problems.push(`execution not DISABLED: ${f.family}`);
    if (f.liveClaim !== false) problems.push(`live claim: ${f.family}`);
    for (const id of f.probeIds) {
      probeUse.set(id, (probeUse.get(id) ?? 0) + 1);
      const p = probeById.get(id);
      if (!p) problems.push(`unknown probe id: ${id}`);
      else if (!p.probeAction || !f.actions.includes(p.probeAction))
        problems.push(`probe action not in family: ${id} -> ${p.probeAction}`);
    }
    for (const id of f.signupIds) {
      signupUse.set(id, (signupUse.get(id) ?? 0) + 1);
      if (!signupById.has(id)) problems.push(`unknown signup id: ${id}`);
    }
  }
  for (const o of orphans) {
    if (o.actions.length) problems.push(`orphan with actions: ${o.id}`);
    if (o.execution !== 'DISABLED' || o.liveClaim !== false)
      problems.push(`orphan honesty: ${o.id}`);
    for (const id of o.probeIds) {
      probeUse.set(id, (probeUse.get(id) ?? 0) + 1);
      const p = probeById.get(id);
      if (!p) problems.push(`unknown orphan probe id: ${id}`);
      else if (p.probeAction !== null)
        problems.push(`orphan probe has an action: ${id}`);
    }
    for (const id of o.signupIds) {
      signupUse.set(id, (signupUse.get(id) ?? 0) + 1);
      if (!signupById.has(id)) problems.push(`unknown orphan signup id: ${id}`);
    }
  }
  // Every probe/signup record is accounted for exactly once.
  for (const p of GATEWAY_PROBE_REGISTRY)
    if (probeUse.get(p.id) !== 1)
      problems.push(`probe not accounted exactly once: ${p.id}`);
  for (const s of FREE_SIGNUP_QUEUE)
    if (signupUse.get(s.id) !== 1)
      problems.push(`signup not accounted exactly once: ${s.id}`);
  return problems;
}

/** Execution is disabled by design; the census validator
 *  authorizes no probe, signup, trade, or transaction. */
export function canExecuteGatewayActionCensus(
  entry?: GatewayFamilyCensus | GatewayCensusOrphan,
): false {
  void entry;
  return false;
}
