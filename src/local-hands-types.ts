/**
 * Local Hands — the command channel between STAR (the web brain)
 * and the on-device local agent (v248 part 2, 2026-11-25).
 *
 * ARCHITECTURE — WEB BRAIN + LOCAL HANDS:
 * - The web brain (STAR, cloud models via the gateway) thinks,
 *   plans, and issues commands. It cannot touch anything outside
 *   the browser sandbox — a web page cannot tap a phone screen,
 *   type into another app, or change a device setting.
 * - The LOCAL HANDS are a small companion agent that runs ON the
 *   device (the mobile companion under mobile/src/hands/, and a
 *   designed-only PC companion — see LOCAL-HANDS-DESIGN-2026-11-25.md).
 *   The companion receives commands from this channel, executes
 *   them through the platform's legitimate APIs, and reports
 *   results + evidence back.
 *
 * GOVERNANCE — mirrors src/bot-browser.ts exactly:
 * - A command exists only because STAR (or the owner) issued it.
 * - A command executes ONLY after the owner's explicit per-action
 *   approval tap. There is no auto-approve, no standing approval,
 *   no "approve all". Approving one command approves that one
 *   command only.
 * - The target must be in the owner's SCOPE ALLOWLIST (Settings >
 *   Devices > Local Hands). The allowlist starts EMPTY — STAR can
 *   touch nothing until the owner adds it. A command outside the
 *   allowlist is recorded as REFUSED_OUT_OF_SCOPE, never queued.
 * - The target device must be READY (companion installed AND the
 *   owner granted its permissions on that device) before an
 *   approved command is handed off. Otherwise the execution
 *   records REFUSED_NOT_READY with the exact reason.
 * - Every state change is recorded with what happened and when.
 *   A refusal records exactly why — never a fake success.
 *
 * WHAT "EXECUTED" MEANS HERE (honesty):
 * - The web app cannot perform a device action itself. When an
 *   approved command is handed to the companion channel, this
 *   module records EXECUTED with evidence "Handed off to the
 *   companion on <device> at <time> — awaiting the companion's
 *   execution report". That is a HANDOFF record, not proof the
 *   device acted. The companion's own report (its result +
 *   evidence) is recorded separately when it arrives, and only
 *   then does the command carry device-side evidence. Until a
 *   real companion on a real device executes a real command,
 *   nothing here claims a device was controlled.
 * - Device READY state is OWNER-ATTESTED in this build: the owner
 *   taps "companion installed + permissions granted" in the panel
 *   after doing it on the device. The web page cannot verify a
 *   companion installation itself, and the panel labels the state
 *   as owner-attested. A companion heartbeat transport (the
 *   companion reporting in by itself) is designed, not built.
 *
 * SPLIT (Tier A, 2026-11-30): this file now holds the types,
 * storage keys, and the private storage helpers (stamp/uid/
 * readJson/writeJson/notifyChanged/MAX_COMMANDS — exported here
 * for local-hands-actions.ts only, NOT re-exported by the
 * barrel). The functions live in local-hands-actions.ts.
 *
 * STORAGE: localStorage keys `mti6_local_hands_devices_v1`,
 * `mti6_local_hands_scope_v1`, `mti6_local_hands_commands_v1`
 * (cap 100 commands). No secrets are ever stored here — a command
 * target is an app/screen/setting name, never a credential.
 */

export type LocalHandsCommandKind =
  | 'tap'
  | 'type'
  | 'open-app'
  | 'open-screen'
  | 'change-setting';

export const LOCAL_HANDS_KINDS: { kind: LocalHandsCommandKind; label: string; what: string }[] = [
  { kind: 'tap', label: 'Tap', what: 'Tap a point or element on the device screen' },
  { kind: 'type', label: 'Type', what: 'Type text into the focused field on the device' },
  { kind: 'open-app', label: 'Open app', what: 'Open an app on the device' },
  { kind: 'open-screen', label: 'Open screen', what: 'Open a screen inside the MTI6 app on the device' },
  { kind: 'change-setting', label: 'Change setting', what: 'Change a device setting (within the allowed scope only)' },
];

export type LocalHandsApprovalState = 'PENDING' | 'APPROVED' | 'EXECUTED' | 'REFUSED';

export type LocalHandsRefusalReason =
  | 'REFUSED_OUT_OF_SCOPE'
  | 'REFUSED_BY_OWNER'
  | 'REFUSED_NOT_READY'
  | 'REFUSED_INVALID'
  | 'REFUSED_NO_DEVICE';

