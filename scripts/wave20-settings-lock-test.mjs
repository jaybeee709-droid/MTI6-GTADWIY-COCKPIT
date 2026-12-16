// Wave20 — Settings/owner-lock/ScreenLock cross-check matrix.
// 48 owner inputs x 5 screen variants: locks never conflated,
// missing/unreachable owner facts UNKNOWN + gated, Screen Lock
// preference never claimed as actual wake-lock state.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const X = await loadBundled('src/settings-crosscheck-w20.ts', 'w20-settings-crosscheck');
const H = await loadBundled('src/settings-lock-honesty.ts', 'w20-settings-honesty');
const { check, report } = makeChecks('wave20-settings-lock');

const x = X.crosscheckSettingsMatrix();
const census = H.ownerLockInputCensus();
console.log('settings crosscheck:', JSON.stringify(x), 'census:', JSON.stringify(census));
check('matrix 48 owner inputs x 5 screen variants = 240 combos',
  x.ownerInputs === 48 && x.screenVariants === 5 && x.combos === 240);
check('owner inputs match Wave11 census total', x.ownerInputs === census.total);
check('contradictions partition = contradictory x variants',
  x.withContradictions === census.contradictory * 5
  && census.consistent + census.contradictory === 48);
check('owner UNKNOWN lines measured, never zero-claimed', x.ownerUnknown > 0);
check('distinction present in every combo', x.distinctionAlwaysPresent === true);
check('screen text never authenticates or guarantees awake',
  x.screenNeverAuthenticates === true);
check('crosscheck violations empty', X.settingsCrosscheckViolations().length === 0,
  X.settingsCrosscheckViolations().join(','));
check('ownerInputs exhaustive and unique', (() => {
  const keys = X.ownerInputs().map((o) =>
    `${o.state}|${o.configured}|${o.unreachable}|${o.googleReady}`);
  return keys.length === 48 && new Set(keys).size === 48;
})());
check('missing owner+screen UNKNOWN and gated', (() => {
  const lines = H.settingsLockLines(null, null);
  return lines.ownerLock.includes('UNKNOWN')
    && lines.ownerLock.includes('never open by default')
    && lines.screenLockPreference.includes('UNKNOWN')
    && lines.wakeLockActual.includes('UNKNOWN');
})());
check('screen variant cannot change owner line (no conflation)', (() => {
  const owner = { state: 'locked', configured: true, unreachable: false, googleReady: true };
  const lines = X.SCREEN_VARIANTS.map((s) => H.settingsLockLines(owner, s).ownerLock);
  return new Set(lines).size === 1 && lines[0].includes('LOCKED');
})());
check('owner state cannot change screen lines (no conflation)', (() => {
  const screen = X.SCREEN_VARIANTS[1];
  const prefs = X.ownerInputs().map((o) => H.settingsLockLines(o, screen).screenLockPreference);
  const actuals = X.ownerInputs().map((o) => H.settingsLockLines(o, screen).wakeLockActual);
  return new Set(prefs).size === 1 && new Set(actuals).size === 1;
})());
check('deterministic',
  JSON.stringify(X.crosscheckSettingsMatrix()) === JSON.stringify(x));

finish(report());
