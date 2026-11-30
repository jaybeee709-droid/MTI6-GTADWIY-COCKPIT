/* MTI6-GTADWIY-COCKPIT — star-world: cockpit-state answers
 * Part of the js/star-world.js split (v273). Classic script, no
 * import/export: loaded before js/star-world.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6StarWorld
 * namespace (NS); the barrel assembles the public surface
 * (global.StarWorld). Move-only split — no behavior change. See
 * js/star-world.js for the file header.
 */
(function (global) {
  "use strict";
  var NS = global.__MTI6StarWorld = global.__MTI6StarWorld || {};

  NS.FOOTER = "— Local demo answer from the cockpit's real records (World Engine). No AI backend is connected.";

  NS.has = function has(t, re) { return re.test(t); }

  NS.collectGraph = async function collectGraph() {
    var WE = global.WorldEngine;
    if (!WE || typeof WE.collectGraph !== "function") return null;
    try { return await WE.collectGraph(); } catch (e) { return null; }
  }

  NS.levelCounts = function levelCounts(graph) {
    var counts = {};
    if (!graph || !graph.nodes) return counts;
    Object.keys(graph.nodes).forEach(function (k) {
      var n = graph.nodes[k];
      if (n && n.kind === "CRYPTO_RECORD" && n.level) {
        counts[n.level] = (counts[n.level] || 0) + 1;
      }
    });
    return counts;
  }

  NS.statusAnswer = async function statusAnswer() {
    var GI = global.GlobeIntelligence;
    var layers = null;
    if (GI && typeof GI.listLayersLive === "function") {
      try { layers = await GI.listLayersLive(); } catch (e) { layers = null; }
    }
    if (!layers && GI && typeof GI.listLayers === "function") {
      try { layers = GI.listLayers(); } catch (e) { layers = null; }
    }
    var collected = await NS.collectGraph();
    var lines = ["Cockpit status (World Globe layers):"];
    if (layers && layers.length) {
      layers.forEach(function (l) {
        lines.push("• " + l.label + ": " + l.state + " · " + (l.items ? l.items.length : 0));
      });
    } else {
      lines.push("• Layers: NOT_LOADED — GlobeIntelligence is unavailable.");
    }
    if (collected && collected.graph) {
      var st = collected.graph.stats || {};
      lines.push("World Engine graph: " + (st.nodeCount || 0) + " nodes, " +
        (st.edgeCount || 0) + " relationships, " + (st.unresolvedCount || 0) + " unresolved references.");
    }
    lines.push(NS.FOOTER);
    return lines.join("\n");
  }

  NS.countsAnswer = async function countsAnswer() {
    var collected = await NS.collectGraph();
    if (!collected || !collected.graph) {
      return "The World Engine is not loaded, so I cannot count the cockpit's records right now. " + NS.FOOTER;
    }
    var byKind = (collected.graph.stats && collected.graph.stats.byKind) || {};
    var levels = NS.levelCounts(collected.graph);
    // The encyclopedia total is the sum of the taxonomy levels —
    // the store also holds meta records (and, after a future entity
    // import, entity records), which are not encyclopedia entries
    // and are reported on their own lines below.
    var encyTotal = Object.keys(levels).reduce(function (sum, k) { return sum + levels[k]; }, 0);
    var lines = ["What the cockpit actually holds right now:"];
    lines.push("• Encyclopedia: " + encyTotal + " records — " +
      (levels.FAMILY || 0) + " families, " + (levels.MAJOR_ACTIVITY || 0) + " major activities, " +
      (levels.TYPE || 0) + " types, " + (levels.STRATEGY || 0) + " strategies, " +
      (levels.ACTION || 0) + " actions. All UNVERIFIED — imported is not verified.");
    lines.push("• Entities: " + (byKind.ASSET || 0) + " assets, " + (byKind.NETWORK || 0) +
      " networks in the graph (" + (byKind.ASSET_CLASS || 0) + " asset classes). " +
      ((byKind.ASSET || 0) === 0
        ? "Entity Batch 1 is wired but not imported yet — that step needs the owner's separate authorization."
        : "Entity records are UNVERIFIED foundation records."));
    lines.push("• Recorded opportunities: " + (byKind.OPPORTUNITY || 0) +
      ". Wallets discovered: " + (byKind.WALLET || 0) +
      ". Alerts recorded: " + (byKind.ALERT || 0) + ".");
    lines.push(NS.FOOTER);
    return lines.join("\n");
  }

  // P5: entity candidate pipeline visibility. READ-ONLY — the
  // numbers come from EntityGate.pipelineSummary (the same single
  // derivation the Bot Operations panel renders), computed from the
  // real candidate records at answer time. Candidates are UNVERIFIED
  // and unregistered; a zero pipeline answers honestly zero.
  NS.pipelineAnswer = async function pipelineAnswer() {
    var EG = global.EntityGate;
    var s = null;
    if (EG && typeof EG.pipelineSummary === "function") {
      try { s = await EG.pipelineSummary(); } catch (e) { s = null; }
    }
    if (!s) {
      return "The entity candidate pipeline could not be read — the pipeline modules are not loaded, so no pipeline state is claimed. " + NS.FOOTER;
    }
    if (!s.total && !s.frozenPendingCount && !s.importedBatchCount) {
      return "Entity candidate pipeline: 0 candidates recorded. Nothing is waiting at the owner authority gate, " +
        "no frozen batch is pending import, and nothing is stale. Candidates are UNVERIFIED, unregistered discoveries " +
        "until the owner freezes them into a batch and the two-phase import gate registers them; the pipeline itself " +
        "is managed in Crypto World's PIPELINE tab. " + NS.FOOTER;
    }
    var staleDays = (global.EntityCandidates && global.EntityCandidates.STALE_DAYS) || 90;
    var lines = ["Entity candidate pipeline: " + s.total + " candidate record(s) — all UNVERIFIED and unregistered until the owner gate and the two-phase import gate say otherwise."];
    var stageParts = [];
    (s.stageOrder || []).forEach(function (st) {
      var n = s.counts ? (s.counts[st] || 0) : 0;
      if (n > 0 && st !== "REJECTED" && st !== "DUPLICATE") stageParts.push(st + " " + n);
    });
    if (stageParts.length) lines.push("• By stage: " + stageParts.join(", ") + ".");
    lines.push("• Waiting at the owner authority gate (PREPARED): " + s.gateQueueCount +
      ". Frozen batches pending import: " + s.frozenPendingCount +
      (s.frozenPendingCount ? " (" + s.frozenPendingBatches.join(", ") + ")" : "") +
      ". Batches already imported through the gate: " + s.importedBatchCount + ".");
    lines.push("• Stale candidates (still in a working stage, unreviewed for over " + staleDays + " days): " + s.staleCount + ".");
    lines.push("• Terminal history: " + s.terminalCount + " (" + s.rejectedCount + " rejected, " + s.duplicateCount +
      " duplicate) — retained as dedupe memory, not pipeline-active.");
    if (s.decisions && s.decisions.length) {
      var d = s.decisions[0];
      lines.push("• Most recent gate decision: " + d.name + " — " + d.from + " → " + d.to + " by " + d.actor +
        (d.at ? " (" + String(d.at).slice(0, 10) + ")" : "") + ".");
    } else {
      lines.push("• No gate decisions have been recorded yet.");
    }
    lines.push("The pipeline is managed in Crypto World's PIPELINE tab; this answer only reports it.");
    lines.push(NS.FOOTER);
    return lines.join("\n");
  }

  // Resource Engine visibility. READ-ONLY — the numbers come from
  // ResourceEngine.summary (the same single derivation the Bot
  // Operations panel renders), computed from the real candidate and
  // gap records at answer time. Candidates are governed proposals,
  // not connections: a provider is CONNECTED only when the record
  // carries wiring evidence, and health is measured or UNKNOWN.
  NS.resourceAnswer = async function resourceAnswer() {
    var RE = global.ResourceEngine;
    var s = null;
    if (RE && typeof RE.summary === "function") {
      try { s = await RE.summary(); } catch (e) { s = null; }
    }
    if (!s) {
      return "The Resource Engine could not be read — the resource module is not loaded, so no resource state is claimed. " + NS.FOOTER;
    }
    if (!s.total && !s.gapsTotal) {
      return "Resource Engine: 0 source candidates and 0 capability gaps recorded. Nothing is invented to fill the registry; " +
        "candidates enter through governed discovery and connect only after the owner's approval and real wiring. " + NS.FOOTER;
    }
    var lines = ["Resource Engine: " + s.total + " source candidate record(s) — governed proposals, not connections. " +
      s.connectedCount + " CONNECTED with recorded wiring evidence; health is measured by the Capability Router or UNKNOWN, never assumed."];
    var stageParts = [];
    (s.stageOrder || []).forEach(function (st) {
      var n = s.counts ? (s.counts[st] || 0) : 0;
      if (n > 0 && st !== "REJECTED" && st !== "SUPERSEDED") stageParts.push(st + " " + n);
    });
    if (stageParts.length) lines.push("• By stage: " + stageParts.join(", ") + ".");
    lines.push("• Waiting for the owner's decision (PREPARED): " + s.awaitingDecisionCount +
      (s.awaitingDecisionCount ? " (" + s.awaitingDecision.map(function (a) { return a.name; }).join(", ") + ")" : "") +
      ". Approving is the owner's act; nothing auto-connects.");
    lines.push("• Open capability gaps: " + s.openGapCount +
      (s.openGapCount ? " (" + s.openGaps.map(function (g) { return g.title; }).join(", ") + ")" : "") +
      ". A gap is a statement about MTI6's coverage, not about the world.");
    lines.push("• Stale candidates (working stage, unreviewed for over " + ((global.ResourceEngine && global.ResourceEngine.STALE_DAYS) || 90) + " days): " + s.staleCount +
      ". Terminal history: " + s.terminalCount + " (" + s.rejectedCount + " rejected, " + s.supersededCount +
      " superseded) — retained as resource memory, not pipeline-active.");
    if (s.decisions && s.decisions.length) {
      var d = s.decisions[0];
      lines.push("• Most recent recorded decision: " + d.name + " — " + d.from + " → " + d.to + " by " + d.actor +
        (d.at ? " (" + String(d.at).slice(0, 10) + ")" : "") + ".");
    } else {
      lines.push("• No owner decisions have been recorded yet.");
    }
    lines.push("The Resource Engine is managed in Bot Operations; this answer only reports it.");
    lines.push(NS.FOOTER);
    return lines.join("\n");
  }

  NS.opportunitiesAnswer = function opportunitiesAnswer() {
    var OI = global.OpportunityIntelligence;
    if (!OI || typeof OI.listOpportunities !== "function") {
      return "OpportunityIntelligence is NOT LOADED, so no opportunity state can be verified. " + NS.FOOTER;
    }
    var opps = [];
    try { opps = OI.listOpportunities() || []; } catch (e) { opps = []; }
    if (!opps.length) {
      return "No opportunities are recorded. The pipeline exists (DISCOVERED → … → PREPARED, never EXECUTED), " +
        "and you can record one from the Opportunities screen's owner intake. Nothing is invented to fill it. " + NS.FOOTER;
    }
    var byState = {};
    opps.forEach(function (o) { if (o) byState[o.pipelineState || "UNKNOWN"] = (byState[o.pipelineState || "UNKNOWN"] || 0) + 1; });
    var parts = Object.keys(byState).map(function (k) { return k + " " + byState[k]; });
    return opps.length + " opportunity record(s): " + parts.join(", ") +
      ". Records only — a recorded opportunity is not a recommendation to act, and no return figure exists unless a sourced estimate was recorded at the proper stage. " + NS.FOOTER;
  }

  NS.alertsAnswer = function alertsAnswer() {
    var AS = global.AngelSecurity;
    if (!AS || typeof AS.summary !== "function") {
      return "AngelSecurity is NOT LOADED, so no alert state can be verified. " + NS.FOOTER;
    }
    var s = null;
    try { s = AS.summary(); } catch (e) { s = null; }
    if (!s) return "AngelSecurity could not be read. " + NS.FOOTER;
    if (!s.count) {
      return "NO_ALERTS — no alerts are recorded and no live alert feed is connected, so no alert is claimed. " +
        "You can record something you observed yourself from the Security screen's owner intake; it starts at DETECTED. " + NS.FOOTER;
    }
    var byState = s.byState || {};
    var parts = Object.keys(byState).filter(function (k) { return byState[k] > 0; })
      .map(function (k) { return k + " " + byState[k]; });
    return s.count + " alert(s) recorded (" + parts.join(", ") + "). " +
      "Alarm red is reserved for alerts walked to CONFIRMED or beyond; a fresh DETECTED alert never turns anything red. " + NS.FOOTER;
  }

  NS.botsAnswer = function botsAnswer() {
    var TP = global.TribePrincipals;
    if (!TP || typeof TP.summary !== "function") {
      return "TribePrincipals is NOT LOADED, so no workforce state can be verified. " + NS.FOOTER;
    }
    var s = TP.summary();
    var cbaCount = 0;
    var CBA = global.CryptoBotAssignments;
    if (CBA && typeof CBA.listAssignments === "function") {
      try { cbaCount = (CBA.listAssignments() || []).length; } catch (e) { cbaCount = 0; }
    }
    return "Workforce: " + s.total + " Tribe principals (identities are permanent), " + s.assigned +
      " assigned, " + s.unassigned + " unassigned; " + cbaCount + " crypto assignment record(s). " +
      "Workers active: 0 — NOT_CONNECTED. No worker runtime exists, so no bot is live, whatever the records say. " + NS.FOOTER;
  }

  NS.walletsAnswer = function walletsAnswer() {
    var WI = global.WalletIntelligence;
    if (!WI || typeof WI.summary !== "function") {
      return "WalletIntelligence is NOT LOADED, so no wallet state can be verified. " + NS.FOOTER;
    }
    var s = null;
    try { s = WI.summary(); } catch (e) { s = null; }
    if (!s) return "WalletIntelligence could not be read. " + NS.FOOTER;
    var canExec = false;
    try { canExec = typeof WI.canExecuteTransaction === "function" && WI.canExecuteTransaction() === true; } catch (e) { canExec = false; }
    return "Wallets: connection state " + (s.connectionState || "NOT_CONNECTED") + ", " + (s.total || 0) +
      " discovered. Balances are UNAVAILABLE — no balance source is connected, and an unavailable balance is not zero. " +
      "Execution: " + (canExec ? "available" : "DISABLED (canExecuteTransaction() is false)") + ". " + NS.FOOTER;
  }

  // CW-9: STAR's selected Crypto World context. READ-ONLY — the
  // context is published by the workspace screen into StarContext
  // (session-only, in-memory); STAR only reports it, never invents
  // a selection. Every answer below is built from that published
  // context and the World Engine, and every one says the context
  // clears on reload.
  NS.contextAnswer = function contextAnswer() {
    var SC = global.StarContext;
    if (!SC || typeof SC.describe !== "function") {
      return "STAR context is NOT LOADED — the context keeper did not load, so no selection can be reported. " + NS.FOOTER;
    }
    return SC.describe() + "\n" + NS.FOOTER;
  }

  NS.whyAnswer = function whyAnswer() {
    var SC = global.StarContext;
    if (!SC || typeof SC.whyChain !== "function") {
      return "STAR context is NOT LOADED — the context keeper did not load, so no WHY chain can be built. " + NS.FOOTER;
    }
    return SC.whyChain() + "\n" + NS.FOOTER;
  }

  NS.freshnessAnswer = function freshnessAnswer() {
    var SC = global.StarContext;
    if (!SC || typeof SC.freshness !== "function") {
      return "STAR context is NOT LOADED — the context keeper did not load, so no freshness state can be reported. " + NS.FOOTER;
    }
    return SC.freshness() + "\n" + NS.FOOTER;
  }

  NS.dependenciesAnswer = function dependenciesAnswer() {
    var SC = global.StarContext;
    if (!SC || typeof SC.dependencies !== "function") {
      return "STAR context is NOT LOADED — the context keeper did not load, so no dependency state can be reported. " + NS.FOOTER;
    }
    return SC.dependencies() + "\n" + NS.FOOTER;
  }

  NS.simulateAnswer = function simulateAnswer() {
    var SC = global.StarContext;
    if (!SC || typeof SC.simulationBrief !== "function") {
      return "SIMULATED / NOT EXECUTED — the context keeper did not load, so no simulation brief can be built. Nothing was run and nothing was changed. " + NS.FOOTER;
    }
    return SC.simulationBrief() + "\n" + NS.FOOTER;
  }

  NS.sourceAnswer = function sourceAnswer() {
    var SC = global.StarContext;
    if (!SC || typeof SC.sourceState !== "function") {
      return "STAR context is NOT LOADED — the context keeper did not load, so no source state can be reported. " + NS.FOOTER;
    }
    return SC.sourceState() + "\n" + NS.FOOTER;
  }
})(typeof window !== "undefined" ? window : this);
