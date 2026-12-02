/* MTI6-GTADWIY-COCKPIT — Tool router registry (WF-1C Cut 1)
 *
 * Registry-slice mirror of js/tool-router-registry.js (256 lines).
 * Module-level `tools` store (Record<string, ToolRecord>, starts
 * empty — same as js). Grants are in-memory only: they are never
 * persisted to localStorage or IndexedDB by this module, as in js
 * (owner decision (d): in-memory).
 *
 * Fail-closed throughout: a tool's EXISTENCE never implies
 * permission to use it. Every tool starts enabled=false and
 * availability=UNAVAILABLE, and enabling requires an explicit
 * grant record { grantedBy, grantedAt, scope } via grantTool.
 * Financial classes keep execution availability UNAVAILABLE even
 * when granted: granting a financial tool records that it may be
 * *considered*, never that it may execute — no execution path
 * exists in this build.
 *
 * Known partial (plan section 3a): js resetRegistry clears tools
 * AND the decision log (js/tool-router-assign.js:177-181). This
 * slice has no decision log — the decide slice is deferred — so
 * resetRegistry here clears tools only. Full reset is restored
 * when the decide slice lands.
 *
 * No tool is ever registered anywhere in js today, so the registry
 * starts empty and getTool returns null until a tool is registered
 * and granted — exactly as js does today.
 *
 * One js->src shape note: js built the "must be one of" messages
 * from Object.keys(NS.permissions()), a keyed object. In src,
 * PERMISSIONS (./permissions.ts) is a readonly array, so the same
 * seven names in the same order are listed with PERMISSIONS.join.
 */

import { PERMISSIONS, isKnownPermission } from "./permissions";
import type { Permission } from "./permissions";
import {
  ACCESS_KINDS,
  AVAILABILITIES,
  TOOL_CLASSES,
} from "./tool-router-vocab";
import type { AccessKind, ToolAvailability, ToolClass } from "./tool-router-vocab";
import {
  classAccessKinds,
  classById,
  copyTool,
  dedupeKinds,
  findSecretField,
  isFinancialClass,
  isKnownAccessKind,
  isKnownClass,
  isNonEmptyString,
  isStringArray,
  kindsAreSubset,
  permissionForTier,
  validateClassAccessKinds,
} from "./tool-router-helpers";

// An explicit grant record: who granted it, when (ISO timestamp),
// and what the grant covers. Grants are in-memory only.
export interface ToolGrant {
  grantedBy: string;
  grantedAt: string;
  scope: string;
}

// A registered tool record, as stored. `grant` is null until the
// tool is granted via grantTool.
export interface ToolRecord {
  id: string;
  classId: string;
  name: string;
  description: string;
  capabilities: string[];
  accessKinds: AccessKind[];
  permissionRequirement: Permission;
  approvalRequirement: boolean;
  availability: ToolAvailability;
  enabled: boolean;
  grant: ToolGrant | null;
}

// Input shape for registerTool / validateTool. Optional fields fall
// back to fail-closed defaults at registration (see registerTool);
// `enabled` and `availability: "AVAILABLE"` are rejected, never
// honoured, so they are accepted here only so validateTool can
// refuse them with a clear error.
export interface ToolInput {
  id: string;
  classId: string;
  name: string;
  description: string;
  capabilities: string[];
  permissionRequirement?: Permission | null;
  approvalRequirement?: boolean | null;
  availability?: ToolAvailability | null;
  accessKinds?: AccessKind[] | null;
  enabled?: boolean;
  grant?: ToolGrant | null;
}

// In-memory store only; nothing is persisted. Starts empty.
let tools: Record<string, ToolRecord> = {};

// ---- Registry validation ------------------------------------------------

