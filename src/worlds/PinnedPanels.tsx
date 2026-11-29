/* Pinned panels — barrel (v270 split).
 *
 * PinnedPanels.tsx was 37,154 bytes — too large for the other chat's
 * tools (reads truncated, saves never persisted). It is now modules:
 *   PinnedPanels-core.tsx    hooks + content registry + shared styles
 *                            (also carries the full system doc comment)
 *   PinnedPanels-window.tsx  PinnedWindow + CastStatusStrip
 *   PinnedPanels-pickers.tsx ScreenPicker + CastPicker
 *   PinnedPanels-panels.tsx  PinnablePanel + PinnedPanels + PinnedList
 * Existing importers keep importing from './PinnedPanels' — the public
 * API is unchanged.
 */
export { CastPicker, ScreenPicker } from './PinnedPanels-pickers';
export { PinnablePanel, PinnedList, PinnedPanels } from './PinnedPanels-panels';
export { getPinned, isPinned } from '../pinning';
export type { PinnedPanel, ScreenInfo } from '../pinning';
