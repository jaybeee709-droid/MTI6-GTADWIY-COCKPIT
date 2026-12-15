/* MTI6-GTADWIY-COCKPIT — Tool router decisions (Tool Router build, Phase 3)
 *
 * Actor-aware router (G2 §4.3, RQ3 as ruled): decide(actor, toolId,
 * intent, opts?) with the 11-step order — unknown tool → unknown
 * actor → actor ceiling → no laundering → financial → media → not
 * enabled → not available → access-kind mismatch → execution intent
 * → risk tier + scope grant (step 11 consults the scope module:
 * matchScopeForUse, five-part match; scopeMatch 'in-scope' /
 * 'out-of-scope' / 'no-scope', scope naming the scope id).
 * requestTool() performs the lazy end for a terminal-mission scope
 * (SQ-4(a)); pure decide() never mutates.
 *
 * The actor ceiling calls the KL's pure resolution
 * (resolveActorAccess) with Registry rows read fresh at decision
 * time via the KL's row loader (loadRegistryRows) — NEVER
 * checkAccess from the router; the KL gate stays the KL gate's job
 * (G2 §7.4). An optional { rows } override mirrors the KL's
 * checkAccess rows argument, for pure-function testing.
 *
 * RouterActor = KnowledgeActor + { kind: 'owner' }. NO Angel actor
 * kind in the router (RQ5 open — an Angel actor is DENIED
 * unknown-actor; the KL's Angel kind is NOT imported into the
 * router). The owner is unrestricted (never denied by the actor
 * check).
 *
 * Decision log per RQ4(a): localStorage key mti6_tool_decisions_v1,
 * max 200, newest first, same event shape as the other event keys
 * (js/ appendDecision shape + actor / onBehalfOf / deniedBy /
 * decidedBy / scope / scopeMatch). A decision-log entry is NOT an
 * approval record (no protection exemption; oldest evicted at cap).
 *
 * RQ3(i): step 11 returns ALLOWED for riskTier READ_ONLY, and also
 * for a tool whose permissionRequirement is INFORMATIONAL or
 * NAVIGATIONAL (explicitly set), when actor known + enabled +
 * available + kinds match; the reason names the branch.
 *
 * RQ7-b (U-V §4 governing): where a decision reason could be read
 * two ways, the axis is named in full — "permission class ASSISTED
 * (class)" (never bare ASSISTED in an ambiguous context). Applies
 * to the ASSISTED-tier decision reasons.
 *
 * js/ stays frozen, never modified, as the reference implementation.
 */

import type { Permission } from "./permissions";
import { auditTimestampToMs } from "./audit-trail";
import { ACCESS_KINDS } from "./tool-router-vocab";
import type { AccessKind, ToolAvailability } from "./tool-router-vocab";
import {
  TOOL_DECISIONS_KEY,
  classAccessKinds,
  classById,
  isFinancialClass,
  isKnownAccessKind,
  isMediaClass,
  canonicalRouterActor,
  isRouterActor,
} from "./tool-router-helpers";
import { resolvePrincipalAlias } from "./principal-aliases";
import type { RouterActor } from "./tool-router-helpers";
import { getTool } from "./tool-router-registry";
import {
  endScopeOnMissionTerminal,
  matchScopeForUse,
  scopeSummaryFor,
} from "./tool-router-scope";
import {
  actorLabel,
  resolveActorAccess,
} from "./knowledge-layer";
import type { KnowledgeActor } from "./knowledge-layer";
import {
  isCanonicalPrincipalId,
  loadRegistryRows,
} from "./tribe-registry";
import type { KnowledgeAccess, RegistryRowMap } from "./tribe-registry";

export const ROUTER_VERSION = "1.0.0";
export const DECIDED_BY = `star-tool-router@${ROUTER_VERSION}`;

export const DECISIONS = {
  ALLOWED: "ALLOWED",
  REQUIRES_APPROVAL: "REQUIRES_APPROVAL",
  DENIED: "DENIED",
} as const;

export type ToolDecisionValue = (typeof DECISIONS)[keyof typeof DECISIONS];

export const DECISION_LOG_MAX = 200;

// Words that name a write / mutation request. "execute" is
// deliberately NOT in this list: it is too generic (financial
// tools use it for read-only consideration), and financial
// execution is caught by EXECUTION_RE / the FINANCIAL kind instead.
export const WRITE_RE =
  /\b(write|writing|save|saving|update|updating|edit|editing|delete|deleting|create|creating|upload|uploading|store|storing|modify|modifying|deploy|deploying|commit|committing|push|pushing)\b/;
export const SEND_MONEY_RE =
  /\bsend\b[^.]{0,40}\b(bitcoin|btc|eth|sol|crypto|tokens?|coins?|money)\b/;

