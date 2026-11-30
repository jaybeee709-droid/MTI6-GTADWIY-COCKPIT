/* MTI6-GTADWIY-COCKPIT — Opportunity Intelligence foundation
 * (continuous development campaign: Opportunity Intelligence unit)
 *
 * Connects asset -> network -> protocol -> Major Activity -> Type ->
 * Strategy -> costs -> risks -> qualification/access -> verification
 * -> freshness -> worker assignment. This layer MODELS opportunities;
 * it never calls a network endpoint, never fetches, never holds a
 * secret, never executes anything, and never fabricates a return.
 *
 * Rules, fail-closed throughout:
 *   - The opportunity list starts EMPTY. No opportunity is seeded,
 *     invented, or implied. Every opportunity arrives through
 *     addOpportunity() and must pass validateOpportunity().
 *   - Costs are UNKNOWN by default. A cost entry is either
 *     { kind, state: "UNKNOWN" } or a sourced value
 *     { kind, value, currency, source, checkedAt }. An unsourced
 *     value is rejected, never silently kept.
 *   - No APY / profit / return fields, ever. validateOpportunity()
 *     REJECTS any return-like field (apy, profit, return, roi,
 *     yield, earnings, ...) anywhere on an opportunity record.
 *     A return that is not sourced does not exist; a return that IS
 *     sourced is still not recorded here — this module records costs
 *     and risks, never promised returns.
 *   - Risks are dimensions, never scores. A risk dimension should
 *     come from the CryptoWorld risk vocabulary where applicable; a
 *     free-form dimension is allowed only with a note explaining it.
 *     Score-like fields (score, riskScore, rating, weight) are
 *     rejected on every risk entry.
 *   - A protocol name without a source is rejected: a protocol is
 *     never invented. protocolRef { name, source } — no source, no
 *     protocol name.
 *   - Verification / freshness come from the Truth vocabulary
 *     (js/truth.js, loaded before this file). Nothing is VERIFIED
 *     without a source AND a timestamp; a VERIFIED claim without
 *     both is downgraded to UNVERIFIED on normalisation and rejected
 *     by the validator. Freshness is derived from age, never
 *     asserted: fresh (<= 7 days), aging (<= 30 days), stale
 *     (> 30 days), unknown (no timestamp).
 *   - resolveOpportunity() never passes a check it could not
 *     perform. When a peer module is absent, that check is recorded
 *     as NOT_CONNECTED, not passed. A shape-only asset check (no
 *     AssetIntelligence loaded) is reported as SHAPE_ONLY, not as
 *     a confirmed class.
 *   - Worker assignment starts null. assignWorker() requires a
 *     workerId plus assignment provenance (source + assignedAt) and
 *     records it; an opportunity with no worker is honestly
 *     "UNASSIGNED". No worker is ever invented.
 *   - INFORMATIONAL never implies TRANSACTIONAL. Resolving or
 *     listing an opportunity is not authorization or capability to
 *     act on it.
 *   - Opportunity pipeline (Crypto spec §99, merged with Wallet
 *     spec W5): DISCOVERED -> IDENTIFIED -> DATA_VERIFIED ->
 *     ELIGIBILITY_CHECKED -> GROSS_ESTIMATED -> COSTS_ESTIMATED ->
 *     RISK_ANALYZED -> DEPENDENCIES_CHECKED -> FRESHNESS_CHECKED ->
 *     SIMULATED -> RANKED -> RECOMMENDED -> PREPARED (terminal in
 *     this build; never EXECUTED). A DISCOVERED opportunity is never
 *     presented as an earning claim: its expected gross value stays
 *     UNKNOWN until GROSS_ESTIMATED with sourced data.
 *   - Eligibility is evidence-only: ELIGIBLE only when the
 *     opportunity's network, asset, wallet, amount, protocol,
 *     capability, access, liquidity, fees, risk, freshness, and
 *     verification all check out from recorded evidence. A bare
 *     asset match never implies ELIGIBLE.
 *   - Simulations are SIMULATION records only (never execution, never
 *     real accounting): every simulation says SIMULATION with inputs,
 *     assumptions, prices used, costs used, unknowns, risk, expected
 *     outcome, and timestamp, and carries accountingScope
 *     "SIMULATION_ONLY". Costs come from CostIntelligence when it is
 *     loaded, else UNKNOWN (never zero, never invented); risk comes
 *     from RiskIntelligence when loaded, else UNKNOWN; prices come
 *     from the opportunity's recorded data or UNKNOWN.
 *   - Expected net is EXPECTED GROSS minus every known cost kind
 *     (gas, protocol fee, swap/trading fees, slippage, bridge cost,
 *     borrow cost, funding cost, performance fee,
 *     infrastructure/API/model cost, exit cost, other). An unknown
 *     cost is never silently zero: it is listed in unknownCosts and
 *     the net is null while any required cost (or the gross) is
 *     UNKNOWN.
 *
 * Depends on js/truth.js only (for the shared truth vocabulary).
 * AssetIntelligence, NetworkIntelligence, EncyclopediaBridge and
 * CryptoWorld are optional peers, always behind guards: when a peer
 * is absent, resolution reports NOT_CONNECTED for its checks.
 * Pure functions: no DOM, no network, no secrets, no storage.
 
 *
 * Split barrel: the implementation now lives in focused sibling
 * classic scripts (js/opportunity-intelligence-*.js) registered on the shared
 * window.__MTI6OpportunityIntelligence namespace; this file keeps the public entry point(s)
 * and the public object. Move-only split — no behavior change.
 * Sibling load order is set in sw.js APP_SHELL (siblings before barrel).
 */
