/* MTI6-GTADWIY-COCKPIT — Wallet Intelligence: provider health, RPC failover, price conflicts
 * Part of the js/wallet-intelligence.js split. Classic script, no
 * import/export: loaded before js/wallet-intelligence.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6WalletIntelligence
 * namespace (G); the barrel assembles the public surface.
 * Move-only split — no behavior change. See js/wallet-intelligence.js for
 * the file header.
 */
(function (global) {
  "use strict";
  var G = global.__MTI6WalletIntelligence = global.__MTI6WalletIntelligence || {};


  // ---- Provider health (wallet-scoped) ------------------------------------
  //
  // Same shape and same rules as NetworkIntelligence's provider health
  // (Crypto spec C11), keyed by wallet instead of network: health must
  // be in the closed set and checkedAt is REQUIRED — a health record
  // without checkedAt is UNKNOWN, because stale health is not health.
  // A report that fails validation is rejected (ok: false, errors)
  // AND the stored record for that provider becomes UNKNOWN, so a bad
  // report can never leave a stale HEALTHY standing.

  G.PROVIDER_TIERS = ["PRIMARY", "FALLBACK_1", "FALLBACK_2",
    "KEYLESS_PUBLIC"];
  G.PROVIDER_HEALTH_STATES = ["HEALTHY", "DEGRADED", "DOWN",
    "UNKNOWN"];
  G.FAILOVER_STATES = ["HEALTHY", "DEGRADED_PROVIDER", "STALE_CACHE",
    "UNAVAILABLE"];
  G.TIER_RANK = { PRIMARY: 0, FALLBACK_1: 1, FALLBACK_2: 2,
    KEYLESS_PUBLIC: 3 };

  G.walletProviderHealthStore = {};

  G.walletProviderHealthKey = function walletProviderHealthKey(walletId, providerId) {
    return String(walletId) + "\n" + String(providerId);
  };

  G.isProviderHealthState = function isProviderHealthState(v) {
    return G.PROVIDER_HEALTH_STATES.indexOf(v) !== -1;
  };

  G.recordProviderHealth = function recordProviderHealth(walletId, providerId, report) {
    if (!G.isNonEmptyString(walletId)) {
      return { ok: false, errors: ["recordProviderHealth needs a walletId."] };
    }
    if (!G.isNonEmptyString(providerId)) {
      return { ok: false, errors: ["recordProviderHealth needs a providerId."] };
    }
    if (!report || typeof report !== "object" || Array.isArray(report)) {
      return { ok: false, errors: ["A provider health report is required."] };
    }
    var errors = [];
    var health = report.health;
    var checkedAt = report.checkedAt;
    var checkedMs = (typeof checkedAt === "string") ? Date.parse(checkedAt) : NaN;
    if (!G.isProviderHealthState(health)) {
      errors.push("Unknown provider health: " + health + ".");
    }
    if (!G.isNonEmptyString(checkedAt) || isNaN(checkedMs)) {
      errors.push("Provider health report needs a checkedAt timestamp; a health record without checkedAt is UNKNOWN.");
    }
    var key = G.walletProviderHealthKey(walletId, providerId);
    if (errors.length) {
      // Fail closed: the latest report is unusable, so the provider's
      // health is UNKNOWN from here on, whatever it was before.
      var unknownRecord = {
        walletId: walletId,
        providerId: providerId,
        state: "UNKNOWN",
        checkedAt: null,
        source: G.isNonEmptyString(report.source) ? report.source : "",
        attemptedHealth: G.isNonEmptyString(health) ? health : null,
        note: "Health report rejected: " + errors.join(" ")
      };
      if (G.isNonEmptyString(report.detail)) unknownRecord.detail = report.detail;
      G.walletProviderHealthStore[key] = unknownRecord;
      return { ok: false, errors: errors, record: G.deepCopy(unknownRecord) };
    }
    var record = {
      walletId: walletId,
      providerId: providerId,
      state: health,
      checkedAt: checkedAt,
      source: G.isNonEmptyString(report.source) ? report.source : ""
    };
    if (G.isNonEmptyString(report.detail)) record.detail = report.detail;
    G.walletProviderHealthStore[key] = record;
    return { ok: true, record: G.deepCopy(record) };
  };

  // Latest health record for a provider, or { state: "UNKNOWN" } when
  // no valid record exists. Returns a copy, never the stored object.
  G.providerHealth = function providerHealth(walletId, providerId) {
    var rec = G.walletProviderHealthStore[
      G.walletProviderHealthKey(walletId, providerId)];
    return rec ? G.deepCopy(rec) : { state: "UNKNOWN" };
  };

  // All recorded health for one wallet, sorted by providerId.
  G.listProviderHealth = function listProviderHealth(walletId) {
    var out = [];
    Object.keys(G.walletProviderHealthStore).forEach(function (key) {
      var rec = G.walletProviderHealthStore[key];
      if (rec.walletId === walletId) out.push(G.deepCopy(rec));
    });
    out.sort(function (a, b) {
      return a.providerId < b.providerId ? -1 :
        (a.providerId > b.providerId ? 1 : 0);
    });
    return out;
  };

  G.clearProviderHealth = function clearProviderHealth() {
    G.walletProviderHealthStore = {};
  };

  // ---- RPC failover (pure ordering, never a fetch) ------------------------
  //
  // Effective health of one chain entry (local implementation only):
  //   1. the caller's health map (options.health[providerId])
  //   2. the provider record's own health field
  //   3. the latest recorded health report for (walletId, providerId)
  //   4. UNKNOWN — untested is not healthy.
  G.localEffectiveProviderHealth = function localEffectiveProviderHealth(walletId, provider, healthMap) {
    var id = provider && provider.providerId;
    if (healthMap && typeof healthMap === "object" &&
        G.isNonEmptyString(id) && G.isProviderHealthState(healthMap[id])) {
      return healthMap[id];
    }
    if (provider && G.isProviderHealthState(provider.health)) {
      return provider.health;
    }
    if (G.isNonEmptyString(id)) {
      var rec = G.walletProviderHealthStore[
        G.walletProviderHealthKey(walletId, id)];
      if (rec) return rec.state;
    }
    return "UNKNOWN";
  };

  // Local failover implementation — identical semantics to
  // NetworkIntelligence.resolveProvider (Crypto spec C11):
  //   1. First HEALTHY provider in tier order wins.
  //   2. A DEGRADED provider is used only when no HEALTHY provider
  //      exists in any tier (marked DEGRADED_PROVIDER).
  //   3. STALE CACHE is used only when no provider is usable and the
  //      caller explicitly allows it (marked STALE_CACHE).
  //   4. Otherwise UNAVAILABLE with provider null — a failed provider
  //      is never presented as live, and a provider is never invented.
  // UNKNOWN is not usable: untested is not healthy. KEYLESS_PUBLIC
  // sits last in tier order by design: public RPC availability is not
  // production reliability, so a keyless/public provider is never
  // promoted above a HEALTHY PRIMARY/FALLBACK.
  G.localResolveRpcProvider = function localResolveRpcProvider(walletId, providers, options) {
    var opts = (options && typeof options === "object") ? options : {};
    var rawProviders = Array.isArray(providers) ? providers : [];
    var allowStaleCache = opts.allowStaleCache === true;
    var healthMap = (opts.health && typeof opts.health === "object") ?
      opts.health : null;

    // Chain entries need an id and a known tier. Invalid entries are
    // skipped — never chosen, never repaired, never fabricated.
    // Duplicates keep their first occurrence in tier order.
    var seen = {};
    var chain = [];
    rawProviders.forEach(function (p) {
      if (!p || typeof p !== "object" || Array.isArray(p)) return;
      if (!G.isNonEmptyString(p.providerId)) return;
      if (G.PROVIDER_TIERS.indexOf(p.tier) === -1) return;
      if (seen[p.providerId]) return;
      seen[p.providerId] = true;
      chain.push({
        provider: G.deepCopy(p),
        health: G.localEffectiveProviderHealth(walletId, p, healthMap)
      });
    });
    // Tier order, stable within a tier (array order preserved).
    chain.sort(function (a, b) {
      return G.TIER_RANK[a.provider.tier] - G.TIER_RANK[b.provider.tier];
    });

    var primary = null;
    chain.forEach(function (entry) {
      if (!primary && entry.provider.tier === "PRIMARY") primary = entry;
    });
    var primaryDown = !!(primary && primary.health === "DOWN");

    function finish(state, provider, reason) {
      var result = {
        state: state,
        provider: provider ? G.deepCopy(provider) : null,
        fallbackState: state,
        primaryDown: primaryDown,
        reason: reason
      };
      if (state === "STALE_CACHE") result.staleCache = true;
      return result;
    }

    // 1. First HEALTHY provider in tier order wins.
    for (var i = 0; i < chain.length; i++) {
      if (chain[i].health === "HEALTHY") {
        var p = chain[i].provider;
        return finish("HEALTHY", p,
          p.providerId + " (" + p.tier +
          ") is HEALTHY; chosen as first healthy provider in tier order." +
          (primaryDown ? " PRIMARY is DOWN; fallback chosen." : ""));
      }
    }
    // 2. DEGRADED only when no HEALTHY provider exists in any tier.
    for (var j = 0; j < chain.length; j++) {
      if (chain[j].health === "DEGRADED") {
        var d = chain[j].provider;
        return finish("DEGRADED_PROVIDER", d,
          "No HEALTHY provider in any tier; " + d.providerId +
          " (" + d.tier + ") is DEGRADED; degraded provider chosen." +
          (primaryDown ? " PRIMARY is DOWN; fallback chosen." : ""));
      }
    }
    // 3. Stale cache only when the caller explicitly allows it.
    if (allowStaleCache) {
      return finish("STALE_CACHE", null,
        "No provider usable" + (primaryDown ? "; PRIMARY is DOWN" : "") +
        "; stale cache allowed and used.");
    }
    // 4. Nothing usable: UNAVAILABLE, never a failed provider as live.
    return finish("UNAVAILABLE", null,
      "No provider usable" + (primaryDown ? "; PRIMARY is DOWN" : "") +
      "; stale cache not allowed; unavailable.");
  };

  // Resolves the best usable RPC provider for a wallet from an ordered
  // chain of { providerId, tier, health } entries. Pure ordering, no
  // fetch. Options: { allowStaleCache, health } where health is an
  // optional { providerId: health } map. Returns
  //   { state, provider, fallbackState, primaryDown, reason }
  // with state/fallbackState one of HEALTHY / DEGRADED_PROVIDER /
  // STALE_CACHE / UNAVAILABLE and provider null unless a real
  // provider was chosen.
  // DELEGATION: when NetworkIntelligence is loaded, this call is
  // handed to NetworkIntelligence.resolveProvider(walletId,
  // { providers, allowStaleCache, health }) — the walletId is passed
  // as the networkId, so NetworkIntelligence's own recorded health
  // for that id feeds the decision. The local implementation above
  // runs only when NetworkIntelligence is absent, with identical
  // semantics. There is one failover ordering, never a competing one.
  G.resolveRpcProvider = function resolveRpcProvider(walletId, providers, options) {
    if (global.NetworkIntelligence &&
        typeof global.NetworkIntelligence.resolveProvider === "function") {
      var opts = (options && typeof options === "object") ? options : {};
      return global.NetworkIntelligence.resolveProvider(walletId, {
        providers: Array.isArray(providers) ? providers : [],
        allowStaleCache: opts.allowStaleCache === true,
        health: (opts.health && typeof opts.health === "object") ?
          opts.health : undefined
      });
    }
    return G.localResolveRpcProvider(walletId, providers, options);
  };

  // ---- Price conflicts ------------------------------------------------------
  //
  // A price conflict is never silently resolved to one price: the
  // record carries the conflicting prices and their sources and NO
  // chosen value. The record also carries a structured PRICE_CONFLICT
  // error (see describeError) so a consumer can treat it as the error
  // it is, not as a price.

  G.priceConflicts = [];

  G.newPriceConflictId = function newPriceConflictId() {
    return "price-conflict-" + Date.now().toString(36) + "-" +
      Math.random().toString(36).slice(2, 8);
  };

  // Records a price conflict for an asset. prices is an array of at
  // least two { value, source, observedAt? } entries with at least
  // two DIFFERENT values — identical prices do not conflict. value
  // is a finite number or a non-empty string. Throws on invalid
  // input; returns the stored record (a copy).
  G.recordPriceConflict = function recordPriceConflict(input) {
    var data = (input && typeof input === "object") ? input : {};
    var reasons = [];
    if (!G.isNonEmptyString(data.assetId)) {
      reasons.push("recordPriceConflict needs an assetId.");
    }
    if (!Array.isArray(data.prices) || data.prices.length < 2) {
      reasons.push("recordPriceConflict needs at least two conflicting prices.");
    } else {
      var seenValues = {};
      var distinct = 0;
      data.prices.forEach(function (entry, idx) {
        if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
          reasons.push("prices[" + idx + "] must be an object { value, source }.");
          return;
        }
        var valueOk = (typeof entry.value === "number" && isFinite(entry.value)) ||
          G.isNonEmptyString(entry.value);
        if (!valueOk) {
          reasons.push("prices[" + idx + "] needs a value (a finite number or a non-empty string).");
        }
        if (!G.isNonEmptyString(entry.source)) {
          reasons.push("prices[" + idx + "] needs a source.");
        }
        if (entry.observedAt !== undefined && entry.observedAt !== null &&
            !G.parseDate(entry.observedAt)) {
          reasons.push("prices[" + idx + "].observedAt must be a valid date string when present.");
        }
        if (valueOk) {
          var key = String(entry.value);
          if (!seenValues[key]) { seenValues[key] = true; distinct++; }
        }
      });
      if (data.prices.length >= 2 && distinct < 2) {
        reasons.push("A price conflict needs at least two DIFFERENT prices — identical prices do not conflict.");
      }
    }
    if (reasons.length) {
      throw new Error("Invalid price conflict: " + reasons.join(" "));
    }
    var walletId = G.isNonEmptyString(data.walletId) ?
      String(data.walletId).trim() : null;
    var record = {
      id: G.newPriceConflictId(),
      walletId: walletId,
      assetId: String(data.assetId).trim(),
      prices: data.prices.map(function (entry) {
        var p = {
          value: entry.value,
          source: String(entry.source).trim()
        };
        if (entry.observedAt !== undefined && entry.observedAt !== null) {
          p.observedAt = new Date(entry.observedAt).toISOString();
        }
        return p;
      }),
      source: G.isNonEmptyString(data.source) ? String(data.source).trim() : "",
      code: "PRICE_CONFLICT",
      error: G.describeError("PRICE_CONFLICT", {
        walletId: walletId,
        detail: "Conflicting prices recorded for " +
          String(data.assetId).trim() + " from " + data.prices.length +
          " sources; no price was chosen."
      }),
      at: G.nowIso()
    };
    G.priceConflicts.push(record);
    G.audit("price-conflict", record.walletId, null, null,
      "Price conflict recorded for " + record.assetId + " (" +
      record.prices.length + " sources disagree; no price chosen).");
    return G.deepCopy(record);
  };

  // Lists recorded price conflicts — all of them, or only those for
  // one wallet. Returns copies; a conflict record never carries a
  // chosen value.
  G.getPriceConflicts = function getPriceConflicts(walletId) {
    var list = (typeof walletId === "string") ?
      G.priceConflicts.filter(function (c) { return c.walletId === walletId; }) :
      G.priceConflicts.slice();
    return list.map(function (c) { return G.deepCopy(c); });
  };

  G.clearPriceConflicts = function clearPriceConflicts() {
    G.priceConflicts = [];
    return true;
  };
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
