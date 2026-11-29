/**
 * Devices panel — Settings > DEVICES (v247 part 6, owner refinement #5,
 * 2026-11-25 ~6:29 PM).
 *
 * ONE place to see and manage every connected screen/monitor/display:
 * what is connected, how it is connected, and which panels are cast
 * or pinned to each screen. The cast/pin controls live here too.
 *
 * WHERE THE LIST COMES FROM
 * - The screen list comes from `getScreens()` in src/pinning.ts — the
 *   browser Window Management API (`window.getScreenDetails()`). That
 *   is the ONLY source: every detected screen is listed, labelled by
 *   `formatScreenLabel()` (number, Primary flag, API label, resolution,
 *   virtual position), plus which screen the app window is currently on
 *   (`isCurrent`). HDMI monitors appear in this list as screens.
 * - The panel does NOT invent a connection type the API does not
 *   report. The API reports label / primary / resolution / virtual
 *   position — it does NOT report HDMI vs DisplayPort vs internal.
 *   That is stated plainly in the panel: a monitor's connection is
 *   whatever the OS reports to the browser. If a monitor is missing
 *   from the list, the panel says so ("not detected — check display
 *   settings / HDMI connection; this is a display-settings matter,
 *   not the app") instead of pretending it is there.
 *
 * CAST / PIN GROUPING
 * - Cast records come from `loadCastMap()` (pinning.ts): each record
 *   carries the screen it was cast to (availLeft/availTop snapshot),
 *   so a cast is matched to a detected screen by virtual position.
 *   A cast whose screen is no longer detected is listed under
 *   "Screen no longer detected", never silently re-assigned.
 * - Pinned panels come from `loadPinned()`: a pinned panel carries
 *   `screenLabel` — the label of the screen it was last opened on,
 *   if any — so it is matched to a detected screen by that label.
 *   A pinned panel with no screen info is listed under "This screen
 *   / not assigned to a monitor".
 * - Cast status is live, not just persisted: `getCastStatus()` says
 *   ACTIVE only while the separate cast window is still open;
 *   otherwise the record shows as LAST CAST (stale — tap Cast to
 *   reopen). The panel re-reads cast status every 2s, so a window
 *   the owner closed by hand stops claiming to be cast.
 *
 * CONTROLS — reused, not rebuilt: <PinnedList/> (reopen / close /
 * unpin per pinned panel, with its own Monitor / Cast pickers) and
 * <CastPicker/> / <ScreenPicker/> (cast / open-on-monitor for a
 * chosen pinned panel) from src/worlds/PinnedPanels.tsx.
 *
 * HONEST STATES
 * - API unsupported → the note + manual-drag fallback (never a fake
 *   cast); the pinned list and any saved cast records are still
 *   shown, labelled as last-known.
 * - Permission denied → the note; same fallback, same honesty.
 * - One screen only → "Single-screen setup" — not an error.
 * - No pinned panels / no casts → says so; nothing is invented.
 */
import React from 'react';
import { useDevicesPanelState } from './DevicesPanelState';
import { DevicesScreens } from './DevicesPanelScreens';
import { DevicesCastControls } from './DevicesPanelCastControls';
import { DevicesLocalHands } from './DevicesPanelLocalHands';

export function DevicesPanel(): React.ReactNode {
  const s = useDevicesPanelState();
  return (
    <div style={{ fontSize: 12, color: '#e5e7eb' }}>
      <DevicesScreens s={s} />
      <DevicesCastControls s={s} />
      <DevicesLocalHands s={s} />
    </div>
  );
}
