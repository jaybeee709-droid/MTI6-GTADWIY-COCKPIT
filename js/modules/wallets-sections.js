/* MTI6-GTADWIY-COCKPIT — Wallets command-center screen (Wallet spec W12, steps 1, 4, 5, 17) */

/* Split of js/modules/wallets.js (v275): this file holds renderTail(): §3 accounts through §12 warnings + Reference.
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

  function renderTail(root, ctx) {
    var wallets = ctx.wallets;
    var warnings = ctx.warnings;
    // ---- 3. Account / address inventory ----
    // Full addresses live on the wallet card above (truncate + Show /
    // Copy). This section lists the account records describeWallet
    // returns — label, already-truncated public address, network,
    // account type, watch-only flag — and never duplicates a Show
    // control, so a full address is revealed from one place only.
    var accountKids = [];
    if (wallets === null) {
      accountKids.push(P.meta("Account inventory: UNAVAILABLE — WalletIntelligence is not loaded."));
      accountKids.push(P.emptyState("Account inventory unavailable",
        "WalletIntelligence is not loaded, so no account can be listed. This is expected in a build without the module."));
    } else if (wallets.length === 0) {
      accountKids.push(P.meta("Accounts / addresses: — (no wallet connected)"));
      accountKids.push(P.emptyState("No accounts",
        "No wallet is connected, so no account exists to list. This is expected until a wallet is discovered. No address is shown, and none is guessed."));
    } else {
      wallets.forEach(function (w) {
        var detail = P.describeWallet(w.id) || {};
        var accounts = Array.isArray(detail.accounts) ? detail.accounts : [];
        if (!P.addressMayExist(w.state)) {
          accountKids.push(P.meta(String(w.label || w.id) + ": no address shared — wallet is " + String(w.state) + "."));
        } else if (accounts.length === 0 && P.recordAddresses(w).length === 0) {
          accountKids.push(P.meta(String(w.label || w.id) + ": an address was shared, but no address is stored by WalletIntelligence — only the fact that one was shared, and when."));
        } else if (accounts.length === 0) {
          accountKids.push(P.meta(String(w.label || w.id) + ": " + P.recordAddresses(w).length + " address(es) on record, shown on the wallet card above. Shown truncated by default; tap Show for the full address."));
        }
        accounts.forEach(function (a) {
          if (!a || typeof a.publicAddress !== "string") return;
          var acctParts = [U.el("span", {}, String(w.label || w.id) + " — " + String(a.label || a.accountId || "account"))];
          acctParts.push(U.el("span", { class: "wallet-card__addr status-value" }, a.publicAddress));
          acctParts.push(U.el("span", { class: "api-meta" },
            "Network: " + String(a.networkId || "network unknown") +
            (a.accountType ? " · " + String(a.accountType) : "")));
          if (a.watchOnly) acctParts.push(P.stateBadge("WATCH_ONLY"));
          accountKids.push(U.el("div", { class: "status-row" }, acctParts));
        });
      });
    }
    root.appendChild(P.panel("Account / address inventory", accountKids));

    // ---- 4. Network coverage ----
    var networkKids = [];
    var NI = global.NetworkIntelligence;
    if (!NI) {
      networkKids.push(P.meta("NetworkIntelligence: NOT LOADED — network reference data is unavailable."));
    } else {
      var families = Array.isArray(NI.FAMILIES) ? NI.FAMILIES.length : 0;
      var examples = Array.isArray(NI.EXAMPLE_NETWORKS) ? NI.EXAMPLE_NETWORKS.length : 0;
      networkKids.push(P.meta("Reference definitions only: " + families + " network families, " + examples + " example networks. These are definitions, not live coverage."));
    }
    networkKids.push(U.el("div", { class: "api-meta" }, ["Live network coverage: ", P.stateBadge("NOT_CONNECTED"), " — no network provider is connected, so no chain is confirmed reachable."]));
    var walletChains = [];
    if (wallets) {
      wallets.forEach(function (w) {
        (w.chains || []).forEach(function (c) {
          if (walletChains.indexOf(c) === -1) walletChains.push(c);
        });
      });
    }
    networkKids.push(P.meta("Chains named on wallet records: " + (walletChains.length ? walletChains.join(", ") : "— (no wallet names a chain)") + ". Naming a chain is not a live connection to it."));
    root.appendChild(P.panel("Network coverage", networkKids));

    // ---- 5. Asset / balance overview ----
    var assetKids = [];
    var AI = global.AssetIntelligence;
    if (!AI) {
      assetKids.push(P.meta("AssetIntelligence: NOT LOADED — asset classification is unavailable."));
    } else {
      var classes = (typeof AI.listClasses === "function") ?
        P.safeCall(function () { return AI.listClasses(); }) : null;
      assetKids.push(P.meta("Asset classification reference: " +
        (Array.isArray(classes) ? classes.length + " asset classes defined" : "class list unavailable") +
        ". Classification is reference data, not holdings."));
    }
    assetKids.push(U.el("div", { class: "api-meta" }, ["Balances: ", P.stateBadge("UNAVAILABLE"), " — no balance source is connected. No balance figure is shown, and none is estimated."]));
    assetKids.push(P.meta("Holdings: — (no wallet connected or no balance source)"));
    assetKids.push(P.meta("Positions: — (no wallet connected or no position source)"));
    assetKids.push(P.meta("Permissions / approvals: — (no wallet connected)"));
    assetKids.push(P.emptyState("No balances to show",
      "No balance source is connected, so no balance, holding, or position figure exists to display. This is expected in this build — balances are never estimated or sampled. It is safe: nothing here can move funds."));
    root.appendChild(P.panel("Asset / balance overview", assetKids));

    // ---- 6. Positions / opportunities relationships ----
    var relKids = [];
    var OI = global.OpportunityIntelligence;
    if (!OI || typeof OI.listOpportunities !== "function") {
      relKids.push(P.meta("OpportunityIntelligence: NOT LOADED — opportunity records are unavailable."));
    } else {
      var opps = P.safeCall(function () { return OI.listOpportunities(); });
      var oppCount = Array.isArray(opps) ? opps.length : 0;
      relKids.push(P.meta("Opportunities recorded: " + oppCount + "."));
      relKids.push(P.meta("Wallet linkage: none recorded — opportunity records carry no wallet linkage in this build, so no opportunity is attributed to any wallet."));
    }
    relKids.push(P.meta("Positions: no wallet-linked position records exist — no position data source is connected."));
    relKids.push(P.emptyState("No wallet-linked positions",
      "No opportunity or position record is linked to any wallet in this build, so no position is attributed to any wallet. This is expected — linkage is recorded only when a real source provides it."));
    root.appendChild(P.panel("Positions / opportunities relationships", relKids));

    // ---- 7. Security state ----
    var securityKids = [];
    var AS = global.AngelSecurity;
    if (!AS || typeof AS.summary !== "function") {
      securityKids.push(P.meta("AngelSecurity: NOT LOADED — security state cannot be read."));
      warnings.push("AngelSecurity is not loaded — security state is unavailable.");
    } else {
      var secSummary = P.safeCall(function () { return AS.summary(); });
      if (!P.isObject(secSummary)) {
        securityKids.push(P.meta("AngelSecurity: loaded, but its summary could not be read — state UNKNOWN."));
      } else {
        securityKids.push(U.el("div", { class: "api-meta" }, ["Security alerts recorded: " + (secSummary.count || 0) + " (", P.stateBadge(secSummary.state || "UNKNOWN"), ")."]));
        securityKids.push(P.meta("Angels recorded: " + (secSummary.angels || 0) + "."));
        if (secSummary.note) securityKids.push(P.meta(String(secSummary.note)));
      }
    }
    var WH = global.WalletHealth;
    securityKids.push(P.meta(P.parallelStatus("WalletHealth")));
    if (global.WalletHealth === undefined) {
      warnings.push("WalletHealth is not loaded — wallet health is unavailable.");
    }
    securityKids.push(P.meta("Wallet health model: no health score is shown — health is derived from components only when WalletHealth is loaded, and never fabricated."));
    // Security-hold framing (Stage 2, item 3): the .wallet-card--security-hold
    // hook renders only if a wallet record actually carries a hold state.
    // A hold is read from the wallet lifecycle state and from
    // AngelSecurity's hold list; no hold exists now, so the mechanism
    // renders honestly as an empty explanation, never a fake hold.
    var holds = P.listSecurityHolds();
    var heldWallets = [];
    if (wallets) {
      wallets.forEach(function (w) {
        var dw = P.describeWallet(w.id) || {};
        if (P.isOnSecurityHold(w, dw)) heldWallets.push(w);
      });
    }
    if (heldWallets.length > 0) {
      heldWallets.forEach(function (w) {
        securityKids.push(U.el("div", { class: "api-meta" }, ["Security hold: ", P.stateBadge("SECURITY_HOLD"), " — " + String(w.label || w.id) + " is frozen by an owner hold. What is blocked: all use of this wallet until an owner-approved resolution releases it."]));
        warnings.push("Wallet " + String(w.label || w.id) + " is on security hold.");
      });
    }
    if (holds && holds.length > 0) {
      holds.forEach(function (h) {
        if (!P.isObject(h)) return;
        securityKids.push(U.el("div", { class: "api-meta" }, ["Hold record ", P.stateBadge(h.state || "UNKNOWN"), " — " +
          String(h.holdId || "—") + " targets " + String(h.targetType || "—") + " " +
          String(h.targetId || "—") +
          (h.enteredAt ? " (entered " + String(h.enteredAt) + ")" : "") +
          (h.reason ? " — " + String(h.reason) : "") + "."]));
      });
    }
    if (heldWallets.length === 0 && (!holds || holds.length === 0)) {
      securityKids.push(P.emptyState("No wallet on security hold",
        holds === null ?
          "AngelSecurity is not loaded, so no hold list can be read — no wallet is shown on hold, and none is assumed. A hold would show here as a red frame with what is blocked." :
          "No wallet is on security hold; a hold would show here as a red frame with what is blocked. A wallet placed on hold gets a red frame on its card and a hold record here."));
    }
    root.appendChild(P.panel("Security state", securityKids));

    // ---- 8. Bot-analysis state ----
    var botKids = [];
    var BOM = global.BotOpsModel;
    if (!BOM || typeof BOM.summary !== "function") {
      botKids.push(P.meta("BotOpsModel: NOT LOADED — no bot task state can be read."));
      botKids.push(P.emptyState("No bot analysis",
        "BotOpsModel is not loaded, so no bot task state can be read and no wallet is being analysed by any bot. This is expected in a build without the module."));
    } else {
      var botSummary = P.safeCall(function () { return BOM.summary(); });
      if (!P.isObject(botSummary)) {
        botKids.push(P.meta("BotOpsModel: loaded, but its summary could not be read — state UNKNOWN."));
      } else {
        botKids.push(P.meta("Worker tasks recorded: " + (botSummary.total || 0) + ". " + String(botSummary.note || "No worker runtime is connected — no task is live.")));
        botKids.push(P.meta("Wallet-related bot analysis: none — no bot task is linked to a wallet in this build."));
      }
    }
    root.appendChild(P.panel("Bot-analysis state", botKids));

    // ---- 9. STAR treasury / accounting relationship ----
    var starKids = [];
    var SA = global.StarAccountant;
    if (!SA || typeof SA.summary !== "function") {
      starKids.push(P.meta("StarAccountant: NOT LOADED — treasury / accounting state cannot be read."));
      starKids.push(P.emptyState("No treasury data",
        "StarAccountant is not loaded, so no treasury or accounting state can be read. This is expected in a build without the module — no treasury figure is shown, and none is guessed."));
    } else {
      var acct = P.safeCall(function () { return SA.summary(); });
      if (!P.isObject(acct)) {
        starKids.push(P.meta("StarAccountant: loaded, but its summary could not be read — state UNKNOWN."));
      } else {
        starKids.push(P.meta("Accounting buckets: " + (acct.knownCount || 0) + " known, " +
          (acct.unknownCount || 0) + " unknown, of " + (acct.totalBuckets || 0) + " total. Unknown figures have no value and no currency — never a guessed number."));
        starKids.push(P.meta("Ledger entries recorded: " + (acct.entries || 0) + "."));
        starKids.push(P.meta("Cash-out: no cash-out path exists in this build — a request is refused, never executed."));
      }
    }
    root.appendChild(P.panel("STAR treasury / accounting", starKids));

    // ---- 10. Execution state ----
    var execKids = [];
    var execAvailable = false;
    if (global.WalletIntelligence && typeof global.WalletIntelligence.canExecuteTransaction === "function") {
      execAvailable = P.safeCall(function () { return global.WalletIntelligence.canExecuteTransaction(); }) === true;
    }
    execKids.push(U.el("div", { class: "api-meta" }, ["Execution state: ", P.stateBadge("EXECUTION_DISABLED"), " — DISABLED / NOT IMPLEMENTED. Transaction execution does not exist in this build."]));
    execKids.push(P.meta("canExecuteTransaction(): " + (execAvailable ? "true" : "false") + ". A wallet approval records approval only — it never executes a transaction, moves funds, or signs on the owner's behalf."));
    execKids.push(P.meta(P.parallelStatus("TransactionPreparation")));
    execKids.push(P.meta(P.parallelStatus("OffRamp")));
    if (global.TransactionPreparation === undefined) {
      warnings.push("TransactionPreparation is not loaded — no transaction preparation exists.");
    }
    if (global.OffRamp === undefined) {
      warnings.push("OffRamp is not loaded — no off-ramp path exists.");
    }
    root.appendChild(P.panel("Execution state", execKids));

    // ---- 11. Freshness ----
    var freshKids = [];
    freshKids.push(P.meta("No live freshness check has run in this session — freshness below is per-record lastSeen only."));
    if (wallets && wallets.length) {
      wallets.forEach(function (w) {
        var d = P.describeWallet(w.id) || {};
        var freshState = String(d.freshness || w.freshness || "unknown");
        freshKids.push(U.el("div", { class: "api-meta" }, [String(w.label || w.id) + ": ", P.stateBadge(freshState.toUpperCase()), " — " + String(d.freshnessLabel || w.freshness || "Unknown age") +
          (w.lastSeen ? " (last seen " + String(w.lastSeen) + ")" : "")]));
        if ((d.freshness || w.freshness) === "stale") {
          warnings.push("Wallet " + String(w.label || w.id) + " is stale.");
        }
      });
    } else {
      freshKids.push(P.meta("Freshness: — (no wallet records)"));
      freshKids.push(P.emptyState("No freshness to report",
        "No wallet records exist, so there is no freshness to check. Freshness is per-record lastSeen only — no live freshness check has run in this session."));
    }
    root.appendChild(P.panel("Freshness", freshKids));

    // ---- 12. Warnings ----
    var warnKids = [];
    if (warnings.length === 0) {
      warnKids.push(P.meta("No warnings — every section above reports live, verified state."));
    } else {
      warnings.forEach(function (w) { warnKids.push(U.el("div", { class: "mti6-alert" }, "⚠ " + w)); });
    }
    root.appendChild(P.panel("Warnings", warnKids));

    // ---- Reference (preserved from the original shell) ----
    var linkBtn = U.el("button", { class: "btn btn-secondary", type: "button" }, "Read the wallet reference in the Encyclopedia");
    linkBtn.addEventListener("click", function () { location.hash = "#/encyclopedia"; });
    root.appendChild(P.panel("Reference", [
      P.meta("Wallet and asset operations are defined as an organizational family in the Crypto Encyclopedia — holding, sending, receiving, tracking, and organizing digital assets, including permission/approval management without storing private keys or seed phrases."),
      U.el("div", { class: "modal-actions", style: "justify-content:flex-start" }, [linkBtn])
    ]));
  }


  // Publish this part's functions for the other parts (and the barrel).
  P.U = U;
  P.renderTail = renderTail;
})(window);
