/* MTI6-GTADWIY-COCKPIT — Tool router: scope grants (Tool Router build,
 * Phase 3 — G2 §4.1, SQ-1..SQ-7)
 *
 * A scope is a SEPARATE record (SQ-2(b)): the grant record's scope
 * field IS a scope id, a reference — the grant never carries the
 * scope itself. Scopes are in-memory only (SQ-5(a), module-level
 * store like tools): a reload loses them; a persisted decision
 * naming a scope id that no longer exists is correct history.
 *
 * Five-part match (G2 §4.1): (a) actor, (b) tool set, (c) access
 * kinds, (d) mission/task binding, (e) time bound. The time bound
 * is the scope's in-force window: a scope matches only while its
 * status is 'in-force' (from grantedAt until ended). No
 * time-window-only scopes (SQ-1(b)): a scope is always
 * mission-bound (workers — missionId REQUIRED), principal-bound
 * (a principal's own oversight, no missionId), or star-bound
 * (actor 'star', no missionId) for STAR's READ_ONLY tools.
 *
 * SQ-3(a): a scope naming a financial or media class tool is
 * refused at creation; decide() never consults a scope for a
 * financial/media tool (steps 5–6 return before step 11) —
 * defence in depth, not the primary enforcement.
 *
 * SQ-4(a): a scope ends at mission terminal. decide() re-reads
 * mission state at decision time via loadMissions (DIRECT import
 * — the import graph was checked first: nothing in missions.ts's
 * closure imports the router, so this is cycle-free; the
 * explicit-hook alternative — missions.ts calling
 * endScopeOnMissionTerminal — was NOT needed). A missing mission
 * record is treated as terminal: only terminal records are
 * cap-dropped, so a dropped record stays terminal, and a mission
 * that was never created authorizes nothing (fail-closed).
 * requestTool() (NOT pure decide()) performs the lazy end: it
 * marks the scope ended (endReason 'mission-terminal') and emits
 * SCOPE_ENDED once.
 *
 * SQ-6(a): narrowScope is tighten-only — any attempt to ADD a
 * tool or kind is refused with an error naming the rule (widening
 * = new grant: revoke + re-grant). Narrowing applies to the next
 * decision immediately: decide() re-reads the scope record every
 * time, never caches.
 *
 * SQ-7(b): a separate grant event stream, localStorage key
 * mti6_tool_grants_v1, max 200, newest first. The protection-rule
 * alignment with P3 OQ-P3-2 is an OPEN follow-up owned by the
 * Audit Trail lane — no protection exemption is invented here;
 * the stream caps at 200 with oldest evicted.
 *
 * Import-graph note: the registry imports this module (getScope
 * for the grant scope check, clearScopes/endScopesNamingTool for
 * reset/revoke), and this module imports the registry (getTool for
 * creation validation). That is a registry <-> scope runtime
 * cycle, accepted and call-time-only: neither module calls the
 * other at module-eval time (only inside functions, after both
 * modules have initialized). The same pattern is already tolerated
 * elsewhere in src (WorldGlobe-core <-> WorldGlobe). This module
 * never imports decide.ts (decide imports this module).
 */

import { TOOL_GRANTS_KEY } from "./tool-router-helpers";
import { auditTimestampToMs } from "./audit-trail";
import type { AccessKind } from "./tool-router-vocab";
import {
  actorsEqual,
  canonicalRouterActor,
  isKnownAccessKind,
  isFinancialClass,
  isMediaClass,
  isNonEmptyString,
  isRouterActor,
} from "./tool-router-helpers";
import type { RouterActor } from "./tool-router-helpers";
import { getTool } from "./tool-router-registry";
import { loadMissions, MISSION_TERMINAL_STATES } from "./missions";
import type { ToolScopeSummary } from "./tool-router-decide";

function nowIso(): string {
  return new Date().toISOString();
}

/** Local actor label (mirrors decide.ts's actorLabelFor / the KL's
 *  actorLabel for the router's four kinds). Kept local so this
 *  module imports nothing from decide.ts or knowledge-layer.ts. */
