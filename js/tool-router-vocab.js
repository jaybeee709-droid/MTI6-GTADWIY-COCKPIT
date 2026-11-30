/* MTI6-GTADWIY-COCKPIT — tool-router: vocabulary + tool class catalog
 * Part of the js/tool-router.js split (v273). Classic script, no
 * import/export: loaded before js/tool-router.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6ToolRouter
 * namespace (NS); the barrel assembles the public surface
 * (global.ToolRouter). Move-only split — no behavior change. See
 * js/tool-router.js for the file header.
 */
(function (global) {
  "use strict";
  var NS = global.__MTI6ToolRouter = global.__MTI6ToolRouter || {};

  // ---- Reused vocabularies (fallbacks identical to the source) --------

  NS.FALLBACK_PERMISSIONS = {
    INFORMATIONAL: "INFORMATIONAL",
    NAVIGATIONAL: "NAVIGATIONAL",
    READ_ONLY: "READ_ONLY",
    ASSISTED: "ASSISTED",
    APPROVAL_REQUIRED: "APPROVAL_REQUIRED",
    TRANSACTIONAL: "TRANSACTIONAL",
    UNAVAILABLE: "UNAVAILABLE"
  };

  NS.FALLBACK_TRUTH_STATES = ["NOT_CONNECTED", "UNKNOWN", "UNVERIFIED",
    "STALE", "DISABLED", "UNAVAILABLE", "VERIFIED", "LIVE"];

  NS.permissions = function permissions() {
    if (global.StarCommand && global.StarCommand.PERMISSIONS) {
      return global.StarCommand.PERMISSIONS;
    }
    return NS.FALLBACK_PERMISSIONS;
  }

  NS.truthStates = function truthStates() {
    if (global.Truth && Array.isArray(global.Truth.TRUTH_STATES)) {
      return global.Truth.TRUTH_STATES;
    }
    return NS.FALLBACK_TRUTH_STATES;
  }

  // ---- Closed vocabularies owned by this module ------------------------

  NS.RISK_TIERS = ["READ_ONLY", "ASSISTED", "APPROVAL_REQUIRED",
    "TRANSACTIONAL", "UNAVAILABLE"];

  // Availability is a capability state, not a truth claim: AVAILABLE
  // means the class/tool is in principle usable once granted;
  // UNAVAILABLE and DISABLED are Truth states (see truth.js).
  NS.AVAILABILITIES = ["AVAILABLE", "UNAVAILABLE", "DISABLED"];

  NS.DECISIONS = {
    ALLOWED: "ALLOWED",
    REQUIRES_APPROVAL: "REQUIRES_APPROVAL",
    DENIED: "DENIED"
  };

  // Closed access-kind set. What a tool may touch, independent of its
  // risk tier: READ/WRITE are the capability direction, FINANCIAL /
  // NON_FINANCIAL the money boundary, SENSITIVE the private-data
  // boundary, DEVICE the on-device hardware boundary, NETWORK /
  // EXTERNAL the off-device boundary. FINANCIAL and NON_FINANCIAL
  // never co-occur on one class.
  NS.ACCESS_KINDS = ["READ", "WRITE", "FINANCIAL", "NON_FINANCIAL",
    "SENSITIVE", "DEVICE", "NETWORK", "EXTERNAL"];

  // Per-class access kinds (spec mapping, extended to the classes the
  // spec's examples do not name: rpc-network reads over the network
  // like web; aggregator, RWA, and NFT are financial in the same
  // sense as DEX, so they share the DEX kinds).
  NS.CLASS_ACCESS_KINDS = {
    "web": ["READ", "NETWORK", "EXTERNAL"],
    "github-code": ["READ", "WRITE", "NETWORK", "EXTERNAL"],
    "files": ["READ", "WRITE"],
    "knowledge": ["READ", "NON_FINANCIAL"],
    "market-data": ["READ", "NON_FINANCIAL"],
    "wallet-data": ["READ", "SENSITIVE"],
    "rpc-network": ["READ", "NETWORK", "EXTERNAL"],
    "dex": ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
    "aggregator": ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
    "bridge": ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
    "lending": ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
    "staking": ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
    "restaking": ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
    "yield": ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
    "derivatives": ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
    "rwa": ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
    "nft": ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
    "security": ["READ", "SENSITIVE"],
    "voice": ["READ", "SENSITIVE", "DEVICE"],
    "camera": ["READ", "SENSITIVE", "DEVICE"],
    "device": ["READ", "WRITE", "SENSITIVE", "DEVICE"],
    "local-compute": ["READ", "WRITE", "NON_FINANCIAL"],
    "cloud-compute": ["READ", "WRITE", "NON_FINANCIAL", "NETWORK", "EXTERNAL"]
  };

  // The 23 tool classes. The campaign brief's test line says "22",
  // but the enumerated class list it gives contains 23 entries, so
  // the registry implements the full enumerated list (23).
  NS.TOOL_CLASSES = [
    { id: "web", label: "Web", description: "Web search and web reading through a connected web capability.", riskTier: "ASSISTED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "NETWORK", "EXTERNAL"] },
    { id: "github-code", label: "GitHub / Code", description: "Repository and code-change work. Always approval-required; never executed by Star.", riskTier: "APPROVAL_REQUIRED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "NETWORK", "EXTERNAL"] },
    { id: "files", label: "Files", description: "Local file read/write through an approved file capability.", riskTier: "ASSISTED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE"] },
    { id: "knowledge", label: "Knowledge", description: "Saved knowledge and encyclopedia answers. Read-only.", riskTier: "READ_ONLY", defaultAvailability: "AVAILABLE", accessKinds: ["READ", "NON_FINANCIAL"] },
    { id: "market-data", label: "Market Data", description: "Price, market, and trading-activity data. Read-only; never a trade.", riskTier: "READ_ONLY", defaultAvailability: "AVAILABLE", accessKinds: ["READ", "NON_FINANCIAL"] },
    { id: "wallet-data", label: "Wallet Data", description: "Wallet balances and positions as data only. Read-only; no signing, no execution.", riskTier: "READ_ONLY", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "SENSITIVE"] },
    { id: "rpc-network", label: "RPC / Network", description: "Blockchain RPC and network reads through a connected node or provider.", riskTier: "ASSISTED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "NETWORK", "EXTERNAL"] },
    { id: "dex", label: "DEX", description: "Decentralised-exchange interaction. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
    { id: "aggregator", label: "Aggregator", description: "Swap / route aggregation. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
    { id: "bridge", label: "Bridge", description: "Cross-chain bridging. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
    { id: "lending", label: "Lending", description: "Lending and borrowing. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
    { id: "staking", label: "Staking", description: "Staking. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
    { id: "restaking", label: "Restaking", description: "Restaking. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
    { id: "yield", label: "Yield", description: "Yield strategies. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
    { id: "derivatives", label: "Derivatives", description: "Derivatives. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
    { id: "rwa", label: "RWA", description: "Real-world-asset instruments. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
    { id: "nft", label: "NFT", description: "NFT interaction. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
    { id: "security", label: "Security", description: "Security scanning and threat monitoring. Assisted; threat knowledge never becomes transactional.", riskTier: "ASSISTED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "SENSITIVE"] },
    { id: "voice", label: "Voice", description: "Microphone / voice input. Disabled by default; always requires owner approval, never silently enabled.", riskTier: "APPROVAL_REQUIRED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "SENSITIVE", "DEVICE"] },
    { id: "camera", label: "Camera", description: "Camera / image capture. Disabled by default; always requires owner approval, never silently enabled.", riskTier: "APPROVAL_REQUIRED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "SENSITIVE", "DEVICE"] },
    { id: "device", label: "Device", description: "On-device capabilities beyond voice and camera. Always requires owner approval.", riskTier: "APPROVAL_REQUIRED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "SENSITIVE", "DEVICE"] },
    { id: "local-compute", label: "Local Compute", description: "On-device computation. Assisted.", riskTier: "ASSISTED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "NON_FINANCIAL"] },
    { id: "cloud-compute", label: "Cloud Compute", description: "Off-device computation. Always requires owner approval.", riskTier: "APPROVAL_REQUIRED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "NON_FINANCIAL", "NETWORK", "EXTERNAL"] }
  ];

  // Financial classes: always REQUIRE_APPROVAL, execution availability
  // UNAVAILABLE in this build. The brief names DEX, bridge, lending,
  // staking, restaking, yield, derivatives; aggregator, RWA, and NFT
  // are financial in the same sense and are governed identically.
  NS.FINANCIAL_CLASSES = ["dex", "aggregator", "bridge", "lending",
    "staking", "restaking", "yield", "derivatives", "rwa", "nft"];

  // Media classes: always REQUIRE_APPROVAL, never silently enabled.
  NS.MEDIA_CLASSES = ["voice", "camera"];

  // Read-only classes: the only classes that may return ALLOWED, and
  // only when the tool is enabled AND available.
  NS.READ_ONLY_CLASSES = ["knowledge", "market-data", "wallet-data"];

  NS.DECISION_LOG_MAX = 200;

  // Words that name a financial execution (same boundary as
  // StarCommand's TRANSACTIONAL_RE, minus the send-money clause:
  // naming the action is enough for the router to refuse it on a
  // read-only tool). Asking what something is ("what is staking")
  // is a question, not an execution request, so a leading question
  // phrase with no first-person actor is not treated as execution.
  NS.EXECUTION_RE = /\b(buy|buying|sell|selling|trade|trading|swap|swapping|stake|staking|lend|lending|borrow|borrowing|claim|claiming|withdraw|withdrawing)\b/;
  NS.QUESTION_RE = /^(what|how|why|when|where|explain|tell me|define)\b/;
  NS.ACTOR_RE = /\b(i|me|my|mine)\b/;

  // Same secret shape as bot-ops-model.js: keys / passwords / private
  // keys / issued tokens. A bare "token" is NOT matched.
  NS.SECRET_PATTERN = /(api[_-]?key|secret|password|passwd|private[_-]?key|-----BEGIN [A-Z ]*PRIVATE KEY-----|sk-live-[a-z0-9]+|ghp_[a-z0-9]+|github_pat_[a-z0-9_]+|xox[baprs]-[a-z0-9-]+)/i;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
