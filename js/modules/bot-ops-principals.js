/* MTI6-GTADWIY-COCKPIT — Bot Operations: principals, presence, mode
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


  G.getMode = function getMode() {
    try {
      return localStorage.getItem(G.MODE_KEY) === "theater" ? "theater" : "live";
    } catch (e) {
      return "live";
    }
  };

  G.setMode = function setMode(mode) {
    try {
      localStorage.setItem(G.MODE_KEY, mode);
    } catch (e) {}
  };

  G.starStatus = function starStatus() {
    if (global.StarBackend && typeof global.StarBackend.getStatusLabel === "function") {
      return global.StarBackend.getStatusLabel();
    }
    return "Demo mode — no AI backend connected";
  };

  // ---- Pure data builders (no DOM — tested in a bare vm) ----------------

  G.fallbackPrincipal = function fallbackPrincipal(entry) {
    return {
      id: entry.id,
      displayName: entry.displayName,
      order: entry.order,
      status: "ACTIVE",
      assignmentState: "UNASSIGNED",
      currentRole: null,
      currentTask: null,
      history: []
    };
  };

  // The 12 canonical principal records, in Revelation 7 order.
  // TribePrincipals when loaded; the closed fallback roster otherwise.
  G.principalRecords = function principalRecords() {
    var tp = global.TribePrincipals;
    if (tp && typeof tp.listPrincipals === "function") {
      try {
        var list = tp.listPrincipals();
        if (Array.isArray(list) && list.length === 12) return list;
      } catch (e) {}
    }
    return G.CANONICAL_PRINCIPALS.map(G.fallbackPrincipal);
  };

  G.findPrincipal = function findPrincipal(principalId) {
    if (typeof principalId !== "string") return null;
    var tp = global.TribePrincipals;
    if (tp && typeof tp.getPrincipal === "function") {
      try {
        var p = tp.getPrincipal(principalId);
        if (p) return p;
      } catch (e) {}
    }
    var list = G.principalRecords();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === principalId) return list[i];
    }
    return null;
  };

  // The slot shape BotOpsModel.describeBot expects, built from a
  // canonical principal. The canonical displayName is the slot's name
  // (the identity is real and owner-approved); the assignment state is
  // the principal's real assignment state, so describeBot reports
  // UNASSIGNED until a real assignment exists.
  G.reconciledSlot = function reconciledSlot(p) {
    return {
      id: p.id,
      label: p.displayName,
      name: p.displayName,
      status: p.assignmentState || "UNASSIGNED",
      role: p.currentRole || null,
      assignment: p.currentTask || null
    };
  };

  // Real connected worker count. Always 0 / NOT_CONNECTED: no worker
  // runtime exists, so the count is never derived from a queued task,
  // a UI card, a worker record, or a saved object. Delegates to the
  // first loaded model that reports it, and forces the honest count.
  G.getWorkersActive = function getWorkersActive() {
    var fallback = {
      count: 0,
      state: "NOT_CONNECTED",
      note: "No worker orchestration is connected. Workers appear here only when a real worker system reports them."
    };
    var sources = [global.BotOpsModel, global.Tribes, global.WorkerEngine];
    for (var i = 0; i < sources.length; i++) {
      var src = sources[i];
      if (src && typeof src.getWorkersActive === "function") {
        try {
          var r = src.getWorkersActive();
          if (r && typeof r === "object") {
            return {
              count: 0,
              state: "NOT_CONNECTED",
              note: typeof r.note === "string" && r.note ? r.note : fallback.note
            };
          }
        } catch (e) {}
      }
    }
    return fallback;
  };

  // Count of worker RECORDS under one principal (WorkerEngine records
  // only). A record is not a live worker: this count is never shown as
  // active workers, only as records.
  G.workerRecordCount = function workerRecordCount(principalId) {
    var we = global.WorkerEngine;
    if (!we || typeof we.listWorkers !== "function") return 0;
    try {
      var list = we.listWorkers();
      if (!Array.isArray(list)) return 0;
      var n = 0;
      for (var i = 0; i < list.length; i++) {
        var w = list[i];
        if (!w) continue;
        if (w.parentPrincipalId === principalId || w.parentTribeId === principalId) n++;
      }
      return n;
    } catch (e) {
      return 0;
    }
  };

  // The 12 drawer entries in Revelation 7 order: canonical principal,
  // assignment state from BotOpsModel, and ONLY the real active-worker
  // count under each (0 / NOT_CONNECTED until a real worker runtime
  // exists).
  G.buildDrawerPrincipals = function buildDrawerPrincipals() {
    var active = G.getWorkersActive();
    return G.principalRecords().map(function (p) {
      var assignmentState = p.assignmentState || "UNASSIGNED";
      var role = p.currentRole || null;
      var task = p.currentTask || null;
      var bom = global.BotOpsModel;
      if (bom && typeof bom.describeBot === "function") {
        try {
          var bot = bom.describeBot(G.reconciledSlot(p));
          if (bot) {
            assignmentState = bot.status || assignmentState;
            role = bot.role || null;
            task = bot.assignment || null;
          }
        } catch (e) {}
      }
      return {
        id: p.id,
        displayName: p.displayName,
        order: p.order,
        assignmentState: assignmentState,
        currentRole: role,
        currentTask: task,
        workersActive: { count: active.count, state: active.state },
        workerRecords: G.workerRecordCount(p.id)
      };
    });
  };

  G.participantsAvailable = function participantsAvailable() {
    return !!(global.Participants &&
      typeof global.Participants.openPrincipal === "function");
  };

  // "Bring <principal>": opens the principal in a participant window
  // when the Participants global provides openPrincipal; otherwise
  // reports unavailable and does nothing — never a crash. Note the
  // Participants global may exist (js/participants.js) without
  // openPrincipal yet: the probe checks the FUNCTION, not the global.
  G.bringPrincipal = function bringPrincipal(principalId) {
    if (!G.participantsAvailable()) {
      return { ok: false, reason: "participant window unavailable" };
    }
    try {
      global.Participants.openPrincipal(principalId);
      return { ok: true, reason: null };
    } catch (e) {
      return { ok: false, reason: e && e.message ? e.message : String(e) };
    }
  };

  G.presenceAvailable = function presenceAvailable() {
    return !!(global.Presence && typeof global.Presence.show === "function");
  };

  // The recorded-state readout lines for a principal's presence
  // bubble (Presence Anywhere Build 1, owner ruling 2026-11-16).
  // Derived ONLY from the principal's real records — the same
  // buildPrincipalDetail record the detail view renders: his
  // current task (or the plain fact that none is recorded), his
  // assignment role when one is set, and the standing worker-link
  // truth. No dialogue, opinion, or activity is invented: a
  // principal's presence presents his records, labelled as a
  // record readout — it is not live speech, and no worker is
  // attached (NOT_CONNECTED).
  G.principalPresenceLines = function principalPresenceLines(detail) {
    var task = detail && detail.currentTask && detail.currentTask !== "—" ? detail.currentTask : null;
    var role = detail && detail.currentRole && detail.currentRole !== "—" ? detail.currentRole : null;
    var lines = [];
    lines.push(task ? ("Assignment: " + task) : "No assignment recorded");
    if (role) lines.push("Assignment role: " + role);
    lines.push("Worker link: NOT_CONNECTED — no live worker is attached; this is a record readout.");
    return lines;
  };

  // Shows the selected principal's presence: his large portrait
  // (TRIBE_PORTRAITS when loaded, his Tribe mark otherwise) with
  // the readout bubble. Reports unavailable and does nothing when
  // the Presence component did not load — never a crash.
  G.showPrincipalPresence = function showPrincipalPresence(detail) {
    if (!G.presenceAvailable() || !detail) {
      return { ok: false, reason: "presence unavailable" };
    }
    var portraits = global.TRIBE_PORTRAITS;
    var src = portraits && typeof portraits[detail.id] === "string" && portraits[detail.id]
      ? portraits[detail.id] : null;
    try {
      global.Presence.show({
        figureSrc: src,
        fallbackText: (detail.order !== null && detail.order !== undefined ? String(detail.order) + " " : "") +
          detail.displayName.charAt(0),
        name: detail.displayName,
        label: "Record readout — not live speech",
        lines: G.principalPresenceLines(detail),
        mood: "readout"
      });
      return { ok: true, reason: null };
    } catch (e) {
      return { ok: false, reason: e && e.message ? e.message : String(e) };
    }
  };
})(window);
