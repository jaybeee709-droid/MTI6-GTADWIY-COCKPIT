// Wave12 wallet read-only honesty: read-time quarantine of
// stored/relayed balance reads. EXECUTE disabled, no address
// invented or adopted, UNKNOWN never a figure.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const W = await loadBundled('src/wallet-pipeline.ts', 'w12-wallet');
const { check, report } = makeChecks('wave12-wallet-readonly');
const now = 1_700_000_000_000;
const measured = { state: 'MEASURED', network: 'Ethereum', symbol: 'ETH', amount: '1.5', rawUnits: '1500000000000000000', height: 100, fetchedAt: now - 1000, freshness: 'FRESH', source: 'https://ethereum-rpc.publicnode.com', note: 'measured' };
const notConn = { state: 'NOT_CONNECTED', network: 'Base', symbol: 'ETH', amount: null, rawUnits: null, height: null, fetchedAt: null, freshness: 'UNKNOWN', source: 'none', note: 'no address' };
const forged = [
  { ...measured, network: 'A', amount: null },
  { ...measured, network: 'B', amount: '-1' },
  { ...measured, network: 'C', fetchedAt: now + 60_000 },
  { ...measured, network: 'D', freshness: 'STALE' },
  { ...measured, network: 'E', source: 'none' },
  { ...measured, network: 'F', height: 1.5 },
  { ...notConn, network: 'G', amount: '0' },
  { ...notConn, network: 'H', fetchedAt: now, freshness: 'FRESH' },
  { ...measured, network: 'I', canExecute: true },
  { ...measured, network: 'J', address: '0x0000000000000000000000000000000000000000' },
  { ...measured, network: 'K', privateKey: 'x' },
  { ...measured }, // duplicate of honest measured
  'not-a-record',
  { ...measured, network: 'L', state: 'EXECUTED' },
];
const audit = W.auditWalletReads([measured, notConn, ...forged], now);
check('honest measured + NOT_CONNECTED pass', audit.honest.length === 2);
check('every forged read quarantined + counted', audit.quarantined.length === forged.length && audit.checked === forged.length + 2);
check('quarantine reasons named, values not echoed', audit.quarantined.every((q) => q.reasons.length > 0) && !JSON.stringify(audit.quarantined).includes('0x0000'));
check('EXECUTE disabled in audit envelope', audit.canExecute === false && audit.executeState === 'DISABLED' && W.CAN_EXECUTE === false);
check('no address invented', audit.addressInvented === false);
check('measured zero is a string fact, distinct from NO_DATA', W.auditWalletReads([{ ...measured, amount: '0', rawUnits: '0' }], now).honest.length === 1);
let fetches = 0;
const countingFetch = async () => { fetches += 1; throw new Error('must not fetch'); };
const noAddr = await W.readEvmNativeBalance(W.EVM_CHAIN_SEAMS[0], null, countingFetch, now);
check('no address => NOT_CONNECTED, zero network', noAddr.state === 'NOT_CONNECTED' && noAddr.amount === null && fetches === 0);
const badAddr = await W.readEvmNativeBalance(W.EVM_CHAIN_SEAMS[0], 'not-an-address', countingFetch, now);
check('malformed address refused before network', badAddr.state === 'NO_DATA' && badAddr.amount === null && fetches === 0);
const noSol = await W.readSolanaNativeBalance(null, countingFetch, now);
check('no Solana address => NOT_CONNECTED, zero network', noSol.state === 'NOT_CONNECTED' && fetches === 0);
check('ladder tops at OWNER_APPROVAL, EXECUTE disabled', W.WALLET_LADDER[W.WALLET_LADDER.length - 1] === 'OWNER_APPROVAL' && !W.WALLET_LADDER.includes('EXECUTE'));
check('pipeline self-check clean', W.walletPipelineViolations().length === 0, W.walletPipelineViolations().join(';'));
finish(report());
