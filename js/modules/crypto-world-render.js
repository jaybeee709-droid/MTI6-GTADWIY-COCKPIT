/* MTI6-GTADWIY-COCKPIT — Crypto World screen, part 5/6 of the
 * js/modules/crypto-world.js split (v273). Classic script: load
 * AFTER js/modules/crypto-world-core.js and BEFORE
 * js/modules/crypto-world.js (the barrel), in this order:
 *   crypto-world-core.js crypto-world-builders.js crypto-world-pipeline.js crypto-world-drilldown.js crypto-world-render.js crypto-world.js
 * render() — assembles the 12-tab Crypto World screen from the
 * builders, the pipeline panel, and the drill-down list.
 * NOTE: render() has a LOCAL `var chip`
 * (workspace status label, orig. line 1290) shadowing the drill-down
 * chip() helper — it is left bare here, never rewritten to P.chip.
 * render() is one indivisible function, so this part is ~26.5KB —
 * ~1.5KB over the ~25KB guideline (same accepted overage as the
 * proxy split: well under use.ai's 32KB wall; splitting the function
 * would be a restructure, not a move).
 * Move-only split — no behaviour, wording, or public-API change.
 * Cross-module calls resolve through window.CryptoWorldParts at
 * call time; shared state lives in CryptoWorldParts.state.
 */
