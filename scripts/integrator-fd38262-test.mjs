// Integrator fd38262: lane04/12/14/17/18 server fixes, fake fetch only.
import assert from 'node:assert/strict';
import { PROVIDER_BUDGETS } from '../netlify/functions/mti6-proxy-guard.mjs';
import { handleLifiQuote, handleRelayQuote } from '../netlify/functions/mti6-proxy-freequeue.mjs';
import { handleCamerasNyc } from '../netlify/functions/mti6-proxy-cameras.mjs';
import { validateSessionPolicy, KNOWN_STRATEGY_IDS } from '../netlify/functions/mti6-proxy-session-policy.mjs';
import { createFlashGate } from '../netlify/functions/mti6-proxy-flash-gate.mjs';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
// lane04: doc/code agree 16+4=20
ok(PROVIDER_BUDGETS.assemblyai.perDay === 16 && PROVIDER_BUDGETS.assemblyai.reservePerDay === 4, 'assemblyai 16+4');
// lane12: zero address refused, zero upstream
let calls = 0; const fake = async () => { calls++; throw new Error('must not call'); };
const zero = '0x' + '0'.repeat(40);
let r = await handleLifiQuote({ fromChain: 1, toChain: 1, fromToken: 'ETH', toToken: 'USDC', fromAmount: '1000', fromAddress: zero }, 'k', fake);
ok(r.status === 400 && calls === 0, 'lifi zero refused no upstream');
r = await handleRelayQuote({ user: zero, originChainId: 1, destinationChainId: 1, originCurrency: zero, destinationCurrency: zero, amount: '1000' }, 'k', fake);
ok(r.status === 400 && calls === 0, 'relay zero user refused');
// lane14: NYCDOT BLOCKED_AGREEMENT, no fetch (global fetch would be network; handler returns before it)
r = await handleCamerasNyc({});
ok(r.status === 403 && (await r.text()).includes('BLOCKED_AGREEMENT'), 'cameras.nyc blocked agreement');
// lane17: known ids 63, fake rejected, kind case, activity string, REAL label
ok(KNOWN_STRATEGY_IDS.size === 63, '63 known strategy ids');
const base = { sessionId: 'S1', strategyId: 'STR-ARB-XDEX-001', arena: 'A', mode: 'PAPER', kind: 'arb', tier: 'major',
  trigger: { human: 'x', value: 1 }, caps: { perTradeUsd: 2, sessionUsd: 4, dayUsd: 5, totalUsd: 10 },
  slipBps: 10, impactBps: 10, liquidityUsd: 100000, oracleAgeSec: 5, costUsd: 1,
  spentSessionUsd: 0, spentDayUsd: 0, spentTotalUsd: 0, approval: 'L0',
  now: 2000, expiresAt: 9999999, trades: 0, maxTrades: 5, cooldownSec: 300, lastTradeAt: 0,
  oracle: { provider: 'chainlink', ageSec: 5, devBps: 10, confBps: 10, heartbeatSec: 60 } };
ok(validateSessionPolicy(base).ok === true, 'base PAPER ok');
ok(validateSessionPolicy({ ...base, strategyId: 'STR-FAKE-999' }).reasons.includes('UNKNOWN_STRATEGY_ID'), 'fake strategy rejected');
ok(validateSessionPolicy({ ...base, kind: 'Flash', mode: 'REAL', approval: 'L3', signed: true, killHalted: false }).reasons.includes('FLASH_HALTED'), 'Flash case bypass closed');
ok(validateSessionPolicy({ ...base, activityId: '8' }).reasons.includes('BAD_ACTIVITY_ID'), 'string activityId rejected');
const real = validateSessionPolicy({ ...base, mode: 'REAL', approval: 'L3', signed: true, killHalted: false });
ok(real.audit.decision === 'ALLOW_REAL_VALIDATION_ONLY' && real.executed === false, 'REAL audit label, executed false');
// lane18: sub-cent rounds up (gate HALTED by default; authorize still rejects)
const g = createFlashGate(); const tap = g.issueTap();
r = g.authorize({ tapId: tap, costUsd: 0.004, forkSimPassed: true });
ok(r.ok === false && r.reason === 'KILL_HALTED' && g.status().spentUsd === 0, 'flash HALTED $0');
console.log(`integrator-fd38262-test: ${n}/${n} pass`);