var OpportunityIntelligence = (function (global) {
  "use strict";
  var OP = global.__MTI6OpportunityIntelligence = global.__MTI6OpportunityIntelligence || {};

  // Shared names defined by the sibling scripts (aliases).
  var COST_KINDS = OP.COST_KINDS;
  var DEFAULT_MAX_AGE_DAYS = OP.DEFAULT_MAX_AGE_DAYS;
  var ELIGIBILITY_STATES = OP.ELIGIBILITY_STATES;
  var FALLBACK_RISK_DIMENSIONS = OP.FALLBACK_RISK_DIMENSIONS;
  var FALLBACK_VERIFICATION_STATES = OP.FALLBACK_VERIFICATION_STATES;
  var FORBIDDEN_RETURN_FIELDS = OP.FORBIDDEN_RETURN_FIELDS;
  var FRESHNESSES = OP.FRESHNESSES;
  var PIPELINE_STATES = OP.PIPELINE_STATES;
  var addOpportunity = OP.addOpportunity;
  var advancePipeline = OP.advancePipeline;
  var assignWorker = OP.assignWorker;
  var blankOpportunity = OP.blankOpportunity;
  var canAdvancePipeline = OP.canAdvancePipeline;
  var checkEligibility = OP.checkEligibility;
  var classifyFreshness = OP.classifyFreshness;
  var countOpportunities = OP.countOpportunities;
  var expectedNet = OP.expectedNet;
  var freshnessLabel = OP.freshnessLabel;
  var getOpportunity = OP.getOpportunity;
  var getPipeline = OP.getPipeline;
  var hydrateOpportunities = OP.hydrateOpportunities;
  var listOpportunities = OP.listOpportunities;
  var listSimulations = OP.listSimulations;
  var normalizeOpportunity = OP.normalizeOpportunity;
  var pipelineStates = OP.pipelineStates;
  var recordGrossEstimate = OP.recordGrossEstimate;
  var resolveOpportunity = OP.resolveOpportunity;
  var simulateOpportunity = OP.simulateOpportunity;
  var validateCost = OP.validateCost;
  var validateOpportunity = OP.validateOpportunity;
  var validatePrice = OP.validatePrice;
  var validateRisk = OP.validateRisk;
  var validateSourcedAmount = OP.validateSourcedAmount;
  var workerStatus = OP.workerStatus;

  hydrateOpportunities();

  var api = {
    RISK_DIMENSIONS: FALLBACK_RISK_DIMENSIONS,
    VERIFICATION_STATES: FALLBACK_VERIFICATION_STATES,
    FRESHNESSES: FRESHNESSES,
    FORBIDDEN_RETURN_FIELDS: FORBIDDEN_RETURN_FIELDS,
    DEFAULT_MAX_AGE_DAYS: DEFAULT_MAX_AGE_DAYS,
    PIPELINE_STATES: PIPELINE_STATES,
    ELIGIBILITY_STATES: ELIGIBILITY_STATES,
    COST_KINDS: COST_KINDS,
    validateOpportunity: validateOpportunity,
    validateCost: validateCost,
    validateRisk: validateRisk,
    validateSourcedAmount: validateSourcedAmount,
    validatePrice: validatePrice,
    normalizeOpportunity: normalizeOpportunity,
    classifyFreshness: classifyFreshness,
    freshnessLabel: freshnessLabel,
    listOpportunities: listOpportunities,
    getOpportunity: getOpportunity,
    countOpportunities: countOpportunities,
    addOpportunity: addOpportunity,
    resolveOpportunity: resolveOpportunity,
    assignWorker: assignWorker,
    workerStatus: workerStatus,
    blankOpportunity: blankOpportunity,
    pipelineStates: pipelineStates,
    getPipeline: getPipeline,
    canAdvancePipeline: canAdvancePipeline,
    advancePipeline: advancePipeline,
    recordGrossEstimate: recordGrossEstimate,
    checkEligibility: checkEligibility,
    simulateOpportunity: simulateOpportunity,
    listSimulations: listSimulations,
    expectedNet: expectedNet
  };

  global.OpportunityIntelligence = api;

  return api;

})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
