// MTI6 gateway guard — API gating (observe 2026-12-18; ratecap/
// enforce unclamped 2026-12-29, Daniel "do necessary API gating").
// Pure decision module: no env reads, no network, no secrets. The
// dispatcher resolves mode from MTI6_GATEWAY_AUTH_MODE via
// resolveGuardMode(): off|observe|ratecap|enforce are all honored,
// unset/invalid defaults to "observe", and MTI6_GATEWAY_GUARD=off
// is the kill switch. Default is deliberately NOT ratecap: the
// owner session is not reliably presented by the client today, so
// a default flip would cap Daniel himself at public per-IP limits
// (e.g. star.chat 20/day/IP, keyed tier 20/min aggregate). Flip
// with MTI6_GATEWAY_AUTH_MODE=ratecap in Netlify when ready.
//
// Owner-safe invariants (tested):
//  1. mode "off"/"observe" never denies.
//  2. mode "enforce" with no owner verifier configured NEVER denies
//     all traffic (that would lock Daniel out). It degrades to
//     "ratecap" and reports ENFORCE_UNAVAILABLE_RATECAP /
//     degraded:true so status stays truthful.
//  3. gateway.ping / appLock.status / appLock.verify are never
//     budget-blocked (appLock keeps its own failure throttle), so
//     Daniel can always reach the lock and diagnose.
//  4. A verified owner bypasses per-IP rate caps and may spend the
//     provider reserve, but never the provider hard budget.
//  5. Owner-tier actions require ownerVerified ONLY in enforce.
//     In ratecap they are budget/rate capped like everything else
//     but never auth-denied: ownerVerified is opportunistic today
//     (only when the client presents a session the Control Plane
//     verifies), so auth-denying owner tier in ratecap would lock
//     Daniel out of bots.tick / memory.* / paper.*. Handlers that
//     must fail closed regardless (browser.fetch, cesium.token,
//     coinbase.viewOnly, cloud-memory write proof) keep their own
//     checks in every mode.
//  6. Upstream 429 AND 402 (quota/payment) open a per-provider
//     circuit: hard stop, no retries, callers serve STALE/NO_DATA.
//     Respect Retry-After when supplied. A 402 circuit denies as
//     QUOTA/402, a 429 circuit as RATE_LIMITED/429.
// Honest limit: decide() is synchronous over per-warm-instance
// memory. The dispatcher best-effort persists a durable snapshot
// (provider day counters + circuits only; per-IP keys are NEVER
// persisted) to Netlify Blobs and merge-restores it on cold start,
// so caps survive restarts approximately — concurrent instances
// still diverge and last-writer wins. Best-effort, never label
// this a hard global cap in UI/status.

export const GUARD_MODES = ["off", "observe", "ratecap", "enforce"];

// Mode resolution (pure; dispatcher passes process.env). Kill
// switch MTI6_GATEWAY_GUARD=off wins over everything. A valid
// MTI6_GATEWAY_AUTH_MODE (off|observe|ratecap|enforce) is honored
// as-is; unset or invalid falls back to "observe" — a typo can
// never arm enforce, and the default never caps Daniel as public
// traffic (see header). "off" via either variable is preserved.
export function resolveGuardMode(env = {}) {
  const e = env && typeof env === "object" ? env : {};
  if (e.MTI6_GATEWAY_GUARD === "off") return "off";
  const m = typeof e.MTI6_GATEWAY_AUTH_MODE === "string"
    ? e.MTI6_GATEWAY_AUTH_MODE.trim().toLowerCase() : "";
  return GUARD_MODES.includes(m) ? m : "observe";
}

