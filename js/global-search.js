/* MTI6-GTADWIY-COCKPIT — Global search bar with source toggle (V2)
 * Split barrel: one search bar in the app shell, visible on EVERY screen,
 * with a toggle next to it. The toggle does NOT switch the browser app —
 * a web page cannot do that. What it switches is WHERE the bots look.
 * Universal Search Phase 1 (manual search only): local suggestions,
 * Crypto World search, web providers, tabs/sessions/history, and an
 * honest NOT_CONNECTED state wherever no source is connected. The pure
 * helpers now live in the sibling classic scripts loaded before this file
 * in sw.js APP_SHELL order (js/global-search-*.js), all registering on
 * the shared window.__MTI6GlobalSearch namespace; the bar's session
 * functions live there too, attached onto the per-init state object S
 * (the same pattern as the js/modules/globe.js split). This barrel keeps
 * init() — it builds S, attaches the siblings, wires the bar — and the
 * public surface (GlobalSearch). Move-only split — no behavior change.
 * See git history for the full notes of the original header.
 */
(function (global) {
  "use strict";
  var G = global.__MTI6GlobalSearch;
  if (!G) return;

  // init(): the bar's per-load session. S carries the DOM refs and
  // session state the old init() kept as locals; the sibling attach*
  // functions hang the session functions on S. Order matches the
  // original init(): lookups, early return, state, then wiring.
  function init() {
    var S = {
      input: document.getElementById("global-search-input"),
      btn: document.getElementById("global-search-btn"),
      select: document.getElementById("global-search-source"),
      results: document.getElementById("global-search-results")
    };
    if (!S.input || !S.btn || !S.results) return;
    // Phase 1 bar controls (added in index.html; every access guarded
    // so older stubs that lack them keep working).
    S.newTabBtn = document.getElementById("global-search-new-tab");
    S.barStarBtn = document.getElementById("global-search-star-btn");
    S.stateChip = document.getElementById("global-search-source-state");
    S.webProviderSelect = document.getElementById("global-search-web-provider");
    S.sourceBtn = document.getElementById("global-search-source-btn");
    S.sourceMenu = document.getElementById("global-search-source-menu");
    S.suggestionsEl = document.getElementById("global-search-suggestions");
    // Workspace state: tabs/sessions/history live in the sibling
    // modules when loaded; these fields only track which tab/session
    // this bar is currently working in.
    S.currentSessionId = null;
    S.previousSessionId = null;
    S.activeTabId = null;
    // Tabs the user renamed by hand: the next search must not
    // overwrite the custom title with the query (see openTabForSearch).
    // Keyed by tabId; carried forward when a renamed tab is restored.
    S.renamedTabIds = {};
    S.plainTextOverride = false;
    S.lastQuery = "";
    S.lastSource = "auto";
    S.lastProvider = G.defaultWebProvider();
    S.suggestTimer = undefined;
    G.attachUi(S);
    G.attachSuggest(S);
    G.attachSession(S);
    G.attachTabs(S);
    G.attachRun(S);
    G.attachWiring(S);


    S.btn.addEventListener("click", S.run);
    S.input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); S.run(); }
      if (e.key === "Escape") { S.hideSuggestions(); }
    });
    // Stage 2 fix-up (Nov 14, 2026, Defect 1): the results panel must
    // close on route change. Result links and the footer link hide it
    // via [data-hide], but sidebar / quick-nav / STAR navigation changes
    // the hash without touching the panel, so it used to persist across
    // navigation until the page was reloaded. This listener closes it on
    // every hashchange. It lives here (the panel's owner) — the router in
    // app.js is not touched.
    window.addEventListener("hashchange", S.hide);
    // Lets other screens (e.g. the dashboard search) hand a query to the
    // top bar instead of dead-ending, so every search box behaves like a
    // browser search: local first, web when nothing local matches.
    global.GlobalSearch.runSearch = function (q) {
      S.input.value = q || "";
      if (S.select) S.select.value = "auto";
      S.run();
      try { window.scrollTo(0, 0); } catch (e) {}
    };
    // §50 (P1.4): the open-method performer, exposed for the same
    // reason as runSearch — it owns this bar's tab/session state.
    global.GlobalSearch.openWithMethod = S.openWithMethod;
  }


  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  global.GlobalSearch = { isUrl: G.isUrl, isYouTube: G.isYouTube, stripTags: G.stripTags, pickSource: G.pickSource, searchCryptoWorld: G.searchCryptoWorld, CRYPTO_SEARCH_MAX_PER_SOURCE: G.CRYPTO_SEARCH_MAX_PER_SOURCE, CRYPTO_SEARCH_MAX_TOTAL: G.CRYPTO_SEARCH_MAX_TOTAL,
    // UNIVERSAL SEARCH — PHASE 1 exports (manual search only).
    parsePrefix: G.parsePrefix, classifyInput: G.classifyInput, isFinancialAction: G.isFinancialAction,
    walletWarningFor: G.walletWarningFor, sourceStateFor: G.sourceStateFor,
    webProviders: G.webProviders, defaultWebProvider: G.defaultWebProvider, buildWebSearchUrl: G.buildWebSearchUrl,
    saveResult: G.saveResult, sendToStar: G.sendToStar,
    // Phase 1 completion (P1.3/P1.4): local suggestions builder and
    // the open-method descriptors. openWithMethod itself is attached
    // by init (it owns the bar's session state), like runSearch.
    buildSuggestions: G.buildSuggestions, openMethodChoices: G.openMethodChoices,
    ONION_LABEL: G.ONION_LABEL, TOR_REQUIRED: G.TOR_REQUIRED,
    lastSaveResult: null, lastStarSend: null, lastExportJson: null, lastOpenMethod: null };
})(window);
