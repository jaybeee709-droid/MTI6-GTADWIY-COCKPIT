/* Wave67: sweep partition, CI green ladder, PWA skew, provider rungs. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wave67-test-ci-pwa-security-provider-depth2.ts', 'w67-depth2');
const { check, report } = makeChecks('Wave67 test/CI/PWA/security/provider depth2');
const c = M.wave67Census({
  sweep: { discovered: 402, passed: 401, failed: 0, skippedUnmeasured: 1 },
  ci: [{ workflow: 'work-ledger', ran: true, greenClaimed: true, secretScanClean: true }],
  pwa: { versionMeasured: true, versionMatches: true, currentClaimed: true },
  security: { enforcementOnClaimed: false, postureEvidenceSupplied: true },
  providers: [{ id: 'groq', evidenceRung: 'KEY_STORED', claimedRung: 'KEY_STORED' },
    { id: 'deepseek', evidenceRung: 'REVOKED_EXCLUDED', claimedRung: 'REVOKED_EXCLUDED' }] });
check('full sweep partitions, honest evidence defect-free',
  c.sweepState === 'FULL_MEASURED' && c.sweepUnaccounted === 0 && c.defects.length === 0);
const bad = M.wave67Census({
  sweep: { discovered: 402, passed: 400, failed: 0, skippedUnmeasured: 1, sharded: true, fullRerunAfterFix: false },
  ci: [{ workflow: 'workforce-ci', ran: false, greenClaimed: true }],
  pwa: { versionMeasured: false, currentClaimed: true },
  security: { enforcementOnClaimed: true },
  providers: [{ id: 'openrouter', evidenceRung: 'KEY_STORED', claimedRung: 'STAR_ROUTING_AUTHORIZED' },
    { id: 'DeepSeek', evidenceRung: 'REVOKED_EXCLUDED', claimedRung: 'KEY_STORED' }] });
check('partition broken + sharded-no-rerun defected', bad.sweepState === 'PARTITION_BROKEN' && bad.sweepUnaccounted === 1);
check('CI/PWA/security/provider ladder defects all named', bad.defects.length >= 7);
check('empty UNMEASURED; violations clean honest, tampered caught',
  M.wave67Census().sweepState === 'UNMEASURED' && M.wave67Violations(c).length === 0
  && M.wave67Violations({ ...bad, sweepState: 'FULL_MEASURED' }).includes('full-claimed-partition-broken'));
check('execution DISABLED, source connects/routes nothing',
  c.execution === 'DISABLED' && !/fetch\(|WebSocket/.test(readFileSync('src/wave67-test-ci-pwa-security-provider-depth2.ts', 'utf8')));
report();