// Tier per action. Unknown actions: dispatcher allowlist rejects them
// before the guard matters; guard treats unknown as keyed-read.
export const ACTION_TIERS = {
  "gateway.ping": "always", "appLock.status": "always", "appLock.verify": "always",
  "gateway.status": "status",
  "browser.fetch": "owner", "bots.tick": "owner", "acquisition.refresh": "owner",
  "groq.chat": "inference", "star.chat": "inference", "assemblyai.transcribe": "inference",
  "mapbox.geocodeTemporary": "keyed", "nvidia.chat": "inference",
  "flash.status": "status", "session.policy": "status", "oracle.freshness": "status",
  "guardian.search": "keyed", "cesium.status": "status", "cesium.token": "owner",
  "edenai.models": "keyed", "ollama.models": "keyed", "huggingface.models": "keyed",
  "nyt.topStories": "keyed", "openchargemap.poi": "keyed", "nrel.stations": "keyed",
  "nps.parks": "keyed", "gnews.topHeadlines": "keyed", "fred.series": "keyed",
  "eia.prices": "keyed", "ridb.facilities": "keyed", "congress.bills": "keyed",
  "courtlistener.search": "keyed", "usda.counts": "keyed", "census.population": "keyed",
  "simli.faces": "keyed", "tavus.replicas": "keyed", "anam.avatars": "keyed",
  "elevenlabs.voices": "keyed", "deepgram.projects": "keyed", "cartesia.voices": "keyed",
  "nasa.apod": "keyed", "nws.forecast": "keyless", "openmeteo.current": "keyless",
  "usgs.quakes": "keyless", "defillama.chains": "keyless", "opensky.states": "keyless",
  "mta.gtfsRt": "keyless", "osrm.route": "keyless",
  "universal.status": "status", "universal.route": "keyed", "universal.probe": "keyed", "cameras.nsw": "keyed", "tomtom.flow": "keyed",
  // API lane B 2026-12-27 keyless database legs.
  "edgar.submissions": "keyless", "usaspending.awards": "keyless",
  "nyc.socrata": "keyless", "digitraffic.marine": "keyless",
  "crossref.work": "keyless", "arxiv.search": "keyless",
  "openalex.work": "keyless", "fred.csv": "keyless",
  // Next lane C 2026-12-27 keyless knowledge/nature legs.
  "nasa.eonet": "keyless", "gbif.occurrences": "keyless",
  "inaturalist.observations": "keyless", "openlibrary.search": "keyless",
  "archive.search": "keyless", "europepmc.search": "keyless",
  "pubmed.search": "keyless", "semanticscholar.search": "keyless",
  // Get lane B 2026-12-27 keyless legs.
  "commons.search": "keyless", "openverse.images": "keyless",
  "openfda.enforcement": "keyless", "loc.search": "keyless",
  "sunrise.times": "keyless", "usgs.volcanoes": "keyless",
  "swpc.kp": "keyless", "grants.search": "keyless",
  // Get2 lane B 2026-12-27 keyless legs.
  "dbpedia.lookup": "keyless", "musicbrainz.artists": "keyless",
  "openfoodfacts.product": "keyless", "bls.series": "keyless",
  "fcc.block": "keyless", "census.geocode": "keyless",
  "wikidata.search": "keyless", "tvmaze.shows": "keyless",
  // Get3 lane B 2026-12-27 keyless legs.
  "nager.holidays": "keyless", "openmeteo.airQuality": "keyless",
  "openmeteo.geocode": "keyless", "coinpaprika.ticker": "keyless",
  "pokeapi.pokemon": "keyless", "datamuse.words": "keyless",
  "jokeapi.joke": "keyless", "openlibrary.isbn": "keyless",
  // Get3-C 2026-12-29 keyless legs (jsonplaceholder TEST ONLY).
  "ecb.fxRate": "keyless", "boe.series": "keyless", "launchlibrary.upcoming": "keyless", "openf1.sessions": "keyless", "jolpica.results": "keyless", "worms.taxon": "keyless", "chembl.molecule": "keyless", "rcsb.entry": "keyless", "alphafold.prediction": "keyless", "opentargets.target": "keyless", "checklistbank.datasets": "keyless", "librivox.audiobooks": "keyless", "poetrydb.poem": "keyless", "jsonplaceholder.post": "keyless",
  // Research Dec28-29 keyless legs (owner Dec 29).
  "trifecta.sentiment": "keyless", "bis.rates": "keyless", "commodityorigins.index": "keyless", "fxtrusts.headlines": "keyless", "austin.cameras": "keyless", "iceland.webcams": "keyless", "carpathian.threats": "keyless", "scamblocklist.check": "keyless", "shadowwhisperer.check": "keyless", "epss.score": "keyless", "osv.query": "keyless", "hibp.breaches": "keyless", "hibp.range": "keyless", "cameras.singapore": "keyless", "cameras.calgary": "keyless", "cameras.livetrafficcam": "keyless", "cameras.quebec": "keyless", "cameras.taiwan": "keyless", "cameras.medellin": "keyless", "cameras.ottawa": "keyless", "cameras.norway": "keyless",
  // Research Dec30 keyless legs (owner Dec 30).
  "allratestoday.ecb": "keyless", "pocketworld.earth": "keyless", "envstreams.licensed": "keyless", "dryscout.flood": "keyless", "alterlab.headlines": "keyless", "phishfeed.check": "keyless",
  "worldbank.indicator": "keyless", "unesco.indicator": "keyless", "who.indicator": "keyless", "cdc.dataset": "keyless", "gdelt.articles": "keyless", "panoramax.search": "keyless", "overture.catalog": "keyless", "copernicus.stac": "keyless", "digitraffic.trains": "keyless", "wikivoyage.search": "keyless", "celestrak.group": "keyless", "dexscreener.search": "quote", "geckoterminal.trending": "quote", "rss.feed": "keyless", "rss.parse": "keyless", "coinmarketcap.keyless": "quote", "uogw.weather": "keyless", "perilscore.hazard": "keyless", "sofia.gtfs": "keyless", "orcapot.aibot": "keyless", "bart.gtfsRt": "keyless", "mbta.gtfsRt": "keyless",
  "paper.arenaStatus": "status", "paper.arenaStart": "owner", "paper.arenaTick": "owner",
  "memory.status": "status", "memory.load": "owner",
  "memory.save": "owner", "memory.clear": "owner",
  "lifi.quote": "quote", "relay.quote": "quote", "solana.jupiterQuote": "quote",
  "alphavantage.quote": "keyed", "finnhub.quote": "keyed", "finnhub.wsSnapshot": "keyed", "openweather.current": "keyed",
  "cmc.keyInfo": "keyed", "cmc.quotesLatest": "keyed", "cmc.listingsLatest": "keyed",
  "cmc.globalMetrics": "keyed", "crypto.simplePrice": "keyed", "crypto.coinMarkets": "keyed",
  "crypto.coin": "keyed", "crypto.marketChart": "keyed", "crypto.search": "keyed",
  "market.prices": "keyed", "geo.geocode": "keyed", "dexpaprika.token": "keyed",
  "openaq.locations": "keyed",
  "coinbase.viewOnly": "owner", // account data: owner-only (handler also fail-closes)
  "lifi.earnVaults": "keyed", "serpapi.search": "keyed", "nasa.firmsArea": "keyed",
  "transit.stopsNear": "keyed", "transit.departures": "keyed",
  "streams.twitch": "keyed", "cameras.windy": "keyed", "osm.geocode": "keyed",
  "osm.reverse": "keyed", "github.repoIntel": "keyed",
  "onchain.nativeBalance": "keyed", "solana.balance": "keyed",
  "solana.tokenAccounts": "keyed", "solana.networkStatus": "keyed",
  "rpc.federation": "keyed", "sovereign.prices": "keyed", "sovereign.route": "keyed",
  "sovereign.health": "keyless", "sovereign.permissions": "keyless",
  "sovereign.cache": "keyless", "acquisition.priority": "keyless",
  "acquisition.vault": "keyless", "acquisition.harvesters": "keyless",
  "acquisition.archive": "keyless", "acquisition.policy": "keyless",
  "acquisition.cache": "keyless", "bots.serverStatus": "keyless",
  "bots.serverRuns": "keyless", "star.providers": "keyless",
  "arrowspace.search": "keyless", "fx.rates": "keyless",
  "flights.nearby": "keyless", "disasters.gdacs": "keyless",
  "cameras.nyc": "keyless", "cameras.california": "keyless",
  "cameras.maryland": "keyless", "cameras.louisiana": "keyless",
  "cameras.utah": "keyless", "dns.lookup": "keyless",
  "cameras.seattle": "keyless", "cameras.kingcounty": "keyless",
  "cameras.finland": "keyless", "cameras.hongkong": "keyless",
  "cameras.spain": "keyless", "cameras.drivebc": "keyless",
  "cameras.ashcam": "keyless",
};
// Everything else allowlisted (flights/cameras/fx/dns/disasters) = keyless.

