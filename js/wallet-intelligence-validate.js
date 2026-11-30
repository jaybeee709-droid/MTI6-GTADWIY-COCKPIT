/* MTI6-GTADWIY-COCKPIT — Wallet Intelligence: helpers, account/wallet validation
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


  // ---- Helpers ------------------------------------------------------------

  G.nowIso = function nowIso() {
    return new Date().toISOString();
  };

  G.isNonEmptyString = function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
  };

  G.isStringArray = function isStringArray(value) {
    if (!Array.isArray(value)) return false;
    for (var i = 0; i < value.length; i++) {
      if (typeof value[i] !== "string") return false;
    }
    return true;
  };

  G.parseDate = function parseDate(value) {
    if (!value) return null;
    var d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  };

  G.newWalletId = function newWalletId() {
    return "wallet-" + Date.now().toString(36) + "-" +
      Math.random().toString(36).slice(2, 8);
  };

  G.stateAtLeast = function stateAtLeast(state, minimum) {
    if (typeof G.STATE_ORDER[state] !== "number") return false;
    if (typeof G.STATE_ORDER[minimum] !== "number") return false;
    return G.STATE_ORDER[state] >= G.STATE_ORDER[minimum];
  };

  G.canTransition = function canTransition(from, to) {
    if (typeof from !== "string" || typeof to !== "string") return false;
    var allowed = G.TRANSITIONS[from];
    if (!allowed) return false;
    return allowed.indexOf(to) !== -1;
  };

  G.lifecycleStates = function lifecycleStates() {
    return G.LIFECYCLE_STATES.slice();
  };

  G.canTransitionLifecycle = function canTransitionLifecycle(from, to) {
    if (typeof from !== "string" || typeof to !== "string") return false;
    var allowed = G.LIFECYCLE_TRANSITIONS[from];
    if (!allowed) return false;
    return allowed.indexOf(to) !== -1;
  };

  // Keeps the legacy state in step when the lifecycle moves. The
  // lifecycle is the finer view; the legacy state only ever moves to
  // a value its own vocabulary already allows, and a lifecycle move
  // never invents a signing legacy state (SIGNING /
  // TRANSACTION_APPROVED are reached only through the legacy path
  // with its grant guards).
  G.lifecycleToLegacy = function lifecycleToLegacy(to, currentLegacy) {
    if (to === "CONNECTED") {
      if (currentLegacy === "DISCOVERED" ||
          currentLegacy === "DISCONNECTED") return "CONNECTED";
      return currentLegacy;
    }
    if (to === "READ_ONLY" || to === "WATCH_ONLY") {
      if (currentLegacy === "DISCOVERED" ||
          currentLegacy === "DISCONNECTED" ||
          currentLegacy === "ACCOUNT_ACCESSED") return "CONNECTED";
      return currentLegacy;
    }
    if (to === "DISCONNECTED" || to === "CONNECTION_ERROR" ||
        to === "DISABLED") {
      return "DISCONNECTED";
    }
    if (to === "UNKNOWN" || to === "DISCOVERED" || to === "AVAILABLE" ||
        to === "NOT_INSTALLED" || to === "NOT_CONNECTED" ||
        to === "CONNECTING" || to === "UNSUPPORTED") {
      if (to === "DISCOVERED") return "DISCOVERED";
      if (currentLegacy === "CONNECTED" ||
          currentLegacy === "ACCOUNT_ACCESSED" ||
          currentLegacy === "SIGNING" ||
          currentLegacy === "TRANSACTION_APPROVED") return "DISCOVERED";
      return currentLegacy;
    }
    return currentLegacy;
  };

  // ---- Privacy: addresses are truncated everywhere except an explicit,
  // user-confirmed full-address request -----------------------------------
  //
  // truncateAddress: first 6 + last 4 characters, e.g. 0x12ab…9f34.
  // fullAddress: the full address ONLY with { userConfirmed: true },
  // otherwise the truncated form. The audit log is scrubbed the same
  // way: a full address (or secret-looking hex) never lands in it.

  G.truncateAddress = function truncateAddress(address) {
    if (typeof address !== "string") return "";
    var a = address.trim();
    if (a.length <= 10) return a;
    return a.slice(0, 6) + "…" + a.slice(-4);
  };

  G.fullAddress = function fullAddress(address, options) {
    if (typeof address !== "string") return "";
    if (options && options.userConfirmed === true) return address;
    return G.truncateAddress(address);
  };

  G.scrubAuditText = function scrubAuditText(text) {
    if (typeof text !== "string" || !text) return text;
    // A 0x + 64 hex value is private-key-shaped: never log it at all.
    var scrubbed = text.replace(/0x[0-9a-fA-F]{64}/g, "[redacted]");
    // A 0x + 40 hex value is a full EVM address: log it truncated.
    scrubbed = scrubbed.replace(/0x[0-9a-fA-F]{40}/g, function (m) {
      return G.truncateAddress(m);
    });
    return scrubbed;
  };

  G.classifyFreshness = function classifyFreshness(record, maxAgeDays) {
    var max = (maxAgeDays === undefined || maxAgeDays === null) ?
      G.DEFAULT_MAX_AGE_DAYS : Number(maxAgeDays);
    if (!(max >= 0)) max = G.DEFAULT_MAX_AGE_DAYS;
    var d = G.parseDate((record && (record.lastSeen || record.discoveredAt)) || null);
    if (!d) return "unknown";
    var ageDays = (Date.now() - d.getTime()) / 86400000;
    if (ageDays > max) return "stale";
    if (ageDays <= G.FRESH_DAYS) return "fresh";
    return "aging";
  };

  G.freshnessLabel = function freshnessLabel(record, maxAgeDays) {
    var f = G.classifyFreshness(record, maxAgeDays);
    if (f === "fresh") return "Fresh";
    if (f === "aging") return "Aging";
    if (f === "stale") return "Stale";
    return "Unknown age";
  };

  // ---- Account records ----------------------------------------------------
  //
  // An account record is { accountId, walletProviderId, publicAddress,
  // networkId, addressFormat, accountType, label, watchOnly, connected,
  // verifiedSource, discoveredAt, lastSeenAt, lastRefreshAt, status }.
  // publicAddress is required and is NEVER a private key: a
  // secret-looking value (PEM header, 0x + 64 hex, issued token, or
  // any secret word) is rejected, and so is any secret-looking field
  // name anywhere in the record. status VERIFIED requires a
  // verifiedSource — a verified claim with no source is not verified.

  G.PRIVATE_KEY_SHAPE = /^(0x)?[0-9a-fA-F]{64}$/;

  // Returns an array of error strings (empty = valid). Never throws.
  G.validateAccount = function validateAccount(account) {
    var errors = [];
    if (!account || typeof account !== "object" || Array.isArray(account)) {
      return ["Account record must be an object."];
    }
    if (!G.isNonEmptyString(account.accountId)) {
      errors.push("accountId is required and must be a non-empty string.");
    }
    if (!G.isNonEmptyString(account.walletProviderId)) {
      errors.push("walletProviderId is required and must be a non-empty string.");
    }
    if (!G.isNonEmptyString(account.publicAddress)) {
      errors.push("publicAddress is required and must be a non-empty string.");
    } else {
      var addr = String(account.publicAddress).trim();
      if (G.PRIVATE_KEY_SHAPE.test(addr) ||
          G.SECRET_VALUE_PATTERN.test(addr) ||
          G.STRONG_SECRET_VALUE_PATTERN.test(addr)) {
        errors.push("publicAddress looks like a private key or secret and must never be stored — only a public address belongs in an account record.");
      }
    }
    if (!G.isNonEmptyString(account.networkId)) {
      errors.push("networkId is required and must be a non-empty string.");
    }
    if (account.addressFormat !== undefined &&
        account.addressFormat !== null &&
        !G.isNonEmptyString(account.addressFormat)) {
      errors.push("addressFormat must be a non-empty string when present.");
    }
    if (account.accountType !== undefined &&
        account.accountType !== null &&
        !G.isNonEmptyString(account.accountType)) {
      errors.push("accountType must be a non-empty string when present.");
    }
    if (account.label !== undefined && account.label !== null &&
        typeof account.label !== "string") {
      errors.push("label must be a string when present.");
    }
    if (account.watchOnly !== undefined &&
        typeof account.watchOnly !== "boolean") {
      errors.push("watchOnly must be a boolean when present.");
    }
    if (account.connected !== undefined &&
        typeof account.connected !== "boolean") {
      errors.push("connected must be a boolean when present.");
    }
    if (account.status !== undefined && account.status !== null &&
        G.truthStates().indexOf(account.status) === -1) {
      errors.push("Unknown account status: " + account.status + ".");
    }
    if (account.status === "VERIFIED" &&
        !G.isNonEmptyString(account.verifiedSource)) {
      errors.push("status VERIFIED requires a verifiedSource.");
    }
    if (account.verifiedSource !== undefined &&
        account.verifiedSource !== null &&
        typeof account.verifiedSource !== "string") {
      errors.push("verifiedSource must be a string when present.");
    }
    ["discoveredAt", "lastSeenAt", "lastRefreshAt"].forEach(function (f) {
      if (account[f] !== undefined && account[f] !== null &&
          !G.parseDate(account[f])) {
        errors.push(f + " must be a valid date string when present.");
      }
    });
    var secretField = G.findSecret(account, "account");
    if (secretField) {
      errors.push("Field " + secretField +
        " looks like a secret or credential and must not be stored in an account record.");
    }
    return errors;
  };

  // ---- Validation ---------------------------------------------------------

  // Returns an array of error strings (empty = valid). Never throws.
  // A record is valid only when: it carries no secret-looking field,
  // its state is known, every signing capability it claims has a valid
  // grant record, and a SIGNING / TRANSACTION_APPROVED state is backed
  // by at least one signing grant.
  G.validateWallet = function validateWallet(record) {
    var errors = [];
    if (!record || typeof record !== "object") {
      return ["Wallet record must be an object."];
    }
    if (!G.isNonEmptyString(record.id)) {
      errors.push("id is required and must be a non-empty string.");
    }
    if (!G.isNonEmptyString(record.label)) {
      errors.push("label is required and must be a non-empty string.");
    }
    if (record.standards !== undefined) {
      if (!G.isStringArray(record.standards)) {
        errors.push("standards must be an array of strings.");
      } else {
        record.standards.forEach(function (s) {
          if (G.STANDARDS.indexOf(s) === -1) {
            errors.push("Unknown wallet standard: " + s + ".");
          }
        });
      }
    }
    if (record.chains !== undefined && !G.isStringArray(record.chains)) {
      errors.push("chains must be an array of network ids (strings).");
    }
    if (record.state !== undefined &&
        G.WALLET_STATES.indexOf(record.state) === -1) {
      errors.push("state must be one of: " + G.WALLET_STATES.join(", ") + ".");
    }
    if (record.discoveryMethod !== undefined &&
        G.DISCOVERY_METHODS.indexOf(record.discoveryMethod) === -1) {
      errors.push("discoveryMethod must be one of: " +
        G.DISCOVERY_METHODS.join(", ") + ".");
    }
    if (record.verificationStatus !== undefined &&
        G.truthStates().indexOf(record.verificationStatus) === -1) {
      errors.push("Unknown verificationStatus: " + record.verificationStatus + ".");
    }
    if (record.freshness !== undefined &&
        G.FRESHNESS_VALUES.indexOf(record.freshness) === -1) {
      errors.push("freshness must be one of: " + G.FRESHNESS_VALUES.join(", ") + ".");
    }
    if (record.discoveredAt !== undefined && !G.parseDate(record.discoveredAt)) {
      errors.push("discoveredAt must be a valid date string.");
    }
    if (record.lastSeen !== undefined && !G.parseDate(record.lastSeen)) {
      errors.push("lastSeen must be a valid date string.");
    }
    // Capabilities: known keys only, booleans only, and every signing
    // capability set true must carry a valid grant record. A claimed
    // signing capability without a grant is rejected, never inferred.
    var caps = record.capabilities;
    if (caps !== undefined) {
      if (!caps || typeof caps !== "object" || Array.isArray(caps)) {
        errors.push("capabilities must be an object.");
      } else {
        Object.keys(caps).forEach(function (cap) {
          if (G.CAPABILITIES.indexOf(cap) === -1) {
            errors.push("Unknown capability: " + cap + ".");
          } else if (typeof caps[cap] !== "boolean") {
            errors.push("capability " + cap + " must be a boolean.");
          }
        });
        G.SIGNING_CAPABILITIES.forEach(function (cap) {
          if (caps[cap] === true) {
            var grant = record.grants && record.grants[cap];
            if (!grant || typeof grant !== "object") {
              errors.push("Signing capability " + cap +
                " is enabled but has no grant record — signing is never inferred.");
            } else {
              if (!G.isNonEmptyString(grant.grantedBy)) {
                errors.push("Grant for " + cap + " needs a grantedBy.");
              }
              if (!G.parseDate(grant.grantedAt)) {
                errors.push("Grant for " + cap + " needs a valid grantedAt timestamp.");
              }
              if (!G.isNonEmptyString(grant.scope)) {
                errors.push("Grant for " + cap + " needs a scope.");
              }
            }
          }
        });
      }
    }
    if (record.grants !== undefined) {
      if (!record.grants || typeof record.grants !== "object" ||
          Array.isArray(record.grants)) {
        errors.push("grants must be an object.");
      } else {
        Object.keys(record.grants).forEach(function (cap) {
          if (G.CAPABILITIES.indexOf(cap) === -1) {
            errors.push("Grant recorded for unknown capability: " + cap + ".");
          }
        });
      }
    }
    // A SIGNING or TRANSACTION_APPROVED state with no signing grant
    // behind it is malformed: the state must never outrun its grants.
    if (record.state === "SIGNING" || record.state === "TRANSACTION_APPROVED") {
      var hasSigningGrant = false;
      G.SIGNING_CAPABILITIES.forEach(function (cap) {
        if (record.grants && record.grants[cap] &&
            typeof record.grants[cap] === "object") {
          hasSigningGrant = true;
        }
      });
      if (!hasSigningGrant) {
        errors.push("state " + record.state +
          " requires at least one signing grant record.");
      }
    }
    // Lifecycle extension fields: closed vocabularies only.
    if (record.lifecycleState !== undefined &&
        G.LIFECYCLE_STATES.indexOf(record.lifecycleState) === -1) {
      errors.push("lifecycleState must be one of: " +
        G.LIFECYCLE_STATES.join(", ") + ".");
    }
    if (record.mode !== undefined &&
        G.WALLET_MODES.indexOf(record.mode) === -1) {
      errors.push("mode must be one of: " + G.WALLET_MODES.join(", ") + ".");
    }
    if (record.groupLabel !== undefined && record.groupLabel !== null &&
        G.GROUP_LABELS.indexOf(record.groupLabel) === -1) {
      errors.push("groupLabel must be one of: " +
        G.GROUP_LABELS.join(", ") + ".");
    }
    // Extended capabilities: known names only, { name, granted, source }
    // shape, a grant needs a source, CAN_EXECUTE is always false, and
    // a signing / broadcast grant needs an explicit grant record.
    // A WATCH_ONLY wallet (mode or lifecycle state) can never hold a
    // signing / broadcast / execution capability.
    var isWatchOnly = record.mode === "WATCH_ONLY" ||
      record.lifecycleState === "WATCH_ONLY";
    if (record.extendedCapabilities !== undefined) {
      var ext = record.extendedCapabilities;
      if (!ext || typeof ext !== "object" || Array.isArray(ext)) {
        errors.push("extendedCapabilities must be an object.");
      } else {
        Object.keys(ext).forEach(function (cap) {
          if (G.EXTENDED_CAPABILITIES.indexOf(cap) === -1) {
            errors.push("Unknown extended capability: " + cap + ".");
            return;
          }
          var entry = ext[cap];
          if (!entry || typeof entry !== "object" ||
              Array.isArray(entry)) {
            errors.push("Extended capability " + cap +
              " must be an object { name, granted, source }.");
            return;
          }
          if (entry.name !== undefined && entry.name !== cap) {
            errors.push("Extended capability " + cap +
              " has a mismatched name: " + entry.name + ".");
          }
          if (typeof entry.granted !== "boolean") {
            errors.push("Extended capability " + cap +
              " granted must be a boolean.");
            return;
          }
          if (entry.granted === true) {
            if (!G.isNonEmptyString(entry.source)) {
              errors.push("Extended capability " + cap +
                " is granted but has no source — a capability with no source is UNKNOWN, never granted.");
            }
            if (cap === "CAN_EXECUTE") {
              errors.push("CAN_EXECUTE is always false — execution is not authorised.");
            }
            if (isWatchOnly &&
                G.WATCH_ONLY_FORBIDDEN.indexOf(cap) !== -1) {
              errors.push("A WATCH_ONLY wallet can never hold " + cap + ".");
            }
            if (G.EXTENDED_SIGNING_CAPABILITIES.indexOf(cap) !== -1) {
              var eGrant = record.extendedGrants &&
                record.extendedGrants[cap];
              if (!eGrant || typeof eGrant !== "object" ||
                  !G.isNonEmptyString(eGrant.grantedBy) ||
                  !G.parseDate(eGrant.grantedAt)) {
                errors.push("Extended capability " + cap +
                  " is granted but has no explicit grant record (grantedBy + grantedAt) — signing is never inferred.");
              }
            }
          }
        });
      }
    }
    if (record.extendedGrants !== undefined) {
      if (!record.extendedGrants || typeof record.extendedGrants !== "object" ||
          Array.isArray(record.extendedGrants)) {
        errors.push("extendedGrants must be an object.");
      } else {
        Object.keys(record.extendedGrants).forEach(function (cap) {
          if (G.EXTENDED_CAPABILITIES.indexOf(cap) === -1) {
            errors.push("Extended grant recorded for unknown capability: " + cap + ".");
          }
        });
      }
    }
    // Accounts: every stored account must validate on its own, and
    // the wallet must never carry a secret-looking field.
    if (record.accounts !== undefined) {
      if (!Array.isArray(record.accounts)) {
        errors.push("accounts must be an array.");
      } else {
        record.accounts.forEach(function (acct, idx) {
          G.validateAccount(acct).forEach(function (e) {
            errors.push("accounts[" + idx + "]: " + e);
          });
        });
      }
    }
    var secretField = G.findSecret(record, "");
    if (secretField) {
      errors.push("Field " + secretField +
        " looks like a secret or credential and must not be stored in a wallet record.");
    }
    return errors;
  };
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
