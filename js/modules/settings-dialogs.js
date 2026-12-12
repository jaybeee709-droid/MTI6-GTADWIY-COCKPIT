/* MTI6-GTADWIY-COCKPIT — Settings: backup dialogs: export, import, reset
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

  function openExportDialog() {
    const overlay = el("div", { class: "modal-overlay" });
    const passInput = el("input", { class: "input", type: "password", placeholder: "Create a backup passphrase" });
    const confirmInput = el("input", { class: "input", type: "password", placeholder: "Confirm passphrase" });
    const box = el("div", { class: "modal-box" }, [
      el("h2", {}, "Export Encrypted Backup"),
      el("p", { class: "about-text" }, "Your backup file is encrypted with this passphrase and includes CockpitDB plus eligible MTI6 local records. Live unlock/permission authority is never backed up or restored. Keep the passphrase safe — without it, the backup cannot be restored."),
      el("label", { class: "field-label" }, "Passphrase"),
      passInput,
      el("label", { class: "field-label" }, "Confirm"),
      confirmInput,
      el("div", { class: "modal-actions" }, [
        el("button", { class: "btn btn-ghost", onclick: () => overlay.remove() }, "Cancel"),
        el("button", {
          class: "btn btn-primary",
          onclick: async (ev) => {
            if (passInput.value !== confirmInput.value) {
              U.fieldError(confirmInput, "Passphrases don't match.");
              return;
            }
            U.clearFieldError(confirmInput);
            const btn = ev.currentTarget;
            await U.withButtonLoading(btn, "Encrypting…", async () => {
              try {
                const envelope = await CockpitBackup.createEncryptedExport(passInput.value);
                const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
                CockpitBackup.downloadTextFile(`mti6-gtadwiy-cockpit-backup-${stamp}.json`, envelope);
                await CockpitDB.logActivity("settings", "Exported encrypted backup");
                overlay.remove();
                U.toast("Backup exported");
              } catch (e) {
                U.toast(e.message || "Export failed", "error");
              }
            })();
          }
        }, "Export")
      ])
    ]);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    passInput.focus();
  }

  function openImportDialog() {
    const overlay = el("div", { class: "modal-overlay" });
    const fileInput = el("input", { class: "input", type: "file", accept: "application/json,.json" });
    const passInput = el("input", { class: "input", type: "password", placeholder: "Backup passphrase" });
    const modeSelect = el("select", { class: "input" }, [
      el("option", { value: "replace" }, "Replace all current data"),
      el("option", { value: "merge" }, "Merge with current data")
    ]);
    const box = el("div", { class: "modal-box" }, [
      el("h2", {}, "Import Backup"),
      el("label", { class: "field-label" }, "Backup file"),
      fileInput,
      el("label", { class: "field-label" }, "Passphrase"),
      passInput,
      el("label", { class: "field-label" }, "Import mode"),
      modeSelect,
      el("div", { class: "modal-actions" }, [
        el("button", { class: "btn btn-ghost", onclick: () => overlay.remove() }, "Cancel"),
        el("button", {
          class: "btn btn-primary",
          onclick: async (ev) => {
            const file = fileInput.files && fileInput.files[0];
            if (!file) {
              U.toast("Choose a backup file", "error");
              return;
            }
            const btn = ev.currentTarget;
            await U.withButtonLoading(btn, "Restoring…", async () => {
              try {
                const text = await file.text();
                const data = await CockpitBackup.decryptImport(text, passInput.value);
                await CockpitDB.importAll(data, { merge: modeSelect.value === "merge" });
                await CockpitDB.logActivity("settings", "Imported backup", null);
                overlay.remove();
                U.toast("Backup restored. Reloading…");
                setTimeout(() => location.reload(), 900);
              } catch (e) {
                U.toast(e.message || "Import failed", "error");
              }
            })();
          }
        }, "Import")
      ])
    ]);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
  }

  function openResetDialog() {
    const overlay = el("div", { class: "modal-overlay" });
    const confirmInput = el("input", { class: "input", placeholder: 'Type "RESET" to confirm' });
    const box = el("div", { class: "modal-box" }, [
      el("h2", {}, "Reset Application"),
      el("p", { class: "about-text" }, "This permanently deletes every note, task, expense, project, and milestone stored on this device. This cannot be undone. Export a backup first if you want to keep your data. Your theme, currency, and dashboard widget layout are kept as-is."),
      confirmInput,
      el("div", { class: "modal-actions" }, [
        el("button", { class: "btn btn-ghost", onclick: () => overlay.remove() }, "Cancel"),
        el("button", {
          class: "btn btn-danger",
          onclick: async (ev) => {
            if (confirmInput.value.trim().toUpperCase() !== "RESET") {
              U.fieldError(confirmInput, 'Type "RESET" (all caps) to confirm.');
              return;
            }
            U.clearFieldError(confirmInput);
            const btn = ev.currentTarget;
            await U.withButtonLoading(btn, "Erasing…", async () => {
              await CockpitDB.clearAll({ preserve: ["settings", "widgets"] });
              overlay.remove();
              U.toast("Application reset. Reloading…");
              setTimeout(() => location.reload(), 900);
            })();
          }
        }, "Erase Everything")
      ])
    ]);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
  }
  S.openExportDialog = openExportDialog;
  S.openImportDialog = openImportDialog;
  S.openResetDialog = openResetDialog;
})(window);
