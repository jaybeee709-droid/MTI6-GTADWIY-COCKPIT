/* MTI6-GTADWIY-COCKPIT — resource-engine: transitions + approval/connection lifecycle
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

  /* ---------------- stage machine ---------------- */

  // The ONLY way a candidate changes stage inside the working
  // pipeline. Enforces: known stages, linear order (no skipping),
  // terminal-stage rules, stage entry requirements, append-only
  // history with the actor recorded. OWNER_APPROVED and CONNECTED are
  // refused here by construction (not reachable targets): approval is
  // the owner's decision function and connection is an evidence
  // recording — neither is a stage transition this machine performs.
  // DEGRADED is likewise refused here; it is entered only through
  // markDegraded() from CONNECTED.
  NS.transitionCandidate = function transitionCandidate(id, toStage, actor, opts) {
    opts = opts || {};
    if (!NS.validActor(actor)) return Promise.resolve({ ok: false, errors: ["A valid actor is required for a stage transition."] });
    return NS.getCandidate(id).then(function (rec) {
      if (!rec) return { ok: false, errors: ["Candidate not found: " + id + "."] };
      var from = rec.pipelineStage;
      if (NS.TERMINAL_STAGES.indexOf(from) !== -1) {
        return { ok: false, errors: ["Candidate is in terminal stage " + from + "; terminal candidates never transition again (retained as resource memory)."] };
      }
      if (toStage === "OWNER_APPROVED") {
        return { ok: false, errors: ["OWNER_APPROVED is not a stage transition: it is set only by the owner's decision function approveCandidate() (§35/§36)."] };
      }
      if (toStage === "CONNECTED") {
        return { ok: false, errors: ["CONNECTED is not a stage transition: it is recorded only by markConnected() with wiring evidence. The engine records connections; it never wires code itself."] };
      }
      if (toStage === "DEGRADED") {
        return { ok: false, errors: ["DEGRADED is entered only from CONNECTED through markDegraded() with a measured health failure note."] };
      }
      if (from === "DEGRADED") {
        return { ok: false, errors: ["Candidate is DEGRADED; the only way back is restoreConnected() with fresh wiring/health evidence."] };
      }
      if (toStage === "REJECTED") {
        if (!opts.reason || typeof opts.reason !== "string" || !opts.reason.trim()) {
          return { ok: false, errors: ["REJECTED requires a reason (retained as resource memory, §38)."] };
        }
        rec.rejection = { reason: opts.reason.trim(), at: NS.nowIso(opts.now), by: NS.actorLabel(actor) };
      } else if (toStage === "SUPERSEDED") {
        var sup = opts.supersededBy || rec.dedupe.matchedResourceId || rec.dedupe.matchedCandidateId;
        if (!sup) {
          return { ok: false, errors: ["SUPERSEDED requires supersededBy — the surviving record that replaces this one."] };
        }
        return NS.getCandidate(sup).then(function (survivor) {
          if (!survivor) return { ok: false, errors: ["supersededBy \"" + sup + "\" is not a recorded candidate; a superseding record must exist."] };
          rec.supersededBy = sup;
          return NS.applyTransition(rec, from, "SUPERSEDED", actor, opts,
            "Superseded by " + sup + ".");
        });
      } else {
        if (NS.STAGES.indexOf(toStage) === -1) {
          return { ok: false, errors: ["Unknown stage: " + toStage + "."] };
        }
        if (NS.NEXT_STAGE[from] !== toStage) {
          return { ok: false, errors: ["Illegal stage transition " + from + " -> " + toStage + ": stages advance one step at a time (next legal stage is " + (NS.NEXT_STAGE[from] || "none") + "), or to REJECTED / SUPERSEDED."] };
        }
        // Stage entry requirements (fail-closed: a stage name is
        // never claimed without its work).
        if (toStage === "NORMALIZED" && (!rec.name || !rec.provider || !rec.domain)) {
          return { ok: false, errors: ["NORMALIZED requires name, provider and domain as the provider states them."] };
        }
        if (toStage === "DEDUPED" && rec.dedupe.verdict === "NOT_RUN") {
          return { ok: false, errors: ["DEDUPED requires a recorded dedupe run (runDedupe first)."] };
        }
        if (toStage === "DEDUPED" && (rec.dedupe.verdict === "DUPLICATE" || rec.dedupe.verdict === "VARIANT_OF")) {
          return { ok: false, errors: ["Dedupe verdict is " + rec.dedupe.verdict + " against " + (rec.dedupe.matchedResourceId || rec.dedupe.matchedCandidateId) + "; the candidate cannot advance as a distinct resource. Supersede it or reject it."] };
        }
        if (toStage === "TESTED" && !(rec.evidence || []).some(function (ev) { return ev.kind === "TEST" || ev.kind === "ENDPOINT_PROBE"; })) {
          return { ok: false, errors: ["TESTED requires a recorded capability test (evidence of kind TEST or ENDPOINT_PROBE — the record of a real test call, not a vibe)."] };
        }
        if (toStage === "SECURITY_REVIEWED" && (!rec.securityReview || rec.securityReview.status !== "REVIEWED")) {
          return { ok: false, errors: ["SECURITY_REVIEWED requires a recorded security review with status REVIEWED (recordReview first)."] };
        }
        if (toStage === "TERMS_REVIEWED") {
          if (!rec.termsReview || rec.termsReview.status === "TERMS_REVIEW_REQUIRED") {
            return { ok: false, errors: ["TERMS_REVIEW_REQUIRED stands on this candidate; it cannot pass the terms gate while the flag stands."] };
          }
          if (!rec.termsReview || rec.termsReview.status !== "REVIEWED") {
            return { ok: false, errors: ["TERMS_REVIEWED requires a recorded terms review with status REVIEWED (recordReview first)."] };
          }
          if (!rec.license || rec.license === "UNKNOWN") {
            return { ok: false, errors: ["TERMS_REVIEWED requires a known license; UNKNOWN blocks the terms gate."] };
          }
        }
        if (toStage === "PREPARED") {
          if (!rec.evidence || rec.evidence.length < 1) {
            return { ok: false, errors: ["PREPARED requires at least one evidence entry with provenance. Absence of evidence caps a candidate below PREPARED."] };
          }
          if (rec.ownerApprovalState === "NOT_REQUESTED") rec.ownerApprovalState = "PENDING";
        }
      }
      return NS.applyTransition(rec, from, toStage, actor, opts, opts.note || null);
    });
  }
  NS.applyTransition = function applyTransition(rec, from, toStage, actor, opts, defaultNote) {
    rec.pipelineStage = toStage;
    rec.lastReviewedAt = NS.nowIso(opts.now).slice(0, 10);
    rec.history = (rec.history || []).concat([{
      from: from, to: toStage, actor: NS.actorLabel(actor), at: NS.nowIso(opts.now),
      note: defaultNote || (toStage === "REJECTED" ? "Rejected: " + (rec.rejection ? rec.rejection.reason : "") : "Stage advanced.")
    }]);
    return NS.persist(rec).then(function () { return { ok: true, record: rec }; });
  }

  /* ---------------- owner decisions (§36) ---------------- */

  // THE owner approval. The only code path that can set
  // OWNER_APPROVED / ownerApprovalState APPROVED. The decision is
  // recorded with date + note and persists on the candidate.
  NS.approveCandidate = function approveCandidate(id, opts) {
    opts = opts || {};
    var gateErr = NS.ownerError(opts, "approve a resource candidate");
    if (gateErr) return Promise.resolve({ ok: false, errors: [gateErr] });
    var actor = NS.ownerActorFrom(opts);
    var at = opts.at || NS.nowIso(opts.now);
    return NS.getCandidate(id).then(function (rec) {
      if (!rec) return { ok: false, errors: ["Candidate not found: " + id + "."] };
      if (rec.pipelineStage !== "PREPARED") {
        return { ok: false, errors: ["Only a PREPARED candidate can be approved (current stage: " + rec.pipelineStage + "). The §36 card decides on prepared candidates; nothing is approved mid-pipeline."] };
      }
      rec.pipelineStage = "OWNER_APPROVED";
      rec.ownerApprovalState = "APPROVED";
      rec.ownerDecision = { decision: "APPROVED", by: NS.actorLabel(actor), at: at, note: opts.note || null };
      rec.lastReviewedAt = at.slice(0, 10);
      rec.history = (rec.history || []).concat([{
        from: "PREPARED", to: "OWNER_APPROVED", actor: NS.actorLabel(actor), at: at,
        note: "Owner decision: APPROVED" + (opts.note ? " — " + opts.note : "") + ". Approval authorizes integration planning; connection still requires real wiring recorded by markConnected()."
      }]);
      return NS.persist(rec).then(function () { return { ok: true, record: rec }; });
    });
  }

  // Owner REJECT from the §36 card: PREPARED only, reason required,
  // terminal, retained as resource memory (§38).
  NS.rejectCandidate = function rejectCandidate(id, opts) {
    opts = opts || {};
    var gateErr = NS.ownerError(opts, "reject a resource candidate");
    if (gateErr) return Promise.resolve({ ok: false, errors: [gateErr] });
    var reason = opts.reason || opts.note;
    if (!reason || typeof reason !== "string" || !reason.trim()) {
      return Promise.resolve({ ok: false, errors: ["REJECT requires a reason (retained as resource memory with the decision date, §38)."] });
    }
    var actor = NS.ownerActorFrom(opts);
    var at = opts.at || NS.nowIso(opts.now);
    return NS.getCandidate(id).then(function (rec) {
      if (!rec) return { ok: false, errors: ["Candidate not found: " + id + "."] };
      if (rec.pipelineStage !== "PREPARED") {
        return { ok: false, errors: ["The §36 owner card decides on PREPARED candidates; this candidate is at " + rec.pipelineStage + "."] };
      }
      rec.pipelineStage = "REJECTED";
      rec.ownerApprovalState = "REJECTED";
      rec.ownerDecision = { decision: "REJECTED", by: NS.actorLabel(actor), at: at, note: reason.trim() };
      rec.rejection = { reason: reason.trim(), at: at, by: NS.actorLabel(actor) };
      rec.lastReviewedAt = at.slice(0, 10);
      rec.history = (rec.history || []).concat([{
        from: "PREPARED", to: "REJECTED", actor: NS.actorLabel(actor), at: at,
        note: "Owner decision: REJECTED — " + reason.trim()
      }]);
      return NS.persist(rec).then(function () { return { ok: true, record: rec }; });
    });
  }

  // Owner LATER from the §36 card: the candidate stays PREPARED in
  // the queue; the deferral is recorded with date + note.
  NS.deferCandidate = function deferCandidate(id, opts) {
    opts = opts || {};
    var gateErr = NS.ownerError(opts, "defer a resource candidate");
    if (gateErr) return Promise.resolve({ ok: false, errors: [gateErr] });
    var actor = NS.ownerActorFrom(opts);
    var at = opts.at || NS.nowIso(opts.now);
    return NS.getCandidate(id).then(function (rec) {
      if (!rec) return { ok: false, errors: ["Candidate not found: " + id + "."] };
      if (rec.pipelineStage !== "PREPARED") {
        return { ok: false, errors: ["The §36 owner card decides on PREPARED candidates; this candidate is at " + rec.pipelineStage + "."] };
      }
      rec.ownerApprovalState = "LATER";
      rec.ownerDecision = { decision: "LATER", by: NS.actorLabel(actor), at: at, note: opts.note || null };
      rec.lastReviewedAt = at.slice(0, 10);
      rec.history = (rec.history || []).concat([{
        from: "PREPARED", to: "PREPARED", actor: NS.actorLabel(actor), at: at,
        note: "Owner decision: LATER" + (opts.note ? " — " + opts.note : "") + ". Candidate remains PREPARED in the decision queue."
      }]);
      return NS.persist(rec).then(function () { return { ok: true, record: rec }; });
    });
  }

  /* ---------------- connection recording ---------------- */

  // Records that real wiring EXISTS for an owner-approved candidate.
  // The wiring evidence must name the wiring (file + mechanism); a
  // bare claim is refused. This function never wires anything itself.
  NS.markConnected = function markConnected(id, actor, opts) {
    opts = opts || {};
    if (!NS.validActor(actor)) return Promise.resolve({ ok: false, errors: ["A valid actor is required to record a connection."] });
    if (!opts.wiringEvidence || typeof opts.wiringEvidence !== "string" || !opts.wiringEvidence.trim()) {
      return Promise.resolve({ ok: false, errors: ["CONNECTED requires wiringEvidence naming the real adapter/registry wiring (e.g. \"js/provider-router.js CHAINS entry + ApiRegistry outcomes\"). The engine records connections; it never wires code itself."] });
    }
    return NS.getCandidate(id).then(function (rec) {
      if (!rec) return { ok: false, errors: ["Candidate not found: " + id + "."] };
      if (rec.pipelineStage !== "OWNER_APPROVED") {
        return { ok: false, errors: ["Only an OWNER_APPROVED candidate can be recorded CONNECTED (current stage: " + rec.pipelineStage + "). Approval precedes connection, always (§35)."] };
      }
      rec.pipelineStage = "CONNECTED";
      rec.connectionEvidence = opts.wiringEvidence.trim();
      rec.evidence = (rec.evidence || []).concat([{
        kind: "WIRING", ref: "connectionEvidence", note: opts.wiringEvidence.trim(), at: NS.nowIso(opts.now)
      }]);
      rec.lastReviewedAt = NS.nowIso(opts.now).slice(0, 10);
      rec.history = (rec.history || []).concat([{
        from: "OWNER_APPROVED", to: "CONNECTED", actor: NS.actorLabel(actor), at: NS.nowIso(opts.now),
        note: "Connection recorded with wiring evidence: " + opts.wiringEvidence.trim()
      }]);
      return NS.persist(rec).then(function () { return { ok: true, record: rec }; });
    });
  }

  // CONNECTED -> DEGRADED on a MEASURED health failure (the note must
  // state the measurement — a router health state, an observed 429 /
  // outage — not an impression).
  NS.markDegraded = function markDegraded(id, actor, opts) {
    opts = opts || {};
    if (!NS.validActor(actor)) return Promise.resolve({ ok: false, errors: ["A valid actor is required to record degradation."] });
    if (!opts.note || typeof opts.note !== "string" || !opts.note.trim()) {
      return Promise.resolve({ ok: false, errors: ["DEGRADED requires a note stating the measured health failure (router health state / observed provider response)."] });
    }
    return NS.getCandidate(id).then(function (rec) {
      if (!rec) return { ok: false, errors: ["Candidate not found: " + id + "."] };
      if (rec.pipelineStage !== "CONNECTED") {
        return { ok: false, errors: ["Only a CONNECTED candidate can degrade (current stage: " + rec.pipelineStage + ")."] };
      }
      rec.pipelineStage = "DEGRADED";
      rec.history = (rec.history || []).concat([{
        from: "CONNECTED", to: "DEGRADED", actor: NS.actorLabel(actor), at: NS.nowIso(opts.now),
        note: "Degraded on measured health failure: " + opts.note.trim()
      }]);
      return NS.persist(rec).then(function () { return { ok: true, record: rec }; });
    });
  }

  // DEGRADED -> CONNECTED with fresh wiring/health evidence.
  NS.restoreConnected = function restoreConnected(id, actor, opts) {
    opts = opts || {};
    if (!NS.validActor(actor)) return Promise.resolve({ ok: false, errors: ["A valid actor is required to restore a connection."] });
    if (!opts.wiringEvidence || typeof opts.wiringEvidence !== "string" || !opts.wiringEvidence.trim()) {
      return Promise.resolve({ ok: false, errors: ["Restoring CONNECTED requires fresh wiring/health evidence (e.g. the router health state that recovered)."] });
    }
    return NS.getCandidate(id).then(function (rec) {
      if (!rec) return { ok: false, errors: ["Candidate not found: " + id + "."] };
      if (rec.pipelineStage !== "DEGRADED") {
        return { ok: false, errors: ["Only a DEGRADED candidate can be restored to CONNECTED (current stage: " + rec.pipelineStage + ")."] };
      }
      rec.pipelineStage = "CONNECTED";
      rec.connectionEvidence = opts.wiringEvidence.trim();
      rec.history = (rec.history || []).concat([{
        from: "DEGRADED", to: "CONNECTED", actor: NS.actorLabel(actor), at: NS.nowIso(opts.now),
        note: "Connection restored with fresh evidence: " + opts.wiringEvidence.trim()
      }]);
      return NS.persist(rec).then(function () { return { ok: true, record: rec }; });
    });
  }
})(window);