// Words that name a financial execution (same boundary as
// StarCommand's TRANSACTIONAL_RE, minus the send-money clause:
// naming the action is enough for the router to refuse it on a
// read-only tool). Asking what something is ("what is staking")
// is a question, not an execution request, so a leading question
// phrase with no first-person actor is not treated as execution.
export const EXECUTION_RE =
  /\b(buy|buying|sell|selling|trade|trading|swap|swapping|stake|staking|lend|lending|borrow|borrowing|claim|claiming|withdraw|withdrawing)\b/;
export const QUESTION_RE = /^(what|how|why|when|where|explain|tell me|define)\b/;
export const ACTOR_RE = /\b(i|me|my|mine)\b/;

/** A requestTool intent: a bare string (the historical form), or an
 *  object naming the text/action plus the kinds the request needs
 *  explicitly, plus the per-use fields the actor-aware router
 *  reads: knowledgeDomain (the KL domain for this use — K4/K6
 *  carry no domain on the tool record, so the intent names it)
 *  and missionId (the mission this use is performed for — the
 *  scope step reads it in Phase 3). normalizeIntent ignores both
 *  for kind derivation, exactly as js/ ignores unknown fields. */
export type ToolIntent =
  | string
  | {
      text?: string;
      action?: string;
      accessKinds?: string[] | null;
      accessKind?: string | null;
      knowledgeDomain?: string | null;
      missionId?: string | null;
    };

export interface NormalizedIntent {
  text: string;
  requiredKinds: AccessKind[];
  unknownKinds: string[];
}

/** The router's actor (defined in ./tool-router-helpers, shared
 *  by decide + scope): the KL's KnowledgeActor plus 'owner' —
 *  and MINUS 'angel' (RQ5 open — an Angel actor value is DENIED
 *  unknown-actor at step 2). */
export type { RouterActor };

export type DeniedBy =
  | "unknown-tool"
  | "unknown-actor"
  | "actor-ceiling"
  | "no-laundering"
  | "financial"
  | "media"
  | "not-enabled"
  | "not-available"
  | "access-kind"
  | "execution-intent"
  | "risk-tier";

export type ScopeMatch = "in-scope" | "out-of-scope" | "no-scope";

/** The scope that satisfied (or was consulted for) a decision, in
 *  the decision's own shape (G2 §4.4): grantId is the scope id —
 *  the grant record's scope field IS the scope id (SQ-2(b)). */
export interface ToolScopeSummary {
  grantId: string;
  missionId?: string;
  grantedAt: string;
  toolIds: string[];
  accessKinds: AccessKind[];
}

export interface DecideOptions {
  /** Principal id the use is performed on behalf of (KL D14
   *  no-laundering: both ceilings are checked, stricter wins). */
  onBehalfOf?: string | null;
  /** Registry rows override (mirrors the KL's checkAccess rows
   *  argument): when supplied, the ceiling is resolved over these
   *  rows instead of a fresh localStorage read — for pure-function
   *  testing. When absent, rows are read fresh at decision time,
   *  every time; the router never caches a verdict. */
  rows?: RegistryRowMap | null;
}

/** The decision object: the js/ shape, plus the actor fields
 *  (G2 §4.4). `deniedBy` names the check that denied or required
 *  approval, and is null on ALLOWED. `scope` is the scope that
 *  satisfied the approval (in-scope) or the terminal scope that
 *  would have covered the use (out-of-scope + mission-terminal);
 *  otherwise null. `scopeMatch` is 'no-scope' when the requesting
 *  actor holds no in-force scope at all. A decision is
 *  existence-neutral on denial: it confirms nothing about whether
 *  the tool, the record, or the data exists beyond what the reason
 *  states. */
export interface ToolDecision {
  decision: ToolDecisionValue;
  reason: string;
  permission: Permission;
  approvalRequired: boolean;
  toolId: string | null;
  classId: string | null;
  intent: string;
  riskTier: string | null;
  availability: ToolAvailability;
  accessKinds: AccessKind[];
  requestedAccessKinds: AccessKind[];
  /** F3 Part 1 — canonical audit timestamp: ms since epoch. */
  at: number;
  actor: RouterActor | null;
  onBehalfOf?: string | null;
  deniedBy: DeniedBy | null;
  decidedBy: string;
  scope: ToolScopeSummary | null;
  scopeMatch: ScopeMatch;
}

/** One decision-log entry (RQ4(a)): the js/ appendDecision shape
 *  plus actor / onBehalfOf / deniedBy / decidedBy / scope /
 *  scopeMatch. F3 Part 1: a decision made under a granted scope
 *  (scope !== null) is approval evidence and is protected from
 *  cap eviction (see capDecisionLog); scopeless decisions rotate
 *  under the 200 cap. */
