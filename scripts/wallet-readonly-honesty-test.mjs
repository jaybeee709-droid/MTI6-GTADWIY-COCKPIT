/* Wallet read-only honesty checker (Wave 8 W8-1).
 * Pins the tamper/storage honesty wall: persisted or caller-supplied
 * wallet state can never invent a balance (NO_DATA/UNKNOWN, never
 * $0.00 or a stored number), a connection, signing authority, a key
 * value, or an address. EXECUTE stays disabled (CAN_EXECUTE=false,
 * no canExecuteTransaction implementation), NOT_CONNECTED is exact,
 * and this slice adds no network call. All addresses below are
 * synthetic test vectors, never a recorded owner address.
 * Run: node scripts/wallet-readonly-honesty-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const W = await loadBundled('src/wallet-strategy.ts', 'wallet-strategy-w8');
const P = await loadBundled('src/wallet-pipeline.ts', 'wallet-pipeline-w8');
const { check, report } = makeChecks('Wallet Read-Only Honesty W8-1');

const logic = readFileSync('src/wallet-strategy.ts', 'utf8');
const evm = '0x' + 'aB'.repeat(20);
const sol = '11111111111111111111111111111111';

/* EXECUTE disabled by design */
check('CAN_EXECUTE false + EXECUTE DISABLED, ladder ends OWNER_APPROVAL',
  P.CAN_EXECUTE === false && P.EXECUTE_STATE === 'DISABLED'
  && P.WALLET_LADDER.at(-1) === 'OWNER_APPROVAL');
