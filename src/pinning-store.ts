/* Pinned panels — store (split from pinning.ts, Tier A 2026-11-30).
 *
 * pinning-store.ts — the pin store (subscribe/load/mutations) and
 * the cast store (subscribe/load/set/clear + getCastStatus), plus
 * the pure position helpers clampPosition / nextDefaultPosition
 * (they run at load/sanitize time, so they live with the store
 * rather than with the window helpers — this keeps the store from
 * importing pinning-helpers.ts, which itself imports the store).
 * savePinned and detachedWindows are exported here for
 * pinning-helpers.ts only and are deliberately NOT re-exported
 * by the barrel. Types and constants live in pinning-types.ts.
 */
import {
  CAST_PANELS_KEY,
  DEFAULT_PANEL_HEIGHT,
  DEFAULT_PANEL_WIDTH,
  MAX_CAST_PANELS,
  MAX_PINNED_PANELS,
  MIN_VISIBLE_X,
  MIN_VISIBLE_Y,
  PINNED_PANELS_KEY,
  type CastRecord,
  type CastScreen,
  type PinnedPanel,
  type PinPanelInput,
  type ScreenInfo,
} from './pinning-types';

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

type PinnedListener = () => void;
const listeners = new Set<PinnedListener>();

function notify(): void {
  for (const fn of listeners) {
    try {
      fn();
    } catch {
      /* a listener must never break the store */
    }
  }
}

