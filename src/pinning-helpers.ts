/* Pinned panels — helpers (split from pinning.ts, Tier A 2026-11-30).
 *
 * pinning-helpers.ts — multi-monitor listing (getScreens), the
 * `?panel=` URL contract (panelUrl), and opening / closing /
 * casting a panel as a separate window (openPanelOnScreen,
 * closeDetachedPanel, castPanelToScreen, stopCast). Types and
 * constants live in pinning-types.ts; the stores in pinning-store.ts.
 */
import {
  DEFAULT_PANEL_HEIGHT,
  DEFAULT_PANEL_WIDTH,
  MULTI_MONITOR_UNSUPPORTED_MESSAGE,
  MONITOR_NOT_DETECTED_MESSAGE,
  type ScreenDetailedLike,
  type ScreenInfo,
  type ScreenListResult,
} from './pinning-types';
import {
  clearCast,
  detachedWindows,
  getPinned,
  loadPinned,
  savePinned,
  setCast,
} from './pinning-store';

/**
 * Label for one detected screen in the picker (refinement #4: the
 * owner may have SEVERAL monitors, so every entry must be
 * distinguishable). Uses whatever the API actually returns: the
 * screen's number in the detected list, its Primary flag, its API
 * label when present, its resolution, and its position in the
 * virtual desktop — e.g. "Screen 2 — 1920×1080 at (1920, 0)" or
 * "Screen 1 — Primary — Internal Display — 1920×1080 at (0, 0)".
 * `index` is the screen's position in the `getScreenDetails()`
 * list (0-based). The picker appends "· This screen" for the
 * screen the app window is currently on.
 */
export function formatScreenLabel(screen: ScreenInfo, index: number): string {
  const parts: string[] = [`Screen ${index + 1}`];
  if (screen.isPrimary) parts.push('Primary');
  if (screen.label && screen.label !== 'Display') parts.push(screen.label);
  parts.push(`${screen.width}×${screen.height} at (${screen.availLeft}, ${screen.availTop})`);
  return parts.join(' — ');
}

function sameScreen(a: ScreenDetailedLike, b: ScreenDetailedLike): boolean {
  return (
    a.availLeft === b.availLeft &&
    a.availTop === b.availTop &&
    a.width === b.width &&
    a.height === b.height
  );
}

/**
 * List the available screens via the Window Management API. The call
 * may prompt the user for permission. Returns the screen list, or
 * null + a reason — never a fabricated list:
 * - 'unsupported': this browser has no `window.getScreenDetails()`.
 * - 'denied': the user (or browser policy) refused the permission.
 * - 'error': the call failed for another reason.
 */
export async function getScreens(): Promise<ScreenListResult> {
  if (typeof window === 'undefined' || typeof window.getScreenDetails !== 'function') {
    return {
      screens: null,
      reason: 'unsupported',
      message: MULTI_MONITOR_UNSUPPORTED_MESSAGE,
    };
  }
  try {
    const details = await window.getScreenDetails();
    const screens: ScreenInfo[] = details.screens.map((s) => ({
      label: s.label || 'Display',
      isPrimary: s.isPrimary,
      availLeft: s.availLeft,
      availTop: s.availTop,
      availWidth: s.availWidth,
      availHeight: s.availHeight,
      width: s.width,
      height: s.height,
      isCurrent: sameScreen(s, details.currentScreen),
    }));
    return { screens, reason: null, message: '' };
  } catch (err) {
    const name = err instanceof DOMException ? err.name : '';
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      return {
        screens: null,
        reason: 'denied',
        message:
          'Multi-monitor placement was not allowed — permission was denied. Drag the window to the other monitor manually.',
      };
    }
    return {
      screens: null,
      reason: 'error',
      message:
        'Could not list screens — drag the window to the other monitor manually.',
    };
  }
}

/**
 * The `?panel=` URL for a panel: the app origin + path with
 * `?panel=<panelId>`. App.tsx renders just that panel for this URL
 * (coordinator wiring). Existing query params are preserved.
 */
