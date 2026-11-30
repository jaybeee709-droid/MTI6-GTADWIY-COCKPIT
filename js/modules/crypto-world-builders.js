/* MTI6-GTADWIY-COCKPIT — Crypto World screen, part 2/6 of the
 * js/modules/crypto-world.js split (v273). Classic script: load
 * AFTER js/modules/crypto-world-core.js and BEFORE
 * js/modules/crypto-world.js (the barrel), in this order:
 *   crypto-world-core.js crypto-world-builders.js crypto-world-pipeline.js crypto-world-drilldown.js crypto-world-render.js crypto-world.js
 * Pure data builders (no DOM): taxonomy index, drill-down, overview,
 * module states, freshness, Angel/bot/opportunity summaries, pipeline
 * summary + filter. Owns MODULE_PROBES (used only here).
 * Move-only split — no behaviour, wording, or public-API change.
 * Cross-module calls resolve through window.CryptoWorldParts at
 * call time; shared state lives in CryptoWorldParts.state.
 */
(function (global) {
  "use strict";
  var U = global.U;
  if (!U) return;
  var P = global.CryptoWorldParts;
  if (!P || !P.state) return; // core must have loaded first
  var S = P.state;

  // ---- Pure data builders (no DOM) --------------------------------------

  // Index the loaded records into the taxonomy spine: the 60 Major
  // Activities (canonical backbone), Types under each Major, Strategies
  // under each Type. Counts are real; a Major with no Types is listed
  // with a count of 0, never hidden and never padded.
  P.buildTaxonomyIndex = function buildTaxonomyIndex(records) {
    var recs = Array.isArray(records) ? records : [];
    var majors = [];
    var typesByMajor = {};
    var strategiesByType = {};
    var familyTitles = {};
    var typeCount = 0;
    var strategyCount = 0;
    var verifiedCount = 0;
    recs.forEach(function (r) {
      if (!r || typeof r !== "object") return;
      if (r.verificationStatus === "VERIFIED") verifiedCount++;
      if (r.level === "FAMILY" && typeof r.id === "string" && typeof r.title === "string") {
        familyTitles[r.id] = r.title;
      }
      if (r.level === "MAJOR_ACTIVITY") {
        majors.push(r);
      } else if (r.level === "TYPE") {
        typeCount++;
        var parent = typeof r.parentRef === "string" ? r.parentRef : "";
        (typesByMajor[parent] = typesByMajor[parent] || []).push(r);
      } else if (r.level === "STRATEGY") {
        strategyCount++;
        var tparent = typeof r.parentRef === "string" ? r.parentRef : "";
        (strategiesByType[tparent] = strategiesByType[tparent] || []).push(r);
      }
    });
    return {
      majors: majors,
      typesByMajor: typesByMajor,
      strategiesByType: strategiesByType,
      familyTitles: familyTitles,
      counts: {
        majors: majors.length,
        types: typeCount,
        strategies: strategyCount,
        verified: verifiedCount,
        total: recs.length
      }
    };
  }

  P.strategiesUnderMajor = function strategiesUnderMajor(index, majorId) {
    var total = 0;
    (index.typesByMajor[majorId] || []).forEach(function (t) {
      total += (index.strategiesByType[t.id] || []).length;
    });
    return total;
  }

  P.matchesQuery = function matchesQuery(record, query) {
    var q = (query || "").trim().toLowerCase();
    if (!q) return true;
    var hay = ((record.title || "") + " " + ((record.aliases || []).join(" "))).toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  P.drillItem = function drillItem(record, childCount, childKind, filter, family) {
    return {
      id: record.id,
      title: record.title || record.id,
      definition: (filter === "ADVANCED" || filter === "ALL") ? (record.definition || "") : "",
      verificationStatus: record.verificationStatus || "UNKNOWN",
      source: (filter === "ADVANCED" || filter === "ALL") ? (record.source || "") : "",
      importBatch: (filter === "ADVANCED" || filter === "ALL") ? (record.importBatch || "") : "",
      family: family || "",
      childCount: childCount,
      childKind: childKind
    };
  }

  // Pure drill-down state for one level. selection is
  // { majorId, typeId } (both null = Major Activities list).
  // filter is STANDARD / ADVANCED / ALL; query filters Major
  // Activities by title/alias substring only. The drill-down stops
  // at Strategy: the strategies level always carries the honest
  // "Actions/Sub-actions not imported" note.
  P.buildDrillDown = function buildDrillDown(index, selection, filter, query) {
    var sel = selection || {};
    var f = P.VIEW_FILTERS.indexOf(filter) !== -1 ? filter : "ALL";
    var majorId = typeof sel.majorId === "string" ? sel.majorId : null;
    var typeId = typeof sel.typeId === "string" ? sel.typeId : null;

    // Resolve a Major Activity's family id to its Batch A family
    // title when the family record is loaded; otherwise the raw
    // family id is the honest value. Types and Strategies carry no
    // family of their own — they inherit their Major Activity's.
    function familyLabelFor(record) {
      if (!record || typeof record.primaryFamily !== "string" || !record.primaryFamily) return "";
      return (index.familyTitles && index.familyTitles[record.primaryFamily]) || record.primaryFamily;
    }

    if (majorId) {
      var major = null;
      index.majors.forEach(function (m) { if (m.id === majorId) major = m; });
      if (!major) {
        return {
          level: "majors", major: null, type: null, breadcrumb: null,
          items: index.majors.filter(function (m) { return P.matchesQuery(m, query); })
            .map(function (m) { return P.drillItem(m, (index.typesByMajor[m.id] || []).length, "Types", f, familyLabelFor(m)); }),
          note: "The selected Major Activity is not in the loaded records — showing all Major Activities."
        };
      }
      if (typeId) {
        var type = null;
        (index.typesByMajor[majorId] || []).forEach(function (t) { if (t.id === typeId) type = t; });
        if (!type) {
          return {
            level: "types", major: major, type: null, breadcrumb: "All Major Activities",
            items: (index.typesByMajor[majorId] || []).map(function (t) {
              return P.drillItem(t, (index.strategiesByType[t.id] || []).length, "Strategies", f, familyLabelFor(major));
            }),
            note: "The selected Type is not under \"" + (major.title || majorId) + "\" — showing its Types."
          };
        }
        return {
          level: "strategies", major: major, type: type,
          breadcrumb: "Types under " + (major.title || majorId),
          items: (index.strategiesByType[typeId] || []).map(function (s) {
            return P.drillItem(s, 0, "Actions", f, familyLabelFor(major));
          }),
          note: P.ACTIONS_NOT_IMPORTED_NOTE
        };
      }
      return {
        level: "types", major: major, type: null, breadcrumb: "All Major Activities",
        items: (index.typesByMajor[majorId] || []).map(function (t) {
          return P.drillItem(t, (index.strategiesByType[t.id] || []).length, "Strategies", f, familyLabelFor(major));
        }),
        note: (index.typesByMajor[majorId] || []).length === 0
          ? "No Types are recorded under \"" + (major.title || majorId) + "\" — nothing is recorded, not a guess."
          : ""
      };
    }
    return {
      level: "majors", major: null, type: null, breadcrumb: null,
      items: index.majors.filter(function (m) { return P.matchesQuery(m, query); })
        .map(function (m) {
          var item = P.drillItem(m, (index.typesByMajor[m.id] || []).length, "Types", f, familyLabelFor(m));
          item.strategyCount = P.strategiesUnderMajor(index, m.id);
          return item;
        }),
      note: ""
    };
  }

  // Overview counts from the loaded records and the registry counts.
  P.buildOverview = function buildOverview(records, counts, metaRec) {
    var index = P.buildTaxonomyIndex(records);
    return {
      registryCounts: counts || {},
      majors: index.counts.majors,
      types: index.counts.types,
      strategies: index.counts.strategies,
      verified: index.counts.verified,
      totalRecords: index.counts.total,
      taxonomyStatus: metaRec ? (metaRec.status || "UNKNOWN") : "UNKNOWN",
      taxonomyImported: metaRec ? (metaRec.importedCategoryCount || 0) : 0,
      taxonomyExpected: metaRec ? (metaRec.expectedCategoryCount || 60) : 60
    };
  }

  // Availability of every parallel module this screen reads, probed
  // defensively: a missing global is NOT LOADED, never a crash, and a
  // global without the expected function is reported the same way.
  P.MODULE_PROBES = [
    { name: "CryptoWorld", fn: "getAllRecords", what: "encyclopedia records" },
    { name: "EncyclopediaBridge", fn: "getRecord", what: "encyclopedia lookups" },
    { name: "AssetIntelligence", fn: "listClasses", what: "asset classification" },
    { name: "NetworkIntelligence", fn: null, what: "network reference data" },
    { name: "OpportunityIntelligence", fn: "listOpportunities", what: "opportunity records" },
    { name: "PositionIntelligence", fn: null, what: "position records" },
    { name: "CostIntelligence", fn: null, what: "cost records" },
    { name: "RiskIntelligence", fn: null, what: "risk records" },
    { name: "ProtocolIntelligence", fn: null, what: "protocol records" },
    { name: "MarketIntelligence", fn: null, what: "market data" },
    { name: "AngelSecurity", fn: "summary", what: "security alerts" },
    { name: "BotOpsModel", fn: "summary", what: "bot task state" },
    { name: "Truth", fn: "labelFor", what: "truth vocabulary" }
  ];

  P.buildModuleStates = function buildModuleStates() {
    return P.MODULE_PROBES.map(function (probe) {
      var mod = global[probe.name];
      var loaded = !!mod && (!probe.fn || typeof mod[probe.fn] === "function");
      return {
        name: probe.name,
        loaded: loaded,
        note: loaded ? (probe.name + ": loaded.") : P.notLoadedLine(probe.name, probe.what)
      };
    });
  }

  P.moduleLoaded = function moduleLoaded(name, fn) {
    var mod = global[name];
    return !!mod && (!fn || typeof mod[fn] === "function");
  }

  // Freshness of the loaded records: how many carry a source, how
  // many carry a last-checked timestamp, how many are verified. No
  // live freshness check runs here — this is per-record state only.
  P.buildFreshness = function buildFreshness(records) {
    var recs = Array.isArray(records) ? records : [];
    var withSource = 0;
    var withLastChecked = 0;
    var verified = 0;
    var unverified = 0;
    recs.forEach(function (r) {
      if (!r || typeof r !== "object") return;
      if (typeof r.source === "string" && r.source) withSource++;
      if (typeof r.lastChecked === "string" && r.lastChecked) withLastChecked++;
      if (r.verificationStatus === "VERIFIED") verified++;
      else unverified++;
    });
    return {
      total: recs.length,
      withSource: withSource,
      withLastChecked: withLastChecked,
      verified: verified,
      unverified: unverified,
      note: "No live freshness check has run in this session — freshness below is per-record source and last-checked state only."
    };
  }

  // Angel Security summary for this screen. NO_ALERTS honestly when
  // the alert store is empty; real alerts listed with severity /
  // state / affectedSystem when present. No fabricated alerts. When
  // AngelSecurity is not loaded the state is UNKNOWN — never claimed
  // clear.
  P.buildAngelSummary = function buildAngelSummary() {
    var fallback = {
      available: false, state: "UNKNOWN", count: 0,
      confirmedCount: 0, unconfirmedCount: 0, angels: 0, alerts: [],
      note: "AngelSecurity: NOT LOADED — security alerts are unavailable in this build."
    };
    if (!P.moduleLoaded("AngelSecurity", "summary")) return fallback;
    var s = P.safeCall(function () { return global.AngelSecurity.summary(); });
    if (!P.isObject(s)) {
      fallback.note = "Angel Security summary could not be read — alert state is unknown, not clear.";
      return fallback;
    }
    var alerts = [];
    if (typeof global.AngelSecurity.listAlerts === "function") {
      var raw = P.safeCall(function () { return global.AngelSecurity.listAlerts(); });
      if (Array.isArray(raw)) {
        alerts = raw.map(function (a) {
          return {
            id: a.id, title: a.title, severity: a.severity, state: a.state,
            affectedSystem: a.affectedSystem, domain: a.domain, detectedAt: a.detectedAt
          };
        });
      }
    }
    return {
      available: true,
      state: s.state || (s.count === 0 ? "NO_ALERTS" : "ALERTS_PRESENT"),
      count: typeof s.count === "number" ? s.count : alerts.length,
      confirmedCount: typeof s.confirmedCount === "number" ? s.confirmedCount : 0,
      unconfirmedCount: typeof s.unconfirmedCount === "number" ? s.unconfirmedCount : 0,
      angels: typeof s.angels === "number" ? s.angels : 0,
      alerts: alerts,
      note: typeof s.note === "string" ? s.note : ""
    };
  }

  // Bot task state: real stored task counts from BotOpsModel, plus
  // worker assignments recorded on opportunities. Active workers are
  // always the model's own honest count (0 / NOT_CONNECTED until a
  // real worker runtime exists) — never derived from a queued task.
  P.buildBotSummary = function buildBotSummary() {
    var out = {
      available: false, totalTasks: 0, active: 0, byState: {},
      assignedOpportunities: 0, totalOpportunities: 0,
      note: "BotOpsModel: NOT LOADED — bot task state is unavailable in this build."
    };
    if (P.moduleLoaded("BotOpsModel", "summary")) {
      var s = P.safeCall(function () { return global.BotOpsModel.summary(); });
      if (P.isObject(s)) {
        out.available = true;
        out.totalTasks = typeof s.total === "number" ? s.total : 0;
        out.active = typeof s.active === "number" ? s.active : 0;
        out.byState = P.isObject(s.byState) ? s.byState : {};
        out.note = typeof s.note === "string" ? s.note : "";
      } else {
        out.note = "BotOpsModel is loaded, but its summary could not be read — state UNKNOWN.";
      }
    }
    if (P.moduleLoaded("OpportunityIntelligence", "listOpportunities")) {
      var opps = P.safeCall(function () { return global.OpportunityIntelligence.listOpportunities(); });
      if (Array.isArray(opps)) {
        out.totalOpportunities = opps.length;
        var assigned = 0;
        opps.forEach(function (o) { if (o && o.workerAssignment) assigned++; });
        out.assignedOpportunities = assigned;
      }
    }
    return out;
  }

  // Opportunity state: the list starts EMPTY in OpportunityIntelligence
  // and gains entries only through addOpportunity(). A count of 0 is
  // honest — no opportunity is seeded, invented, or implied. Costs on
  // recorded opportunities are UNKNOWN unless sourced; no return, APY,
  // profit, or yield figure is ever shown.
  P.buildOpportunitySummary = function buildOpportunitySummary() {
    var out = {
      available: false, count: 0, assigned: 0,
      costsUnknown: 0, costsSourced: 0,
      note: "OpportunityIntelligence: NOT LOADED — opportunity records are unavailable in this build."
    };
    if (!P.moduleLoaded("OpportunityIntelligence", "listOpportunities")) return out;
    var opps = P.safeCall(function () { return global.OpportunityIntelligence.listOpportunities(); });
    if (!Array.isArray(opps)) {
      out.note = "OpportunityIntelligence is loaded, but its opportunity list could not be read.";
      return out;
    }
    out.available = true;
    out.count = opps.length;
    opps.forEach(function (o) {
      if (!o) return;
      if (o.workerAssignment) out.assigned++;
      (Array.isArray(o.costs) ? o.costs : []).forEach(function (c) {
        if (c && c.value !== undefined && c.value !== null) out.costsSourced++;
        else out.costsUnknown++;
      });
    });
    out.note = out.count === 0
      ? "No opportunities are recorded — the opportunity list starts empty and gains entries only through a validated import. No opportunity is shown, implied, or promised."
      : out.count + " opportunity record(s). Costs are UNKNOWN unless sourced; no return, APY, profit, or yield figure is recorded or shown.";
    return out;
  }

  // Entity pipeline summary (P4): real counts from the candidate
  // records — candidates are proposals, never canonical, and this
  // surface is the ONLY place they are visible (design §22/§24).
  // Stage counts include the gate-owned stages (GATED / REGISTERED)
  // alongside the P3 stages and terminals.
  P.buildPipelineSummary = function buildPipelineSummary(candidates, frozenBatches) {
    var byStage = {};
    P.PIPELINE_STAGES.forEach(function (s) { byStage[s] = 0; });
    var stale = 0;
    var ECmod = global.EntityCandidates;
    (Array.isArray(candidates) ? candidates : []).forEach(function (c) {
      if (!c) return;
      if (byStage.hasOwnProperty(c.pipelineStage)) byStage[c.pipelineStage]++;
      if (ECmod && typeof ECmod.isStale === "function" && P.safeCall(function () { return ECmod.isStale(c); })) stale++;
    });
    var frozen = 0, imported = 0;
    (Array.isArray(frozenBatches) ? frozenBatches : []).forEach(function (b) {
      if (!b) return;
      if (b.status === "FROZEN") frozen++;
      if (b.status === "IMPORTED") imported++;
    });
    return {
      total: Array.isArray(candidates) ? candidates.length : 0,
      byStage: byStage,
      stale: stale,
      frozenBatches: frozen,
      importedBatches: imported,
      prepared: byStage.PREPARED || 0
    };
  }

  P.pipelineFilterCandidates = function pipelineFilterCandidates(candidates) {
    var q = S.pipelineQuery.trim().toLowerCase();
    return (Array.isArray(candidates) ? candidates : []).filter(function (c) {
      if (!c) return false;
      if (S.pipelineStageFilter !== "ALL" && c.pipelineStage !== S.pipelineStageFilter) return false;
      if (S.pipelineKindFilter !== "ALL" && c.proposedKind !== S.pipelineKindFilter) return false;
      if (!q) return true;
      var hay = ((c.proposedName || "") + " " + (c.id || "") + " " +
        ((c.aliases || []).join(" ")) + " " + (c.ticker || "") + " " +
        ((c.resolution && c.resolution.canonicalId) || "")).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }
})(window);
