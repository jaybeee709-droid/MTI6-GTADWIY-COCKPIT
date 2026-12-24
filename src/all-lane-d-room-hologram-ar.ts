/* Lane D — room hologram / WebXR AR capability seam.
 *
 * Honest states, never conflated:
 *  - The in-page HOLOGRAM appearance mode (appearance-modes.ts) is a
 *    translucent projection look on the screen. It is NOT room AR:
 *    nothing is placed in Daniel's room, no camera/sensor is used.
 *  - Room AR would be a WebXR `immersive-ar` session. Device
 *    capability starts UNMEASURED. It becomes SUPPORTED_MEASURED or
 *    UNSUPPORTED only after an actual injected `navigator.xr`
 *    `isSessionSupported('immersive-ar')` probe runs on that device;
 *    a probe error is UNKNOWN, never silently "unsupported".
 *  - A session is requested ONLY when BOTH hold: measured support
 *    AND Daniel's explicit owner tap (literal `true` from the tap
 *    handler — truthy values do not count). The browser's own
 *    permission prompt still applies after that. No auto-start, no
 *    camera/sensor access before the tap.
 *  - Every refusal falls back to the in-page hologram, labelled as
 *    not room AR.
 * Appearance only: never changes canonical data, IDs, taxonomy,
 * provenance, verification, financial state, permissions,
 * authority, routing or credentials. Execution stays DISABLED —
 * this seam can at most open a display session; it moves no money
 * and executes nothing. */
import {
  APPEARANCE_MODES,
  APPEARANCE_MODE_TRUTH,
  type AppearanceMode,
} from './appearance-modes.ts';

export const ROOM_AR_SESSION_MODE = 'immersive-ar' as const;

/** Injected WebXR surface (the real `navigator.xr`, or a test fake).
 *  Session objects stay opaque: this seam never inspects them. */
export interface XrLike {
  isSessionSupported?: (mode: string) => Promise<boolean>;
  requestSession?: (mode: string, init?: unknown) => Promise<unknown>;
}

/** Injected navigator-like object. `xr` absent/null on a provided
 *  navigator is a measured absence in that browser; passing no
 *  navigator at all means the device was never probed. */
export interface NavigatorLike {
  xr?: XrLike | null;
}

export type RoomArCapabilityStatus =
  | 'UNMEASURED'
  | 'SUPPORTED_MEASURED'
  | 'UNSUPPORTED'
  | 'UNKNOWN';

export interface RoomArCapability {
  status: RoomArCapabilityStatus;
  /** Why, in plain words, for honest UI copy. */
  reason: string;
  sessionMode: typeof ROOM_AR_SESSION_MODE;
  /** True only for SUPPORTED_MEASURED. UNMEASURED/UNKNOWN are not
   *  "no" and are never treated as "yes" either. */
  measuredSupported: boolean;
}

export const UNMEASURED_ROOM_AR_CAPABILITY: RoomArCapability = {
  status: 'UNMEASURED',
  reason: 'Device not checked yet — room AR capability is UNMEASURED, not assumed.',
  sessionMode: ROOM_AR_SESSION_MODE,
  measuredSupported: false,
};

const cap = (
  status: RoomArCapabilityStatus,
  reason: string,
): RoomArCapability => ({
  status,
  reason,
  sessionMode: ROOM_AR_SESSION_MODE,
  measuredSupported: status === 'SUPPORTED_MEASURED',
});

/** Probe injected `navigator.xr`. Never requests a session, never
 *  touches camera/sensors: `isSessionSupported` only.
 *  `isSecureContext === false` is measured unsupported (WebXR needs
 *  a secure context); omit it when unknown and let the probe speak. */
