/* MTI6-GTADWIY-COCKPIT — Star command: parse pipeline (classify input into an intent)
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
  var ACTOR_RE = SC.ACTOR_RE;
  var APPROVAL_RE = SC.APPROVAL_RE;
  var BARE_AMBIGUOUS = SC.BARE_AMBIGUOUS;
  var CRYPTO_ACTIONS = SC.CRYPTO_ACTIONS;
  var EXPLAIN_RE = SC.EXPLAIN_RE;
  var GITHUB_ACTIVITY_RE = SC.GITHUB_ACTIVITY_RE;
  var INTENTS = SC.INTENTS;
  var NAV_RE = SC.NAV_RE;
  var PERMISSIONS = SC.PERMISSIONS;
  var QUESTION_RE = SC.QUESTION_RE;
  var ROUTES = SC.ROUTES;
  var SEARCH_RE = SC.SEARCH_RE;
  var STATUS_RE = SC.STATUS_RE;
  var TRANSACTIONAL_CASHOUT_RE = SC.TRANSACTIONAL_CASHOUT_RE;
  var TRANSACTIONAL_RE = SC.TRANSACTIONAL_RE;
  var TRANSACTIONAL_SEND_AMOUNT_RE = SC.TRANSACTIONAL_SEND_AMOUNT_RE;
  var TRANSACTIONAL_UNAVAILABLE = SC.TRANSACTIONAL_UNAVAILABLE;
  var WALLET_ACTIONS = SC.WALLET_ACTIONS;

  function newId() {
    return "cmd-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  function normalize(s) {
    return String(s == null ? "" : s).toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[—–-]/g, " ")
      .replace(/[^a-z0-9 ]/g, " ")
      .replace(/\s+/g, " ").trim();
  }

  function findRoute(text) {
    var norm = normalize(text);
    if (!norm) return null;
    var padded = " " + norm + " ";
    var candidates = [];
    Object.keys(ROUTES).forEach(function (key) {
      var phrases = [ROUTES[key].label].concat(ROUTES[key].aliases || []).concat([key]);
      phrases.forEach(function (p) {
        var phrase = normalize(p);
        if (phrase) candidates.push({ phrase: phrase, route: key, label: ROUTES[key].label });
      });
    });
    // Longest phrase first, so "crypto world" beats "crypto" and
    // "mission control tasks" beats "mission control".
    candidates.sort(function (a, b) { return b.phrase.length - a.phrase.length; });
    for (var i = 0; i < candidates.length; i++) {
      if (padded.indexOf(" " + candidates[i].phrase + " ") !== -1) return candidates[i];
    }
    return null;
  }

  function stripLeading(text, re) {
    return String(text || "").replace(re, "").trim();
  }

  function baseCommand(clean, source) {
    return {
      id: newId(),
      text: clean,
      intent: INTENTS.UNAVAILABLE,
      parameters: {},
      source: source || "star",
      requestedAction: clean,
      permission: PERMISSIONS.UNAVAILABLE,
      approvalRequired: false,
      executionCapability: "UNAVAILABLE — no capability matches this command.",
      resultState: "NOT_EXECUTED",
      errorState: "",
      audit: null
    };
  }

  function finishAudit(cmd) {
    cmd.audit = {
      id: cmd.id,
      at: new Date().toISOString(),
      text: cmd.text,
      intent: cmd.intent,
      permission: cmd.permission,
      executed: false,
      resultState: cmd.resultState
    };
    return cmd;
  }

  // The transactional check for the command path. There are no
  // capability records anywhere in the command path — a command never
  // carries one, and this module never consults a registry — so this
  // is always false. The enum existing does not enable anything, and
  // no record can be smuggled in through a command object.

  function hasTransactionalCapability(command) {
    void command;
    return false;
  }

  // Matches a wallet read phrase to a walletAction, or null. Checked
  // in a fixed order so the most specific phrase wins: balance before
  // list ("show my wallet balance" names a balance, not a wallet
  // list), status before list, opportunities before assets. The asset
  // for an opportunities request is the text after "for", unless it
  // is just "this asset" (no asset named); the strategy for a
  // simulation is the text after "simulate", unless it is just "this
  // strategy" (no strategy named). Returns parameters for parseCommand.

  function matchWalletAction(lower, clean) {
    var asset = null;
    var strategy = null;
    var m;
    if (/\b(wallet balance|my balance|show (my )?balance)\b/.test(lower)) {
      return { walletAction: WALLET_ACTIONS.BALANCE };
    }
    if (/\bwallet status\b|\bshow (my )?wallet status\b/.test(lower)) {
      return { walletAction: WALLET_ACTIONS.STATUS };
    }
    if (/\bnetwork health\b/.test(lower)) {
      return { walletAction: WALLET_ACTIONS.NETWORK_HEALTH };
    }
    if (/\bcompare costs\b|\bcost comparison\b/.test(lower)) {
      return { walletAction: WALLET_ACTIONS.COSTS };
    }
    if (/\bopportunit(?:y|ies) for\b/.test(lower)) {
      m = clean.match(/opportunit(?:y|ies)\s+for\s+(.+?)\s*$/i);
      if (m) {
        var raw = m[1].replace(/^(the|a|an)\s+/i, "").trim();
        if (raw && !/^this asset$/i.test(raw)) asset = raw;
      }
      return { walletAction: WALLET_ACTIONS.OPPORTUNITIES, asset: asset };
    }
    if (/\banaly[sz]e\b[^.]{0,40}\bwallet\b/.test(lower)) {
      return { walletAction: WALLET_ACTIONS.ANALYZE };
    }
    if (/\bsimulate\b/.test(lower)) {
      m = clean.match(/simulate\s+(.+?)\s*$/i);
      if (m) {
        var s = m[1].replace(/^(this|the|a|an)\s+/i, "").trim();
        if (s && !/^strategy$/i.test(s)) strategy = s;
      }
      return { walletAction: WALLET_ACTIONS.SIMULATE, strategy: strategy };
    }
    if (/\b(show|list|my) (my )?assets\b|\bmy assets\b/.test(lower)) {
      return { walletAction: WALLET_ACTIONS.ASSETS };
    }
    if (/\b(show|list|my) (my )?positions\b|\bmy positions\b/.test(lower)) {
      return { walletAction: WALLET_ACTIONS.POSITIONS };
    }
    if (/\b(my wallets|list (my )?wallets|show (my )?wallets)\b/.test(lower)) {
      return { walletAction: WALLET_ACTIONS.LIST };
    }
    return null;
  }

  // The subject named after a preposition ("under", "involving",
  // "on", "analyzing", "blocked"), with a leading article stripped.
  // A bare "this/that" subject names nothing on its own, so it
  // returns null and the dispatcher asks which one was meant instead
  // of guessing.

  function subjectAfter(clean, re) {
    var m = clean.match(re);
    if (!m) return null;
    var s = m[1].replace(/^(the|a|an)\s+/i, "").trim();
    if (!s) return null;
    if (/^(this|that)\s+(type|asset|opportunity|position)?\s*$/i.test(s)) return null;
    if (/^(this|that|it)\s*$/i.test(s)) return null;
    return s;
  }

  // Matches a Crypto World read phrase to a cryptoAction, or null.
  // Checked in a fixed order so the most specific phrase wins: the
  // structural lists first (their subject names can contain words
  // like "lending"), then the asset-network, position, opportunity,
  // risk, blocked-reason, and bot-assignment phrases, with the
  // crypto-world-scoped definition question last. Returns parameters
  // for parseCommand.

  function matchCryptoAction(lower, clean) {
    var subject;
    if (/\btypes?\b[^.]{0,30}\bunder\b/.test(lower)) {
      subject = subjectAfter(clean, /\btypes?\s+under\s+(.+?)\s*$/i);
      return { cryptoAction: CRYPTO_ACTIONS.TYPES_UNDER, activity: subject };
    }
    if (/\bstrateg\w*\b[^.]{0,30}\bunder\b/.test(lower)) {
      subject = subjectAfter(clean, /\bstrateg\w*\s+under\s+(.+?)\s*$/i);
      return { cryptoAction: CRYPTO_ACTIONS.STRATEGIES_UNDER, type: subject };
    }
    if (/\b(what|which) network is\b[^.]{0,40}\bon\b/.test(lower)) {
      var asset = subjectAfter(clean, /\b(?:what|which) network is\s+(.+?)\s+on\b/i);
      return { cryptoAction: CRYPTO_ACTIONS.ASSET_NETWORK, asset: asset };
    }
    if (/\bexplain\b[^.]{0,20}\bposition\b/.test(lower) || /\bwhat is\b[^.]{0,20}\bposition\b/.test(lower)) {
      var pos = subjectAfter(clean, /\bposition\s+(.+?)\s*$/i);
      return { cryptoAction: CRYPTO_ACTIONS.POSITION, position: pos };
    }
    if (/\bopportunit\w*\b[^.]{0,20}\binvolving\b/.test(lower)) {
      var oppAsset = subjectAfter(clean, /\binvolving\s+(.+?)\s*$/i);
      return { cryptoAction: CRYPTO_ACTIONS.OPPORTUNITIES, asset: oppAsset };
    }
    if (/\bcompare\b[^.]{0,20}\brisk\b/.test(lower)) {
      return { cryptoAction: CRYPTO_ACTIONS.RISK_COMPARE };
    }
    if (/\bwhy\b[^.]{0,40}\bblocked\b/.test(lower)) {
      var opp = subjectAfter(clean, /\bwhy is\s+(.+?)\s+blocked\b/i);
      return { cryptoAction: CRYPTO_ACTIONS.BLOCKED_REASONS, opportunity: opp };
    }
    if (/\bwhich bots?\b[^.]{0,30}\banalyzing\b/.test(lower)) {
      var subj = subjectAfter(clean, /\banalyzing\s+(.+?)\s*\??\s*$/i);
      return { cryptoAction: CRYPTO_ACTIONS.BOT_ASSIGNMENTS, subject: subj };
    }
    if (/\bcrypto( world)?\b/.test(lower) &&
        /^(what is|what are|what'?s|explain|tell me about|define|how does|how do)\b/.test(lower)) {
      var topic = clean.replace(/\bin crypto( world)?\b/i, " ").trim();
      topic = stripLeading(topic, /^(what is|what are|what'?s|what does|explain|tell me about|define|how does|how do|how is)\b/i);
      topic = stripLeading(topic, /^(the|a|an)\b/i).trim();
      return { cryptoAction: CRYPTO_ACTIONS.EXPLAIN, topic: topic || clean };
    }
    return null;
  }

  function parseCommand(text, source) {
    var clean = text == null ? "" : String(text).trim();
    var cmd = baseCommand(clean, source);
    if (!clean) {
      cmd.errorState = "empty";
      cmd.resultState = "NOT_EXECUTED";
      return finishAudit(cmd);
    }

    var norm = normalize(clean);
    var lower = clean.toLowerCase();

    // Bare vague phrases ("do it", "that one") name no action at all.
    if (BARE_AMBIGUOUS.indexOf(norm) !== -1) {
      cmd.errorState = "ambiguous";
      cmd.resultState = "NEEDS_REVIEW";
      return finishAudit(cmd);
    }

    // A definition question ("what is staking", "how does staking work")
    // with no first-person actor is a question, not an execution
    // request, so the blocking detectors below do not fire on it.
    var isQuestion = QUESTION_RE.test(norm);
    var hasActor = ACTOR_RE.test(norm);
    var questionOnly = isQuestion && !hasActor;

    // A structural encyclopedia list ("show types under lending",
    // "show strategies under curated lending vault") names a Major
    // Activity or a Type, never an execution — even when the name
    // contains a word like "lending" that the transactional detector
    // would otherwise catch. Same principle as the questionOnly guard
    // above: naming a thing is not asking to do it.
    var isStructuralList = /\b(show|list|what)\b[^.]{0,40}\b(types|strategies)\b[^.]{0,30}\bunder\b/.test(norm);

    var candidates = [];

    // Blocking intents always outrank everything else: fail closed.
    if (!questionOnly && !isStructuralList && TRANSACTIONAL_RE.test(lower)) {
      var verb = (lower.match(/\b(buy|buying|sell|selling|trade|trading|swap|swapping|stake|staking|lend|lending|borrow|borrowing|bridge|bridging|claim|claiming|withdraw|withdrawing)\b/) || [null, ""])[1] || "send";
      candidates.push({ intent: INTENTS.APPROVAL_REQUIRED, weight: 100, permission: PERMISSIONS.TRANSACTIONAL, approvalRequired: true, executionCapability: TRANSACTIONAL_UNAVAILABLE, resultState: "UNAVAILABLE", parameters: { action: verb }, requestedAction: verb });
    }
    if (!questionOnly && !isStructuralList && (TRANSACTIONAL_SEND_AMOUNT_RE.test(lower) || TRANSACTIONAL_CASHOUT_RE.test(lower))) {
      var amountVerb = TRANSACTIONAL_CASHOUT_RE.test(lower) ? "cash out" : "send";
      candidates.push({ intent: INTENTS.APPROVAL_REQUIRED, weight: 100, permission: PERMISSIONS.TRANSACTIONAL, approvalRequired: true, executionCapability: TRANSACTIONAL_UNAVAILABLE, resultState: "UNAVAILABLE", parameters: { action: amountVerb }, requestedAction: amountVerb });
    }
    if (!questionOnly && APPROVAL_RE.test(lower) && !GITHUB_ACTIVITY_RE.test(lower)) {
      var act = /\bdeploy/.test(lower) ? "deploy" : (/\bdelegate\b/.test(lower) ? "delegate" : (/\bgithub\b/.test(lower) ? "github" : "approval-required work"));
      candidates.push({ intent: INTENTS.APPROVAL_REQUIRED, weight: 90, permission: PERMISSIONS.APPROVAL_REQUIRED, approvalRequired: true, executionCapability: "UNAVAILABLE — approval-required work is never executed by StarCommand.", resultState: "APPROVAL_REQUIRED", parameters: { action: act }, requestedAction: act });
    }

    if (STATUS_RE.test(lower)) {
      candidates.push({ intent: INTENTS.STATUS, weight: 50, permission: PERMISSIONS.READ_ONLY, approvalRequired: false, executionCapability: "READ_ONLY — local status only; no counts are invented.", resultState: "NOT_EXECUTED", parameters: {}, requestedAction: "status" });
    }

    // Wallet reads (W11 step 9). Weight 60 so a wallet phrase beats
    // the generic STATUS (50) and NAVIGATION (50) candidates it also
    // matches ("show my wallets" is a wallet list, not a screen hop;
    // "show wallet status" is a wallet read, not a Star status check;
    // "compare costs" is a wallet cost read, not a generic compare).
    // Transactional and approval blockers above already outrank this.
    var walletAction = matchWalletAction(lower, clean);
    if (walletAction) {
      candidates.push({ intent: INTENTS.WALLET, weight: 60, permission: PERMISSIONS.READ_ONLY, approvalRequired: false, executionCapability: "READ_ONLY — wallet reads only; execution is always disabled.", resultState: "NOT_EXECUTED", parameters: walletAction, requestedAction: "wallet:" + walletAction.walletAction });
    }

    // Crypto World reads (C8). Weight 70 so a crypto phrase beats the
    // generic STATUS (50), NAVIGATION (50), COMPARE (40), KNOWLEDGE
    // (40), and BOT (30) candidates it also matches ("show types
    // under lending" is a crypto list, not a screen hop; "compare
    // risk" is a crypto risk read, not a generic compare; "which bots
    // are analyzing this" is a crypto assignment read, not a bot
    // status check). Transactional and approval blockers above already
    // outrank this.
    var cryptoAction = matchCryptoAction(lower, clean);
    if (cryptoAction) {
      candidates.push({ intent: INTENTS.CRYPTO, weight: 70, permission: PERMISSIONS.READ_ONLY, approvalRequired: false, executionCapability: "READ_ONLY — Crypto World reads only; execution is always disabled.", resultState: "NOT_EXECUTED", parameters: cryptoAction, requestedAction: "crypto:" + cryptoAction.cryptoAction });
    }

    var navMatch = NAV_RE.exec(norm);
    if (navMatch) {
      var found = findRoute(clean);
      var isOpen = navMatch[1] === "open";
      candidates.push({
        intent: isOpen ? INTENTS.OPEN : INTENTS.NAVIGATION,
        weight: found ? 50 : 40,
        permission: PERMISSIONS.NAVIGATIONAL,
        approvalRequired: false,
        executionCapability: "NAVIGATION — hash routing to a known screen only.",
        resultState: "NOT_EXECUTED",
        errorState: found ? "" : "unknown route",
        parameters: found ? { route: found.route, routeLabel: found.label } : { route: null, routeLabel: null },
        requestedAction: found ? "navigate:" + found.route : "navigate:unknown"
      });
    }

    if (/\bcompare\b|\bversus\b|\bvs\.?\b/.test(lower)) {
      candidates.push({ intent: INTENTS.COMPARE, weight: 40, permission: PERMISSIONS.INFORMATIONAL, approvalRequired: false, executionCapability: "INFORMATIONAL — comparison only; never executes a trade or swap.", resultState: "NOT_EXECUTED", parameters: { query: clean }, requestedAction: "compare" });
    }

    if (/\bprice\b/.test(lower) && /\b(btc|eth|sol|doge|xrp|bitcoin|ethereum|solana|crypto)\b/.test(lower)) {
      candidates.push({ intent: INTENTS.SEARCH, weight: 45, permission: PERMISSIONS.INFORMATIONAL, approvalRequired: false, executionCapability: "SEARCH — GlobalSearch when loaded, otherwise NOT_CONNECTED.", resultState: "NOT_EXECUTED", parameters: { query: clean }, requestedAction: "search:" + clean });
    } else if (SEARCH_RE.test(lower) || GITHUB_ACTIVITY_RE.test(lower)) {
      var query = stripLeading(clean, /^(search for|search|find|look up|lookup)\b/i);
      candidates.push({ intent: INTENTS.SEARCH, weight: 40, permission: PERMISSIONS.INFORMATIONAL, approvalRequired: false, executionCapability: "SEARCH — GlobalSearch when loaded, otherwise NOT_CONNECTED.", resultState: "NOT_EXECUTED", parameters: { query: query || clean }, requestedAction: "search:" + (query || clean) });
    }

    if (EXPLAIN_RE.test(lower)) {
      var topic = stripLeading(clean, /^(what is|what are|what'?s|what does|explain|tell me about|define|how does|how do|how is)\b/i);
      topic = stripLeading(topic, /^(the|a|an)\b/i);
      candidates.push({ intent: INTENTS.KNOWLEDGE, weight: 40, permission: PERMISSIONS.INFORMATIONAL, approvalRequired: false, executionCapability: "KNOWLEDGE — EncyclopediaBridge when loaded, otherwise NOT_CONNECTED.", resultState: "NOT_EXECUTED", parameters: { topic: topic || clean }, requestedAction: "explain:" + (topic || clean) });
    }

    if (/\b(bots?|tribes?)\b/.test(lower)) {
      candidates.push({ intent: INTENTS.BOT, weight: 30, permission: PERMISSIONS.READ_ONLY, approvalRequired: false, executionCapability: "READ_ONLY — bot and tribe status only.", resultState: "NOT_EXECUTED", parameters: {}, requestedAction: "bot status" });
    }
    if (/\b(workers?)\b/.test(lower)) {
      candidates.push({ intent: INTENTS.WORKER, weight: 30, permission: PERMISSIONS.READ_ONLY, approvalRequired: false, executionCapability: "READ_ONLY — worker status only.", resultState: "NOT_EXECUTED", parameters: {}, requestedAction: "worker status" });
    }
    if (/\bsettings\b/.test(lower) || (/\b(change|switch|set|update)\b/.test(lower) && /\b(theme|setting|currency|language|mode)\b/.test(lower))) {
      candidates.push({ intent: INTENTS.SETTINGS, weight: 30, permission: PERMISSIONS.ASSISTED, approvalRequired: false, executionCapability: "ASSISTED — Star can explain a setting; it does not change settings by command.", resultState: "NOT_EXECUTED", parameters: {}, requestedAction: "settings" });
    }
    if (/\b(analytics|spending|earnings|charts?)\b/.test(lower)) {
      candidates.push({ intent: INTENTS.ANALYTICS, weight: 30, permission: PERMISSIONS.READ_ONLY, approvalRequired: false, executionCapability: "READ_ONLY — analytics are read-only.", resultState: "NOT_EXECUTED", parameters: {}, requestedAction: "analytics" });
    }
    if (/^(research|investigate|look into)\b/.test(norm)) {
      candidates.push({ intent: INTENTS.RESEARCH, weight: 30, permission: PERMISSIONS.INFORMATIONAL, approvalRequired: false, executionCapability: "INFORMATIONAL — reading only.", resultState: "NOT_EXECUTED", parameters: { query: clean }, requestedAction: "research:" + clean });
    }
    if (/^(monitor|watch|track)\b/.test(norm)) {
      candidates.push({ intent: INTENTS.MONITOR, weight: 30, permission: PERMISSIONS.READ_ONLY, approvalRequired: false, executionCapability: "READ_ONLY — monitoring is not connected.", resultState: "NOT_EXECUTED", parameters: { query: clean }, requestedAction: "monitor:" + clean });
    }

    if (!candidates.length) {
      cmd.errorState = "unknown command";
      cmd.resultState = "NOT_EXECUTED";
      return finishAudit(cmd);
    }

    var max = 0;
    candidates.forEach(function (c) { if (c.weight > max) max = c.weight; });
    var tops = candidates.filter(function (c) { return c.weight === max; });
    // Two different intents with equal top confidence: do not guess.
    var distinct = [];
    tops.forEach(function (c) { if (distinct.indexOf(c.intent) === -1) distinct.push(c.intent); });
    if (distinct.length > 1) {
      cmd.errorState = "ambiguous";
      cmd.resultState = "NEEDS_REVIEW";
      cmd.parameters = { candidates: distinct };
      return finishAudit(cmd);
    }

    var win = tops[0];
    cmd.intent = win.intent;
    cmd.permission = win.permission;
    cmd.approvalRequired = win.approvalRequired;
    cmd.executionCapability = win.executionCapability;
    cmd.resultState = win.resultState;
    cmd.errorState = win.errorState || "";
    cmd.parameters = win.parameters || {};
    cmd.requestedAction = win.requestedAction || clean;
    // A KNOWLEDGE question phrased as "explain X" keeps the EXPLAIN
    // intent; "what is X" keeps KNOWLEDGE. Both execute the same way.
    if (cmd.intent === INTENTS.KNOWLEDGE && /^(explain|tell me about)\b/.test(lower)) {
      cmd.intent = INTENTS.EXPLAIN;
    }
    return finishAudit(cmd);
  }

  function reasonFor(cmd) {
    if (cmd.permission === PERMISSIONS.TRANSACTIONAL) {
      return "Financial execution words were found; no transactional capability exists in this cockpit, so the request needs owner approval and is not executed.";
    }
    if (cmd.intent === INTENTS.APPROVAL_REQUIRED) {
      return "This names GitHub, deployment, code changes, or delegating work, which always needs owner approval and is never executed by StarCommand.";
    }
    if (cmd.resultState === "NEEDS_REVIEW") {
      return "The request is ambiguous; StarCommand asks for clarification instead of guessing.";
    }
    if (cmd.intent === INTENTS.NAVIGATION || cmd.intent === INTENTS.OPEN) {
      return cmd.parameters && cmd.parameters.route ? "Navigation to a known screen." : "A navigation phrase with no known screen.";
    }
    if (cmd.intent === INTENTS.SEARCH) return "A search request; informational only.";
    if (cmd.intent === INTENTS.KNOWLEDGE || cmd.intent === INTENTS.EXPLAIN) return "An explanation request; informational only.";
    if (cmd.intent === INTENTS.STATUS) return "A status request; read-only.";
    if (cmd.intent === INTENTS.WALLET) return "A wallet read request; read-only, execution always disabled, and nothing connected is reported as NOT_CONNECTED, never invented.";
    if (cmd.intent === INTENTS.CRYPTO) return "A Crypto World read request; read-only, execution always disabled, and nothing not on record is invented — an unknown activity, type, or opportunity is reported as NO_SUCH_*, never fabricated.";
    if (cmd.intent === INTENTS.COMPARE) return "A comparison request; informational only, never a trade.";
    if (cmd.errorState === "empty") return "No command text was given.";
    if (cmd.intent === INTENTS.UNAVAILABLE) return "No command pattern matched; the request is not executed.";
    return "Classified as " + cmd.intent + "; read-only or assisted, never executed without a real capability.";
  }

  // Register this sibling's shared names on the namespace.
  SC.baseCommand = baseCommand;
  SC.hasTransactionalCapability = hasTransactionalCapability;
  SC.newId = newId;
  SC.parseCommand = parseCommand;
  SC.reasonFor = reasonFor;
})(window);
