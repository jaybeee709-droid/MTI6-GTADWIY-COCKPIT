/* Lane19 flash gate/receiver/fork hardening. Offline mocks, HALTED, $0.
   Seeded unhalted states exist only in these mocks to prove fail-closed
   accounting; gateway still exposes only flash.status read-only. */
import assert from 'node:assert';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createDurableFlashGate } from '../netlify/functions/mti6-proxy-flash-gate.mjs';
let n = 0; const t = (c, m) => { assert(c, m); n++; };
const hash = (x) => createHash('sha256').update(x).digest('hex').slice(0, 16);
const store = (init) => { let s = init ? JSON.parse(JSON.stringify(init)) : null;
  return { getJSON: async () => s && JSON.parse(JSON.stringify(s)),
    setJSON: async (k, v) => { s = JSON.parse(JSON.stringify(v)); }, peek: () => s }; };

// Corrupt audit chain / sub-cent spent / bad tap hash all fail closed, no wipe.
for (const bad of [
  { halted: true, spentUsd: 0, audit: [{ seq: 1, kind: 'INIT', detail: 'x', prev: 'GENESIS', hash: 'deadbeefdeadbeef' }], tapHashes: [] },
  { halted: true, spentUsd: 0.004, audit: [], tapHashes: [] },
  { halted: true, spentUsd: 0, audit: [], tapHashes: ['not-hex'] },
  { halted: true, spentUsd: 0, audit: [{ seq: 2, kind: 'INIT', detail: 'x', prev: 'GENESIS', hash: hash('GENESISINITx') }], tapHashes: [] },
]) {
  const st = store(bad); const g = await createDurableFlashGate(st);
  t(g.status().label === 'STORE_CORRUPT_FAIL_CLOSED' && g.status().halted === true, 'corrupt fails closed');
  t(JSON.stringify(st.peek()) === JSON.stringify(bad), 'corrupt state never wiped');
}
// Valid chain accepted; status truth: HALTED label, no CAS, authorize unexposed.
const okState = { halted: true, spentUsd: 0, tapHashes: [hash('tap1')],
  audit: [{ seq: 1, kind: 'INIT', detail: 'x', prev: 'GENESIS', hash: hash('GENESISINITx') }] };
const g1 = await createDurableFlashGate(store(okState));
t(g1.status().label === 'PAPER_ONLY_DURABLE_HALTED' && g1.status().cas === false
  && g1.status().authorizeExposed === false, 'halted status truth');
// Seeded-unhalted mock label must not claim HALTED.
const g2 = await createDurableFlashGate(store({ ...okState, halted: false }));
t(g2.status().label === 'PAPER_ONLY_DURABLE_UNHALTED_NOT_EXPOSED', 'unhalted label truth');
// Reject-path save failure: rollback, tap not consumed in memory, store untouched.
let failSave = true; const backing = store(okState);
const flaky = { getJSON: backing.getJSON,
  setJSON: async (k, v) => { if (failSave) throw new Error('down'); return backing.setJSON(k, v); } };
const g3 = await createDurableFlashGate(flaky);
const r1 = await g3.authorize({ tapId: 'tap1', costUsd: 1, forkSimPassed: true });
t(r1.ok === false && r1.reason === 'STORE_UNAVAILABLE_FAIL_CLOSED' && r1.originalReason === 'KILL_HALTED', 'reject save-fail fail-closed');
t(g3.status().auditEntries === 1, 'reject save-fail rolled back audit');
failSave = false;
const r2 = await g3.authorize({ tapId: 'tap1', costUsd: 1, forkSimPassed: true });
t(r2.reason === 'KILL_HALTED', 'tap still valid after rollback (not replay-consumed)');
// Success-path save failure (seeded unhalted mock): spent rolled back, $0 recorded.
failSave = true; const backing2 = store({ ...okState, halted: false });
const g4 = await createDurableFlashGate({ getJSON: backing2.getJSON,
  setJSON: async (k, v) => { if (failSave) throw new Error('down'); return backing2.setJSON(k, v); } });
const r3 = await g4.authorize({ tapId: 'tap1', costUsd: 0.004, forkSimPassed: true });
t(r3.ok === false && g4.status().spentUsd === 0 && backing2.peek().spentUsd === 0, 'success save-fail rollback $0');
// Sub-cent still ceils to 1 cent when save works (seeded unhalted mock, PAPER).
failSave = false;
const r4 = await g4.authorize({ tapId: 'tap1', costUsd: 0.004, forkSimPassed: true });
t(r4.ok === true && r4.spentUsd === 0.01 && r4.executed === false, 'sub-cent ceils, executed false');
// Receiver source guards (NOT compiled: no solc/forge on box, design only).
const sol = readFileSync(new URL('../contracts/Mti6FlashReceiver.sol', import.meta.url), 'utf8');
for (const s of ['assetAllowlist[assets[0]]', 'deadline > block.timestamp + 10 minutes',
  'minProfit == 0', '_pool == address(0)', 'approve(pool, 0)', 'emit RouterSet',
  'before + premiums[0] + minProfit', 'NOT DEPLOYED, NOT AUDITED'])
  t(sol.includes(s), `receiver has ${s}`);
t(!/function initiate|flashLoan\(/.test(sol), 'receiver still cannot initiate (by design)');
// Fork probe: presence is not a pass.
const probe = JSON.parse(execFileSync('node', ['scripts/flash-fork-readiness.mjs'], { encoding: 'utf8' }));
t(probe.forkSimPassed === false && probe.executed === false && probe.archiveRpc === 'UNMEASURED', 'fork probe truth');
console.log(`flash-lane19: ${n}/${n} passed`);
