/* MTI6-GTADWIY-COCKPIT — Bot Operations: screen render()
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


  G.render = async function render(root) {
    G.currentRoot = root;
    root.innerHTML = "";
    root.appendChild(global.ScreensNav ? global.ScreensNav.renderDots("bot-ops") : U.el("div", {}, ""));
    var mode = G.getMode();
    var hud = G.buildHud();

    // ---- Screen header (Stage 1 .mti6-screen-header, §25) ----
    // Status: the real WORKERS ACTIVE badge + the presentation mode.
    // modeBadge is refreshed by applyMode when the mode changes.
    var modeBadge = U.el("span", {
      class: "mti6-badge " + (mode === "theater" ? "mti6-badge--simulation" : "mti6-badge--live")
    }, mode === "theater" ? "Command Theater" : "Live Data");
    root.appendChild(U.el("div", { class: "mti6-screen-header" }, [
      U.el("span", { class: "mti6-screen-header__icon", "aria-hidden": "true" }, "🤖"),
      U.el("h2", { class: "mti6-screen-header__title" }, "Bot Operations"),
      U.el("p", { class: "mti6-screen-header__desc" },
        "STAR, Tribes, Workers, and Live Work. This is the operations shell — no worker orchestration is connected yet, so everything below states that plainly instead of pretending."),
      U.el("div", { class: "mti6-screen-header__status" }, [
        U.el("span", { class: "mti6-badge mti6-badge--" + String(hud.workersActive.state || "UNKNOWN").toLowerCase().replace(/_/g, "-") },
          "WORKERS ACTIVE: " + hud.workersActive.count + " — " + hud.workersActive.state),
        modeBadge
      ])
    ]));

    // ---- HUD: the overview grid (same real data as the sections) ----
    root.appendChild(G.renderHud(hud));

    // ---- Presentation mode: Live Data vs Command Theater (same data) ----
    var liveBtn = U.el("button", { class: "btn " + (mode === "live" ? "btn-primary" : "btn-secondary"), type: "button" }, "Live Data");
    var theaterBtn = U.el("button", { class: "btn " + (mode === "theater" ? "btn-primary" : "btn-secondary"), type: "button" }, "Command Theater");
    var modeNote = U.el("div", { class: "api-meta" }, mode === "theater"
      ? "Command Theater is a cinematic view of the SAME real data as Live Data — not a separate source, and never fake activity."
      : "Live Data shows worker cards from real reported state only.");
    function applyMode(next) {
      G.setMode(next);
      var work = root.querySelector("#botops-live-work");
      if (work) work.classList.toggle("botops-theater", next === "theater");
      liveBtn.className = "btn " + (next === "live" ? "btn-primary" : "btn-secondary");
      theaterBtn.className = "btn " + (next === "theater" ? "btn-primary" : "btn-secondary");
      modeBadge.textContent = next === "theater" ? "Command Theater" : "Live Data";
      modeBadge.className = "mti6-badge " + (next === "theater" ? "mti6-badge--simulation" : "mti6-badge--live");
      modeNote.textContent = next === "theater"
        ? "Command Theater is a cinematic view of the SAME real data as Live Data — not a separate source, and never fake activity."
        : "Live Data shows worker cards from real reported state only.";
    }
    liveBtn.addEventListener("click", function () { applyMode("live"); });
    theaterBtn.addEventListener("click", function () { applyMode("theater"); });
    root.appendChild(U.el("div", { class: "api-panel" }, [
      U.el("h3", {}, "Presentation"),
      U.el("div", { class: "price-input-row" }, [liveBtn, theaterBtn]),
      modeNote
    ]));

    // ---- STAR ----
    var starPanel = U.el("div", { class: "api-panel" }, [
      U.el("h3", {}, "🌟 STAR"),
      U.el("div", { class: "api-meta" }, "Main persistent assistant. Status: " + G.starStatus()),
      U.el("div", { class: "api-meta" }, "STAR answers in demo mode from the dashboard panel and from its overlay. Approval-required work is never executed silently.")
    ]);
    var openStarBtn = U.el("button", { class: "btn btn-primary", type: "button" }, "Open STAR overlay");
    openStarBtn.addEventListener("click", function () {
      if (global.StarOverlay) global.StarOverlay.open();
    });
    starPanel.appendChild(U.el("div", { class: "modal-actions", style: "justify-content:flex-start" }, [openStarBtn]));
    root.appendChild(starPanel);

    // ---- TRIBES (12 canonical principals) ----
    // Same drawer entries the HUD counted above — one source, no
    // second derivation.
    var principals = hud.principals.entries;
    var tribeGrid = U.el("div", { class: "botops-grid" });
    principals.forEach(function (entry) { tribeGrid.appendChild(G.tribeCard(entry)); });
    root.appendChild(U.el("div", { class: "api-panel" }, [
      U.el("h3", {}, "Tribes — 12 canonical principals"),
      U.el("div", { class: "api-meta" }, "Persistent named principal agents in Revelation 7 order. A principal with no real assignment shows UNASSIGNED — never an invented role. Workers active under each principal is the real connected count (0 / NOT_CONNECTED until a real worker runtime exists). Tap a principal for its detail."),
      tribeGrid
    ]));

    // ---- Bot / worker detail ----
    G.detailBox = U.el("div", { class: "api-panel", id: "botops-detail" });
    root.appendChild(G.detailBox);
    G.renderDetail();

    // ---- WORKERS ----
    var workers = G.getWorkersActive();
    var workerQueueText = "Worker task queue: unavailable — worker task model not loaded.";
    if (global.BotOpsModel && typeof global.BotOpsModel.summary === "function") {
      try {
        var wq = global.BotOpsModel.summary();
        if (!wq || wq.total === 0) {
          workerQueueText = "Worker tasks queued: 0 — no worker tasks have been created.";
        } else {
          var wqParts = [];
          var wqOrder = global.BotOpsModel.TASK_STATES || [];
          wqOrder.forEach(function (st) {
            var n = wq.byState ? (wq.byState[st] || 0) : 0;
            if (n > 0) wqParts.push(st + " " + n);
          });
          workerQueueText = "Worker tasks queued: " + wq.total + " (" + wqParts.join(", ") + ") — no worker runtime is connected, so no task is live.";
        }
      } catch (e) {
        workerQueueText = "Worker task queue: unavailable — worker task model could not be read.";
      }
    }
    var workersPanel = U.el("div", { class: "api-panel" }, [
      U.el("h3", {}, "Workers"),
      U.el("div", { class: "api-meta" }, ["WORKERS ACTIVE: " + workers.count + " — ",
        // Visual Stage 1: shared status badge (§25) — colour + text label,
        // never colour alone. Class derives from the real state string
        // (NOT_CONNECTED → not-connected, CONNECTED → connected, …).
        U.el("span", { class: "mti6-badge mti6-badge--" + String(workers.state || "UNKNOWN").toLowerCase().replace(/_/g, "-") }, String(workers.state))]),
      U.el("div", { class: "api-meta" }, workerQueueText),
      U.el("div", { class: "api-meta" }, workers.note),
      U.el("div", { class: "api-meta" }, "Role labels a worker may carry on an assignment: " +
        (global.Tribes ? global.Tribes.ROLE_LABELS.join(", ") : "—") + ". These are assignment labels, not bot names.")
    ]);
    // Real worker records (WorkerEngine) — records only, never live
    // workers. Tap a record for its detail.
    var workerRecords = [];
    if (global.WorkerEngine && typeof global.WorkerEngine.listWorkers === "function") {
      try { workerRecords = global.WorkerEngine.listWorkers() || []; } catch (e) { workerRecords = []; }
    }
    if (workerRecords.length === 0) {
      workersPanel.appendChild(U.el("div", { class: "api-meta" },
        "Worker records: 0 — no worker records exist. A record is not a live worker."));
    } else {
      workersPanel.appendChild(U.el("div", { class: "api-meta" },
        "Worker records: " + workerRecords.length + " (records only — no worker runtime is connected, so no record is live). Tap a record for its detail."));
      workerRecords.forEach(function (rec) {
        var recBtn = U.el("button", { class: "btn btn-secondary", type: "button" },
          (rec.canonicalName || rec.workerId) + " — " + (rec.currentRole || "UNKNOWN") +
          " · under " + (rec.parentPrincipalId || rec.parentTribeId || "UNKNOWN") +
          " · " + (rec.status || "UNKNOWN"));
        recBtn.addEventListener("click", function () {
          G.selectedWorkerId = rec.workerId;
          G.selectedSlotId = null;
          G.renderDetail();
          if (G.detailBox && G.detailBox.scrollIntoView) {
            try { G.detailBox.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
          }
        });
        workersPanel.appendChild(U.el("div", { class: "modal-actions", style: "justify-content:flex-start" }, [recBtn]));
      });
    }
    root.appendChild(workersPanel);

    // ---- WALLET TASK TEMPLATES (templates only — no fake tasks) ----
    var templatesPanel = U.el("div", { class: "api-panel" }, [
      U.el("h3", {}, "Wallet task templates"),
      U.el("div", { class: "api-meta" }, "Task templates from the governing Wallet spec. A template creates nothing on its own: a task appears in the worker task list only when created through BotOpsModel.createWorkerTask (the Create button below)."),
      U.el("div", { class: "api-meta" }, G.lastWalletTemplateMessage)
    ]);
    G.buildWalletTaskTemplates().forEach(function (t) {
      var createBtn = U.el("button", { class: "btn btn-secondary", type: "button" }, "Create task");
      createBtn.addEventListener("click", function () {
        var result = G.createWalletTaskFromTemplate(t.key);
        if (result.ok) {
          G.lastWalletTemplateMessage = "Created worker task \"" + t.title + "\" (id " + result.task.id + ", state UNASSIGNED). It now appears in the worker task list below.";
        } else {
          G.lastWalletTemplateMessage = "Could not create task \"" + t.title + "\": " + result.reason;
        }
        if (G.currentRoot) G.render(G.currentRoot);
      });
      templatesPanel.appendChild(U.el("div", { class: "status-row" }, [
        U.el("span", {}, t.title + " — " + t.role),
        createBtn
      ]));
      templatesPanel.appendChild(U.el("div", { class: "api-meta" }, t.description));
    });
    // The real task list lives in the Task queue panel below (one
    // list for both template panels — a created task appears there).
    root.appendChild(templatesPanel);

    // ---- CRYPTO TASK TEMPLATES (templates only — no fake tasks) ----
    // Same pattern as the wallet panel: one "Create task" button per
    // template, crypto role shown, same honesty note, same
    // confirmation message pattern on creation.
    var cryptoPanel = U.el("div", { class: "api-panel" }, [
      U.el("h3", {}, "Crypto task templates"),
      U.el("div", { class: "api-meta" }, "Task templates, one per crypto analysis role (Crypto spec C7). A template creates nothing on its own: a task appears in the worker task list only when created through BotOpsModel.createWorkerTask (the Create button below)."),
      U.el("div", { class: "api-meta" }, G.lastCryptoTemplateMessage)
    ]);
    G.buildCryptoTaskTemplates().forEach(function (t) {
      var createBtn = U.el("button", { class: "btn btn-secondary", type: "button" }, "Create task");
      createBtn.addEventListener("click", function () {
        var result = G.createCryptoTaskFromTemplate(t.key);
        if (result.ok) {
          G.lastCryptoTemplateMessage = "Created worker task \"" + t.title + "\" (id " + result.task.id + ", state UNASSIGNED). It now appears in the worker task list below.";
        } else {
          G.lastCryptoTemplateMessage = "Could not create task \"" + t.title + "\": " + result.reason;
        }
        if (G.currentRoot) G.render(G.currentRoot);
      });
      cryptoPanel.appendChild(U.el("div", { class: "status-row" }, [
        U.el("span", {}, t.title + " — " + t.role + " · crypto role: " + t.cryptoRole),
        createBtn
      ]));
      cryptoPanel.appendChild(U.el("div", { class: "api-meta" }, t.description));
    });
    root.appendChild(cryptoPanel);

    // ---- TASK QUEUE (real tasks only — a queued task is not a bot) ----
    var queueRows = G.buildTaskQueue();
    var queuePanel = U.el("div", { class: "api-panel" }, [
      U.el("h3", {}, "Task queue"),
      U.el("div", { class: "api-meta" }, "Real worker tasks created through BotOpsModel.createWorkerTask only. A queued task is not an active bot — no worker runtime is connected, so no task is live."),
      U.el("div", { class: "api-meta" }, "Worker tasks: " + queueRows.length +
        (queueRows.length === 0
          ? " — no worker tasks have been created."
          : " — created through BotOpsModel.createWorkerTask only; no task is live."))
    ]);
    if (queueRows.length === 0) {
      queuePanel.appendChild(U.el("div", { class: "mti6-empty" }, [
        U.el("div", { class: "mti6-empty__title" }, "No tasks queued"),
        U.el("div", { class: "mti6-empty__body" }, "No worker tasks have been created. Create one from a Wallet or Crypto task template above.")
      ]));
    } else {
      var taskQueue = U.el("div", { class: "task-queue" });
      queueRows.forEach(function (row) { taskQueue.appendChild(G.taskQueueRow(row)); });
      queuePanel.appendChild(taskQueue);
    }
    root.appendChild(queuePanel);

    // ---- ANGEL SECURITY SUMMARY ----
    var angel = G.buildAngelSummary();
    var angelPanel = U.el("div", { class: "api-panel" }, [
      U.el("h3", {}, "Angel Security"),
      U.el("div", { class: "api-meta" }, "Angel Security alerts. No alert is ever fabricated: an empty store reports NO_ALERTS honestly.")
    ]);
    if (!angel.available) {
      angelPanel.appendChild(U.el("div", { class: "api-meta" }, "Alert state: UNKNOWN — " + angel.note));
    } else if (angel.state === "NO_ALERTS") {
      angelPanel.appendChild(U.el("div", { class: "api-meta" }, "NO_ALERTS — " + angel.note));
    } else {
      angelPanel.appendChild(U.el("div", { class: "api-meta" },
        "Alerts: " + angel.count + " (" + angel.confirmedCount + " confirmed, " + angel.unconfirmedCount + " unconfirmed). " + angel.note));
      angel.alerts.forEach(function (a) {
        angelPanel.appendChild(U.el("div", { class: "status-row" }, [
          U.el("span", {}, (a.title || a.id) + " — " + (a.severity || "UNKNOWN") + " · " + (a.state || "UNKNOWN")),
          U.el("span", { class: "status-value" }, a.affectedSystem || "UNKNOWN")
        ]));
      });
    }
    root.appendChild(angelPanel);

    // ---- ENTITY PIPELINE (P5 — read-only visibility) ----
    // Same derivation STAR answers from (EntityGate.pipelineSummary
    // via buildEntityPipeline). No buttons, no actions: candidates
    // are managed in Crypto World's PIPELINE tab, and the authority
    // gate is never operated from here.
    var pipeline = await G.buildEntityPipeline();
    var pipelinePanel = U.el("div", { class: "api-panel" }, [
      U.el("h3", {}, "Entity Pipeline"),
      U.el("div", { class: "api-meta" }, "Read-only view of the entity candidate pipeline — the same records STAR reports and Crypto World's PIPELINE tab manages. Candidates are records, not live work: no worker runtime is connected (workers active 0 / NOT_CONNECTED), and no candidate is assigned to a principal as executing work. Every candidate is UNVERIFIED and unregistered until the owner gate freezes it into a batch and the two-phase import gate registers it.")
    ]);
    if (!pipeline.available) {
      pipelinePanel.appendChild(U.el("div", { class: "api-meta" }, "Pipeline state: UNKNOWN — " + pipeline.note));
    } else if (pipeline.total === 0 && pipeline.frozenPendingCount === 0 && pipeline.importedBatchCount === 0) {
      pipelinePanel.appendChild(U.el("div", { class: "api-meta" }, "Candidates: 0 — no entity candidates have been recorded. Nothing is invented to fill the pipeline."));
    } else {
      var staleDaysP = (global.EntityCandidates && global.EntityCandidates.STALE_DAYS) || 90;
      pipelinePanel.appendChild(U.el("div", { class: "api-meta" },
        "Candidates: " + pipeline.total + " (" + pipeline.activeCount + " in the working pipeline, " +
        pipeline.gatedCount + " gated in a frozen batch, " + pipeline.registeredCount + " registered through the gate)."));
      var stageParts = [];
      (pipeline.stageOrder || []).forEach(function (st) {
        var n = pipeline.counts ? (pipeline.counts[st] || 0) : 0;
        if (n > 0) stageParts.push(st + " " + n);
      });
      if (stageParts.length) {
        pipelinePanel.appendChild(U.el("div", { class: "api-meta" }, "By stage: " + stageParts.join(", ") + "."));
      }
      pipelinePanel.appendChild(U.el("div", { class: "api-meta" },
        "Waiting at the owner authority gate (PREPARED): " + pipeline.gateQueueCount +
        ". Frozen batches pending import: " + pipeline.frozenPendingCount +
        (pipeline.frozenPendingCount ? " (" + pipeline.frozenPendingBatches.join(", ") + ")" : "") +
        ". Batches imported through the gate: " + pipeline.importedBatchCount + "."));
      pipelinePanel.appendChild(U.el("div", { class: "api-meta" },
        "Stale candidates (working stage, unreviewed for over " + staleDaysP + " days): " + pipeline.staleCount +
        ". Terminal history: " + pipeline.terminalCount + " (" + pipeline.rejectedCount + " rejected, " +
        pipeline.duplicateCount + " duplicate) — retained as dedupe memory, not pipeline-active."));
      if (pipeline.decisions.length) {
        pipelinePanel.appendChild(U.el("div", { class: "api-meta" }, "Recent gate decisions (owner authority gate only — a recorded actor stands behind every decision):"));
        pipeline.decisions.forEach(function (d) {
          pipelinePanel.appendChild(U.el("div", { class: "status-row" }, [
            U.el("span", {}, d.name + " — " + d.from + " → " + d.to),
            U.el("span", { class: "status-value" }, d.actor + (d.at ? " · " + String(d.at).slice(0, 10) : ""))
          ]));
        });
      } else {
        pipelinePanel.appendChild(U.el("div", { class: "api-meta" }, "Gate decisions: none recorded yet."));
      }
    }
    root.appendChild(pipelinePanel);

    // ---- RESOURCE ENGINE (governed source candidates + gaps) ----
    // Same governance family as the Entity Pipeline panel above and
    // read the same way: counts + gaps come from the single
    // ResourceEngine.summary derivation (which STAR also answers
    // from). Rendering writes nothing; seeding happens at boot
    // (app.js -> ResourceEngine.ensureSeeds). The §36 cards are the
    // ONLY write path in this panel, and they go through the
    // engine's owner functions.
    var resourcePanel = U.el("div", { class: "api-panel" }, [
      U.el("h3", {}, "Resource Engine"),
      U.el("div", { class: "api-meta" }, "Governed source candidates and capability gaps (Resource Engine Directive §3/§5). Discovery never connects: a candidate walks the pipeline, the owner decides at PREPARED, and CONNECTED is recorded only when real wiring exists. Secrets are never recorded — a record may state that a key exists and where it is held, never its value.")
    ]);
    var resourceBody = U.el("div", {});
    resourcePanel.appendChild(resourceBody);
    root.appendChild(resourcePanel);
    await G.renderResourcePanel(resourceBody);

    // ---- LIVE WORK ----
    var liveWork = U.el("div", { class: "api-panel" + (mode === "theater" ? " botops-theater" : ""), id: "botops-live-work" });
    liveWork.appendChild(U.el("h3", {}, "Live Work"));
    liveWork.appendChild(U.el("div", { class: "api-meta" },
      "No live work — no workers are connected. Worker cards appear here only when real workers report real work: name/ID, origin Tribe, role, assignment, status, workspace, mode, progress, last activity, and warnings. Financial fields (gross, fees, gain, loss, net) appear only where real tracked data exists."));
    liveWork.appendChild(U.el("div", { class: "botops-empty" }, "Nothing is running."));
    root.appendChild(liveWork);
  };
})(window);
