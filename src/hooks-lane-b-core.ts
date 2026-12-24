/* MTI6 Hooks Lane B — shared core (2026-12-23).
 * Builds the hooks the Lane A audit (function-hooks-audit.ts)
 * labelled MISSING: wireless.bluetooth-nfc-usb,
 * wireless.online-state (NetworkInformation half),
 * auth.passkey-webauthn, storage.opfs-secure-enclave (OPFS half).
 *
 * Truth discipline:
 *  - Capability present is NOT connected. Device hooks report
 *    NOT_CONNECTED until a real session exists — and this lane
 *    deliberately never opens one (no GATT connect, no USB/Serial
 *    open, no NFC write, no WebAuthn ceremony).
 *  - LOCAL / LOCAL_ONLY = on-device mechanism, no remote leg.
 *  - NO auto permission: importing or detecting calls no
 *    requestDevice/requestPort/scan/create/get/persist. Choosers
 *    run only behind an explicit owner-tap token { ownerTap: true }
 *    passed by a real tap handler in the UI.
 *  - Execution DISABLED everywhere. canExecuteTransaction() false.
 *  - No credentials, device serials, or persistent device ids are
 *    returned. OPFS is NOT a secure enclave: no secrets there.
 * Erasable TS only (Node type-stripping imports it in tests). */

export const HOOKS_LANE_B_EXECUTION = 'DISABLED' as const;
export const HOOKS_LANE_B_DATE = '2026-12-23';

/** Execution stays disabled by design; this lane changes nothing. */
export function canExecuteTransaction(): false { return false; }

/** Proof-of-tap token: only a real owner tap handler may mint one. */
export interface OwnerTap { ownerTap: true }

export function hasOwnerTap(v: unknown): v is OwnerTap {
  return typeof v === 'object' && v !== null
    && (v as { ownerTap?: unknown }).ownerTap === true;
}

export type HookConnection = 'NOT_CONNECTED' | 'LOCAL_ONLY';

export type HookState =
  | 'NOT_CONNECTED'          // capability may exist; nothing connected
  | 'LOCAL'                  // on-device read/write done, no remote leg
  | 'UNSUPPORTED'            // API absent in this browser/device
  | 'OWNER_TAP_REQUIRED'     // refused: no tap token, API not called
  | 'PERMISSION_DENIED'      // owner/browser refused the chooser
  | 'NO_SELECTION'           // chooser closed with nothing picked
  | 'SELECTED_NOT_CONNECTED' // owner picked a device; never opened
  | 'SCANNING_LOCAL'         // NFC scan running on-device
  | 'SERVER_NOT_CONFIGURED'  // passkey seam: no RP/challenge server
  | 'NOT_FOUND'
  | 'REJECTED'               // local guard refused (path/size/secret)
  | 'ERROR';

export interface Capability {
  id: string;
  auditId: string;           // row in function-hooks-audit.ts
  present: boolean;          // API surface exists in this browser
  state: HookState;
  connection: HookConnection;
  permission: 'NOT_REQUESTED';
  execution: 'DISABLED';
  note: string;
}

export interface HookResult {
  state: HookState;
  connection: HookConnection;
  execution: 'DISABLED';
  note: string;
  errorName: string | null;
}

export function result(
  state: HookState, connection: HookConnection, note: string,
  errorName: string | null = null,
): HookResult {
  return { state, connection, execution: 'DISABLED', note, errorName };
}

export function errName(e: unknown): string {
  if (e instanceof Error && e.name) return e.name;
  if (typeof e === 'object' && e !== null
    && typeof (e as { name?: unknown }).name === 'string') {
    return (e as { name: string }).name;
  }
  return 'UnknownError';
}

/** Map a chooser/ceremony rejection to an honest state. */
export function chooserErrorState(e: unknown): HookState {
  const n = errName(e);
  if (n === 'NotAllowedError' || n === 'SecurityError') return 'PERMISSION_DENIED';
  if (n === 'NotFoundError') return 'NO_SELECTION';
  return 'ERROR';
}

export const OWNER_TAP_NOTE =
  'Refused: owner tap required; the browser API was not called.';

/** Default navigator, or null outside a browser (tests inject fakes). */
export function defaultNavigator<T>(): T | null {
  const nav = (globalThis as { navigator?: unknown }).navigator;
  return nav && typeof nav === 'object' ? (nav as T) : null;
}
