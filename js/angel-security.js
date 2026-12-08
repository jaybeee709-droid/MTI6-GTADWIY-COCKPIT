/* MTI6-GTADWIY-COCKPIT — Angel Security runtime foundation (continuous development campaign)
 *
 * Angel Security is built INTO the existing STAR / BotOps foundation.
 * It is a structural model ONLY. No DOM, no network, no secrets, no
 * live detectors, no live alerts.
 *
 * Truth rules enforced here (do not weaken them):
 * - The Angel workforce is SEPARATE from the Twelve Tribes and
 *   dynamically scalable: there is no fixed population. The angel list
 *   starts EMPTY; an angel exists only when explicitly created with
 *   provenance (createdBy + reason). No angel is ever invented.
 * - Four starting security DOMAINS are a registry (domains, NOT a
 *   four-Angel population limit): one angel may cover one or more
 *   domains, and any number of angels may cover the same domain.
 * - NEVER display fabricated live alerts. listAlerts() on a fresh
 *   module returns []. An alert is created only with full provenance
 *   (source + detectedAt + at least one evidence entry) and always
 *   starts at DETECTED — never CONFIRMED or later. The summary
 *   function reports counts by state and never presents unverified
 *   alerts as confirmed: an alert counts as confirmed only once it
 *   has walked the lifecycle to CONFIRMED (or beyond) through a
 *   recorded transition.
 * - Threat knowledge is descriptive only. It NEVER becomes
 *   transactional: reuse the Truth rule (Truth.canBeTransactional
 *   when Truth is loaded) — THREAT / DEFENSE and anything
 *   unverified, unknown, stale, unavailable, not connected, or
 *   disabled can never authorise execution. INFORMATIONAL never
 *   implies TRANSACTIONAL.
 * - Alert lifecycle is a strict state machine. There is NO dismissed
 *   state and NO shortcut: the only transitions are the allowlist
 *   below (straight lifecycle plus VERIFYING -> DETECTED when more
 *   evidence is needed). Any other transition is invalid and throws.
 * - Secret-looking content is never stored in an angel or alert
 *   record (same pattern as BotOpsModel).
 *
 * Depends on js/truth.js and js/bot-ops-model.js at load order only
 * in the sense that this module REUSES their vocabulary when they are
 * present; it degrades gracefully when they are absent (closed
 * fallback lists, same values). Load order for the page:
 *   js/truth.js -> js/bot-ops-model.js -> js/angel-security.js
 *
 *   AngelSecurity.DOMAINS / ALERT_STATES / SEVERITIES
 *   AngelSecurity.listDomains() / getDomain(id)
 *   AngelSecurity.createAngel(input) / listAngels() / getAngel(id)
 *   AngelSecurity.createAlert(input) / listAlerts(filter) / getAlert(id)
 *   AngelSecurity.canTransitionAlert(from, to)
 *   AngelSecurity.transitionAlert(id, to, by, note)
 *   AngelSecurity.assignAlert(alertId, angelId, by, note)
 *   AngelSecurity.escalateSeverity(alertId, toSeverity, reason, by)
 *   AngelSecurity.resolveAlertClass(id) (alias -> canonical class)
 *   AngelSecurity.enterSecurityHold(input) / resolveSecurityHold(holdId, input)
 *   AngelSecurity.listSecurityHolds(filter) / getSecurityHold(holdId)
 *   AngelSecurity.summary()
 *   AngelSecurity.canBeTransactional(kindOrState)
 *
 * EXTENSION (continuous development campaign, Angel Crypto + Wallet
 * Security Hooks unit): the registry grows from 25 to 37 canonical
 * classes plus 1 alias (ABNORMAL_BOT_BEHAVIOR -> BOT_BEHAVIOR_ANOMALY);
 * reportSignal classifies wallet/crypto evidence; SECURITY_HOLD is a
 * record-only hold — it blocks nothing itself, the owning module
 * enforces the block by consulting the hold list.
 *
 * EXTENSION (continuous development campaign, Angel Security
 * Extension): alert-class registry (25 classes), severity alignment
 * to the spec set INFORMATIONAL / CAUTION / HIGH / CRITICAL /
 * UNKNOWN, STAR-watching (reportSignal / watchStarAction), and
 * authorized remediation records. Remediation functions return
 * RECORDS of a decision only — they never perform the underlying
 * system change, and they never perform financial transactions.
 * watchStarAction evaluates STAR actions with the SAME suspicion
 * rules as any other actor: the actor being STAR never clears a
 * finding.
 
 *
 * Split barrel: the implementation now lives in focused sibling
 * classic scripts (js/angel-security-*.js) registered on the shared
 * window.__MTI6AngelSecurity namespace; this file keeps the public entry point(s)
 * and the public object. Move-only split — no behavior change.
 * Sibling load order is set in sw.js APP_SHELL (siblings before barrel).
 */
