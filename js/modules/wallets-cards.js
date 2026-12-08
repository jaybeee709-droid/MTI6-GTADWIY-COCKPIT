/* MTI6-GTADWIY-COCKPIT — Wallets command-center screen (Wallet spec W12, steps 1, 4, 5, 17) */

/* Split of js/modules/wallets.js (v275): this file holds walletCard, the .wallet-card renderer.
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

  // Visual Stage 2: one wallet as a .wallet-card. Only real fields are
  // shown; a field with no real value shows UNKNOWN or —, never a
  // fabricated value. Watch-only / read-only wallets get
  // .wallet-card--watch-only plus a WATCH ONLY / READ ONLY badge, so
  // the restriction looks intentional and secure, not broken. A wallet
  // on security hold gets .wallet-card--security-hold plus a hold
  // explanation. Signing-capable wallets get no watch badge, and no
  // card implies signing or execution.
  function walletCard(wallet, detail) {
    var d = detail || {};
    var watchOnly = P.isWatchOnly(wallet, d);
    var readOnly = P.isReadOnly(wallet, d);
    var onHold = P.isOnSecurityHold(wallet, d);
    var cardClass = "wallet-card";
    if (watchOnly || readOnly) cardClass += " wallet-card--watch-only";
    if (onHold) cardClass += " wallet-card--security-hold";

    var kids = [];
    // Card head: label + connection state badge + mode badges.
    var headParts = [U.el("span", {}, String(wallet.label || wallet.id))];
    headParts.push(P.stateBadge(wallet.state || "UNKNOWN"));
    if (watchOnly) headParts.push(P.stateBadge("WATCH_ONLY"));
    if (readOnly) headParts.push(P.stateBadge("READ_ONLY"));
    if (onHold) headParts.push(P.stateBadge("SECURITY_HOLD"));
    kids.push(U.el("div", { class: "status-row" }, headParts));

    kids.push(P.row("Provider", P.walletProvider(wallet, d)));
    kids.push(P.row("Wallet type", String(d.mode || wallet.mode || "UNKNOWN")));
    kids.push(P.row("State", String(d.stateDescription || wallet.stateDescription ||
      "Unknown state — nothing was confirmed.")));
    kids.push(P.row("Lifecycle", String(d.lifecycleStateDescription ||
      d.lifecycleState || wallet.lifecycleState || "—")));
    kids.push(P.row("Discovery", String(wallet.discoveryMethod || d.discoveryMethod || "—")));
    kids.push(P.row("Verification", String(wallet.verificationStatus ||
      d.verificationStatus || "UNVERIFIED")));
    kids.push(P.row("Standards", (wallet.standards && wallet.standards.length) ?
      wallet.standards.join(", ") : "—"));
    kids.push(P.row("Network coverage", (wallet.chains && wallet.chains.length) ?
      wallet.chains.join(", ") : "—"));
    kids.push(P.row("Read / watch / signing",
      (watchOnly ? "Watch-only — an address is observed, never signed from. " :
        readOnly ? "Read-only — reads only, no signing. " : "") +
      P.signingSummary(d)));
    if (onHold) {
      kids.push(U.el("div", { class: "api-meta" },
        "Security hold: this wallet is frozen by an owner hold — no use until an owner-approved resolution releases it. What is blocked: all use of this wallet, including reads that would act on it."));
    }

    // Addresses: the record's own addresses get truncate + Show / Copy,
    // with network context. Accounts from describeWallet already carry
    // truncated addresses, so they render truncated with no reveal.
    var networkLabel = (wallet.chains && wallet.chains.length) ?
      wallet.chains.join(", ") : "network unknown";
    var shownTruncated = [];
    var addrs = P.recordAddresses(wallet);
    if (!P.addressMayExist(wallet.state)) {
      kids.push(P.meta("No address shared — wallet is " + String(wallet.state) + "."));
    } else if (addrs.length === 0) {
      kids.push(P.meta("An address was shared, but no address is stored by WalletIntelligence — only the fact that one was shared, and when."));
    } else {
      addrs.forEach(function (a) {
        shownTruncated.push(P.truncateAddress(a));
        kids.push(P.addressLine(a, networkLabel));
      });
    }
    var accounts = Array.isArray(d.accounts) ? d.accounts : [];
    accounts.forEach(function (a) {
      if (!a || typeof a.publicAddress !== "string") return;
      if (shownTruncated.indexOf(a.publicAddress) !== -1) return;
      var acctParts = [U.el("span", {}, "Account: " + String(a.label || a.accountId || "—"))];
      acctParts.push(U.el("span", { class: "wallet-card__addr status-value" }, a.publicAddress));
      acctParts.push(U.el("span", { class: "api-meta" },
        "Network: " + String(a.networkId || "network unknown")));
      if (a.watchOnly) acctParts.push(P.stateBadge("WATCH_ONLY"));
      kids.push(U.el("div", { class: "status-row" }, acctParts));
    });

    // Counts with no source stay honest: no asset or position source is
    // connected in this build, so no count is invented.
    kids.push(P.row("Assets", "— (no asset source connected)"));
    kids.push(P.row("Positions", "— (no position source connected)"));
    kids.push(P.row("Asset count", "UNKNOWN — no asset source is connected."));
    kids.push(P.row("Position count", "UNKNOWN — no position source is connected."));
    var freshness = String(d.freshness || wallet.freshness || "unknown");
    kids.push(U.el("div", { class: "status-row" }, [
      U.el("span", {}, "Freshness"),
      P.stateBadge(freshness.toUpperCase()),
      U.el("span", { class: "status-value" }, String(d.freshnessLabel ||
        wallet.freshness || "Unknown age") +
        ((wallet.lastSeen || d.lastSeen) ? " (last seen " + String(wallet.lastSeen || d.lastSeen) + ")" : ""))
    ]));
    var secState = onHold ? "SECURITY_HOLD" :
      String(d.lifecycleState || wallet.lifecycleState || "UNKNOWN");
    kids.push(U.el("div", { class: "status-row" }, [
      U.el("span", {}, "Security state"),
      P.stateBadge(secState),
      U.el("span", { class: "status-value" },
        onHold ? "On security hold." : "No hold recorded for this wallet.")
    ]));
    kids.push(P.row("Last update", String(wallet.lastSeen || d.lastSeen || "—")));
    var caps = d.capabilities || {};
    var effective = [];
    Object.keys(caps).forEach(function (cap) {
      if (caps[cap] && caps[cap].effective) effective.push(cap);
    });
    kids.push(P.row("Effective capabilities", effective.length ? effective.join(", ") : "None — no capability is effective."));
    return U.el("div", { class: cardClass }, kids);
  }

  // Publish this part's functions for the other parts (and the barrel).
  P.U = U;
  P.walletCard = walletCard;
})(window);
