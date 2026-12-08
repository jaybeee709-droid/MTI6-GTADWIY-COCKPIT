/* MTI6-GTADWIY-COCKPIT — Settings: live status population: permissions, app status, storage, install, update check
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
  const statusRow = S.statusRow;
  const permissionState = S.permissionState;

  async function populatePermissionRows(root) {
    const node = root.querySelector("#perm-rows");
    if (!node) return;
    node.innerHTML = "";
    node.appendChild(statusRow("Camera permission", await permissionState("camera"), ""));
    node.appendChild(statusRow("Microphone permission", await permissionState("microphone"), ""));
    node.appendChild(statusRow("Speaker / output", "Default output — no separate output selection yet", ""));
    node.appendChild(statusRow("Remote device control", "Not implemented — this app does not control other devices", ""));
  }

  async function populateAppStatus(root) {
    const node = root.querySelector("#app-status-rows");
    if (!node) return;
    node.innerHTML = "";

    const online = navigator.onLine;
    node.appendChild(statusRow("Connection", online ? "Online" : "Offline", online ? "status-ok" : "status-warn"));

    if ("serviceWorker" in navigator) {
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && reg.active) {
          node.appendChild(statusRow("Offline support", "Active — this app works without a connection", "status-ok"));
        } else if (reg) {
          node.appendChild(statusRow("Offline support", "Installing…", "status-warn"));
        } else {
          node.appendChild(statusRow("Offline support", "Not yet active — reload the app once to enable it", "status-warn"));
        }
      } catch (e) {
        node.appendChild(statusRow("Offline support", "Unavailable in this browser", "status-warn"));
      }
    } else {
      node.appendChild(statusRow("Offline support", "Not supported by this browser", "status-warn"));
    }

    try {
      const keys = await caches.keys();
      node.appendChild(statusRow("Cached app version", keys.length ? keys[keys.length - 1] : "Not cached yet", ""));
    } catch (e) {
      node.appendChild(statusRow("Cached app version", "Unavailable", ""));
    }

    const installed = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
    node.appendChild(statusRow("Installed to home screen", installed ? "Yes" : "Not yet", installed ? "status-ok" : ""));
  }

  async function populateStorageEstimate(root) {
    const node = root.querySelector("#storage-estimate");
    if (!node) return;
    if (navigator.storage && navigator.storage.estimate) {
      try {
        const est = await navigator.storage.estimate();
        const usedMB = ((est.usage || 0) / (1024 * 1024)).toFixed(2);
        const quotaMB = ((est.quota || 0) / (1024 * 1024)).toFixed(0);
        node.textContent = `${usedMB} MB used of ~${quotaMB} MB available on this device`;
      } catch (e) {
        node.textContent = "Not available on this browser";
      }
    } else {
      node.textContent = "Not available on this browser";
    }
  }

  function triggerInstall() {
    const topBarBtn = document.getElementById("install-btn");
    if (topBarBtn && !topBarBtn.classList.contains("hidden")) {
      topBarBtn.click();
      return;
    }
    const installed = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
    if (installed) {
      U.toast("This app is already installed on this device.");
    } else {
      U.toast('Use your browser menu → "Add to Home screen" to install.', "info");
    }
  }

  async function checkForUpdateNow(btn) {
    await U.withButtonLoading(btn, "Checking…", async () => {
      if (!global.CockpitApp || typeof global.CockpitApp.checkForUpdate !== "function") {
        U.toast("Update check isn't available in this browser.", "error");
        return;
      }
      const result = await global.CockpitApp.checkForUpdate();
      if (result.checked) {
        U.toast("Checked for updates — you'll see a Reload banner if one's ready.");
      } else {
        U.toast("Couldn't check for updates right now.", "error");
      }
    })();
  }
  S.populatePermissionRows = populatePermissionRows;
  S.populateAppStatus = populateAppStatus;
  S.populateStorageEstimate = populateStorageEstimate;
  S.triggerInstall = triggerInstall;
  S.checkForUpdateNow = checkForUpdateNow;
})(window);
