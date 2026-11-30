/* MTI6-GTADWIY-COCKPIT — Angel Security: evidence, area, alert and angel validation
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
  var ANGEL_STATES = AN.ANGEL_STATES;
  var DOMAINS = AN.DOMAINS;
  var SEVERITIES = AN.SEVERITIES;
  var findSecretField = AN.findSecretField;
  var isKnownAlertClass = AN.isKnownAlertClass;
  var isKnownDomain = AN.isKnownDomain;
  var isNonEmptyString = AN.isNonEmptyString;
  var isStringArray = AN.isStringArray;
  var truthStates = AN.truthStates;

  function validateEvidence(evidence) {
    var errors = [];
    if (!Array.isArray(evidence) || evidence.length === 0) {
      errors.push("evidence must be a non-empty array with at least one entry.");
      return errors;
    }
    for (var i = 0; i < evidence.length; i++) {
      var entry = evidence[i];
      if (!entry || typeof entry !== "object") {
        errors.push("evidence[" + i + "] must be an object.");
        continue;
      }
      if (!isNonEmptyString(entry.kind)) {
        errors.push("evidence[" + i + "].kind is required and must be a non-empty string.");
      }
      if (!isNonEmptyString(entry.reference)) {
        errors.push("evidence[" + i + "].reference is required and must be a non-empty string.");
      }
      if (!isNonEmptyString(entry.recordedAt)) {
        errors.push("evidence[" + i + "].recordedAt is required and must be a non-empty string.");
      }
    }
    return errors;
  }

  // Geographic alert area (World Lens package, owner direction
  // 2026-11-16: "the area lights up red where there are alerts").
  // An OPTIONAL owner-picked place on an alert record:
  // { label, lat, lon } with real coordinates. Additive only —
  // an absent/null area keeps the record exactly as it always
  // was (area-less alerts keep the Globe's global presentation);
  // a present area must be a genuine coordinate pair, never a
  // marker position or a guessed place.

  function validateAreaValue(area) {
    if (!area || typeof area !== "object") {
      return "area must be an object {label, lat, lon}.";
    }
    if (typeof area.lat !== "number" || !isFinite(area.lat) || area.lat < -90 || area.lat > 90) {
      return "area.lat must be a number between -90 and 90.";
    }
    if (typeof area.lon !== "number" || !isFinite(area.lon) || area.lon < -180 || area.lon > 180) {
      return "area.lon must be a number between -180 and 180.";
    }
    if (area.label !== undefined && typeof area.label !== "string") {
      return "area.label must be a string.";
    }
    return null;
  }

  function validateAlert(alert) {
    var errors = [];
    if (!alert || typeof alert !== "object") {
      return ["Alert must be an object."];
    }
    if (!isKnownDomain(alert.domain)) {
      errors.push("domain must be one of: " + DOMAINS.map(function (d) { return d.id; }).join(", ") + ".");
    }
    if (!isNonEmptyString(alert.title)) {
      errors.push("title is required and must be a non-empty string.");
    }
    if (!isNonEmptyString(alert.description)) {
      errors.push("description is required and must be a non-empty string.");
    }
    if (SEVERITIES.indexOf(alert.severity) === -1) {
      errors.push("severity must be one of: " + SEVERITIES.join(", ") + ".");
    }
    if (ALERT_STATES.indexOf(alert.state) === -1) {
      errors.push("state must be one of: " + ALERT_STATES.join(", ") + ".");
    }
    if (!isNonEmptyString(alert.source)) {
      errors.push("source is required and must be a non-empty string (provenance).");
    }
    if (!isNonEmptyString(alert.detectedAt)) {
      errors.push("detectedAt is required and must be a non-empty string (provenance).");
    }
    errors = errors.concat(validateEvidence(alert.evidence));
    if (!Array.isArray(alert.history)) {
      errors.push("history must be an array of transition entries.");
    }
    if (!Array.isArray(alert.relatedAssets) || !isStringArray(alert.relatedAssets)) {
      errors.push("relatedAssets must be an array of strings.");
    }
    if (!Array.isArray(alert.relatedNetworks) || !isStringArray(alert.relatedNetworks)) {
      errors.push("relatedNetworks must be an array of strings.");
    }
    if (alert.assignedAngelId !== null && typeof alert.assignedAngelId !== "string") {
      errors.push("assignedAngelId must be a string or null.");
    }
    if (alert.area !== undefined && alert.area !== null) {
      var areaErr = validateAreaValue(alert.area);
      if (areaErr) errors.push(areaErr);
    }
    // The assigned worker IS the angel for Angel Security, so the two
    // fields are aliases and must stay in sync: when both are set
    // they must be equal. (Older stored records without
    // assignedWorkerId are normalised on load, never rejected here
    // for a missing alias — the sync check only fires on disagreement.)
    if (alert.assignedWorkerId !== undefined && alert.assignedWorkerId !== null &&
      typeof alert.assignedWorkerId !== "string") {
      errors.push("assignedWorkerId must be a string or null.");
    }
    if (typeof alert.assignedAngelId === "string" &&
      typeof alert.assignedWorkerId === "string" &&
      alert.assignedAngelId !== alert.assignedWorkerId) {
      errors.push("assignedWorkerId must match assignedAngelId: the assigned worker IS the angel for Angel Security.");
    }
    // Alert class: a registry id, the explicit UNKNOWN_CLASS marker
    // ("could not be classified from the evidence"), or null when no
    // class was given at creation. Any other value is rejected.
    if (alert.alertClass !== undefined && alert.alertClass !== null &&
      !isKnownAlertClass(alert.alertClass) && alert.alertClass !== "UNKNOWN_CLASS") {
      errors.push("alertClass must be a known alert class, UNKNOWN_CLASS, or null.");
    }
    if (!isNonEmptyString(alert.affectedSystem)) {
      errors.push("affectedSystem is required and must be a non-empty string (for example \"wallet\", \"rpc-provider\", \"star\", \"crypto-world\").");
    }
    if (!isNonEmptyString(alert.lastUpdated)) {
      errors.push("lastUpdated is required and must be a non-empty string (ISO timestamp, updated on every transition/escalation).");
    }
    if (alert.mitigation !== undefined && alert.mitigation !== null) {
      if (typeof alert.mitigation !== "object" ||
        !isNonEmptyString(alert.mitigation.text) ||
        !isNonEmptyString(alert.mitigation.by) ||
        !isNonEmptyString(alert.mitigation.at)) {
        errors.push("mitigation must be null or a record {text, by, at} with non-empty strings.");
      }
    }
    if (alert.resolution !== undefined && alert.resolution !== null) {
      if (typeof alert.resolution !== "object" ||
        !isNonEmptyString(alert.resolution.text) ||
        !isNonEmptyString(alert.resolution.by) ||
        !isNonEmptyString(alert.resolution.at)) {
        errors.push("resolution must be null or a record {text, by, at} with non-empty strings.");
      }
    }
    if (alert.starNotification !== undefined && alert.starNotification !== null) {
      if (typeof alert.starNotification !== "object" ||
        !isNonEmptyString(alert.starNotification.notifiedAt) ||
        typeof alert.starNotification.summary !== "string") {
        errors.push("starNotification must be null or a record {notifiedAt, summary} (a record of a notification to STAR, never a live send).");
      }
    }
    if (alert.flowTrail !== undefined && !Array.isArray(alert.flowTrail)) {
      errors.push("flowTrail must be an array of flow-step records.");
    }
    // Every free-text field a writer can put on an alert is scanned,
    // not only the intake fields: mitigation / resolution text,
    // STAR-notification summaries, history notes and flow-trail
    // details are all written through public APIs (recordMitigation,
    // recordResolution, notifyStar, transitionAlert) that funnel
    // through saveAlert -> validateAlert, so scanning them here
    // closes the bypass where a secret-shaped value entered through
    // a later write after a clean intake.
    var secretField = findSecretField([
      ["title", alert.title],
      ["description", alert.description],
      ["source", alert.source],
      ["mitigation.text", alert.mitigation && alert.mitigation.text],
      ["resolution.text", alert.resolution && alert.resolution.text],
      ["starNotification.summary", alert.starNotification && alert.starNotification.summary]
    ].concat((Array.isArray(alert.evidence) ? alert.evidence : []).map(function (e, i) {
      return ["evidence[" + i + "].reference", e && e.reference];
    })).concat((Array.isArray(alert.history) ? alert.history : []).map(function (h, i) {
      return ["history[" + i + "].note", h && h.note];
    })).concat((Array.isArray(alert.flowTrail) ? alert.flowTrail : []).map(function (f, i) {
      return ["flowTrail[" + i + "].detail", f && f.detail];
    })));
    if (secretField) {
      errors.push("Field " + secretField + " looks like a secret or credential and must not be stored in an alert.");
    }
    return errors;
  }

  function validateAngel(angel) {
    var errors = [];
    if (!angel || typeof angel !== "object") {
      return ["Angel must be an object."];
    }
    if (!Array.isArray(angel.domains) || angel.domains.length === 0) {
      errors.push("domains must be a non-empty array of domain ids.");
    } else {
      for (var i = 0; i < angel.domains.length; i++) {
        if (!isKnownDomain(angel.domains[i])) {
          errors.push("domains[" + i + "] is not a known domain: " + angel.domains[i] + ".");
        }
      }
    }
    if (ANGEL_STATES.indexOf(angel.state) === -1) {
      errors.push("state must be one of: " + ANGEL_STATES.join(", ") + ".");
    }
    if (!Array.isArray(angel.assignedAlertIds) || !isStringArray(angel.assignedAlertIds)) {
      errors.push("assignedAlertIds must be an array of alert ids (strings).");
    }
    if (!isNonEmptyString(angel.createdAt)) {
      errors.push("createdAt is required and must be a non-empty string.");
    }
    if (truthStates().indexOf(angel.verificationStatus) === -1) {
      errors.push("verificationStatus must be one of: " + truthStates().join(", ") + ".");
    }
    if (!isNonEmptyString(angel.createdBy)) {
      errors.push("createdBy is required and must be a non-empty string (provenance).");
    }
    if (!isNonEmptyString(angel.createdReason)) {
      errors.push("createdReason is required and must be a non-empty string (provenance).");
    }
    var secretField = findSecretField([
      ["createdBy", angel.createdBy],
      ["createdReason", angel.createdReason]
    ]);
    if (secretField) {
      errors.push("Field " + secretField + " looks like a secret or credential and must not be stored in an angel.");
    }
    return errors;
  }

  // ---- Store (localStorage with memory fallback, bounded — same
  // pattern as BotOpsModel). Angels and alerts share one store key
  // because they are one security model; the store is separate from
  // worker tasks and from Mission Control user tasks.

  // Register this sibling's shared names on the namespace.
  AN.validateAlert = validateAlert;
  AN.validateAngel = validateAngel;
  AN.validateAreaValue = validateAreaValue;
  AN.validateEvidence = validateEvidence;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
