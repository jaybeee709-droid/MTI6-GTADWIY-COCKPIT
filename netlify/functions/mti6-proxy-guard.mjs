// MTI6 gateway guard — WIRED IN OBSERVE MODE (2026-12-18, Daniel tap).
// Pure decision module: no env reads, no network, no secrets. The
// dispatcher clamps mode to off|observe until a separate Daniel tap
// authorizes ratecap/enforce, so this wiring denies nothing.
//
// Owner-safe invariants (tested):
//  1. mode "off"/"observe" never denies.
//  2. mode "enforce" with no owner verifier configured NEVER denies
//     all traffic (that would lock Daniel out — today's
//     requireControlPlaneAuth denies every token as
//     DENY_NOT_PROVISIONED). It degrades to "ratecap" and reports
//     ENFORCE_UNAVAILABLE_RATECAP so status stays truthful.
//  3. gateway.ping / appLock.status / appLock.verify are never
//     budget-blocked (appLock keeps its own failure throttle), so
//     Daniel can always reach the lock and diagnose.
//  4. A verified owner bypasses per-IP rate caps and may spend the
//     provider reserve, but never the provider hard budget.
//  5. Upstream 429 opens a per-provider circuit: no retries, callers
//     serve STALE/NO_DATA. Respect Retry-After when supplied.
// Honest limit: the default store is per-warm-instance memory, so
// global caps are best-effort until a durable store (Netlify Blobs,
// already used by server bots) is injected. Never label this a hard
// cap in UI/status until then.

export const GUARD_MODES = ["off", "observe", "ratecap", "enforce"];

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
  // (providerCap null = UNMEASURED). OBSERVE CAVEAT: dispatcher
  // clamps mode to off|observe, so these budgets deny NOTHING
  // today — they meter attempted/would-deny per warm instance
  // and arm the 429 circuit label; ratecap/enforce still needs
  // a separate Daniel tap. Multi-leg actions count ONCE per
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
  // cesium.status / flash.status / session.policy: status tier,
  // provider null on purpose (no upstream burn; explicit tier stops a future
  // enforce flip from treating them as keyed burn actions).
};

const TIER_PER_IP_PER_MINUTE = { status: 10, keyless: 60, keyed: 20, quote: 10, inference: 5, owner: 30 };
export const ALERT_THRESHOLDS = [0.5, 0.75, 0.9, 1.0];

export function createMemoryStore() {
  const counts = new Map(); const circuits = new Map(); const alerted = new Set();
  return {
    incr(key) { const v = (counts.get(key) || 0) + 1; counts.set(key, v); return v; },
    get(key) { return counts.get(key) || 0; },
    openCircuit(provider, untilMs) {
      // Never shorten an existing longer circuit (lane12 V4).
      if ((circuits.get(provider) || 0) < untilMs) circuits.set(provider, untilMs);
    },
    circuitUntil(provider) { return circuits.get(provider) || 0; },
    markAlerted(key) { if (alerted.has(key)) return false; alerted.add(key); return true; },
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
      for (const [p, until] of circuits) if (until < now - 86400000) circuits.delete(p);
      return dropped;
    },
    size() { return counts.size + alerted.size + circuits.size; },
  };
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
      return { allowed: true, decision: "OBSERVE_WOULD_DENY:" + decision, tier, provider, alerts };
    }
    return { allowed: false, code, http, decision, tier, provider, alerts, retryAfterSec };
  };

  if (mode === "enforce" && tier === "owner" && !ownerVerified)
    return deny("AUTH_REQUIRED", 401, "DENY_OWNER_ONLY");
  if (mode === "enforce" && (tier === "inference" || tier === "keyed" || tier === "quote") && !ownerVerified)
    return deny("AUTH_REQUIRED", 401, "DENY_UNAUTHENTICATED_BURN_TIER");

  // Upstream-429 circuit (all modes except off; observe only
  // reports — circuit observed, not protective until ratecap).
  if (provider && store.circuitUntil(provider) > now)
    return deny("RATE_LIMITED", 429, "DENY_PROVIDER_CIRCUIT_OPEN",
      Math.ceil((store.circuitUntil(provider) - now) / 1000));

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

  return { allowed: true, tier, provider, alerts,
    decision: degraded ? "ENFORCE_UNAVAILABLE_RATECAP" : "ALLOW" };
}

// Call on upstream 429: open circuit, never retry in-loop.
export function noteUpstream429(store, provider, retryAfterSec, now = Date.now()) {
  const wait = Number.isFinite(retryAfterSec) && retryAfterSec > 0
    ? Math.min(retryAfterSec, 86400) : 900;
  const at = Number.isFinite(now) ? now : Date.now();
  // Only a known provider name may open a circuit key; anything
  // else is a no-op (no unbounded circuit-map growth).
  if (!store || typeof store.openCircuit !== "function" ||
      typeof provider !== "string" ||
      !Object.prototype.hasOwnProperty.call(PROVIDER_BUDGETS, provider)) {
    return { provider: null, circuitOpenSec: 0, label: "STALE" };
  }
  store.openCircuit(provider, at + wait * 1000);
  return { provider, circuitOpenSec: wait, label: "STALE" };
}