(function (global) {
  "use strict";
  var U = global.U;
  if (!U) return;
  var P = global.CryptoWorldParts;
  if (!P || !P.state) return; // core must have loaded first
  var S = P.state;

  P.render = async function render(root) {
    S.currentRoot = root;
    S.activitiesListBox = null;
    root.innerHTML = "";
    root.appendChild(global.ScreensNav ? global.ScreensNav.renderDots("crypto-world") : U.el("div", {}, ""));

    var CW = global.CryptoWorld;
    var records = [];
    var storeNote = null;
    try {
      if (CW) {
        await CW.ensureTaxonomyMeta();
        records = await CW.getAllRecords();
      }
    } catch (e) {
      storeNote = "Local registry store could not be read on this device — counts below are unavailable, not zero by proof.";
    }
    var counts = CW ? CW.countByRegistry(records) : {};
    var metaRec = null;
    try { metaRec = CW ? await CW.getTaxonomyMeta() : null; } catch (e) { metaRec = null; }
    metaRec = metaRec || (CW ? CW.defaultTaxonomyMeta() : { expectedCategoryCount: 60, importedCategoryCount: 0, status: "TAXONOMY_IMPORT_PENDING" });

    var index = P.buildTaxonomyIndex(records);
    var overview = P.buildOverview(records, counts, metaRec);

    // Screen header (Stage 1 primitives): taxonomy status and real
    // record counts as badges — colour + text label, never colour
    // alone. IMPORTED is deliberately not green: imported is not
    // verified, so it takes the muted unverified variant.
    var taxBadgeClass = metaRec.status === "TAXONOMY_IMPORTED" ? "mti6-badge--unverified" : "mti6-badge--unknown";
    root.appendChild(
      U.el("div", { class: "mti6-screen-header" }, [
        U.el("span", { class: "mti6-screen-header__icon" }, "💱"),
        U.el("h1", { class: "mti6-screen-header__title" }, "MTI6 Crypto World"),
        U.el("p", { class: "mti6-screen-header__desc" },
          "Part 1 maps the Crypto World so Star can later answer what an asset can do, " +
          "which protocols support an activity, and what the risks are. Mapping an opportunity " +
          "is not promising income: prices, yields, and positions can gain or lose."),
        U.el("div", { class: "mti6-screen-header__status" }, [
          U.el("span", { class: "mti6-badge mti6-badge--read-only" }, "REGISTRY FOUNDATION — READ ONLY"),
          U.el("span", { class: "mti6-badge " + taxBadgeClass }, String(metaRec.status).replace(/_/g, " ")),
          U.el("span", { class: "mti6-badge" }, overview.majors + " / " + overview.taxonomyExpected + " MAJOR ACTIVITIES"),
          U.el("span", { class: "mti6-badge" }, overview.totalRecords + " RECORDS")
        ]),
        U.el("div", { class: "mti6-screen-header__actions" }, [
          U.el("a", { class: "btn btn-primary btn-sm", href: "#/encyclopedia" }, "📖 Open the Crypto Encyclopedia")
        ])
      ])
    );

    // Tab switcher. OVERVIEW (the default) renders the whole screen
    // stacked; each other tab narrows to its section(s).
    var tabBar = U.el("div", { class: "mti6-tabs", role: "tablist" });
    P.TABS.forEach(function (tab) {
      var btn = U.el("button", {
        class: "mti6-tab" + (S.activeTab === tab.id ? " mti6-tab--active" : ""),
        type: "button",
        role: "tab",
        "aria-selected": S.activeTab === tab.id ? "true" : "false"
      }, tab.label);
      btn.addEventListener("click", function () {
        if (S.activeTab === tab.id) return;
        S.activeTab = tab.id;
        if (S.currentRoot) P.render(S.currentRoot);
      });
      tabBar.appendChild(btn);
    });
    root.appendChild(tabBar);

    if (storeNote) root.appendChild(U.el("div", { class: "api-meta" }, storeNote));

    // Sections are collected with their tab tag, then appended per
    // the active tab: OVERVIEW shows everything, any other tab shows
    // only its own sections.
    var sections = [];
    function addSection(tab, el) {
      sections.push({ tab: tab, el: el });
    }

    // ---- 1. Overview -----------------------------------------------------
    var overviewKids = [
      P.meta("Command center over the loaded Crypto World registries. Every count below is real — from the records actually loaded, never invented."),
      P.row("Major Activities (canonical backbone)", String(overview.majors) + " / " + overview.taxonomyExpected),
      P.row("Types", String(overview.types)),
      P.row("Strategies", String(overview.strategies)),
      P.row("Records verified against a cited source", String(overview.verified) + " of " + overview.totalRecords),
      P.row("Taxonomy status", String(overview.taxonomyStatus).replace(/_/g, " ")),
      P.row("Assets / Chains / Protocols (registry records)",
        (counts.assets || 0) + " / " + (counts.chains || 0) + " / " + (counts.protocols || 0)),
      P.row("Positions (registry records)", String(counts.positions || 0)),
      P.row("Risks (registry records)", String(counts.risks || 0))
    ];
    addSection("overview", P.panel("Overview", overviewKids));

    // ---- 1b. World contents (owner directive, 2026-11-22) --------------
    // The 24 named Crypto World contents, rendered from js/worlds.js
    // so the list can never drift from the canonical declaration.
    // The rule decides anything the list does not name.
    var W = global.Worlds;
    if (W && W.CRYPTO_WORLD && Array.isArray(W.CRYPTO_WORLD.contents)) {
      var worldKids = [
        P.meta("Crypto World contains everything crypto only. The 24 named contents below are the owner's directive of 2026-11-22, in order."),
        P.labelList(W.CRYPTO_WORLD.contents),
        P.meta(W.SIMPLE_RULE ? W.SIMPLE_RULE.cryptoWorld : "Crypto = Crypto World"),
        P.meta(W.CRYPTO_WORLD.membershipRule || ""),
        P.meta("Note: the 24 above are the named contents. The rule decides anything not named — if it is fundamentally a crypto activity, it belongs in Crypto World. So Mining, Prediction Markets, GameFi, SocialFi, DeSci and ReFi remain Crypto World under the rule, not under the list. Anything that makes money and is NOT crypto belongs in Earnings (#/earn).")
      ];
      addSection("overview", P.panel("💱 Crypto World — contents", worldKids));
    } else {
      addSection("overview", P.panel("💱 Crypto World — contents", [
        P.meta("Worlds: NOT LOADED — the Crypto World contents are unavailable in this build.")
      ]));
    }

    // ---- 2. Activities drill-down ----------------------------------------
    var activitiesPanel = U.el("div", { class: "api-panel" }, [
      U.el("h3", {}, "Activities — Major Activities, Types & Strategies"),
      P.meta("One canonical Encyclopedia. STANDARD / ADVANCED / ALL change how much detail this panel shows — never which taxonomy: STANDARD shows titles + counts only, ADVANCED adds definitions, verification status and source. Tap a Major Activity to list its Types; tap a Type to list its Strategies."),
      U.el("div", { class: "price-input-row" }, P.VIEW_FILTERS.map(function (f) { return P.filterButton(f, S.viewFilter === f); }))
    ]);
    var searchInput = U.el("input", {
      class: "cw-filter-input", type: "search", placeholder: "Filter Major Activities by name…",
      value: S.searchQuery, "aria-label": "Filter Major Activities by name"
    });
    searchInput.addEventListener("input", function () {
      S.searchQuery = searchInput.value || "";
      S.selectedMajorId = null;
      S.selectedTypeId = null;
      P.renderActivitiesList(index);
    });
    activitiesPanel.appendChild(U.el("div", { class: "price-input-row" }, [searchInput]));
    S.activitiesListBox = U.el("div", {});
    activitiesPanel.appendChild(S.activitiesListBox);
    addSection("activities", activitiesPanel);

    // ---- 2b. Workspaces index (CW-2, additive) ---------------------------
    // The two-level §92 navigation: groups -> workspaces, generated
    // from the Screen Registry (F-26) so this menu and the taxonomy
    // can never drift apart. Seats carry their EXPANSION-GATED
    // marker — visible, so the universe's shape is honest, but
    // never styled as live workspaces.
    var REG = global.CryptoWorkspaceRegistry;
    if (REG) {
      var wsKids = [P.meta("All " + REG.WORKSPACES.length + " registered workspaces by group. Workspaces on the shared frame (CW-2) render their registry scope over the same canonical records; the design-time §111 status is shown as recorded in the CW-1 registry — a frame surface is not data integration, and EXECUTION is DISABLED on every workspace.")];
      REG.GROUPS.forEach(function (g) {
        wsKids.push(U.el("h4", {}, g.label));
        REG.byGroup(g.id).forEach(function (w) {
          var chip = w.gated ? "EXPANSION-GATED SEAT"
            : w.route === "crypto-ws" ? "WORKSPACE FRAME (CW-2) · design status: " + w.status111
            : w.status111;
          wsKids.push(U.el("div", { class: "status-row" }, [
            U.el("a", { href: REG.hrefFor(w), class: "cw2-rec-link" }, w.title),
            U.el("span", { class: "status-value" }, chip)
          ]));
        });
      });
      addSection("activities", P.panel("Workspaces — the 56 registered surfaces", wsKids));
    }

    // ---- 3. 60-WAY TAXONOMY (preserved from the Part 1 screen) -----------
    var verifiedMajorCount = records.filter(function (r) { return r.level === "MAJOR_ACTIVITY" && r.verificationStatus === "VERIFIED"; }).length;
    var taxonomyNote = metaRec.status === "TAXONOMY_IMPORTED"
      ? "The 60 canonical Major Activities are imported. Imported is not verified — every activity stays UNVERIFIED until it is checked against a cited external source."
      : "The authoritative category names are not in this app yet. Real Way records appear " +
        "only when their names and definitions are imported and verified — nothing here is a placeholder opportunity.";
    var taxKids = [
      U.el("h2", { class: "api-title" }, "💎 60-WAY TAXONOMY"),
      U.el("div", { class: "api-meta" }, "STATUS: " + String(metaRec.status).replace(/_/g, " ")),
      U.el("div", { class: "api-meta" }, "Canonical Taxonomy: " + metaRec.importedCategoryCount + " / " + metaRec.expectedCategoryCount + " IMPORTED"),
      U.el("div", { class: "api-meta" }, "External Verification: " + verifiedMajorCount + " / " + metaRec.expectedCategoryCount + " VERIFIED"),
      U.el("div", { class: "api-meta" }, taxonomyNote)
    ];
    if (metaRec.status !== "TAXONOMY_IMPORTED") {
      taxKids.push(U.el("button", {
        class: "btn btn-primary btn-sm", type: "button", disabled: true,
        title: "Import arrives when the authoritative category list is supplied and verified."
      }, "Import Taxonomy"));
    } else {
      taxKids.push(U.el("div", { class: "api-meta" }, "Canonical 60 imported — browse the Major Activities in the Encyclopedia."));
    }
    addSection("overview", U.el("div", { class: "api-panel" }, taxKids));

    // ---- 4. Assets --------------------------------------------------------
    var assetKids = [
      P.meta((counts.assets || 0) + " asset records. Asset classes below are schema labels, not holdings. " +
        "Unknown contracts display UNKNOWN / NOT VERIFIED / NOT CONNECTED.")
    ];
    var AI = global.AssetIntelligence;
    if (!AI || typeof AI.listClasses !== "function") {
      assetKids.push(P.meta(P.notLoadedLine("AssetIntelligence", "asset classification")));
    } else {
      var classes = P.safeCall(function () { return AI.listClasses(); });
      assetKids.push(P.meta("Asset classification reference: " +
        (Array.isArray(classes) ? classes.length + " asset classes defined" : "class list unavailable") +
        ". Classification is reference data, not holdings. No individual asset is named here; a class describes a structure, never a specific coin or token."));
    }
    assetKids.push(P.meta("Balances: UNAVAILABLE — no balance source is connected. No balance figure is shown, and none is estimated."));
    addSection("assets", P.panel("💰 Assets", assetKids));
    addSection("assets", P.labelList(CW ? CW.ASSET_CLASSES : []));

    // ---- 5. Networks ------------------------------------------------------
    var networkKids = [P.meta((counts.chains || 0) + " chain records.")];
    var NI = global.NetworkIntelligence;
    if (!NI) {
      networkKids.push(P.meta(P.notLoadedLine("NetworkIntelligence", "network reference data")));
    } else {
      var families = Array.isArray(NI.FAMILIES) ? NI.FAMILIES.length : 0;
      var examples = Array.isArray(NI.EXAMPLE_NETWORKS) ? NI.EXAMPLE_NETWORKS.length : 0;
      networkKids.push(P.meta("Reference definitions only: " + families + " network families, " + examples +
        " example networks. These are structural examples (UNVERIFIED, source \"structural-example\"), not live coverage."));
      if (Array.isArray(NI.EXAMPLE_NETWORKS)) {
        networkKids.push(P.meta("Example networks: " + NI.EXAMPLE_NETWORKS.map(function (n) {
          return (n.name || n.id) + " (" + (n.vm || "?") + ", health " +
            ((n.health && n.health.status) || "UNKNOWN") + ")";
        }).join("; ") + "."));
      }
    }
    networkKids.push(P.meta("Live network coverage: NOT CONNECTED — no network provider is connected, so no chain is confirmed reachable."));
    addSection("networks", P.panel("⛓️ Chains / Networks", networkKids));

    // ---- 6. Protocols -----------------------------------------------------
    var protocolKids = [P.meta((counts.protocols || 0) + " protocol records.")];
    if (!P.moduleLoaded("ProtocolIntelligence")) {
      protocolKids.push(P.meta(P.notLoadedLine("ProtocolIntelligence", "protocol records")));
    }
    var protocolRecords = records.filter(function (r) { return r && r.registry === "protocols"; });
    if (protocolRecords.length) {
      var withActivity = protocolRecords.filter(function (p) {
        return Array.isArray(p.activityRefs) && p.activityRefs.length > 0;
      }).length;
      protocolKids.push(P.meta(withActivity + " of " + protocolRecords.length +
        " protocol records name the activities they support. A protocol record is a reference, never a live connection."));
    } else {
      protocolKids.push(P.meta("No protocol records are loaded — nothing is claimed about which protocols support which activity."));
    }
    addSection("protocols", P.panel("🏛️ Protocols / DApps", protocolKids));

    // ---- 7. Positions -----------------------------------------------------
    var positionKids = [P.meta((counts.positions || 0) + " position records in the registry.")];
    if (!P.moduleLoaded("PositionIntelligence")) {
      positionKids.push(P.meta(P.notLoadedLine("PositionIntelligence", "position state")));
    }
    positionKids.push(P.meta("Positions are recorded relationships (asset, network, venue, source) — no balance, no value, and no gain/loss figure is shown, because no position source is connected."));
    addSection("positions", P.panel("📍 Positions", positionKids));

    // ---- 8. Opportunities -------------------------------------------------
    var opp = P.buildOpportunitySummary();
    var oppKids = [];
    if (!opp.available) {
      oppKids.push(P.meta(opp.note));
    } else {
      oppKids.push(P.meta("Opportunities recorded: " + opp.count + "."));
      oppKids.push(P.meta("Worker-assigned opportunities: " + opp.assigned + " of " + opp.count + "."));
      oppKids.push(P.meta("Costs on recorded opportunities: " + opp.costsSourced + " sourced, " + opp.costsUnknown + " UNKNOWN. A cost is UNKNOWN until a sourced value exists — never assumed, never zeroed."));
      oppKids.push(P.meta(opp.note));
    }
    addSection("opportunities", P.panel("🎯 Opportunities", oppKids));

    // ---- 9. Risk ----------------------------------------------------------
    var riskKids = [
      P.meta("Risk dimensions below are categories only. Part 1 assigns no risk scores and no risk verdicts.")
    ];
    if (!P.moduleLoaded("RiskIntelligence")) {
      riskKids.push(P.meta(P.notLoadedLine("RiskIntelligence", "risk records")));
    }
    var riskRecords = records.filter(function (r) { return r && r.registry === "risks"; });
    riskKids.push(P.meta((counts.risks || 0) + " risk records in the registry."));
    var threatCount = 0;
    var defenseCount = 0;
    riskRecords.forEach(function (r) {
      if (r.classification === "THREAT") threatCount++;
      else if (r.classification === "DEFENSE") defenseCount++;
    });
    if (riskRecords.length) {
      riskKids.push(P.meta("THREAT/DEFENSE classifications on risk records: " + threatCount + " THREAT, " + defenseCount +
        " DEFENSE. Threats are recorded in the risks registry only — never as Strategies."));
    }
    addSection("risk", P.panel("⚠️ Risks (dimensions, no scores)", riskKids));
    addSection("risk", P.labelList(CW ? CW.RISK_DIMENSIONS : []));

    // ---- 10. Costs --------------------------------------------------------
    var costKids = [];
    if (!P.moduleLoaded("CostIntelligence")) {
      costKids.push(P.meta(P.notLoadedLine("CostIntelligence", "cost records")));
    }
    costKids.push(P.meta("Costs are UNKNOWN by default. A cost entry is either UNKNOWN or a sourced value (value + currency + source + checkedAt) — an unsourced value is never kept."));
    if (opp.available) {
      costKids.push(P.meta("Costs on recorded opportunities: " + opp.costsSourced + " sourced, " + opp.costsUnknown + " UNKNOWN."));
    }
    if (!P.moduleLoaded("MarketIntelligence")) {
      costKids.push(P.meta(P.notLoadedLine("MarketIntelligence", "market prices")));
      costKids.push(P.meta("No price is shown on this screen — prices live on the Crypto Market screen, from live sources only, never from this registry."));
    }
    addSection("costs", P.panel("💸 Costs", costKids));

    // ---- 11. Bots assigned ------------------------------------------------
    var bots = P.buildBotSummary();
    var botKids = [];
    if (!bots.available) {
      botKids.push(P.meta(bots.note));
    } else {
      botKids.push(P.meta("Worker tasks recorded: " + bots.totalTasks + "."));
      var activeStates = [];
      Object.keys(bots.byState).forEach(function (st) {
        if (bots.byState[st] > 0) activeStates.push(st + " " + bots.byState[st]);
      });
      if (activeStates.length) botKids.push(P.meta("By state: " + activeStates.join(", ") + "."));
      botKids.push(P.meta("Workers active: " + bots.active + " — NOT_CONNECTED. No worker runtime is connected, so no task is live."));
      botKids.push(P.meta("Opportunities with a worker assigned: " + bots.assignedOpportunities + " of " + bots.totalOpportunities + "."));
      if (bots.note) botKids.push(P.meta(bots.note));
    }
    botKids.push(P.meta("Role labels a worker may carry on an assignment (Research, Risk, Yield, Routing, Security, Builder, Analysis, Monitoring) are assignment labels, not bot names."));
    addSection("bots", P.panel("🤖 Bots assigned", botKids));

    // ---- 12. Security alerts ----------------------------------------------
    var angel = P.buildAngelSummary();
    var angelKids = [];
    if (!angel.available) {
      angelKids.push(P.meta("Alert state: UNKNOWN — " + angel.note));
    } else if (angel.state === "NO_ALERTS") {
      angelKids.push(P.meta("NO_ALERTS — " + angel.note));
    } else {
      angelKids.push(P.meta("Alerts: " + angel.count + " (" + angel.confirmedCount + " confirmed, " +
        angel.unconfirmedCount + " unconfirmed). " + angel.note));
      angelKids.push(P.meta("Angels recorded: " + angel.angels + "."));
      angel.alerts.slice(0, 20).forEach(function (a) {
        angelKids.push(P.row((a.title || a.id) + " — " + (a.severity || "UNKNOWN") + " · " + (a.state || "UNKNOWN"),
          a.affectedSystem || "UNKNOWN"));
      });
      if (angel.alerts.length > 20) {
        angelKids.push(P.meta("Showing the first 20 of " + angel.alerts.length + " alerts — see the Security screen for the full list."));
      }
    }
    addSection("security", P.panel("🛡️ Security alerts", angelKids));

    // ---- 13. Data freshness -----------------------------------------------
    var fresh = P.buildFreshness(records);
    var freshKids = [
      P.meta(fresh.note),
      P.row("Records loaded", String(fresh.total)),
      P.row("Records with a source", String(fresh.withSource)),
      P.row("Records with a last-checked timestamp", String(fresh.withLastChecked)),
      P.row("Verified / unverified", fresh.verified + " / " + fresh.unverified),
      P.row("Taxonomy status", String(metaRec.status).replace(/_/g, " "))
    ];
    addSection("overview", P.panel("🕒 Data freshness", freshKids));

    // ---- 14. Knowledge / explanations --------------------------------------
    var knowKids = [
      P.meta("What the states mean. Imported is not verified: IMPORTED means the 60 canonical Major Activities are in the encyclopedia; VERIFIED means an entry was checked against a cited external source. Every activity stays UNVERIFIED until that check happens.")
    ];
    var T = global.Truth;
    if (!T || typeof T.labelFor !== "function" || !Array.isArray(T.TRUTH_STATES)) {
      knowKids.push(P.meta(P.notLoadedLine("Truth", "truth vocabulary")));
      knowKids.push(P.meta("Truth states: NOT_CONNECTED, UNKNOWN, UNVERIFIED, STALE, DISABLED, UNAVAILABLE, VERIFIED, LIVE. Nothing is a success unless it is VERIFIED or LIVE."));
    } else {
      T.TRUTH_STATES.forEach(function (st) {
        knowKids.push(P.row(T.labelFor(st), T.describe ? T.describe(st) : ""));
      });
    }
    if (!P.moduleLoaded("EncyclopediaBridge", "getRecord")) {
      knowKids.push(P.meta(P.notLoadedLine("EncyclopediaBridge", "encyclopedia lookups")));
    } else {
      knowKids.push(P.meta("EncyclopediaBridge is loaded: record lookups, Types under a Major Activity, and Strategies under a Type all read the same loaded records as this screen."));
    }
    knowKids.push(P.meta("Definitions on this screen come from the canonical encyclopedia records (source \"canonical-import\"). A definition that merely repeats a title, promises a return, or names a protocol without a source is not a definition this screen will show."));
    addSection("overview", P.panel("📚 Knowledge / explanations", knowKids));

    // ---- Activity families — organizational labels only (preserved) --------
    addSection("activities", P.section("🧭 Activity Families (organizational only)",
      "Families organize activities. They are not opportunities, earning guarantees, " +
      "protocols, assets, strategies, or the 60 Ways. Part 2 fills activities family-by-family."));
    addSection("activities", P.labelList(CW ? CW.ACTIVITY_FAMILIES.map(function (f) { return f.id + ". " + f.name; }) : []));

    addSection("bots", P.section("🤖 Bot Capabilities",
      (counts.botcapabilities || 0) + " bot capability records. Part 1 capabilities are research-only; " +
      "nothing here can transact, and INFORMATIONAL never implies TRANSACTIONAL."));
    addSection("overview", P.section("🔌 Data Sources",
      (counts.datasources || 0) + " data-source records added in Part 1. No new live source was connected; " +
      "the existing API registry is unchanged."));
    addSection("overview", P.section("🔭 Intelligence (future questions)",
      "Once records exist, this layer will answer from real state only: what can I do with this asset, " +
      "which protocols support this activity, which chains can I use, what activities exist under a Way, " +
      "what are the risks, what can bots research, what needs wallet approval, and what is informational " +
      "versus transactional."));
    addSection("overview", P.section("🧭 Discovery",
      "New findings follow DISCOVERED → VERIFY → CLASSIFY → OWNER APPROVAL → ADD. " +
      "Nothing discovered by a bot becomes authoritative on its own; rejected, duplicate, stale, " +
      "and needs-review outcomes are kept as statuses."));

    // ---- 15. Entity pipeline (P4): candidates + authority gate ---------
    // Candidate data is read through EntityCandidates (direct store
    // reads), NEVER through the canonical records above: candidates
    // and frozen-batch artifacts are excluded from `records` by the
    // CryptoWorld.getAllRecords canonical view, so nothing in this
    // section can inflate a canonical count, the graph, or search.
    var pipeCandidates = null;
    var pipeFrozen = [];
    if (global.EntityCandidates && typeof global.EntityCandidates.listCandidates === "function") {
      try { pipeCandidates = await global.EntityCandidates.listCandidates(); } catch (e) { pipeCandidates = null; }
    }
    if (global.EntityGate && typeof global.EntityGate.listFrozenBatches === "function") {
      try { pipeFrozen = await global.EntityGate.listFrozenBatches(); } catch (e) { pipeFrozen = []; }
    }
    addSection("pipeline", P.buildPipelinePanel(pipeCandidates, pipeFrozen));

    // Append per the active tab: OVERVIEW shows everything, any other
    // tab shows only its own sections. The drill-down list is only
    // built when its panel is on screen.
    sections.forEach(function (s) {
      if (S.activeTab === "overview" || s.tab === S.activeTab) root.appendChild(s.el);
    });
    if (S.activitiesListBox) P.renderActivitiesList(index);
  }
})(window);
