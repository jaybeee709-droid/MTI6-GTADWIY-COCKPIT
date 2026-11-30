/* MTI6-GTADWIY-COCKPIT — Crypto Workspace Frame (CW-2; CW-3 core depth; CW-4 trading depth) — BARREL
 *
 * The frame itself lives in the sibling part files (split of this file,
 * v272); this file only registers the public API. Classic script, loaded
 * LAST after the parts (any order among the parts; see the part headers).
 * No ESM import/export anywhere in the frame — the vanilla shell loads
 * these files as classic <script>s, exactly as it loaded this one file.
 *
 * Parts (js/modules/):
 *   crypto-workspace-helpers.js — shared helpers, data gathering, header
 *   crypto-workspace-primary.js — primary activity tree
 *   crypto-workspace-core.js — CW-3 core workspace depth
 *   crypto-workspace-trading.js — CW-4 trading workspace depth
 *   crypto-workspace-yield.js — CW-5 yield and capital workspace depth
 *   crypto-workspace-routing.js — CW-6 routing and derivatives depth
 *   crypto-workspace-infra.js — CW-7 infrastructure workspace depth
 *   crypto-workspace-specialized.js — CW-8 specialized workspace depth
 *   crypto-workspace-panels.js — context, intelligence and action panels
 *   crypto-workspace-render.js — seat frame, live data and render
 *
 * Public API (UNCHANGED): global.CockpitModules["crypto-ws"] = { render }.
 * The frame registers nothing if the parts never loaded (no U, or a part
 * missing) — the same early return the original single file had.
 */
(function (global) {
  "use strict";
  var P = global.CryptoWorkspaceParts || null;
  if (!P || typeof P.render !== "function") return;
  global.CockpitModules = global.CockpitModules || {};
  global.CockpitModules["crypto-ws"] = { render: P.render };
})(window);
