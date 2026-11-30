/* MTI6-GTADWIY-COCKPIT — tool-router: assignment tools, summary, reset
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

  // ---- Worker scoping -------------------------------------------------------

  // Reports, for each requested tool id, whether an assignment
  // authorises that tool: [{ toolId, authorized, reason }]. An
  // assignment is { accessKinds, classIds?, toolIds? }:
  //   - accessKinds (required for any authorisation): the kinds the
  //     assignment grants. A tool is authorised only when ALL of its
  //     accessKinds are granted — a worker that may read must not
  //     silently receive a tool that can also write or spend.
  //   - classIds (optional): a class whitelist; a tool outside it is
  //     unauthorised even when its kinds are granted.
  //   - toolIds (optional): an explicit tool whitelist; same rule.
  // Unauthorised tools are LISTED with a reason, never silently
  // included and never silently dropped: the caller must hand a
  // worker only the entries with authorized === true. This checks
  // assignment scope ONLY — not enabled/grant state or availability,
  // which requestTool still enforces at use time. Authorization
  // never implies availability, and availability never implies
  // authorization. Throws on a malformed call (non-array toolIds,
  // non-object assignment, unknown kinds/classes in the assignment);
  // unknown tool ids inside the list are per-entry UNAUTHORISED,
  // not thrown, because they are data, not a caller error.
  NS.toolsForAssignment = function toolsForAssignment(toolIds, assignment) {
    if (!Array.isArray(toolIds)) {
      throw new Error("toolsForAssignment: toolIds must be an array of tool id strings.");
    }
    if (!assignment || typeof assignment !== "object") {
      throw new Error("toolsForAssignment: assignment must be an object { accessKinds, classIds?, toolIds? }.");
    }
    var grantedKinds = null;
    if (assignment.accessKinds !== undefined && assignment.accessKinds !== null) {
      if (!Array.isArray(assignment.accessKinds) || !NS.isStringArray(assignment.accessKinds)) {
        throw new Error("toolsForAssignment: assignment.accessKinds must be an array of strings.");
      }
      var unknownKinds = assignment.accessKinds.filter(function (k) {
        return !NS.isKnownAccessKind(k);
      });
      if (unknownKinds.length) {
        throw new Error("toolsForAssignment: assignment names unknown access kind(s): " +
          unknownKinds.join(", ") + ". Known kinds: " + NS.ACCESS_KINDS.join(", ") + ".");
      }
      grantedKinds = NS.dedupeKinds(assignment.accessKinds);
    }
    var classWhitelist = null;
    if (assignment.classIds !== undefined && assignment.classIds !== null) {
      if (!Array.isArray(assignment.classIds) || !NS.isStringArray(assignment.classIds)) {
        throw new Error("toolsForAssignment: assignment.classIds must be an array of strings.");
      }
      var unknownClasses = assignment.classIds.filter(function (c) {
        return !NS.isKnownClass(c);
      });
      if (unknownClasses.length) {
        throw new Error("toolsForAssignment: assignment names unknown class(es): " +
          unknownClasses.join(", ") + ".");
      }
      classWhitelist = assignment.classIds.slice();
    }
    var toolWhitelist = null;
    if (assignment.toolIds !== undefined && assignment.toolIds !== null) {
      if (!Array.isArray(assignment.toolIds) || !NS.isStringArray(assignment.toolIds)) {
        throw new Error("toolsForAssignment: assignment.toolIds must be an array of strings.");
      }
      toolWhitelist = assignment.toolIds.slice();
    }
    return toolIds.map(function (id) {
      if (typeof id !== "string" || !NS.tools[id]) {
        return {
          toolId: typeof id === "string" ? id : null,
          authorized: false,
          reason: "UNKNOWN_TOOL — no tool with id " + String(id) + " is registered, so it cannot be assigned."
        };
      }
      var tool = NS.tools[id];
      if (grantedKinds === null) {
        return {
          toolId: id,
          authorized: false,
          reason: "Assignment grants no access kinds, so tool " + id + " (" + tool.accessKinds.join(", ") + ") is not authorised for it."
        };
      }
      var missing = tool.accessKinds.filter(function (kind) {
        return grantedKinds.indexOf(kind) === -1;
      });
      if (missing.length) {
        return {
          toolId: id,
          authorized: false,
          reason: "Tool " + id + " requires access kind(s) " + missing.join(", ") +
            ", which the assignment does not grant (granted: " +
            (grantedKinds.length ? grantedKinds.join(", ") : "none") + ")."
        };
      }
      if (classWhitelist && classWhitelist.indexOf(tool.classId) === -1) {
        return {
          toolId: id,
          authorized: false,
          reason: "Tool " + id + " is class " + tool.classId + ", which is outside the assignment's allowed classes (" + classWhitelist.join(", ") + ")."
        };
      }
      if (toolWhitelist && toolWhitelist.indexOf(id) === -1) {
        return {
          toolId: id,
          authorized: false,
          reason: "Tool " + id + " is not in the assignment's allowed tool list."
        };
      }
      return {
        toolId: id,
        authorized: true,
        reason: "Authorised: tool access kinds (" + tool.accessKinds.join(", ") +
          ") are within the assignment's granted kinds (" + grantedKinds.join(", ") +
          "). Authorisation is not availability — use still requires an enabled grant and AVAILABLE status."
      };
    });
  }

  // ---- Summary (honest counts only) ---------------------------------------

  NS.summary = function summary() {
    var byClass = {};
    var byAvailability = { AVAILABLE: 0, UNAVAILABLE: 0, DISABLED: 0 };
    var byRiskTier = {};
    var byAccessKind = {};
    var i, j;
    for (i = 0; i < NS.TOOL_CLASSES.length; i++) byClass[NS.TOOL_CLASSES[i].id] = 0;
    for (i = 0; i < NS.RISK_TIERS.length; i++) byRiskTier[NS.RISK_TIERS[i]] = 0;
    for (i = 0; i < NS.ACCESS_KINDS.length; i++) byAccessKind[NS.ACCESS_KINDS[i]] = 0;
    var enabledTools = 0;
    var ids = Object.keys(NS.tools);
    for (i = 0; i < ids.length; i++) {
      var tool = NS.tools[ids[i]];
      if (byClass.hasOwnProperty(tool.classId)) byClass[tool.classId] += 1;
      if (byAvailability.hasOwnProperty(tool.availability)) {
        byAvailability[tool.availability] += 1;
      }
      var kinds = tool.accessKinds || NS.classAccessKinds(tool.classId);
      for (j = 0; j < kinds.length; j++) {
        if (byAccessKind.hasOwnProperty(kinds[j])) byAccessKind[kinds[j]] += 1;
      }
      var cls = NS.classById(tool.classId);
      if (cls && byRiskTier.hasOwnProperty(cls.riskTier)) {
        byRiskTier[cls.riskTier] += 1;
      }
      if (tool.enabled) enabledTools += 1;
    }
    return {
      totalTools: ids.length,
      enabledTools: enabledTools,
      totalClasses: NS.TOOL_CLASSES.length,
      byClass: byClass,
      byAvailability: byAvailability,
      byRiskTier: byRiskTier,
      byAccessKind: byAccessKind,
      decisionLogEntries: NS.decisionLog.length,
      decisionLogMax: NS.DECISION_LOG_MAX,
      note: ids.length === 0
        ? "No tools are registered — a fresh registry has no enabled tools and nothing is available."
        : (byAvailability.UNAVAILABLE + byAvailability.DISABLED) + " of " + ids.length +
          " registered tool(s) are UNAVAILABLE or DISABLED; only AVAILABLE tools can return ALLOWED, and only for read-only classes."
    };
  }

  // Clears the registry and the decision log. Intended for tests and
  // for an owner-directed reset; it never touches any other module.
  NS.resetRegistry = function resetRegistry() {
    NS.tools = {};
    NS.decisionLog = [];
    return true;
  }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
