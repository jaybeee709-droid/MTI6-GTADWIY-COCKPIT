/* MTI6-GTADWIY-COCKPIT — model-router: outcomes, performance, ranking, registry writes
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

  // ---- Outcome recording --------------------------------------------
  NS.recordOutcome = function recordOutcome(record) {
    var errors = NS.validateOutcome(record);
    if (errors.length) {
      return { recorded: false, errors: errors };
    }
    var entry = {
      botId: String(record.botId),
      modelId: String(record.modelId),
      task: String(record.task),
      outcome: record.outcome,
      at: record.at ? String(record.at) : new Date().toISOString()
    };
    if (record.latencyMs !== undefined) entry.latencyMs = record.latencyMs;
    if (record.costNote !== undefined) entry.costNote = String(record.costNote);
    NS.resultsLog.push(entry);
    if (NS.resultsLog.length > NS.RESULTS_MAX) {
      NS.resultsLog.splice(0, NS.resultsLog.length - NS.RESULTS_MAX);
    }
    NS.appendAudit({
      at: entry.at, kind: "outcome", botId: entry.botId,
      modelId: entry.modelId, task: entry.task, outcome: entry.outcome
    });
    return { recorded: true, entry: NS.clone(entry), logSize: NS.resultsLog.length };
  }

  // ---- Performance tracking by task class and model -------------
  // Records are stored, never invented: every figure in a summary
  // comes from recorded performance only. Rates are null, never a
  // fabricated number, when there is no data behind them.
  NS.recordPerformance = function recordPerformance(record) {
    var errors = NS.validatePerformance(record);
    if (errors.length) {
      return { recorded: false, errors: errors };
    }
    var entry = {
      modelId: String(record.modelId),
      taskClass: record.taskClass,
      outcome: record.outcome,
      verification: record.verification === undefined
        ? "UNKNOWN" : NS.clone(record.verification),
      at: record.at ? String(record.at) : new Date().toISOString()
    };
    if (record.latencyMs !== undefined) entry.latencyMs = record.latencyMs;
    if (record.costNote !== undefined) entry.costNote = String(record.costNote);
    if (record.retries !== undefined) entry.retries = record.retries;
    if (record.fallbackUsed !== undefined) entry.fallbackUsed = record.fallbackUsed;
    if (record.correction !== undefined && record.correction !== null) {
      entry.correction = NS.clone(record.correction);
    } else {
      entry.correction = null;
    }
    if (record.usefulness !== undefined && record.usefulness !== null) {
      entry.usefulness = record.usefulness;
    } else {
      entry.usefulness = null;
    }
    NS.performanceLog.push(entry);
    if (NS.performanceLog.length > NS.PERFORMANCE_MAX) {
      NS.performanceLog.splice(0, NS.performanceLog.length - NS.PERFORMANCE_MAX);
    }
    NS.appendAudit({
      at: entry.at, kind: "performance", modelId: entry.modelId,
      taskClass: entry.taskClass, outcome: entry.outcome
    });
    return { recorded: true, entry: NS.clone(entry), logSize: NS.performanceLog.length };
  }

  NS.getPerformanceLog = function getPerformanceLog() { return NS.clone(NS.performanceLog); }
  NS.clearPerformanceLog = function clearPerformanceLog() { NS.performanceLog.length = 0; return true; }

  NS.roundRate = function roundRate(value) {
    return Math.round(value * 10000) / 10000;
  }

  NS.emptyPerformanceSummary = function emptyPerformanceSummary() {
    return {
      total: 0, success: 0, failure: 0, partial: 0,
      successRate: null, avgLatencyMs: null, fallbackRate: null,
      correctionCount: 0
    };
  }

  // One summary over a set of performance records. successRate and
  // fallbackRate are null when there are no records at all;
  // avgLatencyMs is null when no record carries latency data.
  // Nothing is ever filled in with an assumed rate.
  NS.summarizePerformance = function summarizePerformance(records) {
    var summary = NS.emptyPerformanceSummary();
    var latencySum = 0, latencyCount = 0, fallbackCount = 0;
    records.forEach(function (rec) {
      summary.total++;
      if (rec.outcome === "success") summary.success++;
      else if (rec.outcome === "failure") summary.failure++;
      else if (rec.outcome === "partial") summary.partial++;
      if (typeof rec.latencyMs === "number") {
        latencySum += rec.latencyMs;
        latencyCount++;
      }
      if (rec.fallbackUsed === true) fallbackCount++;
      if (rec.correction !== undefined && rec.correction !== null) {
        summary.correctionCount++;
      }
    });
    if (summary.total > 0) {
      summary.successRate = NS.roundRate(summary.success / summary.total);
      summary.fallbackRate = NS.roundRate(fallbackCount / summary.total);
    }
    if (latencyCount > 0) {
      summary.avgLatencyMs = Math.round((latencySum / latencyCount) * 100) / 100;
    }
    return summary;
  }

  // Grouped breakdown of one record set by one key (modelId or
  // taskClass): each group is a full summary plus its key, sorted
  // by key so the order is deterministic.
  NS.groupedPerformance = function groupedPerformance(records, key) {
    var groups = {};
    records.forEach(function (rec) {
      var k = rec[key];
      if (!groups[k]) groups[k] = [];
      groups[k].push(rec);
    });
    var out = [];
    Object.keys(groups).sort().forEach(function (k) {
      var summary = NS.summarizePerformance(groups[k]);
      summary[key] = k;
      out.push(summary);
    });
    return out;
  }

  NS.performanceByTaskClass = function performanceByTaskClass(taskClass) {
    if (NS.TASK_CLASSES.indexOf(taskClass) === -1) {
      return { ok: false, errors: ["Unknown taskClass: " + taskClass +
        " (use " + NS.TASK_CLASSES.join(", ") + ")."] };
    }
    var records = NS.performanceLog.filter(function (rec) {
      return rec.taskClass === taskClass;
    });
    var summary = NS.summarizePerformance(records);
    summary.taskClass = taskClass;
    summary.byModel = NS.groupedPerformance(records, "modelId");
    return summary;
  }

  NS.performanceByModel = function performanceByModel(modelId) {
    if (!modelId || typeof modelId !== "string") {
      return { ok: false, errors: ["performanceByModel needs a string modelId."] };
    }
    var records = NS.performanceLog.filter(function (rec) {
      return rec.modelId === modelId;
    });
    var summary = NS.summarizePerformance(records);
    summary.modelId = modelId;
    summary.byTaskClass = NS.groupedPerformance(records, "taskClass");
    return summary;
  }

  // ---- Ranking proposals (never self-applying) --------------------
  NS.findRankingProposal = function findRankingProposal(proposalId) {
    for (var i = 0; i < NS.rankingProposals.length; i++) {
      if (NS.rankingProposals[i].proposalId === proposalId) return NS.rankingProposals[i];
    }
    return null;
  }

  // Records a ranking suggestion. The returned record has state
  // "PROPOSED" and applied: false — proposing NEVER applies a
  // ranking change. A proposal touching a provider/security-critical
  // model is recorded with state "REJECTED" and rejectionReason
  // "REQUIRES_OWNER_SECURITY_APPROVAL" instead: it is recorded so
  // the attempt is visible, it is never applied, and no approval
  // can rescue it — critical provider/security approval can never
  // be bypassed by a ranking proposal.
  NS.proposeRankingChange = function proposeRankingChange(input) {
    var errors = NS.validateRankingProposal(input);
    if (errors.length) {
      return { ok: false, errors: errors };
    }
    var proposal = {
      proposalId: NS.newId("rank"),
      modelId: String(input.modelId),
      taskClass: input.taskClass,
      direction: input.direction,
      reason: String(input.reason).trim(),
      proposedBy: String(input.proposedBy).trim(),
      state: "PROPOSED",
      applied: false,
      createdAt: new Date().toISOString()
    };
    if (NS.isSecurityCriticalModel(proposal.modelId)) {
      proposal.state = "REJECTED";
      proposal.rejectionReason = "REQUIRES_OWNER_SECURITY_APPROVAL";
      NS.rankingProposals.push(proposal);
      if (NS.rankingProposals.length > NS.PROPOSALS_MAX) {
        NS.rankingProposals.splice(0, NS.rankingProposals.length - NS.PROPOSALS_MAX);
      }
      NS.appendAudit({
        at: proposal.createdAt, kind: "ranking-proposal-rejected",
        proposalId: proposal.proposalId, modelId: proposal.modelId,
        taskClass: proposal.taskClass, direction: proposal.direction,
        reason: proposal.rejectionReason
      });
      return NS.clone(proposal);
    }
    NS.rankingProposals.push(proposal);
    if (NS.rankingProposals.length > NS.PROPOSALS_MAX) {
      NS.rankingProposals.splice(0, NS.rankingProposals.length - NS.PROPOSALS_MAX);
    }
    NS.appendAudit({
      at: proposal.createdAt, kind: "ranking-proposal",
      proposalId: proposal.proposalId, modelId: proposal.modelId,
      taskClass: proposal.taskClass, direction: proposal.direction
    });
    return NS.clone(proposal);
  }

  // Applies a PROPOSED ranking proposal — only with an owner
  // approval record {approvedBy, approvedAt}. Without one the
  // result is {applied: false, reason: "REQUIRES_APPROVAL"} and
  // nothing changes. The security boundary is checked BEFORE the
  // approval check: a REJECTED (security-critical) proposal stays
  // rejected, approval or not. Applying records the application
  // and creates the bounded ranking adjustment route() honours for
  // that model + task class; it does not itself execute anything.
  NS.applyRankingChange = function applyRankingChange(proposalId, approval) {
    var proposal = NS.findRankingProposal(proposalId);
    if (!proposal) {
      return { applied: false, reason: "NOT_FOUND" };
    }
    if (proposal.state === "REJECTED") {
      return { applied: false,
        reason: proposal.rejectionReason || "REQUIRES_OWNER_SECURITY_APPROVAL" };
    }
    if (proposal.state === "APPLIED") {
      return { applied: false, reason: "ALREADY_APPLIED" };
    }
    if (proposal.state !== "PROPOSED") {
      return { applied: false, reason: "NOT_PROPOSED" };
    }
    if (!approval) {
      return { applied: false, reason: "REQUIRES_APPROVAL" };
    }
    var approvalErrors = NS.validateRankingApproval(approval);
    if (approvalErrors.length) {
      return { applied: false, reason: "INVALID_APPROVAL", errors: approvalErrors };
    }
    proposal.state = "APPLIED";
    proposal.applied = true;
    proposal.appliedAt = new Date().toISOString();
    proposal.approval = {
      approvedBy: String(approval.approvedBy).trim(),
      approvedAt: String(approval.approvedAt).trim()
    };
    NS.rankingAdjustments.push({
      proposalId: proposal.proposalId,
      modelId: proposal.modelId,
      taskClass: proposal.taskClass,
      direction: proposal.direction,
      adjustment: proposal.direction === "promote"
        ? NS.RANKING_ADJUSTMENT : -NS.RANKING_ADJUSTMENT,
      appliedAt: proposal.appliedAt,
      approvedBy: proposal.approval.approvedBy
    });
    NS.appendAudit({
      at: proposal.appliedAt, kind: "ranking-applied",
      proposalId: proposal.proposalId, modelId: proposal.modelId,
      taskClass: proposal.taskClass, direction: proposal.direction,
      approvedBy: proposal.approval.approvedBy
    });
    return { applied: true, proposal: NS.clone(proposal) };
  }

  NS.getRankingProposals = function getRankingProposals() { return NS.clone(NS.rankingProposals); }
  NS.clearRankingProposals = function clearRankingProposals() {
    NS.rankingProposals.length = 0;
    NS.rankingAdjustments.length = 0;
    return true;
  }

  // ---- Registry management ------------------------------------------
  NS.registerProvider = function registerProvider(provider) {
    var errors = NS.validateProvider(provider);
    if (errors.length) return { ok: false, errors: errors };
    if (NS.providerById(provider.id)) {
      return { ok: false, errors: ["Provider already registered: " + provider.id + "."] };
    }
    NS.PROVIDERS.push({
      id: provider.id, label: provider.label,
      kinds: NS.asArray(provider.kinds), notes: provider.notes ? String(provider.notes) : ""
    });
    return { ok: true, provider: NS.clone(NS.providerById(provider.id)) };
  }

  NS.registerModel = function registerModel(model) {
    var errors = NS.validateModel(model);
    if (errors.length) return { ok: false, errors: errors };
    if (NS.modelById(model.providerId, model.modelId)) {
      return { ok: false, errors: ["Model already registered: " + model.providerId + "/" + model.modelId + "."] };
    }
    var entry = {
      providerId: model.providerId, modelId: model.modelId,
      capabilities: NS.asArray(model.capabilities),
      contextTier: model.contextTier || "small",
      costTier: model.costTier || "medium",
      latencyTier: model.latencyTier || "medium",
      privacyTier: model.privacyTier || "low",
      availability: model.availability || "UNKNOWN",
      verifiedQuality: model.verifiedQuality === undefined ? "UNKNOWN" : NS.clone(model.verifiedQuality),
      securityCritical: model.securityCritical === true,
      notes: model.notes ? String(model.notes) : ""
    };
    NS.MODELS.push(entry);
    return { ok: true, model: NS.clone(entry) };
  }

  // Availability is only ever set by an explicit record. VERIFIED or
  // LIVE requires a source and a checkedAt timestamp; without both
  // the request is refused and the previous state is kept.
  NS.setAvailability = function setAvailability(providerId, modelId, state, record) {
    var model = NS.modelById(providerId, modelId);
    if (!model) return { ok: false, errors: ["Unknown model: " + providerId + "/" + modelId + "."] };
    if (NS.knownTruthStates().indexOf(state) === -1) {
      return { ok: false, errors: ["Unknown availability state: " + state + "."] };
    }
    if (state === "VERIFIED" || state === "LIVE") {
      var rec = record || {};
      if (!rec.source) {
        return { ok: false, errors: ["A VERIFIED/LIVE availability needs a source. State not changed."] };
      }
      if (!rec.checkedAt) {
        return { ok: false, errors: ["A VERIFIED/LIVE availability needs a checkedAt timestamp. State not changed."] };
      }
    }
    model.availability = state;
    NS.appendAudit({
      at: new Date().toISOString(), kind: "availability",
      modelId: modelId, providerId: providerId, state: state
    });
    return { ok: true, model: NS.clone(model) };
  }

  NS.setVerifiedQuality = function setVerifiedQuality(providerId, modelId, quality) {
    var model = NS.modelById(providerId, modelId);
    if (!model) return { ok: false, errors: ["Unknown model: " + providerId + "/" + modelId + "."] };
    var errors = [];
    NS.validateQuality(quality, errors);
    if (errors.length) return { ok: false, errors: errors };
    model.verifiedQuality = quality === undefined ? "UNKNOWN" : NS.clone(quality);
    return { ok: true, model: NS.clone(model) };
  }

  // ---- Read access ------------------------------------------------
  // listProviders/listModels return copies — callers cannot mutate
  // the registry through them. The PROVIDERS/MODELS properties
  // exposed below are the live registry references (same pattern as
  // other MTI6 modules); registry changes go through register* only.
  NS.listProviders = function listProviders() { return NS.clone(NS.PROVIDERS); }
  NS.listModels = function listModels() { return NS.clone(NS.MODELS); }
  NS.getResultsLog = function getResultsLog() { return NS.clone(NS.resultsLog); }
  NS.clearResultsLog = function clearResultsLog() { NS.resultsLog.length = 0; return true; }
  NS.getAuditLog = function getAuditLog() { return NS.clone(NS.auditLog); }
  NS.clearAuditLog = function clearAuditLog() { NS.auditLog.length = 0; return true; }

  NS.getStatusText = function getStatusText() {
    var t = NS.truth();
    var availNote = t ? "Truth states in use." : "Truth not loaded — using built-in truth states (NOT_CONNECTED).";
    return "ModelRouter: " + NS.PROVIDERS.length + " providers, " + NS.MODELS.length +
      " models, " + NS.resultsLog.length + " recorded outcomes (max " + NS.RESULTS_MAX +
      "), " + NS.performanceLog.length + " recorded performance records (max " +
      NS.PERFORMANCE_MAX + "), " + NS.rankingProposals.length +
      " ranking proposals. All model availability UNKNOWN unless an explicit record exists. " +
      availNote + " No live provider connection exists; routing is metadata only.";
  }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
