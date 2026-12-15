/* MTI6-GTADWIY-COCKPIT — Tool router helpers (WF-1C Cut 1)
 *
 * Registry-slice mirror of js/tool-router-helpers.js (228 lines),
 * minus the decide-slice parts, which are deferred with the decide
 * slice and are NOT carried here: WRITE_RE, SEND_MONEY_RE,
 * normalizeIntent (they normalise requestTool intents), and the
 * decision-log state (NS.decisionLog). The in-memory tools store
 * lives in ./tool-router-registry.ts, not here — this file holds
 * pure helpers only.
 *
 * Single authorities, imported never re-implemented:
 *   - SECRET_PATTERN / findSecretField come from
 *     ./secret-pattern.ts (re-exported below so the js call shape
 *     `helpers.findSecretField` keeps working; the implementation
 *     lives in secret-pattern.ts alone).
 *   - PERMISSIONS / isKnownPermission come from ./permissions.ts.
 *     In js, permissionForTier read NS.permissions(), a keyed
 *     object (perms.READ_ONLY, ...). In src PERMISSIONS is a
 *     readonly array, not a keyed object, so the tier -> permission
 *     mapping is derived from the canonical list instead of read
 *     off an object property: the four tiers whose names are
 *     themselves permissions map to themselves, anything else maps
 *     to UNAVAILABLE. Behaviour is identical to js.
 */

import { PERMISSIONS, isKnownPermission } from "./permissions";
import type { Permission } from "./permissions";
import { isCanonicalPrincipalId } from "./tribe-registry";
import { resolvePrincipalAlias, samePrincipalId } from "./principal-aliases";
import {
  ACCESS_KINDS,
  CLASS_ACCESS_KINDS,
  FINANCIAL_CLASSES,
  MEDIA_CLASSES,
  TOOL_CLASSES,
} from "./tool-router-vocab";
import type { AccessKind, ToolClass } from "./tool-router-vocab";
import type { ToolRecord } from "./tool-router-registry";

// ---- Tool Router event-stream keys (Tool Router build, Phase 2) --------
// The decision log (RQ4(a)) and grant-event stream (SQ-7) keys live
// here — not in the decide/scope modules — so resetRegistry can
// clear both streams without importing those modules (which import
// the registry; an import back would be a cycle). One constant,
// one spelling, everywhere.
export const TOOL_DECISIONS_KEY = "mti6_tool_decisions_v1";
export const TOOL_GRANTS_KEY = "mti6_tool_grants_v1";

// ---- Router actors (shared by decide + scope) ---------------------------
// The router's actor: the KL's KnowledgeActor plus 'owner' — and
// MINUS 'angel'. There is no Angel actor kind in the router (RQ5
// open): an Angel actor value passed to decide() is DENIED
// unknown-actor at step 2, a closed-by-omission state, not a ruled
// denial. The owner is a router actor even though the owner is not
// a KL actor: owner requests are decided (and logged) the same way,
// and the owner is never denied by the actor check. This lives here
// (not in decide.ts) so the scope module can validate actors
// without importing decide.ts — decide imports the scope module,
// so the reverse import would be a cycle.
export type RouterActor =
  | { kind: "star" }
  | { kind: "principal"; principalId: string }
  | { kind: "worker"; workerId: string; parentPrincipalId: string }
  | { kind: "owner" };

/** Is this runtime value a router actor? 'angel' (and anything
 *  else) is not — an Angel actor is DENIED unknown-actor at step 2
 *  (RQ5 open; no Angel kind in the router). */
export function isRouterActor(value: unknown): value is RouterActor {
  if (!value || typeof value !== "object") return false;
  const a = value as RouterActor;
  if (a.kind === "star") return true;
  if (a.kind === "owner") return true;
  if (a.kind === "principal") {
    return typeof a.principalId === "string" && isCanonicalPrincipalId(a.principalId);
  }
  if (a.kind === "worker") {
    return (
      typeof a.workerId === "string" &&
      a.workerId.trim() !== "" &&
      typeof a.parentPrincipalId === "string" &&
      isCanonicalPrincipalId(a.parentPrincipalId)
    );
  }
  return false;
}

