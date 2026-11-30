/* MTI6-GTADWIY-COCKPIT — Capability Router (Free-First Fallback Directive)
 * Split barrel: the provider-neutral request layer (§19). Screens ask for
 * a CAPABILITY and never name a provider; each capability runs its
 * fallback chain (PRIMARY -> SECONDARY -> TERTIARY -> VALID CACHE /
 * LAST KNOWN -> honest NO_DATA / NOT_CONNECTED). The implementation now
 * lives in the sibling classic scripts loaded before this file in sw.js
 * APP_SHELL order (js/provider-router-*.js), all registering on the
 * shared window.__MTI6ProviderRouter namespace; this barrel only
 * assembles the public surface (ProviderRouter, WorldData, CryptoData).
 * Move-only split — no behavior change. See git history for the full
 * §-by-§ design notes of the original header.
 */
(function (global) {
  "use strict";
  var G = global.__MTI6ProviderRouter;
  if (!G) return;


  global.ProviderRouter = {
    WorldData: G.WorldData,
    CryptoData: G.CryptoData,
    // Transit (v116): provider state machine, quota governor,
    // fallback registry and normalizers for the World Data →
    // Transit/Transportation capability. Globe and STAR read
    // through these; they never touch Transitland directly.
    Transit: {
      STATES: G.TRANSIT_STATES,
      PROVIDER_ALLOWANCE: G.TRANSIT_PROVIDER_ALLOWANCE,
      MONTHLY_BUDGET: G.TRANSIT_MONTHLY_BUDGET,
      MONTHLY_RESERVE: G.TRANSIT_MONTHLY_RESERVE,
      QUOTA_WARN_AT: G.TRANSIT_QUOTA_WARN_AT,
      QUOTA_CRITICAL_AT: G.TRANSIT_QUOTA_CRITICAL_AT,
      ROUTING_ENABLED: G.TRANSIT_ROUTING_ENABLED,
      quota: G.transitQuota,
      state: G.transitProviderState,
      providers: G.transitProviders,
      registerProvider: G.registerTransitProvider,
      unregisterProvider: G.unregisterTransitProvider,
      normalizeStop: G.normalizeTransitStop,
      normalizeDeparture: G.normalizeTransitDeparture,
      capabilities: { transitStops: "transitStops", transitDepartures: "transitDepartures", transitRoute: "transitRoute" }
    },
    // CoinGecko (P3, U3(a)): quota governor + ruled budgets. The
    // monthly-gate call-path wiring is CryptoData.coingeckoPrice
    // (P9); the P9 harness proves the runner consults it with zero
    // network.
    CoinGecko: {
      quota: G.coingeckoQuota,
      MONTHLY_BUDGET: G.COINGECKO_MONTHLY_BUDGET,
      MONTHLY_RESERVE: G.COINGECKO_MONTHLY_RESERVE,
      PROVIDER_ALLOWANCE: G.COINGECKO_PROVIDER_ALLOWANCE,
      QUOTA_WARN_AT: G.COINGECKO_QUOTA_WARN_AT,
      QUOTA_CRITICAL_AT: G.COINGECKO_QUOTA_CRITICAL_AT
    },
    health: G.health,
    healthOf: G.healthOf,
    PROVIDERS: G.PROVIDERS,
    CHAINS: G.CHAINS,
    CAPABILITY_POLICIES: G.CAPABILITY_POLICIES,
    FAILURE_STATES: G.FAILURE_STATES,
    quotaState: G.quotaState,
    _test: G._test
  };
  global.WorldData = G.WorldData;
  global.CryptoData = G.CryptoData;
})(window);