export async function measureRoomArCapability(
  nav?: NavigatorLike | null,
  opts?: { isSecureContext?: boolean },
): Promise<RoomArCapability> {
  if (nav == null) return { ...UNMEASURED_ROOM_AR_CAPABILITY };
  if (opts?.isSecureContext === false) {
    return cap('UNSUPPORTED', 'Not a secure context — WebXR room AR cannot run here.');
  }
  const xr = nav.xr;
  if (xr == null) {
    return cap('UNSUPPORTED', 'This browser exposes no navigator.xr — no WebXR room AR here.');
  }
  if (typeof xr.isSessionSupported !== 'function') {
    return cap('UNKNOWN', 'navigator.xr exists but cannot report session support — capability UNKNOWN.');
  }
  try {
    const supported = await xr.isSessionSupported(ROOM_AR_SESSION_MODE);
    return supported === true
      ? cap('SUPPORTED_MEASURED', 'Measured on this device: immersive-ar session supported.')
      : cap('UNSUPPORTED', 'Measured on this device: immersive-ar session not supported.');
  } catch {
    return cap('UNKNOWN', 'Support check failed — capability UNKNOWN, not assumed either way.');
  }
}

/** The always-available fallback: the in-page hologram look.
 *  Explicitly not room AR, in the label and in the flags. */
export interface InPageHologramFallback {
  mode: AppearanceMode;
  label: string;
  inPageProjection: true;
  isRoomAr: false;
  usesCameraOrSensors: false;
}

export function inPageHologramFallback(): InPageHologramFallback {
  return {
    mode: 'HOLOGRAM',
    label: 'In-page hologram — projection look on screen, not room AR',
    inPageProjection: true,
    isRoomAr: false,
    usesCameraOrSensors: false,
  };
}

export type RoomArRefusalReason =
  | 'OWNER_TAP_REQUIRED'
  | 'CAPABILITY_UNMEASURED'
  | 'CAPABILITY_UNSUPPORTED'
  | 'CAPABILITY_UNKNOWN'
  | 'XR_UNAVAILABLE'
  | 'SESSION_REQUEST_FAILED';

export interface RoomArDecision {
  allowed: boolean;
  refusal: RoomArRefusalReason | null;
  reason: string;
  fallback: InPageHologramFallback;
}

/** Pure gate: measured support AND Daniel's explicit tap, both.
 *  `ownerTap` must be literal `true` passed by the tap handler;
 *  any other value (including truthy strings/numbers) refuses. */
export function decideRoomAr(
  capability: RoomArCapability,
  ownerTap: unknown,
): RoomArDecision {
  const fallback = inPageHologramFallback();
  const refuse = (refusal: RoomArRefusalReason, reason: string): RoomArDecision => ({
    allowed: false,
    refusal,
    reason,
    fallback,
  });
  if (capability.status === 'UNMEASURED') {
    return refuse('CAPABILITY_UNMEASURED', 'Room AR refused: device capability is UNMEASURED. Check the device first; showing the in-page hologram.');
  }
  if (capability.status === 'UNSUPPORTED') {
    return refuse('CAPABILITY_UNSUPPORTED', 'Room AR refused: measured unsupported on this device. Showing the in-page hologram.');
  }
  if (capability.status !== 'SUPPORTED_MEASURED' || !capability.measuredSupported) {
    return refuse('CAPABILITY_UNKNOWN', 'Room AR refused: device capability is UNKNOWN. Showing the in-page hologram.');
  }
  if (ownerTap !== true) {
    return refuse('OWNER_TAP_REQUIRED', 'Room AR refused: Daniel has not tapped to start it. Nothing opens on its own; showing the in-page hologram.');
  }
  return {
    allowed: true,
    refusal: null,
    reason: 'Measured support plus Daniel\u2019s explicit tap — session may be requested; the browser permission prompt still applies.',
    fallback,
  };
}

export interface RoomArSessionResult {
  ok: boolean;
  /** Opaque WebXR session when ok; always null on refusal. */
  session: unknown;
  refusal: RoomArRefusalReason | null;
  reason: string;
  fallback: InPageHologramFallback;
  /** Financial/transaction execution: always DISABLED, session or not. */
  execution: 'DISABLED';
}

/** Request a room AR session through the injected `navigator.xr`.
 *  On any gate failure `requestSession` is NOT called. A browser
 *  denial/error after the tap is reported, never retried silently,
 *  and still falls back to the in-page hologram. */
