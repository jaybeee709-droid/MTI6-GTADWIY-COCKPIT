/* MTI6-GTADWIY-COCKPIT — Crypto World command-center screen: BARREL (v273).
 * The implementation moved to sibling classic scripts; this file only
 * assembles the public module from window.CryptoWorldParts. Load order:
 *   js/modules/crypto-world-core.js
 *   js/modules/crypto-world-builders.js
 *   js/modules/crypto-world-pipeline.js
 *   js/modules/crypto-world-drilldown.js
 *   js/modules/crypto-world-render.js
 *   js/modules/crypto-world.js   (this file, last)
 * A classic script cannot import its siblings, so loading this file alone
 * no longer registers the module: the barrel logs the missing parts and
 * registers nothing rather than a partial module. Every known loader
 * (sw.js precache, papers/tests harness file lists) names the parts.
 * Public API is EXACTLY unchanged: CockpitModules["crypto-world"] carries
 * the same 13 keys, in the same order, as before the split.
 */
(function (global) {
  "use strict";
  var U = global.U;
  if (!U) return;
  var P = global.CryptoWorldParts;
  var REQUIRED = ["render", "buildTaxonomyIndex", "buildDrillDown",
    "buildOverview", "buildModuleStates", "buildFreshness",
    "buildAngelSummary", "buildBotSummary", "buildOpportunitySummary",
    "buildPipelineSummary", "setViewFilter"];
  var missing = [];
  if (!P || !P.state) {
    missing = REQUIRED.slice();
  } else {
    REQUIRED.forEach(function (name) {
      if (typeof P[name] !== "function") missing.push(name);
    });
  }
  if (missing.length) {
    if (typeof console !== "undefined" && console.error) {
      console.error("Crypto World module parts missing: " + missing.join(", ") +
        " — load js/modules/crypto-world-core.js, crypto-world-builders.js," +
        " crypto-world-pipeline.js, crypto-world-drilldown.js," +
        " crypto-world-render.js before js/modules/crypto-world.js.");
    }
    return;
  }
  global.CockpitModules = global.CockpitModules || {};
  global.CockpitModules["crypto-world"] = {
    render: P.render,
    buildTaxonomyIndex: P.buildTaxonomyIndex,
    buildDrillDown: P.buildDrillDown,
    buildOverview: P.buildOverview,
    buildModuleStates: P.buildModuleStates,
    buildFreshness: P.buildFreshness,
    buildAngelSummary: P.buildAngelSummary,
    buildBotSummary: P.buildBotSummary,
    buildOpportunitySummary: P.buildOpportunitySummary,
    buildPipelineSummary: P.buildPipelineSummary,
    getViewFilter: function () { return P.state.viewFilter; },
    setViewFilter: P.setViewFilter,
    ACTIONS_NOT_IMPORTED_NOTE: P.ACTIONS_NOT_IMPORTED_NOTE
  };
})(window);
