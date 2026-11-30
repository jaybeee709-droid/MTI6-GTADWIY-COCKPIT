/* MTI6-GTADWIY-COCKPIT — STAR World Engine responder (Item 7)
 *
 * Deterministic LOCAL answers to cockpit-state questions, computed
 * from the cockpit's real records through the World Engine graph
 * and the intelligence modules' own summaries. This is NOT an AI
 * backend: there is no model, no provider, and no network call —
 * STAR stays in demo mode, and every answer says so. The responder
 * only claims questions about the cockpit's own state (status,
 * counts, recorded opportunities, alerts, assignments, wallets,
 * the entity candidate pipeline);
 * anything else returns null and the normal Star flow continues
 * (StarCommand, PriceScout, KnowledgeScout, demo backend).
 *
 * Truth rules: numbers come only from real records read at answer
 * time. Workers active is 0 / NOT_CONNECTED because no runtime
 * exists. Balances are UNAVAILABLE because no balance source is
 * connected. Nothing here executes, approves, or changes anything.
 */

/* Split barrel (v273): the implementation now lives in star-world-answers.js, star-world-entity.js, star-world-render.js, star-world-dispatch.js; this file only
 * assembles the public global.StarWorld surface from the shared window.__MTI6StarWorld namespace.
 * Move-only split — no behavior change. Load order is sw.js APP_SHELL order. */
(function (global) {
  "use strict";
  var NS = global.__MTI6StarWorld = global.__MTI6StarWorld || {};
  global.StarWorld = { answer: NS.answer, resolveEntity: NS.resolveEntity };
})(typeof window !== "undefined" ? window : this);
