/* MTI6-GTADWIY-COCKPIT — Asset Intelligence: asset classes, part 2 (credit/lending to prediction-market)
 * Part of the js/asset-intelligence.js split. Classic script, no import/export:
 * loaded before js/asset-intelligence.js in sw.js APP_SHELL order. Registers its
 * functions on the shared window.__MTI6AssetIntelligence namespace (AI); the
 * barrel assembles the public surface (global.AssetIntelligence (api object)). Move-only split —
 * no behavior change. See js/asset-intelligence.js for the file header.
 */

(function (global) {
  "use strict";
  var AI = global.__MTI6AssetIntelligence = global.__MTI6AssetIntelligence || {};

  AI.CLASSES = AI.CLASSES.concat([
    {
      id: "credit-lending-asset",
      label: "Credit / lending asset",
      description: "An asset representing a loan, credit line, or lending position, with borrower and lender roles and repayment terms.",
      traits: ["Represents a loan, credit line, or lending position", "Defined by borrower, lender, and repayment terms",
        "Exposed to borrower default and collateral risk", "May be tokenized for transfer or trading"],
      relationships: [
        { type: "underlying", target: "token", note: "Lending positions commonly involve tokens." },
        { type: "underlying", target: "stablecoin", note: "Loans are commonly denominated in stablecoins." },
        { type: "underlying", target: "receipt-token", note: "Supplied assets are commonly evidenced by receipt tokens." }
      ]
    },
    {
      id: "distressed-depegged-asset",
      label: "Distressed / depegged asset",
      description: "An asset trading far from its stated peg or reference value, or otherwise impaired, described here as a condition rather than an issuance mechanism.",
      traits: ["Trading far from its stated peg or reference value", "A condition, not an issuance mechanism",
        "Often paired with impaired redemption or backing", "May recover, persist, or fail; no outcome is assumed"],
      relationships: [
        { type: "underlying", target: "stablecoin", note: "Most commonly a stablecoin that has lost its peg." },
        { type: "underlying", target: "token", note: "May be a token trading far from its reference value." },
        { type: "underlying", target: "synthetic-asset", note: "May be a synthetic whose backing or oracle has failed." }
      ]
    },
    {
      id: "experimental-emerging-asset",
      label: "Experimental / emerging asset",
      description: "A newly discovered asset class or mechanism that does not yet fit an established class and awaits classification.",
      traits: ["Newly discovered or newly proposed", "Does not yet fit an established class",
        "Insufficient information to classify confidently", "Awaiting owner review and classification"],
      relationships: []
    },
    {
      id: "governance-token",
      label: "Governance token",
      description: "A token conferring voting rights over a protocol or DAO, letting holders propose and decide changes.",
      traits: ["Confers voting rights", "Issued by a protocol or DAO",
        "Votes carry weight per the protocol's rules", "May also carry economic rights, but voting is the distinguishing trait"],
      relationships: [
        { type: "underlying", target: "token", note: "Governance rights are issued as a fungible token." }
      ]
    },
    // ---- Asset-domains extension (Wallet spec W4 / Crypto spec §99-4) --
    // New classes below are spec classes, NOT canonical CryptoWorld
    // classes: each carries canonicalMapping null (UNMAPPED) unless the
    // canonical vocabulary has a matching label. See
    // canonicalReconciliation() for the full mapping table. No class
    // here is an individual asset: classes describe structure only.
    {
      id: "payment-asset",
      label: "Payment asset",
      description: "A token used primarily to pay for goods, services, or settlement between parties.",
      traits: ["Used as a medium of exchange", "Accepted for payment or settlement",
        "Value depends on acceptance, not on a yield mechanism", "Fungible and transferable"],
      relationships: [
        { type: "underlying", target: "token", note: "Payment assets are issued as fungible tokens." },
        { type: "related", target: "stablecoin", note: "Stablecoins are commonly used as payment assets." }
      ],
      canonicalMapping: null
    },
    {
      id: "utility-token",
      label: "Utility token",
      description: "A token that grants access to, or use of, a protocol's services, features, or resources.",
      traits: ["Grants access to a service or feature", "Spent or held to use the protocol",
        "Value depends on the service it unlocks", "Issued by the protocol it serves"],
      relationships: [
        { type: "underlying", target: "token", note: "Utility rights are issued as a fungible token." },
        { type: "related", target: "protocol-token", note: "A protocol's own token commonly also carries utility." }
      ],
      canonicalMapping: null
    },
    {
      id: "protocol-token",
      label: "Protocol token",
      description: "A token issued by a protocol that represents participation in, or a claim tied to, the protocol itself.",
      traits: ["Issued by the protocol itself", "Represents participation in the protocol",
        "Distinct from a token that only unlocks one service", "May carry governance or economic rights"],
      relationships: [
        { type: "underlying", target: "token", note: "Protocol participation is issued as a fungible token." },
        { type: "related", target: "utility-token", note: "Protocol tokens commonly also carry utility." },
        { type: "related", target: "governance-token", note: "Protocol tokens commonly also carry voting rights." }
      ],
      canonicalMapping: null
    },
    {
      id: "reward-incentive-token",
      label: "Reward / incentive token",
      description: "A token distributed as a reward or incentive for participation, contribution, or usage.",
      traits: ["Distributed as a reward or incentive", "Earned by participation or contribution",
        "Issued on a schedule or per action", "May also be usable as a payment or utility token"],
      relationships: [
        { type: "underlying", target: "token", note: "Rewards and incentives are issued as fungible tokens." },
        { type: "related", target: "utility-token", note: "Reward tokens commonly also carry utility." }
      ],
      canonicalMapping: null
    },
    {
      id: "exchange-platform-token",
      label: "Exchange / platform token",
      description: "A token issued by an exchange or platform, commonly used for fee discounts, access, or platform benefits.",
      traits: ["Issued by an exchange or platform", "Commonly used for fee discounts or access",
        "Value depends on the platform and its users", "May carry governance or revenue-share claims"],
      relationships: [
        { type: "underlying", target: "token", note: "Exchange and platform benefits are issued as fungible tokens." },
        { type: "related", target: "utility-token", note: "Exchange tokens commonly also carry utility." }
      ],
      canonicalMapping: null
    },
    {
      id: "index-basket-asset",
      label: "Index / basket asset",
      description: "A token representing a share in a basket or index of underlying assets, tracking their combined value.",
      traits: ["Represents a share in a basket or index", "Tracks the combined value of the underlying assets",
        "Redeemable for the underlying basket per its mechanism", "Rebalanced per the index rules"],
      relationships: [
        { type: "underlying", target: "token", note: "Index and basket shares are issued as fungible tokens." },
        { type: "related", target: "synthetic-asset", note: "Index assets and synthetics both track a reference value." }
      ],
      canonicalMapping: null
    },
    {
      id: "security-investment-token",
      label: "Security / investment token",
      description: "A token representing a regulated security or investment interest, such as equity or debt, subject to transfer restrictions.",
      traits: ["Represents a security or investment interest", "Subject to transfer restrictions",
        "Depends on an issuer and a legal structure", "Value tracks the underlying security, not only the market"],
      relationships: [
        { type: "underlying", target: "token", note: "Security and investment interests are issued as tokens." },
        { type: "related", target: "rwa-tokenized-asset", note: "Security tokens are commonly tokenized real-world assets." }
      ],
      canonicalMapping: null
    },
    {
      id: "ai-compute-asset",
      label: "AI / compute asset",
      description: "A token tied to artificial-intelligence or compute services, rewarding or paying for model inference, training, or compute capacity.",
      traits: ["Tied to AI or compute services", "Rewards or pays for inference, training, or capacity",
        "Value depends on real compute demand", "Issued by the network or protocol providing the service"],
      relationships: [
        { type: "underlying", target: "token", note: "AI and compute access is issued as a token." },
        { type: "related", target: "depin-asset", note: "Compute networks are commonly decentralized physical-infrastructure networks." }
      ],
      canonicalMapping: null
    },
    {
      id: "oracle-data-asset",
      label: "Oracle / data asset",
      description: "A token tied to an oracle or data service, rewarding data provision or paying for verified off-chain data.",
      traits: ["Tied to an oracle or data service", "Rewards data provision or pays for verified data",
        "Value depends on data demand and correctness", "Exposed to oracle and data-source risk"],
      relationships: [
        { type: "underlying", target: "token", note: "Oracle and data access is issued as a token." },
        { type: "related", target: "depin-asset", note: "Data networks are commonly decentralized physical-infrastructure networks." }
      ],
      canonicalMapping: null
    },
    {
      id: "storage-network-resource-asset",
      label: "Storage / network-resource asset",
      description: "A token tied to a storage or network-resource service, rewarding or paying for storage capacity, bandwidth, or other shared resources.",
      traits: ["Tied to storage or a shared network resource", "Rewards or pays for capacity or bandwidth",
        "Value depends on real resource demand", "Issued by the network providing the resource"],
      relationships: [
        { type: "underlying", target: "token", note: "Storage and resource access is issued as a token." },
        { type: "related", target: "depin-asset", note: "Storage networks are commonly decentralized physical-infrastructure networks." }
      ],
      canonicalMapping: null
    },
    {
      id: "compromised-asset",
      label: "Compromised asset",
      description: "An asset whose issuer, contract, or backing is known to be compromised, described here as a condition rather than an issuance mechanism.",
      traits: ["Issuer, contract, or backing is known to be compromised", "A condition, not an issuance mechanism",
        "Redemption, backing, or control may be impaired", "No recovery is assumed"],
      relationships: [
        { type: "underlying", target: "token", note: "Most commonly a token whose contract or issuer is compromised." },
        { type: "related", target: "stablecoin", note: "May be a stablecoin whose backing or issuer is compromised." },
        { type: "related", target: "distressed-depegged-asset", note: "A compromised asset commonly also trades far from its reference value." }
      ],
      canonicalMapping: null
    },
    {
      id: "migrated-superseded-asset",
      label: "Migrated / superseded asset",
      description: "An asset that has been replaced by a newer contract or version through migration, described here as a condition rather than an issuance mechanism.",
      traits: ["Replaced by a newer contract or version", "A condition, not an issuance mechanism",
        "The old representation may stop being honoured", "Migration terms come from the issuer, never assumed"],
      relationships: [
        { type: "underlying", target: "token", note: "Most commonly a token replaced by a newer contract." },
        { type: "related", target: "compromised-asset", note: "Migration sometimes follows a compromise; the two conditions stay distinct." }
      ],
      canonicalMapping: null
    },
    {
      id: "yield-bearing-asset",
      label: "Yield-bearing asset",
      description: "An asset that accrues yield or rewards while held, through staking, lending, or a vault mechanism.",
      traits: ["Accrues yield or rewards while held", "Yield comes from staking, lending, or a vault mechanism",
        "The yield mechanism is the distinguishing trait", "No yield rate is stated or promised here"],
      relationships: [
        { type: "related", target: "liquid-staking-asset", note: "Liquid-staking assets are one kind of yield-bearing asset." },
        { type: "related", target: "receipt-token", note: "Yield-bearing receipt tokens evidence a yield-bearing deposit." },
        { type: "related", target: "vault-asset", note: "Vault shares are commonly yield-bearing." }
      ],
      canonicalMapping: "Yield-bearing assets"
    },
    {
      id: "collateral-asset",
      label: "Collateral asset",
      description: "An asset pledged as collateral to secure a loan, position, or obligation, retrievable only when the obligation is settled.",
      traits: ["Pledged as collateral for an obligation", "Retrievable only when the obligation is settled",
        "Exposed to liquidation if the obligation fails", "A role an asset plays, not an issuance mechanism"],
      relationships: [
        { type: "related", target: "token", note: "Tokens are commonly pledged as collateral." },
        { type: "related", target: "stablecoin", note: "Stablecoins are commonly pledged as collateral." },
        { type: "related", target: "native-currency", note: "Native currencies are commonly pledged as collateral." }
      ],
      canonicalMapping: "Collateral assets"
    },
    {
      id: "prediction-market-position",
      label: "Prediction-market position",
      description: "A position in a prediction or event market representing a stake on a stated outcome, settled when the event resolves.",
      traits: ["A stake on a stated outcome", "Settled when the event resolves",
        "Value depends on the outcome and the market", "Exposed to resolution and oracle risk"],
      relationships: [
        { type: "related", target: "token", note: "Prediction positions are commonly issued as tokens." },
        { type: "related", target: "derivative", note: "Prediction positions and derivatives both derive value from a reference event." }
      ],
      canonicalMapping: "Prediction-market positions"
    }
  ]);

})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
