/* MTI6-GTADWIY-COCKPIT — Crypto Workspace Frame, part: seat frame, live data and render
 *
 * Split of js/modules/crypto-workspace.js (v272): this file holds seat frame, live data and render.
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
  // ---- seat frame (F-6) ---------------------------------------------------------

  var GATE_NOTES = {
    "gamefi": "family-gamefi-socialfi-media exists in Batch A with ZERO majors; a title scan of all 738 Batch B records finds 0 game/gaming records and no GameFi entities exist. GameFi intelligence is crypto-economic only and stays separate from the deferred GTADWIY game; game state never becomes financial truth.",
    "socialfi": "family-gamefi-socialfi-media exists with ZERO majors; 0 social/creator records exist in Batch B and no SocialFi entities exist.",
    "ai-compute": "No standalone AI/Compute major exists. The seat reads the related canonical material named in the registry — the Decentralized Compute Provision type and its strategies under DePIN & Decentralized Compute, and the GPU Mining type under Mining — which stay owned by their home majors (§99). It never presents DePIN compute records as if an AI/Compute taxonomy existed, and never fabricates compute availability.",
    "modular": "family-modular-zk exists with ZERO majors; no taxonomy records describe modular infrastructure (execution / settlement / data-availability / sequencing). The entity side shows the recorded L2 networks; the taxonomy gap is stated, not filled.",
    "identity": "family-privacy-identity exists with ZERO majors; 0 identity/credential/attestation records exist and no entities exist. The stricter §51 privacy boundary applies from the first record: private identity data never becomes ordinary World Engine data."
  };

  function seatPrimary(ws, data) {
    var kids = [
      P.U.el("span", { class: "mti6-badge mti6-badge--unknown" }, "EXPANSION-GATED SEAT"),
      P.meta(GATE_NOTES[ws.workspaceId] || "No canonical Major Activity exists for this workspace."),
      P.meta("A seat graduates only through the governed discovery pipeline plus a separate owner decision — never by a screen build, and never by inventing an activity to fill it.")
    ];
    if (data.relatedRecords.length) {
      kids.push(P.U.el("h4", {}, "Related canonical material (read-only, owned by its home majors)"));
      data.relatedRecords.forEach(function (r) { kids.push(P.recordLine(r, 0)); });
    }
    if (data.entities.networks.length) {
      kids.push(P.U.el("h4", {}, "Recorded entity context"));
      data.entities.networks.forEach(function (r) { kids.push(P.recordLine(r, 0)); });
    }
    if (!data.relatedRecords.length && !data.entities.networks.length) {
      kids.push(P.meta("Related canonical material: NONE recorded. The seat is empty because the records do not exist — not because a feed failed."));
    }
    return P.panel("Primary — Seat", kids);
  }

  // ---- render -------------------------------------------------------------------

  // Live Data (v92, Capability Router): normalized observations
  // for this workspace's recorded protocols/networks/assets,
  // loaded ONLY on the owner's explicit tap. Observations render
  // beside canonical identity and never rewrite it; every line
  // names the provider that actually answered, with observed /
  // retrieved times and freshness. Yields render the §22
  // capability-gap card — no data faked, nothing subscribed.
  function liveDataPanel(ws, data) {
    var results = P.U.el("div", { class: "cw2-live-results" }, []);
    var loadBtn = P.U.el("button", { class: "btn btn-primary btn-sm", type: "button" }, "Load live data");
    var yieldsBtn = P.U.el("button", { class: "btn btn-secondary btn-sm", type: "button" }, "Yields live data");
    function renderResult(res, subjectLabel) {
      if (!res) { results.appendChild(P.meta(subjectLabel + ": the capability failed unexpectedly — no data shown.")); return; }
      if (res.observations && res.observations.length) {
        res.observations.slice(0, 4).forEach(function (o) {
          results.appendChild(P.row(subjectLabel,
            o.value + (o.unit ? " " + o.unit : "") + " · SOURCE: " + res.provider +
            " · observed " + (o.observedAt || "not stated") + " · retrieved " + (res.retrievedAt || "not stated") +
            " · " + res.freshnessState + (res.fallbackPosition > 0 ? " · fallback position " + res.fallbackPosition : "")));
        });
        if (res.observations.length > 4) results.appendChild(P.meta(subjectLabel + ": + " + (res.observations.length - 4) + " more observations from " + res.provider + "."));
      } else {
        results.appendChild(P.meta(subjectLabel + ": NO DATA — " + (res.note || "no provider answered") +
          (res.failures && res.failures.length ? " Chain: " + res.failures.map(function (f) { return f.provider + " (" + f.failureState + ")"; }).join(" → ") + "." : "")));
      }
    }
    loadBtn.addEventListener("click", function () {
      var CD = global.CryptoData;
      results.innerHTML = "";
      if (!CD || typeof CD.protocol !== "function") {
        results.appendChild(P.meta("Live data is NOT_CONNECTED — the Capability Router did not load (NOT_LOADED), so no provider was asked."));
        return;
      }
      results.appendChild(P.meta("Asking the capability router for this workspace's recorded protocols, chains and DEX pairs…"));
      var jobs = [];
      data.entities.protocols.forEach(function (rec) {
        jobs.push(CD.protocol(rec.id).then(function (res) { renderResult(res, "Protocol " + (rec.title || rec.id)); }).catch(function () { renderResult(null, "Protocol " + (rec.title || rec.id)); }));
      });
      data.entities.networks.forEach(function (rec) {
        jobs.push(CD.chain(rec.id).then(function (res) { renderResult(res, "Chain " + (rec.title || rec.id)); }).catch(function () { renderResult(null, "Chain " + (rec.title || rec.id)); }));
      });
      var dexTried = 0;
      data.entities.assets.forEach(function (rec) {
        if (dexTried >= 6) return;
        var ai = null;
        try { ai = (global.AssetIntelligence && typeof global.AssetIntelligence.getAsset === "function") ? global.AssetIntelligence.getAsset(rec.id) : null; } catch (e) {}
        if (ai && ai.contractAddress) {
          dexTried++;
          jobs.push(CD.dexPairsForToken(ai.contractAddress, ai.networkId).then(function (res) { renderResult(res, "DEX pairs " + (rec.title || rec.id)); }).catch(function () { renderResult(null, "DEX pairs " + (rec.title || rec.id)); }));
        }
      });
      if (!dexTried) {
        results.appendChild(P.meta("No recorded token contract addresses in this workspace's scope — DEX pair lookup not attempted (identity anchors are never guessed)."));
      }
      Promise.all(jobs).then(function () {
        results.appendChild(P.meta("Done — observations above are the providers' current answers, labelled with source and freshness; canonical records are unchanged by them."));
      });
    });
    yieldsBtn.addEventListener("click", function () {
      var CD = global.CryptoData;
      results.innerHTML = "";
      if (!CD || typeof CD.yields !== "function") {
        results.appendChild(P.meta("The yields capability did not load (NOT_LOADED)."));
        return;
      }
      CD.yields(ws.workspaceId).then(function (gap) {
        results.appendChild(P.meta(gap.gap));
        (gap.currentFreeOptions || []).forEach(function (o) { results.appendChild(P.row("Free option", o)); });
        results.appendChild(P.row("Limitation", gap.limitation));
        results.appendChild(P.row("Paid option (not subscribed)", gap.paidOption));
        results.appendChild(P.row("Expected benefit", gap.expectedBenefit));
        results.appendChild(P.meta("OWNER DECISION REQUIRED (§22) — no yield data is faked and no subscription is created automatically."));
      });
    });
    return P.panel("Live Data", [
      P.meta("Live observations load only on tap, through the Capability Router (Free-First Fallback Directive): DefiLlama free endpoints for protocol/chain TVL, DexScreener for DEX pairs where a token contract address is recorded. TVL is the provider's aggregate under its own methodology — labelled, never presented as a balance or on-chain-verified."),
      P.U.el("div", { class: "price-input-row" }, [loadBtn, yieldsBtn]),
      results
    ]);
  }

  async function render(root) {
    root.innerHTML = "";
    var REG = global.CryptoWorkspaceRegistry;
    var CW = global.CryptoWorkspace;
    if (!REG || !CW) {
      root.appendChild(P.panel("Crypto Workspace", [P.meta("The workspace registry or derivation layer did not load — NOT LOADED, not empty.")]));
      return;
    }
    var param = typeof global.CockpitRouteParam === "string" ? global.CockpitRouteParam : "";
    var parts = param.split("/").filter(Boolean);
    var wsParam = parts[0] || "";
    var routeContext = parts[1] ? decodeURIComponent(parts[1]) : null;
    var ws = REG.WORKSPACES.filter(function (w) { return w.param === wsParam; })[0] || null;
    if (!ws) {
      root.appendChild(P.panel("Workspace not found", [
        P.meta("No workspace is registered under \"" + wsParam + "\". The registry holds " + REG.WORKSPACES.length + " workspaces; nothing was guessed."),
        P.linkBtn("#/crypto-world", "Back to Crypto World")
      ]));
      return;
    }
    var level = P.viewLevel();
    var inputs = await P.gather();
    var data = CW.workspaceData(ws.workspaceId, inputs);

    // §83 context: the route carries it, else the session context if
    // it resolves inside this workspace.
    var contextId = routeContext || null;
    if (contextId) CW.setContext(contextId);
    else {
      var sess = CW.getContext();
      if (sess) {
        var res0 = CW.resolveActivity(sess, inputs.records);
        if (res0 && res0.found && (res0.primaryWorkspace === ws.workspaceId ||
          (res0.secondaryWorkspaces || []).indexOf(ws.workspaceId) !== -1)) contextId = sess;
      }
    }
    var contextRec = contextId ? (inputs.records.filter(function (r) { return r && r.id === contextId; })[0] || null) : null;
    var resolution = contextId ? CW.resolveActivity(contextId, inputs.records) : null;
    var trail = resolution && resolution.found ? resolution.trail : null;

    // CW-9: publish the structured context to STAR. Every Crypto
    // World workspace STAR keeps is published here — workspace,
    // majors, scope, costs, risks, sources — so STAR, the Tribes
    // and the Simulator all answer from the same selection.
    // Session-only (StarContext is in-memory); a reload clears it.
    if (global.StarContext && typeof global.StarContext.setFromWorkspace === "function") {
      try { global.StarContext.setFromWorkspace(ws, data); } catch (e) {}
    }

    // HEADER (F-1)
    var typeTotal = 0, stratTotal = 0;
    data.majors.concat(data.sharedMajors).forEach(function (t) { typeTotal += t.typeCount; stratTotal += t.strategyCount; });
    var entTotal = data.entities.networks.length + data.entities.assets.length + data.entities.protocols.length;
    var stateLine = ws.gated
      ? "EXPANSION-GATED — no canonical Major Activity exists for this workspace"
      : data.majors.length + " primary Major Activities · " + typeTotal + " Types · " + stratTotal +
        " Strategies · " + entTotal + " entities in recorded scope · " + data.sources.verifiedCount + " verified";
    var header = P.U.el("div", { class: "mti6-screen-header" }, [
      P.U.el("span", { class: "mti6-screen-header__icon" }, "💱"),
      P.U.el("h1", { class: "mti6-screen-header__title" }, ws.title),
      P.U.el("p", { class: "mti6-screen-header__desc" }, stateLine),
      P.U.el("div", { class: "mti6-screen-header__status" }, [
        P.U.el("span", { class: "mti6-badge mti6-badge--read-only" }, "WORKSPACE FRAME — CW-2"),
        P.U.el("span", { class: "mti6-badge mti6-badge--unverified" }, ws.status111),
        P.U.el("span", { class: "mti6-badge" }, "SOURCE: " + (data.sources.names.join(", ") || "NONE RECORDED"))
      ])
    ]);
    root.appendChild(header);
    root.appendChild(P.breadcrumb(ws, trail));
    root.appendChild(P.ladderStrip(ws));
    root.appendChild(P.meta("Execution capability: EXECUTION DISABLED — the ladder shows the highest rung this workspace's own controls may reach (" +
      ws.ladderTop + "); OWNER APPROVAL and EXECUTE live only in owner-gated pipeline surfaces."));

    // View-level switch (F-9..F-12)
    var switcher = P.U.el("div", { class: "price-input-row cw2-views", role: "group", "aria-label": "View level" });
    P.VIEW_LEVELS.forEach(function (v) {
      var b = P.U.el("button", { class: "btn " + (v === level ? "btn-primary" : "btn-secondary") + " btn-sm", type: "button" }, v);
      b.addEventListener("click", function () { P.setViewLevel(v); render(root); });
      switcher.appendChild(b);
    });
    switcher.appendChild(P.U.el("span", { class: "api-meta" }, "View level changes how much of the SAME records is shown — never which truth (F-12)."));
    root.appendChild(switcher);

    if (ws.gated) {
      root.appendChild(seatPrimary(ws, data));
      P.intelligencePanels(ws, data, contextRec, inputs).forEach(function (p) {
        if (p.querySelector("h3") && p.querySelector("h3").textContent === "Sources") root.appendChild(p);
      });
      var seatActions = P.actionPanels(ws, data, contextRec, inputs);
      if (seatActions.encyclopedia) root.appendChild(seatActions.encyclopedia);
      return;
    }

    // PRIMARY
    var primary = P.primaryPanel(ws, data, level, contextId, inputs);
    if (primary) root.appendChild(primary);

    // CW-3 core depth: workspace-specific primary content for the
    // core workspaces (registry §5); null for every other workspace.
    var core3Panel = P.corePanel(ws, data, level);
    if (core3Panel) root.appendChild(core3Panel);

    // CW-4 trading depth: workspace-specific primary content for
    // the trading workspaces (registry §5); null elsewhere.
    var trading4Panel = P.tradingPanel(ws, data, level);
    if (trading4Panel) root.appendChild(trading4Panel);

    // CW-5 yield depth: workspace-specific primary content for
    // the yield workspaces (registry §5); null elsewhere.
    var yield5Panel = P.yieldPanel(ws, data, level);
    if (yield5Panel) root.appendChild(yield5Panel);

    // CW-6 routing + derivatives depth: workspace-specific
    // primary content for the routing and derivatives workspaces
    // (registry §5); null elsewhere.
    var cw6PanelEl = P.cw6Panel(ws, data, level);
    if (cw6PanelEl) root.appendChild(cw6PanelEl);

    // CW-7 infrastructure depth: workspace-specific primary
    // content for the five non-gated infrastructure workspaces
    // (registry §5); null for the three gated seats and
    // everywhere else.
    var infraPanelEl = P.infraPanel(ws, data, level);
    if (infraPanelEl) root.appendChild(infraPanelEl);

    // CW-8 specialized depth: workspace-specific primary
    // content for the nine non-gated specialized workspaces
    // (registry §5); null for the two gated seats (gamefi,
    // socialfi) and everywhere else.
    var specPanelEl = P.specPanel(ws, data, level);
    if (specPanelEl) root.appendChild(specPanelEl);

    // CONTEXT + INTELLIGENCE — STANDARD shows the F-9 essentials;
    // ADVANCED/ALL show every panel. Same data at every level.
    var ctx = P.contextPanels(ws, data);
    var intel = P.intelligencePanels(ws, data, contextRec, inputs);
    if (level === "STANDARD") {
      ctx.forEach(function (p) { root.appendChild(p); });
      intel.forEach(function (p) {
        var t = p.querySelector("h3") ? p.querySelector("h3").textContent : "";
        if (t === "Costs" || t === "Risks" || t === "Sources") root.appendChild(p);
      });
    } else {
      ctx.forEach(function (p) { root.appendChild(p); });
      intel.forEach(function (p) { root.appendChild(p); });
    }

    // LIVE DATA (v92): workspaces whose recorded scope includes
    // protocols or networks get the router-backed panel.
    if (ws.entityKinds.indexOf("protocols") !== -1 || ws.entityKinds.indexOf("networks") !== -1) {
      root.appendChild(liveDataPanel(ws, data));
    }

    // ACTIONS (F-5): only the controls the registry row allows.
    var actionsBar = P.U.el("div", { class: "cw2-actions", role: "group", "aria-label": "Workspace actions" });
    var actionPanelsById = P.actionPanels(ws, data, contextRec, inputs);
    var inspector = P.U.el("div", { class: "cw2-inspector" });
    function addToggle(id, label, panelEl) {
      if (!panelEl) return;
      panelEl.hidden = true;
      panelEl.setAttribute("data-action-panel", id);
      inspector.appendChild(panelEl);
      var b = P.U.el("button", { class: "btn btn-secondary btn-sm", type: "button", "aria-expanded": "false", "data-action": id }, label);
      b.addEventListener("click", function () {
        panelEl.hidden = !panelEl.hidden;
        b.setAttribute("aria-expanded", panelEl.hidden ? "false" : "true");
      });
      actionsBar.appendChild(b);
    }
    if (ws.actions.indexOf("star") !== -1) {
      var starBtn = P.U.el("button", { class: "btn btn-primary btn-sm", type: "button", "data-action": "star" }, "STAR");
      starBtn.addEventListener("click", function () {
        if (global.StarOverlay && typeof global.StarOverlay.open === "function") global.StarOverlay.open();
        else P.U.toast("STAR did not load — reload and try again.");
      });
      actionsBar.appendChild(starBtn);
    }
    addToggle("compare", "Compare", actionPanelsById.compare);
    addToggle("world", "World", actionPanelsById.world);
    addToggle("encyclopedia", "Encyclopedia", actionPanelsById.encyclopedia);
    addToggle("graph", "Graph", actionPanelsById.graph);
    addToggle("source", "Source", actionPanelsById.source);
    addToggle("why", "Why?", actionPanelsById.why);
    addToggle("simulator", "Simulator", actionPanelsById.simulator);
    root.appendChild(actionsBar);
    root.appendChild(inspector);
    root.appendChild(P.meta("Workspace " + ws.workspaceId + " · route #/crypto-ws/" + ws.param +
      " · frame generated from the Screen Registry (F-26) · data derived from canonical records + the World Engine, the same derivation every surface shares (§103)."));
  }
  // Publish this part's functions for the other parts (and the barrel).
  P.GATE_NOTES = GATE_NOTES;
  P.seatPrimary = seatPrimary;
  P.liveDataPanel = liveDataPanel;
  P.render = render;
})(window);
