/* MTI6-GTADWIY-COCKPIT — world-query: collections + world/crypto/system summaries
 * Part of the js/world-query.js split (v273). Classic script, no
 * import/export: loaded before js/world-query.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6WorldQuery
 * namespace (NS); the barrel assembles the public surface
 * (global.WorldQuery). Move-only split — no behavior change. See
 * js/world-query.js for the file header.
 */
(function (global) {
  "use strict";
  var NS = global.__MTI6WorldQuery = global.__MTI6WorldQuery || {};

  // ---- §6.4 Summaries — the materializable unit --------------------
  //
  // Deterministic objects computed from a collection, shaped so a
  // future implementation may cache/materialize them (spec §50.9)
  // under the §8 invalidation rules. Summaries are DERIVED state —
  // never canonical, never a write target. Every summary carries
  // its collection's sourceStates and integrity status (the §6.4
  // rule): a summary computed from a degraded collection carries
  // degraded: true and the measured degradedReasons wherever it is
  // rendered. A cached summary is valid only until the next
  // governed write (§8.2.2).
  //
  // The collection is the collectGraph() return ({ graph,
  // sourceStates }), plus optional collectedAt / integrity /
  // pipeline when the caller has them. A bare graph is also
  // accepted (sourceStates {}, collectedAt null, integrity null) —
  // with the honest degraded flag that follows from having no
  // collection state.

  NS.collectionOf = function collectionOf(input) {
    if (!input || typeof input !== "object") return null;
    if (input.graph && NS.isPlainObject(input.graph)) return input;
    if (NS.isPlainObject(input.nodes)) return { graph: input };
    return null;
  }

  NS.graphOf = function graphOf(input) {
    var c = NS.collectionOf(input);
    return c ? c.graph : null;
  }

  NS.sourceStatesOf = function sourceStatesOf(input) {
    var c = NS.collectionOf(input);
    if (c && NS.isPlainObject(c.sourceStates)) return c.sourceStates;
    return {};
  }

  // The companion helper for the §6.0 honest-emptiness distinction:
  // the state of one collect() part ("LOADED" | "NOT_LOADED" |
  // "ERROR" | ...). A part the collection never reported is
  // "UNKNOWN" — never looked — not "NOT_LOADED", which would claim
  // the module did not load. (Deliberately stricter than the Globe
  // helper, which defaults absent parts to NOT_LOADED for view
  // fallback.)
  NS.getSourceState = function getSourceState(input, part) {
    var states = NS.sourceStatesOf(input);
    if (states[part] && NS.isString(states[part].state)) {
      return states[part].state;
    }
    return "UNKNOWN";
  }

  NS.byKindOf = function byKindOf(graph) {
    var byKind = {};
    NS.NODE_KINDS.forEach(function (k) { byKind[k] = 0; });
    if (graph && graph.stats && NS.isPlainObject(graph.stats.byKind)) {
      NS.NODE_KINDS.forEach(function (k) {
        if (typeof graph.stats.byKind[k] === "number") {
          byKind[k] = graph.stats.byKind[k];
        }
      });
      return byKind;
    }
    if (graph && NS.isPlainObject(graph.nodes)) {
      Object.keys(graph.nodes).forEach(function (id) {
        var n = graph.nodes[id];
        if (n && byKind.hasOwnProperty(n.kind)) byKind[n.kind]++;
      });
    }
    return byKind;
  }

  NS.graphCounts = function graphCounts(graph) {
    if (graph && graph.stats &&
        typeof graph.stats.nodeCount === "number" &&
        typeof graph.stats.edgeCount === "number") {
      return {
        nodes: graph.stats.nodeCount,
        relationships: graph.stats.edgeCount,
        unresolved: Array.isArray(graph.unresolved)
          ? graph.unresolved.length : null
      };
    }
    return {
      nodes: graph && NS.isPlainObject(graph.nodes)
        ? Object.keys(graph.nodes).length : null,
      relationships: graph && Array.isArray(graph.edges)
        ? graph.edges.length : null,
      unresolved: graph && Array.isArray(graph.unresolved)
        ? graph.unresolved.length : null
    };
  }

  // Degradation, measured from the collection itself (§7.2 Tier 2):
  // an unresolved reference above zero; a source NOT_LOADED/ERROR
  // in sourceStates; an integrity report that says DEGRADED/FAILED;
  // sourceStates not supplied at all (a summary from a bare graph
  // cannot vouch for completeness — §8.2.3). Never a hard-coded
  // status: with none of these, degraded is false.
  NS.degradedOf = function degradedOf(input) {
    var states = NS.sourceStatesOf(input);
    var reasons = [];
    if (Object.keys(states).length === 0) {
      reasons.push("sourceStates not supplied (collection state unknown)");
    }
    Object.keys(states).sort().forEach(function (part) {
      var st = states[part] && states[part].state;
      if (st === "NOT_LOADED" || st === "ERROR") {
        reasons.push("source " + part + " is " + st);
      }
    });
    var graph = NS.graphOf(input);
    if (graph && Array.isArray(graph.unresolved) &&
        graph.unresolved.length > 0) {
      reasons.push("unresolved references: " + graph.unresolved.length);
    }
    var c = NS.collectionOf(input);
    if (c && c.integrity && NS.isPlainObject(c.integrity) &&
        (c.integrity.status === "DEGRADED" ||
         c.integrity.status === "FAILED")) {
      reasons.push("integrity status " + c.integrity.status);
    }
    return { degraded: reasons.length > 0, reasons: reasons };
  }

  // The items' truth of a layer (§4.4 layer table: ACTIVE carries
  // the layer's ITEMS' truth). Computed over items carrying a
  // verificationStatus — vocabulary nodes (ASSET_CLASS) carry none
  // and do not vote. One distinct value → that value; mixed →
  // UNKNOWN (no single truth); none carried → null.
  NS.itemsTruthOf = function itemsTruthOf(nodes) {
    var values = {};
    nodes.forEach(function (n) {
      if (n && NS.isString(n.verificationStatus)) {
        values[n.verificationStatus] = true;
      }
    });
    var keys = Object.keys(values).sort();
    if (keys.length === 0) return null;
    if (keys.length === 1) return keys[0];
    return "UNKNOWN";
  }

  NS.layerStateFor = function layerStateFor(def, graph, input) {
    var nodes = [];
    def.kinds.forEach(function (k) {
      nodes = nodes.concat(NS.getNodesByKind(graph, k));
    });
    var states = def.sourceKeys.map(function (key) {
      return NS.getSourceState(input, key);
    });
    var allNotLoaded = states.every(function (s) { return s === "NOT_LOADED"; });
    var anyError = states.some(function (s) { return s === "ERROR"; });
    var entry = { id: def.id, state: "UNKNOWN",
      count: nodes.length, itemsTruth: NS.itemsTruthOf(nodes) };
    if (def.id === "BOT_ACTIVITY") {
      // No worker runtime is connected — no bot is live (standing
      // rule; spec §23). The layer reports RECORDED principals and
      // assignments, never live activity.
      var principals = NS.getNodesByKind(graph, "PRINCIPAL").length;
      var assignments = NS.getNodesByKind(graph, "ASSIGNMENT").length;
      entry.state = allNotLoaded ? "NOT_LOADED" : "NOT_CONNECTED";
      entry.workersActive = 0;
      entry.workersState = "NOT_CONNECTED";
      entry.principalsRecorded = principals;
      entry.assignmentsRecorded = assignments;
      entry.itemsTruth = null;
      return entry;
    }
    if (allNotLoaded) { entry.state = "NOT_LOADED"; return entry; }
    if (anyError) { entry.state = "NOT_CONNECTED"; return entry; }
    if (nodes.length === 0) {
      entry.state = def.id === "SECURITY_ALERTS" ? "NO_ALERTS" : "NO_DATA";
      return entry;
    }
    if (def.id === "SECURITY_ALERTS") {
      var anyAlarm = nodes.some(function (n) {
        var rec = n.record || {};
        return NS.projectAlert(NS.isString(rec.state) ? rec.state : null).alarm;
      });
      entry.state = anyAlarm ? "ACTIVE" : "UNVERIFIED";
      return entry;
    }
    entry.state = "ACTIVE";
    return entry;
  }

  // getWorldSummary(collection) → { collectedAt, nodeCount, byKind,
  // layerStates (the five Globe layers with §4 projections),
  // integrity (§7 report reference), sourceStates, degraded,
  // degradedReasons, integrityAvailable }.
  NS.getWorldSummary = function getWorldSummary(input) {
    var graph = NS.graphOf(input);
    var c = NS.collectionOf(input);
    var counts = NS.graphCounts(graph);
    var deg = NS.degradedOf(input);
    return {
      collectedAt: c && c.collectedAt !== undefined ? c.collectedAt : null,
      nodeCount: counts.nodes,
      byKind: NS.byKindOf(graph),
      layerStates: NS.LAYER_DEFS.map(function (def) {
        return NS.layerStateFor(def, graph, input);
      }),
      integrity: c && c.integrity !== undefined ? c.integrity : null,
      integrityAvailable: !!(c && c.integrity !== undefined &&
        c.integrity !== null),
      sourceStates: NS.sourceStatesOf(input),
      degraded: deg.degraded,
      degradedReasons: deg.reasons
    };
  }

  // getCryptoSummary(collection) → { networks, assets, protocols,
  // assetClasses, activitiesByLevel, strategies, entitiesTotal,
  // allUnverified, candidateCountsExcluded, sourceStates, degraded,
  // degradedReasons, integrity, integrityAvailable }. Counts only,
  // each traceable to getNodesByKind results. allUnverified is
  // MEASURED: true only when every CRYPTO_RECORD node's stored
  // verificationStatus is UNVERIFIED. candidateCountsExcluded is
  // the §0.3 invariant (candidates never enter the graph), stated
  // as the collection's property — not a count.
  NS.getCryptoSummary = function getCryptoSummary(input) {
    var graph = NS.graphOf(input);
    var byKind = NS.byKindOf(graph);
    var activitiesByLevel = { FAMILY: 0, MAJOR_ACTIVITY: 0, TYPE: 0,
      STRATEGY: 0 };
    var entitiesTotal = 0;
    var allUnverified = true;
    var cryptoNodes = NS.getNodesByKind(graph, "CRYPTO_RECORD");
    cryptoNodes.forEach(function (n) {
      if (n.level && activitiesByLevel.hasOwnProperty(n.level)) {
        activitiesByLevel[n.level]++;
      }
      if (n.registry === "chains" || n.registry === "assets" ||
          n.registry === "protocols") entitiesTotal++;
      if (n.verificationStatus !== "UNVERIFIED") allUnverified = false;
    });
    var deg = NS.degradedOf(input);
    var c = NS.collectionOf(input);
    return {
      networks: byKind.NETWORK,
      assets: byKind.ASSET,
      protocols: byKind.PROTOCOL,
      assetClasses: byKind.ASSET_CLASS,
      activitiesByLevel: activitiesByLevel,
      strategies: activitiesByLevel.STRATEGY,
      entitiesTotal: entitiesTotal,
      allUnverified: allUnverified,
      candidateCountsExcluded: true,
      sourceStates: NS.sourceStatesOf(input),
      degraded: deg.degraded,
      degradedReasons: deg.reasons,
      integrity: c && c.integrity !== undefined ? c.integrity : null,
      integrityAvailable: !!(c && c.integrity !== undefined &&
        c.integrity !== null)
    };
  }

  // getSystemSummary(collection) → { graph: { nodes, relationships,
  // unresolved }, pipeline (the EntityGate.pipelineSummary() shape,
  // passed through when the caller supplies it — candidates are
  // excluded from the graph by §0.3, so the pipeline summary is
  // produced by EntityGate, not by this surface; absent → null
  // with pipelineAvailable false, never a fabricated shape),
  // opportunities: { count, byStage }, alerts: { total, alarmCount,
  // state }, workforce: { principals, workers }, wallets: {
  // executionEnabled }, sourceStates, degraded, degradedReasons,
  // integrity, integrityAvailable }.
  //
  // byStage zero-fills the 13 PIPELINE_STATES (the pipelineSummary
  // convention) and adds "UNKNOWN" only when observed — a record
  // with an absent or unknown stage is UNKNOWN, never defaulted to
  // DISCOVERED (the opportunity view's default is that module's
  // presentation choice; the query surface reports the recorded
  // value). alerts.state: NO_ALERTS when the alert layer was read
  // and holds nothing; ACTIVE when any alarm is live; UNVERIFIED
  // when alerts exist but none is verified-and-active; UNKNOWN
  // when the alert source never loaded.
  NS.getSystemSummary = function getSystemSummary(input) {
    var graph = NS.graphOf(input);
    var counts = NS.graphCounts(graph);
    var c = NS.collectionOf(input);
    var byStage = {};
    NS.PIPELINE_STATES.forEach(function (s) { byStage[s] = 0; });
    var oppUnknown = 0;
    NS.getNodesByKind(graph, "OPPORTUNITY").forEach(function (n) {
      var rec = n.record || {};
      var stage = NS.isString(rec.pipelineState) ? rec.pipelineState : null;
      if (stage && NS.PIPELINE_STATES.indexOf(stage) !== -1) byStage[stage]++;
      else oppUnknown++;
    });
    if (oppUnknown > 0) byStage.UNKNOWN = oppUnknown;
    var alertNodes = NS.getNodesByKind(graph, "ALERT");
    var alarmCount = 0;
    alertNodes.forEach(function (n) {
      var rec = n.record || {};
      if (NS.projectAlert(NS.isString(rec.state) ? rec.state : null).alarm) {
        alarmCount++;
      }
    });
    var alertSource = NS.getSourceState(input, "alerts");
    var alertState;
    if (alertNodes.length === 0) {
      alertState = alertSource === "LOADED" ? "NO_ALERTS" : "UNKNOWN";
    } else {
      alertState = alarmCount > 0 ? "ACTIVE" : "UNVERIFIED";
    }
    var deg = NS.degradedOf(input);
    return {
      graph: { nodes: counts.nodes,
        relationships: counts.relationships,
        unresolved: counts.unresolved },
      pipeline: c && c.pipeline !== undefined ? c.pipeline : null,
      pipelineAvailable: !!(c && c.pipeline !== undefined &&
        c.pipeline !== null),
      opportunities: { count: NS.byKindOf(graph).OPPORTUNITY,
        byStage: byStage },
      alerts: { total: alertNodes.length, alarmCount: alarmCount,
        state: alertState },
      workforce: { principals: NS.byKindOf(graph).PRINCIPAL,
        workers: "NOT_CONNECTED" },
      wallets: { executionEnabled: false },
      sourceStates: NS.sourceStatesOf(input),
      degraded: deg.degraded,
      degradedReasons: deg.reasons,
      integrity: c && c.integrity !== undefined ? c.integrity : null,
      integrityAvailable: !!(c && c.integrity !== undefined &&
        c.integrity !== null)
    };
  }
})(typeof window !== "undefined" ? window : this);
