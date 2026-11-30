/* MTI6-GTADWIY-COCKPIT — Model router (continuous development campaign)
 *
 * Provider-neutral model routing foundation. Bot identities are
 * PERMANENT; the AI model behind a bot is interchangeable. Routing
 * returns a model ASSIGNMENT for a given bot identity + task — it
 * never renames or replaces a bot identity.
 *
 * Hard rules, in plain terms:
 *   - Metadata only. The provider registry and model catalog hold
 *     labels, capability lists, and tier labels. There are no API
 *     keys, no secret endpoints, no credentials of any kind, no live
 *     calls, and no network in this file. A model is never marked
 *     available/live without an explicit availability record.
 *   - Truth vocabulary is reused, never reinvented: availability
 *     uses Truth.TRUTH_STATES (default UNKNOWN) and verifiedQuality
 *     defaults to UNKNOWN. UNKNOWN is never silently converted to a
 *     success, a score, or a live connection.
 *   - Verified quality is never invented: verifiedQuality is UNKNOWN
 *     unless a real evaluation record exists ({state, score?, source?,
 *     checkedAt?} with source + checkedAt required for VERIFIED/LIVE).
 *   - Capability match is a hard gate: route() never returns a model
 *     that lacks a required capability, and returns an honest
 *     {candidates: [], reason: "NO_MATCHING_MODEL"} when nothing fits.
 *   - Recording an outcome never rewrites security boundaries or
 *     permissions. Routing is INFORMATIONAL only: it assigns a model,
 *     it never authorises execution, spending, or a transaction.
 *   - Degrades gracefully when Truth or StarCommand are absent: every
 *     optional global is checked with typeof first, and a missing
 *     dependency is reported as NOT_CONNECTED instead of throwing.
 *
 * Depends on js/truth.js and js/star-command.js at run time (load
 * order: truth.js, star-command.js, model-router.js). Loads in a bare
 * vm context with no DOM and no network.
 *
 *   ModelRouter.PROVIDERS / .MODELS / .CAPABILITIES / .TIERS
 *   ModelRouter.route(request)            -> {botId, task, candidates,
 *                                              reason}
 *   ModelRouter.fallbackChain(assignment, request?)
 *                                           -> [assignment, ...]
 *   ModelRouter.recordOutcome(record)     -> {recorded, ...}
 *   ModelRouter.getResultsLog() / clearResultsLog()
 *   ModelRouter.registerProvider(p) / registerModel(m)
 *   ModelRouter.setAvailability(providerId, modelId, state, record?)
 *   ModelRouter.setVerifiedQuality(providerId, modelId, quality)
 *   ModelRouter.validateProvider(p) / validateModel(m) -> [errors]
 *   ModelRouter.getAuditLog() / clearAuditLog()
 *
 * MODEL ROUTER EXTENSION — performance tracking by task class and
 * model (Master Bot Workforce spec §44 item 6 extension):
 *   ModelRouter.TASK_CLASSES              -> closed task-class list
 *   ModelRouter.recordPerformance(record) -> {recorded, ...}
 *   ModelRouter.performanceByTaskClass(taskClass) -> summary
 *   ModelRouter.performanceByModel(modelId)       -> summary
 *   ModelRouter.getPerformanceLog() / clearPerformanceLog()
 *   ModelRouter.proposeRankingChange(input) -> proposal record
 *   ModelRouter.applyRankingChange(proposalId, approval)
 *                                           -> {applied, ...}
 *   ModelRouter.getRankingProposals() / clearRankingProposals()
 * A proposal NEVER applies itself. Applying one needs an owner
 * approval record {approvedBy, approvedAt}; without it the result
 * is {applied: false, reason: "REQUIRES_APPROVAL"} and nothing
 * changes. A proposal touching a provider/security-critical model
 * (registry record with securityCritical: true) is recorded as
 * REJECTED with reason "REQUIRES_OWNER_SECURITY_APPROVAL" and can
 * never be applied, approval or not. An applied proposal adds a
 * bounded (+/-4) ranking adjustment that route() honours for that
 * task class only. route() also gains the performance signal: for
 * the request's task class (explicit request.taskClass, else
 * inferred from a single required capability that names a task
 * class), recorded success history nudges a model up and recorded
 * failures nudge it down, bounded to +/-5 — never overriding the
 * hard gates (capability match, constraints) or capability,
 * verified-quality, and availability scoring.
 */

/* Split barrel (v273): the implementation now lives in model-router-vocab.js, model-router-validate.js, model-router-scoring.js, model-router-records.js; this file only
 * assembles the public global.ModelRouter surface from the shared window.__MTI6ModelRouter namespace.
 * Move-only split — no behavior change. Load order is sw.js APP_SHELL order. */
(function (global) {
  "use strict";
  var NS = global.__MTI6ModelRouter = global.__MTI6ModelRouter || {};
  var G = global || (typeof globalThis !== "undefined" ? globalThis : {});
  G.ModelRouter = {
    PROVIDERS: NS.PROVIDERS,
    MODELS: NS.MODELS,
    CAPABILITIES: NS.CAPABILITIES,
    TIERS: NS.TIERS,
    OUTCOMES: NS.OUTCOMES,
    TASK_CLASSES: NS.TASK_CLASSES,
    RANKING_DIRECTIONS: NS.RANKING_DIRECTIONS,
    RESULTS_MAX: NS.RESULTS_MAX,
    AUDIT_MAX: NS.AUDIT_MAX,
    PERFORMANCE_MAX: NS.PERFORMANCE_MAX,
    PROPOSALS_MAX: NS.PROPOSALS_MAX,
    RANKING_ADJUSTMENT: NS.RANKING_ADJUSTMENT,
    route: NS.route,
    fallbackChain: NS.fallbackChain,
    recordOutcome: NS.recordOutcome,
    getResultsLog: NS.getResultsLog,
    clearResultsLog: NS.clearResultsLog,
    recordPerformance: NS.recordPerformance,
    performanceByTaskClass: NS.performanceByTaskClass,
    performanceByModel: NS.performanceByModel,
    getPerformanceLog: NS.getPerformanceLog,
    clearPerformanceLog: NS.clearPerformanceLog,
    proposeRankingChange: NS.proposeRankingChange,
    applyRankingChange: NS.applyRankingChange,
    getRankingProposals: NS.getRankingProposals,
    clearRankingProposals: NS.clearRankingProposals,
    isSecurityCriticalModel: NS.isSecurityCriticalModel,
    registerProvider: NS.registerProvider,
    registerModel: NS.registerModel,
    setAvailability: NS.setAvailability,
    setVerifiedQuality: NS.setVerifiedQuality,
    validateProvider: NS.validateProvider,
    validateModel: NS.validateModel,
    validateOutcome: NS.validateOutcome,
    validatePerformance: NS.validatePerformance,
    validateRankingProposal: NS.validateRankingProposal,
    getAuditLog: NS.getAuditLog,
    clearAuditLog: NS.clearAuditLog,
    listProviders: NS.listProviders,
    listModels: NS.listModels,
    getStatusText: NS.getStatusText
  };
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
