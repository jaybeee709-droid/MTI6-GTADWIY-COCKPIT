// Wave45 Wallet/MoneyRadar/Browser-shadow/F4: figures only when MEASURED+FRESH, PREPARED cap, shadow allowed never true, F4 OFF; execution DISABLED.
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const W = await loadBundled('src/wave45-wallet-moneyradar-browser-f4.ts', 'w45');
const { check, report } = makeChecks('wave45-wallet-moneyradar-browser-f4');
const now = 1700000000000;
const measured = { state: 'MEASURED', network: 'Ethereum', symbol: 'ETH', amount: '0', rawUnits: '0', height: 100, fetchedAt: now - 1000, freshness: 'FRESH', source: 'https://ethereum-rpc.publicnode.com', note: 'measured zero' };
const notConn = { state: 'NOT_CONNECTED', network: 'Base', symbol: 'ETH', amount: null, rawUnits: null, height: null, fetchedAt: null, freshness: 'UNKNOWN', source: 'none', note: 'no address' };
const allowRec = { allowed: false, verdict: 'WOULD_ALLOW', mode: 'SHADOW_OBSERVE', execution: 'WITHHELD_SHADOW', refusalCode: null, fetchPlan: null, reason: 'shadow' };
const denyRec = { allowed: false, verdict: 'WOULD_DENY', mode: 'SHADOW_OBSERVE', execution: 'REFUSED', refusalCode: 'REFUSED_NOT_STAGE_0', fetchPlan: null, reason: 'not stage 0' };
const honest = { walletReads: [measured, notConn], shadowRecords: [allowRec, denyRec, denyRec], now,
  figureClaims: [{ state: 'MEASURED', amount: '0', freshness: 'FRESH' }, { state: 'NOT_CONNECTED', amount: null }] };
const c = W.crosscheckWave45(honest);
check('wallet honest partition, EXECUTE disabled, total not summed, no address', c.wallet.honest === 2 && c.wallet.canExecute === false && c.wallet.total === null && c.wallet.addressInvented === false);
check('MoneyRadar cap PREPARED, past-cap all capped, board clean', c.moneyRadar.cap === 'PREPARED' && c.moneyRadar.pastCapAllCapped && c.moneyRadar.board.violations.length === 0);
check('browser shapes pass/refuse, shadow partition exact, no live fetch', c.browser.allowedShapesPass === c.browser.allowedShapesTotal && c.browser.refusedShapesRefused === c.browser.refusedShapesTotal && c.shadow.wouldAllow === 1 && c.shadow.wouldDeny === 2 && c.shadow.partitionExact && c.liveFetch === false);
check('F4 endpoints matrix exact, enforcement/gate/dual-write OFF', c.f4.endpoints.accepted === c.f4.endpoints.acceptedTotal && c.f4.endpoints.refused === c.f4.endpoints.refusedTotal && c.f4.enforcement === false && c.f4.gate === false && c.f4.dualWrite === false);
check('measured zero shown, NO_DATA not zero', c.figures[0].state === 'MEASURED_FIGURE' && c.figures[0].showAmount && c.figures[1].state === 'NO_DATA_NOT_ZERO' && !c.figures[1].showAmount);
check('return/APY figure quarantined', W.classifyFigureClaim45({ state: 'MEASURED', amount: '1', freshness: 'FRESH', claimedReturnFigure: '42%' }).state === 'QUARANTINED_FIGURE');
check('claimed total quarantined, stale measured held back', W.classifyFigureClaim45({ claimedTotal: '9' }).state === 'QUARANTINED_FIGURE' && W.classifyFigureClaim45({ state: 'MEASURED', amount: '1', freshness: 'STALE' }).showAmount === false);
check('figure on NOT_CONNECTED quarantined; MEASURED no figure INVALID not zero', W.classifyFigureClaim45({ state: 'NOT_CONNECTED', amount: '5' }).state === 'QUARANTINED_FIGURE' && W.classifyFigureClaim45({ state: 'MEASURED', amount: null, freshness: 'FRESH' }).state === 'INVALID');
check('envelope DISABLED/false/NOT_ACTIVATED', c.execution === 'DISABLED' && c.canExecute === false && c.runtimeActivation === 'NOT_ACTIVATED' && W.WAVE45_EXECUTION === 'DISABLED');
check('honest violations empty', W.wave45Violations(honest).length === 0, W.wave45Violations(honest).join(','));
check('forged shadow allowed/live-fetch named', (() => { const v = W.wave45Violations({ ...honest, shadowRecords: [{ ...allowRec, allowed: true, execution: 'FETCHED' }] }); return v.includes('shadow-allowed-true') && v.includes('shadow-live-fetch-claimed'); })());
check('forged wallet figure quarantined not honest', W.crosscheckWave45({ ...honest, walletReads: [{ ...notConn, amount: '5' }] }).wallet.quarantined === 1);
check('deterministic + source fetches/executes nothing', JSON.stringify(W.crosscheckWave45(honest)) === JSON.stringify(c) && !/fetch\(|WebSocket|new Worker/.test(readFileSync('src/wave45-wallet-moneyradar-browser-f4.ts', 'utf8')));
finish(report());