export interface ToolDecisionEntry {
  /** F3 Part 1 — canonical audit timestamp: ms since epoch. */
  at: number;
  toolId: string | null;
  classId: string | null;
  intent: string;
  decision: ToolDecisionValue;
  reason: string;
  permission: Permission;
  approvalRequired: boolean;
  accessKinds: AccessKind[];
  requestedAccessKinds: AccessKind[];
  actor: RouterActor | null;
  onBehalfOf?: string | null;
  deniedBy: DeniedBy | null;
  decidedBy: string;
  scope: ToolScopeSummary | null;
  scopeMatch: ScopeMatch;
}

export function nowIso(): string {
  return new Date().toISOString();
}

// Normalises a requestTool intent into { text, requiredKinds,
// unknownKinds }. Text-derived kinds use the same question guard
// as the execution check: a definition question ("what is
// staking") with no first-person actor names no access kind.
export function normalizeIntent(intent: ToolIntent): NormalizedIntent {
  let text = "";
  let explicitKinds: string[] | null = null;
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
  const required: AccessKind[] = [];
  const unknown: string[] = [];
  if (explicitKinds) {
    for (let i = 0; i < explicitKinds.length; i++) {
      const kind = explicitKinds[i];
      if (typeof kind !== "string" || !isKnownAccessKind(kind)) {
        if (unknown.indexOf(String(kind)) === -1) unknown.push(String(kind));
      } else if (required.indexOf(kind as AccessKind) === -1) {
        required.push(kind as AccessKind);
      }
    }
  }
  if (text) {
    const norm = text.toLowerCase();
    const isQuestion = QUESTION_RE.test(norm);
    const hasActor = ACTOR_RE.test(norm);
    if (!isQuestion || hasActor) {
      if (WRITE_RE.test(norm) && required.indexOf("WRITE") === -1) required.push("WRITE");
      if (
        (EXECUTION_RE.test(norm) || SEND_MONEY_RE.test(norm)) &&
        required.indexOf("FINANCIAL") === -1
      ) {
        required.push("FINANCIAL");
      }
    }
  }
  return { text, requiredKinds: required, unknownKinds: unknown };
}

/** Is this runtime value a router actor? (Defined in
 *  ./tool-router-helpers; re-exported here so existing imports
 *  keep working.) */
export { isRouterActor };

function actorLabelFor(actor: RouterActor): string {
  if (actor.kind === "owner") return "owner";
  return actorLabel(actor as KnowledgeActor);
}

/** The knowledge domain this use is checked against: the intent's
 *  per-use domain first, then the tool record's domain (K1/K2/K3/
 *  K5 carry one; K4/K6 do not — their domain is per-use). Null
 *  when neither names one: for a knowledge-class tool that is a
 *  fail-closed denial (the ceiling cannot verify the domain). */
function domainForUse(
  intent: ToolIntent,
  toolKnowledgeDomain: string | null | undefined,
): string | null {
  if (intent && typeof intent === "object" && typeof intent.knowledgeDomain === "string") {
    return intent.knowledgeDomain;
  }
  if (typeof toolKnowledgeDomain === "string" && toolKnowledgeDomain !== "") {
    return toolKnowledgeDomain;
  }
  return null;
}

function missionIdForUse(intent: ToolIntent): string | null {
  if (intent && typeof intent === "object" && typeof intent.missionId === "string") {
    return intent.missionId;
  }
  return null;
}

