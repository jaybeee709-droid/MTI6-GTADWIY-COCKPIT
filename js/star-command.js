/* MTI6-GTADWIY-COCKPIT — Star command foundation (Priorities 2 + 3)
 *
 * The fail-closed command layer for Star 3.0. It classifies a line of
 * text into an intent, declares the permission that intent needs, and
 * either executes it through a real, already-loaded capability or
 * refuses honestly. It never simulates a successful execution.
 *
 * Hard rules, in plain terms:
 *   - INFORMATIONAL never implies TRANSACTIONAL. Naming a financial
 *     action (buy, sell, trade, swap, stake, lend, borrow, bridge,
 *     claim, withdraw, send money) is always APPROVAL_REQUIRED with permission
 *     TRANSACTIONAL, and TRANSACTIONAL is never enabled: there are no
 *     capability records anywhere in the command path, so the
 *     transactional check is always false and the command is never
 *     executed. The enum existing does not enable anything.
 *   - GitHub, deployment, code changes, and delegating work to a worker
 *     are always APPROVAL_REQUIRED and are never executed here.
 *   - Unknown commands are not executed. Ambiguous commands are not
 *     executed; Star asks for clarification (NEEDS_REVIEW).
 *   - Navigation only ever sets location.hash to one of the 20 known
 *     routes in this file. An unknown destination navigates nowhere.
 *   - No network, no secrets, no database writes, no media-device
 *     access, no wallet or money code in this file. It degrades
 *     gracefully when other globals are absent: every optional global
 *     is checked with typeof first, and a missing capability is
 *     reported as NOT_CONNECTED instead of throwing.
 *
 * Depends on nothing at load time. EncyclopediaBridge and truth.js may
 * not exist yet (they are being written in parallel); this module only
 * calls them through typeof guards at execute time.
 *
 *   StarCommand.parseCommand(text, source) -> command object
 *   StarCommand.classify(text)             -> { intent, permission,
 *                                               approvalRequired, reason }
 *   StarCommand.execute(command)           -> result object (or a Promise
 *                                               of one when the encyclopedia
 *                                               bridge answers async)
 *   StarCommand.getAuditLog() / clearAuditLog()
 *
 * Wallet commands (Wallet spec W11, step 9) extend this same system
 * with a WALLET intent (READ_ONLY). They read only what
 * WalletIntelligence / OpportunityIntelligence / NetworkIntelligence
 * actually hold, through typeof guards, and never invent a wallet,
 * a balance, a position, an opportunity, or a network-health reading:
 * nothing connected is NOT_CONNECTED, never a fabricated number.
 * Transaction-like words ("send $500", "cash out") stay TRANSACTIONAL
 * and fail closed with reason EXECUTION_DISABLED. "simulate this
 * strategy" returns a SIMULATION record only — mode SIMULATION,
 * executed false, never presented as a real execution. Costs use the
 * 10-label cost vocabulary and are UNKNOWN unless a sourced value
 * exists; UNKNOWN is never zero. No command here signs, broadcasts,
 * or executes anything.
 *
 * Crypto World commands (Crypto spec C8) extend this same system
 * with a CRYPTO intent (READ_ONLY, weight 70, above the generic
 * STATUS / NAVIGATION / COMPARE candidates). They read only what the
 * canonical Encyclopedia (Batch A + canonical 60 + Batch B records),
 * AssetIntelligence, NetworkIntelligence, OpportunityIntelligence,
 * RiskIntelligence, and TreasuryMandates actually hold, through
 * typeof guards, and never invent a Type, a Strategy, a network, a
 * position, an opportunity, a risk score, or a bot assignment:
 * nothing on record is NO_SUCH_ACTIVITY / NO_SUCH_TYPE /
 * NO_SUCH_OPPORTUNITY / UNKNOWN / NOT_CONNECTED, never a fabricated
 * entry. EXPLAIN, ANALYZE, SIMULATE, PREPARE, and EXECUTE are
 * different intentions: a question about SWAP, STAKE, BRIDGE, LEND,
 * or BORROW never becomes execution — the transactional blockers in
 * parseCommand fail those closed with reason EXECUTION_DISABLED
 * before dispatch runs. A structural list phrase ("show types under
 * lending") names a Major Activity, never an execution, even when
 * the name contains a word like "lending".
 
 *
 * Split barrel: the implementation now lives in focused sibling
 * classic scripts (js/star-command-*.js) registered on the shared
 * window.__MTI6StarCommand namespace; this file keeps the public entry point(s)
 * and the public object. Move-only split — no behavior change.
 * Sibling load order is set in sw.js APP_SHELL (siblings before barrel).
 */
