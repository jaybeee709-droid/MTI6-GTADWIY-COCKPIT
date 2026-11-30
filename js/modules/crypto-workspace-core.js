/* MTI6-GTADWIY-COCKPIT — Crypto Workspace Frame, part: CW-3 core workspace depth
 *
 * Split of js/modules/crypto-workspace.js (v272): this file holds CW-3 core workspace depth.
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
  // ---- CW-3 core workspace depth -------------------------------------
  //
  // Workspace-specific primary content for the CORE workspaces
  // (registry §5, CW-3), rendered from CryptoWorkspace's core
  // derivations over the same canonical records — no new data, no
  // new stores, no per-workspace page forks (§91). View levels
  // change how much of the SAME records is shown, never which
  // truth (F-12): entity names render at every level; definitions,
  // full link lists and provenance detail join at ADVANCED / ALL.

  function corePanel(ws, data, level) {
    var core = data.core || {};
    switch (ws.workspaceId) {
      case "networks": return coreNetworks(core, level);
      case "protocols": return coreProtocols(core, level);
      case "markets-assets": return coreMarkets(core, level);
      case "portfolio": return corePortfolio(core, data);
      case "risk": return coreRisk(core, data);
      case "intelligence": return coreIntelligence(core, data);
      case "live-data": return coreLiveData(core);
      default: return null;
    }
  }

  function coreNetworks(core, level) {
    if (!core.networks) return null;
    var t = core.networkTotals || {};
    var kids = [P.meta(core.networks.length + " canonical networks · " + t.withNativeAsset +
      " with a native asset recorded on the record · " + t.protocolLinks +
      " recorded protocol→network links. Identity records only — no live chain state is attached to an identity (F-8).")];
    core.networks.forEach(function (n) {
      var rec = n.record;
      var box = P.U.el("div", { class: "cw2-major" }, [
        P.U.el("div", { class: "cw2-major-head" }, [
          P.U.el("a", { href: "#/encyclopedia/" + encodeURIComponent(rec.id), class: "cw2-rec-link" }, rec.title || rec.id),
          P.U.el("span", { class: "cw2-rec-state" }, rec.verificationStatus || "UNKNOWN")
        ])
      ]);
      box.appendChild(P.row("Chain ID", n.chainId !== null ? String(n.chainId)
        : "no numeric chain id recorded on this record"));
      if (n.nativeAsset) {
        box.appendChild(P.U.el("div", { class: "status-row" }, [
          P.U.el("span", {}, "Native asset (recorded)"),
          P.U.el("a", { href: "#/encyclopedia/" + encodeURIComponent(n.nativeAsset.id), class: "cw2-rec-link" },
            n.nativeAsset.title || n.nativeAsset.id)
        ]));
      } else {
        box.appendChild(P.row("Native asset",
          "NOT RECORDED on this record — the deferred Batch 1 native-asset backfill; never filled by name or ticker matching"));
      }
      box.appendChild(P.row("Assets recorded on this network", String(n.assets.length)));
      box.appendChild(P.row("Protocols recorded on this network", String(n.protocols.length)));
      if (level !== "STANDARD") {
        if (rec.definition) box.appendChild(P.meta(rec.definition));
        if (n.assets.length) {
          box.appendChild(P.U.el("h4", {}, "Assets"));
          n.assets.forEach(function (a) { box.appendChild(P.recordLine(a, 1)); });
        }
        if (n.protocols.length) {
          box.appendChild(P.U.el("h4", {}, "Protocols"));
          n.protocols.forEach(function (p) { box.appendChild(P.recordLine(p, 1)); });
        }
        if (level === "ALL") {
          box.appendChild(P.meta("Source: " + (rec.source || "not recorded") + " · " +
            (rec.importBatch || "batch not recorded") +
            (rec.aliases && rec.aliases.length ? " · aliases: " + rec.aliases.join(", ") : "")));
        }
      }
      kids.push(box);
    });
    return P.panel("Primary — Network Universe (CW-3)", kids);
  }

  function coreProtocols(core, level) {
    if (!core.protocols) return null;
    var kids = [P.meta(core.protocols.length + " canonical protocols · categories are the ProtocolIntelligence classifications of the same identities · activity links are each protocol's own recorded activityRefs — Chainlink and Pyth record NONE intentionally (registry §1G) and anchor the Oracle workspace through the oracle types instead.")];
    var byCat = {};
    core.protocols.forEach(function (p) {
      var c = p.category || "NOT_RECORDED";
      (byCat[c] = byCat[c] || []).push(p);
    });
    Object.keys(byCat).sort().forEach(function (cat) {
      kids.push(P.U.el("h4", {}, "Category: " + (cat === "NOT_RECORDED" ? "not recorded" : cat)));
      byCat[cat].forEach(function (p) {
        var rec = p.record;
        var box = P.U.el("div", { class: "cw2-major" }, [
          P.U.el("div", { class: "cw2-major-head" }, [
            P.U.el("a", { href: "#/encyclopedia/" + encodeURIComponent(rec.id), class: "cw2-rec-link" }, rec.title || rec.id),
            P.U.el("span", { class: "cw2-rec-state" }, (rec.verificationStatus || "UNKNOWN") + " · " +
              p.networks.length + " networks · " + p.activities.length + " activities")
          ])
        ]);
        if (rec.formerName) {
          box.appendChild(P.meta("Formerly " + rec.formerName + " — one canonical identity across the rebrand; the id never changes."));
        }
        if (!p.activities.length) {
          box.appendChild(P.meta("No recorded activityRefs — intentional on this record (see its recorded note); no activity relationship is fabricated to fill the field."));
        } else {
          box.appendChild(P.meta("Activities: " + p.activities.map(function (a) {
            return a.record ? (a.record.title || a.record.id) : "not recorded";
          }).join(" · ")));
        }
        box.appendChild(P.meta("Networks: " + (p.networks.length
          ? p.networks.map(function (n) { return n.title || n.id; }).join(" · ")
          : "none recorded")));
        if (level !== "STANDARD") {
          if (rec.definition) box.appendChild(P.meta(rec.definition));
          p.activities.forEach(function (a) {
            if (!a.record) return;
            var wsObj = a.workspaceId ? global.CryptoWorkspaceRegistry.getWorkspace(a.workspaceId) : null;
            box.appendChild(P.U.el("div", { class: "cw2-rec cw2-rec--i1" }, [
              P.U.el("a", { href: "#/encyclopedia/" + encodeURIComponent(a.record.id), class: "cw2-rec-link" },
                a.record.title || a.record.id),
              wsObj ? P.U.el("a", { href: global.CryptoWorkspaceRegistry.hrefFor(wsObj, a.record.id), class: "cw2-rec-state" },
                "open in " + wsObj.title) : P.U.el("span", { class: "cw2-rec-state" }, "")
            ]));
          });
          if (level === "ALL") {
            box.appendChild(P.row("Security state (ProtocolIntelligence twin)",
              p.twin ? (p.twin.securityState || "UNKNOWN") + " — a recorded state, not an audit result" : "NOT LOADED"));
            box.appendChild(P.meta("Source: " + (rec.source || "not recorded") + " · " +
              (rec.importBatch || "batch not recorded")));
          }
        }
        kids.push(box);
      });
    });
    return P.panel("Primary — Protocol Universe (CW-3)", kids);
  }

  function coreMarkets(core, level) {
    if (!core.assets) return null;
    var kids = [P.meta(core.assets.length + " canonical assets · " + core.assetKindCounts.native + " native · " +
      core.assetKindCounts.token + " tokens · classes are the AssetIntelligence classifications of the same identities. Identity only — a price is an observation with source and time, never part of identity (F-8): prices live on the Crypto Market screen (PriceScout) and router observations in the Live Data panel below."),
      P.meta("BTC (the native asset of the Bitcoin network) and WBTC (a wrapped representation recorded on Ethereum) are distinct canonical identities — never collapsed (§40).")];
    var byClass = {};
    core.assets.forEach(function (a) {
      var c = a.assetClass || "NOT_RECORDED";
      (byClass[c] = byClass[c] || []).push(a);
    });
    Object.keys(byClass).sort().forEach(function (cls) {
      kids.push(P.U.el("h4", {}, "Class: " + (cls === "NOT_RECORDED" ? "not recorded" : cls)));
      byClass[cls].forEach(function (a) {
        var rec = a.record;
        var box = P.U.el("div", { class: "cw2-major" }, [
          P.U.el("div", { class: "cw2-major-head" }, [
            P.U.el("a", { href: "#/encyclopedia/" + encodeURIComponent(rec.id), class: "cw2-rec-link" }, rec.title || rec.id),
            P.U.el("span", { class: "cw2-rec-state" }, (rec.symbol || "") + " · " + (rec.verificationStatus || "UNKNOWN"))
          ])
        ]);
        if (rec.formerName) {
          box.appendChild(P.meta("Formerly " + rec.formerName + " — recorded on this same record; the predecessor name never becomes a separate asset."));
        }
        if (a.network) {
          box.appendChild(P.U.el("div", { class: "status-row" }, [
            P.U.el("span", {}, "Recorded network"),
            P.U.el("a", { href: "#/encyclopedia/" + encodeURIComponent(a.network.id), class: "cw2-rec-link" },
              a.network.title || a.network.id)
          ]));
        } else {
          box.appendChild(P.row("Recorded network", "not recorded"));
        }
        box.appendChild(P.row("Kind", rec.nativeOrToken || "not recorded"));
        if (level !== "STANDARD") {
          if (rec.definition) box.appendChild(P.meta(rec.definition));
          if (a.hasContract) {
            box.appendChild(P.row("Contract address (recorded twin anchor)", a.twin.contractAddress));
          }
          if (level === "ALL") {
            box.appendChild(P.meta("Source: " + (rec.source || "not recorded") + " · " +
              (rec.importBatch || "batch not recorded")));
          }
        }
        kids.push(box);
      });
    });
    return P.panel("Primary — Asset Universe (CW-3)", kids);
  }

  function corePortfolio(core, data) {
    var kids = [];
    var ps = core.positionsSummary || { loaded: false, summary: null };
    if (!ps.loaded) {
      kids.push(P.meta("PositionIntelligence did not load — position state is NOT LOADED, not zero."));
    } else {
      var s = ps.summary;
      kids.push(P.row("Recorded positions", String(s.total)));
      kids.push(P.row("Open positions", String(s.open)));
      kids.push(P.row("Total value", s.totalValue === null || s.totalValue === undefined
        ? "UNAVAILABLE — no position source is connected; an unavailable value is never shown as zero"
        : String(s.totalValue)));
      kids.push(P.row("Total PnL", s.totalPnl === null || s.totalPnl === undefined
        ? "UNAVAILABLE — never derived from an unavailable value" : String(s.totalPnl)));
      if (s.note) kids.push(P.meta(s.note));
    }
    kids.push(P.meta("The holdings majors (Hold & Store Assets, Transfer Assets) drill down in Primary above. Transfer Assets carries 6 Types and ZERO recorded Strategies — an honest taxonomy gap (registry R-2); Batch C remains a separate owner freeze and nothing is backfilled here."));
    kids.push(P.meta("Balances and wallet accounts live in Wallet Intelligence under the §79 boundary — this workspace reads the same PositionIntelligence records and never duplicates a balance."));
    kids.push(P.linkBtn("#/positions", "Open the Positions screen"));
    kids.push(P.linkBtn("#/wallets", "Open Wallet Intelligence"));
    return P.panel("Primary — Positions & Holdings State (CW-3)", kids);
  }

  function coreRisk(core, data) {
    if (!core.risk) return null;
    var r = core.risk;
    var kids = [P.meta(r.dimensions.length + " canonical RiskIntelligence dimensions · " + r.profiles +
      " recorded risk profile(s). Risk renders as dimensions with evidence — no single score, no unexplained colour (F-14).")];
    r.dimensions.forEach(function (d) {
      kids.push(P.row(d.name, r.profiles ? d.assessed + " profile(s) assess it" : "NO RECORDED PROFILE"));
    });
    kids.push(P.U.el("h4", {}, "AngelSecurity — recorded alert state"));
    if (r.alertSummary) {
      var s = r.alertSummary;
      kids.push(P.row("Alert state", s.state || "UNKNOWN"));
      kids.push(P.row("Recorded alerts", String(s.count)));
      kids.push(P.row("Confirmed (recorded)", String(s.confirmedCount || 0)));
      if (s.byState) {
        Object.keys(s.byState).forEach(function (st) {
          kids.push(P.row("Alerts — " + st, String(s.byState[st])));
        });
      }
      if (s.note) kids.push(P.meta(s.note));
    } else if (!data.alerts.loaded) {
      kids.push(P.meta("AngelSecurity did not load — alert state is NOT LOADED."));
    } else {
      kids.push(P.row("Recorded alerts in scope", String(data.alerts.records.length)));
    }
    kids.push(P.row("Globe-reddening states (CONFIRMED / ACTIVE / MITIGATING)",
      r.verifiedActive + " recorded — the Globe's Alert Mode is driven only by these states"));
    kids.push(P.meta("Impact tracing (§58: oracle → protocol → strategy → opportunity → position) runs through the Dependencies and Graph panels over World Engine edges only. No live detectors exist — alerts enter only through the owner intake on the Security screen."));
    kids.push(P.linkBtn("#/security", "Open the Security screen"));
    return P.panel("Primary — Risk & Security State (CW-3)", kids);
  }

  function coreIntelligence(core, data) {
    if (!core.health) return null;
    var h = core.health, bl = h.byLevel || {};
    var kids = [P.meta("A measured rollup over the canonical records and the World Engine — the same derivations every surface shares (§103). This panel never prints a HEALTHY verdict: while supporting systems are UNKNOWN or NOT_CONNECTED, their states stay labelled (§104).")];
    kids.push(P.row("Canonical records", String(h.recordsTotal)));
    kids.push(P.row("Families / Majors / Types / Strategies",
      (bl.FAMILY || 0) + " / " + (bl.MAJOR_ACTIVITY || 0) + " / " + (bl.TYPE || 0) + " / " + (bl.STRATEGY || 0)));
    kids.push(P.row("Action / Sub-action records",
      String((bl.ACTION || 0) + (bl.SUB_ACTION || 0)) + " — the drill-down honestly ends at Strategy"));
    kids.push(P.row("Entities (networks / assets / protocols)",
      h.entities.networks + " / " + h.entities.assets + " / " + h.entities.protocols));
    kids.push(P.row("Verified records", h.verified + " of " + h.recordsTotal + " — import status is not verification"));
    if (h.graph) {
      kids.push(P.row("World Engine graph (measured)",
        h.graph.nodes + " nodes · " + h.graph.relationships + " relationships · " + h.graph.unresolved + " unresolved"));
    } else {
      kids.push(P.row("World Engine graph", "NOT LOADED"));
    }
    if (h.layers && h.layers.length) {
      kids.push(P.row("Globe layers (recorded counts)",
        h.layers.map(function (l) { return l.id + " " + l.count; }).join(" · ")));
    } else {
      kids.push(P.row("Globe layers", "NOT LOADED"));
    }
    var pipe = core.pipeline || { loaded: false, total: 0, states: [] };
    kids.push(P.row("Opportunity pipeline", pipe.loaded
      ? pipe.total + " recorded across " + pipe.states.length + " stages — terminal PREPARED, never EXECUTED"
      : "NOT LOADED"));
    kids.push(P.row("Recorded positions", data.positions.loaded ? String(data.positions.records.length) : "NOT LOADED"));
    kids.push(P.row("Workers active", "0 — NOT_CONNECTED (record systems only; no worker runtime exists)"));
    return P.panel("Primary — Crypto World Health (CW-3)", kids);
  }

  function coreLiveData(core) {
    if (!core.liveData) return null;
    var ld = core.liveData;
    var kids = [P.meta("MTI6's genuine in-app observation chains and their MEASURED usage (ApiRegistry, this device). A provider with no recorded calls has UNKNOWN health — no calls is neither failure nor success. Registry status is the declared integration state; the measured calls are the evidence.")];
    if (!ld.usageLoaded) {
      kids.push(P.meta("ApiRegistry did not load — usage state is NOT LOADED."));
    } else {
      var crypto = ld.usage.filter(function (u) { return u && u.category === "crypto"; });
      if (!crypto.length) kids.push(P.meta("No crypto-category providers are registered."));
      crypto.forEach(function (u) {
        kids.push(P.row(u.name || u.id,
          "registry: " + (u.status || "UNKNOWN") + " · calls today " + (u.callsToday || 0) +
          " · success " + (u.success || 0) + " · fail " + (u.fail || 0) +
          (u.lastStatus ? " · last " + u.lastStatus : " · no call recorded")));
      });
    }
    kids.push(P.U.el("h4", {}, "Capability Router provider health (measured)"));
    if (!ld.routerHealth) {
      kids.push(P.meta("The Capability Router did not load — router health is NOT LOADED."));
    } else {
      Object.keys(ld.routerHealth).forEach(function (id) {
        var hh = ld.routerHealth[id];
        kids.push(P.row(hh.name || id,
          hh.state + " · calls today " + (hh.callsToday || 0) + " · success " + (hh.successToday || 0) +
          " · fail " + (hh.failToday || 0) + (hh.breakerOpen ? " · CIRCUIT BREAKER OPEN" : "")));
      });
      kids.push(P.meta("Router chains are policy data — DefiLlama free endpoints for protocol/chain data, DexScreener for DEX pairs — exercised on tap in the Live Data panel below. Yields remain a recorded capability gap (the free endpoints moved to a paid plan on 2026-11-13); nothing is subscribed and no yield figure is faked."));
    }
    kids.push(P.meta("Asset prices are owned by PriceScout (CoinGecko → Coinbase → CoinPaprika fallback chain) on the Crypto Market screen — the Capability Router deliberately does not duplicate the price chain."));
    kids.push(P.linkBtn("#/crypto", "Open Crypto Market (PriceScout)"));
    return P.panel("Primary — Observation Surfaces (CW-3)", kids);
  }

  // Publish this part's functions for the other parts (and the barrel).
  P.corePanel = corePanel;
  P.coreNetworks = coreNetworks;
  P.coreProtocols = coreProtocols;
  P.coreMarkets = coreMarkets;
  P.corePortfolio = corePortfolio;
  P.coreRisk = coreRisk;
  P.coreIntelligence = coreIntelligence;
  P.coreLiveData = coreLiveData;
})(window);