// Decides a request without side effects: the decision object only.
// requestTool() wraps this and appends the decision to the audit log.
// The G2 §4.3 order: unknown tool → unknown actor → actor ceiling →
// no laundering → financial → media → not enabled → not available →
// access-kind mismatch → execution intent → risk tier + scope grant.
export function decide(
  actor: RouterActor,
  toolId: string,
  intent: ToolIntent,
  opts: DecideOptions = {},
): ToolDecision {
  // DAN → MANASSEH (owner ruling 2026-12-14): decisions record
  // the canonical principal, never the alias.
  if (actor && typeof actor === "object" && typeof (actor as RouterActor).kind === "string") {
    actor = canonicalRouterActor(actor as RouterActor);
  }
  const normalized = normalizeIntent(intent);
  const intentText = normalized.text;
  const requestedKinds = normalized.requiredKinds;
  const onBehalfOf =
    typeof opts.onBehalfOf === "string" && opts.onBehalfOf !== "" ? resolvePrincipalAlias(opts.onBehalfOf) : null;
  const rows: RegistryRowMap = opts.rows ?? loadRegistryRows();
  // The mission this use is performed for (Phase 3: the scope step
  // matches it against the scope's mission binding).
  const missionId = missionIdForUse(intent);

  // The actor as recorded on the decision, even on denial: the
  // audit names who asked. An unrecognisable actor value is
  // recorded as null (it is not an actor the router can name).
  const recordedActor: RouterActor | null =
    actor && typeof actor === "object" && typeof (actor as RouterActor).kind === "string"
      ? (actor as RouterActor)
      : null;

  const base = (
    decision: ToolDecisionValue,
    reason: string,
    permission: Permission,
    approvalRequired: boolean,
    tool: { id: string; classId: string; availability: ToolAvailability } | null,
    riskTier: string | null,
    toolKinds: AccessKind[],
    deniedBy: DeniedBy | null,
    scope: ToolScopeSummary | null,
    scopeMatch: ScopeMatch,
  ): ToolDecision => ({
    decision,
    reason,
    permission,
    approvalRequired,
    toolId: tool ? tool.id : typeof toolId === "string" ? toolId : null,
    classId: tool ? tool.classId : null,
    intent: intentText,
    riskTier,
    availability: tool ? tool.availability : "UNAVAILABLE",
    accessKinds: toolKinds.slice(),
    requestedAccessKinds: requestedKinds.slice(),
    at: Date.now(),
    actor: recordedActor,
    ...(onBehalfOf ? { onBehalfOf } : {}),
    deniedBy,
    decidedBy: DECIDED_BY,
    scope,
    scopeMatch,
  });

  // 1. Unknown tool → DENIED, UNKNOWN_TOOL.
  const tool = typeof toolId === "string" ? getTool(toolId) : null;
  if (!tool) {
    return base(
      DECISIONS.DENIED,
      "UNKNOWN_TOOL — no tool with id " + String(toolId) + " is registered. Nothing was executed.",
      "UNAVAILABLE",
      false,
      null,
      null,
      [],
      "unknown-tool",
      null,
      "no-scope",
    );
  }
  const cls = classById(tool.classId);
  const riskTier = cls ? cls.riskTier : "UNAVAILABLE";
  const toolKinds = tool.accessKinds ? tool.accessKinds.slice() : classAccessKinds(tool.classId);

  // 2. Unknown actor → DENIED. An actor that is not star / a
  // canonical principal id / a worker with a canonical parent /
  // owner is refused before any domain check. Angels land here:
  // no Angel actor kind exists in the router.
  if (!isRouterActor(actor)) {
    return base(
      DECISIONS.DENIED,
      "Unknown actor — the router cannot identify who is asking, so nothing is decided for them. Nothing was executed.",
      tool.permissionRequirement,
      tool.approvalRequirement,
      tool,
      riskTier,
      toolKinds,
      "unknown-actor",
      null,
      "no-scope",
    );
  }

  // 3. Actor ceiling → DENIED. The actor's Registry ceiling,
  // resolved exactly as the KL resolves it (resolveActorAccess):
  // STAR reads under the default table as actor 'star'; a principal
  // under its own row (missing row = defaults); a worker under its
  // parent principal's row (D15 — the worker ceiling is the parent
  // ceiling, never more); the owner is unrestricted. Two sub-checks:
  // (a) the actor's permission class must include the tool's
  // permissionRequirement; (b) for a knowledge-class tool, the
  // actor's knowledge-access table for the tool's domain must be
  // READ — RESTRICTED and PROHIBITED both deny, and the denial
  // names the level (KL D20). Rows are re-read at decision time,
  // every time — never cached.
  const domain = domainForUse(intent, tool.knowledgeDomain);
  if (actor.kind !== "owner") {
    const access = resolveActorAccess(actor as KnowledgeActor, rows);
    if (!access) {
      return base(
        DECISIONS.DENIED,
        "Unknown actor — the Registry ceiling cannot be resolved for " +
          actorLabelFor(actor) +
          ". Nothing was executed.",
        tool.permissionRequirement,
        tool.approvalRequirement,
        tool,
        riskTier,
        toolKinds,
        "unknown-actor",
        null,
        "no-scope",
      );
    }
    if (!access.permissionClass.includes(tool.permissionRequirement)) {
      const req = tool.permissionRequirement;
      const reqLabel = req === "ASSISTED" ? "permission class ASSISTED (class)" : req;
      return base(
        DECISIONS.DENIED,
        "Actor ceiling denies: " +
          actorLabelFor(actor) +
          " lacks the " +
          reqLabel +
          " grant (holds permission class [" +
          access.permissionClass.join(", ") +
          "]). Nothing was executed.",
        tool.permissionRequirement,
        tool.approvalRequirement,
        tool,
        riskTier,
        toolKinds,
        "actor-ceiling",
        null,
        "no-scope",
      );
    }
    if (tool.classId === "knowledge") {
      if (domain === null) {
        return base(
          DECISIONS.DENIED,
          "Actor ceiling denies: knowledge-class tool " +
            tool.id +
            " names no knowledge domain (no knowledgeDomain on the tool or the intent), so the domain check cannot run. Nothing was executed.",
          tool.permissionRequirement,
          tool.approvalRequirement,
          tool,
          riskTier,
          toolKinds,
          "actor-ceiling",
          null,
          "no-scope",
        );
      }
      const level = access.knowledgeAccess[domain as keyof KnowledgeAccess];
      if (level !== "READ") {
        return base(
          DECISIONS.DENIED,
          "Actor ceiling denies: knowledge access denies " +
            domain +
            (level === undefined
              ? " — no row for this actor"
              : " (" + level + ")") +
            " for " +
            actorLabelFor(actor) +
            ". Nothing was executed.",
          tool.permissionRequirement,
          tool.approvalRequirement,
          tool,
          riskTier,
          toolKinds,
          "actor-ceiling",
          null,
          "no-scope",
        );
      }
    }
  }

  // 4. No laundering → DENIED. When onBehalfOf names a principal,
  // the decision is checked against BOTH the requesting actor's
  // ceiling and that principal's ceiling — the stricter wins
  // (KL D14). The owner's own ceiling is unrestricted, but a use
  // performed on a principal's behalf is still bounded by that
  // principal's ceiling.
  if (onBehalfOf !== null) {
    if (!isCanonicalPrincipalId(onBehalfOf)) {
      return base(
        DECISIONS.DENIED,
        "No-laundering denies: onBehalfOf names unknown beneficiary " +
          onBehalfOf +
          ". Nothing was executed.",
        tool.permissionRequirement,
        tool.approvalRequirement,
        tool,
        riskTier,
        toolKinds,
        "no-laundering",
        null,
        "no-scope",
      );
    }
    const beneficiary = resolveActorAccess(
      { kind: "principal", principalId: onBehalfOf },
      rows,
    );
    if (
      !beneficiary ||
      !beneficiary.permissionClass.includes(tool.permissionRequirement)
    ) {
      const req = tool.permissionRequirement;
      const reqLabel = req === "ASSISTED" ? "permission class ASSISTED (class)" : req;
      return base(
        DECISIONS.DENIED,
        "No-laundering denies: beneficiary " +
          onBehalfOf +
          " lacks the " +
          reqLabel +
          " grant (holds permission class [" +
          (beneficiary ? beneficiary.permissionClass.join(", ") : "unresolvable") +
          "]). Nothing was executed.",
        tool.permissionRequirement,
        tool.approvalRequirement,
        tool,
        riskTier,
        toolKinds,
        "no-laundering",
        null,
        "no-scope",
      );
    }
    if (tool.classId === "knowledge" && domain !== null) {
      const level = beneficiary.knowledgeAccess[domain as keyof KnowledgeAccess];
      if (level !== "READ") {
        return base(
          DECISIONS.DENIED,
          "No-laundering denies: knowledge access denies " +
            domain +
            (level === undefined
              ? " — no row for this beneficiary"
              : " (" + level + ")") +
            " for " +
            onBehalfOf +
            ". Nothing was executed.",
          tool.permissionRequirement,
          tool.approvalRequirement,
          tool,
          riskTier,
          toolKinds,
          "no-laundering",
          null,
          "no-scope",
        );
      }
    }
  }

  // 5. Financial class → REQUIRES_APPROVAL, execution UNAVAILABLE
  // (outranks enabled/availability; a granted financial tool still
  // never returns ALLOWED). A scope grant never satisfies a
  // financial approval — financial tools are approval-per-use by
  // construction, and execution stays UNAVAILABLE.
  if (isFinancialClass(tool.classId)) {
    return base(
      DECISIONS.REQUIRES_APPROVAL,
      "Financial tool (" +
        (cls ? cls.label : tool.classId) +
        "): always requires owner approval, and execution availability is UNAVAILABLE in this build — foundation only, no execution path exists. Nothing was executed.",
      "TRANSACTIONAL",
      true,
      tool,
      riskTier,
      toolKinds,
      "financial",
      null,
      "no-scope",
    );
  }

  // 6. Media class → REQUIRES_APPROVAL (never silently enabled). A
  // scope grant never satisfies a media approval either.
  if (isMediaClass(tool.classId)) {
    return base(
      DECISIONS.REQUIRES_APPROVAL,
      "Voice/camera tool: always requires owner approval and is never silently enabled. Nothing was captured.",
      "APPROVAL_REQUIRED",
      true,
      tool,
      riskTier,
      toolKinds,
      "media",
      null,
      "no-scope",
    );
  }

  // 7. Not enabled (no grant) → DENIED.
  if (!tool.enabled) {
    return base(
      DECISIONS.DENIED,
      "Tool " + tool.id + " is not enabled. Enabling requires an explicit grant record. Nothing was executed.",
      tool.permissionRequirement,
      tool.approvalRequirement,
      tool,
      riskTier,
      toolKinds,
      "not-enabled",
      null,
      "no-scope",
    );
  }

  // 8. Not available → DENIED.
  if (tool.availability !== "AVAILABLE") {
    return base(
      DECISIONS.DENIED,
      "Tool " + tool.id + " is " + tool.availability + " — no capability is connected. Nothing was executed.",
      tool.permissionRequirement,
      tool.approvalRequirement,
      tool,
      riskTier,
      toolKinds,
      "not-available",
      null,
      "no-scope",
    );
  }

  // 9. Access-kind mismatch → DENIED. Availability never implies
  // authorization. FINANCIAL mismatches carry TRANSACTIONAL
  // permission; other mismatches carry the tool's own permission
  // requirement.
  if (normalized.unknownKinds.length) {
    return base(
      DECISIONS.DENIED,
      "ACCESS_KIND_MISMATCH — the request names unknown access kind(s) " +
        normalized.unknownKinds.join(", ") +
        "; known kinds are " +
        ACCESS_KINDS.join(", ") +
        ". Nothing was executed.",
      tool.permissionRequirement,
      tool.approvalRequirement,
      tool,
      riskTier,
      toolKinds,
      "access-kind",
      null,
      "no-scope",
    );
  }
  const missingKinds = requestedKinds.filter(function (kind) {
    return toolKinds.indexOf(kind) === -1;
  });
  if (missingKinds.length) {
    const financialMissing = missingKinds.indexOf("FINANCIAL") !== -1;
    return base(
      DECISIONS.DENIED,
      "ACCESS_KIND_MISMATCH — the request requires access kind(s) " +
        missingKinds.join(", ") +
        ", but tool " +
        tool.id +
        " only has " +
        toolKinds.join(", ") +
        ". Nothing was executed.",
      financialMissing ? "TRANSACTIONAL" : tool.permissionRequirement,
      financialMissing ? true : tool.approvalRequirement,
      tool,
      riskTier,
      toolKinds,
      "access-kind",
      null,
      "no-scope",
    );
  }

  // 10. Execution-named intent on a read-only tool → DENIED.
  // INFORMATIONAL never implies TRANSACTIONAL.
  if (riskTier === "READ_ONLY" && intentText) {
    const norm = intentText.toLowerCase();
    const isQuestion = QUESTION_RE.test(norm);
    const hasActor = ACTOR_RE.test(norm);
    if (!isQuestion || hasActor) {
      if (EXECUTION_RE.test(norm)) {
        return base(
          DECISIONS.DENIED,
          "Intent names a financial execution, and tool " +
            tool.id +
            " is read-only: INFORMATIONAL never implies TRANSACTIONAL. Nothing was executed.",
          "TRANSACTIONAL",
          true,
          tool,
          riskTier,
          toolKinds,
          "execution-intent",
          null,
          "no-scope",
        );
      }
    }
  }

  // 11. Risk tier + scope grant (Phase 3). READ_ONLY returns
  // ALLOWED; so does a tool whose permissionRequirement is
  // INFORMATIONAL or NAVIGATIONAL when explicitly set (RQ3(i) —
  // the ceiling check in step 3 already enforced the grant; step
  // 11 is not a second grant). ASSISTED / APPROVAL_REQUIRED return
  // REQUIRES_APPROVAL unless an in-force scope covers this exact
  // use (five-part match — actor + tool + kinds + mission + live
  // window). A scope grant satisfies the approval step only: it
  // never skips steps 1–10. TRANSACTIONAL returns
  // REQUIRES_APPROVAL unconditionally (a scope never allows a
  // transactional tool); UNAVAILABLE returns DENIED.
  if (riskTier === "READ_ONLY") {
    return base(
      DECISIONS.ALLOWED,
      "Read-only tool " + tool.id + " is enabled and available.",
      "READ_ONLY",
      false,
      tool,
      riskTier,
      toolKinds,
      null,
      null,
      "no-scope",
    );
  }

  if (
    tool.permissionRequirement === "INFORMATIONAL" ||
    tool.permissionRequirement === "NAVIGATIONAL"
  ) {
    const req = tool.permissionRequirement;
    return base(
      DECISIONS.ALLOWED,
      "Tool " +
        tool.id +
        " has permission requirement " +
        req +
        " (explicitly set): " +
        (req === "INFORMATIONAL" ? "awareness only" : "move/view/open") +
        " — allowed like a read-only use.",
      req,
      false,
      tool,
      riskTier,
      toolKinds,
      null,
      null,
      "no-scope",
    );
  }

  if (riskTier === "ASSISTED" || riskTier === "APPROVAL_REQUIRED") {
    const match = matchScopeForUse(actor, tool.id, requestedKinds, missionId);
    const tierLabel = riskTier === "ASSISTED" ? "Assisted" : "Approval-required";
    if (match.match === "in-scope") {
      return base(
        DECISIONS.ALLOWED,
        tierLabel +
          " tool " +
          tool.id +
          " is enabled and available, and in-force scope " +
          match.scope.id +
          " covers this use. Nothing was executed.",
        tool.permissionRequirement,
        false,
        tool,
        riskTier,
        toolKinds,
        null,
        scopeSummaryFor(match.scope),
        "in-scope",
      );
    }
    if (match.match === "out-of-scope" && match.terminal && match.scope) {
      return base(
        DECISIONS.REQUIRES_APPROVAL,
        "Scope " +
          match.scope.id +
          " bound this use to mission " +
          (match.scope.missionId ?? "(none)") +
          ", which has reached a terminal state (mission-terminal) — the scope ended with the mission. Nothing was executed.",
        tool.permissionRequirement,
        true,
        tool,
        riskTier,
        toolKinds,
        "risk-tier",
        scopeSummaryFor(match.scope),
        "out-of-scope",
      );
    }
    if (match.match === "out-of-scope") {
      return base(
        DECISIONS.REQUIRES_APPROVAL,
        tierLabel +
          " tool " +
          tool.id +
          " is enabled and available, but no in-force scope covers this use (actor, tool, kinds, or mission do not match) — " +
          (riskTier === "ASSISTED"
            ? "assisted use requires owner approval (permission class ASSISTED (class))."
            : "owner approval is required.") +
          " Nothing was executed.",
        tool.permissionRequirement,
        true,
        tool,
        riskTier,
        toolKinds,
        "risk-tier",
        null,
        "out-of-scope",
      );
    }
    // No in-force scope for this actor at all — the Phase 2
    // reasons, unchanged (groups B/C/G pin them).
    if (riskTier === "ASSISTED") {
      return base(
        DECISIONS.REQUIRES_APPROVAL,
        "Assisted tool " +
          tool.id +
          " is enabled and available, but assisted use requires owner approval (permission class ASSISTED (class)). Nothing was executed.",
        "ASSISTED",
        true,
        tool,
        riskTier,
        toolKinds,
        "risk-tier",
        null,
        "no-scope",
      );
    }
    return base(
      DECISIONS.REQUIRES_APPROVAL,
      "Tool " + tool.id + " is approval-required. Nothing was executed without owner approval.",
      "APPROVAL_REQUIRED",
      true,
      tool,
      riskTier,
      toolKinds,
      "risk-tier",
      null,
      "no-scope",
    );
  }

  if (riskTier === "TRANSACTIONAL") {
    return base(
      DECISIONS.REQUIRES_APPROVAL,
      "Transactional tool " +
        tool.id +
        ": execution availability is UNAVAILABLE in this build — foundation only, no execution path exists. Nothing was executed.",
      "TRANSACTIONAL",
      true,
      tool,
      riskTier,
      toolKinds,
      "risk-tier",
      null,
      "no-scope",
    );
  }

  return base(
    DECISIONS.DENIED,
    "Tool " + tool.id + " has risk tier UNAVAILABLE. Nothing was executed.",
    "UNAVAILABLE",
    false,
    tool,
    riskTier,
    toolKinds,
    "risk-tier",
    null,
    "no-scope",
  );
}

