/* MTI6-GTADWIY-COCKPIT — Global Search (bar session): tab/history actions, results clicks
 * Part of the js/global-search.js split. Classic script, no
 * import/export: loaded before js/global-search.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6GlobalSearch
 * namespace (G); the barrel assembles the public surface.
 * Move-only split — no behavior change. See js/global-search.js for
 * the file header.
 */
(function (global) {
  "use strict";
  var G = global.__MTI6GlobalSearch = global.__MTI6GlobalSearch || {};

  // attachTabs(S): attaches this chunk's bar-session functions onto
  // the per-init state object S (built by the barrel's init()).
  G.attachTabs = function (S) {

    S.doHistoryAction = function doHistoryAction(action, target) {
      var H = global.SearchHistory, T = global.SearchTabs;
      if (action === "run-again") {
        var q = target.getAttribute ? target.getAttribute("data-history-query") : "";
        if (q) { S.input.value = q; S.plainTextOverride = true; S.run(); }
        return;
      }
      if (action === "toggle-save" && H && typeof H.setEnabled === "function") {
        try { H.setEnabled(!H.isEnabled()); } catch (e) {}
        S.showHistoryPanel(); return;
      }
      if (action === "toggle-temp" && T) {
        try {
          if (S.currentSessionTemporary()) {
            if (typeof T.setTemporary === "function") T.setTemporary(S.currentSessionId, false);
            // Return to the session the temporary one was entered
            // from (null = default), not to "all sessions mixed".
            S.currentSessionId = S.previousSessionId;
            S.previousSessionId = null;
          } else {
            var s = null;
            S.previousSessionId = S.currentSessionId;
            if (typeof T.createSession === "function") s = T.createSession("MTI6 TEMPORARY SESSION", { temporary: true });
            if (s && (s.sessionId || s.id)) S.currentSessionId = s.sessionId || s.id;
            else if (typeof s === "string") S.currentSessionId = s;
            if (typeof T.setTemporary === "function" && S.currentSessionId) T.setTemporary(S.currentSessionId, true);
          }
        } catch (e) {}
        S.showHistoryPanel(); return;
      }
      if (action === "clear-session" && H && typeof H.clearSession === "function") {
        // The default session's entries are recorded under "" (the
        // record path stores a non-string sessionId as ""), so a null
        // currentSessionId must clear "" — passing null made this
        // button a silent no-op for the default session.
        try { H.clearSession(S.currentSessionId || ""); } catch (e) {}
        S.showHistoryPanel(); return;
      }
      if (action === "clear-all" && H && typeof H.clearAll === "function") {
        try { H.clearAll(); } catch (e) {}
        S.showHistoryPanel(); return;
      }
      if (action === "export" && H && typeof H.exportJson === "function") {
        var json = "";
        try { json = H.exportJson(); } catch (e) { json = "[]"; }
        S.noteExport(json);
        try {
          if (typeof Blob !== "undefined" && typeof URL !== "undefined" && URL.createObjectURL) {
            var blob = new Blob([json], { type: "application/json" });
            var a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "mti6-search-history.json";
            if (document.body && document.body.appendChild) document.body.appendChild(a);
            if (typeof a.click === "function") a.click();
            if (a.remove) a.remove();
          }
        } catch (e) {}
        S.setSaveStatus("History exported as JSON (explicit download).");
        return;
      }
    };
    S.doTabAction = function doTabAction(action, target) {
      var T = global.SearchTabs;
      if (!T) return;
      // Sync the module's active-tab pointer from the tab module first:
      // tab operations (e.g. duplicate) can move the active tab without
      // this closure knowing, and a stale pointer would pin/rename the
      // wrong tab.
      try {
        var ga = typeof T.getActiveTab === "function" ? T.getActiveTab() : null;
        if (ga && S.tabIdOf(ga)) S.activeTabId = S.tabIdOf(ga);
        // The module has no active tab (all closed): the closure's
        // pointer is stale — clear it so the guards below report
        // "no active tab" instead of acting on a dead id.
        else S.activeTabId = null;
      } catch (e) {}
      var id = target.getAttribute ? target.getAttribute("data-tab-id") : null;
      try {
        if (action === "new") {
          if (typeof T.newTab === "function") {
            var nt = T.newTab({ query: "", source: S.selectedSourceId(), sessionId: S.currentSessionId, title: "New search" });
            if (nt && S.tabIdOf(nt)) S.activeTabId = S.tabIdOf(nt);
          }
          // finish() already adds the workspace header + tab strip:
          // passing them again here rendered both twice. Clear the
          // stale query so the header does not show the old search.
          S.lastQuery = ""; S.lastSource = S.selectedSourceId();
          S.input.value = ""; S.input.focus(); S.finish('<div class="api-meta">New tab — type a search above.</div>');
          return;
        }
        if (action === "menu") {
          var menu = document.getElementById("global-search-tabs-menu");
          if (menu && menu.classList) menu.classList.toggle("hidden");
          return;
        }
        if (action === "activate" && id && typeof T.activateTab === "function") {
          T.activateTab(id); S.activeTabId = id;
          var tab = typeof T.getTab === "function" ? T.getTab(id) : null;
          if (tab && tab.query) { S.input.value = tab.query; S.plainTextOverride = true; S.run(); }
          return;
        }
        if (action === "close" && id && typeof T.closeTab === "function") { T.closeTab(id); S.finish('<div class="api-meta">Tab closed.</div>'); return; }
        if (action === "duplicate" && S.activeTabId && typeof T.duplicateTab === "function") { T.duplicateTab(S.activeTabId); S.finish('<div class="api-meta">Tab duplicated.</div>'); return; }
        if (action === "pin" && S.activeTabId && typeof T.pinTab === "function") {
          var cur = typeof T.getTab === "function" ? T.getTab(S.activeTabId) : null;
          T.pinTab(S.activeTabId, !(cur && cur.pinned)); S.finish('<div class="api-meta">Tab pin toggled.</div>'); return;
        }
        // Rename opens an inline editor in the workspace (no native
        // prompt(): it is suppressed in some browsers/PWAs, and a
        // suppressed prompt made the button look dead with no feedback).
        // The row is rendered through finish() so the header + strip
        // appear exactly once and the footer buttons stay wired.
        if (action === "rename" && S.activeTabId && typeof T.renameTab === "function") {
          S.finish(S.renameRowHtml());
          var ri = document.getElementById("global-search-rename-input");
          if (ri) { ri.focus(); if (typeof ri.select === "function") ri.select(); }
          return;
        }
        if (action === "rename" && (!S.activeTabId || typeof T.renameTab !== "function")) {
          S.finish('<div class="api-meta">No active tab to rename.</div>');
          return;
        }
        if (action === "rename-save" && S.activeTabId && typeof T.renameTab === "function") {
          var ri2 = document.getElementById("global-search-rename-input");
          var name2 = ri2 ? String(ri2.value || "").trim() : "";
          if (!name2) { S.setSaveStatus("Enter a tab name first."); return; }
          if (T.renameTab(S.activeTabId, name2)) {
            S.renamedTabIds[S.activeTabId] = true;
            S.finish('<div class="api-meta">Tab renamed.</div>');
          } else {
            S.finish('<div class="api-meta">Could not rename that tab.</div>');
          }
          return;
        }
        if (action === "rename-cancel") { S.finish('<div class="api-meta">Rename cancelled.</div>'); return; }
        if ((action === "move-left" || action === "move-right") && S.activeTabId && typeof T.moveTab === "function") {
          T.moveTab(S.activeTabId, action === "move-left" ? -1 : 1); S.finish('<div class="api-meta">Tab moved.</div>'); return;
        }
        if (action === "close-others" && S.activeTabId && typeof T.closeOthers === "function") {
          T.closeOthers(S.activeTabId); S.finish('<div class="api-meta">Other tabs closed.</div>'); return;
        }
        if (action === "restore" && typeof T.listClosed === "function" && typeof T.restoreClosed === "function") {
          var closed = T.listClosed() || [];
          var restoredFrom = closed.length ? S.tabIdOf(closed[0]) : null;
          if (closed.length) T.restoreClosed(S.tabIdOf(closed[0]));
          // A restored tab gets a new tabId: carry a rename forward so
          // the next search does not overwrite its custom title.
          if (restoredFrom && S.renamedTabIds[restoredFrom]) {
            try {
              var ga2 = typeof T.getActiveTab === "function" ? T.getActiveTab() : null;
              if (ga2 && S.tabIdOf(ga2)) S.renamedTabIds[S.tabIdOf(ga2)] = true;
            } catch (e2) {}
          }
          S.finish('<div class="api-meta">' + (closed.length ? "Tab restored." : "Nothing recently closed.") + "</div>");
          return;
        }
      } catch (e) {}
    };
    // One delegated click handler on the results overlay for every
    // Phase 1 control rendered as HTML (Save / Send to STAR / tabs /
    // history / source picks). Wired once here, never per-render, so
    // re-rendering the panel cannot stack listeners.
    S.attrOf = function attrOf(el, name) {
      if (!el) return null;
      if (typeof el.getAttribute === "function") {
        try { var v = el.getAttribute(name); if (v !== null && v !== undefined) return v; } catch (e) {}
      }
      if (el.dataset) return el.dataset[name.replace(/^data-/, "").replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); })] || null;
      return null;
    };
    S.resultsClick = function resultsClick(ev) {
      var t = ev && ev.target ? ev.target : null;
      if (!t) return;
      var guard = 0;
      while (t && guard++ < 4) {
        var saveTitle = S.attrOf(t, "data-save-title");
        if (saveTitle !== null && saveTitle !== undefined) {
          var res = G.saveResult({ title: saveTitle, url: S.attrOf(t, "data-save-url") || "",
            text: S.attrOf(t, "data-save-text") || "", source: S.attrOf(t, "data-save-origin") || "manual-search" });
          S.noteSave(res);
          S.setSaveStatus(res.ok ? "Saved to Knowledge — UNVERIFIED. " + (res.cite || "") : "Not saved: " + res.errors.join(" "));
          return;
        }
        var starTitle = S.attrOf(t, "data-star-title");
        if (starTitle !== null && starTitle !== undefined) {
          S.noteStar(G.sendToStar(starTitle, S.attrOf(t, "data-star-url") || "", S.attrOf(t, "data-star-origin") || "MANUAL SEARCH"));
          S.setSaveStatus("Sent to STAR as a reference — you still send it yourself in STAR.");
          return;
        }
        var openMenu = S.attrOf(t, "data-open-menu");
        if (openMenu !== null && openMenu !== undefined) {
          var card = t;
          while (card && card.tagName !== "LI" && card.parentNode) card = card.parentNode;
          if (card && typeof card.querySelector === "function") {
            var existing = card.querySelector(".search-open-chooser");
            if (existing) { existing.remove(); return; }
            var holder = document.createElement("div");
            holder.innerHTML = S.openChooserHtml(S.attrOf(t, "data-open-url") || "", S.attrOf(t, "data-open-title") || "");
            if (holder.firstChild) card.appendChild(holder.firstChild);
          }
          return;
        }
        var openMethod = S.attrOf(t, "data-open-method");
        if (openMethod) {
          var openRes = S.openWithMethod(openMethod, S.attrOf(t, "data-open-url") || "", S.attrOf(t, "data-open-title") || "");
          if (openRes.method === "external") S.setSaveStatus(openRes.note);
          return;
        }
        var tabAction = S.attrOf(t, "data-tab-action");
        if (tabAction) { S.doTabAction(tabAction, t); return; }
        var histAction = S.attrOf(t, "data-history-action");
        if (histAction) { S.doHistoryAction(histAction, t); return; }
        var sourcePick = S.attrOf(t, "data-source-pick");
        if (sourcePick) {
          if (S.select) S.select.value = sourcePick;
          S.updateSourceChip(); S.toggleWebProvider();
          if (S.sourceMenu && S.sourceMenu.classList) S.sourceMenu.classList.add("hidden");
          S.input.focus();
          return;
        }
        t = t.parentNode || null;
      }
    };
  };
})(window);
