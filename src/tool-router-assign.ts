/* MTI6-GTADWIY-COCKPIT — Tool router assignment tools, summary, reset
 * (Tool Router build, Phase 1)
 *
 * Verbatim port of js/tool-router-assign.js (182 lines) into src/ as a
 * typed module, under the existing barrel (G2 §6.1). No behaviour
 * change. js/ stays frozen, never modified, as the reference
 * implementation until the port passes gates and the freeze.
 *
 * resetRegistry itself stays in ./tool-router-registry (it clears the
 * tools store there); the js/ full reset (tools AND decision log) is
 * restored in Phase 2, when the decision log lands in its persisted
 * store — see the KNOWN PARTIAL comment in the registry file.
 */

import {
  ACCESS_KINDS,
  RISK_TIERS,
  TOOL_CLASSES,
} from "./tool-router-vocab";
import {
  dedupeKinds,
  isKnownAccessKind,
  isKnownClass,
  isStringArray,
} from "./tool-router-helpers";
import { getTool, listTools } from "./tool-router-registry";
import { DECISION_LOG_MAX, getDecisionLog } from "./tool-router-decide";

// ---- Worker scoping -------------------------------------------------------

/** An assignment scope check input: the access kinds the assignment
 *  grants, plus optional class and tool whitelists. */
export interface Assignment {
  accessKinds?: string[] | null;
  classIds?: string[] | null;
  toolIds?: string[] | null;
}

export interface AssignmentToolResult {
  toolId: string | null;
  authorized: boolean;
  reason: string;
}

// Reports, for each requested tool id, whether an assignment
// authorises that tool: [{ toolId, authorized, reason }].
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
export function toolsForAssignment(
  toolIds: string[],
  assignment: Assignment,
): AssignmentToolResult[] {
  if (!Array.isArray(toolIds)) {
    throw new Error("toolsForAssignment: toolIds must be an array of tool id strings.");
  }
  if (!assignment || typeof assignment !== "object") {
    throw new Error(
      "toolsForAssignment: assignment must be an object { accessKinds, classIds?, toolIds? }.",
    );
  }
  let grantedKinds: string[] | null = null;
  if (assignment.accessKinds !== undefined && assignment.accessKinds !== null) {
    if (!Array.isArray(assignment.accessKinds) || !isStringArray(assignment.accessKinds)) {
      throw new Error("toolsForAssignment: assignment.accessKinds must be an array of strings.");
    }
    const unknownKinds = assignment.accessKinds.filter(function (k) {
      return !isKnownAccessKind(k);
    });
    if (unknownKinds.length) {
      throw new Error(
        "toolsForAssignment: assignment names unknown access kind(s): " +
          unknownKinds.join(", ") +
          ". Known kinds: " +
          ACCESS_KINDS.join(", ") +
          ".",
      );
    }
    grantedKinds = dedupeKinds(assignment.accessKinds);
  }
  let classWhitelist: string[] | null = null;
  if (assignment.classIds !== undefined && assignment.classIds !== null) {
    if (!Array.isArray(assignment.classIds) || !isStringArray(assignment.classIds)) {
      throw new Error("toolsForAssignment: assignment.classIds must be an array of strings.");
    }
    const unknownClasses = assignment.classIds.filter(function (c) {
      return !isKnownClass(c);
    });
    if (unknownClasses.length) {
      throw new Error(
        "toolsForAssignment: assignment names unknown class(es): " + unknownClasses.join(", ") + ".",
      );
    }
    classWhitelist = assignment.classIds.slice();
  }
  let toolWhitelist: string[] | null = null;
  if (assignment.toolIds !== undefined && assignment.toolIds !== null) {
    if (!Array.isArray(assignment.toolIds) || !isStringArray(assignment.toolIds)) {
      throw new Error("toolsForAssignment: assignment.toolIds must be an array of strings.");
    }
    toolWhitelist = assignment.toolIds.slice();
  }
  return toolIds.map(function (id) {
    const tool = typeof id === "string" ? getTool(id) : null;
    if (!tool) {
      return {
        toolId: typeof id === "string" ? id : null,
        authorized: false,
        reason: "UNKNOWN_TOOL — no tool with id " + String(id) + " is registered, so it cannot be assigned.",
      };
    }
    if (grantedKinds === null) {
      return {
        toolId: id,
        authorized: false,
        reason:
          "Assignment grants no access kinds, so tool " +
          id +
          " (" +
          tool.accessKinds.join(", ") +
          ") is not authorised for it.",
      };
    }
    const granted = grantedKinds;
    const missing = tool.accessKinds.filter(function (kind) {
      return granted.indexOf(kind) === -1;
    });
    if (missing.length) {
      return {
        toolId: id,
        authorized: false,
        reason:
          "Tool " +
          id +
          " requires access kind(s) " +
          missing.join(", ") +
          ", which the assignment does not grant (granted: " +
          (granted.length ? granted.join(", ") : "none") +
          ").",
      };
    }
    if (classWhitelist && classWhitelist.indexOf(tool.classId) === -1) {
      return {
        toolId: id,
        authorized: false,
        reason:
          "Tool " +
          id +
          " is class " +
          tool.classId +
          ", which is outside the assignment's allowed classes (" +
          classWhitelist.join(", ") +
          ").",
      };
    }
    if (toolWhitelist && toolWhitelist.indexOf(id) === -1) {
      return {
        toolId: id,
        authorized: false,
        reason: "Tool " + id + " is not in the assignment's allowed tool list.",
      };
    }
    return {
      toolId: id,
      authorized: true,
      reason:
        "Authorised: tool access kinds (" +
        tool.accessKinds.join(", ") +
        ") are within the assignment's granted kinds (" +
        granted.join(", ") +
        "). Authorisation is not availability — use still requires an enabled grant and AVAILABLE status.",
    };
  });
}