// ---- Audit log (RQ4(a): persisted, bounded, newest first) ---------------

function isStoredDecisionEntry(raw: unknown): raw is ToolDecisionEntry {
  if (!raw || typeof raw !== "object") return false;
  const e = raw as ToolDecisionEntry;
  return (
    !Number.isNaN(auditTimestampToMs(e.at)) &&
    (typeof e.toolId === "string" || e.toolId === null) &&
    typeof e.intent === "string" &&
    typeof e.decision === "string" &&
    (Object.values(DECISIONS) as readonly string[]).includes(e.decision) &&
    typeof e.reason === "string"
  );
}

/** Read the persisted decision log (newest first, cap 200).
 *  Mirror of loadKnowledgeEvents: a corrupt or absent key reads
 *  as an empty log, never a throw. F3 Part 1: `at` is ms since
 *  epoch (legacy ISO strings normalize on load); the cap
 *  protects decisions made under a granted scope (see
 *  capDecisionLog) instead of a plain newest-200 slice. */
export function loadToolDecisions(): ToolDecisionEntry[] {
  try {
    if (typeof localStorage === "undefined") return [];
    const raw = localStorage.getItem(TOOL_DECISIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return capDecisionLog(
      parsed
        .filter(isStoredDecisionEntry)
        .map((e) => ({ ...e, at: auditTimestampToMs(e.at) })),
    );
  } catch {
    return [];
  }
}

/** Enforce the decision-log cap (F3 Part 1, mirror of
 *  capAuditEvents): decisions made under a granted scope
 *  (scope !== null) are approval evidence — the decision is
 *  the record that a granted scope was exercised — and are
 *  never evicted; scopeless decisions rotate newest-first
 *  under DECISION_LOG_MAX. Stored order is newest first. */
export function capDecisionLog(entries: ToolDecisionEntry[]): ToolDecisionEntry[] {
  const protectedEntries = entries.filter((e) => e.scope !== null);
  const others = entries.filter((e) => e.scope === null);
  const keptOthers = others.slice(0, DECISION_LOG_MAX);
  const kept = new Set([...protectedEntries, ...keptOthers]);
  return entries.filter((e) => kept.has(e));
}

function saveToolDecisions(entries: ToolDecisionEntry[]): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(TOOL_DECISIONS_KEY, JSON.stringify(entries));
  } catch {
    /* storage unavailable — the entry is lost, never the decision */
  }
}