export async function requestRoomArSession(args: {
  capability: RoomArCapability;
  ownerTap: unknown;
  nav?: NavigatorLike | null;
}): Promise<RoomArSessionResult> {
  const decision = decideRoomAr(args.capability, args.ownerTap);
  const base = { session: null, fallback: decision.fallback, execution: 'DISABLED' as const };
  if (!decision.allowed) {
    return { ...base, ok: false, refusal: decision.refusal, reason: decision.reason };
  }
  const xr = args.nav?.xr;
  if (xr == null || typeof xr.requestSession !== 'function') {
    return {
      ...base,
      ok: false,
      refusal: 'XR_UNAVAILABLE',
      reason: 'Room AR refused: navigator.xr cannot request a session here. Showing the in-page hologram.',
    };
  }
  try {
    const session = await xr.requestSession(ROOM_AR_SESSION_MODE, {
      optionalFeatures: ['local-floor', 'bounded-floor'],
    });
    return {
      ok: true,
      session,
      refusal: null,
      reason: 'Room AR session opened after measured support and Daniel\u2019s explicit tap.',
      fallback: decision.fallback,
      execution: 'DISABLED',
    };
  } catch {
    return {
      ...base,
      ok: false,
      refusal: 'SESSION_REQUEST_FAILED',
      reason: 'Room AR session was not granted (browser or device declined). Showing the in-page hologram.',
    };
  }
}

export const ROOM_HOLOGRAM_AR_TRUTH = {
  inPageHologramIsRoomAr: false,
  inPageHologramProjection: APPEARANCE_MODE_TRUTH.hologramInPageProjection,
  /** Room AR device stays NOT_CONNECTED until a real session opens
   *  on Daniel's device after his tap — support alone is not a
   *  connection, and no device is claimed here. */
  arHologramDevice: APPEARANCE_MODE_TRUTH.arHologramDevice,
  deviceCapabilityDefault: 'UNMEASURED',
  ownerExplicitTapRequired: true,
  measuredSupportRequired: true,
  autoStart: false,
  cameraOrSensorsBeforeTap: false,
  fallbackMode: 'HOLOGRAM',
  affectsCanonical: false,
  execution: 'DISABLED',
} as const;

export function validateRoomHologramAr(): string[] {
  const bad: string[] = [];
  if (ROOM_HOLOGRAM_AR_TRUTH.inPageHologramIsRoomAr !== false) bad.push('inpage-claimed-room-ar');
  if (ROOM_HOLOGRAM_AR_TRUTH.arHologramDevice !== 'NOT_CONNECTED') bad.push('ar-device-claimed');
  if (ROOM_HOLOGRAM_AR_TRUTH.deviceCapabilityDefault !== 'UNMEASURED') bad.push('capability-assumed');
  if (ROOM_HOLOGRAM_AR_TRUTH.ownerExplicitTapRequired !== true) bad.push('tap-not-required');
  if (ROOM_HOLOGRAM_AR_TRUTH.measuredSupportRequired !== true) bad.push('support-not-required');
  if (ROOM_HOLOGRAM_AR_TRUTH.autoStart !== false) bad.push('auto-start');
  if (ROOM_HOLOGRAM_AR_TRUTH.cameraOrSensorsBeforeTap !== false) bad.push('sensors-before-tap');
  if (ROOM_HOLOGRAM_AR_TRUTH.affectsCanonical !== false) bad.push('canonical');
  if (ROOM_HOLOGRAM_AR_TRUTH.execution !== 'DISABLED') bad.push('execution');
  if (!APPEARANCE_MODES.some((m) => m.id === ROOM_HOLOGRAM_AR_TRUTH.fallbackMode)) {
    bad.push('fallback-mode-missing');
  }
  if (UNMEASURED_ROOM_AR_CAPABILITY.measuredSupported !== false) bad.push('unmeasured-supported');
  if (decideRoomAr(UNMEASURED_ROOM_AR_CAPABILITY, true).allowed) bad.push('unmeasured-allowed');
  return bad;
}