function scopeActorLabel(actor: RouterActor): string {
  if (actor.kind === "owner") return "owner";
  if (actor.kind === "star") return "star";
  if (actor.kind === "principal") return actor.principalId;
  return `worker ${actor.workerId} of ${actor.parentPrincipalId}`;
}

export type ScopeStatus = "proposed" | "in-force" | "ended";
export type ScopeEndReason = "mission-terminal" | "tool-revoked" | "revoked";
export type ScopeProposedBy = "star" | "assignment" | "owner";

/** A scope record (SQ-2(b)): the grant's scope field names this
 *  record's id. grantedAt/grantedBy are set when the scope becomes
 *  in-force (createScope sets them immediately; proposeScope leaves
 *  them unset until confirmScope). */
export interface ToolScope {
  id: string;
  actor: RouterActor;
  toolIds: string[];
  accessKinds: AccessKind[];
  missionId?: string;
  grantedAt?: string;
  grantedBy?: "owner";
  proposedBy?: ScopeProposedBy;
  status: ScopeStatus;
  endedAt?: string;
  endReason?: ScopeEndReason;
}

export interface ScopeInput {
  id: string;
  actor: RouterActor;
  toolIds: string[];
  accessKinds: AccessKind[];
  missionId?: string;
  grantedBy: string;
  proposedBy?: ScopeProposedBy;
}

export type ScopeProposalInput = Omit<ScopeInput, "grantedBy"> & {
  proposedBy: ScopeProposedBy;
};

export interface NarrowScopeChanges {
  removeToolIds?: string[];
  removeKinds?: AccessKind[];
  /** Widening is refused (SQ-6(a)): these fields exist only so an
   *  attempt to add can be named and refused, never applied. */
  addToolIds?: string[];
  addKinds?: AccessKind[];
}

/** The scope-step answer for one use (G2 §4.1). scopeMatch is
 *  computed relative to the REQUESTING actor: 'no-scope' means
 *  this actor holds no in-force scope at all; 'out-of-scope'
 *  means the actor holds at least one in-force scope but none
 *  covers this use (wrong tool / kinds / mission / terminal).
 *  The terminal case names the scope that would have covered the
 *  use — the decision's `scope` field carries it, so requestTool()
 *  can perform the lazy end. */
export type ScopeMatchResult =
  | { match: "in-scope"; scope: ToolScope }
  | { match: "out-of-scope"; scope: ToolScope | null; terminal: boolean }
  | { match: "no-scope"; scope: null };

// ---- In-memory scope store (SQ-5(a)) --------------------------------------
let scopes: Record<string, ToolScope> = {};

function copyScope(scope: ToolScope): ToolScope {
  return {
    id: scope.id,
    actor: { ...(scope.actor as RouterActor) },
    toolIds: scope.toolIds.slice(),
    accessKinds: scope.accessKinds.slice(),
    ...(scope.missionId ? { missionId: scope.missionId } : {}),
    ...(scope.grantedAt ? { grantedAt: scope.grantedAt } : {}),
    ...(scope.grantedBy ? { grantedBy: scope.grantedBy } : {}),
    ...(scope.proposedBy ? { proposedBy: scope.proposedBy } : {}),
    status: scope.status,
    ...(scope.endedAt ? { endedAt: scope.endedAt } : {}),
    ...(scope.endReason ? { endReason: scope.endReason } : {}),
  };
}

export function getScope(scopeId: string): ToolScope | null {
  if (typeof scopeId !== "string" || !scopes[scopeId]) return null;
  return copyScope(scopes[scopeId]);
}

export function listScopes(): ToolScope[] {
  return Object.values(scopes).map(copyScope);
}

/** Empties the scope store (resetRegistry). A reset is not a
 *  revocation: no grant events are emitted for cleared scopes. */
export function clearScopes(): boolean {
  scopes = {};
  return true;
}

// ---- Grant event stream (SQ-7(b)) -----------------------------------------
export type ToolGrantEventKind =
  | "SCOPE_PROPOSED"
  | "SCOPE_GRANTED"
  | "SCOPE_NARROWED"
  | "SCOPE_REVOKED"
  | "SCOPE_ENDED";

