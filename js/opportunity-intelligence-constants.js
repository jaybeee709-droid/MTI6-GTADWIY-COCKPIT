/* MTI6-GTADWIY-COCKPIT — Opportunity Intelligence: constants and vocabularies
 * Part of the js/opportunity-intelligence.js split. Classic script, no import/export:
 * loaded before js/opportunity-intelligence.js in sw.js APP_SHELL order. Registers its
 * functions on the shared window.__MTI6OpportunityIntelligence namespace (OP); the
 * barrel assembles the public surface (global.OpportunityIntelligence (api object)). Move-only split —
 * no behavior change. See js/opportunity-intelligence.js for the file header.
 */

(function (global) {
  "use strict";
  var OP = global.__MTI6OpportunityIntelligence = global.__MTI6OpportunityIntelligence || {};

  var FALLBACK_TRUTH_STATES = ["NOT_CONNECTED", "UNKNOWN", "UNVERIFIED",
    "STALE", "DISABLED", "UNAVAILABLE", "VERIFIED", "LIVE"];

  var FALLBACK_VERIFICATION_STATES = ["UNKNOWN", "DISCOVERED",
    "UNVERIFIED", "VERIFIED", "STALE", "UNAVAILABLE", "NOT_CONNECTED",
    "DISABLED"];

  var FRESH_DAYS = 7;

  var DEFAULT_MAX_AGE_DAYS = 30;

  var FRESHNESSES = ["fresh", "aging", "stale", "unknown"];

  // Opportunity pipeline (Crypto spec §99). PREPARED is the terminal
  // stage in this build — there is no EXECUTED stage here, and the
  // pipeline never advances to SIMULATED except through
  // simulateOpportunity().

  var PIPELINE_STATES = ["DISCOVERED", "IDENTIFIED", "DATA_VERIFIED",
    "ELIGIBILITY_CHECKED", "GROSS_ESTIMATED", "COSTS_ESTIMATED",
    "RISK_ANALYZED", "DEPENDENCIES_CHECKED", "FRESHNESS_CHECKED",
    "SIMULATED", "RANKED", "RECOMMENDED", "PREPARED"];

  var PIPELINE_INDEX = {};

  PIPELINE_STATES.forEach(function (s, i) { PIPELINE_INDEX[s] = i; });

  var GROSS_STAGE_INDEX = PIPELINE_INDEX.GROSS_ESTIMATED;

  // Eligibility outcomes (Wallet spec W5).

  var ELIGIBILITY_STATES = ["POSSIBLE", "ELIGIBLE", "NOT_ELIGIBLE",
    "UNKNOWN"];

  // Canonical cost kinds for expected-net arithmetic. "swap fee" and
  // "trading fee" are the two halves of the spec's "swap/trading
  // fees"; "infrastructure cost", "api cost" and "model cost" are
  // the three halves of "infrastructure/API/model cost".

  var COST_KINDS = ["gas", "protocol fee", "swap fee", "trading fee",
    "slippage", "bridge cost", "borrow cost", "funding cost",
    "performance fee", "infrastructure cost", "api cost", "model cost",
    "exit cost", "other"];

  // Wallet states, in progression order, for the wallet check in
  // checkEligibility (WalletIntelligence.stateAtLeast is used when
  // that module is loaded; this is the identical fallback).

  var WALLET_STATE_ORDER = { DISCONNECTED: 0, DISCOVERED: 1,
    CONNECTED: 2, ACCOUNT_ACCESSED: 3, SIGNING: 4,
    TRANSACTION_APPROVED: 5 };

  // Same secret-key parts as js/knowledge-model.js (normalised the
  // same way: lowercased, dashes/underscores stripped, substring).

  var SECRET_KEY_PARTS = ["seed", "mnemonic", "privatekey", "private_key",
    "apikey", "api_key", "apisecret", "password", "secret"];

  // Return-like field names. Any key normalising to one of these,
  // anywhere on an opportunity record, is rejected: no fabricated
  // returns, ever. Normalisation: lowercase, dashes/underscores
  // stripped. "return" / "returns" / "roi" / "apy" / "profit" /
  // "yield" / "earnings" / "income" / "revenue" are all return
  // claims, not costs, and this module records costs, never returns.

  var FORBIDDEN_RETURN_FIELDS = ["apy", "apypct",
    "annualpercentageyield", "profit", "expectedprofit",
    "projectedprofit", "return", "returns", "expectedreturn",
    "projectedreturn", "roi", "yield", "yieldpct", "earnings",
    "income", "revenue", "expectedyield", "projectedyield"];

  // Score-like field names on a risk entry. Risks are dimensions
  // with notes, never scores.

  var FORBIDDEN_RISK_SCORE_FIELDS = ["score", "riskscore", "rating",
    "weight", "probability", "severity"];

  // CryptoWorld risk vocabulary (19 dimensions). Reused from
  // CryptoWorld.RISK_DIMENSIONS when loaded; this identical list is
  // the fallback when it is not. Free-form dimensions are allowed
  // only with an explanatory note (see validateRisk).

  var FALLBACK_RISK_DIMENSIONS = ["Market risk", "Volatility risk",
    "Liquidation risk", "Smart-contract risk", "Oracle risk",
    "Bridge risk", "Chain/network risk", "Validator risk",
    "Counterparty/custody risk", "Stablecoin/depeg risk",
    "Liquidity risk", "Impermanent-loss risk", "Governance risk",
    "Token risk", "Protocol risk", "Approval/allowance risk",
    "Transaction/gas risk", "Regulatory/restriction status",
    "Data-source risk"];

  // The opportunity list starts EMPTY. Nothing is seeded.

  var OPPORTUNITY_STORE_KEY = "mti6_opportunities_v1";

  var MAX_PERSISTED_OPPORTUNITIES = 200;

  // Register this sibling's shared names on the namespace.
  OP.COST_KINDS = COST_KINDS;
  OP.DEFAULT_MAX_AGE_DAYS = DEFAULT_MAX_AGE_DAYS;
  OP.ELIGIBILITY_STATES = ELIGIBILITY_STATES;
  OP.FALLBACK_RISK_DIMENSIONS = FALLBACK_RISK_DIMENSIONS;
  OP.FALLBACK_VERIFICATION_STATES = FALLBACK_VERIFICATION_STATES;
  OP.FORBIDDEN_RETURN_FIELDS = FORBIDDEN_RETURN_FIELDS;
  OP.FORBIDDEN_RISK_SCORE_FIELDS = FORBIDDEN_RISK_SCORE_FIELDS;
  OP.FRESHNESSES = FRESHNESSES;
  OP.FRESH_DAYS = FRESH_DAYS;
  OP.GROSS_STAGE_INDEX = GROSS_STAGE_INDEX;
  OP.MAX_PERSISTED_OPPORTUNITIES = MAX_PERSISTED_OPPORTUNITIES;
  OP.OPPORTUNITY_STORE_KEY = OPPORTUNITY_STORE_KEY;
  OP.PIPELINE_INDEX = PIPELINE_INDEX;
  OP.PIPELINE_STATES = PIPELINE_STATES;
  OP.SECRET_KEY_PARTS = SECRET_KEY_PARTS;
  OP.WALLET_STATE_ORDER = WALLET_STATE_ORDER;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
