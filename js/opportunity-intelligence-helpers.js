/* MTI6-GTADWIY-COCKPIT — Opportunity Intelligence: shared helpers (truth, clone, dates, freshness)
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
  var FALLBACK_RISK_DIMENSIONS = OP.FALLBACK_RISK_DIMENSIONS;
  var FALLBACK_VERIFICATION_STATES = OP.FALLBACK_VERIFICATION_STATES;
  var FORBIDDEN_RETURN_FIELDS = OP.FORBIDDEN_RETURN_FIELDS;
  var FRESH_DAYS = OP.FRESH_DAYS;
  var SECRET_KEY_PARTS = OP.SECRET_KEY_PARTS;

  function truth() { return global.Truth || null; }

  function knownVerificationStates() {
    var states = [];
    var t = truth();
    if (t && t.TRUTH_STATES) states = states.concat(t.TRUTH_STATES);
    if (global.CryptoWorld && global.CryptoWorld.VERIFICATION_STATES) {
      states = states.concat(global.CryptoWorld.VERIFICATION_STATES);
    }
    if (!states.length) states = FALLBACK_VERIFICATION_STATES.slice();
    return states;
  }

  function riskDimensions() {
    if (global.CryptoWorld && global.CryptoWorld.RISK_DIMENSIONS) {
      return global.CryptoWorld.RISK_DIMENSIONS.slice();
    }
    return FALLBACK_RISK_DIMENSIONS.slice();
  }

  function isNonEmptyString(v) {
    return typeof v === "string" && v.trim() !== "";
  }

  function clone(value) {
    if (value === undefined) return undefined;
    return JSON.parse(JSON.stringify(value));
  }

  function parseDate(value) {
    if (!value) return null;
    var d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }

  function normaliseKey(key) {
    return String(key || "").toLowerCase().replace(/[-_]/g, "");
  }

  function isSecretKey(key) {
    var k = normaliseKey(key);
    for (var i = 0; i < SECRET_KEY_PARTS.length; i++) {
      if (k.indexOf(normaliseKey(SECRET_KEY_PARTS[i])) !== -1) return true;
    }
    return false;
  }

  // Recursively collect secret-looking keys and return-like keys.
  // Values are never inspected: a note that merely mentions the word
  // "profit" in prose is not a return field; only field NAMES count.

  function forbiddenKeyErrors(value, path, errors) {
    if (Array.isArray(value)) {
      value.forEach(function (item, i) {
        forbiddenKeyErrors(item, path + "[" + i + "]", errors);
      });
      return;
    }
    if (!value || typeof value !== "object") return;
    Object.keys(value).forEach(function (k) {
      var nk = normaliseKey(k);
      if (isSecretKey(k)) {
        errors.push("Secret-looking field not allowed in an opportunity: " + path + k + ".");
      }
      if (FORBIDDEN_RETURN_FIELDS.indexOf(nk) !== -1) {
        errors.push("Return-like field not allowed on an opportunity (no fabricated returns): " + path + k + ".");
      }
      forbiddenKeyErrors(value[k], path + k + ".", errors);
    });
  }

  function ageDays(record) {
    var d = parseDate((record && (record.checkedAt || record.lastChecked ||
      record.fetchedAt)) || null);
    if (!d) return null;
    return (Date.now() - d.getTime()) / 86400000;
  }

  function classifyFreshness(record, maxAgeDays) {
    var max = (maxAgeDays === undefined || maxAgeDays === null) ?
      DEFAULT_MAX_AGE_DAYS : Number(maxAgeDays);
    if (!(max >= 0)) max = DEFAULT_MAX_AGE_DAYS;
    var age = ageDays(record);
    if (age === null) return "unknown";
    if (age > max) return "stale";
    if (age <= FRESH_DAYS) return "fresh";
    return "aging";
  }

  function freshnessLabel(freshness) {
    if (freshness === "fresh") return "Fresh";
    if (freshness === "aging") return "Aging";
    if (freshness === "stale") return "Stale";
    return "Unknown age";
  }

  // Verification status for a record. VERIFIED survives only with a
  // source AND a timestamp; anything stale is STALE. Nothing is
  // upgraded to VERIFIED here.

  function resolveVerificationStatus(record, freshness) {
    var claimed = record.verificationStatus;
    var hasProvenance = isNonEmptyString(record.source) &&
      !!parseDate(record.checkedAt || record.lastChecked || record.fetchedAt);
    if (freshness === "stale") return "STALE";
    if (claimed === "VERIFIED") {
      return hasProvenance ? "VERIFIED" : "UNVERIFIED";
    }
    if (typeof claimed === "string" &&
        knownVerificationStates().indexOf(claimed) !== -1) {
      return claimed;
    }
    return "UNVERIFIED";
  }

  // ---- Costs ------------------------------------------------------------
  // A cost entry is either { kind, state: "UNKNOWN" } or a sourced
  // value { kind, value, currency, source, checkedAt }. UNKNOWN is
  // the default and stays UNKNOWN until a sourced value exists.

  // Register this sibling's shared names on the namespace.
  OP.classifyFreshness = classifyFreshness;
  OP.clone = clone;
  OP.forbiddenKeyErrors = forbiddenKeyErrors;
  OP.freshnessLabel = freshnessLabel;
  OP.isNonEmptyString = isNonEmptyString;
  OP.knownVerificationStates = knownVerificationStates;
  OP.normaliseKey = normaliseKey;
  OP.parseDate = parseDate;
  OP.resolveVerificationStatus = resolveVerificationStatus;
  OP.riskDimensions = riskDimensions;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