export interface ToolGrantEvent {
  /** F3 Part 1 — canonical audit timestamp: ms since epoch. */
  at: number;
  kind: ToolGrantEventKind;
  scopeId: string;
  actor: RouterActor;
  toolIds: string[];
  accessKinds: AccessKind[];
  missionId?: string;
  grantedBy?: string;
  proposedBy?: ScopeProposedBy;
  reason: string;
}

/** Same cap as the decision log (SQ-7(b)): 200, oldest evicted —
 *  except the grant-evidence kinds (F3 Part 1), which are never
 *  evicted (see capGrantEvents). */
export const GRANT_STREAM_MAX = 200;

/** Grant-event kinds that ARE approval evidence (F3 Part 1):
 *  the grant, its narrowing, and its revocation are the full
 *  story of a granted scope. SCOPE_PROPOSED (a proposal, not
 *  a grant) and SCOPE_ENDED (derivable from mission state)
 *  rotate under the cap. */
export const GRANT_EVIDENCE_KINDS: readonly ToolGrantEventKind[] = [
  "SCOPE_GRANTED",
  "SCOPE_NARROWED",
  "SCOPE_REVOKED",
];

const GRANT_EVENT_KINDS: readonly string[] = [
  "SCOPE_PROPOSED",
  "SCOPE_GRANTED",
  "SCOPE_NARROWED",
  "SCOPE_REVOKED",
  "SCOPE_ENDED",
];

function isStoredGrantEvent(raw: unknown): raw is ToolGrantEvent {
  if (!raw || typeof raw !== "object") return false;
  const e = raw as ToolGrantEvent;
  return (
    !Number.isNaN(auditTimestampToMs(e.at)) &&
    typeof e.kind === "string" &&
    GRANT_EVENT_KINDS.includes(e.kind) &&
    typeof e.scopeId === "string" &&
    typeof e.actor === "object" &&
    e.actor !== null &&
    Array.isArray(e.toolIds) &&
    Array.isArray(e.accessKinds) &&
    typeof e.reason === "string"
  );
}

/** Read the persisted grant event stream (newest first, cap 200).
 *  Mirror of loadToolDecisions: a corrupt or absent key reads as
 *  an empty stream, never a throw. F3 Part 1: `at` is ms since
 *  epoch (legacy ISO strings normalize on load); the cap
 *  protects grant-evidence kinds (see capGrantEvents) instead
 *  of a plain newest-200 slice. */
export function loadToolGrantEvents(): ToolGrantEvent[] {
  try {
    if (typeof localStorage === "undefined") return [];
    const raw = localStorage.getItem(TOOL_GRANTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return capGrantEvents(
      parsed
        .filter(isStoredGrantEvent)
        .map((e) => ({ ...e, at: auditTimestampToMs(e.at) })),
    );
  } catch {
    return [];
  }
}

/** Enforce the grant-stream cap (F3 Part 1, mirror of
 *  capAuditEvents): grant-evidence kinds (GRANTED, NARROWED,
 *  REVOKED — the full story of a granted scope) are never
 *  evicted; PROPOSED and ENDED rotate newest-first under
 *  GRANT_STREAM_MAX. Stored order is newest first. */
export function capGrantEvents(entries: ToolGrantEvent[]): ToolGrantEvent[] {
  const protectedEvents = entries.filter((e) => GRANT_EVIDENCE_KINDS.includes(e.kind));
  const others = entries.filter((e) => !GRANT_EVIDENCE_KINDS.includes(e.kind));
  const keptOthers = others.slice(0, GRANT_STREAM_MAX);
  const kept = new Set([...protectedEvents, ...keptOthers]);
  return entries.filter((e) => kept.has(e));
}

function saveGrantEvents(entries: ToolGrantEvent[]): void {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(TOOL_GRANTS_KEY, JSON.stringify(entries));
    }
  } catch {
    /* storage unavailable — the event is lost, never the scope */
  }
}

