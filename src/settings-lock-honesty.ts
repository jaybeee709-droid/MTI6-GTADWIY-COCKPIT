/* Settings lock honesty depth (Wave11 lane F, 2026-12-15).
 *
 * Two different locks share a word and nothing else:
 *  - OWNER LOCK authenticates Daniel (Google + app password);
 *    unknown/unreachable fails closed, never open by default.
 *  - SCREEN LOCK is display sleep only (wake-lock preference vs
 *    actual held state); it never authenticates or gates.
 * This module derives combined Settings lines from the two
 * measured states and flags contradictory owner-lock panel
 * inputs (e.g. badge "NOT SET UP YET" while a password IS set)
 * instead of letting copy overclaim. Pure; reads no storage,
 * no network, no credentials. */
import {
  ownerLockPanelView, type LockState, type OwnerLockPanelView,
} from './owner-lock';
import {
  screenLockPreferenceText, wakeLockStateText,
  type ScreenLockSnapshot,
} from './screen-lock';

export interface OwnerLockInput {
  state: LockState;
  configured: boolean | null;
  unreachable: boolean;
  googleReady: boolean;
}

/** Contradictions in an owner-lock panel input/view pair.
 *  Empty = the panel copy matches the measured facts. */
export function ownerLockConsistencyViolations(input: OwnerLockInput): string[] {
  const bad: string[] = [];
  const view: OwnerLockPanelView = ownerLockPanelView(input);
  if (input.unreachable && view.passwordStatus !== 'unknown' && input.state !== 'checking')
    bad.push('unreachable-not-unknown');
  if (input.configured === null && view.passwordStatus === 'set')
    bad.push('unknown-configured-claims-set');
  if (input.configured === true && view.passwordStatus === 'not-set')
    bad.push('configured-claims-not-set');
  if (input.configured === false && view.passwordStatus === 'set')
    bad.push('not-configured-claims-set');
  if (view.lockEngaged && !(input.configured === true && input.googleReady))
    bad.push('engaged-without-password-and-google');
  if (view.badge === 'NOT SET UP YET' && view.passwordStatus === 'set')
    bad.push('badge-not-set-up-while-password-set');
  if (view.badge === 'UNLOCKED THIS SESSION' && input.state !== 'unlocked')
    bad.push('badge-unlocked-without-unlocked-state');
  if (view.badge === 'LOCKED' && input.state !== 'locked')
    bad.push('badge-locked-without-locked-state');
  if (input.state === 'unlocked' && input.configured === false)
    bad.push('unlocked-without-configured-password');
  if (input.state === 'locked' && input.configured === false)
    bad.push('locked-without-configured-password');
  if (input.state === 'not-set-up' && input.configured === true)
    bad.push('not-set-up-state-with-configured-password');
  return bad;
}

export interface SettingsLockLines {
  ownerLock: string;
  screenLockPreference: string;
  wakeLockActual: string;
  /** The two locks are never conflated in one claim. */
  distinction: string;
  contradictions: string[];
}

export function settingsLockLines(
  owner: OwnerLockInput | null | undefined,
  screen: ScreenLockSnapshot | null | undefined,
): SettingsLockLines {
  let ownerLock: string;
  let contradictions: string[] = [];
  if (!owner || typeof owner !== 'object') {
    ownerLock = 'Owner lock: UNKNOWN — lock state is not available; the app stays gated, never open by default.';
  } else {
    contradictions = ownerLockConsistencyViolations(owner);
    const view = ownerLockPanelView(owner);
    ownerLock = view.passwordStatus === 'unknown'
      ? 'Owner lock: UNKNOWN — could not check whether a password is set; fails closed, never open by default.'
      : view.passwordStatus === 'checking'
        ? 'Owner lock: CHECKING — no claim yet about password or session.'
        : view.passwordStatus === 'not-set'
          ? 'Owner lock: NOT SET UP — no app password is set yet.'
          : owner.state === 'unlocked'
            ? 'Owner lock: UNLOCKED THIS SESSION — password set; this session only.'
            : 'Owner lock: LOCKED — password set and this session has not unlocked.';
    if (contradictions.length)
      ownerLock += ` (Inconsistent lock facts flagged: ${contradictions.join(', ')}.)`;
  }
  return {
    ownerLock,
    screenLockPreference: screenLockPreferenceText(screen ?? null),
    wakeLockActual: wakeLockStateText(screen ?? null),
    distinction:
      'Owner lock authenticates Daniel; Screen Lock only controls display sleep and never authenticates or gates the app.',
    contradictions,
  };
}

/** Exhaustive owner-lock input census: every state × configured
 *  × unreachable × googleReady combination, partitioned into
 *  consistent vs flagged-contradictory. Measured, not asserted. */
export function ownerLockInputCensus(): {
  total: number; consistent: number; contradictory: number;
  byBadge: Record<string, number>;
} {
  const states: LockState[] = ['checking', 'not-set-up', 'locked', 'unlocked'];
  let total = 0; let contradictory = 0;
  const byBadge: Record<string, number> = {};
  for (const state of states)
    for (const configured of [true, false, null] as const)
      for (const unreachable of [false, true])
        for (const googleReady of [false, true]) {
          total += 1;
          const input = { state, configured, unreachable, googleReady };
          if (ownerLockConsistencyViolations(input).length) contradictory += 1;
          const badge = ownerLockPanelView(input).badge;
          byBadge[badge] = (byBadge[badge] ?? 0) + 1;
        }
  return { total, consistent: total - contradictory, contradictory, byBadge };
}
