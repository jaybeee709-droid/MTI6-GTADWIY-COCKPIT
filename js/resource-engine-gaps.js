/* MTI6-GTADWIY-COCKPIT — resource-engine: gaps, seeds, health, summary
 * Part of the js/resource-engine.js split (v273). Classic script, no
 * import/export: loaded before js/resource-engine.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6ResourceEngine
 * namespace (NS); the barrel assembles the public surface
 * (global.ResourceEngine). Move-only split — no behavior change. See
 * js/resource-engine.js for the file header.
 */
(function (global) {
  "use strict";
  var NS = global.__MTI6ResourceEngine = global.__MTI6ResourceEngine || {};

  /* ---------------- capability gaps (§5) ---------------- */

  NS.createGap = function createGap(draft, actor, now) {
    if (!NS.validActor(actor)) return Promise.resolve({ ok: false, errors: ["A valid actor is required to publish a capability gap."] });
    var errors = NS.validateGap(draft);
    if (errors.length) return Promise.resolve({ ok: false, errors: errors });
    var at = NS.nowIso(now);
    var rec = {
      id: draft.id || ("resource-gap-" + (NS.slugify(draft.capability) || "gap") + "-" + at.slice(0, 10).replace(/-/g, "")),
      recordKind: NS.GAP_KIND,
      registry: NS.REGISTRY,
      capability: draft.capability,
      title: draft.title,
      currentState: draft.currentState,
      description: draft.description || null,
      currentFreeOptions: draft.currentFreeOptions || null,
      limitation: draft.limitation || null,
      paidOption: draft.paidOption === undefined ? null : draft.paidOption,
      expectedBenefit: draft.expectedBenefit || null,
      ownerDecisionRequired: draft.ownerDecisionRequired !== false,
      status: draft.status || "OPEN",
      candidateRefs: NS.clone(draft.candidateRefs || []),
      source: draft.source || "worker-discovery",
      discoveredBy: { type: actor.type, ref: actor.ref },
      discoveredAt: at,
      history: [{ from: null, to: draft.status || "OPEN", actor: NS.actorLabel(actor), at: at, note: "Capability gap published." }]
    };
    return NS.persist(rec).then(function () { return { ok: true, record: rec }; });
  }

  // Links a candidate to a gap on BOTH records (gap.candidateRefs and
  // candidate.gapRefs), so the relationship resolves from either side.
  NS.linkGap = function linkGap(gapId, candidateId, actor, now) {
    if (!NS.validActor(actor)) return Promise.resolve({ ok: false, errors: ["A valid actor is required to link a gap."] });
    return Promise.all([NS.getGap(gapId), NS.getCandidate(candidateId)]).then(function (pair) {
      var gap = pair[0], cand = pair[1];
      if (!gap) return { ok: false, errors: ["Gap not found: " + gapId + "."] };
      if (!cand) return { ok: false, errors: ["Candidate not found: " + candidateId + "."] };
      var changed = false;
      gap.candidateRefs = gap.candidateRefs || [];
      if (gap.candidateRefs.indexOf(candidateId) === -1) { gap.candidateRefs.push(candidateId); changed = true; }
      cand.gapRefs = cand.gapRefs || [];
      if (cand.gapRefs.indexOf(gapId) === -1) { cand.gapRefs.push(gapId); changed = true; }
      if (!changed) return { ok: true, gap: gap, candidate: cand, alreadyLinked: true };
      gap.history = (gap.history || []).concat([{
        from: gap.status, to: gap.status, actor: NS.actorLabel(actor), at: NS.nowIso(now),
        note: "Candidate linked: " + candidateId + "."
      }]);
      cand.history = (cand.history || []).concat([{
        from: cand.pipelineStage, to: cand.pipelineStage, actor: NS.actorLabel(actor), at: NS.nowIso(now),
        note: "Linked to capability gap: " + gapId + "."
      }]);
      return NS.persist(gap).then(function () {
        return NS.persist(cand).then(function () { return { ok: true, gap: gap, candidate: cand }; });
      });
    });
  }

  /* ---------------- seed import ---------------- */

  // Imports the frozen catalog seeds (js/data/resource-seeds.js) on
  // first run. Idempotent by id and NEVER overwrites an existing
  // record: once a seed is in the store, the store copy is the living
  // governed record (stage moves, owner decisions) and the file is
  // only its import source. Fail-closed: any seed failing
  // validateResourceCandidate / validateGap is skipped and reported,
  // never written.
  NS.ensureSeeds = function ensureSeeds(now) {
    var seeds = global.ResourceSeeds;
    if (!seeds || !Array.isArray(seeds.candidates)) {
      return Promise.resolve({ ok: false, written: 0, skipped: 0, errors: ["ResourceSeeds not loaded — no seeds imported."] });
    }
    return NS.readAll().then(function (records) {
      var existing = {};
      records.forEach(function (r) { if (r && r.id) existing[r.id] = true; });
      var written = 0, skipped = 0, errors = [];
      var chain = Promise.resolve();
      function queue(rec, errs) {
        chain = chain.then(function () {
          if (existing[rec.id]) { skipped++; return null; }
          if (errs.length) { errors.push(rec.id + ": " + errs.join(" ")); return null; }
          existing[rec.id] = true;
          return NS.persist(NS.clone(rec)).then(function () { written++; });
        });
      }
      (seeds.candidates || []).forEach(function (rec) { queue(rec, NS.validateResourceCandidate(rec)); });
      (seeds.gaps || []).forEach(function (rec) {
        var errs = NS.validateGap(rec);
        if (!rec.id) errs.push("Gap needs an id.");
        queue(rec, errs);
      });
      return chain.then(function () {
        return { ok: errors.length === 0, written: written, skipped: skipped, errors: errors };
      });
    });
  }

  /* ---------------- health (§26) ---------------- */

  // Measured or UNKNOWN. Router-wired candidates read the Capability
  // Router's measured health (ProviderRouter.health(), derived from
  // ApiRegistry outcomes + breaker state). Every other candidate is
  // UNKNOWN — the engine has no measured feed for it and says so.
  NS.health = function health() {
    var routerHealth = null;
    try {
      if (global.ProviderRouter && typeof global.ProviderRouter.health === "function") {
        routerHealth = global.ProviderRouter.health();
      }
    } catch (e) { routerHealth = null; }
    return NS.listCandidates().then(function (list) {
      var byCandidate = {};
      list.forEach(function (c) {
        var state = "UNKNOWN";
        if (c.routerProviderId && routerHealth && routerHealth[c.routerProviderId]) {
          state = routerHealth[c.routerProviderId].state || "UNKNOWN";
        }
        byCandidate[c.id] = {
          candidateId: c.id,
          provider: c.provider,
          routerProviderId: c.routerProviderId || null,
          state: state,
          measured: state !== "UNKNOWN" && !!c.routerProviderId
        };
      });
      return { byCandidate: byCandidate, router: routerHealth };
    });
  }

  /* ---------------- read-only summary ---------------- */

  // ONE derivation of Resource Engine state for STAR and the Bot
  // Operations panel (EntityGate.pipelineSummary parity): counts by
  // stage, open gaps, candidates awaiting the owner's decision, and
  // recorded owner decisions. READ-ONLY — this function never writes.
  // A "decision" in the summary is an OWNER decision: an entry
  // recorded by an OWNER actor through the decision functions
  // (approve / reject / defer). Seed-import provenance and worker
  // connection recordings are history, not owner decisions, and are
  // never presented as such.
  NS.isOwnerDecision = function isOwnerDecision(h) {
    if (!h || typeof h.actor !== "string" || h.actor.indexOf("OWNER:") !== 0) return false;
    if (h.to === "OWNER_APPROVED") return true;
    if (h.from === "PREPARED" && (h.to === "REJECTED" || h.to === "PREPARED")) return true;
    return false;
  }
  NS.summary = function summary(now) {
    return Promise.all([NS.listCandidates(), NS.listGaps(), NS.health()]).then(function (res) {
      var list = res[0] || [];
      var gaps = res[1] || [];
      var stageOrder = NS.STAGES.concat(NS.PARKED_STAGES).concat(NS.TERMINAL_STAGES);
      var counts = {};
      stageOrder.forEach(function (s) { counts[s] = 0; });
      list.forEach(function (c) {
        if (c && counts.hasOwnProperty(c.pipelineStage)) counts[c.pipelineStage] += 1;
      });
      var workingCount = 0;
      NS.STAGES.slice(0, 8).forEach(function (s) { workingCount += counts[s]; });
      var staleCount = 0;
      list.forEach(function (c) { if (c && NS.isStale(c, now)) staleCount += 1; });
      var awaiting = list.filter(function (c) { return c && c.pipelineStage === "PREPARED"; }).map(function (c) {
        return {
          candidateId: c.id, name: c.name, provider: c.provider,
          domain: c.domain, ownerApprovalState: c.ownerApprovalState,
          freeState: c.freeState, apiKeyRequired: !!c.apiKeyRequired
        };
      });
      var decisions = [];
      list.forEach(function (c) {
        if (!c) return;
        (Array.isArray(c.history) ? c.history : []).forEach(function (h) {
          if (NS.isOwnerDecision(h)) {
            decisions.push({
              candidateId: c.id, name: c.name || c.id,
              from: h.from, to: h.to, actor: h.actor || "UNKNOWN",
              at: h.at || null, note: h.note || ""
            });
          }
        });
      });
      decisions.sort(function (a, b) {
        var ta = a.at ? Date.parse(a.at) : 0;
        var tb = b.at ? Date.parse(b.at) : 0;
        return tb - ta;
      });
      var openGaps = gaps.filter(function (g) { return g && g.status === "OPEN"; }).map(function (g) {
        return {
          gapId: g.id, capability: g.capability, title: g.title,
          currentState: g.currentState, ownerDecisionRequired: !!g.ownerDecisionRequired,
          candidateRefs: (g.candidateRefs || []).slice()
        };
      });
      return {
        total: list.length,
        counts: counts,
        stageOrder: stageOrder,
        workingCount: workingCount,
        connectedCount: counts.CONNECTED || 0,
        degradedCount: counts.DEGRADED || 0,
        ownerApprovedCount: counts.OWNER_APPROVED || 0,
        awaitingDecision: awaiting,
        awaitingDecisionCount: awaiting.length,
        terminalCount: (counts.REJECTED || 0) + (counts.SUPERSEDED || 0),
        rejectedCount: counts.REJECTED || 0,
        supersededCount: counts.SUPERSEDED || 0,
        staleCount: staleCount,
        gapsTotal: gaps.length,
        openGaps: openGaps,
        openGapCount: openGaps.length,
        decisions: decisions.slice(0, 8),
        health: res[2]
      };
    }).catch(function () { return null; });
  }
})(window);
