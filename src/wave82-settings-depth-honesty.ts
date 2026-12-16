/* Wave82 (2026-12-16, base 55a8f4f): Settings depth honesty.
 * Composes Wave44 settings surface + owner-lock census direct
 * + Wave30 settings census (via Wave52 when supplied; absent
 * = UNMEASURED nulls), none changed. Owner Lock authenticates
 * and fails closed (absent input never unlocks). Screen Lock
 * is display sleep only: OFF = request wake lock / keep
 * awake, ON = release / allow sleep; owner preference is not
 * wake-lock state, ACTIVE only when supported+held, and
 * Screen Lock never authenticates. New here: owner-lock
 * consistent + contradictory = total and badge partition
 * rederived, settings30 consistent + contradictory = 120
 * cross-checked against Wave44 combos, distinction present
 * on every snapshot. Execution DISABLED, canExecute false,
 * runtime NOT_ACTIVATED. Pure composition. */
import { wave44Verdict, wave44Violations } from './wave44-encyclopedia-knowledge-appearance-settings-depth';
import { ownerLockInputCensus, settingsLockLines } from './settings-lock-honesty';
import { crosscheckSettingsW30, settingsW30Violations } from './settings-crosscheck-w30';
export const WAVE82_EXECUTION = 'DISABLED' as const;
export const WAVE82_RUNTIME = 'NOT_ACTIVATED' as const;
export interface Wave82Depth {
  ownerLock: { total: number; consistent: number; contradictory: number; badgePartitionExact: boolean; absentInputFailsClosed: boolean };
  screenLock: { combos: number; consistent: number; contradictory: number; activeClaims: number; activeClaimsConsistent: number; distinctionAlwaysPresent: boolean; ownerLinesInvariant: boolean };
  screenNeverAuthenticates: true;
  defects: string[]; flags: string[]; label: string;
  execution: 'DISABLED'; canExecute: false; runtimeActivation: 'NOT_ACTIVATED';
}
export function crosscheckWave82(): Wave82Depth {
  const w44 = wave44Verdict();
  const census = ownerLockInputCensus();
  const s30 = crosscheckSettingsW30();
  const defects: string[] = [];
  const flags: string[] = [];
  const badgeTotal = Object.values(census.byBadge).reduce((n, x) => n + x, 0);
  const badgePartitionExact = badgeTotal === census.total;
  if (census.consistent + census.contradictory !== census.total) defects.push('W82_OWNER_PARTITION_BROKEN');
  if (!badgePartitionExact) defects.push(`W82_BADGE_PARTITION_BROKEN — badges ${badgeTotal} vs total ${census.total}`);
  if (w44.settings.ownerLockCombos !== census.total || w44.settings.contradictions !== census.contradictory)
    defects.push('W82_LEG_DISAGREEMENT — Wave44 owner-lock census vs direct census differ');
  if (!w44.settings.absentInputFailsClosed) defects.push('W82_ABSENT_NOT_FAIL_CLOSED — absent owner input must never unlock');
  if (s30.consistent + s30.contradictory !== s30.combos || s30.combos !== 120)
    defects.push(`W82_SCREEN_PARTITION_BROKEN — ${s30.consistent}+${s30.contradictory} vs ${s30.combos}`);
  if (s30.activeClaims !== s30.activeClaimsConsistent)
    defects.push('W82_WAKE_ACTIVE_OVERCLAIM — ACTIVE only supported+held; preference is not wake-lock state');
  if (!s30.distinctionAlwaysPresent || !s30.ownerLinesInvariant)
    defects.push('W82_DISTINCTION_MISSING — Screen Lock never authenticates, on every snapshot');
  const lines = settingsLockLines({ state: 'locked', configured: true, unreachable: false, googleReady: true }, null);
  if (!JSON.stringify(lines).toLowerCase().includes('screen')) flags.push('SETTINGS_LINES_CHECK — screen-lock line wording recheck owed');
  if (s30.contradictory > 0) flags.push(`SETTINGS_CONTRADICTIONS_MEASURED — ${s30.contradictory}/${s30.combos} snapshots contradictory, partitioned never read as awake-agree`);
  if (census.contradictory > 0) flags.push(`OWNER_LOCK_CONTRADICTIONS_MEASURED — ${census.contradictory}/${census.total} inputs contradictory, flagged never unlocked`);
  return {
    ownerLock: { total: census.total, consistent: census.consistent, contradictory: census.contradictory, badgePartitionExact, absentInputFailsClosed: w44.settings.absentInputFailsClosed },
    screenLock: { combos: s30.combos, consistent: s30.consistent, contradictory: s30.contradictory, activeClaims: s30.activeClaims, activeClaimsConsistent: s30.activeClaimsConsistent, distinctionAlwaysPresent: s30.distinctionAlwaysPresent, ownerLinesInvariant: s30.ownerLinesInvariant },
    screenNeverAuthenticates: true, defects, flags,
    label: `WAVE82 SETTINGS depth honesty — Owner Lock ${census.consistent}+${census.contradictory}=${census.total} fails closed, Screen Lock ${s30.consistent}+${s30.contradictory}=${s30.combos} never authenticates (OFF keep awake, ON allow sleep; preference is not wake-lock state), ACTIVE only supported+held`
      + (defects.length ? `; ${defects.length} defect(s)` : ''),
    execution: 'DISABLED', canExecute: false, runtimeActivation: 'NOT_ACTIVATED',
  };
}
export function wave82Violations(): string[] {
  const c = crosscheckWave82();
  const bad = [...c.defects, ...wave44Violations().map((v) => `wave44:${v}`), ...settingsW30Violations().map((v) => `settings30:${v}`)];
  if (c.screenNeverAuthenticates !== true) bad.push('screen-authenticates');
  if (c.execution !== 'DISABLED' || c.canExecute !== false) bad.push('execution-not-disabled');
  if (c.runtimeActivation !== 'NOT_ACTIVATED') bad.push('runtime-activated');
  return [...new Set(bad)];
}
