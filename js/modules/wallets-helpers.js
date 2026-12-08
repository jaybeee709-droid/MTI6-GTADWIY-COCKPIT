/* MTI6-GTADWIY-COCKPIT — Wallets command-center screen (Wallet spec W12, steps 1, 4, 5, 17)
 *
 * Read-only command-center view over real wallet state. It consumes
 * WalletIntelligence (existing) for wallet/account state and reads the
 * asset, network, security, bot-operations, opportunity, and STAR
 * accounting modules only through defensive typeof / try-catch guards:
 * a module that is not loaded renders its section as NOT LOADED and
 * never crashes the screen.
 *
 * Truth rules, enforced here:
 *   - Nothing connected renders as NOT CONNECTED, prominently.
 *     Data that is unavailable renders as UNAVAILABLE / NOT CONNECTED.
 *   - NEVER any sample balances, sample addresses, or sample positions:
 *     a figure appears only when a real, sourced record carries it,
 *     and no balance source exists in this build, so balances are
 *     always UNAVAILABLE.
 *   - Execution is DISABLED / NOT IMPLEMENTED, always. An approval
 *     recorded by WalletIntelligence is not execution, and
 *     canExecuteTransaction() is always false.
 *   - Addresses are truncated by default (first 6 + last 4 chars,
 *     e.g. 0x12ab…9f34). A full address is shown only after a
 *     deliberate tap on that address's Show control, never by default.
 *     WalletIntelligence itself stores no address — only the fact that
 *     one was shared — so an address appears here only if a wallet
 *     record explicitly carries one (addresses / address field).
 *   - Seed phrases and private keys are never stored, shown, or
 *     requested. Nothing here can sign, swap, send, stake, lend,
 *     bridge, or claim.
 *
 * Parallel units still being built (WalletProviders, WalletEcosystems,
 * WalletHealth, TransactionPreparation, OffRamp) are consumed only
 * through defensive global checks using the spec's field names; while
 * they are absent their sections read NOT LOADED.
 *
 * Item 4 (World Engine Depth Package, Nov 14, 2026): a native
 * Bot capability ladder panel (the owner's six-rung progression,
 * states bound to real WalletIntelligence / WalletHealth /
 * OpportunityIntelligence / TransactionPreparation state, EXECUTE
 * rendered DISABLED while canExecuteTransaction() is false) and
 * wallet relationships resolved through the World Engine graph.
 *
 * The screen keeps the existing "wallets" route and the shell
 * (ScreensNav dots, section-title, api-panel / api-meta styling).
 * Analytics styles are untouched.
 *
 * Visual Build Stage 2 (W3 — Wallet Command Center): each discovered
 * wallet renders as a .wallet-card (watch-only / read-only wallets get
 * .wallet-card--watch-only, wallets on security hold get
 * .wallet-card--security-hold); addresses render in monospace via
 * .wallet-card__addr with network context. The screen header uses the
 * Stage 1 .mti6-screen-header primitive, states render as .mti6-badge,
 * and empty sections render as .mti6-empty. No new class names beyond
 * the three .wallet-card* names are introduced here; their CSS is the
 * coordinator's pass.
 */

/* Split of js/modules/wallets.js (v275): this file holds the shared helpers (truncate / badges / cards support).
 * Move-only refactor — no behavior change: same function names, same code,
 * same wording. Classic script (IIFE), like the original.
 *
 * Cross-part calls go through the shared namespace
 * global.WalletsParts (P.<name>), resolved at call time, so the
 * parts load in any order. Each part publishes its functions on that
 * namespace at load; only the barrel (js/modules/wallets.js)
 * registers the public API (CockpitModules.wallets) and it must
 * load last. A part defines nothing if global.U never loaded, exactly
 * as the original file returned early without U.
 */