// Returns an array of error strings (empty = valid). Never throws.
export function validateTool(record: unknown): string[] {
  const errors: string[] = [];
  if (!record || typeof record !== "object") {
    return ["Tool record must be an object."];
  }
  const r = record as {
    id?: unknown;
    classId?: unknown;
    name?: unknown;
    description?: unknown;
    capabilities?: unknown;
    permissionRequirement?: unknown;
    approvalRequirement?: unknown;
    availability?: unknown;
    enabled?: unknown;
    accessKinds?: unknown;
  };
  if (!isNonEmptyString(r.id)) {
    errors.push("id is required and must be a non-empty string.");
  } else if (tools[r.id]) {
    errors.push("A tool with id " + r.id + " is already registered.");
  }
  if (!isNonEmptyString(r.classId)) {
    errors.push("classId is required and must be a non-empty string.");
  } else if (!isKnownClass(r.classId)) {
    errors.push("classId " + r.classId + " is not a known tool class.");
  }
  if (!isNonEmptyString(r.name)) {
    errors.push("name is required and must be a non-empty string.");
  }
  if (!isNonEmptyString(r.description)) {
    errors.push("description is required and must be a non-empty string.");
  }
  if (!Array.isArray(r.capabilities) || !isStringArray(r.capabilities)) {
    errors.push("capabilities must be an array of strings.");
  }
  if (
    r.permissionRequirement !== undefined &&
    r.permissionRequirement !== null &&
    !isKnownPermission(r.permissionRequirement)
  ) {
    errors.push(
      "permissionRequirement must be one of: " + PERMISSIONS.join(", ") + ".",
    );
  }
  if (
    r.approvalRequirement !== undefined &&
    r.approvalRequirement !== null &&
    typeof r.approvalRequirement !== "boolean"
  ) {
    errors.push("approvalRequirement must be a boolean.");
  }
  if (
    r.availability !== undefined &&
    r.availability !== null &&
    (AVAILABILITIES as readonly string[]).indexOf(r.availability as string) === -1
  ) {
    errors.push(
      "availability must be one of: " + AVAILABILITIES.join(", ") + ".",
    );
  }
  // A tool's existence never implies permission: a record that
  // arrives already enabled, or already available, is rejected —
  // enabling requires an explicit grant record via grantTool.
  if (r.enabled === true) {
    errors.push(
      "A tool must be registered disabled (enabled=false); enabling requires an explicit grant via grantTool.",
    );
  }
  if (r.availability === "AVAILABLE") {
    errors.push(
      "A tool must be registered with availability UNAVAILABLE; availability is granted via grantTool, never at registration.",
    );
  }
  // Access kinds: inherited from the class by default; an explicit
  // list must be a non-empty array of known kinds and a SUBSET of
  // the class's kinds — never wider. A tool claiming FINANCIAL
  // without its class allowing it is rejected here (the subset
  // check), and the class itself must be consistent with its risk
  // tier or no tool in that class can register.
  const clsForKinds = isNonEmptyString(r.classId) ? classById(r.classId) : null;
  if (clsForKinds) {
    const classKindErrors = validateClassAccessKinds();
    for (let ci = 0; ci < classKindErrors.length; ci++) {
      if (classKindErrors[ci].indexOf("Class " + clsForKinds.id + " ") === 0) {
        errors.push(classKindErrors[ci]);
      }
    }
    if (r.accessKinds !== undefined && r.accessKinds !== null) {
      if (
        !Array.isArray(r.accessKinds) ||
        r.accessKinds.length === 0 ||
        !isStringArray(r.accessKinds)
      ) {
        errors.push(
          "accessKinds must be a non-empty array of strings (omit it to inherit the class's accessKinds).",
        );
      } else {
        const accessKinds = r.accessKinds as string[];
        const unknownKinds: string[] = [];
        for (let ki = 0; ki < accessKinds.length; ki++) {
          if (
            !isKnownAccessKind(accessKinds[ki]) &&
            unknownKinds.indexOf(accessKinds[ki]) === -1
          ) {
            unknownKinds.push(accessKinds[ki]);
          }
        }
        if (unknownKinds.length) {
          errors.push(
            "accessKinds contains unknown access kind(s): " +
              unknownKinds.join(", ") +
              ". Known kinds: " +
              ACCESS_KINDS.join(", ") +
              ".",
          );
        } else {
          const classKinds = classAccessKinds(r.classId as string);
          if (
            accessKinds.indexOf("FINANCIAL") !== -1 &&
            classKinds.indexOf("FINANCIAL") === -1
          ) {
            errors.push(
              "Tool claims FINANCIAL access, but class " +
                r.classId +
                " does not allow FINANCIAL access.",
            );
          }
          if (!kindsAreSubset(accessKinds, classKinds)) {
            const wider = accessKinds.filter(function (k) {
              return classKinds.indexOf(k as AccessKind) === -1;
            });
            errors.push(
              "accessKinds " +
                wider.join(", ") +
                " are wider than class " +
                r.classId +
                " allows (" +
                classKinds.join(", ") +
                "); a tool may only narrow its class's accessKinds.",
            );
          }
        }
      }
    }
  } else if (r.accessKinds !== undefined && r.accessKinds !== null) {
    errors.push("accessKinds cannot be validated without a known classId.");
  }
  const secretField = findSecretField(record, [
    ["id", r.id],
    ["name", r.name],
    ["description", r.description],
    ["capabilities", r.capabilities],
  ]);
  if (secretField) {
    errors.push(
      "Field " +
        secretField +
        " looks like a secret or credential and must not be stored in a tool record.",
    );
  }
  return errors;
}

