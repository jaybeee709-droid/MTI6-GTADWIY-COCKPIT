/* MTI6-GTADWIY-COCKPIT — Wallet Intelligence: freshness, error states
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


  // ---- Freshness / resilience + RPC failover + error states (W13) --------
  //
  // Freshness is an AGE judgement, never a liveness claim: no function
  // in this section returns a "LIVE" state, and a record without an
  // observedAt is UNKNOWN — never claimed FRESH. Thresholds:
  //   FRESH  — observed within the last 5 minutes
  //   AGING  — observed within the last 60 minutes
  //   STALE  — observed more than 60 minutes ago
  //   UNKNOWN — no observedAt to judge by
  // Every financial data object the module records (account records
  // via addAccount, and any balance / position snapshot passed through
  // withFreshness) carries a freshnessMeta record
  //   { observedAt, receivedAt, cacheAge, source, verification,
  //     freshnessState }
  // cacheAge is the age of the observation in milliseconds at stamp
  // time (now - observedAt); null when there is no observedAt.
  //
  // RPC failover is a PURE ORDERING function, never a fetch. When
  // NetworkIntelligence is loaded, resolveRpcProvider DELEGATES to
  // NetworkIntelligence.resolveProvider (same ordering semantics:
  // first HEALTHY in tier order; DEGRADED only when no HEALTHY exists;
  // STALE CACHE only with explicit { allowStaleCache: true }; else
  // UNAVAILABLE) and the local implementation below is not used.
  // When NetworkIntelligence is absent, the local implementation runs
  // with IDENTICAL semantics, consulting this module's own recorded
  // provider health (recordProviderHealth) the way
  // NetworkIntelligence consults its own store. There is exactly one
  // failover ordering — never a competing one.
  //
  // Error states are a CLOSED vocabulary (ERROR_STATES). describeError
  // returns a structured record, never a thrown exception for an
  // expected state, and never a zero substituted for unavailable
  // financial data: BALANCE_UNAVAILABLE carries no balance value.
  //
  // A price conflict is never silently resolved to one price: the
  // record carries the conflicting prices and their sources and NO
  // chosen value.

  G.FRESHNESS_STATES = ["FRESH", "AGING", "STALE", "UNKNOWN"];
  G.FRESH_MS = 5 * 60 * 1000;
  G.AGING_MS = 60 * 60 * 1000;

  G.deepCopy = function deepCopy(value) {
    return JSON.parse(JSON.stringify(value));
  };

  G.freshnessStateFor = function freshnessStateFor(observedDate, nowMs) {
    if (!observedDate) return "UNKNOWN";
    var age = nowMs - observedDate.getTime();
    if (age < 0) age = 0; // Clock skew: an observation dated in the
    // future is treated as just observed, never as an error.
    if (age <= G.FRESH_MS) return "FRESH";
    if (age <= G.AGING_MS) return "AGING";
    return "STALE";
  };

  // Stamps freshness metadata onto a financial data observation.
  // input: { observedAt, receivedAt?, source?, verification? }.
  // verification is kept only when it is a known truth state,
  // otherwise UNKNOWN — an unverifiable verification claim is not
  // verification. Returns a fresh record; never throws.
  G.stampFreshness = function stampFreshness(input, nowMs) {
    var data = (input && typeof input === "object") ? input : {};
    var now = (typeof nowMs === "number" && !isNaN(nowMs)) ? nowMs : Date.now();
    var observed = G.parseDate(data.observedAt);
    var received = G.parseDate(data.receivedAt);
    var verification = G.isNonEmptyString(data.verification) ?
      String(data.verification).trim() : "UNKNOWN";
    if (G.truthStates().indexOf(verification) === -1) verification = "UNKNOWN";
    return {
      observedAt: observed ? observed.toISOString() : null,
      receivedAt: received ? received.toISOString() : null,
      cacheAge: observed ? (now - observed.getTime()) : null,
      source: G.isNonEmptyString(data.source) ? String(data.source).trim() : "",
      verification: verification,
      freshnessState: G.freshnessStateFor(observed, now)
    };
  };

  // The freshness state of a stamped metadata record, re-derived from
  // its observedAt against now (optional nowMs for tests). A record
  // without observedAt is UNKNOWN — never claimed FRESH.
  G.freshnessOf = function freshnessOf(metadata, nowMs) {
    if (!metadata || typeof metadata !== "object") return "UNKNOWN";
    var observed = G.parseDate(metadata.observedAt);
    var now = (typeof nowMs === "number" && !isNaN(nowMs)) ? nowMs : Date.now();
    return G.freshnessStateFor(observed, now);
  };

  // Pass-through for a financial data object (a balance, a position
  // snapshot): returns a shallow copy carrying freshnessMeta stamped
  // from the given freshness input. The original is never mutated.
  // Returns null when data is not an object.
  G.withFreshness = function withFreshness(data, freshnessInput, nowMs) {
    if (!data || typeof data !== "object" || Array.isArray(data)) return null;
    var copy = {};
    Object.keys(data).forEach(function (k) { copy[k] = data[k]; });
    copy.freshnessMeta = G.stampFreshness(freshnessInput, nowMs);
    return copy;
  };

  // Marks a wallet's recorded data STALE: the coarse freshness flag
  // goes to "stale" and the audit log records why and by whom. The
  // reason lives in the audit entry (scrubbed like every other note),
  // not in the wallet record. The lifecycle state is untouched —
  // stale DATA is not a lifecycle move. Throws for an unknown wallet.
  G.markStale = function markStale(walletId, options) {
    if (typeof walletId !== "string") {
      throw new Error("markStale requires a wallet id.");
    }
    var opts = (options && typeof options === "object") ? options : {};
    var wallet = null;
    var index = -1;
    for (var i = 0; i < G.wallets.length; i++) {
      if (G.wallets[i].id === walletId) { wallet = G.wallets[i]; index = i; break; }
    }
    if (!wallet) {
      throw new Error("No wallet with id " + walletId + ".");
    }
    var updated = G.cloneWallet(wallet);
    var previous = wallet.freshness;
    updated.freshness = "stale";
    updated.staleInfo = {
      by: G.isNonEmptyString(opts.by) ? String(opts.by).trim() : "",
      at: G.nowIso(),
      previousFreshness: previous
    };
    var errors = G.validateWallet(updated);
    if (errors.length) {
      throw new Error("Invalid wallet: " + errors.join(" "));
    }
    G.wallets[index] = updated;
    var note = "Wallet data marked STALE" +
      (G.isNonEmptyString(opts.reason) ?
        ": " + String(opts.reason).trim() : ".") +
      (G.isNonEmptyString(opts.by) ?
        " Marked by " + String(opts.by).trim() + "." : "");
    G.audit("marked-stale", walletId, previous, "stale", note);
    return G.cloneWallet(updated);
  };

  // ---- Error states (closed set) ------------------------------------------
  //
  // The twelve error codes the wallet layer can report. describeError
  // returns a structured record for any of them — never a thrown
  // exception for an expected state, and never a zero substituted for
  // unavailable financial data (BALANCE_UNAVAILABLE carries no
  // balance value at all).

  G.ERROR_STATES = ["WALLET_NOT_FOUND", "WALLET_NOT_CONNECTED",
    "ACCOUNT_UNAVAILABLE", "NETWORK_UNSUPPORTED", "PROVIDER_UNAVAILABLE",
    "BALANCE_UNAVAILABLE", "ASSET_UNVERIFIED",
    "POSITION_DATA_UNAVAILABLE", "PRICE_STALE", "PRICE_CONFLICT",
    "SIGNING_DISABLED", "EXECUTION_DISABLED"];

  G.ERROR_MESSAGES = {
    WALLET_NOT_FOUND: "No wallet with that id is recorded — nothing was found and nothing was connected.",
    WALLET_NOT_CONNECTED: "The wallet has no session — connect it before reading accounts or balances.",
    ACCOUNT_UNAVAILABLE: "The requested account is not available on this wallet — no address or balance is shown.",
    NETWORK_UNSUPPORTED: "This network is not supported by the wallet or the cockpit.",
    PROVIDER_UNAVAILABLE: "No RPC provider is usable right now — nothing was fetched; see the failover result for why.",
    BALANCE_UNAVAILABLE: "Balance data is unavailable — no balance is shown and no zero was substituted.",
    ASSET_UNVERIFIED: "The asset is unverified — its identity has not been confirmed against a recorded source.",
    POSITION_DATA_UNAVAILABLE: "Position data is unavailable — no position is shown.",
    PRICE_STALE: "The price is stale — older than its freshness limit; do not act on it as current.",
    PRICE_CONFLICT: "Sources disagree on the price — no price was chosen; see the recorded conflict.",
    SIGNING_DISABLED: "Signing is disabled for this wallet — no signature was requested or produced.",
    EXECUTION_DISABLED: "Transaction execution is disabled in this build — nothing was executed."
  };

  G.errorStates = function errorStates() {
    return G.ERROR_STATES.slice();
  };

  // Structured error record: { code, message, walletId, accountId,
  // networkId, detail, at }. An unknown code still returns a record
  // (never a throw) — it says the code is unknown, and nothing else
  // is claimed.
  G.describeError = function describeError(code, context) {
    var ctx = (context && typeof context === "object") ? context : {};
    var c = G.isNonEmptyString(code) ? String(code).trim() : "UNKNOWN_ERROR";
    return {
      code: c,
      message: G.ERROR_MESSAGES[c] ||
        ("Unknown wallet error code: " + c + ". Nothing was confirmed."),
      walletId: G.isNonEmptyString(ctx.walletId) ? ctx.walletId : null,
      accountId: G.isNonEmptyString(ctx.accountId) ? ctx.accountId : null,
      networkId: G.isNonEmptyString(ctx.networkId) ? ctx.networkId : null,
      detail: typeof ctx.detail === "string" ? ctx.detail :
        (ctx.detail === undefined || ctx.detail === null ? "" : String(ctx.detail)),
      at: G.nowIso()
    };
  };
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
