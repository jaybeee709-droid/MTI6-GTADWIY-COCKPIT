/* MTI6-GTADWIY-COCKPIT — resource-engine: candidate creation, dedupe, evidence, review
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

  NS.createCandidate = function createCandidate(draft, actor, now) {
    if (!NS.validActor(actor)) return Promise.resolve({ ok: false, errors: ["A valid actor {type: OWNER|STAR|WORKER, ref} is required — discovery work is always actor-recorded."] });
    var errors = NS.validateCandidateDraft(draft);
    if (errors.length) return Promise.resolve({ ok: false, errors: errors });
    var at = NS.nowIso(now);
    return NS.readAll().then(function (records) {
      var prior = NS.rejectedMatch(records, draft);
      if (prior && !(typeof draft.materialChangeNote === "string" && draft.materialChangeNote.trim())) {
        return { ok: false, errors: ["This provider+capability was already REJECTED (" + prior.id + ", " +
          (prior.rejection ? prior.rejection.at : "date unrecorded") + ": " +
          (prior.rejection ? prior.rejection.reason : "reason unrecorded") +
          "). Resource memory blocks silent re-discovery (§38): re-review requires a materialChangeNote stating what materially changed."] };
      }
      var datePart = at.slice(0, 10).replace(/-/g, "");
      var prefix = "resource-candidate-" + (NS.slugify(draft.provider || draft.name) || "resource") + "-" + datePart + "-";
      var seq = 1;
      records.forEach(function (r) {
        if (r && typeof r.id === "string" && r.id.indexOf(prefix) === 0) {
          var n = parseInt(r.id.slice(prefix.length), 10);
          if (!isNaN(n) && n >= seq) seq = n + 1;
        }
      });
      var rec = {
        id: prefix + (seq < 10 ? "0" + seq : "" + seq),
        recordKind: NS.RECORD_KIND,
        registry: NS.REGISTRY,
        candidateType: draft.candidateType || "SOURCE",
        name: draft.name,
        provider: draft.provider,
        formerName: draft.formerName || null,
        resourceType: draft.resourceType || "OFFICIAL_API",
        domain: draft.domain,
        category: draft.category || null,
        categoryNote: draft.categoryNote || null,
        capabilities: NS.clone(draft.capabilities || [draft.domain]),
        originalSource: draft.originalSource || null,
        documentation: draft.documentation || null,
        repository: draft.repository || null,
        apiDescription: draft.apiDescription || null,
        openApiAvailable: draft.openApiAvailable === undefined ? null : draft.openApiAvailable,
        mcpAvailable: draft.mcpAvailable === undefined ? null : draft.mcpAvailable,
        authenticationType: draft.authenticationType || "UNKNOWN",
        apiKeyRequired: !!draft.apiKeyRequired,
        oauthRequired: !!draft.oauthRequired,
        credentialState: draft.credentialState || (draft.apiKeyRequired || draft.oauthRequired ? "NOT_PROVISIONED" : "NONE_REQUIRED"),
        credentialCustody: draft.credentialCustody || null,
        freeState: draft.freeState || "UNKNOWN",
        catalogCostState: draft.catalogCostState || null,
        commercialUseState: draft.commercialUseState || "UNKNOWN",
        rateLimits: draft.rateLimits || "UNKNOWN",
        geographicCoverage: draft.geographicCoverage || "UNKNOWN",
        dataCoverage: draft.dataCoverage || "UNKNOWN",
        frontendDirectPossible: draft.frontendDirectPossible === undefined ? null : draft.frontendDirectPossible,
        proxyRequired: !!draft.proxyRequired,
        selfHostable: !!draft.selfHostable,
        license: draft.license || "UNKNOWN",
        attribution: draft.attribution || null,
        cachePolicy: draft.cachePolicy || null,
        freshnessCharacteristics: draft.freshnessCharacteristics || "UNKNOWN",
        securityReview: draft.securityReview || { status: "NOT_REVIEWED", note: null, at: null, by: null },
        termsReview: draft.termsReview || { status: "NOT_REVIEWED", note: null, at: null, by: null },
        maintenanceState: draft.maintenanceState || "UNKNOWN",
        integrationComplexity: draft.integrationComplexity || "UNKNOWN",
        expectedBenefit: draft.expectedBenefit || null,
        benefitLabels: NS.clone(draft.benefitLabels || []),
        existingProviderOverlap: draft.existingProviderOverlap || null,
        possibleFallbackFor: NS.clone(draft.possibleFallbackFor || []),
        possibleReplacementFor: NS.clone(draft.possibleReplacementFor || []),
        fallbackRole: draft.fallbackRole || null,
        ownerApprovalState: "NOT_REQUESTED",
        ownerDecision: null,
        pipelineStage: "DISCOVERED",
        dedupe: { verdict: "NOT_RUN", matchedCandidateId: null, matchedResourceId: null, signals: [], checkedAt: null, checkedBy: null },
        rejection: null,
        supersededBy: null,
        connectionEvidence: null,
        routerProviderId: draft.routerProviderId || null,
        gapRefs: NS.clone(draft.gapRefs || []),
        evidence: NS.clone(draft.evidence || []),
        discoveredThrough: draft.discoveredThrough || null,
        discoveredBy: { type: actor.type, ref: actor.ref },
        discoveredAt: at,
        source: draft.source || "worker-discovery",
        verificationStatus: "UNVERIFIED",
        lastReviewedAt: at.slice(0, 10),
        history: [{ from: null, to: "DISCOVERED", actor: NS.actorLabel(actor), at: at,
          note: prior ? "Re-review of a previously REJECTED source with material change stated: " + draft.materialChangeNote.trim() : "Candidate created." }]
      };
      return NS.persist(rec).then(function () { return { ok: true, record: rec }; });
    });
  }

  /* ---------------- dedupe ---------------- */

  // Multi-anchor dedupe (registry spec §8): identity key + recorded
  // signals. A candidate never dedupes into itself; a match against a
  // CONNECTED candidate is recorded as matchedResourceId (the
  // connected record IS the registry entry — there is no second
  // canonical resource store in this design).
  NS.runDedupe = function runDedupe(id, actor, now) {
    if (!NS.validActor(actor)) return Promise.resolve({ ok: false, errors: ["A valid actor is required to run dedupe."] });
    return NS.getCandidate(id).then(function (rec) {
      if (!rec) return { ok: false, errors: ["Candidate not found: " + id + "."] };
      if (NS.TERMINAL_STAGES.indexOf(rec.pipelineStage) !== -1) {
        return { ok: false, errors: ["Candidate is terminal (" + rec.pipelineStage + "); its record is closed."] };
      }
      return NS.listCandidates().then(function (all) {
        var key = NS.identityKey(rec);
        var signals = [];
        var match = null, variant = null;
        all.forEach(function (other) {
          if (!other || other.id === rec.id) return;
          if (NS.TERMINAL_STAGES.indexOf(other.pipelineStage) !== -1 && other.pipelineStage !== "REJECTED") return;
          var oKey = NS.identityKey(other);
          if (oKey === key) {
            match = other;
            signals.push("same identity key (provider + documentation anchor + domain): " + other.id);
          } else if (NS.normText(other.provider) === NS.normText(rec.provider) && NS.normText(other.domain) === NS.normText(rec.domain)) {
            variant = variant || other;
            signals.push("same provider + domain, different anchor (variant candidate): " + other.id);
          }
          if (rec.documentation && other.documentation && NS.normText(rec.documentation) === NS.normText(other.documentation) && NS.normText(other.domain) === NS.normText(rec.domain)) {
            if (!match) { match = other; }
            signals.push("same documentation URL + domain: " + other.id);
          }
        });
        var verdict = "DISTINCT", matchedCandidateId = null, matchedResourceId = null;
        if (match) {
          verdict = "DUPLICATE";
          if (match.pipelineStage === "CONNECTED") matchedResourceId = match.id;
          else matchedCandidateId = match.id;
        } else if (variant) {
          verdict = "VARIANT_OF";
          matchedCandidateId = variant.id;
        }
        rec.dedupe = {
          verdict: verdict,
          matchedCandidateId: matchedCandidateId,
          matchedResourceId: matchedResourceId,
          signals: signals,
          checkedAt: NS.nowIso(now),
          checkedBy: NS.actorLabel(actor)
        };
        rec.history = (rec.history || []).concat([{
          from: rec.pipelineStage, to: rec.pipelineStage, actor: NS.actorLabel(actor), at: NS.nowIso(now),
          note: "Dedupe run: " + verdict + (matchedCandidateId || matchedResourceId ? " (match: " + (matchedResourceId || matchedCandidateId) + ")" : "") + "."
        }]);
        return NS.persist(rec).then(function () { return { ok: true, record: rec, verdict: verdict }; });
      });
    });
  }

  /* ---------------- evidence / reviews / field updates ---------------- */

  NS.addEvidence = function addEvidence(id, evidence, actor, now) {
    if (!NS.validActor(actor)) return Promise.resolve({ ok: false, errors: ["A valid actor is required to attach evidence."] });
    var errors = NS.validateEvidence(evidence);
    if (errors.length) return Promise.resolve({ ok: false, errors: errors });
    return NS.getCandidate(id).then(function (rec) {
      if (!rec) return { ok: false, errors: ["Candidate not found: " + id + "."] };
      if (NS.TERMINAL_STAGES.indexOf(rec.pipelineStage) !== -1) {
        return { ok: false, errors: ["Candidate is terminal (" + rec.pipelineStage + "); its evidence record is closed."] };
      }
      var ev = NS.clone(evidence);
      if (!ev.at) ev.at = NS.nowIso(now);
      rec.evidence = (rec.evidence || []).concat([ev]);
      rec.history = (rec.history || []).concat([{
        from: rec.pipelineStage, to: rec.pipelineStage, actor: NS.actorLabel(actor), at: NS.nowIso(now),
        note: "Evidence attached (" + ev.kind + ": " + ev.ref + ")."
      }]);
      return NS.persist(rec).then(function () { return { ok: true, record: rec }; });
    });
  }

  // Reviews are recorded facts (who reviewed what, when, with what
  // outcome), not stage claims: the stage machine reads them at the
  // SECURITY_REVIEWED / TERMS_REVIEWED gates.
  NS.recordReview = function recordReview(id, kind, review, actor, now) {
    review = review || {};
    if (!NS.validActor(actor)) return Promise.resolve({ ok: false, errors: ["A valid actor is required to record a review."] });
    if (kind !== "security" && kind !== "terms") {
      return Promise.resolve({ ok: false, errors: ["Review kind must be \"security\" or \"terms\"."] });
    }
    var status = review.status || "REVIEWED";
    if (NS.REVIEW_STATUSES.indexOf(status) === -1) {
      return Promise.resolve({ ok: false, errors: ["Review status must be one of " + NS.REVIEW_STATUSES.join(", ") + "."] });
    }
    return NS.getCandidate(id).then(function (rec) {
      if (!rec) return { ok: false, errors: ["Candidate not found: " + id + "."] };
      if (NS.TERMINAL_STAGES.indexOf(rec.pipelineStage) !== -1) {
        return { ok: false, errors: ["Candidate is terminal (" + rec.pipelineStage + "); its record is closed."] };
      }
      var field = kind === "security" ? "securityReview" : "termsReview";
      rec[field] = { status: status, note: review.note || null, at: NS.nowIso(now), by: NS.actorLabel(actor) };
      rec.lastReviewedAt = NS.nowIso(now).slice(0, 10);
      rec.history = (rec.history || []).concat([{
        from: rec.pipelineStage, to: rec.pipelineStage, actor: NS.actorLabel(actor), at: NS.nowIso(now),
        note: (kind === "security" ? "Security" : "Terms") + " review recorded: " + status + (review.note ? " — " + review.note : "") + "."
      }]);
      return NS.persist(rec).then(function () { return { ok: true, record: rec }; });
    });
  }

  // Research-field updates only. Governance fields (stage, owner
  // decision, truth, identity) are NOT patchable here — they move
  // through the machine and the owner functions, never by edit.
  NS.PATCHABLE = ["category", "categoryNote", "capabilities", "documentation",
    "repository", "apiDescription", "openApiAvailable", "mcpAvailable",
    "authenticationType", "apiKeyRequired", "oauthRequired", "credentialState",
    "credentialCustody", "freeState", "commercialUseState", "rateLimits",
    "geographicCoverage", "dataCoverage", "frontendDirectPossible",
    "proxyRequired", "selfHostable", "license", "attribution", "cachePolicy",
    "freshnessCharacteristics", "maintenanceState", "integrationComplexity",
    "expectedBenefit", "benefitLabels", "existingProviderOverlap",
    "possibleFallbackFor", "possibleReplacementFor", "fallbackRole",
    "routerProviderId", "formerName"];
  NS.updateCandidate = function updateCandidate(id, patch, actor, now) {
    if (!NS.validActor(actor)) return Promise.resolve({ ok: false, errors: ["A valid actor is required to update a candidate."] });
    if (!patch || typeof patch !== "object") return Promise.resolve({ ok: false, errors: ["A patch object is required."] });
    var secErrs = NS.secretKeyErrors(patch, "", []);
    if (secErrs.length) return Promise.resolve({ ok: false, errors: secErrs });
    var bad = Object.keys(patch).filter(function (k) { return NS.PATCHABLE.indexOf(k) === -1; });
    if (bad.length) {
      return Promise.resolve({ ok: false, errors: ["Fields not patchable through updateCandidate (governance moves through the stage machine / owner functions only): " + bad.join(", ") + "."] });
    }
    if (patch.freeState !== undefined && NS.COST_STATES.indexOf(patch.freeState) === -1) {
      return Promise.resolve({ ok: false, errors: ["freeState must be an exact addendum cost class."] });
    }
    if (patch.benefitLabels !== undefined) {
      var bErr = [];
      (patch.benefitLabels || []).forEach(function (b) {
        if (NS.BENEFIT_LABELS.indexOf(b) === -1) bErr.push("Unknown benefit label: " + b + ".");
      });
      if (bErr.length) return Promise.resolve({ ok: false, errors: bErr });
    }
    return NS.getCandidate(id).then(function (rec) {
      if (!rec) return { ok: false, errors: ["Candidate not found: " + id + "."] };
      if (NS.TERMINAL_STAGES.indexOf(rec.pipelineStage) !== -1) {
        return { ok: false, errors: ["Candidate is terminal (" + rec.pipelineStage + "); its record is closed."] };
      }
      Object.keys(patch).forEach(function (k) { rec[k] = NS.clone(patch[k]); });
      rec.lastReviewedAt = NS.nowIso(now).slice(0, 10);
      rec.history = (rec.history || []).concat([{
        from: rec.pipelineStage, to: rec.pipelineStage, actor: NS.actorLabel(actor), at: NS.nowIso(now),
        note: "Research fields updated: " + Object.keys(patch).join(", ") + "."
      }]);
      return NS.persist(rec).then(function () { return { ok: true, record: rec }; });
    });
  }
})(window);
