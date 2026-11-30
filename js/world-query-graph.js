/* MTI6-GTADWIY-COCKPIT — world-query: domain getters + dependencies/path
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

  // ---- §6.2 Domain getters -------------------------------------------
  //
  // getNodesByKind + kind-specific shaping; each returns nodes (with
  // records), never bare counts — counts are summaries (§6.4).
  // getProtocols returns PROTOCOL nodes (Path B, Ruling 1, v102):
  // the function signature and result shape are identical either
  // way; only the kind field of the results differs.

  NS.getNetworks = function getNetworks(graph) { return NS.getNodesByKind(graph, "NETWORK"); }
  NS.getAssets = function getAssets(graph) { return NS.getNodesByKind(graph, "ASSET"); }
  NS.getProtocols = function getProtocols(graph) { return NS.getNodesByKind(graph, "PROTOCOL"); }
  NS.getOpportunities = function getOpportunities(graph) {
    return NS.getNodesByKind(graph, "OPPORTUNITY");
  }

  // ---- §6.3 Entity-centric derived queries ---------------------------
  //
  // All return recorded relationships only. None computes anything
  // that is not in the graph; where the underlying model does not
  // exist yet, the honest empty result is returned instead of a
  // fiction (zero risk profiles → []; zero actions → []).

  // Shared dependency walk for getDependencies / getDependents.
  // Seeds are the entity's node + its MATCHES twins (one entity,
  // §2.2). Follows dependency-bearing edges (§6.3 list) in the
  // given direction; cycle-safe via the seen set; each result is a
  // copy of the node carrying `depth` — its shortest dependency
  // path length. Results sort by (depth, nodeId).
  NS.walkDependencies = function walkDependencies(graph, startIds, followOut, maxDepth) {
    var adj = NS.adjacencyOf(graph);
    var seen = {};
    startIds.forEach(function (id) { seen[id] = 0; });
    var frontier = startIds.slice().sort();
    var out = [];
    var depth = 0;
    while (frontier.length && depth < maxDepth) {
      depth++;
      var next = [];
      frontier.forEach(function (id) {
        (adj[id] || []).forEach(function (a) {
          if (NS.DEPENDENCY_EDGE_TYPES.indexOf(a.type) === -1) return;
          if (followOut && a.direction !== "out") return;
          if (!followOut && a.direction !== "in") return;
          if (seen.hasOwnProperty(a.nodeId)) return;
          seen[a.nodeId] = depth;
          next.push(a.nodeId);
          var node = graph.nodes[a.nodeId];
          if (node) {
            var copy = NS.clone(node);
            copy.depth = depth;
            out.push(copy);
          }
        });
      });
      next.sort();
      frontier = next;
    }
    out.sort(function (a, b) {
      if (a.depth !== b.depth) return a.depth - b.depth;
      if (a.nodeId < b.nodeId) return -1;
      if (a.nodeId > b.nodeId) return 1;
      return 0;
    });
    return out;
  }

  NS.dependencyMaxDepth = function dependencyMaxDepth(options) {
    if (options && typeof options.maxDepth === "number" &&
        options.maxDepth > 0) return Math.floor(options.maxDepth);
    return NS.DEFAULT_MAX_DEPTH;
  }

  // The set of nodes this node depends on, transitively, over
  // dependency-bearing edges. Each result carries its shortest
  // dependency path length as `depth`.
  NS.getDependencies = function getDependencies(graph, nodeId, options) {
    var r = NS.resolveId(graph, nodeId, NS.kindOf(options));
    if (r.status === "ambiguous") return NS.ambiguityResult(r);
    if (r.status !== "ok") return [];
    return NS.walkDependencies(graph, NS.twinNodeIds(graph, r.nodeId), true,
      NS.dependencyMaxDepth(options));
  }

  // The reverse: everything that depends on this node.
  NS.getDependents = function getDependents(graph, nodeId, options) {
    var r = NS.resolveId(graph, nodeId, NS.kindOf(options));
    if (r.status === "ambiguous") return NS.ambiguityResult(r);
    if (r.status !== "ok") return [];
    return NS.walkDependencies(graph, NS.twinNodeIds(graph, r.nodeId), false,
      NS.dependencyMaxDepth(options));
  }

  // Shortest path as an ordered node/edge list, or null (no path in
  // the recorded graph — a fact, not an error). Deterministic
  // tie-breaking by nodeId order. Explicitly NOT transaction
  // routing (spec §28). A zero-length path (from === to) returns
  // { nodes: [id], edges: [] }. Each edge carries its direction
  // relative to the traversal ("out" = followed an out-edge).
  NS.getPath = function getPath(graph, fromId, toId, options) {
    options = options || {};
    var rf = NS.resolveId(graph, fromId, NS.kindOf(options));
    if (rf.status === "ambiguous") return NS.ambiguityResult(rf);
    var rt = NS.resolveId(graph, toId, NS.kindOf(options));
    if (rt.status === "ambiguous") return NS.ambiguityResult(rt);
    if (rf.status !== "ok" || rt.status !== "ok") return null;
    var start = rf.nodeId, goal = rt.nodeId;
    if (start === goal) return { nodes: [start], edges: [] };
    var maxDepth = NS.dependencyMaxDepth(options);
    var allowed = Array.isArray(options.allowedTypes)
      ? options.allowedTypes : null;
    var adj = NS.adjacencyOf(graph);
    var parent = {};
    parent[start] = null;
    var parentEdge = {};
    var frontier = [start];
    var depth = 0;
    var found = false;
    while (frontier.length && depth < maxDepth && !found) {
      depth++;
      var next = [];
      frontier.forEach(function (id) {
        if (found) return;
        var cands = (adj[id] || []).slice().sort(function (a, b) {
          if (a.nodeId !== b.nodeId) return a.nodeId < b.nodeId ? -1 : 1;
          if (a.type !== b.type) return a.type < b.type ? -1 : 1;
          return 0;
        });
        cands.forEach(function (a) {
          if (found) return;
          if (allowed && allowed.indexOf(a.type) === -1) return;
          if (parent.hasOwnProperty(a.nodeId)) return;
          parent[a.nodeId] = id;
          parentEdge[a.nodeId] = { from: id, to: a.nodeId,
            type: a.type, direction: a.direction };
          next.push(a.nodeId);
          if (a.nodeId === goal) found = true;
        });
      });
      next.sort();
      frontier = next;
    }
    if (!parent.hasOwnProperty(goal)) return null;
    var nodes = [goal];
    var edges = [];
    var cur = goal;
    while (parent[cur] !== null) {
      edges.unshift(parentEdge[cur]);
      cur = parent[cur];
      nodes.unshift(cur);
    }
    return { nodes: nodes, edges: edges };
  }

  // RISK_PROFILE nodes whose PROFILE_OF targets the entity (or any
  // MATCHES twin of it). COST nodes also emit PROFILE_OF edges;
  // they are not risks and are excluded. Zero today → [] (NO_DATA).
  NS.getRisks = function getRisks(graph, entityId, options) {
    var r = NS.resolveId(graph, entityId, NS.kindOf(options));
    if (r.status === "ambiguous") return NS.ambiguityResult(r);
    if (r.status !== "ok") return [];
    var twins = NS.twinNodeIds(graph, r.nodeId);
    var out = {};
    (graph && Array.isArray(graph.edges) ? graph.edges : [])
      .forEach(function (e) {
        if (!e || e.type !== "PROFILE_OF") return;
        if (twins.indexOf(e.to) === -1) return;
        var n = graph.nodes[e.from];
        if (n && n.kind === "RISK_PROFILE") out[n.nodeId] = n;
      });
    return Object.keys(out).sort().map(function (id) { return out[id]; });
  }

  // STRATEGY-level CRYPTO_RECORD nodes connected to the entity via
  // recorded edges (RELATED_TO / SOURCE_TYPE / taxonomy paths).
  // Breadth-first over STRATEGY_EDGE_TYPES from the entity's twin
  // set, depth ≤ 4, cycle-safe; the entity's own nodes are never
  // returned. Sorted by nodeId.
  NS.getStrategies = function getStrategies(graph, entityId, options) {
    var r = NS.resolveId(graph, entityId, NS.kindOf(options));
    if (r.status === "ambiguous") return NS.ambiguityResult(r);
    if (r.status !== "ok") return [];
    var adj = NS.adjacencyOf(graph);
    var seeds = NS.twinNodeIds(graph, r.nodeId);
    var seen = {};
    seeds.forEach(function (id) { seen[id] = true; });
    var frontier = seeds.slice().sort();
    var found = {};
    var depth = 0;
    while (frontier.length && depth < 4) {
      depth++;
      var next = [];
      frontier.forEach(function (id) {
        (adj[id] || []).forEach(function (a) {
          if (NS.STRATEGY_EDGE_TYPES.indexOf(a.type) === -1) return;
          if (seen[a.nodeId]) return;
          seen[a.nodeId] = true;
          next.push(a.nodeId);
          var n = graph.nodes[a.nodeId];
          if (n && n.kind === "CRYPTO_RECORD" && n.level === "STRATEGY") {
            found[a.nodeId] = n;
          }
        });
      });
      next.sort();
      frontier = next;
    }
    return Object.keys(found).sort().map(function (id) { return found[id]; });
  }

  // ACTION-level records under a strategy: nodes with level ACTION
  // holding a PARENT edge to the strategy. Zero exist today →
  // NO_DATA until Batch C or equivalent is separately authorized
  // and imported. The contract does not create actions.
  NS.getActions = function getActions(graph, strategyId, options) {
    var r = NS.resolveId(graph, strategyId, NS.kindOf(options));
    if (r.status === "ambiguous") return NS.ambiguityResult(r);
    if (r.status !== "ok") return [];
    var adj = NS.adjacencyOf(graph);
    var out = [];
    (adj[r.nodeId] || []).forEach(function (a) {
      if (a.type !== "PARENT" || a.direction !== "in") return;
      var n = graph.nodes[a.nodeId];
      if (n && n.level === "ACTION") out.push(n);
    });
    return NS.sortedNodes(out);
  }
})(typeof window !== "undefined" ? window : this);
