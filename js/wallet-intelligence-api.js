/* MTI6-GTADWIY-COCKPIT — Wallet Intelligence: describe/summary, execution gate, audit log, reset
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


  // ---- Truthful views -----------------------------------------------------

  // Truthful detail view for one wallet. Never claims more than the
  // state supports: a DISCOVERED wallet reports no session, no
  // address, no signing, and execution is always unavailable.
  G.describeWallet = function describeWallet(id) {
    var wallet = G.getWallet(id);
    if (!wallet) return null;
    var caps = {};
    G.CAPABILITIES.forEach(function (cap) {
      caps[cap] = {
        enabled: !!wallet.capabilities[cap],
        granted: !!wallet.grants[cap],
        effective: G.hasCapability(id, cap),
        grant: wallet.grants[cap] ? {
          grantedBy: wallet.grants[cap].grantedBy,
          grantedAt: wallet.grants[cap].grantedAt,
          scope: wallet.grants[cap].scope,
          permission: wallet.grants[cap].permission
        } : null
      };
    });
    return {
      id: wallet.id,
      label: wallet.label,
      standards: wallet.standards.slice(),
      chains: wallet.chains.slice(),
      state: wallet.state,
      stateDescription: G.STATE_DESCRIPTIONS[wallet.state] ||
        "Unknown state — nothing was confirmed.",
      lifecycleState: wallet.lifecycleState,
      lifecycleStateDescription:
        G.LIFECYCLE_STATE_DESCRIPTIONS[wallet.lifecycleState] ||
        "Unknown lifecycle state — nothing was confirmed.",
      mode: wallet.mode,
      groupLabel: wallet.groupLabel,
      discoveryMethod: wallet.discoveryMethod,
      discoveredAt: wallet.discoveredAt,
      lastSeen: wallet.lastSeen,
      verificationStatus: wallet.verificationStatus,
      freshness: wallet.freshness,
      freshnessLabel: G.freshnessLabel(wallet, G.DEFAULT_MAX_AGE_DAYS),
      capabilities: caps,
      extendedCapabilities: G.listCapabilities(id),
      // Accounts are shown with TRUNCATED addresses only — the full
      // address is never exposed through a describe view.
      accounts: (wallet.accounts || []).map(function (a) {
        var copy = G.cloneAccount(a);
        copy.publicAddress = G.truncateAddress(a.publicAddress);
        return copy;
      }),
      executionAvailable: false,
      note: "Execution is unavailable in this build. " +
        G.STATE_DESCRIPTIONS[wallet.state]
    };
  };

  // Counts are real counts of stored wallet records only. connected
  // counts wallets at CONNECTED or beyond; signing counts wallets in
  // SIGNING or TRANSACTION_APPROVED. executionAvailable is always
  // false — no transaction execution exists in this build.
  G.summary = function summary() {
    var byState = {};
    G.WALLET_STATES.forEach(function (s) { byState[s] = 0; });
    var byLifecycleState = {};
    G.LIFECYCLE_STATES.forEach(function (s) { byLifecycleState[s] = 0; });
    var connected = 0;
    var signing = 0;
    var watchOnly = 0;
    var readOnly = 0;
    var onHold = 0;
    var disabled = 0;
    var accountCount = 0;
    G.wallets.forEach(function (w) {
      if (byState.hasOwnProperty(w.state)) byState[w.state] += 1;
      if (byLifecycleState.hasOwnProperty(w.lifecycleState)) {
        byLifecycleState[w.lifecycleState] += 1;
      }
      if (G.stateAtLeast(w.state, "CONNECTED")) connected += 1;
      if (w.state === "SIGNING" || w.state === "TRANSACTION_APPROVED") signing += 1;
      if (w.mode === "WATCH_ONLY" || w.lifecycleState === "WATCH_ONLY") watchOnly += 1;
      if (w.mode === "READ_ONLY" || w.lifecycleState === "READ_ONLY") readOnly += 1;
      if (w.lifecycleState === "SECURITY_HOLD") onHold += 1;
      if (w.lifecycleState === "DISABLED") disabled += 1;
      accountCount += (w.accounts || []).length;
    });
    return {
      total: G.wallets.length,
      byState: byState,
      byLifecycleState: byLifecycleState,
      connected: connected,
      signing: signing,
      watchOnly: watchOnly,
      readOnly: readOnly,
      securityHold: onHold,
      disabled: disabled,
      accounts: accountCount,
      executionAvailable: false,
      connectionState: connected > 0 ? "CONNECTED" : "NOT_CONNECTED",
      note: G.wallets.length === 0 ?
        "No wallets discovered — NOT_CONNECTED. Wallets appear only via explicit addWallet with provenance." :
        "Execution is unavailable in this build — no transaction can run from any wallet state."
    };
  };

  // ---- Execution: always unavailable --------------------------------------

  // There is no transaction execution in this build. This is always
  // false, whatever a wallet's state or grants say. TRANSACTION_APPROVED
  // records an approval; it does not create an execution capability,
  // and the StarCommand transactional check is likewise always false.
  G.canExecuteTransaction = function canExecuteTransaction() {
    return false;
  };

  // Never executes. Returns an UNAVAILABLE result, even for a wallet
  // in TRANSACTION_APPROVED state, even with a sendTransaction grant.
  G.requestTransaction = function requestTransaction(id, note) {
    void id;
    void note;
    return {
      executed: false,
      resultState: "UNAVAILABLE",
      message: "Transaction execution is unavailable in this build. " +
        "A wallet approval records approval only — it never executes a transaction, " +
        "moves funds, or signs on the owner's behalf. Nothing was sent, signed, or moved."
    };
  };

  // ---- Audit log ----------------------------------------------------------

  G.getAuditLog = function getAuditLog() {
    return G.auditLog.slice();
  };

  G.clearAuditLog = function clearAuditLog() {
    G.auditLog = [];
    return true;
  };

  // Test / maintenance helper: forgets every wallet and clears the
  // audit log. The list starts empty again — the honest starting state.
  // Also clears recorded price conflicts and provider health, so a
  // fresh load starts UNKNOWN there too.
  G.reset = function reset() {
    G.wallets = [];
    G.auditLog = [];
    G.priceConflicts = [];
    G.walletProviderHealthStore = {};
    return true;
  };
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
