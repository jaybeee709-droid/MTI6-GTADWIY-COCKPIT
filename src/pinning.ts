/* Pinned panels — barrel (Tier A split, 2026-11-30).
 *
 * pinning.ts was 25,178 bytes — too large for the other chat's tools
 * (reads truncated, saves never persisted). It is now three files:
 *   pinning-types.ts    types, constants, messages
 *   pinning-store.ts    pin store + cast store + position helpers
 *   pinning-helpers.ts  screens, `?panel=` URLs, separate windows
 * Existing importers keep importing from './pinning' — the public
 * API is EXACTLY unchanged; every original export is re-exported
 * below by name, and nothing new is added. savePinned and
 * detachedWindows are exported from ./pinning-store for cross-module
 * use only and are deliberately NOT re-exported here.
 */
export {
  PINNED_PANELS_KEY,
  MAX_PINNED_PANELS,
  DEFAULT_PANEL_WIDTH,
  DEFAULT_PANEL_HEIGHT,
  MIN_VISIBLE_X,
  MIN_VISIBLE_Y,
  MULTI_MONITOR_UNSUPPORTED_MESSAGE,
  MONITOR_NOT_DETECTED_MESSAGE,
  CAST_PANELS_KEY,
  MAX_CAST_PANELS,
} from './pinning-types';
export type {
  PinnedPanel,
  PinPanelInput,
  ScreenDetailedLike,
  ScreenInfo,
  ScreenListReason,
  ScreenListResult,
  CastScreen,
  CastRecord,
} from './pinning-types';
export {
  subscribePinned,
  loadPinned,
  clampPosition,
  nextDefaultPosition,
  pinPanel,
  unpinPanel,
  movePanel,
  setPanelOpen,
  setPanelTitle,
  isPinned,
  getPinned,
  subscribeCast,
  loadCastMap,
  getCast,
  isCast,
  getCastStatus,
  setCast,
  clearCast,
} from './pinning-store';
export {
  formatScreenLabel,
  getScreens,
  panelUrl,
  openPanelOnScreen,
  closeDetachedPanel,
  castPanelToScreen,
  stopCast,
} from './pinning-helpers';
