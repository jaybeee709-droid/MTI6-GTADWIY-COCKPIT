/* MTI6-GTADWIY-COCKPIT — Opportunity Intelligence: simulation and expected net
 * Part of the js/opportunity-intelligence.js split. Classic script, no import/export:
 * loaded before js/opportunity-intelligence.js in sw.js APP_SHELL order. Registers its
 * functions on the shared window.__MTI6OpportunityIntelligence namespace (OP); the
 * barrel assembles the public surface (global.OpportunityIntelligence (api object)). Move-only split —
 * no behavior change. See js/opportunity-intelligence.js for the file header.
 */

(function (global) {
  "use strict";
  var OP = global.__MTI6OpportunityIntelligence = global.__MTI6OpportunityIntelligence || {};

  // Shared names defined by earlier siblings (aliases; the
  // definitions live on the shared namespace).
  var COST_KINDS = OP.COST_KINDS;
  var PIPELINE_INDEX = OP.PIPELINE_INDEX;
  var appendPipelineHistory = OP.appendPipelineHistory;
  var clone = OP.clone;
  var findStoredIndex = OP.findStoredIndex;
  var hasSourcedValue = OP.hasSourcedValue;
  var normaliseKey = OP.normaliseKey;
  var normalizeOpportunity = OP.normalizeOpportunity;
  var nowIso = OP.nowIso;
  var opportunities = OP.opportunities;
  var persistOpportunities = OP.persistOpportunities;
  var simulations = OP.simulations;

  function unknownCostKinds(op) {
    var sourced = {};
    var unknown = [];
    (op.costs || []).forEach(function (c) {
      if (c && c.value !== undefined) sourced[normaliseKey(c.kind)] = true;
      else if (c && c.kind) unknown.push(String(c.kind));
    });
    COST_KINDS.forEach(function (kind) {
      if (!sourced[normaliseKey(kind)] && unknown.indexOf(kind) === -1) {
        unknown.push(kind);
      }
    });
    return unknown;
  }

  function sourcedCostValues(op) {
    var byKind = {};
    (op.costs || []).forEach(function (c) {
      if (c && c.kind && c.value !== undefined) {
        byKind[String(c.kind)] = { value: c.value, currency: c.currency || "" };
      }
    });
    return byKind;
  }

  function simulateOpportunity(opportunityId, options) {
    var opts = (options && typeof options === "object") ? options : {};
    var idx = findStoredIndex(opportunityId);
    if (idx === -1) {
      return { ok: false, reason: "UNKNOWN_OPPORTUNITY",
        message: "No opportunity with id " + String(opportunityId) + "." };
    }
    var stored = opportunities[idx];
    var op = normalizeOpportunity(stored);
    var stamp = nowIso();
    var assumptions = (opts.assumptions && typeof opts.assumptions === "object") ?
      clone(opts.assumptions) : {};
    var inputs = {
      opportunityId: op.id,
      assetRef: clone(op.assetRef),
      networkRef: clone(op.networkRef),
      strategyId: op.strategyId,
      amount: (assumptions.amount !== undefined && assumptions.amount !== null) ?
        assumptions.amount : "UNKNOWN",
      currency: typeof assumptions.currency === "string" ? assumptions.currency : "UNKNOWN"
    };

    // Prices: recorded prices only, or UNKNOWN. Never invented.
    var sourcedPrices = (op.prices || []).filter(function (p) {
      return p && p.value !== undefined;
    });
    var pricesUsed = sourcedPrices.length > 0 ?
      { state: "SOURCED", source: "opportunity record",
        prices: sourcedPrices.map(function (p) {
          return { label: p.label, value: p.value, currency: p.currency,
            source: p.source, checkedAt: p.checkedAt };
        }) } :
      { state: "UNKNOWN", source: "none",
        detail: "No sourced price is recorded on this opportunity; no price was invented." };

    // Costs: CostIntelligence when loaded, else UNKNOWN.
    var unknowns = [];
    var costsUsed;
    var CI = global.CostIntelligence;
    if (CI && typeof CI === "object") {
      var fromCI = null;
      try {
        if (typeof CI.getCostsForOpportunity === "function") {
          fromCI = CI.getCostsForOpportunity(opportunityId);
        } else if (typeof CI.getCosts === "function") {
          fromCI = CI.getCosts(opportunityId);
        } else if (typeof CI.estimateCosts === "function") {
          fromCI = CI.estimateCosts(opportunityId);
        }
      } catch (e) { fromCI = null; }
      if (fromCI !== null && fromCI !== undefined) {
        costsUsed = { state: "SOURCED", source: "CostIntelligence", costs: clone(fromCI) };
      } else {
        costsUsed = { state: "SOURCED", source: "CostIntelligence loaded (no cost function found); opportunity record",
          costs: clone(op.costs) };
      }
    } else {
      costsUsed = { state: "UNKNOWN", source: "none (CostIntelligence is not loaded)",
        detail: "CostIntelligence is not loaded, so no cost was assumed: costs are UNKNOWN, never zero.",
        kinds: COST_KINDS.slice() };
      unknownCostKinds(op).forEach(function (k) {
        unknowns.push("cost: " + k);
      });
    }
    if (costsUsed.state === "SOURCED" &&
        costsUsed.source.indexOf("opportunity record") !== -1) {
      // The fallback source is the opportunity record, so its
      // unknown kinds stay unknown and can be listed exactly.
      unknownCostKinds(op).forEach(function (k) {
        unknowns.push("cost: " + k);
      });
    }
    if (costsUsed.state === "SOURCED" &&
        costsUsed.source.indexOf("opportunity record") === -1) {
      // Costs came from CostIntelligence, whose return shape is not
      // known here: coverage against the canonical cost kinds cannot
      // be verified, so costs stay an unknown in this record rather
      // than being assumed complete.
      unknowns.push("costs (CostIntelligence coverage not verified against cost kinds)");
    }

    // Risk: RiskIntelligence when loaded, else UNKNOWN.
    var risk;
    var RI = global.RiskIntelligence;
    if (RI && typeof RI === "object") {
      var fromRI = null;
      try {
        if (typeof RI.getRiskForOpportunity === "function") {
          fromRI = RI.getRiskForOpportunity(opportunityId);
        } else if (typeof RI.assessOpportunity === "function") {
          fromRI = RI.assessOpportunity(opportunityId);
        } else if (typeof RI.getRiskAssessment === "function") {
          fromRI = RI.getRiskAssessment(opportunityId);
        }
      } catch (e) { fromRI = null; }
      if (fromRI !== null && fromRI !== undefined) {
        risk = { state: "SOURCED", source: "RiskIntelligence", assessment: clone(fromRI) };
      } else {
        risk = { state: "RECORDED", source: "RiskIntelligence loaded (no assessment function found); opportunity record",
          dimensions: op.risks.map(function (r) { return r.dimension; }) };
      }
    } else {
      risk = { state: "UNKNOWN", source: "none (RiskIntelligence is not loaded)",
        detail: "RiskIntelligence is not loaded, so no risk assessment was performed." };
      unknowns.push("risk");
    }

    if (pricesUsed.state === "UNKNOWN") unknowns.push("prices");
    if (!hasSourcedValue(op.expectedGross)) unknowns.push("expected gross value");

    // Expected outcome: a number only when the gross is sourced, all
    // cost kinds are sourced, and every currency matches the gross
    // currency — and only when the costs used here are verifiable
    // against the opportunity record. When CostIntelligence is
    // absent (costs UNKNOWN) or its coverage cannot be verified,
    // the outcome is UNKNOWN — never a fabricated gain.
    var expectedOutcome = "UNKNOWN";
    if (costsUsed.state === "SOURCED" &&
        costsUsed.source.indexOf("opportunity record") !== -1) {
      var net = expectedNet(opportunityId);
      if (net && net.state === "COMPUTED" && typeof net.net === "number") {
        expectedOutcome = { net: net.net, currency: net.currency,
          gross: net.gross, costs: net.costs.byKind,
          note: "Simulated net (gross minus known costs). SIMULATION ONLY — not real earnings." };
      }
    }

    var simulation = {
      mode: "SIMULATION",
      simulatedAt: stamp,
      timestamp: stamp,
      opportunityId: op.id,
      inputs: inputs,
      assumptions: assumptions,
      pricesUsed: pricesUsed,
      costsUsed: costsUsed,
      unknowns: unknowns,
      risk: risk,
      expectedOutcome: expectedOutcome,
      executed: false,
      accountingScope: "SIMULATION_ONLY"
    };
    simulations.push(clone(simulation));

    // The pipeline advances to SIMULATED only when a simulation
    // record is created — here. Never backwards: if the pipeline is
    // already past SIMULATED, it stays where it is.
    var currentStage = PIPELINE_INDEX[stored.pipelineState || "DISCOVERED"];
    if (currentStage < PIPELINE_INDEX.SIMULATED) {
      var from = stored.pipelineState || "DISCOVERED";
      stored.pipelineState = "SIMULATED";
      appendPipelineHistory(stored, from, "SIMULATED", "simulateOpportunity",
        "Simulation record created.", "simulation created");
    }

    persistOpportunities();
    return { ok: true, simulation: clone(simulation) };
  }

  function listSimulations(opportunityId) {
    return simulations.filter(function (s) {
      return opportunityId === undefined || s.opportunityId === opportunityId;
    }).map(function (s) { return clone(s); });
  }

  // ---- Expected net ---------------------------------------------------------
  // EXPECTED GROSS minus every known cost kind (gas, protocol fee,
  // swap/trading fees, slippage, bridge cost, borrow cost, funding
  // cost, performance fee, infrastructure/API/model cost, exit cost,
  // other). Unknown is never silently zero: unknownCosts lists the
  // UNKNOWN kinds, and net is null while any required cost — or the
  // gross — is UNKNOWN. A currency mismatch also leaves net null:
  // no conversion rate is ever invented.

  function expectedNet(opportunityId) {
    var idx = findStoredIndex(opportunityId);
    if (idx === -1) {
      return { opportunityId: String(opportunityId), gross: "UNKNOWN",
        costs: { byKind: {} }, unknownCosts: COST_KINDS.slice(),
        net: null, state: "UNKNOWN",
        note: "Opportunity \"" + String(opportunityId) + "\" was not found: no net value could be computed." };
    }
    var op = normalizeOpportunity(opportunities[idx]);
    var gross = hasSourcedValue(op.expectedGross) ? op.expectedGross.value : "UNKNOWN";
    var currency = hasSourcedValue(op.expectedGross) ? op.expectedGross.currency : null;

    var byKind = {};
    var unknownCosts = [];
    var currencyMismatch = false;
    var total = 0;
    var sourcedByKind = sourcedCostValues(op);
    COST_KINDS.forEach(function (kind) {
      var entry = sourcedByKind[kind];
      if (entry) {
        byKind[kind] = entry.value;
        if (currency !== null && entry.currency && entry.currency !== currency) {
          currencyMismatch = true;
        }
        total += entry.value;
      } else {
        unknownCosts.push(kind);
      }
    });
    // Non-canonical sourced costs are known costs too: they count.
    Object.keys(sourcedByKind).forEach(function (kind) {
      if (COST_KINDS.indexOf(kind) === -1) {
        byKind[kind] = sourcedByKind[kind].value;
        if (currency !== null && sourcedByKind[kind].currency &&
            sourcedByKind[kind].currency !== currency) {
          currencyMismatch = true;
        }
        total += sourcedByKind[kind].value;
      }
    });
    // UNKNOWN cost entries with a non-canonical kind are unknown too.
    (op.costs || []).forEach(function (c) {
      if (c && c.kind && c.value === undefined &&
          COST_KINDS.indexOf(String(c.kind)) === -1 &&
          unknownCosts.indexOf(String(c.kind)) === -1) {
        unknownCosts.push(String(c.kind));
      }
    });

    var net = null;
    var state = "UNKNOWN";
    var note = "";
    if (gross === "UNKNOWN") {
      note = "Expected gross value is UNKNOWN, so no net value can be computed.";
    } else if (unknownCosts.length > 0) {
      note = "Cost kind(s) UNKNOWN (" + unknownCosts.join(", ") +
        "): an unknown cost is never treated as zero, so no net value can be computed.";
    } else if (currencyMismatch) {
      note = "A cost currency differs from the gross currency (" + currency +
        "): no conversion rate is invented, so no net value can be computed.";
    } else {
      net = gross - total;
      state = "COMPUTED";
      note = "Expected net = expected gross (" + gross + " " + currency +
        ") minus known costs (" + total + " " + currency + ").";
    }

    return { opportunityId: op.id, gross: gross, currency: currency,
      costs: { byKind: byKind }, unknownCosts: unknownCosts,
      net: net, state: state, note: note };
  }

  // Register this sibling's shared names on the namespace.
  OP.expectedNet = expectedNet;
  OP.listSimulations = listSimulations;
  OP.simulateOpportunity = simulateOpportunity;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
