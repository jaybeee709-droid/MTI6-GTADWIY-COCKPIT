/* MTI6-GTADWIY-COCKPIT — Bot Operations: tribe cards, detail rendering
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


  // ---- Render helpers --------------------------------------------------------

  // Tribe principal portrait (owner ruling 2026-11-16): when
  // js/data/tribe-portraits.js loaded and holds an entry for this
  // principal's permanent id, the avatar slot shows his generated
  // face (round, object-fit cover). The data file is OPTIONAL: a
  // missing file, a missing entry, or an image that fails to load
  // falls back to the original Tribe mark (Revelation 7 order
  // number + initial) exactly as before.
  G.principalAvatarNode = function principalAvatarNode(entry) {
    var mark = String(entry.order) + " " + entry.displayName.charAt(0);
    var portraits = global.TRIBE_PORTRAITS;
    var src = portraits && typeof portraits[entry.id] === "string" && portraits[entry.id]
      ? portraits[entry.id] : null;
    if (!src) {
      return U.el("div", { class: "tribe-card-avatar principal-card__avatar", "aria-hidden": "true" }, mark);
    }
    var img = U.el("img", {
      class: "tribe-portrait-img",
      src: src,
      alt: "",
      onerror: function () {
        var slot = img.parentNode;
        if (slot) {
          slot.classList.remove("principal-card__avatar--portrait");
          slot.textContent = mark;
        }
      }
    });
    return U.el("div", { class: "tribe-card-avatar principal-card__avatar principal-card__avatar--portrait", "aria-hidden": "true" }, [img]);
  };

  G.tribeCard = function tribeCard(entry) {
    var assigned = entry.assignmentState !== "UNASSIGNED";
    // Visual Build Stage 2: .principal-card on the existing tribe
    // card (structure, Bring behaviour, and detail view unchanged).
    // Avatar slot: the principal's generated portrait when
    // TRIBE_PORTRAITS holds one for his id, else the Tribe mark
    // (Revelation 7 order number + initial). Meta line: stable ID,
    // current role, REAL worker count, status — all real values.
    var card = U.el("button", { class: "tribe-card principal-card" + (assigned ? "" : " tribe-card-unassigned"), type: "button" }, [
      G.principalAvatarNode(entry),
      U.el("div", { class: "tribe-card-label" }, entry.displayName),
      U.el("div", { class: "tribe-card-status" }, entry.assignmentState),
      U.el("div", { class: "principal-card__meta" },
        "ID: " + entry.id + " · Role: " + (entry.currentRole || "UNASSIGNED") +
        " · Workers active: " + entry.workersActive.count + " (" + entry.workersActive.state + ")" +
        " · Status: " + entry.assignmentState),
      U.el("div", { class: "tribe-card-note" }, assigned
        ? ("Role: " + (entry.currentRole || "—") + " · Task: " + (entry.currentTask || "—"))
        : "Not assigned — a principal is named only by owner approval."),
      U.el("div", { class: "tribe-card-note" }, "Workers active: " + entry.workersActive.count + " — " + entry.workersActive.state),
      entry.workerRecords > 0
        ? U.el("div", { class: "tribe-card-note" }, "Worker records: " + entry.workerRecords + " (records only — not live workers)")
        : null
    ]);
    var bringBtn = U.el("button", {
      class: "btn btn-secondary",
      type: "button",
      disabled: G.participantsAvailable() ? undefined : true
    }, G.participantsAvailable() ? ("Bring " + entry.displayName) : "Participant window unavailable");
    bringBtn.addEventListener("click", function (ev) {
      if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
      var result = G.bringPrincipal(entry.id);
      if (!result.ok) {
        bringBtn.textContent = "Participant window unavailable";
        bringBtn.disabled = true;
      }
    });
    // Bot Profiles + Big Screen Build: the full profile (identity,
    // recorded work, per-bot graphs) lives on its own route.
    var profileBtn = U.el("button", { class: "btn btn-secondary", type: "button" }, "Profile");
    profileBtn.addEventListener("click", function (ev) {
      if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
      location.hash = "#/bot-profile/" + entry.id;
    });
    card.appendChild(U.el("div", { class: "modal-actions", style: "justify-content:flex-start" }, [bringBtn, profileBtn]));
    card.addEventListener("click", function () {
      G.selectedSlotId = entry.id;
      G.selectedWorkerId = null;
      G.renderDetail();
      if (G.detailBox && G.detailBox.scrollIntoView) {
        try { G.detailBox.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
      }
    });
    return card;
  };

  G.detailRow = function detailRow(label, value) {
    return U.el("div", { class: "status-row" }, [
      U.el("span", {}, label),
      U.el("span", { class: "status-value" }, value)
    ]);
  };

  G.fmtValue = function fmtValue(value) {
    if (value === null || value === undefined) return "UNKNOWN";
    if (Array.isArray(value)) return value.length ? value.join(", ") : "None recorded";
    if (typeof value === "object") {
      try { return JSON.stringify(value); } catch (e) { return "UNKNOWN"; }
    }
    return String(value);
  };

  G.fmtMoneyField = function fmtMoneyField(value) {
    return value === null || value === undefined ? "No tracked data" : G.fmtValue(value);
  };

  G.historyLines = function historyLines(history) {
    if (!Array.isArray(history) || history.length === 0) {
      return U.el("div", { class: "api-meta" }, "No logs — nothing has run");
    }
    var box = U.el("div", { class: "api-meta" }, []);
    history.forEach(function (h) {
      box.appendChild(U.el("div", {}, G.formatHistoryEntry(h)));
    });
    return box;
  };

  G.renderDetail = function renderDetail() {
    if (!G.detailBox) return;
    G.detailBox.innerHTML = "";
    if (G.selectedWorkerId) {
      var w = G.buildWorkerDetail(G.selectedWorkerId);
      G.detailBox.appendChild(U.el("h3", {}, "Worker detail — " + (w.canonicalName || w.workerId)));
      G.detailBox.appendChild(U.el("p", { class: "api-meta" },
        "Worker operational anatomy: identity, work, dependencies, telemetry, risks, results. Every value below is real state — unknown means unknown, never guessed. A worker record is not a live worker."));
      var rows = G.detailBox;
      rows.appendChild(G.detailRow("Worker ID", w.workerId));
      rows.appendChild(G.detailRow("Canonical name", w.canonicalName || "UNKNOWN"));
      rows.appendChild(G.detailRow("Parent principal", w.parentPrincipalId || "UNKNOWN"));
      rows.appendChild(G.detailRow("Current role", w.currentRole || "UNKNOWN"));
      rows.appendChild(G.detailRow("Current task", w.currentTask || "UNKNOWN"));
      rows.appendChild(G.detailRow("Model", G.fmtValue(w.model)));
      rows.appendChild(G.detailRow("Tools", G.fmtValue(w.tools)));
      rows.appendChild(G.detailRow("Permissions", G.fmtValue(w.permissions)));
      rows.appendChild(G.detailRow("Status", w.status));
      rows.appendChild(G.detailRow("Live status", w.liveStatus));
      rows.appendChild(G.detailRow("Health", w.health));
      rows.appendChild(G.detailRow("Heartbeat", w.heartbeat === null ? "UNKNOWN — no heartbeat recorded" : String(w.heartbeat)));
      rows.appendChild(G.detailRow("Inputs", G.fmtValue(w.inputs)));
      rows.appendChild(G.detailRow("Outputs", G.fmtValue(w.outputs)));
      rows.appendChild(G.detailRow("Evidence", G.fmtValue(w.evidence)));
      rows.appendChild(G.detailRow("Dependencies", G.fmtValue(w.dependencies)));
      rows.appendChild(G.detailRow("Warnings", w.warnings.length ? w.warnings.join("; ") : "None reported"));
      rows.appendChild(G.detailRow("Errors", w.errors.length ? w.errors.join("; ") : "None reported"));
      // RISK (§67): no risk assessment is recorded for any worker —
      // reported warnings/errors are the only risk signal, and with
      // none the section reads UNKNOWN, never an invented score.
      rows.appendChild(G.detailRow("Risk",
        (w.warnings.length || w.errors.length)
          ? ("Reported signals: " + w.warnings.concat(w.errors).join("; "))
          : "UNKNOWN — no risk assessment recorded"));
      rows.appendChild(G.detailRow("Costs", G.fmtMoneyField(w.cost)));
      rows.appendChild(G.detailRow("Verified gains / losses / net",
        G.fmtMoneyField(w.gain) + " / " + G.fmtMoneyField(w.loss) + " / " + G.fmtMoneyField(w.net)));
      rows.appendChild(G.detailRow("Autonomy level", w.autonomyLevel));
      // CONTROLS (§67): a worker record exposes no controls in this
      // shell — no Bring, no start/stop, nothing implied.
      rows.appendChild(G.detailRow("Controls", "None — worker records expose no controls in this shell"));
      rows.appendChild(G.detailRow("History / logs", ""));
      rows.appendChild(G.historyLines(w.history));
      // Bot Profiles + Big Screen Build: the worker's full profile
      // (identity, recorded work, graphs) lives on its own route.
      var wProfileBtn = U.el("button", { class: "btn btn-secondary", type: "button" }, "Profile");
      wProfileBtn.addEventListener("click", function () {
        location.hash = "#/bot-profile/" + w.workerId;
      });
      rows.appendChild(U.el("div", { class: "modal-actions", style: "justify-content:flex-start" }, [wProfileBtn]));
      return;
    }
    var detail = G.selectedSlotId ? G.buildPrincipalDetail(G.selectedSlotId) : null;
    if (!detail) {
      G.detailBox.appendChild(U.el("p", { class: "api-meta" }, "Select a Tribe principal above, or a worker below, to see its detail."));
      return;
    }
    G.detailBox.appendChild(U.el("h3", {}, "Bot detail — " + detail.displayName));
    G.detailBox.appendChild(U.el("p", { class: "api-meta" },
      "Bot operational anatomy: identity, work, dependencies, telemetry, risks, results. Every value below is real state — unknown means unknown, never guessed."));
    var d = G.detailBox;
    d.appendChild(G.detailRow("Bot identity", detail.canonicalName));
    // ORIGIN (§67): the canonical roster position is real data
    // (buildPrincipalDetail.order); nothing else about origin is known.
    d.appendChild(G.detailRow("Origin", "Canonical roster — Revelation 7 order " +
      (detail.order === null || detail.order === undefined ? "UNKNOWN" : String(detail.order)) + " of 12"));
    d.appendChild(G.detailRow("Parent Tribe", detail.parentTribe));
    d.appendChild(G.detailRow("Organizational parent", detail.organizationalParent || "UNKNOWN"));
    d.appendChild(G.detailRow("Assignment state", detail.assignmentState));
    d.appendChild(G.detailRow("Current role", detail.currentRole || "UNKNOWN"));
    d.appendChild(G.detailRow("Current task", detail.currentTask || "UNKNOWN"));
    d.appendChild(G.detailRow("Identity status", detail.status));
    d.appendChild(G.detailRow("Live status", detail.liveStatus));
    d.appendChild(G.detailRow("Model", G.fmtValue(detail.model)));
    d.appendChild(G.detailRow("Tools", G.fmtValue(detail.tools)));
    d.appendChild(G.detailRow("Inputs", G.fmtValue(detail.inputs)));
    d.appendChild(G.detailRow("Outputs", G.fmtValue(detail.outputs)));
    d.appendChild(G.detailRow("Evidence", G.fmtValue(detail.evidence)));
    d.appendChild(G.detailRow("Dependencies", G.fmtValue(detail.dependencies)));
    d.appendChild(G.detailRow("Warnings", detail.warnings.length ? detail.warnings.join("; ") : "None reported — no live data"));
    // RISK (§67): no risk assessment is recorded for any principal —
    // reported warnings are the only risk signal, and with none the
    // section reads UNKNOWN, never an invented dimension or score.
    d.appendChild(G.detailRow("Risk", detail.warnings.length
      ? ("Reported warnings: " + detail.warnings.join("; "))
      : "UNKNOWN — no risk assessment recorded"));
    d.appendChild(G.detailRow("Permission", detail.permission || "UNKNOWN"));
    d.appendChild(G.detailRow("Permissions", G.fmtValue(detail.permissions)));
    d.appendChild(G.detailRow("Autonomy level", detail.autonomyLevel));
    d.appendChild(G.detailRow("Health", detail.health));
    d.appendChild(G.detailRow("Heartbeat", detail.heartbeat === null ? "UNKNOWN — no heartbeat recorded" : String(detail.heartbeat)));
    d.appendChild(G.detailRow("Costs", G.fmtMoneyField(detail.cost)));
    d.appendChild(G.detailRow("Verified gains / losses / net",
      G.fmtMoneyField(detail.gain) + " / " + G.fmtMoneyField(detail.loss) + " / " + G.fmtMoneyField(detail.net)));
    d.appendChild(G.detailRow("Worker records", detail.workerRecords === 0
      ? "0 — no worker records under this principal"
      : String(detail.workerRecords) + " (records only — not live workers)"));
    d.appendChild(G.detailRow("History / logs", ""));
    d.appendChild(G.historyLines(detail.history));
    var bringBtn = U.el("button", {
      class: "btn btn-secondary",
      type: "button",
      disabled: detail.controls.bring.available ? undefined : true
    }, detail.controls.bring.available ? detail.controls.bring.label : "Participant window unavailable");
    bringBtn.addEventListener("click", function () {
      var result = G.bringPrincipal(detail.id);
      if (!result.ok) {
        bringBtn.textContent = "Participant window unavailable";
        bringBtn.disabled = true;
      }
    });
    // Presence (Presence Anywhere Build 1): the principal appears
    // on the current screen with his recorded state as a labelled
    // readout — see showPrincipalPresence. Offered next to Bring;
    // disabled with an honest label when the component is absent.
    var presenceBtn = U.el("button", {
      class: "btn btn-secondary",
      type: "button",
      disabled: G.presenceAvailable() ? undefined : true
    }, G.presenceAvailable() ? ("Show " + detail.displayName + " presence") : "Presence unavailable");
    presenceBtn.addEventListener("click", function () {
      var result = G.showPrincipalPresence(detail);
      if (!result.ok) {
        presenceBtn.textContent = "Presence unavailable";
        presenceBtn.disabled = true;
      }
    });
    // Bot Profiles + Big Screen Build: the principal's full
    // profile (identity, recorded work, graphs) on its own route.
    var pProfileBtn = U.el("button", { class: "btn btn-secondary", type: "button" }, "Profile");
    pProfileBtn.addEventListener("click", function () {
      location.hash = "#/bot-profile/" + detail.id;
    });
    G.detailBox.appendChild(U.el("div", { class: "modal-actions", style: "justify-content:flex-start" }, [bringBtn, presenceBtn, pProfileBtn]));
  };
})(window);
