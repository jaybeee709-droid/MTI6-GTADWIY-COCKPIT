/* MTI6-GTADWIY-COCKPIT — Wallets command-center screen (Wallet spec W12, steps 1, 4, 5, 17) */

/* Split of js/modules/wallets.js (v275): this file holds render(): header, §1 connection, §2 inventory, §2b ladder.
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

  async function render(root) {
    root.innerHTML = "";
    root.appendChild(global.ScreensNav ? global.ScreensNav.renderDots("wallets") : U.el("div", {}, ""));

    var summary = P.walletSummary();
    var wallets = P.listWallets();
    var warnings = [];

    // Visual Stage 2: screen header (§19). Same visible title and
    // description as before; status shows the real connection state as
    // badges, plus watch-only / read-only / hold badges when real
    // wallets carry those states.
    var headerConnectionState = summary ? (summary.connectionState || "NOT_CONNECTED") : "UNAVAILABLE";
    var headerStatus = [P.stateBadge(headerConnectionState)];
    if (summary && summary.watchOnly > 0) headerStatus.push(P.stateBadge("WATCH_ONLY"));
    if (summary && summary.readOnly > 0) headerStatus.push(P.stateBadge("READ_ONLY"));
    if (summary && summary.securityHold > 0) headerStatus.push(P.stateBadge("SECURITY_HOLD"));
    root.appendChild(U.el("div", { class: "mti6-screen-header" }, [
      U.el("div", { class: "mti6-screen-header__icon" }, "👛"),
      U.el("h2", { class: "mti6-screen-header__title" }, "Wallets"),
      U.el("p", { class: "mti6-screen-header__desc" },
        "Wallet command center — read-only. No wallet is connected until one is discovered through WalletIntelligence, and nothing here can sign or move anything. Seed phrases and private keys are never stored."),
      U.el("div", { class: "mti6-screen-header__status" }, headerStatus)
    ]));


    // ---- 1. Connection state (prominent, honest) ----
    var connectedCount = summary ? (summary.connected || 0) : 0;
    var totalCount = summary ? (summary.total || 0) : 0;
    var connectionState = summary ? (summary.connectionState || "NOT_CONNECTED") : "UNAVAILABLE";
    var connectionLines = [];
    if (!summary || wallets === null) {
      connectionLines.push(P.meta("WalletIntelligence: NOT LOADED — wallet state cannot be read. Connection state: UNAVAILABLE."));
      connectionLines.push(P.emptyState("Wallet state unavailable",
        "WalletIntelligence is not loaded, so no wallet state can be verified. This is expected in a build without the module. Nothing is assumed connected, and nothing below claims a live session."));
      warnings.push("WalletIntelligence is not loaded, so no wallet state can be verified.");
    } else if (totalCount === 0) {
      connectionLines.push(U.el("div", { class: "api-meta" }, ["Connection state: ", P.stateBadge("NOT_CONNECTED"), " — no wallets discovered."]));
      connectionLines.push(P.meta("Wallets appear here only when discovered through WalletIntelligence with provenance (label + discovery method). Nothing is connected, so nothing below claims a live session."));
      warnings.push("No wallet is connected.");
    } else {
      connectionLines.push(U.el("div", { class: "api-meta" }, ["Connection state: ", P.stateBadge(connectionState), " — " + connectedCount + " of " + totalCount + " wallet(s) hold a session."]));
      var byState = summary.byState || {};
      var parts = [];
      Object.keys(byState).forEach(function (st) {
        if (byState[st] > 0) parts.push(st + " " + byState[st]);
      });
      if (parts.length) connectionLines.push(P.meta("By state: " + parts.join(", ") + "."));
      var modeParts = [];
      if (summary.watchOnly > 0) modeParts.push(summary.watchOnly + " watch-only");
      if (summary.readOnly > 0) modeParts.push(summary.readOnly + " read-only");
      if (summary.securityHold > 0) modeParts.push(summary.securityHold + " on security hold");
      if (modeParts.length) connectionLines.push(P.meta("Modes: " + modeParts.join(", ") + "."));
      if (connectedCount === 0) {
        warnings.push(totalCount + " wallet(s) discovered but none holds a session.");
      }
    }
    root.appendChild(P.panel("Connection state", connectionLines));

    // ---- 2. Wallet / provider inventory (wallet cards) ----
    var inventoryKids = [];
    if (wallets === null) {
      inventoryKids.push(P.meta("Wallet inventory: UNAVAILABLE — WalletIntelligence is not loaded."));
      inventoryKids.push(P.emptyState("Wallet inventory unavailable",
        "WalletIntelligence is not loaded, so no wallet inventory can be read. This is expected in a build without the module. Nothing is assumed connected."));
    } else if (wallets.length === 0) {
      inventoryKids.push(P.meta("Wallet inventory: none — NOT CONNECTED."));
      inventoryKids.push(P.meta("A connected read-only wallet would show here: holdings, wallet-associated positions, and permission/approval state — read-only, never signing."));
      // Visual Stage 1: shared empty state (§26) — what is missing,
      // whether it is expected, what can be done next.
      inventoryKids.push(U.el("div", { class: "mti6-empty" }, [
        U.el("div", { class: "mti6-empty__title" }, "No wallets connected"),
        U.el("p", { class: "mti6-empty__body" }, "No wallet has been discovered yet. This is expected until a wallet is discovered through WalletIntelligence. Nothing here can sign or move funds.")
      ]));
    } else {
      wallets.forEach(function (w) {
        inventoryKids.push(P.walletCard(w, P.describeWallet(w.id)));
      });
    }
    // Provider / ecosystem coverage comes from the parallel units.
    inventoryKids.push(P.meta(P.parallelStatus("WalletProviders")));
    inventoryKids.push(P.meta(P.parallelStatus("WalletEcosystems")));
    if (global.WalletProviders === undefined) {
      warnings.push("WalletProviders is not loaded — provider inventory is unavailable.");
    }
    if (global.WalletEcosystems === undefined) {
      warnings.push("WalletEcosystems is not loaded — ecosystem coverage is unavailable.");
    }
    root.appendChild(P.panel("Wallet / provider inventory", inventoryKids));

    // ---- 2b. Bot capability ladder + wallet relationships (Item 4) ----
    // The owner's six-rung capability progression — MONITOR ->
    // ANALYZE -> RECOMMEND -> PREPARE -> OWNER APPROVAL -> EXECUTE —
    // rendered natively in this screen's design system (retained by
    // owner decision Nov 14, 2026; NOT cherry-picked from the
    // wallet-infrastructure branch). Every rung's state is bound to
    // real module state read at render time; nothing here is a
    // control. EXECUTE is a state display only: it renders DISABLED
    // for as long as canExecuteTransaction() is false, which this
    // build guarantees. Below the ladder, wallet relationships are
    // read from the World Engine graph — the same canonical graph
    // the Globe consumes — never from a screen-local list.
    var ladderKids = [];
    ladderKids.push(P.meta("The capability ladder is a permission progression, not a feature menu: a rung is ACTIVE only when the module behind it is loaded and its real state supports it. Higher rungs never unlock lower-level safeguards, and no rung here can be clicked, granted, or escalated from this screen."));
    var WI4 = global.WalletIntelligence;
    var WH4 = global.WalletHealth;
    var TP4 = global.TransactionPreparation;
    var OI4 = global.OpportunityIntelligence;
    function rung(name, state, basis) {
      return U.el("div", { class: "api-meta" }, [name + ": ", P.stateBadge(state), " — " + basis]);
    }
    // 1. MONITOR
    if (!WI4 || typeof WI4.listWallets !== "function") {
      ladderKids.push(rung("1 · MONITOR", "NOT_LOADED",
        "WalletIntelligence is not loaded, so no monitoring state can be verified."));
    } else {
      ladderKids.push(rung("1 · MONITOR", "ACTIVE",
        "WalletIntelligence loaded — read-only monitoring posture. Wallets discovered: " +
        (wallets ? wallets.length : 0) + ". Connection state: " + connectionState + "."));
    }
    // 2. ANALYZE
    if (!WH4 || typeof WH4.assessWallet !== "function") {
      ladderKids.push(rung("2 · ANALYZE", "NOT_LOADED",
        "WalletHealth is not loaded, so no health analysis is available."));
    } else if (wallets && wallets.length) {
      ladderKids.push(rung("2 · ANALYZE", "ACTIVE",
        "WalletHealth loaded — per-wallet health assessment is available for the " + wallets.length + " discovered wallet(s)."));
    } else {
      ladderKids.push(rung("2 · ANALYZE", "ACTIVE",
        "WalletHealth loaded — no wallets discovered, so there is nothing to assess yet."));
    }
    // 3. RECOMMEND
    if (!OI4 || typeof OI4.listOpportunities !== "function") {
      ladderKids.push(rung("3 · RECOMMEND", "NOT_LOADED",
        "OpportunityIntelligence is not loaded, so no recommendation state exists."));
    } else {
      var opps4 = P.safeCall(function () { return OI4.listOpportunities(); }) || [];
      var ranked4 = opps4.filter(function (o) {
        return o && (o.pipelineState === "RANKED" || o.pipelineState === "RECOMMENDED");
      }).length;
      ladderKids.push(rung("3 · RECOMMEND", "ACTIVE",
        "OpportunityIntelligence loaded — " + opps4.length + " opportunity record(s), " + ranked4 +
        " at RANKED / RECOMMENDED. A recommendation is a record with provenance, never an instruction to act."));
    }
    // 4. PREPARE + 5. OWNER APPROVAL (both read TransactionPreparation)
    var tpSummary = null;
    if (!TP4 || typeof TP4.summary !== "function") {
      ladderKids.push(rung("4 · PREPARE", "NOT_LOADED",
        "TransactionPreparation is not loaded, so nothing can be prepared."));
      ladderKids.push(rung("5 · OWNER APPROVAL", "NOT_LOADED",
        "TransactionPreparation is not loaded, so no approval queue exists."));
    } else {
      tpSummary = P.safeCall(function () { return TP4.summary(); });
      if (!tpSummary) {
        ladderKids.push(rung("4 · PREPARE", "UNKNOWN",
          "TransactionPreparation is loaded but its summary could not be read."));
        ladderKids.push(rung("5 · OWNER APPROVAL", "UNKNOWN",
          "TransactionPreparation is loaded but its summary could not be read."));
      } else {
        var byState4 = tpSummary.byState || {};
        ladderKids.push(rung("4 · PREPARE", "ACTIVE",
          "TransactionPreparation loaded — " + (tpSummary.total || 0) + " proposal record(s) (PREPARED " +
          (byState4.PREPARED || 0) + ", AWAITING_SIGNATURE " + (byState4.AWAITING_SIGNATURE || 0) +
          ", SIGNED " + (byState4.SIGNED || 0) + "). Proposals are records only; preparing moves no funds."));
        var awaiting4 = byState4.PREPARED || 0;
        ladderKids.push(rung("5 · OWNER APPROVAL", awaiting4 > 0 ? "APPROVAL_REQUIRED" : "ACTIVE",
          awaiting4 > 0
            ? awaiting4 + " prepared proposal(s) await an owner decision. Approval is the owner's, in person — nothing in this build approves on the owner's behalf, and a recorded approval never executes anything."
            : "The owner gate is in place — no prepared proposal is awaiting a decision. Approval is the owner's, in person, and a recorded approval never executes anything."));
      }
    }
    // 6. EXECUTE — always DISABLED in this build.
    var canExec4 = false;
    if (WI4 && typeof WI4.canExecuteTransaction === "function") {
      canExec4 = P.safeCall(function () { return WI4.canExecuteTransaction(); }) === true;
    }
    ladderKids.push(rung("6 · EXECUTE", canExec4 ? "ACTIVE" : "DISABLED",
      "canExecuteTransaction(): " + (canExec4 ? "true" : "false") +
      ". Execution does not exist in this build — this rung is a state display, never a control, and real execution would require separate design, security review, and owner approval."));
    // Wallet relationships via the World Engine.
    ladderKids.push(P.meta("Wallet relationships (World Engine):"));
    if (!global.WorldEngine || typeof global.WorldEngine.collectGraph !== "function") {
      ladderKids.push(P.meta("World Engine: NOT LOADED — wallet relationships cannot be resolved here."));
    } else if (!wallets || !wallets.length) {
      ladderKids.push(P.meta("No wallets discovered, so no wallet relationships exist yet. When a wallet is discovered, its network, asset, and opportunity relationships resolve here from the same canonical graph the World Globe consumes."));
    } else {
      try {
        var graph4 = (await global.WorldEngine.collectGraph()).graph;
        wallets.forEach(function (w) {
          var rels = global.WorldEngine.related(graph4, "wallet:" + w.id);
          var byKind = {};
          rels.forEach(function (r) { byKind[r.kind] = (byKind[r.kind] || 0) + 1; });
          var parts = Object.keys(byKind).map(function (k) { return k + " " + byKind[k]; });
          ladderKids.push(P.meta(String(w.label || w.id) + ": " + rels.length + " relationship(s)" +
            (parts.length ? " — " + parts.join(", ") : "") + "."));
        });
      } catch (e) {
        ladderKids.push(P.meta("World Engine graph could not be built in this session — wallet relationships are UNAVAILABLE here, not absent."));
      }
    }
    root.appendChild(P.panel("Bot capability ladder", ladderKids));

    // ---- Sections 3-12 + Reference live in wallets-sections.js ----
    // renderTail shares this render's wallets list and warnings array,
    // so warnings pushed there still reach section 12 below.
    P.renderTail(root, { wallets: wallets, warnings: warnings });
  }


  // Publish this part's functions for the other parts (and the barrel).
  P.U = U;
  P.render = render;
})(window);
