/* MTI6-GTADWIY-COCKPIT — Global Search: Crypto World search, web search
 * Part of the js/global-search.js split. Classic script, no
 * import/export: loaded before js/global-search.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6GlobalSearch
 * namespace (G); the barrel assembles the public surface.
 * Move-only split — no behavior change. See js/global-search.js for
 * the file header.
 */
(function (global) {
  "use strict";
  var G = global.__MTI6GlobalSearch = global.__MTI6GlobalSearch || {};


  // ---- Crypto World extension (spec C10) -------------------------------
  // Local-only search over the Crypto World registries. Additive: it
  // reuses the existing architecture (same rendering, same "nothing
  // found" honesty) and never builds a second search engine. Every
  // source is behind a defensive typeof check: an absent registry is
  // skipped, never a crash. Empty query -> []. No live data, no
  // prices, no balances: a result never carries a price or balance.
  // Every result is {kind, id, title, subtitle, route, source,
  // verificationStatus}; route is always a real screen. Taxonomy
  // results keep route "#/encyclopedia" (pinned by
  // global-search-crypto-test.js) and carry the entry id, so the
  // rendered link deep-links to #/encyclopedia/<id> through the
  // router's per-entry route.
  G.CRYPTO_SEARCH_MAX_PER_SOURCE = 10;
  G.CRYPTO_SEARCH_MAX_TOTAL = 50;
  // Source order in the combined result list (taxonomy first).
  G.CRYPTO_SOURCE_ORDER = ["major-activity", "type", "strategy",
    "asset", "network", "protocol", "position", "opportunity"];

  // Match quality on the indexed fields: 3 exact name, 2 prefix,
  // 1 substring, 0 no match. Case-insensitive.
  G.cryptoMatchScore = function cryptoMatchScore(fields, q) {
    var best = 0;
    (fields || []).forEach(function (f) {
      var v = String(f || "").toLowerCase().trim();
      if (!v) return;
      if (v === q) best = Math.max(best, 3);
      else if (v.indexOf(q) === 0) best = Math.max(best, 2);
      else if (v.indexOf(q) !== -1) best = Math.max(best, 1);
    });
    return best;
  };
  G.cryptoSortScored = function cryptoSortScored(list) {
    list.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      var ta = String(a.title || "").toLowerCase();
      var tb = String(b.title || "").toLowerCase();
      return ta < tb ? -1 : ta > tb ? 1 : 0;
    });
    return list;
  };
  G.cryptoResult = function cryptoResult(kind, id, title, subtitle, route, source, verificationStatus) {
    return { kind: kind, id: id, title: title, subtitle: subtitle || "",
      route: route, source: source,
      verificationStatus: verificationStatus || "UNKNOWN" };
  };

  // Encyclopedia records, via the bridge when loaded (store first,
  // batch data fallback), else straight from CryptoWorld, else [].
  // Never throws; an unreadable store is an empty source, not a crash.
  G.cryptoWorldRecords = function cryptoWorldRecords() {
    if (global.EncyclopediaBridge && typeof global.EncyclopediaBridge.loadRecords === "function") {
      try {
        var r = global.EncyclopediaBridge.loadRecords();
        if (r && typeof r.then === "function") {
          return r.then(function (d) {
            return (d && Array.isArray(d.records)) ? d.records : [];
          }).catch(function () { return []; });
        }
        return Promise.resolve((r && Array.isArray(r.records)) ? r.records : []);
      } catch (e) { return Promise.resolve([]); }
    }
    if (global.CryptoWorld && typeof global.CryptoWorld.getAllRecords === "function") {
      try { return global.CryptoWorld.getAllRecords().catch(function () { return []; }); }
      catch (e) { return Promise.resolve([]); }
    }
    return Promise.resolve([]);
  };

  // Tolerant read of an optional peer module's list: tries each named
  // function in turn, then each named array. Absent module, absent
  // function, thrown error -> [] (source skipped, never a crash).
  G.peerList = function peerList(mod, fnNames, arrayNames) {
    if (!mod) return [];
    var i;
    for (i = 0; i < fnNames.length; i++) {
      if (typeof mod[fnNames[i]] === "function") {
        try {
          var out = mod[fnNames[i]]();
          return Array.isArray(out) ? out : [];
        } catch (e) { return []; }
      }
    }
    for (i = 0; i < arrayNames.length; i++) {
      if (Array.isArray(mod[arrayNames[i]])) return mod[arrayNames[i]];
    }
    return [];
  };

  // Search every Crypto World source. Returns a Promise of normalized
  // results, capped at 10 per source and 50 total, ordered by source
  // priority, then exact > prefix > substring within a source.
  G.searchCryptoWorld = function searchCryptoWorld(query) {
    var q = String(query || "").trim().toLowerCase();
    if (!q) return Promise.resolve([]);
    return G.cryptoWorldRecords().then(function (records) {
      var byId = {};
      (records || []).forEach(function (r) {
        if (r && typeof r.id === "string") byId[r.id] = r;
      });
      function titleOf(id) {
        var r = byId[id];
        return r ? (r.title || id) : id;
      }
      var groups = {};
      G.CRYPTO_SOURCE_ORDER.forEach(function (k) { groups[k] = []; });
      function push(kind, fields, result) {
        var score = G.cryptoMatchScore(fields, q);
        if (score > 0) { result.score = score; groups[kind].push(result); }
      }

      // Major Activities / Types / Strategies (canonical 60 + Batch B).
      (records || []).forEach(function (rec) {
        if (!rec || typeof rec.title !== "string") return;
        var fields = [rec.title].concat(rec.aliases || []);
        if (rec.level === "MAJOR_ACTIVITY") {
          push("major-activity", fields, G.cryptoResult("major-activity", rec.id, rec.title,
            "Major Activity · Crypto World", "#/encyclopedia", "CryptoWorld", rec.verificationStatus));
        } else if (rec.level === "TYPE") {
          push("type", fields, G.cryptoResult("type", rec.id, rec.title,
            "Type of " + titleOf(rec.parentRef), "#/encyclopedia", "CryptoWorld", rec.verificationStatus));
        } else if (rec.level === "STRATEGY") {
          push("strategy", fields, G.cryptoResult("strategy", rec.id, rec.title,
            "Strategy of " + titleOf(rec.parentRef), "#/encyclopedia", "CryptoWorld", rec.verificationStatus));
        }
      });

      // Assets: AssetIntelligence classes (by label / id) plus any
      // assets-registry records (by title / canonicalName / symbol /
      // assetClass). No individual asset is invented: only records the
      // registries actually hold are returned.
      G.peerList(global.AssetIntelligence, ["listClasses"], ["CLASSES"]).forEach(function (c) {
        if (!c) return;
        push("asset", [c.label || c.canonicalName, c.id, c.description],
          G.cryptoResult("asset", c.id, c.label || c.canonicalName || c.id,
            "Asset class" + (c.id ? " · " + c.id : ""), "#/crypto-world",
            "AssetIntelligence", c.verificationStatus));
      });
      (records || []).forEach(function (rec) {
        if (!rec || rec.registry !== "assets" || typeof rec.title !== "string") return;
        push("asset", [rec.title, rec.canonicalName, rec.symbol, rec.assetClass],
          G.cryptoResult("asset", rec.id, rec.title,
            "Asset" + (rec.assetClass ? " · " + rec.assetClass : ""), "#/crypto-world",
            "CryptoWorld", rec.verificationStatus));
      });

      // Networks: NetworkIntelligence example networks (by name / vm)
      // plus any chains-registry records.
      G.peerList(global.NetworkIntelligence, ["listNetworks", "getExampleNetworks"],
        ["EXAMPLE_NETWORKS", "NETWORKS"]).forEach(function (n) {
        if (!n) return;
        push("network", [n.name || n.canonicalName, n.id, n.vm, n.ecosystem],
          G.cryptoResult("network", n.id, n.name || n.canonicalName || n.id,
            "Network" + (n.vm ? " · " + n.vm : ""), "#/crypto-world",
            "NetworkIntelligence", n.verificationStatus));
      });
      (records || []).forEach(function (rec) {
        if (!rec || rec.registry !== "chains" || typeof rec.title !== "string") return;
        push("network", [rec.title, rec.name, rec.vm, rec.ecosystem],
          G.cryptoResult("network", rec.id, rec.title,
            "Network" + (rec.vm ? " · " + rec.vm : ""), "#/crypto-world",
            "CryptoWorld", rec.verificationStatus));
      });

      // Protocols: ProtocolIntelligence when loaded (by name / category)
      // plus any protocols-registry records. Absent module -> skipped.
      G.peerList(global.ProtocolIntelligence, ["listProtocols", "getAllProtocols"],
        ["PROTOCOLS", "protocols"]).forEach(function (p) {
        if (!p) return;
        // ProtocolIntelligence records carry their canonical id as
        // protocolId (the same id the store record uses); older shapes
        // used id. Read both so the registry-derived entry carries the
        // canonical id and the dedupe below can recognise its twin.
        var pid = p.protocolId || p.id;
        push("protocol", [p.name, pid, p.category],
          G.cryptoResult("protocol", pid, p.name || pid,
            "Protocol" + (p.category ? " · " + p.category : ""), "#/crypto-world",
            "ProtocolIntelligence", p.verificationStatus));
      });
      (records || []).forEach(function (rec) {
        if (!rec || rec.registry !== "protocols" || typeof rec.title !== "string") return;
        push("protocol", [rec.title, rec.name, rec.category],
          G.cryptoResult("protocol", rec.id, rec.title,
            "Protocol" + (rec.category ? " · " + rec.category : ""), "#/crypto-world",
            "CryptoWorld", rec.verificationStatus));
      });

      // Positions: PositionIntelligence when loaded (by asset / protocol
      // / activity) plus any positions-registry records. Route is the
      // real Wallets screen. Absent module -> skipped.
      G.peerList(global.PositionIntelligence, ["listPositions", "getAllPositions"],
        ["POSITIONS", "positions"]).forEach(function (pos) {
        if (!pos) return;
        var pSub = [pos.protocol, pos.activity, pos.majorActivityId]
          .filter(function (x) { return !!x; }).join(" · ") || "Position";
        push("position", [pos.title, pos.asset, pos.protocol, pos.activity,
          pos.majorActivityId, pos.id],
          G.cryptoResult("position", pos.id, pos.title || pos.asset || pos.id,
            pSub, "#/wallets", "PositionIntelligence", pos.verificationStatus));
      });
      (records || []).forEach(function (rec) {
        if (!rec || rec.registry !== "positions") return;
        push("position", [rec.title, rec.asset, rec.protocol, rec.activity,
          rec.majorActivityId, rec.id],
          G.cryptoResult("position", rec.id, rec.title || rec.asset || rec.id,
            "Position", "#/wallets", "CryptoWorld", rec.verificationStatus));
      });

      // Opportunities: OpportunityIntelligence (by asset / strategy).
      // Route is the real Opportunities screen.
      G.peerList(global.OpportunityIntelligence, ["listOpportunities"],
        ["opportunities"]).forEach(function (op) {
        if (!op) return;
        var stratTitle = op.strategyId ? titleOf(op.strategyId) : "";
        var typeTitle = op.typeId ? titleOf(op.typeId) : "";
        var assetLabel = (op.assetRef && op.assetRef.assetClassId) || "";
        var protoName = (op.protocolRef && op.protocolRef.name) || "";
        var oTitle = stratTitle || op.id;
        var oSub = [assetLabel, typeTitle, protoName]
          .filter(function (x) { return !!x; }).join(" · ") || "Opportunity";
        push("opportunity", [oTitle, op.id, assetLabel, stratTitle, typeTitle, protoName],
          G.cryptoResult("opportunity", op.id, oTitle, oSub,
            "#/opportunities", "OpportunityIntelligence", op.verificationStatus));
      });

      // Reconciliation (Universal Search Phase 1 completion): the
      // same canonical entity can arrive twice in one entity group —
      // once as the Crypto World STORE record and once as a
      // registry-derived entry (NetworkIntelligence / AssetIntelligence
      // / ProtocolIntelligence / PositionIntelligence, whose records
      // the import gate derived FROM the canonical store records).
      // Collapse each group by canonical id so an entity appears once:
      // the store record is authoritative for identity and wins; a
      // dropped twin's subtitle is adopted only when it strictly
      // extends the kept line's subtitle (it may carry the category /
      // vm the store record's own fields do not spell out). Entries
      // without a usable id, and genuinely distinct entities (the
      // three dYdX records live in different groups with different
      // ids), are never collapsed.
      function dedupeEntityKind(list) {
        var byId = {};
        var outList = [];
        (list || []).forEach(function (r) {
          var id = (r && typeof r.id === "string" && r.id) ? r.id : null;
          if (!id) { outList.push(r); return; }
          var kept = byId[id];
          if (!kept) { byId[id] = r; outList.push(r); return; }
          var storeEntry = kept.source === "CryptoWorld" ? kept
            : (r.source === "CryptoWorld" ? r : null);
          var other = r;
          if (storeEntry && storeEntry !== kept) {
            var idx = outList.indexOf(kept);
            if (idx !== -1) outList[idx] = storeEntry;
            other = kept;
            kept = storeEntry;
            byId[id] = kept;
          }
          if (other.subtitle && kept.subtitle &&
              other.subtitle.length > kept.subtitle.length &&
              other.subtitle.indexOf(kept.subtitle) === 0) {
            kept.subtitle = other.subtitle;
          } else if (other.subtitle && !kept.subtitle) {
            kept.subtitle = other.subtitle;
          }
          if (typeof other.score === "number" && other.score > (kept.score || 0)) {
            kept.score = other.score;
          }
        });
        return outList;
      }
      ["asset", "network", "protocol", "position"].forEach(function (k) {
        groups[k] = dedupeEntityKind(groups[k]);
      });

      var out = [];
      G.CRYPTO_SOURCE_ORDER.forEach(function (kind) {
        G.cryptoSortScored(groups[kind]);
        groups[kind].slice(0, G.CRYPTO_SEARCH_MAX_PER_SOURCE).forEach(function (r) {
          if (out.length < G.CRYPTO_SEARCH_MAX_TOTAL) { delete r.score; out.push(r); }
        });
      });
      return out;
    });
  };

  G.searchWeb = function searchWeb(query) {    var jobs = [];
    jobs.push(fetch("https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=" + encodeURIComponent(query) + "&format=json&origin=*")
      .then(function (res) { if (!res.ok) throw new Error("http"); return res.json(); })
      .then(function (data) {
        G.record("wikipedia", true);
        return ((data.query && data.query.search) || []).slice(0, 5).map(function (s) {
          return { title: s.title, snippet: G.stripTags(s.snippet).slice(0, 200), url: "https://en.wikipedia.org/wiki/" + encodeURIComponent(s.title.replace(/ /g, "_")) };
        });
      }).catch(function () { G.record("wikipedia", false); return []; }));
    jobs.push(fetch("https://hn.algolia.com/api/v1/search?query=" + encodeURIComponent(query) + "&hitsPerPage=5")
      .then(function (res) { if (!res.ok) throw new Error("http"); return res.json(); })
      .then(function (data) {
        G.record("hacker-news", true);
        return (data.hits || []).filter(function (h) { return h.title; }).map(function (h) {
          return { title: h.title, snippet: "", url: h.url || ("https://news.ycombinator.com/item?id=" + h.objectID) };
        });
      }).catch(function () { G.record("hacker-news", false); return []; }));
    return Promise.all(jobs).then(function (parts) { return { wiki: parts[0], hn: parts[1] }; });
  };
})(window);
