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
import { applyEyeComfort, loadEyeComfort, startEyeComfortClock } from './eye-comfort';
import { applyWaterDisplay, loadWaterDisplay } from './water-display';

// Apply the saved Visual Universe before first paint, so the
// cockpit opens in Daniel's theme instead of flashing the default.
const safeInit = (fn: () => void) => { try { fn(); } catch (e) { console.error('MTI6 init step failed', e); } };
safeInit(() => applyAppearance(loadAppearance()));
// Design Settings overrides (owner colours, screens to bots) on top.
safeInit(() => applyDesign(loadDesign()));
// If the Appearance Studio repaints the theme, owner design colours win again.
window.addEventListener('mti6:appearance', () => safeInit(() => applyDesign(loadDesign())));
// A11y modes before first paint too (owner lock included).
safeInit(() => applyA11yPrefs(loadA11yPrefs()));
// Eye Comfort on top, pre-paint; clock re-checks the auto tint.
safeInit(() => { applyEyeComfort(loadEyeComfort()); startEyeComfortClock(); applyWaterDisplay(loadWaterDisplay()); });
// Wave6: every modal dialog traps Tab (see dialog-focus.ts).
safeInit(() => installDialogFocusTrap());

// Screen Lock (display sleep only, not the owner lock): default
// OFF asks the browser to keep the screen awake; ON releases the
// wake lock. Preference != actual state — Settings > Devices
// shows both. Init here so the default applies app-wide, not
// only after visiting Settings.
safeInit(() => screenLock.init());

// Root boundary: a render/mount crash must never be a blank
// screen (the Dec 20 circular-chunk crash hid as smoke timeouts).
// Honest fallback, one big tap to reload; A11yBar sits outside so
// accessibility controls survive an App crash.
class RootErrorBoundary extends React.Component<{ children: React.ReactNode; compact?: boolean }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.error('MTI6 root render failed', error); }
  render() {
    if (!this.state.failed) return this.props.children;
    if (this.props.compact) return null; // A11yBar crash must not blank the cockpit
    return (
      <main role="alert" style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 24, background: '#050505', color: '#e6edf7', textAlign: 'center' }}>
        <div>
          <h1 style={{ fontSize: 28, margin: '0 0 12px' }}>MTI6 hit a display error</h1>
          <p style={{ fontSize: 18, lineHeight: 1.5, margin: '0 0 20px' }}>Your saved data on this device was not changed. Tap reload to restart the cockpit.</p>
          <button type="button" onClick={() => window.location.reload()}
            style={{ minHeight: 64, minWidth: 220, fontSize: 20, fontWeight: 700, borderRadius: 16, border: '2px solid #00B7FF', background: '#101010', color: '#e6edf7', display: 'block', margin: '0 auto 14px' }}>
            Reload MTI6
          </button>
          <button type="button" onClick={() => {
            // Stale service-worker copy recovery; saved device
            // data (localStorage/IndexedDB) is never touched.
            const done = () => window.location.reload();
            const jobs: Promise<unknown>[] = [];
            try {
              if ('serviceWorker' in navigator) jobs.push(navigator.serviceWorker.getRegistrations().then((rs) => Promise.all(rs.map((r) => r.unregister()))));
              if (window.caches) jobs.push(caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k)))));
            } catch { /* reload anyway */ }
            Promise.all(jobs).then(done, done);
            window.setTimeout(done, 4000);
          }}
            style={{ minHeight: 64, minWidth: 220, fontSize: 20, fontWeight: 700, borderRadius: 16, border: '2px solid #00B7FF', background: '#101010', color: '#e6edf7', display: 'block', margin: '0 auto' }}>
            Clear old copy &amp; reload
          </button>
        </div>
      </main>
    );
  }
}

// Watchdog cancels only after React actually mounts (owner Jan 1
// 2027): cancelling when this module merely evaluates left a hung
// or blank first render with no recovery. Mount proof below also
// resets the one-shot chunk-reload guard for the next deploy.

// Stale-shell chunk failure (owner white screen Dec 25 2026): a
// lazy chunk hash from an old deploy 404s after an update. Reload
// once to pick up the fresh shell; sessionStorage guard stops loops.
// New deploy took over this tab (autoUpdate SW claimed it): the
// running page is the old build and its lazy chunk hashes may
// already 404. Reload once into the fresh shell. First install
// (no prior controller) never reloads.
try {
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    let swReloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (swReloaded) return;
      swReloaded = true;
      window.location.reload();
    });
  }
} catch { /* preloadError + watchdog still guard */ }

window.addEventListener('vite:preloadError', (event) => {
  try {
    if (sessionStorage.getItem('mti6_chunk_reload') === '1') return;
    sessionStorage.setItem('mti6_chunk_reload', '1');
    event.preventDefault();
    window.location.reload();
  } catch { /* boundary fallback still shows */ }
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
    <RootErrorBoundary compact>
      <A11yBar />
    </RootErrorBoundary>
  </React.StrictMode>
);

try {
  requestAnimationFrame(() => setTimeout(() => {
    const root = document.getElementById('root');
    if (root && !document.getElementById('mti6-boot') && root.childElementCount > 0) {
      const w = window as unknown as { __mti6BootWatchdog?: number };
      if (w.__mti6BootWatchdog) window.clearTimeout(w.__mti6BootWatchdog);
      try { sessionStorage.removeItem('mti6_chunk_reload'); } catch { /* guard resets next session */ }
    }
  }, 0));
} catch { /* watchdog stays armed as recovery */ }
