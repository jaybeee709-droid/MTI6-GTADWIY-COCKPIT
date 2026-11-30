/* MTI6-GTADWIY-COCKPIT — Wallet Intelligence: capability reads, modes, labels, accounts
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


  G.getCapability = function getCapability(id, capability) {
    if (typeof id !== "string") return null;
    if (G.EXTENDED_CAPABILITIES.indexOf(capability) === -1) return null;
    var wallet = G.getWallet(id);
    if (!wallet) return null;
    var entry = wallet.extendedCapabilities[capability];
    return entry ? { name: entry.name, granted: entry.granted,
      source: entry.source } : null;
  };

  G.listCapabilities = function listCapabilities(id) {
    var wallet = G.getWallet(id);
    if (!wallet) return null;
    return G.EXTENDED_CAPABILITIES.map(function (cap) {
      var entry = wallet.extendedCapabilities[cap];
      return { name: cap, granted: !!entry.granted,
        source: entry.source === undefined ? null : entry.source };
    });
  };

  G.capabilitySet = function capabilitySet() {
    return G.EXTENDED_CAPABILITIES.slice();
  };

  // ---- Wallet mode --------------------------------------------------------
  //
  // Sets the mode flag. WATCH_ONLY / READ_ONLY strip any extended
  // signing / broadcast capability the wallet held — a read-only
  // wallet holds none, and the grants do not silently survive the
  // mode change. The mode never grants anything: moving to FULL
  // restores no capability.
  G.setWalletMode = function setWalletMode(id, mode) {
    if (typeof id !== "string") {
      throw new Error("setWalletMode requires a wallet id.");
    }
    if (G.WALLET_MODES.indexOf(mode) === -1) {
      throw new Error("Unknown wallet mode: " + mode +
        " (one of: " + G.WALLET_MODES.join(", ") + ").");
    }
    var wallet = null;
    var index = -1;
    for (var i = 0; i < G.wallets.length; i++) {
      if (G.wallets[i].id === id) { wallet = G.wallets[i]; index = i; break; }
    }
    if (!wallet) {
      throw new Error("No wallet with id " + id + ".");
    }
    var updated = G.cloneWallet(wallet);
    updated.mode = mode;
    if (mode === "WATCH_ONLY" || mode === "READ_ONLY") {
      G.EXTENDED_SIGNING_CAPABILITIES.forEach(function (cap) {
        updated.extendedCapabilities[cap] = {
          name: cap, granted: false, source: null
        };
        delete updated.extendedGrants[cap];
      });
    }
    updated.lastSeen = G.nowIso();
    var errors = G.validateWallet(updated);
    if (errors.length) {
      throw new Error("Invalid wallet: " + errors.join(" "));
    }
    G.wallets[index] = updated;
    G.audit("mode-set", id, wallet.mode, mode,
      "Wallet mode set to " + mode + ".");
    return G.cloneWallet(updated);
  };

  // ---- Grouping labels (organisational only) ------------------------------
  //
  // setGroupLabel only writes the label. It never changes a
  // capability, a grant, a state, or a mode: a label is a filing
  // drawer, not a permission.
  G.setGroupLabel = function setGroupLabel(id, label) {
    if (typeof id !== "string") {
      throw new Error("setGroupLabel requires a wallet id.");
    }
    if (G.GROUP_LABELS.indexOf(label) === -1) {
      throw new Error("Unknown group label: " + label +
        " (one of: " + G.GROUP_LABELS.join(", ") + ").");
    }
    var wallet = null;
    var index = -1;
    for (var i = 0; i < G.wallets.length; i++) {
      if (G.wallets[i].id === id) { wallet = G.wallets[i]; index = i; break; }
    }
    if (!wallet) {
      throw new Error("No wallet with id " + id + ".");
    }
    var updated = G.cloneWallet(wallet);
    updated.groupLabel = label;
    updated.lastSeen = G.nowIso();
    var errors = G.validateWallet(updated);
    if (errors.length) {
      throw new Error("Invalid wallet: " + errors.join(" "));
    }
    G.wallets[index] = updated;
    G.audit("group-label-set", id, wallet.groupLabel, label,
      "Group label set to " + label + " (organisational only — no capability changed).");
    return G.cloneWallet(updated);
  };

  // ---- Accounts -----------------------------------------------------------
  //
  // addAccount stores one account record on a wallet. The record is
  // validated first (validateAccount): publicAddress is required and
  // is never a private key, and status VERIFIED requires a
  // verifiedSource. A duplicate accountId on the same wallet is
  // rejected. The audit entry carries the truncated address only.
  G.addAccount = function addAccount(walletId, account) {
    if (typeof walletId !== "string") {
      throw new Error("addAccount requires a wallet id.");
    }
    var wallet = null;
    var index = -1;
    for (var i = 0; i < G.wallets.length; i++) {
      if (G.wallets[i].id === walletId) { wallet = G.wallets[i]; index = i; break; }
    }
    if (!wallet) {
      throw new Error("No wallet with id " + walletId + ".");
    }
    var errors = G.validateAccount(account);
    if (errors.length) {
      throw new Error("Invalid account: " + errors.join(" "));
    }
    for (var j = 0; j < wallet.accounts.length; j++) {
      if (wallet.accounts[j].accountId === account.accountId) {
        throw new Error("Wallet " + walletId + " already has an account with accountId " +
          account.accountId + ".");
      }
    }
    var stamp = G.nowIso();
    var stored = G.cloneAccount(account);
    stored.accountId = String(account.accountId).trim();
    stored.walletProviderId = String(account.walletProviderId).trim();
    stored.publicAddress = String(account.publicAddress).trim();
    stored.networkId = String(account.networkId).trim();
    stored.addressFormat = account.addressFormat !== undefined &&
      account.addressFormat !== null ? String(account.addressFormat) : null;
    stored.accountType = account.accountType !== undefined &&
      account.accountType !== null ? String(account.accountType) : null;
    stored.label = account.label !== undefined && account.label !== null ?
      String(account.label) : null;
    stored.watchOnly = account.watchOnly === true;
    stored.connected = account.connected === true;
    stored.status = account.status !== undefined && account.status !== null ?
      account.status : "UNKNOWN";
    stored.verifiedSource = account.verifiedSource !== undefined &&
      account.verifiedSource !== null ? String(account.verifiedSource) : null;
    stored.discoveredAt = account.discoveredAt || stamp;
    stored.lastSeenAt = account.lastSeenAt || stamp;
    stored.lastRefreshAt = account.lastRefreshAt || stamp;
    // Freshness metadata (W13): every recorded financial data object
    // carries when it was observed, when it was received, its age,
    // its source, its verification, and its derived freshness state.
    // Never LIVE: freshness is an age judgement, not a liveness claim.
    stored.freshnessMeta = G.stampFreshness({
      observedAt: stored.lastRefreshAt || stored.lastSeenAt,
      receivedAt: stamp,
      source: stored.verifiedSource || "",
      verification: stored.status
    });
    var updated = G.cloneWallet(wallet);
    updated.accounts.push(stored);
    updated.lastSeen = stamp;
    var walletErrors = G.validateWallet(updated);
    if (walletErrors.length) {
      throw new Error("Invalid wallet: " + walletErrors.join(" "));
    }
    G.wallets[index] = updated;
    G.audit("account-added", walletId, null, null,
      "Account " + stored.accountId + " added (" +
      G.truncateAddress(stored.publicAddress) + " on " + stored.networkId + ").");
    return G.cloneAccount(stored);
  };

  G.listAccounts = function listAccounts(walletId) {
    if (typeof walletId !== "string") return [];
    var wallet = G.getWallet(walletId);
    if (!wallet) return [];
    return wallet.accounts.map(G.cloneAccount);
  };

  G.getAccount = function getAccount(accountId) {
    if (typeof accountId !== "string") return null;
    for (var i = 0; i < G.wallets.length; i++) {
      var accounts = G.wallets[i].accounts || [];
      for (var j = 0; j < accounts.length; j++) {
        if (accounts[j].accountId === accountId) {
          var copy = G.cloneAccount(accounts[j]);
          copy.walletId = G.wallets[i].id;
          return copy;
        }
      }
    }
    return null;
  };

  // A capability is EFFECTIVE only when all three hold: the flag is
  // true, a grant record exists, and the wallet is at or above the
  // capability's minimum state. A granted signing capability reports
  // false while the wallet is merely CONNECTED.
  G.hasCapability = function hasCapability(id, capability) {
    if (typeof id !== "string") return false;
    if (G.CAPABILITIES.indexOf(capability) === -1) return false;
    var wallet = null;
    for (var i = 0; i < G.wallets.length; i++) {
      if (G.wallets[i].id === id) { wallet = G.wallets[i]; break; }
    }
    if (!wallet) return false;
    if (!wallet.capabilities[capability]) return false;
    if (!wallet.grants[capability]) return false;
    return G.stateAtLeast(wallet.state, G.CAPABILITY_MIN_STATE[capability]);
  };
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
