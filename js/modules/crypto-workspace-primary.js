/* MTI6-GTADWIY-COCKPIT — Crypto Workspace Frame, part: primary activity tree
 *
 * Split of js/modules/crypto-workspace.js (v272): this file holds primary activity tree.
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
  // ---- primary: the activity tree ------------------------------------------

  function recordLine(rec, indent) {
    var kids = [
      P.U.el("a", { href: "#/encyclopedia/" + encodeURIComponent(rec.id), class: "cw2-rec-link" },
        (rec.title || rec.id)),
      P.U.el("span", { class: "cw2-rec-state" }, rec.verificationStatus || "UNKNOWN")
    ];
    return P.U.el("div", { class: "cw2-rec cw2-rec--i" + (indent || 0) }, kids);
  }

  function treeBlock(tree, ws, level, expanded) {
    var major = tree.record;
    var box = P.U.el("div", { class: "cw2-major" });
    var head = P.U.el("div", { class: "cw2-major-head" }, [
      P.U.el("a", { class: "cw2-major-title", href: global.CryptoWorkspaceRegistry.hrefFor(ws, major.id) },
        major.title || major.id),
      P.U.el("span", { class: "cw2-major-counts" },
        tree.typeCount + " Types · " + tree.strategyCount + " Strategies · " + (major.verificationStatus || "UNKNOWN"))
    ]);
    box.appendChild(head);
    if (level !== "STANDARD" || expanded) {
      if (major.definition && level !== "STANDARD") box.appendChild(P.meta(major.definition));
    }
    if (expanded || level !== "STANDARD") {
      if (!tree.types.length) {
        box.appendChild(P.meta("No Types are recorded under this Major Activity — nothing is recorded, not a guess."));
      }
      tree.types.forEach(function (t) {
        box.appendChild(recordLine(t.record, 1));
        if (level !== "STANDARD") {
          if (!t.strategies.length) {
            box.appendChild(P.U.el("div", { class: "cw2-rec cw2-rec--i2 api-meta" },
              "No canonical strategies recorded under this Type — an honest taxonomy gap (see the knowledge-gap note), never backfilled."));
          }
          t.strategies.forEach(function (s) { box.appendChild(recordLine(s, 2)); });
        }
      });
      if (level === "ALL") {
        box.appendChild(P.meta("Action / Sub-action levels: ZERO records exist beneath Strategies today — the drill-down honestly ends at Strategy (Batch C remains a separate owner freeze)."));
      }
    } else {
      var typeTitles = tree.types.map(function (t) { return t.record.title || t.record.id; });
      box.appendChild(P.meta(typeTitles.length
        ? "Types: " + typeTitles.join(" · ")
        : "No Types are recorded under this Major Activity — nothing is recorded, not a guess."));
    }
    return box;
  }

  function primaryPanel(ws, data, level, contextId, inputs) {
    var kids = [];
    if (ws.gated) return null; // seats render their own primary
    if (ws.workspaceId === "cex-intelligence") {
      kids.push(P.meta("NO CANONICAL FEED: the canonical taxonomy is scoped to decentralized / on-chain crypto — no centralized-venue major, type or strategy exists in the records, and a title scan of all Batch B records finds zero CEX records. This workspace is registered because the directive names it; everything it could ever show is provider or account observation data under per-provider owner authorization (CW-10), and account information requires owner-authorized account integration. It is never backfilled with invented venue data or DEX data relabelled as CEX."));
      return P.panel("Primary — CEX Intelligence", kids);
    }
    if (!data.majors.length && !data.sharedMajors.length) {
      if (ws.workspaceId === "networks" || ws.workspaceId === "protocols") {
        kids.push(P.meta("This workspace is entity-driven: networks and protocols are canonical ENTITIES, not activities (§101 — taxonomy answers what can be done; entities answer what exists). Its content is the entity sections in Context below; its activity links arrive through the entities' recorded references."));
      } else if (ws.workspaceId === "margin-leverage" || ws.workspaceId === "rpc-infrastructure") {
        kids.push(P.meta("This workspace is cross-cutting by design: it holds no primary Major Activity. It consumes the majors listed under Secondary context below — following the records, never claiming them (§99)."));
      } else {
        kids.push(P.meta("No primary Major Activities are mapped to this workspace in the registry."));
      }
    }
    data.majors.forEach(function (tree) {
      kids.push(treeBlock(tree, ws, level, contextId === tree.record.id));
    });
    data.sharedMajors.forEach(function (tree) {
      kids.push(P.U.el("div", { class: "api-meta" }, "Shared branch of " + (tree.record.title || tree.record.id) +
        " — this workspace holds only its scoped types (registry §1G split); the major's primary workspace keeps the rest."));
      kids.push(treeBlock(tree, ws, level, contextId === tree.record.id));
    });
    if (data.secondaryMajors.length) {
      kids.push(P.U.el("h4", {}, "Secondary context — majors whose primary workspace is elsewhere"));
      data.secondaryMajors.forEach(function (m) {
        var res = global.CryptoWorkspace.resolveActivity(m.id, inputs.records);
        kids.push(P.U.el("div", { class: "cw2-rec cw2-rec--i0" }, [
          P.U.el("a", { href: "#/encyclopedia/" + encodeURIComponent(m.id), class: "cw2-rec-link" }, m.title || m.id),
          P.U.el("span", { class: "cw2-rec-state" },
            res && res.primaryWorkspace ? "primary: " + res.primaryWorkspace : "")
        ]));
      });
    }
    if (data.relatedRecords.length) {
      kids.push(P.U.el("h4", {}, "Related canonical records"));
      data.relatedRecords.forEach(function (r) { kids.push(recordLine(r, 0)); });
    }
    return P.panel("Primary — Activities", kids);
  }

  // Publish this part's functions for the other parts (and the barrel).
  P.recordLine = recordLine;
  P.treeBlock = treeBlock;
  P.primaryPanel = primaryPanel;
})(window);
