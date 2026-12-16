/* Settings / owner-lock cross-check depth (Wave20).
 * Exhaustive owner-input x screen-snapshot matrix over the
 * Wave11 honesty lines: owner lock (auth, fail-closed) is
 * never conflated with Screen Lock (display sleep; preference
 * is not actual wake-lock state), unreachable/missing owner
 * facts read UNKNOWN and gated, contradictions partition.
 * Pure; reads no storage, no network, no credentials. */
import {
  ownerLockInputCensus, settingsLockLines, type OwnerLockInput,
} from './settings-lock-honesty';
import type { ScreenLockSnapshot } from './screen-lock';

export const SCREEN_VARIANTS: readonly (ScreenLockSnapshot | null)[] = [
  null,
  { screenLockOn: false, preferenceKnown: true, preferencePersisted: true, supported: true, state: 'RELEASED', reason: null },
  { screenLockOn: true, preferenceKnown: true, preferencePersisted: true, supported: true, state: 'RELEASED', reason: null },
  { screenLockOn: false, preferenceKnown: true, preferencePersisted: false, supported: true, state: 'ACTIVE', reason: null },
  { screenLockOn: false, preferenceKnown: false, preferencePersisted: false, supported: false, state: 'NOT_SUPPORTED', reason: null },
];

export function ownerInputs(): OwnerLockInput[] {
  const out: OwnerLockInput[] = [];
  for (const state of ['checking', 'not-set-up', 'locked', 'unlocked'] as const)
    for (const configured of [true, false, null] as const)
      for (const unreachable of [false, true])
        for (const googleReady of [false, true])
          out.push({ state, configured, unreachable, googleReady });
  return out;
}

export interface SettingsCrosscheck {
  combos: number; ownerInputs: number; screenVariants: number;
  withContradictions: number; ownerUnknown: number;
  distinctionAlwaysPresent: boolean; screenNeverAuthenticates: boolean;
}

export function crosscheckSettingsMatrix(): SettingsCrosscheck {
  const owners = ownerInputs();
  let combos = 0; let withContradictions = 0; let ownerUnknown = 0;
  let distinctionAlwaysPresent = true; let screenNeverAuthenticates = true;
  for (const owner of owners) for (const screen of SCREEN_VARIANTS) {
    combos += 1;
    const lines = settingsLockLines(owner, screen);
    if (lines.contradictions.length) withContradictions += 1;
    if (lines.ownerLock.includes('UNKNOWN')) ownerUnknown += 1;
    if (!lines.distinction.includes('authenticates') ||
        !lines.distinction.includes('display sleep')) distinctionAlwaysPresent = false;
    const screenText = `${lines.screenLockPreference} ${lines.wakeLockActual}`;
    if (/authenticat|unlock|password/i.test(screenText)) screenNeverAuthenticates = false;
    if (/will keep|stays awake|guaranteed/i.test(screenText)) screenNeverAuthenticates = false;
  }
  return {
    combos, ownerInputs: owners.length, screenVariants: SCREEN_VARIANTS.length,
    withContradictions, ownerUnknown,
    distinctionAlwaysPresent, screenNeverAuthenticates,
  };
}

export function settingsCrosscheckViolations(): string[] {
  const c = crosscheckSettingsMatrix();
  const census = ownerLockInputCensus();
  const bad: string[] = [];
  if (c.combos !== c.ownerInputs * c.screenVariants) bad.push('matrix-partition');
  if (c.ownerInputs !== census.total) bad.push('owner-inputs!=census');
  if (census.consistent + census.contradictory !== census.total) bad.push('census-partition');
  if (c.withContradictions !== census.contradictory * c.screenVariants)
    bad.push('contradiction-partition');
  if (!c.distinctionAlwaysPresent) bad.push('distinction-missing');
  if (!c.screenNeverAuthenticates) bad.push('screen-lock-overclaim');
  const missing = settingsLockLines(null, null);
  if (!missing.ownerLock.includes('UNKNOWN') ||
      !missing.ownerLock.includes('never open by default')) bad.push('missing-owner-not-gated');
  if (!missing.screenLockPreference.includes('UNKNOWN') ||
      !missing.wakeLockActual.includes('UNKNOWN')) bad.push('missing-screen-not-unknown');
  return bad;
}
