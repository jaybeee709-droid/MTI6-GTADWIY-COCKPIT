import assert from 'node:assert';
import * as R from '../netlify/functions/mti6-registry-validator.mjs';
let n = 0; const t = (c, m) => { assert(c, m); n++; };

// Sub-activity fill: 60 major x 3 = 180, distinct, honest labels.
t(R.SUB_TABLE.length === 60, '60 activities');
t(R.SUB_ACTIVITIES.length === 180, '180 subs');
t(new Set(R.SUB_ACTIVITIES.map(s => s.id)).size === 180, 'distinct sub ids');
t(new Set(R.SUB_ACTIVITIES.map(s => s.activityId)).size === 60, 'all 60 covered');
for (let a = 1; a <= 60; a++) t(R.subsForActivity(a).length === 3, '3 subs act ' + a);
t(R.SUB_ACTIVITIES.every(s => s.execution === 'NOT_CONNECTED' && s.status === 'PAPER'), 'no fake live');
t(R.SUB_ACTIVITIES.every(s => s.canonical === 'PROPOSED_V1'), 'proposed not canonical-claimed');
t(R.SUB_ACTIVITIES.every(s => s.humanSignature === true), 'signature default');
t(R.SUB_ACTIVITIES.every(s => s.caps.perTradeUsd === 2 && s.caps.sessionUsd === 4
  && s.caps.dayUsd === 5 && s.caps.totalUsd === 10), 'caps 2/4/5/10');
t(R.subsForActivity(8).every(s => s.approval === 'L3'), 'flash subs L3');
t(R.subsForActivity(25).every(s => s.approval === 'L3'), 'bridge subs L3');
t(R.subsForActivity(1).every(s => s.approval === 'L0'), 'spot subs L0 paper');
t(R.lookupSub('SUB-08-1-fork-simulation').activity === 'Flash loans', 'lookup');
t(R.lookupSub('nope') === null, 'unknown null');
t(R.subCoverage().subActivities === 180, 'coverage');

// Hardened validator: valid PAPER baseline passes, executed always false.
const known = new Set(['STR-ARB-XDEX-001']);
const base = { sessionId:'SES-1', strategyId:'STR-ARB-XDEX-001', activityId:6, arena:'A',
  mode:'PAPER', kind:'arb', tier:'major', trigger:{human:'spread',value:80},
  oracle:{provider:'chainlink',devBps:10,confBps:10},
  caps:{perTradeUsd:2,sessionUsd:4,dayUsd:5,totalUsd:10},
  slipBps:10, impactBps:10, liquidityUsd:100000, oracleAgeSec:5, costUsd:1,
  spentSessionUsd:0, spentDayUsd:0, spentTotalUsd:0, approval:'L0',
  now:2000, expiresAt:999999, trades:0, maxTrades:5, cooldownSec:300, lastTradeAt:0 };
const v = p => R.validateSessionPolicyV2({ ...base, ...p }, known);
t(v({}).ok && v({}).executed === false, 'paper baseline ok, never executes');
// Gaps in b5cad79 validator, now closed:
t(v({caps:{...base.caps,sessionUsd:5}}).reasons.includes('CAP_OVER_CEILING_sessionUsd'), 'session cap ceiling $4');
t(v({caps:{...base.caps,dayUsd:10}}).reasons.includes('CAP_OVER_CEILING_dayUsd'), 'day cap ceiling $5');
t(v({caps:{...base.caps,perTradeUsd:9}}).reasons.includes('CAP_OVER_CEILING_perTradeUsd'), 'per-trade ceiling $2');
t(v({spentSessionUsd:3.5}).reasons.includes('SESSION_CAP'), 'spent session checked');
t(v({spentDayUsd:4.5}).reasons.includes('DAY_CAP'), 'spent day checked');
t(v({spentTotalUsd:9.5}).reasons.includes('TOTAL_$10_CAP'), 'spent total $10');
t(v({slipBps:-5}).reasons.includes('SLIPPAGE_SHIELD'), 'negative slip rejected');
t(v({oracleAgeSec:-1}).reasons.includes('ORACLE_STALE'), 'negative oracle age rejected');
t(v({strategyId:'STR-FAKE-999'}).reasons.includes('UNKNOWN_STRATEGY_ID'), 'unknown STR rejected w/ allowlist');
t(v({oracle:{provider:'pyth',devBps:0,confBps:0}}).reasons.includes('ORACLE_NOT_CONNECTED'), 'pyth NOT_CONNECTED honest');
t(v({oracle:{provider:'pyth',devBps:0,confBps:0},oracleSimulated:true}).ok, 'paper simulated oracle labelled ok');
t(v({approval:'L9'}).reasons.includes('BAD_APPROVAL'), 'approval enum');
t(v({now:1000000}).reasons.includes('SESSION_EXPIRED'), 'expiry');
t(v({trades:5}).reasons.includes('MAX_TRADES'), 'max trades');
t(v({lastTradeAt:1000}).reasons.includes('COOLDOWN'), 'cooldown');
t(v({costUsd:NaN}).ok === false && v({costUsd:Infinity}).ok === false, 'non-finite cost');
t(v({caps:{perTradeUsd:4,sessionUsd:2,dayUsd:5,totalUsd:10}}).reasons.includes('CAP_ORDER'), 'cap ordering');
// L3 + signature + HALTED rules:
const real = v({mode:'REAL'});
t(real.reasons.includes('L3_DANIEL_APPROVAL_REQUIRED')
  && real.reasons.includes('HUMAN_WALLET_SIGNATURE_REQUIRED')
  && real.reasons.includes('KILL_HALTED'), 'real L3+sig+kill');
t(v({kind:'flash'}).reasons.includes('L3_DANIEL_APPROVAL_REQUIRED'), 'flash L3 paper');
t(v({kind:'flash',mode:'REAL',approval:'L3',signed:true,killHalted:false})
  .reasons.includes('FLASH_HALTED'), 'flash HALTED even L3+sig');
t(v({activityId:16}).reasons.includes('L3_DANIEL_APPROVAL_REQUIRED'), 'derivatives activity L3');
t(v({tier:'longtail',liquidityUsd:100000}).reasons.includes('L3_DANIEL_APPROVAL_REQUIRED'), 'longtail L3');
t(v({capChange:true}).reasons.includes('L3_DANIEL_APPROVAL_REQUIRED'), 'cap change L3');
t(v({mode:'REAL',approval:'L3',signed:true,killHalted:false}).ok, 'real passes validation only');
t(v({mode:'REAL',approval:'L3',signed:true,killHalted:false}).executed === false, 'still never executes');
console.log(`lane10-registry: ${n}/${n} passed`);