function copyDecisionEntry(entry: ToolDecisionEntry): ToolDecisionEntry {
  return {
    at: entry.at,
    toolId: entry.toolId,
    classId: entry.classId,
    intent: entry.intent,
    decision: entry.decision,
    reason: entry.reason,
    permission: entry.permission,
    approvalRequired: entry.approvalRequired,
    accessKinds: entry.accessKinds ? entry.accessKinds.slice() : [],
    requestedAccessKinds: entry.requestedAccessKinds
      ? entry.requestedAccessKinds.slice()
      : [],
    actor: entry.actor ? { ...(entry.actor as RouterActor) } : null,
    ...(entry.onBehalfOf ? { onBehalfOf: entry.onBehalfOf } : {}),
    deniedBy: entry.deniedBy,
    decidedBy: entry.decidedBy,
    scope: entry.scope
      ? {
          grantId: entry.scope.grantId,
          ...(entry.scope.missionId ? { missionId: entry.scope.missionId } : {}),
          grantedAt: entry.scope.grantedAt,
          toolIds: entry.scope.toolIds.slice(),
          accessKinds: entry.scope.accessKinds.slice(),
        }
      : null,
    scopeMatch: entry.scopeMatch,
  };
}

export function appendDecision(decision: ToolDecision): void {
  const entry: ToolDecisionEntry = {
    at: decision.at,
    toolId: decision.toolId,
    classId: decision.classId,
    intent: decision.intent,
    decision: decision.decision,
    reason: decision.reason,
    permission: decision.permission,
    approvalRequired: decision.approvalRequired,
    accessKinds: decision.accessKinds ? decision.accessKinds.slice() : [],
    requestedAccessKinds: decision.requestedAccessKinds
      ? decision.requestedAccessKinds.slice()
      : [],
    actor: decision.actor,
    ...(decision.onBehalfOf ? { onBehalfOf: decision.onBehalfOf } : {}),
    deniedBy: decision.deniedBy,
    decidedBy: decision.decidedBy,
    scope: decision.scope,
    scopeMatch: decision.scopeMatch,
  };
  const entries = loadToolDecisions();
  entries.unshift(entry);
  saveToolDecisions(capDecisionLog(entries));
}

