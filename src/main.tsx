import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import './appearance.css';
import { applyAppearance, loadAppearance } from './appearance';
import { installDialogFocusTrap } from './dialog-focus';
import { screenLock } from './screen-lock';
import A11yBar from './A11yBar';
import { applyA11yPrefs, loadA11yPrefs } from './a11y-depth';
import { applyDesign, loadDesign } from './design-settings';

// Apply the saved Visual Universe before first paint, so the
// cockpit opens in Daniel's theme instead of flashing the default.
applyAppearance(loadAppearance());
// Design Settings overrides (owner colours, screens to bots) on top.
applyDesign(loadDesign());
// If the Appearance Studio repaints the theme, owner design colours win again.
window.addEventListener('mti6:appearance', () => applyDesign(loadDesign()));
// A11y modes before first paint too (owner lock included).
applyA11yPrefs(loadA11yPrefs());
// Wave6: every modal dialog traps Tab (see dialog-focus.ts).
installDialogFocusTrap();

// Screen Lock (display sleep only, not the owner lock): default
// OFF asks the browser to keep the screen awake; ON releases the
// wake lock. Preference != actual state — Settings > Devices
// shows both. Init here so the default applies app-wide, not
// only after visiting Settings.
screenLock.init();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
    <A11yBar />
  </React.StrictMode>
);
