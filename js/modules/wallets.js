/* MTI6-GTADWIY-COCKPIT — Wallets command-center screen (Wallet spec W12, steps 1, 4, 5, 17) — BARREL
 *
 * The screen itself lives in the sibling part files (split of this file,
 * v275); this file only registers the public API. Classic script, loaded
 * LAST after the parts (any order among the parts; see the part headers).
 * No ESM import/export anywhere in the screen — the vanilla shell loads
 * these files as classic <script>s, exactly as it loaded this one file.
 *
 * Parts (js/modules/):
 *   wallets-helpers.js  — shared helpers (truncate / badges / card support)
 *   wallets-cards.js    — walletCard, the .wallet-card renderer
 *   wallets-reads.js    — defensive reads of the intelligence modules
 *   wallets-render.js   — render(): header, §1 connection, §2 inventory, §2b ladder
 *   wallets-sections.js — renderTail(): §3 accounts through §12 warnings + Reference
 *
 * Public API (UNCHANGED): global.CockpitModules.wallets = { render, truncateAddress }.
 * The screen registers nothing if the parts never loaded (no U, or a part
 * missing) — the same early return the original single file had.
 */
(function (global) {
  "use strict";
  var P = global.WalletsParts || null;
  if (!P || typeof P.render !== "function" || typeof P.truncateAddress !== "function") return;
  global.CockpitModules = global.CockpitModules || {};
  global.CockpitModules.wallets = { render: P.render, truncateAddress: P.truncateAddress };
})(window);
