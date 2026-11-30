/* MTI6-GTADWIY-COCKPIT — model-router: logs, scoring, routing
 * Part of the js/model-router.js split (v273). Classic script, no
 * import/export: loaded before js/model-router.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6ModelRouter
 * namespace (NS); the barrel assembles the public surface
 * (global.ModelRouter). Move-only split — no behavior change. See
 * js/model-router.js for the file header.
 */
(function (global) {
  "use strict";
  var NS = global.__MTI6ModelRouter = global.__MTI6ModelRouter || {};

  // ---- In-memory state: results log + audit log --------------------
  // Both are bounded (max 200) and in-memory only: no storage, no
  // network. Recording an outcome never rewrites security boundaries
  // or permissions; routing stays INFORMATIONAL.
  NS.resultsLog = [];
  NS.auditLog = [];

  // Performance log (bounded at 500, oldest dropped) and ranking
  // proposals (bounded at 200). Applied ranking adjustments are
  // kept as their own small list so route() can honour them without
  // re-scanning proposals; they are created only by
  // applyRankingChange with an owner approval record. In-memory
  // only: no storage, no network.
  NS.performanceLog = [];
  NS.rankingProposals = [];
  NS.rankingAdjustments = [];

  NS.appendAudit = function appendAudit(entry) {
    NS.auditLog.unshift(entry);
    if (NS.auditLog.length > NS.AUDIT_MAX) NS.auditLog.length = NS.AUDIT_MAX;
  }

  NS.auditRoute = function auditRoute(request, result) {
    NS.appendAudit({
      at: new Date().toISOString(),
      kind: "route",
      botId: request && request.botId ? String(request.botId) : "",
      task: request && request.task ? String(request.task) : "",
      candidates: result.candidates.length,
      reason: result.reason
    });
  }

  // Per-model aggregates from the recorded results log. Outcomes are
  // recorded, never invented: a model with no recorded outcomes has
  // no history signal at all (null), not an assumed success rate.
  NS.historyFor = function historyFor(modelId) {
    var successes = 0, failures = 0, partials = 0, total = 0;
    for (var i = 0; i < NS.resultsLog.length; i++) {
      if (NS.resultsLog[i].modelId !== modelId) continue;
      total++;
      if (NS.resultsLog[i].outcome === "success") successes++;
      else if (NS.resultsLog[i].outcome === "failure") failures++;
      else if (NS.resultsLog[i].outcome === "partial") partials++;
    }
    if (!total) return null;
    return {
      total: total, successes: successes, failures: failures,
      partials: partials,
      // Signed history signal, clamped to [-10, +10]: each recorded
      // failure demotes by 2, each success promotes by 2, a partial
      // counts as half a success. Never invented — zero when empty.
      adjustment: Math.max(-10, Math.min(10, 2 * (successes - failures) + partials))
    };
  }

  // ---- Scoring ------------------------------------------------------
  // Deterministic, documented weights. Capability match outranks cost:
  // every required capability is worth 10 and each extra capability
  // +3 (capped at +9), while the cheapest cost tier is worth at most
  // +6 — so a more capable model always beats a cheaper, less capable
  // one when both meet the required capabilities.
  NS.AVAILABILITY_SCORE = {
    LIVE: 8, VERIFIED: 6, UNKNOWN: 0, UNVERIFIED: -2, STALE: -6
  };
  // Models known to be unreachable are never candidates at all.
  NS.AVAILABILITY_EXCLUDED = ["UNAVAILABLE", "DISABLED", "NOT_CONNECTED"];

  NS.qualityScore = function qualityScore(quality) {
    if (!quality || quality === "UNKNOWN") return 0;
    if (typeof quality === "string") return 0;
    if ((quality.state === "VERIFIED" || quality.state === "LIVE") &&
        typeof quality.score === "number") {
      return quality.score * 20;
    }
    return 0;
  }

  // The task class a route request is scored under. An explicit
  // request.taskClass wins (route() already rejected an unknown
  // one). Otherwise a SINGLE required capability that names a task
  // class directly (text, reasoning, code, vision, audio, search)
  // infers it; several required capabilities together name no
  // single class, so no class is inferred and no performance signal
  // applies. Returns null when no class applies.
  NS.resolveTaskClass = function resolveTaskClass(request) {
    if (!request || typeof request !== "object") return null;
    if (request.taskClass !== undefined && request.taskClass !== null) {
      return NS.TASK_CLASSES.indexOf(request.taskClass) !== -1
        ? request.taskClass : null;
    }
    var required = NS.asArray(request.requiredCapabilities);
    if (required.length === 1 &&
        NS.CAPABILITY_TASK_CLASSES.indexOf(required[0]) !== -1) {
      return required[0];
    }
    return null;
  }

  // Recorded performance for one model + task class, from the
  // performance log only. Returns null when nothing is recorded —
  // no history is never treated as a failure.
  NS.performanceFor = function performanceFor(modelId, taskClass) {
    var successes = 0, failures = 0, partials = 0, total = 0;
    for (var i = 0; i < NS.performanceLog.length; i++) {
      var rec = NS.performanceLog[i];
      if (rec.modelId !== modelId || rec.taskClass !== taskClass) continue;
      total++;
      if (rec.outcome === "success") successes++;
      else if (rec.outcome === "failure") failures++;
      else if (rec.outcome === "partial") partials++;
    }
    if (!total) return null;
    return {
      total: total, successes: successes, failures: failures,
      partials: partials,
      // Signed signal, clamped to +/-5: each recorded failure
      // demotes by 2, each success promotes by 2, a partial counts
      // as half a success. Small on purpose — it breaks ties and
      // nudges rank, never overrides capability, verified quality,
      // or availability.
      adjustment: Math.max(-NS.PERFORMANCE_SIGNAL_MAX,
        Math.min(NS.PERFORMANCE_SIGNAL_MAX,
          2 * (successes - failures) + partials))
    };
  }

  // Total applied ranking adjustment for one model + task class:
  // one applied proposal is +/-4; several sum, clamped to +/-8.
  // Returns 0 when no applied proposal covers this model + class.
  NS.appliedRankingAdjustment = function appliedRankingAdjustment(modelId, taskClass) {
    var total = 0;
    for (var i = 0; i < NS.rankingAdjustments.length; i++) {
      var adj = NS.rankingAdjustments[i];
      if (adj.modelId === modelId && adj.taskClass === taskClass) {
        total += adj.adjustment;
      }
    }
    return Math.max(-NS.RANKING_ADJUSTMENT_TOTAL_MAX,
      Math.min(NS.RANKING_ADJUSTMENT_TOTAL_MAX, total));
  }

  NS.scoreModel = function scoreModel(model, request) {
    var required = NS.asArray(request.requiredCapabilities);
    var reasons = [];
    var score = 0;

    // Capability match (hard-gated before scoring; extras add up).
    score += required.length * 10;
    reasons.push("matches all " + required.length + " required " +
      (required.length === 1 ? "capability" : "capabilities") +
      (required.length ? " (" + required.join(", ") + ")" : "") + ".");
    var extra = 0;
    model.capabilities.forEach(function (c) {
      if (required.indexOf(c) === -1) extra++;
    });
    if (extra) {
      var extraBonus = Math.min(9, extra * 3);
      score += extraBonus;
      reasons.push("adds " + extra + " extra " +
        (extra === 1 ? "capability" : "capabilities") + " (+" + extraBonus + ").");
    }

    // Verified quality: only a real evaluation record counts.
    var qs = NS.qualityScore(model.verifiedQuality);
    if (qs > 0) {
      score += qs;
      reasons.push("verified quality score " +
        model.verifiedQuality.score + " (+" + qs.toFixed(1) + ").");
    } else {
      reasons.push("verified quality UNKNOWN — no evaluation record; no score assumed.");
    }

    // Availability: LIVE/VERIFIED help; UNKNOWN is neutral; anything
    // worse is penalised. A model is never claimed live here.
    var av = NS.AVAILABILITY_SCORE[model.availability];
    if (av === undefined) av = 0;
    score += av;
    reasons.push("availability " + model.availability +
      (av > 0 ? " (+" + av + ")" : av < 0 ? " (" + av + ")" : " — not confirmed live") + ".");

    // Latency / cost: low is better, worth at most +6 each.
    var latRank = NS.tierRank("latency", model.latencyTier);
    var latBonus = latRank === 1 ? 6 : latRank === 2 ? 3 : 0;
    score += latBonus;
    reasons.push("latency tier " + model.latencyTier + " (+" + latBonus + ").");
    var costRank = NS.tierRank("cost", model.costTier);
    var costBonus = costRank === 1 ? 6 : costRank === 2 ? 3 : 0;
    score += costBonus;
    reasons.push("cost tier " + model.costTier + " (+" + costBonus + ").");

    // Context: meeting the requested context earns +4.
    if (request.constraints && request.constraints.contextNeeded) {
      score += 4;
      reasons.push("context tier " + model.contextTier +
        " meets requested " + request.constraints.contextNeeded + " (+4).");
    }

    // Privacy: high is better, worth at most +6.
    var privRank = NS.tierRank("privacy", model.privacyTier);
    var privBonus = privRank === 3 ? 6 : privRank === 2 ? 3 : 0;
    score += privBonus;
    reasons.push("privacy tier " + model.privacyTier + " (+" + privBonus + ").");

    // Historical MTI6 results: recorded outcomes only.
    var hist = NS.historyFor(model.modelId);
    if (hist) {
      score += hist.adjustment;
      reasons.push("MTI6 results log: " + hist.successes + " success, " +
        hist.failures + " failure, " + hist.partials + " partial in " +
        hist.total + " recorded " + (hist.total === 1 ? "outcome" : "outcomes") +
        " (" + (hist.adjustment >= 0 ? "+" : "") + hist.adjustment + ").");
    } else {
      reasons.push("no recorded MTI6 outcomes for this model; no history assumed.");
    }

    // Task-class performance signal: recorded performance for the
    // request's task class only, bounded to +/-5. A model with a
    // recorded success history for the class ranks above an
    // otherwise identical model without one; recorded failures
    // demote it. No recorded performance means no signal at all.
    var taskClass = NS.resolveTaskClass(request);
    if (taskClass) {
      var perf = NS.performanceFor(model.modelId, taskClass);
      if (perf) {
        score += perf.adjustment;
        reasons.push("performance log for task class " + taskClass + ": " +
          perf.successes + " success, " + perf.failures + " failure, " +
          perf.partials + " partial in " + perf.total + " recorded " +
          (perf.total === 1 ? "record" : "records") +
          " (" + (perf.adjustment >= 0 ? "+" : "") + perf.adjustment + ").");
      } else {
        reasons.push("no recorded performance for task class " + taskClass +
          "; no performance signal assumed.");
      }

      // Owner-approved ranking adjustments for this model + class.
      var rankAdj = NS.appliedRankingAdjustment(model.modelId, taskClass);
      if (rankAdj !== 0) {
        score += rankAdj;
        reasons.push("owner-approved ranking adjustment for task class " +
          taskClass + " (" + (rankAdj >= 0 ? "+" : "") + rankAdj + ").");
      }
    }

    return { score: score, reasons: reasons };
  }

  NS.constraintsPass = function constraintsPass(model, constraints) {
    if (!constraints) return { pass: true, reason: "" };
    if (constraints.maxCostTier !== undefined) {
      var maxCost = NS.tierRank("cost", constraints.maxCostTier);
      if (maxCost === null) return { pass: false, reason: "unknown maxCostTier: " + constraints.maxCostTier };
      if (NS.tierRank("cost", model.costTier) > maxCost) {
        return { pass: false, reason: "cost tier " + model.costTier + " exceeds max " + constraints.maxCostTier };
      }
    }
    if (constraints.maxLatencyTier !== undefined) {
      var maxLat = NS.tierRank("latency", constraints.maxLatencyTier);
      if (maxLat === null) return { pass: false, reason: "unknown maxLatencyTier: " + constraints.maxLatencyTier };
      if (NS.tierRank("latency", model.latencyTier) > maxLat) {
        return { pass: false, reason: "latency tier " + model.latencyTier + " exceeds max " + constraints.maxLatencyTier };
      }
    }
    if (constraints.minPrivacyTier !== undefined) {
      var minPriv = NS.tierRank("privacy", constraints.minPrivacyTier);
      if (minPriv === null) return { pass: false, reason: "unknown minPrivacyTier: " + constraints.minPrivacyTier };
      if (NS.tierRank("privacy", model.privacyTier) < minPriv) {
        return { pass: false, reason: "privacy tier " + model.privacyTier + " is below min " + constraints.minPrivacyTier };
      }
    }
    if (constraints.contextNeeded !== undefined) {
      var needCtx = NS.tierRank("context", constraints.contextNeeded);
      if (needCtx === null) return { pass: false, reason: "unknown contextNeeded: " + constraints.contextNeeded };
      if (NS.tierRank("context", model.contextTier) < needCtx) {
        return { pass: false, reason: "context tier " + model.contextTier + " is below needed " + constraints.contextNeeded };
      }
    }
    return { pass: true, reason: "" };
  }

  NS.assignmentFor = function assignmentFor(botId, model) {
    return {
      botId: botId,
      modelId: model.modelId,
      providerId: model.providerId,
      providerLabel: NS.providerLabel(model.providerId)
    };
  }

  // ---- Routing ------------------------------------------------------
  NS.route = function route(request) {
    var req = (request && typeof request === "object") ? request : {};
    var botId = typeof req.botId === "string" ? req.botId : "";
    var task = typeof req.task === "string" ? req.task : "";
    var base = { botId: botId, task: task, candidates: [], reason: "" };

    if (!botId || !task) {
      base.reason = "INVALID_REQUEST";
      NS.auditRoute(req, base);
      return base;
    }

    var required = NS.asArray(req.requiredCapabilities);
    var unknownCap = null;
    required.forEach(function (c) {
      if (NS.CAPABILITIES.indexOf(c) === -1 && !unknownCap) unknownCap = c;
    });
    if (unknownCap) {
      base.reason = "INVALID_REQUEST";
      base.detail = "Unknown required capability: " + unknownCap + ".";
      NS.auditRoute(req, base);
      return base;
    }

    // An explicitly named task class must be in the closed set.
    // (An omitted taskClass is fine — it is inferred from a single
    // required capability, or no performance signal applies.)
    if (req.taskClass !== undefined && req.taskClass !== null &&
        NS.TASK_CLASSES.indexOf(req.taskClass) === -1) {
      base.reason = "INVALID_REQUEST";
      base.detail = "Unknown taskClass: " + req.taskClass + ".";
      NS.auditRoute(req, base);
      return base;
    }

    var scored = [];
    NS.MODELS.forEach(function (model) {
      // Hard gate 1: every required capability must be present.
      var missing = [];
      required.forEach(function (c) {
        if (model.capabilities.indexOf(c) === -1) missing.push(c);
      });
      if (missing.length) return;
      // Hard gate 2: known-unreachable models are never candidates.
      if (NS.AVAILABILITY_EXCLUDED.indexOf(model.availability) !== -1) return;
      // Hard gate 3: constraints.
      var check = NS.constraintsPass(model, req.constraints);
      if (!check.pass) return;
      var s = NS.scoreModel(model, req);
      scored.push({ model: model, score: s.score, reasons: s.reasons });
    });

    if (!scored.length) {
      base.reason = "NO_MATCHING_MODEL";
      base.detail = "No registered model meets the required capabilities" +
        (required.length ? " (" + required.join(", ") + ")" : "") +
        " within the given constraints, or every matching model is known unreachable.";
      NS.auditRoute(req, base);
      return base;
    }

    // Rank: score desc, then availability (LIVE > VERIFIED > UNKNOWN
    // > UNVERIFIED > STALE), then cheaper, then faster, then modelId
    // for a deterministic order.
    var availRank = { LIVE: 5, VERIFIED: 4, UNKNOWN: 3, UNVERIFIED: 2, STALE: 1 };
    scored.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      var av = (availRank[b.model.availability] || 0) - (availRank[a.model.availability] || 0);
      if (av) return av;
      var cost = NS.tierRank("cost", a.model.costTier) - NS.tierRank("cost", b.model.costTier);
      if (cost) return cost;
      var lat = NS.tierRank("latency", a.model.latencyTier) - NS.tierRank("latency", b.model.latencyTier);
      if (lat) return lat;
      return a.model.modelId < b.model.modelId ? -1 : a.model.modelId > b.model.modelId ? 1 : 0;
    });

    base.candidates = scored.map(function (entry) {
      return {
        assignment: NS.assignmentFor(botId, entry.model),
        model: NS.clone(entry.model),
        score: entry.score,
        reasons: entry.reasons
      };
    });
    base.reason = "OK";
    NS.auditRoute(req, base);
    return base;
  }

  // ---- Fallback chains ----------------------------------------------
  // Ordered alternatives for a chosen assignment: same-provider other
  // models first (by routing rank when a request is given, else by
  // tier preference), then other providers by rank. The chosen model
  // itself is never in its own fallback list, and the bot identity
  // is carried through unchanged.
  NS.fallbackChain = function fallbackChain(assignment, request) {
    var out = [];
    if (!assignment || typeof assignment !== "object") return out;
    var botId = typeof assignment.botId === "string" ? assignment.botId : "";
    var chosen = NS.modelById(assignment.providerId, assignment.modelId);
    if (!chosen) return out;

    function rankList(models) {
      if (request && typeof request === "object" && (request.botId || request.task)) {
        var req = NS.clone(request);
        req.botId = botId || req.botId || "";
        req.task = req.task || "fallback";
        var routed = NS.route(req);
        var order = {};
        routed.candidates.forEach(function (c, i) { order[c.model.modelId] = i; });
        return models.slice().sort(function (a, b) {
          var ia = order[a.modelId], ib = order[b.modelId];
          if (ia === undefined) ia = 1000;
          if (ib === undefined) ib = 1000;
          return ia - ib;
        });
      }
      return models.slice().sort(function (a, b) {
        var cost = NS.tierRank("cost", a.costTier) - NS.tierRank("cost", b.costTier);
        if (cost) return cost;
        var lat = NS.tierRank("latency", a.latencyTier) - NS.tierRank("latency", b.latencyTier);
        if (lat) return lat;
        var priv = NS.tierRank("privacy", b.privacyTier) - NS.tierRank("privacy", a.privacyTier);
        if (priv) return priv;
        return a.modelId < b.modelId ? -1 : a.modelId > b.modelId ? 1 : 0;
      });
    }

    var sameProvider = NS.MODELS.filter(function (m) {
      return m.providerId === chosen.providerId && m.modelId !== chosen.modelId &&
        NS.AVAILABILITY_EXCLUDED.indexOf(m.availability) === -1;
    });
    var otherProviders = NS.MODELS.filter(function (m) {
      return m.providerId !== chosen.providerId &&
        NS.AVAILABILITY_EXCLUDED.indexOf(m.availability) === -1;
    });
    rankList(sameProvider).forEach(function (m) { out.push(NS.assignmentFor(botId, m)); });
    rankList(otherProviders).forEach(function (m) { out.push(NS.assignmentFor(botId, m)); });
    return out;
  }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
