/* MTI6-GTADWIY-COCKPIT — encyclopedia-import: entity batch validation + import
 * Part of the js/encyclopedia-import.js split (v273). Classic script, no
 * import/export: loaded before js/encyclopedia-import.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6EncyclopediaImport
 * namespace (NS); the barrel assembles the public surface
 * (global.EncyclopediaImport). Move-only split — no behavior change. See
 * js/encyclopedia-import.js for the file header.
 */
(function (global) {
  "use strict";
  var NS = global.__MTI6EncyclopediaImport = global.__MTI6EncyclopediaImport || {};


  // ---- Entity batches (reusable registration gate, Nov 14, 2026) --------
  // The pipeline every entity batch flows through — Batch 1 today,
  // future owner-approved batches and gate-passed bot candidates
  // tomorrow. Two phases, mirroring the Batch B gate: Phase 1
  // validates EVERYTHING (canonical store records, runtime-module
  // records, and the cross-checks between them) and writes NOTHING
  // on any failure. Phase 2 writes the canonical store records, then
  // ENSURES each entity is registered in its runtime module
  // (AssetIntelligence / ProtocolIntelligence / NetworkIntelligence)
  // under the SAME id. Registration is derived state hydrated from
  // the canonical records: it runs on every import run (including
  // runs where every record is alreadyPresent, i.e. every fresh page
  // load), it is idempotent, and a failed or NOT_LOADED module leg
  // never blocks, alters, or hides the canonical record — it is
  // reported on the run summary instead.

  // Forbidden financial-state keys on entity identity records (P2
  // additive, owner-directed Nov 16, 2026). The vocabulary follows the
  // platform's existing forbidden-field convention
  // (OpportunityIntelligence.FORBIDDEN_RETURN_FIELDS): keys are
  // normalised — lowercase, dashes/underscores stripped — before
  // comparison, so "market-value" and "marketValue" both hit
  // "marketvalue". Identity records carry identity only: no prices,
  // returns, balances, or market data, ever.
  NS.FORBIDDEN_ENTITY_KEYS = ["price", "apy", "apypct",
    "annualpercentageyield", "apr", "annualpercentagerate", "tvl",
    "totallockedvalue", "balance", "balances", "holdings", "earnings",
    "profit", "expectedprofit", "projectedprofit", "return", "returns",
    "expectedreturn", "projectedreturn", "roi", "yield", "yieldpct",
    "income", "revenue", "fees", "marketvalue", "marketcap", "volume",
    "liquidity"];
  NS.forbiddenEntityKeyErrors = function forbiddenEntityKeyErrors(rec) {
    var errors = [];
    if (!rec || typeof rec !== "object") return errors;
    Object.keys(rec).forEach(function (k) {
      var nk = String(k).toLowerCase().replace(/[-_]/g, "");
      if (NS.FORBIDDEN_ENTITY_KEYS.indexOf(nk) !== -1) {
        errors.push("Entity records must not carry financial-state field \"" + k + "\".");
      }
    });
    return errors;
  }

  NS.checkEntityStoreRecord = function checkEntityStoreRecord(batch, rec) {
    var errors = [];
    var CW = global.CryptoWorld;
    if (CW && typeof CW.validateEntry === "function") {
      errors = errors.concat(CW.validateEntry(rec));
    } else {
      errors.push("CryptoWorld.validateEntry is not available.");
    }
    errors = errors.concat(NS.forbiddenEntityKeyErrors(rec));
    if (!rec || typeof rec !== "object") return errors;
    if (["assets", "chains", "protocols"].indexOf(rec.registry) === -1) {
      errors.push("Entity records must use registry \"assets\", \"chains\", or \"protocols\".");
    }
    if (rec.importBatch !== batch.batch) errors.push("importBatch must be \"" + batch.batch + "\".");
    if (rec.verificationStatus !== "UNVERIFIED") {
      errors.push("Entity records must start UNVERIFIED.");
    }
    if (rec.source !== "owner-seed") {
      errors.push("Entity records must carry source \"owner-seed\".");
    }
    return errors;
  }

  // Pure Phase 1 for an entity batch. Returns dispositions for the
  // store records plus moduleErrors for the module records; the
  // batch may proceed only when every list is empty.
  NS.validateEntityBatch = function validateEntityBatch(batch, existing) {
    var nets = batch.networks || [];
    var assets = batch.assets || [];
    var protos = batch.protocols || [];
    var records = batch.records || [];
    var netIds = {}, assetIds = {}, protoIds = {}, storeIds = {}, majorIds = {};
    nets.forEach(function (n) { if (n && n.id) netIds[n.id] = true; });
    assets.forEach(function (a) { if (a && a.assetId) assetIds[a.assetId] = true; });
    protos.forEach(function (pr) { if (pr && pr.protocolId) protoIds[pr.protocolId] = true; });
    records.forEach(function (r) { if (r && r.id) storeIds[r.id] = true; });
    (existing || []).forEach(function (r) {
      if (r && r.level === "MAJOR_ACTIVITY" && r.id) majorIds[r.id] = true;
    });
    records.forEach(function (r) {
      if (r && r.level === "MAJOR_ACTIVITY" && r.id) majorIds[r.id] = true;
    });

    // Canonical union context (P2, owner-authorized Nov 16, 2026): the
    // existing store records that are legitimate canonical ENTITIES —
    // entity registries (chains/assets/protocols), written by an entity
    // batch (importBatch "entity-batch-*"), and not pipeline candidates
    // (recordKind ENTITY_CANDIDATE is excluded outright; candidates also
    // never carry an entity-batch importBatch tag). Reference resolution
    // may consult these ids READ-ONLY; nothing here writes, overwrites,
    // or promotes anything. Meta/taxonomy records (registry "taxonomy")
    // can never satisfy an entity reference, and resolution is keyed by
    // canonical id only — never by name, ticker, or alias.
    var ctxNetIds = {}, ctxAssetIds = {}, ctxProtoIds = {};
    (existing || []).forEach(function (r) {
      if (!r || typeof r.id !== "string") return;
      if (r.recordKind === "ENTITY_CANDIDATE") return;
      if (typeof r.importBatch !== "string" || r.importBatch.indexOf("entity-batch-") !== 0) return;
      if (r.registry === "chains") ctxNetIds[r.id] = true;
      else if (r.registry === "assets") ctxAssetIds[r.id] = true;
      else if (r.registry === "protocols") ctxProtoIds[r.id] = true;
    });
    function netKnown(id) { return !!(netIds[id] || ctxNetIds[id]); }
    function assetKnown(id) { return !!(assetIds[id] || ctxAssetIds[id]); }
    function protoKnown(id) { return !!(protoIds[id] || ctxProtoIds[id]); }

    // Contract/mint anchor uniqueness across every REGISTERED entity
    // batch plus this batch (P2 additive): one canonical anchor must
    // never establish two different asset identities. Anchors live on
    // module records, so the registered batch globals are the source.
    var anchorOwner = {};
    function claimAnchor(asset) {
      var v = asset && (asset.contractAddress || asset.mintAddress);
      if (!v || !asset.assetId) return null;
      var key = String(v).toLowerCase();
      if (anchorOwner[key] && anchorOwner[key] !== asset.assetId) {
        return "Anchor \"" + v + "\" is also claimed by " + anchorOwner[key] + ".";
      }
      anchorOwner[key] = asset.assetId;
      return null;
    }
    NS.batches().forEach(function (b) {
      if (b && b.kind === "entity" && b !== batch) {
        (b.assets || []).forEach(function (a) { claimAnchor(a); });
      }
    });

    var moduleErrors = [];
    var NI = global.NetworkIntelligence, AI = global.AssetIntelligence, PI = global.ProtocolIntelligence;
    nets.forEach(function (n) {
      var errs = NI && typeof NI.validateNetwork === "function" ? NI.validateNetwork(n) : ["NetworkIntelligence is not available."];
      errs = errs.concat(NS.forbiddenEntityKeyErrors(n));
      if (!storeIds[n.id]) errs.push("Network \"" + n.id + "\" has no canonical store record in this batch.");
      if (errs.length) moduleErrors.push({ id: n.id || "(no id)", kind: "network", reasons: errs });
    });
    assets.forEach(function (a) {
      var errs = AI && typeof AI.validateAssetRecord === "function" ? AI.validateAssetRecord(a) : ["AssetIntelligence is not available."];
      errs = errs.concat(NS.forbiddenEntityKeyErrors(a));
      var anchorErr = claimAnchor(a);
      if (anchorErr) errs.push(anchorErr);
      if (!storeIds[a.assetId]) errs.push("Asset \"" + a.assetId + "\" has no canonical store record in this batch.");
      if (a.networkId && !netKnown(a.networkId)) errs.push("Asset network \"" + a.networkId + "\" is not one of this batch's networks or a canonical network.");
      if (a.protocol && !protoKnown(a.protocol)) errs.push("Asset protocol \"" + a.protocol + "\" is not one of this batch's protocols or a canonical protocol.");
      if (errs.length) moduleErrors.push({ id: a.assetId || "(no id)", kind: "asset", reasons: errs });
    });
    protos.forEach(function (pr) {
      var errs = PI && typeof PI.validateProtocol === "function" ? PI.validateProtocol(pr) : ["ProtocolIntelligence is not available."];
      errs = errs.concat(NS.forbiddenEntityKeyErrors(pr));
      if (!storeIds[pr.protocolId]) errs.push("Protocol \"" + pr.protocolId + "\" has no canonical store record in this batch.");
      (pr.networks || []).forEach(function (n) {
        if (!netKnown(n)) errs.push("Protocol network \"" + n + "\" is not one of this batch's networks or a canonical network.");
      });
      (pr.activities || []).forEach(function (m) {
        if (!majorIds[m]) errs.push("Protocol activity \"" + m + "\" is not a known canonical Major Activity.");
      });
      if (errs.length) moduleErrors.push({ id: pr.protocolId || "(no id)", kind: "protocol", reasons: errs });
    });

    var CW = global.CryptoWorld;
    var seenIds = {}, firstIndexById = {};
    // Alias ownership is seeded from the existing canonical entities
    // (P2 additive): a new batch may not claim an alias already owned
    // by a different canonical entity. Seeding uses the same canonical
    // filter as the union context; a record re-claiming its OWN alias
    // (a batch re-validated against its own imported records) is not
    // a conflict — the owner comparison below compares ids.
    var aliasOwner = {};
    (existing || []).forEach(function (r) {
      if (!r || typeof r.id !== "string") return;
      if (r.recordKind === "ENTITY_CANDIDATE") return;
      if (typeof r.importBatch !== "string" || r.importBatch.indexOf("entity-batch-") !== 0) return;
      if (["chains", "assets", "protocols"].indexOf(r.registry) === -1) return;
      (r.aliases || []).forEach(function (a) { aliasOwner[String(a).toLowerCase()] = r.id; });
    });
    var dispositions = [];
    for (var i = 0; i < records.length; i++) {
      var rec = records[i];
      var errors = NS.checkEntityStoreRecord(batch, rec);
      if (rec && typeof rec.id === "string") {
        if (seenIds[rec.id]) {
          var first = dispositions[firstIndexById[rec.id]];
          if (first) first.errors.push("Duplicate id within batch.");
          errors.push("Duplicate id within batch.");
        } else {
          seenIds[rec.id] = true;
          firstIndexById[rec.id] = i;
        }
        var aligned = rec.registry === "chains" ? !!netIds[rec.id]
          : rec.registry === "assets" ? !!assetIds[rec.id]
          : rec.registry === "protocols" ? !!protoIds[rec.id] : false;
        if (!aligned) errors.push("Store record \"" + rec.id + "\" has no aligned module record in this batch.");
        (rec.aliases || []).forEach(function (a) {
          var key = String(a).toLowerCase();
          if (aliasOwner[key] && aliasOwner[key] !== rec.id) {
            errors.push("Alias \"" + a + "\" is also claimed by " + aliasOwner[key] + ".");
          }
          aliasOwner[key] = rec.id;
        });
        if (rec.nativeAssetRef && !assetKnown(rec.nativeAssetRef)) {
          errors.push("nativeAssetRef \"" + rec.nativeAssetRef + "\" is not one of this batch's assets or a canonical asset.");
        }
        if (rec.networkRef && !netKnown(rec.networkRef)) {
          errors.push("networkRef \"" + rec.networkRef + "\" is not one of this batch's networks or a canonical network.");
        }
        (rec.networkRefs || []).forEach(function (n) {
          if (!netKnown(n)) errors.push("networkRefs entry \"" + n + "\" is not one of this batch's networks or a canonical network.");
        });
        (rec.activityRefs || []).forEach(function (m) {
          if (!majorIds[m]) errors.push("activityRefs entry \"" + m + "\" is not a known canonical Major Activity.");
        });
      }
      var alreadyPresent = false;
      var stored = (rec && typeof rec.id === "string" && CW && typeof CW.getEntry === "function")
        ? CW.getEntry(existing, rec.id) : null;
      if (stored) {
        if (NS.recordsEqual(stored, rec)) {
          alreadyPresent = true;
        } else {
          errors.push("Record \"" + rec.id + "\" already exists in the store with different content.");
        }
      }
      dispositions.push({ rec: rec, errors: errors, alreadyPresent: alreadyPresent });
    }
    return { dispositions: dispositions, moduleErrors: moduleErrors };
  }

  // Ensure every batch entity is registered in its runtime module.
  // Returns per-kind outcomes; a missing module is NOT_LOADED, never
  // a silent skip, and never affects the canonical records.
  NS.ensureEntityRegistrations = function ensureEntityRegistrations(batch) {
    var out = {
      assets: { registered: 0, alreadyRegistered: 0, failed: [] },
      protocols: { registered: 0, alreadyRegistered: 0, failed: [] },
      networks: { registered: 0, alreadyRegistered: 0, failed: [] }
    };
    var AI = global.AssetIntelligence, PI = global.ProtocolIntelligence, NI = global.NetworkIntelligence;
    (batch.assets || []).forEach(function (a) {
      if (!AI || typeof AI.registerAsset !== "function") { out.assets.failed.push({ id: a.assetId, reasons: ["AssetIntelligence NOT_LOADED"] }); return; }
      if (typeof AI.getAsset === "function" && AI.getAsset(a.assetId)) { out.assets.alreadyRegistered++; return; }
      var r = AI.registerAsset(a);
      if (r.ok) out.assets.registered++; else out.assets.failed.push({ id: a.assetId, reasons: r.errors || ["registration failed"] });
    });
    (batch.protocols || []).forEach(function (pr) {
      if (!PI || typeof PI.registerProtocol !== "function") { out.protocols.failed.push({ id: pr.protocolId, reasons: ["ProtocolIntelligence NOT_LOADED"] }); return; }
      if (typeof PI.getProtocol === "function" && PI.getProtocol(pr.protocolId)) { out.protocols.alreadyRegistered++; return; }
      var r = PI.registerProtocol(pr);
      if (r.ok) out.protocols.registered++; else out.protocols.failed.push({ id: pr.protocolId, reasons: r.errors || ["registration failed"] });
    });
    (batch.networks || []).forEach(function (n) {
      if (!NI || typeof NI.registerNetwork !== "function" || typeof NI.listNetworks !== "function") {
        out.networks.failed.push({ id: n.id, reasons: ["NetworkIntelligence registry NOT_LOADED"] }); return;
      }
      var known = false;
      NI.listNetworks().forEach(function (x) { if (x.id === n.id) known = true; });
      if (known) { out.networks.alreadyRegistered++; return; }
      var r = NI.registerNetwork(n);
      if (r.ok) out.networks.registered++; else out.networks.failed.push({ id: n.id, reasons: r.errors || ["registration failed"] });
    });
    return out;
  }

  // Entity meta record: recomputed from the store contents on every
  // run (the healed pattern), written only when changed.
  NS.syncEntityMeta = async function syncEntityMeta(batch, existing) {
    if (!batch || batch.kind !== "entity") return;
    var d = NS.db();
    if (!d || typeof d.put !== "function") return;
    if (!Array.isArray(existing)) {
      try { existing = await NS.readStore(); } catch (e) { return; }
    }
    var count = 0;
    var current = null;
    var metaId = "entity-meta-" + batch.batch.replace(/^entity-/, "");
    (existing || []).forEach(function (r) {
      if (!r) return;
      if (r.id === metaId) current = r;
      if (r.importBatch === batch.batch) count++;
    });
    var prefix = batch.batch.toUpperCase().replace(/-/g, "_");
    var next = {
      id: metaId, registry: "taxonomy",
      expectedCount: (batch.records || []).length, importedCount: count,
      status: count === (batch.records || []).length ? prefix + "_IMPORTED" : prefix + "_IMPORT_PENDING"
    };
    if (current && current.expectedCount === next.expectedCount && current.importedCount === count && current.status === next.status) return;
    try { await d.put("cryptoWorld", next); } catch (e) {}
  }

  // Two-phase entity import. While the batch's per-batch enable state
  // is false the batch reports disabled and performs ZERO writes and
  // ZERO registrations (wiring without import, per the owner sequence).
  NS.importEntityBatch = async function importEntityBatch(batch, existing, out) {
    var CW = global.CryptoWorld;
    if (!NS.entityBatchEnabled(batch)) {
      out.disabled = true;
      (batch.records || []).forEach(function (rec) {
        var stored = (rec && typeof rec.id === "string" && CW && typeof CW.getEntry === "function")
          ? CW.getEntry(existing, rec.id) : null;
        if (stored && NS.recordsEqual(stored, rec)) out.alreadyPresent++;
      });
      return out;
    }
    var check = NS.validateEntityBatch(batch, existing);
    var bad = check.dispositions.filter(function (d) { return d.errors.length > 0; });
    if (bad.length || check.moduleErrors.length) {
      out.blocked = true;
      out.blockReason = "Entity import blocked: " + (bad.length + check.moduleErrors.length) + " record(s) failed the entity gate.";
      bad.forEach(function (d) {
        out.rejected.push({ id: d.rec && d.rec.id ? d.rec.id : "(no id)", reasons: d.errors });
      });
      check.moduleErrors.forEach(function (m) {
        out.rejected.push({ id: m.id, reasons: m.reasons });
      });
      return out;
    }
    for (var j = 0; j < check.dispositions.length; j++) {
      var d2 = check.dispositions[j];
      if (d2.alreadyPresent) { out.alreadyPresent++; continue; }
      try {
        NS.stampPromotionProvenance(batch, d2.rec);
        await NS.writeRecord(d2.rec);
        existing.push(d2.rec);
        out.imported++;
      } catch (e) {
        out.writeFailed++;
        out.failed = true;
        if (!out.writeError) out.writeError = "Store write failed: " + (e && e.message ? e.message : String(e));
        out.rejected.push({ id: d2.rec.id, reasons: ["Store write failed: " + (e && e.message ? e.message : String(e))] });
      }
    }
    out.registrations = NS.ensureEntityRegistrations(batch);
    try { await NS.syncEntityMeta(batch, existing); } catch (e) {}
    return out;
  }
})(window);
