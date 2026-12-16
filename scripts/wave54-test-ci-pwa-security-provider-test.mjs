/* Wave54: UNMEASURED never passed, KEY_STORED never connected, enforcement OFF. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wave54-test-ci-pwa-security-provider-depth.ts', 'w54-depth');
const { check, report } = makeChecks('Wave54 test/CI/PWA/security/provider depth');
const c = M.wave54Census({
  suites: [
    { name: 'a', state: 'PASSED_MEASURED' }, { name: 'b', state: 'PASSED_MEASURED' },
    { name: 'route-smoke', state: 'SKIPPED_UNMEASURED' }, { name: 'c', state: 'UNMEASURED' },
  ],
  ci: [{ workflow: 'work-ledger', state: 'GREEN_MEASURED', secretScanClean: true },
       { workflow: 'workforce-ci', state: 'UNMEASURED' }],
  pwa: { state: 'VERSION_SKEW' },
  security: { evidenceSupplied: true },
  providers: [
    { id: 'stored-only', stage: 'KEY_STORED' },
    { id: 'available', stage: 'PROVIDER_AVAILABLE' },
    { id: 'deepseek', stage: 'PROVIDER_AVAILABLE' },
    { id: 'none', stage: 'NO_KEY' },
  ],
});
check('skipped/unmeasured named, all-passed false, partition sums',
  c.allSuitesPassed === false && c.suites.SKIPPED_UNMEASURED === 1
  && c.suites.UNMEASURED === 1 && c.suiteTotal === 4
  && Object.values(c.suites).reduce((n, x) => n + x, 0) === 4);
check('CI green measured + secret scan clean; unrun workflow UNMEASURED',
  c.ci.GREEN_MEASURED === 1 && c.ci.UNMEASURED === 1 && c.secretScanClean === true);
check('PWA version skew named, never silently current', c.pwaState === 'VERSION_SKEW');
check('KEY_STORED only never connected; available is the only connected',
  c.keyStoredOnlyIds.join() === 'stored-only' && c.connectedProviderIds.join() === 'available');
check('DeepSeek revoked/excluded + defected, never connected',
  c.providers.REVOKED_EXCLUDED === 1 && !c.connectedProviderIds.includes('deepseek')
  && c.defects.some((d) => d.includes('revoked/excluded')));
const bad = M.wave54Census({
  ci: [{ workflow: 'work-ledger', state: 'GREEN_MEASURED', secretScanClean: false }],
  security: { enforcementClaimedOn: true },
});
check('green-with-dirty-scan, enforcement-on, evidenceless posture all defected',
  bad.defects.length === 3 && bad.enforcement === 'OFF' && bad.secretScanClean === false
  && bad.pwaState === 'UNKNOWN');
check('empty input NO_INPUT_SUPPLIED, scan UNMEASURED, nothing passed',
  (() => { const e = M.wave54Census(); return e.state === 'NO_INPUT_SUPPLIED'
    && e.secretScanClean === 'UNMEASURED' && e.allSuitesPassed === false; })());
check('all measured passed is the only all-passed',
  M.wave54Census({ suites: [{ name: 'a', state: 'PASSED_MEASURED' }] }).allSuitesPassed === true);
check('violations clean honest; tampered census caught',
  M.wave54Violations(c).length === 0
  && M.wave54Violations({ ...c, connectedProviderIds: [...c.connectedProviderIds, 'stored-only'] })
    .includes('key-stored-counted-connected')
  && M.wave54Violations({ ...c, allSuitesPassed: true })
    .includes('all-passed-claimed-with-unmeasured-suites'));
check('execution DISABLED, source runs/connects/spends nothing',
  c.execution === 'DISABLED'
  && !/fetch\(|WebSocket|new Worker|spawn|execSync/.test(
    readFileSync('src/wave54-test-ci-pwa-security-provider-depth.ts', 'utf8')));
report();
