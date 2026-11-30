/* MTI6-GTADWIY-COCKPIT — Capability Router: governor, cache, fetch engine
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
             // providerId -> ms epoch

  G.nowMs = function nowMs() { return Date.now(); };
  G.iso = function iso(ms) { return new Date(ms).toISOString(); };
  G.isNum = function isNum(v) { return typeof v === "number" && isFinite(v); };

  G.failure = function failure(providerId, failureState, detail, status) {
    var cfg = G.PROVIDERS[providerId];
    return {
      provider: cfg ? cfg.name : providerId,
      providerId: providerId,
      failureState: failureState,
      detail: detail || "",
      status: (status === undefined ? null : status)
    };
  };
  G.failObj = function failObj(failureState, status, detail) {
    var e = new Error(detail || failureState);
    e.failureState = failureState;
    e.status = (status === undefined ? null : status);
    e.detail = detail || "";
    return e;
  };

  // ------------------------------------------------------------------
  // Cache (§12). Entries keep the original provider + times forever.
  // ------------------------------------------------------------------
  G.loadCache = function loadCache() {
    if (G.cacheMem) return G.cacheMem;
    G.cacheMem = {};
    try {
      var raw = global.localStorage && global.localStorage.getItem(G.CACHE_KEY);
      var parsed = raw ? JSON.parse(raw) : {};
      if (parsed && typeof parsed === "object") G.cacheMem = parsed;
    } catch (e) { G.cacheMem = {}; }
    return G.cacheMem;
  };
  G.saveCache = function saveCache() {
    try {
      if (!global.localStorage) return;
      var keys = Object.keys(G.cacheMem);
      if (keys.length > G.CACHE_MAX_ENTRIES) {
        keys.sort(function (a, b) { return G.cacheMem[a].storedAt - G.cacheMem[b].storedAt; });
        keys.slice(0, keys.length - G.CACHE_MAX_ENTRIES).forEach(function (k) { delete G.cacheMem[k]; });
      }
      global.localStorage.setItem(G.CACHE_KEY, JSON.stringify(G.cacheMem));
    } catch (e) { /* cache persistence must never break a lookup */ }
  };
  G.cacheGet = function cacheGet(key) {
    var c = G.loadCache();
    var entry = c[key];
    return entry && entry.result ? entry : null;
  };
  G.cachePut = function cachePut(key, result) {
    var c = G.loadCache();
    c[key] = { storedAt: G.nowMs(), result: result };
    G.saveCache();
  };
  // Freshness of a cached result if it were served right now.
  G.cachedResult = function cachedResult(entry, ttlMs, servedAs) {
    var r = JSON.parse(JSON.stringify(entry.result));
    var age = G.nowMs() - entry.storedAt;
    r.fromCache = true;
    r.cacheAgeMs = age;
    if (servedAs === "LAST_KNOWN") r.freshnessState = "LAST_KNOWN";
    else r.freshnessState = age <= ttlMs ? "CURRENT" : "STALE";
    return r;
  };

  // ------------------------------------------------------------------
  // One governed network call to a provider. Resolves {status, data}
  // or rejects with an Error carrying .failureState (§2 taxonomy).
  // Records the attempt in ApiRegistry and feeds backoff / breaker.
  // ------------------------------------------------------------------
  G.classifyHttp = function classifyHttp(status) {
    if (status === 429) return "RATE_LIMITED";
    if (status === 401 || status === 403) return "AUTH_REQUIRED";
    if (status >= 500) return "OFFLINE";
    return "INVALID_RESPONSE";
  };

  G.rawFetch = function rawFetch(url, timeoutMs) {
    return new Promise(function (resolve, reject) {
      if (typeof global.fetch !== "function") {
        reject(G.failObj("OFFLINE", null, "no fetch implementation is available in this runtime"));
        return;
      }
      var done = false;
      var ctrl = null, signal;
      try {
        if (typeof AbortController !== "undefined") { ctrl = new AbortController(); signal = ctrl.signal; }
      } catch (e) {}
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        try { if (ctrl) ctrl.abort(); } catch (e) {}
        reject(G.failObj("TIMEOUT", null, "no response within " + timeoutMs + "ms"));
      }, timeoutMs);
      function settle(fn, v) { if (!done) { done = true; clearTimeout(timer); fn(v); } }
      global.fetch(url, signal ? { signal: signal } : undefined).then(function (res) {
        if (!res || typeof res.json !== "function") {
          settle(reject, G.failObj("INVALID_RESPONSE", res ? res.status : null, "response object was not readable"));
          return;
        }
        if (!res.ok) {
          settle(reject, G.failObj(G.classifyHttp(res.status), res.status, "HTTP " + res.status));
          return;
        }
        res.json().then(function (data) {
          settle(resolve, { status: res.status, data: data });
        }, function () {
          settle(reject, G.failObj("INVALID_RESPONSE", res.status, "response body was not valid JSON"));
        });
      }, function (err) {
        settle(reject, G.failObj(err && err.name === "AbortError" ? "TIMEOUT" : "OFFLINE",
          null, String((err && err.message) || err)));
      });
    });
  };

  G.noteSuccess = function noteSuccess(providerId) {
    G.consecFails[providerId] = 0;
    delete G.breakerUntil[providerId];
    delete G.backoffUntil[providerId];
    G.lastSuccessAt[providerId] = G.nowMs();
  };
  G.noteFailure = function noteFailure(providerId, failureState, status) {
    // Only GENUINE failure states reach this function (callProvider
    // network outcomes). UNSUPPORTED chain advances are recorded on
    // results without ever calling noteFailure — they do not damage
    // provider health and never trip the breaker.
    G.consecFails[providerId] = (G.consecFails[providerId] || 0) + 1;
    G.lastFailureInfo[providerId] = { at: G.nowMs(), failureState: failureState, status: status };
    var n = G.consecFails[providerId];
    var br = G.PROVIDERS[providerId].breaker; // per-provider policy (§18)
    if (n >= br.threshold) {
      G.breakerUntil[providerId] = G.nowMs() + br.cooldownMs;
    } else {
      G.backoffUntil[providerId] = G.nowMs() + Math.min(G.BACKOFF_BASE_MS * Math.pow(2, n - 1), G.BACKOFF_CAP_MS);
    }
  };

  // Skip check: breaker open or backoff active -> the provider is
  // not called at all; the chain records why (§18).
  G.skipFailure = function skipFailure(providerId) {
    var t = G.nowMs();
    if (G.breakerUntil[providerId] && t < G.breakerUntil[providerId]) {
      return G.failure(providerId, "OFFLINE",
        "circuit breaker open after " + (G.consecFails[providerId] || 0) +
        " consecutive failures — provider marked DEGRADED and skipped until a controlled recheck");
    }
    if (G.backoffUntil[providerId] && t < G.backoffUntil[providerId]) {
      return G.failure(providerId, "OFFLINE",
        "exponential backoff after a failure — provider skipped this attempt, no retry loop");
    }
    return null;
  };
  G.budgetExceeded = function budgetExceeded(providerId) {
    var cfg = G.PROVIDERS[providerId];
    var t = G.nowMs();
    var arr = (G.windowCalls[providerId] || []).filter(function (x) { return t - x < cfg.budget.windowMs; });
    G.windowCalls[providerId] = arr;
    return arr.length >= cfg.budget.calls;
  };

  G.callProvider = function callProvider(providerId, url) {
    var cfg = G.PROVIDERS[providerId];
    var skip = G.skipFailure(providerId);
    if (skip) return Promise.reject(G.failObj(skip.failureState, null, skip.detail));
    if (G.budgetExceeded(providerId)) {
      return Promise.reject(G.failObj("RATE_LIMITED", null,
        "governor: MTI6's call budget for this provider (" + cfg.budget.calls + " calls / " +
        Math.round(cfg.budget.windowMs / 1000) + "s) is exhausted — the provider was not called"));
    }
    // Serial queue per provider: network calls are spaced by the
    // provider's minimum interval (§13 governor).
    var prev = G.providerQueue[providerId] || Promise.resolve();
    var run = prev.then(function () {
      var wait = Math.max(0, (G.lastNetworkAt[providerId] || 0) + cfg.minIntervalMs - G.nowMs());
      return new Promise(function (res) { setTimeout(res, wait); }).then(function () {
        G.lastNetworkAt[providerId] = G.nowMs();
        (G.windowCalls[providerId] = G.windowCalls[providerId] || []).push(G.nowMs());
        return G.rawFetch(url, cfg.timeoutMs).then(function (out) {
          G.noteSuccess(providerId);
          try { if (global.ApiRegistry) global.ApiRegistry.record(cfg.registryId, true, out.status); } catch (e) {}
          return out.data;
        }, function (err) {
          G.noteFailure(providerId, err.failureState || "OFFLINE", err.status);
          try { if (global.ApiRegistry) global.ApiRegistry.record(cfg.registryId, false, err.status); } catch (e) {}
          throw err;
        });
      });
    });
    G.providerQueue[providerId] = run.then(function () {}, function () {});
    return run;
  };
})(window);
