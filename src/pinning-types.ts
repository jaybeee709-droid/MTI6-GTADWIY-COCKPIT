/**
 * Pinned panels — the GENERAL pinning system (v247 part 5, owner
 * refinement 2026-11-25 ~6:20 PM).
 *
 * Pinning is NOT Netlify-only. EVERY screen/panel that pops out in the
 * app can be pinned, and pinned ANYWHERE on the screen — free placement:
 * the owner drags a pinned panel where he wants it. The Netlify screen
 * is the FIRST pinned screen, not the only one. No panel id is
 * hardcoded here (and none may be added here): callers pin with any
 * stable string id, e.g. the coordinator wires `panelId="netlify"`.
 *
 * Storage: localStorage key `mti6_pinned_panels_v1`, cap 50 records.
 * Nothing is pinned by default — the owner pins explicitly.
 * Positions are viewport px, clamped so a panel can never be dragged
 * fully off-screen (at least its title bar stays reachable).
 *
 * MULTI-MONITOR (owner refinement #2, 2026-11-25): a pinned/pop-out
 * panel can also be opened as a SEPARATE WINDOW on a chosen monitor,
 * via the browser Window Management API (`window.getScreenDetails()`).
 *
 * `?panel=` URL CONTRACT (the coordinator wires App.tsx to honour it):
 * opening `<app-origin><app-path>?panel=<panelId>` renders JUST that
 * panel alone — e.g. `?panel=netlify` renders the Netlify panel alone,
 * with no globe, drawer, or other screens. The panel id in the URL is
 * the same stable `panelId` used by `PinnablePanel` / the pin store.
 * `openPanelOnScreen()` builds exactly this URL and opens it in a new
 * window positioned on the chosen screen. A panel opened this way
 * keeps its pinned state: it is still the same pinned panel, reopened
 * at its placed position; the store record is only annotated with
 * `screenLabel` / `detachedAt` (which screen it was last opened on).
 *
 * SPLIT (Tier A, 2026-11-30): this file now holds the types,
 * constants, and messages. The pin/cast stores live in
 * pinning-store.ts; the multi-monitor / separate-window helpers
 * in pinning-helpers.ts.
 *
 * Honesty rules: if the Window Management API is unsupported, or the
 * user denies the permission, we NEVER claim the panel was placed on
 * a monitor. `getScreens()` returns null + a reason, the UI shows the
 * honest note, and the fallback is a plain separate window the owner
 * drags to the other monitor manually.
 */

export const PINNED_PANELS_KEY = 'mti6_pinned_panels_v1';
export const MAX_PINNED_PANELS = 50;

/** Default floating-window size (px) for a newly pinned panel. */
export const DEFAULT_PANEL_WIDTH = 360;
export const DEFAULT_PANEL_HEIGHT = 420;

/** Minimum px of a panel that must stay visible, so it stays grabbable. */
export const MIN_VISIBLE_X = 80;
export const MIN_VISIBLE_Y = 40;

export interface PinnedPanel {
  /** Stable string id, e.g. 'netlify'. Chosen by the caller. */
  id: string;
  /** Display title shown in the title bar / pinned list. */
  title: string;
  /** Viewport px, clamped (see clampPosition). */
  x: number;
  y: number;
  width?: number;
  height?: number;
  /** False = closed but still pinned; reopen restores the position. */
  open: boolean;
  /** Label of the screen this panel was last opened on, if any. */
  screenLabel?: string;
  /** ISO timestamp of the last separate-window open, if any. */
  detachedAt?: string;
}

/** Input for pinning a panel. Position is optional (cascaded default). */
export interface PinPanelInput {
  id: string;
  title: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}

// ---------------------------------------------------------------------------
// Multi-monitor — Window Management API + `?panel=` separate windows
// ---------------------------------------------------------------------------

/**
 * Minimal typing for the Window Management API
 * (`window.getScreenDetails()`), which is not in this project's DOM lib.
 * Only the fields MTI6 uses are typed.
 */
export interface ScreenDetailedLike {
  label: string;
  isPrimary: boolean;
  availLeft: number;
  availTop: number;
  availWidth: number;
  availHeight: number;
  width: number;
  height: number;
}

interface ScreenDetailsLike {
  screens: ScreenDetailedLike[];
  currentScreen: ScreenDetailedLike;
}

declare global {
  interface Window {
    getScreenDetails?: () => Promise<ScreenDetailsLike>;
  }
}

/** One display, as shown in the screen picker. */
export interface ScreenInfo extends ScreenDetailedLike {
  /** True for the screen this window is currently on. */
  isCurrent: boolean;
}

export type ScreenListReason = 'unsupported' | 'denied' | 'error';

export interface ScreenListResult {
  /** Null when the list could not be obtained — see `reason`. */
  screens: ScreenInfo[] | null;
  reason: ScreenListReason | null;
  /** Human-readable explanation, safe to show in the UI. */
  message: string;
}

export const MULTI_MONITOR_UNSUPPORTED_MESSAGE =
  'Multi-monitor placement is not supported in this browser — drag the window to the other monitor manually.';

export const MONITOR_NOT_DETECTED_MESSAGE =
  'Monitor not detected — check display settings / HDMI connection; this is a display-settings matter, not the app.';
export const CAST_PANELS_KEY = 'mti6_cast_panels_v1';
export const MAX_CAST_PANELS = 50;

/** Persisted snapshot of the screen a panel is cast to. */
export interface CastScreen {
  label: string;
  isPrimary: boolean;
  availLeft: number;
  availTop: number;
  availWidth: number;
  availHeight: number;
  /**
   * Human-readable description as shown in the picker at cast time,
   * e.g. "Screen 2 — 1920×1080 at (1920, 0)". The screen list order
   * can change between sessions, so the description is snapshotted
   * here rather than recomputed.
   */
  description?: string;
}

export interface CastRecord {
  panelId: string;
  title: string;
  screen: CastScreen;
  /** ISO timestamp of when the cast was made. */
  castAt: string;
}