/** Subscribe to pin-store changes. Returns an unsubscribe function. */
export function subscribePinned(fn: PinnedListener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function isRecord(value: unknown): value is PinnedPanel {
  if (!value || typeof value !== 'object') return false;
  const rec = value as Record<string, unknown>;
  return (
    typeof rec.id === 'string' &&
    rec.id.length > 0 &&
    typeof rec.title === 'string' &&
    typeof rec.x === 'number' &&
    Number.isFinite(rec.x) &&
    typeof rec.y === 'number' &&
    Number.isFinite(rec.y) &&
    typeof rec.open === 'boolean'
  );
}

function sanitize(rec: PinnedPanel): PinnedPanel {
  const clean: PinnedPanel = {
    id: rec.id,
    title: rec.title,
    x: rec.x,
    y: rec.y,
    open: rec.open,
  };
  if (typeof rec.width === 'number' && Number.isFinite(rec.width) && rec.width > 0) {
    clean.width = rec.width;
  }
  if (typeof rec.height === 'number' && Number.isFinite(rec.height) && rec.height > 0) {
    clean.height = rec.height;
  }
  if (typeof rec.screenLabel === 'string' && rec.screenLabel.length > 0) {
    clean.screenLabel = rec.screenLabel;
  }
  if (typeof rec.detachedAt === 'string' && rec.detachedAt.length > 0) {
    clean.detachedAt = rec.detachedAt;
  }
  const pos = clampPosition(clean.x, clean.y, clean.width, clean.height);
  clean.x = pos.x;
  clean.y = pos.y;
  return clean;
}

export function loadPinned(): PinnedPanel[] {
  try {
    const raw = localStorage.getItem(PINNED_PANELS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: PinnedPanel[] = [];
    for (const item of parsed) {
      if (!isRecord(item)) continue;
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      out.push(sanitize(item));
    }
    return out.slice(0, MAX_PINNED_PANELS);
  } catch {
    return [];
  }
}

export function savePinned(panels: PinnedPanel[]): void {
  try {
    localStorage.setItem(PINNED_PANELS_KEY, JSON.stringify(panels));
  } catch {
    /* storage full / unavailable — pin state stays in memory only */
  }
  notify();
}

// ---------------------------------------------------------------------------
// Clamping + default placement
// ---------------------------------------------------------------------------

export function clampPosition(
  x: number,
  y: number,
  width?: number,
  height?: number,
): { x: number; y: number } {
  if (typeof window === 'undefined') return { x, y };
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = Math.min(width ?? DEFAULT_PANEL_WIDTH, vw);
  void height;
  const minX = -(w - MIN_VISIBLE_X);
  const maxX = vw - MIN_VISIBLE_X;
  const minY = 0;
  const maxY = Math.max(0, vh - MIN_VISIBLE_Y);
  return {
    x: Math.min(Math.max(x, minX), maxX),
    y: Math.min(Math.max(y, minY), maxY),
  };
}

/**
 * Cascaded default position for a newly pinned panel, so several pins
 * do not stack exactly on top of each other. `index` is the current
 * pinned count.
 */
export function nextDefaultPosition(index: number): { x: number; y: number } {
  const step = 40;
  const baseX = 80 + (index % 8) * step;
  const baseY = 72 + (index % 8) * step;
  return clampPosition(baseX, baseY);
}

// ---------------------------------------------------------------------------
// Mutations — every change persists immediately.
// ---------------------------------------------------------------------------

/**
 * Pin a panel (or re-pin an existing one: title refreshes, position is
 * kept, and it reopens). New panels open at the given position or a
 * cascaded default. At the 50-panel cap the OLDEST pinned panel is
 * evicted to make room — pinning never silently fails.
 */
export function pinPanel(input: PinPanelInput): PinnedPanel[] {
  if (!input.id || typeof input.id !== 'string') return loadPinned();
  const panels = loadPinned();
  const existing = panels.find((p) => p.id === input.id);
  if (existing) {
    existing.title = input.title;
    existing.open = true;
    if (typeof input.width === 'number') existing.width = input.width;
    if (typeof input.height === 'number') existing.height = input.height;
    savePinned(panels);
    return panels;
  }
  const pos =
    typeof input.x === 'number' && typeof input.y === 'number'
      ? clampPosition(input.x, input.y, input.width, input.height)
      : nextDefaultPosition(panels.length);
  const record: PinnedPanel = {
    id: input.id,
    title: input.title,
    x: pos.x,
    y: pos.y,
    open: true,
  };
  if (typeof input.width === 'number') record.width = input.width;
  if (typeof input.height === 'number') record.height = input.height;
  const next = [...panels, record];
  while (next.length > MAX_PINNED_PANELS) next.shift();
  savePinned(next);
  return next;
}

export function unpinPanel(id: string): PinnedPanel[] {
  const next = loadPinned().filter((p) => p.id !== id);
  savePinned(next);
  return next;
}

export function movePanel(id: string, x: number, y: number): PinnedPanel[] {
  const panels = loadPinned();
  const panel = panels.find((p) => p.id === id);
  if (!panel) return panels;
  const pos = clampPosition(x, y, panel.width, panel.height);
  panel.x = pos.x;
  panel.y = pos.y;
  savePinned(panels);
  return panels;
}

export function setPanelOpen(id: string, open: boolean): PinnedPanel[] {
  const panels = loadPinned();
  const panel = panels.find((p) => p.id === id);
  if (!panel) return panels;
  panel.open = open;
  savePinned(panels);
  return panels;
}

/** Rename a pinned panel (title refresh when the source screen retitles). */
export function setPanelTitle(id: string, title: string): PinnedPanel[] {
  const panels = loadPinned();
  const panel = panels.find((p) => p.id === id);
  if (!panel) return panels;
  panel.title = title;
  savePinned(panels);
  return panels;
}

export function isPinned(id: string): boolean {
  return loadPinned().some((p) => p.id === id);
}

export function getPinned(id: string): PinnedPanel | undefined {
  return loadPinned().find((p) => p.id === id);
}

// ---------------------------------------------------------------------------
// CAST — which screen a panel is currently cast to (refinement #3)
// ---------------------------------------------------------------------------

/**
 * CAST (owner refinement #3, 2026-11-25): each panel gets a CAST
 * button that sends its content to an ACTIVE screen — an external
 * display, e.g. a TV or monitor connected via HDMI (the OS sees it
 * as a second monitor). Same mechanism as multi-monitor open: the new
 * window loads the `?panel=` URL, positioned on the chosen screen
 * via `window.open()` with that screen's availLeft/availTop/
 * availWidth/availHeight.
 *
 * Cast state is persisted SEPARATELY from the pin record, in
 * localStorage key `mti6_cast_panels_v1`, so ANY panel can be cast —
 * pinned or not — and the cast target survives a reload. The pin
 * record is never changed by casting.
 *
 * Honesty: a cast is only "active" while the separate window we
 * opened is still open (tracked in-memory). After a reload the
 * window handle is gone, so a persisted cast shows as LAST CAST
 * (stale — tap Cast to reopen), never as an active cast. If the
 * Window Management API is unsupported or permission is denied, the
 * manual fallback opens a plain window and records NO cast — we
 * cannot know which screen it ended up on, so we never claim it.
 */

type CastListener = () => void;
const castListeners = new Set<CastListener>();

function notifyCast(): void {
  for (const fn of castListeners) {
    try {
      fn();
    } catch {
      /* a listener must never break the store */
    }
  }
}

/** Subscribe to cast-map changes. Returns an unsubscribe function. */
export function subscribeCast(fn: CastListener): () => void {
  castListeners.add(fn);
  return () => {
    castListeners.delete(fn);
  };
}

function isCastRecord(value: unknown): value is CastRecord {
  if (!value || typeof value !== 'object') return false;
  const rec = value as Record<string, unknown>;
  const screen = rec.screen as Record<string, unknown> | undefined;
  return (
    typeof rec.panelId === 'string' &&
    rec.panelId.length > 0 &&
    typeof rec.title === 'string' &&
    !!screen &&
    typeof screen === 'object' &&
    typeof screen.label === 'string' &&
    typeof screen.isPrimary === 'boolean' &&
    typeof screen.availLeft === 'number' &&
    Number.isFinite(screen.availLeft) &&
    typeof screen.availTop === 'number' &&
    Number.isFinite(screen.availTop) &&
    typeof screen.availWidth === 'number' &&
    Number.isFinite(screen.availWidth) &&
    typeof screen.availHeight === 'number' &&
    Number.isFinite(screen.availHeight) &&
    typeof rec.castAt === 'string'
  );
}

export function loadCastMap(): CastRecord[] {
  try {
    const raw = localStorage.getItem(CAST_PANELS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: CastRecord[] = [];
    for (const item of parsed) {
      if (!isCastRecord(item)) continue;
      if (seen.has(item.panelId)) continue;
      seen.add(item.panelId);
      out.push(item);
    }
    return out.slice(0, MAX_CAST_PANELS);
  } catch {
    return [];
  }
}

function saveCastMap(records: CastRecord[]): void {
  try {
    localStorage.setItem(CAST_PANELS_KEY, JSON.stringify(records));
  } catch {
    /* storage full / unavailable — cast state stays in memory only */
  }
  notifyCast();
}

/** The persisted cast record for a panel, if one exists. */
export function getCast(panelId: string): CastRecord | undefined {
  return loadCastMap().find((r) => r.panelId === panelId);
}

/** True when a cast record exists for the panel (active or stale). */
export function isCast(panelId: string): boolean {
  return getCast(panelId) !== undefined;
}

/**
 * Cast status for a panel:
 * - active: a cast record exists AND the separate window we opened
 *   is still open (tracked in-memory).
 * - stale: a record exists but the window is gone / untracked (e.g.
 *   after a reload, or the owner closed the window by hand). The
 *   record is kept so the owner can re-cast to the same screen with
 *   one tap — it is shown as LAST CAST, never as an active cast.
 * - none: never cast (or cast cleared).
 */
export function getCastStatus(panelId: string): {
  status: 'active' | 'stale' | 'none';
  record: CastRecord | undefined;
} {
  const record = getCast(panelId);
  if (!record) return { status: 'none', record: undefined };
  const win = detachedWindows.get(panelId);
  const active = !!win && !win.closed;
  return { status: active ? 'active' : 'stale', record };
}

export function setCast(
  panelId: string,
  title: string,
  screen: ScreenInfo,
  description?: string,
): CastRecord[] {
  if (!panelId) return loadCastMap();
  const records = loadCastMap();
  const record: CastRecord = {
    panelId,
    title,
    screen: {
      label: screen.label,
      isPrimary: screen.isPrimary,
      availLeft: screen.availLeft,
      availTop: screen.availTop,
      availWidth: screen.availWidth,
      availHeight: screen.availHeight,
      description,
    },
    castAt: new Date().toISOString(),
  };
  const existing = records.findIndex((r) => r.panelId === panelId);
  if (existing >= 0) {
    records[existing] = record;
  } else {
    records.push(record);
    while (records.length > MAX_CAST_PANELS) records.shift();
  }
  saveCastMap(records);
  return records;
}

export function clearCast(panelId: string): CastRecord[] {
  const next = loadCastMap().filter((r) => r.panelId !== panelId);
  saveCastMap(next);
  return next;
}

/** Opened separate-windows, keyed by panel id, so we focus instead of duplicating. */
export const detachedWindows = new Map<string, Window>();