/** Do two router actors name the same actor? Value equality on
 *  the identifying fields (kind + principal/worker ids) — the
 *  five-part scope match (G2 §4.1 part (a)) compares actors this
 *  way, never by reference. */
/** Resolve legacy principal aliases (DAN → MANASSEH, owner
 *  ruling 2026-12-14) in a router actor before recording. */
export function canonicalRouterActor(actor: RouterActor): RouterActor {
  if (actor.kind === "principal") return { ...actor, principalId: resolvePrincipalAlias(actor.principalId) };
  if (actor.kind === "worker") return { ...actor, parentPrincipalId: resolvePrincipalAlias(actor.parentPrincipalId) };
  return actor;
}

export function actorsEqual(a: RouterActor, b: RouterActor): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === "star" || a.kind === "owner") return true;
  if (a.kind === "principal" && b.kind === "principal") {
    return samePrincipalId(a.principalId, b.principalId);
  }
  if (a.kind === "worker" && b.kind === "worker") {
    return a.workerId === b.workerId && samePrincipalId(a.parentPrincipalId, b.parentPrincipalId);
  }
  return false;
}

// findSecretField's canonical home is ./secret-pattern.ts; this
// re-export preserves the js shape where the registry called
// NS.findSecretField from the helpers file. No second implementation.
export { findSecretField } from "./secret-pattern";

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function isStringArray(value: unknown): value is string[] {
  if (!Array.isArray(value)) return false;
  for (let i = 0; i < value.length; i++) {
    if (typeof value[i] !== "string") return false;
  }
  return true;
}

export function classById(classId: string): ToolClass | null {
  for (let i = 0; i < TOOL_CLASSES.length; i++) {
    if (TOOL_CLASSES[i].id === classId) return TOOL_CLASSES[i];
  }
  return null;
}

export function isKnownClass(classId: string): boolean {
  return classById(classId) !== null;
}

export function isFinancialClass(classId: string): boolean {
  return (FINANCIAL_CLASSES as readonly string[]).indexOf(classId) !== -1;
}

export function isMediaClass(classId: string): boolean {
  return (MEDIA_CLASSES as readonly string[]).indexOf(classId) !== -1;
}

// ---- Access kinds ---------------------------------------------------------

export function isKnownAccessKind(value: unknown): value is AccessKind {
  return (
    typeof value === "string" &&
    (ACCESS_KINDS as readonly string[]).indexOf(value) !== -1
  );
}

// The class's declared access kinds (a copy; [] for an unknown id).
export function classAccessKinds(classId: string): AccessKind[] {
  const kinds = CLASS_ACCESS_KINDS[classId];
  return kinds ? [...kinds] : [];
}

// A class's accessKinds must be consistent with its riskTier: a
// class claiming FINANCIAL must be TRANSACTIONAL or
// APPROVAL_REQUIRED, and a READ_ONLY class must claim neither
// WRITE nor FINANCIAL (read-only means read-only). Returns an
// array of error strings (empty = valid). Never throws.
export function validateClassAccessKinds(): string[] {
  const errors: string[] = [];
  for (let i = 0; i < TOOL_CLASSES.length; i++) {
    const cls = TOOL_CLASSES[i];
    const kinds = cls.accessKinds;
    if (!Array.isArray(kinds) || kinds.length === 0 || !isStringArray(kinds)) {
      errors.push(
        "Class " + cls.id + " must declare a non-empty accessKinds array of strings.",
      );
      continue;
    }
    for (let j = 0; j < kinds.length; j++) {
      if (!isKnownAccessKind(kinds[j])) {
        errors.push(
          "Class " + cls.id + " declares unknown access kind " + kinds[j] + ".",
        );
      }
    }
    if (
      kinds.indexOf("FINANCIAL") !== -1 &&
      cls.riskTier !== "TRANSACTIONAL" &&
      cls.riskTier !== "APPROVAL_REQUIRED"
    ) {
      errors.push(
        "Class " +
          cls.id +
          " claims FINANCIAL access but has riskTier " +
          cls.riskTier +
          " (FINANCIAL requires TRANSACTIONAL or APPROVAL_REQUIRED).",
      );
    }
    if (
      cls.riskTier === "READ_ONLY" &&
      (kinds.indexOf("WRITE") !== -1 || kinds.indexOf("FINANCIAL") !== -1)
    ) {
      errors.push(
        "Class " +
          cls.id +
          " is READ_ONLY but claims " +
          (kinds.indexOf("WRITE") !== -1 ? "WRITE" : "FINANCIAL") +
          " access.",
      );
    }
  }
  return errors;
}

