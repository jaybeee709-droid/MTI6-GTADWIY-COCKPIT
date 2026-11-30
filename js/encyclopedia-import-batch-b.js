/* MTI6-GTADWIY-COCKPIT — encyclopedia-import: Batch B validation + import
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

  // Loader-level batch-contract checks for a batch record.
  // These sit ON TOP OF validateEntry; they never replace or relax it.
  NS.checkBatchRecord = function checkBatchRecord(batch, rec, existing) {
    var errors = [];
    var CW = global.CryptoWorld;
    if (CW && typeof CW.validateEntry === "function") {
      errors = errors.concat(CW.validateEntry(rec));
    } else {
      errors.push("CryptoWorld.validateEntry is not available.");
    }
    if (!rec || typeof rec !== "object") return errors;
    var isCanonical = batch && batch.kind === "canonical-60";
    var label = isCanonical ? "Canonical-60" : "Batch A";
    if (rec.registry !== "activities") errors.push(label + " records must use registry \"activities\".");
    if (isCanonical) {
      if (rec.level !== "MAJOR_ACTIVITY") errors.push("Canonical-60 records must carry level \"MAJOR_ACTIVITY\".");
      if (rec.canonicalSet !== "canonical-60") errors.push("Canonical-60 records must carry canonicalSet \"canonical-60\".");
      var known = NS.knownFamilyIds(existing);
      if (typeof rec.primaryFamily !== "string" || !rec.primaryFamily.trim()) {
        errors.push("Canonical-60 records must name exactly one primaryFamily.");
      } else if (!known[rec.primaryFamily]) {
        errors.push("primaryFamily \"" + rec.primaryFamily + "\" is not a known Batch A family.");
      }
      if (rec.relatedFamilies !== undefined) {
        if (!Array.isArray(rec.relatedFamilies) || rec.relatedFamilies.some(function (f) { return typeof f !== "string" || !known[f]; })) {
          errors.push("relatedFamilies must be an array of known Batch A family ids.");
        }
      }
    } else {
      if (rec.level !== "FAMILY") errors.push("Batch A records must carry level \"FAMILY\".");
      if (rec.familySet !== batch.familySet) errors.push("Batch A records must carry familySet \"" + batch.familySet + "\".");
    }
    if (typeof rec.workspace !== "string" || !rec.workspace.trim()) {
      errors.push(label + " records must name a primary workspace.");
    }
    if (NS.GLOBE_VIEWS.indexOf(rec.globeView) === -1) {
      errors.push("globeView must be one of " + NS.GLOBE_VIEWS.join(", ") + ".");
    }
    if (rec.importBatch !== batch.batch) errors.push("importBatch must be \"" + batch.batch + "\".");
    if (rec.verificationStatus !== "UNVERIFIED") {
      errors.push("Imported canonical records must start UNVERIFIED.");
    }
    if (rec.source !== "canonical-import") {
      errors.push("Imported canonical records must carry source \"canonical-import\".");
    }
    return errors;
  }

  // ---- Batch B pre-import gate (gate code only — no Batch B import) ----
  // Candidate index: id -> record, built ONCE per importBatch run from
  // (a) all store records with registry "activities" and (b) all records
  // in the batch being imported, in that order. Validation is therefore
  // order-independent: a Strategy resolves to its Type even when listed
  // before the Type in the batch. A batch id colliding with a store id is
  // flagged separately by the same-id content rule in validateBatchB.
  NS.buildBatchBIndex = function buildBatchBIndex(batch, existing) {
    var index = {};
    (existing || []).forEach(function (r) {
      if (r && r.registry === "activities" && typeof r.id === "string" && !index[r.id]) index[r.id] = r;
    });
    (batch.records || []).forEach(function (r) {
      if (r && typeof r.id === "string" && !index[r.id]) index[r.id] = r;
    });
    return index;
  }

  // Batch B contract + parent/reference existence checks for one record.
  // Runs validateEntry first (with the gate's format checks), then the
  // Batch B contract, then existence checks against the candidate index.
  // `seenIds` holds the ids of EARLIER records in this batch (duplicate
  // detection); the caller also rejects the first occurrence.
  NS.checkBatchBRecord = function checkBatchBRecord(batch, rec, index, seenIds) {
    var errors = [];
    var CW = global.CryptoWorld;
    if (CW && typeof CW.validateEntry === "function") {
      errors = errors.concat(CW.validateEntry(rec));
    } else {
      errors.push("CryptoWorld.validateEntry is not available.");
    }
    if (!rec || typeof rec !== "object") return errors;
    if (rec.registry !== "activities") errors.push("Batch B records must use registry \"activities\".");
    if (rec.level !== "TYPE" && rec.level !== "STRATEGY") {
      errors.push("Batch B records must carry level TYPE or STRATEGY.");
    }
    if (typeof rec.workspace !== "string" || !rec.workspace.trim()) {
      errors.push("Batch B records must name a primary workspace.");
    }
    if (NS.GLOBE_VIEWS.indexOf(rec.globeView) === -1) {
      errors.push("globeView must be one of " + NS.GLOBE_VIEWS.join(", ") + ".");
    }
    if (rec.importBatch !== "import1-batch-b") {
      errors.push("importBatch must be \"import1-batch-b\".");
    }
    if (rec.verificationStatus !== "UNVERIFIED") {
      errors.push("Imported canonical records must start UNVERIFIED.");
    }
    if (rec.source !== "canonical-import") {
      errors.push("Imported canonical records must carry source \"canonical-import\".");
    }
    if (rec.ownerApprovalStatus !== "PENDING") {
      errors.push("Batch B records must carry ownerApprovalStatus \"PENDING\".");
    }
    if (typeof rec.id === "string" && seenIds && seenIds[rec.id]) {
      errors.push("Duplicate id within batch.");
    }
    // Parent existence + level (the core check). A parent that exists
    // only in another registry does not count — the index holds
    // activities records only.
    if (typeof rec.parentRef === "string" && rec.parentRef) {
      var parent = index[rec.parentRef];
      if (rec.level === "TYPE") {
        if (!parent) {
          errors.push("TYPE parent \"" + rec.parentRef + "\" does not exist in the store or this batch.");
        } else if (parent.level !== "MAJOR_ACTIVITY" || parent.canonicalSet !== "canonical-60") {
          errors.push("TYPE parent \"" + rec.parentRef + "\" is a " + (parent.level || "(no level)") + ", not a Major Activity.");
        }
      } else if (rec.level === "STRATEGY") {
        if (!parent) {
          errors.push("STRATEGY parent \"" + rec.parentRef + "\" does not exist in the store or this batch.");
        } else if (parent.level !== "TYPE") {
          errors.push("STRATEGY parent \"" + rec.parentRef + "\" is a " + (parent.level || "(no level)") + ", not a Type.");
        }
      }
    }
    (rec.relatedActivities || []).forEach(function (target) {
      var t = index[target];
      if (!t || t.level !== "MAJOR_ACTIVITY" || t.canonicalSet !== "canonical-60") {
        errors.push("relatedActivities target \"" + target + "\" is not a canonical Major Activity.");
      }
    });
    // strategySources: authoritative Type ids ONLY. A title-form entry is
    // a rejection for a Batch B candidate — no runtime title resolution,
    // no fuzzy matching, no annotation stripping. (The duplicate Type
    // title "Stablecoin Farming" x2 makes title resolution fragile by
    // construction; normalization happens offline in the production-file
    // transform, never in the loader.)
    (rec.strategySources || []).forEach(function (entry) {
      var s = index[entry];
      if (!s || s.level !== "TYPE") {
        errors.push("strategySources entries must be authoritative Type ids.");
      }
    });
    return errors;
  }

  // Pure pre-validation for a Batch B batch: validates EVERY record
  // against the candidate index, flags duplicate ids (BOTH occurrences)
  // and same-id-different-content vs the store. No writes. Returns
  // dispositions: [{rec, errors, alreadyPresent}].
  NS.validateBatchB = function validateBatchB(batch, existing) {
    var index = NS.buildBatchBIndex(batch, existing);
    var CW = global.CryptoWorld;
    var seenIds = {};
    var firstIndexById = {};
    var dispositions = [];
    for (var i = 0; i < (batch.records || []).length; i++) {
      var rec = batch.records[i];
      var errors = NS.checkBatchBRecord(batch, rec, index, seenIds);
      if (rec && typeof rec.id === "string") {
        if (seenIds[rec.id]) {
          var first = dispositions[firstIndexById[rec.id]];
          if (first) first.errors.push("Duplicate id within batch.");
        } else {
          seenIds[rec.id] = true;
          firstIndexById[rec.id] = i;
        }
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
    return dispositions;
  }

  // Batch B taxonomy meta. The record is created by the batch-b branch
  // (and healed by runImportAll below): the status is recomputed from
  // the records actually present in the store, never from what a single
  // run happened to import. Before Nov 14, 2026 (World Engine Depth
  // Package Item 2) this helper ran only on runs that imported at least
  // one record, so a store whose records were already all present kept
  // a stale BATCH_B_IMPORT_PENDING label forever; runImportAll now calls
  // it on every run — with no array argument it re-reads the store
  // itself, exactly like syncTaxonomyMeta — and writes only when the
  // stored record differs from the recomputed one.
  NS.syncBatchBMeta = async function syncBatchBMeta(existing) {
    var d = NS.db();
    if (!d || typeof d.put !== "function") return;
    if (!Array.isArray(existing)) {
      try { existing = await NS.readStore(); } catch (e) { return; }
    }
    var count = 0;
    var current = null;
    (existing || []).forEach(function (r) {
      if (!r) return;
      if (r.id === "taxonomy-meta-batch-b") current = r;
      if (r.importBatch === "import1-batch-b") count++;
    });
    var next = {
      id: "taxonomy-meta-batch-b", registry: "taxonomy",
      expectedCount: 738, importedCount: count,
      status: count === 738 ? "BATCH_B_IMPORTED" : "BATCH_B_IMPORT_PENDING"
    };
    if (current && current.expectedCount === 738 && current.importedCount === count && current.status === next.status) return;
    try { await d.put("cryptoWorld", next); } catch (e) {}
  }

  // Two-phase Batch B import. Phase 1 validates the COMPLETE candidate
  // before writing anything; one invalid record blocks the whole
  // candidate with ZERO writes (out.blocked + out.blockReason, every
  // failing record listed). Phase 2 writes only after a clean pass.
  // Honest atomicity note: the write phase is NOT a single IndexedDB
  // transaction — this codebase has no multi-record transactions, and
  // each record is one CockpitDB.put. A device/storage write failure
  // mid-batch may therefore still produce partial physical writes; that
  // is reported per record and self-heals on the next importAll run
  // (already-written records count alreadyPresent). Do not describe the
  // write phase as fully transactional or fully atomic: the fail-closed
  // guarantee is that no write is ATTEMPTED when pre-validation fails.
  NS.importBatchB = async function importBatchB(batch, existing, out) {
    var dispositions = NS.validateBatchB(batch, existing);
    var bad = dispositions.filter(function (d) { return d.errors.length > 0; });
    if (bad.length) {
      out.blocked = true;
      out.blockReason = "Batch B import blocked: " + bad.length + " record(s) failed the parent-integrity gate.";
      bad.forEach(function (d) {
        out.rejected.push({ id: d.rec && d.rec.id ? d.rec.id : "(no id)", reasons: d.errors });
      });
      return out;
    }
    for (var j = 0; j < dispositions.length; j++) {
      var d = dispositions[j];
      if (d.alreadyPresent) { out.alreadyPresent++; continue; }
      try {
        await NS.writeRecord(d.rec);
        existing.push(d.rec);
        out.imported++;
      } catch (e) {
        // A write failure is NOT a gate verdict: it means the store
        // could not be written, and the summary must say so (defect B).
        out.writeFailed++;
        out.failed = true;
        if (!out.writeError) out.writeError = "Store write failed: " + (e && e.message ? e.message : String(e));
        out.rejected.push({ id: d.rec.id, reasons: ["Store write failed: " + (e && e.message ? e.message : String(e))] });
      }
    }
    // Sync the Batch B meta record when this run imported something.
    // Idempotent re-runs (all alreadyPresent) are healed separately:
    // runImportAll calls syncBatchBMeta() on every run, and it writes
    // only when the stored record differs from the recomputed status.
    if (out.imported > 0) {
      try { await NS.syncBatchBMeta(existing); } catch (e) {}
    }
    return out;
  }
})(window);
