/* MTI6-GTADWIY-COCKPIT — Crypto Workspace Frame (CW-2; CW-3 core depth; CW-4 trading depth)
 *
 * ONE route (crypto-ws) renders every Crypto World workspace from
 * the Screen Registry (js/crypto-workspace-registry.js) through the
 * ONE shared frame of Master Directive §77:
 *
 *   HEADER      title · current state · source/freshness state ·
 *               STANDARD / ADVANCED / ALL (§4) · the §78 ladder
 *               with this workspace's top rung lit and EXECUTE
 *               DISABLED on every workspace, always.
 *   PRIMARY     the workspace's activity tree — majors -> types ->
 *               strategies drilled down INSIDE the workspace (§91),
 *               context carried by the resolver (§90).
 *   CONTEXT     Networks · Assets · Protocols · Strategies ·
 *               Opportunities · Positions — canonical records only,
 *               entities browsable at last (CW-0 Gap 4).
 *   INTELLIGENCE Costs · Risks · Dependencies · Sources ·
 *               Freshness · Alerts · Bots — engine state, honestly
 *               labelled (UNKNOWN stays UNKNOWN, F-13; risk is
 *               dimensions with evidence, never a score, F-14).
 *   ACTIONS     STAR · Compare · World · Encyclopedia · Graph ·
 *               Source · Simulator — only the controls the registry
 *               row allows (F-5), each bound to its contract:
 *               SOURCE names provenance or the item does not render
 *               as fact (F-16); WHY is structured derivation, never
 *               generated prose (F-17); WORLD never invents
 *               coordinates — no crypto record carries any (F-18);
 *               the Simulator is an honest seat until a §106 engine
 *               exists (F-21).
 *
 * Expansion-gated seats render the F-6 seat frame: what the
 * workspace will be, the verified related material that feeds it
 * today, and the explicit gap. Nothing is invented to fill a seat.
 *
 * CW-3 (registry §5) adds the CORE workspaces' workspace-specific
 * primary content — the Network / Protocol / Asset universes, the
 * Positions & Holdings state, the Risk & Security state, the
 * measured Crypto World health rollup and the Observation
 * Surfaces — derived by CryptoWorkspace.workspaceData().core from
 * the same canonical records and handed-in layer state. The other
 * core surfaces (home, globe, opportunities, positions, security,
 * encyclopedia, bot-ops) keep their existing dedicated screens;
 * nothing here forks them.
 *
 * CW-4 (registry §5) adds the TRADING workspaces' depth the same
 * way: the trading taxonomy in full, venue links only where a
 * protocol's recorded activityRefs create them, CEX Intelligence
 * as a measured absence with its knowledge gap named, and quotes /
 * routes / spreads rendered NOT_CONNECTED — never as figures.
 *
 * View level is a frame-level preference (F-12): one switch, shared
 * by all workspaces, a pure view over the same records.
 */
/* MTI6-GTADWIY-COCKPIT — Crypto Workspace Frame, part: shared helpers, data gathering and frame header
 *
 * Split of js/modules/crypto-workspace.js (v272): this file holds shared helpers, data gathering and frame header.
 * Move-only refactor — no behavior change: same function names, same code,
 * same wording. Classic script (IIFE), like the original.
 *
 * Cross-part calls go through the shared namespace
 * global.CryptoWorkspaceParts (P.<name>), resolved at call time, so the
 * parts load in any order. Each part publishes its functions on that
 * namespace at load; only the barrel (js/modules/crypto-workspace.js)
 * registers the public API (CockpitModules["crypto-ws"]) and it must
 * load last. A part defines nothing if global.U never loaded, exactly
 * as the original file returned early without U.
 */
