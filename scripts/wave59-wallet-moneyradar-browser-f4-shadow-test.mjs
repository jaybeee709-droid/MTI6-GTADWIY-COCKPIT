/* Wave59 Wallet/MoneyRadar/Browser shadow/F4 shadow census. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave59-wallet-moneyradar-browser-f4-shadow');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave59-wallet-moneyradar-browser-f4-shadow.ts', 'w59');
const v = m.wave59Census();
check('wallet NO_WALLET_SUPPLIED NO_DATA never $0, no address invented, EXECUTE disabled, total null',
  v.wallet.state === 'NO_WALLET_SUPPLIED' && v.wallet.amount === 'NO_DATA'
  && v.wallet.addressInvented === false && v.wallet.executeState === 'DISABLED'
  && v.wallet.total === null);
check('MoneyRadar cap PREPARED, past-cap all capped',
  v.moneyRadar.cap === 'PREPARED' && v.moneyRadar.pastCapAllCapped === true);
check('browser shadow only: no live fetch, allowed never true, partition exact',
  v.browser.liveFetch === 'NOT_PERFORMED_SHADOW_ONLY' && v.liveFetch === false
  && v.browser.allowedTrue === 0 && v.browser.liveFetchClaimed === 0
  && v.browser.partitionExact === true);
check('F4 shadow: enforcement/gate/dual-write OFF, no-input ledger honest',
  v.f4.mode === 'SHADOW_READ_ONLY_PREP' && v.f4.enforcement === false
  && v.f4.gate === false && v.f4.dualWrite === false
  && v.f4.ledgerState === 'NO_INPUT_SUPPLIED');
const hostile = m.wave59Census({
  wave45: { shadowRecords: [{ verdict: 'WOULD_ALLOW', allowed: true, liveFetch: true }],
    figureClaims: [{ state: 'MEASURED', amount: 5, freshness: 'FRESH', claimedReturnFigure: '9%' }] },
  evidence: { browser: { decisions: ['WOULD_ALLOW'], liveFetchClaimed: true },
    ledger: { authenticated: false, records: [{ attested: true }, { attested: false, secretShaped: true }] } },
});
check('hostile claims defected: allowed/live-fetch/unauthenticated/secret-shaped',
  hostile.violations.some((x) => x.includes('allowed-true'))
  && hostile.violations.some((x) => x.includes('live-fetch'))
  && hostile.defects.length >= 2
  && hostile.f4.ledgerRecords.REFUSED_SECRET_SHAPED === 1
  && hostile.f4.ledgerRecords.HASH_CHAIN_ATTESTED === 0);
check('violations empty on honest default, DISABLED/NOT_ACTIVATED, no fetch, doc honest',
  v.violations.length === 0 && v.execution === 'DISABLED' && v.canExecute === false
  && v.runtimeActivation === 'NOT_ACTIVATED' && fetchCalls === 0
  && read('docs/WAVE59-WALLET-MONEYRADAR-BROWSER-F4-SHADOW-2026-12-16.md').includes('e95dee7'),
  v.violations.join(','));
finish(report());