function copyGrantEvent(event: ToolGrantEvent): ToolGrantEvent {
  return {
    at: event.at,
    kind: event.kind,
    scopeId: event.scopeId,
    actor: { ...(event.actor as RouterActor) },
    toolIds: event.toolIds.slice(),
    accessKinds: event.accessKinds.slice(),
    ...(event.missionId ? { missionId: event.missionId } : {}),
    ...(event.grantedBy ? { grantedBy: event.grantedBy } : {}),
    ...(event.proposedBy ? { proposedBy: event.proposedBy } : {}),
    reason: event.reason,
  };
}

function appendGrantEvent(
  kind: ToolGrantEventKind,
  scope: ToolScope,
  reason: string,
): void {
  const event: ToolGrantEvent = {
    at: Date.now(),
    kind,
    scopeId: scope.id,
    actor: { ...(scope.actor as RouterActor) },
    toolIds: scope.toolIds.slice(),
    accessKinds: scope.accessKinds.slice(),
    ...(scope.missionId ? { missionId: scope.missionId } : {}),
    ...(scope.grantedBy ? { grantedBy: scope.grantedBy } : {}),
    ...(scope.proposedBy ? { proposedBy: scope.proposedBy } : {}),
    reason,
  };
  const entries = loadToolGrantEvents();
  entries.unshift(event);
  saveGrantEvents(capGrantEvents(entries));
}

export function getGrantEvents(): ToolGrantEvent[] {
  return loadToolGrantEvents().map(copyGrantEvent);
}

/** F3 Part 1 — append-only: the production clear is REFUSED.
 *  The grant event stream is approval evidence (grants,
 *  narrowings, revocations); silently erasing it would destroy
 *  the record of what the owner granted. Use
 *  clearGrantEventsForTests() (TEST-ONLY) when a harness needs
 *  a clean stream. Returns false: nothing was cleared. */
export function clearGrantEvents(): boolean {
  if (typeof console !== "undefined" && typeof console.warn === "function") {
    console.warn(
      "[tool-router] clearGrantEvents refused: grant history is append-only (F3). Use clearGrantEventsForTests in a test harness.",
    );
  }
  return false;
}

/** TEST-ONLY: actually remove the persisted grant event
 *  stream. Never call from production code — it erases audit
 *  history. Kept so the test harness can reset between runs. */
export function clearGrantEventsForTests(): boolean {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(TOOL_GRANTS_KEY);
    }
  } catch {
    /* storage unavailable — nothing to clear */
  }
  return true;
}

