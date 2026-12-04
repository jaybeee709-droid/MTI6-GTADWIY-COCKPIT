/* MTI6-GTADWIY-COCKPIT — Entity Batch 3 data (Morpho + SparkLend, Dec 4, 2026)
 * The third canonical entity batch: 2 protocols — 2 records.
 * Created under the owner's Dec 4 ~16:36 EST authorization of the
 * generator amendment ("Authorize the generator amendment"): the
 * entity generators load this batch and assert 26 + 22 + 2 = 50
 * entities (11 chains / 18 assets / 21 protocols). WIRED WITH
 * IMPORT ENABLED: registered in js/encyclopedia-import-batches.js
 * ENTITY_BATCH_ENABLED ("entity-batch-3": true) under the same
 * authorization, so the import leg performs writes/registrations
 * exactly as for Batch 1/2.
 *
 * Shape: `records` are the canonical Crypto World store records
 * (registries assets / chains / protocols); `networks`, `assets`
 * and `protocols` are the matching runtime-module records with the
 * SAME ids, registered by the encyclopedia import gate's
 * dual-registration step (canonical identity stays authoritative;
 * module registration is derived state). Identity foundation only:
 * no prices, APY/APR, TVL, balances, holdings, earnings, market
 * data, or live claims anywhere in this file. Every record is
 * UNVERIFIED. The Stablecoin E-Mode Borrowing strategy
 * (strategy-collateralized-borrowing-efficiency-mode-borrowing-
 * stablecoin-e-mode-borrowing) is deliberately NOT linked in
 * activityRefs — open owner decision, not adopted.
 */
