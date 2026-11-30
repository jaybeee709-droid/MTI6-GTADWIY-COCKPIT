/* MTI6-GTADWIY-COCKPIT — Star command: wallet read dispatch
 * Part of the js/star-command.js split. Classic script, no import/export:
 * loaded before js/star-command.js in sw.js APP_SHELL order. Registers its
 * functions on the shared window.__MTI6StarCommand namespace (SC); the
 * barrel assembles the public surface (global.StarCommand (parseCommand/classify/execute/getAuditLog/clearAuditLog/getStatusText/hasTransactionalCapability + constants)). Move-only split —
 * no behavior change. See js/star-command.js for the file header.
 */

(function (global) {
  "use strict";
  var SC = global.__MTI6StarCommand = global.__MTI6StarCommand || {};

  // Shared names defined by earlier siblings (aliases; the
  // definitions live on the shared namespace).
  var COST_VOCABULARY = SC.COST_VOCABULARY;
  var WALLET_ACTIONS = SC.WALLET_ACTIONS;
  var result = SC.result;

  function walletModule() {
    return (global.WalletIntelligence &&
      typeof global.WalletIntelligence.listWallets === "function") ?
      global.WalletIntelligence : null;
  }

  function walletListSafe() {
    var WI = walletModule();
    if (!WI) return null;
    try {
      var list = WI.listWallets();
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return null;
    }
  }

  function walletSummarySafe() {
    var WI = walletModule();
    if (!WI || typeof WI.summary !== "function") return null;
    try {
      return WI.summary();
    } catch (e) {
      return null;
    }
  }

  function walletConnectedCount(wallets) {
    var n = 0;
    (wallets || []).forEach(function (w) {
      if (w && (w.state === "CONNECTED" || w.state === "ACCOUNT_ACCESSED" ||
          w.state === "SIGNING" || w.state === "TRANSACTION_APPROVED")) n++;
    });
    return n;
  }

  // Every cost kind UNKNOWN, value null — UNKNOWN is a state, never a
  // zero, and a cost is either UNKNOWN or a sourced value, never an
  // invented number.

  function unknownCosts() {
    return COST_VOCABULARY.map(function (kind) {
      return { kind: kind, state: "UNKNOWN", value: null };
    });
  }

  function costsText(costs) {
    return costs.map(function (c) { return c.kind + ": " + c.state; }).join("; ");
  }

  // The SIMULATION record. If a transaction-preparation module is
  // ever loaded with a simulate() shape, its record is used (forced
  // to mode SIMULATION, executed false); otherwise the local record
  // below is built. Either way it is a simulation only — never a
  // real execution, never signed, never broadcast.

  function buildSimulation(cmd) {
    var strategy = (cmd.parameters && cmd.parameters.strategy) || null;
    var TP = global.TransactionPreparation;
    if (TP && typeof TP.simulate === "function") {
      try {
        var prepared = TP.simulate(strategy);
        if (prepared && typeof prepared === "object") {
          prepared.mode = "SIMULATION";
          prepared.simulation = true;
          prepared.executed = false;
          if (!prepared.costs) prepared.costs = unknownCosts();
          return prepared;
        }
      } catch (e) {
        /* fall through to the local record */
      }
    }
    return {
      mode: "SIMULATION",
      simulation: true,
      executed: false,
      executionState: "NOT_EXECUTED",
      strategy: strategy,
      strategyNamed: !!strategy,
      costs: unknownCosts(),
      verificationStatus: "UNVERIFIED",
      warnings: ["Simulation only — nothing was executed, signed, broadcast, or moved."],
      note: "A simulation record, not a transaction. Execution is disabled in this build."
    };
  }

  function dispatchWallet(cmd) {
    var action = (cmd.parameters && cmd.parameters.walletAction) || "";
    var WI = walletModule();
    var wallets = walletListSafe();

    if (action === WALLET_ACTIONS.LIST) {
      if (!WI || wallets === null) {
        return result(cmd, false, "NOT_CONNECTED",
          "Wallet intelligence is not connected, so no wallets have been discovered — NOT_CONNECTED. No wallet was invented.");
      }
      if (wallets.length === 0) {
        return result(cmd, false, "NOT_CONNECTED",
          "No wallets have been discovered — NOT_CONNECTED. Wallets appear only when explicitly discovered; none was invented.");
      }
      var lines = wallets.map(function (w) {
        var desc = "";
        if (WI && typeof WI.describeWallet === "function") {
          try {
            var d = WI.describeWallet(w.id);
            if (d && d.stateDescription) desc = " — " + d.stateDescription;
          } catch (e) {}
        }
        return (w.label || w.id) + " (" + (w.state || "UNKNOWN") + desc + ")";
      });
      var listRes = result(cmd, true, "EXECUTED",
        wallets.length + (wallets.length === 1 ? " wallet discovered: " : " wallets discovered: ") +
        lines.join("; ") + ". Execution is unavailable for every wallet.");
      listRes.wallets = wallets.map(function (w) {
        return { id: w.id, label: w.label, state: w.state || "UNKNOWN" };
      });
      listRes.connectionState = walletConnectedCount(wallets) > 0 ? "CONNECTED" : "NOT_CONNECTED";
      return listRes;
    }

    if (action === WALLET_ACTIONS.STATUS) {
      if (!WI || wallets === null) {
        return result(cmd, false, "NOT_CONNECTED",
          "Wallet intelligence is not connected — wallet, account, network, and connection state are all NOT_CONNECTED. Nothing was invented.");
      }
      var summary = walletSummarySafe();
      var byState = summary && summary.byState ? summary.byState : {};
      var stateParts = Object.keys(byState).map(function (s) { return s + ": " + byState[s]; }).join(", ");
      var statusRes = result(cmd, true, "EXECUTED",
        "Wallet status: " + (summary ? summary.total : wallets.length) + " wallet(s) discovered" +
        (stateParts ? " (" + stateParts + ")" : "") +
        "; connected: " + walletConnectedCount(wallets) +
        "; connection: " + (summary && summary.connectionState ? summary.connectionState : "NOT_CONNECTED") +
        ". Accounts: UNKNOWN — no account data source is connected, so no account is claimed. " +
        "Networks: UNKNOWN — no live network check is connected, so no network is claimed healthy or down. " +
        "Execution: unavailable — no transaction can run from any wallet state.");
      statusRes.walletSummary = summary;
      statusRes.connectionState = summary && summary.connectionState ? summary.connectionState : "NOT_CONNECTED";
      return statusRes;
    }

    if (action === WALLET_ACTIONS.BALANCE) {
      if (!WI || wallets === null || wallets.length === 0 || walletConnectedCount(wallets) === 0) {
        return result(cmd, false, "NOT_CONNECTED",
          "No wallet is connected, so no balance is available — NOT_CONNECTED. No balance was invented, and no number was guessed.");
      }
      var balRes = result(cmd, false, "UNAVAILABLE",
        "A wallet is connected, but no balance source is connected, so no balance is available — UNAVAILABLE. No balance was invented.");
      balRes.connectionState = "CONNECTED";
      balRes.balances = [];
      return balRes;
    }

    if (action === WALLET_ACTIONS.ASSETS) {
      if (!WI || wallets === null || wallets.length === 0 || walletConnectedCount(wallets) === 0) {
        return result(cmd, false, "NOT_CONNECTED",
          "No wallet is connected, so no assets are available — NOT_CONNECTED. No asset or balance was invented.");
      }
      var assetRes = result(cmd, false, "UNAVAILABLE",
        "A wallet is connected, but no asset-holdings source is connected, so no assets are available — UNAVAILABLE. No asset or balance was invented.");
      assetRes.connectionState = "CONNECTED";
      assetRes.assets = [];
      return assetRes;
    }

    if (action === WALLET_ACTIONS.POSITIONS) {
      if (!WI || wallets === null || wallets.length === 0 || walletConnectedCount(wallets) === 0) {
        return result(cmd, false, "NOT_CONNECTED",
          "No wallet is connected, so no positions are available — NOT_CONNECTED. No position was invented.");
      }
      var posRes = result(cmd, false, "NO_POSITIONS",
        "No positions are recorded for the connected accounts — NO_POSITIONS. No position source is connected, so this is the absence of records, not a confirmed zero. No position was invented.");
      posRes.connectionState = "CONNECTED";
      posRes.positions = [];
      return posRes;
    }

    if (action === WALLET_ACTIONS.OPPORTUNITIES) {
      var OI = (global.OpportunityIntelligence &&
        typeof global.OpportunityIntelligence.listOpportunities === "function") ?
        global.OpportunityIntelligence : null;
      if (!OI) {
        return result(cmd, false, "NOT_CONNECTED",
          "Opportunity intelligence is not connected, so no opportunities are available — NOT_CONNECTED. No opportunity was invented.");
      }
      var asset = (cmd.parameters && cmd.parameters.asset) || null;
      if (!asset) {
        return result(cmd, false, "NO_OPPORTUNITIES",
          "No asset was named, so no opportunities can be matched — NO_OPPORTUNITIES. Name an asset, for example \u201Cshow opportunities for bitcoin\u201D. No opportunity was invented.");
      }
      var all = [];
      try {
        all = OI.listOpportunities() || [];
      } catch (e) {
        all = [];
      }
      var needle = String(asset).toLowerCase();
      var matches = all.filter(function (o) {
        if (!o) return false;
        var hay = [
          o.assetRef && o.assetRef.assetClassId,
          o.assetRef && o.assetRef.chain,
          o.strategyId, o.typeId, o.majorActivityId, o.id
        ].join(" ").toLowerCase();
        return hay.indexOf(needle) !== -1;
      });
      if (matches.length === 0) {
        var noneRes = result(cmd, false, "NO_OPPORTUNITIES",
          "No opportunities are recorded for \u201C" + asset + "\u201D — NO_OPPORTUNITIES. No opportunity was invented.");
        noneRes.asset = asset;
        noneRes.opportunities = [];
        return noneRes;
      }
      var oppLines = matches.map(function (o) {
        var unknown = 0;
        (o.costs || []).forEach(function (c) { if (c && c.state === "UNKNOWN") unknown++; });
        return (o.id || "(no id)") + " — verification: " + (o.verificationStatus || "UNKNOWN") +
          ", freshness: " + (o.freshness || "unknown") +
          ", costs UNKNOWN: " + unknown;
      });
      var oppRes = result(cmd, true, "EXECUTED",
        matches.length + (matches.length === 1 ? " opportunity" : " opportunities") +
        " recorded for \u201C" + asset + "\u201D: " + oppLines.join("; ") +
        ". Eligibility is not claimed — these are recorded opportunities only, never promised returns.");
      oppRes.asset = asset;
      oppRes.opportunities = matches;
      return oppRes;
    }

    if (action === WALLET_ACTIONS.ANALYZE) {
      if (!WI || wallets === null || wallets.length === 0) {
        return result(cmd, false, "NOT_CONNECTED",
          "No wallet has been discovered, so there is nothing to analyze — NOT_CONNECTED. No wallet was invented.");
      }
      var target = null;
      var lowerText = String(cmd.text || "").toLowerCase();
      wallets.forEach(function (w) {
        if (w && w.label && lowerText.indexOf(String(w.label).toLowerCase()) !== -1) target = w;
      });
      if (!target && wallets.length === 1) target = wallets[0];
      if (!target) {
        var names = wallets.map(function (w) { return w.label || w.id; }).join(", ");
        return result(cmd, false, "NEEDS_REVIEW",
          "More than one wallet is discovered (" + names + ") and no wallet was named, so I did not guess which to analyze. Say which wallet, for example \u201Canalyze the " + (wallets[0].label || wallets[0].id) + " wallet\u201D.",
          "ambiguous");
      }
      var detail = null;
      if (typeof WI.describeWallet === "function") {
        try { detail = WI.describeWallet(target.id); } catch (e) { detail = null; }
      }
      var d = detail || target;
      var caps = [];
      if (d.capabilities) {
        Object.keys(d.capabilities).forEach(function (cap) {
          var c = d.capabilities[cap];
          var effective = c && typeof c === "object" ? !!c.effective : !!c;
          caps.push(cap + ": " + (effective ? "effective" : "not effective"));
        });
      }
      var warnings = [];
      if (d.freshness === "stale") warnings.push("Freshness is stale — the record is older than its freshness limit.");
      if (d.verificationStatus === "UNVERIFIED" || d.verificationStatus === "UNKNOWN") {
        warnings.push("Verification is " + (d.verificationStatus || "UNKNOWN") + " — nothing about this wallet is confirmed beyond its recorded state.");
      }
      if (d.state === "DISCOVERED") warnings.push("Discovered only — no session, no address shared, no signing.");
      var analysisRes = result(cmd, true, "EXECUTED",
        "Wallet analysis (analysis only — no fund authority): " + (d.label || d.id) +
        ". State: " + (d.state || "UNKNOWN") +
        (d.stateDescription ? " — " + d.stateDescription : "") +
        ". Networks: " + ((d.chains && d.chains.length) ? d.chains.join(", ") : "none recorded") +
        ". Standards: " + ((d.standards && d.standards.length) ? d.standards.join(", ") : "none recorded") +
        ". Discovery: " + (d.discoveryMethod || "unknown") +
        ". Freshness: " + (d.freshnessLabel || d.freshness || "unknown") +
        ". Verification: " + (d.verificationStatus || "UNKNOWN") +
        ". Capabilities: " + (caps.length ? caps.join("; ") : "none recorded") +
        ". Assets: no balance source is connected, so no asset total is claimed. " +
        (warnings.length ? "Warnings: " + warnings.join(" ") : "No warnings.") +
        " Execution: unavailable (EXECUTION_DISABLED).");
      analysisRes.wallet = d;
      return analysisRes;
    }

    if (action === WALLET_ACTIONS.NETWORK_HEALTH) {
      var NI = global.NetworkIntelligence || null;
      if (!NI) {
        return result(cmd, false, "NOT_CONNECTED",
          "Network intelligence is not connected, so network health is UNKNOWN — NOT_CONNECTED. No network is claimed healthy or down.");
      }
      var health = { status: "UNKNOWN" };
      if (typeof NI.defaultHealth === "function") {
        try { health = NI.defaultHealth() || health; } catch (e) {}
      }
      var netRes = result(cmd, true, "EXECUTED",
        "Network health: " + (health.status || "UNKNOWN") +
        " — no live RPC check is connected, so no network is claimed healthy or down and no provider is claimed reachable. No health reading was invented.");
      netRes.networkHealth = health;
      return netRes;
    }

    if (action === WALLET_ACTIONS.COSTS) {
      var costs = unknownCosts();
      // Final-audit integration (Nov 14): read RECORDED costs from
      // CostIntelligence when it is loaded. Only KNOWN records with a
      // sourced finite value, currency, and source are reflected; an
      // ESTIMATED record stays UNKNOWN (an estimate is not a known cost),
      // and when the module is absent or empty every cost stays UNKNOWN.
      // Nothing is invented, and no total is ever claimed.
      var knownKinds = {};
      var CI = global.CostIntelligence || null;
      if (CI && typeof CI.getCosts === "function") {
        try {
          var recorded = CI.getCosts({ state: "KNOWN" }) || [];
          recorded.forEach(function (rec) {
            if (!rec || COST_VOCABULARY.indexOf(rec.kind) === -1) return;
            if (typeof rec.value !== "number" || !isFinite(rec.value) ||
                rec.value < 0) return;
            if (!rec.currency || !rec.source) return;
            for (var i = 0; i < costs.length; i++) {
              if (costs[i].kind === rec.kind) {
                costs[i] = { kind: rec.kind, state: "KNOWN",
                  value: rec.value, currency: rec.currency,
                  source: rec.source, checkedAt: rec.checkedAt || null };
                knownKinds[rec.kind] = true;
                break;
              }
            }
          });
        } catch (e) {}
      }
      var knownCount = Object.keys(knownKinds).length;
      var costRes = result(cmd, true, "EXECUTED",
        "Cost comparison — " + (knownCount > 0 ?
          knownCount + " cost kind(s) have a recorded sourced value; the rest are UNKNOWN (UNKNOWN is never zero, and no cost was invented): " :
          "every cost is UNKNOWN (UNKNOWN is never zero, and no cost was invented): ") +
        costsText(costs) + ". No total is claimed across mixed or unknown costs.");
      costRes.costs = costs;
      return costRes;
    }

    if (action === WALLET_ACTIONS.SIMULATE) {
      var sim = buildSimulation(cmd);
      var simRes = result(cmd, false, "SIMULATION",
        "SIMULATION — this is a simulation record only (mode SIMULATION), not a real execution. " +
        (sim.strategy ? "Strategy: \u201C" + sim.strategy + "\u201D. " : "No strategy was named. ") +
        "Costs: " + costsText(sim.costs || unknownCosts()) + ". " +
        "Nothing was executed, signed, broadcast, or moved.");
      simRes.simulation = sim;
      simRes.mode = "SIMULATION";
      return simRes;
    }

    return result(cmd, false, "NOT_EXECUTED",
      "That wallet request was recognised but has no handler, so nothing was run.",
      "unsupported intent");
  }

  // ---- Crypto World commands (Crypto spec C8) -------------------------
  //
  // Every handler reads only what the real registries hold, through
  // typeof guards, and reports honest empty states. Nothing here signs,
  // broadcasts, or executes: EXPLAIN / ANALYZE / SIMULATE / PREPARE /
  // EXECUTE are different intentions, and a question about SWAP, STAKE,
  // BRIDGE, LEND, or BORROW never becomes execution — the transactional
  // blockers in parseCommand already fail those closed with reason
  // EXECUTION_DISABLED before dispatch runs.

  // Register this sibling's shared names on the namespace.
  SC.dispatchWallet = dispatchWallet;
})(window);
