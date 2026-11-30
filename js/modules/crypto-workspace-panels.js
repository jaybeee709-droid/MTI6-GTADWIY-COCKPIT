/* MTI6-GTADWIY-COCKPIT — Crypto Workspace Frame, part: context, intelligence and action panels
 *
 * Split of js/modules/crypto-workspace.js (v272): this file holds context, intelligence and action panels.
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
  if (!global.U) return;
  var P = global.CryptoWorkspaceParts = global.CryptoWorkspaceParts || {};
  // ---- context panels --------------------------------------------------------

  function entityPanel(kindLabel, records, totals, ws) {
    var kids = [];
    if (!records.length) {
      kids.push(P.meta("No " + kindLabel.toLowerCase() + " records are in this workspace's recorded scope — the canonical universe holds " +
        totals + "; a record appears here only through a recorded link, never by name matching."));
      return P.panel(kindLabel, kids);
    }
    records.forEach(function (r) {
      kids.push(P.U.el("div", { class: "cw2-rec cw2-rec--i0" }, [
        P.U.el("a", { href: "#/encyclopedia/" + encodeURIComponent(r.id), class: "cw2-rec-link" }, r.title || r.id),
        P.U.el("span", { class: "cw2-rec-state" }, (r.verificationStatus || "UNKNOWN") +
          (r.networkRef ? " · on " + r.networkRef : "") +
          (Array.isArray(r.networkRefs) && r.networkRefs.length ? " · " + r.networkRefs.length + " networks" : "") +
          (Array.isArray(r.activityRefs) ? " · " + r.activityRefs.length + " activities" : ""))
      ]));
    });
    kids.push(P.meta("Identity records only — no prices, balances or live state are attached to an identity (F-8). Source: " +
      (records[0].source || "not recorded") + " · " + (records[0].importBatch || "batch not recorded") + "."));
    return P.panel(kindLabel + " (" + records.length + ")", kids);
  }

  function contextPanels(ws, data) {
    var out = [];
    if (ws.entityKinds.indexOf("networks") !== -1) out.push(entityPanel("Networks", data.entities.networks, data.entities.totals.networks, ws));
    if (ws.entityKinds.indexOf("assets") !== -1) out.push(entityPanel("Assets", data.entities.assets, data.entities.totals.assets, ws));
    if (ws.entityKinds.indexOf("protocols") !== -1) out.push(entityPanel("Protocols", data.entities.protocols, data.entities.totals.protocols, ws));
    var stratCount = 0, typeCount = 0;
    data.majors.concat(data.sharedMajors).forEach(function (t) { typeCount += t.typeCount; stratCount += t.strategyCount; });
    out.push(P.panel("Strategies", [P.meta(typeCount + " Types · " + stratCount +
      " Strategies in this workspace's primary scope — drilled down in Primary above, defined in the Encyclopedia (F-19).")]));
    var opp = data.opportunities;
    var oppKids = [P.meta(!opp.loaded
      ? "OpportunityIntelligence did not load — opportunity state is NOT LOADED, not zero."
      : opp.records.length
        ? opp.records.length + " recorded opportunit" + (opp.records.length === 1 ? "y" : "ies") + " in scope. The pipeline tops at PREPARED — never EXECUTED."
        : "0 opportunities recorded in this workspace's scope (" + opp.total + " recorded platform-wide). Zero is a measured empty, not a feed failure.")];
    // CW-3: when records exist, the panel shows the real pipeline
    // counted by recorded stage (platform-wide derivation) — stages
    // and counts only, never an invented record.
    var pipe = data.core && data.core.pipeline;
    if (opp.loaded && pipe && pipe.total > 0) {
      oppKids.push(P.U.el("h4", {}, "Pipeline by recorded stage (platform-wide)"));
      pipe.states.forEach(function (s) {
        if (pipe.byStage[s]) oppKids.push(P.row(s, String(pipe.byStage[s])));
      });
      oppKids.push(P.meta("Terminal stage PREPARED — the pipeline never reaches EXECUTED."));
    }
    out.push(P.panel("Opportunities", oppKids));
    var pos = data.positions;
    out.push(P.panel("Positions", [P.meta(!pos.loaded
      ? "PositionIntelligence did not load — position state is NOT LOADED, not zero."
      : pos.records.length
        ? pos.records.length + " recorded position(s). Positions are recorded relationships — no balance, value or gain/loss is derived here."
        : "No recorded positions. Empty means empty: no position source is connected and no holding is inferred.")]));
    return out;
  }

  // ---- intelligence panels ---------------------------------------------------

  function intelligencePanels(ws, data, contextRec, inputs) {
    var out = [];
    // Costs (F-13)
    var costKids = [];
    if (!data.costs.loaded) costKids.push(P.meta("CostIntelligence did not load — cost state is NOT LOADED."));
    else if (!ws.costClasses.length) costKids.push(P.meta("This workspace prices nothing — the Cost Engine renders no classes for it (registry row)."));
    else {
      data.costs.classes.forEach(function (c) {
        costKids.push(P.row("Cost class " + c.code + (c.engineKind ? " (" + c.engineKind + ")" : ""),
          c.state === "RECORDED" ? c.records.length + " recorded" : "UNKNOWN"));
      });
      costKids.push(P.meta("UNKNOWN is a rendered state, never silently zero; a total including an UNKNOWN component would be labelled partial (F-13). No cost values are invented for this workspace."));
    }
    out.push(P.panel("Costs", costKids));
    // Risks (F-14)
    var riskKids = [];
    if (!data.risks.loaded) riskKids.push(P.meta("RiskIntelligence did not load — risk state is NOT LOADED."));
    else if (!ws.riskDimensions.length) riskKids.push(P.meta("No risk dimensions are registered for this workspace."));
    else {
      data.risks.dimensions.forEach(function (d) {
        riskKids.push(P.row("Risk " + (d.expandedAll ? d.code
          : d.code + (d.dimension ? " (" + d.dimension + ")" : " (no canonical dimension recorded)")),
          data.risks.profiles.length ? d.assessed + " profile(s) assess it" : "NO RECORDED PROFILE"));
      });
      riskKids.push(P.meta("Risk renders as dimensions with evidence — no single score, no unexplained colour (F-14). " +
        data.risks.profiles.length + " risk profile(s) are recorded platform-wide."));
    }
    out.push(P.panel("Risks", riskKids));
    // Dependencies (F-15 / §70)
    var depKids = [];
    if (!data.graphLoaded) depKids.push(P.meta("The World Engine graph did not load — dependency state is NOT LOADED."));
    else if (!contextRec) depKids.push(P.meta("Select a Major Activity or an entity above to see its recorded World Engine relationships: WHAT DOES THIS DEPEND ON? · WHAT DEPENDS ON THIS? — answered with recorded edges only."));
    else {
      var deps = global.CryptoWorkspace.dependenciesFor(inputs.graph, contextRec);
      if (!deps.length) depKids.push(P.meta("No World Engine edges are recorded for " + (contextRec.title || contextRec.id) +
        " — 'not recorded', never a guess. (Protocol records carry no graph node kind yet; their recorded network/activity references are listed in Context.)"));
      else {
        deps.forEach(function (d) {
          depKids.push(P.row((d.direction === "out" ? "→ " : "← ") + d.type, d.label + " (" + d.nodeId + ")"));
        });
        depKids.push(P.meta(deps.length + " recorded relationship(s) for " + (contextRec.title || contextRec.id) + " — World Engine graph, the one derivation every surface shares (§103)."));
      }
    }
    out.push(P.panel("Dependencies", depKids));
    // Sources (F-16)
    out.push(P.panel("Sources", [
      P.meta("Every factual item in this workspace names its source or does not render as fact (F-16)."),
      P.row("Sources of the records shown", data.sources.names.length ? data.sources.names.join(", ") : "none recorded"),
      P.row("Records shown", String(data.sources.shownCount)),
      P.row("Verified among shown", data.sources.verifiedCount + " — all canonical records are UNVERIFIED until an owner verification process promotes them")
    ]));
    // Freshness (F-8)
    out.push(P.panel("Freshness", [P.meta("Canonical identity is durable and carries no live freshness; observations carry source + observed/retrieved time + freshness state per source class (§86). Live observations for this workspace load on explicit request in the Live Data panel (Capability Router) — they are never merged into canonical identity and nothing here is presented as current market state unless a labelled observation says so.")]));
    // Alerts (§82)
    var alertKids = [];
    if (!data.alerts.loaded) alertKids.push(P.meta("AngelSecurity did not load — alert state is NOT LOADED."));
    else if (!data.alerts.records.length) alertKids.push(P.meta("NO_ALERTS in this workspace's scope (" + data.alerts.total + " recorded platform-wide). Red is reserved for meaningful active alarms (§82); none are recorded."));
    else data.alerts.records.forEach(function (a) {
      alertKids.push(P.row(a.title || a.id || "alert", (a.state || a.status || "RECORDED") + ""));
    });
    out.push(P.panel("Alerts", alertKids));
    // Bots (F-4)
    var botKids = [];
    if (!data.bots.loaded) botKids.push(P.meta("CryptoBotAssignments did not load — bot state is NOT LOADED."));
    else {
      data.bots.roles.forEach(function (r) {
        botKids.push(P.row("Role " + r.code, r.assignments.length
          ? r.assignments.length + " recorded assignment(s)"
          : "no recorded assignment"));
      });
      botKids.push(P.meta("Assignments are records on persistent Tribe principals — roles are assignments, never identity replacements (§62). Workers active: 0 — NOT_CONNECTED (no worker runtime exists)."));
    }
    out.push(P.panel("Bots", botKids));
    return out;
  }

  // ---- action panels -----------------------------------------------------------

  function actionPanels(ws, data, contextRec, inputs) {
    var panels = {};
    var REG = global.CryptoWorkspaceRegistry;
    if (ws.actions.indexOf("world") !== -1) {
      panels.world = P.panel("World (§71)", [
        P.meta("This workspace's recorded Globe lens is " + ws.worldLayer + ". Geographic rendering happens ONLY where a record carries legitimate location data — no crypto record carries coordinates, so WORLD resolves context (the Globe's CRYPTO layer + this workspace's lens) and states the no-geography fact rather than placing a protocol, token or abstract entity at invented coordinates."),
        P.linkBtn("#/globe", "Open the World Globe")
      ]);
    }
    if (ws.actions.indexOf("encyclopedia") !== -1) {
      panels.encyclopedia = P.panel("Encyclopedia (§72)", [
        P.meta("Definitions live in the Encyclopedia only; this workspace never copies definition text into a second store (F-19)."),
        P.linkBtn(contextRec ? "#/encyclopedia/" + encodeURIComponent(contextRec.id) : "#/encyclopedia",
          contextRec ? "Open " + (contextRec.title || contextRec.id) + " in the Encyclopedia" : "Open the Encyclopedia")
      ]);
    }
    if (ws.actions.indexOf("graph") !== -1) {
      var gKids = [];
      if (!data.graphLoaded) gKids.push(P.meta("The World Engine graph did not load — NOT LOADED."));
      else if (!contextRec) gKids.push(P.meta("Select a Major Activity or an entity to open its dependency graph (F-15)."));
      else {
        var deps = global.CryptoWorkspace.dependenciesFor(inputs.graph, contextRec);
        var outs = deps.filter(function (d) { return d.direction === "out"; });
        var ins = deps.filter(function (d) { return d.direction === "in"; });
        gKids.push(P.U.el("h4", {}, "WHAT DOES THIS DEPEND ON?"));
        if (outs.length) outs.forEach(function (d) { gKids.push(P.row(d.type, d.label)); });
        else gKids.push(P.meta("Not recorded."));
        gKids.push(P.U.el("h4", {}, "WHAT DEPENDS ON THIS?"));
        if (ins.length) ins.forEach(function (d) { gKids.push(P.row(d.type, d.label)); });
        else gKids.push(P.meta("Not recorded."));
        if (contextRec.registry === "protocols") {
          gKids.push(P.meta("Recorded references on the protocol record itself: networks [" +
            (contextRec.networkRefs || []).join(", ") + "] · activities [" +
            (contextRec.activityRefs || []).join(", ") + "] — shown from the record, not from graph edges."));
        }
      }
      panels.graph = P.panel("Graph (§70)", gKids);
    }
    if (ws.actions.indexOf("source") !== -1) {
      var sKids = [P.meta("Provenance for what this workspace shows (F-16): SOURCE · ORIGINAL SOURCE · DISCOVERED THROUGH · OBSERVED AT · RETRIEVED AT · FRESHNESS · VERIFICATION STATE. Canonical records carry source + import batch; observed/retrieved times exist on live observations, which load on explicit request in the Live Data panel through the Capability Router and render with their answering provider named.")];
      if (contextRec) {
        sKids.push(P.row("Selected record", contextRec.title || contextRec.id));
        sKids.push(P.row("Source", contextRec.source || "not recorded"));
        sKids.push(P.row("Imported by", contextRec.importBatch || "not recorded"));
        sKids.push(P.row("Verification state", contextRec.verificationStatus || "UNKNOWN"));
      } else {
        sKids.push(P.meta("Sources across the shown records: " + (data.sources.names.join(", ") || "none recorded") + ". Select a record to see its own provenance."));
      }
      panels.source = P.panel("Source (§59)", sKids);
    }
    if (ws.actions.indexOf("compare") !== -1) {
      panels.compare = P.panel("Compare (§68)", [P.meta("Compare operates on like-for-like objects over normalized dimensions (cost, risk, liquidity, dependencies, freshness, source coverage). No compare engine is built in this package — the control renders its honest gated state rather than a dead button dressed as live (F-5).")]);
    }
    if (ws.actions.indexOf("simulator") !== -1) {
      // CW-9: the simulator entry point. No simulation engine
      // exists, so this panel renders the structured simulation
      // brief from the STAR context STAR is keeping for this
      // workspace — context only, labelled SIMULATED / NOT
      // EXECUTED, no outcome modelled, nothing written anywhere.
      var simBrief = null;
      if (global.StarContext && typeof global.StarContext.simulationBrief === "function") {
        try { simBrief = global.StarContext.simulationBrief(); } catch (e) { simBrief = null; }
      }
      panels.simulator = P.panel("Simulator (§67)", [P.meta(simBrief ||
        (ws.simulatorTemplate
          ? "Template named by the registry for this workspace: " + ws.simulatorTemplate + ". SIMULATOR NOT BUILT — no §106 simulation engine exists in this build, so no inputs are collected and no outcome is modelled. The opportunity pipeline's SIMULATED stage is a record state, not a model. Any future simulation renders SIMULATED · NOT EXECUTED and writes nothing into canonical financial state (F-21)."
          : "The registry names no simulator template for this workspace."))]);
    }
    // WHY (F-17) rides with the Source contract — structured, never prose.
    var wKids = [];
    if (contextRec) {
      wKids.push(P.row("Result", (contextRec.title || contextRec.id) + " is shown in " + ws.title));
      wKids.push(P.row("Because", "it is a canonical record in this workspace's registry scope (primary/secondary mapping, CW-1 §2)"));
      wKids.push(P.row("Source", contextRec.source || "not recorded"));
      wKids.push(P.row("Derivation", "Screen Registry mapping over canonical records — no inference, no name matching"));
      wKids.push(P.row("Freshness", "Canonical identity (durable); no live observation attached"));
      wKids.push(P.row("Verification", contextRec.verificationStatus || "UNKNOWN"));
    } else {
      wKids.push(P.meta("WHY answers for a selected record: source → derivation → freshness → verification, assembled from provenance + relationships (F-17). Select a Major Activity or an entity above."));
    }
    panels.why = P.panel("Why? (§69)", wKids);
    return panels;
  }

  // Publish this part's functions for the other parts (and the barrel).
  P.entityPanel = entityPanel;
  P.contextPanels = contextPanels;
  P.intelligencePanels = intelligencePanels;
  P.actionPanels = actionPanels;
})(window);