(function (global) {
  "use strict";
  var SC = global.__MTI6StarCommand = global.__MTI6StarCommand || {};

  // Shared names defined by the sibling scripts (aliases).
  var AUDIT_KEY = SC.AUDIT_KEY;
  var AUDIT_MAX = SC.AUDIT_MAX;
  var COST_VOCABULARY = SC.COST_VOCABULARY;
  var CRYPTO_ACTIONS = SC.CRYPTO_ACTIONS;
  var INTENTS = SC.INTENTS;
  var PERMISSIONS = SC.PERMISSIONS;
  var ROUTES = SC.ROUTES;
  var TRANSACTIONAL_UNAVAILABLE = SC.TRANSACTIONAL_UNAVAILABLE;
  var WALLET_ACTIONS = SC.WALLET_ACTIONS;
  var appendAudit = SC.appendAudit;
  var baseCommand = SC.baseCommand;
  var clearAuditLog = SC.clearAuditLog;
  var dispatchCrypto = SC.dispatchCrypto;
  var dispatchKnowledge = SC.dispatchKnowledge;
  var dispatchWallet = SC.dispatchWallet;
  var getAuditLog = SC.getAuditLog;
  var getStatusText = SC.getStatusText;
  var hasTransactionalCapability = SC.hasTransactionalCapability;
  var newId = SC.newId;
  var parseCommand = SC.parseCommand;
  var reasonFor = SC.reasonFor;
  var result = SC.result;

  function classify(text) {
    var cmd;
    try {
      cmd = parseCommand(text);
    } catch (e) {
      cmd = baseCommand("", "star");
      cmd.errorState = "unknown command";
    }
    return {
      intent: cmd.intent,
      permission: cmd.permission,
      approvalRequired: cmd.approvalRequired,
      reason: reasonFor(cmd)
    };
  }

  // ---- Audit log (bounded, newest first, never breaks execution) ----

  function execute(command) {
    var cmd = null;
    if (typeof command === "string") {
      try {
        cmd = parseCommand(command);
      } catch (e) {
        cmd = baseCommand(command, "star");
        cmd.errorState = "unknown command";
      }
    } else if (command && typeof command === "object") {
      cmd = command;
    } else {
      cmd = baseCommand("", "star");
      cmd.errorState = "empty";
    }
    if (!cmd.id) cmd.id = newId();
    if (!cmd.text) cmd.text = "";
    if (!cmd.intent) cmd.intent = INTENTS.UNAVAILABLE;
    if (!cmd.permission) cmd.permission = PERMISSIONS.UNAVAILABLE;

    var out = null;
    try {
      out = dispatch(cmd);
    } catch (e) {
      out = result(cmd, false, "NOT_EXECUTED", "That command could not be run safely, so nothing was changed.", "execution error");
    }

    function auditFor(res) {
      appendAudit({
        id: cmd.id,
        at: new Date().toISOString(),
        text: cmd.text,
        intent: cmd.intent,
        permission: cmd.permission,
        executed: !!res.executed,
        resultState: res.resultState
      });
      return res;
    }

    // Audit every execute() call. A failed audit write never breaks
    // execution: appendAudit already swallows its own errors.
    if (out && typeof out.then === "function") {
      return out.then(auditFor, function (err) {
        var fallback = result(cmd, false, "NOT_CONNECTED", "The Encyclopedia bridge could not answer that right now — nothing was invented.");
        return auditFor(fallback);
      });
    }
    return auditFor(out);
  }

  function dispatch(cmd) {
    // TRANSACTIONAL permission always fails closed, whatever the intent.
    if (cmd.permission === PERMISSIONS.TRANSACTIONAL) {
      var txnRes = result(cmd, false, "UNAVAILABLE",
        "EXECUTION_DISABLED — this asks for a financial action (buy, sell, trade, swap, stake, lend, borrow, bridge, claim, withdrawal, sending funds, or cashing out). " +
        TRANSACTIONAL_UNAVAILABLE + ". Nothing was bought, sold, traded, sent, or moved.");
      // The execution-disabled state, in the result itself: executed
      // false and reason EXECUTION_DISABLED. Kept alongside the
      // UNAVAILABLE resultState so existing callers still see the
      // transactional refusal they already handle.
      txnRes.reason = "EXECUTION_DISABLED";
      return txnRes;
    }
    if (cmd.intent === INTENTS.APPROVAL_REQUIRED) {
      return result(cmd, false, "APPROVAL_REQUIRED",
        "This needs owner approval and is not executed: \u201C" + cmd.text.slice(0, 200) + "\u201D. " +
        "GitHub, deployment, code changes, and delegating work to a worker are approval-required in Star 3.0 V1, " +
        "and StarCommand never runs them on its own.");
    }
    if (cmd.errorState === "ambiguous" || cmd.resultState === "NEEDS_REVIEW") {
      return result(cmd, false, "NEEDS_REVIEW",
        "That is ambiguous — I cannot tell which screen, search, or question you mean, so I did nothing. " +
        "Please say it exactly, for example \u201Cgo to Encyclopedia\u201D or \u201Csearch for staking\u201D.",
        "ambiguous");
    }
    if (cmd.intent === INTENTS.UNAVAILABLE) {
      if (cmd.errorState === "empty") {
        return result(cmd, false, "NOT_EXECUTED", "I did not receive a command — nothing was run.", "empty");
      }
      return result(cmd, false, "NOT_EXECUTED",
        "I do not recognise that as a Star command, so I did nothing. Try \u201Cgo to Encyclopedia\u201D, " +
        "\u201Csearch for staking\u201D, \u201Cwhat is staking\u201D, or \u201Cstatus\u201D.",
        "unknown command");
    }

    if (cmd.intent === INTENTS.NAVIGATION || cmd.intent === INTENTS.OPEN) {
      var route = cmd.parameters && cmd.parameters.route;
      if (!route || !ROUTES[route]) {
        return result(cmd, false, "NOT_EXECUTED",
          "There is no screen called \u201C" + cmd.text.slice(0, 120) + "\u201D in this cockpit, so I did not navigate anywhere. " +
          "Known screens include World Globe, Encyclopedia, Crypto World, Bot Operations, and Settings.",
          "unknown route");
      }
      try {
        if (global.location) global.location.hash = "#/" + route;
      } catch (e) {
        return result(cmd, false, "NOT_EXECUTED", "Navigation to " + ROUTES[route].label + " failed in this browser — nothing changed.", "navigation failed");
      }
      var label = ROUTES[route].label;
      return result(cmd, true, "EXECUTED", "Opened " + label + ".");
    }

    if (cmd.intent === INTENTS.SEARCH) {
      var query = (cmd.parameters && cmd.parameters.query) || cmd.text;
      if (global.GlobalSearch && typeof global.GlobalSearch.runSearch === "function") {
        try {
          global.GlobalSearch.runSearch(query);
        } catch (e) {
          return result(cmd, false, "NOT_EXECUTED", "Search failed while running — nothing was changed.", "search failed");
        }
        return result(cmd, true, "EXECUTED", "Searched for \u201C" + query + "\u201D. Results are shown in the global search bar.");
      }
      return result(cmd, false, "NOT_CONNECTED",
        "Search is not connected right now — GlobalSearch did not load, so nothing was searched.");
    }

    if (cmd.intent === INTENTS.KNOWLEDGE || cmd.intent === INTENTS.EXPLAIN) {
      var topic = (cmd.parameters && cmd.parameters.topic) || cmd.text;
      return dispatchKnowledge(cmd, topic, false);
    }

    if (cmd.intent === INTENTS.STATUS) {
      return result(cmd, true, "EXECUTED", getStatusText());
    }

    if (cmd.intent === INTENTS.CRYPTO) {
      return dispatchCrypto(cmd);
    }

    if (cmd.intent === INTENTS.WALLET) {
      return dispatchWallet(cmd);
    }

    // Classified but not executable by StarCommand: COMPARE, BOT,
    // WORKER, SETTINGS, ANALYTICS, RESEARCH, MONITOR. Never executed.
    var notes = {};
    notes[INTENTS.COMPARE] = "Comparing is informational only in this cockpit — I did not execute any trade or swap, and Star command does not run comparisons yet. Ask for a price, or open Data Analytics to compare figures there.";
    notes[INTENTS.BOT] = "Bot status is read-only, and Star command does not list or start bots yet. No bot was started and nothing was changed.";
    notes[INTENTS.WORKER] = "Worker status is read-only, and no worker system is connected. No worker was assigned and nothing was changed.";
    notes[INTENTS.SETTINGS] = "Star command does not change settings by itself. Open Settings from the drawer to change a setting — nothing was changed here.";
    notes[INTENTS.ANALYTICS] = "Analytics are read-only. Open Data Analytics to see the charts — nothing was changed here.";
    notes[INTENTS.RESEARCH] = "Research is not connected as a Star command yet, so nothing was researched and nothing was changed.";
    notes[INTENTS.MONITOR] = "Monitoring is not connected, so nothing is being watched and nothing was changed.";
    return result(cmd, false, "NOT_EXECUTED",
      notes[cmd.intent] || "That is classified as " + cmd.intent + ", which Star command does not execute — nothing was changed.",
      "unsupported intent");
  }

  // Shared definition / structural answering for KNOWLEDGE / EXPLAIN
  // and for CRYPTO EXPLAIN. The bridge answers when loaded (a sync
  // string, a sync object, or a Promise of either); a bridge "no
  // match" (found === false) falls back to saved knowledge before
  // admitting no answer. When crypto is true, the no-source message
  // says the knowledge source is not loaded, in Crypto World terms.
  // Behavior for the KNOWLEDGE path is unchanged.

  var routeLabels = {};

  Object.keys(ROUTES).forEach(function (key) { routeLabels[key] = ROUTES[key].label; });

  global.StarCommand = {
    INTENTS: INTENTS,
    PERMISSIONS: PERMISSIONS,
    ROUTES: routeLabels,
    AUDIT_KEY: AUDIT_KEY,
    AUDIT_MAX: AUDIT_MAX,
    COST_VOCABULARY: COST_VOCABULARY.slice(),
    WALLET_ACTIONS: WALLET_ACTIONS,
    CRYPTO_ACTIONS: CRYPTO_ACTIONS,
    parseCommand: parseCommand,
    classify: classify,
    execute: execute,
    getAuditLog: getAuditLog,
    clearAuditLog: clearAuditLog,
    getStatusText: getStatusText,
    hasTransactionalCapability: hasTransactionalCapability
  };

})(window);
