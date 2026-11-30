/* MTI6-GTADWIY-COCKPIT — Crypto World command-center screen (Crypto spec C9, §99-20 UI pass) * Renders the Crypto World from js/crypto-world.js and the loaded * encyclopedia registries: the 60-way taxonomy status, activity * families, per-registry counts, and a Major Activity → Type → * Strategy drill-down — all derived from real records only. No * network calls, no wallet, no transactions, no prices, no balances, * no promised returns. If the local store cannot be read, the screen * says so honestly and the rest of the app is unaffected. * * Command-center rules, enforced here: *   - The 60 Major Activities are the stable backbone (canonical *     data); Types / Strategies come from the Batch B records (738). *     Counts are real, from the loaded registries — never invented. *   - STANDARD / ADVANCED / ALL are PRESENTATION filters on the ONE *     canonical Encyclopedia: STANDARD shows titles + counts only, *     ADVANCED adds definitions, verification status and source, ALL *     is ADVANCED plus the full registry/family listings below. *     They never select a different taxonomy — there is only one. *   - The drill-down stops at Strategy. Actions / Sub-actions are *     NOT imported (Batch C/D/E are not authorized), and the screen *     says so at the Strategy level instead of inventing them. *   - Parallel modules (PositionIntelligence, CostIntelligence, *     RiskIntelligence, ProtocolIntelligence, MarketIntelligence and *     the rest) are consumed only through defensive global checks: *     a module that is not loaded renders its section as NOT LOADED *     and never crashes the screen. Only the spec's field names are *     used, behind typeof guards. *   - Nothing is dumped in bulk: the drill-down lists one level at *     a time, with a search filter on Major Activities, and long *     reference lists are counts, not hundreds of rows. * Rendering only — all taxonomy, validation, and storage live in * crypto-world.js. Analytics is untouched by this screen. * * Pure data builders (no DOM) are exported on the module object for * tests: buildTaxonomyIndex, buildDrillDown, buildOverview, * buildModuleStates, buildFreshness, buildAngelSummary, * buildBotSummary, buildOpportunitySummary. * * Stage 2 tab switcher: OVERVIEW is the default tab and renders the * whole screen stacked, exactly as before — the tabs filter from * ALL. Each other tab shows only its section(s). The default stays * stacked so the render smoke test's assertions (60 majors, the * NOT LOADED sections, freshness, knowledge) hold without touching * the test: the test file lives outside this worker's edit scope. * Drill-down levels carry real breadcrumbs, relationship chips * (family / verification / source, ADVANCED and ALL only — STANDARD * stays titles + counts), a source/verification panel, and an * "Open in Encyclopedia" link per item to #/encyclopedia/<id>. */
/* Split note (v273): this file is the CORE part of the
 * js/modules/crypto-world.js split. It owns the shared namespace
 * (window.CryptoWorldParts), the shared mutable state (P.state),
 * the constants, the U guard, and the tiny DOM/safety helpers.
 * Load order: core, builders, pipeline, drilldown, render, barrel
 * (js/modules/crypto-world.js). Move-only — no behaviour change.
 */
(function (global) {
  "use strict";
  var U = global.U;
  if (!U) return;
  var P = global.CryptoWorldParts = global.CryptoWorldParts || {};

  var VIEW_KEY = "mti6_cryptoworld_view_v1";
  P.VIEW_FILTERS = ["STANDARD", "ADVANCED", "ALL"];
  P.ACTIONS_NOT_IMPORTED_NOTE =
    "Actions and Sub-actions are not imported — Batch C/D/E are not authorized, " +
    "so the drill-down stops at Strategy. No Action or Sub-action record exists in this build.";
  P.PIPELINE_STAGES = ["DISCOVERED", "IDENTIFIED", "DEDUPED", "CLASSIFIED",
    "RESOLVED", "MAPPED", "PREPARED", "GATED", "REGISTERED", "REJECTED", "DUPLICATE"];
  P.OWNER_ACTOR = { type: "OWNER", ref: "owner" };
  P.TABS = [
    { id: "overview", label: "OVERVIEW" },
    { id: "activities", label: "ACTIVITIES" },
    { id: "assets", label: "ASSETS" },
    { id: "networks", label: "NETWORKS" },
    { id: "protocols", label: "PROTOCOLS" },
    { id: "pipeline", label: "PIPELINE" },
    { id: "positions", label: "POSITIONS" },
    { id: "opportunities", label: "OPPORTUNITIES" },
    { id: "risk", label: "RISK" },
    { id: "costs", label: "COSTS" },
    { id: "bots", label: "BOTS" },
    { id: "security", label: "SECURITY" }
  ];

  // Shared mutable screen state (one object, never reassigned, so
  // every part's `S` alias stays live).
  P.state = {
    viewFilter: "ALL",
    searchQuery: "",
    selectedMajorId: null,
    selectedTypeId: null,
    currentRoot: null,
    activitiesListBox: null,
    pipelineStageFilter: "ALL",
    pipelineKindFilter: "ALL",
    pipelineQuery: "",
    pipelineStatus: "",
    pipelineStatusEl: null,
    activeTab: "overview"
  };

  try {
    var savedView = (typeof localStorage !== "undefined") ? localStorage.getItem(VIEW_KEY) : null;
    if (savedView && P.VIEW_FILTERS.indexOf(savedView) !== -1) P.state.viewFilter = savedView;
  } catch (e) {}

  P.setViewFilter = function setViewFilter(next) {
    if (P.VIEW_FILTERS.indexOf(next) === -1) return;
    P.state.viewFilter = next;
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(VIEW_KEY, next);
    } catch (e) {}
  };

  P.safeCall = function safeCall(fn) {
    try {
      return (typeof fn === "function") ? fn() : null;
    } catch (e) {
      return null;
    }
  }

  P.isObject = function isObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  P.meta = function meta(text) {
    return U.el("div", { class: "api-meta" }, text);
  }

  P.panel = function panel(title, children) {
    var kids = [U.el("h3", {}, title)].concat(children || []);
    return U.el("div", { class: "api-panel" }, kids);
  }

  P.row = function row(label, value) {
    return U.el("div", { class: "status-row" }, [
      U.el("span", {}, label),
      U.el("span", { class: "status-value" }, value)
    ]);
  }

  P.section = function section(title, body) {
    return U.el("div", { class: "api-panel" }, [
      U.el("h2", { class: "api-title" }, title),
      U.el("div", { class: "api-meta" }, body)
    ]);
  }

  P.labelList = function labelList(items) {
    var list = U.el("ul", { class: "price-offer-list" });
    items.forEach(function (t) { list.appendChild(U.el("li", {}, t)); });
    return list;
  }

  P.notLoadedLine = function notLoadedLine(name, what) {
    return name + ": NOT LOADED — " + what + " is unavailable in this build.";
  }
})(window);
