/* MTI6-GTADWIY-COCKPIT — Opportunity Intelligence: resolve asset/network/encyclopedia, assign worker
 * Part of the js/opportunity-intelligence.js split. Classic script, no import/export:
 * loaded before js/opportunity-intelligence.js in sw.js APP_SHELL order. Registers its
 * functions on the shared window.__MTI6OpportunityIntelligence namespace (OP); the
 * barrel assembles the public surface (global.OpportunityIntelligence (api object)). Move-only split —
 * no behavior change. See js/opportunity-intelligence.js for the file header.
 */

(function (global) {
  "use strict";
  var OP = global.__MTI6OpportunityIntelligence = global.__MTI6OpportunityIntelligence || {};

  // Shared names defined by earlier siblings (aliases; the
  // definitions live on the shared namespace).
  var isNonEmptyString = OP.isNonEmptyString;
  var normalizeOpportunity = OP.normalizeOpportunity;
  var parseDate = OP.parseDate;
  var riskDimensions = OP.riskDimensions;

  function checkAsset(op) {
    var assetClassId = op.assetRef && op.assetRef.assetClassId;
    var AI = global.AssetIntelligence;
    if (AI && typeof AI.getClass === "function") {
      var cls = null;
      try { cls = AI.getClass(assetClassId); } catch (e) { cls = null; }
      if (cls) {
        return { checked: true, found: true, status: "FOUND",
          detail: "Asset class \"" + cls.label + "\" (" + assetClassId + ") exists in AssetIntelligence.",
          source: "AssetIntelligence registry" };
      }
      return { checked: true, found: false, status: "NOT_FOUND",
        detail: "Asset class \"" + assetClassId + "\" does not exist in AssetIntelligence.",
        source: "AssetIntelligence registry" };
    }
    // Shape check only: the id is present and well-formed, but no
    // registry was available to confirm it exists.
    if (isNonEmptyString(assetClassId)) {
      return { checked: false, found: false, status: "SHAPE_ONLY",
        detail: "AssetIntelligence is not loaded: assetClassId \"" + assetClassId +
          "\" is present and well-formed, but its existence was not confirmed.",
        source: "none" };
    }
    return { checked: false, found: false, status: "NOT_CONNECTED",
      detail: "AssetIntelligence is not loaded and no assetClassId was supplied.",
      source: "none" };
  }

  function checkNetwork(op) {
    var networkId = op.networkRef && op.networkRef.networkId;
    var NI = global.NetworkIntelligence;
    if (NI && (typeof NI.getExampleNetwork === "function" ||
        Array.isArray(NI.EXAMPLE_NETWORKS))) {
      var found = null;
      try {
        if (typeof NI.getExampleNetwork === "function") {
          found = NI.getExampleNetwork(networkId);
        }
      } catch (e) { found = null; }
      if (!found && Array.isArray(NI.EXAMPLE_NETWORKS)) {
        NI.EXAMPLE_NETWORKS.forEach(function (n) {
          if (n && n.id === networkId) found = n;
        });
      }
      if (found) {
        return { checked: true, found: true, status: "FOUND",
          detail: "Network \"" + found.name + "\" (" + networkId + ") exists in NetworkIntelligence.",
          source: "NetworkIntelligence registry (structural examples)" };
      }
      return { checked: true, found: false, status: "NOT_FOUND",
        detail: "Network \"" + networkId + "\" does not exist in NetworkIntelligence.",
        source: "NetworkIntelligence registry (structural examples)" };
    }
    return { checked: false, found: false, status: "NOT_CONNECTED",
      detail: "NetworkIntelligence is not loaded: network \"" + networkId + "\" was not checked.",
      source: "none" };
  }

  // One encyclopedia record, via the bridge. Reports the record's own
  // source (the bridge's source reporting): record.source plus its
  // import batch when present. When the bridge is absent, the check
  // is NOT_CONNECTED, never passed.

  function checkEncyclopediaRecord(id, expectedLevel) {
    var EB = global.EncyclopediaBridge;
    if (!EB || typeof EB.getRecord !== "function") {
      return { checked: false, found: false, status: "NOT_CONNECTED",
        detail: "EncyclopediaBridge is not loaded: encyclopedia record \"" + id + "\" was not checked.",
        source: "none", record: null };
    }
    var rec = null;
    try { rec = EB.getRecord(id); } catch (e) { rec = null; }
    if (!rec) {
      return { checked: true, found: false, status: "NOT_FOUND",
        detail: "No encyclopedia record matches id \"" + id + "\".",
        source: "EncyclopediaBridge", record: null };
    }
    var source = rec.source || "canonical-import";
    if (rec.importBatch) source += " (" + rec.importBatch + ")";
    if (expectedLevel && rec.level !== expectedLevel) {
      return { checked: true, found: false, status: "NOT_FOUND",
        detail: "\"" + rec.title + "\" (" + id + ") is a " + (rec.level || "record") +
          ", not a " + expectedLevel + ".",
        source: source, record: { id: rec.id, title: rec.title, level: rec.level } };
    }
    return { checked: true, found: true, status: "FOUND",
      detail: "\"" + rec.title + "\" (" + id + ", " + rec.level +
        ", " + (rec.verificationStatus || "UNKNOWN") + ") exists in the encyclopedia.",
      source: source,
      record: { id: rec.id, title: rec.title, level: rec.level,
        verificationStatus: rec.verificationStatus || "UNKNOWN" } };
  }

  function resolveOpportunity(op) {
    var errors = [];
    var normalized = normalizeOpportunity(op || {});
    // Resolution works on the normalised view so defaults (UNKNOWN
    // costs, null worker) are visible to every check.
    var asset = checkAsset(normalized);
    var network = checkNetwork(normalized);
    var major = checkEncyclopediaRecord(normalized.majorActivityId, "MAJOR_ACTIVITY");
    var type = checkEncyclopediaRecord(normalized.typeId, "TYPE");
    var strategy = checkEncyclopediaRecord(normalized.strategyId, "STRATEGY");

    if (!asset.checked || !asset.found) {
      errors.push("Asset check failed: " + asset.detail);
    }
    if (!network.checked || !network.found) {
      errors.push("Network check failed: " + network.detail);
    }
    if (!major.checked || !major.found) {
      errors.push("Major Activity check failed: " + major.detail);
    }
    if (!type.checked || !type.found) {
      errors.push("Type check failed: " + type.detail);
    }
    if (!strategy.checked || !strategy.found) {
      errors.push("Strategy check failed: " + strategy.detail);
    }

    // Parentage: Type must sit under the Major Activity, Strategy
    // under the Type. Only checkable when the bridge is loaded and
    // both records were found; otherwise the check is already
    // recorded as NOT_CONNECTED / NOT_FOUND above.
    var parentage = { checked: false, ok: false, detail: "", source: "none" };
    var EB = global.EncyclopediaBridge;
    if (EB && typeof EB.getRecord === "function" && major.found && type.found && strategy.found) {
      parentage.checked = true;
      parentage.source = major.source;
      var typeRec = EB.getRecord(normalized.typeId);
      var strategyRec = EB.getRecord(normalized.strategyId);
      var typeOk = typeRec && typeRec.parentRef === normalized.majorActivityId;
      var strategyOk = strategyRec && strategyRec.parentRef === normalized.typeId;
      if (typeOk && strategyOk) {
        parentage.ok = true;
        parentage.detail = "Type sits under the Major Activity and Strategy sits under the Type.";
      } else {
        parentage.detail = "Parentage mismatch:" +
          (typeOk ? "" : " Type \"" + normalized.typeId + "\" does not sit under Major Activity \"" + normalized.majorActivityId + "\".") +
          (strategyOk ? "" : " Strategy \"" + normalized.strategyId + "\" does not sit under Type \"" + normalized.typeId + "\".");
        errors.push("Parentage check failed: " + parentage.detail);
      }
    } else if (major.found && type.found && strategy.found) {
      parentage.detail = "EncyclopediaBridge is not loaded: parentage was not checked.";
      errors.push("Parentage check failed: " + parentage.detail);
    } else {
      parentage.detail = "Parentage was not checked: one or more spine records were not found.";
    }

    // Costs and risks, summarised honestly: UNKNOWN costs are not
    // values, and free-form risk dimensions are flagged, not hidden.
    var knownDims = riskDimensions();
    var costsUnknown = 0;
    var costsSourced = 0;
    normalized.costs.forEach(function (c) {
      if (c.value !== undefined) costsSourced++;
      else costsUnknown++;
    });
    var risksKnown = 0;
    var risksFreeForm = 0;
    normalized.risks.forEach(function (r) {
      if (knownDims.indexOf(r.dimension) !== -1) risksKnown++;
      else risksFreeForm++;
    });

    var worker = normalized.workerAssignment ?
      { checked: true, found: true, status: "ASSIGNED",
        detail: "Assigned to worker \"" + normalized.workerAssignment.workerId + "\".",
        source: normalized.workerAssignment.source || normalized.workerAssignment.provenance || "" } :
      { checked: true, found: false, status: "UNASSIGNED",
        detail: "No worker is assigned to this opportunity.",
        source: "none" };

    var protocol = isNonEmptyString(normalized.protocolRef.name) ?
      { checked: true, found: true, status: "RECORDED",
        detail: "Protocol \"" + normalized.protocolRef.name + "\" recorded with source \"" + normalized.protocolRef.source + "\".",
        source: normalized.protocolRef.source } :
      { checked: true, found: false, status: "NONE",
        detail: "No protocol is recorded for this opportunity.",
        source: "none" };

    var resolved = {
      id: normalized.id,
      asset: asset,
      network: network,
      protocol: protocol,
      encyclopedia: {
        majorActivity: major,
        type: type,
        strategy: strategy,
        parentage: parentage,
        source: major.source
      },
      costs: { unknown: costsUnknown, sourced: costsSourced,
        detail: costsSourced + " sourced cost(s), " + costsUnknown + " UNKNOWN cost(s)." },
      risks: { knownDimensions: risksKnown, freeFormDimensions: risksFreeForm,
        detail: risksKnown + " risk(s) in the CryptoWorld vocabulary, " + risksFreeForm + " free-form dimension(s) with notes." },
      qualification: normalized.qualification,
      worker: worker,
      verificationStatus: normalized.verificationStatus,
      freshness: normalized.freshness,
      freshnessLabel: normalized.freshnessLabel
    };

    return { ok: errors.length === 0, errors: errors, resolved: resolved };
  }

  // ---- Worker assignment ------------------------------------------------
  // assignWorker(opportunity, workerId, provenance) returns
  // { ok, errors, opportunity } with a NEW opportunity object; the
  // input is never mutated. provenance is a source string or an
  // object { source | assignedBy, assignedAt }. assignedAt defaults
  // to the actual time of assignment (now) when not supplied — the
  // time the assignment was made, never a claim about the worker.

  function assignWorker(opportunity, workerId, provenance) {
    var errors = [];
    if (!opportunity || typeof opportunity !== "object") {
      return { ok: false, errors: ["An opportunity record is required."] };
    }
    if (!isNonEmptyString(workerId)) {
      errors.push("assignWorker needs a non-empty workerId.");
    }
    var source = "";
    var assignedBy = "";
    var assignedAt = "";
    if (typeof provenance === "string") {
      source = provenance;
    } else if (provenance && typeof provenance === "object") {
      source = provenance.source || provenance.provenance || "";
      assignedBy = provenance.assignedBy || "";
      if (provenance.assignedAt) assignedAt = String(provenance.assignedAt);
    }
    if (!isNonEmptyString(source)) {
      errors.push("assignWorker needs assignment provenance (a source).");
    }
    if (!assignedAt) {
      assignedAt = new Date().toISOString();
    } else if (!parseDate(assignedAt)) {
      errors.push("Assignment provenance assignedAt must be a parseable timestamp.");
    }
    if (errors.length) return { ok: false, errors: errors };

    var next = normalizeOpportunity(opportunity);
    next.workerAssignment = {
      workerId: String(workerId),
      source: String(source),
      assignedAt: assignedAt
    };
    if (isNonEmptyString(assignedBy)) next.workerAssignment.assignedBy = String(assignedBy);
    next.workerAssignment.provenance = String(source);
    next.workerStatus = "ASSIGNED";
    return { ok: true, opportunity: next };
  }

  // A blank opportunity: identity + spine ids only, everything else
  // UNKNOWN / empty / null. The honest starting point for a recorded
  // opportunity.

  function blankOpportunity(id) {
    return {
      id: id,
      assetRef: { assetClassId: "", chain: "" },
      networkRef: { networkId: "" },
      protocolRef: { name: "", source: "" },
      majorActivityId: "",
      typeId: "",
      strategyId: "",
      costs: [],
      risks: [],
      qualification: { requirements: [], accessNotes: "" },
      verificationStatus: "UNKNOWN",
      freshness: "unknown",
      workerAssignment: null,
      returnSource: null,
      pipelineState: "DISCOVERED",
      pipelineHistory: [],
      expectedGross: { state: "UNKNOWN" },
      liquidity: { state: "UNKNOWN" },
      prices: []
    };
  }

  // ---- Opportunity pipeline ---------------------------------------------
  // The Crypto spec's pipeline, forward-only. A jump of more than one
  // stage needs a recorded reason; SIMULATED is reachable only
  // through simulateOpportunity(); PREPARED is terminal in this
  // build — there is no EXECUTED stage here, and the pipeline never
  // claims one.

  // Register this sibling's shared names on the namespace.
  OP.assignWorker = assignWorker;
  OP.blankOpportunity = blankOpportunity;
  OP.resolveOpportunity = resolveOpportunity;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
