/* MTI6-GTADWIY-COCKPIT — model-router: validators + registry lookups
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

  // ---- Validation (knowledge-model style: error list, no throw) ---
  NS.validateProvider = function validateProvider(provider) {
    var errors = [];
    if (!provider || typeof provider !== "object") {
      return ["Provider must be an object."];
    }
    Object.keys(provider).forEach(function (k) {
      if (NS.isSecretKey(k)) {
        errors.push("Secret-looking field not allowed in a provider record: " + k + ".");
      }
    });
    if (!provider.id || typeof provider.id !== "string") {
      errors.push("Provider needs a string id.");
    }
    if (!provider.label || typeof provider.label !== "string") {
      errors.push("Provider needs a string label.");
    }
    if (provider.kinds !== undefined && !Array.isArray(provider.kinds)) {
      errors.push("Provider kinds must be an array.");
    }
    return errors;
  }

  NS.validateQuality = function validateQuality(quality, errors) {
    if (quality === undefined || quality === null) return;
    if (quality === "UNKNOWN") return;
    if (typeof quality === "string") {
      if (NS.knownTruthStates().indexOf(quality) === -1) {
        errors.push("Unknown verifiedQuality state: " + quality + ".");
      }
      return;
    }
    if (typeof quality !== "object") {
      errors.push("verifiedQuality must be \"UNKNOWN\" or an object {state, score?, source?, checkedAt?}.");
      return;
    }
    var state = quality.state || "UNKNOWN";
    if (NS.knownTruthStates().indexOf(state) === -1) {
      errors.push("Unknown verifiedQuality state: " + state + ".");
    }
    if (quality.score !== undefined &&
        (typeof quality.score !== "number" || quality.score < 0 || quality.score > 1)) {
      errors.push("verifiedQuality score must be a number between 0 and 1.");
    }
    // A VERIFIED/LIVE quality claim needs a source and a timestamp,
    // exactly like a VERIFIED knowledge entry. Without both, the
    // claim is rejected, never silently accepted.
    if (state === "VERIFIED" || state === "LIVE") {
      if (!quality.source) {
        errors.push("A VERIFIED/LIVE verifiedQuality needs a source.");
      }
      if (!quality.checkedAt) {
        errors.push("A VERIFIED/LIVE verifiedQuality needs a checkedAt timestamp.");
      }
    }
    Object.keys(quality).forEach(function (k) {
      if (NS.isSecretKey(k)) {
        errors.push("Secret-looking field not allowed in verifiedQuality: " + k + ".");
      }
    });
  }

  NS.validateModel = function validateModel(model) {
    var errors = [];
    if (!model || typeof model !== "object") {
      return ["Model must be an object."];
    }
    Object.keys(model).forEach(function (k) {
      if (NS.isSecretKey(k)) {
        errors.push("Secret-looking field not allowed in a model record: " + k + ".");
      }
    });
    if (!model.providerId || typeof model.providerId !== "string") {
      errors.push("Model needs a string providerId.");
    } else if (!NS.providerById(model.providerId)) {
      errors.push("Unknown providerId: " + model.providerId + ".");
    }
    if (!model.modelId || typeof model.modelId !== "string") {
      errors.push("Model needs a string modelId.");
    }
    if (model.capabilities !== undefined) {
      if (!Array.isArray(model.capabilities)) {
        errors.push("Model capabilities must be an array.");
      } else {
        model.capabilities.forEach(function (c) {
          if (NS.CAPABILITIES.indexOf(c) === -1) {
            errors.push("Unknown capability: " + c + ".");
          }
        });
      }
    }
    [["contextTier", "context"], ["costTier", "cost"],
     ["latencyTier", "latency"], ["privacyTier", "privacy"]].forEach(function (pair) {
      var field = pair[0], kind = pair[1];
      if (model[field] !== undefined && NS.tierRank(kind, model[field]) === null) {
        errors.push("Unknown " + field + ": " + model[field] +
          " (use " + NS.TIERS[kind].join(", ") + ").");
      }
    });
    if (model.availability !== undefined &&
        NS.knownTruthStates().indexOf(model.availability) === -1) {
      errors.push("Unknown availability state: " + model.availability + ".");
    }
    // securityCritical is an owner-set flag, not a score: it marks a
    // model whose ranking must never be changed by a proposal.
    if (model.securityCritical !== undefined && typeof model.securityCritical !== "boolean") {
      errors.push("securityCritical must be a boolean.");
    }
    NS.validateQuality(model.verifiedQuality, errors);
    return errors;
  }

  NS.validateOutcome = function validateOutcome(record) {
    var errors = [];
    if (!record || typeof record !== "object") {
      return ["Outcome record must be an object."];
    }
    Object.keys(record).forEach(function (k) {
      if (NS.isSecretKey(k)) {
        errors.push("Secret-looking field not allowed in an outcome record: " + k + ".");
      }
    });
    if (!record.botId || typeof record.botId !== "string") {
      errors.push("Outcome record needs a string botId.");
    }
    if (!record.modelId || typeof record.modelId !== "string") {
      errors.push("Outcome record needs a string modelId.");
    }
    if (!record.task || typeof record.task !== "string") {
      errors.push("Outcome record needs a string task.");
    }
    if (NS.OUTCOMES.indexOf(record.outcome) === -1) {
      errors.push("Unknown outcome: " + record.outcome +
        " (use " + NS.OUTCOMES.join(", ") + ").");
    }
    if (record.latencyMs !== undefined &&
        (typeof record.latencyMs !== "number" || record.latencyMs < 0)) {
      errors.push("latencyMs must be a non-negative number.");
    }
    return errors;
  }

  // Verification for a performance record: a Truth state, as a bare
  // state string or as {state, source?, checkedAt?}. The rule is the
  // same as for verifiedQuality elsewhere: VERIFIED/LIVE needs a
  // source and a checkedAt timestamp, and without both the claim is
  // rejected, never silently accepted. One deliberate difference
  // from verifiedQuality: a bare "VERIFIED"/"LIVE" string is also
  // rejected, because a bare string carries no source or timestamp
  // at all — a performance record claiming verification must be
  // able to name what verified it and when. "UNKNOWN" (or an
  // omitted verification) means the outcome was not verified —
  // never a success claim.
  NS.validateVerification = function validateVerification(verification, errors) {
    if (verification === undefined || verification === null) return;
    if (typeof verification === "string") {
      if (NS.knownTruthStates().indexOf(verification) === -1) {
        errors.push("Unknown verification state: " + verification + ".");
      } else if (verification === "VERIFIED" || verification === "LIVE") {
        errors.push("A VERIFIED/LIVE verification needs a source and a checkedAt timestamp; a bare state string carries neither.");
      }
      return;
    }
    if (typeof verification !== "object") {
      errors.push("verification must be a Truth state string or an object {state, source?, checkedAt?}.");
      return;
    }
    var state = verification.state || "UNKNOWN";
    if (NS.knownTruthStates().indexOf(state) === -1) {
      errors.push("Unknown verification state: " + state + ".");
    }
    if (state === "VERIFIED" || state === "LIVE") {
      if (!verification.source) {
        errors.push("A VERIFIED/LIVE verification needs a source.");
      }
      if (!verification.checkedAt) {
        errors.push("A VERIFIED/LIVE verification needs a checkedAt timestamp.");
      }
    }
    Object.keys(verification).forEach(function (k) {
      if (NS.isSecretKey(k)) {
        errors.push("Secret-looking field not allowed in verification: " + k + ".");
      }
    });
  }

  NS.validatePerformance = function validatePerformance(record) {
    var errors = [];
    if (!record || typeof record !== "object") {
      return ["Performance record must be an object."];
    }
    Object.keys(record).forEach(function (k) {
      if (NS.isSecretKey(k)) {
        errors.push("Secret-looking field not allowed in a performance record: " + k + ".");
      }
    });
    if (!record.modelId || typeof record.modelId !== "string") {
      errors.push("Performance record needs a string modelId.");
    }
    if (NS.TASK_CLASSES.indexOf(record.taskClass) === -1) {
      errors.push("Unknown taskClass: " + record.taskClass +
        " (use " + NS.TASK_CLASSES.join(", ") + ").");
    }
    if (NS.OUTCOMES.indexOf(record.outcome) === -1) {
      errors.push("Unknown outcome: " + record.outcome +
        " (use " + NS.OUTCOMES.join(", ") + ").");
    }
    NS.validateVerification(record.verification, errors);
    if (record.latencyMs !== undefined &&
        (typeof record.latencyMs !== "number" || record.latencyMs < 0)) {
      errors.push("latencyMs must be a non-negative number.");
    }
    if (record.costNote !== undefined && typeof record.costNote !== "string") {
      errors.push("costNote must be a string.");
    }
    if (record.retries !== undefined &&
        (typeof record.retries !== "number" || record.retries < 0 ||
         Math.floor(record.retries) !== record.retries)) {
      errors.push("retries must be a non-negative integer.");
    }
    if (record.fallbackUsed !== undefined && typeof record.fallbackUsed !== "boolean") {
      errors.push("fallbackUsed must be a boolean.");
    }
    if (record.usefulness !== undefined && record.usefulness !== null &&
        (typeof record.usefulness !== "number" ||
         Math.floor(record.usefulness) !== record.usefulness ||
         record.usefulness < 1 || record.usefulness > 5)) {
      errors.push("usefulness must be a 1-5 integer rating or null.");
    }
    if (record.correction !== undefined && record.correction !== null) {
      if (typeof record.correction !== "object") {
        errors.push("correction must be a correction record object or null.");
      } else {
        Object.keys(record.correction).forEach(function (k) {
          if (NS.isSecretKey(k)) {
            errors.push("Secret-looking field not allowed in correction: " + k + ".");
          }
        });
        if (record.correction.by !== undefined && typeof record.correction.by !== "string") {
          errors.push("correction.by must be a string (owner id or worker id).");
        }
        if (record.correction.note !== undefined && typeof record.correction.note !== "string") {
          errors.push("correction.note must be a string.");
        }
        if (record.correction.at !== undefined && typeof record.correction.at !== "string") {
          errors.push("correction.at must be a string timestamp.");
        }
      }
    }
    return errors;
  }

  // A ranking proposal names a real registered model (a proposal for
  // a phantom model is refused), a closed task class, a direction,
  // and a reason. proposedBy names who proposed it (owner id or
  // worker id) — a proposal is a record of a suggestion, never an
  // application of a change.
  NS.validateRankingProposal = function validateRankingProposal(input) {
    var errors = [];
    if (!input || typeof input !== "object") {
      return ["Ranking proposal must be an object."];
    }
    Object.keys(input).forEach(function (k) {
      if (NS.isSecretKey(k)) {
        errors.push("Secret-looking field not allowed in a ranking proposal: " + k + ".");
      }
    });
    if (!input.modelId || typeof input.modelId !== "string") {
      errors.push("Ranking proposal needs a string modelId.");
    } else if (!NS.modelsByModelId(input.modelId).length) {
      errors.push("Unknown model: " + input.modelId + ".");
    }
    if (NS.TASK_CLASSES.indexOf(input.taskClass) === -1) {
      errors.push("Unknown taskClass: " + input.taskClass +
        " (use " + NS.TASK_CLASSES.join(", ") + ").");
    }
    if (NS.RANKING_DIRECTIONS.indexOf(input.direction) === -1) {
      errors.push("Unknown direction: " + input.direction +
        " (use " + NS.RANKING_DIRECTIONS.join(", ") + ").");
    }
    if (!input.reason || typeof input.reason !== "string" || !input.reason.trim()) {
      errors.push("Ranking proposal needs a non-empty string reason.");
    }
    if (!input.proposedBy || typeof input.proposedBy !== "string" || !input.proposedBy.trim()) {
      errors.push("Ranking proposal needs a non-empty string proposedBy.");
    }
    return errors;
  }

  // An owner approval record: who approved, and when. The scope is
  // the proposal itself (proposalId), so no separate scope string
  // is needed here — unlike learning proposals, which carry their
  // own target.
  NS.validateRankingApproval = function validateRankingApproval(approval) {
    var errors = [];
    if (!approval || typeof approval !== "object") {
      return ["Approval must be an object {approvedBy, approvedAt}."];
    }
    if (!approval.approvedBy || typeof approval.approvedBy !== "string" || !approval.approvedBy.trim()) {
      errors.push("approval.approvedBy is required and must be a non-empty string.");
    }
    if (!approval.approvedAt || typeof approval.approvedAt !== "string" || !approval.approvedAt.trim()) {
      errors.push("approval.approvedAt is required and must be a non-empty string.");
    }
    return errors;
  }

  // ---- Lookups ------------------------------------------------------
  NS.providerById = function providerById(id) {
    for (var i = 0; i < NS.PROVIDERS.length; i++) {
      if (NS.PROVIDERS[i].id === id) return NS.PROVIDERS[i];
    }
    return null;
  }

  NS.modelById = function modelById(providerId, modelId) {
    for (var i = 0; i < NS.MODELS.length; i++) {
      if (NS.MODELS[i].providerId === providerId && NS.MODELS[i].modelId === modelId) {
        return NS.MODELS[i];
      }
    }
    return null;
  }

  // All registry entries sharing one modelId (modelIds are unique
  // per provider, not globally). Ranking proposals match by modelId
  // alone, so the security-critical check is fail-closed: if ANY
  // entry with that modelId is security-critical, the model counts
  // as security-critical.
  NS.modelsByModelId = function modelsByModelId(modelId) {
    var out = [];
    for (var i = 0; i < NS.MODELS.length; i++) {
      if (NS.MODELS[i].modelId === modelId) out.push(NS.MODELS[i]);
    }
    return out;
  }

  // A model is provider/security-critical when its registry record
  // carries securityCritical: true. The flag is set at registration
  // by the owner; it marks a model whose ranking must never be
  // changed by a proposal — only an owner security approval could
  // ever touch it, and no such approval path exists in this unit,
  // so proposals touching it are rejected outright.
  NS.isSecurityCriticalModel = function isSecurityCriticalModel(modelId) {
    var matches = NS.modelsByModelId(modelId);
    for (var i = 0; i < matches.length; i++) {
      if (matches[i].securityCritical === true) return true;
    }
    return false;
  }

  NS.providerLabel = function providerLabel(id) {
    var p = NS.providerById(id);
    return p ? p.label : id;
  }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
