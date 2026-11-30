/* MTI6-GTADWIY-COCKPIT — Opportunity Intelligence: pipeline state and gross estimates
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
  var GROSS_STAGE_INDEX = OP.GROSS_STAGE_INDEX;
  var PIPELINE_INDEX = OP.PIPELINE_INDEX;
  var PIPELINE_STATES = OP.PIPELINE_STATES;
  var clone = OP.clone;
  var hasSourcedValue = OP.hasSourcedValue;
  var isNonEmptyString = OP.isNonEmptyString;
  var normalizeSourcedAmount = OP.normalizeSourcedAmount;
  var opportunities = OP.opportunities;
  var persistOpportunities = OP.persistOpportunities;
  var validateSourcedAmount = OP.validateSourcedAmount;

  var simulations = [];

  function nowIso() {
    return new Date().toISOString();
  }

  function findStoredIndex(id) {
    for (var i = 0; i < opportunities.length; i++) {
      if (opportunities[i].id === id) return i;
    }
    return -1;
  }

  function pipelineStates() {
    return PIPELINE_STATES.slice();
  }

  function getPipeline(opportunityId) {
    var idx = findStoredIndex(opportunityId);
    if (idx === -1) return null;
    var op = opportunities[idx];
    return {
      opportunityId: op.id,
      state: op.pipelineState || "DISCOVERED",
      history: clone(op.pipelineHistory || [])
    };
  }

  function canAdvancePipeline(from, to) {
    if (PIPELINE_STATES.indexOf(from) === -1 ||
        PIPELINE_STATES.indexOf(to) === -1) return false;
    return PIPELINE_INDEX[to] > PIPELINE_INDEX[from];
  }

  function appendPipelineHistory(stored, from, to, by, note, reason) {
    if (!Array.isArray(stored.pipelineHistory)) stored.pipelineHistory = [];
    stored.pipelineHistory.push({
      from: from,
      to: to,
      at: nowIso(),
      by: isNonEmptyString(by) ? String(by).trim() : "UNKNOWN",
      note: typeof note === "string" ? note : "",
      reason: typeof reason === "string" ? reason : ""
    });
  }

  function advancePipeline(opportunityId, to, options) {
    var opts = (options && typeof options === "object") ? options : {};
    var idx = findStoredIndex(opportunityId);
    if (idx === -1) {
      return { ok: false, reason: "UNKNOWN_OPPORTUNITY",
        message: "No opportunity with id " + String(opportunityId) + "." };
    }
    if (PIPELINE_STATES.indexOf(to) === -1) {
      return { ok: false, reason: "UNKNOWN_STATE",
        message: "Unknown pipeline state: " + String(to) + "." };
    }
    var stored = opportunities[idx];
    var from = stored.pipelineState || "DISCOVERED";
    if (to === "SIMULATED") {
      return { ok: false, reason: "SIMULATION_ONLY",
        message: "Pipeline advances to SIMULATED only when a simulation record is created — use simulateOpportunity()." };
    }
    var distance = PIPELINE_INDEX[to] - PIPELINE_INDEX[from];
    if (distance <= 0) {
      return { ok: false, reason: "ILLEGAL_TRANSITION",
        message: "Illegal pipeline transition: " + from + " -> " + to +
          " is not a forward transition" +
          (from === to ? " (already at " + to + ")." : " (backwards).") };
    }
    var reason = "";
    if (isNonEmptyString(opts.reason)) reason = String(opts.reason).trim();
    else if (isNonEmptyString(opts.note)) reason = String(opts.note).trim();
    if (distance > 1 && !reason) {
      return { ok: false, reason: "REASON_REQUIRED",
        message: "Skipping " + distance + " pipeline stages (" + from + " -> " + to +
          ") needs a recorded reason (options.reason). Advance one stage at a time otherwise." };
    }
    stored.pipelineState = to;
    appendPipelineHistory(stored, from, to, opts.by, opts.note, reason);
    persistOpportunities();
    return { ok: true, opportunity: clone(stored) };
  }

  // Records a sourced expected gross value on a stored opportunity.
  // Only allowed once the pipeline has reached GROSS_ESTIMATED:
  // before that stage the expected value stays UNKNOWN, never a
  // claim. The value still needs currency + source + checkedAt.

  function recordGrossEstimate(opportunityId, gross) {
    var idx = findStoredIndex(opportunityId);
    if (idx === -1) {
      return { ok: false, reason: "UNKNOWN_OPPORTUNITY",
        message: "No opportunity with id " + String(opportunityId) + "." };
    }
    var stored = opportunities[idx];
    var stage = PIPELINE_INDEX[stored.pipelineState || "DISCOVERED"];
    if (stage < GROSS_STAGE_INDEX) {
      return { ok: false, reason: "STAGE_TOO_EARLY",
        message: "Expected gross cannot be recorded at pipeline state \"" +
          (stored.pipelineState || "DISCOVERED") +
          "\": advance to GROSS_ESTIMATED first. The expected value stays UNKNOWN until then." };
    }
    var errors = validateSourcedAmount(gross, "expectedGross");
    if (!hasSourcedValue(gross)) {
      errors.push("recordGrossEstimate needs a sourced expectedGross value { value, currency, source, checkedAt } — UNKNOWN is not a gross estimate.");
    }
    if (errors.length) return { ok: false, reason: "INVALID_GROSS", errors: errors };
    stored.expectedGross = normalizeSourcedAmount(gross);
    persistOpportunities();
    return { ok: true, opportunity: clone(stored) };
  }

  // ---- Eligibility --------------------------------------------------------
  // Evidence-only eligibility (Wallet spec W5 + Crypto spec). Each
  // check reports PASS, FAIL, UNKNOWN, or NOT_CONNECTED with its
  // detail and source; INFO entries are context, not checks. The
  // verdict is fail-closed:
  //   - any FAIL -> NOT_ELIGIBLE (reasons name the failing check)
  //   - any UNKNOWN on a structural check (network, asset, taxonomy)
  //     -> UNKNOWN (applicability itself could not be established)
  //   - structural checks all PASS but a downstream check UNKNOWN
  //     -> POSSIBLE (structurally applicable, evidence incomplete)
  //   - every check PASS -> ELIGIBLE
  // A bare asset match never implies ELIGIBLE: matching the asset
  // and network only ever reaches POSSIBLE while the other checks
  // have no evidence.

  // Register this sibling's shared names on the namespace.
  OP.advancePipeline = advancePipeline;
  OP.appendPipelineHistory = appendPipelineHistory;
  OP.canAdvancePipeline = canAdvancePipeline;
  OP.findStoredIndex = findStoredIndex;
  OP.getPipeline = getPipeline;
  OP.nowIso = nowIso;
  OP.pipelineStates = pipelineStates;
  OP.recordGrossEstimate = recordGrossEstimate;
  OP.simulations = simulations;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
