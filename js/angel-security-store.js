/* MTI6-GTADWIY-COCKPIT — Angel Security: local store (localStorage with memory fallback)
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
  var MAX_ALERTS = AN.MAX_ALERTS;
  var MAX_ANGELS = AN.MAX_ANGELS;
  var MAX_HOLDS = AN.MAX_HOLDS;
  var MAX_REMEDIATIONS = AN.MAX_REMEDIATIONS;
  var STORE_KEY = AN.STORE_KEY;
  var isNonEmptyString = AN.isNonEmptyString;
  var nowIso = AN.nowIso;

  var memoryFallback = { angels: [], alerts: [], remediations: [], holds: [] };

  // Older stored alerts predate the extension fields. Normalise them
  // on load so they stay usable (and stay valid under validateAlert)
  // without inventing history: affectedSystem is UNKNOWN, the class
  // is null (unclassified), mitigation/resolution/starNotification
  // are null, flowTrail is empty, and the worker alias follows the
  // angel assignment. lastUpdated falls back to updatedAt/createdAt.

  function normalizeAlert(alert) {
    if (!alert || typeof alert !== "object") return alert;
    if (!isNonEmptyString(alert.affectedSystem)) alert.affectedSystem = "UNKNOWN";
    if (alert.alertClass === undefined) alert.alertClass = null;
    if (alert.assignedWorkerId === undefined) {
      alert.assignedWorkerId = typeof alert.assignedAngelId === "string" ? alert.assignedAngelId : null;
    }
    if (!isNonEmptyString(alert.lastUpdated)) {
      alert.lastUpdated = isNonEmptyString(alert.updatedAt) ? alert.updatedAt :
        (isNonEmptyString(alert.createdAt) ? alert.createdAt : nowIso());
    }
    if (alert.mitigation === undefined) alert.mitigation = null;
    if (alert.resolution === undefined) alert.resolution = null;
    if (alert.starNotification === undefined) alert.starNotification = null;
    if (!Array.isArray(alert.flowTrail)) alert.flowTrail = [];
    // Older records predate the optional geographic area: absent
    // means area-less (null), never an invented place.
    if (alert.area === undefined) alert.area = null;
    return alert;
  }

  function normalizeAll(data) {
    if (data && Array.isArray(data.alerts)) {
      data.alerts = data.alerts.map(normalizeAlert);
    }
    if (!data || !Array.isArray(data.remediations)) {
      if (data) data.remediations = [];
    }
    if (!data || !Array.isArray(data.holds)) {
      if (data) data.holds = [];
    }
    return data;
  }

  function storage() {
    try {
      if (typeof localStorage !== "undefined" && localStorage) return localStorage;
    } catch (e) {}
    return null;
  }

  function loadAll() {
    var store = storage();
    if (store) {
      try {
        var raw = store.getItem(STORE_KEY);
        if (!raw) return { angels: [], alerts: [], remediations: [], holds: [] };
        var parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return { angels: [], alerts: [], remediations: [], holds: [] };
        return normalizeAll({
          angels: Array.isArray(parsed.angels) ? parsed.angels : [],
          alerts: Array.isArray(parsed.alerts) ? parsed.alerts : [],
          remediations: Array.isArray(parsed.remediations) ? parsed.remediations : [],
          holds: Array.isArray(parsed.holds) ? parsed.holds : []
        });
      } catch (e) {
        return { angels: [], alerts: [], remediations: [], holds: [] };
      }
    }
    return normalizeAll({
      angels: memoryFallback.angels.slice(),
      alerts: memoryFallback.alerts.slice(),
      remediations: (memoryFallback.remediations || []).slice(),
      holds: (memoryFallback.holds || []).slice()
    });
  }

  function persistAll(data) {
    var bounded = {
      angels: data.angels.slice(0, MAX_ANGELS),
      alerts: data.alerts.slice(0, MAX_ALERTS),
      remediations: (data.remediations || []).slice(0, MAX_REMEDIATIONS),
      holds: (data.holds || []).slice(0, MAX_HOLDS)
    };
    var store = storage();
    if (store) {
      try {
        store.setItem(STORE_KEY, JSON.stringify(bounded));
      } catch (e) {}
    } else {
      memoryFallback = bounded;
    }
    return bounded;
  }

  function sortNewestFirst(records) {
    return records.slice().sort(function (a, b) {
      var ta = a && a.createdAt ? String(a.createdAt) : "";
      var tb = b && b.createdAt ? String(b.createdAt) : "";
      if (tb < ta) return -1;
      if (tb > ta) return 1;
      return 0;
    });
  }

  function newId(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  // ---- Angels -----------------------------------------------------------

  // No angel is ever invented: creation requires explicit provenance
  // (createdBy + reason) and at least one known domain. A new angel
  // starts ACTIVE with verificationStatus UNVERIFIED and no assigned
  // alerts.

  // Register this sibling's shared names on the namespace.
  AN.loadAll = loadAll;
  AN.newId = newId;
  AN.persistAll = persistAll;
  AN.sortNewestFirst = sortNewestFirst;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
