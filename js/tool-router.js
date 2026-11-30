/* MTI6-GTADWIY-COCKPIT — Tool Router (continuous development campaign)
 *
 * Governed capability/interface foundation for tools. Governance
 * metadata ONLY: no network calls, no secrets, no execution of any
 * tool, no DOM, no storage. A tool's EXISTENCE never implies
 * permission to use it: every tool starts enabled=false and
 * availability=UNAVAILABLE, and enabling requires an explicit grant
 * record { grantedBy, grantedAt, scope }.
 *
 * Vocabulary reuse (no competing vocabulary invented):
 *   - Availability values UNAVAILABLE / DISABLED come from
 *     Truth.TRUTH_STATES (truth.js). AVAILABLE is the one addition:
 *     the class/tool is in principle usable once granted.
 *   - Permissions reuse StarCommand.PERMISSIONS when star-command.js
 *     is loaded (INFORMATIONAL, NAVIGATIONAL, READ_ONLY, ASSISTED,
 *     APPROVAL_REQUIRED, TRANSACTIONAL, UNAVAILABLE), else the same
 *     closed list as a fallback. A tool's approvalRequirement mirrors
 *     StarCommand's APPROVAL_REQUIRED handling: approval-required work
 *     is never executed by this module — there is no execution path.
 *   - Secret detection reuses the bot-ops-model SECRET_PATTERN shape
 *     (keys / passwords / private keys / issued tokens), not ordinary
 *     words: a bare "token" is a legitimate crypto term and is NOT
 *     matched.
 *
 * Hard rules, in plain terms:
 *   - INFORMATIONAL never implies TRANSACTIONAL. Financial classes
 *     (DEX, aggregator, bridge, lending, staking, restaking, yield,
 *     derivatives, RWA, NFT) always REQUIRE_APPROVAL and their
 *     execution availability is UNAVAILABLE in this build: foundation
 *     only, no execution path exists.
 *   - Voice and camera tools are DISABLED by default and always
 *     REQUIRE_APPROVAL, never silently enabled — even when granted.
 *   - READ_ONLY classes (knowledge, market data) may be ALLOWED, but
 *     only when the tool is enabled AND available.
 *   - Unknown tool ids are DENIED with reason UNKNOWN_TOOL.
 *   - Every requestTool decision is appended to a bounded in-memory
 *     decision log (max 200). The log is in-memory only: it is never
 *     persisted to localStorage or IndexedDB by this module.
 *
 * Access kinds (extension): every tool class declares accessKinds
 * from the closed set READ, WRITE, FINANCIAL, NON_FINANCIAL,
 * SENSITIVE, DEVICE, NETWORK, EXTERNAL. A tool inherits its class's
 * accessKinds by default and may narrow them at registration, never
 * widen them. A class whose accessKinds include FINANCIAL must have
 * riskTier TRANSACTIONAL or APPROVAL_REQUIRED, and a READ_ONLY class
 * must not claim WRITE or FINANCIAL; registerTool rejects a record
 * whose class violates this. requestTool decisions carry the tool's
 * accessKinds and the accessKinds the request required
 * (requestedAccessKinds); a request whose intent requires WRITE on a
 * tool without WRITE, or names a FINANCIAL access kind on a tool
 * without FINANCIAL, is DENIED with reason ACCESS_KIND_MISMATCH.
 * Availability still never implies authorization, and authorization
 * never implies availability. toolsForAssignment(toolIds,
 * assignment) reports, per requested tool id, whether the assignment
 * authorises it ({ toolId, authorized, reason }); a worker receives
 * only authorised tools — unauthorised ones are listed with a reason,
 * never silently included. Assignment authorisation is scope only:
 * it does not check enabled/grant state, which requestTool still
 * enforces at use time.
 *
 * Depends on truth.js and star-command.js at load order time only in
 * the weak sense: both are consulted through typeof guards, and this
 * module degrades to its own identical fallback vocabularies when
 * either is absent. Script tag order (coordinator wiring):
 *   js/truth.js, then js/star-command.js, then js/tool-router.js.
 *
 *   ToolRouter.TOOL_CLASSES          -> [{ id, label, description,
 *                                           riskTier,
 *                                           defaultAvailability,
 *                                           accessKinds }]
 *   ToolRouter.ACCESS_KINDS          -> closed access-kind list
 *   ToolRouter.validateClassAccessKinds() -> [error strings] (empty = valid)
 *   ToolRouter.registerTool(record)  -> stored tool (throws on invalid)
 *   ToolRouter.grantTool(id, grant)  -> enabled tool (throws on invalid)
 *   ToolRouter.revokeTool(id)        -> disabled tool or null
 *   ToolRouter.getTool(id)           -> tool copy or null
 *   ToolRouter.listTools()           -> all tool copies
 *   ToolRouter.listToolsByClass(classId) -> tool copies in that class
 *   ToolRouter.requestTool(toolId, intent) -> decision object
 *   ToolRouter.toolsForAssignment(toolIds, assignment) -> [{ toolId,
 *                                           authorized, reason }]
 *   ToolRouter.summary()             -> honest counts
 *   ToolRouter.getDecisionLog() / clearDecisionLog()
 *   ToolRouter.resetRegistry()       -> clears tools + log (tests / reset)
 */

/* Split barrel (v273): the implementation now lives in tool-router-vocab.js, tool-router-helpers.js, tool-router-registry.js, tool-router-decide.js, tool-router-assign.js; this file only
 * assembles the public global.ToolRouter surface from the shared window.__MTI6ToolRouter namespace.
 * Move-only split — no behavior change. Load order is sw.js APP_SHELL order. */
(function (global) {
  "use strict";
  var NS = global.__MTI6ToolRouter = global.__MTI6ToolRouter || {};
  global.ToolRouter = {
    TOOL_CLASSES: NS.listClasses(),
    RISK_TIERS: NS.RISK_TIERS.slice(),
    AVAILABILITIES: NS.AVAILABILITIES.slice(),
    ACCESS_KINDS: NS.ACCESS_KINDS.slice(),
    DECISIONS: NS.DECISIONS,
    FINANCIAL_CLASSES: NS.FINANCIAL_CLASSES.slice(),
    MEDIA_CLASSES: NS.MEDIA_CLASSES.slice(),
    READ_ONLY_CLASSES: NS.READ_ONLY_CLASSES.slice(),
    DECISION_LOG_MAX: NS.DECISION_LOG_MAX,
    PERMISSIONS: NS.permissions(),
    TRUTH_STATES: NS.truthStates(),
    listClasses: NS.listClasses,
    classAccessKinds: NS.classAccessKinds,
    validateClassAccessKinds: NS.validateClassAccessKinds,
    registerTool: NS.registerTool,
    validateTool: NS.validateTool,
    grantTool: NS.grantTool,
    revokeTool: NS.revokeTool,
    getTool: NS.getTool,
    listTools: NS.listTools,
    listToolsByClass: NS.listToolsByClass,
    requestTool: NS.requestTool,
    toolsForAssignment: NS.toolsForAssignment,
    decide: NS.decide,
    summary: NS.summary,
    getDecisionLog: NS.getDecisionLog,
    clearDecisionLog: NS.clearDecisionLog,
    resetRegistry: NS.resetRegistry
  };
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
