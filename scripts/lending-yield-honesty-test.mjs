/* Lending/yield honesty checker (Wave 8 W8-3, 2026-12-15).
 *
 * Rules pinned here:
 *  R1 NOT_CONNECTED / NO_DATA rows carry no APY and no earnings
 *     figure; crypto earning rates stay NOT_CONNECTED.
 *  R2 OBSERVED rows need a sane APY + source + fetch time +
 *     window label, or they degrade to NO_DATA on display.
 *  R3 Garbage (negative / non-finite / over-500% APY, negative
 *     TVL, missing identity) is excluded by the yield/borrow
 *     parsers — never clamped, never repaired.
 *  R4 Freshness labels exact: LIVE/CACHED→CURRENT, STALE→STALE,
 *     NO_DATA/unknown→UNKNOWN; Pendle signals never hardcode
 *     CURRENT.
 *  R5 Observation only: no execution enabled on lending/yield
 *     surfaces; uncovered borrow legs read NOT_CONNECTED (no
 *     source wired), not NO_DATA.
 * Negative controls prove the checker fires on mutated rows.
 *
 * Run: node scripts/lending-yield-honesty-test.mjs
 * Auto-discovered by scripts/run-all-tests.mjs (*-test.mjs). */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  installLocalStorageShim, loadBundled, makeChecks, WORKTREE,
} from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('Lending/yield honesty (W8-3)');
const read = (p) => readFileSync(path.join(WORKTREE, p), 'utf8');

const H = await loadBundled('src/lending-yield-honesty.ts', 'w8-lending-honesty');
const D = await loadBundled('src/live-data-defillama.ts', 'w8-defillama');
const B = await loadBundled('src/live-data-borrow.ts', 'w8-borrow');

/* --- R1: NOT_CONNECTED registry carries no figure --- */
check('crypto earning registry non-empty', H.CRYPTO_EARNING_NOT_CONNECTED.length >= 4);
check('every crypto earning leg NOT_CONNECTED', H.CRYPTO_EARNING_NOT_CONNECTED.every((r) => r.state === 'NOT_CONNECTED'));
check('no APY/earnings derived for NOT_CONNECTED', H.CRYPTO_EARNING_NOT_CONNECTED.every((r) => r.apyPct === null && r.earnings === null));
check('registry observation-only, execution disabled', H.CRYPTO_EARNING_NOT_CONNECTED.every((r) => r.observationOnly === true && r.canExecute === false));
check('registry passes honesty checker', H.checkYieldHonesty(H.CRYPTO_EARNING_NOT_CONNECTED).length === 0,
  H.checkYieldHonesty(H.CRYPTO_EARNING_NOT_CONNECTED).join('; '));
check('NOT_CONNECTED display is the exact label', H.yieldRateDisplay(H.CRYPTO_EARNING_NOT_CONNECTED[0]) === 'NOT_CONNECTED');

/* --- R2: OBSERVED provenance requirements --- */
const observed = {
  id: 'x', label: 'X', state: 'OBSERVED', apyPct: 4.25, earnings: null,
  source: 'DefiLlama Yields', fetchedAt: 1765000000000, window: 'CURRENT',
  observationOnly: true, canExecute: false,
};
check('fully-provenanced OBSERVED displays figure', H.yieldRateDisplay(observed) === '4.25%');
check('OBSERVED without source degrades to NO_DATA', H.yieldRateDisplay({ ...observed, source: null }) === 'NO_DATA');
check('OBSERVED without fetch time degrades to NO_DATA', H.yieldRateDisplay({ ...observed, fetchedAt: null }) === 'NO_DATA');
check('OBSERVED without window degrades to NO_DATA', H.yieldRateDisplay({ ...observed, window: null }) === 'NO_DATA');
check('OBSERVED garbage APY degrades to NO_DATA', H.yieldRateDisplay({ ...observed, apyPct: -3 }) === 'NO_DATA');

/* --- negative controls: checker fires on dishonest rows --- */
check('checker fires: NOT_CONNECTED with APY',
  H.checkYieldHonesty([{ ...H.CRYPTO_EARNING_NOT_CONNECTED[0], apyPct: 5 }]).length > 0);
check('checker fires: derived earnings figure',
  H.checkYieldHonesty([{ ...observed, earnings: 12.5 }]).length > 0);
check('checker fires: execution enabled',
  H.checkYieldHonesty([{ ...observed, canExecute: true }]).length > 0);
check('checker fires: OBSERVED without provenance',
  H.checkYieldHonesty([{ ...observed, source: null, fetchedAt: null }]).length >= 2);

/* --- R3: sanity guard --- */
check('sane APY bounds', H.isSaneYieldPct(0) && H.isSaneYieldPct(500) && !H.isSaneYieldPct(-0.01)
  && !H.isSaneYieldPct(500.01) && !H.isSaneYieldPct(NaN) && !H.isSaneYieldPct(Infinity) && !H.isSaneYieldPct(null));
