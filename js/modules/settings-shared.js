/* MTI6-GTADWIY-COCKPIT — Settings: leaf helpers: settings store, layout primitives, toggles and text helpers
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

  async function getSetting(key, fallback) {
    const row = await CockpitDB.get("settings", key);
    return row ? row.value : fallback;
  }

  function section(title, children) {
    return el("div", { class: "settings-section" }, [el("h2", { class: "section-title" }, title), ...children]);
  }

  function field(label, control) {
    return el("div", { class: "field-row" }, [el("label", { class: "field-label" }, label), control]);
  }

  function actionRow(title, desc, btnLabel, onClick, danger) {
    return el("div", { class: "action-row" }, [
      el("div", {}, [el("div", { class: "action-title" }, title), el("div", { class: "action-desc" }, desc)]),
      el("button", { class: `btn ${danger ? "btn-danger" : "btn-secondary"}`, onclick: onClick }, btnLabel)
    ]);
  }

  function statusRow(label, value, valueClass) {
    return el("div", { class: "status-row" }, [
      el("span", {}, label),
      el("span", { class: `status-value ${valueClass || ""}` }, value)
    ]);
  }

  function simpleToggle(key, fallback, note) {
    const wrap = el("div", { class: "toggle-row" });
    const btn = el("button", { class: "btn btn-secondary" }, "Off");
    btn.addEventListener("click", async () => {
      const cur = btn.textContent === "On";
      btn.textContent = cur ? "Off" : "On";
      await CockpitDB.put("settings", { key, value: !cur });
      U.toast(`${note} ${!cur ? "on" : "off"}`);
    });
    CockpitDB.get("settings", key).then((row) => {
      btn.textContent = row ? (row.value ? "On" : "Off") : (fallback ? "On" : "Off");
    }).catch(() => {});
    wrap.appendChild(btn);
    return wrap;
  }

  async function permissionState(name) {
    try {
      if (!navigator.permissions || typeof navigator.permissions.query !== "function") {
        return "Unknown — this browser did not report a state";
      }
      const res = await navigator.permissions.query({ name });
      if (res.state === "granted") return "Granted";
      if (res.state === "denied") return "Denied";
      return "Not granted yet — the app asks only when you use it";
    } catch (e) {
      return "Unknown — this browser did not report a state";
    }
  }

  // Screen Lock (v111, corrected owner language): the toggle is
  // the OWNER PREFERENCE — Screen Lock ON means the device may dim
  // or sleep on its normal timeout; OFF means MTI6 keeps the screen
  // awake while this tab is visible. The ACTUAL WAKE LOCK STATE is
  // a separate fact from the preference: a lock is only ACTIVE when
  // one is actually held. The module owns the state; this row only
  // renders it and flips the persisted choice through the one
  // central setScreenLock capability STAR commands use too.
  function screenLockPreferenceText(s) {
    if (!s) return "Screen Lock: UNKNOWN — preference is not available.";
    return s.screenLockOn
      ? "Screen Lock: ON — the screen may dim or sleep normally."
      : "Screen Lock: OFF — MTI6 asks the browser to keep the screen awake while this tab is visible.";
  }

  function wakeLockStateText(s) {
    if (!s) return "Wake lock: UNKNOWN — wake-lock state is not available.";
    if (s.state === "ACTIVE") return "Wake lock: ACTIVE — a lock is held, so the screen is being kept lit while this tab is visible.";
    if (s.state === "RELEASED") return s.screenLockOn
      ? "Wake lock: RELEASED — no lock is held, as Screen Lock ON intends."
      : "Wake lock: RELEASED — no lock is held right now, so the screen may still dim or sleep.";
    if (s.state === "NOT_SUPPORTED") return "Wake lock: NOT_SUPPORTED — this browser has no Wake Lock API, so the screen cannot be kept lit by the cockpit.";
    if (s.state === "FAILED") return "Wake lock: FAILED — the wake-lock request was rejected" + (s.reason ? " (" + s.reason + ")" : "") + ". The screen may still dim or sleep.";
    if (s.state === "REQUESTING") return "Wake lock: REQUESTING — a request is in flight; the screen is not yet being kept lit.";
    return "Wake lock: UNKNOWN — wake-lock state is not available.";
  }

  function searchHistoryCountText(H) {
    if (!H.isEnabled()) return "History is off — nothing is recorded or shown.";
    const n = typeof H.list === "function" ? (H.list() || []).length : 0;
    return `${n} search${n === 1 ? "" : "es"} recorded on this device`;
  }

  function setSearchStatus(text) {
    const node = document.getElementById("settings-search-status");
    if (node) node.textContent = text;
  }
  S.getSetting = getSetting;
  S.section = section;
  S.field = field;
  S.actionRow = actionRow;
  S.statusRow = statusRow;
  S.simpleToggle = simpleToggle;
  S.permissionState = permissionState;
  S.screenLockPreferenceText = screenLockPreferenceText;
  S.wakeLockStateText = wakeLockStateText;
  S.searchHistoryCountText = searchHistoryCountText;
  S.setSearchStatus = setSearchStatus;
})(window);
