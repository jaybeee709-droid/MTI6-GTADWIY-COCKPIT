/* MTI6-GTADWIY-COCKPIT — Opportunity Intelligence: field validators and normalizers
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
  var FORBIDDEN_RISK_SCORE_FIELDS = OP.FORBIDDEN_RISK_SCORE_FIELDS;
  var isNonEmptyString = OP.isNonEmptyString;
  var normaliseKey = OP.normaliseKey;
  var parseDate = OP.parseDate;
  var riskDimensions = OP.riskDimensions;

  function validateCost(entry, where) {
    var errors = [];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return [where + " must be an object."];
    }
    if (!isNonEmptyString(entry.kind)) {
      errors.push(where + " needs a non-empty kind.");
    }
    var hasValue = entry.value !== undefined && entry.value !== null;
    if (entry.state !== undefined && entry.state !== "UNKNOWN") {
      errors.push(where + " has unknown state: " + entry.state + " (only UNKNOWN is a valid cost state).");
    }
    if (entry.state === "UNKNOWN" && hasValue) {
      errors.push(where + " is UNKNOWN and also carries a value: a cost is either UNKNOWN or a sourced value, not both.");
    }
    if (hasValue) {
      if (typeof entry.value !== "number" || !isFinite(entry.value) || entry.value < 0) {
        errors.push(where + " value must be a non-negative finite number.");
      }
      if (!isNonEmptyString(entry.currency)) {
        errors.push(where + " with a value needs a currency.");
      }
      if (!isNonEmptyString(entry.source)) {
        errors.push(where + " with a value needs a source.");
      }
      if (!parseDate(entry.checkedAt)) {
        errors.push(where + " with a value needs a checkedAt timestamp.");
      }
    }
    return errors;
  }

  function normalizeCost(entry) {
    var out = { kind: String(entry.kind) };
    if (entry.value !== undefined && entry.value !== null) {
      out.value = entry.value;
      out.currency = String(entry.currency);
      out.source = String(entry.source);
      out.checkedAt = String(entry.checkedAt);
    } else {
      out.state = "UNKNOWN";
    }
    return out;
  }

  // ---- Sourced amounts (expected gross, liquidity) ----------------------
  // A sourced amount is either { state: "UNKNOWN" } or a sourced
  // value { value, currency, source, checkedAt }. Same rule as a
  // cost: UNKNOWN is the default and stays UNKNOWN until a sourced
  // value exists; a value without currency + source + checkedAt is
  // rejected, never silently kept.

  function validateSourcedAmount(entry, where) {
    var errors = [];
    if (entry === undefined || entry === null) return errors;
    if (typeof entry !== "object" || Array.isArray(entry)) {
      return [where + " must be an object { state: \"UNKNOWN\" } or a sourced value { value, currency, source, checkedAt }."];
    }
    var hasValue = entry.value !== undefined && entry.value !== null;
    if (entry.state !== undefined && entry.state !== "UNKNOWN") {
      errors.push(where + " has unknown state: " + entry.state + " (only UNKNOWN is a valid sourced-amount state).");
    }
    if (entry.state === "UNKNOWN" && hasValue) {
      errors.push(where + " is UNKNOWN and also carries a value: a sourced amount is either UNKNOWN or a sourced value, not both.");
    }
    if (hasValue) {
      if (typeof entry.value !== "number" || !isFinite(entry.value) || entry.value < 0) {
        errors.push(where + " value must be a non-negative finite number.");
      }
      if (!isNonEmptyString(entry.currency)) {
        errors.push(where + " with a value needs a currency.");
      }
      if (!isNonEmptyString(entry.source)) {
        errors.push(where + " with a value needs a source.");
      }
      if (!parseDate(entry.checkedAt)) {
        errors.push(where + " with a value needs a checkedAt timestamp.");
      }
    }
    return errors;
  }

  function normalizeSourcedAmount(entry) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return { state: "UNKNOWN" };
    }
    if (entry.value !== undefined && entry.value !== null) {
      return { value: entry.value, currency: String(entry.currency),
        source: String(entry.source), checkedAt: String(entry.checkedAt) };
    }
    return { state: "UNKNOWN" };
  }

  function hasSourcedValue(entry) {
    return !!entry && typeof entry === "object" &&
      entry.value !== undefined && entry.value !== null &&
      typeof entry.value === "number" && isFinite(entry.value);
  }

  // ---- Recorded prices ----------------------------------------------------
  // Optional price evidence on an opportunity: an array of entries,
  // each either { label, state: "UNKNOWN" } or a sourced price
  // { label, value, currency, source, checkedAt }. Prices are
  // recorded evidence only; a simulation uses them or UNKNOWN, never
  // an invented price.

  function validatePrice(entry, where) {
    var errors = [];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return [where + " must be an object."];
    }
    if (!isNonEmptyString(entry.label)) {
      errors.push(where + " needs a non-empty label.");
    }
    var hasValue = entry.value !== undefined && entry.value !== null;
    if (entry.state !== undefined && entry.state !== "UNKNOWN") {
      errors.push(where + " has unknown state: " + entry.state + " (only UNKNOWN is a valid price state).");
    }
    if (entry.state === "UNKNOWN" && hasValue) {
      errors.push(where + " is UNKNOWN and also carries a value.");
    }
    if (hasValue) {
      if (typeof entry.value !== "number" || !isFinite(entry.value) || entry.value < 0) {
        errors.push(where + " value must be a non-negative finite number.");
      }
      if (!isNonEmptyString(entry.currency)) {
        errors.push(where + " with a value needs a currency.");
      }
      if (!isNonEmptyString(entry.source)) {
        errors.push(where + " with a value needs a source.");
      }
      if (!parseDate(entry.checkedAt)) {
        errors.push(where + " with a value needs a checkedAt timestamp.");
      }
    }
    return errors;
  }

  function normalizePrice(entry) {
    var out = { label: String(entry.label || "") };
    if (entry.value !== undefined && entry.value !== null) {
      out.value = entry.value;
      out.currency = String(entry.currency);
      out.source = String(entry.source);
      out.checkedAt = String(entry.checkedAt);
    } else {
      out.state = "UNKNOWN";
    }
    return out;
  }

  // ---- Risks ------------------------------------------------------------
  // A risk entry is { dimension, note }. The dimension should come
  // from the CryptoWorld risk vocabulary where applicable; a free-form
  // dimension is allowed only with a note explaining it. No scores.

  function validateRisk(entry, where) {
    var errors = [];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return [where + " must be an object."];
    }
    if (!isNonEmptyString(entry.dimension)) {
      errors.push(where + " needs a non-empty dimension.");
      return errors;
    }
    Object.keys(entry).forEach(function (k) {
      if (FORBIDDEN_RISK_SCORE_FIELDS.indexOf(normaliseKey(k)) !== -1) {
        errors.push(where + " must not carry a score-like field: " + k + " (risks are dimensions, never scores).");
      }
    });
    var known = riskDimensions().indexOf(entry.dimension) !== -1;
    if (!known && !isNonEmptyString(entry.note)) {
      errors.push(where + " uses a free-form dimension \"" + entry.dimension +
        "\" outside the CryptoWorld risk vocabulary, so it needs a note explaining it.");
    }
    return errors;
  }

  function normalizeRisk(entry) {
    var out = { dimension: String(entry.dimension) };
    if (isNonEmptyString(entry.note)) out.note = String(entry.note);
    return out;
  }

  // ---- Worker assignment ------------------------------------------------
  // workerAssignment is null until assigned. An assignment records
  // workerId plus provenance (source + assignedAt); without both,
  // no assignment is recorded and no worker is invented.

  function validateWorkerAssignment(assignment, where) {
    var errors = [];
    if (assignment === null || assignment === undefined) return errors;
    if (typeof assignment !== "object" || Array.isArray(assignment)) {
      return [where + " must be null or an object { workerId, source, assignedAt }."];
    }
    if (!isNonEmptyString(assignment.workerId)) {
      errors.push(where + " needs a non-empty workerId.");
    }
    if (!isNonEmptyString(assignment.source) &&
        !isNonEmptyString(assignment.provenance)) {
      errors.push(where + " needs assignment provenance (a source).");
    }
    if (!parseDate(assignment.assignedAt)) {
      errors.push(where + " needs an assignedAt timestamp.");
    }
    return errors;
  }

  function workerStatus(opportunity) {
    if (!opportunity || !opportunity.workerAssignment) return "UNASSIGNED";
    return "ASSIGNED";
  }

  // ---- Validation -------------------------------------------------------
  // Strict gate for an opportunity record. Returns an array of error
  // strings; an empty array means the record passes. Does not throw,
  // never fabricates, never accepts a secret or return-like field.

  // Register this sibling's shared names on the namespace.
  OP.hasSourcedValue = hasSourcedValue;
  OP.normalizeCost = normalizeCost;
  OP.normalizePrice = normalizePrice;
  OP.normalizeRisk = normalizeRisk;
  OP.normalizeSourcedAmount = normalizeSourcedAmount;
  OP.validateCost = validateCost;
  OP.validatePrice = validatePrice;
  OP.validateRisk = validateRisk;
  OP.validateSourcedAmount = validateSourcedAmount;
  OP.validateWorkerAssignment = validateWorkerAssignment;
  OP.workerStatus = workerStatus;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