check('decimal→pct sane-or-null', H.saneDecimalToPctOrNull(0.0543) === 5.43
  && H.saneDecimalToPctOrNull(-0.01) === null && H.saneDecimalToPctOrNull(9) === null
  && H.saneDecimalToPctOrNull(null) === null);

/* --- R3: yield pool parser excludes garbage --- */
const pools = D.parseYieldPools({ data: [
  { project: 'aave-v3', symbol: 'USDC', chain: 'Ethereum', tvlUsd: 1e9, apy: 4.2, volumeUsd1d: null },
  { project: 'aave-v3', symbol: 'BAD', chain: 'Ethereum', tvlUsd: 9e9, apy: -2 },
  { project: 'kamino', symbol: 'SOL', chain: 'Solana', tvlUsd: 5e8, apy: 9999 },
  { project: 'compound-v3', symbol: 'USDC', chain: 'Base', tvlUsd: -100, apy: 3 },
  { project: 'aave-v2', chain: 'Ethereum', tvlUsd: 1e8, apy: 2 },
  { project: 'not-watched', symbol: 'XXX', chain: 'Ethereum', tvlUsd: 1e10, apy: 50 },
]});
check('parser keeps only the sane watched pool', pools.pools.length === 1 && pools.pools[0].symbol === 'USDC');
check('parser counts excluded garbage (4)', pools.excludedGarbage === 4, String(pools.excludedGarbage));
check('parser rejects non-payload', D.parseYieldPools(null) === null && D.parseYieldPools({}) === null);

/* --- R3: borrow parsers --- */
const kamino = B.parseKaminoReserves([
  { liquidityToken: 'USDC', reserve: 'r1', borrowApy: '0.0552', supplyApy: '0.0376', totalBorrowUsd: 100 },
  { liquidityToken: 'BAD', reserve: 'r2', borrowApy: '-0.01', supplyApy: '0.01', totalBorrowUsd: 999 },
  { liquidityToken: 'HUGE', reserve: 'r3', borrowApy: '42', supplyApy: null, totalBorrowUsd: 999 },
  { liquidityToken: 'NOSUPPLY', reserve: 'r4', borrowApy: '0.03', supplyApy: '-1', totalBorrowUsd: -5 },
]);
check('kamino drops negative/over-cap borrow reserves', kamino.length === 2);
check('kamino garbage supply reads NO_DATA (null), row kept',
  kamino.find((r) => r.token === 'NOSUPPLY').supplyApyPct === null);
check('kamino negative totalBorrow ranks last (0)', kamino.find((r) => r.token === 'NOSUPPLY').totalBorrowUsd === 0);
const morpho = B.parseMorphoApyAverages({
  borrow_apy_averages: { '24h': 0.0543 }, supply_apy_averages: { '24h': 0.0478 },
});
check('morpho averages parse verbatim', morpho.borrow24h === 0.0543 && morpho.supply24h === 0.0478);

/* --- R4: freshness exactness --- */
check('freshness mapping exact', H.freshnessFromObsStatus('LIVE') === 'CURRENT'
  && H.freshnessFromObsStatus('CACHED') === 'CURRENT'
  && H.freshnessFromObsStatus('STALE') === 'STALE'
  && H.freshnessFromObsStatus('NO_DATA') === 'UNKNOWN'
  && H.freshnessFromObsStatus('WHATEVER') === 'UNKNOWN');
const signals = read('src/money-radar-signals.ts');
check('Pendle signal freshness not hardcoded CURRENT', !/freshness: 'CURRENT'/.test(signals));
check('Pendle signal freshness from obs status', signals.includes('freshnessFromObsStatus(m.obsStatus)'));

/* --- R5: surface labels + observation only --- */
const panel = read('src/screens/LendingLivePanel.tsx');
check('uncovered borrow legs read NOT_CONNECTED', panel.includes('>NOT_CONNECTED</span>'));
check('personal crypto earnings NOT_CONNECTED on panel', panel.includes('PERSONAL CRYPTO EARNINGS: NOT_CONNECTED'));
check('panel execution disabled, read-only', panel.includes('EXECUTION IS DISABLED') && panel.includes('NO SUPPLY OR BORROW ACTION'));
check('borrow APYs never derived from supply (panel)', panel.includes('BORROW APYS ARE NEVER DERIVED FROM SUPPLY APYS'));
for (const f of ['src/lending-yield-honesty.ts', 'src/live-data-borrow.ts', 'src/screens/LendingLivePanel.tsx']) {
  const src = read(f);
  check(`${f}: no execution enabled`, !/canExecute\s*[:=]\s*true|CAN_EXECUTE\s*=\s*true/.test(src));
  check(`${f}: no APY×balance earnings derivation`, !/apy\w*\s*\*\s*\w*[Bb]alance|balance\w*\s*\*\s*\w*apy/i.test(src));
}

report();
