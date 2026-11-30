/* Local Hands — barrel (Tier A split, 2026-11-30).
 *
 * local-hands.ts was 25,850 bytes — too large for the other chat's tools
 * (reads truncated, saves never persisted). It is now two files:
 *   local-hands-types.ts    types, storage keys, storage helpers
 *   local-hands-actions.ts  devices / scope / command lifecycle
 * Existing importers keep importing from './local-hands' — the public
 * API is EXACTLY unchanged; every original export is re-exported
 * below by name, and nothing new is added. The storage helpers
 * (stamp, uid, readJson, writeJson, notifyChanged, MAX_COMMANDS)
 * are exported from ./local-hands-types for cross-module use only
 * and are deliberately NOT re-exported here.
 */
export {
  LOCAL_HANDS_KINDS,
  LOCAL_HANDS_DEVICE_STATE_LABELS,
  LOCAL_HANDS_DEVICES_KEY,
  LOCAL_HANDS_SCOPE_KEY,
  LOCAL_HANDS_COMMANDS_KEY,
  LOCAL_HANDS_CHANGED_EVENT,
} from './local-hands-types';
export type {
  LocalHandsCommandKind,
  LocalHandsApprovalState,
  LocalHandsRefusalReason,
  LocalHandsDeviceState,
  LocalHandsPlatform,
  LocalHandsDevice,
  LocalHandsScopeKind,
  LocalHandsScopeEntry,
  LocalHandsCommand,
} from './local-hands-types';
export {
  loadHandsDevices,
  guessThisDevicePlatform,
  thisDeviceLabel,
  registerHandsDevice,
  removeHandsDevice,
  markCompanionState,
  markDeviceUnreachable,
  loadHandsScope,
  addScopeEntry,
  removeScopeEntry,
  isInScope,
  loadHandsCommands,
  issueHandsCommand,
  approveHandsCommand,
  refuseHandsCommand,
  executeApprovedHandsCommand,
  recordCompanionReport,
  handsSummary,
  localHandsSummaryText,
} from './local-hands-actions';
export type {
  HandsCommandRequest,
  HandsIssueResult,
  HandsExecuteResult,
} from './local-hands-types';