export type LocalHandsDeviceState =
  | 'NOT_INSTALLED'
  | 'INSTALLED_NO_PERMISSION'
  | 'READY'
  | 'UNREACHABLE';

export const LOCAL_HANDS_DEVICE_STATE_LABELS: Record<LocalHandsDeviceState, string> = {
  NOT_INSTALLED: 'NOT_INSTALLED — no companion on this device yet',
  INSTALLED_NO_PERMISSION: 'INSTALLED, NO PERMISSION — companion installed but its permissions are not granted',
  READY: 'READY — companion installed and permissions granted (owner-attested)',
  UNREACHABLE: 'UNREACHABLE — companion was ready before, but has not reported in',
};

export type LocalHandsPlatform = 'android' | 'ios' | 'windows' | 'macos' | 'linux' | 'unknown';

export interface LocalHandsDevice {
  id: string;
  /** Owner-chosen label, e.g. "Daniel's Galaxy A14". */
  label: string;
  platform: LocalHandsPlatform;
  state: LocalHandsDeviceState;
  /** Permissions the owner says the companion holds on that
   * device (names only, e.g. "Accessibility", "Draw over other
   * apps"). Owner-attested — the web page cannot verify them. */
  permissionsGranted: string[];
  /** Companion version the owner reports, if known. */
  companionVersion: string | null;
  registeredAt: string;
  updatedAt: string;
  /** Last companion heartbeat, if any ever arrived (none in
   * this build — the heartbeat transport is designed, not built). */
  lastSeenAt: string | null;
  /** True while the state rests on the owner's word rather than
   * a companion report. Always true in this build. */
  ownerAttested: boolean;
}

export type LocalHandsScopeKind = 'app' | 'screen' | 'setting' | 'action';

export interface LocalHandsScopeEntry {
  id: string;
  kind: LocalHandsScopeKind;
  /** What STAR may touch: an app name/package, an MTI6 screen
   * name, a setting key, or an action name. Owner-chosen. */
  target: string;
  addedAt: string;
}

export interface LocalHandsCommand {
  id: string;
  issuedAt: string;
  /** Who issued it: 'STAR', or a Tribe principal id. */
  principal: string;
  targetDeviceId: string;
  targetDeviceLabel: string;
  kind: LocalHandsCommandKind;
  /** What to act on: app name / screen name / setting key /
   * tap target description. Never a secret. */
  target: string;
  /** Free-text detail, e.g. the text to type. Never a secret,
   * password, or key. */
  detail: string;
  state: LocalHandsApprovalState;
  approvedAt: string | null;
  executedAt: string | null;
  refusedAt: string | null;
  refusalReason: LocalHandsRefusalReason | null;
  refusalDetail: string | null;
  /** Evidence trail: one line per state change / report, each
   * with a timestamp. Device-side evidence is appended only
   * when a companion report arrives. */
  evidence: string[];
}

export const LOCAL_HANDS_DEVICES_KEY = 'mti6_local_hands_devices_v1';
export const LOCAL_HANDS_SCOPE_KEY = 'mti6_local_hands_scope_v1';
export const LOCAL_HANDS_COMMANDS_KEY = 'mti6_local_hands_commands_v1';
export const MAX_COMMANDS = 100;
/** Storage event + in-tab event name for live panel refresh. */
export const LOCAL_HANDS_CHANGED_EVENT = 'mti6-local-hands-changed';

export const stamp = (): string => new Date().toISOString();
export const uid = (): string =>
  `lh-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function notifyChanged(): void {
  try {
    window.dispatchEvent(new Event(LOCAL_HANDS_CHANGED_EVENT));
  } catch {
    /* no window (tests) — storage still holds the record */
  }
}

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — the record stays in memory this run */
  }
  notifyChanged();
}

export interface HandsCommandRequest {
  principal: string;
  targetDeviceId: string;
  kind: LocalHandsCommandKind;
  target: string;
  detail?: string;
}

export type HandsIssueResult =
  | { ok: true; command: LocalHandsCommand }
  | { ok: false; command: LocalHandsCommand; reason: LocalHandsRefusalReason; detail: string };

export type HandsExecuteResult =
  | { ok: true; command: LocalHandsCommand }
  | { ok: false; command: LocalHandsCommand | null; reason: LocalHandsRefusalReason; detail: string };
