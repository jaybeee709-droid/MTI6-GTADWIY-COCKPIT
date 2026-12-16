// Wave21 wallet read-set cross-consistency: amount==rawUnits at
// seam decimals, https source, known seam pair, same-height
// agreement, no height regression, never summed, EXECUTE disabled.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const W = await loadBundled('src/wallet-pipeline.ts', 'w21-wallet');
const { check, report } = makeChecks('wave21-wallet-readset');
const now = 1_700_000_000_000;
const eth = (over) => ({ state: 'MEASURED', network: 'Ethereum', symbol: 'ETH', amount: '1.5', rawUnits: '1500000000000000000', height: 100, fetchedAt: now - 1000, freshness: 'FRESH', source: 'https://ethereum-rpc.publicnode.com', note: 'measured', ...over });
const sol = { state: 'MEASURED', network: 'Solana', symbol: 'SOL', amount: '2', rawUnits: '2000000000', height: 50, fetchedAt: now - 1000, freshness: 'FRESH', source: 'https://api.mainnet-beta.solana.com', note: 'measured' };
const nc = { state: 'NOT_CONNECTED', network: 'Base', symbol: 'ETH', amount: null, rawUnits: null, height: null, fetchedAt: null, freshness: 'UNKNOWN', source: 'none', note: 'no address' };
const clean = W.auditWalletReadSetDepth([eth({}), sol, nc], now);
check('honest set clean + census', clean.violations.length === 0 && clean.honest === 3 && clean.byState.MEASURED === 2 && clean.byState.NOT_CONNECTED === 1, clean.violations.join(';'));
check('total never summed, EXECUTE disabled, no address invented', clean.total === null && clean.totalState === 'NOT_SUMMED' && clean.canExecute === false && clean.executeState === 'DISABLED' && clean.addressInvented === false);
check('trailing-zero amount still agrees with rawUnits', W.auditWalletReadSetDepth([eth({ amount: '1.500' })], now).violations.length === 0);
check('amount/rawUnits disagreement named', W.auditWalletReadSetDepth([eth({ amount: '1.6' })], now).violations.some((v) => v.startsWith('amount-rawUnits-disagree')));
check('solana 9-decimal disagreement named', W.auditWalletReadSetDepth([{ ...sol, rawUnits: '2000000000000000000' }], now).violations.some((v) => v.startsWith('amount-rawUnits-disagree')));
check('http source named', W.auditWalletReadSetDepth([eth({ source: 'http://example.test' })], now).violations.some((v) => v.startsWith('measured-source-not-https')));
check('unknown network + symbol mismatch named', (() => { const v = W.auditWalletReadSetDepth([eth({ network: 'Nowhere' }), eth({ network: 'Polygon', symbol: 'ETH', fetchedAt: now - 2000 })], now).violations; return v.some((x) => x.startsWith('unknown-network')) && v.some((x) => x.startsWith('symbol-mismatch')); })());
check('same-height conflict named', W.auditWalletReadSetDepth([eth({}), eth({ amount: '2', rawUnits: '2000000000000000000', fetchedAt: now - 500 })], now).violations.some((v) => v.startsWith('same-height-amount-conflict')));
check('height regression named', W.auditWalletReadSetDepth([eth({ height: 101, fetchedAt: now - 5000, freshness: 'FRESH' }), eth({ height: 100, fetchedAt: now - 1000 })], now).violations.some((v) => v.startsWith('height-regression')));
check('forged single read quarantined, not in census', (() => { const d = W.auditWalletReadSetDepth([eth({ canExecute: true })], now); return d.quarantined === 1 && d.honest === 0; })());
check('measured zero set clean, distinct from NO_DATA', W.auditWalletReadSetDepth([eth({ amount: '0', rawUnits: '0' })], now).violations.length === 0);
check('pipeline self-check still clean', W.walletPipelineViolations().length === 0);
finish(report());
