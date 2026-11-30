/* MTI6-GTADWIY-COCKPIT — star-world: entity resolution + rendering helpers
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

  // WE-5: STAR per-entity intents (contract §6, Ruling 4 — the
  // STAR-facing use, contract §10 Decision 4). Every intent below
  // answers ONLY through WorldQuery: the reply is a prose rendering
  // of the getter's own result for the same entity — same nodeIds,
  // same order, same values. STAR adds no private re-implementation
  // of any question and no hard-coded count. The name in the
  // question is resolved to a node by resolveEntity (below); a
  // bare name that matches more than one entity is asked back,
  // never guessed (the Standing Anchor Rule, §6.0); a name that
  // matches nothing is a measured absence. Every answer carries
  // its basis (graph counts, integrity status, source states) and
  // the demo footer. On a FAILED collection (§7.2) no entity data
  // is presented as current — the failures are the deliverable.
  //
  // Phrases that name the aggregate domains STAR already answers
  // (pipeline, candidates, resources, opportunities) are NOT
  // entity intents — they fall through to those routes. Phrases
  // that name the current selection ("this", "it", "selected")
  // are NOT entity intents either — they fall through to the CW-9
  // context routes, which answer from the selection STAR keeps.

  NS.CONTEXT_PHRASES = ["this", "it", "that", "selected",
    "the context", "my context", "the current context",
    "this asset", "this protocol", "this workspace",
    "the selection", "my selection"];
  // Words that route to STAR's aggregate answers, never to an
  // entity intent — checked inside the extracted phrase.
  NS.SKIP_WORDS = ["pipeline", "candidate", "frozen", "resource",
    "capability gap", "opportunit"];

  // Kind words a question may carry ("the network ethereum",
  // "the asset bitcoin"): stripped from the phrase and used as
  // the resolution context. Strategy / type / major / family are
  // CRYPTO_RECORD levels, not kinds.
  NS.KIND_WORDS = {
    protocol: { kind: "PROTOCOL" }, asset: { kind: "ASSET" },
    network: { kind: "NETWORK" }, opportunity: { kind: "OPPORTUNITY" },
    wallet: { kind: "WALLET" }, principal: { kind: "PRINCIPAL" },
    strategy: { kind: "CRYPTO_RECORD", level: "STRATEGY" },
    type: { kind: "CRYPTO_RECORD", level: "TYPE" },
    major: { kind: "CRYPTO_RECORD", level: "MAJOR_ACTIVITY" },
    family: { kind: "CRYPTO_RECORD", level: "FAMILY" }
  };

  NS.cleanPhrase = function cleanPhrase(raw) {
    if (!raw) return null;
    var p = String(raw).trim().replace(/\s+/g, " ")
      .replace(/[?.,!]+$/, "").trim();
    if (!p) return null;
    var low = p.toLowerCase();
    if (NS.CONTEXT_PHRASES.indexOf(low) !== -1) return null;
    if (/^(this|that|it)\b/.test(low)) return null;
    for (var i = 0; i < NS.SKIP_WORDS.length; i++) {
      if (low.indexOf(NS.SKIP_WORDS[i]) !== -1) return null;
    }
    return p;
  }

  NS.stripKind = function stripKind(phrase) {
    var p = String(phrase || "").trim();
    var low = p.toLowerCase().replace(/^the\s+/, "");
    var first = low.split(" ")[0];
    var kw = NS.KIND_WORDS[first];
    if (!kw) return { phrase: p, kindCtx: null };
    var rest = low.slice(first.length).trim();
    if (!rest) return { phrase: p, kindCtx: null };
    return { phrase: rest, kindCtx: kw };
  }

  NS.nodeMatchesKind = function nodeMatchesKind(node, kindCtx) {
    if (!kindCtx) return true;
    if (kindCtx.kind && node.kind !== kindCtx.kind) return false;
    if (kindCtx.level && node.level !== kindCtx.level) return false;
    return true;
  }

  // Resolves a name to one entity in the graph. Candidates match
  // on exact nodeId, exact rawId, exact label, or exact record
  // title (all case-insensitive) — never a substring, never a
  // guess. Candidates are grouped into entities by MATCHES twin
  // edges: the twins of one entity are one answer, not an
  // ambiguity. Returns { status: "ok", nodeId, group } (nodeId is
  // the anchor: the CRYPTO_RECORD twin when one exists, else the
  // first nodeId), { status: "ambiguous", groups } (each group an
  // anchor { label, kind, nodeId, nodeIds }), or
  // { status: "not_found", phrase }. Exposed on StarWorld as the
  // harness seam and for future consumers (Search) — the
  // resolution itself is STAR's, the answers are WorldQuery's.
  NS.resolveEntity = function resolveEntity(graph, phrase, kindCtx) {
    var p = String(phrase || "").trim().toLowerCase();
    if (!graph || !NS.isPlainObject(graph.nodes) || !p) {
      return { status: "not_found", phrase: phrase };
    }
    var candidates = [];
    if (p.indexOf(":") !== -1) {
      if (graph.nodes[p]) candidates.push(p);
      else {
        var lower = p.toLowerCase();
        Object.keys(graph.nodes).forEach(function (id) {
          if (id.toLowerCase() === lower) candidates.push(id);
        });
      }
    } else {
      Object.keys(graph.nodes).forEach(function (id) {
        var n = graph.nodes[id];
        if (!n) return;
        var raw = String(n.rawId || "").toLowerCase();
        var label = String(n.label || "").toLowerCase();
        var title = n.record && String(n.record.title || "").toLowerCase();
        if (raw === p || label === p || title === p) candidates.push(id);
      });
    }
    candidates.sort();
    if (!candidates.length) return { status: "not_found", phrase: phrase };
    // Group by MATCHES twin edges: union-find over the candidate
    // set, so one entity's twins never read as an ambiguity.
    var parent = {};
    candidates.forEach(function (id) { parent[id] = id; });
    function find(x) {
      while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
      return x;
    }
    (graph.edges || []).forEach(function (e) {
      if (!e || e.type !== "MATCHES") return;
      if (parent.hasOwnProperty(e.from) && parent.hasOwnProperty(e.to)) {
        var a = find(e.from), b = find(e.to);
        if (a !== b) parent[a] = b;
      }
    });
    var groups = {};
    candidates.forEach(function (id) {
      var root = find(id);
      (groups[root] = groups[root] || []).push(id);
    });
    var groupList = Object.keys(groups).sort().map(function (root) {
      var ids = groups[root].slice().sort();
      var anchor = ids[0];
      ids.forEach(function (id) {
        if (graph.nodes[id] && graph.nodes[id].kind === "CRYPTO_RECORD") anchor = id;
      });
      var an = graph.nodes[anchor];
      return { label: NS.nodeLabel(an), kind: an.kind, nodeId: anchor, nodeIds: ids };
    });
    if (kindCtx) {
      // A kind word selects WHICH entity and which anchor — it
      // never amputates the twin set: the group qualifies when any
      // member matches, and the anchor becomes the matching member.
      groupList = groupList.filter(function (g) {
        return g.nodeIds.some(function (id) {
          return NS.nodeMatchesKind(graph.nodes[id], kindCtx);
        });
      });
      groupList.forEach(function (g) {
        var match = g.nodeIds.filter(function (id) {
          return NS.nodeMatchesKind(graph.nodes[id], kindCtx);
        }).sort();
        if (match.length) {
          g.nodeId = match[0];
          g.kind = graph.nodes[match[0]].kind;
          g.label = NS.nodeLabel(graph.nodes[match[0]]);
        }
      });
      if (!groupList.length) return { status: "not_found", phrase: phrase };
    }
    // NodeId-sorted groups, so the disambiguation question is
    // deterministic.
    groupList.sort(function (a, b) { return a.nodeId < b.nodeId ? -1 : 1; });
    if (groupList.length === 1) {
      return { status: "ok", nodeId: groupList[0].nodeId,
        group: groupList[0].nodeIds, label: groupList[0].label,
        kind: groupList[0].kind };
    }
    return { status: "ambiguous", groups: groupList, phrase: phrase };
  }

  NS.isPlainObject = function isPlainObject(v) {
    return v !== null && typeof v === "object" && !Array.isArray(v);
  }

  NS.nodeLabel = function nodeLabel(n) {
    if (!n) return "?";
    return n.label || (n.record && n.record.title) || n.nodeId;
  }

  NS.nodeRef = function nodeRef(n) {
    return NS.nodeLabel(n) + " (" + n.kind + ", " + n.nodeId + ")";
  }

  // NodeId-sorted list lines, capped with "+N more" (the getters
  // already sort; the cap keeps a long answer readable and the
  // count always states the full total).
  NS.nodeList = function nodeList(nodes, cap) {
    var limit = cap || 10;
    var shown = (nodes || []).slice(0, limit).map(NS.nodeRef);
    if ((nodes || []).length > limit) {
      shown.push("+" + ((nodes || []).length - limit) + " more");
    }
    return shown;
  }

  // A fresh collection with the snapshot (so the integrity report's
  // duplicate check can run) plus the integrity report itself.
  // Returns { graph, snapshot, sourceStates, report } or
  // { error } — the error is itself an honest answer, never a
  // silent fall-through.
  NS.collectFull = async function collectFull() {
    var WE = global.WorldEngine;
    var WQ = global.WorldQuery;
    if (!WE || typeof WE.collect !== "function" ||
        typeof WE.buildGraph !== "function") {
      return { error: "WorldEngine is NOT LOADED, so no entity can be read from the graph right now." };
    }
    if (!WQ) {
      return { error: "WorldQuery is NOT LOADED, so no per-entity question can be answered from the query surface right now." };
    }
    var snap = null;
    try { snap = await WE.collect(); } catch (e) {
      return { error: "The World Engine collection failed (" + (e && e.message ? e.message : "unknown error") + "), so no entity answer is available." };
    }
    var graph = null;
    try { graph = WE.buildGraph(snap.snapshot); } catch (e) {
      return { error: "The World Engine graph could not be built (" + (e && e.message ? e.message : "unknown error") + "), so no entity answer is available." };
    }
    var report = null;
    var IE = global.IntegrityEngine;
    if (IE && typeof IE.assessCollection === "function") {
      try {
        report = IE.assessCollection({ graph: graph, snapshot: snap.snapshot,
          sourceStates: snap.sourceStates });
      } catch (e) { report = null; }
    }
    return { graph: graph, snapshot: snap.snapshot,
      sourceStates: snap.sourceStates, report: report };
  }

  // The §8 basis every per-entity answer carries: graph counts,
  // integrity status, source states. Uncomputed checks are never
  // rendered as 0 here either — the integrity line says UNKNOWN
  // when the engine did not load.
  NS.basisText = function basisText(c) {
    var st = (c.graph && c.graph.stats) || {};
    var lines = ["Graph: " + (st.nodeCount || 0) + " nodes / " +
      (st.edgeCount || 0) + " relationships / " +
      (st.unresolvedCount || 0) + " unresolved."];
    if (c.report) {
      if (c.report.status === "OK") lines.push("Integrity: OK.");
      else if (c.report.status === "DEGRADED") {
        lines.push("Integrity: DEGRADED — " +
          (c.report.degradationReasons || []).join("; ") + ".");
      } else {
        lines.push("Integrity: FAILED — " +
          (c.report.failures || []).join("; ") + ".");
      }
    } else {
      lines.push("Integrity: UNKNOWN (integrity engine not loaded).");
    }
    var states = c.sourceStates || {};
    var names = Object.keys(states).sort();
    if (!names.length) {
      lines.push("Sources: UNKNOWN (no collection state).");
    } else {
      var bad = names.filter(function (k) {
        var s = states[k] && states[k].state;
        return s === "NOT_LOADED" || s === "ERROR";
      });
      if (!bad.length) lines.push("Sources: all " + names.length + " LOADED.");
      else {
        lines.push("Sources: " + bad.map(function (k) {
          return k + " " + states[k].state;
        }).join(", ") + " — this answer is partial.");
      }
    }
    return "Basis: " + lines.join(" ");
  }

  NS.notFoundText = function notFoundText(phrase, c) {
    var st = (c.graph && c.graph.stats) || {};
    return "“" + phrase + "” is not recorded in the World Engine graph — " +
      "no node matches that name, raw id, or title. The collection ran (" +
      (st.nodeCount || 0) + " nodes); this is a measured absence, not a " +
      "lookup failure. Check the spelling, or name the kind — for example " +
      "“what does MTI6 know about the network ethereum?”.";
  }

  NS.ambiguityText = function ambiguityText(phrase, resolved) {
    var lines = ["“" + phrase + "” names more than one thing in the graph, " +
      "so I will not guess. Which one did you mean?"];
    resolved.groups.forEach(function (g) {
      var others = g.nodeIds.filter(function (id) { return id !== g.nodeId; });
      lines.push("• " + g.label + " (" + g.kind + ", " + g.nodeId + ")" +
        (others.length ? " — same entity as " + others.join(", ") : ""));
    });
    lines.push("Ask again naming the kind — for example “what does MTI6 " +
      "know about the network ethereum?” — or just reply with the kind " +
      "itself, like “asset”.");
    return lines.join("\n");
  }

  NS.asArray = function asArray(v) { return Array.isArray(v) ? v : []; }

  // Neighbours of the ENTITY (its MATCHES twin set), not of one
  // node: getNeighbors is node-level (§6.0), so the consumer
  // composes it over the twin set — the union of the getter's own
  // results, nodeId-sorted, twins excluded (a twin is the entity
  // itself, not a neighbour). The MATCHES link itself stays
  // visible in the relationships section below.
  NS.entityNeighbors = function entityNeighbors(c, resolved) {
    var WQ = global.WorldQuery, g = c.graph;
    var seen = {}, out = [];
    resolved.group.forEach(function (id) {
      NS.asArray(WQ.getNeighbors(g, id)).forEach(function (n) {
        if (resolved.group.indexOf(n.nodeId) !== -1) return;
        if (seen[n.nodeId]) return;
        seen[n.nodeId] = true;
        out.push(n);
      });
    });
    out.sort(function (a, b) {
      return a.nodeId < b.nodeId ? -1 : a.nodeId > b.nodeId ? 1 : 0;
    });
    return out;
  }

  // Relationships touching the ENTITY: the union of
  // getRelationships over the twin set, deduped by (from, to,
  // type), sorted by (from, to, type) like the getter. The role
  // is relative to the anchor node.
  NS.entityRelationships = function entityRelationships(c, resolved) {
    var WQ = global.WorldQuery, g = c.graph;
    var seen = {}, out = [];
    resolved.group.forEach(function (id) {
      NS.asArray(WQ.getRelationships(g, id)).forEach(function (e) {
        var key = e.from + "|" + e.to + "|" + e.type;
        if (seen[key]) return;
        seen[key] = true;
        out.push({ from: e.from, to: e.to, type: e.type,
          verificationStatus: e.verificationStatus !== undefined
            ? e.verificationStatus : null,
          role: e.from === resolved.nodeId ? "out" : "in",
          otherNodeId: e.from === resolved.nodeId ? e.to : e.from });
      });
    });
    out.sort(function (a, b) {
      if (a.from !== b.from) return a.from < b.from ? -1 : 1;
      if (a.to !== b.to) return a.to < b.to ? -1 : 1;
      if (a.type !== b.type) return a.type < b.type ? -1 : 1;
      return 0;
    });
    return out;
  }
})(typeof window !== "undefined" ? window : this);
