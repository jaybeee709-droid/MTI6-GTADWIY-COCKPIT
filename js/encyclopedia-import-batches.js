/* MTI6-GTADWIY-COCKPIT — encyclopedia-import: batch flags, corrections, batch list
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

  NS.GLOBE_VIEWS = ["MARKET", "YIELD", "NETWORK", "ECONOMY", "MY_COCKPIT"];

  // Owner-approved record corrections (Q-BGR-10, U4). Explicit, auditable,
  // idempotent, and limited to the listed ids + fields: a correction entry
  // may ONLY set the named fields on the named record, and only when the
  // stored record does not already match. This table is NOT a general
  // mutation engine — no other record or field is ever touched, and no
  // entry may be added here without an owner approval.
  // Q-BGR-10: family-cross-chain drops the "Bridging" alias (Major
  // Activity #41 major-bridging is a different record and is untouched).
  NS.CORRECTIONS = [
    { id: "family-cross-chain", set: { aliases: ["Interoperability"] } }
  ];

  // Deep equality ignoring object key order (for same-id content
  // comparison and correction matching). Primitives compare by value;
  // arrays compare in order.
  NS.recordsEqual = function recordsEqual(a, b) {
    if (a === b) return true;
    if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (Array.isArray(a)) {
      if (a.length !== b.length) return false;
      for (var i = 0; i < a.length; i++) if (!NS.recordsEqual(a[i], b[i])) return false;
      return true;
    }
    var ka = Object.keys(a).sort();
    var kb = Object.keys(b).sort();
    if (ka.length !== kb.length) return false;
    for (var j = 0; j < ka.length; j++) {
      if (ka[j] !== kb[j]) return false;
      if (!NS.recordsEqual(a[ka[j]], b[ka[j]])) return false;
    }
    return true;
  }

  // Apply owner-approved corrections to already-imported records. For
  // each correction entry: if the stored record exists and any listed
  // field differs, overwrite ONLY the listed fields and count it as
  // corrected. A record that already matches is a no-op (idempotent).
  // Returns the number of stored records actually corrected.
  NS.applyCorrections = async function applyCorrections(existing) {
    var corrected = 0;
    for (var i = 0; i < NS.CORRECTIONS.length; i++) {
      var c = NS.CORRECTIONS[i];
      var stored = null;
      for (var j = 0; j < existing.length; j++) {
        if (existing[j] && existing[j].id === c.id) { stored = existing[j]; break; }
      }
      if (!stored) continue;
      var changed = false;
      var next = {};
      Object.keys(stored).forEach(function (k) { next[k] = stored[k]; });
      Object.keys(c.set).forEach(function (k) {
        if (!NS.recordsEqual(stored[k], c.set[k])) { next[k] = c.set[k]; changed = true; }
      });
      if (!changed) continue;
      // A correction is a governed transformation (§5.2): it appends
      // one entry to the record's provenance history (creating the
      // block, with acquiredAt null, when the record has none — a
      // correction is not an acquisition). Earlier entries are never
      // rewritten.
      var P = global.Provenance;
      if (P && typeof P.appendTransformation === "function") {
        var stamped = P.appendTransformation(next, {
          at: new Date().toISOString(),
          actor: "SYSTEM:encyclopedia-import",
          action: "correction",
          note: "Owner-approved correction applied to " +
            Object.keys(c.set).join(", ") + "."
        });
        if (stamped.ok) next = stamped.record;
      }
      try { await NS.writeRecord(next); } catch (e) { continue; }
      for (var k2 = 0; k2 < existing.length; k2++) {
        if (existing[k2] && existing[k2].id === c.id) existing[k2] = next;
      }
      corrected++;
    }
    return corrected;
  }

  // Read-only count of correction entries whose stored record still
  // differs (i.e. corrections pending). Used by report().
  NS.pendingCorrections = function pendingCorrections(existing) {
    var n = 0;
    NS.CORRECTIONS.forEach(function (c) {
      var stored = null;
      (existing || []).forEach(function (r) { if (r && r.id === c.id) stored = r; });
      if (!stored) return;
      var differs = false;
      Object.keys(c.set).forEach(function (k) {
        if (!NS.recordsEqual(stored[k], c.set[k])) differs = true;
      });
      if (differs) n++;
    });
    return n;
  }

  NS.batches = function batches() {
    var list = [];
    if (global.EncyclopediaBatchA) list.push(global.EncyclopediaBatchA);
    if (global.EncyclopediaCanonical60) list.push(global.EncyclopediaCanonical60);
    if (global.EncyclopediaBatchB) list.push(global.EncyclopediaBatchB);
    if (global.EncyclopediaEntityBatch1) list.push(global.EncyclopediaEntityBatch1);
    if (global.EncyclopediaEntityBatch2) list.push(global.EncyclopediaEntityBatch2);
    if (global.EncyclopediaEntityBatch3) list.push(global.EncyclopediaEntityBatch3);
    return list;
  }

  // Entity import enable state, PER BATCH (owner sequence, Nov 14, 2026;
  // per-batch since the P2 wiring, Nov 16, 2026). The entity gate below
  // is WIRED — validated, reported, and visible — but a batch's import
  // leg stays disabled until the owner's separate IMPORT authorization
  // enables THAT batch. While a batch is disabled it performs zero
  // writes and zero registrations and reports itself as disabled (not
  // failed, not blocked): wiring and import are separate owner steps.
  NS.ENTITY_BATCH_ENABLED = {
    "entity-batch-1": true,
    "entity-batch-2": true,
    "entity-batch-3": true
  };
  NS.entityBatchEnabled = function entityBatchEnabled(batch) {
    if (!batch) return false;
    var key = typeof batch === "string" ? batch : batch.batch;
    return NS.ENTITY_BATCH_ENABLED[key] === true || NS.RUNTIME_FROZEN_BATCH_ENABLED[key] === true;
  }

  // Owner-frozen candidate batches (P4, additive, Nov 16, 2026). The
  // static per-batch hold above governs the hand-authored data files.
  // A batch produced by the Entity Authority Gate (js/entity-gate.js)
  // carries its authorization differently: the owner's FREEZE act is
  // recorded on the batch object itself (frozenBy "OWNER:<ref>" plus a
  // frozenAt timestamp, persisted in the frozen-batch artifact). Such
  // a batch becomes importable only when this function validates that
  // provenance and registers the batch id for THIS session — the
  // default stays disabled, and a batch without valid owner freeze
  // provenance is refused. The two-phase gate itself is unchanged:
  // enabling only lifts the hold; validation, zero-write-on-failure,
  // and registration all run exactly as for Batch 1/2.
  NS.RUNTIME_FROZEN_BATCH_ENABLED = {};
  NS.enableOwnerFrozenBatch = function enableOwnerFrozenBatch(batch) {
    if (!batch || batch.kind !== "entity") return false;
    if (typeof batch.batch !== "string" || !/^entity-batch-\d+$/.test(batch.batch)) return false;
    if (typeof batch.frozenBy !== "string" || batch.frozenBy.indexOf("OWNER:") !== 0) return false;
    if (!batch.frozenAt || isNaN(Date.parse(batch.frozenAt))) return false;
    NS.RUNTIME_FROZEN_BATCH_ENABLED[batch.batch] = true;
    return true;
  }

  // ---- Single-flight guard (Fix-up #3, defect B) ----
  // importAll is called from TWO places: fire-and-forget at boot
  // (js/app.js:343-344) and awaited on every encyclopedia screen render
  // (js/modules/encyclopedia.js:60-61). Without a guard those two calls
  // run as two interleaved full import sequences (~1656 puts for one
  // boot + one visit) with two divergent summaries. The interleaving
  // does not corrupt a healthy store — puts are idempotent by id and
  // every batch re-reads the store before validating — but it doubles
  // the write storm and makes the outcome non-deterministic, so
  // concurrent callers now share ONE in-flight run and receive the same
  // summary. The guard clears when the run settles, so a later call
  // (next visit, after a failure) starts a fresh run and can self-heal.
  NS.importAllInFlight = null;
  NS.clearInFlight = function clearInFlight() { NS.importAllInFlight = null; }

  // Family ids known from the store (imported Batch A families) plus the
  // Batch A data file when it is loaded. Used only to validate a
  // canonical-60 record's primaryFamily / relatedFamilies.
  NS.knownFamilyIds = function knownFamilyIds(existing) {
    var ids = {};
    (existing || []).forEach(function (r) {
      if (r && r.level === "FAMILY" && typeof r.id === "string") ids[r.id] = true;
    });
    if (global.EncyclopediaBatchA && Array.isArray(global.EncyclopediaBatchA.records)) {
      global.EncyclopediaBatchA.records.forEach(function (r) {
        if (r && typeof r.id === "string") ids[r.id] = true;
      });
    }
    return ids;
  }
})(window);
