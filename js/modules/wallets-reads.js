/* MTI6-GTADWIY-COCKPIT — Wallets command-center screen (Wallet spec W12, steps 1, 4, 5, 17) */

/* Split of js/modules/wallets.js (v275): this file holds the defensive reads of the intelligence modules.
 * Move-only refactor — no behavior change: same function names, same code,
 * same wording. Classic script (IIFE), like the original.
 *
 * Cross-part calls go through the shared namespace
 * global.WalletsParts (P.<name>), resolved at call time, so the
 * parts load in any order. Each part publishes its functions on that
 * namespace at load; only the barrel (js/modules/wallets.js)
 * registers the public API (CockpitModules.wallets) and it must
 * load last. A part defines nothing if global.U never loaded, exactly
 * as the original file returned early without U.
 */
(function (global) {
  "use strict";
  var U = global.U;
  if (!U) return;
  var P = global.WalletsParts = global.WalletsParts || {};

  // ---- Defensive reads of the intelligence modules ------------------------

  function walletSummary() {
    var WI = global.WalletIntelligence;
    if (!WI || typeof WI.summary !== "function") return null;
    var s = P.safeCall(function () { return WI.summary(); });
    return P.isObject(s) ? s : null;
  }

  function listWallets() {
    var WI = global.WalletIntelligence;
    if (!WI || typeof WI.listWallets !== "function") return null;
    var list = P.safeCall(function () { return WI.listWallets(); });
    return Array.isArray(list) ? list : null;
  }

  function describeWallet(id) {
    var WI = global.WalletIntelligence;
    if (!WI || typeof WI.describeWallet !== "function") return null;
    var d = P.safeCall(function () { return WI.describeWallet(id); });
    return P.isObject(d) ? d : null;
  }

  // Security-hold records from AngelSecurity, if it is loaded. Holds
  // are records only — the hold itself blocks nothing, the owning
  // module enforces the block by consulting this list. Absent
  // AngelSecurity the list is null, never an invented empty "all clear".
  function listSecurityHolds() {
    var AS = global.AngelSecurity;
    if (!AS || typeof AS.listSecurityHolds !== "function") return null;
    var list = P.safeCall(function () { return AS.listSecurityHolds(); });
    return Array.isArray(list) ? list : null;
  }

  // Status line for a parallel module that may not exist yet. The spec's
  // field names are used only behind a typeof guard, so a missing or
  // differently-shaped module degrades to NOT LOADED, never a crash.
  function parallelStatus(name) {
    var mod = global[name];
    if (mod === undefined || mod === null) {
      return name + ": NOT LOADED — this module is not loaded in this build.";
    }
    return name + ": loaded.";
  }

  // Publish this part's functions for the other parts (and the barrel).
  P.U = U;
  P.walletSummary = walletSummary;
  P.listWallets = listWallets;
  P.describeWallet = describeWallet;
  P.listSecurityHolds = listSecurityHolds;
  P.parallelStatus = parallelStatus;
})(window);
