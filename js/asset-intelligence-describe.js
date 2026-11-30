/* MTI6-GTADWIY-COCKPIT — Asset Intelligence: asset descriptions and reconciliation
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
  var ASSETS = AI.ASSETS;
  var NFT_RELATIONSHIP_CLASSES = AI.NFT_RELATIONSHIP_CLASSES;
  var cloneRecord = AI.cloneRecord;
  var getAsset = AI.getAsset;
  var isNonEmptyString = AI.isNonEmptyString;
  var unknownOr = AI.unknownOr;

  function describeStablecoin(assetId) {
    var rec = getAsset(assetId);
    if (!rec) return null;
    var riskState = (rec.riskState && rec.riskState !== "RISK_FREE") ?
      rec.riskState : "UNKNOWN";
    return {
      assetId: rec.assetId,
      assetClass: rec.assetClass || "UNKNOWN",
      referenceAsset: unknownOr(rec.referenceAsset),
      issuer: unknownOr(rec.issuer),
      backingModel: unknownOr(rec.backingModel),
      collateral: unknownOr(rec.collateralModel || rec.collateral),
      reserveRedemptionModel: unknownOr(rec.reserveRedemptionModel),
      nativeNetwork: unknownOr(rec.networkId),
      contractOrMint: unknownOr(rec.contractAddress || rec.mintAddress),
      bridgeWrapper: unknownOr(rec.bridgeRelationship || rec.wrapperRelationship),
      liquidity: "UNKNOWN",
      priceDeviation: "UNKNOWN",
      depegStatus: rec.lifecycleState === "DEPEGGED" ? "DEPEGGED" : "UNKNOWN",
      verificationStatus: rec.verificationStatus || "UNVERIFIED",
      freshness: rec.freshness || "unknown",
      riskState: riskState
    };
  }

  function describeWrappedBridged(assetId) {
    var rec = getAsset(assetId);
    if (!rec) return null;
    return {
      assetId: rec.assetId,
      assetClass: rec.assetClass || "UNKNOWN",
      originalAsset: unknownOr(rec.underlyingAsset),
      originalNetwork: unknownOr(rec.sourceNetwork || rec.underlyingNetwork),
      wrapper: unknownOr(rec.wrapperRelationship),
      bridge: unknownOr(rec.bridgeRelationship),
      destinationNetworkAsset: rec.assetId,
      redemptionDependency: unknownOr(rec.redemptionDependency),
      liquidity: "UNKNOWN",
      securityDependency: unknownOr(rec.securityDependency),
      verificationStatus: rec.verificationStatus || "UNVERIFIED",
      freshness: rec.freshness || "unknown"
    };
  }

  function describeLiquidStaking(assetId) {
    var rec = getAsset(assetId);
    if (!rec) return null;
    return {
      assetId: rec.assetId,
      assetClass: rec.assetClass || "UNKNOWN",
      underlying: unknownOr(rec.underlyingAsset),
      stakedPosition: unknownOr(rec.stakedPosition),
      receiptToken: rec.assetId,
      validatorOperatorDependency: unknownOr(rec.validatorOperatorDependency),
      rewardMechanism: unknownOr(rec.rewardMechanism),
      redemption: unknownOr(rec.redemption || rec.reserveRedemptionModel),
      withdrawalDelay: unknownOr(rec.withdrawalDelay),
      liquidity: "UNKNOWN",
      slashingRisk: unknownOr(rec.slashingRisk),
      protocolRisk: unknownOr(rec.protocolRisk),
      priceDeviation: "UNKNOWN",
      verificationStatus: rec.verificationStatus || "UNVERIFIED",
      freshness: rec.freshness || "unknown"
    };
  }

  function describeLpPosition(assetId) {
    var rec = getAsset(assetId);
    if (!rec) return null;
    return {
      assetId: rec.assetId,
      assetClass: rec.assetClass || "UNKNOWN",
      pool: unknownOr(rec.pool),
      assets: unknownOr(rec.poolAssets),
      weightsRange: unknownOr(rec.weightsRange),
      shareOrNft: unknownOr(rec.shareOrNft),
      fees: unknownOr(rec.fees),
      incentives: unknownOr(rec.incentives),
      liquidityDepth: "UNKNOWN",
      impermanentLossExposure: unknownOr(rec.impermanentLossExposure),
      rangeExposure: unknownOr(rec.rangeExposure),
      withdrawalExitPath: unknownOr(rec.withdrawalExitPath),
      network: unknownOr(rec.networkId),
      protocol: unknownOr(rec.protocol),
      costs: unknownOr(rec.costs),
      // An LP position is NOT a normal token balance: it is a share of
      // a pool, exposed to impermanent loss and to the pool's exit
      // path. It must never be counted as a plain token holding.
      isTokenBalance: false,
      verificationStatus: rec.verificationStatus || "UNVERIFIED",
      freshness: rec.freshness || "unknown"
    };
  }

  // ---- NFT relationship classes ----------------------------------------
  // Assign an NFT relationship class to a registered NFT record.
  // Returns { ok: true, asset } or { ok: false, errors }. The record
  // never carries isCurrency: true afterwards.

  function classifyNft(assetId, relationshipClass) {
    if (!isNonEmptyString(assetId)) {
      return { ok: false, errors: ["classifyNft needs a non-empty assetId."] };
    }
    var stored = ASSETS[assetId];
    if (!stored) {
      return { ok: false, errors: ["Unknown asset id: " + assetId + "."] };
    }
    if (typeof relationshipClass !== "string" ||
        NFT_RELATIONSHIP_CLASSES.indexOf(relationshipClass) === -1) {
      return { ok: false, errors: ["Unknown NFT relationship class: " + relationshipClass + "."] };
    }
    if (stored.assetClass !== undefined && stored.assetClass !== "UNKNOWN" &&
        stored.assetClass !== "nft") {
      return { ok: false, errors: ["classifyNft applies to NFT records; asset \"" + assetId + "\" is class " + stored.assetClass + "."] };
    }
    var next = cloneRecord(stored);
    next.nftRelationshipClass = relationshipClass;
    next.isCurrency = false;
    ASSETS[assetId] = next;
    return { ok: true, asset: cloneRecord(next) };
  }

  // ---- Canonical-vocabulary reconciliation -----------------------------
  // CryptoWorld.ASSET_CLASSES is the canonical vocabulary and the
  // authority. Every spec class added by this unit is listed here with
  // its canonical counterpart, or null when it has none. UNMAPPED is a
  // note, not a new canonical class: nothing here invents or renames a
  // canonical class. The three canonical classes that had no
  // AssetIntelligence counterpart (Yield-bearing assets, Collateral
  // assets, Prediction-market positions) gained one in this unit and
  // are listed as MAPPED.

  var CANONICAL_RECONCILIATION = [
    { specClass: "payment-asset", specLabel: "Payment asset", canonicalClass: null, status: "UNMAPPED" },
    { specClass: "utility-token", specLabel: "Utility token", canonicalClass: null, status: "UNMAPPED" },
    { specClass: "governance-token", specLabel: "Governance token", canonicalClass: "Governance tokens", status: "MAPPED" },
    { specClass: "protocol-token", specLabel: "Protocol token", canonicalClass: null, status: "UNMAPPED" },
    { specClass: "reward-incentive-token", specLabel: "Reward / incentive token", canonicalClass: null, status: "UNMAPPED" },
    { specClass: "exchange-platform-token", specLabel: "Exchange / platform token", canonicalClass: null, status: "UNMAPPED" },
    { specClass: "index-basket-asset", specLabel: "Index / basket asset", canonicalClass: null, status: "UNMAPPED" },
    { specClass: "security-investment-token", specLabel: "Security / investment token", canonicalClass: null, status: "UNMAPPED" },
    { specClass: "ai-compute-asset", specLabel: "AI / compute asset", canonicalClass: null, status: "UNMAPPED" },
    { specClass: "oracle-data-asset", specLabel: "Oracle / data asset", canonicalClass: null, status: "UNMAPPED" },
    { specClass: "storage-network-resource-asset", specLabel: "Storage / network-resource asset", canonicalClass: null, status: "UNMAPPED" },
    { specClass: "compromised-asset", specLabel: "Compromised asset", canonicalClass: null, status: "UNMAPPED" },
    { specClass: "migrated-superseded-asset", specLabel: "Migrated / superseded asset", canonicalClass: null, status: "UNMAPPED" },
    { specClass: "yield-bearing-asset", specLabel: "Yield-bearing asset", canonicalClass: "Yield-bearing assets", status: "MAPPED" },
    { specClass: "collateral-asset", specLabel: "Collateral asset", canonicalClass: "Collateral assets", status: "MAPPED" },
    { specClass: "prediction-market-position", specLabel: "Prediction-market position", canonicalClass: "Prediction-market positions", status: "MAPPED" }
  ];

  function canonicalReconciliation() {
    return cloneRecord(CANONICAL_RECONCILIATION);
  }

  // Register this sibling's shared names on the namespace.
  AI.CANONICAL_RECONCILIATION = CANONICAL_RECONCILIATION;
  AI.canonicalReconciliation = canonicalReconciliation;
  AI.classifyNft = classifyNft;
  AI.describeLiquidStaking = describeLiquidStaking;
  AI.describeLpPosition = describeLpPosition;
  AI.describeStablecoin = describeStablecoin;
  AI.describeWrappedBridged = describeWrappedBridged;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
