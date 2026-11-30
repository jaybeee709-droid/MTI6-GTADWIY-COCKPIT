/* MTI6-GTADWIY-COCKPIT — tool-router: decisions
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

  // ---- Governance decision (pure computation) -----------------------------

  // Decides a request without side effects: the decision object only.
  // requestTool() wraps this and appends the decision to the audit log.
  NS.decide = function decide(toolId, intent) {
    var normalized = NS.normalizeIntent(intent);
    var intentText = normalized.text;
    var requestedKinds = normalized.requiredKinds;
    var perms = NS.permissions();

    if (typeof toolId !== "string" || !NS.tools[toolId]) {
      return {
        decision: NS.DECISIONS.DENIED,
        reason: "UNKNOWN_TOOL — no tool with id " + String(toolId) + " is registered. Nothing was executed.",
        permission: perms.UNAVAILABLE,
        approvalRequired: false,
        toolId: typeof toolId === "string" ? toolId : null,
        classId: null,
        intent: intentText,
        riskTier: null,
        availability: "UNAVAILABLE",
        accessKinds: [],
        requestedAccessKinds: requestedKinds.slice(),
        at: NS.nowIso()
      };
    }

    var tool = NS.tools[toolId];
    var cls = NS.classById(tool.classId);
    var riskTier = cls ? cls.riskTier : "UNAVAILABLE";
    var toolKinds = tool.accessKinds ? tool.accessKinds.slice() : NS.classAccessKinds(tool.classId);

    function base(decision, reason, permission, approvalRequired) {
      return {
        decision: decision,
        reason: reason,
        permission: permission,
        approvalRequired: approvalRequired,
        toolId: tool.id,
        classId: tool.classId,
        intent: intentText,
        riskTier: riskTier,
        availability: tool.availability,
        accessKinds: toolKinds.slice(),
        requestedAccessKinds: requestedKinds.slice(),
        at: NS.nowIso()
      };
    }

    // Financial classes always REQUIRE_APPROVAL, and execution
    // availability is UNAVAILABLE in this build — foundation only,
    // no execution path exists. This outranks enabled/availability:
    // a granted financial tool still never returns ALLOWED.
    if (NS.isFinancialClass(tool.classId)) {
      return base(NS.DECISIONS.REQUIRES_APPROVAL,
        "Financial tool (" + cls.label + "): always requires owner approval, and execution availability is UNAVAILABLE in this build — foundation only, no execution path exists. Nothing was executed.",
        perms.TRANSACTIONAL, true);
    }

    // Voice and camera always REQUIRE_APPROVAL and are never silently
    // enabled — even when granted, the decision is approval, not use.
    if (NS.isMediaClass(tool.classId)) {
      return base(NS.DECISIONS.REQUIRES_APPROVAL,
        "Voice/camera tool: always requires owner approval and is never silently enabled. Nothing was captured.",
        perms.APPROVAL_REQUIRED, true);
    }

    if (!tool.enabled) {
      return base(NS.DECISIONS.DENIED,
        "Tool " + tool.id + " is not enabled. Enabling requires an explicit grant record. Nothing was executed.",
        tool.permissionRequirement, tool.approvalRequirement);
    }

    if (tool.availability !== "AVAILABLE") {
      return base(NS.DECISIONS.DENIED,
        "Tool " + tool.id + " is " + tool.availability + " — no capability is connected. Nothing was executed.",
        tool.permissionRequirement, tool.approvalRequirement);
    }

    // Access-kind mismatch: the request needs kinds this tool does
    // not have. Availability never implies authorization — an enabled
    // and available tool still refuses work outside its kinds. An
    // explicitly named kind that is not in the closed set can never
    // be satisfied. FINANCIAL mismatches carry TRANSACTIONAL
    // permission (naming a financial action never becomes
    // informational); other mismatches carry the tool's own
    // permission requirement.
    if (normalized.unknownKinds.length) {
      return base(NS.DECISIONS.DENIED,
        "ACCESS_KIND_MISMATCH — the request names unknown access kind(s) " +
        normalized.unknownKinds.join(", ") + "; known kinds are " +
        NS.ACCESS_KINDS.join(", ") + ". Nothing was executed.",
        tool.permissionRequirement, tool.approvalRequirement);
    }
    var missingKinds = requestedKinds.filter(function (kind) {
      return toolKinds.indexOf(kind) === -1;
    });
    if (missingKinds.length) {
      var financialMissing = missingKinds.indexOf("FINANCIAL") !== -1;
      return base(NS.DECISIONS.DENIED,
        "ACCESS_KIND_MISMATCH — the request requires access kind(s) " +
        missingKinds.join(", ") + ", but tool " + tool.id + " only has " +
        toolKinds.join(", ") + ". Nothing was executed.",
        financialMissing ? perms.TRANSACTIONAL : tool.permissionRequirement,
        financialMissing ? true : tool.approvalRequirement);
    }

    // An execution-named intent on a read-only tool is refused:
    // INFORMATIONAL never implies TRANSACTIONAL.
    if (riskTier === "READ_ONLY" && intentText) {
      var norm = intentText.toLowerCase();
      var isQuestion = NS.QUESTION_RE.test(norm);
      var hasActor = NS.ACTOR_RE.test(norm);
      if (!isQuestion || hasActor) {
        if (NS.EXECUTION_RE.test(norm)) {
          return base(NS.DECISIONS.DENIED,
            "Intent names a financial execution, and tool " + tool.id + " is read-only: INFORMATIONAL never implies TRANSACTIONAL. Nothing was executed.",
            perms.TRANSACTIONAL, true);
        }
      }
    }

    if (riskTier === "READ_ONLY") {
      return base(NS.DECISIONS.ALLOWED,
        "Read-only tool " + tool.id + " is enabled and available.",
        perms.READ_ONLY, false);
    }

    if (riskTier === "ASSISTED") {
      return base(NS.DECISIONS.REQUIRES_APPROVAL,
        "Assisted tool " + tool.id + " is enabled and available, but assisted use requires owner approval. Nothing was executed.",
        perms.ASSISTED, true);
    }

    if (riskTier === "APPROVAL_REQUIRED") {
      return base(NS.DECISIONS.REQUIRES_APPROVAL,
        "Tool " + tool.id + " is approval-required. Nothing was executed without owner approval.",
        perms.APPROVAL_REQUIRED, true);
    }

    if (riskTier === "TRANSACTIONAL") {
      return base(NS.DECISIONS.REQUIRES_APPROVAL,
        "Transactional tool " + tool.id + ": execution availability is UNAVAILABLE in this build — foundation only, no execution path exists. Nothing was executed.",
        perms.TRANSACTIONAL, true);
    }

    return base(NS.DECISIONS.DENIED,
      "Tool " + tool.id + " has risk tier UNAVAILABLE. Nothing was executed.",
      perms.UNAVAILABLE, false);
  }

  // ---- Audit log (in-memory, bounded, newest first) -----------------------

  NS.appendDecision = function appendDecision(decision) {
    NS.decisionLog.unshift({
      at: decision.at,
      toolId: decision.toolId,
      classId: decision.classId,
      intent: decision.intent,
      decision: decision.decision,
      reason: decision.reason,
      permission: decision.permission,
      approvalRequired: decision.approvalRequired,
      accessKinds: decision.accessKinds ? decision.accessKinds.slice() : [],
      requestedAccessKinds: decision.requestedAccessKinds ? decision.requestedAccessKinds.slice() : []
    });
    if (NS.decisionLog.length > NS.DECISION_LOG_MAX) {
      NS.decisionLog.length = NS.DECISION_LOG_MAX;
    }
  }

  // The public entry point. The decision itself is computed purely by
  // decide(); the only side effect is the bounded audit append.
  NS.requestTool = function requestTool(toolId, intent) {
    var decision = NS.decide(toolId, intent);
    NS.appendDecision(decision);
    return decision;
  }

  NS.getDecisionLog = function getDecisionLog() {
    return NS.decisionLog.map(function (entry) {
      var copy = {};
      var key;
      for (key in entry) {
        if (Object.prototype.hasOwnProperty.call(entry, key)) copy[key] = entry[key];
      }
      return copy;
    });
  }

  NS.clearDecisionLog = function clearDecisionLog() {
    NS.decisionLog = [];
    return true;
  }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
