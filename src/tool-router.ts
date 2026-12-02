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
 * Decide/assign slice deferred (requestTool, decide,
 * toolsForAssignment, decision log, summary) — lands in these same
 * files later, never as a second copy.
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
} from "./tool-router-registry";
export type { ToolRecord, ToolGrant } from "./tool-router-registry";
export type {
  ToolClass,
  RiskTier,
  ToolAvailability,
} from "./tool-router-vocab";
