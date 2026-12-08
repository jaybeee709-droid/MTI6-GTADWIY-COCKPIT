/* MTI6-GTADWIY-COCKPIT — Settings module (barrel) */
(function (global) {
  "use strict";
  // Split of the former single-file classic script (sw.js v276): the
  // Settings screen now lives in sibling classic scripts that publish
  // their functions onto window.__MTI6SettingsParts. This barrel, loaded
  // LAST, assembles the one public surface existing consumers use:
  //   global.CockpitModules.settings = { render, getSetting }
  // (js/app.js: CockpitModules[route].render + CockpitModules.settings.getSetting).
  // Load order (classic <script> tags, in this order): settings-shared.js,
  // settings-fields.js, settings-sections.js, settings-dialogs.js,
  // settings-status.js, settings-render.js, settings.js (this file).
  // No behaviour change: same names, same globals, same registration.
  var S = global.__MTI6SettingsParts || {};
  global.CockpitModules = global.CockpitModules || {};
  global.CockpitModules.settings = { render: S.render, getSetting: S.getSetting };
})(window);
