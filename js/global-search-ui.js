/* MTI6-GTADWIY-COCKPIT — Global Search (bar session): result rendering, open methods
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

  // attachUi(S): attaches this chunk's bar-session functions onto
  // the per-init state object S (built by the barrel's init()).
  G.attachUi = function (S) {

    // Test-visible last-action records (set only once the export
    // object below exists; init can run before it when the document
    // is already loaded, so guard).
    S.noteSave = function noteSave(res) { if (global.GlobalSearch) global.GlobalSearch.lastSaveResult = res; };
    S.noteStar = function noteStar(res) { if (global.GlobalSearch) global.GlobalSearch.lastStarSend = res; };
    S.noteExport = function noteExport(json) { if (global.GlobalSearch) global.GlobalSearch.lastExportJson = json; };
    S.noteOpen = function noteOpen(res) { if (global.GlobalSearch) global.GlobalSearch.lastOpenMethod = res; };

    S.show = function show(html) { S.results.innerHTML = html; S.results.classList.remove("hidden"); };
    S.hide = function hide() { S.results.classList.add("hidden"); S.results.innerHTML = ""; };
    S.esc = function esc(s) {
      return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    };
    // Phase 1: every result section carries a visible ORIGIN label, and
    // external (API/web) sections flag wallet-link patterns (§32).
    // opts: { origin, external }. Existing callers pass the origin.
    S.section = function section(title, items, renderItem, opts) {
      if (!items.length) return "";
      var o = opts || {};
      var origin = o.origin ? ' <span class="search-origin">ORIGIN: ' + S.esc(o.origin) + "</span>" : "";
      return "<h3>" + S.esc(title) + origin + "</h3><ul class=\"price-offer-list\">" + items.map(function (it, i) {
        var html = renderItem(it, i);
        if (o.external && G.walletWarningFor(html)) {
          html = html.replace("</li>", ' <span class="wallet-warning">Wallet link — opening does not connect a wallet or sign anything</span></li>');
          if (html.indexOf("wallet-warning") === -1) html += ' <span class="wallet-warning">Wallet link — opening does not connect a wallet or sign anything</span>';
        }
        return html;
      }).join("") + "</ul>";
    };
    // Per-result actions: Save to Knowledge + Send to STAR. Values are
    // escaped into data attributes; the click delegation below reads
    // them back. Nothing here executes anything.
    S.acts = function acts(title, url, origin, text) {
      return ' <button type="button" class="btn btn-ghost btn-sm search-save-btn" data-save-title="' + S.esc(title) +
        '" data-save-url="' + S.esc(url || "") + '" data-save-origin="' + S.esc(origin || "MANUAL SEARCH") +
        '" data-save-text="' + S.esc(String(text || "").slice(0, 200)) + '">Save</button>' +
        ' <button type="button" class="btn btn-ghost btn-sm search-star-btn" data-star-title="' + S.esc(title) +
        '" data-star-url="' + S.esc(url || "") + '" data-star-origin="' + S.esc(origin || "MANUAL SEARCH") + '">Send to STAR</button>';
    };
    // §18 (P1.2) ONE uniform result card for every source: title,
    // domain (external results), snippet, type, origin and a
    // verification chip on EVERY card; a date appears ONLY when the
    // source actually provides one. Actions: the title link opens
    // (internally or externally), plus Save / Send to STAR, plus the
    // §50 open-method chooser for external results. o: { title, url,
    // internal, type, snippet, origin, verification, date, domain,
    // text }.
    S.domainOf = function domainOf(url) {
      var m = /^[a-z][a-z0-9+.-]*:\/\/([^\/:?#]+)/i.exec(String(url || ""));
      return m ? m[1] : "";
    };
    S.resultCard = function resultCard(o) {
      // External titles link only when the URL is a web address:
      // result URLs arrive from remote providers (a Hacker News
      // story URL is user-submitted upstream), and esc() cannot
      // neutralise a "javascript:" scheme inside an href — the card
      // still renders, unlinked, with the title as plain text.
      var titleHtml;
      if (o.url && o.internal) {
        titleHtml = '<a href="' + S.esc(o.url) + '" class="global-result-link search-card-title" data-hide="1">' + S.esc(o.title) + "</a>";
      } else if (o.url && G.isUrl(o.url)) {
        titleHtml = '<a href="' + S.esc(o.url) + '" class="search-card-title" target="_blank" rel="noopener noreferrer">' + S.esc(o.title) + "</a>";
      } else {
        titleHtml = '<span class="search-card-title">' + S.esc(o.title) + "</span>";
      }
      var domain = o.domain || (o.internal ? "" : S.domainOf(o.url));
      return '<li class="search-card" data-search-card="1">' +
        '<div class="search-card-head">' + titleHtml + "</div>" +
        '<div class="search-card-meta">' +
          '<span class="search-card-type">' + S.esc(o.type || "Result") + "</span>" +
          (domain ? ' <span class="search-card-domain">' + S.esc(domain) + "</span>" : "") +
          ' <span class="search-card-origin">ORIGIN: ' + S.esc(o.origin || "MANUAL SEARCH") + "</span>" +
          ' <span class="search-card-verification" data-verification="' + S.esc(o.verification || "UNVERIFIED") + '">' + S.esc(o.verification || "UNVERIFIED") + "</span>" +
          (o.date ? ' <span class="search-card-date">' + S.esc(o.date) + "</span>" : "") +
        "</div>" +
        '<div class="search-card-snippet">' + S.esc(o.snippet || "") + "</div>" +
        '<div class="search-card-actions">' +
          S.acts(o.title, o.url || "", o.origin || "MANUAL SEARCH", o.text !== undefined ? o.text : (o.snippet || o.title)) +
          (o.url && !o.internal ? S.openActs(o.url, o.title) : "") +
        "</div></li>";
    };
    // §50 (P1.4): the "Open ▾" button on external cards + the chooser
    // row it toggles. The methods and their honest labels come from
    // openMethodChoices() so no surface can invent different wording.
    S.openActs = function openActs(url, title) {
      return ' <button type="button" class="btn btn-ghost btn-sm search-open-btn" data-open-menu="1" data-open-url="' + S.esc(url || "") + '" data-open-title="' + S.esc(title || "") + '">Open ▾</button>';
    };
    S.openChooserHtml = function openChooserHtml(url, title) {
      var methods = G.openMethodChoices();
      return '<div class="search-open-chooser" role="group" aria-label="Choose how to open">' +
        '<span class="api-meta">Open this result:</span> ' + methods.map(function (m) {
          return '<button type="button" class="btn btn-ghost btn-sm" data-open-method="' + m.id + '" data-open-url="' + S.esc(url) + '" data-open-title="' + S.esc(title || "") + '">' + S.esc(m.label) + "</button>";
        }).join(" ") +
        '<div class="api-meta">' + S.esc(methods[0].note) + " " + S.esc(methods[2].note) + "</div></div>";
    };
    S.openedTabHtml = function openedTabHtml(url, title, temporary) {
      return "<h3>" + S.esc(title || url) + "</h3>" +
        '<div class="api-meta">' + (temporary ? "MTI6 TEMPORARY SESSION — " : "") +
        "This address is kept as a search tab in this workspace. MTI6 is a workspace and a launcher, not a browser: the page is not embedded and was not fetched here.</div>" +
        '<ul class="price-offer-list"><li><a href="' + S.esc(url) + '" target="_blank" rel="noopener noreferrer">Open externally</a>' +
        S.acts(title || url, url, "MANUAL SEARCH", title || url) + "</li></ul>";
    };
    S.openWithMethod = function openWithMethod(method, url, title) {
      var res = { method: method, url: String(url || ""), ok: false, note: "" };
      if (!/^https?:\/\//i.test(res.url)) {
        res.note = "Only web addresses (http/https) can be opened.";
        S.noteOpen(res);
        return res;
      }
      if (method === "external") {
        var opened = false;
        try {
          if (typeof global.open === "function") opened = !!global.open(res.url, "_blank", "noopener,noreferrer");
        } catch (e) {}
        res.ok = true;
        res.note = opened
          ? "Opened in an external browser tab."
          : "External open requested — if no tab appeared, your browser may have blocked the popup; the result link itself also opens externally.";
        S.noteOpen(res);
        return res;
      }
      var T = global.SearchTabs;
      if (!T || typeof T.newTab !== "function") {
        res.note = "Search tabs did not load — use the external tab instead.";
        S.noteOpen(res);
        return res;
      }
      try {
        if (method === "temporary" && !S.currentSessionTemporary()) {
          S.previousSessionId = S.currentSessionId;
          var s = null;
          if (typeof T.createSession === "function") s = T.createSession(T.TEMPORARY_LABEL || "MTI6 TEMPORARY SESSION", { temporary: true });
          if (s && (s.sessionId || s.id)) S.currentSessionId = s.sessionId || s.id;
          else if (typeof s === "string") S.currentSessionId = s;
          if (typeof T.setTemporary === "function" && S.currentSessionId) T.setTemporary(S.currentSessionId, true);
        }
        var nt = T.newTab({ navigationType: "url", currentUrl: res.url,
          title: title || res.url, source: "page", sessionId: S.currentSessionId });
        if (nt && S.tabIdOf(nt)) S.activeTabId = S.tabIdOf(nt);
        res.ok = !!nt;
        res.note = nt
          ? (method === "temporary"
              ? "Kept as a tab in a MTI6 TEMPORARY SESSION — no history is recorded for it, and the page itself still opens externally when you choose."
              : "Kept as a tab in this workspace. MTI6 does not embed pages — open it externally when you are ready.")
          : "Could not open a new tab (tab limit reached?).";
        S.noteOpen(res);
        if (nt) S.finish(S.openedTabHtml(res.url, title, method === "temporary"));
        return res;
      } catch (e) {
        res.note = "Open failed: " + e.message;
        S.noteOpen(res);
        return res;
      }
    };
  };
})(window);