export function panelUrl(panelId: string): string {
  const url = new URL(window.location.href);
  url.searchParams.set('panel', panelId);
  return url.toString();
}

/**
 * Open a panel as a separate window, positioned on the chosen screen.
 * `screen` may be null for the manual fallback: a plain window the
 * owner drags to the other monitor himself. The window loads
 * `panelUrl(panelId)` (the `?panel=` contract). The panel's pinned
 * state is NOT changed — a pinned panel opened on another monitor is
 * still the same pinned panel; the store record is only annotated
 * with the screen label + timestamp. Returns the window, or null if
 * the browser blocked / refused to open it.
 *
 * Generic: any panelId works, and the coordinator can pass the Big
 * Screen / presenter panel id the same way.
 */
export function openPanelOnScreen(
  panelId: string,
  screen: ScreenInfo | null,
): Window | null {
  if (typeof window === 'undefined' || !panelId) return null;
  const existing = detachedWindows.get(panelId);
  if (existing && !existing.closed) {
    try {
      existing.focus();
    } catch {
      /* focus is best-effort */
    }
    return existing;
  }
  const url = panelUrl(panelId);
  let features = 'menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes';
  if (screen) {
    const pinned = getPinned(panelId);
    const width = Math.min(
      Math.max(pinned?.width ?? DEFAULT_PANEL_WIDTH, 240),
      screen.availWidth,
    );
    const height = Math.min(
      Math.max(pinned?.height ?? DEFAULT_PANEL_HEIGHT, 240),
      screen.availHeight,
    );
    const left = screen.availLeft + Math.max(0, Math.floor((screen.availWidth - width) / 2));
    const top = screen.availTop + Math.max(0, Math.floor((screen.availHeight - height) / 2));
    features += `,left=${left},top=${top},width=${width},height=${height}`;
  }
  let opened: Window | null = null;
  try {
    opened = window.open(url, `mti6-panel-${panelId}`, features);
  } catch {
    opened = null;
  }
  if (!opened) return null;
  detachedWindows.set(panelId, opened);
  // Annotate (never re-pin / un-pin): the record stays exactly as it was.
  const panels = loadPinned();
  const record = panels.find((p) => p.id === panelId);
  if (record) {
    record.screenLabel = screen ? screen.label : 'Separate window';
    record.detachedAt = new Date().toISOString();
    savePinned(panels);
  }
  return opened;
}

/**
 * Close the separate window opened for a panel, if we still hold it
 * and it is open. Returns true when a window was actually closed.
 * (A window the owner closed by hand, or one from before a reload,
 * is already gone — this returns false and claims nothing.)
 */
export function closeDetachedPanel(panelId: string): boolean {
  const win = detachedWindows.get(panelId);
  detachedWindows.delete(panelId);
  if (!win || win.closed) return false;
  try {
    win.close();
  } catch {
    return false;
  }
  return true;
}

/**
 * CAST a panel to a screen: opens the panel's `?panel=` window on
 * that screen (same mechanism as openPanelOnScreen) AND persists the
 * cast record, so the panel shows CAST TO: <screen label>.
 * `screen` null = manual fallback: opens a plain separate window the
 * owner drags himself, and records NO cast — we cannot know which
 * screen it ended up on. Returns the window, or null if the browser
 * blocked / refused to open it (then nothing is recorded either).
 * Generic: any panelId works; the pin record is untouched.
 */
export function castPanelToScreen(
  panelId: string,
  title: string,
  screen: ScreenInfo | null,
  screenDescription?: string,
): Window | null {
  const opened = openPanelOnScreen(panelId, screen);
  if (!opened) return null;
  if (screen) {
    setCast(panelId, title, screen, screenDescription);
  }
  return opened;
}

/**
 * STOP CAST: closes the panel's separate window (if still open) and
 * clears the persisted cast record, so the panel shows NOT CAST.
 * Does not change the pin record.
 */
export function stopCast(panelId: string): void {
  closeDetachedPanel(panelId);
  clearCast(panelId);
}
