/* MTI6-GTADWIY-COCKPIT — star-world: entity answer renderers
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

  NS.renderKnow = function renderKnow(c, resolved) {
    var WQ = global.WorldQuery;
    var g = c.graph;
    var node = g.nodes[resolved.nodeId];
    var neighbors = NS.entityNeighbors(c, resolved);
    var rels = NS.entityRelationships(c, resolved);
    var strategies = NS.asArray(WQ.getStrategies(g, resolved.nodeId));
    var fresh = WQ.getFreshness(g, resolved.nodeId) || null;
    var byType = {};
    rels.forEach(function (e) { byType[e.type] = (byType[e.type] || 0) + 1; });
    var typeParts = Object.keys(byType).sort().map(function (k) {
      return k + " " + byType[k];
    });
    var lines = ["What MTI6 records about " + NS.nodeLabel(node) +
      " (" + node.kind + ", " + node.nodeId + "):"];
    lines.push("• Verification: " + (node.verificationStatus || "UNKNOWN") +
      (node.verificationStatus === "UNVERIFIED" ? " — imported is not verified." : "."));
    lines.push("• Connected: " + neighbors.length + " neighbour(s)" +
      (neighbors.length ? ": " + NS.nodeList(neighbors, 8).join("; ") : " — none recorded."));
    lines.push("• Relationships: " + rels.length + " recorded edge(s)" +
      (rels.length ? " — " + typeParts.join(", ") + "." : "."));
    lines.push("• Strategies using it: " + strategies.length +
      (strategies.length ? ": " + NS.nodeList(strategies, 8).join("; ") : " — none recorded."));
    lines.push("• Freshness: " + (fresh ? fresh.state : "UNKNOWN") +
      (fresh && fresh.basis ? " — " + fresh.basis : " — no freshness verdict available."));
    return lines.join("\n");
  }

  NS.renderConnected = function renderConnected(c, resolved) {
    var WQ = global.WorldQuery;
    var g = c.graph;
    var node = g.nodes[resolved.nodeId];
    var neighbors = NS.entityNeighbors(c, resolved);
    var rels = NS.entityRelationships(c, resolved);
    var byKind = {};
    neighbors.forEach(function (n) {
      (byKind[n.kind] = byKind[n.kind] || []).push(n);
    });
    var byType = {};
    rels.forEach(function (e) { byType[e.type] = (byType[e.type] || 0) + 1; });
    var lines = ["Everything connected to " + NS.nodeLabel(node) +
      " (" + node.kind + ", " + node.nodeId + ") — " +
      neighbors.length + " neighbour(s), nodeId-sorted:"];
    Object.keys(byKind).sort().forEach(function (k) {
      lines.push("• " + k + " (" + byKind[k].length + "): " +
        NS.nodeList(byKind[k], 10).join("; "));
    });
    if (!neighbors.length) lines.push("• No neighbours recorded.");
    lines.push("• Relationships by edge type: " +
      (rels.length ? Object.keys(byType).sort().map(function (k) {
        return k + " " + byType[k];
      }).join(", ") : "none recorded") + ".");
    return lines.join("\n");
  }

  NS.renderDependencies = function renderDependencies(c, resolved) {
    var WQ = global.WorldQuery;
    var g = c.graph;
    var node = g.nodes[resolved.nodeId];
    var deps = NS.asArray(WQ.getDependencies(g, resolved.nodeId));
    var lines = ["What " + NS.nodeLabel(node) + " (" + node.kind + ", " + node.nodeId + ") depends on " +
      "(recorded dependencies, shortest-path depth):"];
    if (!deps.length) {
      lines.push("• No recorded dependencies — nothing in the graph records " +
        "a dependency for this entity (MATCHES twins are the same entity, " +
        "not dependencies).");
    } else {
      deps.forEach(function (d) {
        lines.push("• " + NS.nodeRef(d) + " — depth " + d.depth + ".");
      });
    }
    return lines.join("\n");
  }

  NS.renderDependents = function renderDependents(c, resolved) {
    var WQ = global.WorldQuery;
    var g = c.graph;
    var node = g.nodes[resolved.nodeId];
    var deps = NS.asArray(WQ.getDependents(g, resolved.nodeId));
    var lines = ["What depends on " + NS.nodeLabel(node) + " (" + node.kind + ", " + node.nodeId + ")" +
      " (recorded dependents, shortest-path depth):"];
    if (!deps.length) {
      lines.push("• Nothing recorded depends on this entity.");
    } else {
      deps.forEach(function (d) {
        lines.push("• " + NS.nodeRef(d) + " — depth " + d.depth + ".");
      });
    }
    return lines.join("\n");
  }

  NS.renderPath = function renderPath(c, from, to) {
    var WQ = global.WorldQuery;
    var g = c.graph;
    var fn = g.nodes[from.nodeId];
    var tn = g.nodes[to.nodeId];
    var path = WQ.getPath(g, from.nodeId, to.nodeId);
    var head = "Recorded path from " + NS.nodeLabel(fn) + " (" + fn.kind + ", " + fn.nodeId + ") to " +
      NS.nodeLabel(tn) + " (" + tn.kind + ", " + tn.nodeId + ") (graph path — explicitly NOT transaction routing):";
    if (!path) {
      return head + "\n• No path in the recorded graph between these two " +
        "entities — a fact, not an error. No route is invented.";
    }
    if (path.nodes.length === 1) {
      return head + "\n• The two names resolve to the same node (" +
        NS.nodeRef(fn) + ") — the path is zero-length.";
    }
    var parts = [];
    path.nodes.forEach(function (id, i) {
      parts.push(NS.nodeLabel(g.nodes[id]));
      if (i < path.edges.length) parts.push("—" + path.edges[i].type + "→");
    });
    return head + "\n• " + parts.join(" ") + "\n• Hops: " + path.edges.length +
      " (" + path.edges.map(function (e) { return e.type; }).join(", ") + ").";
  }

  NS.renderStrategies = function renderStrategies(c, resolved) {
    var WQ = global.WorldQuery;
    var g = c.graph;
    var node = g.nodes[resolved.nodeId];
    var strategies = NS.asArray(WQ.getStrategies(g, resolved.nodeId));
    var lines = ["Strategies using " + NS.nodeLabel(node) + " (" + node.kind + ", " + node.nodeId + "): " +
      strategies.length + " recorded."];
    if (!strategies.length) {
      lines.push("• None recorded — getStrategies returned a measured empty.");
    } else {
      NS.nodeList(strategies, 10).forEach(function (s) { lines.push("• " + s); });
    }
    return lines.join("\n");
  }

  NS.renderEvidence = function renderEvidence(c, resolved) {
    var WQ = global.WorldQuery;
    var g = c.graph;
    var node = g.nodes[resolved.nodeId];
    var ev = WQ.getEvidence(g, resolved.nodeId) || {};
    var lines = ["Why " + NS.nodeLabel(node) + " (" + node.kind + ", " + node.nodeId + ") is " +
      (node.verificationStatus || "UNKNOWN") + " — the evidence MTI6 " +
      "actually holds:"];
    lines.push("• Source: " + (ev.source || "UNKNOWN") +
      " (origin " + (ev.origin || "UNKNOWN") + ", sourceType " +
      (ev.sourceType || "UNKNOWN") + ").");
    lines.push("• Acquired: " + (ev.acquiredAt || "not recorded") +
      "; retrieved: " + (ev.retrievedAt || "not recorded") +
      "; observed: " + (ev.observedAt || "not recorded") + ".");
    if (ev.evidence && ev.evidence.length) {
      lines.push("• Evidence items: " + ev.evidence.length + " — " +
        ev.evidence.map(function (e) {
          return (e.kind || "?") + " " + (e.ref || "?");
        }).join("; ") + ".");
    } else {
      lines.push("• Evidence items: none — no evidence recorded, which is " +
        "exactly why the record is UNVERIFIED.");
    }
    var hist = ev.transformationHistory || [];
    lines.push("• Transformation history: " + hist.length +
      (hist.length ? " entr" + (hist.length === 1 ? "y" : "ies") + " — " +
        hist.map(function (h) {
          return (h.action || "?") + " by " + (h.actor || "?") +
            (h.at ? " (" + String(h.at).slice(0, 10) + ")" : "");
        }).join("; ") + "." : " — none recorded."));
    lines.push("Provenance explains; it never promotes — this record stays " +
      (node.verificationStatus || "UNKNOWN") + ".");
    return lines.join("\n");
  }

  NS.renderFreshness = function renderFreshness(c, resolved) {
    var WQ = global.WorldQuery;
    var g = c.graph;
    var node = g.nodes[resolved.nodeId];
    var f = WQ.getFreshness(g, resolved.nodeId) || null;
    if (!f) {
      return "Freshness of " + NS.nodeLabel(node) + " (" + node.kind + ", " + node.nodeId + "): UNKNOWN — no freshness " +
        "verdict is available for this entity.";
    }
    var lines = ["Freshness of " + NS.nodeLabel(node) + " (" + node.kind + ", " + node.nodeId + "): " + f.state + "."];
    lines.push(f.basis || "No basis recorded.");
    if (f.assessedFrom && f.assessedFrom !== resolved.nodeId) {
      lines.push("Assessed from twin " + f.assessedFrom +
        " (the queried record carries no later attestation).");
    }
    lines.push("Last checked: " + (f.lastChecked || "none recorded") + ".");
    return lines.join("\n");
  }

  NS.renderStaleRecords = function renderStaleRecords(c) {
    var rep = c.report;
    if (!rep) {
      return "Stale records: UNMEASURED — the integrity engine is not " +
        "loaded, so staleness has not been computed.";
    }
    if (!rep.computed || !rep.computed.staleCount) {
      return "Stale records: UNMEASURED — no freshness policy is loaded " +
        "(WE-3), so no staleness count exists.";
    }
    var fr = rep.freshness || {};
    var lines = ["Stale records (measured): " + (rep.staleCount || 0) +
      " of " + (fr.total || 0) + " canonical records are STALE; " +
      (fr.current || 0) + " CURRENT, " + (fr.unknown || 0) +
      " UNKNOWN (no recorded attestation time)."];
    var staleIds = fr.staleNodeIds || [];
    if (!staleIds.length) {
      lines.push("• No stale records — none of the canonical records is " +
        "past its freshness window.");
    } else {
      lines.push("• Stale: " + staleIds.slice(0, 10).map(function (id) {
        var n = c.graph.nodes[id];
        return n ? NS.nodeRef(n) : id;
      }).join("; ") + (staleIds.length > 10
        ? " (+" + (staleIds.length - 10) + " more)" : ""));
    }
    return lines.join("\n");
  }

  NS.renderAssignments = function renderAssignments(c, resolved) {
    var WQ = global.WorldQuery;
    var g = c.graph;
    var node = g.nodes[resolved.nodeId];
    var list = NS.asArray(WQ.getAssignments(g, resolved.nodeId));
    var lines = ["Bots investigating " + NS.nodeLabel(node) + " (" + node.kind + ", " + node.nodeId + "): " +
      list.length + " recorded assignment(s)."];
    if (!list.length) {
      lines.push("• No assignments recorded for this entity — no bot is " +
        "recorded as investigating it, and no worker runtime exists.");
    } else {
      list.forEach(function (a) {
        var other = g.nodes[a.otherNodeId];
        lines.push("• " + (a.assignment ? NS.nodeLabel(a.assignment)
          : "(no assignment node)") + " — " + a.direction + " via " +
          a.edge.type + " to " + (other ? NS.nodeRef(other) : a.otherNodeId) + ".");
      });
    }
    lines.push("Workers active: 0 — NOT_CONNECTED. No worker runtime " +
      "exists; these are recorded assignments only, not live work.");
    return lines.join("\n");
  }

  NS.renderAlerts = function renderAlerts(c, resolved) {
    var WQ = global.WorldQuery;
    var g = c.graph;
    var node = g.nodes[resolved.nodeId];
    var list = NS.asArray(WQ.getAlerts(g, resolved.nodeId));
    var lines = ["Alerts concerning " + NS.nodeLabel(node) + " (" + node.kind + ", " + node.nodeId + "): " +
      list.length + " recorded."];
    if (!list.length) {
      lines.push("• No alerts recorded for this entity.");
    } else {
      list.forEach(function (a) {
        lines.push("• " + NS.nodeLabel(a.alert) + " — lifecycle " +
          (a.lifecycleState || "UNKNOWN") + ", truth " + a.truth +
          ", alarm " + (a.alarm ? "yes" : "no") + ".");
      });
    }
    return lines.join("\n");
  }
})(typeof window !== "undefined" ? window : this);
