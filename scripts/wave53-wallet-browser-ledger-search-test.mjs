/* Wave53: wallet NO_DATA, browser shadow, F4 denied/unverified, search gated. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wave53-wallet-browser-ledger-search-depth.ts', 'w53-depth');
const { check, report } = makeChecks('Wave53 wallet/browser/ledger/search depth');
const c = M.wave53Census({
  browser: { decisions: ['WOULD_ALLOW', 'WOULD_DENY', 'WOULD_DENY', 'UNMEASURED'] },
  ledger: { authenticated: true, records: [{ attested: true }, { attested: false }, { attested: true, secretShaped: true }] },
  search: { phases: [{ phase: 1, state: 'LIVE_MEASURED' }, { phase: 2, state: 'NOT_CONNECTED_GATED' }, { phase: 3, state: 'UNKNOWN' }] },
});
check('no wallet supplied: NO_DATA never $0.00, no address invented',
  c.walletState === 'NO_WALLET_SUPPLIED' && c.walletAmount === 'NO_DATA'
  && c.walletAddressInvented === false && c.label.includes('never $0.00'));
check('browser shadow partitions decisions, live fetch not performed',
  c.browserShadow.WOULD_ALLOW === 1 && c.browserShadow.WOULD_DENY === 2
  && c.browserShadow.UNMEASURED === 1 && c.browserLiveFetch === 'NOT_PERFORMED_SHADOW_ONLY');
check('ledger: attested counted, unattested UNVERIFIED, secret-shaped refused',
  c.ledgerRecords.HASH_CHAIN_ATTESTED === 1
  && c.ledgerRecords.UNVERIFIED_NO_ATTESTATION === 1
  && c.ledgerRecords.REFUSED_SECRET_SHAPED === 1);
check('search gated/unknown named, no defects on honest evidence',
  c.searchPhases.NOT_CONNECTED_GATED === 1 && c.searchPhases.UNKNOWN === 1 && c.defects.length === 0);
const bad = M.wave53Census({
  wallet: { addressSupplied: true, balanceMeasured: false, preparedOnly: true },
  browser: { decisions: [], liveFetchClaimed: true },
  ledger: { authenticated: false, records: [{ attested: true }] },
  search: { phases: [{ phase: 4, state: 'LIVE_MEASURED' }] },
});
check('prepared wallet unmeasured balance stays NO_DATA',
  bad.walletState === 'PREPARED_NOT_EXECUTED' && bad.walletAmount === 'NO_DATA');
check('live-fetch, unauthenticated-ledger, gated-search-live all defected',
  bad.defects.length === 3 && bad.ledgerState === 'UNAUTHENTICATED_DENIED'
  && bad.ledgerRecords.HASH_CHAIN_ATTESTED === 0
  && bad.ledgerRecords.UNVERIFIED_NO_ATTESTATION === 1);
check('empty input NO_INPUT_SUPPLIED, nothing claimed',
  (() => { const e = M.wave53Census(); return e.state === 'NO_INPUT_SUPPLIED'
    && e.ledgerState === 'NO_INPUT_SUPPLIED' && e.walletAmount === 'NO_DATA'; })());
check('violations clean honest; tampered census caught',
  M.wave53Violations(c).length === 0
  && M.wave53Violations({ ...bad, ledgerRecords: { ...bad.ledgerRecords, HASH_CHAIN_ATTESTED: 1 } })
    .includes('unauthenticated-ledger-counted-verified')
  && M.wave53Violations({ ...c, walletAmount: 'MEASURED_SUPPLIED' })
    .includes('no-wallet-amount-claimed'));
check('execution DISABLED, source fetches/signs/spends nothing',
  c.execution === 'DISABLED' && c.canExecute === false
  && !/fetch\(|WebSocket|new Worker|sendTransaction|signMessage/.test(
    readFileSync('src/wave53-wallet-browser-ledger-search-depth.ts', 'utf8')));
report();
