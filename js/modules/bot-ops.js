/* MTI6-GTADWIY-COCKPIT — Bot Operations shell (master shell, Build 1;
 * Bot Operations Advancement, continuous development campaign)
 * Split barrel: four conceptual sections — STAR, TRIBES, WORKERS, LIVE
 * WORK — plus Wallet and Crypto task templates, a Task queue, and an Angel
 * Security summary. Identity rules, enforced here: STAR is the main
 * persistent named assistant; the 12 Tribe principals are persistent named
 * principal agents in Revelation 7 order. The implementation now lives in
 * the sibling classic scripts loaded before this file in sw.js APP_SHELL
 * order (js/modules/bot-ops-*.js), all registering on the shared
 * window.__MTI6BotOps namespace; this barrel only assembles the public
 * surface (CockpitModules["bot-ops"]). Move-only split — no behavior
 * change. See git history for the full notes of the original header.
 */
(function (global) {
  "use strict";
  var G = global.__MTI6BotOps;
  if (!G) return;


  global.CockpitModules = global.CockpitModules || {};
  global.CockpitModules["bot-ops"] = {
    render: G.render,
    buildDrawerPrincipals: G.buildDrawerPrincipals,
    buildPrincipalDetail: G.buildPrincipalDetail,
    buildWorkerDetail: G.buildWorkerDetail,
    getWorkersActive: G.getWorkersActive,
    buildAngelSummary: G.buildAngelSummary,
    buildWalletTaskTemplates: G.buildWalletTaskTemplates,
    createWalletTaskFromTemplate: G.createWalletTaskFromTemplate,
    buildCryptoTaskTemplates: G.buildCryptoTaskTemplates,
    createCryptoTaskFromTemplate: G.createCryptoTaskFromTemplate,
    buildHud: G.buildHud,
    buildTaskQueue: G.buildTaskQueue,
    buildEntityPipeline: G.buildEntityPipeline,
    buildResourceEngine: G.buildResourceEngine,
    bringPrincipal: G.bringPrincipal,
    participantsAvailable: G.participantsAvailable,
    principalPresenceLines: G.principalPresenceLines,
    showPrincipalPresence: G.showPrincipalPresence,
    presenceAvailable: G.presenceAvailable,
    WALLET_TASK_TEMPLATES: G.WALLET_TASK_TEMPLATES,
    CRYPTO_TASK_TEMPLATES: G.CRYPTO_TASK_TEMPLATES,
    CANONICAL_PRINCIPALS: G.CANONICAL_PRINCIPALS
  };
})(window);
