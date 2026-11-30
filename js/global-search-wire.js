/* MTI6-GTADWIY-COCKPIT — Global Search (bar session): bar wiring, suggestions delegation, source menu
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

  // attachWiring(S): attaches this chunk's bar-session functions onto
  // the per-init state object S (built by the barrel's init()).
  G.attachWiring = function (S) {

    if (S.results && typeof S.results.addEventListener === "function") S.results.addEventListener("click", S.resultsClick);
    // Suggestions live outside the results panel; same delegation
    // pattern. A route suggestion navigates; any other suggestion
    // fills the bar and runs that search as plain text.
    if (S.suggestionsEl && typeof S.suggestionsEl.addEventListener === "function") {
      S.suggestionsEl.addEventListener("click", function (ev) {
        var t = ev && ev.target ? ev.target : null;
        var guard = 0;
        while (t && guard++ < 4) {
          var kind = S.attrOf(t, "data-suggest-kind");
          if (kind) {
            var route = S.attrOf(t, "data-suggest-route");
            var sq = S.attrOf(t, "data-suggest-query");
            S.hideSuggestions();
            if (kind === "route" && route) {
              try { location.hash = "#/" + route; } catch (e) {}
              return;
            }
            if (sq) { S.input.value = sq; S.plainTextOverride = true; S.run(); }
            return;
          }
          t = t.parentNode || null;
        }
      });
    }
    if (typeof S.input.addEventListener === "function") {
      S.input.addEventListener("input", function () {
        if (S.suggestTimer) clearTimeout(S.suggestTimer);
        S.suggestTimer = setTimeout(S.updateSuggestions, 120);
      });
    }
    // The source menu is a sibling of the results panel, not inside
    // it, so its data-source-pick buttons never bubbled to
    // resultsClick and menu clicks were dead while the combobox
    // worked. Delegate the same handler on the menu itself
    // (delegation survives renderSourceMenu() replacing innerHTML
    // on every open; per-button listeners would not).
    if (S.sourceMenu && typeof S.sourceMenu.addEventListener === "function") S.sourceMenu.addEventListener("click", S.resultsClick);
    if (S.select) S.select.addEventListener("change", function () { S.updateSourceChip(); S.toggleWebProvider(); });
    if (S.webProviderSelect) S.webProviderSelect.addEventListener("change", function () {
      S.lastProvider = S.webProviderSelect.value || S.lastProvider;
      if (global.SearchProviders && typeof global.SearchProviders.setDefaultWebProvider === "function") {
        try { global.SearchProviders.setDefaultWebProvider(S.lastProvider); } catch (e) {}
      }
    });
    if (S.newTabBtn) S.newTabBtn.addEventListener("click", function () {
      S.doTabAction("new", S.newTabBtn);
      try { S.input.focus(); } catch (e) {}
    });
    if (S.barStarBtn) S.barStarBtn.addEventListener("click", function () {
      if (global.StarOverlay && typeof global.StarOverlay.open === "function") {
        try { global.StarOverlay.open(); } catch (e) {}
      }
    });
    if (S.sourceBtn) S.sourceBtn.addEventListener("click", function () {
      S.renderSourceMenu();
      if (S.sourceMenu && S.sourceMenu.classList) S.sourceMenu.classList.toggle("hidden");
    });
    S.populateWebProviders();
    S.updateSourceChip();
    S.toggleWebProvider();
    S.renderSourceMenu();
  };
})(window);