(function (global) {
  "use strict";
  var U = global.U;
  if (!U) return;
  var P = global.CryptoWorkspaceParts = global.CryptoWorkspaceParts || {};

  var VIEW_KEY = "mti6_crypto_workspace_view_v1";
  var VIEW_LEVELS = ["STANDARD", "ADVANCED", "ALL"];

  function viewLevel() {
    try {
      var v = global.localStorage.getItem(VIEW_KEY);
      if (VIEW_LEVELS.indexOf(v) !== -1) return v;
    } catch (e) {}
    return "STANDARD";
  }
  function setViewLevel(v) {
    try { global.localStorage.setItem(VIEW_KEY, v); } catch (e) {}
  }
  function safeCall(fn) {
    try { var r = fn(); return r === undefined ? null : r; } catch (e) { return null; }
  }
  function meta(text) { return U.el("div", { class: "api-meta" }, text); }
  function panel(title, children) {
    return U.el("section", { class: "api-panel cw2-panel" }, [U.el("h3", {}, title)].concat(children || []));
  }
  function row(label, value) {
    return U.el("div", { class: "status-row" }, [
      U.el("span", {}, label), U.el("span", { class: "status-value" }, value)
    ]);
  }
  function linkBtn(href, label, cls) {
    return U.el("a", { class: "btn " + (cls || "btn-secondary") + " btn-sm", href: href }, label);
  }

  // ---- data gathering -----------------------------------------------------

  async function gather() {
    var inputs = { records: [], opportunities: [], positions: [], costRecords: [],
      riskProfiles: [], alerts: [], assignments: [], graph: null,
      protocolTwins: [], assetTwins: [], riskDimensionNames: [], pipelineStates: [],
      positionSummary: null, alertSummary: null, layerCounts: [], apiUsage: null,
      routerHealth: null,
      loaded: { opportunities: false, positions: false, costs: false, risks: false,
        alerts: false, assignments: false, graph: false } };
    var CW = global.CryptoWorld;
    if (CW) {
      try { await CW.ensureTaxonomyMeta(); } catch (e) {}
      try { inputs.records = await CW.getAllRecords(); } catch (e) { inputs.records = []; }
    }
    if (global.OpportunityIntelligence) {
      var o = safeCall(function () { return global.OpportunityIntelligence.listOpportunities(); });
      if (Array.isArray(o)) { inputs.opportunities = o; inputs.loaded.opportunities = true; }
    }
    if (global.PositionIntelligence) {
      var p = safeCall(function () { return global.PositionIntelligence.listPositions(); });
      if (Array.isArray(p)) { inputs.positions = p; inputs.loaded.positions = true; }
    }
    if (global.CostIntelligence) {
      var c = safeCall(function () { return global.CostIntelligence.getCosts(); });
      if (Array.isArray(c)) { inputs.costRecords = c; inputs.loaded.costs = true; }
    }
    if (global.RiskIntelligence) {
      var r = safeCall(function () { return global.RiskIntelligence.listProfiles(); });
      if (Array.isArray(r)) { inputs.riskProfiles = r; inputs.loaded.risks = true; }
    }
    if (global.AngelSecurity) {
      var a = safeCall(function () { return global.AngelSecurity.listAlerts(); });
      if (Array.isArray(a)) { inputs.alerts = a; inputs.loaded.alerts = true; }
    }
    if (global.CryptoBotAssignments) {
      var as = safeCall(function () { return global.CryptoBotAssignments.listAssignments(); });
      if (Array.isArray(as)) { inputs.assignments = as; inputs.loaded.assignments = true; }
    }
    if (global.WorldEngine && typeof global.WorldEngine.collectGraph === "function") {
      try {
        var res = await global.WorldEngine.collectGraph();
        var g = res && res.graph ? res.graph : (res && res.nodes ? res : null);
        if (g && g.nodes) { inputs.graph = g; inputs.loaded.graph = true; }
      } catch (e) {}
    }
    // CW-3 core-depth hand-ins: the intelligence layers' own
    // derivations over the same canonical identities (twin records,
    // canonical dimension/stage vocabularies, layer summaries) —
    // handed to the resolver, never re-derived from a second source.
    if (global.ProtocolIntelligence) {
      var pt = safeCall(function () { return global.ProtocolIntelligence.listProtocols(); });
      if (Array.isArray(pt)) inputs.protocolTwins = pt;
    }
    if (global.AssetIntelligence) {
      var at = safeCall(function () { return global.AssetIntelligence.listAssets(); });
      if (Array.isArray(at)) inputs.assetTwins = at;
    }
    if (global.RiskIntelligence) {
      var dn = safeCall(function () { return global.RiskIntelligence.canonicalDimensions(); });
      if (Array.isArray(dn)) inputs.riskDimensionNames = dn;
    }
    if (global.OpportunityIntelligence) {
      var pst = safeCall(function () { return global.OpportunityIntelligence.PIPELINE_STATES; });
      if (Array.isArray(pst)) inputs.pipelineStates = pst;
    }
    if (global.PositionIntelligence) {
      var psum = safeCall(function () { return global.PositionIntelligence.summary(); });
      if (psum) inputs.positionSummary = psum;
    }
    if (global.AngelSecurity) {
      var asum = safeCall(function () { return global.AngelSecurity.summary(); });
      if (asum) inputs.alertSummary = asum;
    }
    if (global.GlobeIntelligence) {
      var lc = safeCall(function () { return global.GlobeIntelligence.listLayers(); });
      if (Array.isArray(lc)) {
        inputs.layerCounts = lc.map(function (l) {
          return { id: l.id, count: l.count, state: l.state };
        });
      }
    }
    if (global.ApiRegistry) {
      var au = safeCall(function () { return global.ApiRegistry.getUsage(); });
      if (Array.isArray(au)) inputs.apiUsage = au;
    }
    if (global.ProviderRouter) {
      var rh = safeCall(function () { return global.ProviderRouter.health(); });
      if (rh) inputs.routerHealth = rh;
    }
    return inputs;
  }

  // ---- header ---------------------------------------------------------------

  function ladderStrip(ws) {
    var LADDER = global.CryptoWorkspaceRegistry.LADDER;
    var topIdx = LADDER.indexOf(ws.ladderTop);
    var strip = U.el("div", { class: "cw2-ladder", "aria-label": "Action control ladder" });
    LADDER.forEach(function (rung, i) {
      var cls = "cw2-rung";
      var label = rung;
      if (rung === "EXECUTE") { cls += " cw2-rung--disabled"; label = "EXECUTE — DISABLED"; }
      else if (i <= topIdx) cls += " cw2-rung--top";
      else cls += " cw2-rung--locked";
      strip.appendChild(U.el("span", { class: cls }, label));
    });
    return strip;
  }

  function breadcrumb(ws, trail) {
    var bar = U.el("nav", { class: "mti6-breadcrumb", "aria-label": "Workspace trail" });
    function sep() { return U.el("span", { class: "mti6-breadcrumb__sep" }, ">"); }
    (trail || [{ label: "Crypto World", href: "#/crypto-world" },
      { label: ws.title, href: global.CryptoWorkspaceRegistry.hrefFor(ws) }]).forEach(function (c, i, all) {
      if (i > 0) bar.appendChild(sep());
      if (c.href && i < all.length - 1) bar.appendChild(U.el("a", { href: c.href }, c.label));
      else bar.appendChild(U.el("span", {}, c.label));
    });
    return bar;
  }

  // Publish this part's functions for the other parts (and the barrel).
  P.U = U;
  P.VIEW_KEY = VIEW_KEY;
  P.VIEW_LEVELS = VIEW_LEVELS;
  P.viewLevel = viewLevel;
  P.setViewLevel = setViewLevel;
  P.safeCall = safeCall;
  P.meta = meta;
  P.panel = panel;
  P.row = row;
  P.linkBtn = linkBtn;
  P.gather = gather;
  P.ladderStrip = ladderStrip;
  P.breadcrumb = breadcrumb;
})(window);