// ---- Validation ------------------------------------------------------------
// Shared shape checks for createScope / proposeScope. The grantedBy
// check lives in createScope (proposals carry proposedBy instead).
function validateScopeInput(input: unknown): string[] {
  const errors: string[] = [];
  if (!input || typeof input !== "object") {
    return ["Scope must be an object { id, actor, toolIds, accessKinds }."];
  }
  const s = input as {
    id?: unknown;
    actor?: unknown;
    toolIds?: unknown;
    accessKinds?: unknown;
    missionId?: unknown;
    proposedBy?: unknown;
  };
  if (!isNonEmptyString(s.id)) {
    errors.push("id is required and must be a non-empty string (the scope id a grant references).");
  }
  if (!isRouterActor(s.actor)) {
    errors.push(
      "actor must be a router actor (star, a canonical principal, a worker with a canonical parent, or owner).",
    );
  }
  // Tool set: non-empty, every id registered (fail-closed), and
  // none financial or media (SQ-3(a)).
  if (!Array.isArray(s.toolIds) || s.toolIds.length === 0) {
    errors.push("toolIds is required and must be a non-empty array of tool ids.");
  } else {
    const namedKinds: AccessKind[] = [];
    for (const id of s.toolIds) {
      if (!isNonEmptyString(id)) {
        errors.push("toolIds must contain only non-empty strings.");
        continue;
      }
      const tool = getTool(id);
      if (!tool) {
        errors.push("toolIds names unknown tool " + id + " — a scope cannot cover an unregistered tool.");
        continue;
      }
      if (isFinancialClass(tool.classId)) {
        errors.push(
          "toolIds names financial tool " + id + " — a scope never covers a financial tool (SQ-3(a)).",
        );
      }
      if (isMediaClass(tool.classId)) {
        errors.push(
          "toolIds names media tool " + id + " — a scope never covers a media tool (SQ-3(a)).",
        );
      }
      for (const k of tool.accessKinds) {
        if (namedKinds.indexOf(k) === -1) namedKinds.push(k);
      }
    }
    // Access kinds: non-empty, known, and a subset of the union
    // of the named tools' kinds — a scope cannot grant kinds the
    // tools do not have.
    if (!Array.isArray(s.accessKinds) || s.accessKinds.length === 0) {
      errors.push("accessKinds is required and must be a non-empty array of access kinds.");
    } else {
      for (const k of s.accessKinds) {
        if (!isKnownAccessKind(k)) {
          errors.push("accessKinds names unknown access kind " + String(k) + ".");
        } else if (namedKinds.length && namedKinds.indexOf(k as AccessKind) === -1) {
          errors.push(
            "accessKinds names kind " +
              k +
              ", which none of the named tools has — a scope cannot grant kinds its tools do not have.",
          );
        }
      }
    }
  }
  // Mission binding (SQ-1(b)): mission-bound for workers
  // (missionId REQUIRED when the actor is a worker); principal-
  // bound for principals' own oversight; star-bound scopes allowed
  // (actor 'star', no missionId). No time-window-only scopes: the
  // scope is always actor-bound, never just a time window. The
  // mission need not exist yet at creation — it may start later;
  // the terminal check at decision time treats a missing mission
  // record as terminal (fail-closed).
  if (s.actor && typeof s.actor === "object" && (s.actor as RouterActor).kind === "worker") {
    if (!isNonEmptyString(s.missionId)) {
      errors.push(
        "missionId is required when the scope actor is a worker — worker scopes are mission-bound (SQ-1(b)).",
      );
    }
  } else if (s.missionId !== undefined && s.missionId !== null && !isNonEmptyString(s.missionId)) {
    errors.push("missionId must be a non-empty string when present.");
  }
  if (
    s.proposedBy !== undefined &&
    s.proposedBy !== null &&
    s.proposedBy !== "star" &&
    s.proposedBy !== "assignment" &&
    s.proposedBy !== "owner"
  ) {
    errors.push("proposedBy must be one of: star, assignment, owner.");
  }
  return errors;
}

// ---- Creation / proposal / confirmation ------------------------------------
// Creates an in-force scope. Owner only: grantedBy must be 'owner'
// (mirrors grantTool — STAR may propose, never grant).
export function createScope(input: ScopeInput): ToolScope {
  if (input?.actor) input = { ...input, actor: canonicalRouterActor(input.actor) }; // DAN → MANASSEH
  const errors = validateScopeInput(input);
  if (input && typeof input === "object" && (input as ScopeInput).grantedBy !== "owner") {
    errors.push(
      "grantedBy must be 'owner' — only the owner may create a scope. STAR may propose a scope (proposeScope), never grant one.",
    );
  }
  if (isNonEmptyString((input as ScopeInput | null)?.id) && scopes[(input as ScopeInput).id]) {
    errors.push("A scope with id " + (input as ScopeInput).id + " already exists — scope ids are unique.");
  }
  if (errors.length) {
    throw new Error("Invalid scope: " + errors.join(" "));
  }
  const scope: ToolScope = {
    id: (input as ScopeInput).id.trim(),
    actor: { ...((input as ScopeInput).actor as RouterActor) },
    toolIds: (input as ScopeInput).toolIds.slice(),
    accessKinds: (input as ScopeInput).accessKinds.slice(),
    ...((input as ScopeInput).missionId
      ? { missionId: (input as ScopeInput).missionId as string }
      : {}),
    grantedAt: nowIso(),
    grantedBy: "owner",
    ...((input as ScopeInput).proposedBy
      ? { proposedBy: (input as ScopeInput).proposedBy as ScopeProposedBy }
      : {}),
    status: "in-force",
  };
  scopes[scope.id] = scope;
  appendGrantEvent(
    "SCOPE_GRANTED",
    scope,
    "Scope " +
      scope.id +
      " granted by owner for " +
      scopeActorLabel(scope.actor) +
      " (tools: " +
      scope.toolIds.join(", ") +
      ").",
  );
  return copyScope(scope);
}

