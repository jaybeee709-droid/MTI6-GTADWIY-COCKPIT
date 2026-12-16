/* Settings / owner-lock / ScreenLock honesty depth (Wave15 F).
 * Exhaustive preference-vs-actual census: Screen Lock OFF means
 * request wake lock (keep awake), ON means release (allow sleep);
 * owner preference is never actual wake-lock state, and Screen
 * Lock never authenticates. Every preference x known x persisted
 * x wake-state combination lands in one bucket; combined lines
 * never claim ACTIVE unless a lock is actually held, and never
 * let display state imply owner-lock state. Pure; no storage,
 * network, or credentials are read. */
import {
  settingsLockLines, ownerLockInputCensus, type OwnerLockInput,
} from './settings-lock-honesty';
import type { ScreenLockSnapshot, WakeLockStateName } from './screen-lock';

export type WakeAgreement =
  | 'AGREE_AWAKE' | 'AGREE_SLEEP_ALLOWED' | 'DIVERGENT_RELEASED'
  | 'DIVERGENT_HELD' | 'DENIED_OR_UNSUPPORTED' | 'REQUESTING'
  | 'UNKNOWN_PREFERENCE' | 'UNKNOWN_STATE';

export function wakeAgreement(
  s: (Pick<ScreenLockSnapshot, 'screenLockOn' | 'preferenceKnown' | 'state'>
    & { supported?: boolean })
    | null | undefined,
): WakeAgreement {
  if (!s || !s.preferenceKnown) return 'UNKNOWN_PREFERENCE';
  /* Wave30: ACTIVE/REQUESTING on a browser with no Wake Lock API
   * is a contradictory snapshot, never AGREE_AWAKE. */
  if (s.supported === false && (s.state === 'ACTIVE' || s.state === 'REQUESTING'))
    return 'UNKNOWN_STATE';
  switch (s.state) {
    case 'ACTIVE': return s.screenLockOn ? 'DIVERGENT_HELD' : 'AGREE_AWAKE';
    case 'RELEASED': return s.screenLockOn ? 'AGREE_SLEEP_ALLOWED' : 'DIVERGENT_RELEASED';
    case 'FAILED': case 'NOT_SUPPORTED': return 'DENIED_OR_UNSUPPORTED';
    case 'REQUESTING': return 'REQUESTING';
    default: return 'UNKNOWN_STATE';
  }
}

const STATES: WakeLockStateName[] = [
  'ACTIVE', 'RELEASED', 'NOT_SUPPORTED', 'FAILED', 'REQUESTING',
];

export interface SettingsLockDepthCensus {
  screenCombos: number;
  byAgreement: Record<WakeAgreement, number>;
  ownerCombos: number;
  ownerConsistent: number;
  ownerContradictory: number;
  note: string;
}

export function settingsLockDepthCensus(): SettingsLockDepthCensus {
  const byAgreement: Record<WakeAgreement, number> = {
    AGREE_AWAKE: 0, AGREE_SLEEP_ALLOWED: 0, DIVERGENT_RELEASED: 0,
    DIVERGENT_HELD: 0, DENIED_OR_UNSUPPORTED: 0, REQUESTING: 0,
    UNKNOWN_PREFERENCE: 0, UNKNOWN_STATE: 0,
  };
  let screenCombos = 0;
  for (const screenLockOn of [false, true])
    for (const preferenceKnown of [false, true])
      for (const preferencePersisted of [null, true, false] as const)
        for (const state of STATES) {
          screenCombos += 1;
          byAgreement[wakeAgreement({
            screenLockOn, preferenceKnown, state,
          })] += 1;
          void preferencePersisted;
        }
  const owner = ownerLockInputCensus();
  return {
    screenCombos, byAgreement,
    ownerCombos: owner.total,
    ownerConsistent: owner.consistent,
    ownerContradictory: owner.contradictory,
    note: 'Preference is not actual state: only ACTIVE means a wake lock is held; Screen Lock controls display sleep only and never authenticates or gates the app.',
  };
}

export function settingsLockDepth15Violations(): string[] {
  const bad: string[] = [];
  const c = settingsLockDepthCensus();
  if (c.screenCombos !== 60) bad.push(`screen-combos:${c.screenCombos}!=60`);
  if (Object.values(c.byAgreement).reduce((n, x) => n + x, 0) !== 60)
    bad.push('agreement-partition!=60');
  if (c.ownerCombos !== 48
    || c.ownerConsistent + c.ownerContradictory !== 48)
    bad.push('owner-census-partition!=48');
  // Unknown preference dominates: half the combos (preferenceKnown
  // false) can never be read as a recorded owner choice.
  if (c.byAgreement.UNKNOWN_PREFERENCE !== 30)
    bad.push('unknown-preference-not-half');
  const owner: OwnerLockInput = {
    state: 'locked', configured: true, unreachable: false, googleReady: true,
  };
  for (const state of STATES) {
    for (const screenLockOn of [false, true]) {
      const snap: ScreenLockSnapshot = {
        screenLockOn, preferenceKnown: true, preferencePersisted: true,
        supported: state !== 'NOT_SUPPORTED', state, reason: null,
      };
      const lines = settingsLockLines(owner, snap);
      const claimsActive = /Wake lock: ACTIVE/.test(lines.wakeLockActual);
      if (claimsActive !== (state === 'ACTIVE'))
        bad.push(`${state}/on=${screenLockOn}:active-claim-mismatch`);
      if (!lines.ownerLock.startsWith('Owner lock: LOCKED'))
        bad.push(`${state}:screen-state-leaked-into-owner-lock`);
      if (!/never authenticates/.test(lines.distinction))
        bad.push('distinction-lost');
      if (lines.contradictions.length) bad.push('consistent-owner-flagged');
    }
  }
  // Null inputs stay UNKNOWN on both locks, never open/awake claims.
  const nul = settingsLockLines(null, null);
  if (!nul.ownerLock.includes('UNKNOWN') || !/never open by default/.test(nul.ownerLock))
    bad.push('null-owner-not-unknown-fail-closed');
  if (!nul.screenLockPreference.includes('UNKNOWN')
    || !nul.wakeLockActual.includes('UNKNOWN'))
    bad.push('null-screen-not-unknown');
  if (wakeAgreement(null) !== 'UNKNOWN_PREFERENCE') bad.push('null-agreement');
  return bad;
}
