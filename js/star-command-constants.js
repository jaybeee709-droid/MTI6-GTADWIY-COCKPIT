/* MTI6-GTADWIY-COCKPIT — Star command: constants and match patterns
 * Part of the js/star-command.js split. Classic script, no import/export:
 * loaded before js/star-command.js in sw.js APP_SHELL order. Registers its
 * functions on the shared window.__MTI6StarCommand namespace (SC); the
 * barrel assembles the public surface (global.StarCommand (parseCommand/classify/execute/getAuditLog/clearAuditLog/getStatusText/hasTransactionalCapability + constants)). Move-only split —
 * no behavior change. See js/star-command.js for the file header.
 */

(function (global) {
  "use strict";
  var SC = global.__MTI6StarCommand = global.__MTI6StarCommand || {};

  var INTENTS = {
    NAVIGATION: "NAVIGATION",
    SEARCH: "SEARCH",
    KNOWLEDGE: "KNOWLEDGE",
    EXPLAIN: "EXPLAIN",
    OPEN: "OPEN",
    COMPARE: "COMPARE",
    STATUS: "STATUS",
    BOT: "BOT",
    WORKER: "WORKER",
    SETTINGS: "SETTINGS",
    ANALYTICS: "ANALYTICS",
    RESEARCH: "RESEARCH",
    MONITOR: "MONITOR",
    WALLET: "WALLET",
    CRYPTO: "CRYPTO",
    APPROVAL_REQUIRED: "APPROVAL_REQUIRED",
    UNAVAILABLE: "UNAVAILABLE"
  };

  var PERMISSIONS = {
    INFORMATIONAL: "INFORMATIONAL",
    NAVIGATIONAL: "NAVIGATIONAL",
    READ_ONLY: "READ_ONLY",
    ASSISTED: "ASSISTED",
    APPROVAL_REQUIRED: "APPROVAL_REQUIRED",
    TRANSACTIONAL: "TRANSACTIONAL",
    UNAVAILABLE: "UNAVAILABLE"
  };

  var AUDIT_KEY = "mti6_command_audit_v1";

  var AUDIT_MAX = 200;

  var TRANSACTIONAL_UNAVAILABLE =
    "UNAVAILABLE — no transactional capability exists in this cockpit";

  // The 20 known routes (same set as js/app.js ROUTES). Navigation may
  // only ever target one of these; anything else is an unknown route.

  var ROUTES = {
    dashboard: { label: "Cockpit Status", aliases: ["cockpit status", "cockpit", "dashboard"] },
    vault: { label: "Knowledge", aliases: ["knowledge", "knowledge vault", "vault"] },
    tasks: { label: "Mission Control — Tasks", aliases: ["mission control tasks", "mission control", "tasks"] },
    projects: { label: "Mission Control — Projects", aliases: ["mission control projects", "projects"] },
    expenses: { label: "Resource Tracker", aliases: ["resource tracker", "expenses", "spending"] },
    globe: { label: "World Globe", aliases: ["world globe", "globe", "home"] },
    crypto: { label: "Crypto Market", aliases: ["crypto market", "crypto"] },
    "crypto-world": { label: "Crypto World", aliases: ["crypto world"] },
    "bot-ops": { label: "Bot Operations", aliases: ["bot operations", "bot ops"] },
    wallets: { label: "Wallets", aliases: ["wallets", "wallet"] },
    opportunities: { label: "Opportunities", aliases: ["opportunities"] },
    earn: { label: "Earnings", aliases: ["earnings", "earn"] },
    positions: { label: "Positions & Assets", aliases: ["positions and assets", "positions", "assets"] },
    encyclopedia: { label: "Encyclopedia", aliases: ["encyclopedia"] },
    operations: { label: "Operations", aliases: ["operations"] },
    accounts: { label: "Accounts & Finance", aliases: ["accounts and finance", "accounts"] },
    web: { label: "Web — Bot Work", aliases: ["web bot work", "web"] },
    analytics: { label: "Data Analytics", aliases: ["data analytics", "analytics"] },
    security: { label: "Security & Bot Style", aliases: ["security and bot style", "security"] },
    settings: { label: "Settings", aliases: ["settings"] }
  };

  // Words that name a financial execution. Gerunds are included so
  // "start staking my tokens" is caught, but a definition question
  // ("what is staking") is guarded out before this test runs — asking
  // what something is is not asking to do it. "Bridge" / "bridging"
  // is a financial execution too (moving assets cross-chain), so a
  // bridge question with an actor ("bridge my ETH") fails closed
  // like every other execution word.

  var TRANSACTIONAL_RE = /\b(buy|buying|sell|selling|trade|trading|swap|swapping|stake|staking|lend|lending|borrow|borrowing|bridge|bridging|claim|claiming|withdraw|withdrawing)\b|\bsend money\b|\bsend\b[^.]{0,40}\b(bitcoin|btc|eth|sol|crypto|tokens?|coins?|money)\b/;

  var APPROVAL_RE = /\b(deploy|deploying|github|pull request|merge|commit|push|delegate|delegating|assign\b[^.]{0,30}\bworker|create (a )?worker|code change|change the code|update the code|fix the code)\b/;

  // Transaction-like words the verb list misses: "send $500" names an
  // amount, not an asset word, and "cash out" is a withdrawal phrase.
  // Both stay TRANSACTIONAL and fail closed like every other
  // execution word. Kept narrow (an amount or "cash out" must be
  // present) so "send a message" is not misread as a payment.

  var TRANSACTIONAL_SEND_AMOUNT_RE = /\bsend\b[^.]{0,40}(\$|€|£|usd|eur|gbp)?\s?\d/;

  var TRANSACTIONAL_CASHOUT_RE = /\bcash(ing)?\s*out\b|\bcashout\b/;

  // Cost vocabulary (Wallet spec W11 / D4). UNKNOWN is a state, never
  // a zero: a cost entry is either { kind, state: "UNKNOWN" } or a
  // sourced value, never an invented number.

  var COST_VOCABULARY = ["NETWORK_GAS_COST", "PROTOCOL_FEE",
    "TRADING_SWAP_FEE", "SLIPPAGE", "BORROW_COST", "FUNDING_COST",
    "BRIDGE_COST", "PERFORMANCE_FEE", "INFRASTRUCTURE_COST",
    "EXIT_COST", "UNKNOWN"];

  // Wallet read commands. Each maps to a walletAction; dispatchWallet
  // reads the real registries (typeof-guarded) and reports honest
  // empty states. "balance" is a read, not an execution: with nothing
  // connected it answers NOT_CONNECTED, never a number.

  var WALLET_ACTIONS = {
    LIST: "list",
    STATUS: "status",
    BALANCE: "balance",
    ASSETS: "assets",
    POSITIONS: "positions",
    OPPORTUNITIES: "opportunities",
    ANALYZE: "analyze",
    NETWORK_HEALTH: "networkHealth",
    COSTS: "costs",
    SIMULATE: "simulate"
  };

  // Crypto World read commands (Crypto spec C8). Each maps to a
  // cryptoAction; dispatchCrypto reads the real registries
  // (typeof-guarded) and reports honest empty states. A definition
  // question stays a question: only a crypto-world-scoped phrasing
  // ("what is staking in crypto world") is a CRYPTO explain — a plain
  // "what is staking" stays KNOWLEDGE, as before. "Opportunities for
  // X" stays WALLET; only "opportunities involving X" is CRYPTO.

  var CRYPTO_ACTIONS = {
    EXPLAIN: "explain",
    TYPES_UNDER: "typesUnder",
    STRATEGIES_UNDER: "strategiesUnder",
    ASSET_NETWORK: "assetNetwork",
    POSITION: "position",
    OPPORTUNITIES: "opportunities",
    RISK_COMPARE: "riskCompare",
    BLOCKED_REASONS: "blockedReasons",
    BOT_ASSIGNMENTS: "botAssignments"
  };

  // Read-only GitHub activity is a scout question, not a GitHub action.

  var GITHUB_ACTIVITY_RE = /\b(github|repo)\b[^.]{0,30}\b(activity|commits?)\b|recent commits/;

  var STATUS_RE = /\bstatus\b|how are you|what'?s connected|what is connected|are you (connected|online|there|working)|what'?s your status|are we connected/;

  var NAV_RE = /^(go to|goto|take me to|navigate to|open|show me|show|bring me to|go)\b/;

  var SEARCH_RE = /\b(search|find|look up|lookup)\b/;

  var EXPLAIN_RE = /^(what is|what are|what'?s|what does|explain|tell me about|define|how does|how do|how is)\b|\b(tell me about|explain)\b/;

  var QUESTION_RE = /^(what|which|how|why|when|where|explain|tell me|define)\b/;

  var ACTOR_RE = /\b(i|me|my|mine)\b/;

  var BARE_AMBIGUOUS = ["do it", "that one", "this one", "do that", "yes", "ok", "okay", "go ahead", "do it now", "that", "this", "it", "huh"];

  // Register this sibling's shared names on the namespace.
  SC.ACTOR_RE = ACTOR_RE;
  SC.APPROVAL_RE = APPROVAL_RE;
  SC.AUDIT_KEY = AUDIT_KEY;
  SC.AUDIT_MAX = AUDIT_MAX;
  SC.BARE_AMBIGUOUS = BARE_AMBIGUOUS;
  SC.COST_VOCABULARY = COST_VOCABULARY;
  SC.CRYPTO_ACTIONS = CRYPTO_ACTIONS;
  SC.EXPLAIN_RE = EXPLAIN_RE;
  SC.GITHUB_ACTIVITY_RE = GITHUB_ACTIVITY_RE;
  SC.INTENTS = INTENTS;
  SC.NAV_RE = NAV_RE;
  SC.PERMISSIONS = PERMISSIONS;
  SC.QUESTION_RE = QUESTION_RE;
  SC.ROUTES = ROUTES;
  SC.SEARCH_RE = SEARCH_RE;
  SC.STATUS_RE = STATUS_RE;
  SC.TRANSACTIONAL_CASHOUT_RE = TRANSACTIONAL_CASHOUT_RE;
  SC.TRANSACTIONAL_RE = TRANSACTIONAL_RE;
  SC.TRANSACTIONAL_SEND_AMOUNT_RE = TRANSACTIONAL_SEND_AMOUNT_RE;
  SC.TRANSACTIONAL_UNAVAILABLE = TRANSACTIONAL_UNAVAILABLE;
  SC.WALLET_ACTIONS = WALLET_ACTIONS;
})(window);
