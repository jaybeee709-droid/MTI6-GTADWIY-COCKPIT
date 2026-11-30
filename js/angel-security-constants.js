/* MTI6-GTADWIY-COCKPIT — Angel Security: constants, domains, alert classes and vocabularies
 * Part of the js/angel-security.js split. Classic script, no import/export:
 * loaded before js/angel-security.js in sw.js APP_SHELL order. Registers its
 * functions on the shared window.__MTI6AngelSecurity namespace (AN); the
 * barrel assembles the public surface (global.AngelSecurity (object literal)). Move-only split —
 * no behavior change. See js/angel-security.js for the file header.
 */

(function (global) {
  "use strict";
  var AN = global.__MTI6AngelSecurity = global.__MTI6AngelSecurity || {};

  var STORE_KEY = "mti6_angel_security_v1";

  var MAX_ALERTS = 100;

  var MAX_ANGELS = 50;

  // ---- Security domains (registry, not a population limit) -------------

  var DOMAINS = [
    {
      id: "CYBER_IDENTITY",
      label: "Cyber Identity",
      description: "Identity and account security: credential exposure, account takeover signals, phishing and impersonation targeting the owner or the cockpit.",
      typicalSignals: [
        "Unrecognised sign-in attempt on a connected account",
        "Credential appearing in a breach report",
        "Phishing message impersonating a service the owner uses",
        "Unexpected permission or access grant on an account"
      ]
    },
    {
      id: "BLOCKCHAIN_CONTRACT",
      label: "Blockchain Contract",
      description: "Smart-contract and on-chain risk: contract behaviour, oracle and resolution integrity, and predatory on-chain execution patterns.",
      typicalSignals: [
        "Oracle price feed deviating from independent sources",
        "Contract interaction requesting unexpected approvals",
        "Resolution or settlement outcome inconsistent with its inputs",
        "Predatory execution pattern (for example sandwiching) observed on a route the owner uses"
      ]
    },
    {
      id: "FINANCIAL_WALLET",
      label: "Financial Wallet",
      description: "Wallet and funds safety: unauthorised movement, drainer or approval abuse, and wallet-connection risk. Descriptive only — this module never signs, sends, or moves funds.",
      typicalSignals: [
        "Unexpected token approval request",
        "Wallet connection to an unverified site or contract",
        "Unexplained balance change with no owner action recorded",
        "Drainer-style approval pattern on a connected wallet"
      ]
    },
    {
      id: "SYSTEM_PROVIDER_INFRASTRUCTURE",
      label: "System & Provider Infrastructure",
      description: "Infrastructure the cockpit depends on: hosting, deployment, gateway and provider availability, and the integrity of the app itself.",
      typicalSignals: [
        "Hosting or deployment provider outage affecting the preview",
        "Gateway returning unexpected errors",
        "App shell or cached asset failing integrity expectations",
        "Provider status page reporting an incident for a service in use"
      ]
    }
  ];

  // ---- Alert lifecycle (strict allowlist — no dismissed state, no
  // shortcuts). VERIFYING -> DETECTED is the only backward step: it
  // means "needs more evidence", not "dismissed".

  var ALERT_STATES = [
    "DETECTED",
    "VERIFYING",
    "CONFIRMED",
    "ACTIVE",
    "MITIGATING",
    "RESOLVED",
    "POST_INCIDENT_REVIEW"
  ];

  var ALERT_TRANSITIONS = {
    DETECTED: ["VERIFYING"],
    VERIFYING: ["CONFIRMED", "DETECTED"],
    CONFIRMED: ["ACTIVE"],
    ACTIVE: ["MITIGATING"],
    MITIGATING: ["RESOLVED"],
    RESOLVED: ["POST_INCIDENT_REVIEW"],
    POST_INCIDENT_REVIEW: []
  };

  // Severity set aligned to the owner spec (§44 Master Bot Workforce
  // spec): INFORMATIONAL / CAUTION / HIGH / CRITICAL, plus UNKNOWN
  // for unset. LOW maps to INFORMATIONAL and MEDIUM maps to CAUTION;
  // LOW and MEDIUM are NOT accepted severities in this module.

  var SEVERITIES = ["INFORMATIONAL", "CAUTION", "HIGH", "CRITICAL", "UNKNOWN"];

  // Severity order for escalation only. UNKNOWN is not a rank: an
  // UNKNOWN alert may be escalated to any ranked severity, but a
  // ranked severity may only move upward.

  var SEVERITY_RANK = { INFORMATIONAL: 1, CAUTION: 2, HIGH: 3, CRITICAL: 4 };

  // ---- Alert-class registry (25 classes from the owner spec, plus
  // the Angel Crypto + Wallet Security Hooks extension: 12 more
  // canonical classes and 1 alias entry, for 38 registry entries /
  // 37 canonical classes) --------
  // Each class carries its default security domain and default
  // severity. createAlert defaults domain/severity from the class
  // when they are not explicitly given. UNKNOWN_CLASS is NOT a
  // registry class: it is the explicit "could not be classified from
  // the evidence" marker used by reportSignal, recorded with a note.
  // An alias entry carries aliasOf and resolves to its canonical
  // class: createAlert and reportSignal store the canonical id, so
  // one concept never becomes two classes.

  var ALERT_CLASSES = [
    { id: "PROVIDER_DOWN", label: "Provider down", description: "A provider the cockpit depends on is down or unreachable.", defaultDomain: "SYSTEM_PROVIDER_INFRASTRUCTURE", defaultSeverity: "HIGH" },
    { id: "AUTH_FAILURE", label: "Authentication failure", description: "Authentication failed or an account-access signal indicates a possible takeover.", defaultDomain: "CYBER_IDENTITY", defaultSeverity: "HIGH" },
    { id: "RATE_LIMIT", label: "Rate limit", description: "A provider is rate-limiting requests from the cockpit.", defaultDomain: "SYSTEM_PROVIDER_INFRASTRUCTURE", defaultSeverity: "CAUTION" },
    { id: "STALE_DATA", label: "Stale data", description: "Data being shown or used is older than its freshness limit.", defaultDomain: "SYSTEM_PROVIDER_INFRASTRUCTURE", defaultSeverity: "CAUTION" },
    { id: "PRICE_CONFLICT", label: "Price conflict", description: "Independent price sources disagree about the same asset.", defaultDomain: "BLOCKCHAIN_CONTRACT", defaultSeverity: "HIGH" },
    { id: "RPC_FAILURE", label: "RPC failure", description: "An RPC endpoint failed or returned unexpected errors.", defaultDomain: "SYSTEM_PROVIDER_INFRASTRUCTURE", defaultSeverity: "HIGH" },
    { id: "NETWORK_DEGRADED", label: "Network degraded", description: "A network is degraded: slow, unreliable, or partially unavailable.", defaultDomain: "SYSTEM_PROVIDER_INFRASTRUCTURE", defaultSeverity: "CAUTION" },
    { id: "NETWORK_HALTED", label: "Network halted", description: "A network has halted: no new blocks or no progress.", defaultDomain: "SYSTEM_PROVIDER_INFRASTRUCTURE", defaultSeverity: "CRITICAL" },
    { id: "WALLET_ANOMALY", label: "Wallet anomaly", description: "Abnormal wallet behaviour: unexpected approvals, connections, or balance changes.", defaultDomain: "FINANCIAL_WALLET", defaultSeverity: "HIGH" },
    { id: "UNKNOWN_CONTRACT", label: "Unknown contract", description: "An interaction involves a contract the cockpit does not recognise.", defaultDomain: "BLOCKCHAIN_CONTRACT", defaultSeverity: "HIGH" },
    { id: "CONTRACT_INCIDENT", label: "Contract incident", description: "A smart contract has suffered an incident or is behaving unexpectedly.", defaultDomain: "BLOCKCHAIN_CONTRACT", defaultSeverity: "CRITICAL" },
    { id: "BRIDGE_INCIDENT", label: "Bridge incident", description: "A bridge has suffered an incident affecting cross-chain movement.", defaultDomain: "BLOCKCHAIN_CONTRACT", defaultSeverity: "CRITICAL" },
    { id: "ORACLE_INCIDENT", label: "Oracle incident", description: "An oracle feed has suffered an incident or is reporting manipulated data.", defaultDomain: "BLOCKCHAIN_CONTRACT", defaultSeverity: "CRITICAL" },
    { id: "DEPEG", label: "Depeg", description: "A stable asset has lost its peg.", defaultDomain: "BLOCKCHAIN_CONTRACT", defaultSeverity: "HIGH" },
    { id: "LIQUIDITY_COLLAPSE", label: "Liquidity collapse", description: "Liquidity for an asset or pool has collapsed.", defaultDomain: "BLOCKCHAIN_CONTRACT", defaultSeverity: "CRITICAL" },
    { id: "MODEL_FAILURE", label: "Model failure", description: "An AI model failed, returned an error, or behaved untrustworthily.", defaultDomain: "SYSTEM_PROVIDER_INFRASTRUCTURE", defaultSeverity: "HIGH" },
    { id: "TOOL_FAILURE", label: "Tool failure", description: "A governed tool failed or returned an unexpected result.", defaultDomain: "SYSTEM_PROVIDER_INFRASTRUCTURE", defaultSeverity: "CAUTION" },
    { id: "BOT_BEHAVIOR_ANOMALY", label: "Bot behaviour anomaly", description: "A bot is behaving anomalously: unexpected actions, loops, or outputs.", defaultDomain: "SYSTEM_PROVIDER_INFRASTRUCTURE", defaultSeverity: "HIGH" },
    { id: "PERMISSION_VIOLATION", label: "Permission violation", description: "An action exceeded or bypassed its granted permissions.", defaultDomain: "CYBER_IDENTITY", defaultSeverity: "CRITICAL" },
    { id: "AUTHORITY_ESCALATION", label: "Authority escalation", description: "An action attempted to gain authority beyond what was granted, including mandate violations.", defaultDomain: "CYBER_IDENTITY", defaultSeverity: "CRITICAL" },
    { id: "COST_OVERRUN", label: "Cost overrun", description: "Spending or cost exceeded its limit.", defaultDomain: "SYSTEM_PROVIDER_INFRASTRUCTURE", defaultSeverity: "CAUTION" },
    { id: "LOSS_THRESHOLD", label: "Loss threshold", description: "Losses reached or exceeded a threshold.", defaultDomain: "FINANCIAL_WALLET", defaultSeverity: "HIGH" },
    { id: "REPEATED_FAILURE", label: "Repeated failure", description: "The same failure has repeated beyond what a single failure explains.", defaultDomain: "SYSTEM_PROVIDER_INFRASTRUCTURE", defaultSeverity: "CAUTION" },
    { id: "DEPENDENCY_FAILURE", label: "Dependency failure", description: "A dependency the cockpit relies on has failed.", defaultDomain: "SYSTEM_PROVIDER_INFRASTRUCTURE", defaultSeverity: "HIGH" },
    { id: "AUDIT_FAILURE", label: "Audit failure", description: "An audit check failed or audit evidence is missing or inconsistent.", defaultDomain: "SYSTEM_PROVIDER_INFRASTRUCTURE", defaultSeverity: "HIGH" },
    // Wallet security classes (Wallet spec W6) — added by the Angel
    // Crypto + Wallet Security Hooks unit. All default to
    // FINANCIAL_WALLET except PROVIDER_CONFLICT. UNKNOWN_CONTRACT
    // already existed in the 25-class registry and is NOT duplicated
    // here.
    { id: "WALLET_DISCONNECTED", label: "Wallet disconnected", description: "A connected wallet disconnected unexpectedly, with no owner action recorded.", defaultDomain: "FINANCIAL_WALLET", defaultSeverity: "HIGH" },
    { id: "UNEXPECTED_ACCOUNT_CHANGE", label: "Unexpected account change", description: "The active wallet account changed without an owner action recorded.", defaultDomain: "FINANCIAL_WALLET", defaultSeverity: "HIGH" },
    { id: "UNEXPECTED_NETWORK_CHANGE", label: "Unexpected network change", description: "The active wallet network changed without an owner action recorded.", defaultDomain: "FINANCIAL_WALLET", defaultSeverity: "HIGH" },
    { id: "UNKNOWN_WALLET", label: "Unknown wallet", description: "A wallet the cockpit does not recognise is connected or referenced.", defaultDomain: "FINANCIAL_WALLET", defaultSeverity: "HIGH" },
    { id: "UNKNOWN_ADDRESS", label: "Unknown address", description: "An address the cockpit does not recognise is involved in wallet activity.", defaultDomain: "FINANCIAL_WALLET", defaultSeverity: "HIGH" },
    { id: "UNKNOWN_ASSET", label: "Unknown asset", description: "An asset the cockpit does not recognise is involved in wallet or crypto activity.", defaultDomain: "FINANCIAL_WALLET", defaultSeverity: "HIGH" },
    { id: "BALANCE_DATA_STALE", label: "Balance data stale", description: "Balance data is older than its freshness limit.", defaultDomain: "FINANCIAL_WALLET", defaultSeverity: "CAUTION" },
    { id: "PROVIDER_CONFLICT", label: "Provider conflict", description: "Wallet providers conflict: more than one provider claims the same wallet connection, or provider data disagrees.", defaultDomain: "SYSTEM_PROVIDER_INFRASTRUCTURE", defaultSeverity: "HIGH" },
    { id: "SUSPICIOUS_PERMISSION_REQUEST", label: "Suspicious permission request", description: "A permission request looks suspicious: unexpected scope, target, or timing.", defaultDomain: "FINANCIAL_WALLET", defaultSeverity: "HIGH" },
    { id: "SIGNATURE_REQUEST_OUTSIDE_POLICY", label: "Signature request outside policy", description: "A signature was requested outside the owner's signing policy.", defaultDomain: "FINANCIAL_WALLET", defaultSeverity: "CRITICAL" },
    { id: "MANDATE_EXCEEDED", label: "Mandate exceeded", description: "An action exceeded its mandate.", defaultDomain: "FINANCIAL_WALLET", defaultSeverity: "CRITICAL" },
    { id: "SECURITY_HOLD", label: "Security hold", description: "A security hold was placed on a wallet, asset, or account: a record that activity is paused pending review. The hold itself blocks nothing; the owning module enforces it by consulting the hold list.", defaultDomain: "FINANCIAL_WALLET", defaultSeverity: "HIGH" },
    // Alias (Crypto spec §99-11): ABNORMAL_BOT_BEHAVIOR is the same
    // concept as BOT_BEHAVIOR_ANOMALY under a different name — one
    // concept, one canonical class. The alias entry exists so the
    // name resolves; createAlert/reportSignal store the canonical
    // BOT_BEHAVIOR_ANOMALY, never a second class.
    { id: "ABNORMAL_BOT_BEHAVIOR", aliasOf: "BOT_BEHAVIOR_ANOMALY", label: "Abnormal bot behavior", description: "Alias of BOT_BEHAVIOR_ANOMALY: a bot is behaving anomalously: unexpected actions, loops, or outputs.", defaultDomain: "SYSTEM_PROVIDER_INFRASTRUCTURE", defaultSeverity: "HIGH" }
  ];

  // Remediation log bound. Remediation records are RECORDS of a
  // decision only; the owning system executes the change.

  var MAX_REMEDIATIONS = 200;

  // Security-hold log bound. Holds are RECORDS only; the owning
  // module enforces the block by consulting the hold list.

  var MAX_HOLDS = 100;

  // A remediation request naming a financial action is forbidden:
  // remediation NEVER performs financial transactions. The four
  // remediation verbs themselves (pause, quarantine, disable,
  // mark-stale) never match this pattern; the pattern catches the
  // requested target or reason naming a financial execution.

  var FINANCIAL_RE = /\b(buy|buying|sell|selling|trade|swap|swapping|stake|staking|unstake|lend|lending|borrow|borrowing|claim|claiming|withdraw|withdrawing|withdrawal|withdrawals|deposit|deposits|depositing|payment|payments|cash[- ]?out|payout|payouts|send (funds|money|tokens?|coins?)|transfer (funds|money|tokens?|coins?)|sign (a )?transaction|execute (a )?(trade|swap|transaction|withdrawal|deposit|payment|payout)|bridge (funds|assets|tokens?|coins?)|move funds)\b/i;

  var ANGEL_STATES = ["ACTIVE", "SUSPENDED"];

  // Verification states reused from Truth when loaded; same closed
  // list as the fallback in truth.js. An angel is created UNVERIFIED
  // and stays UNVERIFIED: no verification process exists in this
  // build, so no angel is ever recorded as VERIFIED here.

  var FALLBACK_TRUTH_STATES = ["NOT_CONNECTED", "UNKNOWN", "UNVERIFIED",
    "STALE", "DISABLED", "UNAVAILABLE", "VERIFIED", "LIVE"];

  var NON_TRANSACTIONAL = ["THREAT", "DEFENSE", "UNVERIFIED", "UNKNOWN",
    "STALE", "UNAVAILABLE", "NOT_CONNECTED", "DISABLED"];

  // Same secret pattern as BotOpsModel: keys/passwords/private keys/
  // issued tokens, not ordinary words (a bare "token" is a legitimate
  // crypto term and is NOT matched).

  var SECRET_PATTERN = /(api[_-]?key|secret|password|passwd|private[_-]?key|-----BEGIN [A-Z ]*PRIVATE KEY-----|sk-live-[a-z0-9]+|ghp_[a-z0-9]+|github_pat_[a-z0-9_]+|xox[baprs]-[a-z0-9-]+)/i;

  // Register this sibling's shared names on the namespace.
  AN.ALERT_CLASSES = ALERT_CLASSES;
  AN.ALERT_STATES = ALERT_STATES;
  AN.ALERT_TRANSITIONS = ALERT_TRANSITIONS;
  AN.ANGEL_STATES = ANGEL_STATES;
  AN.DOMAINS = DOMAINS;
  AN.FALLBACK_TRUTH_STATES = FALLBACK_TRUTH_STATES;
  AN.FINANCIAL_RE = FINANCIAL_RE;
  AN.MAX_ALERTS = MAX_ALERTS;
  AN.MAX_ANGELS = MAX_ANGELS;
  AN.MAX_HOLDS = MAX_HOLDS;
  AN.MAX_REMEDIATIONS = MAX_REMEDIATIONS;
  AN.NON_TRANSACTIONAL = NON_TRANSACTIONAL;
  AN.SECRET_PATTERN = SECRET_PATTERN;
  AN.SEVERITIES = SEVERITIES;
  AN.SEVERITY_RANK = SEVERITY_RANK;
  AN.STORE_KEY = STORE_KEY;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
