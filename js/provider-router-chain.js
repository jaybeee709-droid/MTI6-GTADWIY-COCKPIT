/* MTI6-GTADWIY-COCKPIT — Capability Router: observation, chain runner, health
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
  // Normalized observation + result assembly (§20).
  // ------------------------------------------------------------------
  G.obsSeq = 0;
  G.observation = function observation(capability, subjectId, fields) {
    G.obsSeq += 1;
    return {
      observationId: capability + ":" + subjectId + ":" + fields.retrievedAtMs + ":" + G.obsSeq,
      domain: capability,
      subjectId: subjectId,
      value: (fields.value === undefined ? null : fields.value),
      unit: (fields.unit === undefined ? null : fields.unit),
      provider: fields.providerName,
      originalSource: fields.originalSource || fields.providerName,
      observedAt: fields.observedAt || G.iso(fields.retrievedAtMs),
      retrievedAt: G.iso(fields.retrievedAtMs),
      freshnessState: fields.freshnessState || "CURRENT",
      sourceState: "CONNECTED",
      location: fields.location || null,
      verificationState: "UNVERIFIED",
      rawReference: fields.rawReference || null,
      details: fields.details || {}
    };
  };

  G.baseResult = function baseResult(capability, subjectId) {
    return {
      capability: capability,
      subjectId: subjectId,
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
      note: null,
      mode: "FAST",
      corroboration: null,
      sources: null
    };
  };

  // Chain-exhaustion tail shared by FAST and CORROBORATE (§1, §12):
  // a cached result is served as LAST_KNOWN — with a STALE outcome
  // recorded against the original provider, since the served data
  // is past its freshness window — and with no cache the answer is
  // an honest NO_DATA. A cache hit is NEVER relabelled CURRENT.
  G.exhaustedResult = function exhaustedResult(capability, subjectId, cached, policy, failures) {
    if (cached) {
      var last = G.cachedResult(cached, policy.ttlMs, "LAST_KNOWN");
      last.failures = failures.concat([G.failure(last.providerId || "cache", "STALE",
        "the served result is the last known reading from " + (last.provider || "cache") +
        ", past this capability's freshness window — labelled LAST_KNOWN, never as current")]);
      last.note = (last.note ? last.note + " " : "") +
        "Every provider in the chain failed just now; this is the LAST KNOWN result from " +
        (last.provider || "cache") + " — labelled as such, never as current.";
      return last;
    }
    var none = G.baseResult(capability, subjectId);
    none.failures = failures;
    none.note = "No provider in the chain could answer and no cached result exists — NO DATA. Nothing is shown in its place.";
    return none;
  };

  // CORROBORATE comparison (§10): majority is not truth — the
  // router reports AGREEMENT or CONFLICTED and preserves every
  // source either way. Only weather has a defined comparison
  // today (temperature, unit-normalized to °C, 3°C tolerance);
  // other capabilities report NOT_COMPARABLE with all sources
  // preserved rather than inventing an equivalence.
  G.compareSources = function compareSources(capability, sources) {
    if (capability !== "weather") return "NOT_COMPARABLE";
    var temps = [];
    for (var i = 0; i < sources.length; i++) {
      var o = sources[i].observations[0];
      if (!o || typeof o.value !== "number") return "NOT_COMPARABLE";
      var c = o.unit === "°F" ? (o.value - 32) * 5 / 9 : (o.unit === "°C" ? o.value : null);
      if (c === null) return "NOT_COMPARABLE";
      temps.push(c);
    }
    var spread = Math.max.apply(null, temps) - Math.min.apply(null, temps);
    return spread <= 3 ? "AGREEMENT" : "CONFLICTED";
  };

  // CORROBORATE mode (§10, owner refinement 2026-11-16): query the
  // chain's providers in PARALLEL, compare, and return AGREEMENT
  // or CONFLICTED with ALL sources preserved — never a silent
  // majority vote. The headline observations are the first chain
  // provider's (chain order is policy); every answerer is in
  // result.sources with its own observations and times. One
  // answerer = SINGLE_SOURCE (labelled, not dressed as agreement).
  // Corroboration always asks fresh — it does not take the
  // min-fresh cache shortcut — but it writes the cache and falls
  // back to LAST_KNOWN if nobody answers.
  G.runCorroborate = function runCorroborate(capability, subjectId, cacheKey, chain, policy, opts) {
    var cached = G.cacheGet(cacheKey);
    var attempts = chain.map(function (step) {
      var skip = G.skipFailure(step.providerId);
      if (skip) return Promise.resolve({ step: step, skip: skip });
      return Promise.resolve().then(function () { return step.run(G.nowMs()); }).then(
        function (out) { return { step: step, out: out }; },
        function (err) { return { step: step, err: err }; });
    });
    return Promise.all(attempts).then(function (settled) {
      var failures = [], sources = [];
      settled.forEach(function (s) {
        if (s.skip) { failures.push(s.skip); return; }
        if (s.err) {
          failures.push(G.failure(s.step.providerId, s.err.failureState || "OFFLINE",
            s.err.detail || s.err.message || "", s.err.status));
          return;
        }
        var obs = s.out.observations || [];
        if (!obs.length && s.out.emptyIsFailure) {
          failures.push(G.failure(s.step.providerId, "NO_DATA",
            "the provider answered but returned no usable observation for this request"));
          return;
        }
        sources.push({
          providerId: s.step.providerId,
          provider: G.PROVIDERS[s.step.providerId].name,
          originalSource: s.out.originalSource || G.PROVIDERS[s.step.providerId].name,
          observedAt: s.out.observedAt || null,
          observations: obs,
          note: s.out.note || null
        });
      });
      if (!sources.length) return G.exhaustedResult(capability, subjectId, cached, policy, failures);
      var primary = sources[0];
      var result = G.baseResult(capability, subjectId);
      result.mode = "CORROBORATE";
      result.observations = primary.observations;
      result.provider = primary.provider;
      result.providerId = primary.providerId;
      result.originalSource = primary.originalSource;
      result.observedAt = primary.observedAt || G.iso(G.nowMs());
      result.retrievedAt = G.iso(G.nowMs());
      result.freshnessState = "CURRENT";
      result.sourceState = "CONNECTED";
      result.fallbackPosition = chain.map(function (s) { return s.providerId; }).indexOf(primary.providerId);
      result.healthState = G.healthOf(primary.providerId).state;
      result.failures = failures;
      result.sources = sources;
      result.corroboration = sources.length === 1 ? "SINGLE_SOURCE" : G.compareSources(capability, sources);
      result.note = result.corroboration === "CONFLICTED"
        ? "Sources disagree — every answering source is preserved in this result; no majority was taken as truth (§10)."
        : (result.corroboration === "AGREEMENT"
          ? "The answering sources agree within this capability's comparison tolerance; every source is preserved."
          : "Corroboration state: " + result.corroboration + " — every answering source is preserved.");
      G.cachePut(cacheKey, result);
      return result;
    });
  };

  // Run one capability's fallback chain (§1). chain: [{providerId,
  // run: fn(retrievedAtMs) -> Promise<{observations, observedAt,
  // originalSource, note, emptyIsFailure}>}]. policy comes from
  // CAPABILITY_POLICIES. opts.mode: "FAST" (default — primary,
  // fallback only on failure/unsupported) or "CORROBORATE" (§10).
  G.runChain = function runChain(capability, subjectId, cacheKey, chain, policy, opts) {
    opts = opts || {};
    if (opts.mode === "CORROBORATE") {
      return G.runCorroborate(capability, subjectId, cacheKey, chain, policy, opts);
    }
    if (G.inFlight[cacheKey]) return G.inFlight[cacheKey];
    var promise = Promise.resolve((function () {
      var cached = G.cacheGet(cacheKey);
      // §13 minimum useful refresh: a very recent success is served
      // from cache instead of re-asking the providers — unless the
      // caller explicitly asked for a fresh attempt (forceFresh,
      // the Search This Area pattern). A minFreshMs of 0 means the
      // capability ALWAYS re-asks (transitDepartures, v116): without
      // the > 0 guard, a second call in the same millisecond as the
      // cache write (age 0 <= 0) would be served from cache as
      // CURRENT — exactly what departures must never do.
      if (cached && !opts.forceFresh && policy.minFreshMs > 0 && (G.nowMs() - cached.storedAt) <= policy.minFreshMs) {
        var fresh = G.cachedResult(cached, policy.ttlMs, "CACHE");
        fresh.note = (fresh.note ? fresh.note + " " : "") +
          "Served from cache — within this capability's minimum useful refresh interval, so no provider was re-asked.";
        return Promise.resolve(fresh);
      }
      var failures = [];
      var attempt = function (idx) {
        if (idx >= chain.length) {
          // Chain exhausted -> valid cache / LAST KNOWN (§1, §12).
          return G.exhaustedResult(capability, subjectId, cached, policy, failures);
        }
        var step = chain[idx];
        var skip = G.skipFailure(step.providerId);
        if (skip) {
          failures.push(skip);
          return attempt(idx + 1);
        }
        var retrievedAtMs = G.nowMs();
        // Promise.resolve().then(...) so an adapter that throws
        // synchronously (e.g. an unmapped-network guard) becomes a
        // chain failure, never an exception escaping the router.
        return Promise.resolve().then(function () { return step.run(retrievedAtMs); }).then(function (out) {
          var observations = out.observations || [];
          if (!observations.length && out.emptyIsFailure) {
            failures.push(G.failure(step.providerId, "NO_DATA",
              "the provider answered but returned no usable observation for this request"));
            return attempt(idx + 1);
          }
          var cfg = G.PROVIDERS[step.providerId];
          var result = G.baseResult(capability, subjectId);
          result.observations = observations;
          result.provider = cfg.name;
          result.providerId = step.providerId;
          result.originalSource = out.originalSource || cfg.name;
          result.observedAt = out.observedAt || G.iso(retrievedAtMs);
          result.retrievedAt = G.iso(retrievedAtMs);
          result.freshnessState = "CURRENT";
          result.sourceState = "CONNECTED";
          result.fallbackPosition = idx;
          result.healthState = G.healthOf(step.providerId).state;
          result.failures = failures;
          result.note = out.note || null;
          G.cachePut(cacheKey, result);
          return result;
        }, function (err) {
          failures.push(G.failure(step.providerId, err.failureState || "OFFLINE",
            err.detail || err.message || "", err.status));
          return attempt(idx + 1);
        });
      };
      return attempt(0);
    })());
    G.inFlight[cacheKey] = promise;
    promise.then(function () { delete G.inFlight[cacheKey]; }, function () { delete G.inFlight[cacheKey]; });
    return promise;
  };

  // ------------------------------------------------------------------
  // Health (§17) — measured from ApiRegistry outcomes + breaker state.
  // ------------------------------------------------------------------
  G.usageFor = function usageFor(registryId) {
    try {
      if (!global.ApiRegistry || typeof global.ApiRegistry.getUsage !== "function") return null;
      var all = global.ApiRegistry.getUsage();
      for (var i = 0; i < all.length; i++) if (all[i].id === registryId) return all[i];
    } catch (e) {}
    return null;
  };
  G.healthOf = function healthOf(providerId) {
    var cfg = G.PROVIDERS[providerId];
    var u = G.usageFor(cfg.registryId);
    var lf = G.lastFailureInfo[providerId] || null;
    var lastSuccess = G.lastSuccessAt[providerId] || (u && u.lastOk ? Date.parse(u.lastOk) : null);
    var state = "UNKNOWN";
    if (G.breakerUntil[providerId] && G.nowMs() < G.breakerUntil[providerId]) state = "DEGRADED";
    else if (lf && (!lastSuccess || lf.at >= lastSuccess)) {
      if (lf.failureState === "RATE_LIMITED") state = "RATE_LIMITED";
      else if (lf.failureState === "AUTH_REQUIRED") state = "AUTH_REQUIRED";
      else state = "OFFLINE";
    } else if (lastSuccess) state = "HEALTHY";
    return {
      id: providerId,
      name: cfg.name,
      state: state,
      costState: cfg.costState,
      lastSuccess: lastSuccess ? G.iso(lastSuccess) : null,
      lastFailure: lf ? { at: G.iso(lf.at), failureState: lf.failureState, status: lf.status } : null,
      consecutiveFailures: G.consecFails[providerId] || 0,
      breakerOpen: !!(G.breakerUntil[providerId] && G.nowMs() < G.breakerUntil[providerId]),
      callsToday: u ? u.callsToday : 0,
      successToday: u ? u.success : 0,
      failToday: u ? u.fail : 0
    };
  };
  G.health = function health() {
    var out = {};
    Object.keys(G.PROVIDERS).forEach(function (id) { out[id] = G.healthOf(id); });
    return out;
  };
})(window);
