/* MTI6-GTADWIY-COCKPIT — Bot Operations: principal/worker detail builders
 * Part of the js/modules/bot-ops.js split. Classic script, no
 * import/export: loaded before js/modules/bot-ops.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6BotOps
 * namespace (G); the barrel assembles the public surface.
 * Move-only split — no behavior change. See js/modules/bot-ops.js for
 * the file header.
 */
(function (global) {
  "use strict";
  var U = global.U;
  if (!U) return;
  var G = global.__MTI6BotOps = global.__MTI6BotOps || {};


  G.dashToNull = function dashToNull(value) {
    return value === "—" ? null : value;
  };

  // One history entry as a single honest line. Shared by the detail
  // view and the HUD recent-outcomes card so both read the same text.
  G.formatHistoryEntry = function formatHistoryEntry(h) {
    if (!h || typeof h !== "object") return String(h);
    return (h.at || "") + " — " + (h.change || h.note || ((h.from || "") + " -> " + (h.to || ""))) + (h.by ? " (" + h.by + ")" : "");
  };

  // Full truthful detail record for one canonical principal. Every
  // spec field is always present: unknown values are null (or
  // "UNKNOWN" for the closed-set fields, [] for the list fields),
  // never invented. Uses BotOpsModel.describeIdentity when available
  // and falls back to the principal record + UNKNOWN fields.
  // Returns null for an unknown principal id.
  G.buildPrincipalDetail = function buildPrincipalDetail(principalId) {
    var p = G.findPrincipal(principalId);
    if (!p) return null;
    var identity = null;
    var bom = global.BotOpsModel;
    if (bom && typeof bom.describeIdentity === "function") {
      try { identity = bom.describeIdentity("principal", principalId); } catch (e) { identity = null; }
    }
    var bot = null;
    if (bom && typeof bom.describeBot === "function") {
      try { bot = bom.describeBot(G.reconciledSlot(p)); } catch (e) { bot = null; }
    }
    var warnings = [];
    if (bot && typeof bot.warnings === "string" &&
        bot.warnings !== "None reported — no live data" && bot.warnings) {
      warnings = [bot.warnings];
    }
    return {
      kind: "principal",
      id: p.id,
      displayName: p.displayName,
      canonicalName: identity && identity.canonicalName ? identity.canonicalName : p.displayName,
      order: p.order,
      parentTribe: p.displayName,
      organizationalParent: identity && identity.organizationalParent ? identity.organizationalParent : null,
      role: identity && identity.role !== undefined ? identity.role : (p.currentRole || null),
      currentRole: identity && identity.role !== undefined ? identity.role : (p.currentRole || null),
      task: identity && identity.currentTask !== undefined ? identity.currentTask : (p.currentTask || null),
      currentTask: identity && identity.currentTask !== undefined ? identity.currentTask : (p.currentTask || null),
      status: identity && identity.status ? identity.status : (p.status || "UNKNOWN"),
      assignmentState: bot && bot.status ? bot.status : (p.assignmentState || "UNASSIGNED"),
      liveStatus: "NOT_CONNECTED",
      model: identity ? identity.model : null,
      tools: identity && Array.isArray(identity.tools) ? identity.tools.slice() : [],
      inputs: bot ? G.dashToNull(bot.inputs) : null,
      outputs: bot ? G.dashToNull(bot.outputs) : null,
      evidence: null,
      dependencies: bot ? G.dashToNull(bot.dependencies) : null,
      warnings: warnings,
      // No risk assessment is recorded for any principal: risk stays
      // null (rendered UNKNOWN), never an invented dimension or score.
      risk: null,
      permission: identity && Array.isArray(identity.permissions) && identity.permissions.length
        ? identity.permissions[0] : null,
      permissions: identity && Array.isArray(identity.permissions) ? identity.permissions.slice() : [],
      autonomyLevel: identity && identity.autonomyLevel ? identity.autonomyLevel : "UNKNOWN",
      health: identity && identity.health ? identity.health : "UNKNOWN",
      heartbeat: null,
      cost: null,
      gain: null,
      loss: null,
      net: null,
      workerRecords: G.workerRecordCount(p.id),
      history: identity && Array.isArray(identity.history) ? identity.history.slice()
        : (Array.isArray(p.history) ? p.history.slice() : []),
      controls: {
        bring: {
          label: "Bring " + p.displayName,
          available: G.participantsAvailable(),
          unavailableReason: G.participantsAvailable() ? null : "participant window unavailable"
        }
      }
    };
  };

  G.entryMessage = function entryMessage(entry) {
    if (typeof entry === "string") return entry;
    if (entry && typeof entry === "object" && typeof entry.message === "string") return entry.message;
    return null;
  };

  G.normalizeEntries = function normalizeEntries(list) {
    if (!Array.isArray(list)) return [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var m = G.entryMessage(list[i]);
      if (m) out.push(m);
    }
    return out;
  };

  // Full truthful detail record for one worker. Every spec field is
  // always present: unknown values are null (or "UNKNOWN" for the
  // closed-set fields, [] for the list fields), never invented.
  // Reads WorkerEngine when available, else BotOpsModel
  // .describeIdentity("worker", id); an unknown worker id still
  // returns the full record with UNKNOWN/null values, never null.
  // Returns null only for a missing/empty id.
  G.buildWorkerDetail = function buildWorkerDetail(workerId) {
    if (typeof workerId !== "string" || !workerId) return null;
    var w = null;
    var we = global.WorkerEngine;
    if (we && typeof we.getWorker === "function") {
      try { w = we.getWorker(workerId); } catch (e) { w = null; }
    }
    var identity = null;
    if (!w) {
      var bom = global.BotOpsModel;
      if (bom && typeof bom.describeIdentity === "function") {
        try { identity = bom.describeIdentity("worker", workerId); } catch (e) { identity = null; }
      }
    }
    var rec = {
      kind: "worker",
      workerId: workerId,
      id: workerId,
      canonicalName: null,
      displayName: null,
      parentPrincipalId: null,
      parentTribeId: null,
      currentRole: null,
      role: null,
      currentTask: null,
      currentTaskId: null,
      model: null,
      tools: [],
      permissions: [],
      permission: null,
      autonomyLevel: "UNKNOWN",
      status: "UNKNOWN",
      liveStatus: "NOT_CONNECTED",
      health: "UNKNOWN",
      heartbeat: null,
      inputs: null,
      outputs: null,
      evidence: null,
      dependencies: null,
      warnings: [],
      errors: [],
      // No risk assessment is recorded for any worker: risk stays
      // null (rendered UNKNOWN), never an invented dimension or score.
      risk: null,
      cost: null,
      gain: null,
      loss: null,
      net: null,
      history: []
    };
    if (w) {
      rec.canonicalName = typeof w.canonicalName === "string" ? w.canonicalName : null;
      rec.displayName = rec.canonicalName;
      rec.parentPrincipalId = typeof w.parentPrincipalId === "string" ? w.parentPrincipalId
        : (typeof w.parentTribeId === "string" ? w.parentTribeId : null);
      rec.parentTribeId = rec.parentPrincipalId;
      rec.currentRole = typeof w.currentRole === "string" ? w.currentRole : null;
      rec.role = rec.currentRole;
      rec.currentTask = typeof w.currentTask === "string" ? w.currentTask
        : (typeof w.currentTaskId === "string" ? w.currentTaskId : null);
      rec.currentTaskId = rec.currentTask;
      rec.model = (w.model !== undefined && w.model !== null) ? w.model
        : (w.modelAssignment !== undefined ? w.modelAssignment : null);
      rec.tools = Array.isArray(w.tools) ? w.tools.slice()
        : (Array.isArray(w.toolAssignments) ? w.toolAssignments.slice() : []);
      rec.permissions = Array.isArray(w.permissions) ? w.permissions.slice()
        : (Array.isArray(w.permissionProfile) ? w.permissionProfile.slice() : []);
      rec.permission = rec.permissions.length ? rec.permissions[0] : null;
      rec.autonomyLevel = typeof w.autonomyLevel === "string" ? w.autonomyLevel : "UNKNOWN";
      rec.status = typeof w.status === "string" ? w.status : "UNKNOWN";
      rec.health = typeof w.health === "string" ? w.health : "UNKNOWN";
      rec.heartbeat = (typeof w.lastHeartbeat === "number") ? w.lastHeartbeat
        : (typeof w.lastHeartbeatAt === "number" ? w.lastHeartbeatAt : null);
      rec.warnings = G.normalizeEntries(w.warnings);
      rec.errors = G.normalizeEntries(w.errors);
      rec.history = Array.isArray(w.history) ? w.history.slice() : [];
    } else if (identity) {
      rec.canonicalName = identity.canonicalName;
      rec.displayName = identity.displayName;
      rec.parentPrincipalId = identity.organizationalParent;
      rec.parentTribeId = identity.organizationalParent;
      rec.currentRole = identity.role;
      rec.role = identity.role;
      rec.currentTask = identity.currentTask;
      rec.currentTaskId = identity.currentTask;
      rec.model = identity.model;
      rec.tools = Array.isArray(identity.tools) ? identity.tools.slice() : [];
      rec.permissions = Array.isArray(identity.permissions) ? identity.permissions.slice() : [];
      rec.permission = rec.permissions.length ? rec.permissions[0] : null;
      rec.autonomyLevel = identity.autonomyLevel || "UNKNOWN";
      rec.status = identity.status || "UNKNOWN";
      rec.health = identity.health || "UNKNOWN";
      rec.history = Array.isArray(identity.history) ? identity.history.slice() : [];
    }
    return rec;
  };
})(window);