// Copy an accessKinds array, dropping duplicates, preserving order.
export function dedupeKinds<T extends string>(kinds: readonly T[]): T[] {
  const out: T[] = [];
  for (let i = 0; i < kinds.length; i++) {
    if (out.indexOf(kinds[i]) === -1) out.push(kinds[i]);
  }
  return out;
}

// True when every kind in `subset` is also in `superset`.
export function kindsAreSubset(
  subset: readonly string[],
  superset: readonly string[],
): boolean {
  for (let i = 0; i < subset.length; i++) {
    if (superset.indexOf(subset[i]) === -1) return false;
  }
  return true;
}

export function copyTool(tool: ToolRecord | null | undefined): ToolRecord | null {
  if (!tool) return null;
  return {
    id: tool.id,
    classId: tool.classId,
    name: tool.name,
    description: tool.description,
    capabilities: tool.capabilities.slice(),
    accessKinds: tool.accessKinds
      ? tool.accessKinds.slice()
      : classAccessKinds(tool.classId),
    permissionRequirement: tool.permissionRequirement,
    approvalRequirement: tool.approvalRequirement,
    availability: tool.availability,
    enabled: tool.enabled,
    grant: tool.grant
      ? {
          grantedBy: tool.grant.grantedBy,
          grantedAt: tool.grant.grantedAt,
          scope: tool.grant.scope,
          ...(tool.grant.proposedBy ? { proposedBy: tool.grant.proposedBy } : {}),
        }
      : null,
    owner: tool.owner,
    implementationBinding: tool.implementationBinding,
    tests: tool.tests,
    ...(tool.knowledgeDomain !== undefined
      ? { knowledgeDomain: tool.knowledgeDomain }
      : {}),
  };
}

// Risk tier -> StarCommand permission. READ_ONLY classes use
// READ_ONLY; ASSISTED uses ASSISTED; APPROVAL_REQUIRED uses
// APPROVAL_REQUIRED; TRANSACTIONAL uses TRANSACTIONAL; UNAVAILABLE
// uses UNAVAILABLE.
//
// Derived from the canonical PERMISSIONS list (./permissions.ts)
// rather than read off a keyed object: SELF_MAPPED_TIERS is the
// intersection of the permission vocabulary with the tier names
// that map to themselves. If the vocabulary ever dropped one of
// these names, permissionForTier would stop returning it instead
// of silently returning a permission the authority does not know.
const SELF_MAPPED_TIERS: readonly string[] = (
  PERMISSIONS as readonly string[]
).filter(
  (p) =>
    p === "READ_ONLY" ||
    p === "ASSISTED" ||
    p === "APPROVAL_REQUIRED" ||
    p === "TRANSACTIONAL",
);

export function permissionForTier(riskTier: string): Permission {
  if (
    SELF_MAPPED_TIERS.indexOf(riskTier) !== -1 &&
    isKnownPermission(riskTier)
  ) {
    return riskTier;
  }
  return "UNAVAILABLE";
}
