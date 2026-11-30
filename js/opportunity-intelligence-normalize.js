/* MTI6-GTADWIY-COCKPIT — Opportunity Intelligence: opportunity validation and normalization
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
  var DEFAULT_MAX_AGE_DAYS = OP.DEFAULT_MAX_AGE_DAYS;
  var FRESHNESSES = OP.FRESHNESSES;
  var GROSS_STAGE_INDEX = OP.GROSS_STAGE_INDEX;
  var PIPELINE_INDEX = OP.PIPELINE_INDEX;
  var PIPELINE_STATES = OP.PIPELINE_STATES;
  var classifyFreshness = OP.classifyFreshness;
  var clone = OP.clone;
  var forbiddenKeyErrors = OP.forbiddenKeyErrors;
  var freshnessLabel = OP.freshnessLabel;
  var hasSourcedValue = OP.hasSourcedValue;
  var isNonEmptyString = OP.isNonEmptyString;
  var knownVerificationStates = OP.knownVerificationStates;
  var normalizeCost = OP.normalizeCost;
  var normalizePrice = OP.normalizePrice;
  var normalizeRisk = OP.normalizeRisk;
  var normalizeSourcedAmount = OP.normalizeSourcedAmount;
  var parseDate = OP.parseDate;
  var resolveVerificationStatus = OP.resolveVerificationStatus;
  var validateCost = OP.validateCost;
  var validatePrice = OP.validatePrice;
  var validateRisk = OP.validateRisk;
  var validateSourcedAmount = OP.validateSourcedAmount;
  var validateWorkerAssignment = OP.validateWorkerAssignment;
  var workerStatus = OP.workerStatus;

  function validateOpportunity(op) {
    var errors = [];
    if (!op || typeof op !== "object" || Array.isArray(op)) {
      return ["Opportunity must be an object."];
    }

    forbiddenKeyErrors(op, "", errors);

    if (!isNonEmptyString(op.id)) {
      errors.push("An opportunity needs a non-empty id.");
    }

    // Asset reference: asset class id plus a chain/network. The class
    // id is a string here; its existence is checked by
    // resolveOpportunity(), not by this shape validator.
    if (!op.assetRef || typeof op.assetRef !== "object" || Array.isArray(op.assetRef)) {
      errors.push("An opportunity needs an assetRef { assetClassId, chain/network }.");
    } else {
      if (!isNonEmptyString(op.assetRef.assetClassId)) {
        errors.push("assetRef needs a non-empty assetClassId.");
      }
      if (!isNonEmptyString(op.assetRef.chain) &&
          !isNonEmptyString(op.assetRef.network)) {
        errors.push("assetRef needs a chain or network.");
      }
    }

    // Network reference: a network id string; existence is checked
    // by resolveOpportunity().
    if (!op.networkRef || typeof op.networkRef !== "object" || Array.isArray(op.networkRef)) {
      errors.push("An opportunity needs a networkRef { networkId }.");
    } else if (!isNonEmptyString(op.networkRef.networkId)) {
      errors.push("networkRef needs a non-empty networkId.");
    }

    // Protocol reference: a protocol name without a source is
    // rejected — a protocol is never invented. No protocolRef at
    // all means no protocol is recorded, which is honest.
    if (op.protocolRef !== undefined && op.protocolRef !== null) {
      if (typeof op.protocolRef !== "object" || Array.isArray(op.protocolRef)) {
        errors.push("protocolRef must be an object { name, source }.");
      } else if (isNonEmptyString(op.protocolRef.name) &&
          !isNonEmptyString(op.protocolRef.source)) {
        errors.push("A protocol name without a source is not allowed: protocolRef \"" +
          op.protocolRef.name + "\" needs a source.");
      } else if (!isNonEmptyString(op.protocolRef.name) &&
          isNonEmptyString(op.protocolRef.source)) {
        errors.push("protocolRef has a source but no protocol name.");
      }
    }

    // Taxonomy spine: ids only here; existence and parentage are
    // checked by resolveOpportunity().
    if (!isNonEmptyString(op.majorActivityId)) {
      errors.push("An opportunity needs a non-empty majorActivityId.");
    }
    if (!isNonEmptyString(op.typeId)) {
      errors.push("An opportunity needs a non-empty typeId.");
    }
    if (!isNonEmptyString(op.strategyId)) {
      errors.push("An opportunity needs a non-empty strategyId.");
    }

    // Costs: UNKNOWN by default; a value needs currency + source +
    // checkedAt.
    if (op.costs !== undefined) {
      if (!Array.isArray(op.costs)) {
        errors.push("costs must be an array.");
      } else {
        op.costs.forEach(function (c, i) {
          errors = errors.concat(validateCost(c, "costs[" + i + "]"));
        });
      }
    }

    // Risks: vocabulary dimensions, or free-form with a note; never
    // scores.
    if (op.risks !== undefined) {
      if (!Array.isArray(op.risks)) {
        errors.push("risks must be an array.");
      } else {
        op.risks.forEach(function (r, i) {
          errors = errors.concat(validateRisk(r, "risks[" + i + "]"));
        });
      }
    }

    // Qualification / access: requirements are strings; accessNotes
    // is a string. Neither claims the owner qualifies: access notes
    // never claim eligibility without trustworthy connected data.
    if (op.qualification !== undefined && op.qualification !== null) {
      if (typeof op.qualification !== "object" || Array.isArray(op.qualification)) {
        errors.push("qualification must be an object { requirements, accessNotes }.");
      } else {
        if (op.qualification.requirements !== undefined) {
          if (!Array.isArray(op.qualification.requirements) ||
              op.qualification.requirements.some(function (r) { return typeof r !== "string"; })) {
            errors.push("qualification.requirements must be an array of strings.");
          }
        }
        if (op.qualification.accessNotes !== undefined &&
            typeof op.qualification.accessNotes !== "string") {
          errors.push("qualification.accessNotes must be a string.");
        }
      }
    }

    // Verification / freshness: Truth vocabulary; VERIFIED needs a
    // source AND a timestamp.
    if (op.verificationStatus !== undefined) {
      if (knownVerificationStates().indexOf(op.verificationStatus) === -1) {
        errors.push("Unknown verification status: " + op.verificationStatus + ".");
      }
    }
    if (op.verificationStatus === "VERIFIED") {
      if (!isNonEmptyString(op.source)) {
        errors.push("A VERIFIED opportunity needs a source.");
      }
      if (!op.checkedAt && !op.lastChecked && !op.fetchedAt) {
        errors.push("A VERIFIED opportunity needs a checkedAt/lastChecked/fetchedAt timestamp.");
      }
    }
    if (op.freshness !== undefined &&
        FRESHNESSES.indexOf(op.freshness) === -1) {
      errors.push("Unknown freshness: " + op.freshness + " (use fresh, aging, stale, or unknown).");
    }

    // Pipeline: an unknown stage is rejected. A sourced expected
    // gross value is rejected before GROSS_ESTIMATED — a DISCOVERED
    // opportunity is never presented as an earning claim, and its
    // expected value fields stay UNKNOWN until GROSS_ESTIMATED with
    // sourced data.
    if (op.pipelineState !== undefined &&
        PIPELINE_STATES.indexOf(op.pipelineState) === -1) {
      errors.push("Unknown pipeline state: " + op.pipelineState + ".");
    }
    if (op.pipelineHistory !== undefined) {
      if (!Array.isArray(op.pipelineHistory)) {
        errors.push("pipelineHistory must be an array.");
      } else {
        op.pipelineHistory.forEach(function (h, i) {
          if (!h || typeof h !== "object" || Array.isArray(h)) {
            errors.push("pipelineHistory[" + i + "] must be an object { from, to, at, by, note, reason }.");
          } else {
            if (h.to !== undefined && PIPELINE_STATES.indexOf(h.to) === -1) {
              errors.push("pipelineHistory[" + i + "] has unknown target state: " + h.to + ".");
            }
            if (h.from !== undefined && h.from !== null &&
                PIPELINE_STATES.indexOf(h.from) === -1) {
              errors.push("pipelineHistory[" + i + "] has unknown source state: " + h.from + ".");
            }
            if (h.at !== undefined && !parseDate(h.at)) {
              errors.push("pipelineHistory[" + i + "] needs a parseable at timestamp.");
            }
          }
        });
      }
    }
    errors = errors.concat(validateSourcedAmount(op.expectedGross, "expectedGross"));
    if (hasSourcedValue(op.expectedGross)) {
      var grossStage = op.pipelineState === undefined ? 0 :
        PIPELINE_INDEX[op.pipelineState];
      if (grossStage === undefined || grossStage < GROSS_STAGE_INDEX) {
        errors.push("A sourced expectedGross value is not allowed before GROSS_ESTIMATED: " +
          "an opportunity at pipeline state \"" + (op.pipelineState || "DISCOVERED") +
          "\" keeps its expected value UNKNOWN.");
      }
    }
    errors = errors.concat(validateSourcedAmount(op.liquidity, "liquidity"));
    if (op.prices !== undefined) {
      if (!Array.isArray(op.prices)) {
        errors.push("prices must be an array.");
      } else {
        op.prices.forEach(function (p, i) {
          errors = errors.concat(validatePrice(p, "prices[" + i + "]"));
        });
      }
    }

    // Worker assignment: null is the honest default; a non-null
    // assignment needs workerId + provenance + assignedAt.
    if (op.workerAssignment !== undefined) {
      errors = errors.concat(validateWorkerAssignment(op.workerAssignment, "workerAssignment"));
    }

    // Return source (Item 6): WHY an opportunity pays, in words, with
    // provenance — descriptive only. Exactly two string fields are
    // allowed (description + source); any numeric return field is
    // already rejected by forbiddenKeyErrors above, and any other
    // extra key is rejected here, so a returnSource can never smuggle
    // in an amount, a rate, or a projection.
    if (op.returnSource !== undefined && op.returnSource !== null) {
      if (typeof op.returnSource !== "object" || Array.isArray(op.returnSource)) {
        errors.push("returnSource must be an object { description, source }.");
      } else {
        Object.keys(op.returnSource).forEach(function (k) {
          if (k !== "description" && k !== "source") {
            errors.push("returnSource may only carry description and source; unexpected key \"" + k + "\".");
          }
        });
        if (!isNonEmptyString(op.returnSource.description)) {
          errors.push("returnSource needs a non-empty description (why it pays, in words).");
        }
        if (!isNonEmptyString(op.returnSource.source)) {
          errors.push("returnSource needs a non-empty source (where the description comes from).");
        }
      }
    }

    return errors;
  }

  // ---- Normalisation ----------------------------------------------------
  // Enriched VIEW of an opportunity record. Never mutates its
  // argument. Defaults: costs UNKNOWN, risks [], qualification
  // empty, workerAssignment null, verificationStatus UNVERIFIED
  // unless proven, freshness derived from age.

  function normalizeOpportunity(op) {
    var raw = (op && typeof op === "object") ? op : {};
    var view = {};
    Object.keys(raw).forEach(function (k) { view[k] = clone(raw[k]); });

    view.id = isNonEmptyString(raw.id) ? String(raw.id) : "";
    view.assetRef = raw.assetRef ? clone(raw.assetRef) : { assetClassId: "", chain: "" };
    view.networkRef = raw.networkRef ? clone(raw.networkRef) : { networkId: "" };
    view.protocolRef = raw.protocolRef ? clone(raw.protocolRef) : { name: "", source: "" };
    view.majorActivityId = isNonEmptyString(raw.majorActivityId) ? String(raw.majorActivityId) : "";
    view.typeId = isNonEmptyString(raw.typeId) ? String(raw.typeId) : "";
    view.strategyId = isNonEmptyString(raw.strategyId) ? String(raw.strategyId) : "";

    view.costs = Array.isArray(raw.costs) ?
      raw.costs.map(function (c) {
        if (!c || typeof c !== "object") return { kind: "", state: "UNKNOWN" };
        return normalizeCost(c);
      }) : [];
    view.risks = Array.isArray(raw.risks) ?
      raw.risks.map(function (r) {
        if (!r || typeof r !== "object") return { dimension: "", note: "" };
        return normalizeRisk(r);
      }) : [];
    view.qualification = {
      requirements: (raw.qualification && Array.isArray(raw.qualification.requirements)) ?
        raw.qualification.requirements.slice() : [],
      accessNotes: (raw.qualification && typeof raw.qualification.accessNotes === "string") ?
        raw.qualification.accessNotes : ""
    };

    view.freshness = classifyFreshness(raw, DEFAULT_MAX_AGE_DAYS);
    view.freshnessLabel = freshnessLabel(view.freshness);
    view.verificationStatus = resolveVerificationStatus(raw, view.freshness);
    view.workerAssignment = raw.workerAssignment ? clone(raw.workerAssignment) : null;
    view.workerStatus = workerStatus(view);

    // Pipeline: DISCOVERED by default. Expected gross and liquidity
    // default UNKNOWN; a sourced expected gross is dropped back to
    // UNKNOWN when the pipeline has not reached GROSS_ESTIMATED —
    // the stage, not the record, decides when an expected value may
    // be carried.
    view.pipelineState = PIPELINE_STATES.indexOf(raw.pipelineState) !== -1 ?
      String(raw.pipelineState) : "DISCOVERED";
    view.pipelineHistory = Array.isArray(raw.pipelineHistory) ?
      raw.pipelineHistory.map(function (h) {
        if (!h || typeof h !== "object") return { from: null, to: "DISCOVERED", at: "", by: "", note: "", reason: "" };
        return {
          from: (h.from === undefined || h.from === null) ? null : String(h.from),
          to: String(h.to || "DISCOVERED"),
          at: String(h.at || ""),
          by: String(h.by || ""),
          note: typeof h.note === "string" ? h.note : "",
          reason: typeof h.reason === "string" ? h.reason : ""
        };
      }) : [];
    view.expectedGross = normalizeSourcedAmount(raw.expectedGross);
    if (PIPELINE_INDEX[view.pipelineState] < GROSS_STAGE_INDEX) {
      view.expectedGross = { state: "UNKNOWN" };
    }
    view.liquidity = normalizeSourcedAmount(raw.liquidity);
    view.prices = Array.isArray(raw.prices) ?
      raw.prices.map(function (p) {
        if (!p || typeof p !== "object") return { label: "", state: "UNKNOWN" };
        return normalizePrice(p);
      }) : [];
    return view;
  }

  // ---- Registry (starts EMPTY) ------------------------------------------

  // Register this sibling's shared names on the namespace.
  OP.normalizeOpportunity = normalizeOpportunity;
  OP.validateOpportunity = validateOpportunity;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
