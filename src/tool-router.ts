/* Tool router — barrel (WF-1C Cut 1, registry slice).
 *
 * Registry-slice mirror of the js/tool-router.js barrel (v273 split):
 * the implementation lives in the siblings; this file only assembles
 * the public surface. Live-data style: explicit named re-exports,
 * public API exactly as listed below. Internal helpers
 * (isNonEmptyString, isStringArray, classById, isKnownClass,
 * isFinancialClass, isMediaClass, isKnownAccessKind,
 * classAccessKinds, validateClassAccessKinds, dedupeKinds,
 * kindsAreSubset, copyTool, findSecretField, permissionForTier)
 * are exported from ./tool-router-helpers for cross-module use only
 * and are deliberately NOT re-exported here.
 *
 * No global.ToolRouter object in src — the engine imports
 * { getTool } directly from here.
 *
 * The vocabulary constants (TOOL_CLASSES, RISK_TIERS,
 * AVAILABILITIES, ACCESS_KINDS, CLASS_ACCESS_KINDS,
 * FINANCIAL_CLASSES, MEDIA_CLASSES, READ_ONLY_CLASSES) are NOT
 * re-exported here, per the WF-1B plan's barrel list: import them
 * from ./tool-router-vocab directly, or use listClasses() for the
 * class catalog. (The js barrel exposed them; the decide/assign
 * slice or a later item can revisit whether the barrel should too.)
 *
 * Decide/assign slice LANDED (Tool Router build, Phase 1 — verbatim port
 * of js/tool-router-decide.js + js/tool-router-assign.js), then made
 * actor-aware in Phase 2 (decide(actor, …) with the §4.3 order; the
 * scope consultation in step 11 lands in Phase 3). The js/ files stay
 * frozen as the reference implementation until the port passes gates
 * and the freeze; retirement (deletion) is a separate owner decision
 * after the freeze.
 */
export {
  registerTool,
  validateTool,
  grantTool,
  revokeTool,
  getTool,
  listTools,
  listToolsByClass,
  listClasses,
  validateGrant,
  resetRegistry,
  // TEST-ONLY (F3): the full reset, for harnesses. The
  // production resetRegistry refuses (append-only history).
  resetRegistryForTests,
} from "./tool-router-registry";
export type { ToolRecord, ToolGrant } from "./tool-router-registry";
export {
  DECISIONS,
  DECISION_LOG_MAX,
  ROUTER_VERSION,
  DECIDED_BY,
  WRITE_RE,
  SEND_MONEY_RE,
  EXECUTION_RE,
  QUESTION_RE,
  ACTOR_RE,
  normalizeIntent,
  decide,
  appendDecision,
  requestTool,
  getDecisionLog,
  loadToolDecisions,
  clearDecisionLog,
  // TEST-ONLY (F3): actually clears the log, for harnesses.
  // The production clearDecisionLog refuses (append-only).
  clearDecisionLogForTests,
  isRouterActor,
} from "./tool-router-decide";
export type {
  ToolDecision,
  ToolDecisionEntry,
  ToolDecisionValue,
  ToolIntent,
  NormalizedIntent,
  RouterActor,
  DecideOptions,
  DeniedBy,
  ScopeMatch,
  ToolScopeSummary,
} from "./tool-router-decide";

// Scope grants (Phase 3 — G2 §4.1, SQ-1..SQ-7). Scopes are
// in-memory only (SQ-5(a)); the grant event stream persists
// (SQ-7(b), localStorage mti6_tool_grants_v1, max 200).
export {
  GRANT_STREAM_MAX,
  createScope,
  proposeScope,
  confirmScope,
  narrowScope,
  revokeScope,
  endScopeOnMissionTerminal,
  endScopesNamingTool,
  getScope,
  listScopes,
  clearScopes,
  matchScopeForUse,
  scopeSummaryFor,
  loadToolGrantEvents,
  getGrantEvents,
  clearGrantEvents,
  // TEST-ONLY (F3): actually clears the stream, for harnesses.
  // The production clearGrantEvents refuses (append-only).
  clearGrantEventsForTests,
} from "./tool-router-scope";
export type {
  ToolScope,
  ScopeInput,
  ScopeProposalInput,
  NarrowScopeChanges,
  ScopeMatchResult,
  ScopeStatus,
  ScopeEndReason,
  ScopeProposedBy,
  ToolGrantEvent,
  ToolGrantEventKind,
} from "./tool-router-scope";

// First registrations (Step 4): importing this barrel registers
// K1–K6 (the registrations module runs registerKnowledgeTools()
// at module load — the KL's module-load registration pattern).
// Registered DISABLED / UNAVAILABLE, grant null — NO grant in this
// step (RQ10(a)).
import "./tool-router-registrations";
export {
  KNOWLEDGE_TOOL_IDS,
  registerKnowledgeTools,
  requestKnowledgeRead,
} from "./tool-router-registrations";
export { toolsForAssignment, summary } from "./tool-router-assign";
export type {
  Assignment,
  AssignmentToolResult,
  ToolRouterSummary,
} from "./tool-router-assign";
export type {
  ToolClass,
  RiskTier,
  ToolAvailability,
} from "./tool-router-vocab";

// Equipment layer (Lane W, Dec 14 2026): seam-tool registrations,
// equipment metadata, actor capability profiles, maxWorkers
// ceilings, execution-time enforcement. Importing registers the
// seam tools DISABLED/UNAVAILABLE, grant null (proposals only).
import "./tool-router-equip";
export {
  EQUIP_VERSION,
  SEAM_TOOL_IDS,
  registerSeamTools,
  equipmentFor,
  listEquipment,
  ACTOR_TOOL_PROPOSALS,
  ACTOR_KNOWLEDGE_LENS,
  capabilityProfile,
  DEFAULT_MAX_WORKERS,
  maxWorkersFor,
  configureMaxWorkers,
  canSpawnWorker,
  enforceToolUse,
} from "./tool-router-equip";
export type {
  SeamConnected,
  ToolEquipment,
  ActorKind,
  CapabilityProfile,
  EnforcementVerdict,
} from "./tool-router-equip";

// Owner grant confirmation prep (Lane 23): STAR-only, owner-tap
// only, session-only in-memory grants; availability 0 until the
// owner confirms. Angel proposal-only (RQ5).
export {
  STAR_GRANT_SCOPE_ID,
  confirmableStarTools,
  starGrantState,
  confirmStarGrants,
  revokeStarGrants,
} from "./tool-router-grants";
export type { GrantConfirmResult } from "./tool-router-grants";