// Proposes a scope (STAR or the assignment flow). Status
// 'proposed', proposedBy recorded; it grants nothing until the
// owner confirms it (confirmScope).
export function proposeScope(input: ScopeProposalInput): ToolScope {
  if (input?.actor) input = { ...input, actor: canonicalRouterActor(input.actor) }; // DAN → MANASSEH
  const errors = validateScopeInput(input);
  if (!isNonEmptyString((input as ScopeProposalInput | null)?.proposedBy)) {
    errors.push("proposedBy is required for a proposed scope (star, assignment, or owner).");
  }
  if (isNonEmptyString((input as ScopeProposalInput | null)?.id) && scopes[(input as ScopeProposalInput).id]) {
    errors.push("A scope with id " + (input as ScopeProposalInput).id + " already exists — scope ids are unique.");
  }
  if (errors.length) {
    throw new Error("Invalid scope proposal: " + errors.join(" "));
  }
  const scope: ToolScope = {
    id: (input as ScopeProposalInput).id.trim(),
    actor: { ...((input as ScopeProposalInput).actor as RouterActor) },
    toolIds: (input as ScopeProposalInput).toolIds.slice(),
    accessKinds: (input as ScopeProposalInput).accessKinds.slice(),
    ...((input as ScopeProposalInput).missionId
      ? { missionId: (input as ScopeProposalInput).missionId as string }
      : {}),
    proposedBy: (input as ScopeProposalInput).proposedBy,
    status: "proposed",
  };
  scopes[scope.id] = scope;
  appendGrantEvent(
    "SCOPE_PROPOSED",
    scope,
    "Scope " +
      scope.id +
      " proposed by " +
      scope.proposedBy +
      " for " +
      scopeActorLabel(scope.actor) +
      " (tools: " +
      scope.toolIds.join(", ") +
      ").",
  );
  return copyScope(scope);
}

// Confirms a proposed scope. Owner only: grantedBy must be
// 'owner'. proposed -> in-force; grantedBy 'owner' is written.
export function confirmScope(scopeId: string, grantedBy: string): ToolScope {
  if (typeof scopeId !== "string" || !scopes[scopeId]) {
    throw new Error("confirmScope: no scope with id " + String(scopeId) + " exists.");
  }
  if (grantedBy !== "owner") {
    throw new Error("confirmScope: grantedBy must be 'owner' — only the owner may confirm a scope.");
  }
  const scope = scopes[scopeId];
  if (scope.status !== "proposed") {
    throw new Error(
      "confirmScope: scope " + scopeId + " is " + scope.status + " — only a proposed scope can be confirmed.",
    );
  }
  scope.status = "in-force";
  scope.grantedAt = nowIso();
  scope.grantedBy = "owner";
  appendGrantEvent(
    "SCOPE_GRANTED",
    scope,
    "Scope " +
      scope.id +
      " confirmed by owner (proposed by " +
      (scope.proposedBy ?? "owner") +
      ") for " +
      scopeActorLabel(scope.actor) +
      ".",
  );
  return copyScope(scope);
}