(function (global) {
  "use strict";
  var AN = global.__MTI6AngelSecurity = global.__MTI6AngelSecurity || {};

  // Shared names defined by the sibling scripts (aliases).
  var ALERT_CLASSES = AN.ALERT_CLASSES;
  var ALERT_STATES = AN.ALERT_STATES;
  var ANGEL_STATES = AN.ANGEL_STATES;
  var DOMAINS = AN.DOMAINS;
  var MAX_ALERTS = AN.MAX_ALERTS;
  var MAX_ANGELS = AN.MAX_ANGELS;
  var MAX_HOLDS = AN.MAX_HOLDS;
  var MAX_REMEDIATIONS = AN.MAX_REMEDIATIONS;
  var SEVERITIES = AN.SEVERITIES;
  var STORE_KEY = AN.STORE_KEY;
  var assignAlert = AN.assignAlert;
  var canBeTransactional = AN.canBeTransactional;
  var canTransitionAlert = AN.canTransitionAlert;
  var createAlert = AN.createAlert;
  var createAngel = AN.createAngel;
  var disableProvider = AN.disableProvider;
  var enterSecurityHold = AN.enterSecurityHold;
  var escalateSeverity = AN.escalateSeverity;
  var getAlert = AN.getAlert;
  var getAlertClass = AN.getAlertClass;
  var getAngel = AN.getAngel;
  var getDomain = AN.getDomain;
  var getSecurityHold = AN.getSecurityHold;
  var listAlertClasses = AN.listAlertClasses;
  var listAlerts = AN.listAlerts;
  var listAngels = AN.listAngels;
  var listDomains = AN.listDomains;
  var listRemediations = AN.listRemediations;
  var listSecurityHolds = AN.listSecurityHolds;
  var markStale = AN.markStale;
  var notifyStar = AN.notifyStar;
  var pauseCapability = AN.pauseCapability;
  var quarantineData = AN.quarantineData;
  var recordMitigation = AN.recordMitigation;
  var recordResolution = AN.recordResolution;
  var reportSignal = AN.reportSignal;
  var resolveAlertClass = AN.resolveAlertClass;
  var resolveSecurityHold = AN.resolveSecurityHold;
  var summary = AN.summary;
  var transitionAlert = AN.transitionAlert;
  var validateAlert = AN.validateAlert;
  var validateAngel = AN.validateAngel;
  var watchStarAction = AN.watchStarAction;

  if (typeof listDomains !== "function") return;

  global.AngelSecurity = {
    DOMAINS: listDomains(),
    DOMAIN_IDS: DOMAINS.map(function (d) { return d.id; }),
    ALERT_STATES: ALERT_STATES.slice(),
    ALERT_CLASSES: listAlertClasses(),
    ALERT_CLASS_IDS: ALERT_CLASSES.map(function (c) { return c.id; }),
    SEVERITIES: SEVERITIES.slice(),
    ANGEL_STATES: ANGEL_STATES.slice(),
    STORE_KEY: STORE_KEY,
    MAX_ALERTS: MAX_ALERTS,
    MAX_ANGELS: MAX_ANGELS,
    MAX_REMEDIATIONS: MAX_REMEDIATIONS,
    MAX_HOLDS: MAX_HOLDS,
    listDomains: listDomains,
    getDomain: getDomain,
    listAlertClasses: listAlertClasses,
    getAlertClass: getAlertClass,
    resolveAlertClass: resolveAlertClass,
    createAngel: createAngel,
    validateAngel: validateAngel,
    listAngels: listAngels,
    getAngel: getAngel,
    createAlert: createAlert,
    validateAlert: validateAlert,
    listAlerts: listAlerts,
    getAlert: getAlert,
    canTransitionAlert: canTransitionAlert,
    transitionAlert: transitionAlert,
    assignAlert: assignAlert,
    escalateSeverity: escalateSeverity,
    recordMitigation: recordMitigation,
    recordResolution: recordResolution,
    notifyStar: notifyStar,
    reportSignal: reportSignal,
    watchStarAction: watchStarAction,
    pauseCapability: pauseCapability,
    quarantineData: quarantineData,
    disableProvider: disableProvider,
    markStale: markStale,
    listRemediations: listRemediations,
    enterSecurityHold: enterSecurityHold,
    resolveSecurityHold: resolveSecurityHold,
    listSecurityHolds: listSecurityHolds,
    getSecurityHold: getSecurityHold,
    summary: summary,
    canBeTransactional: canBeTransactional
  };

})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
