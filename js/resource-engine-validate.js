/* MTI6-GTADWIY-COCKPIT — resource-engine: candidate/gap validators
 * Part of the js/resource-engine.js split (v273). Classic script, no
 * import/export: loaded before js/resource-engine.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6ResourceEngine
 * namespace (NS); the barrel assembles the public surface
 * (global.ResourceEngine). Move-only split — no behavior change. See
 * js/resource-engine.js for the file header.
 */
(function (global) {
  "use strict";
  var NS = global.__MTI6ResourceEngine = global.__MTI6ResourceEngine || {};

  /* ---------------- validation ---------------- */

  NS.validateEvidence = function validateEvidence(ev) {
    var errors = [];
    if (!ev || typeof ev !== "object") return ["Evidence must be an object."];
    if (NS.EVIDENCE_KINDS.indexOf(ev.kind) === -1) errors.push("Evidence kind must be one of " + NS.EVIDENCE_KINDS.join(", ") + ".");
    if (!ev.ref || typeof ev.ref !== "string") errors.push("Evidence needs a ref (URL, document id, or owner note).");
    return errors;
  }
  NS.validateReview = function validateReview(rv, field) {
    var errors = [];
    if (rv === undefined) return errors;
    if (!rv || typeof rv !== "object") return [field + " must be an object {status, note, at, by}."];
    if (NS.REVIEW_STATUSES.indexOf(rv.status) === -1) {
      errors.push(field + ".status must be one of " + NS.REVIEW_STATUSES.join(", ") + ".");
    }
    return errors;
  }

  // Draft validation (creation-time). A candidate is born DISCOVERED
  // and UNVERIFIED; stages, owner decisions and connection evidence
  // are earned through the machine, never declared in a draft.
  NS.validateCandidateDraft = function validateCandidateDraft(draft) {
    var errors = [];
    if (!draft || typeof draft !== "object") return ["Candidate draft must be an object."];
    errors = errors.concat(NS.secretKeyErrors(draft, "", []));
    if (!draft.name || typeof draft.name !== "string") errors.push("name is required (the provider's own name for the resource).");
    if (!draft.provider || typeof draft.provider !== "string") errors.push("provider is required (the operating organization).");
    if (!draft.domain || typeof draft.domain !== "string") errors.push("domain is required (the capability domain, e.g. weather, geocoding, crypto-protocol).");
    var ctype = draft.candidateType || "SOURCE";
    if (NS.CANDIDATE_TYPES.indexOf(ctype) === -1) errors.push("candidateType must be SOURCE or SOFTWARE.");
    if (draft.resourceType !== undefined && NS.RESOURCE_TYPES.indexOf(draft.resourceType) === -1) {
      errors.push("resourceType must be one of " + NS.RESOURCE_TYPES.join(", ") + ".");
    }
    if (draft.authenticationType !== undefined && NS.AUTH_TYPES.indexOf(draft.authenticationType) === -1) {
      errors.push("authenticationType must be one of " + NS.AUTH_TYPES.join(", ") + ".");
    }
    if (draft.freeState !== undefined && NS.COST_STATES.indexOf(draft.freeState) === -1) {
      errors.push("freeState must be an exact addendum cost class: " + NS.COST_STATES.join(", ") + ".");
    }
    if (draft.credentialState !== undefined && NS.CREDENTIAL_STATES.indexOf(draft.credentialState) === -1) {
      errors.push("credentialState must be one of " + NS.CREDENTIAL_STATES.join(", ") + " (existence only — never a value).");
    }
    ["verificationStatus", "truthState"].forEach(function (k) {
      if (draft[k] !== undefined && draft[k] !== "UNVERIFIED") {
        errors.push("Resource candidates are always UNVERIFIED; " + k + " may not be set to " + draft[k] + ".");
      }
    });
    if (draft.pipelineStage !== undefined) {
      errors.push("pipelineStage is set by the engine (born DISCOVERED), never by a draft.");
    }
    if (draft.ownerApprovalState !== undefined && draft.ownerApprovalState !== "NOT_REQUESTED") {
      errors.push("ownerApprovalState is earned through the pipeline and the owner's decision, never declared in a draft.");
    }
    if (draft.benefitLabels !== undefined) {
      if (!Array.isArray(draft.benefitLabels)) errors.push("benefitLabels must be an array of §15 labels.");
      else draft.benefitLabels.forEach(function (b) {
        if (NS.BENEFIT_LABELS.indexOf(b) === -1) errors.push("Unknown benefit label: " + b + " (§15 labels only; no invented categories, no scores).");
      });
    }
    if (draft.evidence !== undefined) {
      if (!Array.isArray(draft.evidence)) errors.push("evidence must be an array.");
      else draft.evidence.forEach(function (ev, i) {
        NS.validateEvidence(ev).forEach(function (e) { errors.push("evidence[" + i + "]: " + e); });
      });
    }
    errors = errors.concat(NS.validateReview(draft.securityReview, "securityReview"));
    errors = errors.concat(NS.validateReview(draft.termsReview, "termsReview"));
    return errors;
  }

  // Full-record validation — used by ensureSeeds (fail-closed import)
  // and available to whole-set integrity checks. Shape + governance
  // consistency only; stage-gate prerequisites are the machine's job.
  NS.validateResourceCandidate = function validateResourceCandidate(rec) {
    var errors = [];
    if (!rec || typeof rec !== "object") return ["Record must be an object."];
    if (rec.recordKind !== NS.RECORD_KIND) errors.push("recordKind must be RESOURCE_CANDIDATE.");
    if (rec.registry !== NS.REGISTRY) errors.push("registry must be \"resources\".");
    if (!rec.id || typeof rec.id !== "string") errors.push("Record needs an id.");
    errors = errors.concat(NS.secretKeyErrors(rec, "", []));
    if (!rec.name) errors.push("name is required.");
    if (!rec.provider) errors.push("provider is required.");
    if (!rec.domain) errors.push("domain is required.");
    if (NS.CANDIDATE_TYPES.indexOf(rec.candidateType || "SOURCE") === -1) errors.push("candidateType must be SOURCE or SOFTWARE.");
    if (rec.freeState !== undefined && NS.COST_STATES.indexOf(rec.freeState) === -1) {
      errors.push("freeState must be an exact addendum cost class (" + rec.freeState + " is not one).");
    }
    if (rec.credentialState !== undefined && NS.CREDENTIAL_STATES.indexOf(rec.credentialState) === -1) {
      errors.push("credentialState is not a known existence state.");
    }
    if (NS.STAGES.concat(NS.PARKED_STAGES).concat(NS.TERMINAL_STAGES).indexOf(rec.pipelineStage) === -1) {
      errors.push("Unknown pipelineStage: " + rec.pipelineStage + ".");
    }
    if (rec.verificationStatus !== undefined && rec.verificationStatus !== "UNVERIFIED") {
      errors.push("A resource candidate is never VERIFIED by registration; verificationStatus must be UNVERIFIED.");
    }
    if (rec.pipelineStage === "CONNECTED" && (!rec.connectionEvidence || typeof rec.connectionEvidence !== "string")) {
      errors.push("CONNECTED requires connectionEvidence naming the real wiring.");
    }
    if ((rec.pipelineStage === "OWNER_APPROVED" || rec.pipelineStage === "CONNECTED" || rec.pipelineStage === "DEGRADED") &&
        rec.ownerApprovalState !== "APPROVED") {
      errors.push("Stage " + rec.pipelineStage + " requires ownerApprovalState APPROVED (the owner's recorded decision).");
    }
    if (rec.ownerApprovalState === "APPROVED" && !rec.ownerDecision) {
      errors.push("ownerApprovalState APPROVED requires the recorded ownerDecision.");
    }
    if (rec.pipelineStage === "REJECTED" && !rec.rejection) {
      errors.push("REJECTED requires the retained rejection {reason, at, by}.");
    }
    if (rec.pipelineStage === "SUPERSEDED" && !rec.supersededBy) {
      errors.push("SUPERSEDED requires supersededBy (the surviving record).");
    }
    if (Array.isArray(rec.benefitLabels)) {
      rec.benefitLabels.forEach(function (b) {
        if (NS.BENEFIT_LABELS.indexOf(b) === -1) errors.push("Unknown benefit label: " + b + ".");
      });
    }
    errors = errors.concat(NS.validateReview(rec.securityReview, "securityReview"));
    errors = errors.concat(NS.validateReview(rec.termsReview, "termsReview"));
    return errors;
  }

  NS.validateGap = function validateGap(gap) {
    var errors = [];
    if (!gap || typeof gap !== "object") return ["Gap must be an object."];
    errors = errors.concat(NS.secretKeyErrors(gap, "", []));
    if (!gap.capability || typeof gap.capability !== "string") errors.push("A gap needs a capability.");
    if (!gap.title || typeof gap.title !== "string") errors.push("A gap needs a title.");
    if (!gap.currentState || typeof gap.currentState !== "string") {
      errors.push("A gap needs a currentState — the honest present state (NO_DATA / NOT_CONNECTED / ...), never an invented one.");
    }
    if (gap.status !== undefined && NS.GAP_STATUSES.indexOf(gap.status) === -1) {
      errors.push("Gap status must be one of " + NS.GAP_STATUSES.join(", ") + ".");
    }
    return errors;
  }

  /* ---------------- creation ---------------- */

  // §38 resource memory: a REJECTED record blocks silent re-discovery
  // of the same identity+capability. Re-review is possible only with
  // a materialChangeNote stating what changed.
  NS.rejectedMatch = function rejectedMatch(records, draft) {
    var key = NS.identityKey({
      provider: draft.provider, name: draft.name,
      documentation: draft.documentation, originalSource: draft.originalSource,
      domain: draft.domain
    });
    var found = null;
    (records || []).forEach(function (r) {
      if (found || !NS.isCandidate(r) || r.pipelineStage !== "REJECTED") return;
      if (NS.identityKey(r) === key) found = r;
    });
    return found;
  }
})(window);