// ---- Summary (honest counts only) ---------------------------------------

export interface ToolRouterSummary {
  totalTools: number;
  enabledTools: number;
  totalClasses: number;
  byClass: Record<string, number>;
  byAvailability: Record<string, number>;
  byRiskTier: Record<string, number>;
  byAccessKind: Record<string, number>;
  decisionLogEntries: number;
  decisionLogMax: number;
  note: string;
}

export function summary(): ToolRouterSummary {
  const byClass: Record<string, number> = {};
  const byAvailability: Record<string, number> = { AVAILABLE: 0, UNAVAILABLE: 0, DISABLED: 0 };
  const byRiskTier: Record<string, number> = {};
  const byAccessKind: Record<string, number> = {};
  for (let i = 0; i < TOOL_CLASSES.length; i++) byClass[TOOL_CLASSES[i].id] = 0;
  for (let i = 0; i < RISK_TIERS.length; i++) byRiskTier[RISK_TIERS[i]] = 0;
  for (let i = 0; i < ACCESS_KINDS.length; i++) byAccessKind[ACCESS_KINDS[i]] = 0;
  let enabledTools = 0;
  const tools = listTools();
  for (let i = 0; i < tools.length; i++) {
    const tool = tools[i];
    if (Object.prototype.hasOwnProperty.call(byClass, tool.classId)) byClass[tool.classId] += 1;
    if (Object.prototype.hasOwnProperty.call(byAvailability, tool.availability)) {
      byAvailability[tool.availability] += 1;
    }
    const kinds = tool.accessKinds;
    for (let j = 0; j < kinds.length; j++) {
      if (Object.prototype.hasOwnProperty.call(byAccessKind, kinds[j])) {
        byAccessKind[kinds[j]] += 1;
      }
    }
    const cls = TOOL_CLASSES.find(function (c) {
      return c.id === tool.classId;
    });
    if (cls && Object.prototype.hasOwnProperty.call(byRiskTier, cls.riskTier)) {
      byRiskTier[cls.riskTier] += 1;
    }
    if (tool.enabled) enabledTools += 1;
  }
  return {
    totalTools: tools.length,
    enabledTools,
    totalClasses: TOOL_CLASSES.length,
    byClass,
    byAvailability,
    byRiskTier,
    byAccessKind,
    decisionLogEntries: getDecisionLog().length,
    decisionLogMax: DECISION_LOG_MAX,
    note:
      tools.length === 0
        ? "No tools are registered — a fresh registry has no enabled tools and nothing is available."
        : byAvailability.UNAVAILABLE +
          byAvailability.DISABLED +
          " of " +
          tools.length +
          " registered tool(s) are UNAVAILABLE or DISABLED; only AVAILABLE tools can return ALLOWED, and only for read-only classes.",
  };
}