// The public entry point. The decision itself is computed purely by
// decide(); the only side effects are the bounded audit append and
// — for a terminal-mission scope — the lazy end (SQ-4(a)):
// requestTool() ends the scope named by an out-of-scope decision
// (endScopeOnMissionTerminal emits SCOPE_ENDED exactly once), so a
// scope never outlives its mission by more than one request.
export function requestTool(
  actor: RouterActor,
  toolId: string,
  intent: ToolIntent,
  opts: DecideOptions = {},
): ToolDecision {
  const decision = decide(actor, toolId, intent, opts);
  appendDecision(decision);
  if (decision.scopeMatch === "out-of-scope" && decision.scope) {
    endScopeOnMissionTerminal(decision.scope.grantId);
  }
  return decision;
}

export function getDecisionLog(): ToolDecisionEntry[] {
  return loadToolDecisions().map(copyDecisionEntry);
}

/** F3 Part 1 — append-only: the production clear is REFUSED.
 *  Decision history is append-only; silently erasing it would
 *  destroy the audit record of what the router decided. Use
 *  clearDecisionLogForTests() (TEST-ONLY) when a harness needs
 *  a clean log. Returns false: nothing was cleared. */
export function clearDecisionLog(): boolean {
  if (typeof console !== "undefined" && typeof console.warn === "function") {
    console.warn(
      "[tool-router] clearDecisionLog refused: decision history is append-only (F3). Use clearDecisionLogForTests in a test harness.",
    );
  }
  return false;
}

/** TEST-ONLY: actually remove the persisted decision log.
 *  Never call from production code — it erases audit history.
 *  Kept so the test harness can reset between runs. */
export function clearDecisionLogForTests(): boolean {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(TOOL_DECISIONS_KEY);
    }
  } catch {
    /* storage unavailable — nothing to clear */
  }
  return true;
}
