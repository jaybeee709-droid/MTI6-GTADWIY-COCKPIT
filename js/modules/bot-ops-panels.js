/* MTI6-GTADWIY-COCKPIT — Bot Operations: HUD panels, task rows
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


  // ---- HUD helpers (Visual Build Stage 2, §59-68) -----------------------
  // The overview grid reuses the Stage 1 shared primitives
  // (.mti6-card / .mti6-metric / .mti6-empty / .mti6-badge). Colour
  // is never the only signal: every badge carries its state as text.
  // Purple appears only on the Command Theater badge (the selected
  // processing context); red only on a real CRITICAL security alert;
  // green only on the verified NO_ALERTS state.

  // textValue: sentence values (e.g. the STAR status line) take the
  // .mti6-metric__value--text variant instead of the 28px big number.
  G.hudMetric = function hudMetric(label, value, freshness, textValue) {
    var parts = [
      U.el("div", { class: "mti6-metric__label" }, label),
      U.el("div", { class: "mti6-metric__value" + (textValue ? " mti6-metric__value--text" : "") }, value)
    ];
    if (freshness) parts.push(U.el("div", { class: "mti6-metric__freshness" }, freshness));
    return U.el("div", { class: "mti6-metric" }, parts);
  };

  G.hudCard = function hudCard(title, children, extraClass) {
    return U.el("div", { class: "mti6-card" + (extraClass ? " " + extraClass : "") },
      [U.el("h3", {}, title)].concat(children));
  };

  // Angel badge variant from the REAL alert records: UNKNOWN when the
  // module is absent, verified (green) only when the loaded module
  // reports zero alerts, red only when a CRITICAL alert really
  // exists, orange for HIGH, yellow otherwise.
  G.angelBadgeVariant = function angelBadgeVariant(angel) {
    if (!angel.available) return "unknown";
    if (angel.state === "NO_ALERTS") return "verified";
    var hasCritical = false;
    var hasHigh = false;
    angel.alerts.forEach(function (a) {
      if (a.severity === "CRITICAL") hasCritical = true;
      if (a.severity === "HIGH") hasHigh = true;
    });
    if (hasCritical) return "failed";
    if (hasHigh) return "confirmed";
    return "detected";
  };

  G.angelHasCritical = function angelHasCritical(angel) {
    if (!angel.available) return false;
    for (var i = 0; i < angel.alerts.length; i++) {
      if (angel.alerts[i].severity === "CRITICAL") return true;
    }
    return false;
  };

  // The overview grid for one buildHud() aggregate. Every card reads
  // the same real data the sections below read; empty states stay
  // truthful .mti6-empty blocks, never invented figures.
  G.renderHud = function renderHud(hud) {
    var grid = U.el("div", { class: "botops-hud" });

    grid.appendChild(G.hudCard("STAR", [
      G.hudMetric("STAR status", hud.star.status, hud.star.connected
        ? "Live AI backend connected — the status label is live."
        : "STAR answers in demo mode from the dashboard panel and its overlay.", true)
    ]));

    grid.appendChild(G.hudCard("Tribe principals", [
      G.hudMetric("Principals", String(hud.principals.total),
        hud.principals.assigned + " assigned · " + hud.principals.unassigned + " unassigned")
    ]));

    var queueParts = [];
    var queueOrder = global.BotOpsModel ? (global.BotOpsModel.TASK_STATES || []) : [];
    queueOrder.forEach(function (st) {
      var n = hud.tasks.byState ? (hud.tasks.byState[st] || 0) : 0;
      if (n > 0) queueParts.push(st + " " + n);
    });
    grid.appendChild(G.hudCard("Worker queue", [
      G.hudMetric("Tasks queued", String(hud.tasks.total),
        hud.tasks.total === 0
          ? "No worker tasks have been created."
          : queueParts.join(", ") + " — no worker runtime is connected, so no task is live.")
    ]));

    grid.appendChild(G.hudCard("Workers active", [
      G.hudMetric("Active workers", String(hud.workersActive.count), hud.workersActive.note),
      U.el("span", { class: "mti6-badge mti6-badge--not-connected" }, String(hud.workersActive.state))
    ], "mti6-card--not-connected"));

    grid.appendChild(G.hudCard("Angel Security", [
      G.hudMetric("Alerts", hud.angel.available ? String(hud.angel.count) : "UNKNOWN",
        hud.angel.available
          ? (hud.angel.state + " — " + hud.angel.confirmedCount + " confirmed, " +
             hud.angel.unconfirmedCount + " unconfirmed")
          : hud.angel.note),
      U.el("span", { class: "mti6-badge mti6-badge--" + G.angelBadgeVariant(hud.angel) },
        hud.angel.available ? hud.angel.state : "UNKNOWN")
    ], G.angelHasCritical(hud.angel) ? "mti6-card--critical" : ""));

    grid.appendChild(G.hudCard("Model / tool status", [
      G.hudMetric("Models assigned", String(hud.models.assigned), null),
      G.hudMetric("Tools assigned", String(hud.models.toolsAssigned),
        (hud.models.assigned === 0 && hud.models.toolsAssigned === 0)
          ? "No model or tool assignments exist."
          : "Assignments come from the real principal and worker detail records.")
    ]));

    grid.appendChild(G.hudCard("Tasks", [
      G.hudMetric("Worker tasks", String(hud.tasks.total),
        hud.tasks.total === 0
          ? "No worker tasks have been created."
          : (hud.tasks.walletTemplateTasks + " from wallet templates · " +
             hud.tasks.cryptoTemplateTasks + " from crypto templates"))
    ]));

    var warningsChildren = [G.hudMetric("Warnings", String(hud.warnings.length), null)];
    if (hud.warnings.length === 0) {
      warningsChildren.push(U.el("div", { class: "mti6-empty" }, [
        U.el("div", { class: "mti6-empty__title" }, "No warnings"),
        U.el("div", { class: "mti6-empty__body" }, "None reported — no live data.")
      ]));
    } else {
      hud.warnings.slice(0, 3).forEach(function (w) {
        warningsChildren.push(U.el("div", { class: "api-meta" }, w));
      });
      if (hud.warnings.length > 3) {
        warningsChildren.push(U.el("div", { class: "api-meta" }, "And " + (hud.warnings.length - 3) + " more."));
      }
    }
    grid.appendChild(G.hudCard("Warnings", warningsChildren));

    var healthChildren = [G.hudMetric("Worker runtime", hud.workersActive.state,
      "No worker orchestration is connected.")];
    [
      ["BotOpsModel", hud.modules.botOpsModel],
      ["TribePrincipals", hud.modules.tribePrincipals],
      ["WorkerEngine", hud.modules.workerEngine],
      ["AngelSecurity", hud.modules.angelSecurity],
      ["StarBackend", hud.modules.starBackend]
    ].forEach(function (pair) {
      healthChildren.push(U.el("div", { class: "api-meta" },
        pair[0] + ": " + (pair[1] ? "LOADED" : "NOT LOADED")));
    });
    grid.appendChild(G.hudCard("System health", healthChildren));

    var outcomesChildren = [];
    if (hud.recentOutcomes.length === 0) {
      outcomesChildren.push(U.el("div", { class: "mti6-empty" }, [
        U.el("div", { class: "mti6-empty__title" }, "No outcomes recorded"),
        U.el("div", { class: "mti6-empty__body" }, "Nothing has run — no assignments, no tasks, no alerts yet.")
      ]));
    } else {
      hud.recentOutcomes.forEach(function (o) {
        outcomesChildren.push(U.el("div", { class: "api-meta" }, o));
      });
    }
    grid.appendChild(G.hudCard("Recent outcomes", outcomesChildren));

    return grid;
  };

  // Task-state badge variant: only states with a real Stage 1 badge
  // variant get one; the rest read UNKNOWN (muted), never a colour
  // that means something else.
  G.TASK_STATE_BADGE = {
    UNASSIGNED: "unknown",
    QUEUED: "queued",
    WAITING: "unknown",
    ACTIVE: "active",
    BLOCKED: "blocked",
    PAUSED: "paused",
    COMPLETE: "completed",
    FAILED: "failed",
    CANCELED: "unknown"
  };

  G.taskStateBadgeVariant = function taskStateBadgeVariant(state) {
    return G.TASK_STATE_BADGE[state] || "unknown";
  };

  // One .task-queue__row per real task: only fields that really exist
  // on the task record; anything absent reads UNKNOWN. Priority has
  // no field on the record — it is always UNKNOWN, never guessed.
  // CSS handles the mobile stacked presentation; this is one
  // structure for every viewport.
  G.taskQueueRow = function taskQueueRow(row) {
    return U.el("div", { class: "task-queue__row" }, [
      U.el("span", {}, "ID: " + row.id + " · " + row.title + " — " + row.role),
      U.el("span", { class: "mti6-badge mti6-badge--" + G.taskStateBadgeVariant(row.state) }, row.state),
      U.el("span", {}, "Principal: " + (row.principal || "UNKNOWN")),
      U.el("span", {}, "Worker: " + (row.worker || "UNKNOWN")),
      U.el("span", {}, "Priority: UNKNOWN"),
      U.el("span", {}, "Depends on: " + (row.dependencies.length ? row.dependencies.join(", ") : "None")),
      U.el("span", {}, "Start: " + (row.start || "UNKNOWN")),
      U.el("span", {}, "Heartbeat: " + (row.heartbeat === null || row.heartbeat === undefined
        ? "UNKNOWN — no heartbeat recorded" : String(row.heartbeat))),
      U.el("span", {}, "Evidence: " + (row.evidence === null || row.evidence === undefined
        ? "None recorded" : G.fmtValue(row.evidence))),
      U.el("span", {}, "Warnings: " + (row.warnings.length ? row.warnings.join("; ") : "None reported")),
      U.el("span", {}, "Created: " + (row.createdAt || "UNKNOWN"))
    ]);
  };
})(window);
