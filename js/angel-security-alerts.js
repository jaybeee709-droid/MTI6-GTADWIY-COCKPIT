/* MTI6-GTADWIY-COCKPIT — Angel Security: angels and alerts (create/list/get/save)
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
  var DOMAINS = AN.DOMAINS;
  var MAX_ALERTS = AN.MAX_ALERTS;
  var MAX_ANGELS = AN.MAX_ANGELS;
  var SEVERITIES = AN.SEVERITIES;
  var clone = AN.clone;
  var isKnownDomain = AN.isKnownDomain;
  var isNonEmptyString = AN.isNonEmptyString;
  var isStringArray = AN.isStringArray;
  var loadAll = AN.loadAll;
  var newId = AN.newId;
  var nowIso = AN.nowIso;
  var persistAll = AN.persistAll;
  var resolveAlertClass = AN.resolveAlertClass;
  var sortNewestFirst = AN.sortNewestFirst;
  var validateAlert = AN.validateAlert;
  var validateAngel = AN.validateAngel;
  var validateAreaValue = AN.validateAreaValue;
  var validateEvidence = AN.validateEvidence;

  function createAngel(input) {
    var reasons = [];
    var data = input && typeof input === "object" ? input : {};
    if (!isNonEmptyString(data.createdBy)) {
      reasons.push("createdBy is required and must be a non-empty string (provenance).");
    }
    if (!isNonEmptyString(data.reason)) {
      reasons.push("reason is required and must be a non-empty string (provenance).");
    }
    if (!Array.isArray(data.domains) || data.domains.length === 0) {
      reasons.push("domains must be a non-empty array of domain ids.");
    } else {
      for (var i = 0; i < data.domains.length; i++) {
        if (!isKnownDomain(data.domains[i])) {
          reasons.push("domains[" + i + "] is not a known domain: " + data.domains[i] + ".");
        }
      }
    }
    if (reasons.length) {
      throw new Error("Invalid angel: " + reasons.join(" "));
    }
    var stamp = nowIso();
    var angel = {
      id: newId("angel"),
      domains: data.domains.slice(),
      state: "ACTIVE",
      assignedAlertIds: [],
      createdAt: stamp,
      verificationStatus: "UNVERIFIED",
      createdBy: data.createdBy.trim(),
      createdReason: data.reason.trim()
    };
    var errors = validateAngel(angel);
    if (errors.length) {
      throw new Error("Invalid angel: " + errors.join(" "));
    }
    var all = loadAll();
    all.angels.unshift(angel);
    persistAll(all);
    return clone(angel);
  }

  function listAngels() {
    return sortNewestFirst(loadAll().angels).slice(0, MAX_ANGELS).map(clone);
  }

  function getAngel(id) {
    if (typeof id !== "string") return null;
    var angels = loadAll().angels;
    for (var i = 0; i < angels.length; i++) {
      if (angels[i] && angels[i].id === id) return clone(angels[i]);
    }
    return null;
  }

  // ---- Alerts -----------------------------------------------------------

  // No fabricated live alerts: creation requires full provenance
  // (source + detectedAt + at least one evidence entry) and the alert
  // ALWAYS starts at DETECTED. There is no way to create an alert in
  // CONFIRMED or any later state.

  function createAlert(input) {
    var reasons = [];
    var data = input && typeof input === "object" ? input : {};
    // Alert class, when given, must be a registry class (or the
    // explicit UNKNOWN_CLASS marker). An alias name resolves to its
    // canonical class (ABNORMAL_BOT_BEHAVIOR -> BOT_BEHAVIOR_ANOMALY)
    // and the CANONICAL id is what gets stored. Its defaults apply
    // only when domain/severity are not explicitly given.
    var classEntry = null;
    if (data.alertClass !== undefined && data.alertClass !== null) {
      if (data.alertClass === "UNKNOWN_CLASS") {
        classEntry = null;
      } else {
        classEntry = resolveAlertClass(data.alertClass);
        if (!classEntry) {
          reasons.push("alertClass must be a known alert class: " +
            ALERT_CLASSES.map(function (c) { return c.id; }).join(", ") + " (or UNKNOWN_CLASS).");
        }
      }
    }
    var resolvedDomain = data.domain ||
      (classEntry ? classEntry.defaultDomain : undefined);
    if (!isKnownDomain(resolvedDomain)) {
      reasons.push("domain must be one of: " + DOMAINS.map(function (d) { return d.id; }).join(", ") + ".");
    }
    if (!isNonEmptyString(data.title)) {
      reasons.push("title is required and must be a non-empty string.");
    }
    if (!isNonEmptyString(data.description)) {
      reasons.push("description is required and must be a non-empty string.");
    }
    if (data.severity !== undefined && SEVERITIES.indexOf(data.severity) === -1) {
      reasons.push("severity must be one of: " + SEVERITIES.join(", ") + ".");
    }
    if (!isNonEmptyString(data.affectedSystem)) {
      reasons.push("affectedSystem is required and must be a non-empty string (for example \"wallet\", \"rpc-provider\", \"star\", \"crypto-world\").");
    }
    if (!isNonEmptyString(data.source)) {
      reasons.push("source is required and must be a non-empty string (provenance).");
    }
    if (!isNonEmptyString(data.detectedAt)) {
      reasons.push("detectedAt is required and must be a non-empty string (provenance).");
    }
    reasons = reasons.concat(validateEvidence(data.evidence));
    if (data.relatedAssets !== undefined && !isStringArray(data.relatedAssets)) {
      reasons.push("relatedAssets must be an array of strings.");
    }
    if (data.relatedNetworks !== undefined && !isStringArray(data.relatedNetworks)) {
      reasons.push("relatedNetworks must be an array of strings.");
    }
    // Optional geographic area (World Lens package): validated
    // when given, normalised to {label, lat, lon}; absent stays
    // null — the record is never given a place it did not pick.
    var areaNorm = null;
    if (data.area !== undefined && data.area !== null) {
      var areaReason = validateAreaValue(data.area);
      if (areaReason) {
        reasons.push(areaReason);
      } else {
        areaNorm = {
          label: typeof data.area.label === "string" ? data.area.label : "",
          lat: data.area.lat,
          lon: data.area.lon
        };
      }
    }
    if (reasons.length) {
      throw new Error("Invalid alert: " + reasons.join(" "));
    }
    var stamp = nowIso();
    var alert = {
      id: newId("alert"),
      domain: resolvedDomain,
      title: data.title.trim(),
      description: data.description.trim(),
      severity: data.severity !== undefined ? data.severity :
        (classEntry ? classEntry.defaultSeverity : "UNKNOWN"),
      state: "DETECTED",
      detectedAt: data.detectedAt,
      source: data.source.trim(),
      evidence: clone(data.evidence),
      history: [{
        from: null,
        to: "DETECTED",
        at: stamp,
        by: data.source.trim(),
        note: "Alert created at DETECTED with provenance (source + detectedAt + evidence)."
      }],
      relatedAssets: data.relatedAssets ? data.relatedAssets.slice() : [],
      relatedNetworks: data.relatedNetworks ? data.relatedNetworks.slice() : [],
      assignedAngelId: null,
      assignedWorkerId: null,
      // Store the canonical class id: an alias name given at creation
      // was already resolved into classEntry above, so the stored
      // alertClass is always canonical (or UNKNOWN_CLASS / null).
      alertClass: classEntry ? classEntry.id :
        (data.alertClass === "UNKNOWN_CLASS" ? "UNKNOWN_CLASS" : null),
      affectedSystem: data.affectedSystem.trim(),
      area: areaNorm,
      lastUpdated: stamp,
      mitigation: null,
      resolution: null,
      starNotification: null,
      flowTrail: [],
      createdAt: stamp,
      updatedAt: stamp
    };
    var errors = validateAlert(alert);
    if (errors.length) {
      throw new Error("Invalid alert: " + errors.join(" "));
    }
    var all = loadAll();
    all.alerts.unshift(alert);
    persistAll(all);
    return clone(alert);
  }

  function listAlerts(filter) {
    var alerts = sortNewestFirst(loadAll().alerts).slice(0, MAX_ALERTS);
    if (!filter || typeof filter !== "object") return alerts.map(clone);
    return alerts.filter(function (a) {
      if (filter.state !== undefined && a.state !== filter.state) return false;
      if (filter.domain !== undefined && a.domain !== filter.domain) return false;
      if (filter.severity !== undefined && a.severity !== filter.severity) return false;
      if (filter.alertClass !== undefined && a.alertClass !== filter.alertClass) return false;
      if (filter.affectedSystem !== undefined && a.affectedSystem !== filter.affectedSystem) return false;
      if (filter.assignedAngelId !== undefined && a.assignedAngelId !== filter.assignedAngelId) return false;
      return true;
    }).map(clone);
  }

  function getAlert(id) {
    if (typeof id !== "string") return null;
    var alerts = loadAll().alerts;
    for (var i = 0; i < alerts.length; i++) {
      if (alerts[i] && alerts[i].id === id) return clone(alerts[i]);
    }
    return null;
  }

  function saveAlert(updated) {
    // Keep the worker alias in sync with the angel assignment: the
    // assigned worker IS the angel for Angel Security.
    if (typeof updated.assignedAngelId === "string" &&
      (updated.assignedWorkerId === null || updated.assignedWorkerId === undefined)) {
      updated.assignedWorkerId = updated.assignedAngelId;
    }
    if (typeof updated.assignedWorkerId === "string" &&
      (updated.assignedAngelId === null || updated.assignedAngelId === undefined)) {
      updated.assignedAngelId = updated.assignedWorkerId;
    }
    var errors = validateAlert(updated);
    if (errors.length) {
      throw new Error("Invalid alert: " + errors.join(" "));
    }
    var all = loadAll();
    var found = false;
    for (var i = 0; i < all.alerts.length; i++) {
      if (all.alerts[i] && all.alerts[i].id === updated.id) {
        all.alerts[i] = updated;
        found = true;
        break;
      }
    }
    if (!found) {
      throw new Error("No alert with id " + updated.id + ".");
    }
    persistAll(all);
    return clone(updated);
  }

  // Moves an alert along the allowlist only. Every transition appends
  // a history entry with actor + note. An illegal transition throws
  // and nothing is written. There is no dismissed state and no
  // shortcut past VERIFYING.

  // Register this sibling's shared names on the namespace.
  AN.createAlert = createAlert;
  AN.createAngel = createAngel;
  AN.getAlert = getAlert;
  AN.getAngel = getAngel;
  AN.listAlerts = listAlerts;
  AN.listAngels = listAngels;
  AN.saveAlert = saveAlert;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
