// Wave12 MoneyRadar/Opportunities/Lending observation quarantine:
// return/APY/score-carrying, future-dated, duplicate records are
// excluded + counted; PREPARED cap; no APY fabrication.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const S = await loadBundled('src/opportunity-scanner.ts', 'w12-scanner');
const H = await loadBundled('src/lending-yield-honesty.ts', 'w12-lending');
const { check, report } = makeChecks('wave12-moneyradar-observation');
const now = Date.now();
const sig = (over) => ({ id: 'ok', signalType: 'PRICE_SURGE', source: 'x', entity: 'BTC', asset: 'BTC', protocol: null, network: null, poolKey: null, radarType: 'Market', boardState: 'HOT', observedAt: now - 1000, evidence: ['e'], evidenceCount: 1, sourceCount: 1, supportStatus: 'OBSERVED', freshness: 'CURRENT', ...over });
localStorage.setItem('mti6_money_radar_signals_v1', JSON.stringify([
  sig({}), sig({ id: 'apy', apy: 42 }), sig({ id: 'ret', expectedReturn: 9 }),
  sig({ id: 'future', observedAt: now + 86_400_000 }), sig({}), sig({ id: 'score', score: 99 }),
]));
const opp = (over) => ({ id: 'ok', title: 'Recorded', pipelineState: 'PREPARED', createdAt: now - 1000, radar: { boardState: 'READY_FOR_REVIEW', evidenceCount: 1, sourceCount: 1, supportStatus: 'OBSERVED', freshness: 'CURRENT' }, ...over });
localStorage.setItem('mti6_opportunities_v1', JSON.stringify([
  opp({}), opp({ id: 'exec', pipelineState: 'EXECUTED' }),
  opp({ id: 'apy', apyPct: 12 }), opp({ id: 'future', createdAt: now + 86_400_000 }), opp({}),
]));
const board = S.scannerBoard(60);
check('only honest observations shown', board.entries.map((e) => e.id).sort().join() === 'opp-exec,opp-ok,sig-ok', board.entries.map((e) => e.id).join());
check('forged records quarantined + counted', board.quarantinedCount === 8, String(board.quarantinedCount));
check('past-cap candidate clamps PREPARED, never EXECUTED', board.entries.every((e) => e.pipelineStage !== 'EXECUTED') && board.entries.find((e) => e.id === 'opp-exec').pipelineStage === 'PREPARED');
check('no return/APY/score field on any entry', board.entries.every((e) => !('apy' in e) && !('return' in e) && !('score' in e)));
check('board checker clean', S.scannerObservationViolations(board).length === 0, S.scannerObservationViolations(board).join(';'));
check('checker flags future + duplicate entries', S.scannerObservationViolations({ ...board, entries: [...board.entries, { ...board.entries[0], observedAt: now + 86_400_000 }] }).length >= 2);
// Lending honesty depth
const observed = { id: 'a', label: 'A', state: 'OBSERVED', apyPct: 4.25, earnings: null, source: 'DefiLlama', fetchedAt: now - 1000, window: 'CURRENT', observationOnly: true, canExecute: false };
check('provenanced OBSERVED honest + displays', H.checkYieldHonesty([observed]).length === 0 && H.yieldRateDisplay(observed) === '4.25%');
check('future fetchedAt is not evidence', H.checkYieldHonesty([{ ...observed, fetchedAt: now + 60_000 }]).length > 0 && H.yieldRateDisplay({ ...observed, fetchedAt: now + 60_000 }) === 'NO_DATA');
check('whitespace source/window degrade to NO_DATA', H.yieldRateDisplay({ ...observed, source: '  ' }) === 'NO_DATA' && H.yieldRateDisplay({ ...observed, window: ' ' }) === 'NO_DATA');
check('NOT_CONNECTED carrying fetchedAt/window flagged', H.checkYieldHonesty([{ ...H.CRYPTO_EARNING_NOT_CONNECTED[0], fetchedAt: now, window: 'CURRENT' }]).length >= 2);
check('duplicate row ids flagged', H.checkYieldHonesty([observed, observed]).length > 0);
check('unknown state vocabulary flagged', H.checkYieldHonesty([{ ...observed, state: 'VERIFIED' }]).length > 0);
check('crypto earning rows still NOT_CONNECTED, no figure', H.CRYPTO_EARNING_NOT_CONNECTED.every((r) => r.state === 'NOT_CONNECTED' && r.apyPct === null && r.earnings === null && r.canExecute === false));
check('garbage APY excluded, never clamped', H.saneYieldPctOrNull(9999) === null && H.saneYieldPctOrNull(-1) === null && H.saneDecimalToPctOrNull(NaN) === null);
finish(report());
