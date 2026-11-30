/*
 * MTI6-GTADWIY-COCKPIT — Resource Engine foundation (Resource Discovery
 * & Integration Engine directive, 2026-11-16).
 *
 * The governed pipeline for information sources, mirroring the entity
 * pipeline (js/entity-candidates.js + js/entity-gate.js) and the
 * WORLD-RESOURCE-REGISTRY-SPEC §6 design:
 *
 *   DISCOVERED -> NORMALIZED -> DEDUPED -> RESEARCHING -> TESTED ->
 *   SECURITY_REVIEWED -> TERMS_REVIEWED -> PREPARED -> OWNER_APPROVED
 *   -> CONNECTED, plus REJECTED / SUPERSEDED (terminal, retained as
 *   resource memory) and DEGRADED (parked, from CONNECTED only, on a
 *   measured health failure).
 *
 * Governance rules (fail-closed, owner-sovereign):
 *   - OWNER_APPROVED is set ONLY by approveCandidate(), the explicit
 *     owner-decision function. transitionCandidate() refuses it by
 *     construction, exactly as the entity machine refuses GATED /
 *     REGISTERED. No other code path may set it (§35 auto-connect
 *     rule: automatic production integration NO).
 *   - CONNECTED is set ONLY by markConnected(), which requires
 *     recorded wiring evidence naming the real adapter/registry
 *     wiring. This engine RECORDS connections; it never wires code
 *     itself, never fetches, and never touches the proxy.
 *   - REJECTED records are retained forever with reason + date and
 *     block silent re-discovery of the same provider+capability:
 *     createCandidate() refuses a match against a REJECTED record
 *     unless the draft carries a materialChangeNote (§38 resource
 *     memory). DUPLICATE identity is a dedupe verdict, never a
 *     ticker/name-only match: identity = normalized provider name +
 *     documentation/authority anchor host + capability domain.
 *   - Benefit classification (§15) is explainable LABELS only. There
 *     is no numeric score anywhere in this module, and validation
 *     rejects any record carrying a score-shaped field.
 *   - NO credential value may exist in a record. The schema has
 *     fields for credential EXISTENCE and CUSTODY only
 *     (credentialState / credentialCustody); validation rejects
 *     secret-shaped keys anywhere in a record, recursively.
 *   - Health is MEASURED or UNKNOWN (§26): health() reads
 *     ProviderRouter.health() for router-wired candidates and reports
 *     UNKNOWN for everything else. Health is derived at read time and
 *     never stored on a record as a claim.
 *   - summary() is the single read-only derivation for STAR and Bot
 *     Operations (EntityGate.pipelineSummary parity): it never
 *     writes.
 *
 * Records live in the existing cryptoWorld store (DB_VERSION 3 — no
 * migration) as recordKind "RESOURCE_CANDIDATE" / "RESOURCE_GAP",
 * registry "resources", excluded from every canonical view at the
 * single filter point in CryptoWorld.getAllRecords().
 *
 * Zero financial authority: nothing here connects a provider, moves
 * money, or expands the mti6-proxy allowlist.
 */

/* Split barrel (v273): the implementation now lives in resource-engine-vocab.js, resource-engine-store.js, resource-engine-validate.js, resource-engine-candidates.js, resource-engine-lifecycle.js, resource-engine-gaps.js; this file only
 * assembles the public global.ResourceEngine surface from the shared window.__MTI6ResourceEngine namespace.
 * Move-only split — no behavior change. Load order is sw.js APP_SHELL order. */
(function (global) {
  "use strict";
  var NS = global.__MTI6ResourceEngine = global.__MTI6ResourceEngine || {};
  global.ResourceEngine = {
    VERSION: "RE-1",
    STORE: NS.STORE, RECORD_KIND: NS.RECORD_KIND, GAP_KIND: NS.GAP_KIND, REGISTRY: NS.REGISTRY,
    STAGES: NS.STAGES, PARKED_STAGES: NS.PARKED_STAGES, TERMINAL_STAGES: NS.TERMINAL_STAGES,
    NEXT_STAGE: NS.NEXT_STAGE, COST_STATES: NS.COST_STATES, COST_CLASSES_8: NS.COST_CLASSES_8, mapCostClass: NS.mapCostClass, BENEFIT_LABELS: NS.BENEFIT_LABELS,
    CREDENTIAL_STATES: NS.CREDENTIAL_STATES, STALE_DAYS: NS.STALE_DAYS,
    isCandidate: NS.isCandidate, isGap: NS.isGap, identityKey: NS.identityKey, anchorHost: NS.anchorHost,
    validateCandidateDraft: NS.validateCandidateDraft,
    validateResourceCandidate: NS.validateResourceCandidate,
    validateGap: NS.validateGap, validateEvidence: NS.validateEvidence,
    createCandidate: NS.createCandidate, getCandidate: NS.getCandidate,
    listCandidates: NS.listCandidates, stageCounts: NS.stageCounts,
    runDedupe: NS.runDedupe, addEvidence: NS.addEvidence, recordReview: NS.recordReview,
    updateCandidate: NS.updateCandidate, transitionCandidate: NS.transitionCandidate,
    approveCandidate: NS.approveCandidate, rejectCandidate: NS.rejectCandidate,
    deferCandidate: NS.deferCandidate,
    markConnected: NS.markConnected, markDegraded: NS.markDegraded, restoreConnected: NS.restoreConnected,
    createGap: NS.createGap, getGap: NS.getGap, listGaps: NS.listGaps, linkGap: NS.linkGap,
    ensureSeeds: NS.ensureSeeds, isStale: NS.isStale, health: NS.health, summary: NS.summary
  };
})(window);
