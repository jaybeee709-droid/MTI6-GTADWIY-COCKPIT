/* MTI6-GTADWIY-COCKPIT — Opportunity Intelligence: opportunity store, persistence, hydration, add/list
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
  var MAX_PERSISTED_OPPORTUNITIES = OP.MAX_PERSISTED_OPPORTUNITIES;
  var OPPORTUNITY_STORE_KEY = OP.OPPORTUNITY_STORE_KEY;
  var clone = OP.clone;
  var normalizeOpportunity = OP.normalizeOpportunity;
  var validateOpportunity = OP.validateOpportunity;

  var opportunities = [];

  // ---- Persistence (localStorage, Item 6) -------------------------------
  // Owner-entered opportunities persist under mti6_opportunities_v1,
  // following the worker-task store pattern (js/bot-ops-model.js).
  // Hydration (invoked just before the API is exported, once every
  // validator exists) re-validates every saved record through
  // validateOpportunity: a record that no longer validates is dropped,
  // never repaired into existence. Persistence never invents a record
  // and never advances one: pipeline state is stored exactly as the
  // pipeline left it, and the pipeline still ends at PREPARED.

  function opportunityStorage() {
    try {
      if (typeof localStorage !== "undefined" && localStorage) return localStorage;
    } catch (e) {}
    return null;
  }

  function persistOpportunities() {
    var store = opportunityStorage();
    if (!store) return;
    try {
      store.setItem(OPPORTUNITY_STORE_KEY,
        JSON.stringify(opportunities.slice(-MAX_PERSISTED_OPPORTUNITIES)));
    } catch (e) {}
  }

  function hydrateOpportunities() {
    var store = opportunityStorage();
    if (!store) return;
    var parsed;
    try {
      var raw = store.getItem(OPPORTUNITY_STORE_KEY);
      if (!raw) return;
      parsed = JSON.parse(raw);
    } catch (e) { return; }
    if (!Array.isArray(parsed)) return;
    parsed.forEach(function (rec) {
      if (!rec || typeof rec !== "object") return;
      if (validateOpportunity(rec).length) return;
      var normalized = normalizeOpportunity(rec);
      var duplicate = false;
      opportunities.forEach(function (o) { if (o.id === normalized.id) duplicate = true; });
      if (!duplicate) opportunities.push(normalized);
    });
  }

  function listOpportunities() {
    return opportunities.map(function (o) { return clone(o); });
  }

  function getOpportunity(id) {
    var found = null;
    opportunities.forEach(function (o) { if (o.id === id) found = o; });
    return found ? clone(found) : null;
  }

  function countOpportunities() {
    return opportunities.length;
  }

  // Add an opportunity. Pure with respect to the caller's record
  // (it is normalised into a copy); the module list gains one entry
  // on success. Duplicate ids and invalid records are rejected.

  function addOpportunity(op) {
    var errors = validateOpportunity(op);
    if (errors.length) return { ok: false, errors: errors };
    var normalized = normalizeOpportunity(op);
    var duplicate = false;
    opportunities.forEach(function (o) { if (o.id === normalized.id) duplicate = true; });
    if (duplicate) {
      return { ok: false, errors: ["An opportunity with id \"" + normalized.id + "\" already exists."] };
    }
    opportunities.push(normalized);
    persistOpportunities();
    return { ok: true, opportunity: clone(normalized) };
  }

  // ---- Resolution -------------------------------------------------------
  // Cross-checks asset class, network, and the encyclopedia spine
  // (Major Activity -> Type -> Strategy, with parentage). Returns
  // { ok, errors, resolved }. Never passes a check it could not
  // perform: an absent peer module records its checks as
  // NOT_CONNECTED, and a shape-only asset check is SHAPE_ONLY.

  // Register this sibling's shared names on the namespace.
  OP.addOpportunity = addOpportunity;
  OP.countOpportunities = countOpportunities;
  OP.getOpportunity = getOpportunity;
  OP.hydrateOpportunities = hydrateOpportunities;
  OP.listOpportunities = listOpportunities;
  OP.opportunities = opportunities;
  OP.persistOpportunities = persistOpportunities;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
