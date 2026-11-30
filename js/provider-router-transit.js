/* MTI6-GTADWIY-COCKPIT — Capability Router: Transitland quota, gateway errors, calls, normalizers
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
  // Transit (v116) — World Data → Transit/Transportation.
  //
  // Transitland is the PRIMARY transit provider, reached ONLY
  // through the server-side proxy (MTI6API.request to
  // transit.stopsNear / transit.departures — the key never leaves
  // the server). Globe and STAR consume the WorldData.transit*
  // capabilities below, never Transitland directly. The fallback
  // interface (registerTransitProvider) lets a later package add
  // a secondary provider without rewriting Globe or STAR; no
  // secondary is registered or selected in v1.
  //
  // Normalized records carry provenance (provider, originalSource,
  // observedAt, retrievedAt), freshness, and — for departures —
  // REALTIME vs SCHEDULED. A scheduled time is never presented
  // as a live prediction, and cached data is never presented as
  // LIVE. Transit observations are NOT canonical records: nothing
  // here touches WorldEngine, CockpitDB, or IndexedDB.
  // ------------------------------------------------------------------

  // Monthly quota snapshot (D3). `used` is this device's calls
  // this calendar month (ApiRegistry, persisted) plus transit
  // attempts started but not yet recorded. The Interline
  // dashboard is authoritative — this is this device's count
  // only. level "warning" at 75%, "critical" at 90%,
  // "exhausted" at 100% of the 4,000-call MTI6 budget.
  G.transitQuota = function transitQuota() {
    var used = 0;
    try {
      if (global.ApiRegistry && typeof global.ApiRegistry.getUsage === "function") {
        var all = global.ApiRegistry.getUsage();
        for (var i = 0; i < all.length; i++) {
          if (all[i].id === "transitland") { used = all[i].callsThisMonth || 0; break; }
        }
      }
    } catch (e) { used = 0; }
    used += G.transitInFlight;
    var fraction = G.TRANSIT_MONTHLY_BUDGET > 0 ? used / G.TRANSIT_MONTHLY_BUDGET : 0;
    var level = used >= G.TRANSIT_MONTHLY_BUDGET ? "exhausted"
      : fraction >= G.TRANSIT_QUOTA_CRITICAL_AT ? "critical"
      : fraction >= G.TRANSIT_QUOTA_WARN_AT ? "warning" : "ok";
    var quotaState = used >= G.TRANSIT_MONTHLY_BUDGET ? "QUOTA_EXHAUSTED"
      : level !== "ok" ? "QUOTA_WARNING" : "OK";
    return {
      used: used, budget: G.TRANSIT_MONTHLY_BUDGET,
      reserve: G.TRANSIT_MONTHLY_RESERVE,
      providerAllowance: G.TRANSIT_PROVIDER_ALLOWANCE,
      fraction: fraction, level: level, quotaState: quotaState,
      note: "MTI6 internal budget: " + G.TRANSIT_MONTHLY_BUDGET + " REST calls/month; " +
        G.TRANSIT_MONTHLY_RESERVE + "-call reserve untouched. This device's count only — the Interline dashboard is authoritative."
    };
  };

  // CoinGecko monthly quota (P3, U3(a)) — mirrors transitQuota()
  // exactly: used = this device's calls this calendar month
  // (ApiRegistry) + in-flight; the ruled internal budget (8,000
  // credits) governs, not the 10,000 provider allowance; the 2,000
  // reserve is never spent by the router.
  G.coingeckoQuota = function coingeckoQuota() {
    var used = 0;
    try {
      if (global.ApiRegistry && typeof global.ApiRegistry.getUsage === "function") {
        var all = global.ApiRegistry.getUsage();
        for (var i = 0; i < all.length; i++) {
          if (all[i].id === "coingecko") { used = all[i].callsThisMonth || 0; break; }
        }
      }
    } catch (e) { used = 0; }
    used += G.coingeckoInFlight;
    var fraction = G.COINGECKO_MONTHLY_BUDGET > 0 ? used / G.COINGECKO_MONTHLY_BUDGET : 0;
    var level = used >= G.COINGECKO_MONTHLY_BUDGET ? "exhausted"
      : fraction >= G.COINGECKO_QUOTA_CRITICAL_AT ? "critical"
      : fraction >= G.COINGECKO_QUOTA_WARN_AT ? "warning" : "ok";
    var quotaState = used >= G.COINGECKO_MONTHLY_BUDGET ? "QUOTA_EXHAUSTED"
      : level !== "ok" ? "QUOTA_WARNING" : "OK";
    return {
      used: used, budget: G.COINGECKO_MONTHLY_BUDGET,
      reserve: G.COINGECKO_MONTHLY_RESERVE,
      providerAllowance: G.COINGECKO_PROVIDER_ALLOWANCE,
      fraction: fraction, level: level, quotaState: quotaState,
      note: "MTI6 internal budget: " + G.COINGECKO_MONTHLY_BUDGET + " credits/month; " +
        G.COINGECKO_MONTHLY_RESERVE + "-credit reserve untouched. This device's count only — the CoinGecko dashboard is authoritative."
    };
  };

  // Quota snapshot for any provider: coingecko and transitland
  // return their specific quota functions; anything else reports
  // UNKNOWN_REQUIRES_VERIFICATION — never a number for a provider
  // with no ruled quota.
  G.quotaState = function quotaState(providerId) {
    if (providerId === "coingecko") return G.coingeckoQuota();
    if (providerId === "transitland") return G.transitQuota();
    return { providerId: providerId, quotaState: "UNKNOWN_REQUIRES_VERIFICATION", note: "No ruled quota for this provider." };
  };

  // Gateway error codes (api-client.js attaches .code + .status
  // to the thrown error) mapped onto the router's failure
  // vocabulary. The mapping is what lets the chain tell a missing
  // key, a provider quota refusal, and an unallowlisted action
  // apart instead of treating every gateway failure as OFFLINE.
  G.mapGatewayTransitError = function mapGatewayTransitError(err) {
    var code = err && err.code;
    var status = (err && err.status !== undefined && err.status !== null) ? err.status : null;
    var detail = (err && (err.detail || err.message)) || "";
    if (code === "AUTH_REQUIRED") {
      return G.failObj("AUTH_REQUIRED", 401,
        "Transitland rejected the request: no key is configured server-side or the key was rejected. " +
        "Check the TRANSITLAND_API_KEY Netlify variable — the key itself is never shown here.");
    }
    if (code === "RATE_LIMITED") {
      return G.failObj("RATE_LIMITED", 429,
        "Transitland refused the request: the provider's monthly quota is reached — requests are refused " +
        "until the next-month reset. See the Interline dashboard. (MTI6's own 4,000-call budget is separate.)");
    }
    if (code === "NOT_FOUND") {
      return G.failObj("NO_DATA", 404,
        "Transitland found nothing for that stop or point — the provider's answer, not a claim no transit exists there.");
    }
    if (code === "INVALID_REQUEST") {
      return G.failObj("INVALID_RESPONSE", 400,
        "MTI6 sent an invalid transit request and the gateway rejected it before calling Transitland — our bug, not the provider's.");
    }
    if (code === "UNSUPPORTED_ACTION") {
      return G.failObj("UNSUPPORTED", 400,
        "Transitland is not enabled in the gateway yet (owner decision D1) — the proxy allowlist does not " +
        "include this action, so no provider was called.");
    }
    if (code === "UPSTREAM_ERROR") {
      return G.failObj("OFFLINE", 502, "Transitland could not be reached or returned an unexpected error.");
    }
    return G.failObj("OFFLINE", status, detail || "the gateway request failed without a gateway error code");
  };

  // Gateway error codes (api-client.js attaches .code + .status
  // to the thrown error) mapped onto the router's failure
  // vocabulary for CoinGecko (P9) — mirrors
  // mapGatewayTransitError exactly: a missing key, a provider
  // quota refusal, and a miss are told apart instead of every
  // gateway failure becoming OFFLINE. QUOTA_EXHAUSTED is the
  // router's own monthly-budget state (coingeckoQuota): the proxy
  // never returns it, but the runner below fails with it before
  // any network attempt, and the mapper carries it through
  // unchanged for callers that route through here.
  G.mapGatewayCoinGeckoError = function mapGatewayCoinGeckoError(err) {
    var code = err && err.code;
    var status = (err && err.status !== undefined && err.status !== null) ? err.status : null;
    var detail = (err && (err.detail || err.message)) || "";
    if (code === "AUTH_REQUIRED") {
      return G.failObj("AUTH_REQUIRED", 401,
        "CoinGecko keyed proxy: AUTH_REQUIRED (no MTI6_COINGECKO_API_KEY on the server). " +
        "Check the MTI6_COINGECKO_API_KEY Netlify variable — the key itself is never shown here.");
    }
    if (code === "RATE_LIMITED") {
      return G.failObj("RATE_LIMITED", 429,
        "CoinGecko refused the request: the provider rate limit is reached — the client governor serves the cached value. See the CoinGecko dashboard.");
    }
    if (code === "QUOTA_EXHAUSTED") {
      return G.failObj("RATE_LIMITED", null,
        "MTI6 monthly CoinGecko budget (8,000 credits) is reached — the 2,000-credit reserve is untouched. No paid upgrade is ever made automatically.");
    }
    if (code === "NOT_FOUND") {
      return G.failObj("NO_DATA", 404,
        "CoinGecko found nothing for that asset — the provider's answer, not a claim the asset does not exist.");
    }
    if (code === "INVALID_REQUEST") {
      return G.failObj("INVALID_RESPONSE", 400,
        "MTI6 sent an invalid CoinGecko request and the gateway rejected it before calling CoinGecko — our bug, not the provider's.");
    }
    if (code === "UNSUPPORTED_ACTION") {
      return G.failObj("UNSUPPORTED", 400,
        "CoinGecko is not enabled in the gateway yet — the proxy allowlist does not include this action, so no provider was called.");
    }
    if (code === "UPSTREAM_ERROR") {
      return G.failObj("OFFLINE", 502, "CoinGecko could not be reached or returned an unexpected error.");
    }
    return G.failObj("OFFLINE", status, detail || "the gateway request failed without a gateway error code");
  };

  // One governed transit call (v116). Mirrors callProvider's §13
  // governor shape — breaker/backoff skip, per-minute budget,
  // serial queue with minimum interval — plus the D3 monthly
  // quota, decided INSIDE the queued run (after the interval
  // wait) so the count it reads is current and two queued calls
  // cannot both slip past 4,000. A quota-blocked call spends
  // nothing: no network attempt, no usage record. Genuine
  // failures feed noteFailure (breaker); UNSUPPORTED and NO_DATA
  // outcomes do not — they are chain advances, not provider
  // damage, exactly as the router treats them elsewhere.
  G.callTransitland = function callTransitland(action, payload) {
    var cfg = G.PROVIDERS["transitland"];
    var prev = G.providerQueue["transitland"] || Promise.resolve();
    var run = prev.then(function () {
      var skip = G.skipFailure("transitland");
      if (skip) throw G.failObj(skip.failureState, null, skip.detail);
      if (G.budgetExceeded("transitland")) {
        throw G.failObj("RATE_LIMITED", null,
          "governor: MTI6's per-minute call budget for Transitland (" + cfg.budget.calls + " calls / " +
          Math.round(cfg.budget.windowMs / 1000) + "s) is exhausted — the provider was not called");
      }
      var q = G.transitQuota();
      if (q.quotaState === "QUOTA_EXHAUSTED") {
        throw G.failObj("RATE_LIMITED", null,
          "MTI6 monthly transit budget (" + G.TRANSIT_MONTHLY_BUDGET + " REST calls) is reached — nonessential " +
          "Transitland calls are blocked; the " + G.TRANSIT_MONTHLY_RESERVE + "-call reserve is untouched. " +
          "No paid upgrade is ever made automatically.");
      }
      var wait = Math.max(0, (G.lastNetworkAt["transitland"] || 0) + cfg.minIntervalMs - G.nowMs());
      return new Promise(function (res) { setTimeout(res, wait); }).then(function () {
        G.lastNetworkAt["transitland"] = G.nowMs();
        (G.windowCalls["transitland"] = G.windowCalls["transitland"] || []).push(G.nowMs());
        G.transitInFlight += 1;
        if (!global.MTI6API || typeof global.MTI6API.request !== "function") {
          G.transitInFlight -= 1;
          throw G.failObj("OFFLINE", null, "gateway client (MTI6API) did not load — no transit call was made");
        }
        return global.MTI6API.request(action, payload).then(function (envelope) {
          G.transitInFlight -= 1;
          G.noteSuccess("transitland");
          try { if (global.ApiRegistry) global.ApiRegistry.record(cfg.registryId, true, 200); } catch (e) {}
          return envelope && envelope.data !== undefined ? envelope.data : envelope;
        }, function (err) {
          G.transitInFlight -= 1;
          var mapped = G.mapGatewayTransitError(err);
          var genuine = ["RATE_LIMITED", "TIMEOUT", "AUTH_REQUIRED", "OFFLINE", "INVALID_RESPONSE"]
            .indexOf(mapped.failureState) !== -1;
          if (genuine) G.noteFailure("transitland", mapped.failureState, mapped.status);
          try { if (global.ApiRegistry) global.ApiRegistry.record(cfg.registryId, false, mapped.status); } catch (e) {}
          throw mapped;
        });
      });
    });
    G.providerQueue["transitland"] = run.then(function () {}, function () {});
    return run;
  };

  // Normalized MTI6 transit records. Field names are the
  // Transitland REST OpenAPI schema's (verified 2026-11-17 —
  // https://transit.land/api/v2/rest/openapi.json), not guesses:
  // stops carry onestop_id / stop_name / geometry.coordinates
  // [lon, lat] / routes[]; a departure carries departure.
  // {scheduled, scheduled_local, estimated, estimated_local} /
  // departure_time / date / service_date / stop_headsign /
  // schedule_relationship / trip.{route.{onestop_id,
  // route_short_name, route_long_name, agency.{agency_name}}}.
  // Every read is defensive — a missing field is null, never
  // invented. Link by Onestop ID only; internal integer IDs are
  // ephemeral and are never stored.
  G.normalizeTransitStop = function normalizeTransitStop(raw, retrievedAtMs) {
    if (!raw || typeof raw !== "object") return null;
    var onestopId = typeof raw.onestop_id === "string" ? raw.onestop_id : null;
    var name = typeof raw.stop_name === "string" ? raw.stop_name : null;
    var coords = raw.geometry && Array.isArray(raw.geometry.coordinates) ? raw.geometry.coordinates : null;
    var lat = coords && G.isNum(coords[1]) ? coords[1] : (G.isNum(raw.stop_lat) ? raw.stop_lat : null);
    var lon = coords && G.isNum(coords[0]) ? coords[0] : (G.isNum(raw.stop_lon) ? raw.stop_lon : null);
    if (!onestopId && !name) return null;
    var routes = [];
    if (Array.isArray(raw.routes)) {
      raw.routes.forEach(function (r) {
        if (!r || typeof r !== "object") return;
        routes.push({
          onestopId: typeof r.onestop_id === "string" ? r.onestop_id : null,
          shortName: typeof r.route_short_name === "string" ? r.route_short_name : null,
          longName: typeof r.route_long_name === "string" ? r.route_long_name : null,
          agencyName: r.agency && typeof r.agency.agency_name === "string" ? r.agency.agency_name : null
        });
      });
    }
    return {
      kind: "TRANSIT_STOP",
      onestopId: onestopId, name: name, lat: lat, lon: lon,
      distanceM: G.isNum(raw.distance) ? raw.distance : null,
      feedOnestopId: typeof raw.feed_onestop_id === "string" ? raw.feed_onestop_id : null,
      routesServing: routes,
      provider: "Transitland", originalSource: "Transitland REST API",
      observedAt: G.iso(retrievedAtMs), retrievedAt: G.iso(retrievedAtMs),
      freshness: "CURRENT",
      attribution: "Transitland + per-agency data (see the stop's feed)"
    };
  };

  G.normalizeTransitDeparture = function normalizeTransitDeparture(raw, stopKey, stopName, retrievedAtMs) {
    if (!raw || typeof raw !== "object") return null;
    // schedule_relationship STATIC means no GTFS-RT data was
    // matched (schema). CANCELED / SKIPPED / NO_DATA / DELETED
    // are not departures — they are dropped, never shown as
    // leaving.
    var rel = typeof raw.schedule_relationship === "string" ? raw.schedule_relationship : null;
    if (rel === "CANCELED" || rel === "SKIPPED" || rel === "NO_DATA" || rel === "DELETED") return null;
    var dep = raw.departure && typeof raw.departure === "object" ? raw.departure : null;
    var scheduled = dep && typeof dep.scheduled_local === "string" ? dep.scheduled_local
      : dep && typeof dep.scheduled === "string" ? dep.scheduled
      : typeof raw.departure_time === "string" ? raw.departure_time : null;
    var estimated = dep && typeof dep.estimated_local === "string" ? dep.estimated_local
      : dep && typeof dep.estimated === "string" ? dep.estimated : null;
    // REALTIME only when the response carries an estimated time.
    // A scheduled time without an estimate is SCHEDULED — never
    // presented as a live prediction. If realtime disappears, the
    // schedule survives labelled SCHEDULED.
    var timeKind = estimated ? "REALTIME" : "SCHEDULED";
    var displayTime = estimated || scheduled;
    if (!displayTime) return null; // no usable time — never invented
    var trip = raw.trip && typeof raw.trip === "object" ? raw.trip : null;
    var route = trip && trip.route && typeof trip.route === "object" ? trip.route : null;
    return {
      kind: "TRANSIT_DEPARTURE",
      stopKey: stopKey, stopName: stopName || null,
      routeOnestopId: route && typeof route.onestop_id === "string" ? route.onestop_id : null,
      routeShortName: route && typeof route.route_short_name === "string" ? route.route_short_name : null,
      routeLongName: route && typeof route.route_long_name === "string" ? route.route_long_name : null,
      agencyName: route && route.agency && typeof route.agency.agency_name === "string" ? route.agency.agency_name : null,
      headsign: typeof raw.stop_headsign === "string" ? raw.stop_headsign
        : trip && typeof trip.trip_headsign === "string" ? trip.trip_headsign : null,
      directionId: trip && typeof trip.direction_id === "number" ? trip.direction_id : null,
      scheduledTime: scheduled, realtimeTime: estimated, displayTime: displayTime,
      timeKind: timeKind,
      serviceDate: typeof raw.service_date === "string" ? raw.service_date
        : typeof raw.date === "string" ? raw.date : null,
      scheduleRelationship: rel,
      estimatedDelaySecs: dep && typeof dep.estimated_delay === "number" ? dep.estimated_delay : null,
      provider: "Transitland", originalSource: "Transitland REST API",
      observedAt: G.iso(retrievedAtMs), retrievedAt: G.iso(retrievedAtMs),
      freshness: "CURRENT",
      attribution: "Transitland + per-agency data (see the trip's feed)"
    };
  };
})(window);
