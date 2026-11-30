/* MTI6-GTADWIY-COCKPIT — Global Search (bar session): suggestions, tabs strip, workspace header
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

  // attachSuggest(S): attaches this chunk's bar-session functions onto
  // the per-init state object S (built by the barrel's init()).
  G.attachSuggest = function (S) {

    S.hideSuggestions = function hideSuggestions() {
      if (S.suggestionsEl) { S.suggestionsEl.classList.add("hidden"); S.suggestionsEl.innerHTML = ""; }
    };
    S.renderSuggestions = function renderSuggestions(list) {
      if (!S.suggestionsEl) return;
      if (!list || !list.length) { S.hideSuggestions(); return; }
      S.suggestionsEl.innerHTML = '<div class="search-suggestions-head">Suggestions — computed on this device only. Nothing is sent anywhere while you type.</div>' +
        list.map(function (sg) {
          return '<button type="button" class="search-suggestion" role="option" data-suggest-kind="' + S.esc(sg.kind) +
            '" data-suggest-query="' + S.esc(sg.query || "") + '" data-suggest-route="' + S.esc(sg.route || "") + '">' +
            '<span class="search-suggestion-label">' + S.esc(sg.label) + "</span> " +
            '<span class="search-suggestion-detail">' + S.esc(sg.detail || "") + "</span> " +
            '<span class="search-suggestion-source">' + S.esc(sg.sourceLabel) + " · LOCAL</span></button>";
        }).join("");
      S.suggestionsEl.classList.remove("hidden");
    };
    S.updateSuggestions = function updateSuggestions() {
      var text = S.input.value.trim();
      if (text.length < 2) { S.hideSuggestions(); return; }
      var knowledge = [];
      try { knowledge = global.KnowledgeScout ? global.KnowledgeScout.searchKnowledge(text) : []; } catch (e) { knowledge = []; }
      var history = [];
      try { history = global.SearchHistory ? (global.SearchHistory.list() || []) : []; } catch (e) { history = []; }
      var sources = { routes: G.KNOWN_ROUTES, knowledge: knowledge, history: history, encyclopedia: [] };
      S.renderSuggestions(G.buildSuggestions(text, sources));
      S.encyclopediaItems(text).then(function (items) {
        if (S.input.value.trim() !== text) return; // typed on — stale
        if (!items) return;
        sources.encyclopedia = items;
        S.renderSuggestions(G.buildSuggestions(text, sources));
      }).catch(function () {});
    };
    S.footer = function footer() {
      return "<div class=\"search-workspace-footer\"><div id=\"global-search-save-status\" class=\"api-meta\" aria-live=\"polite\"></div>" +
        "<div class=\"search-freshness\">UNVERIFIED where applicable — saved knowledge and web results are not automatically verified truth. News is not automatically verified truth.</div>" +
        "<div class=\"search-angel\">Web security: NOT CONNECTED — no live scanner in this build</div>" +
        "<div><button class=\"btn btn-ghost btn-sm\" type=\"button\" id=\"global-search-history-btn\">History</button> " +
        "<button class=\"btn btn-ghost btn-sm\" type=\"button\" id=\"global-search-close\">Close results</button> " +
        "<a href=\"#/web\" class=\"btn btn-ghost btn-sm\" data-hide=\"1\">Open Web window</a></div></div>";
    };
    // Full-web fallback: the cockpit's own sources are Wikipedia, Hacker
    // News, crypto, GitHub, and saved knowledge — they are NOT a general
    // search engine, so a general query can legitimately return nothing
    // here. These plain links hand the same query to real search engines
    // in the phone's default browser, which is how a browser search box
    // behaves. No fetch, no key, nothing blocked by the page can stop a link.
    // Phase 1: the default Web provider (registry, persisted) comes
    // first; the other providers follow. URLs come from the registry's
    // buildSearchUrl (template + encoding only), never from a guess.
    S.engineLinks = function engineLinks(query) {
      var providers = G.webProviders();
      // The stored default is read fresh (not the init-time copy):
      // the bar's own provider select and Settings → Search & Privacy
      // both persist to the same registry key, so whichever surface
      // changed it last is what orders these links — one default,
      // never two competing ones.
      var def = G.defaultWebProvider();
      var ordered = providers.slice().sort(function (a, b) {
        if (a.providerId === def) return -1;
        if (b.providerId === def) return 1;
        return 0;
      });
      var links = ordered.map(function (p) {
        var url = G.buildWebSearchUrl(p.providerId, query);
        if (!url) return "";
        return "<li><a href=\"" + S.esc(url) + "\" target=\"_blank\" rel=\"noopener noreferrer\">Search " + S.esc(p.displayName || p.providerId) + " for “" + S.esc(query) + "”</a></li>";
      }).join("");
      if (/\b(youtube|video|videos)\b/i.test(query)) {
        var terms = query.replace(/\b(give me|show me|find|youtube|videos?)\b/gi, "").trim() || query;
        links += "<li><a href=\"https://www.youtube.com/results?search_query=" + encodeURIComponent(terms) + "\" target=\"_blank\" rel=\"noopener noreferrer\">Search YouTube for “" + S.esc(terms) + "”</a></li>";
      }
      return "<h3>More on the web (full search) <span class=\"search-origin\">ORIGIN: WEB SEARCH</span></h3><ul class=\"price-offer-list\">" + links + "</ul>";
    };
    // ---- Phase 1 workspace chrome -------------------------------------
    // The tab strip lives INSIDE the results overlay, never as a
    // permanent page element: closing the panel leaves the current
    // screen intact. When the SearchTabs module is absent, a single
    // static tab chip is rendered so the workspace still reads as one.
    // Coordinator assembly fix: the real SearchTabs module identifies
    // tabs by `tabId` (frozen contract); Worker 3's harness stub used
    // `id`. Accept either, preferring tabId, so both shapes work.
    S.tabIdOf = function tabIdOf(t) {
      if (!t) return null;
      return t.tabId || t.id || null;
    };
    S.tabStripHtml = function tabStripHtml(query, source) {
      var strip = "<div class=\"search-tab-strip\" role=\"tablist\" aria-label=\"Search tabs\">";
      var tabs = null;
      if (global.SearchTabs && typeof global.SearchTabs.listTabs === "function") {
        try { tabs = global.SearchTabs.listTabs(S.currentSessionId); } catch (e) { tabs = null; }
      }
      if (tabs && tabs.length) {
        tabs.forEach(function (t) {
          var tid = S.tabIdOf(t);
          var active = S.activeTabId && tid === S.activeTabId;
          strip += '<button type="button" role="tab" class="search-tab' + (active ? " active" : "") + '"' +
            ' data-tab-action="activate" data-tab-id="' + S.esc(tid) + '">' + S.esc(t.title || t.query || query) +
            (t.pinned ? " 📌" : "") +
            ' <span class="search-tab-close" data-tab-action="close" data-tab-id="' + S.esc(tid) + '" aria-label="Close tab">×</span></button>';
        });
      } else {
        strip += '<button type="button" role="tab" class="search-tab active">' + S.esc(query) + "</button>";
      }
      strip += '<button type="button" class="search-tab-new" data-tab-action="new" aria-label="New search tab">+</button>';
      strip += '<button type="button" class="search-tab-menu-btn" data-tab-action="menu" aria-label="Tab actions">Tabs ▾</button>';
      strip += "</div>";
      strip += '<div id="global-search-tabs-menu" class="search-tabs-menu hidden">' +
        '<button type="button" data-tab-action="duplicate">Duplicate</button>' +
        '<button type="button" data-tab-action="pin">Pin / unpin</button>' +
        '<button type="button" data-tab-action="rename">Rename</button>' +
        '<button type="button" data-tab-action="move-left">Move left</button>' +
        '<button type="button" data-tab-action="move-right">Move right</button>' +
        '<button type="button" data-tab-action="close-others">Close others</button>' +
        '<button type="button" data-tab-action="restore">Restore recently closed</button></div>';
      return strip;
    };
    // Inline rename editor (Phase 1 fix-up): the tab's current title
    // prefilled, Save / Cancel buttons. No native prompt() — it is
    // suppressed in some browsers/PWAs and a suppressed prompt made
    // Rename look dead. Flows through the existing delegated
    // resultsClick handler (data-tab-action), so no new listener.
    S.renameRowHtml = function renameRowHtml() {
      var cur = null;
      if (global.SearchTabs && typeof global.SearchTabs.getTab === "function") {
        try { cur = global.SearchTabs.getTab(S.activeTabId); } catch (e) { cur = null; }
      }
      return '<div class="search-rename-row"><label>Tab name <input id="global-search-rename-input" type="text" value="' +
        S.esc(cur ? (cur.title || "") : "") + '" maxlength="60"></label>' +
        ' <button type="button" class="btn btn-ghost btn-sm" data-tab-action="rename-save">Save name</button>' +
        ' <button type="button" class="btn btn-ghost btn-sm" data-tab-action="rename-cancel">Cancel</button></div>';
    };
    S.workspaceHeader = function workspaceHeader(query, source, providerName) {
      // A temporary session hides the other tabs from the strip (the
      // strip lists only the current session's tabs), so say so here:
      // the other tabs are kept, not discarded, and return when this
      // session ends.
      var sessionNote = S.currentSessionTemporary()
        ? " · Session: MTI6 TEMPORARY SESSION — your other tabs are kept and return when this session ends"
        : "";
      return "<div class=\"search-workspace-header\"><div class=\"search-query-header\">Query: “" + S.esc(query) +
        "” · Source: " + S.esc(source) + (providerName ? " · Provider: " + S.esc(providerName) : "") + sessionNote +
        ' · <span class="search-origin">ORIGIN: MANUAL SEARCH</span></div></div>';
    };
    S.finish = function finish(html) {
      var wrapped = S.workspaceHeader(S.lastQuery, S.lastSource, S.lastProvider) + S.tabStripHtml(S.lastQuery, S.lastSource) + html;
      S.show(wrapped + S.footer());
      var close = document.getElementById("global-search-close");
      if (close) close.addEventListener("click", S.hide);
      var histBtn = document.getElementById("global-search-history-btn");
      if (histBtn) histBtn.addEventListener("click", function () { S.showHistoryPanel(); });
      var plainBtn = document.getElementById("global-search-plain-text");
      if (plainBtn) plainBtn.addEventListener("click", function () { S.plainTextOverride = true; S.run(); });
      var copyBtn = document.getElementById("global-search-copy-onion");
      if (copyBtn) copyBtn.addEventListener("click", S.copyOnionAddress);
      var saveOnionBtn = document.getElementById("global-search-save-onion");
      if (saveOnionBtn) saveOnionBtn.addEventListener("click", S.saveOnionReference);
      S.results.querySelectorAll("[data-hide]").forEach(function (el) { el.addEventListener("click", S.hide); });
    };
  };
})(window);
