/* Lane11 flash gate/evaluator truth. Offline, HALTED, $0. */
import assert from 'node:assert';
import { createDurableFlashGate } from '../netlify/functions/mti6-proxy-flash-gate.mjs';
import * as F from '../src/flash-loan-infra.ts';
let n = 0; const t = (c, m) => { assert(c, m); n++; };
// Read error + write ok must NOT wipe/init: no write attempted, fail closed.
let writes = 0;
const readErr = await createDurableFlashGate(
  { getJSON: async () => { throw new Error('down'); }, setJSON: async () => { writes++; } });
t(readErr.status().label === 'STORE_UNAVAILABLE_FAIL_CLOSED' && readErr.status().durable === false, 'read error fail closed');
t(writes === 0, 'read error never writes over state');
t((await readErr.authorize({ tapId: 'x', costUsd: 1, forkSimPassed: true })).ok === false, 'read error authorize rejected');
// Corrupt state fails closed, no reset write.
writes = 0;
const corrupt = await createDurableFlashGate(
  { getJSON: async () => ({ halted: 'yes', spentUsd: -5, audit: 'x', tapHashes: [] }),
    setJSON: async () => { writes++; } });
t(corrupt.status().label === 'STORE_CORRUPT_FAIL_CLOSED' && writes === 0, 'corrupt fail closed no wipe');
// Read-only status on absent key never initializes.
writes = 0;
const ro = await createDurableFlashGate(
  { getJSON: async () => null, setJSON: async () => { writes++; } }, { readOnly: true });
t(ro.status().halted === true && writes === 0, 'status read-only');
// Evaluator truth: NC provider + docs fee + MEV NC are warnings, never silent.
const base = { providerId: 'balancer-v2', principalUsd: 1000, grossProfitUsd: 8, dexFeeUsd: 1.2,
  slippageUsd: .8, gasUsd: .4, oracleAgeSec: 5, liquidityUsd: 50000, killHalted: false, forkSimPassed: true };
const d = F.evaluateFlashRoute(base);
t(d.providerStatus === 'NOT_CONNECTED' && d.feeProvenance === 'DOCS_ASSERTED_UNMEASURED' && d.mev === 'NOT_CONNECTED', 'truth fields');
t(d.warnings.includes('PROVIDER_NOT_CONNECTED') && d.warnings.includes('MEV_NOT_CONNECTED_ZERO_ASSUMED'), 'warnings present');
t(F.evaluateFlashRoute({ ...base, principalUsd: 1e9, liquidityUsd: 2e9 }).reasons.includes('PRINCIPAL_OVER_PAPER_BOUND_100K'), 'principal bound');
t(F.evaluateFlashRoute({ ...base, mevCostUsd: 5 }).totalCostUsd > d.totalCostUsd, 'mev cost counted');
t(F.evaluateFlashRoute({ ...base, chain: 'solana' }).reasons.includes('CHAIN_NOT_SUPPORTED_BY_PROVIDER'), 'chain bound');
console.log(`flash-truth: ${n}/${n} passed`);