(function (global) {
  "use strict";
  var U = global.U;
  if (!U) return;
  var P = global.WalletsParts = global.WalletsParts || {};

  // ---- Helpers ------------------------------------------------------------

  // Truncate an address for default display: first 6 + last 4 chars.
  // Short values (10 chars or fewer) have nothing worth hiding and are
  // shown as-is. Never throws; non-strings render as "—".
  function truncateAddress(address) {
    if (typeof address !== "string" || address.length === 0) return "—";
    if (address.length <= 10) return address;
    return address.slice(0, 6) + "…" + address.slice(-4);
  }

  // Call fn only when it is a function; swallow errors and return null.
  // A module that fails to answer renders as unavailable, never as a
  // crash of the whole screen.
  function safeCall(fn) {
    try {
      return (typeof fn === "function") ? fn() : null;
    } catch (e) {
      return null;
    }
  }

  function isObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function meta(text) {
    return U.el("div", { class: "api-meta" }, text);
  }

  function panel(title, children) {
    var kids = [U.el("h3", {}, title)].concat(children || []);
    return U.el("div", { class: "api-panel" }, kids);
  }

  function row(label, value) {
    return U.el("div", { class: "status-row" }, [
      U.el("span", {}, label),
      U.el("span", { class: "status-value" }, value)
    ]);
  }

  // Visual Stage 1: shared status badge (§25) for a real wallet state.
  // Class derives from the state string (NOT_CONNECTED → not-connected,
  // CONNECTED → connected, …); unknown states fall back to the muted
  // base badge. Colour + text label, never colour alone.
  function stateBadge(state) {
    var s = String(state || "UNKNOWN");
    return U.el("span", { class: "mti6-badge mti6-badge--" + s.toLowerCase().replace(/_/g, "-") }, s);
  }

  // Visual Stage 1: shared empty state (§26) — what is missing, whether
  // it is expected, what can be done next, and whether it is safe.
  function emptyState(title, body) {
    return U.el("div", { class: "mti6-empty" }, [
      U.el("div", { class: "mti6-empty__title" }, title),
      U.el("p", { class: "mti6-empty__body" }, body)
    ]);
  }

  // Visual Stage 2: watch-only / read-only / security-hold detection.
  // A wallet is watch-only or read-only from its mode flag, its
  // lifecycle state, or its connection state — whichever the record
  // actually carries. Nothing is inferred from a label or a chain.
  function isWatchOnly(wallet, detail) {
    return wallet.mode === "WATCH_ONLY" || wallet.lifecycleState === "WATCH_ONLY" ||
      wallet.state === "WATCH_ONLY" ||
      (detail && (detail.mode === "WATCH_ONLY" || detail.lifecycleState === "WATCH_ONLY"));
  }

  function isReadOnly(wallet, detail) {
    return wallet.mode === "READ_ONLY" || wallet.lifecycleState === "READ_ONLY" ||
      wallet.state === "READ_ONLY" ||
      (detail && (detail.mode === "READ_ONLY" || detail.lifecycleState === "READ_ONLY"));
  }

  function isOnSecurityHold(wallet, detail) {
    return wallet.lifecycleState === "SECURITY_HOLD" || wallet.state === "SECURITY_HOLD" ||
      (detail && detail.lifecycleState === "SECURITY_HOLD");
  }

  // Provider for a wallet card: the provider id recorded on an account,
  // else a provider field on the wallet record, else unknown. A wallet
  // record carries no provider by itself, so "—" is normal, not an error.
  function walletProvider(wallet, detail) {
    var accounts = (detail && Array.isArray(detail.accounts)) ? detail.accounts : [];
    for (var i = 0; i < accounts.length; i++) {
      if (accounts[i] && typeof accounts[i].walletProviderId === "string" &&
          accounts[i].walletProviderId.length > 0) {
        return accounts[i].walletProviderId;
      }
    }
    if (typeof wallet.provider === "string" && wallet.provider.length > 0) {
      return wallet.provider;
    }
    return "—";
  }

  // Signing posture from effective capabilities only: a signing
  // capability counts only when WalletIntelligence says it is
  // effective at the wallet's current state. This never implies
  // execution — execution stays DISABLED everywhere.
  function signingSummary(detail) {
    var caps = (detail && detail.capabilities) || {};
    var signing = [];
    ["signMessage", "signTransaction", "sendTransaction"].forEach(function (cap) {
      if (caps[cap] && caps[cap].effective) signing.push(cap);
    });
    if (signing.length) {
      return "Signing capability effective: " + signing.join(", ") +
        " — a grant is not execution; execution stays DISABLED.";
    }
    return "No signing capability effective.";
  }

  // One address line: truncated by default, with a deliberate Show /
  // Hide control and a Copy control. The full address is revealed
  // only by tapping Show — never on render, never by default. The
  // address itself renders in monospace (.wallet-card__addr) with the
  // network context next to it, so a truncated address is never shown
  // without saying which network it belongs to.
  function addressLine(address, networkLabel) {
    var full = String(address);
    var network = (typeof networkLabel === "string" && networkLabel.length > 0) ?
      networkLabel : "network unknown";
    var shown = U.el("span", { class: "wallet-card__addr status-value" }, truncateAddress(full));
    var revealed = false;
    var showBtn = U.el("button", { class: "btn btn-secondary", type: "button" }, "Show full address");
    showBtn.addEventListener("click", function () {
      revealed = !revealed;
      shown.textContent = revealed ? full : truncateAddress(full);
      showBtn.textContent = revealed ? "Hide full address" : "Show full address";
    });
    var copyBtn = U.el("button", { class: "btn btn-secondary", type: "button" }, "Copy");
    copyBtn.addEventListener("click", function () {
      try {
        if (global.navigator && global.navigator.clipboard &&
            typeof global.navigator.clipboard.writeText === "function") {
          global.navigator.clipboard.writeText(full);
          copyBtn.textContent = "Copied";
        } else {
          copyBtn.textContent = "Copy unavailable";
        }
      } catch (e) {
        copyBtn.textContent = "Copy unavailable";
      }
    });
    return U.el("div", { class: "status-row" }, [
      U.el("span", {}, "Address"),
      shown,
      U.el("span", { class: "api-meta" }, "Network: " + network),
      U.el("div", { class: "modal-actions", style: "justify-content:flex-start" }, [showBtn, copyBtn])
    ]);
  }

  // Addresses a wallet record explicitly carries, if any. Supports an
  // `addresses` array or a single `address` string. WalletIntelligence
  // itself stores no address, so an empty result is normal, not an error.
  function recordAddresses(wallet) {
    var out = [];
    if (Array.isArray(wallet.addresses)) {
      wallet.addresses.forEach(function (a) {
        if (typeof a === "string" && a.length > 0) out.push(a);
      });
    }
    if (typeof wallet.address === "string" && wallet.address.length > 0) {
      out.push(wallet.address);
    }
    return out;
  }

  // A wallet is at least ACCOUNT_ACCESSED when an address may have been
  // shared. Below that state no address can exist for it.
  function addressMayExist(state) {
    return state === "ACCOUNT_ACCESSED" || state === "SIGNING" ||
      state === "TRANSACTION_APPROVED";
  }

  // Publish this part's functions for the other parts (and the barrel).
  P.U = U;
  P.truncateAddress = truncateAddress;
  P.safeCall = safeCall;
  P.isObject = isObject;
  P.meta = meta;
  P.panel = panel;
  P.row = row;
  P.stateBadge = stateBadge;
  P.emptyState = emptyState;
  P.isWatchOnly = isWatchOnly;
  P.isReadOnly = isReadOnly;
  P.isOnSecurityHold = isOnSecurityHold;
  P.walletProvider = walletProvider;
  P.signingSummary = signingSummary;
  P.addressLine = addressLine;
  P.recordAddresses = recordAddresses;
  P.addressMayExist = addressMayExist;
})(window);
