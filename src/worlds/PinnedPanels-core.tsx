/**
 * Pinned panels — renderer + wrapper (v247 part 5, owner refinement
 * 2026-11-25 ~6:20 PM; multi-monitor refinement #2 same day).
 *
 * GENERIC pinning system. Any pop-out panel in the app can be wrapped:
 *
 *   <PinnablePanel panelId="netlify" title="Netlify">
 *     ...panel content...
 *   </PinnablePanel>
 *
 * No panel id is hardcoded here — Netlify is only the first user of
 * the system (the coordinator wires `panelId="netlify"`). The wrapper
 * needs only `panelId` + `title` (+ `children`) from its parent.
 *
 * HOW IT WORKS
 * - Unpinned: the panel renders in place as a normal pop-out (in-flow,
 *   where its parent put it), with a title bar: PIN, OPEN ON MONITOR,
 *   close. Pinning pins it IN PLACE (its current on-screen position
 *   becomes its persisted position).
 * - Pinned + open: the panel renders as a floating window fixed at its
 *   persisted store position. It can be dragged by its title bar
 *   (pointer events, mouse + touch), unpinned (returns to normal
 *   pop-out behaviour), closed (stays pinned; reopen restores it at
 *   its persisted position), or opened on another monitor.
 * - Pinned + closed: the wrapper renders nothing, but the pin stays in
 *   the store. Reopen from <PinnedList/> (or anywhere calling
 *   setPanelOpen(id, true)) restores it at its persisted position.
 * - <PinnedPanels/> is the GLOBAL PINNED LAYER: mount it ONCE at the
 *   app root (the coordinator does this). It renders floating windows
 *   for open pinned panels whose source screen is not currently
 *   mounted (stale last view, labelled as such) and placeholders for
 *   panels with no registered content. It never duplicates a window a
 *   live <PinnablePanel/> is already rendering.
 * - <PinnedList/> is a compact list of pinned panels with
 *   reopen / close / unpin / open-on-monitor actions, for the drawer.
 *
 * DRAG + SCROLL: only the TITLE BAR has `touch-action: none` and
 * captures the pointer, so dragging never fights scrolling — the
 * content area scrolls normally on touch. Dragging clamps so the
 * title bar always stays reachable (see clampPosition in pinning.ts).
 *
 * SMALL PHONE SCREENS: free placement still applies, but the window
 * width is capped at the viewport (max-width: calc(100vw - 16px)) and
 * dragging is clamped to the viewport, so a pinned panel can never be
 * lost off-screen. On a very small phone a pinned panel may cover
 * most of the screen while open — that is the honest trade-off of
 * free placement; closing it (it stays pinned) clears the screen.
 *
 * MULTI-MONITOR: the title bar's OPEN ON MONITOR control opens
 * <ScreenPicker/>, which lists screens from the Window Management API
 * (label + Primary / This screen) and opens the panel on the chosen
 * one via openPanelOnScreen() — the new window loads the `?panel=`
 * URL (see pinning.ts for the contract; App.tsx renders just that
 * panel for a `?panel=` URL). If the API is unsupported or permission
 * is denied, the picker shows an honest note and offers a plain
 * separate window to drag manually — never a fake placement claim.
 * ScreenPicker is exported generically so the coordinator can wire
 * the Big Screen / presenter view to a chosen monitor the same way.
 *
 * CAST (refinement #3): the CAST control opens <CastPicker/> and
 * sends the panel to an ACTIVE screen (e.g. a TV/monitor over HDMI).
 * Cast state is shown ON the panel (CAST TO / LAST CAST / NOT CAST)
 * and persisted in a separate cast map (see pinning.ts).
 *
 * SEVERAL MONITORS (refinement #4): the pickers list ALL detected
 * screens, each labelled "Screen N — [Primary] — [API label] —
 * <width>×<height> at (<availLeft>, <availTop>)" plus "· This screen"
 * for the screen the app window is on — so several HDMI monitors can
 * be told apart and different panels cast to different monitors. If
 * a monitor is not in the list, the picker says so honestly
 * ("Monitor not detected — check display settings / HDMI connection;
 * this is a display-settings matter, not the app") instead of
 * pretending it cast. Desktop-first: desktop Chrome/Edge support the
 * Window Management API for placing windows on chosen screens (with
 * permission); the picker requests it and handles denial honestly.
 */

/* Split note (v270): this module holds the shared foundation — the
 * pin/cast hooks, the content registry, and the shared inline styles.
 * Moved verbatim from PinnedPanels.tsx; no behaviour change. */

import React, { useEffect, useState } from 'react';
import {
  PINNED_PANELS_KEY,
  getCastStatus,
  getScreens,
  loadPinned,
  subscribeCast,
  subscribePinned,
  type CastRecord,
  type PinnedPanel,
  type ScreenInfo,
} from '../pinning';

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------

/** Live snapshot of the pin store (same-tab + cross-tab storage sync). */
export function usePinnedPanels(): PinnedPanel[] {
  const [panels, setPanels] = useState<PinnedPanel[]>(() => loadPinned());
  useEffect(() => {
    const refresh = () => setPanels(loadPinned());
    const unsubscribe = subscribePinned(refresh);
    const onStorage = (e: StorageEvent) => {
      if (e.key === PINNED_PANELS_KEY) refresh();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      unsubscribe();
      window.removeEventListener('storage', onStorage);
    };
  }, []);
  return panels;
}

