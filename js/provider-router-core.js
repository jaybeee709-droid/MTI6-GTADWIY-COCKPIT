/* MTI6-GTADWIY-COCKPIT — Capability Router: provider configuration, quotas, shared state
 * Part of the js/provider-router.js split. Classic script, no
 * import/export: loaded before js/provider-router.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6ProviderRouter
 * namespace (G); the barrel assembles the public surface.
 * Move-only split — no behavior change. See js/provider-router.js for
 * the file header.
 */
(function (global) {
  "use strict";
  var G = global.__MTI6ProviderRouter = global.__MTI6ProviderRouter || {};


  // ------------------------------------------------------------------
  // Provider configuration. `budget` is the governor's sliding-window
  // cap: the provider's documented limit where one exists (noted),
  // otherwise a conservative self-imposed cap (noted as such).
  // ------------------------------------------------------------------
  G.PROVIDERS = {
    "nws": {
      name: "National Weather Service", registryId: "nws",
      serviceArea: "US points",
      costState: "FREE_KEYLESS",
      minIntervalMs: 300, budget: { calls: 60, windowMs: 60 * 1000 },
      budgetNote: "NWS publishes no numeric limit (reasonable use + identifying User-Agent); 60/min is a conservative MTI6 self-imposed cap, not an NWS figure.",
      timeoutMs: 9000,
      breaker: { threshold: 3, cooldownMs: 5 * 60 * 1000 }
    },
    "open-meteo": {
      name: "Open-Meteo", registryId: "open-meteo",
      costState: "FREE_NONCOMMERCIAL",
      minIntervalMs: 200, budget: { calls: 300, windowMs: 60 * 1000 },
      budgetNote: "Open-Meteo documents 600 calls/min on the free tier; the governor runs at half that.",
      timeoutMs: 9000,
      breaker: { threshold: 3, cooldownMs: 5 * 60 * 1000 }
    },
    "open-meteo-geocoding": {
      name: "Open-Meteo Geocoding", registryId: "open-meteo-geocoding",
      costState: "FREE_NONCOMMERCIAL",
      minIntervalMs: 200, budget: { calls: 120, windowMs: 60 * 1000 },
      budgetNote: "Free-tier guideline ≈10,000 calls/day (provider-level); governor cap is conservative.",
      timeoutMs: 9000,
      breaker: { threshold: 3, cooldownMs: 5 * 60 * 1000 }
    },
    "usgs-earthquakes": {
      name: "USGS Earthquake Catalog", registryId: "usgs-earthquakes",
      costState: "FREE_KEYLESS",
      minIntervalMs: 1000, budget: { calls: 60, windowMs: 60 * 1000 },
      budgetNote: "USGS publishes no rate limit (recorded UNKNOWN in the catalog); 60/min is a conservative MTI6 self-imposed cap.",
      timeoutMs: 12000,
      breaker: { threshold: 3, cooldownMs: 5 * 60 * 1000 }
    },
    "nasa-eonet": {
      name: "NASA EONET", registryId: "nasa-eonet",
      costState: "FREE_KEYLESS",
      minIntervalMs: 1000, budget: { calls: 60, windowMs: 60 * 1000 },
      budgetNote: "EONET publishes no quota (recorded UNKNOWN in the catalog); 60/min is a conservative MTI6 self-imposed cap.",
      timeoutMs: 12000,
      breaker: { threshold: 3, cooldownMs: 5 * 60 * 1000 }
    },
    "defillama": {
      name: "DefiLlama", registryId: "defillama",
      costState: "FREE_KEYLESS",
      minIntervalMs: 1000, budget: { calls: 50, windowMs: 60 * 1000 },
      budgetNote: "Free API: no figure in the official docs; secondary sources report ≈300 requests / 5 min per IP. Governor runs at 50/min.",
      timeoutMs: 15000,
      breaker: { threshold: 3, cooldownMs: 5 * 60 * 1000 }
    },
    "dexscreener": {
      name: "DexScreener", registryId: "dexscreener",
      costState: "FREE_KEYLESS",
      minIntervalMs: 250, budget: { calls: 280, windowMs: 60 * 1000 },
      budgetNote: "Documented: 300 requests/min for the pairs/tokens/search group (60/min for profiles/boosts, not used here). Governor runs just under the documented limit.",
      timeoutMs: 9000,
      breaker: { threshold: 3, cooldownMs: 5 * 60 * 1000 }
    },
    "transitland": {
      name: "Transitland REST API (Interline)", registryId: "transitland",
      serviceArea: "Global (2,500+ agency feeds; feed-dependent)",
      costState: "FREE_KEY_REQUIRED",
      minIntervalMs: 200, budget: { calls: 30, windowMs: 60 * 1000 },
      budgetNote: "Transitland publishes no per-minute rate; 30/min is a conservative MTI6 self-imposed cap, not a Transitland figure. The monthly budget is separate — see TRANSIT_MONTHLY_BUDGET.",
      timeoutMs: 12000,
      breaker: { threshold: 3, cooldownMs: 5 * 60 * 1000 }
    },
    "coingecko": {
      name: "CoinGecko (Demo, keyed proxy)", registryId: "coingecko",
      costState: "FREE_KEY_REQUIRED",
      minIntervalMs: 1200, budget: { calls: 50, windowMs: 60 * 1000 },
      budgetNote: "Ruled 50/min governor cap (U3(a)); Demo publishes 100/min.",
      timeoutMs: 10000,
      breaker: { threshold: 3, cooldownMs: 300000 }
    }
  };

  // ------------------------------------------------------------------
  // Transit monthly quota + provider state machine (v116, owner
  // rulings D1 + D2 + D3 + fallback direction, 2026-11-17).
  // Explorer's PROVIDER allowance is 5,000 REST calls/month;
  // MTI6's internal budget is 4,000 and the remaining 1,000 is a
  // reserve the router NEVER spends (testing / recovery / manual
  // use). Routing is DISABLED in v1, so its separate 1,000/month
  // quota is untouched. The Interline dashboard is authoritative
  // for remaining quota — the router counts only this device's
  // calls (ApiRegistry, localStorage mti6_api_usage_v1).
  // ------------------------------------------------------------------
  G.TRANSIT_PROVIDER_ALLOWANCE = 5000; // Explorer REST/month (provider)
  G.TRANSIT_MONTHLY_BUDGET = 4000;     // MTI6 hard internal budget
  G.TRANSIT_MONTHLY_RESERVE = 1000;    // untouched by the router
  G.TRANSIT_QUOTA_WARN_AT = 0.75;      // warn
  G.TRANSIT_QUOTA_CRITICAL_AT = 0.90;  // critical warning
  G.TRANSIT_ROUTING_ENABLED = false;   // D2: no journey routing in v1
  // CoinGecko monthly quota (P3, U3(a)) — mirrors the Transitland
  // block above. js/quota-config.js is the source of truth when it
  // is loaded (global.MTI6QuotaConfig); the ruled literals below are
  // the fallback so the router still governs correctly without it.
  // The CoinGecko dashboard is authoritative for remaining quota —
  // the router counts only this device's calls (ApiRegistry).
  G.COINGECKO_QUOTA_CFG = (typeof global !== "undefined" && global.MTI6QuotaConfig && global.MTI6QuotaConfig.QUOTAS && global.MTI6QuotaConfig.QUOTAS.coingecko) || null;
  G.COINGECKO_MONTHLY_BUDGET = G.COINGECKO_QUOTA_CFG && typeof G.COINGECKO_QUOTA_CFG.monthlyBudget === "number" ? G.COINGECKO_QUOTA_CFG.monthlyBudget : 8000;
  G.COINGECKO_MONTHLY_RESERVE = G.COINGECKO_QUOTA_CFG && typeof G.COINGECKO_QUOTA_CFG.reserve === "number" ? G.COINGECKO_QUOTA_CFG.reserve : 2000;
  G.COINGECKO_PROVIDER_ALLOWANCE = G.COINGECKO_QUOTA_CFG && typeof G.COINGECKO_QUOTA_CFG.providerAllowance === "number" ? G.COINGECKO_QUOTA_CFG.providerAllowance : 10000;
  G.COINGECKO_QUOTA_WARN_AT = G.COINGECKO_QUOTA_CFG && typeof G.COINGECKO_QUOTA_CFG.warnAt === "number" ? G.COINGECKO_QUOTA_CFG.warnAt : 0.75;
  G.COINGECKO_QUOTA_CRITICAL_AT = G.COINGECKO_QUOTA_CFG && typeof G.COINGECKO_QUOTA_CFG.criticalAt === "number" ? G.COINGECKO_QUOTA_CFG.criticalAt : 0.90;
  G.coingeckoInFlight = 0;      // coingecko attempts started, not yet recorded
  // The eight provider states the owner direction requires. A
  // transit capability result always carries one of these as
  // transitState; ProviderRouter.Transit.state() reports the
  // current one. FALLBACK_ACTIVE cannot occur in v1 — no secondary
  // provider is registered — and the harness proves it never does.
  G.TRANSIT_STATES = ["PRIMARY_AVAILABLE", "FALLBACK_ACTIVE", "CACHE_ACTIVE",
    "DEGRADED", "QUOTA_WARNING", "QUOTA_EXHAUSTED", "PROVIDER_ERROR", "NO_DATA"];
  G.transitInFlight = 0;      // transit attempts started, not yet recorded
  G.lastTransitOutcome = null; // { state, at, quota, provider, detail }
  G.TRANSIT_FALLBACKS = [];   // registered secondary providers (none in v1)

  G.BACKOFF_BASE_MS = 1000;         // exponential backoff: 1s, 2s, 4s… capped
  G.BACKOFF_CAP_MS = 30 * 1000;
  G.CACHE_KEY = "mti6_provider_cache_v1";
  G.CACHE_MAX_ENTRIES = 60;

  // ------------------------------------------------------------------
  // Universal outcome vocabulary (owner refinement, 2026-11-16) —
  // exact and platform-wide. Every outcome the router records uses
  // one of these states and no other:
  //   SUCCESS          the provider answered with usable data
  //   NO_DATA          the provider answered but had no usable data
  //   UNSUPPORTED      the provider does not serve this request
  //                    (e.g. NWS outside the US) — advances the chain
  //                    WITHOUT damaging provider health
  //   RATE_LIMITED     provider limit or governor budget/window hit
  //   TIMEOUT          no answer within the attempt's timeout
  //   AUTH_REQUIRED    credentials required or rejected (401/403)
  //   OFFLINE          network failure, provider 5xx, or the
  //                    breaker/backoff governor skipping the call
  //   INVALID_RESPONSE an answer that cannot be used (bad shape)
  //   STALE            served data past its freshness window
  //                    (the LAST_KNOWN cache path)
  // Health (§17) derives ONLY from genuine failure states —
  // UNSUPPORTED and STALE never count against a provider, and the
  // breaker (§18) trips only on genuine failures: its threshold
  // and cooldown are per-provider policy (PROVIDERS[id].breaker);
  // 3 consecutive failures / 5 minutes is the DEFAULT policy
  // value, not a global constant.
  // ------------------------------------------------------------------
  G.FAILURE_STATES = ["SUCCESS", "NO_DATA", "UNSUPPORTED", "RATE_LIMITED", "TIMEOUT",
    "AUTH_REQUIRED", "OFFLINE", "INVALID_RESPONSE", "STALE"];

  // ------------------------------------------------------------------
  // Capability policies (owner refinement, 2026-11-16): cache TTL
  // and minimum-refresh are PER-CAPABILITY policy — never one
  // global TTL, never hard-coded at a call site. Long-lived:
  // geocoding + protocol/chain reference data. Short and
  // event-driven: alerts, earthquake and natural-event feeds.
  // Very short: price (RESERVED — PriceScout owns the price chain
  // today; the policy is recorded so a future router price
  // capability inherits it). DEX pair/liquidity data: short.
  // ------------------------------------------------------------------
  G.CAPABILITY_POLICIES = {
    weather:       { ttlMs: 30 * 60 * 1000, minFreshMs: 60 * 1000 },
    alerts:        { ttlMs: 5 * 60 * 1000, minFreshMs: 60 * 1000 },
    geocode:       { ttlMs: 24 * 60 * 60 * 1000, minFreshMs: 24 * 60 * 60 * 1000 },
    earthquakes:   { ttlMs: 5 * 60 * 1000, minFreshMs: 120 * 1000 },
    naturalEvents: { ttlMs: 30 * 60 * 1000, minFreshMs: 300 * 1000 },
    protocol:      { ttlMs: 2 * 60 * 60 * 1000, minFreshMs: 5 * 60 * 1000 },
    chain:         { ttlMs: 2 * 60 * 60 * 1000, minFreshMs: 5 * 60 * 1000 },
    dexPairs:      { ttlMs: 5 * 60 * 1000, minFreshMs: 60 * 1000 },
    price:         { ttlMs: 60 * 1000, minFreshMs: 30 * 1000 },
    // Transit (v116, D3 + D9 proposal — the TTLs are the map's
    // conservative proposal; D9 itself is NOT ruled, so they are
    // flagged as awaiting the owner's ruling): stops are
    // slow-changing reference data and cache aggressively (24 h
    // TTL, 1 h minimum useful refresh). Departures age in minutes
    // and are NEVER served as CURRENT from cache — minFreshMs 0
    // means the chain always re-asks the provider; a failed chain
    // falls back to LAST_KNOWN with its time, never CURRENT.
    transitStops:      { ttlMs: 24 * 60 * 60 * 1000, minFreshMs: 60 * 60 * 1000 },
    transitDepartures: { ttlMs: 3 * 60 * 1000, minFreshMs: 0 }
  };

  // ------------------------------------------------------------------
  // Fallback chains as DATA (owner refinement, 2026-11-16): chain
  // order lives in this policy table — never in adapter or UI
  // code — so the Resource Engine can later RECOMMEND a reorder
  // for owner approval (a reorder is never applied silently).
  // Weather carries two variants because the primary's service
  // area is data too (PROVIDERS.nws.serviceArea = US points):
  // outside it, the US chain's extra providers are recorded as
  // UNSUPPORTED chain advances, derived from this table.
  // ------------------------------------------------------------------
  G.CHAINS = {
    weather: { US: ["nws", "open-meteo"], WORLD: ["open-meteo"] },
    alerts: ["nws"],
    geocode: ["open-meteo-geocoding"],
    earthquakes: ["usgs-earthquakes"],
    naturalEvents: ["nasa-eonet"],
    protocol: ["defillama"],
    chain: ["defillama"],
    dexPairs: ["dexscreener"],
    // Transit base policy (v116): Transitland is the ONLY transit
    // provider wired. The EFFECTIVE chain is CHAINS.transit* plus
    // any provider registered through ProviderRouter.Transit
    // (transitChainIds) — none is registered in v1, so the chain
    // is exactly ["transitland"] and the fallback is the cache /
    // LAST_KNOWN path, never a second provider.
    transitStops: ["transitland"],
    transitDepartures: ["transitland"]
  };

  // ------------------------------------------------------------------
  // Mutable router state (in-memory; cache persists where permitted).
  // ------------------------------------------------------------------
  G.cacheMem = null;                // key -> { storedAt, result }
  G.inFlight = {};                  // cache key -> Promise
  G.providerQueue = {};             // providerId -> Promise (serial)
  G.lastNetworkAt = {};             // providerId -> ms epoch
  G.windowCalls = {};               // providerId -> [ms epoch]
  G.consecFails = {};               // providerId -> count
  G.breakerUntil = {};              // providerId -> ms epoch
  G.backoffUntil = {};              // providerId -> ms epoch
  G.lastFailureInfo = {};           // providerId -> { at, failureState, status }
  G.lastSuccessAt = {};
})(window);
