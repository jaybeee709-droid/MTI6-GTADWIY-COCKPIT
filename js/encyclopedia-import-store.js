/* MTI6-GTADWIY-COCKPIT — encyclopedia-import: store writes, import-all, report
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

  NS.db = function db() {
    return global.CockpitDB || null;
  }

  // Read the store WITHOUT swallowing a read failure (Fix-up #3,
  // defect B). CryptoWorld.getAllRecords() catches read errors and
  // returns [] — an unreadable store then looks exactly like an empty
  // one, and the Batch B gate evaluated against that phantom-empty
  // snapshot reports the misleading "356 records failed the
  // parent-integrity gate" (the live v37 symptom). CockpitDB.getAll
  // propagates the rejection, so it is the read path here; a failure
  // now throws to the caller, which records it instead of validating
  // against []. Falls back to CryptoWorld.getAllRecords only when
  // CockpitDB is not available at all.
  NS.readStore = function readStore() {
    var d = NS.db();
    if (d && typeof d.getAll === "function") return d.getAll("cryptoWorld");
    var CW = global.CryptoWorld;
    if (CW && typeof CW.getAllRecords === "function") return CW.getAllRecords();
    return Promise.resolve([]);
  }

  // ---- Writer-side provenance (contract §5, Ruling 3.4) ------------
  // A governed write stamps a §5.2 provenance block built ONLY from
  // facts the writer knows at write time (the record's own source,
  // its batch, the write time). A record that already carries a block
  // is left entirely alone — a later write never rewrites earlier
  // provenance, and a blocked/failed import writes nothing at all.
  // If the Provenance module is not loaded, writes proceed without a
  // block (never failing a write for want of provenance).
  NS.stampImportProvenance = function stampImportProvenance(rec) {
    var P = global.Provenance;
    if (!P || typeof P.buildBlockForImport !== "function") return;
    if (!rec || typeof rec !== "object" || rec.provenance) return;
    var made = P.buildBlockForImport(rec, { now: new Date().toISOString() });
    if (made.ok) rec.provenance = made.block;
  }

  // Gate promotions: a batch carrying validated owner freeze
  // provenance (frozenBy + frozenAt, enabled via
  // enableOwnerFrozenBatch) is a promotion, not a seed import. Its
  // records get the CANDIDATE_PROMOTION block — freeze entry from
  // the batch's recorded facts, import entry at write time. Static
  // entity batches carry no frozenBy/frozenAt and fall through to
  // the plain import block in writeRecord.
  NS.stampPromotionProvenance = function stampPromotionProvenance(batch, rec) {
    var P = global.Provenance;
    if (!P || typeof P.buildBlockForPromotion !== "function") return;
    if (!batch || typeof batch.frozenBy !== "string" || !batch.frozenAt ||
        isNaN(Date.parse(batch.frozenAt))) return;
    if (!rec || typeof rec !== "object" || rec.provenance) return;
    var made = P.buildBlockForPromotion(rec, {
      frozenBy: batch.frozenBy, frozenAt: batch.frozenAt,
      batchId: batch.batch, now: new Date().toISOString()
    });
    if (made.ok) rec.provenance = made.block;
  }

  NS.writeRecord = function writeRecord(rec) {
    var d = NS.db();
    if (!d || typeof d.put !== "function") return Promise.reject(new Error("CockpitDB.put is not available."));
    NS.stampImportProvenance(rec);
    return d.put("cryptoWorld", rec);
  }

  // Recompute the taxonomy metadata from the store. The imported count is
  // the number of canonical-60 Major Activity records actually present —
  // never a hand-typed number. Status becomes TAXONOMY_IMPORTED only when
  // all 60 are present; otherwise it stays TAXONOMY_IMPORT_PENDING. Writes
  // only when something changed, so re-running is a no-op. Never writes Way
  // records and never touches any other record.
  NS.syncTaxonomyMeta = async function syncTaxonomyMeta() {
    var d = NS.db();
    if (!d || typeof d.getAll !== "function" || typeof d.put !== "function") return;
    var records;
    try { records = await NS.readStore(); } catch (e) { return; }
    var count = 0;
    var meta = null;
    records.forEach(function (r) {
      if (r && r.id === "taxonomy-meta") meta = r;
      if (r && r.level === "MAJOR_ACTIVITY" && r.canonicalSet === "canonical-60") count++;
    });
    var next = {
      id: "taxonomy-meta", registry: "taxonomy",
      expectedCategoryCount: 60, importedCategoryCount: count,
      status: count === 60 ? "TAXONOMY_IMPORTED" : "TAXONOMY_IMPORT_PENDING"
    };
    if (meta && meta.expectedCategoryCount === 60 && meta.importedCategoryCount === count && meta.status === next.status) return;
    try { await d.put("cryptoWorld", next); } catch (e) {}
  }

  // Import one batch. Never throws for bad records: they land in rejected.
  // Batch B batches (kind "batch-b") take the two-phase gate path
  // (validate-all-first, zero writes on any failure) instead of the
  // per-record skip-and-report loop used by Batch A / canonical-60.
  NS.importBatch = async function importBatch(batch) {
    var out = { batch: batch.batch, label: batch.label || batch.batch,
      total: batch.records.length, imported: 0, alreadyPresent: 0, corrected: 0, rejected: [],
      failed: false, readError: null, writeFailed: 0, writeError: null, error: null };
    var existing;
    try {
      existing = await NS.readStore();
    } catch (e) {
      // The store could not be read: fail this batch WITHOUT evaluating
      // any gate against a phantom-empty snapshot and WITHOUT attempting
      // blind writes. Nothing here may claim the Batch B gate failed (or
      // that the store is empty) when the store was never observed. The
      // next importAll run (next boot / next visit) retries from scratch
      // and self-heals once the store is readable again.
      out.failed = true;
      out.readError = e && e.message ? e.message : String(e);
      return out;
    }
    var CW = global.CryptoWorld;
    if (batch.kind === "batch-b") {
      return NS.importBatchB(batch, existing, out);
    }
    if (batch.kind === "entity") {
      return NS.importEntityBatch(batch, existing, out);
    }
    // Owner-approved corrections land on already-imported records here.
    // (Skipped for the batch-b branch so a blocked Batch B candidate
    // performs zero writes of any kind.)
    try { out.corrected = await NS.applyCorrections(existing); } catch (e) { out.corrected = 0; }
    for (var i = 0; i < batch.records.length; i++) {
      var rec = batch.records[i];
      var errors = NS.checkBatchRecord(batch, rec, existing);
      if (errors.length) {
        out.rejected.push({ id: rec && rec.id ? rec.id : "(no id)", reasons: errors });
        continue;
      }
      var present = CW && typeof CW.getEntry === "function"
        ? CW.getEntry(existing, rec.id)
        : null;
      if (present) { out.alreadyPresent++; continue; }
      try {
        await NS.writeRecord(rec);
        existing.push(rec);
        out.imported++;
      } catch (e) {
        // A write failure is NOT a validation rejection: the record was
        // valid, the store could not take it. Count it separately so the
        // summary (and the screen) can say the store could not be
        // written instead of silently reporting empty registries.
        out.writeFailed++;
        out.failed = true;
        if (!out.writeError) out.writeError = "Store write failed: " + (e && e.message ? e.message : String(e));
        out.rejected.push({ id: rec.id, reasons: ["Store write failed: " + (e && e.message ? e.message : String(e))] });
      }
    }
    return out;
  }

  // One import run. Never rejects for bad records or a bad store: the
  // failure is carried on the summary (failed / readFailed /
  // writeFailed / error) so every caller — including the fire-and-forget
  // boot call, whose return value is otherwise ignored — can be reported
  // by a visible surface. A batch that throws unexpectedly must not
  // abort the remaining batches: it is recorded as failed and the run
  // continues, so a failure in Batch A can never silently skip the
  // canonical 60 or Batch B. The Batch B gate itself is unchanged: a
  // genuine gate block (blocked, no read/write failure behind it) is
  // still a gate verdict, not an import failure. But when Batch B is
  // blocked BECAUSE an earlier batch failed to land its parents, the
  // summary says so explicitly — the 356-style block in that case is a
  // consequence of the failed import, not a problem with the Batch B data.
  NS.runImportAll = async function runImportAll() {
    var summary = { imported: 0, alreadyPresent: 0, corrected: 0, rejected: [], batches: [],
      failed: false, readFailed: false, writeFailed: 0, error: null };
    try {
      var list = NS.batches();
      for (var i = 0; i < list.length; i++) {
        var one;
        try {
          one = await NS.importBatch(list[i]);
        } catch (e) {
          one = { batch: list[i].batch, label: list[i].label || list[i].batch,
            total: (list[i].records || []).length, imported: 0, alreadyPresent: 0, corrected: 0, rejected: [],
            failed: true, readError: null, writeFailed: 0, writeError: null,
            error: "Import failed: " + (e && e.message ? e.message : String(e)) };
        }
        summary.batches.push(one);
        summary.imported += one.imported;
        summary.alreadyPresent += one.alreadyPresent;
        summary.corrected += one.corrected || 0;
        summary.rejected = summary.rejected.concat(one.rejected);
        if (one.readError) summary.readFailed = true;
        summary.writeFailed += one.writeFailed || 0;
        if (one.failed) summary.failed = true;
      }
      try { await NS.syncTaxonomyMeta(); } catch (e) {}
      try { await NS.syncBatchBMeta(); } catch (e) {}
      for (var e = 0; e < list.length; e++) {
        if (list[e].kind === "entity") {
          try { await NS.syncEntityMeta(list[e]); } catch (err) {}
        }
      }
    } catch (e) {
      summary.failed = true;
      summary.error = "Import failed: " + (e && e.message ? e.message : String(e));
      return summary;
    }
    if (summary.failed) {
      var parts = [];
      summary.batches.forEach(function (b) {
        if (b.readError) {
          parts.push(b.label + ": could not read the local store (" + b.readError + ").");
        } else if (b.writeFailed) {
          parts.push(b.label + ": " + b.writeFailed + " record(s) could not be written to the local store (" + (b.writeError || "store write failed") + ").");
        } else if (b.failed && b.error) {
          parts.push(b.label + ": " + b.error);
        }
      });
      var bBlocked = summary.batches.some(function (b) { return b.blocked; });
      var earlierFailed = summary.batches.some(function (b, idx) {
        return b.failed && summary.batches.slice(idx + 1).some(function (later) { return later.blocked; });
      });
      if (bBlocked && earlierFailed) {
        parts.push("Batch B was blocked as a consequence of the failed import — its parent records were never written, so the parent-integrity gate could not pass. This is not a problem with the Batch B data.");
      }
      summary.error = parts.join(" ");
    }
    return summary;
  }

  NS.importAll = function importAll() {
    if (NS.importAllInFlight) return NS.importAllInFlight;
    NS.importAllInFlight = NS.runImportAll();
    NS.importAllInFlight.then(NS.clearInFlight, NS.clearInFlight);
    return NS.importAllInFlight;
  }

  // Live report for the encyclopedia panel: no writes, derived from the
  // batch data plus the current store contents.
  NS.report = async function report() {
    var existing;
    var storeError = null;
    try {
      existing = await NS.readStore();
    } catch (e) {
      // The store could not be read: report THAT, not a gate verdict.
      // Deriving "Batch B blocked: 356" from an unread store was the
      // live v37 misdiagnosis — the gate never saw the store at all.
      storeError = e && e.message ? e.message : String(e);
      var failed = NS.batches().map(function (batch) {
        return { batch: batch.batch, label: batch.label || batch.batch,
          total: batch.records.length, imported: 0, pending: 0, rejected: [],
          correctionsPending: 0, blocked: false, storeReadFailed: true, storeError: storeError };
      });
      failed.storeReadFailed = true;
      failed.storeError = storeError;
      return failed;
    }
    var CW = global.CryptoWorld;
    return NS.batches().map(function (batch) {
      var rep = { batch: batch.batch, label: batch.label || batch.batch,
        total: batch.records.length, imported: 0, pending: 0, rejected: [],
        correctionsPending: NS.pendingCorrections(existing) };
      if (batch.kind === "batch-b") {
        var dispositions = NS.validateBatchB(batch, existing);
        dispositions.forEach(function (d) {
          if (d.errors.length) {
            rep.rejected.push({ id: d.rec && d.rec.id ? d.rec.id : "(no id)", reasons: d.errors });
          } else if (d.alreadyPresent) {
            rep.imported++;
          } else {
            rep.pending++;
          }
        });
        if (rep.rejected.length) {
          rep.blocked = true;
          rep.blockReason = "Batch B import blocked: " + rep.rejected.length + " record(s) failed the parent-integrity gate.";
        }
        return rep;
      }
      if (batch.kind === "entity") {
        var echeck = NS.validateEntityBatch(batch, existing);
        echeck.dispositions.forEach(function (d) {
          if (d.errors.length) {
            rep.rejected.push({ id: d.rec && d.rec.id ? d.rec.id : "(no id)", reasons: d.errors });
          } else if (d.alreadyPresent) {
            rep.imported++;
          } else {
            rep.pending++;
          }
        });
        echeck.moduleErrors.forEach(function (m) {
          rep.rejected.push({ id: m.id, reasons: m.reasons });
        });
        if (rep.rejected.length) {
          rep.blocked = true;
          rep.blockReason = "Entity import blocked: " + rep.rejected.length + " record(s) failed the entity gate.";
        }
        if (!NS.entityBatchEnabled(batch)) rep.disabled = true;
        return rep;
      }
      batch.records.forEach(function (rec) {
        var errors = NS.checkBatchRecord(batch, rec, existing);
        if (errors.length) {
          rep.rejected.push({ id: rec && rec.id ? rec.id : "(no id)", reasons: errors });
          return;
        }
        var present = CW && typeof CW.getEntry === "function"
          ? CW.getEntry(existing, rec.id)
          : null;
        if (present) rep.imported++; else rep.pending++;
      });
      return rep;
    });
  }
})(window);
