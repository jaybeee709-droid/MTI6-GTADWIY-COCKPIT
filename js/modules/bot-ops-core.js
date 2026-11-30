/* MTI6-GTADWIY-COCKPIT — Bot Operations: module state, canonical roster, task templates
 * Part of the js/modules/bot-ops.js split. Classic script, no
 * import/export: loaded before js/modules/bot-ops.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6BotOps
 * namespace (G); the barrel assembles the public surface.
 * Move-only split — no behavior change. See js/modules/bot-ops.js for
 * the file header.
 */
(function (global) {
  "use strict";
  var U = global.U;
  if (!U) return;
  var G = global.__MTI6BotOps = global.__MTI6BotOps || {};


  G.MODE_KEY = "mti6_botops_mode_v1";
  G.detailBox = null;
  G.currentRoot = null;
  G.selectedSlotId = null;
  G.selectedWorkerId = null;
  // One confirmation message per template panel (same message
  // pattern in both): a creation confirms in the panel it came from.
  G.lastWalletTemplateMessage = "";
  G.lastCryptoTemplateMessage = "";

  // ---- Canonical roster fallback ---------------------------------------
  // Used ONLY when TribePrincipals is not loaded. Same ids, names and
  // Revelation 7 order as js/tribe-principals.js — never a different
  // roster. Every fallback principal starts UNASSIGNED with null
  // role/task and empty history.
  G.CANONICAL_PRINCIPALS = [
    { id: "tribe-judah", displayName: "JUDAH", order: 1 },
    { id: "tribe-reuben", displayName: "REUBEN", order: 2 },
    { id: "tribe-gad", displayName: "GAD", order: 3 },
    { id: "tribe-asher", displayName: "ASHER", order: 4 },
    { id: "tribe-naphtali", displayName: "NAPHTALI", order: 5 },
    { id: "tribe-manasseh", displayName: "MANASSEH", order: 6 },
    { id: "tribe-simeon", displayName: "SIMEON", order: 7 },
    { id: "tribe-levi", displayName: "LEVI", order: 8 },
    { id: "tribe-issachar", displayName: "ISSACHAR", order: 9 },
    { id: "tribe-zebulun", displayName: "ZEBULUN", order: 10 },
    { id: "tribe-joseph", displayName: "JOSEPH", order: 11 },
    { id: "tribe-benjamin", displayName: "BENJAMIN", order: 12 }
  ];

  // ---- Wallet task templates (from the governing Wallet spec) ----------
  // Templates only: no task exists until one is created through
  // BotOpsModel.createWorkerTask. Roles are BotOpsModel role labels.
  G.WALLET_TASK_TEMPLATES = [
    { key: "monitor-wallet", title: "Monitor wallet", role: "Monitoring",
      description: "Watch a wallet for changes and report what is actually observed — never a fabricated balance or movement." },
    { key: "verify-balance-data", title: "Verify balance data", role: "Analysis",
      description: "Check reported balance data against its source and record whether it verified, not a new balance." },
    { key: "classify-asset", title: "Classify asset", role: "Analysis",
      description: "Classify an asset into the known taxonomy from real evidence; unknown stays unknown." },
    { key: "inspect-position", title: "Inspect position", role: "Analysis",
      description: "Inspect a position's real recorded state — size, venue and source — without inventing one." },
    { key: "analyze-opportunity", title: "Analyze opportunity", role: "Research",
      description: "Analyse an opportunity from real evidence; eligibility stays UNKNOWN without evidence." },
    { key: "check-gas", title: "Check gas", role: "Analysis",
      description: "Check the gas cost of a route from a real source; no cost is ever assumed or zeroed." },
    { key: "simulate-route", title: "Simulate route", role: "Routing",
      description: "Simulate a route in simulation state only — a simulation is never presented as an execution." },
    { key: "security-investigation", title: "Security investigation", role: "Security",
      description: "Investigate a security signal with provenance; findings are descriptive only, never transactional." }
  ];

  // ---- Crypto task templates (Crypto spec C7, §99-12) ------------------
  // Templates only: no task exists until one is created through
  // BotOpsModel.createWorkerTask. One template per crypto analysis
  // role (js/crypto-bot-assignments.js). Roles are BotOpsModel role
  // labels: each crypto role maps to the closest of the 8 closed
  // labels (Research, Risk, Yield, Routing, Security, Builder,
  // Analysis, Monitoring); the crypto role is kept on cryptoRole so
  // the mapping never loses which analysis role the task is for.
  G.CRYPTO_TASK_TEMPLATES = [
    { key: "crypto-asset", title: "Analyze asset", role: "Analysis", cryptoRole: "asset",
      description: "Analyse a crypto asset from real evidence — never an invented balance, price, or holding." },
    { key: "crypto-network", title: "Analyze network", role: "Analysis", cryptoRole: "network",
      description: "Analyse a network from real evidence — never an invented chain state or activity count." },
    { key: "crypto-protocol", title: "Analyze protocol", role: "Research", cryptoRole: "protocol",
      description: "Analyse a protocol from real evidence — never an invented yield, rate, or eligibility." },
    { key: "crypto-liquidity", title: "Analyze liquidity", role: "Analysis", cryptoRole: "liquidity",
      description: "Analyse liquidity from real evidence — never an invented depth, rate, or slippage figure." },
    { key: "crypto-market", title: "Analyze market", role: "Research", cryptoRole: "market",
      description: "Analyse a market from real evidence — never an invented price, volume, or trend." },
    { key: "crypto-risk", title: "Analyze risk", role: "Risk", cryptoRole: "risk",
      description: "Analyse risk as risk DIMENSIONS only, never scores — record which dimensions apply and what is unknown about each." },
    { key: "crypto-cost", title: "Analyze cost", role: "Analysis", cryptoRole: "cost",
      description: "Analyse cost from real evidence using the approved cost vocabulary (labels only, UNKNOWN never becomes zero)." },
    { key: "crypto-wallet", title: "Analyze wallet", role: "Monitoring", cryptoRole: "wallet",
      description: "Analyse a wallet relationship from real evidence — never an invented balance or movement, never a seed phrase or private key." },
    { key: "crypto-opportunity-discovery", title: "Discover opportunity", role: "Research", cryptoRole: "opportunity-discovery",
      description: "Discover a candidate opportunity from real evidence only — a candidate is unverified until checked, never a promised return." },
    { key: "crypto-opportunity-verification", title: "Verify opportunity", role: "Analysis", cryptoRole: "opportunity-verification",
      description: "Verify a discovered opportunity against its sources and record whether it verified, with evidence." },
    { key: "crypto-routing", title: "Analyze route", role: "Routing", cryptoRole: "routing",
      description: "Analyse a route from real evidence — a route analysis is never an execution, and simulation is never presented as execution." },
    { key: "crypto-bridge", title: "Analyze bridge", role: "Routing", cryptoRole: "bridge",
      description: "Analyse a bridge from real evidence — never an invented bridge rate, time, or safety claim." },
    { key: "crypto-lending", title: "Analyze lending", role: "Analysis", cryptoRole: "lending",
      description: "Analyse a lending activity from real evidence — never an invented rate, APY, or guaranteed return." },
    { key: "crypto-staking", title: "Analyze staking", role: "Yield", cryptoRole: "staking",
      description: "Analyse a staking activity from real evidence — never an invented reward rate or guaranteed return." },
    { key: "crypto-restaking", title: "Analyze restaking", role: "Yield", cryptoRole: "restaking",
      description: "Analyse a restaking activity from real evidence — never an invented reward rate or guaranteed return." },
    { key: "crypto-yield", title: "Analyze yield", role: "Yield", cryptoRole: "yield",
      description: "Analyse a yield activity from real evidence — never an invented APY, rate, or guaranteed earning." },
    { key: "crypto-derivatives", title: "Analyze derivatives", role: "Analysis", cryptoRole: "derivatives",
      description: "Analyse a derivatives activity from real evidence — never an invented price, leverage outcome, or guaranteed profit." },
    { key: "crypto-synthetic", title: "Analyze synthetic asset", role: "Analysis", cryptoRole: "synthetic",
      description: "Analyse a synthetic asset from real evidence — never an invented peg, backing, or safety claim." },
    { key: "crypto-rwa", title: "Analyze real-world asset", role: "Research", cryptoRole: "rwa",
      description: "Analyse a real-world-asset activity from real evidence — never an invented backing, value, or legal claim." },
    { key: "crypto-nft", title: "Analyze NFT activity", role: "Research", cryptoRole: "nft",
      description: "Analyse an NFT activity from real evidence — never an invented price, rarity, or value." },
    { key: "crypto-depin", title: "Analyze DePIN activity", role: "Research", cryptoRole: "depin",
      description: "Analyse a DePIN activity from real evidence — never an invented reward rate or guaranteed earning." },
    { key: "crypto-oracle", title: "Analyze oracle", role: "Security", cryptoRole: "oracle",
      description: "Analyse an oracle from real evidence — never an invented price feed or trust claim; oracle manipulation is THREAT knowledge, never a strategy." },
    { key: "crypto-btcfi", title: "Analyze BTCFi activity", role: "Research", cryptoRole: "btcfi",
      description: "Analyse a BTCFi activity from real evidence — never an invented rate or guaranteed return." },
    { key: "crypto-provider", title: "Analyze provider", role: "Monitoring", cryptoRole: "provider",
      description: "Analyse a data provider from real evidence — a provider check is never a claim that its data is verified." },
    { key: "crypto-security-intelligence", title: "Security intelligence", role: "Security", cryptoRole: "security-intelligence",
      description: "Analyse a security signal from real evidence with provenance — findings are descriptive only, never transactional." }
  ];
})(window);
