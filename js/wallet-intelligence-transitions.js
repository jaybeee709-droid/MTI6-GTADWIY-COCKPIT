/* MTI6-GTADWIY-COCKPIT — Wallet Intelligence: lifecycle transitions, capability grants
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


  // The legacy machine, unchanged in behaviour: strict allowlist,
  // SIGNING needs a signing grant, TRANSACTION_APPROVED needs a
  // sendTransaction grant plus an approval reference in the note.
  // Added fail-closed guards: a DISABLED wallet is terminal (no
  // legacy move), a SECURITY_HOLD wallet moves only through the
  // lifecycle path with an owner-approved resolution record, and a
  // WATCH_ONLY / READ_ONLY wallet never steps into a signing legacy
  // state.
  G.transitionLegacy = function transitionLegacy(wallet, index, to, note, opts) {
    if (wallet.lifecycleState === "DISABLED") {
      throw new Error("Cannot move wallet " + wallet.id + ": it is DISABLED — " +
        "terminal unless re-enabled by an owner record via the lifecycle transition to DISCOVERED.");
    }
    if (wallet.lifecycleState === "SECURITY_HOLD") {
      throw new Error("Cannot move wallet " + wallet.id + ": it is on SECURITY_HOLD — " +
        "release it first via a lifecycle transition with an owner-approved resolution record.");
    }
    if ((to === "CONNECTED" || to === "ACCOUNT_ACCESSED" ||
         to === "SIGNING" || to === "TRANSACTION_APPROVED") &&
        (wallet.lifecycleState === "UNSUPPORTED" ||
         wallet.lifecycleState === "NOT_INSTALLED")) {
      throw new Error("Cannot move wallet " + wallet.id + " to " + to + ": it is " +
        wallet.lifecycleState + " — an unsupported or not-installed wallet cannot open a session.");
    }
    if ((wallet.lifecycleState === "WATCH_ONLY" ||
         wallet.lifecycleState === "READ_ONLY" ||
         wallet.mode === "WATCH_ONLY" || wallet.mode === "READ_ONLY") &&
        (to === "ACCOUNT_ACCESSED" || to === "SIGNING" ||
         to === "TRANSACTION_APPROVED")) {
      throw new Error("Cannot move wallet " + wallet.id + " to " + to + ": it is " +
        (wallet.mode === "WATCH_ONLY" || wallet.lifecycleState === "WATCH_ONLY" ?
          "WATCH_ONLY" : "READ_ONLY") + " — no signing path from a read-only wallet.");
    }
    if (!G.canTransition(wallet.state, to)) {
      throw new Error("Illegal wallet transition: " + wallet.state + " -> " +
        to + " is not allowed.");
    }
    if (to === "SIGNING") {
      var hasSigning = false;
      G.SIGNING_CAPABILITIES.forEach(function (cap) {
        if (wallet.capabilities[cap] && wallet.grants[cap]) hasSigning = true;
      });
      if (!hasSigning) {
        throw new Error("Cannot move wallet " + wallet.id + " to SIGNING: no signing " +
          "capability has been granted (a grant record is required).");
      }
    }
    if (to === "TRANSACTION_APPROVED") {
      if (!wallet.capabilities.sendTransaction || !wallet.grants.sendTransaction) {
        throw new Error("Cannot move wallet " + wallet.id + " to TRANSACTION_APPROVED: " +
          "no sendTransaction grant record exists.");
      }
      if (!G.isNonEmptyString(note)) {
        throw new Error("Cannot move wallet " + wallet.id + " to TRANSACTION_APPROVED: " +
          "the approval reference (note) is required — a specific transaction must be named.");
      }
    }
    var from = wallet.state;
    var updated = G.cloneWallet(wallet);
    updated.state = to;
    updated.lifecycleState = G.LEGACY_TO_LIFECYCLE[to];
    updated.lastSeen = G.nowIso();
    updated.freshness = G.classifyFreshness(updated, G.DEFAULT_MAX_AGE_DAYS);
    var errors = G.validateWallet(updated);
    if (errors.length) {
      throw new Error("Invalid wallet: " + errors.join(" "));
    }
    G.wallets[index] = updated;
    G.audit("transition", wallet.id, from, to, note);
    return G.cloneWallet(updated);
  };

  // The lifecycle machine. Guards, all fail-closed:
  //   - the move must be in LIFECYCLE_TRANSITIONS from the current
  //     lifecycle state;
  //   - entering SECURITY_HOLD needs a reason (note or by);
  //   - leaving SECURITY_HOLD needs an owner-approved resolution
  //     record { approvedBy, approvedAt, reason };
  //   - leaving DISABLED (only back to DISCOVERED) needs the same
  //     owner record — DISABLED is otherwise terminal;
  //   - entering SIGNING legacy states is impossible here: a
  //     SIGNING / TRANSACTION_APPROVED legacy state blocks entry to
  //     WATCH_ONLY / READ_ONLY until its grants are revoked.
  // Entering WATCH_ONLY / READ_ONLY strips extended signing and
  // broadcast capabilities (a read-only wallet holds none) and syncs
  // the mode flag; entering CONNECTED restores mode FULL from a
  // read-only mode. The legacy state is kept in sync.
  G.transitionLifecycle = function transitionLifecycle(wallet, index, to, note, opts) {
    var from = wallet.lifecycleState;
    if (!G.canTransitionLifecycle(from, to)) {
      throw new Error("Illegal lifecycle transition: " + from + " -> " +
        to + " is not allowed.");
    }
    if (to === "SECURITY_HOLD") {
      if (from !== "CONNECTED" && from !== "READ_ONLY" &&
          from !== "WATCH_ONLY") {
        throw new Error("SECURITY_HOLD is reachable only from CONNECTED, " +
          "READ_ONLY or WATCH_ONLY, not from " + from + ".");
      }
      if (!G.isNonEmptyString(note) && !G.isNonEmptyString(opts.by)) {
        throw new Error("Entering SECURITY_HOLD requires a reason (note or by).");
      }
    }
    if (from === "SECURITY_HOLD" || from === "DISABLED") {
      var resolution = (opts && opts.resolution) || null;
      var resErrors = [];
      if (!resolution || typeof resolution !== "object") {
        resErrors.push("an owner-approved resolution record { approvedBy, approvedAt, reason } is required");
      } else {
        if (!G.isNonEmptyString(resolution.approvedBy)) {
          resErrors.push("resolution.approvedBy is required (who approved the release)");
        }
        if (!G.parseDate(resolution.approvedAt)) {
          resErrors.push("resolution.approvedAt must be a valid timestamp");
        }
        if (!G.isNonEmptyString(resolution.reason)) {
          resErrors.push("resolution.reason is required (why the hold / disablement is released)");
        }
      }
      if (resErrors.length) {
        throw new Error("Cannot leave " + from + " for wallet " + wallet.id + ": " +
          resErrors.join("; ") + ".");
      }
    }
    if ((to === "WATCH_ONLY" || to === "READ_ONLY") &&
        (wallet.state === "SIGNING" ||
         wallet.state === "TRANSACTION_APPROVED")) {
      throw new Error("Cannot move wallet " + wallet.id + " to " + to +
        ": it is in legacy state " + wallet.state +
        " — revoke its signing grants first so it steps back to ACCOUNT_ACCESSED.");
    }
    var updated = G.cloneWallet(wallet);
    updated.lifecycleState = to;
    updated.state = G.lifecycleToLegacy(to, wallet.state);
    if (to === "WATCH_ONLY" || to === "READ_ONLY") {
      updated.mode = to;
      // A read-only wallet holds no signing / broadcast capability:
      // strip the extended grants, never keep them silently.
      G.EXTENDED_SIGNING_CAPABILITIES.forEach(function (cap) {
        updated.extendedCapabilities[cap] = {
          name: cap, granted: false, source: null
        };
        delete updated.extendedGrants[cap];
      });
    } else if (to === "CONNECTED" &&
               (updated.mode === "WATCH_ONLY" ||
                updated.mode === "READ_ONLY")) {
      updated.mode = "FULL";
    }
    updated.lastSeen = G.nowIso();
    updated.freshness = G.classifyFreshness(updated, G.DEFAULT_MAX_AGE_DAYS);
    var errors = G.validateWallet(updated);
    if (errors.length) {
      throw new Error("Invalid wallet: " + errors.join(" "));
    }
    G.wallets[index] = updated;
    var auditNote = note;
    if (opts && opts.resolution) {
      auditNote += (auditNote ? " " : "") +
        "Resolution approved by " + opts.resolution.approvedBy + ".";
    }
    G.audit("lifecycle-transition", wallet.id, from, to, auditNote);
    return G.cloneWallet(updated);
  };

  // ---- Capability grants --------------------------------------------------

  // Records an explicit grant for one capability. Never inferred: the
  // grant record must name who granted it, when, and its scope. The
  // wallet must already be at or above the grant's minimum state
  // (e.g. a signing grant needs ACCOUNT_ACCESSED first — a merely
  // DISCOVERED wallet can grant nothing). The grant sets the
  // capability flag true; hasCapability() still gates effectiveness
  // on state.
  G.grantCapability = function grantCapability(id, capability, grant) {
    if (typeof id !== "string") {
      throw new Error("grantCapability requires a wallet id.");
    }
    if (G.CAPABILITIES.indexOf(capability) === -1) {
      throw new Error("Unknown capability: " + capability + ".");
    }
    var wallet = null;
    var index = -1;
    for (var i = 0; i < G.wallets.length; i++) {
      if (G.wallets[i].id === id) { wallet = G.wallets[i]; index = i; break; }
    }
    if (!wallet) {
      throw new Error("No wallet with id " + id + ".");
    }
    if (G.SIGNING_CAPABILITIES.indexOf(capability) !== -1 &&
        (wallet.mode === "WATCH_ONLY" || wallet.mode === "READ_ONLY" ||
         wallet.lifecycleState === "WATCH_ONLY" ||
         wallet.lifecycleState === "READ_ONLY")) {
      throw new Error("Cannot grant " + capability + " to wallet " + id +
        ": it is " + (wallet.mode === "WATCH_ONLY" ||
          wallet.lifecycleState === "WATCH_ONLY" ? "WATCH_ONLY" : "READ_ONLY") +
        " — no signing capability on a read-only wallet.");
    }
    var minState = G.GRANT_MIN_STATE[capability];
    if (!G.stateAtLeast(wallet.state, minState)) {
      throw new Error("Cannot grant " + capability + " to wallet " + id +
        ": wallet is " + wallet.state + ", grant requires at least " + minState + ".");
    }
    var g = (grant && typeof grant === "object") ? grant : {};
    var reasons = [];
    if (!G.isNonEmptyString(g.grantedBy)) {
      reasons.push("grant.grantedBy is required (who granted this capability).");
    }
    if (!G.parseDate(g.grantedAt)) {
      reasons.push("grant.grantedAt must be a valid timestamp.");
    }
    if (!G.isNonEmptyString(g.scope)) {
      reasons.push("grant.scope is required (what this grant covers).");
    }
    if (reasons.length) {
      throw new Error("Invalid capability grant: " + reasons.join(" "));
    }
    var updated = G.cloneWallet(wallet);
    updated.capabilities[capability] = true;
    updated.grants[capability] = {
      grantedBy: String(g.grantedBy).trim(),
      grantedAt: new Date(g.grantedAt).toISOString(),
      scope: String(g.scope).trim(),
      permission: G.isNonEmptyString(g.permission) ?
        String(g.permission).trim() : G.defaultGrantPermission(capability)
    };
    updated.lastSeen = G.nowIso();
    var errors = G.validateWallet(updated);
    if (errors.length) {
      throw new Error("Invalid wallet: " + errors.join(" "));
    }
    G.wallets[index] = updated;
    G.audit("capability-granted", id, wallet.state, wallet.state,
      capability + " granted by " + updated.grants[capability].grantedBy +
      " (" + updated.grants[capability].scope + ").");
    return G.cloneWallet(updated);
  };

  // Revokes a capability and deletes its grant record. If the wallet
  // is in SIGNING or TRANSACTION_APPROVED and this was its last
  // signing grant, the state steps back down to ACCOUNT_ACCESSED:
  // a wallet with no signing grant must not sit in a signing state.
  G.revokeCapability = function revokeCapability(id, capability) {
    if (typeof id !== "string") {
      throw new Error("revokeCapability requires a wallet id.");
    }
    if (G.CAPABILITIES.indexOf(capability) === -1) {
      throw new Error("Unknown capability: " + capability + ".");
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
    updated.capabilities[capability] = false;
    delete updated.grants[capability];
    var note = capability + " revoked.";
    if ((updated.state === "SIGNING" ||
         updated.state === "TRANSACTION_APPROVED")) {
      var stillSigning = false;
      G.SIGNING_CAPABILITIES.forEach(function (cap) {
        if (updated.capabilities[cap] && updated.grants[cap]) stillSigning = true;
      });
      if (!stillSigning) {
        updated.state = "ACCOUNT_ACCESSED";
        note += " Last signing grant removed — state stepped back to ACCOUNT_ACCESSED.";
      }
    }
    updated.lastSeen = G.nowIso();
    var errors = G.validateWallet(updated);
    if (errors.length) {
      throw new Error("Invalid wallet: " + errors.join(" "));
    }
    G.wallets[index] = updated;
    G.audit("capability-revoked", id, wallet.state, updated.state, note);
    return G.cloneWallet(updated);
  };

  // ---- Extended capabilities (16, closed set) ---------------------------
  //
  // setCapability(id, capability, granted, source[, grantRecord]):
  //   - capability must be one of the 16; granted must be a boolean.
  //   - granting (true) requires a non-empty source: a capability
  //     with no source is UNKNOWN, never granted.
  //   - CAN_EXECUTE can never be granted: execution is not authorised.
  //   - CAN_SIGN_MESSAGE / CAN_SIGN_TRANSACTION / CAN_BROADCAST need
  //     an explicit grant record { grantedBy, grantedAt } — passed as
  //     the fifth argument, or as an object source
  //     { source, grantedBy, grantedAt }. Without it the capability
  //     stays false and the call throws.
  //   - a WATCH_ONLY wallet (mode or lifecycle state) can never hold
  //     a signing / broadcast / execution capability.
  // Revoking (granted === false) needs no source and clears the grant
  // record. Every change is audit-logged. Returns the stored record.
  G.setCapability = function setCapability(id, capability, granted, source, grantRecord) {
    if (typeof id !== "string") {
      throw new Error("setCapability requires a wallet id.");
    }
    if (G.EXTENDED_CAPABILITIES.indexOf(capability) === -1) {
      throw new Error("Unknown extended capability: " + capability + ".");
    }
    if (typeof granted !== "boolean") {
      throw new Error("setCapability requires granted to be a boolean.");
    }
    var wallet = null;
    var index = -1;
    for (var i = 0; i < G.wallets.length; i++) {
      if (G.wallets[i].id === id) { wallet = G.wallets[i]; index = i; break; }
    }
    if (!wallet) {
      throw new Error("No wallet with id " + id + ".");
    }
    if (granted === true) {
      if (capability === "CAN_EXECUTE") {
        throw new Error("CAN_EXECUTE is always false — transaction execution " +
          "is not authorised in this build, and the capability can never be granted.");
      }
      var sourceText = null;
      var grant = (grantRecord && typeof grantRecord === "object") ?
        grantRecord : null;
      if (typeof source === "string") {
        sourceText = source;
      } else if (source && typeof source === "object") {
        sourceText = typeof source.source === "string" ? source.source : null;
        if (!grant) grant = source;
      }
      if (!G.isNonEmptyString(sourceText)) {
        throw new Error("Cannot grant " + capability + " to wallet " + id +
          ": a source is required — a capability with no source is UNKNOWN, never granted.");
      }
      var isWatchOnly = wallet.mode === "WATCH_ONLY" ||
        wallet.lifecycleState === "WATCH_ONLY";
      if (isWatchOnly && G.WATCH_ONLY_FORBIDDEN.indexOf(capability) !== -1) {
        throw new Error("Cannot grant " + capability + " to wallet " + id +
          ": it is WATCH_ONLY — a watch-only wallet can never hold a signing, broadcast or execution capability.");
      }
      if ((wallet.mode === "READ_ONLY" ||
           wallet.lifecycleState === "READ_ONLY") &&
          G.EXTENDED_SIGNING_CAPABILITIES.indexOf(capability) !== -1) {
        throw new Error("Cannot grant " + capability + " to wallet " + id +
          ": it is READ_ONLY — no signing capability on a read-only wallet.");
      }
      if (G.EXTENDED_SIGNING_CAPABILITIES.indexOf(capability) !== -1) {
        if (!grant || !G.isNonEmptyString(grant.grantedBy) ||
            !G.parseDate(grant.grantedAt)) {
          throw new Error("Cannot grant " + capability + " to wallet " + id +
            ": an explicit grant record { grantedBy, grantedAt } is required — signing is never inferred. The capability stays false.");
        }
      }
      var updated = G.cloneWallet(wallet);
      updated.extendedCapabilities[capability] = {
        name: capability,
        granted: true,
        source: sourceText.trim()
      };
      if (G.EXTENDED_SIGNING_CAPABILITIES.indexOf(capability) !== -1) {
        updated.extendedGrants[capability] = {
          grantedBy: String(grant.grantedBy).trim(),
          grantedAt: new Date(grant.grantedAt).toISOString(),
          source: sourceText.trim()
        };
      }
      updated.lastSeen = G.nowIso();
      var errors = G.validateWallet(updated);
      if (errors.length) {
        throw new Error("Invalid wallet: " + errors.join(" "));
      }
      G.wallets[index] = updated;
      G.audit("capability-set", id, wallet.lifecycleState,
        updated.lifecycleState,
        capability + " granted from " + sourceText.trim() + ".");
      return G.cloneWallet(updated);
    }
    var revoked = G.cloneWallet(wallet);
    revoked.extendedCapabilities[capability] = {
      name: capability, granted: false, source: null
    };
    delete revoked.extendedGrants[capability];
    revoked.lastSeen = G.nowIso();
    var revokeErrors = G.validateWallet(revoked);
    if (revokeErrors.length) {
      throw new Error("Invalid wallet: " + revokeErrors.join(" "));
    }
    G.wallets[index] = revoked;
    G.audit("capability-set", id, wallet.lifecycleState,
      revoked.lifecycleState, capability + " revoked.");
    return G.cloneWallet(revoked);
  };
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
