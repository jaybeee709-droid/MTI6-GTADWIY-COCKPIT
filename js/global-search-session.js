/* MTI6-GTADWIY-COCKPIT — Global Search (bar session): source menu, sessions, history, onion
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

  // attachSession(S): attaches this chunk's bar-session functions onto
  // the per-init state object S (built by the barrel's init()).
  G.attachSession = function (S) {


    // ---- Phase 1 helpers (inside init: they own the bar + panel) -----
    S.selectedSourceId = function selectedSourceId() { return S.select ? String(S.select.value || "auto") : "auto"; };
    S.updateSourceChip = function updateSourceChip() {
      if (!S.stateChip) return;
      var st = G.sourceStateFor(S.selectedSourceId());
      S.stateChip.textContent = st;
      S.stateChip.setAttribute("data-state", st);
    };
    S.populateWebProviders = function populateWebProviders() {
      if (!S.webProviderSelect) return;
      var list = G.webProviders();
      S.webProviderSelect.innerHTML = list.map(function (p) {
        return '<option value="' + S.esc(p.providerId) + '"' + (p.providerId === S.lastProvider ? " selected" : "") + ">" + S.esc(p.displayName || p.providerId) + "</option>";
      }).join("");
    };
    S.toggleWebProvider = function toggleWebProvider() {
      if (!S.webProviderSelect) return;
      var showIt = S.selectedSourceId() === "web" || S.selectedSourceId() === "auto";
      if (S.webProviderSelect.classList) {
        if (showIt) S.webProviderSelect.classList.remove("hidden");
        else S.webProviderSelect.classList.add("hidden");
      }
    };
    // Mobile (≤640px) compact source menu: the select is hidden there
    // and this button + menu replace it, listing the sources with
    // their truthful state. No dead controls: every item picks a source.
    S.renderSourceMenu = function renderSourceMenu() {
      if (!S.sourceMenu) return;
      var sources = [["auto", "Auto (bot picks)"], ["app", "This app"], ["web", "Web"],
        ["crypto", "Crypto"], ["github", "GitHub"], ["news", "News"],
        ["knowledge", "Saved knowledge"], ["encyclopedia", "Encyclopedia"], ["page", "Page (URL)"]];
      S.sourceMenu.innerHTML = sources.map(function (s) {
        return '<button type="button" data-source-pick="' + s[0] + '">' + S.esc(s[1]) + " — " + S.esc(G.sourceStateFor(s[0])) + "</button>";
      }).join("");
    };
    S.currentSessionTemporary = function currentSessionTemporary() {
      if (!S.currentSessionId || !global.SearchTabs || typeof global.SearchTabs.getSession !== "function") return false;
      try {
        var s = global.SearchTabs.getSession(S.currentSessionId);
        return !!(s && (s.temporary === true || s.isTemporary === true));
      } catch (e) { return false; }
    };
    S.openTabForSearch = function openTabForSearch(query, source) {
      if (!global.SearchTabs) return;
      try {
        if (typeof global.SearchTabs.getActiveTab === "function" && typeof global.SearchTabs.updateTab === "function") {
          var active = global.SearchTabs.getActiveTab();
          // Reuse the active tab only when it belongs to the session
          // this search runs in. A specific session is current only
          // for a temporary session in Phase 1 (currentSessionId is
          // null for the default session, where any active tab is
          // reused as before). Without this, the first search in a
          // temporary session overwrote a tab of the previous session
          // instead of opening a tab in the temporary session.
          if (active && S.tabIdOf(active) && (!S.currentSessionId || active.sessionId === S.currentSessionId)) {
            S.activeTabId = S.tabIdOf(active);
            var patch = { query: query, source: source };
            // A tab the user renamed keeps its custom title; every
            // other tab's title tracks its latest search as before.
            if (!S.renamedTabIds[S.tabIdOf(active)]) patch.title = query;
            global.SearchTabs.updateTab(S.tabIdOf(active), patch);
            return;
          }
        }
        if (typeof global.SearchTabs.newTab === "function") {
          var t = global.SearchTabs.newTab({ query: query, source: source, sessionId: S.currentSessionId, title: query });
          if (t && S.tabIdOf(t)) S.activeTabId = S.tabIdOf(t);
          else if (typeof t === "string") S.activeTabId = t;
          else if (typeof global.SearchTabs.getActiveTab === "function") {
            var a2 = global.SearchTabs.getActiveTab();
            if (a2 && S.tabIdOf(a2)) S.activeTabId = S.tabIdOf(a2);
          }
        }
      } catch (e) {}
    };
    S.recordSearchHistory = function recordSearchHistory(query, source) {
      if (!global.SearchHistory || typeof global.SearchHistory.record !== "function") return;
      try {
        global.SearchHistory.record({ query: query, source: source, origin: "MANUAL SEARCH",
          sessionId: S.currentSessionId, temporary: S.currentSessionTemporary() });
      } catch (e) {}
    };
    S.setSaveStatus = function setSaveStatus(text) {
      var el = document.getElementById("global-search-save-status");
      if (el) el.textContent = text;
    };
    // Onion COPY: clipboard when available, else select the address
    // text so the user can copy it by hand. Never a fetch, never a
    // provider call — the address only ever leaves via the clipboard.
    S.copyOnionAddress = function copyOnionAddress() {
      var addrEl = document.getElementById("global-search-onion-address");
      var addr = addrEl ? (addrEl.textContent || "") : "";
      if (!addr) return;
      var done = function () { S.setSaveStatus("Onion address copied — paste it into Tor Browser yourself. This page did not fetch it."); };
      try {
        if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          var p = navigator.clipboard.writeText(addr);
          if (p && typeof p.then === "function") { p.then(done, function () { S.setSaveStatus("Copy failed — select the address text and copy it by hand."); }); return; }
          done(); return;
        }
      } catch (e) {}
      try { if (addrEl && typeof addrEl.select === "function") addrEl.select(); } catch (e2) {}
      S.setSaveStatus("Clipboard is unavailable here — the address text is selected; copy it by hand and paste it into Tor Browser.");
    };
    S.saveOnionReference = function saveOnionReference() {
      var addrEl = document.getElementById("global-search-onion-address");
      var addr = addrEl ? (addrEl.textContent || "") : "";
      if (!addr) { S.setSaveStatus("No onion address to save."); return; }
      var res = G.saveResult({ title: addr, url: addr, text: "Onion service reference saved from manual search. Not fetched, not verified.",
        source: "onion-reference", verificationStatus: "UNVERIFIED" });
      S.noteSave(res);
      if (res.ok) S.setSaveStatus("Saved as UNVERIFIED reference. " + (res.cite || ""));
      else S.setSaveStatus("Not saved: " + res.errors.join(" "));
    };
    // History panel: list + Run again, save-history toggle, temporary
    // session toggle, Clear session, Clear all, Export (explicit
    // download of the JSON, user action only — never automatic).
    S.showHistoryPanel = function showHistoryPanel() {
      var entries = [];
      var enabled = true;
      if (global.SearchHistory) {
        try { enabled = typeof global.SearchHistory.isEnabled === "function" ? global.SearchHistory.isEnabled() : true; } catch (e) {}
        try { entries = typeof global.SearchHistory.list === "function" ? (global.SearchHistory.list() || []) : []; } catch (e) { entries = []; }
      }
      var tempNote = "";
      if (global.SearchTabs && typeof global.SearchTabs.temporaryNote === "function") {
        try { tempNote = global.SearchTabs.temporaryNote() || ""; } catch (e) {}
      }
      // The label must describe effective recording, not just the
      // global flag: in a temporary session nothing is recorded even
      // when history is ON. "Paused" (not "OFF") so the user is not
      // misled into thinking they turned history off.
      var effectiveEnabled = enabled && !S.currentSessionTemporary();
      var saveLabel = effectiveEnabled ? "ON" : (enabled ? "ON — paused in temporary session" : "OFF");
      var body = "<h3>Search history</h3>" +
        '<div class="api-meta">Save history: ' + saveLabel +
        ' · Session: ' + (S.currentSessionTemporary() ? "MTI6 TEMPORARY SESSION" : "default") +
        (tempNote ? " — " + S.esc(tempNote) : "") + "</div>";
      if (!entries.length) body += '<div class="api-meta">No search history recorded.</div>';
      else body += '<ul class="price-offer-list">' + entries.slice(0, 20).map(function (en) {
        return "<li>“" + S.esc(en.query || "") + "” · " + S.esc(en.source || "") +
          ' <button type="button" class="btn btn-ghost btn-sm" data-history-action="run-again" data-history-query="' + S.esc(en.query || "") + '">Run again</button></li>';
      }).join("") + "</ul>";
      body += '<div class="search-history-actions">' +
        '<button type="button" class="btn btn-ghost btn-sm" data-history-action="toggle-save">Save history: ' + (effectiveEnabled ? "ON — turn off" : (enabled ? "Paused in temporary session" : "OFF — turn on")) + "</button> " +
        '<button type="button" class="btn btn-ghost btn-sm" data-history-action="toggle-temp">Temporary session</button> ' +
        '<button type="button" class="btn btn-ghost btn-sm" data-history-action="clear-session">Clear session</button> ' +
        '<button type="button" class="btn btn-ghost btn-sm" data-history-action="clear-all">Clear all</button> ' +
        '<button type="button" class="btn btn-ghost btn-sm" data-history-action="export">Export</button></div>';
      S.finish(body);
    };
  };
})(window);
