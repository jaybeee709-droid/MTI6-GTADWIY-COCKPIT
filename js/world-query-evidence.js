/* MTI6-GTADWIY-COCKPIT — world-query: evidence, freshness, assignments, alerts
 * Part of the js/world-query.js split (v273). Classic script, no
 * import/export: loaded before js/world-query.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6WorldQuery
 * namespace (NS); the barrel assembles the public surface
 * (global.WorldQuery). Move-only split — no behavior change. See
 * js/world-query.js for the file header.
 */
(function (global) {
  "use strict";
  var NS = global.__MTI6WorldQuery = global.__MTI6WorldQuery || {};

  // ---- §5.3 provenance projection (for getEvidence) ------------------
  //
  // Delegates to the shipped Provenance.project when loaded (the
  // §66 step 8 implementation — the single source of truth at
  // runtime); otherwise the faithful inline implementation below,
  // which mirrors it field for field. The harness cross-checks both
  // paths for equality on every real record plus synthetic cases.
  // Source-type derivation (§5.3): derived ONLY where the record's
  // own fields determine it — "owner-seed" → OWNER_SEED,
  // "canonical-import" → SYSTEM_IMPORT, anything else → UNKNOWN.

  NS.EXCLUDED_RECORD_KINDS = ["ENTITY_CANDIDATE",
    "FROZEN_ENTITY_BATCH", "RESOURCE_CANDIDATE", "RESOURCE_GAP"];

  NS.deriveSourceType = function deriveSourceType(record) {
    if (!NS.isPlainObject(record)) return "UNKNOWN";
    if (record.source === "owner-seed") return "OWNER_SEED";
    if (record.source === "canonical-import") return "SYSTEM_IMPORT";
    return "UNKNOWN";
  }

  NS.isIso = function isIso(value) {
    if (typeof value !== "string") return false;
    if (value.indexOf("T") === -1) return false;
    return !isNaN(Date.parse(value));
  }

  NS.projectProvenanceFallback = function projectProvenanceFallback(record) {
    var base = { source: "UNKNOWN", origin: "UNKNOWN",
      sourceType: "UNKNOWN", acquiredAt: null, retrievedAt: null,
      observedAt: null, evidence: [], transformationHistory: [],
      canonicalState: "CANONICAL", hasBlock: false, excluded: false,
      contractBug: false, blockErrors: [] };
    if (!NS.isPlainObject(record)) {
      base.contractBug = true;
      base.blockErrors = ["project needs a record object."];
      return base;
    }
    if (NS.EXCLUDED_RECORD_KINDS.indexOf(record.recordKind) !== -1) {
      base.excluded = true;
      base.canonicalState = null;
      base.reason = "recordKind " + record.recordKind +
        " is excluded from canonical views; its provenance stays on " +
        "the candidate pipeline's own fields.";
      if (NS.isString(record.source)) base.source = record.source;
      return base;
    }
    if (NS.isString(record.source)) base.source = record.source;
    if (!NS.isPlainObject(record.provenance)) {
      base.sourceType = NS.deriveSourceType(record);
      return base;
    }
    var b = record.provenance;
    var errors = [];
    if (b.source !== undefined && b.source !== null && !NS.isString(b.source)) {
      errors.push("Provenance source must be a non-empty string.");
    }
    if (b.origin !== undefined && b.origin !== null && !NS.isString(b.origin)) {
      errors.push("Provenance origin must be a non-empty string.");
    }
    var sourceTypes = ["OWNER_SEED", "OWNER_RECORDED", "OFFICIAL_DOCS",
      "REGISTRY", "PROVIDER", "CANDIDATE_PROMOTION", "SYSTEM_IMPORT",
      "UNKNOWN"];
    if (b.sourceType !== undefined && b.sourceType !== null &&
        sourceTypes.indexOf(b.sourceType) === -1) {
      errors.push("Provenance sourceType must be one of " +
        sourceTypes.join(", ") + ".");
    }
    ["acquiredAt", "retrievedAt", "observedAt"].forEach(function (k) {
      if (b[k] !== undefined && b[k] !== null && !NS.isIso(b[k])) {
        errors.push("Provenance " + k +
          " must be an ISO-8601 timestamp or null.");
      }
    });
    // Evidence items and history entries are validated with the
    // candidate pipeline's rules (Ruling 3.1), exactly as
    // Provenance.validateBlock does — the fallback must agree with
    // the shipped module on malformed blocks, not only on valid
    // ones.
    var evidenceKinds = ["OWNER_STATEMENT", "OFFICIAL_DOC",
      "REGISTRY", "ONCHAIN_ANCHOR", "SECONDARY"];
    if (b.evidence !== undefined && b.evidence !== null) {
      if (!Array.isArray(b.evidence)) {
        errors.push("Provenance evidence must be an array.");
      } else {
        b.evidence.forEach(function (ev, i) {
          if (!NS.isPlainObject(ev)) {
            errors.push("evidence[" + i + "]: Evidence must be an object.");
            return;
          }
          if (evidenceKinds.indexOf(ev.kind) === -1) {
            errors.push("evidence[" + i + "]: Evidence kind must be one of " +
              evidenceKinds.join(", ") + ".");
          }
          if (!NS.isString(ev.ref)) {
            errors.push("evidence[" + i + "]: Evidence needs a ref (URL, id, or owner note).");
          }
          if (!NS.isString(ev.capturedBy)) {
            errors.push("evidence[" + i + "]: Evidence needs capturedBy.");
          }
          if (ev.capturedAt && isNaN(Date.parse(ev.capturedAt))) {
            errors.push("evidence[" + i + "]: Evidence capturedAt must be a date.");
          }
        });
      }
    }
    if (b.transformationHistory !== undefined &&
        b.transformationHistory !== null) {
      if (!Array.isArray(b.transformationHistory)) {
        errors.push("Provenance transformationHistory must be an array.");
      } else {
        b.transformationHistory.forEach(function (e, i) {
          if (!NS.isPlainObject(e)) {
            errors.push("transformationHistory[" + i + "]: History entry must be an object.");
            return;
          }
          if (!NS.isIso(e.at)) {
            errors.push("transformationHistory[" + i + "]: History entry needs an ISO-8601 `at` timestamp.");
          }
          if (!NS.isString(e.actor)) {
            errors.push("transformationHistory[" + i + "]: History entry needs an actor.");
          }
          if (!NS.isString(e.action)) {
            errors.push("transformationHistory[" + i + "]: History entry needs an action.");
          }
          if (e.note !== undefined && e.note !== null &&
              typeof e.note !== "string") {
            errors.push("transformationHistory[" + i + "]: History entry note must be a string.");
          }
        });
      }
    }
    if (b.canonicalState !== undefined && b.canonicalState !== null &&
        b.canonicalState !== "CANONICAL") {
      errors.push("Provenance canonicalState must be \"CANONICAL\".");
    }
    if (errors.length) {
      base.contractBug = true;
      base.blockErrors = errors;
      base.sourceType = NS.deriveSourceType(record);
      return base;
    }
    base.hasBlock = true;
    base.source = NS.isString(b.source) ? b.source : base.source;
    base.origin = NS.isString(b.origin) ? b.origin : "UNKNOWN";
    base.sourceType = b.sourceType !== undefined && b.sourceType !== null
      ? b.sourceType : "UNKNOWN";
    base.acquiredAt = b.acquiredAt !== undefined ? b.acquiredAt : null;
    base.retrievedAt = b.retrievedAt !== undefined ? b.retrievedAt : null;
    base.observedAt = b.observedAt !== undefined ? b.observedAt : null;
    base.evidence = Array.isArray(b.evidence) ? NS.clone(b.evidence) : [];
    base.transformationHistory =
      Array.isArray(b.transformationHistory)
        ? NS.clone(b.transformationHistory) : [];
    base.canonicalState = b.canonicalState !== undefined &&
      b.canonicalState !== null ? b.canonicalState : null;
    return base;
  }

  NS.projectProvenance = function projectProvenance(record) {
    if (global.Provenance &&
        typeof global.Provenance.project === "function") {
      return global.Provenance.project(record);
    }
    return NS.projectProvenanceFallback(record);
  }

  // The record's provenance projection (§5.3): { source, origin,
  // sourceType, acquiredAt, retrievedAt, observedAt, evidence[],
  // transformationHistory[] } with UNKNOWN / null honestly in place.
  // Pre-v104 records project origin UNKNOWN, times null, evidence
  // [] — "no evidence recorded", which is exactly why the records
  // are UNVERIFIED. Provenance explains; it never promotes.
  NS.getEvidence = function getEvidence(graph, entityId, options) {
    var r = NS.resolveId(graph, entityId, NS.kindOf(options));
    if (r.status === "ambiguous") return NS.ambiguityResult(r);
    if (r.status !== "ok") return null;
    var node = graph.nodes[r.nodeId];
    return NS.projectProvenance(node ? node.record : null);
  }

  // { state, basis, ... }: WE-3 freshness policy
  // (js/freshness-policy.js). The entity's MATCHES twins are one
  // entity (§6.0 header): the verdict is assessed over the twin
  // set, the latest attestation governing, and the basis names
  // the twin it was assessed from. A freshness answer is still
  // never computed from vibes: where the policy has no window
  // for the record's source class, or the record carries no
  // recorded attestation time, the answer is UNKNOWN with the
  // reason stated. When FreshnessPolicy is not loaded in this
  // context, the answer is UNKNOWN with the no-policy basis —
  // the pre-WE-3 behavior, preserved as the honest fallback.
  // options.now (ISO / Date / ms) fixes the evaluation time;
  // default is the real current time.
  NS.getFreshness = function getFreshness(graph, entityId, options) {
    var r = NS.resolveId(graph, entityId, NS.kindOf(options));
    if (r.status === "ambiguous") return NS.ambiguityResult(r);
    if (r.status !== "ok") return null;
    var twins = NS.twinNodeIds(graph, r.nodeId);
    var node = graph.nodes[r.nodeId];
    var rec = node ? node.record : null;
    var lastChecked = null;
    if (NS.isPlainObject(rec)) {
      if (NS.isString(rec.lastChecked)) lastChecked = rec.lastChecked;
      else if (NS.isPlainObject(rec.freshness) &&
          NS.isString(rec.freshness.lastChecked)) {
        lastChecked = rec.freshness.lastChecked;
      }
    }
    var FP = global.FreshnessPolicy;
    if (!FP || typeof FP.assessEntity !== "function") {
      var basis = "No freshness policy exists (WE-3); freshness is " +
        "UNKNOWN until one does.";
      if (lastChecked) {
        basis += " Record lastChecked: " + lastChecked +
          " (reported, not judged — no window exists to judge it by).";
      } else {
        basis += " No lastChecked recorded on this record.";
      }
      return { state: "UNKNOWN", basis: basis, lastChecked: lastChecked };
    }
    var entries = twins.map(function (nodeId) {
      var n = graph.nodes[nodeId];
      return { nodeId: nodeId, record: n ? n.record : null };
    });
    var verdict = FP.assessEntity(entries,
      { now: options && options.now !== undefined ? options.now : undefined });
    var assessedNode = graph.nodes[verdict.assessedFrom];
    var assessedRec = assessedNode ? assessedNode.record : null;
    var assessedLC = null;
    if (NS.isPlainObject(assessedRec)) {
      if (NS.isString(assessedRec.lastChecked)) assessedLC = assessedRec.lastChecked;
      else if (NS.isPlainObject(assessedRec.freshness) &&
          NS.isString(assessedRec.freshness.lastChecked)) {
        assessedLC = assessedRec.freshness.lastChecked;
      }
    }
    return {
      state: verdict.state,
      basis: verdict.basis,
      lastChecked: assessedLC,
      sourceType: verdict.sourceType,
      attestedAt: verdict.attestedAt,
      windowMs: verdict.windowMs,
      ageMs: verdict.ageMs,
      assessedFrom: verdict.assessedFrom
    };
  }

  // ASSIGNMENT nodes and ASSIGNED_TO edges touching the entity, in
  // either direction, each labeled with direction (relative to the
  // entity). An entry is { assignment, edge, direction,
  // otherNodeId }: `assignment` is the ASSIGNMENT-kind endpoint
  // when one exists (or the entity itself when it is an ASSIGNMENT
  // node), else null — an ASSIGNED_TO edge recorded on an
  // opportunity/alert record has no ASSIGNMENT node, and the edge
  // is still returned, because it IS the recorded assignment.
  // Answerable only as RECORDED assignments; worker state is
  // NOT_CONNECTED until a real runtime exists (§8.3 Bot Operations).
  NS.getAssignments = function getAssignments(graph, entityId, options) {
    var r = NS.resolveId(graph, entityId, NS.kindOf(options));
    if (r.status === "ambiguous") return NS.ambiguityResult(r);
    if (r.status !== "ok") return [];
    var twins = NS.twinNodeIds(graph, r.nodeId);
    var out = [];
    (graph && Array.isArray(graph.edges) ? graph.edges : [])
      .forEach(function (e) {
        if (!e || (e.type !== "ASSIGNED_TO" &&
            e.type !== "ASSIGNMENT_SUBJECT")) return;
        var onEntity = twins.indexOf(e.from) !== -1;
        var toEntity = twins.indexOf(e.to) !== -1;
        if (!onEntity && !toEntity) return;
        var direction = onEntity ? "out" : "in";
        var otherNodeId = onEntity ? e.to : e.from;
        var assignment = null;
        var fromNode = graph.nodes[e.from];
        var toNode = graph.nodes[e.to];
        if (fromNode && fromNode.kind === "ASSIGNMENT") assignment = fromNode;
        else if (toNode && toNode.kind === "ASSIGNMENT") assignment = toNode;
        else if (graph.nodes[r.nodeId] &&
            graph.nodes[r.nodeId].kind === "ASSIGNMENT") {
          assignment = graph.nodes[r.nodeId];
        }
        out.push({ assignment: assignment,
          edge: { from: e.from, to: e.to, type: e.type,
            verificationStatus: e.verificationStatus !== undefined
              ? e.verificationStatus : null },
          direction: direction, otherNodeId: otherNodeId });
      });
    out.sort(function (a, b) { return NS.byEdge(a.edge, b.edge); });
    return out;
  }

  // ---- §4.4 alert (truth, alarm) projection (for getAlerts) -------
  //
  // Delegates to TruthProjection.projectAlertState when loaded (the
  // §66 step 5 implementation); otherwise the faithful inline table
  // below. The harness cross-checks both paths on every lifecycle
  // state. The CONFIRMED-and-beyond rows are the single sanctioned
  // promotion (§4.5 rule 1): they verify the ALERT RECORD ITSELF
  // through its recorded lifecycle — never any entity the alert
  // concerns.

  NS.ALERT_TRUTH = {
    DETECTED: { truth: "UNVERIFIED", alarm: false },
    VERIFYING: { truth: "UNVERIFIED", alarm: false },
    CONFIRMED: { truth: "VERIFIED", alarm: true },
    ACTIVE: { truth: "VERIFIED", alarm: true },
    MITIGATING: { truth: "VERIFIED", alarm: true },
    RESOLVED: { truth: "VERIFIED", alarm: false },
    POST_INCIDENT_REVIEW: { truth: "VERIFIED", alarm: false }
  };

  NS.projectAlertFallback = function projectAlertFallback(lifecycleState) {
    if (!NS.isString(lifecycleState)) {
      return { state: "UNKNOWN", original: lifecycleState,
        source: "alert", contractBug: true,
        truth: "UNKNOWN", alarm: false };
    }
    if (lifecycleState === "NO_ALERTS") {
      return { state: "NO_ALERTS", original: lifecycleState,
        source: "alert", contractBug: false,
        truth: "NO_ALERTS", alarm: false };
    }
    if (NS.ALERT_TRUTH.hasOwnProperty(lifecycleState)) {
      var m = NS.ALERT_TRUTH[lifecycleState];
      return { state: m.truth, original: lifecycleState,
        source: "alert", contractBug: false,
        truth: m.truth, alarm: m.alarm };
    }
    return { state: "UNKNOWN", original: lifecycleState,
      source: "alert", contractBug: true,
      truth: "UNKNOWN", alarm: false };
  }

  NS.projectAlert = function projectAlert(lifecycleState) {
    if (global.TruthProjection &&
        typeof global.TruthProjection.projectAlertState === "function") {
      return global.TruthProjection.projectAlertState(lifecycleState);
    }
    return NS.projectAlertFallback(lifecycleState);
  }

  // ALERT nodes RAISED_FOR the entity, with lifecycle + §4.4
  // (truth, alarm) projection per alert. An alert with no
  // resolvable subject still exists as an ALERT node, but it is
  // not returned here — it concerns no entity this query names.
  // Entry: { alert, lifecycleState, truth, alarm, contractBug }.
  NS.getAlerts = function getAlerts(graph, entityId, options) {
    var r = NS.resolveId(graph, entityId, NS.kindOf(options));
    if (r.status === "ambiguous") return NS.ambiguityResult(r);
    if (r.status !== "ok") return [];
    var twins = NS.twinNodeIds(graph, r.nodeId);
    var out = [];
    (graph && Array.isArray(graph.edges) ? graph.edges : [])
      .forEach(function (e) {
        if (!e || e.type !== "RAISED_FOR") return;
        if (twins.indexOf(e.to) === -1) return;
        var n = graph.nodes[e.from];
        if (!n || n.kind !== "ALERT") return;
        var rec = n.record || {};
        var lifecycleState = NS.isString(rec.state) ? rec.state : null;
        var p = NS.projectAlert(lifecycleState);
        out.push({ alert: n, lifecycleState: lifecycleState,
          truth: p.truth, alarm: p.alarm,
          contractBug: !!p.contractBug });
      });
    out.sort(function (a, b) {
      if (a.alert.nodeId < b.alert.nodeId) return -1;
      if (a.alert.nodeId > b.alert.nodeId) return 1;
      return 0;
    });
    return out;
  }
})(typeof window !== "undefined" ? window : this);
