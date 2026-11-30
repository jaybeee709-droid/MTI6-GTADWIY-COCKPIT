/* MTI6-GTADWIY-COCKPIT — Asset Intelligence foundation (continuous campaign)
 *
 * Extensible runtime registry of asset CLASSES (not individual assets):
 * what kind of thing an asset is, how classes relate to each other, and
 * how to classify an asset descriptor without ever identifying it by
 * ticker alone. Read-only reference layer: no prices, no APYs, no
 * opportunities, no network calls, no secrets, no execution.
 *
 * Rules, fail-closed throughout:
 *   - Classes only. No individual asset is hard-coded here (no BTC,
 *     ETH, or any other named asset as data). A class describes a
 *     structure/mechanism, never a specific coin or token.
 *   - classify() NEVER identifies an asset by ticker alone. It needs
 *     at least two independent identity signals (chain/network +
 *     contract address, or chain + name + source, and so on). Ticker /
 *     symbol never counts as an identity signal. Insufficient identity
 *     returns class UNKNOWN / verificationStatus UNVERIFIED with a
 *     clear reason.
 *   - Verification/freshness/truth states come from the Truth
 *     vocabulary (js/truth.js, loaded before this file). Nothing is
 *     marked VERIFIED without provenance (a source AND a timestamp);
 *     a VERIFIED claim without both is downgraded to UNVERIFIED.
 *   - validateAssetDescriptor() rejects secret-looking fields and
 *     ticker-only identification, following the secret-rejection
 *     pattern of js/knowledge-model.js.
 *   - INFORMATIONAL never implies TRANSACTIONAL. Classifying an asset
 *     is not authorization or capability to move it.
 *
 * Depends on js/truth.js only (for the shared truth vocabulary).
 * Pure functions: no DOM, no network, no secrets, no storage.
 *
 * Asset-domains extension (Wallet spec W4 / Crypto spec §99-4):
 * 15 further classes, an asset lifecycle with a validated transition
 * table, an asset identity registry (registerAsset), domain models for
 * stablecoins / wrapped-bridged / liquid-staking / LP positions, NFT
 * relationship classes, and a canonical-vocabulary reconciliation
 * against CryptoWorld.ASSET_CLASSES (the canonical vocabulary is the
 * authority; UNMAPPED entries are notes, never new canonical classes).
 * isTransactionallyAuthorized() is ALWAYS false in this build.
 
 *
 * Split barrel: the implementation now lives in focused sibling
 * classic scripts (js/asset-intelligence-*.js) registered on the shared
 * window.__MTI6AssetIntelligence namespace; this file keeps the public entry point(s)
 * and the public object. Move-only split — no behavior change.
 * Sibling load order is set in sw.js APP_SHELL (siblings before barrel).
 */
var AssetIntelligence = (function (global) {
  "use strict";
  var AI = global.__MTI6AssetIntelligence = global.__MTI6AssetIntelligence || {};

  // Shared names defined by the sibling scripts (aliases).
  var CANONICAL_RECONCILIATION = AI.CANONICAL_RECONCILIATION;
  var CLASSES = AI.CLASSES;
  var CLASS_SIGNALS = AI.CLASS_SIGNALS;
  var CONFIDENCES = AI.CONFIDENCES;
  var DEFAULT_MAX_AGE_DAYS = AI.DEFAULT_MAX_AGE_DAYS;
  var IDENTITY_FIELDS = AI.IDENTITY_FIELDS;
  var LIFECYCLE_STATES = AI.LIFECYCLE_STATES;
  var LIFECYCLE_TRANSITIONS = AI.LIFECYCLE_TRANSITIONS;
  var NFT_RELATIONSHIP_CLASSES = AI.NFT_RELATIONSHIP_CLASSES;
  var RISK_STATES = AI.RISK_STATES;
  var allowedTransitions = AI.allowedTransitions;
  var assetIds = AI.assetIds;
  var canonicalReconciliation = AI.canonicalReconciliation;
  var classIds = AI.classIds;
  var classify = AI.classify;
  var classifyFreshness = AI.classifyFreshness;
  var classifyNft = AI.classifyNft;
  var derivedClasses = AI.derivedClasses;
  var describeLiquidStaking = AI.describeLiquidStaking;
  var describeLpPosition = AI.describeLpPosition;
  var describeStablecoin = AI.describeStablecoin;
  var describeWrappedBridged = AI.describeWrappedBridged;
  var freshnessLabel = AI.freshnessLabel;
  var getAsset = AI.getAsset;
  var getClass = AI.getClass;
  var identitySignals = AI.identitySignals;
  var isDerivativeOf = AI.isDerivativeOf;
  var isTransactionallyAuthorized = AI.isTransactionallyAuthorized;
  var lifecycleStates = AI.lifecycleStates;
  var listAssets = AI.listAssets;
  var listClasses = AI.listClasses;
  var nftRelationshipClasses = AI.nftRelationshipClasses;
  var registerAsset = AI.registerAsset;
  var relatedClasses = AI.relatedClasses;
  var splitSourcesOf = AI.splitSourcesOf;
  var transitionAsset = AI.transitionAsset;
  var underlyingOf = AI.underlyingOf;
  var validateAssetDescriptor = AI.validateAssetDescriptor;
  var validateAssetRecord = AI.validateAssetRecord;
  var validateClassRecord = AI.validateClassRecord;

  var api = {
    CLASSES: CLASSES,
    CLASS_SIGNALS: CLASS_SIGNALS,
    CONFIDENCES: CONFIDENCES,
    IDENTITY_FIELDS: IDENTITY_FIELDS,
    LIFECYCLE_STATES: LIFECYCLE_STATES,
    LIFECYCLE_TRANSITIONS: LIFECYCLE_TRANSITIONS,
    RISK_STATES: RISK_STATES,
    NFT_RELATIONSHIP_CLASSES: NFT_RELATIONSHIP_CLASSES,
    CANONICAL_RECONCILIATION: CANONICAL_RECONCILIATION,
    getClass: getClass,
    listClasses: listClasses,
    classIds: classIds,
    underlyingOf: underlyingOf,
    splitSourcesOf: splitSourcesOf,
    derivedClasses: derivedClasses,
    isDerivativeOf: isDerivativeOf,
    relatedClasses: relatedClasses,
    identitySignals: identitySignals,
    classify: classify,
    classifyFreshness: classifyFreshness,
    freshnessLabel: freshnessLabel,
    validateAssetDescriptor: validateAssetDescriptor,
    validateClassRecord: validateClassRecord,
    lifecycleStates: lifecycleStates,
    allowedTransitions: allowedTransitions,
    transitionAsset: transitionAsset,
    isTransactionallyAuthorized: isTransactionallyAuthorized,
    registerAsset: registerAsset,
    validateAssetRecord: validateAssetRecord,
    getAsset: getAsset,
    listAssets: listAssets,
    assetIds: assetIds,
    describeStablecoin: describeStablecoin,
    describeWrappedBridged: describeWrappedBridged,
    describeLiquidStaking: describeLiquidStaking,
    describeLpPosition: describeLpPosition,
    nftRelationshipClasses: nftRelationshipClasses,
    classifyNft: classifyNft,
    canonicalReconciliation: canonicalReconciliation,
    DEFAULT_MAX_AGE_DAYS: DEFAULT_MAX_AGE_DAYS
  };

  global.AssetIntelligence = api;

  return api;

})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
