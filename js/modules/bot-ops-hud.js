/* MTI6-GTADWIY-COCKPIT — Bot Operations: HUD, wallet/crypto task templates, task queue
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


  // ---- HUD aggregate (pure data — the .botops-hud grid reads this) -----
  // Every figure comes from the same real data the sections below
  // read: buildDrawerPrincipals, buildPrincipalDetail,
  // buildWorkerDetail, BotOpsModel.summary/listTasks, getWorkersActive,
  // buildAngelSummary, and the module-availability probes. Nothing is
  // derived from a card, a queued task, or a saved object, and nothing
  // is invented to fill a card: absent values stay null, 0, or
  // UNKNOWN. tasks.active is always 0 — no worker runtime exists.
  G.buildHud = function buildHud() {
    var drawer = G.buildDrawerPrincipals();
    var assigned = 0;
    drawer.forEach(function (e) { if (e.assignmentState !== "UNASSIGNED") assigned++; });
    var workersActive = G.getWorkersActive();
    var angel = G.buildAngelSummary();

    // Model / tool assignments, warnings, and recent outcomes, from
    // the real detail records of all 12 principals plus every worker
    // record. A warning is listed with the principal or worker it
    // came from; an outcome is a real history entry or task creation.
    var modelsAssigned = 0;
    var toolsAssigned = 0;
    var warnings = [];
    var outcomes = [];
    drawer.forEach(function (e) {
      var d = G.buildPrincipalDetail(e.id);
      if (!d) return;
      if (d.model !== null && d.model !== undefined) modelsAssigned++;
      if (Array.isArray(d.tools)) toolsAssigned += d.tools.length;
      d.warnings.forEach(function (w) { warnings.push(e.displayName + ": " + w); });
      (Array.isArray(d.history) ? d.history : []).forEach(function (h) {
        outcomes.push({ at: h && h.at ? String(h.at) : "", text: G.formatHistoryEntry(h) + " — " + e.displayName });
      });
    });
    var workerRecords = [];
    if (global.WorkerEngine && typeof global.WorkerEngine.listWorkers === "function") {
      try { workerRecords = global.WorkerEngine.listWorkers() || []; } catch (e) { workerRecords = []; }
    }
    workerRecords.forEach(function (rec) {
      if (!rec || !rec.workerId) return;
      var w = G.buildWorkerDetail(rec.workerId);
      if (!w) return;
      if (w.model !== null && w.model !== undefined) modelsAssigned++;
      if (Array.isArray(w.tools)) toolsAssigned += w.tools.length;
      w.warnings.forEach(function (x) { warnings.push((w.canonicalName || w.workerId) + ": " + x); });
      w.errors.forEach(function (x) { warnings.push((w.canonicalName || w.workerId) + " (error): " + x); });
    });

    // Tasks: real stored records only (summary + listTasks agree —
    // both read the same store).
    var bom = global.BotOpsModel;
    var taskSummary = null;
    var tasks = [];
    if (bom && typeof bom.summary === "function") {
      try { taskSummary = bom.summary(); } catch (e) { taskSummary = null; }
    }
    if (bom && typeof bom.listTasks === "function") {
      try { tasks = bom.listTasks() || []; } catch (e) { tasks = []; }
    }
    var cryptoTasks = 0;
    tasks.forEach(function (t) {
      if (t && typeof t.dataProvenance === "string" &&
          t.dataProvenance.indexOf("crypto-bot-assignments:") === 0) cryptoTasks++;
      if (t && t.createdAt) {
        outcomes.push({
          at: String(t.createdAt),
          text: "Task created: " + (t.title || t.id) + " (state " + (t.state || "UNKNOWN") + ")"
        });
      }
    });
    outcomes.sort(function (a, b) {
      if (b.at < a.at) return -1;
      if (b.at > a.at) return 1;
      return 0;
    });

    return {
      star: {
        status: G.starStatus(),
        // "Connected" means a live AI backend is actually connected,
        // not merely that the StarBackend module loaded: in the
        // shipped demo mode the module is present AND isDemo() is
        // true, and the old predicate (module present) made this card
        // say "STAR backend connected" beside a status line that says
        // "Demo mode — no AI backend connected".
        connected: !!(global.StarBackend && typeof global.StarBackend.isDemo === "function" && !global.StarBackend.isDemo())
      },
      principals: {
        total: drawer.length,
        assigned: assigned,
        unassigned: drawer.length - assigned,
        entries: drawer
      },
      tasks: {
        total: taskSummary ? taskSummary.total : tasks.length,
        byState: taskSummary ? taskSummary.byState : {},
        active: 0,
        // The only creation paths on this screen are the two template
        // panels: a task with crypto provenance came from a crypto
        // template, the rest from a wallet template.
        cryptoTemplateTasks: cryptoTasks,
        walletTemplateTasks: tasks.length - cryptoTasks
      },
      workersActive: workersActive,
      angel: angel,
      models: { assigned: modelsAssigned, toolsAssigned: toolsAssigned },
      warnings: warnings,
      modules: {
        botOpsModel: !!bom,
        tribePrincipals: !!global.TribePrincipals,
        workerEngine: !!global.WorkerEngine,
        angelSecurity: !!global.AngelSecurity,
        starBackend: !!(global.StarBackend && typeof global.StarBackend.getStatusLabel === "function")
      },
      recentOutcomes: outcomes.slice(0, 5).map(function (o) { return o.text; })
    };
  };

  // Wallet task templates, as copies (callers mutating one never touch
  // the registry).
  G.buildWalletTaskTemplates = function buildWalletTaskTemplates() {
    return G.WALLET_TASK_TEMPLATES.map(function (t) {
      return {
        key: t.key,
        title: t.title,
        role: t.role,
        description: t.description,
        inputs: [],
        outputs: []
      };
    });
  };

  G.findWalletTemplate = function findWalletTemplate(key) {
    for (var i = 0; i < G.WALLET_TASK_TEMPLATES.length; i++) {
      if (G.WALLET_TASK_TEMPLATES[i].key === key) return G.WALLET_TASK_TEMPLATES[i];
    }
    return null;
  };

  // Creates a real worker task from a wallet template, through
  // BotOpsModel.createWorkerTask + saveTask. Returns {ok, task} or
  // {ok:false, reason}. A template on its own never creates a task.
  G.createWalletTaskFromTemplate = function createWalletTaskFromTemplate(templateKey, overrides) {
    var template = G.findWalletTemplate(templateKey);
    if (!template) {
      return { ok: false, reason: "Unknown wallet task template: " + templateKey + "." };
    }
    var bom = global.BotOpsModel;
    if (!bom || typeof bom.createWorkerTask !== "function" || typeof bom.saveTask !== "function") {
      return { ok: false, reason: "BotOpsModel is not loaded — no task can be created." };
    }
    var data = overrides && typeof overrides === "object" ? overrides : {};
    var input = {
      title: template.title,
      role: template.role,
      tribeId: data.tribeId === undefined ? null : data.tribeId,
      principal: data.principal === undefined ? null : data.principal,
      goal: data.goal === undefined ? null : data.goal,
      inputs: Array.isArray(data.inputs) ? data.inputs.slice() : [],
      outputs: Array.isArray(data.outputs) ? data.outputs.slice() : []
    };
    try {
      var task = bom.createWorkerTask(input);
      bom.saveTask(task);
      return { ok: true, task: task, reason: null };
    } catch (e) {
      return { ok: false, reason: e && e.message ? e.message : String(e) };
    }
  };

  // Crypto task templates, as copies (callers mutating one never
  // touch the registry). One template per crypto analysis role.
  G.buildCryptoTaskTemplates = function buildCryptoTaskTemplates() {
    return G.CRYPTO_TASK_TEMPLATES.map(function (t) {
      return {
        key: t.key,
        title: t.title,
        role: t.role,
        cryptoRole: t.cryptoRole,
        description: t.description,
        inputs: [],
        outputs: []
      };
    });
  };

  G.findCryptoTemplate = function findCryptoTemplate(key) {
    for (var i = 0; i < G.CRYPTO_TASK_TEMPLATES.length; i++) {
      if (G.CRYPTO_TASK_TEMPLATES[i].key === key) return G.CRYPTO_TASK_TEMPLATES[i];
    }
    return null;
  };

  // Creates a real worker task from a crypto template, through
  // BotOpsModel.createWorkerTask + saveTask. Returns {ok, task} or
  // {ok:false, reason}. A template on its own never creates a task.
  // The crypto role is recorded in dataProvenance so the task keeps
  // its analysis role even though BotOpsModel stores the mapped
  // closed-set role label.
  G.createCryptoTaskFromTemplate = function createCryptoTaskFromTemplate(templateKey, overrides) {
    var template = G.findCryptoTemplate(templateKey);
    if (!template) {
      return { ok: false, reason: "Unknown crypto task template: " + templateKey + "." };
    }
    var bom = global.BotOpsModel;
    if (!bom || typeof bom.createWorkerTask !== "function" || typeof bom.saveTask !== "function") {
      return { ok: false, reason: "BotOpsModel is not loaded — no task can be created." };
    }
    var data = overrides && typeof overrides === "object" ? overrides : {};
    var input = {
      title: template.title,
      role: template.role,
      tribeId: data.tribeId === undefined ? null : data.tribeId,
      principal: data.principal === undefined ? null : data.principal,
      goal: data.goal === undefined ? null : data.goal,
      dataProvenance: "crypto-bot-assignments:" + template.cryptoRole,
      inputs: Array.isArray(data.inputs) ? data.inputs.slice() : [],
      outputs: Array.isArray(data.outputs) ? data.outputs.slice() : []
    };
    try {
      var task = bom.createWorkerTask(input);
      bom.saveTask(task);
      return { ok: true, task: task, reason: null };
    } catch (e) {
      return { ok: false, reason: e && e.message ? e.message : String(e) };
    }
  };

  // ---- Task queue (pure data — the .task-queue list reads this) ---------
  // Real stored task records only (BotOpsModel.listTasks). One row per
  // task, with only fields that really exist on the record: the record
  // carries no priority field, so priority is always null (rendered
  // UNKNOWN). A queued task is never presented as an active bot.
  G.buildTaskQueue = function buildTaskQueue() {
    var bom = global.BotOpsModel;
    if (!bom || typeof bom.listTasks !== "function") return [];
    var tasks;
    try { tasks = bom.listTasks() || []; } catch (e) { return []; }
    return tasks.map(function (t) {
      if (!t || typeof t !== "object") return null;
      return {
        id: typeof t.id === "string" && t.id ? t.id : "UNKNOWN",
        title: typeof t.title === "string" && t.title ? t.title : "UNKNOWN",
        role: typeof t.role === "string" && t.role ? t.role : "UNKNOWN",
        principal: typeof t.principal === "string" && t.principal ? t.principal : null,
        worker: typeof t.worker === "string" && t.worker ? t.worker : null,
        state: typeof t.state === "string" && t.state ? t.state : "UNKNOWN",
        priority: null,
        dependencies: Array.isArray(t.dependencies) ? t.dependencies.slice() : [],
        start: typeof t.start === "string" && t.start ? t.start : null,
        heartbeat: (t.heartbeat === undefined || t.heartbeat === null) ? null : t.heartbeat,
        evidence: (t.evidence !== undefined && t.evidence !== null) ? t.evidence
          : ((t.completionEvidence !== undefined && t.completionEvidence !== null) ? t.completionEvidence : null),
        warnings: Array.isArray(t.warnings) ? t.warnings.slice() : [],
        createdAt: typeof t.createdAt === "string" && t.createdAt ? t.createdAt : null
      };
    }).filter(function (row) { return row !== null; });
  };
})(window);
