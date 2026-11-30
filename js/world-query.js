/* MTI6-GTADWIY-COCKPIT — World Engine query surface (contract §6)
 *
 * The shared deterministic World Engine query contract (§66 step 9,
 * Ruling 4 — adopted in full). One surface every consumer (STAR,
 * Universal Search, Crypto World, World Globe, Bot Operations) asks
 * instead of each reaching into the graph / collect internals in its
 * own way: core getters (§6.1), domain getters (§6.2), entity-centric
 * derived queries (§6.3 — dependencies, dependents, path, risks,
 * strategies, actions, evidence, freshness, assignments, alerts),
 * and the three summary objects (§6.4). Built in the spec's own
 * order inside this one module: core first, dependency/path next,
 * STAR-facing last (Ruling 4.1; WE-2 → WE-4 → WE-5).
 *
 * Contract sources: papers/files/world-engine-contract-proposal.md
 * §6 (§6.0 general rules, §6.1–§6.4) and §8 (consumer contract),
 * and papers/files/world-engine-contract-rulings-and-order.md
 * Ruling 4 + Part B step 9. This package consumes steps 5–8: the
 * truth projection (v101) in alert results, the final kind set with
 * PROTOCOL (v102), the integrity status carried by summaries (v103),
 * and the provenance projection for evidence/freshness (v104).
 *
 * DETERMINISM (§6.0, Ruling 4.3): same graph + same query = same
 * result, byte-for-byte. No wall-clock, no randomness, no hidden
 * state. Multi-result queries return nodeId-sorted order (edges by
 * from, to, type), except getDependencies / getDependents, which
 * sort by (shortest path depth, nodeId) — the depth they carry is
 * the stated otherwise. Nothing here is hard-coded: no query,
 * summary, or surface substitutes expected graph numbers for a
 * computation over the collected graph. Summaries stamp their
 * collection time only from the collection itself
 * (collection.collectedAt); a collection that carries no time
 * reports collectedAt null — a time is never invented here.
 *
 * INPUT: a collected graph (the object collectGraph() returns as
 * .graph), except the summary getters, which take a collection
 * ({ graph, sourceStates } — the collectGraph() return itself, plus
 * optional collectedAt / integrity / pipeline when the caller has
 * them). A bare graph is also accepted by the summaries, with
 * sourceStates {} and the honest degraded flag that follows from
 * having no collection state. Queries are pure functions of the
 * graph: no storage reads, no network, no clocks.
 *
 * HONEST EMPTINESS (§6.0, Ruling 4.5): a query that finds nothing
 * returns an empty array (getEntity: null). The reason class lives
 * in the collection's sourceStates, which the summaries carry:
 * NO_DATA (the collection ran and genuinely contains nothing) vs
 * UNKNOWN (the relevant source was NOT_LOADED / ERROR). Getters
 * take the graph only, so callers that need the reason read the
 * sourceStates of the collection they already hold
 * (WorldQuery.getSourceState(collection, part) is the companion
 * helper). A summary computed from a degraded collection carries
 * degraded: true and the measured degradedReasons.
 *
 * AMBIGUITY (§6.0, Ruling 4.6 — the Standing Anchor Rule as an API
 * rule): id parameters accept a full nodeId ("asset:eth-ethereum")
 * or a bare rawId plus an explicit kind context. A bare rawId that
 * matches more than one kind (e.g. "ethereum-mainnet" is both
 * crypto: and network:) is ambiguous and is NEVER guessed: every
 * id-taking query returns the ambiguity object { ambiguous: true,
 * rawId, candidates: [nodeIds, sorted] } instead of its normal
 * result. Callers resolve by kind or ask. An id that matches
 * nothing returns the empty result (getEntity: null).
 *
 * MATCHES TWINS ARE ONE ENTITY (§2.2, §8.2.5): the entity-centric
 * queries (getDependencies, getDependents, getRisks, getStrategies,
 * getAssignments, getAlerts, getEvidence, getFreshness) treat a
 * node's MATCHES twins as the same entity — a dependency or risk
 * recorded against the twin is the entity's. They never count both
 * endpoints as two entities. getEntity / getNeighbors /
 * getRelationships / getPath are node-level: they answer about the
 * exact node given (a path may still cross a MATCHES edge, since
 * MATCHES is a traversable edge type).
 *
 * TRUTH / PROVENANCE / FRESHNESS ACCOMPANY RESULTS (§6.3, §6.4):
 * getEvidence returns the §5.3 provenance projection; getFreshness
 * delegates to FreshnessPolicy (WE-3, contract §4/§6) and returns
 * CURRENT / STALE / UNKNOWN with a stated basis — never computed
 * from vibes (no window for the record's source class, or no
 * recorded attestation time, means UNKNOWN with the reason);
 * getAlerts carries the §4.4 (truth, alarm) projection per alert.
 * This module is self-contained: where it needs a projection that
 * steps 5–8 already implemented, it calls the shipped module when
 * loaded (Provenance.project, TruthProjection.projectAlertState,
 * FreshnessPolicy.assessEntity) and falls back to a faithful
 * inline implementation of the same tables otherwise, so its
 * behavior is identical in every load context. The harness
 * cross-checks both paths for equality on the real graph.
 *
 * MEASURED-ZERO RULE (binding, Ruling 5): a zero is reported only
 * when the detector actually ran. Counts here are measured by
 * running over the graph: unresolvedCount comes from
 * graph.unresolved (buildGraph's link() measures it); conflictCount
 * and staleCount are never reported by this surface at all — the
 * WE-3 detectors that measure them live in FreshnessPolicy and
 * are reported by the integrity engine, and this module does not
 * invent a second count. Where a count cannot be measured (e.g. a
 * graph with no stats / no unresolved list), the field is null,
 * never 0.
 *
 * related() IS RETAINED (Ruling 4.7): WorldEngine.related stays
 * the compatibility primitive. This surface is an evolution of it;
 * getNeighbors generalizes it. No existing consumer is rewired in
 * this package: no UI surface adopts the query surface here (STAR-
 * facing use is WE-5, a later phase). The private nodesOfKind in
 * js/globe-intelligence.js is the duplication Ruling 4 retires
 * when a consumer adopts this surface — that adoption is a later
 * package, not this one.
 *
 * DEPENDENCY / PATH are in this package (Ruling 4, adopted in
 * full): getDependencies / getDependents / getPath are §6.3, not a
 * later WE-4 package — the §66 order puts the whole §6 surface in
 * this one step (step 9), built core → dependency/path → STAR-facing
 * inside it. Explicitly NOT transaction routing (spec §28).
 *
 * Pure functions only: no DOM, no network, no secrets, no storage.
 * Same discipline as js/truth.js, js/integrity-engine.js and
 * js/provenance.js. This module writes nothing and mutates no
 * input: dependency results are copies carrying `depth`; every
 * other node result is the graph's own node reference, read-only
 * by contract (§8.2.4 — no consumer writes nodes/edges).
 */

