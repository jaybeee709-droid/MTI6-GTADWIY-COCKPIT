import type { CastRecord, PinnedPanel, ScreenInfo, ScreenListReason } from '../pinning';

// ---------------------------------------------------------------------------
// Matching — cast records and pinned panels to detected screens
// ---------------------------------------------------------------------------

/** A cast record matches a detected screen by virtual position. */
export function castScreenMatches(cast: CastRecord, screen: ScreenInfo): boolean {
  return (
    cast.screen.availLeft === screen.availLeft &&
    cast.screen.availTop === screen.availTop
  );
}

/**
 * A pinned panel matches a detected screen by its stored screenLabel
 * (the label of the screen it was last opened on). The API label is
 * often the generic "Display" for several monitors, so a match by
 * label alone is a best-effort grouping — the panel says "last opened
 * on" rather than claiming the panel is on that screen now. A panel
 * opened only as a plain separate window carries screenLabel
 * "Separate window" and is never matched to a monitor.
 */
export function pinnedScreenMatches(panel: PinnedPanel, screen: ScreenInfo): boolean {
  if (!panel.screenLabel) return false;
  if (panel.screenLabel === 'Separate window') return false;
  return panel.screenLabel === screen.label;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export type ScreenListState =
  | { status: 'loading' }
  | { status: 'ready'; screens: ScreenInfo[] }
  | { status: 'unavailable'; reason: ScreenListReason; message: string };
