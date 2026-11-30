/* MTI6-GTADWIY-COCKPIT — Asset Intelligence: asset classes, part 1 (native currency to BTCFi)
 * Part of the js/asset-intelligence.js split. Classic script, no import/export:
 * loaded before js/asset-intelligence.js in sw.js APP_SHELL order. Registers its
 * functions on the shared window.__MTI6AssetIntelligence namespace (AI); the
 * barrel assembles the public surface (global.AssetIntelligence (api object)). Move-only split —
 * no behavior change. See js/asset-intelligence.js for the file header.
 */

(function (global) {
  "use strict";
  var AI = global.__MTI6AssetIntelligence = global.__MTI6AssetIntelligence || {};

  var CLASSES = [
    {
      id: "native-currency",
      label: "Native currency",
      description: "A blockchain's own currency, issued by the chain protocol itself and used to pay network fees.",
      traits: ["Pays network gas and fees", "Issued by the chain protocol itself",
        "Has no contract address", "Fungible and divisible"],
      relationships: [
        { type: "related", target: "wrapped-asset", note: "Native currencies are commonly wrapped into fungible tokens for use in contracts." },
        { type: "related", target: "liquid-staking-asset", note: "Native currencies are commonly staked, with liquid-staking assets issued against the stake." }
      ]
    },
    {
      id: "token",
      label: "Token",
      description: "A fungible asset issued by a smart contract on a chain, identified by its contract address.",
      traits: ["Issued by a smart contract", "Identified by a contract address",
        "Fungible and transferable", "Lives on one chain unless bridged or wrapped"],
      relationships: []
    },
    {
      id: "stablecoin",
      label: "Stablecoin",
      description: "A token designed to hold a stable value relative to a stated reference, such as a fiat currency.",
      traits: ["Stated peg or reference value", "Backed by reserves, collateral, or an algorithm",
        "Redeemable or convertible per its mechanism", "Exposed to depeg risk"],
      relationships: [
        { type: "underlying", target: "token", note: "A stablecoin is issued as a fungible token." },
        { type: "related", target: "distressed-depegged-asset", note: "A stablecoin that loses its peg is described by the distressed/depegged class." }
      ]
    },
    {
      id: "wrapped-asset",
      label: "Wrapped asset",
      description: "A token that represents another asset one-to-one, minted when the underlying asset is locked and burned when it is released.",
      traits: ["One-to-one claim on a locked underlying asset", "Minted on lock, burned on release",
        "Custodial or contract-held backing", "Trades under its own contract address"],
      relationships: [
        { type: "underlying", target: "native-currency", note: "Wraps a chain's native currency for use in contracts." },
        { type: "underlying", target: "token", note: "Wraps a token from its home chain or form." }
      ]
    },
    {
      id: "bridged-asset",
      label: "Bridged asset",
      description: "A token minted on a destination chain to represent an asset locked on a source chain, moved through a bridge.",
      traits: ["Minted on a destination chain against a lock elsewhere", "Depends on a bridge and its validators or contracts",
        "Carries bridge risk in addition to asset risk", "May differ in name or symbol from the source asset"],
      relationships: [
        { type: "underlying", target: "native-currency", note: "Bridges a native currency across chains." },
        { type: "underlying", target: "token", note: "Bridges a token across chains." },
        { type: "underlying", target: "stablecoin", note: "Bridges a stablecoin across chains." }
      ]
    },
    {
      id: "liquid-staking-asset",
      label: "Liquid-staking asset",
      description: "A tradable receipt token issued against staked native currency, letting the holder keep liquidity while the stake earns yield.",
      traits: ["Receipt for staked native currency", "Tradable while the stake remains locked",
        "Accrues staking yield", "Redeemable for the staked asset per its mechanism"],
      relationships: [
        { type: "underlying", target: "native-currency", note: "Represents staked native currency." }
      ]
    },
    {
      id: "restaking-asset",
      label: "Restaking asset",
      description: "An already-staked asset restaked to secure additional services or networks, adding further slashing exposure.",
      traits: ["Restakes an already-staked asset", "Secures additional services beyond the home chain",
        "Adds slashing exposure from each secured service", "Built on a liquid-staking asset or a direct stake"],
      relationships: [
        { type: "underlying", target: "liquid-staking-asset", note: "Restakes a liquid-staking asset." },
        { type: "underlying", target: "native-currency", note: "Restakes a direct native-currency stake." }
      ]
    },
    {
      id: "receipt-token",
      label: "Receipt token",
      description: "A token evidencing a deposit or claim in a vault, lending pool, or strategy, redeemable for the underlying position.",
      traits: ["Evidences a deposit or claim", "Issued by a vault, pool, or strategy contract",
        "Redeemable for the underlying position", "May accrue yield while held"],
      relationships: [
        { type: "underlying", target: "vault-asset", note: "A vault share is commonly issued as a receipt token." },
        { type: "related", target: "credit-lending-asset", note: "Lending pools issue receipt tokens against supplied assets." },
        { type: "related", target: "lp-position", note: "Liquidity-pool shares are commonly issued as receipt tokens." }
      ]
    },
    {
      id: "lp-position",
      label: "LP position",
      description: "A liquidity-provider position in a pool, representing a share of the pooled assets and the fees they earn.",
      traits: ["Share of a liquidity pool", "Earns a share of pool fees",
        "Exposed to impermanent loss against the pooled assets", "May be represented by a receipt token"],
      relationships: [
        { type: "underlying", target: "token", note: "Pools hold tokens supplied by providers." },
        { type: "underlying", target: "stablecoin", note: "Pools commonly pair a token with a stablecoin." },
        { type: "underlying", target: "native-currency", note: "Pools commonly pair a token with the native currency." }
      ]
    },
    {
      id: "vault-asset",
      label: "Vault asset",
      description: "A tokenized share in a managed vault or strategy that deploys deposited assets according to the vault's rules.",
      traits: ["Share in a managed vault or strategy", "Deploys deposits per the vault's rules",
        "Value tracks the vault's holdings and performance", "Commonly issued as a receipt token"],
      relationships: [
        { type: "underlying", target: "token", note: "Vaults deploy deposited tokens." },
        { type: "underlying", target: "lp-position", note: "Vaults commonly deploy into liquidity positions." },
        { type: "related", target: "receipt-token", note: "Vault shares are commonly issued as receipt tokens." }
      ]
    },
    {
      id: "principal-yield-asset",
      label: "Principal/yield asset",
      description: "One side of a split yield-bearing asset, representing either the principal claim or the yield claim, but not both.",
      traits: ["One side of a principal/yield split", "Principal side redeems the underlying at maturity",
        "Yield side collects the yield until maturity", "Trades separately from its counterpart side"],
      relationships: [
        { type: "underlying", target: "liquid-staking-asset", note: "Splits a liquid-staking asset into principal and yield." },
        { type: "underlying", target: "receipt-token", note: "Splits a yield-bearing receipt token into principal and yield." },
        { type: "underlying", target: "vault-asset", note: "Splits a yield-bearing vault share into principal and yield." },
        { type: "splits", target: "liquid-staking-asset", note: "A principal/yield pair splits a liquid-staking asset." },
        { type: "splits", target: "receipt-token", note: "A principal/yield pair splits a yield-bearing receipt token." },
        { type: "splits", target: "vault-asset", note: "A principal/yield pair splits a yield-bearing vault share." }
      ]
    },
    {
      id: "synthetic-asset",
      label: "Synthetic asset",
      description: "A token that tracks the value of another asset, index, or market without holding the tracked thing itself.",
      traits: ["Tracks a reference value without holding it", "Backed by collateral, a position, or a mechanism",
        "Exposed to oracle and collateral risk", "Redeemable or settled per its mechanism"],
      relationships: [
        { type: "underlying", target: "token", note: "Synthetics commonly track a token's value." },
        { type: "underlying", target: "native-currency", note: "Synthetics commonly track a native currency's value." },
        { type: "related", target: "derivative", note: "Synthetics and derivatives both derive value from a reference." }
      ]
    },
    {
      id: "derivative",
      label: "Derivative",
      description: "A contract whose value derives from an underlying asset or market, such as a future, option, or perpetual position.",
      traits: ["Value derives from an underlying asset or market", "Defined by contract terms, not by holding the asset",
        "May carry leverage, expiry, or funding terms", "Settled in an asset rather than the underlying itself"],
      relationships: [
        { type: "underlying", target: "token", note: "Derivatives commonly reference a token." },
        { type: "underlying", target: "native-currency", note: "Derivatives commonly reference a native currency." },
        { type: "underlying", target: "synthetic-asset", note: "Derivatives may reference a synthetic asset." }
      ]
    },
    {
      id: "nft",
      label: "NFT",
      description: "A non-fungible token representing a unique item, identified by its contract address and token id.",
      traits: ["Non-fungible and unique", "Identified by contract address plus token id",
        "Carries metadata describing the item", "Not interchangeable with another token of the same contract"],
      relationships: []
    },
    {
      id: "rwa-tokenized-asset",
      label: "RWA / tokenized asset",
      description: "A token representing ownership of, or a claim on, an off-chain real-world asset such as property, debt, or commodities.",
      traits: ["Represents an off-chain real-world asset", "Depends on an issuer, custodian, or legal structure",
        "May carry transfer restrictions", "Value tracks the off-chain asset, not only the market"],
      relationships: [
        { type: "related", target: "token", note: "Tokenized real-world assets are issued as tokens." }
      ]
    },
    {
      id: "depin-asset",
      label: "DePIN asset",
      description: "A token tied to a decentralized physical-infrastructure network, rewarding participants who provide hardware or services.",
      traits: ["Tied to a physical-infrastructure network", "Rewards hardware or service provision",
        "Value depends on real-world network usage", "Issued by the network's protocol"],
      relationships: [
        { type: "underlying", target: "token", note: "DePIN rewards and access are issued as tokens." }
      ]
    },
    {
      id: "gamefi-asset",
      label: "GameFi asset",
      description: "A token or in-game item used inside a game or virtual world, earned or spent through gameplay.",
      traits: ["Used inside a game or virtual world", "Earned, spent, or traded through gameplay",
        "May be a fungible token or a unique item", "Value depends on the game's economy and players"],
      relationships: [
        { type: "underlying", target: "token", note: "GameFi currencies are issued as tokens." },
        { type: "underlying", target: "nft", note: "GameFi items are commonly issued as NFTs." }
      ]
    },
    {
      id: "socialfi-asset",
      label: "SocialFi asset",
      description: "A token or item tied to a creator, community, or social graph, granting access, influence, or a share of creator value.",
      traits: ["Tied to a creator, community, or social graph", "Grants access, influence, or a share of value",
        "Value depends on the creator or community", "May be a fungible token or a unique item"],
      relationships: [
        { type: "underlying", target: "token", note: "SocialFi assets are commonly issued as tokens." },
        { type: "underlying", target: "nft", note: "SocialFi items are commonly issued as NFTs." }
      ]
    },
    {
      id: "btcfi-asset",
      label: "BTCFi asset",
      description: "An asset built on or around Bitcoin, using Bitcoin as settlement, security, or collateral for additional functionality.",
      traits: ["Built on or around Bitcoin", "Uses Bitcoin as settlement, security, or collateral",
        "Adds functionality Bitcoin alone does not provide", "Exposed to Bitcoin's chain and market risk"],
      relationships: [
        { type: "underlying", target: "native-currency", note: "BTCFi is built on Bitcoin as the native currency." },
        { type: "underlying", target: "token", note: "BTCFi assets are commonly issued as tokens on Bitcoin layers." }
      ]
    },
  ];

  // Register this sibling's shared names on the namespace.
  AI.CLASSES = CLASSES;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
