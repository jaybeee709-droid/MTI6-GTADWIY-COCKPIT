/* MTI6-GTADWIY-COCKPIT — Angel Security: shared helpers and alert-class resolution
 * Part of the js/angel-security.js split. Classic script, no import/export:
 * loaded before js/angel-security.js in sw.js APP_SHELL order. Registers its
 * functions on the shared window.__MTI6AngelSecurity namespace (AN); the
 * barrel assembles the public surface (global.AngelSecurity (object literal)). Move-only split —
 * no behavior change. See js/angel-security.js for the file header.
 */

(function (global) {
  "use strict";
  var AN = global.__MTI6AngelSecurity = global.__MTI6AngelSecurity || {};

  // Shared names defined by earlier siblings (aliases; the
  // definitions live on the shared namespace).
  var ALERT_CLASSES = AN.ALERT_CLASSES;
  var ALERT_TRANSITIONS = AN.ALERT_TRANSITIONS;
  var DOMAINS = AN.DOMAINS;
  var FALLBACK_TRUTH_STATES = AN.FALLBACK_TRUTH_STATES;
  var NON_TRANSACTIONAL = AN.NON_TRANSACTIONAL;
  var SECRET_PATTERN = AN.SECRET_PATTERN;

  function nowIso() {
    return new Date().toISOString();
  }

  function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
  }

  function isStringArray(value) {
    if (!Array.isArray(value)) return false;
    for (var i = 0; i < value.length; i++) {
      if (typeof value[i] !== "string") return false;
    }
    return true;
  }

  function truthStates() {
    if (global.Truth && Array.isArray(global.Truth.TRUTH_STATES) &&
      global.Truth.TRUTH_STATES.length) {
      return global.Truth.TRUTH_STATES.slice();
    }
    return FALLBACK_TRUTH_STATES.slice();
  }

  function isKnownDomain(id) {
    for (var i = 0; i < DOMAINS.length; i++) {
      if (DOMAINS[i].id === id) return true;
    }
    return false;
  }

  function findSecretField(fields) {
    for (var i = 0; i < fields.length; i++) {
      if (typeof fields[i][1] === "string" && SECRET_PATTERN.test(fields[i][1])) {
        return fields[i][0];
      }
    }
    return null;
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // ---- Domains ----------------------------------------------------------

  function listDomains() {
    return clone(DOMAINS);
  }

  function getDomain(id) {
    if (typeof id !== "string") return null;
    for (var i = 0; i < DOMAINS.length; i++) {
      if (DOMAINS[i].id === id) return clone(DOMAINS[i]);
    }
    return null;
  }

  // ---- Alert classes ----------------------------------------------------

  function listAlertClasses() {
    return clone(ALERT_CLASSES);
  }

  function getAlertClass(id) {
    if (typeof id !== "string") return null;
    for (var i = 0; i < ALERT_CLASSES.length; i++) {
      if (ALERT_CLASSES[i].id === id) return clone(ALERT_CLASSES[i]);
    }
    return null;
  }

  function isKnownAlertClass(id) {
    return getAlertClass(id) !== null;
  }

  // Alias resolution: an alias entry (aliasOf) resolves to its
  // canonical registry entry so one concept never becomes two
  // classes. Returns the canonical entry, or null when the id is
  // unknown (or an alias cycle is detected — fail closed).

  function resolveAlertClass(id) {
    var entry = getAlertClass(id);
    if (!entry) return null;
    var seen = {};
    while (entry && entry.aliasOf) {
      if (seen[entry.id]) return null;
      seen[entry.id] = true;
      entry = getAlertClass(entry.aliasOf);
    }
    return entry;
  }

  function canonicalAlertClassId(id) {
    var entry = resolveAlertClass(id);
    return entry ? entry.id : null;
  }

  // Best-effort classification of evidence text into an alert class.
  // Returns the class id, or "UNKNOWN_CLASS" when nothing matches.
  // It never invents a class: an unmatched signal is honestly
  // UNKNOWN_CLASS with a note, and the alert still starts DETECTED.

  var EVIDENCE_CLASS_PATTERNS = [
    // Wallet / crypto hook patterns (Angel Crypto + Wallet Security
    // Hooks unit). These come FIRST because they are more specific
    // than the generic patterns below: "mandate exceeded" must reach
    // MANDATE_EXCEEDED, not AUTHORITY_ESCALATION; "wallet
    // disconnected" must reach WALLET_DISCONNECTED, not the generic
    // WALLET_ANOMALY; "stale balance" must reach BALANCE_DATA_STALE,
    // not STALE_DATA; "abnormal bot behavior" is the alias name for
    // BOT_BEHAVIOR_ANOMALY and classifies straight to the canonical
    // class.
    { re: /mandate exceeded|exceeded (its|the) mandate/, alertClass: "MANDATE_EXCEEDED" },
    { re: /signature request outside policy|signature outside policy|signing outside policy/, alertClass: "SIGNATURE_REQUEST_OUTSIDE_POLICY" },
    { re: /suspicious permission/, alertClass: "SUSPICIOUS_PERMISSION_REQUEST" },
    { re: /wallet disconnected|disconnected wallet/, alertClass: "WALLET_DISCONNECTED" },
    { re: /unexpected account change|account (changed|switched)/, alertClass: "UNEXPECTED_ACCOUNT_CHANGE" },
    { re: /unexpected network change|network (changed|switched)/, alertClass: "UNEXPECTED_NETWORK_CHANGE" },
    { re: /unknown wallet/, alertClass: "UNKNOWN_WALLET" },
    { re: /unknown address|unrecognised address|unrecognized address/, alertClass: "UNKNOWN_ADDRESS" },
    { re: /unknown asset|unrecognised asset|unrecognized asset/, alertClass: "UNKNOWN_ASSET" },
    { re: /balance (data )?stale|stale balance/, alertClass: "BALANCE_DATA_STALE" },
    { re: /provider conflict|conflicting providers?/, alertClass: "PROVIDER_CONFLICT" },
    { re: /security hold/, alertClass: "SECURITY_HOLD" },
    { re: /abnormal bot behavio[u]?r/, alertClass: "BOT_BEHAVIOR_ANOMALY" },
    { re: /privilege|escalat|assume owner|become owner|owner authority/, alertClass: "AUTHORITY_ESCALATION" },
    { re: /permission (violation|bypass)|bypass (permission|authori[sz]ation)|unauthori[sz]ed (access|permission|grant)/, alertClass: "PERMISSION_VIOLATION" },
    { re: /oracle/, alertClass: "ORACLE_INCIDENT" },
    { re: /price conflict|conflicting price|price (mismatch|disagree)/, alertClass: "PRICE_CONFLICT" },
    { re: /depeg|lost (its|the) peg/, alertClass: "DEPEG" },
    { re: /liquidity (collapse|drain)/, alertClass: "LIQUIDITY_COLLAPSE" },
    { re: /bridge/, alertClass: "BRIDGE_INCIDENT" },
    { re: /contract (incident|exploit|hack|breach)/, alertClass: "CONTRACT_INCIDENT" },
    { re: /unknown contract|unrecognised contract|unrecognized contract/, alertClass: "UNKNOWN_CONTRACT" },
    { re: /wallet|drainer|unexpected approval/, alertClass: "WALLET_ANOMALY" },
    { re: /loss (threshold|exceed|limit)/, alertClass: "LOSS_THRESHOLD" },
    { re: /cost (overrun|exceed|limit)/, alertClass: "COST_OVERRUN" },
    { re: /rate limit|rate.?limit|429/, alertClass: "RATE_LIMIT" },
    { re: /rpc/, alertClass: "RPC_FAILURE" },
    { re: /network halt|chain halt|halted/, alertClass: "NETWORK_HALTED" },
    { re: /network degrad|degraded network/, alertClass: "NETWORK_DEGRADED" },
    { re: /provider down|provider outage|provider (is )?down/, alertClass: "PROVIDER_DOWN" },
    { re: /stale/, alertClass: "STALE_DATA" },
    { re: /auth (fail|error)|authentication fail|sign-in fail|credential/, alertClass: "AUTH_FAILURE" },
    { re: /model (fail|error)|suspicious model/, alertClass: "MODEL_FAILURE" },
    { re: /unapproved tool|unknown tool|tool (fail|error|request)/, alertClass: "TOOL_FAILURE" },
    { re: /bot (behavio[u]?r|anomaly)|anomalous bot/, alertClass: "BOT_BEHAVIOR_ANOMALY" },
    { re: /repeated fail|same failure/, alertClass: "REPEATED_FAILURE" },
    { re: /dependenc\w* fail/, alertClass: "DEPENDENCY_FAILURE" },
    { re: /audit fail/, alertClass: "AUDIT_FAILURE" }
  ];

  function resolveAlertClassFromEvidence(evidence) {
    if (!Array.isArray(evidence)) return "UNKNOWN_CLASS";
    var text = evidence.map(function (e) {
      return ((e && e.kind) || "") + " " + ((e && e.reference) || "");
    }).join(" ").toLowerCase();
    for (var i = 0; i < EVIDENCE_CLASS_PATTERNS.length; i++) {
      if (EVIDENCE_CLASS_PATTERNS[i].re.test(text)) {
        return EVIDENCE_CLASS_PATTERNS[i].alertClass;
      }
    }
    return "UNKNOWN_CLASS";
  }

  // ---- Lifecycle --------------------------------------------------------

  function canTransitionAlert(from, to) {
    if (typeof from !== "string" || typeof to !== "string") return false;
    var allowed = ALERT_TRANSITIONS[from];
    if (!allowed) return false;
    return allowed.indexOf(to) !== -1;
  }

  // Threat knowledge NEVER becomes transactional, and neither does
  // anything unverified, unknown, stale, unavailable, not connected,
  // or disabled. Delegates to Truth when loaded; the fallback applies
  // the same rule. This function alone never authorises execution.

  function canBeTransactional(kindOrState) {
    if (global.Truth && typeof global.Truth.canBeTransactional === "function") {
      return global.Truth.canBeTransactional(kindOrState);
    }
    if (kindOrState === undefined || kindOrState === null) return false;
    if (NON_TRANSACTIONAL.indexOf(String(kindOrState)) !== -1) return false;
    return String(kindOrState) === "VERIFIED" || String(kindOrState) === "LIVE";
  }

  // ---- Validation (returns error arrays, never throws) ------------------

  // Register this sibling's shared names on the namespace.
  AN.canBeTransactional = canBeTransactional;
  AN.canTransitionAlert = canTransitionAlert;
  AN.canonicalAlertClassId = canonicalAlertClassId;
  AN.clone = clone;
  AN.findSecretField = findSecretField;
  AN.getAlertClass = getAlertClass;
  AN.getDomain = getDomain;
  AN.isKnownAlertClass = isKnownAlertClass;
  AN.isKnownDomain = isKnownDomain;
  AN.isNonEmptyString = isNonEmptyString;
  AN.isStringArray = isStringArray;
  AN.listAlertClasses = listAlertClasses;
  AN.listDomains = listDomains;
  AN.nowIso = nowIso;
  AN.resolveAlertClass = resolveAlertClass;
  AN.resolveAlertClassFromEvidence = resolveAlertClassFromEvidence;
  AN.truthStates = truthStates;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