check('no canExecuteTransaction implementation to flip',
  !/function\s+canExecuteTransaction|canExecuteTransaction\s*=\s*\(|canExecuteTransaction\s*:\s*\(/.test(logic));
check('this slice adds no network call / signing path in wallet-strategy',
  !/fetch\s*\(|XMLHttpRequest|WebSocket|eth_send|signTransaction|sendTransaction/.test(logic));

/* registry: stored claims are re-derived, never trusted */
const tampered = W.sanitizeRegistry([{
  id: 'x', label: 'Main', publicAddress: evm, kind: 'SOLANA',
  networks: ['FakeChain'], layer: 'OPERATIONS', status: 'CONNECTED',
  balanceUsd: 12345, balanceState: 'MEASURED', kyc: 'KYC_DONE',
  readers: ['EVIL_BOT'], addedAt: 42, privateKey: 'nope', score: 99,
}]);
check('tampered entry: balance UNKNOWN/null, WATCH_ONLY, derived networks/readers/kind',
  tampered.length === 1 && tampered[0].balanceUsd === null
  && tampered[0].balanceState === 'UNKNOWN' && tampered[0].status === 'WATCH_ONLY'
  && tampered[0].kind === 'EVM' && tampered[0].networks.length === 7
  && !tampered[0].networks.includes('FakeChain')
  && tampered[0].readers.length === 13 && !tampered[0].readers.includes('EVIL_BOT')
  && tampered[0].kyc === 'SELF_CUSTODY_NO_KYC');
check('extra fields (key/score) dropped from sanitized entry',
  !('privateKey' in tampered[0]) && !('score' in tampered[0]));
check('NOT_CONNECTED status preserved exactly, never upgraded',
  W.sanitizeRegistry([{ publicAddress: sol, status: 'NOT_CONNECTED' }])[0].status === 'NOT_CONNECTED'
  && W.WALLET_LAYERS.find((l) => l.id === 'OPERATIONS').status === 'NOT_CONNECTED');
check('secret/invalid addresses dropped, duplicates collapsed case-insensitively',
  W.sanitizeRegistry([
    { publicAddress: 'a'.repeat(64) },
    { publicAddress: 'word '.repeat(12).trim() },
    { publicAddress: 'not-an-address!' },
    { publicAddress: evm }, { publicAddress: evm.toLowerCase() },
    null, 'junk', 42,
  ]).length === 1);
check('secret-shaped label neutralised, normal label kept',
  W.sanitizeRegistry([{ publicAddress: evm, label: 'b'.repeat(64) }])[0].label === 'EVM wallet'
  && W.sanitizeRegistry([{ publicAddress: evm, label: 'Rabby main' }])[0].label === 'Rabby main');
check('empty registry stays empty (no invented address)',
  W.sanitizeRegistry([]).length === 0 && W.sanitizeRegistry(undefined).length === 0
  && W.loadRegistry().length === 0);

/* registry persistence round-trip through save/load */
const saved = W.saveRegistry([{ ...tampered[0], balanceUsd: 777, status: 'CONNECTED' }]);
check('saveRegistry sanitizes before persisting; load returns UNKNOWN/null',
  saved[0].balanceUsd === null && W.loadRegistry()[0].balanceUsd === null
  && W.loadRegistry()[0].status === 'WATCH_ONLY'
  && !localStorage.getItem('mti6_wallet_registry_v1').includes('777'));
localStorage.setItem('mti6_wallet_registry_v1', '{broken json');
check('corrupt registry storage loads as empty, not invented', W.loadRegistry().length === 0);

/* authority: forbidden grants cannot be saved or loaded */
const auth = W.saveAuthority({
  master: 'OWNER_UNLOCKED',
  grants: { JUDAH: { SIGN: true, MOVE_MONEY: true, PREPARE: true }, EVIL_BOT: { WATCH: true } },
});
check('saveAuthority strips forbidden + non-canonical, keeps grantable PREPARE',
  W.botMay(auth, 'JUDAH', 'PREPARE') && !W.botMay(auth, 'JUDAH', 'SIGN')
  && !W.botMay(auth, 'JUDAH', 'MOVE_MONEY') && !('EVIL_BOT' in auth.grants)
  && !localStorage.getItem('mti6_financial_authority_v1').includes('SIGN'));
check('forbidden-only authority saves/loads LOCKED / OFF',
  W.saveAuthority({ master: 'OWNER_UNLOCKED', grants: { JUDAH: { BROADCAST: true } } }).master === 'LOCKED'
  && W.loadAuthority().master === 'LOCKED');

/* vault cards: names only, whitelisted status/visibility */
const cards = W.saveVaultCards([
  { id: 'a', keyName: 'MTI6_X_KEY', group: 'G', tags: ['Ok Tag!'], pinned: true, order: 0, status: 'PLACED', visibility: 3 },
  { id: 'b', keyName: 'MTI6_Y_KEY', value: 'secret-value', status: 'PLACED', visibility: 4 },
  { id: 'c', keyName: 'MTI6_Z_KEY', status: 'CONNECTED', visibility: 99, extra: 1 },
]);
check('vault save drops value-bearing card, whitelists status/visibility, drops extras',
  cards.length === 2 && cards[1].status === 'UNKNOWN' && cards[1].visibility === 1
  && !('extra' in cards[1])
  && !localStorage.getItem('mti6_vault_district_v1').includes('secret-value'));
localStorage.setItem('mti6_vault_district_v1', 'not-a-list');
check('corrupt vault storage loads empty, never re-seeded PLACED claims',
  W.loadVaultCards().length === 0);

/* safeguards + unsigned intent honesty */
check('negative/NaN USD amount = UNKNOWN highest safeguards, never $0 treatment',
  [-1, NaN, Infinity].every((v) => {
    const s = W.safeguardsForAmount(v);
    return s.walletSignature && s.passkey && s.hardwareConfirmation;
  }));
const intent = W.preparePaymentIntent({ toPublicAddress: evm, amount: '25.5', asset: 'USDC', amountUsd: -5 });
check('intent amountUsd negative normalised to null (UNKNOWN), still PREPARED_UNSIGNED',
  'intent' in intent && intent.intent.amountUsd === null
  && intent.intent.state === 'PREPARED_UNSIGNED' && intent.intent.botCanSign === false
  && intent.intent.safeguards.hardwareConfirmation === true);
check('intent rejects non-decimal amounts (hex/exponent/grouped/negative)',
  ['0x10', '1e3', '1,000', '-1', '.5', ''].every(
    (a) => 'error' in W.preparePaymentIntent({ toPublicAddress: evm, amount: a, asset: 'ETH' })));

check('honesty self-check clean', W.walletStrategyViolations().length === 0,
  W.walletStrategyViolations().join('; '));

report();