/* Split barrel (v273): the implementation now lives in world-query-core.js, world-query-graph.js, world-query-evidence.js, world-query-summaries.js; this file only
 * assembles the public global.WorldQuery surface from the shared window.__MTI6WorldQuery namespace.
 * Move-only split — no behavior change. Load order is sw.js APP_SHELL order. */
(function (global) {
  "use strict";
  var NS = global.__MTI6WorldQuery = global.__MTI6WorldQuery || {};
  global.WorldQuery = {
    CONTRACT_VERSION: NS.CONTRACT_VERSION,
    QUERY_VERSION: NS.QUERY_VERSION,
    NODE_KINDS: NS.NODE_KINDS.slice(),
    EDGE_TYPES: NS.EDGE_TYPES.slice(),
    DEPENDENCY_EDGE_TYPES: NS.DEPENDENCY_EDGE_TYPES.slice(),
    STRATEGY_EDGE_TYPES: NS.STRATEGY_EDGE_TYPES.slice(),
    MAX_NEIGHBOR_DEPTH: NS.MAX_NEIGHBOR_DEPTH,
    DEFAULT_MAX_DEPTH: NS.DEFAULT_MAX_DEPTH,
    PIPELINE_STATES: NS.PIPELINE_STATES.slice(),
    ALERT_STATES: NS.ALERT_STATES.slice(),
    LAYER_DEFS: NS.clone(NS.LAYER_DEFS),
    resolveId: NS.resolveId,
    getEntity: NS.getEntity,
    getNodesByKind: NS.getNodesByKind,
    getNeighbors: NS.getNeighbors,
    getRelationships: NS.getRelationships,
    getNetworks: NS.getNetworks,
    getAssets: NS.getAssets,
    getProtocols: NS.getProtocols,
    getOpportunities: NS.getOpportunities,
    getDependencies: NS.getDependencies,
    getDependents: NS.getDependents,
    getPath: NS.getPath,
    getRisks: NS.getRisks,
    getStrategies: NS.getStrategies,
    getActions: NS.getActions,
    getEvidence: NS.getEvidence,
    getFreshness: NS.getFreshness,
    getAssignments: NS.getAssignments,
    getAlerts: NS.getAlerts,
    getSourceState: NS.getSourceState,
    getWorldSummary: NS.getWorldSummary,
    getCryptoSummary: NS.getCryptoSummary,
    getSystemSummary: NS.getSystemSummary,
    // Exposed for the harness cross-checks only: the inline
    // fallbacks must agree with the shipped step 5 / step 8
    // modules on every input.
    _projectProvenanceFallback: NS.projectProvenanceFallback,
    _projectAlertFallback: NS.projectAlertFallback
  };
})(typeof window !== "undefined" ? window : this);
