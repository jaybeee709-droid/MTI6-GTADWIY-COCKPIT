/* Settings / lock contradiction cross-check (Wave30).
 * Exhaustive screen-snapshot matrix including the supported and
 * preferencePersisted axes Waves15/20 held fixed: a snapshot
 * claiming ACTIVE/REQUESTING on an unsupported browser, or a
 * persisted preference that was never read, is a contradiction
 * to name — never an awake/authenticated claim. Owner lock
 * (auth, fail-closed) stays distinct from Screen Lock (display
 * sleep; preference is not actual wake-lock state). Pure. */
import { settingsLockLines, type OwnerLockInput } from './settings-lock-honesty';
import { wakeAgreement } from './settings-lock-depth15';
import type { ScreenLockSnapshot, WakeLockStateName } from './screen-lock';

export function screenSnapshotContradictions(
  s: ScreenLockSnapshot | null | undefined,
): string[] {
  if (!s || typeof s !== 'object') return ['snapshot-missing'];
  const bad: string[] = [];
  if (s.supported === false && (s.state === 'ACTIVE' || s.state === 'REQUESTING'))
    bad.push('unsupported-but-held-or-requesting');
  if (s.supported === false && s.state !== 'NOT_SUPPORTED' && s.state !== 'RELEASED')
    bad.push('unsupported-state-vocab');
  if (!s.preferenceKnown && s.preferencePersisted === true)
    bad.push('persisted-but-preference-unread');
  if (s.state === 'FAILED' && !s.reason) bad.push('failed-without-reason');
  if (s.state !== 'FAILED' && s.reason) bad.push('reason-without-failure');
  return bad;
}

const STATES: WakeLockStateName[] = [
  'ACTIVE', 'RELEASED', 'NOT_SUPPORTED', 'FAILED', 'REQUESTING',
];

export interface SettingsW30Census {
  combos: number;
  contradictory: number;
  consistent: number;
  activeClaims: number;
  activeClaimsConsistent: number;
  ownerLinesInvariant: boolean;
  distinctionAlwaysPresent: boolean;
}

export function crosscheckSettingsW30(): SettingsW30Census {
  const owner: OwnerLockInput = {
    state: 'locked', configured: true, unreachable: false, googleReady: true,
  };
  let combos = 0;
  let contradictory = 0;
  let activeClaims = 0;
  let activeClaimsConsistent = 0;
  let ownerLinesInvariant = true;
  let distinctionAlwaysPresent = true;
  for (const screenLockOn of [false, true])
    for (const preferenceKnown of [false, true])
      for (const preferencePersisted of [null, true, false] as const)
        for (const supported of [false, true])
          for (const state of STATES) {
            combos += 1;
            const snap: ScreenLockSnapshot = {
              screenLockOn, preferenceKnown, preferencePersisted,
              supported, state,
              reason: state === 'FAILED' ? 'denied' : null,
            };
            const contradictions = screenSnapshotContradictions(snap);
            if (contradictions.length) contradictory += 1;
            const lines = settingsLockLines(owner, snap);
            if (/Wake lock: ACTIVE/.test(lines.wakeLockActual)) {
              activeClaims += 1;
              /* A preference-axis contradiction does not un-hold a lock;
               * only unsupported+ACTIVE is an impossible claim. */
              if (state === 'ACTIVE' && supported)
                activeClaimsConsistent += 1;
            }
            if (!lines.ownerLock.startsWith('Owner lock: LOCKED'))
              ownerLinesInvariant = false;
            if (!lines.distinction.includes('never authenticates'))
              distinctionAlwaysPresent = false;
            // Agreement must never read AGREE_AWAKE for a
            // contradictory or unsupported snapshot.
            if (contradictions.length &&
                wakeAgreement(snap) === 'AGREE_AWAKE')
              ownerLinesInvariant = false;
          }
  return {
    combos, contradictory, consistent: combos - contradictory,
    activeClaims, activeClaimsConsistent,
    ownerLinesInvariant, distinctionAlwaysPresent,
  };
}

export function settingsW30Violations(): string[] {
  const c = crosscheckSettingsW30();
  const bad: string[] = [];
  if (c.combos !== 120) bad.push(`combos:${c.combos}!=120`);
  if (c.consistent + c.contradictory !== c.combos) bad.push('contradiction-partition');
  if (c.activeClaims !== c.activeClaimsConsistent) bad.push('active-claim-not-supported-held');
  if (c.contradictory === 0) bad.push('contradictions-unmeasured');
  if (!c.ownerLinesInvariant) bad.push('owner-line-leak-or-agree-awake-contradiction');
  if (!c.distinctionAlwaysPresent) bad.push('distinction-missing');
  if (screenSnapshotContradictions(null).length !== 1) bad.push('null-snapshot');
  const unsupportedActive: ScreenLockSnapshot = {
    screenLockOn: false, preferenceKnown: true, preferencePersisted: true,
    supported: false, state: 'ACTIVE', reason: null,
  };
  if (wakeAgreement(unsupportedActive) === 'AGREE_AWAKE')
    bad.push('unsupported-active-agree-awake');
  return bad;
}
