/* MTI6-GTADWIY-COCKPIT — Capability Router: RUNNERS, WorldData, CryptoData, test hooks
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


  // Adapter runners: providerId -> run factory, per capability.
  // The ORDER providers are asked in comes only from CHAINS
  // (policy data above); this map merely binds a provider id to
  // its adapter for a capability.
  G.RUNNERS = {
    weather: {
      "nws": function (a) { return G.nwsWeather(a.lat, a.lon); },
      "open-meteo": function (a) { return G.openMeteoWeather(a.lat, a.lon); }
    },
    alerts: {
      "nws": function (a) { return G.nwsAlerts(a.lat, a.lon); }
    },
    geocode: {
      "open-meteo-geocoding": function (a) { return G.openMeteoGeocode(a.query); }
    },
    earthquakes: {
      "usgs-earthquakes": function () { return G.usgsEarthquakes(); }
    },
    naturalEvents: {
      "nasa-eonet": function () { return G.eonetEvents(); }
    },
    protocol: {
      "defillama": function (a) { return G.defillamaProtocol(a.input); }
    },
    chain: {
      "defillama": function (a) { return G.defillamaChain(a.input); }
    },
    dexPairs: {
      "dexscreener": function (a) { return G.dexPairs(a.query, a.networkId); }
    },
    // Transit (v116): the RUNNERS shape is kept for parity with
    // every other capability — runChain for transit is driven
    // from transitChainSteps (which adds registered secondaries),
    // so the WorldData methods below do not call these directly.
    transitStops: {
      "transitland": function (a) { return G.transitlandStops(a.lat, a.lon, a); }
    },
    transitDepartures: {
      "transitland": function (a) { return G.transitlandDepartures(a.stopKey, a); }
    }
  };
  G.chainSteps = function chainSteps(capability, providerIds, args) {
    return providerIds.map(function (id) {
      return { providerId: id, run: G.RUNNERS[capability][id](args) };
    });
  };
  // Providers present in the full chain but skipped by a selected
  // variant are recorded as UNSUPPORTED advances — derived from
  // the CHAINS table, never hand-listed at a call site.
  G.unsupportedAdvance = function unsupportedAdvance(fullIds, usedIds) {
    return fullIds.filter(function (id) { return usedIds.indexOf(id) === -1; }).map(function (id) {
      return G.failure(id, "UNSUPPORTED",
        G.PROVIDERS[id].name + " serves " + (G.PROVIDERS[id].serviceArea || "a limited service area") +
        " only; this request is outside it, so the chain advanced without asking it");
    });
  };

  G.WorldData = {
    weather: function (lat, lon, opts) {
      if (!G.validLatLon(lat, lon)) {
        return G.invalidResult("weather", String(lat) + "," + String(lon),
          "Invalid coordinates — no provider was called.");
      }
      var us = G.nwsServiceArea(lat, lon);
      var variant = us ? "US" : "WORLD";
      var steps = G.chainSteps("weather", G.CHAINS.weather[variant], { lat: lat, lon: lon });
      var p = G.runChain("weather", lat.toFixed(2) + "," + lon.toFixed(2),
        "weather:" + lat.toFixed(2) + "," + lon.toFixed(2), steps,
        G.CAPABILITY_POLICIES.weather, opts);
      if (!us) {
        var skipped = G.unsupportedAdvance(G.CHAINS.weather.US, G.CHAINS.weather.WORLD);
        return p.then(function (r) {
          r.failures = skipped.concat(r.failures);
          return r;
        });
      }
      return p;
    },

    alerts: function (lat, lon, opts) {
      if (!G.validLatLon(lat, lon)) {
        return G.invalidResult("alerts", String(lat) + "," + String(lon),
          "Invalid coordinates — no provider was called.");
      }
      if (!G.nwsServiceArea(lat, lon)) {
        var r = G.baseResult("alerts", lat.toFixed(2) + "," + lon.toFixed(2));
        r.failures = G.unsupportedAdvance(G.CHAINS.alerts, []);
        r.note = "NO DATA for alerts at this location — not a statement that the area is calm. No provider was called: the chain's only alerts source does not cover it.";
        return Promise.resolve(r);
      }
      return G.runChain("alerts", lat.toFixed(2) + "," + lon.toFixed(2),
        "alerts:" + lat.toFixed(2) + "," + lon.toFixed(2),
        G.chainSteps("alerts", G.CHAINS.alerts, { lat: lat, lon: lon }),
        G.CAPABILITY_POLICIES.alerts, opts);
    },

    geocode: function (query, opts) {
      var q = String(query || "").trim();
      if (!q) return G.invalidResult("geocode", "", "Empty place query — no provider was called.");
      return G.runChain("geocode", q,
        "geocode:" + q.toLowerCase(),
        G.chainSteps("geocode", G.CHAINS.geocode, { query: q }),
        G.CAPABILITY_POLICIES.geocode, opts);
    },

    earthquakes: function (opts) {
      return G.runChain("earthquakes", "usgs:" + G.USGS_FEED_ID,
        "earthquakes:" + G.USGS_FEED_ID,
        G.chainSteps("earthquakes", G.CHAINS.earthquakes, {}),
        G.CAPABILITY_POLICIES.earthquakes, opts);
    },

    naturalEvents: function (opts) {
      return G.runChain("naturalEvents", "eonet:open-30d",
        "naturalEvents:open-30d",
        G.chainSteps("naturalEvents", G.CHAINS.naturalEvents, {}),
        G.CAPABILITY_POLICIES.naturalEvents, opts);
    },
    // Transit (v116, owner rulings D1 + D2 + D3 + fallback
    // direction, 2026-11-17). World Data → Transit/Transportation.
    // The D3 monthly quota is governed before the chain runs and
    // checked again inside each queued call — a quota-blocked
    // call spends nothing and falls through to the cache path
    // instead: stops may still be served from cache (nothing is
    // spent), anything else is NO_DATA with QUOTA_EXHAUSTED.
    // min-fresh for stops: a stop result fresh enough is served
    // from cache WITHOUT touching the provider, and still carries
    // the state machine (attachTransitState, quota snapshot).
    // Departures have minFreshMs 0 — they always re-ask the
    // provider; a failed chain falls back to LAST_KNOWN, never
    // CURRENT. No routing / journey planning in v1
    // (TRANSIT_ROUTING_ENABLED is false) — any such request
    // returns an explicit unsupported result, not a chain call.
    transitStops: function (lat, lon, opts) {
      var args = G.transitStopsArgs(lat, lon, opts || {});
      if (args.error) return Promise.resolve(G.invalidResult("transitStops", lat + "," + lon, args.error));
      var subjectId = lat.toFixed(4) + "," + lon.toFixed(4);
      var q = G.transitQuota();
      if (q.quotaState === "QUOTA_EXHAUSTED") {
        // Cache may still be served while quota-exhausted —
        // serving cache spends nothing. It is served as
        // LAST_KNOWN (cachedResult with servedAs "LAST_KNOWN"),
        // never as CURRENT, so the state machine reads CACHE_ACTIVE.
        var entry = G.cacheGet("transitStops:" + subjectId);
        if (entry && entry.result) {
          return Promise.resolve(G.attachTransitState(
            G.cachedResult(entry, G.CAPABILITY_POLICIES.transitStops.ttlMs, "LAST_KNOWN"), "transitStops"));
        }
        return Promise.resolve(G.quotaBlockedResult("transitStops", subjectId, q));
      }
      var steps = G.transitChainSteps("transitStops", args);
      return G.runChain("transitStops", subjectId, "transitStops:" + subjectId, steps,
        G.CAPABILITY_POLICIES.transitStops, opts).then(function (r) {
          return G.attachTransitState(r, "transitStops");
        });
    },

    transitDepartures: function (stopKey, opts) {
      var key = String(stopKey || "").trim();
      if (!key) return Promise.resolve(G.invalidResult("transitDepartures", "", "No stop given — no provider was called."));
      var args = { stopKey: key };
      if (opts && opts.relativeDate) args.relativeDate = opts.relativeDate;
      if (opts && opts.limit !== undefined) {
        if (!G.isNum(opts.limit) || Math.floor(opts.limit) !== opts.limit || opts.limit < 1 || opts.limit > 50) {
          return Promise.resolve(G.invalidResult("transitDepartures", key, "limit must be an integer between 1 and 50 — no provider was called."));
        }
        args.limit = opts.limit;
      }
      var cacheKey = "transitDepartures:" + key + ":" +
        (args.relativeDate || "DEFAULT") + ":" +
        (args.limit !== undefined ? args.limit : "DEFAULT");
      var q = G.transitQuota();
      if (q.quotaState === "QUOTA_EXHAUSTED") {
        var entry = G.cacheGet(cacheKey);
        if (entry && entry.result) {
          return Promise.resolve(G.attachTransitState(
            G.cachedResult(entry, G.CAPABILITY_POLICIES.transitDepartures.ttlMs, "LAST_KNOWN"), "transitDepartures"));
        }
        return Promise.resolve(G.quotaBlockedResult("transitDepartures", key, q));
      }
      var steps = G.transitChainSteps("transitDepartures", args);
      return G.runChain("transitDepartures", key, cacheKey, steps,
        G.CAPABILITY_POLICIES.transitDepartures, opts).then(function (r) {
          return G.attachTransitState(r, "transitDepartures");
        });
    },

    transitRoute: function (from, to, opts) {
      return Promise.resolve({
        capability: "transitRoute",
        subjectId: (from || "") + "→" + (to || ""),
        capabilityGap: true,
        gap: "CAPABILITY GAP — journey routing is disabled in Transitland v1 (owner ruling D2, 2026-11-17). Transitland's Routing Platform is a separate 1,000-calls/month quota, untouched by this build, and the router's transit budget covers stops + departures only.",
        currentFreeOptions: [
          "Transitland REST stops + departures via WorldData.transitStops / WorldData.transitDepartures (wired, labelled Transitland)."
        ],
        limitation: "No journey / trip-planning / routing result can be produced — any route shown would be invented.",
        paidOption: null,
        expectedBenefit: "Door-to-door transit directions with live departure times, for the Globe TRANSIT layer and STAR.",
        ownerDecisionRequired: true,
        observations: [],
        provider: null,
        providerId: null,
        originalSource: null,
        observedAt: null,
        retrievedAt: G.iso(G.nowMs()),
        freshnessState: "NO_DATA",
        sourceState: "NO_DATA",
        fallbackPosition: null,
        healthState: "UNKNOWN",
        failures: [],
        fromCache: false,
        note: "OWNER DECISION REQUIRED (D6, not ruled): approve a routing scope and quota, or leave routing as an honest gap."
      });
    },

  };

  // CoinGecko asset ids for the P9 keyed price runner (same seven
  // symbols as the React live-data leg; "ripple" is CoinGecko's id
  // for XRP).
  G.COINGECKO_IDS = {
    BTC: "bitcoin", ETH: "ethereum", SOL: "solana", DOGE: "dogecoin",
    XRP: "ripple", LTC: "litecoin", ADA: "cardano"
  };

  G.CryptoData = {
    protocol: function (slugOrId, opts) {
      var input = String(slugOrId || "").trim();
      if (!input) return G.invalidResult("protocol", "", "No protocol named — no provider was called.");
      return G.runChain("protocol", input,
        "protocol:" + input.toLowerCase(),
        G.chainSteps("protocol", G.CHAINS.protocol, { input: input }),
        G.CAPABILITY_POLICIES.protocol, opts);
    },

    chain: function (nameOrId, opts) {
      var input = String(nameOrId || "").trim();
      if (!input) return G.invalidResult("chain", "", "No chain named — no provider was called.");
      return G.runChain("chain", input,
        "chain:" + input.toLowerCase(),
        G.chainSteps("chain", G.CHAINS.chain, { input: input }),
        G.CAPABILITY_POLICIES.chain, opts);
    },

    dexPairsForToken: function (addressOrQuery, networkId, opts) {
      var q = String(addressOrQuery || "").trim();
      if (!q) return G.invalidResult("dexPairs", "", "No token or query given — no provider was called.");
      return G.runChain("dexPairs", q,
        "dexPairs:" + (networkId || "search") + ":" + q.toLowerCase(),
        G.chainSteps("dexPairs", G.CHAINS.dexPairs, { query: q, networkId: networkId }),
        G.CAPABILITY_POLICIES.dexPairs, opts);
    },

    // CoinGecko price runner (P9, U2/U3(a)) — the vanilla tree's
    // keyed CoinGecko leg. Contract (callTransitland's): resolves
    // with { price, change24h, source: "CoinGecko" } on success;
    // rejects with the mapped failObj on failure. It consults
    // coingeckoQuota() FIRST: monthly exhausted → reject with
    // failureState RATE_LIMITED and quotaState QUOTA_EXHAUSTED,
    // ZERO network attempts. Otherwise one
    // MTI6API.request("crypto.simplePrice") through the keyed
    // proxy; gateway errors are mapped by mapGatewayCoinGeckoError.
    // This is a provider entry, not a takeover: the router `price`
    // policy stays RESERVED and PriceScout keeps its own chain.
    coingeckoPrice: function (sym) {
      var symbol = String(sym || "").toUpperCase().trim();
      var id = G.COINGECKO_IDS[symbol];
      if (!symbol || !id) {
        return Promise.reject(G.failObj("INVALID_RESPONSE", 400, "No supported CoinGecko symbol named — no provider was called."));
      }
      var q = G.coingeckoQuota();
      if (q.quotaState === "QUOTA_EXHAUSTED") {
        var exhausted = G.failObj("RATE_LIMITED", null,
          "MTI6 monthly CoinGecko budget (" + G.COINGECKO_MONTHLY_BUDGET + " credits) is reached — the " +
          G.COINGECKO_MONTHLY_RESERVE + "-credit reserve is untouched. No paid upgrade is ever made automatically.");
        exhausted.quotaState = "QUOTA_EXHAUSTED";
        return Promise.reject(exhausted);
      }
      if (!global.MTI6API || typeof global.MTI6API.request !== "function") {
        return Promise.reject(G.failObj("OFFLINE", null, "gateway client (MTI6API) did not load — no CoinGecko call was made"));
      }
      G.coingeckoInFlight += 1;
      return global.MTI6API.request("crypto.simplePrice", { ids: [id] }).then(function (envelope) {
        G.coingeckoInFlight -= 1;
        var data = envelope && envelope.data;
        var row = data && data.prices && data.prices[id];
        var price = row && typeof row.usd === "number" && isFinite(row.usd) ? row.usd : null;
        if (price === null) {
          try { if (global.ApiRegistry) global.ApiRegistry.record("coingecko", false, 200); } catch (e) {}
          throw G.failObj("INVALID_RESPONSE", 200, "CoinGecko answered without a price for " + symbol + " — no price is invented.");
        }
        G.noteSuccess("coingecko");
        try { if (global.ApiRegistry) global.ApiRegistry.record("coingecko", true, 200); } catch (e) {}
        return {
          price: price,
          change24h: typeof row.change24h === "number" && isFinite(row.change24h) ? row.change24h : null,
          source: "CoinGecko"
        };
      }, function (err) {
        G.coingeckoInFlight -= 1;
        var mapped = G.mapGatewayCoinGeckoError(err);
        var genuine = ["RATE_LIMITED", "TIMEOUT", "AUTH_REQUIRED", "OFFLINE", "INVALID_RESPONSE"]
          .indexOf(mapped.failureState) !== -1;
        if (genuine) G.noteFailure("coingecko", mapped.failureState, mapped.status);
        try { if (global.ApiRegistry) global.ApiRegistry.record("coingecko", false, mapped.status); } catch (e) {}
        throw mapped;
      });
    },

    // §7 + §22: DefiLlama's yield endpoints moved to the paid plan
    // on 2026-11-13. The yields capability therefore returns the
    // capability-gap shape and makes ZERO network calls — no free
    // provider is silently substituted and nothing is subscribed.
    yields: function (subjectId) {
      return Promise.resolve({
        capability: "yields",
        subjectId: subjectId || null,
        capabilityGap: true,
        gap: "CAPABILITY GAP — no free yield-data provider is wired. DefiLlama's yield endpoints moved from its free API to its paid plan on 2026-11-13, and no other approved free provider covers yields today.",
        currentFreeOptions: [
          "DefiLlama free API — protocol and chain TVL only; it carries no yield/APY data on the free tier.",
          "Protocol-level TVL via CryptoData.protocol / CryptoData.chain (wired, labelled DefiLlama)."
        ],
        limitation: "Yield/APY observations cannot be produced from the free resource universe as it stands; any number shown would be invented.",
        paidOption: "DefiLlama Pro API (paid plan, key-authenticated) — named for completeness; NOT subscribed and NOT called.",
        expectedBenefit: "Live yield/APY observations for the yield workspaces (Lending, Staking, Vaults, Farming) with source + freshness labels.",
        ownerDecisionRequired: true,
        observations: [],
        provider: null,
        providerId: null,
        originalSource: null,
        observedAt: null,
        retrievedAt: G.iso(G.nowMs()),
        freshnessState: "NO_DATA",
        sourceState: "NO_DATA",
        fallbackPosition: null,
        healthState: "UNKNOWN",
        failures: [],
        fromCache: false,
        note: "OWNER DECISION REQUIRED (§22): approve a paid/keyed yield provider, or leave yields as an honest gap."
      });
    }
  };

  // ------------------------------------------------------------------
  // Test hooks (harness only): deterministic governor/breaker proof.
  // ------------------------------------------------------------------
  G._test = {
    callProvider: function (providerId, url) {
      // Test-only passthrough (same precedent as setProviderConfig):
      // proves the per-minute window without a CoinGecko capability
      // function. The monthly-gate call-path wiring is
      // CryptoData.coingeckoPrice (P9).
      return G.callProvider(providerId, url);
    },
    // Harness-only: the CoinGecko gateway-error mapper, so the
    // harness can prove every branch without stubbing the gateway.
    mapGatewayCoinGeckoError: G.mapGatewayCoinGeckoError,
    setProviderConfig: function (providerId, patch) {
      var cfg = G.PROVIDERS[providerId];
      if (!cfg || !patch) return false;
      if (patch.minIntervalMs !== undefined) cfg.minIntervalMs = patch.minIntervalMs;
      if (patch.budget) cfg.budget = patch.budget;
      if (patch.breaker) cfg.breaker = patch.breaker;
      if (patch.timeoutMs !== undefined) cfg.timeoutMs = patch.timeoutMs;
      return true;
    },
    setBreaker: function (providerId, patch) {
      // Breaker policy is per-provider config (PROVIDERS[id].breaker)
      // — the harness patches it here to prove configurability, and
      // proves the default by driving real failures.
      var cfg = G.PROVIDERS[providerId];
      if (!cfg) return null;
      if (patch) {
        if (patch.threshold !== undefined) cfg.breaker.threshold = patch.threshold;
        if (patch.cooldownMs !== undefined) cfg.breaker.cooldownMs = patch.cooldownMs;
      }
      return { threshold: cfg.breaker.threshold, cooldownMs: cfg.breaker.cooldownMs };
    },
    state: function () {
      return {
        consecFails: JSON.parse(JSON.stringify(G.consecFails)),
        breakerUntil: JSON.parse(JSON.stringify(G.breakerUntil)),
        lastNetworkAt: JSON.parse(JSON.stringify(G.lastNetworkAt))
      };
    },
    reset: function () {
      G.cacheMem = {};
      G.inFlight = {}; G.providerQueue = {}; G.lastNetworkAt = {};
      G.windowCalls = {}; G.consecFails = {}; G.breakerUntil = {};
      G.backoffUntil = {}; G.lastFailureInfo = {}; G.lastSuccessAt = {};
      G.transitInFlight = 0;
      G.coingeckoInFlight = 0;
      G.lastTransitOutcome = null;
      for (var i = G.TRANSIT_FALLBACKS.length - 1; i >= 0; i--) G.unregisterTransitProvider(G.TRANSIT_FALLBACKS[i].id);
      try { if (global.localStorage) global.localStorage.removeItem(G.CACHE_KEY); } catch (e) {}
      try { if (global.ApiRegistry && global.ApiRegistry.resetUsageForTest) global.ApiRegistry.resetUsageForTest(); } catch (e) {}
    }
  };
})(window);
