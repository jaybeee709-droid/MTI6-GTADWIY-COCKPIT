/* MTI6-GTADWIY-COCKPIT — Wallet Intelligence: vocabulary, lifecycle tables, secret detection
 * Part of the js/wallet-intelligence.js split. Classic script, no
 * import/export: loaded before js/wallet-intelligence.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6WalletIntelligence
 * namespace (G); the barrel assembles the public surface.
 * Move-only split — no behavior change. See js/wallet-intelligence.js for
 * the file header.
 */
(function (global) {
  "use strict";
  var G = global.__MTI6WalletIntelligence = global.__MTI6WalletIntelligence || {};


  // ---- Vocabulary (reused, with identical fallbacks) ---------------------

  G.FALLBACK_TRUTH_STATES = ["NOT_CONNECTED", "UNKNOWN", "UNVERIFIED",
    "STALE", "DISABLED", "UNAVAILABLE", "VERIFIED", "LIVE"];

  G.FALLBACK_PERMISSIONS = {
    INFORMATIONAL: "INFORMATIONAL",
    NAVIGATIONAL: "NAVIGATIONAL",
    READ_ONLY: "READ_ONLY",
    ASSISTED: "ASSISTED",
    APPROVAL_REQUIRED: "APPROVAL_REQUIRED",
    TRANSACTIONAL: "TRANSACTIONAL",
    UNAVAILABLE: "UNAVAILABLE"
  };

  G.truthStates = function truthStates() {
    if (global.Truth && Array.isArray(global.Truth.TRUTH_STATES) &&
        global.Truth.TRUTH_STATES.length) {
      return global.Truth.TRUTH_STATES.slice();
    }
    return G.FALLBACK_TRUTH_STATES.slice();
  };

  G.permissions = function permissions() {
    if (global.StarCommand && global.StarCommand.PERMISSIONS) {
      return global.StarCommand.PERMISSIONS;
    }
    return G.FALLBACK_PERMISSIONS;
  };

  // ---- States, capabilities, standards -----------------------------------

  G.WALLET_STATES = ["DISCOVERED", "CONNECTED", "ACCOUNT_ACCESSED",
    "SIGNING", "TRANSACTION_APPROVED", "DISCONNECTED"];

  // Linear order for "at least this state" checks. DISCONNECTED sits
  // outside the progression at 0: it is a reset, not a step forward.
  G.STATE_ORDER = {
    DISCONNECTED: 0,
    DISCOVERED: 1,
    CONNECTED: 2,
    ACCOUNT_ACCESSED: 3,
    SIGNING: 4,
    TRANSACTION_APPROVED: 5
  };

  // Strict allowlist. No step may be skipped: DISCOVERED -> SIGNING,
  // CONNECTED -> TRANSACTION_APPROVED, and DISCONNECTED -> CONNECTED
  // are all illegal. TRANSACTION_APPROVED may return to SIGNING (the
  // wallet is still signing-capable after the approved transaction)
  // or disconnect; it may not jump anywhere else.
  G.TRANSITIONS = {
    DISCOVERED: ["CONNECTED", "DISCONNECTED"],
    CONNECTED: ["ACCOUNT_ACCESSED", "DISCONNECTED"],
    ACCOUNT_ACCESSED: ["SIGNING", "DISCONNECTED"],
    SIGNING: ["TRANSACTION_APPROVED", "DISCONNECTED"],
    TRANSACTION_APPROVED: ["SIGNING", "DISCONNECTED"],
    DISCONNECTED: ["DISCOVERED"]
  };

  // ---- Wallet lifecycle (15 states, closed set) --------------------------
  //
  // The old five states are a coarse view of a session; the lifecycle
  // is the full view of a wallet's life. The old states map onto it
  // (LEGACY_TO_LIFECYCLE below) so existing behaviour keeps working:
  // a legacy transition also moves the lifecycle state, and a
  // lifecycle transition keeps the legacy state in sync through
  // lifecycleToLegacy(). Neither view is ever collapsed to a bare
  // CONNECTED / DISCONNECTED pair.
  G.LIFECYCLE_STATES = ["UNKNOWN", "DISCOVERED", "AVAILABLE",
    "NOT_INSTALLED", "NOT_CONNECTED", "CONNECTING", "CONNECTED",
    "READ_ONLY", "WATCH_ONLY", "CONNECTION_ERROR", "UNSUPPORTED",
    "STALE", "DISCONNECTED", "SECURITY_HOLD", "DISABLED"];

  G.LEGACY_TO_LIFECYCLE = {
    DISCOVERED: "DISCOVERED",
    CONNECTED: "CONNECTED",
    ACCOUNT_ACCESSED: "CONNECTED",
    SIGNING: "CONNECTED",
    TRANSACTION_APPROVED: "CONNECTED",
    DISCONNECTED: "DISCONNECTED"
  };

  // Strict lifecycle allowlist. SECURITY_HOLD is reachable only from
  // CONNECTED / READ_ONLY / WATCH_ONLY, and leaving it (or leaving
  // DISABLED) additionally requires an owner-approved resolution
  // record — enforced in transitionWallet, not in this table.
  // DISABLED is terminal in the table except for the owner-record
  // re-enable back to DISCOVERED.
  G.LIFECYCLE_TRANSITIONS = {
    UNKNOWN: ["DISCOVERED", "NOT_INSTALLED", "DISABLED"],
    DISCOVERED: ["AVAILABLE", "NOT_INSTALLED", "NOT_CONNECTED",
      "UNSUPPORTED", "DISABLED"],
    AVAILABLE: ["NOT_CONNECTED", "CONNECTING", "NOT_INSTALLED",
      "UNSUPPORTED", "DISABLED"],
    NOT_INSTALLED: ["AVAILABLE", "DISCOVERED", "DISABLED"],
    NOT_CONNECTED: ["CONNECTING", "AVAILABLE", "UNSUPPORTED",
      "DISCONNECTED", "DISABLED"],
    CONNECTING: ["CONNECTED", "CONNECTION_ERROR", "NOT_CONNECTED",
      "UNSUPPORTED", "DISCONNECTED"],
    CONNECTED: ["READ_ONLY", "WATCH_ONLY", "STALE", "SECURITY_HOLD",
      "NOT_CONNECTED", "CONNECTION_ERROR", "DISCONNECTED", "DISABLED"],
    READ_ONLY: ["CONNECTED", "WATCH_ONLY", "SECURITY_HOLD", "STALE",
      "DISCONNECTED", "DISABLED"],
    WATCH_ONLY: ["CONNECTED", "READ_ONLY", "SECURITY_HOLD", "STALE",
      "DISCONNECTED", "DISABLED"],
    CONNECTION_ERROR: ["CONNECTING", "NOT_CONNECTED", "DISCONNECTED",
      "DISABLED"],
    UNSUPPORTED: ["DISABLED", "DISCONNECTED"],
    STALE: ["CONNECTED", "READ_ONLY", "WATCH_ONLY", "DISCONNECTED",
      "DISABLED"],
    DISCONNECTED: ["DISCOVERED", "NOT_CONNECTED", "DISABLED"],
    SECURITY_HOLD: ["CONNECTED", "READ_ONLY", "WATCH_ONLY",
      "DISCONNECTED", "DISABLED"],
    DISABLED: ["DISCOVERED"]
  };

  G.LIFECYCLE_STATE_DESCRIPTIONS = {
    UNKNOWN: "Nothing is known about this wallet yet.",
    DISCOVERED: "Detected only — no session, no address shared, no signing.",
    AVAILABLE: "Present and available to connect — no session yet.",
    NOT_INSTALLED: "Known wallet software that is not installed here.",
    NOT_CONNECTED: "Installed and available, but no session exists.",
    CONNECTING: "A connection attempt is in progress — no session yet.",
    CONNECTED: "A session exists — no address shared yet, no signing.",
    READ_ONLY: "Connected in read-only mode — reads only, no signing.",
    WATCH_ONLY: "Watch-only mode — an address is observed, never signed from.",
    CONNECTION_ERROR: "The last connection attempt failed — no session.",
    UNSUPPORTED: "This wallet is not supported by the cockpit.",
    STALE: "Connected before, but the record has not been refreshed.",
    DISCONNECTED: "Session ended — no session, no signing.",
    SECURITY_HOLD: "Frozen by an owner hold — no use until an owner-approved resolution releases it.",
    DISABLED: "Disabled — terminal unless an owner record re-enables it."
  };

  // Wallet modes. A mode is a flag on the record as well as (for
  // WATCH_ONLY / READ_ONLY) a lifecycle state: the flag governs what
  // may be granted, the state governs where the wallet may move.
  G.WALLET_MODES = ["WATCH_ONLY", "READ_ONLY", "FULL", "UNKNOWN"];

  // Grouping labels are organisational only. A label never grants a
  // permission and never changes a capability — setGroupLabel only
  // writes the label, and nothing else reads it as authority.
  G.GROUP_LABELS = ["PRIMARY", "TRADING", "LONG_TERM", "YIELD",
    "TEST", "WATCH_ONLY", "SECURITY_HOLD", "CUSTOM"];

  // ---- Extended capabilities (16, closed set) ---------------------------
  //
  // Derived from real supported behaviour, never fabricated. A wallet
  // record carries one entry per capability:
  //   { name, granted: bool, source }
  // source is required for a grant: a capability with no source is
  // UNKNOWN, never granted. CAN_EXECUTE is always false — execution
  // is not authorised in this build, whatever a record claims.
  G.EXTENDED_CAPABILITIES = ["CAN_DISCOVER", "CAN_CONNECT",
    "CAN_READ_ADDRESS", "CAN_READ_NETWORK", "CAN_READ_BALANCES",
    "CAN_READ_TOKENS", "CAN_READ_NFTS", "CAN_READ_POSITIONS",
    "CAN_READ_ACTIVITY", "CAN_REQUEST_NETWORK_SWITCH",
    "CAN_PREPARE_TRANSACTION", "CAN_REQUEST_SIGNATURE",
    "CAN_SIGN_MESSAGE", "CAN_SIGN_TRANSACTION", "CAN_BROADCAST",
    "CAN_EXECUTE"];

  // Signing / broadcast capabilities need an explicit grant record
  // { grantedBy, grantedAt } on top of a source — never inferred.
  G.EXTENDED_SIGNING_CAPABILITIES = ["CAN_SIGN_MESSAGE",
    "CAN_SIGN_TRANSACTION", "CAN_BROADCAST"];

  // A WATCH_ONLY wallet can never hold these, whatever is requested.
  G.WATCH_ONLY_FORBIDDEN = ["CAN_SIGN_MESSAGE", "CAN_SIGN_TRANSACTION",
    "CAN_BROADCAST", "CAN_EXECUTE"];

  G.CAPABILITIES = ["readAccounts", "signMessage", "signTransaction",
    "sendTransaction", "switchChain"];

  G.SIGNING_CAPABILITIES = ["signMessage", "signTransaction",
    "sendTransaction"];

  // Minimum state at which a granted capability is EFFECTIVE. A grant
  // recorded earlier does not make the capability live before this
  // state: hasCapability() checks state as well as the grant.
  G.CAPABILITY_MIN_STATE = {
    readAccounts: "CONNECTED",
    switchChain: "CONNECTED",
    signMessage: "SIGNING",
    signTransaction: "SIGNING",
    sendTransaction: "TRANSACTION_APPROVED"
  };

  // Minimum state at which a capability may be GRANTED. One step below
  // the effective state for signing capabilities, so the grant can be
  // recorded (at ACCOUNT_ACCESSED) before the wallet moves into
  // SIGNING — and so a grant can never be recorded while the wallet is
  // merely DISCOVERED or DISCONNECTED.
  G.GRANT_MIN_STATE = {
    readAccounts: "CONNECTED",
    switchChain: "CONNECTED",
    signMessage: "ACCOUNT_ACCESSED",
    signTransaction: "ACCOUNT_ACCESSED",
    sendTransaction: "SIGNING"
  };

  // Default StarCommand permission label recorded on a grant. A label
  // is not an execution capability: signing grants are labelled
  // APPROVAL_REQUIRED, and no grant here ever enables a transaction.
  G.defaultGrantPermission = function defaultGrantPermission(capability) {
    var perms = G.permissions();
    if (G.SIGNING_CAPABILITIES.indexOf(capability) !== -1) {
      return perms.APPROVAL_REQUIRED;
    }
    if (capability === "readAccounts") return perms.READ_ONLY;
    return perms.ASSISTED;
  };

  G.STANDARDS = ["eip-1193", "eip-6963", "walletconnect", "hardware",
    "extension", "injected"];

  // Discovery methods are metadata only: how a wallet was announced.
  // Recording a method performs no connection and fetches nothing.
  G.DISCOVERY_METHODS = ["injected", "extension",
    "walletconnect-uri", "hardware", "manual"];

  G.FRESHNESS_VALUES = ["fresh", "aging", "stale", "unknown"];
  G.FRESH_DAYS = 7;
  G.DEFAULT_MAX_AGE_DAYS = 30;
  G.AUDIT_MAX = 200;

  G.STATE_DESCRIPTIONS = {
    DISCOVERED: "Detected only — no session, no address shared, no signing.",
    CONNECTED: "A session exists — no address shared yet, no signing.",
    ACCOUNT_ACCESSED: "An address was shared — still no signing permission.",
    SIGNING: "Signing capability explicitly granted — still no transaction execution.",
    TRANSACTION_APPROVED: "One specific transaction approved — approval is not execution; execution stays unavailable.",
    DISCONNECTED: "Session ended — no session, no signing."
  };

  // ---- Secret rejection (same patterns as BotOpsModel / KnowledgeModel) ---

  // Key-name parts: a field named anything containing one of these is
  // rejected. Covers seed phrases and mnemonics by name, not just by
  // value, so a record can never smuggle one in under a novel key.
  G.SECRET_KEY_PARTS = ["seed", "mnemonic", "privatekey", "private_key",
    "apikey", "api_key", "apisecret", "password", "secret"];

  // Secret-looking VALUES: private-key material, issued tokens, and
  // hex private keys (0x + 64 hex chars). A bare "token" is a
  // legitimate crypto term and is NOT matched. The bare words
  // (secret, password, api key, private key) are weak evidence in a
  // free-text value, so they are checked everywhere EXCEPT the label
  // — a wallet may honestly be named "Secret Wallet" — while the
  // strong patterns (PEM headers, hex keys, issued tokens) are
  // checked in the label too, since a key pasted into a label is
  // still a key.
  G.SECRET_VALUE_PATTERN = /(api[_-]?key|secret|password|passwd|private[_-]?key|-----BEGIN [A-Z ]*PRIVATE KEY-----|sk-live-[a-z0-9]+|ghp_[a-z0-9]+|github_pat_[a-z0-9_]+|xox[baprs]-[a-z0-9-]+|0x[0-9a-f]{64})/i;
  G.STRONG_SECRET_VALUE_PATTERN = /(-----BEGIN [A-Z ]*PRIVATE KEY-----|0x[0-9a-f]{64}|sk-live-[a-z0-9]+|ghp_[a-z0-9]+|github_pat_[a-z0-9_]+|xox[baprs]-[a-z0-9-]+)/i;

  G.isSecretKey = function isSecretKey(key) {
    var k = String(key || "").toLowerCase().replace(/[-_]/g, "");
    for (var i = 0; i < G.SECRET_KEY_PARTS.length; i++) {
      var part = G.SECRET_KEY_PARTS[i].replace(/[-_]/g, "");
      if (k.indexOf(part) !== -1) return true;
    }
    return false;
  };

  // Deep scan of a record: every key name and every string value.
  // Returns a "path" describing the first secret-looking field found,
  // or null. Never throws.
  G.findSecret = function findSecret(value, path) {
    if (typeof value === "string") {
      var isLabel = /(^|\.)label$/.test(path || "");
      var pattern = isLabel ? G.STRONG_SECRET_VALUE_PATTERN : G.SECRET_VALUE_PATTERN;
      if (pattern.test(value)) return path || "(value)";
      return null;
    }
    if (Array.isArray(value)) {
      for (var i = 0; i < value.length; i++) {
        var hit = G.findSecret(value[i], path + "[" + i + "]");
        if (hit) return hit;
      }
      return null;
    }
    if (value && typeof value === "object") {
      var keys = Object.keys(value);
      for (var j = 0; j < keys.length; j++) {
        var key = keys[j];
        if (G.isSecretKey(key)) return (path ? path + "." : "") + key;
        var nested = G.findSecret(value[key], (path ? path + "." : "") + key);
        if (nested) return nested;
      }
    }
    return null;
  };
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
