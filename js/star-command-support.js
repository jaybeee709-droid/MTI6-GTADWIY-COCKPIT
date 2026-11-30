/* MTI6-GTADWIY-COCKPIT — Star command: audit log, status text, knowledge-bridge helpers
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
  var AUDIT_KEY = SC.AUDIT_KEY;
  var AUDIT_MAX = SC.AUDIT_MAX;

  function readAudit() {
    try {
      if (!global.localStorage) return [];
      var raw = global.localStorage.getItem(AUDIT_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function appendAudit(record) {
    try {
      if (!global.localStorage) return false;
      var log = readAudit();
      log.unshift(record);
      if (log.length > AUDIT_MAX) log.length = AUDIT_MAX;
      global.localStorage.setItem(AUDIT_KEY, JSON.stringify(log));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getAuditLog() {
    return readAudit().slice();
  }

  function clearAuditLog() {
    try {
      if (global.localStorage) global.localStorage.removeItem(AUDIT_KEY);
    } catch (e) {
      /* audit clear failure is not an execution failure */
    }
    return true;
  }

  // ---- Truthful status: only real, synchronously readable state ----

  function getStatusText() {
    var parts = [];
    parts.push("Star status (local only — StarCommand has no live AI backend of its own):");
    if (global.StarBackend && typeof global.StarBackend.isDemo === "function") {
      try {
        parts.push(global.StarBackend.isDemo()
          ? "Star backend: demo mode — no AI backend is connected."
          : "Star backend: connected (live backend).");
      } catch (e) {
        parts.push("Star backend state: UNKNOWN.");
      }
    } else {
      parts.push("Star backend state: UNKNOWN — StarBackend is not loaded.");
    }
    if (global.Tribes && typeof global.Tribes.getWorkersActive === "function") {
      try {
        var w = global.Tribes.getWorkersActive();
        parts.push("Workers active: " + (w && typeof w.count === "number" ? w.count : "UNKNOWN") +
          " — " + (w && w.state ? w.state : "UNKNOWN") + ".");
      } catch (e) {
        parts.push("Workers: UNKNOWN.");
      }
    } else {
      parts.push("Workers active: UNKNOWN — NOT_CONNECTED (no worker system is loaded, so no count is claimed).");
    }
    parts.push("Crypto World counts: UNKNOWN — counts are not available synchronously from StarCommand, and no number is guessed here.");
    parts.push("Nothing was changed by this status check.");
    return parts.join(" ");
  }

  // The encyclopedia bridge answers with a string, or with an object
  // carrying a .text string (async: a Promise of either). Anything
  // else is "no answer" — never a fabricated one.

  function bridgeText(answer) {
    if (typeof answer === "string" && answer.trim()) return answer;
    if (answer && typeof answer.text === "string" && answer.text.trim()) return answer.text;
    return null;
  }

  // Saved-knowledge fallback for a KNOWLEDGE/EXPLAIN question the
  // encyclopedia bridge could not match. The bridge answers structural
  // questions from canonical records; saved bot knowledge answers
  // everything else the user saved. A bridge "no match" must not
  // swallow a saved answer that exists — the old Star flow answered
  // from saved knowledge first, and this preserves that.

  function scoutAnswer(cmd) {
    if (global.KnowledgeScout && typeof global.KnowledgeScout.answer === "function") {
      try {
        var known = global.KnowledgeScout.answer(cmd.text);
        if (typeof known === "string" && known.trim()) return known;
      } catch (e) {}
    }
    return null;
  }

  function result(cmd, executed, resultState, message, errorState) {
    var r = {
      executed: !!executed,
      resultState: resultState,
      message: message,
      text: message,
      intent: cmd.intent,
      permission: cmd.permission,
      commandId: cmd.id
    };
    if (errorState) r.errorState = errorState;
    if (cmd.parameters && cmd.parameters.route) r.route = cmd.parameters.route;
    return r;
  }

  // Register this sibling's shared names on the namespace.
  SC.appendAudit = appendAudit;
  SC.bridgeText = bridgeText;
  SC.clearAuditLog = clearAuditLog;
  SC.getAuditLog = getAuditLog;
  SC.getStatusText = getStatusText;
  SC.result = result;
  SC.scoutAnswer = scoutAnswer;
})(window);
