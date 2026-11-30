/* MTI6-GTADWIY-COCKPIT — Angel Security: alert lifecycle, assignment, escalation, signals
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
  var ALERT_STATES = AN.ALERT_STATES;
  var SEVERITIES = AN.SEVERITIES;
  var SEVERITY_RANK = AN.SEVERITY_RANK;
  var canTransitionAlert = AN.canTransitionAlert;
  var canonicalAlertClassId = AN.canonicalAlertClassId;
  var clone = AN.clone;
  var createAlert = AN.createAlert;
  var getAlert = AN.getAlert;
  var getAlertClass = AN.getAlertClass;
  var getAngel = AN.getAngel;
  var isKnownAlertClass = AN.isKnownAlertClass;
  var isNonEmptyString = AN.isNonEmptyString;
  var loadAll = AN.loadAll;
  var nowIso = AN.nowIso;
  var persistAll = AN.persistAll;
  var resolveAlertClassFromEvidence = AN.resolveAlertClassFromEvidence;
  var saveAlert = AN.saveAlert;
  var validateAlert = AN.validateAlert;
  var validateEvidence = AN.validateEvidence;

  function transitionAlert(id, to, by, note) {
    if (typeof id !== "string") {
      throw new Error("transitionAlert requires an alert id.");
    }
    if (ALERT_STATES.indexOf(to) === -1) {
      throw new Error("Unknown alert state: " + to + ".");
    }
    if (!isNonEmptyString(by)) {
      throw new Error("transitionAlert requires an actor (by).");
    }
    var alert = getAlert(id);
    if (!alert) {
      throw new Error("No alert with id " + id + ".");
    }
    if (!canTransitionAlert(alert.state, to)) {
      throw new Error("Illegal alert transition: " + alert.state + " -> " + to + " is not allowed.");
    }
    var updated = clone(alert);
    updated.history.push({
      from: alert.state,
      to: to,
      at: nowIso(),
      by: by.trim(),
      note: typeof note === "string" ? note : ""
    });
    updated.state = to;
    updated.updatedAt = nowIso();
    updated.lastUpdated = updated.updatedAt;
    return saveAlert(updated);
  }

  // Assignment only when the angel's domains include the alert's
  // domain. Records the assignment on both records and appends a
  // history entry to the alert (state unchanged).

  function assignAlert(alertId, angelId, by, note) {
    if (typeof alertId !== "string" || typeof angelId !== "string") {
      throw new Error("assignAlert requires an alert id and an angel id.");
    }
    var alert = getAlert(alertId);
    if (!alert) {
      throw new Error("No alert with id " + alertId + ".");
    }
    var angel = getAngel(angelId);
    if (!angel) {
      throw new Error("No angel with id " + angelId + ".");
    }
    if (angel.state !== "ACTIVE") {
      throw new Error("Angel " + angelId + " is not ACTIVE and cannot take an assignment.");
    }
    if (angel.domains.indexOf(alert.domain) === -1) {
      throw new Error("Angel " + angelId + " does not cover domain " + alert.domain + " and cannot be assigned alert " + alertId + ".");
    }
    var all = loadAll();
    for (var i = 0; i < all.angels.length; i++) {
      if (all.angels[i] && all.angels[i].id === angelId) {
        if (all.angels[i].assignedAlertIds.indexOf(alertId) === -1) {
          all.angels[i].assignedAlertIds.push(alertId);
        }
        break;
      }
    }
    var updated = clone(alert);
    updated.assignedAngelId = angelId;
    updated.assignedWorkerId = angelId;
    updated.history.push({
      from: alert.state,
      to: alert.state,
      at: nowIso(),
      by: isNonEmptyString(by) ? by.trim() : "system",
      note: "Assigned to angel " + angelId + (typeof note === "string" && note ? ": " + note : ".")
    });
    updated.updatedAt = nowIso();
    updated.lastUpdated = updated.updatedAt;
    var errors = validateAlert(updated);
    if (errors.length) {
      throw new Error("Invalid alert: " + errors.join(" "));
    }
    for (var j = 0; j < all.alerts.length; j++) {
      if (all.alerts[j] && all.alerts[j].id === alertId) {
        all.alerts[j] = updated;
        break;
      }
    }
    persistAll(all);
    return clone(updated);
  }

  // Raises severity only, with a recorded reason. Same-or-lower
  // severity is rejected. The change is recorded as a history entry
  // on the alert (state unchanged) so the reason is never lost.

  function escalateSeverity(alertId, toSeverity, reason, by) {
    if (typeof alertId !== "string") {
      throw new Error("escalateSeverity requires an alert id.");
    }
    if (SEVERITIES.indexOf(toSeverity) === -1) {
      throw new Error("Unknown severity: " + toSeverity + ".");
    }
    if (!isNonEmptyString(reason)) {
      throw new Error("escalateSeverity requires a recorded reason.");
    }
    var alert = getAlert(alertId);
    if (!alert) {
      throw new Error("No alert with id " + alertId + ".");
    }
    var fromRank = SEVERITY_RANK[alert.severity];
    var toRank = SEVERITY_RANK[toSeverity];
    if (toRank === undefined) {
      throw new Error("Cannot escalate to UNKNOWN severity.");
    }
    if (fromRank !== undefined && toRank <= fromRank) {
      throw new Error("escalateSeverity only raises severity: " + alert.severity + " -> " + toSeverity + " is not an escalation.");
    }
    var updated = clone(alert);
    updated.history.push({
      from: alert.state,
      to: alert.state,
      at: nowIso(),
      by: isNonEmptyString(by) ? by.trim() : "system",
      note: "Severity escalated " + alert.severity + " -> " + toSeverity + ". Reason: " + reason.trim()
    });
    updated.severity = toSeverity;
    updated.updatedAt = nowIso();
    updated.lastUpdated = updated.updatedAt;
    return saveAlert(updated);
  }

  // ---- Mitigation, resolution, STAR notification ------------------------

  // Records mitigation work on an alert. Appends a history entry and
  // updates lastUpdated. State is unchanged: mitigation is recorded
  // work, not a lifecycle transition.

  function recordMitigation(alertId, text, by) {
    if (typeof alertId !== "string") {
      throw new Error("recordMitigation requires an alert id.");
    }
    if (!isNonEmptyString(text)) {
      throw new Error("recordMitigation requires mitigation text.");
    }
    if (!isNonEmptyString(by)) {
      throw new Error("recordMitigation requires an actor (by).");
    }
    var alert = getAlert(alertId);
    if (!alert) {
      throw new Error("No alert with id " + alertId + ".");
    }
    var updated = clone(alert);
    var stamp = nowIso();
    updated.mitigation = { text: text.trim(), by: by.trim(), at: stamp };
    updated.history.push({
      from: alert.state,
      to: alert.state,
      at: stamp,
      by: by.trim(),
      note: "Mitigation recorded: " + text.trim()
    });
    updated.updatedAt = stamp;
    updated.lastUpdated = stamp;
    return saveAlert(updated);
  }

  function recordResolution(alertId, text, by) {
    if (typeof alertId !== "string") {
      throw new Error("recordResolution requires an alert id.");
    }
    if (!isNonEmptyString(text)) {
      throw new Error("recordResolution requires resolution text.");
    }
    if (!isNonEmptyString(by)) {
      throw new Error("recordResolution requires an actor (by).");
    }
    var alert = getAlert(alertId);
    if (!alert) {
      throw new Error("No alert with id " + alertId + ".");
    }
    var updated = clone(alert);
    var stamp = nowIso();
    updated.resolution = { text: text.trim(), by: by.trim(), at: stamp };
    updated.history.push({
      from: alert.state,
      to: alert.state,
      at: stamp,
      by: by.trim(),
      note: "Resolution recorded: " + text.trim()
    });
    updated.updatedAt = stamp;
    updated.lastUpdated = stamp;
    return saveAlert(updated);
  }

  // Records that STAR was notified about an alert. This is a RECORD
  // ({notifiedAt, summary}) only: this module never sends a live
  // notification. The summary says what STAR was told, not that a
  // delivery was confirmed.

  function notifyStar(alertId, summary, by) {
    if (typeof alertId !== "string") {
      throw new Error("notifyStar requires an alert id.");
    }
    if (!isNonEmptyString(summary)) {
      throw new Error("notifyStar requires a summary of what STAR was told.");
    }
    if (!isNonEmptyString(by)) {
      throw new Error("notifyStar requires an actor (by).");
    }
    var alert = getAlert(alertId);
    if (!alert) {
      throw new Error("No alert with id " + alertId + ".");
    }
    var updated = clone(alert);
    var stamp = nowIso();
    updated.starNotification = { notifiedAt: stamp, summary: summary.trim() };
    updated.history.push({
      from: alert.state,
      to: alert.state,
      at: stamp,
      by: by.trim(),
      note: "STAR notification recorded: " + summary.trim()
    });
    updated.updatedAt = stamp;
    updated.lastUpdated = stamp;
    return saveAlert(updated);
  }

  // ---- STAR-watching (reportSignal / watchStarAction) -------------------

  // Implements the spec flow as RECORDS, never as live actions:
  //   SIGNAL -> ANGEL WORKER -> VERIFY EVIDENCE -> CLASSIFY ->
  //   SEVERITY -> SECURITY DOMAIN -> STAR -> DANIEL NOTIFICATION
  // It creates an alert in DETECTED with the classification fields
  // set from the signal and a flowTrail array recording each step
  // taken. No visible alert is created without actual evidence:
  // evidence with at least one entry is required, exactly as for
  // createAlert. The STAR and DANIEL NOTIFICATION steps are records
  // that the routing was recorded — no live notification is sent.

  function reportSignal(signal) {
    var data = signal && typeof signal === "object" ? signal : {};
    if (!isNonEmptyString(data.source)) {
      throw new Error("reportSignal requires a source (provenance).");
    }
    if (!isNonEmptyString(data.affectedSystem)) {
      throw new Error("reportSignal requires an affectedSystem.");
    }
    var evidenceErrors = validateEvidence(data.evidence);
    if (evidenceErrors.length) {
      throw new Error("Invalid signal: " + evidenceErrors.join(" "));
    }
    var alertClass;
    var classNote;
    if (data.alertClass !== undefined && data.alertClass !== null) {
      if (!isKnownAlertClass(data.alertClass)) {
        throw new Error("Unknown alertClass: " + data.alertClass + ".");
      }
      // An alias name resolves to its canonical class and the
      // canonical id is what gets stored on the alert.
      alertClass = canonicalAlertClassId(data.alertClass);
      classNote = alertClass !== data.alertClass
        ? "alertClass given in the signal as alias " + data.alertClass + "; stored as canonical " + alertClass + "."
        : "alertClass given in the signal.";
    } else {
      alertClass = resolveAlertClassFromEvidence(data.evidence);
      classNote = alertClass === "UNKNOWN_CLASS"
        ? "alertClass could not be resolved from the evidence; recorded as UNKNOWN_CLASS."
        : "alertClass resolved from the evidence.";
    }
    var classEntry = getAlertClass(alertClass);
    var domain = classEntry ? classEntry.defaultDomain : "SYSTEM_PROVIDER_INFRASTRUCTURE";
    var domainNote = classEntry
      ? "domain taken from the alert-class default."
      : "domain defaulted to SYSTEM_PROVIDER_INFRASTRUCTURE because the class could not be resolved; reclassification required.";
    var severity = data.severity !== undefined ? data.severity :
      (classEntry ? classEntry.defaultSeverity : "UNKNOWN");
    if (SEVERITIES.indexOf(severity) === -1) {
      throw new Error("severity must be one of: " + SEVERITIES.join(", ") + ".");
    }
    var stamp = nowIso();
    var title = "Signal [" + alertClass + "] on " + data.affectedSystem.trim();
    var description = isNonEmptyString(data.note) ? data.note.trim() :
      "Signal received from " + data.source.trim() + " affecting " +
      data.affectedSystem.trim() + "; class " + alertClass + ". " + classNote;
    var alert = createAlert({
      domain: domain,
      title: title,
      description: description,
      severity: severity,
      alertClass: alertClass,
      affectedSystem: data.affectedSystem.trim(),
      source: data.source.trim(),
      detectedAt: stamp,
      evidence: clone(data.evidence)
    });
    var updated = clone(alert);
    var evidenceCount = data.evidence.length;
    updated.flowTrail = [
      { step: "SIGNAL_RECEIVED", at: stamp, detail: "Signal received from " + data.source.trim() + " affecting " + data.affectedSystem.trim() + "." },
      { step: "ANGEL_WORKER", at: stamp, detail: "Signal accepted by Angel Security; no worker is assigned here — no worker count or identity is fabricated, assignment happens through assignAlert." },
      { step: "VERIFY_EVIDENCE", at: stamp, detail: "Evidence present (" + evidenceCount + " " + (evidenceCount === 1 ? "entry" : "entries") + "); verification is still pending — the alert stays DETECTED and is never auto-confirmed." },
      { step: "CLASSIFY", at: stamp, detail: "Classified as " + alertClass + ". " + classNote },
      { step: "SEVERITY", at: stamp, detail: "Severity set to " + severity + (data.severity !== undefined ? " (given in the signal)." : " (class default).") },
      { step: "SECURITY_DOMAIN", at: stamp, detail: "Domain set to " + domain + ". " + domainNote },
      { step: "STAR", at: stamp, detail: "Routed to STAR: notification recorded on the alert (starNotification). This is a record only — no live send happens in this build." },
      { step: "DANIEL_NOTIFICATION", at: stamp, detail: "Owner notification recorded for STAR to deliver; no live notification is sent by this module." }
    ];
    updated.starNotification = {
      notifiedAt: stamp,
      summary: "Signal [" + alertClass + "] on " + data.affectedSystem.trim() +
        " routed to STAR for owner attention. Recorded only — no live send."
    };
    updated.lastUpdated = stamp;
    updated.updatedAt = stamp;
    return saveAlert(updated);
  }

  // STAR-watching rules, in priority order: the first matching rule
  // decides the class. The actor is NEVER part of the decision.

  // Register this sibling's shared names on the namespace.
  AN.assignAlert = assignAlert;
  AN.escalateSeverity = escalateSeverity;
  AN.notifyStar = notifyStar;
  AN.recordMitigation = recordMitigation;
  AN.recordResolution = recordResolution;
  AN.reportSignal = reportSignal;
  AN.transitionAlert = transitionAlert;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
