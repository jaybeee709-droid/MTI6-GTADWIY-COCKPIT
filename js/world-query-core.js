/* MTI6-GTADWIY-COCKPIT — world-query: contract constants + core getters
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

  NS.CONTRACT_VERSION = "WE-CONTRACT-1";
  NS.QUERY_VERSION = 1;

  // The 14 kinds (§1.1–§1.3 + PROTOCOL, Ruling 1 Path B, v102).
  // Kept inline (not read off WorldEngine) so this module is
  // self-contained; the harness asserts equality with
  // WorldEngine.NODE_KINDS.
  NS.NODE_KINDS = ["CRYPTO_RECORD", "ASSET", "ASSET_CLASS", "NETWORK",
    "PROTOCOL", "WALLET", "OPPORTUNITY", "POSITION", "PRINCIPAL",
    "ASSIGNMENT", "RISK_PROFILE", "COST", "ANGEL", "ALERT"];

  // The 15 closed edge types (§2.1–§2.3).
  NS.EDGE_TYPES = ["PARENT", "FAMILY", "RELATED_TO", "SOURCE_TYPE",
    "ON_NETWORK", "USES_PROTOCOL", "INSTANTIATES", "HELD_IN",
    "OPENED_FROM", "ASSIGNED_TO", "ASSIGNMENT_SUBJECT", "PROFILE_OF",
    "SUPPORTS_NETWORK", "RAISED_FOR", "MATCHES"];

  // Dependency-bearing edges (§6.3 getDependencies): MATCHES is
  // excluded — a MATCHES twin is the same entity, not a dependency.
  // ASSIGNMENT_SUBJECT, RAISED_FOR, FAMILY, RELATED_TO and
  // SOURCE_TYPE are not in the contract's list and are excluded.
  NS.DEPENDENCY_EDGE_TYPES = ["PARENT", "ON_NETWORK", "USES_PROTOCOL",
    "INSTANTIATES", "HELD_IN", "OPENED_FROM", "PROFILE_OF",
    "SUPPORTS_NETWORK"];

  // Edges getStrategies walks (§6.3): recorded RELATED_TO /
  // SOURCE_TYPE links plus taxonomy paths (PARENT up/down, FAMILY).
  NS.STRATEGY_EDGE_TYPES = ["RELATED_TO", "SOURCE_TYPE", "PARENT",
    "FAMILY"];

  // getNeighbors depth bound (§6.1: depth > 1 is breadth-first with
  // cycle protection and a stated max, proposed max 4).
  NS.MAX_NEIGHBOR_DEPTH = 4;
  NS.DEFAULT_MAX_DEPTH = 4;

  // Opportunity PIPELINE_STATES (js/opportunity-intelligence.js) —
  // the closed list getSystemSummary.byStage zero-fills over.
  NS.PIPELINE_STATES = ["DISCOVERED", "IDENTIFIED", "DATA_VERIFIED",
    "ELIGIBILITY_CHECKED", "GROSS_ESTIMATED", "COSTS_ESTIMATED",
    "RISK_ANALYZED", "DEPENDENCIES_CHECKED", "FRESHNESS_CHECKED",
    "SIMULATED", "RANKED", "RECOMMENDED", "PREPARED"];

  // AngelSecurity lifecycle states (js/angel-security.js).
  NS.ALERT_STATES = ["DETECTED", "VERIFYING", "CONFIRMED", "ACTIVE",
    "MITIGATING", "RESOLVED", "POST_INCIDENT_REVIEW"];

  // The five Globe layers (js/globe-intelligence.js LAYER_DEFS) and
  // the graph kinds + collect() source keys each layer is built
  // from. getWorldSummary derives each layer's state from exactly
  // these, mirroring the Globe's own from-graph builders.
  NS.LAYER_DEFS = [
    { id: "WORLD", kinds: ["NETWORK"], sourceKeys: ["networks"] },
    { id: "CRYPTO", kinds: ["ASSET", "ASSET_CLASS"],
      sourceKeys: ["assets", "assetClasses"] },
    { id: "OPPORTUNITIES", kinds: ["OPPORTUNITY"],
      sourceKeys: ["opportunities"] },
    { id: "BOT_ACTIVITY", kinds: ["PRINCIPAL", "ASSIGNMENT"],
      sourceKeys: ["principals", "assignments"] },
    { id: "SECURITY_ALERTS", kinds: ["ALERT"], sourceKeys: ["alerts"] }
  ];

  NS.isString = function isString(v) { return typeof v === "string" && v.length > 0; }

  NS.clone = function clone(v) {
    return v === undefined ? undefined : JSON.parse(JSON.stringify(v));
  }

  NS.byNodeId = function byNodeId(a, b) {
    if (a.nodeId < b.nodeId) return -1;
    if (a.nodeId > b.nodeId) return 1;
    return 0;
  }

  NS.byEdge = function byEdge(a, b) {
    if (a.from !== b.from) return a.from < b.from ? -1 : 1;
    if (a.to !== b.to) return a.to < b.to ? -1 : 1;
    if (a.type !== b.type) return a.type < b.type ? -1 : 1;
    return 0;
  }

  // The nodeId makeNode builds for a kind + rawId (§1.1).
  NS.nodeIdFor = function nodeIdFor(kind, rawId) {
    return String(kind).toLowerCase().replace("_record", "") + ":" + rawId;
  }

  NS.isPlainObject = function isPlainObject(v) {
    return v !== null && typeof v === "object" && !Array.isArray(v);
  }

  // Adjacency for traversal: the graph's own when buildGraph built
  // it, otherwise derived from graph.edges (same shape:
  // [{nodeId, type, direction}]). Every traversal sorts its
  // neighbor candidates by nodeId, so results are deterministic
  // either way.
  NS.adjacencyOf = function adjacencyOf(graph) {
    if (graph && NS.isPlainObject(graph.adjacency)) return graph.adjacency;
    var adj = {};
    if (graph && graph.nodes) {
      Object.keys(graph.nodes).forEach(function (id) { adj[id] = []; });
    }
    (graph && Array.isArray(graph.edges) ? graph.edges : [])
      .forEach(function (e) {
        if (!e || !NS.isString(e.from) || !NS.isString(e.to)) return;
        if (!adj[e.from]) adj[e.from] = [];
        if (!adj[e.to]) adj[e.to] = [];
        adj[e.from].push({ nodeId: e.to, type: e.type, direction: "out" });
        adj[e.to].push({ nodeId: e.from, type: e.type, direction: "in" });
      });
    return adj;
  }

  NS.sortedNodes = function sortedNodes(nodes) {
    return nodes.slice().sort(NS.byNodeId);
  }

  // ---- Id resolution (§6.0) ------------------------------------------
  //
  // Full nodeId: used verbatim (a kind context is redundant — the id
  // is already kind-qualified). Bare rawId + kind: constructed.
  // Bare rawId, no kind: 0 matches → not_found; 1 → ok; >1 →
  // ambiguous (never guessed).
  NS.resolveId = function resolveId(graph, id, kind) {
    var none = { status: "not_found", nodeId: null, candidates: [] };
    if (!graph || !NS.isPlainObject(graph.nodes) || !NS.isString(id)) return none;
    if (id.indexOf(":") !== -1) {
      if (graph.nodes[id]) return { status: "ok", nodeId: id, candidates: [] };
      return none;
    }
    var k = kind !== undefined && kind !== null
      ? (typeof kind === "object" ? kind.kind : kind) : null;
    if (NS.isString(k)) {
      var nid = NS.nodeIdFor(k, id);
      if (graph.nodes[nid]) return { status: "ok", nodeId: nid, candidates: [] };
      return none;
    }
    var matches = [];
    Object.keys(graph.nodes).forEach(function (nodeId) {
      var n = graph.nodes[nodeId];
      if (n && n.rawId === id) matches.push(nodeId);
    });
    matches.sort();
    if (matches.length === 0) return none;
    if (matches.length === 1) {
      return { status: "ok", nodeId: matches[0], candidates: [] };
    }
    return { status: "ambiguous", nodeId: null, rawId: id, candidates: matches };
  }

  NS.ambiguityResult = function ambiguityResult(resolved) {
    return { ambiguous: true, rawId: resolved.rawId || null,
      candidates: resolved.candidates.slice() };
  }

  // The node plus its MATCHES twins (§2.2 — one entity). Used by
  // the entity-centric queries; the twin set is the seed set, and
  // seeds are never returned as their own results.
  NS.twinNodeIds = function twinNodeIds(graph, nodeId) {
    var out = [nodeId];
    var adj = NS.adjacencyOf(graph);
    (adj[nodeId] || []).forEach(function (a) {
      if (a.type === "MATCHES" && out.indexOf(a.nodeId) === -1) {
        out.push(a.nodeId);
      }
    });
    return out;
  }

  NS.kindOf = function kindOf(options) {
    if (!options || typeof options !== "object") return null;
    return options.kind !== undefined ? options.kind : null;
  }

  // ---- §6.1 Core getters ---------------------------------------------

  // The node for an exact nodeId (or unambiguous rawId + kind).
  // Null means "not in this graph". Ambiguous bare rawId returns
  // the ambiguity object (§6.0).
  NS.getEntity = function getEntity(graph, id, kind) {
    var r = NS.resolveId(graph, id, kind);
    if (r.status === "ambiguous") return NS.ambiguityResult(r);
    if (r.status !== "ok") return null;
    return graph.nodes[r.nodeId] || null;
  }

  // All nodes of a kind, sorted by nodeId. An unknown kind has no
  // nodes: [] (measured empty, not an error — the kind list is
  // closed, so an unknown kind names nothing in any graph).
  NS.getNodesByKind = function getNodesByKind(graph, kind) {
    if (!graph || !NS.isPlainObject(graph.nodes) || !NS.isString(kind)) return [];
    var out = [];
    Object.keys(graph.nodes).forEach(function (nodeId) {
      var n = graph.nodes[nodeId];
      if (n && n.kind === kind) out.push(n);
    });
    return NS.sortedNodes(out);
  }

  // Generalizes related(): adjacent nodes filtered by edge direction
  // (out | in | both, default both — matching related() today),
  // edge type, and neighbor kind. depth defaults to 1; depth > 1 is
  // breadth-first with cycle protection, clamped to
  // MAX_NEIGHBOR_DEPTH (4, §6.1). The kind filter applies to the
  // returned nodes; intermediates of any kind may be stepped
  // through. Results are full nodes, sorted by nodeId; the start
  // node is never returned, even if a cycle leads back to it.
  NS.getNeighbors = function getNeighbors(graph, nodeId, options) {
    var kind = NS.kindOf(options);
    var r = NS.resolveId(graph, nodeId, kind);
    if (r.status === "ambiguous") return NS.ambiguityResult(r);
    if (r.status !== "ok") return [];
    options = options || {};
    var direction = options.direction || "both";
    if (direction !== "out" && direction !== "in") direction = "both";
    var depth = typeof options.depth === "number" && options.depth > 0
      ? Math.floor(options.depth) : 1;
    if (depth > NS.MAX_NEIGHBOR_DEPTH) depth = NS.MAX_NEIGHBOR_DEPTH;
    var adj = NS.adjacencyOf(graph);
    var seen = {};
    seen[r.nodeId] = true;
    var frontier = [r.nodeId];
    var found = {};
    var d = 0;
    while (frontier.length && d < depth) {
      d++;
      var next = [];
      frontier.forEach(function (id) {
        (adj[id] || []).forEach(function (a) {
          if (options.type && a.type !== options.type) return;
          if (direction === "out" && a.direction !== "out") return;
          if (direction === "in" && a.direction !== "in") return;
          if (seen[a.nodeId]) return;
          seen[a.nodeId] = true;
          next.push(a.nodeId);
          found[a.nodeId] = true;
        });
      });
      next.sort();
      frontier = next;
    }
    var out = [];
    Object.keys(found).forEach(function (id) {
      var n = graph.nodes[id];
      if (!n) return;
      if (options.kind && n.kind !== options.kind) return;
      out.push(n);
    });
    return NS.sortedNodes(out);
  }

  // All edges touching the node, each annotated with the node's
  // role (from | to) and the other endpoint's nodeId. Sorted by
  // (from, to, type) (§6.0). The edge objects are copies carrying
  // the annotation; the graph is never mutated.
  NS.getRelationships = function getRelationships(graph, nodeId, options) {
    var r = NS.resolveId(graph, nodeId, NS.kindOf(options));
    if (r.status === "ambiguous") return NS.ambiguityResult(r);
    if (r.status !== "ok") return [];
    var id = r.nodeId;
    var out = [];
    (graph && Array.isArray(graph.edges) ? graph.edges : [])
      .forEach(function (e) {
        if (!e || (e.from !== id && e.to !== id)) return;
        var role = e.from === id ? "out" : "in";
        out.push({ from: e.from, to: e.to, type: e.type,
          verificationStatus: e.verificationStatus !== undefined
            ? e.verificationStatus : null,
          role: role, otherNodeId: role === "out" ? e.to : e.from });
      });
    return out.sort(NS.byEdge);
  }
})(typeof window !== "undefined" ? window : this);