export type ScreenListState =
  | { status: 'loading' }
  | { status: 'ready'; screens: ScreenInfo[] }
  | { status: 'unavailable'; message: string };

/** Shared screen-list loader for ScreenPicker and CastPicker. */
export function useScreens(): ScreenListState {
  const [state, setState] = useState<ScreenListState>({ status: 'loading' });
  useEffect(() => {
    let cancelled = false;
    getScreens().then((result) => {
      if (cancelled) return;
      if (result.screens) {
        setState({ status: 'ready', screens: result.screens });
      } else {
        setState({ status: 'unavailable', message: result.message });
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return state;
}

/**
 * Live cast status for a panel. Re-reads on cast-map changes, and
 * polls the tracked separate window every 2s — the only way to know
 * whether the owner closed the cast window by hand, so CAST TO never
 * goes stale into a false claim.
 */
export function useCastStatus(panelId: string): {
  status: 'active' | 'stale' | 'none';
  record: CastRecord | undefined;
} {
  const [cast, setCastState] = useState(() => getCastStatus(panelId));
  useEffect(() => {
    const refresh = () => setCastState(getCastStatus(panelId));
    const unsubscribe = subscribeCast(refresh);
    const timer = window.setInterval(refresh, 2000);
    refresh();
    return () => {
      unsubscribe();
      window.clearInterval(timer);
    };
  }, [panelId]);
  return cast;
}

// ---------------------------------------------------------------------------
// Content registry — lets the global layer render panels whose source
// screen is not mounted, from their last-rendered content.
// ---------------------------------------------------------------------------

export interface RegisteredContent {
  title: string;
  node: React.ReactNode;
  /** True while a live <PinnablePanel/> for this id is mounted. */
  live: boolean;
}

export const contentRegistry = new Map<string, RegisteredContent>();
export const registryListeners = new Set<() => void>();

export function notifyRegistry(): void {
  for (const fn of registryListeners) {
    try {
      fn();
    } catch {
      /* a listener must never break the registry */
    }
  }
}

export function registerPinnedContent(
  id: string,
  title: string,
  node: React.ReactNode,
  live: boolean,
): void {
  const prev = contentRegistry.get(id);
  if (prev && prev.node === node && prev.title === title && prev.live === live) return;
  contentRegistry.set(id, { title, node, live });
  notifyRegistry();
}

/** A wrapper unmounted: keep its last content, but mark it stale. */
export function markPinnedContentStale(id: string): void {
  const prev = contentRegistry.get(id);
  if (!prev || !prev.live) return;
  contentRegistry.set(id, { ...prev, live: false });
  notifyRegistry();
}

export function subscribeRegistry(fn: () => void): () => void {
  registryListeners.add(fn);
  return () => {
    registryListeners.delete(fn);
  };
}

/** Re-render when the registry changes; returns a tick, not data. */
export function useRegistryTick(): number {
  const [tick, setTick] = useState(0);
  useEffect(
    () => subscribeRegistry(() => setTick((t) => t + 1)),
    [],
  );
  return tick;
}

// ---------------------------------------------------------------------------
// Shared styles (inline — this file owns no CSS file)
// ---------------------------------------------------------------------------

export const WINDOW_STYLE: React.CSSProperties = {
  position: 'fixed',
  zIndex: 70,
  display: 'flex',
  flexDirection: 'column',
  background: '#0b0f1a',
  border: '1px solid #2a3348',
  borderRadius: 10,
  boxShadow: '0 12px 40px rgba(0,0,0,0.6)',
  color: '#e5e7eb',
  overflow: 'hidden',
};

export const TITLE_BAR_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  flexShrink: 0,
  minHeight: 40,
  padding: '4px 6px 4px 12px',
  background: '#111827',
  borderBottom: '1px solid #2a3348',
  cursor: 'grab',
  touchAction: 'none',
  userSelect: 'none',
};

export const TITLE_TEXT_STYLE: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  fontSize: 13,
  fontWeight: 600,
};

export const ICON_BUTTON_STYLE: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 28,
  height: 28,
  flexShrink: 0,
  borderRadius: 6,
  border: '1px solid transparent',
  background: 'transparent',
  color: '#9ca3af',
  cursor: 'pointer',
};

export const ICON_BUTTON_ACTIVE_STYLE: React.CSSProperties = {
  ...ICON_BUTTON_STYLE,
  background: '#8B5CFF',
  color: '#ffffff',
};

export const CONTENT_STYLE: React.CSSProperties = {
  flex: 1,
  minHeight: 0,
  overflow: 'auto',
  touchAction: 'auto',
};

export const STALE_NOTE_STYLE: React.CSSProperties = {
  flexShrink: 0,
  padding: '6px 12px',
  fontSize: 11,
  color: '#fbbf24',
  background: 'rgba(251,191,36,0.08)',
  borderBottom: '1px solid #2a3348',
};

export const CAST_STRIP_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  flexShrink: 0,
  padding: '5px 12px',
  fontSize: 11,
  borderBottom: '1px solid #2a3348',
  background: 'rgba(139,92,255,0.08)',
};
