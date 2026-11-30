/* MTI6-GTADWIY-COCKPIT — tool-router: state + small helpers + intent normalisation
 * Part of the js/tool-router.js split (v273). Classic script, no
 * import/export: loaded before js/tool-router.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6ToolRouter
 * namespace (NS); the barrel assembles the public surface
 * (global.ToolRouter). Move-only split — no behavior change. See
 * js/tool-router.js for the file header.
 */
(function (global) {
  "use strict";
  var NS = global.__MTI6ToolRouter = global.__MTI6ToolRouter || {};

  // ---- State (in-memory only; nothing is persisted) --------------------

  NS.tools = {}; // id -> tool record
  NS.decisionLog = []; // newest first, bounded to DECISION_LOG_MAX

  // ---- Helpers -----------------------------------------------------------

  NS.nowIso = function nowIso() {
    return new Date().toISOString();
  }

  NS.isNonEmptyString = function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
  }

  NS.isStringArray = function isStringArray(value) {
    if (!Array.isArray(value)) return false;
    for (var i = 0; i < value.length; i++) {
      if (typeof value[i] !== "string") return false;
    }
    return true;
  }

  NS.classById = function classById(classId) {
    for (var i = 0; i < NS.TOOL_CLASSES.length; i++) {
      if (NS.TOOL_CLASSES[i].id === classId) return NS.TOOL_CLASSES[i];
    }
    return null;
  }

  NS.isKnownClass = function isKnownClass(classId) {
    return NS.classById(classId) !== null;
  }

  NS.isFinancialClass = function isFinancialClass(classId) {
    return NS.FINANCIAL_CLASSES.indexOf(classId) !== -1;
  }

  NS.isMediaClass = function isMediaClass(classId) {
    return NS.MEDIA_CLASSES.indexOf(classId) !== -1;
  }

  NS.isKnownPermission = function isKnownPermission(value) {
    var perms = NS.permissions();
    return Object.keys(perms).indexOf(value) !== -1;
  }

  // ---- Access kinds ---------------------------------------------------------

  NS.isKnownAccessKind = function isKnownAccessKind(value) {
    return NS.ACCESS_KINDS.indexOf(value) !== -1;
  }

  // The class's declared access kinds (a copy; [] for an unknown id).
  NS.classAccessKinds = function classAccessKinds(classId) {
    var kinds = NS.CLASS_ACCESS_KINDS[classId];
    return kinds ? kinds.slice() : [];
  }

  // A class's accessKinds must be consistent with its riskTier: a
  // class claiming FINANCIAL must be TRANSACTIONAL or
  // APPROVAL_REQUIRED, and a READ_ONLY class must claim neither
  // WRITE nor FINANCIAL (read-only means read-only). Returns an
  // array of error strings (empty = valid). Never throws.
  NS.validateClassAccessKinds = function validateClassAccessKinds() {
    var errors = [];
    var i, j;
    for (i = 0; i < NS.TOOL_CLASSES.length; i++) {
      var cls = NS.TOOL_CLASSES[i];
      var kinds = cls.accessKinds;
      if (!Array.isArray(kinds) || kinds.length === 0 || !NS.isStringArray(kinds)) {
        errors.push("Class " + cls.id + " must declare a non-empty accessKinds array of strings.");
        continue;
      }
      for (j = 0; j < kinds.length; j++) {
        if (!NS.isKnownAccessKind(kinds[j])) {
          errors.push("Class " + cls.id + " declares unknown access kind " + kinds[j] + ".");
        }
      }
      if (kinds.indexOf("FINANCIAL") !== -1 &&
          cls.riskTier !== "TRANSACTIONAL" && cls.riskTier !== "APPROVAL_REQUIRED") {
        errors.push("Class " + cls.id + " claims FINANCIAL access but has riskTier " +
          cls.riskTier + " (FINANCIAL requires TRANSACTIONAL or APPROVAL_REQUIRED).");
      }
      if (cls.riskTier === "READ_ONLY" &&
          (kinds.indexOf("WRITE") !== -1 || kinds.indexOf("FINANCIAL") !== -1)) {
        errors.push("Class " + cls.id + " is READ_ONLY but claims " +
          (kinds.indexOf("WRITE") !== -1 ? "WRITE" : "FINANCIAL") + " access.");
      }
    }
    return errors;
  }

  // Copy an accessKinds array, dropping duplicates, preserving order.
  NS.dedupeKinds = function dedupeKinds(kinds) {
    var out = [];
    for (var i = 0; i < kinds.length; i++) {
      if (out.indexOf(kinds[i]) === -1) out.push(kinds[i]);
    }
    return out;
  }

  // True when every kind in `subset` is also in `superset`.
  NS.kindsAreSubset = function kindsAreSubset(subset, superset) {
    for (var i = 0; i < subset.length; i++) {
      if (superset.indexOf(subset[i]) === -1) return false;
    }
    return true;
  }

  // Words that name a write / mutation request. "execute" is
  // deliberately NOT in this list: it is too generic (financial
  // tools use it for read-only consideration), and financial
  // execution is caught by EXECUTION_RE / the FINANCIAL kind instead.
  NS.WRITE_RE = /\b(write|writing|save|saving|update|updating|edit|editing|delete|deleting|create|creating|upload|uploading|store|storing|modify|modifying|deploy|deploying|commit|committing|push|pushing)\b/;
  NS.SEND_MONEY_RE = /\bsend\b[^.]{0,40}\b(bitcoin|btc|eth|sol|crypto|tokens?|coins?|money)\b/;

  // Normalises a requestTool intent into { text, requiredKinds,
  // unknownKinds }. Intent may be a string (the historical form) or
  // an object { text, accessKinds } / { action, accessKinds } naming
  // the kinds the request needs explicitly. Text-derived kinds use
  // the same question guard as the execution check: a definition
  // question ("what is staking") with no first-person actor names no
  // access kind.
  NS.normalizeIntent = function normalizeIntent(intent) {
    var text = "";
    var explicitKinds = null;
    if (typeof intent === "string") {
      text = intent;
    } else if (intent && typeof intent === "object") {
      if (typeof intent.text === "string") text = intent.text;
      else if (typeof intent.action === "string") text = intent.action;
      if (Array.isArray(intent.accessKinds)) explicitKinds = intent.accessKinds.slice();
      else if (typeof intent.accessKind === "string") explicitKinds = [intent.accessKind];
    } else if (intent !== undefined && intent !== null) {
      text = String(intent);
    }
    var required = [];
    var unknown = [];
    if (explicitKinds) {
      for (var i = 0; i < explicitKinds.length; i++) {
        var kind = explicitKinds[i];
        if (typeof kind !== "string" || !NS.isKnownAccessKind(kind)) {
          if (unknown.indexOf(String(kind)) === -1) unknown.push(String(kind));
        } else if (required.indexOf(kind) === -1) {
          required.push(kind);
        }
      }
    }
    if (text) {
      var norm = text.toLowerCase();
      var isQuestion = NS.QUESTION_RE.test(norm);
      var hasActor = NS.ACTOR_RE.test(norm);
      if (!isQuestion || hasActor) {
        if (NS.WRITE_RE.test(norm) && required.indexOf("WRITE") === -1) required.push("WRITE");
        if ((NS.EXECUTION_RE.test(norm) || NS.SEND_MONEY_RE.test(norm)) &&
            required.indexOf("FINANCIAL") === -1) required.push("FINANCIAL");
      }
    }
    return { text: text, requiredKinds: required, unknownKinds: unknown };
  }

  NS.copyTool = function copyTool(tool) {
    if (!tool) return null;
    return {
      id: tool.id,
      classId: tool.classId,
      name: tool.name,
      description: tool.description,
      capabilities: tool.capabilities.slice(),
      accessKinds: tool.accessKinds ? tool.accessKinds.slice() : NS.classAccessKinds(tool.classId),
      permissionRequirement: tool.permissionRequirement,
      approvalRequirement: tool.approvalRequirement,
      availability: tool.availability,
      enabled: tool.enabled,
      grant: tool.grant ? {
        grantedBy: tool.grant.grantedBy,
        grantedAt: tool.grant.grantedAt,
        scope: tool.grant.scope
      } : null
    };
  }

  // Scans the free-text fields of a record for secret-looking content.
  // Returns the offending field name, or null.
  NS.findSecretField = function findSecretField(record, fields) {
    for (var i = 0; i < fields.length; i++) {
      var name = fields[i][0];
      var value = fields[i][1];
      if (typeof value === "string" && NS.SECRET_PATTERN.test(value)) {
        return name;
      }
      if (Array.isArray(value)) {
        for (var j = 0; j < value.length; j++) {
          if (typeof value[j] === "string" && NS.SECRET_PATTERN.test(value[j])) {
            return name + "[" + j + "]";
          }
        }
      }
    }
    return null;
  }

  // Risk tier -> StarCommand permission. READ_ONLY classes use
  // READ_ONLY; ASSISTED uses ASSISTED; APPROVAL_REQUIRED uses
  // APPROVAL_REQUIRED; TRANSACTIONAL uses TRANSACTIONAL; UNAVAILABLE
  // uses UNAVAILABLE.
  NS.permissionForTier = function permissionForTier(riskTier) {
    var perms = NS.permissions();
    if (riskTier === "READ_ONLY") return perms.READ_ONLY;
    if (riskTier === "ASSISTED") return perms.ASSISTED;
    if (riskTier === "APPROVAL_REQUIRED") return perms.APPROVAL_REQUIRED;
    if (riskTier === "TRANSACTIONAL") return perms.TRANSACTIONAL;
    return perms.UNAVAILABLE;
  }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
