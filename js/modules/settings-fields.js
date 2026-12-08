/* MTI6-GTADWIY-COCKPIT — Settings: field builders: theme, currency, STAR overlay, volume, sounds, alerts, STAR voice, screen lock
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
  const simpleToggle = S.simpleToggle;
  const screenLockPreferenceText = S.screenLockPreferenceText;
  const wakeLockStateText = S.wakeLockStateText;

  function themeToggle(theme) {
    const wrap = el("div", { class: "toggle-row" });
    const btn = el("button", { class: "btn btn-secondary" }, theme === "dark" ? "Dark (cockpit)" : "Light");
    btn.addEventListener("click", async () => {
      const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", cur);
      await CockpitDB.put("settings", { key: "theme", value: cur });
      btn.textContent = cur === "dark" ? "Dark (cockpit)" : "Light";
      U.toast(`Switched to ${cur} mode`);
    });
    wrap.appendChild(btn);
    return wrap;
  }

  function currencySelect(current) {
    const options = ["USD", "EUR", "GBP", "JPY", "CAD", "AUD", "INR"];
    const select = el(
      "select",
      {
        class: "input",
        onchange: async (e) => {
          await CockpitDB.put("settings", { key: "currency", value: e.target.value });
          try {
            localStorage.setItem("cockpit_currency", e.target.value);
          } catch (err) {}
          U.toast("Currency updated");
        }
      },
      options.map((c) => el("option", { value: c, selected: c === current || undefined }, c))
    );
    return select;
  }

  // ---- STAR & Tribe Appearance / Sound & Voice / Permissions (Build 1) ----

  function starOverlayField() {
    const wrap = el("div", { class: "toggle-row" });
    const btn = el("button", { class: "btn btn-secondary" }, "Open STAR overlay");
    btn.addEventListener("click", () => {
      if (global.StarOverlay) global.StarOverlay.open();
      else U.toast("STAR overlay is not available right now.");
    });
    wrap.appendChild(btn);
    return wrap;
  }

  function volumeField() {
    const wrap = el("div", { class: "toggle-row" });
    const slider = el("input", { class: "input", type: "range", min: "0", max: "100", step: "5", value: "80", "aria-label": "Master volume" });
    const label = el("span", { class: "api-meta" }, "80%");
    slider.addEventListener("input", async () => {
      label.textContent = slider.value + "%";
      await CockpitDB.put("settings", { key: "master_volume", value: Number(slider.value) });
    });
    CockpitDB.get("settings", "master_volume").then((row) => {
      if (row && typeof row.value === "number") {
        slider.value = String(row.value);
        label.textContent = row.value + "%";
      }
    }).catch(() => {});
    wrap.appendChild(slider);
    wrap.appendChild(label);
    return wrap;
  }

  function soundsToggleField() {
    // Honest shell: no interface sounds are wired yet — the preference
    // is stored now so it applies when they are.
    const wrap = el("div", { class: "toggle-row" });
    wrap.appendChild(simpleToggle("interface_sounds", false, "Interface sounds"));
    wrap.appendChild(el("span", { class: "api-meta" }, "Stored for when sounds are wired — none play yet."));
    return wrap;
  }

  function alertsToggleField() {
    return simpleToggle("alert_sounds", true, "Alert sounds");
  }

  function starVoiceField() {
    // Same voice preference the Security screen uses, kept in sync
    // through the shared localStorage key.
    const KEY = "mti6_star_style_v1";
    const select = el("select", { class: "input", "aria-label": "STAR voice" }, [
      el("option", { value: "Default" }, "Default"),
      el("option", { value: "Warm" }, "Warm"),
      el("option", { value: "Bright" }, "Bright")
    ]);
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
      if (saved.voice) select.value = saved.voice;
    } catch (e) {}
    select.addEventListener("change", () => {
      try {
        const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
        saved.voice = select.value;
        localStorage.setItem(KEY, JSON.stringify(saved));
      } catch (e) {}
      U.toast("STAR voice updated");
    });
    return select;
  }

  function wakeLockField() {
    const W = global.WakeLock;
    if (!W || typeof W.getState !== "function") {
      return el("div", { class: "api-meta" }, "Screen lock is NOT_AVAILABLE — the wake-lock module did not load.");
    }
    const wrap = el("div", { class: "toggle-row" });
    const toggle = el("button", { class: "btn btn-secondary", id: "settings-wake-lock-toggle", type: "button" }, W.isScreenLockOn() ? "On" : "Off");
    const prefEl = el("span", { class: "api-meta", id: "settings-screen-lock-preference" }, screenLockPreferenceText(W.getState()));
    const stateEl = el("span", { class: "api-meta", id: "settings-wake-lock-state" }, wakeLockStateText(W.getState()));
    toggle.addEventListener("click", () => {
      const next = !W.isScreenLockOn();
      W.setScreenLock(next);
      toggle.textContent = next ? "On" : "Off";
      prefEl.textContent = screenLockPreferenceText(W.getState());
      stateEl.textContent = wakeLockStateText(W.getState());
    });
    if (typeof W.onChange === "function") {
      // v113: the toggle follows the SAME central change the text
      // lines follow — a STAR-driven setScreenLock notifies here,
      // so the button must re-render its pressed state live too,
      // not only when it is clicked (which updates it directly).
      // The click handler's optimistic update stays harmless: this
      // re-asserts the same value from the central state.
      W.onChange(function (s) {
        toggle.textContent = s.screenLockOn ? "On" : "Off";
        prefEl.textContent = screenLockPreferenceText(s);
        stateEl.textContent = wakeLockStateText(s);
      });
    }
    wrap.appendChild(toggle);
    wrap.appendChild(prefEl);
    wrap.appendChild(stateEl);
    return wrap;
  }
  S.themeToggle = themeToggle;
  S.currencySelect = currencySelect;
  S.starOverlayField = starOverlayField;
  S.volumeField = volumeField;
  S.soundsToggleField = soundsToggleField;
  S.alertsToggleField = alertsToggleField;
  S.starVoiceField = starVoiceField;
  S.wakeLockField = wakeLockField;
})(window);