(function (global) {
  "use strict";
  global.EncyclopediaEntityBatch3 = {
 "assets": [],
 "batch": "entity-batch-3",
 "kind": "entity",
 "label": "Entity Batch 3 — Morpho + SparkLend (2 entities)",
 "networks": [],
 "protocols": [
  {
   "activities": [
    "type-asset-lending-curated-lending-vault",
    "strategy-asset-lending-curated-lending-vault-curator-managed-lending-allocation",
    "strategy-asset-lending-curated-lending-vault-multi-market-lending-allocation",
    "strategy-asset-lending-curated-lending-vault-lending-vault-reallocation",
    "type-asset-lending-stablecoin-lending",
    "strategy-asset-lending-stablecoin-lending-diversified-stablecoin-lending",
    "type-btcfi-bitcoin-linked-lending-market",
    "strategy-btcfi-bitcoin-linked-lending-market-bitcoin-lending-allocation",
    "strategy-asset-lending-pooled-lending-market-variable-rate-supply",
    "strategy-collateralized-borrowing-pooled-overcollateralized-borrowing-variable-rate-borrowing"
   ],
   "category": "LENDING",
   "description": "Morpho is an open credit network for overcollateralized lending and borrowing, built around isolated lending markets and vaults. Curator-managed vaults allocate supplied assets across isolated markets, each pairing a single collateral asset with a single loan asset.",
   "name": "Morpho",
   "networks": [
    "ethereum-mainnet",
    "base-mainnet"
   ],
   "protocolId": "protocol-morpho",
   "securityState": "UNKNOWN",
   "source": "owner-seed",
   "strategies": [],
   "types": [],
   "verificationStatus": "UNVERIFIED"
  },
  {
   "activities": [
    "type-asset-lending-stablecoin-lending",
    "type-asset-lending-pooled-lending-market",
    "strategy-asset-lending-stablecoin-lending-diversified-stablecoin-lending",
    "strategy-asset-lending-pooled-lending-market-utilization-aware-lending",
    "major-collateralized-borrowing",
    "type-collateralized-borrowing-multi-collateral-borrowing",
    "type-collateralized-borrowing-pooled-overcollateralized-borrowing",
    "type-collateralized-borrowing-efficiency-mode-borrowing",
    "strategy-collateralized-borrowing-pooled-overcollateralized-borrowing-conservative-ltv-borrowing",
    "strategy-collateralized-borrowing-pooled-overcollateralized-borrowing-variable-rate-borrowing",
    "strategy-collateralized-borrowing-multi-collateral-borrowing-health-factor-buffer-management",
    "type-btcfi-bitcoin-linked-lending-market",
    "strategy-btcfi-bitcoin-linked-lending-market-bitcoin-lending-allocation",
    "strategy-collateralized-borrowing-multi-collateral-borrowing-collateral-allocation",
    "strategy-collateralized-borrowing-pooled-overcollateralized-borrowing-collateral-diversification"
   ],
   "category": "LENDING",
   "description": "SparkLend is Spark's permissionless lending market for supplying assets, borrowing against collateral, and managing lending positions, integrated with the Spark/Sky ecosystem.",
   "name": "SparkLend",
   "networks": [
    "ethereum-mainnet"
   ],
   "protocolId": "protocol-sparklend",
   "securityState": "UNKNOWN",
   "source": "owner-seed",
   "strategies": [],
   "types": [],
   "verificationStatus": "UNVERIFIED"
  }
 ],
 "records": [
  {
   "activityRefs": [
    "type-asset-lending-curated-lending-vault",
    "strategy-asset-lending-curated-lending-vault-curator-managed-lending-allocation",
    "strategy-asset-lending-curated-lending-vault-multi-market-lending-allocation",
    "strategy-asset-lending-curated-lending-vault-lending-vault-reallocation",
    "type-asset-lending-stablecoin-lending",
    "strategy-asset-lending-stablecoin-lending-diversified-stablecoin-lending",
    "type-btcfi-bitcoin-linked-lending-market",
    "strategy-btcfi-bitcoin-linked-lending-market-bitcoin-lending-allocation",
    "strategy-asset-lending-pooled-lending-market-variable-rate-supply",
    "strategy-collateralized-borrowing-pooled-overcollateralized-borrowing-variable-rate-borrowing"
   ],
   "definition": "Morpho is an open credit network for overcollateralized lending and borrowing, built around isolated lending markets and vaults. Curator-managed vaults allocate supplied assets across isolated markets, each pairing a single collateral asset with a single loan asset.",
   "id": "protocol-morpho",
   "importBatch": "entity-batch-3",
   "lastReviewedAt": "2026-12-04",
   "networkRefs": [
    "ethereum-mainnet",
    "base-mainnet"
   ],
   "registry": "protocols",
   "source": "owner-seed",
   "title": "Morpho",
   "verificationStatus": "UNVERIFIED"
  },
  {
   "activityRefs": [
    "type-asset-lending-stablecoin-lending",
    "type-asset-lending-pooled-lending-market",
    "strategy-asset-lending-stablecoin-lending-diversified-stablecoin-lending",
    "strategy-asset-lending-pooled-lending-market-utilization-aware-lending",
    "major-collateralized-borrowing",
    "type-collateralized-borrowing-multi-collateral-borrowing",
    "type-collateralized-borrowing-pooled-overcollateralized-borrowing",
    "type-collateralized-borrowing-efficiency-mode-borrowing",
    "strategy-collateralized-borrowing-pooled-overcollateralized-borrowing-conservative-ltv-borrowing",
    "strategy-collateralized-borrowing-pooled-overcollateralized-borrowing-variable-rate-borrowing",
    "strategy-collateralized-borrowing-multi-collateral-borrowing-health-factor-buffer-management",
    "type-btcfi-bitcoin-linked-lending-market",
    "strategy-btcfi-bitcoin-linked-lending-market-bitcoin-lending-allocation",
    "strategy-collateralized-borrowing-multi-collateral-borrowing-collateral-allocation",
    "strategy-collateralized-borrowing-pooled-overcollateralized-borrowing-collateral-diversification"
   ],
   "definition": "SparkLend is Spark's permissionless lending market for supplying assets, borrowing against collateral, and managing lending positions, integrated with the Spark/Sky ecosystem.",
   "id": "protocol-sparklend",
   "importBatch": "entity-batch-3",
   "lastReviewedAt": "2026-12-04",
   "networkRefs": [
    "ethereum-mainnet"
   ],
   "registry": "protocols",
   "source": "owner-seed",
   "title": "SparkLend",
   "verificationStatus": "UNVERIFIED"
  }
 ]
};
})(window);
