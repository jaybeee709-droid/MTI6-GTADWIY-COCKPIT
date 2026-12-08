/* MTI6-GTADWIY-COCKPIT — Settings: render: assembles the whole Settings screen
 * Part of the js/modules/settings.js split (sw.js v276). Classic script,
 * same loading contract as the original: one IIFE, bare globals
 * (U, CockpitDB, CockpitBackup, window.*). Functions are published onto
 * window.__MTI6SettingsParts; the barrel (settings.js, loaded last)
 * assembles CockpitModules.settings from it. Load order (classic <script> tags, in this order): settings-shared.js, settings-fields.js, settings-sections.js, settings-dialogs.js, settings-status.js, settings-render.js, settings.js (barrel, last).
 */
(function (global) {
  "use strict";
  const { el } = U;
  var S = global.__MTI6SettingsParts = global.__MTI6SettingsParts || {};
  const getSetting = S.getSetting;
  const section = S.section;
  const field = S.field;
  const themeToggle = S.themeToggle;
  const currencySelect = S.currencySelect;
  const starOverlayField = S.starOverlayField;
  const volumeField = S.volumeField;
  const soundsToggleField = S.soundsToggleField;
  const alertsToggleField = S.alertsToggleField;
  const starVoiceField = S.starVoiceField;
  const wakeLockField = S.wakeLockField;
  const starBackendSection = S.starBackendSection;
  const searchPrivacySection = S.searchPrivacySection;
  const actionRow = S.actionRow;
  const openExportDialog = S.openExportDialog;
  const openImportDialog = S.openImportDialog;
  const openResetDialog = S.openResetDialog;
  const triggerInstall = S.triggerInstall;
  const checkForUpdateNow = S.checkForUpdateNow;
  const populateStorageEstimate = S.populateStorageEstimate;
  const populateAppStatus = S.populateAppStatus;
  const populatePermissionRows = S.populatePermissionRows;

  async function render(root) {
    const theme = await getSetting("theme", "dark");
    const currency = await getSetting("currency", "USD");

    root.innerHTML = "";
    root.appendChild(el("div", { class: "view-header" }, [el("h1", {}, "Settings")]));

    root.appendChild(section("Appearance", [
      field("Theme", themeToggle(theme)),
      field("Currency for Expense Tracker", currencySelect(currency))
    ]));

    root.appendChild(section("STAR & Tribe Appearance", [
      field("STAR overlay", starOverlayField()),
      field("Tribe avatar appearance", el("div", { class: "api-meta" }, "12 Tribe principal slots are unassigned. Avatars are set only when a principal is named by owner approval — no appearance is cloned or invented.")),
      field("Worker visual / form presentation", el("div", { class: "api-meta" }, "Default form. No custom worker forms are assigned, and no worker is shown as active."))
    ]));

    root.appendChild(section("Sound & Voice", [
      field("Master volume", volumeField()),
      field("Interface sounds", soundsToggleField()),
      field("Alerts", alertsToggleField()),
      field("STAR voice", starVoiceField()),
      field("Tribe voices", el("div", { class: "api-meta" }, "Not assigned — no Tribe voices are configured.")),
      field("Worker voices", el("div", { class: "api-meta" }, "Not assigned — no worker voices are configured.")),
      field("Future voice model", el("div", { class: "api-meta" }, "Future, user-authorized voice models only. No person's voice is cloned without appropriate authorization."))
    ]));

    root.appendChild(section("Device Permissions / Connections", [
      el("div", { id: "perm-rows" }, "Checking…"),
      field("STAR connection", el("div", { class: "api-meta" }, global.StarBackend && typeof global.StarBackend.getStatusLabel === "function" ? global.StarBackend.getStatusLabel() : "Demo mode — no AI backend connected")),
      field("Device connection", el("div", { class: "api-meta" }, navigator.onLine ? "Online" : "Offline")),
      field("Screen Lock", wakeLockField())
    ]));

    root.appendChild(starBackendSection());

    root.appendChild(searchPrivacySection());

    root.appendChild(section("Data Management", [
      field("Storage used", el("div", { id: "storage-estimate" }, "Calculating…")),
      actionRow("Export backup (encrypted)", "Save all your data to a password-protected file you can keep or move to another device.", "Export", () => openExportDialog()),
      actionRow("Import backup", "Restore data from a previously exported encrypted backup file.", "Import", () => openImportDialog()),
      actionRow("Reset application", "Permanently erase every note, task, expense, and project stored on this device.", "Reset", () => openResetDialog(), true)
    ]));

    root.appendChild(section("App Status", [
      el("div", { id: "app-status-rows" }, "Checking…"),
      actionRow(
        "Install app",
        "Add MTI6-GTADWIY-COCKPIT to your home screen so it opens like any other app.",
        "Install",
        () => triggerInstall()
      ),
      actionRow(
        "Check for updates",
        "Ask the app to look for a newer version right now, instead of waiting for the next visit.",
        "Check Now",
        (ev) => checkForUpdateNow(ev.currentTarget)
      )
    ]));

    root.appendChild(section("About", [
      el("p", { class: "about-text" }, "MTI6-GTADWIY-COCKPIT runs entirely on this device. There is no cloud sync, no account, and no server — your data never leaves your phone unless you export a backup yourself."),
      el("p", { class: "about-text" }, "Version 1 — stable cockpit foundation.")
    ]));

    populateStorageEstimate(root);
    populateAppStatus(root);
    populatePermissionRows(root);
  }
  S.render = render;
})(window);
