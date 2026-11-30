/* MTI6-GTADWIY-COCKPIT — Wallet Intelligence: wallet store, audit, create/add/get/remove, transitions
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


  // ---- Wallet list (in-memory only; starts EMPTY) -------------------------

  G.wallets = [];
  G.auditLog = [];

  G.appendAudit = function appendAudit(entry) {
    G.auditLog.push(entry);
    if (G.auditLog.length > G.AUDIT_MAX) {
      G.auditLog.splice(0, G.auditLog.length - G.AUDIT_MAX);
    }
  };

  G.audit = function audit(action, walletId, from, to, note) {
    G.appendAudit({
      at: G.nowIso(),
      action: action,
      walletId: walletId || null,
      from: from === undefined ? null : from,
      to: to === undefined ? null : to,
      // Scrubbed: a full address (or secret-looking hex) never lands
      // in the audit log — truncated addresses only.
      note: typeof note === "string" ? G.scrubAuditText(note) : ""
    });
  };

  G.defaultExtendedCapabilities = function defaultExtendedCapabilities() {
    var out = {};
    G.EXTENDED_CAPABILITIES.forEach(function (cap) {
      out[cap] = { name: cap, granted: false, source: null };
    });
    return out;
  };

  G.cloneExtendedCapabilities = function cloneExtendedCapabilities(source) {
    var out = G.defaultExtendedCapabilities();
    if (source && typeof source === "object") {
      G.EXTENDED_CAPABILITIES.forEach(function (cap) {
        var entry = source[cap];
        if (entry && typeof entry === "object") {
          out[cap] = {
            name: cap,
            granted: entry.granted === true,
            source: typeof entry.source === "string" ? entry.source : null
          };
        }
      });
    }
    return out;
  };

  G.cloneAccount = function cloneAccount(account) {
    if (!account || typeof account !== "object") return account;
    var copy = {};
    Object.keys(account).forEach(function (k) { copy[k] = account[k]; });
    return copy;
  };

  G.cloneWallet = function cloneWallet(record) {
    var copy = {};
    Object.keys(record).forEach(function (k) { copy[k] = record[k]; });
    copy.standards = (record.standards || []).slice();
    copy.chains = (record.chains || []).slice();
    copy.capabilities = {};
    G.CAPABILITIES.forEach(function (cap) {
      copy.capabilities[cap] = !!(record.capabilities && record.capabilities[cap]);
    });
    copy.grants = {};
    if (record.grants) {
      Object.keys(record.grants).forEach(function (cap) {
        var g = record.grants[cap];
        copy.grants[cap] = g && typeof g === "object" ?
          { grantedBy: g.grantedBy, grantedAt: g.grantedAt,
            scope: g.scope, permission: g.permission } : g;
      });
    }
    // Lifecycle extension fields (defaults keep old records valid).
    copy.lifecycleState = G.LIFECYCLE_STATES.indexOf(record.lifecycleState) !== -1 ?
      record.lifecycleState :
      (G.LEGACY_TO_LIFECYCLE[record.state] || "DISCOVERED");
    copy.mode = G.WALLET_MODES.indexOf(record.mode) !== -1 ?
      record.mode : "UNKNOWN";
    copy.groupLabel = (record.groupLabel === undefined) ? null : record.groupLabel;
    copy.extendedCapabilities =
      G.cloneExtendedCapabilities(record.extendedCapabilities);
    copy.extendedGrants = {};
    if (record.extendedGrants) {
      Object.keys(record.extendedGrants).forEach(function (cap) {
        var eg = record.extendedGrants[cap];
        copy.extendedGrants[cap] = eg && typeof eg === "object" ?
          { grantedBy: eg.grantedBy, grantedAt: eg.grantedAt,
            source: eg.source } : eg;
      });
    }
    copy.accounts = Array.isArray(record.accounts) ?
      record.accounts.map(G.cloneAccount) : [];
    return copy;
  };

  // Builds a new wallet record. Always starts DISCOVERED, all
  // capabilities false, verificationStatus UNVERIFIED. Throws on
  // invalid input; never creates a wallet in a later state.
  G.createWallet = function createWallet(input) {
    var data = (input && typeof input === "object") ? input : {};
    var reasons = [];
    if (!G.isNonEmptyString(data.label)) {
      reasons.push("label is required and must be a non-empty string.");
    }
    if (data.standards !== undefined && !G.isStringArray(data.standards)) {
      reasons.push("standards must be an array of strings.");
    }
    if (data.chains !== undefined && !G.isStringArray(data.chains)) {
      reasons.push("chains must be an array of network ids (strings).");
    }
    if (data.discoveryMethod !== undefined &&
        G.DISCOVERY_METHODS.indexOf(data.discoveryMethod) === -1) {
      reasons.push("discoveryMethod must be one of: " +
        G.DISCOVERY_METHODS.join(", ") + ".");
    }
    if (data.id !== undefined && !G.isNonEmptyString(data.id)) {
      reasons.push("id must be a non-empty string.");
    }
    if (reasons.length) {
      throw new Error("Invalid wallet: " + reasons.join(" "));
    }
    var stamp = G.nowIso();
    var record = {
      id: data.id ? data.id.trim() : G.newWalletId(),
      label: data.label.trim(),
      standards: data.standards ? data.standards.slice() : [],
      chains: data.chains ? data.chains.slice() : [],
      state: "DISCOVERED",
      capabilities: {
        readAccounts: false,
        signMessage: false,
        signTransaction: false,
        sendTransaction: false,
        switchChain: false
      },
      grants: {},
      discoveryMethod: data.discoveryMethod || "manual",
      discoveredAt: stamp,
      lastSeen: stamp,
      verificationStatus: "UNVERIFIED",
      freshness: "fresh",
      // Lifecycle extension: a new wallet is DISCOVERED in both views,
      // mode UNKNOWN, no group label, no extended capability granted,
      // and no accounts yet.
      lifecycleState: "DISCOVERED",
      mode: "UNKNOWN",
      groupLabel: null,
      extendedCapabilities: G.defaultExtendedCapabilities(),
      extendedGrants: {},
      accounts: []
    };
    var errors = G.validateWallet(record);
    if (errors.length) {
      throw new Error("Invalid wallet: " + errors.join(" "));
    }
    return record;
  };

  // Adds a wallet to the list. A new wallet must enter as DISCOVERED:
  // a record claiming CONNECTED or later on arrival is rejected, and
  // must reach those states through transitionWallet instead. A
  // duplicate id is rejected. Wallets appear only via this call, with
  // provenance (label + discoveryMethod); the list starts empty.
  G.addWallet = function addWallet(input) {
    var record;
    if (input && typeof input === "object" && G.isNonEmptyString(input.id) &&
        typeof input.state === "string") {
      record = G.cloneWallet(input);
    } else {
      record = G.createWallet(input);
    }
    if (record.state !== "DISCOVERED") {
      throw new Error("Invalid wallet: a new wallet must enter as DISCOVERED, not " +
        record.state + ".");
    }
    var errors = G.validateWallet(record);
    if (errors.length) {
      throw new Error("Invalid wallet: " + errors.join(" "));
    }
    for (var i = 0; i < G.wallets.length; i++) {
      if (G.wallets[i].id === record.id) {
        throw new Error("A wallet with id " + record.id + " already exists.");
      }
    }
    G.wallets.push(record);
    G.audit("wallet-added", record.id, null, "DISCOVERED",
      "Wallet discovered via " + record.discoveryMethod + ".");
    return G.cloneWallet(record);
  };

  G.getWallet = function getWallet(id) {
    if (typeof id !== "string") return null;
    for (var i = 0; i < G.wallets.length; i++) {
      if (G.wallets[i].id === id) return G.cloneWallet(G.wallets[i]);
    }
    return null;
  };

  G.listWallets = function listWallets() {
    return G.wallets.map(G.cloneWallet);
  };

  G.removeWallet = function removeWallet(id) {
    if (typeof id !== "string") return false;
    for (var i = 0; i < G.wallets.length; i++) {
      if (G.wallets[i].id === id) {
        G.wallets.splice(i, 1);
        G.audit("wallet-removed", id, null, null, "Wallet removed from the list.");
        return true;
      }
    }
    return false;
  };

  // ---- State machines -----------------------------------------------------
  //
  // transitionWallet(id, to, noteOrOptions) serves BOTH state machines:
  //   - `to` in the old five states runs the legacy machine exactly as
  //     before (same guards, same allowlist) and moves the lifecycle
  //     state through LEGACY_TO_LIFECYCLE.
  //   - `to` in the 15 lifecycle states runs the lifecycle machine
  //     (LIFECYCLE_TRANSITIONS) and keeps the legacy state in sync.
  // The third argument accepts the legacy plain-string note or an
  // options object { by, note, resolution }. `by` names who requested
  // the move; `resolution` is an owner-approved record
  // { approvedBy, approvedAt, reason } required to leave SECURITY_HOLD
  // or to re-enable a DISABLED wallet. An illegal transition throws
  // and nothing is written.
  G.transitionWallet = function transitionWallet(id, to, noteOrOptions) {
    if (typeof id !== "string") {
      throw new Error("transitionWallet requires a wallet id.");
    }
    var opts = {};
    if (typeof noteOrOptions === "string") {
      opts = { note: noteOrOptions };
    } else if (noteOrOptions && typeof noteOrOptions === "object") {
      opts = noteOrOptions;
    }
    var note = typeof opts.note === "string" ? opts.note : "";
    var wallet = null;
    var index = -1;
    for (var i = 0; i < G.wallets.length; i++) {
      if (G.wallets[i].id === id) { wallet = G.wallets[i]; index = i; break; }
    }
    if (!wallet) {
      throw new Error("No wallet with id " + id + ".");
    }
    if (G.WALLET_STATES.indexOf(to) !== -1) {
      // DISCOVERED / CONNECTED / DISCONNECTED exist in BOTH vocabularies.
      // Route by what is actually legal, fail-closed:
      //   - a SECURITY_HOLD / DISABLED wallet moves only through the
      //     lifecycle path (its resolution guard lives there);
      //   - otherwise the legacy machine wins when its move is legal
      //     (existing behaviour);
      //   - otherwise the lifecycle machine wins when its move is legal
      //     (e.g. STALE -> CONNECTED, or SECURITY_HOLD -> CONNECTED);
      //   - when neither is legal, the legacy machine throws the
      //     illegal-transition error.
      if ((wallet.lifecycleState === "SECURITY_HOLD" ||
           wallet.lifecycleState === "DISABLED") &&
          G.canTransitionLifecycle(wallet.lifecycleState, to)) {
        return G.transitionLifecycle(wallet, index, to, note, opts);
      }
      if (G.canTransition(wallet.state, to)) {
        return G.transitionLegacy(wallet, index, to, note, opts);
      }
      if (G.canTransitionLifecycle(wallet.lifecycleState, to)) {
        return G.transitionLifecycle(wallet, index, to, note, opts);
      }
      return G.transitionLegacy(wallet, index, to, note, opts);
    }
    if (G.LIFECYCLE_STATES.indexOf(to) !== -1) {
      return G.transitionLifecycle(wallet, index, to, note, opts);
    }
    throw new Error("Unknown wallet state: " + to + ".");
  };
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