// Registers a tool. Defaults are fail-closed: enabled=false,
// availability=UNAVAILABLE. Throws an Error listing every reason
// on invalid input; nothing is stored.
export function registerTool(record: ToolInput): ToolRecord {
  const errors = validateTool(record);
  if (errors.length) {
    throw new Error("Invalid tool record: " + errors.join(" "));
  }
  const cls = classById(record.classId);
  // validateTool already proved the class is known; this guard is
  // unreachable in practice and exists only so TypeScript knows
  // `cls` is non-null below.
  if (!cls) {
    throw new Error("Invalid tool record: classId " + record.classId + " is not a known tool class.");
  }
  const tool: ToolRecord = {
    id: record.id.trim(),
    classId: record.classId,
    name: record.name.trim(),
    description: record.description.trim(),
    capabilities: record.capabilities.slice(),
    // Inherited from the class by default; an explicit list was
    // already validated as a subset, so store it de-duplicated.
    accessKinds:
      record.accessKinds !== undefined && record.accessKinds !== null
        ? dedupeKinds(record.accessKinds)
        : classAccessKinds(record.classId),
    permissionRequirement:
      record.permissionRequirement || permissionForTier(cls.riskTier),
    // Approval is required by default unless the caller explicitly
    // passes false AND the class tier is READ_ONLY. A caller cannot
    // register a financial / media / approval-required tool as
    // approval-free.
    approvalRequirement:
      record.approvalRequirement === undefined ||
      record.approvalRequirement === null
        ? true
        : cls.riskTier === "READ_ONLY"
          ? record.approvalRequirement
          : true,
    availability: "UNAVAILABLE",
    enabled: false,
    grant: null,
  };
  tools[tool.id] = tool;
  return copyTool(tool) as ToolRecord;
}

// Validates an explicit grant record. Returns error strings.
export function validateGrant(grant: unknown): string[] {
  const errors: string[] = [];
  if (!grant || typeof grant !== "object") {
    return ["Grant must be an object { grantedBy, grantedAt, scope }."];
  }
  const g = grant as {
    grantedBy?: unknown;
    grantedAt?: unknown;
    scope?: unknown;
  };
  if (!isNonEmptyString(g.grantedBy)) {
    errors.push(
      "grantedBy is required and must be a non-empty string (who granted it).",
    );
  }
  if (!isNonEmptyString(g.grantedAt)) {
    errors.push(
      "grantedAt is required and must be a non-empty ISO timestamp string.",
    );
  } else if (isNaN(Date.parse(g.grantedAt))) {
    errors.push("grantedAt must be a valid ISO timestamp string.");
  }
  if (!isNonEmptyString(g.scope)) {
    errors.push(
      "scope is required and must be a non-empty string (what the grant covers).",
    );
  }
  const secretField = findSecretField(grant, [
    ["grantedBy", g.grantedBy],
    ["scope", g.scope],
  ]);
  if (secretField) {
    errors.push(
      "Grant field " +
        secretField +
        " looks like a secret or credential and must not be stored.",
    );
  }
  return errors;
}

// Enables a tool under an explicit grant record. Financial classes
// keep execution availability UNAVAILABLE even when granted:
// granting a financial tool records that it may be *considered*,
// never that it may execute — no execution path exists in this
// build. Returns the updated tool copy; throws on invalid input.
export function grantTool(toolId: string, grant: ToolGrant): ToolRecord {
  if (typeof toolId !== "string" || !tools[toolId]) {
    throw new Error(
      "grantTool: no tool with id " + String(toolId) + " is registered.",
    );
  }
  const errors = validateGrant(grant);
  if (errors.length) {
    throw new Error("Invalid grant: " + errors.join(" "));
  }
  const tool = tools[toolId];
  tool.enabled = true;
  tool.grant = {
    grantedBy: grant.grantedBy.trim(),
    grantedAt: grant.grantedAt.trim(),
    scope: grant.scope.trim(),
  };
  // Financial execution stays UNAVAILABLE even after a grant.
  tool.availability = isFinancialClass(tool.classId) ? "UNAVAILABLE" : "AVAILABLE";
  return copyTool(tool) as ToolRecord;
}

// Revokes a grant: disabled and unavailable again. Returns the
// updated tool copy, or null when the id is unknown.
export function revokeTool(toolId: string): ToolRecord | null {
  if (typeof toolId !== "string" || !tools[toolId]) return null;
  const tool = tools[toolId];
  tool.enabled = false;
  tool.availability = "UNAVAILABLE";
  tool.grant = null;
  return copyTool(tool);
}

export function getTool(toolId: string): ToolRecord | null {
  if (typeof toolId !== "string") return null;
  return copyTool(tools[toolId] || null);
}

export function listTools(): ToolRecord[] {
  return Object.keys(tools)
    .sort()
    .map(function (id) {
      return copyTool(tools[id]) as ToolRecord;
    });
}

export function listToolsByClass(classId: string): ToolRecord[] {
  if (!isKnownClass(classId)) return [];
  return listTools().filter(function (tool) {
    return tool.classId === classId;
  });
}

export function listClasses(): ToolClass[] {
  return TOOL_CLASSES.map(function (cls) {
    return {
      id: cls.id,
      label: cls.label,
      description: cls.description,
      riskTier: cls.riskTier,
      defaultAvailability: cls.defaultAvailability,
      accessKinds: cls.accessKinds ? cls.accessKinds.slice() : [],
    };
  });
}

// Clears the registry. Intended for tests and for an owner-directed
// reset; it never touches any other module.
//
// KNOWN PARTIAL: js resetRegistry (js/tool-router-assign.js:177)
// cleared tools AND the decision log. This slice has no decision
// log, so this reset clears tools only. Full reset is restored
// when the decide slice lands.
export function resetRegistry(): boolean {
  tools = {};
  return true;
}
