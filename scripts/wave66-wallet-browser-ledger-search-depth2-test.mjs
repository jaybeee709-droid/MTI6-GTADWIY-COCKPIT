/* Wave66: freshness, stale-check honesty, contradictions. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wave66-wallet-browser-ledger-search-depth2.ts', 'w66-depth2');
const { check, report } = makeChecks('Wave66 wallet/browser/ledger/search depth2');
const c = M.wave66Census({ nowMs: 10000,
  wallet: { addressSupplied: false, balanceMeasured: false, attestedAtMs: 9000, windowMs: 2000 },
  browser: { shadowDecisions: 3, attestedAtMs: 1000, windowMs: 2000 },
  ledger: { authenticated: true, attestedRecords: 2, secretShapedRefused: 1 },
  search: { phases: [{ phase: 1, liveClaimed: true, gated: false }, { phase: 2, liveClaimed: false, gated: true }] } });
check('fresh measured, stale measured, unknown freshness distinct',
  c.freshness.wallet === 'FRESH_MEASURED' && c.freshness.browser === 'STALE_MEASURED'
  && c.freshness.ledger === 'UNKNOWN_NO_ATTESTATION_TIME');
check('stale count measured when check ran; no contradictions honest',
  c.staleCheckRan === true && c.staleCount === 1 && c.contradictions.length === 0
  && c.walletAmount === 'NO_DATA');
const bad = M.wave66Census({
  wallet: { addressSupplied: false, balanceMeasured: true, executedClaimed: true },
  browser: { shadowDecisions: 0, liveFetchClaimed: true, signInClaimed: true },
  ledger: { authenticated: false, attestedRecords: 1, secretShapedRefused: 0 },
  search: { phases: [{ phase: 3, liveClaimed: true, gated: true }] } });
check('all six contradictions defected', bad.contradictions.length === 6 && bad.walletAmount === 'NO_DATA');
check('no nowMs: stale UNMEASURED never 0', bad.staleCheckRan === false && bad.staleCount === 'UNMEASURED');
check('empty NO_INPUT; violations clean honest, tampered caught',
  M.wave66Census().state === 'NO_INPUT_SUPPLIED' && M.wave66Violations(c).length === 0
  && M.wave66Violations({ ...bad, staleCount: 0 }).includes('stale-zero-claimed-without-check')
  && M.wave66Violations({ ...c, staleCount: 0 }).includes('stale-count-mismatch'));
check('execution DISABLED, source fetches/signs/spends nothing',
  c.execution === 'DISABLED' && c.canExecute === false
  && !/fetch\(|WebSocket|sendTransaction|signMessage/.test(readFileSync('src/wave66-wallet-browser-ledger-search-depth2.ts', 'utf8')));
report();