// ---- Narrowing (SQ-6(a): tighten-only) -------------------------------------
export function narrowScope(
  scopeId: string,
  changes: NarrowScopeChanges,
  opts: { proposedBy?: ScopeProposedBy } = {},
): ToolScope {
  if (typeof scopeId !== "string" || !scopes[scopeId]) {
    throw new Error("narrowScope: no scope with id " + String(scopeId) + " exists.");
  }
  const scope = scopes[scopeId];
  if (scope.status !== "in-force") {
    throw new Error(
      "narrowScope: scope " + scopeId + " is " + scope.status + " — only an in-force scope can be narrowed.",
    );
  }
  if (opts.proposedBy !== undefined && opts.proposedBy !== null &&
      opts.proposedBy !== "star" && opts.proposedBy !== "assignment" && opts.proposedBy !== "owner") {
    throw new Error("narrowScope: proposedBy must be one of: star, assignment, owner.");
  }
  // Widening is refused, with the rule named (SQ-6(a)): widening
  // = new grant (revoke + re-grant). The add fields exist only so
  // an attempt can be refused explicitly.
  if ((changes.addToolIds && changes.addToolIds.length) || (changes.addKinds && changes.addKinds.length)) {
    throw new Error(
      "narrowScope is tighten-only: widening a scope (adding a tool or kind) is refused — widening = new grant (revoke + re-grant).",
    );
  }
  const removeToolIds = Array.isArray(changes.removeToolIds) ? changes.removeToolIds : [];
  const removeKinds = Array.isArray(changes.removeKinds) ? changes.removeKinds : [];
  if (!removeToolIds.length && !removeKinds.length) {
    throw new Error("narrowScope requires at least one removal (removeToolIds and/or removeKinds).");
  }
  for (const k of removeKinds) {
    if (!isKnownAccessKind(k)) {
      throw new Error("narrowScope: unknown access kind " + String(k) + ".");
    }
  }
  const nextToolIds = scope.toolIds.filter(function (id) {
    return removeToolIds.indexOf(id) === -1;
  });
  const nextKinds = scope.accessKinds.filter(function (k) {
    return removeKinds.indexOf(k) === -1;
  });
  if (!nextToolIds.length) {
    throw new Error("narrowScope refused: removing these tools would leave scope " + scopeId + " with no tools.");
  }
  if (!nextKinds.length) {
    throw new Error("narrowScope refused: removing these kinds would leave scope " + scopeId + " with no access kinds.");
  }
  const removedTools = scope.toolIds.filter(function (id) {
    return removeToolIds.indexOf(id) !== -1;
  });
  const removedKinds = scope.accessKinds.filter(function (k) {
    return removeKinds.indexOf(k) !== -1;
  });
  scope.toolIds = nextToolIds;
  scope.accessKinds = nextKinds;
  if (opts.proposedBy) scope.proposedBy = opts.proposedBy;
  appendGrantEvent(
    "SCOPE_NARROWED",
    scope,
    "Scope " +
      scope.id +
      " narrowed" +
      (opts.proposedBy ? " (proposed by " + opts.proposedBy + ")" : "") +
      ": removed tools [" +
      removedTools.join(", ") +
      "], kinds [" +
      removedKinds.join(", ") +
      "].",
  );
  return copyScope(scope);
}

// ---- Ending ----------------------------------------------------------------
// Shared end transition: only an in-force (or, for revoke, a
// proposed) scope transitions, so the event is emitted exactly
// once — a second end call is a no-op returning the scope as-is.
function endScopeRecord(
  scope: ToolScope,
  endReason: ScopeEndReason,
  eventKind: ToolGrantEventKind,
  reason: string,
): ToolScope {
  if (scope.status === "ended") return copyScope(scope);
  scope.status = "ended";
  scope.endedAt = nowIso();
  scope.endReason = endReason;
  appendGrantEvent(eventKind, scope, reason);
  return copyScope(scope);
}

/** Revokes a scope (owner action). Ends a proposed or in-force
 *  scope, endReason 'revoked', SCOPE_REVOKED emitted once. */
export function revokeScope(scopeId: string, reason?: string): ToolScope {
  if (typeof scopeId !== "string" || !scopes[scopeId]) {
    throw new Error("revokeScope: no scope with id " + String(scopeId) + " exists.");
  }
  const scope = scopes[scopeId];
  if (scope.status === "ended") return copyScope(scope);
  return endScopeRecord(
    scope,
    "revoked",
    "SCOPE_REVOKED",
    reason ??
      "Scope " + scope.id + " revoked by owner for " + scopeActorLabel(scope.actor) + ".",
  );
}

/** The lazy end (SQ-4(a)): called by requestTool() — NOT by pure
 *  decide() — when a decision names a scope whose bound mission is
 *  terminal. Ends an in-force scope with endReason
 *  'mission-terminal' and emits SCOPE_ENDED exactly once. */
