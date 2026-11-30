/* MTI6-GTADWIY-COCKPIT — Encyclopedia content import loader (Import 1)
 * Loads approved batch data files into the existing cryptoWorld store.
 * Every record passes through the UNCHANGED CryptoWorld.validateEntry
 * first, plus the loader's own batch-contract checks. Batch A checks
 * (family level, family set, workspace, Globe view, import batch,
 * UNVERIFIED status with canonical-import provenance) are unchanged.
 * The canonical-60 batch (freeze import, Nov 8, 2026) carries the same
 * common checks plus its own contract: level MAJOR_ACTIVITY, set tag
 * canonical-60, exactly one primaryFamily that resolves to a known Batch A
 * family, optional relatedFamilies that also resolve. A record that fails
 * any check is NOT written and is listed in the import report with its
 * reasons — the validator is never weakened to populate the UI. Loading is
 * idempotent: a record already in the store is counted as already present
 * and is not rewritten, so re-running an import (boot, revisit, or a second
 * device sync) never duplicates entries. After every import run the loader
 * recomputes the taxonomy metadata from the store (count of canonical-60
 * Major Activities actually present) and flips the status to
 * TAXONOMY_IMPORTED only when all 60 are present; otherwise it stays
 * TAXONOMY_IMPORT_PENDING. No new IndexedDB store, no migration, no new
 * localStorage key, no network calls, no wallet code. The report is derived
 * live from the batch data plus the store, so it is always truthful about
 * imported / pending / rejected counts.
 * Analytics is untouched by this loader.
 *
 * Batch B pre-import gate (Nov 10, 2026, gate code only — NO Batch B
 * import): a new Batch B branch (buildBatchBIndex / checkBatchBRecord /
 * validateBatchB) validates a Batch B candidate against a candidate index
 * (store activities + batch records, order-independent) and admits it
 * only as a whole — one invalid record blocks the whole candidate with
 * zero writes. The existing canonical-60 / Batch A branches are untouched.
 * Batch B is wired (Nov 12, 2026, owner-authorized runtime wiring):
 * the Batch B data file (js/data/encyclopedia-batch-b.js) is loaded by
 * index.html and registered in batches() below, so importAll() processes
 * it on boot / Encyclopedia visit via the gate branch above.
 * A CORRECTIONS table (owner-approved only) delivers
 * the Q-BGR-10 alias correction to already-imported records.
 */

/* Split barrel (v273): the implementation now lives in encyclopedia-import-batches.js, encyclopedia-import-batch-b.js, encyclopedia-import-entity.js, encyclopedia-import-store.js; this file only
 * assembles the public global.EncyclopediaImport surface from the shared window.__MTI6EncyclopediaImport namespace.
 * Move-only split — no behavior change. Load order is sw.js APP_SHELL order. */
(function (global) {
  "use strict";
  var NS = global.__MTI6EncyclopediaImport = global.__MTI6EncyclopediaImport || {};
  global.EncyclopediaImport = {
    GLOBE_VIEWS: NS.GLOBE_VIEWS,
    CORRECTIONS: NS.CORRECTIONS,
    batches: NS.batches,
    checkBatchRecord: NS.checkBatchRecord,
    checkBatchBRecord: NS.checkBatchBRecord,
    buildBatchBIndex: NS.buildBatchBIndex,
    validateBatchB: NS.validateBatchB,
    applyCorrections: NS.applyCorrections,
    importBatch: NS.importBatch,
    importAll: NS.importAll,
    report: NS.report,
    syncTaxonomyMeta: NS.syncTaxonomyMeta,
    syncBatchBMeta: NS.syncBatchBMeta,
    validateEntityBatch: NS.validateEntityBatch,
    ensureEntityRegistrations: NS.ensureEntityRegistrations,
    syncEntityMeta: NS.syncEntityMeta,
    entityImportEnabled: function (batch) { return NS.entityBatchEnabled(batch || "entity-batch-1"); },
    enableOwnerFrozenBatch: NS.enableOwnerFrozenBatch
  };
})(window);