// Provider budget: internal cap BELOW provider allowance; reserve is
// owner-only headroom. providerCap null = UNMEASURED, internal cap is
// a chosen guardrail, never presented as the provider's limit.
export const PROVIDER_BUDGETS = {
  alphavantage: { perDay: 20, reservePerDay: 5, perIpPerDay: 5, perMinute: 2, providerCap: "25/day" },
  groq:         { perDay: 100, reservePerDay: 20, perIpPerDay: 20, perMinute: 5, providerCap: null },
  star:         { perDay: 100, reservePerDay: 20, perIpPerDay: 20, perMinute: 5, providerCap: null },
  coinmarketcap:{ perDay: 300, reservePerDay: 50, perIpPerDay: 30, perMinute: 10, providerCap: "15000 credits/mo" },
  coingecko:    { perDay: 200, reservePerDay: 40, perIpPerDay: 40, perMinute: 20, providerCap: "10000 credits/mo, ruled internal 8000/mo" },
  finnhub:      { perDay: 200, reservePerDay: 40, perIpPerDay: 40, perMinute: 10, providerCap: null },
  finnhubWsRelay: { perDay: 10000, reservePerDay: 0, perIpPerDay: 5000, perMinute: 30, providerCap: null },
  openweather:  { perDay: 200, reservePerDay: 40, perIpPerDay: 40, perMinute: 10, providerCap: null },
  dexpaprika:   { perDay: 500, reservePerDay: 50, perIpPerDay: 60, perMinute: 20, providerCap: "100k/30d, 30/min" },
  openaq:       { perDay: 500, reservePerDay: 50, perIpPerDay: 60, perMinute: 30, providerCap: "60/min, 2000/hr" },
  serpapi:      { perDay: 0, reservePerDay: 0, perIpPerDay: 0, perMinute: 0, providerCap: "250/mo — PARKED, budget 0 until Daniel ruling" },
  lifi:         { perDay: 100, reservePerDay: 20, perIpPerDay: 20, perMinute: 10, providerCap: null },
  relay:        { perDay: 100, reservePerDay: 20, perIpPerDay: 20, perMinute: 10, providerCap: null },
  jupiter:      { perDay: 300, reservePerDay: 50, perIpPerDay: 40, perMinute: 20, providerCap: "keyless 0.5 RPS" },
  geo:          { perDay: 300, reservePerDay: 50, perIpPerDay: 40, perMinute: 10, providerCap: null },
  osm:          { perDay: 1000, reservePerDay: 100, perIpPerDay: 60, perMinute: 30, providerCap: "1 req/s app-wide policy" },
  transitland:  { perDay: 500, reservePerDay: 50, perIpPerDay: 60, perMinute: 20, providerCap: null },
  nasaFirms:    { perDay: 200, reservePerDay: 40, perIpPerDay: 40, perMinute: 10, providerCap: null },
  twitch:       { perDay: 300, reservePerDay: 50, perIpPerDay: 40, perMinute: 10, providerCap: null },
  windy:        { perDay: 300, reservePerDay: 50, perIpPerDay: 40, perMinute: 10, providerCap: null },
  github:       { perDay: 300, reservePerDay: 50, perIpPerDay: 40, perMinute: 10, providerCap: null },
  onchain:      { perDay: 500, reservePerDay: 50, perIpPerDay: 60, perMinute: 20, providerCap: null },
  coinbase:     { perDay: 50, reservePerDay: 10, perIpPerDay: 10, perMinute: 5, providerCap: null },
  solana:       { perDay: 500, reservePerDay: 50, perIpPerDay: 60, perMinute: 20, providerCap: null },
  // Slice A (lane11/12): internal guardrails only; provider caps
  // UNMEASURED/trial until a dated live call proves them.
  guardian:     { perDay: 200, reservePerDay: 40, perIpPerDay: 40, perMinute: 10, providerCap: null },
  assemblyai:   { perDay: 16, reservePerDay: 4, perIpPerDay: 5, perMinute: 2, providerCap: null },
  mapbox:       { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 10, providerCap: null },
  nvidia:       { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 5, providerCap: null },
  edenai:       { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 5, providerCap: null },
  ollama:       { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 5, providerCap: null },
  huggingface:  { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 5, providerCap: null },
  nyt:          { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  openchargemap:{ perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  nrel:         { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  nps:          { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  gnews:        { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 2, providerCap: "~100/day free (paste-box record)" },
  fred:         { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  // Lane A 2026-12-26 burn-budget gaps. Internal guardrails only
  // (providerCap null = UNMEASURED). In observe (the default)
  // these budgets meter attempted/would-deny and deny nothing;
  // in ratecap/enforce (MTI6_GATEWAY_AUTH_MODE, unclamped
  // 2026-12-29) they deny. Multi-leg actions count ONCE per
  // gateway call, not per internal upstream leg.
  eia:          { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  ridb:         { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  congress:     { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  courtlistener:{ perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  usda:         { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  census:       { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  // sovereign.prices: one call can burn CoinGecko+CMC+keyless
  // lanes; counted once here, lanes not separately metered.
  sovereign:    { perDay: 100, reservePerDay: 20, perIpPerDay: 20, perMinute: 5, providerCap: null },
  // rpc.federation: one call probes many public endpoints
  // (cached/inflight-shared); low per-minute on purpose.
  rpcFederation:{ perDay: 50, reservePerDay: 10, perIpPerDay: 10, perMinute: 2, providerCap: null },
  // bots.tick: one tick burns research fetches + Blobs writes.
  botsTick:     { perDay: 100, reservePerDay: 20, perIpPerDay: 10, perMinute: 2, providerCap: null },
  // paper.arenaStart: store load/create only, NO CoinGecko fetch
  // (arenaTick carries the coingecko budget); own bucket so a
  // CoinGecko circuit can never block starting the board.
  simli:        { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 5, providerCap: null },
  tavus:        { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 5, providerCap: null },
  anam:         { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 5, providerCap: null },
  elevenlabs:   { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 5, providerCap: null },
  deepgram:     { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 5, providerCap: null },
  cartesia:     { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 5, providerCap: null },
  nasaApod:     { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  transportNsw: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  tomtom:       { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  // Lane C keyless camera catalogues: internal guardrails only,
  // provider caps UNMEASURED; Spain/DriveBC catalogues are MBs.
  seattleSdot:  { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  kingCounty:   { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  finlandDigitraffic: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  hongKongTd:   { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  spainDgt:     { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 2, providerCap: null },
  driveBc:      { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 2, providerCap: null },
  usgsAshcam:   { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 2, providerCap: null },
  paperArena:   { perDay: 50, reservePerDay: 10, perIpPerDay: 10, perMinute: 2, providerCap: null },
  // API lane B keyless DB: internal guardrails only, far below
  // provider fair-access (SEC <=10 req/s; arXiv asks <=1/3s;
  // Socrata anonymous shared pool). providerCap null=UNMEASURED
  // except SEC fair-access rule. Observe mode denies nothing.
  secEdgar:     { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: "SEC fair access <=10 req/s" },
  usaspending:  { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  nycSocrata:   { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  digitraffic:  { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  crossref:     { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  arxiv:        { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 2, providerCap: null },
  openalex:     { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  fredCsv:      { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  // Next lane C keyless knowledge/nature: internal guardrails
  // far below provider guidance (iNaturalist ~1/s + ~10k/day;
  // PubMed keyless <=3/s; Semantic Scholar shared pool).
  nasaEonet:    { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  gbif:         { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  inaturalist:  { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: "~1 req/s, ~10k/day guidance" },
  openLibrary:  { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  internetArchive: { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  europePmc:    { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  pubmed:       { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: "keyless <=3 req/s" },
  semanticScholar: { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 2, providerCap: "unauthenticated shared pool" },
  // Get lane B keyless: internal guardrails far below provider
  // guidance (Openverse anon 20/min+200/day headers; openFDA
  // no-key 240/min+1000/day/IP; LOC JSON 20/min).
  wikimediaCommons: { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  openverse:    { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: "anonymous 20/min, 200/day (headers)" },
  openfda:      { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: "no-key 240/min, 1000/day/IP" },
  libraryOfCongress: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: "JSON API 20/min" },
  sunriseSunset: { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  usgsVolcanoes: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  noaaSwpc:     { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  grantsGov:    { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  // Get2 lane B keyless: internal guardrails far below provider
  // guidance (MusicBrainz 1/sec; Open Food Facts product reads
  // 15/min/IP; BLS unregistered 25/day; TVmaze 20/10s/IP).
  dbpedia:      { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  musicbrainz:  { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 2, providerCap: "1 call/sec, meaningful User-Agent" },
  openFoodFacts:{ perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: "product reads 15/min/IP" },
  blsPublic:    { perDay: 10, reservePerDay: 0, perIpPerDay: 3, perMinute: 1, providerCap: "unregistered 25 queries/day" },
  fccGeo:       { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  censusGeocoder:{ perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  wikidata:     { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  tvmaze:       { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: "at least 20 calls/10s/IP" },
  // Get3 lane B keyless: far below guidance (CoinPaprika free
  // 20k/month/IP + 10/s; Datamuse 100k/day; JokeAPI 120/min;
  // Open-Meteo free 10k/day; Open Library ~1-3/s).
  nagerDate:    { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  openMeteo:    { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: "free non-commercial 10k/day" },
  coinPaprika:  { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: "free 20,000/month/IP, 10/s" },
  pokeApi:      { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: "fair-use cache policy" },
  datamuse:     { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: "100,000/day guidance" },
  jokeApi:      { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: "120 requests/min" },
  // API gating 2026-12-29: universal route/probe fan out into
  // inner gateway legs (each inner leg is guard-counted again
  // under its own provider). The outer budget caps fan-out
  // itself; probe is a dated walk, so it is tighter than route.
  universalRoute:{ perDay: 200, reservePerDay: 20, perIpPerDay: 40, perMinute: 10, providerCap: null },
  universalProbe:{ perDay: 50, reservePerDay: 10, perIpPerDay: 10, perMinute: 2, providerCap: null },
  // API gating 2026-12-29: keyless burn actions that previously
  // had NO provider budget/circuit (tier IP cap only). Internal
  // guardrails only, providerCap null = UNMEASURED except where
  // the handler itself records fair-use terms. Multi-fetch
  // actions (nws 2 calls, louisiana 2, utah 2-step) count once
  // per gateway call, not per upstream leg.
  adsbLol:      { perDay: 500, reservePerDay: 0, perIpPerDay: 100, perMinute: 20, providerCap: null },
  nycDot:       { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  gdacs:        { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  caltrans:     { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  marylandChart:{ perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  louisiana511: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  udot:         { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  frankfurter:  { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  cloudflareDoh:{ perDay: 500, reservePerDay: 0, perIpPerDay: 100, perMinute: 20, providerCap: null },
  noaaNws:      { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  usgsQuakes:   { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  defillama:    { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  opensky:      { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  mtaGtfsRt:    { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 5, providerCap: null },
  osrm:         { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: "public demo routing server, fair use" },
  // arrowspace.search: offline index compute (no upstream call;
  // NOT_CONFIGURED until the artifact loads) — budgeted so a
  // loaded index cannot be hammered for free compute.
  arrowspace:   { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  // sovereign.route: local route-plan only (no upstream burn),
  // own bucket so it can never eat the sovereign.prices budget.
  sovereignRoute:{ perDay: 500, reservePerDay: 0, perIpPerDay: 100, perMinute: 20, providerCap: null },
  // Get3-C 2026-12-29 keyless: internal guardrails, providerCap
  // null = UNMEASURED (launchlibrary unauth pool known tight).
  ecb: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  bankOfEngland: { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 2, providerCap: null },
  launchLibrary: { perDay: 20, reservePerDay: 0, perIpPerDay: 5, perMinute: 1, providerCap: null },
  openF1: { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 2, providerCap: null },
  jolpica: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  worms: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  chembl: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  rcsbPdb: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  alphafold: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  openTargets: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  checklistBank: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  librivox: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  poetryDb: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  jsonPlaceholderTest: { perDay: 20, reservePerDay: 0, perIpPerDay: 5, perMinute: 2, providerCap: null },
  // Research Dec28-29 keyless: internal guardrails far below
  // provider guidance; whole-list security reads lowest.
  trifectaSignals:{ perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  bisData:      { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 2, providerCap: null },
  commodityOrigins:{ perDay: 24, reservePerDay: 0, perIpPerDay: 6, perMinute: 1, providerCap: null },
  fxTrusts:     { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: "30/min 500/day reported" },
  austinOpenData:{ perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  vegagerdin:   { perDay: 24, reservePerDay: 0, perIpPerDay: 6, perMinute: 1, providerCap: null },
  carpathian:   { perDay: 24, reservePerDay: 0, perIpPerDay: 6, perMinute: 1, providerCap: null },
  scamBlocklist:{ perDay: 24, reservePerDay: 0, perIpPerDay: 6, perMinute: 1, providerCap: null },
  shadowWhisperer:{ perDay: 24, reservePerDay: 0, perIpPerDay: 6, perMinute: 1, providerCap: null },
  firstEpss:    { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  osvDev:       { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  hibp:         { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  dataGovSg:    { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  openCalgary:  { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  liveTrafficCam:{ perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 2, providerCap: null },
  quebec511:    { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 2, providerCap: null },
  taiwanMotc:   { perDay: 24, reservePerDay: 0, perIpPerDay: 6, perMinute: 1, providerCap: null },
  datosGovCo:   { perDay: 24, reservePerDay: 0, perIpPerDay: 6, perMinute: 1, providerCap: null },
  ottawaOpenData:{ perDay: 24, reservePerDay: 0, perIpPerDay: 6, perMinute: 1, providerCap: null },
  statensVegvesen:{ perDay: 24, reservePerDay: 0, perIpPerDay: 6, perMinute: 1, providerCap: null },
  allRatesToday:{ perDay: 24, reservePerDay: 0, perIpPerDay: 6, perMinute: 1, providerCap: "1/min/IP upstream; cache 1h+" },
  pocketWorld:  { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: "300/60s/IP upstream" },
  envStreams:   { perDay: 24, reservePerDay: 0, perIpPerDay: 6, perMinute: 1, providerCap: null },
  dryScout:     { perDay: 24, reservePerDay: 0, perIpPerDay: 6, perMinute: 1, providerCap: null },
  alterLab:     { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 2, providerCap: "60/hr/IP upstream" },
  phishFeed:    { perDay: 24, reservePerDay: 0, perIpPerDay: 6, perMinute: 1, providerCap: null },
  worldBank: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  unescoUis: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  whoGho: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  cdcSocrata: { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 3, providerCap: null },
  gdelt: { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 3, providerCap: null },
  panoramax: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  overtureMaps: { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 2, providerCap: null },
  copernicusStac: { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 3, providerCap: null },
  wikivoyage: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  celestrak: { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 2, providerCap: null },
  dexScreener: { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 10, providerCap: null },
  geckoTerminal: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 5, providerCap: null },
  rssFeed: { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 3, providerCap: null },
  cmcKeyless: { perDay: 50, reservePerDay: 0, perIpPerDay: 10, perMinute: 2, providerCap: null },
  uogw: { perDay: 20, reservePerDay: 0, perIpPerDay: 5, perMinute: 1, providerCap: null },
  perilScore: { perDay: 100, reservePerDay: 0, perIpPerDay: 20, perMinute: 3, providerCap: null },
  sofiaGtfs: { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 2, providerCap: null },
  bartGtfsRt: { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 2, providerCap: null },
  mbtaGtfsRt: { perDay: 200, reservePerDay: 0, perIpPerDay: 40, perMinute: 2, providerCap: null },
  orcapot: { perDay: 20, reservePerDay: 0, perIpPerDay: 5, perMinute: 1, providerCap: null },
};

export const ACTION_PROVIDER = {
  "alphavantage.quote": "alphavantage", "groq.chat": "groq", "star.chat": "star",
  "cmc.keyInfo": "coinmarketcap", "cmc.quotesLatest": "coinmarketcap",
  "cmc.listingsLatest": "coinmarketcap", "cmc.globalMetrics": "coinmarketcap",
  "crypto.simplePrice": "coingecko", "paper.arenaTick": "coingecko", "crypto.coinMarkets": "coingecko",
  "crypto.coin": "coingecko", "crypto.marketChart": "coingecko",
  "crypto.search": "coingecko", "market.prices": "coingecko",
  "finnhub.quote": "finnhub", "finnhub.wsSnapshot": "finnhubWsRelay", "openweather.current": "openweather",
  "dexpaprika.token": "dexpaprika", "openaq.locations": "openaq", "coinbase.viewOnly": "coinbase",
  "serpapi.search": "serpapi", "lifi.quote": "lifi", "lifi.earnVaults": "lifi", "relay.quote": "relay",
  "solana.jupiterQuote": "jupiter", "geo.geocode": "geo",
  "osm.geocode": "osm", "osm.reverse": "osm",
  "transit.stopsNear": "transitland", "transit.departures": "transitland",
  "nasa.firmsArea": "nasaFirms", "streams.twitch": "twitch",
  "cameras.windy": "windy", "github.repoIntel": "github",
  "onchain.nativeBalance": "onchain", "solana.balance": "solana",
  "solana.tokenAccounts": "solana", "solana.networkStatus": "solana",
  "guardian.search": "guardian",
  "edenai.models": "edenai", "ollama.models": "ollama", "huggingface.models": "huggingface",
  "nyt.topStories": "nyt", "openchargemap.poi": "openchargemap", "nrel.stations": "nrel",
  "nps.parks": "nps", "gnews.topHeadlines": "gnews", "fred.series": "fred",
  "eia.prices": "eia", "ridb.facilities": "ridb", "congress.bills": "congress",
  "courtlistener.search": "courtlistener", "usda.counts": "usda", "census.population": "census",
  "assemblyai.transcribe": "assemblyai", "mapbox.geocodeTemporary": "mapbox",
  "nvidia.chat": "nvidia",
  // Lane A 2026-12-26: burn actions previously providerless
  // (no budget, no 429 circuit). Observe-only metering today.
  "sovereign.prices": "sovereign", "rpc.federation": "rpcFederation",
  "bots.tick": "botsTick", "paper.arenaStart": "paperArena",
  "simli.faces": "simli", "tavus.replicas": "tavus", "anam.avatars": "anam",
  "elevenlabs.voices": "elevenlabs", "deepgram.projects": "deepgram",
  "cartesia.voices": "cartesia", "nasa.apod": "nasaApod", "cameras.nsw": "transportNsw", "tomtom.flow": "tomtom",
  "edgar.submissions": "secEdgar", "usaspending.awards": "usaspending",
  "nyc.socrata": "nycSocrata", "digitraffic.marine": "digitraffic",
  "crossref.work": "crossref", "arxiv.search": "arxiv",
  "openalex.work": "openalex", "fred.csv": "fredCsv",
  "cameras.seattle": "seattleSdot", "cameras.kingcounty": "kingCounty",
  "cameras.finland": "finlandDigitraffic", "cameras.hongkong": "hongKongTd",
  "cameras.spain": "spainDgt", "cameras.drivebc": "driveBc",
  "cameras.ashcam": "usgsAshcam",
  "nasa.eonet": "nasaEonet", "gbif.occurrences": "gbif",
  "inaturalist.observations": "inaturalist",
  "openlibrary.search": "openLibrary", "archive.search": "internetArchive",
  "europepmc.search": "europePmc", "pubmed.search": "pubmed",
  "semanticscholar.search": "semanticScholar",
  "commons.search": "wikimediaCommons", "openverse.images": "openverse",
  "openfda.enforcement": "openfda", "loc.search": "libraryOfCongress",
  "sunrise.times": "sunriseSunset", "usgs.volcanoes": "usgsVolcanoes",
  "swpc.kp": "noaaSwpc", "grants.search": "grantsGov",
  "dbpedia.lookup": "dbpedia", "musicbrainz.artists": "musicbrainz",
  "openfoodfacts.product": "openFoodFacts", "bls.series": "blsPublic",
  "fcc.block": "fccGeo", "census.geocode": "censusGeocoder",
  "wikidata.search": "wikidata", "tvmaze.shows": "tvmaze",
  "nager.holidays": "nagerDate", "openmeteo.airQuality": "openMeteo",
  "openmeteo.geocode": "openMeteo", "coinpaprika.ticker": "coinPaprika",
  "pokeapi.pokemon": "pokeApi", "datamuse.words": "datamuse",
  "jokeapi.joke": "jokeApi", "openlibrary.isbn": "openLibrary",
  // API gating 2026-12-29: universal fan-out + formerly
  // providerless keyless burn actions. openmeteo.current shares
  // the existing openMeteo bucket with airQuality/geocode (same
  // upstream). cameras.nyc is BLOCKED_AGREEMENT (refuses before
  // any fetch today); its budget arms if/when the agreement
  // signs. Local-only actions (star.providers, sovereign.*
  // status reads, acquisition.*, bots.server*, memory.status,
  // flash/session/oracle/paper status, cesium.status) stay
  // providerless on purpose: tier IP caps still gate them in
  // ratecap/enforce, and there is no upstream burn to circuit.
  "universal.route": "universalRoute", "universal.probe": "universalProbe",
  "flights.nearby": "adsbLol", "cameras.nyc": "nycDot",
  "disasters.gdacs": "gdacs", "cameras.california": "caltrans",
  "cameras.maryland": "marylandChart", "cameras.louisiana": "louisiana511",
  "cameras.utah": "udot", "fx.rates": "frankfurter",
  "dns.lookup": "cloudflareDoh", "nws.forecast": "noaaNws",
  "openmeteo.current": "openMeteo", "usgs.quakes": "usgsQuakes",
  "defillama.chains": "defillama", "opensky.states": "opensky",
  "mta.gtfsRt": "mtaGtfsRt", "osrm.route": "osrm",
  "arrowspace.search": "arrowspace", "sovereign.route": "sovereignRoute",
  "ecb.fxRate": "ecb", "boe.series": "bankOfEngland", "launchlibrary.upcoming": "launchLibrary", "openf1.sessions": "openF1", "jolpica.results": "jolpica", "worms.taxon": "worms", "chembl.molecule": "chembl", "rcsb.entry": "rcsbPdb", "alphafold.prediction": "alphafold", "opentargets.target": "openTargets", "checklistbank.datasets": "checklistBank", "librivox.audiobooks": "librivox", "poetrydb.poem": "poetryDb", "jsonplaceholder.post": "jsonPlaceholderTest",
  "trifecta.sentiment": "trifectaSignals", "bis.rates": "bisData", "commodityorigins.index": "commodityOrigins", "fxtrusts.headlines": "fxTrusts", "austin.cameras": "austinOpenData", "iceland.webcams": "vegagerdin", "carpathian.threats": "carpathian", "scamblocklist.check": "scamBlocklist", "shadowwhisperer.check": "shadowWhisperer", "epss.score": "firstEpss", "osv.query": "osvDev", "hibp.breaches": "hibp", "hibp.range": "hibp", "cameras.singapore": "dataGovSg", "cameras.calgary": "openCalgary", "cameras.livetrafficcam": "liveTrafficCam", "cameras.quebec": "quebec511", "cameras.taiwan": "taiwanMotc", "cameras.medellin": "datosGovCo", "cameras.ottawa": "ottawaOpenData", "cameras.norway": "statensVegvesen",
  "allratestoday.ecb": "allRatesToday", "pocketworld.earth": "pocketWorld", "envstreams.licensed": "envStreams", "dryscout.flood": "dryScout", "alterlab.headlines": "alterLab", "phishfeed.check": "phishFeed",
  "worldbank.indicator": "worldBank", "unesco.indicator": "unescoUis", "who.indicator": "whoGho", "cdc.dataset": "cdcSocrata", "gdelt.articles": "gdelt", "panoramax.search": "panoramax", "overture.catalog": "overtureMaps", "copernicus.stac": "copernicusStac", "digitraffic.trains": "digitraffic", "wikivoyage.search": "wikivoyage", "celestrak.group": "celestrak", "dexscreener.search": "dexScreener", "geckoterminal.trending": "geckoTerminal", "rss.feed": "rssFeed", "coinmarketcap.keyless": "cmcKeyless", "uogw.weather": "uogw", "perilscore.hazard": "perilScore", "sofia.gtfs": "sofiaGtfs", "orcapot.aibot": "orcapot", "bart.gtfsRt": "bartGtfsRt", "mbta.gtfsRt": "mbtaGtfsRt", // rss.parse providerless local
  // cesium.status / flash.status / session.policy: status tier,
  // provider null on purpose (no upstream burn; explicit tier stops a future
  // enforce flip from treating them as keyed burn actions).
};

const TIER_PER_IP_PER_MINUTE = { status: 10, keyless: 60, keyed: 20, quote: 10, inference: 5, owner: 30 };
export const ALERT_THRESHOLDS = [0.5, 0.75, 0.9, 1.0];

// Durable-snapshot key discipline: only provider day counters
// (prov:/attempted:/woulddeny:) and alert markers may leave the
// instance. Per-IP keys (ip:/provip:/provmin:) contain the hashed
// client IP and are NEVER persisted — per-IP caps stay
// per-instance by design.
const DURABLE_COUNT_PREFIXES = ["prov:", "attempted:", "woulddeny:"];
const isDurableCountKey = (k) => typeof k === "string" && k.length <= 128 &&
  DURABLE_COUNT_PREFIXES.some((p) => k.startsWith(p));

export function createMemoryStore() {
  const counts = new Map(); const circuits = new Map(); const alerted = new Set();
  const store = {
    incr(key) { const v = (counts.get(key) || 0) + 1; counts.set(key, v); return v; },
    get(key) { return counts.get(key) || 0; },
    openCircuit(provider, untilMs, cause = 429) {
      // Never shorten an existing longer circuit (lane12 V4);
      // the longer circuit's cause (429 vs 402) is the one kept.
      const cur = circuits.get(provider);
      if (!cur || cur.until < untilMs)
        circuits.set(provider, { until: untilMs, cause: cause === 402 ? 402 : 429 });
    },
    circuitUntil(provider) { return circuits.get(provider)?.until || 0; },
    circuitCause(provider) { return circuits.get(provider)?.cause || null; },
    markAlerted(key) { if (alerted.has(key)) return false; alerted.add(key); return true; },
    // Snapshot for best-effort durable persistence (dispatcher
    // writes this to Netlify Blobs, throttled). durableOnly
    // filters to keys safe to persist (see above).
    snapshot({ durableOnly = true, now = Date.now() } = {}) {
      const out = { v: 1, savedAt: new Date(now).toISOString(),
        counts: {}, circuits: {}, alerted: [] };
      for (const [k, v] of counts)
        if (!durableOnly || isDurableCountKey(k)) out.counts[k] = v;
      for (const [p, c] of circuits) out.circuits[p] = { until: c.until, cause: c.cause };
      for (const k of alerted)
        if (!durableOnly || (typeof k === "string" && k.startsWith("alert:") && k.length <= 128))
          out.alerted.push(k);
      return out;
    },
    // Merge-restore a snapshot: counters and circuits only ever
    // move UP (max), so a stale/rolled-back snapshot can never
    // reset a budget or close a circuit. Malformed entries are
    // dropped, unknown providers ignored, per-IP keys refused
    // even if a snapshot somehow contains them.
    restore(snap, now = Date.now()) {
      const result = { restored: false, counts: 0, circuits: 0, alerted: 0 };
      if (!snap || typeof snap !== "object" || Array.isArray(snap) || snap.v !== 1)
        return result;
      const at = Number.isFinite(now) ? now : Date.now();
      if (snap.counts && typeof snap.counts === "object" && !Array.isArray(snap.counts)) {
        for (const [k, v] of Object.entries(snap.counts)) {
          if (!isDurableCountKey(k)) continue;
          if (!Number.isFinite(v) || v < 0 || v > 10000000) continue;
          if (v > (counts.get(k) || 0)) { counts.set(k, Math.floor(v)); result.counts++; }
        }
      }
      if (snap.circuits && typeof snap.circuits === "object" && !Array.isArray(snap.circuits)) {
        for (const [p, c] of Object.entries(snap.circuits)) {
          if (!Object.prototype.hasOwnProperty.call(PROVIDER_BUDGETS, p)) continue;
          const until = c && typeof c === "object" ? c.until : c;
          if (!Number.isFinite(until) || until <= at || until > at + 7 * 86400000) continue;
          store.openCircuit(p, until, c && c.cause === 402 ? 402 : 429);
          result.circuits++;
        }
      }
      if (Array.isArray(snap.alerted)) {
        for (const k of snap.alerted.slice(0, 10000)) {
          if (typeof k === "string" && k.startsWith("alert:") && k.length <= 128 &&
              !alerted.has(k)) { alerted.add(k); result.alerted++; }
        }
      }
      store.prune(at);
      result.restored = result.counts > 0 || result.circuits > 0 || result.alerted > 0;
      return result;
    },
    // Bound per-instance growth: drop minute/day/alert keys older
    // than 2 days. Keys are ip:/provmin:…:<minute> or …:YYYY-MM-DD.
    prune(now = Date.now()) {
      const minMinute = Math.floor(now / 60000) - 2 * 1440;
      const minDay = new Date(now - 2 * 86400000).toISOString().slice(0, 10);
      let dropped = 0;
      for (const key of [...counts.keys(), ...alerted]) {
        const parts = key.split(":");
        const day = parts.find((p) => /^\d{4}-\d{2}-\d{2}$/.test(p));
        const tail = parts[parts.length - 1];
        const stale = day ? day < minDay
          : /^\d+$/.test(tail) ? Number(tail) < minMinute : false;
        if (stale) { counts.delete(key); alerted.delete(key); dropped++; }
      }
      for (const [p, c] of circuits) if (c.until < now - 86400000) circuits.delete(p);
      return dropped;
    },
    size() { return counts.size + alerted.size + circuits.size; },
  };
  return store;
}

const dayKey = (now) => new Date(now).toISOString().slice(0, 10);
const minuteKey = (now) => Math.floor(now / 60000);

// decide({action, ipHash, ownerVerified, mode, ownerVerifierConfigured,
//         now, store, budgets}) -> {allowed, code?, http?, decision,
//         provider?, alerts:[{provider,threshold,used,cap}], retryAfterSec?}
// ipHash: caller hashes the client IP (sha256, truncated); never log raw IP.
const budgetNum = (v) => (Number.isFinite(v) && v >= 0 ? v : 0);

export function decide(input = {}) {
  const { action, ownerVerified = false,
    ownerVerifierConfigured = false, store,
    budgets = PROVIDER_BUDGETS } = input;
  // Malformed-input hardening (2026-12-19): a non-finite clock,
  // a non-string/oversized ipHash, or a missing store must never
  // crash dispatch or mint unbounded meter keys. Observe stays
  // observe: nothing here adds a denial in off/observe mode.
  const now = Number.isFinite(input.now) ? input.now : Date.now();
  const ipHash = typeof input.ipHash === "string" && input.ipHash.length > 0
    ? input.ipHash.slice(0, 64) : "unknown";
  let mode = GUARD_MODES.includes(input.mode) ? input.mode : "observe";
  const knownAction = typeof action === "string" &&
    (Object.prototype.hasOwnProperty.call(ACTION_TIERS, action) ||
     Object.prototype.hasOwnProperty.call(ACTION_PROVIDER, action));
  const tier = knownAction ? ACTION_TIERS[action] : "keyed";
  const provider = knownAction ? (ACTION_PROVIDER[action] || null) : null;
  const alerts = [];
  if (!store || typeof store.incr !== "function" ||
      typeof store.get !== "function" ||
      typeof store.circuitUntil !== "function" ||
      typeof store.markAlerted !== "function") {
    // Owner-safe: a broken/absent meter store never locks Daniel
    // out and never masquerades as a measured ALLOW.
    if (tier === "always") return { allowed: true, decision: "ALLOW_ALWAYS", tier, provider, alerts };
    if (mode === "off") return { allowed: true, decision: "ALLOW_GUARD_OFF", tier, provider, alerts };
    return { allowed: true, decision: "ALLOW_GUARD_STORE_UNAVAILABLE", tier, provider, alerts };
  }

  if (tier === "always") return { allowed: true, decision: "ALLOW_ALWAYS", tier, provider, alerts };
  if (mode === "off") return { allowed: true, decision: "ALLOW_GUARD_OFF", tier, provider, alerts };

  let degraded = false;
  if (mode === "enforce" && !ownerVerifierConfigured) { mode = "ratecap"; degraded = true; }
  if (store && typeof store.prune === "function") store.prune(now);

  // Slice A (lane11 P0): observe meters must not freeze at cap.
  // Every observe attempt is counted (attempted + wouldDeny split),
  // and would-deny paths commit the same counters an allow would,
  // because in observe the upstream IS still called. ratecap/
  // enforce denies commit nothing (spam cannot eat the reserve).
  // Unknown actions share ONE meter bucket: an attacker minting
  // random action strings must not grow the store key-per-string
  // (dispatcher allowlist rejects them after the guard anyway).
  const meterId = provider || (knownAction ? action : "unknown-action");
  const attemptedK = `attempted:${meterId}:${dayKey(now)}`;
  const wouldDenyK = `woulddeny:${meterId}:${dayKey(now)}`;
  if (mode === "observe") store.incr(attemptedK);

  // Counter keys up front so an early would-deny (circuit/IP rate)
  // commits exactly what an allow would have.
  const commits = [];
  if (!ownerVerified) commits.push(`ip:${ipHash}:${tier}:${minuteKey(now)}`);
  const budget = provider ? budgets[provider] : null;
  if (budget) {
    commits.push(`prov:${provider}:${dayKey(now)}`);
    if (!ownerVerified) {
      commits.push(`provip:${provider}:${ipHash}:${dayKey(now)}`);
      commits.push(`provmin:${provider}:${minuteKey(now)}`);
    }
  }
  const peek = (key) => store.get(key) + 1;
  let committed = false;
  const commit = () => {
    if (committed) return; committed = true;
    for (const k of commits) store.incr(k);
  };

  const deny = (code, http, decision, retryAfterSec) => {
    if (mode === "observe") {
      store.incr(wouldDenyK); commit();
      return { allowed: true, decision: "OBSERVE_WOULD_DENY:" + decision, tier, provider, alerts, mode, degraded };
    }
    return { allowed: false, code, http, decision, tier, provider, alerts, retryAfterSec, mode, degraded };
  };

  // Owner tier: auth-required ONLY in enforce (with a verifier;
  // enforce without one already degraded to ratecap above). In
  // ratecap owner actions keep their budgets/rate caps but are
  // never auth-denied — ownerVerified is opportunistic today and
  // Daniel must not be locked out of his own bots/memory/paper.
  if (mode === "enforce" && tier === "owner" && !ownerVerified)
    return deny("AUTH_REQUIRED", 401, "DENY_OWNER_ONLY");
  if (mode === "enforce" && (tier === "inference" || tier === "keyed" || tier === "quote") && !ownerVerified)
    return deny("AUTH_REQUIRED", 401, "DENY_UNAUTHENTICATED_BURN_TIER");

  // Upstream 429/402 circuit (all modes except off; observe only
  // reports — circuit observed, not protective until ratecap).
  // A 402-opened circuit denies as QUOTA/402 hard stop.
  if (provider && store.circuitUntil(provider) > now) {
    const retry = Math.ceil((store.circuitUntil(provider) - now) / 1000);
    const cause = typeof store.circuitCause === "function"
      ? store.circuitCause(provider) : 429;
    if (cause === 402)
      return deny("QUOTA", 402, "DENY_PROVIDER_QUOTA_CIRCUIT_OPEN", retry);
    return deny("RATE_LIMITED", 429, "DENY_PROVIDER_CIRCUIT_OPEN", retry);
  }

  if (!ownerVerified) {
    const cap = TIER_PER_IP_PER_MINUTE[tier] ?? 20;
    if (peek(commits[0]) > cap) return deny("RATE_LIMITED", 429, "DENY_IP_RATE", 60);
  }

  if (budget) {
    // Malformed budget fields (NaN/negative/non-number) fail
    // closed to 0 — NaN comparisons would otherwise allow
    // unlimited burn in ratecap/enforce.
    const b = { perDay: budgetNum(budget.perDay),
      reservePerDay: budgetNum(budget.reservePerDay),
      perIpPerDay: budgetNum(budget.perIpPerDay),
      perMinute: budgetNum(budget.perMinute) };
    const hardCap = b.perDay + b.reservePerDay;
    const dayK = `prov:${provider}:${dayKey(now)}`;
    const usedDay = peek(dayK);
    for (const t of ALERT_THRESHOLDS) {
      if (b.perDay > 0 && usedDay >= Math.ceil(b.perDay * t) &&
          store.markAlerted(`alert:${provider}:${dayKey(now)}:${t}`))
        alerts.push({ provider, threshold: t, used: usedDay, cap: b.perDay });
    }
    const limit = ownerVerified ? hardCap : b.perDay;
    if (usedDay > limit)
      return { ...deny("QUOTA_EXHAUSTED", 429, "DENY_PROVIDER_BUDGET"), alerts };
    if (!ownerVerified) {
      if (peek(`provip:${provider}:${ipHash}:${dayKey(now)}`) > b.perIpPerDay)
        return { ...deny("QUOTA_EXHAUSTED", 429, "DENY_PROVIDER_IP_BUDGET"), alerts };
      if (peek(`provmin:${provider}:${minuteKey(now)}`) > b.perMinute)
        return { ...deny("RATE_LIMITED", 429, "DENY_PROVIDER_RATE", 60), alerts };
    }
  }
  commit();

  return { allowed: true, tier, provider, alerts, mode, degraded,
    decision: degraded ? "ENFORCE_UNAVAILABLE_RATECAP" : "ALLOW" };
}

// Call on upstream 429/402 hard stop: open the provider
// circuit, never retry in-loop, never rotate to another key.
// 429 defaults to a 15-minute circuit (label STALE); 402
// quota/payment defaults to 1 hour (label QUOTA_HARD_STOP) —
// quota rarely resets in minutes. Retry-After wins when the
// upstream supplies one, capped at 24h either way.
export function noteUpstreamHardStop(store, provider, httpStatus, retryAfterSec, now = Date.now()) {
  const cause = httpStatus === 402 ? 402 : 429;
  const wait = Number.isFinite(retryAfterSec) && retryAfterSec > 0
    ? Math.min(retryAfterSec, 86400) : (cause === 402 ? 3600 : 900);
  const at = Number.isFinite(now) ? now : Date.now();
  const label = cause === 402 ? "QUOTA_HARD_STOP" : "STALE";
  // Only a known provider name may open a circuit key; anything
  // else is a no-op (no unbounded circuit-map growth).
  if (!store || typeof store.openCircuit !== "function" ||
      typeof provider !== "string" ||
      !Object.prototype.hasOwnProperty.call(PROVIDER_BUDGETS, provider)) {
    return { provider: null, circuitOpenSec: 0, label, httpStatus: cause };
  }
  store.openCircuit(provider, at + wait * 1000, cause);
  return { provider, circuitOpenSec: wait, label, httpStatus: cause };
}

export function noteUpstream429(store, provider, retryAfterSec, now = Date.now()) {
  return noteUpstreamHardStop(store, provider, 429, retryAfterSec, now);
}

export function noteUpstream402(store, provider, retryAfterSec, now = Date.now()) {
  return noteUpstreamHardStop(store, provider, 402, retryAfterSec, now);
}