export function endScopeOnMissionTerminal(scopeId: string): ToolScope | null {
  if (typeof scopeId !== "string" || !scopes[scopeId]) return null;
  const scope = scopes[scopeId];
  if (scope.status !== "in-force") return copyScope(scope);
  return endScopeRecord(
    scope,
    "mission-terminal",
    "SCOPE_ENDED",
    "Scope " +
      scope.id +
      " ended: bound mission " +
      (scope.missionId ?? "(none)") +
      " reached a terminal state.",
  );
}

/** Ends every in-force scope naming the tool (revokeTool).
 *  endReason 'tool-revoked', SCOPE_REVOKED emitted per scope. */
export function endScopesNamingTool(toolId: string): ToolScope[] {
  const ended: ToolScope[] = [];
  for (const scope of Object.values(scopes)) {
    if (scope.status === "in-force" && scope.toolIds.indexOf(toolId) !== -1) {
      ended.push(
        endScopeRecord(
          scope,
          "tool-revoked",
          "SCOPE_REVOKED",
          "Scope " +
            scope.id +
            " ended: tool " +
            toolId +
            " was revoked.",
        ),
      );
    }
  }
  return ended;
}

// ---- Matching (G2 §4.1 five-part match) -------------------------------------
function isMissionTerminal(missionId: string): boolean {
  const missions = loadMissions();
  const found = missions.find(function (m) {
    return m.id === missionId;
  });
  // Missing = terminal: only terminal records are cap-dropped, so
  // a dropped record stays terminal — and a mission that was never
  // created authorizes nothing (fail-closed).
  if (!found) return true;
  return (MISSION_TERMINAL_STATES as readonly string[]).includes(found.state);
}

/** The scope step for one use: consults ALL in-force scopes for
 *  the requesting actor (decide() re-reads the store every time,
 *  never caches). A live match wins over a terminal one: the first
 *  pass looks for a scope matching all five parts with a live
 *  mission (or no mission binding); only when no live scope covers
 *  the use does a scope matching on all parts except a terminal
 *  mission answer 'out-of-scope' with terminal: true — and that
 *  scope is named, so requestTool() can perform the lazy end. */
export function matchScopeForUse(
  actor: RouterActor,
  toolId: string,
  requestedKinds: AccessKind[],
  missionId: string | null,
): ScopeMatchResult {
  const mine = Object.values(scopes).filter(function (s) {
    return s.status === "in-force" && actorsEqual(s.actor, actor);
  });
  if (!mine.length) return { match: "no-scope", scope: null };

  function coversToolAndKinds(s: ToolScope): boolean {
    if (s.toolIds.indexOf(toolId) === -1) return false;
    for (const k of requestedKinds) {
      if (s.accessKinds.indexOf(k) === -1) return false;
    }
    return true;
  }

  // Pass 1: a live match.
  for (const s of mine) {
    if (!coversToolAndKinds(s)) continue;
    if (s.missionId !== undefined) {
      if (missionId === null || missionId !== s.missionId) continue;
      if (isMissionTerminal(s.missionId)) continue;
    }
    return { match: "in-scope", scope: copyScope(s) };
  }
  // Pass 2: matched on actor + tool + kinds + mission id, but the
  // bound mission is terminal — name that scope.
  for (const s of mine) {
    if (!coversToolAndKinds(s)) continue;
    if (s.missionId !== undefined && missionId !== null && missionId === s.missionId) {
      if (isMissionTerminal(s.missionId)) {
        return { match: "out-of-scope", scope: copyScope(s), terminal: true };
      }
    }
  }
  return { match: "out-of-scope", scope: null, terminal: false };
}

/** The decision's scope summary for a scope (G2 §4.4): grantId IS
 *  the scope id. Only in-force (or just-ended terminal) scopes are
 *  ever named on a decision, so grantedAt is always present there. */
export function scopeSummaryFor(scope: ToolScope): ToolScopeSummary {
  return {
    grantId: scope.id,
    ...(scope.missionId ? { missionId: scope.missionId } : {}),
    grantedAt: scope.grantedAt ?? "",
    toolIds: scope.toolIds.slice(),
    accessKinds: scope.accessKinds.slice(),
  };
}
