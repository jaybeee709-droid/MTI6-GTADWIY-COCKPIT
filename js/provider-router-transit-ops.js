/* MTI6-GTADWIY-COCKPIT — Capability Router: Transitland stops/departures, registry, state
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


  // Transit adapters — chain steps in the same shape as every
  // other adapter: run(retrievedAtMs) -> {observations,
  // observedAt, originalSource, note, emptyIsFailure}. An empty
  // stop/departure list is emptyIsFailure: the provider answered
  // with nothing usable for the query, so the chain records
  // NO_DATA with the query named (subjectId) rather than a
  // CURRENT result with zero observations.
  G.transitlandStops = function transitlandStops(lat, lon, args) {
    return function (retrievedAtMs) {
      var payload = { lat: lat, lon: lon };
      if (args.radius !== undefined) payload.radius = args.radius;
      if (args.limit !== undefined) payload.limit = args.limit;
      payload.include_routes = true;
      return G.callTransitland("transit.stopsNear", payload).then(function (data) {
        if (!data || !Array.isArray(data.stops)) {
          throw G.failObj("INVALID_RESPONSE", 200, "Transitland returned no stop list");
        }
        var observations = [];
        data.stops.forEach(function (s) {
          var rec = G.normalizeTransitStop(s, retrievedAtMs);
          if (!rec) return;
          observations.push(G.observation("transitStops", rec.onestopId || rec.name || (lat.toFixed(2) + "," + lon.toFixed(2)), {
            value: rec.name, unit: null,
            providerName: "Transitland", originalSource: "Transitland REST API",
            observedAt: rec.observedAt, retrievedAtMs: retrievedAtMs,
            location: (rec.lat !== null && rec.lon !== null) ? { lat: rec.lat, lon: rec.lon } : null,
            rawReference: rec.onestopId,
            details: { transitRecord: rec }
          }));
        });
        return {
          observations: observations,
          observedAt: G.iso(retrievedAtMs),
          originalSource: "Transitland REST API",
          emptyIsFailure: true,
          note: observations.length
            ? "Stops near this point from Transitland (Onestop IDs; routes serving each stop where the response names them)."
            : "Transitland answered: no stops in this radius — the provider's answer, not a claim no transit exists here."
        };
      });
    };
  };

  G.transitlandDepartures = function transitlandDepartures(stopKey, args) {
    return function (retrievedAtMs) {
      var payload = { stop_key: stopKey };
      if (args.relativeDate) payload.relative_date = args.relativeDate;
      if (args.limit !== undefined) payload.limit = args.limit;
      return G.callTransitland("transit.departures", payload).then(function (data) {
        if (!data || !Array.isArray(data.stops)) {
          throw G.failObj("INVALID_RESPONSE", 200, "Transitland returned no stop list");
        }
        var stop = data.stops[0] || null;
        var stopName = stop && typeof stop.stop_name === "string" ? stop.stop_name : null;
        var rawDeps = stop && Array.isArray(stop.departures) ? stop.departures : [];
        var realtime = 0, scheduled = 0;
        var observations = [];
        rawDeps.forEach(function (d) {
          var rec = G.normalizeTransitDeparture(d, stopKey, stopName, retrievedAtMs);
          if (!rec) return;
          if (rec.timeKind === "REALTIME") realtime += 1; else scheduled += 1;
          observations.push(G.observation("transitDepartures", stopKey + ":" + (rec.displayTime || ""), {
            value: rec.displayTime, unit: null,
            providerName: "Transitland", originalSource: "Transitland REST API",
            observedAt: rec.observedAt, retrievedAtMs: retrievedAtMs,
            location: null,
            rawReference: stopKey,
            details: { transitRecord: rec }
          }));
        });
        return {
          observations: observations,
          observedAt: G.iso(retrievedAtMs),
          originalSource: "Transitland REST API",
          emptyIsFailure: true,
          note: observations.length
            ? observations.length + " departure" + (observations.length === 1 ? "" : "s") + " from " + (stopName || stopKey) +
              ": " + realtime + " realtime, " + scheduled + " scheduled. Scheduled times are the published timetable, not live predictions" +
              (scheduled > 0 && realtime === 0 ? " — schedule only, no live data for this feed." : ".")
            : "Transitland answered: no departures for this stop in the requested window — the provider's answer, not a claim no service exists."
        };
      });
    };
  };

  // Effective transit chain: CHAINS base policy plus any
  // registered secondary, in registration order. v1: exactly
  // ["transitland"].
  G.transitChainIds = function transitChainIds(capability) {
    var ids = (G.CHAINS[capability] || []).slice();
    for (var i = 0; i < G.TRANSIT_FALLBACKS.length; i++) ids.push(G.TRANSIT_FALLBACKS[i].id);
    return ids;
  };
  G.transitFallbackIds = function transitFallbackIds() {
    return G.TRANSIT_FALLBACKS.map(function (d) { return d.id; });
  };
  G.transitChainSteps = function transitChainSteps(capability, args) {
    return G.transitChainIds(capability).map(function (id) {
      var runner = G.RUNNERS[capability] && G.RUNNERS[capability][id];
      if (runner) return { providerId: id, run: runner(args) };
      var def = null;
      for (var i = 0; i < G.TRANSIT_FALLBACKS.length; i++) {
        if (G.TRANSIT_FALLBACKS[i].id === id) def = G.TRANSIT_FALLBACKS[i];
      }
      if (!def) {
        return { providerId: id, run: function () { throw G.failObj("UNSUPPORTED", null, "no adapter is registered for transit provider \"" + id + "\""); } };
      }
      var run = null;
      try { run = def.adapter(capability, args); } catch (e) { run = null; }
      if (typeof run !== "function") {
        return { providerId: id, run: function () { throw G.failObj("UNSUPPORTED", null, def.name + " does not serve the " + capability + " capability"); } };
      }
      return { providerId: id, run: run };
    });
  };

  // Provider / fallback registration interface (owner fallback
  // direction, 2026-11-17). A later package registers a secondary
  // transit provider here; the v1 chain then asks it when the
  // primary fails, without rewriting Globe or STAR. NO secondary
  // is registered in v1. The def's adapter receives (capability,
  // args) and returns a run factory in the same shape as every
  // other chain step, or null when the provider does not serve
  // that capability (recorded UNSUPPORTED). Registration creates
  // the PROVIDERS entry the chain, breaker, and health() need;
  // unregistering removes it. The adapter author owns the
  // secondary's own network governance: the chain's breaker /
  // backoff skip applies to the provider id, but only calls made
  // through callProvider / callTransitland feed noteFailure and
  // the per-minute budget — a later package wiring a real
  // secondary must route its network calls through those governed
  // primitives or document its own equivalent.
  G.registerTransitProvider = function registerTransitProvider(def) {
    if (!def || typeof def !== "object") return false;
    if (typeof def.id !== "string" || !def.id || def.id === "transitland") return false;
    if (typeof def.name !== "string" || !def.name) return false;
    if (typeof def.adapter !== "function") return false;
    for (var i = 0; i < G.TRANSIT_FALLBACKS.length; i++) {
      if (G.TRANSIT_FALLBACKS[i].id === def.id) return false;
    }
    if (G.PROVIDERS[def.id]) return false;
    G.TRANSIT_FALLBACKS.push({ id: def.id, name: def.name, costState: def.costState || "UNKNOWN", adapter: def.adapter });
    G.PROVIDERS[def.id] = {
      name: def.name, registryId: def.registryId || def.id,
      costState: def.costState || "UNKNOWN",
      minIntervalMs: G.isNum(def.minIntervalMs) ? def.minIntervalMs : 500,
      budget: def.budget || { calls: 60, windowMs: 60 * 1000 },
      budgetNote: "Registered transit fallback — budget is MTI6's, not the provider's figure.",
      timeoutMs: G.isNum(def.timeoutMs) ? def.timeoutMs : 10000,
      breaker: def.breaker || { threshold: 3, cooldownMs: 5 * 60 * 1000 }
    };
    return true;
  };
  G.unregisterTransitProvider = function unregisterTransitProvider(id) {
    for (var i = 0; i < G.TRANSIT_FALLBACKS.length; i++) {
      if (G.TRANSIT_FALLBACKS[i].id === id) {
        G.TRANSIT_FALLBACKS.splice(i, 1);
        delete G.PROVIDERS[id];
        return true;
      }
    }
    return false;
  };
  G.transitProviders = function transitProviders() {
    var list = [{ id: "transitland", name: G.PROVIDERS["transitland"].name, role: "PRIMARY",
      costState: G.PROVIDERS["transitland"].costState, status: G.transitProviderState().state }];
    G.TRANSIT_FALLBACKS.forEach(function (d) {
      list.push({ id: d.id, name: d.name, role: "SECONDARY", costState: d.costState || "UNKNOWN", status: "REGISTERED" });
    });
    return list;
  };

  // Provider state derivation (owner direction: the eight states,
  // exactly). Precedence is operative severity, not recency: a
  // quota block outranks everything; a served LAST_KNOWN result
  // outranks the breaker that caused it (what you are seeing is
  // cached — the failures list names the breaker); a secondary
  // answer outranks a primary failure; a provider 429 is quota
  // exhaustion, not a generic error; a quota warning rides along
  // on a live success rather than hiding it.
  G.deriveTransitState = function deriveTransitState(result, q) {
    if (result.transitState === "QUOTA_EXHAUSTED") return "QUOTA_EXHAUSTED";
    if (result.fromCache === true && result.freshnessState === "LAST_KNOWN") return "CACHE_ACTIVE";
    if (result.fallbackPosition !== null && result.fallbackPosition !== undefined && result.fallbackPosition > 0 &&
        result.providerId && result.providerId !== "transitland") return "FALLBACK_ACTIVE";
    if (G.breakerUntil["transitland"] && G.nowMs() < G.breakerUntil["transitland"]) return "DEGRADED";
    var failures = result.failures || [];
    var hasRateLimited429 = failures.some(function (f) { return f.failureState === "RATE_LIMITED" && f.status === 429; });
    if (hasRateLimited429) return "QUOTA_EXHAUSTED";
    var hasProviderError = failures.some(function (f) {
      return ["AUTH_REQUIRED", "OFFLINE", "TIMEOUT", "INVALID_RESPONSE"].indexOf(f.failureState) !== -1;
    });
    if (hasProviderError) return "PROVIDER_ERROR";
    if (!(result.observations && result.observations.length)) {
      var hasNoData = failures.some(function (f) {
        return f.failureState === "NO_DATA" || f.failureState === "UNSUPPORTED";
      });
      if (hasNoData || failures.length === 0) return "NO_DATA";
    }
    if (q && q.quotaState === "QUOTA_WARNING") return "QUOTA_WARNING";
    if (result.observations && result.observations.length) return "PRIMARY_AVAILABLE";
    return "NO_DATA";
  };
  G.transitStateDetail = function transitStateDetail(result) {
    switch (result.transitState) {
      case "QUOTA_EXHAUSTED": return "Monthly transit budget reached — nonessential Transitland calls are blocked; the reserve is untouched.";
      case "CACHE_ACTIVE": return "Transitland failed just now; showing the last known result, labelled as such — never as live.";
      case "FALLBACK_ACTIVE": return "The primary provider failed; a registered secondary answered instead. Provenance names the secondary.";
      case "DEGRADED": return "Transitland's circuit breaker is open after consecutive failures — skipped until a controlled recheck.";
      case "QUOTA_WARNING": return "Monthly transit budget is past its warning threshold — calls continue, with the warning shown.";
      case "PROVIDER_ERROR": return "Transitland errored on the last attempt — see the failures list for the cause.";
      case "NO_DATA": return "Transitland answered with no usable data for this query, and no cached result exists.";
      default: return "Transitland answered live.";
    }
  };
  // Every transit capability result carries its provider state,
  // its quota snapshot, and its fallback shape — panels never
  // have to infer them.
  G.attachTransitState = function attachTransitState(result, capability) {
    var q = G.transitQuota();
    result.quota = q;
    result.fallback = {
      primary: "transitland",
      secondary: G.transitFallbackIds(),
      cacheServed: result.fromCache === true
    };
    result.transitState = G.deriveTransitState(result, q);
    G.lastTransitOutcome = {
      state: result.transitState, at: G.iso(G.nowMs()), quota: q,
      provider: result.provider || "Transitland",
      detail: G.transitStateDetail(result)
    };
    return result;
  };
  // Monthly-budget block (D3): zero network calls, zero usage
  // recorded. The result is honest NO_DATA with the block named.
  G.quotaBlockedResult = function quotaBlockedResult(capability, subjectId, q) {
    var r = G.baseResult(capability, subjectId);
    r.failures = [G.failure("transitland", "RATE_LIMITED",
      "MTI6's monthly transit budget (" + G.TRANSIT_MONTHLY_BUDGET + " REST calls) is reached — nonessential Transitland calls are blocked. The " +
      G.TRANSIT_MONTHLY_RESERVE + "-call reserve is untouched. No paid upgrade is ever made automatically; the Interline dashboard is authoritative for remaining quota.")];
    r.note = "Monthly transit budget reached — no Transitland call was made. Cached results (where fresh) are still served; anything else is NO DATA until the next-month reset.";
    r.quota = q;
    r.fallback = { primary: "transitland", secondary: G.transitFallbackIds(), cacheServed: false };
    r.transitState = "QUOTA_EXHAUSTED";
    G.lastTransitOutcome = { state: "QUOTA_EXHAUSTED", at: G.iso(G.nowMs()), quota: q,
      provider: "Transitland",
      detail: "MTI6 monthly transit budget reached (" + q.used + " / " + G.TRANSIT_MONTHLY_BUDGET + " calls this device this month)." };
    return r;
  };
  // Current provider state for panels / health: the most recent
  // transit outcome, or PRIMARY_AVAILABLE before any call (the
  // provider is configured behind the proxy; no failure recorded).
  G.transitProviderState = function transitProviderState() {
    var q = G.transitQuota();
    if (G.lastTransitOutcome) {
      return { state: G.lastTransitOutcome.state, at: G.lastTransitOutcome.at, quota: q,
        provider: G.lastTransitOutcome.provider || "Transitland",
        detail: G.lastTransitOutcome.detail || "" };
    }
    var state = q.quotaState === "QUOTA_EXHAUSTED" ? "QUOTA_EXHAUSTED"
      : q.quotaState === "QUOTA_WARNING" ? "QUOTA_WARNING" : "PRIMARY_AVAILABLE";
    return { state: state, at: null, quota: q, provider: "Transitland",
      detail: state === "PRIMARY_AVAILABLE"
        ? "Transitland is configured behind the proxy; no transit call made yet this session."
        : "Monthly transit budget is " + (state === "QUOTA_EXHAUSTED" ? "reached" : "past its warning threshold") +
          " (" + q.used + " / " + G.TRANSIT_MONTHLY_BUDGET + " calls this device this month)." };
  };

  // Client-side input validation for transitStops — mirrors the
  // proxy's server-side bounds so bad input spends no call.
  G.transitStopsArgs = function transitStopsArgs(lat, lon, opts) {
    if (!G.validLatLon(lat, lon)) return { error: "Invalid coordinates — no provider was called." };
    var args = { lat: lat, lon: lon };
    if (opts && opts.radius !== undefined) {
      if (!G.isNum(opts.radius) || opts.radius <= 0 || opts.radius > 10000) {
        return { error: "radius must be a number greater than 0 and at most 10000 (meters) — no provider was called." };
      }
      args.radius = opts.radius;
    }
    if (opts && opts.limit !== undefined) {
      if (!G.isNum(opts.limit) || Math.floor(opts.limit) !== opts.limit || opts.limit < 1 || opts.limit > 50) {
        return { error: "limit must be an integer between 1 and 50 — no provider was called." };
      }
      args.limit = opts.limit;
    }
    return args;
  };

  // ------------------------------------------------------------------
  // Public capability surface (§19). Capabilities, never providers.
  // ------------------------------------------------------------------
  G.validLatLon = function validLatLon(lat, lon) { return G.isNum(lat) && G.isNum(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180; };
  G.invalidResult = function invalidResult(capability, subjectId, note) {
    var r = G.baseResult(capability, subjectId);
    r.note = note;
    return Promise.resolve(r);
  };
})(window);
