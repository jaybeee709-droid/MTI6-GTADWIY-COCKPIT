/* MTI6-GTADWIY-COCKPIT — Asset Intelligence: constants, truth helpers, class index and signals
 * Part of the js/asset-intelligence.js split. Classic script, no import/export:
 * loaded before js/asset-intelligence.js in sw.js APP_SHELL order. Registers its
 * functions on the shared window.__MTI6AssetIntelligence namespace (AI); the
 * barrel assembles the public surface (global.AssetIntelligence (api object)). Move-only split —
 * no behavior change. See js/asset-intelligence.js for the file header.
 */

(function (global) {
  "use strict";
  var AI = global.__MTI6AssetIntelligence = global.__MTI6AssetIntelligence || {};

  // Shared names defined by earlier siblings (aliases; the
  // definitions live on the shared namespace).
  var CLASSES = AI.CLASSES;

  var FALLBACK_TRUTH_STATES = ["NOT_CONNECTED", "UNKNOWN", "UNVERIFIED",
    "STALE", "DISABLED", "UNAVAILABLE", "VERIFIED", "LIVE"];

  var CONFIDENCES = ["low", "medium", "high", "unknown"];

  var FRESH_DAYS = 7;

  var DEFAULT_MAX_AGE_DAYS = 30;

  // Same secret-key parts as js/knowledge-model.js (normalised the
  // same way: lowercased, dashes/underscores stripped, substring).

  var SECRET_KEY_PARTS = ["seed", "mnemonic", "privatekey", "private_key",
    "apikey", "api_key", "apisecret", "password", "secret"];

  // Identity signals: fields that independently help identify an
  // asset. Ticker / symbol is deliberately NOT in this list: tickers
  // are ambiguous and reused across chains and assets.

  var IDENTITY_FIELDS = ["chain", "network", "contractAddress", "address",
    "name", "source", "protocol"];

  function truth() { return global.Truth || null; }

  function knownVerificationStates() {
    var states = [];
    var t = truth();
    if (t && t.TRUTH_STATES) states = states.concat(t.TRUTH_STATES);
    if (global.CryptoWorld && global.CryptoWorld.VERIFICATION_STATES) {
      states = states.concat(global.CryptoWorld.VERIFICATION_STATES);
    }
    if (!states.length) states = FALLBACK_TRUTH_STATES.slice();
    return states;
  }

  // ---- Asset-class registry -------------------------------------------
  // Each class: id, label, description (one sentence), traits
  // (distinguishing features), relationships (edges to other classes).
  // Relationship types:
  //   "underlying" — this class is built on / represents a claim on
  //                  the target class (the derivation edge).
  //   "splits"     — this class splits the target class into parts
  //                  (principal / yield); a derivation edge as well.
  //   "related"    — a notable non-derivation link; NOT a derivation.

  var CLASS_BY_ID = {};

  CLASSES.forEach(function (c) { CLASS_BY_ID[c.id] = c; });

  // Class-distinguishing signals. A descriptor carries these as boolean
  // fields (isWrapped, isLP, ...) or as entries in a `hints` array
  // (e.g. ["wrapped"], ["lp", "pool"]). A generic "token" hint is NOT
  // a signal: nearly every class is a token, so it cannot distinguish.

  var CLASS_SIGNALS = {
    "native-currency": { fields: ["isNative"], hints: ["native", "gas-token", "base-currency"] },
    "token": { fields: ["isToken"], hints: [] },
    "stablecoin": { fields: ["isStablecoin", "isPegged"], hints: ["stablecoin", "pegged", "stable"] },
    "wrapped-asset": { fields: ["isWrapped"], hints: ["wrapped"] },
    "bridged-asset": { fields: ["isBridged"], hints: ["bridged", "bridge"] },
    "liquid-staking-asset": { fields: ["isLiquidStaking"], hints: ["liquid-staking", "liquidstaking", "lst"] },
    "restaking-asset": { fields: ["isRestaking"], hints: ["restaking", "restaked", "lrt"] },
    "receipt-token": { fields: ["isReceipt"], hints: ["receipt", "receipt-token"] },
    "lp-position": { fields: ["isLP", "isLiquidityPosition"], hints: ["lp", "liquidity-pool", "liquidity-position", "pool-share"] },
    "vault-asset": { fields: ["isVault"], hints: ["vault", "vault-share"] },
    "principal-yield-asset": { fields: ["isPrincipalYield", "isPrincipal", "isYieldToken"], hints: ["principal-yield", "principal", "yield-token", "yield-split"] },
    "synthetic-asset": { fields: ["isSynthetic"], hints: ["synthetic", "synth"] },
    "derivative": { fields: ["isDerivative"], hints: ["derivative", "future", "option", "perpetual"] },
    "nft": { fields: ["isNFT"], hints: ["nft", "non-fungible"] },
    "rwa-tokenized-asset": { fields: ["isRWA", "isTokenized"], hints: ["rwa", "tokenized", "real-world-asset"] },
    "depin-asset": { fields: ["isDePIN"], hints: ["depin", "physical-infrastructure"] },
    "gamefi-asset": { fields: ["isGameFi"], hints: ["gamefi", "game", "gaming"] },
    "socialfi-asset": { fields: ["isSocialFi"], hints: ["socialfi", "creator-token", "social-token"] },
    "btcfi-asset": { fields: ["isBTCFi"], hints: ["btcfi", "bitcoin-fi"] },
    "credit-lending-asset": { fields: ["isCredit", "isLending"], hints: ["credit", "lending", "loan"] },
    "distressed-depegged-asset": { fields: ["isDistressed", "isDepegged"], hints: ["distressed", "depegged", "depeg"] },
    "experimental-emerging-asset": { fields: ["isExperimental"], hints: ["experimental", "emerging", "unclassified"] },
    "governance-token": { fields: ["isGovernance"], hints: ["governance", "dao-token"] },
    "payment-asset": { fields: ["isPayment"], hints: ["payment", "payment-token", "settlement"] },
    "utility-token": { fields: ["isUtility"], hints: ["utility", "utility-token"] },
    "protocol-token": { fields: ["isProtocolToken"], hints: ["protocol-token", "protocol"] },
    "reward-incentive-token": { fields: ["isReward", "isIncentive"], hints: ["reward", "incentive", "reward-token", "incentive-token"] },
    "exchange-platform-token": { fields: ["isExchangeToken", "isPlatformToken"], hints: ["exchange-token", "platform-token", "exchange", "platform"] },
    "index-basket-asset": { fields: ["isIndex", "isBasket"], hints: ["index", "basket", "index-token", "basket-token"] },
    "security-investment-token": { fields: ["isSecurityToken", "isInvestmentToken"], hints: ["security-token", "investment-token", "security", "equity-token"] },
    "ai-compute-asset": { fields: ["isAICompute"], hints: ["ai-compute", "compute", "ai-token", "gpu-token"] },
    "oracle-data-asset": { fields: ["isOracle", "isDataToken"], hints: ["oracle", "oracle-token", "data-token"] },
    "storage-network-resource-asset": { fields: ["isStorage", "isNetworkResource"], hints: ["storage", "storage-token", "network-resource"] },
    "compromised-asset": { fields: ["isCompromised"], hints: ["compromised", "hacked", "exploited"] },
    "migrated-superseded-asset": { fields: ["isMigrated", "isSuperseded"], hints: ["migrated", "superseded", "migration"] },
    "yield-bearing-asset": { fields: ["isYieldBearing"], hints: ["yield-bearing", "yieldbearing"] },
    "collateral-asset": { fields: ["isCollateral"], hints: ["collateral", "collateral-asset"] },
    "prediction-market-position": { fields: ["isPredictionMarket"], hints: ["prediction-market", "prediction", "event-market"] }
  };

  // Standard-based hints: a token standard alone never identifies an
  // asset, but some standards are class-distinguishing. ERC-20 is
  // deliberately absent: it is shared by too many classes to mean one.

  var STANDARD_SIGNALS = {
    "erc-721": "nft",
    "erc721": "nft",
    "erc-1155": "nft",
    "erc1155": "nft",
    "erc-4626": "vault-asset",
    "erc4626": "vault-asset"
  };

  // Register this sibling's shared names on the namespace.
  AI.CLASS_BY_ID = CLASS_BY_ID;
  AI.CLASS_SIGNALS = CLASS_SIGNALS;
  AI.CONFIDENCES = CONFIDENCES;
  AI.DEFAULT_MAX_AGE_DAYS = DEFAULT_MAX_AGE_DAYS;
  AI.FRESH_DAYS = FRESH_DAYS;
  AI.IDENTITY_FIELDS = IDENTITY_FIELDS;
  AI.SECRET_KEY_PARTS = SECRET_KEY_PARTS;
  AI.STANDARD_SIGNALS = STANDARD_SIGNALS;
  AI.knownVerificationStates = knownVerificationStates;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
