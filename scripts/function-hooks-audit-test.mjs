/* Function Hooks Audit test — plain node, no deps.
 * Run: node scripts/function-hooks-audit-test.mjs
 * Imports the TS registry directly (Node >= 22.18 type
 * stripping). Verifies every evidence path EXISTS on disk,
 * honesty invariants hold, and key audit findings stay
 * labelled NOT_CONNECTED / DISABLED. No network call. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as A from '../src/function-hooks-audit.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let n = 0;
const check = (name, fn) => { fn(); n += 1; console.log(`ok ${n} - ${name}`); };
const byId = Object.fromEntries(A.FUNCTION_HOOKS_AUDIT.map((r) => [r.id, r]));

check('all seven categories populated, registry validates clean', () => {
  assert.deepEqual(A.HOOK_CATEGORIES,
    ['API', 'RPC', 'HTTPS', 'SOCKET', 'WIRELESS', 'AUTH', 'STORAGE']);
  assert.deepEqual(A.functionHooksProblems(), []);
  const s = A.functionHooksSummary();
  assert.equal(s.total, A.FUNCTION_HOOKS_AUDIT.length);
  assert.equal(s.present + s.partial + s.missing, s.total);
  assert.equal(s.notConnected + s.recordedLiveNotRemeasured + s.localOnly, s.total);
  for (const c of A.HOOK_CATEGORIES) assert.ok(s.byCategory[c] >= 3, c);
});

check('every evidence path exists on disk (no invented files)', () => {
  for (const r of A.FUNCTION_HOOKS_AUDIT) {
    for (const p of r.evidence) assert.ok(existsSync(join(ROOT, p)), `${r.id}: ${p}`);
  }
});

check('execution DISABLED everywhere, canExecuteTransaction false', () => {
  assert.ok(A.FUNCTION_HOOKS_AUDIT.every((r) => r.execution === 'DISABLED'));
  assert.equal(A.AUDIT_EXECUTION, 'DISABLED');
  assert.equal(A.canExecuteTransaction(), false);
  assert.equal(byId['rpc.sign-send'].hook, 'MISSING');
  assert.equal(byId['rpc.sign-send'].connection, 'NOT_CONNECTED');
});

check('missing hooks are honestly NOT_CONNECTED with a named gap', () => {
  for (const id of ['api.sse-client', 'rpc.arrowrpc-candidate', 'https.cert-pinning',
    'socket.socketio', 'wireless.bluetooth-nfc-usb', 'wireless.wifi-scan',
    'auth.gateway-enforcement', 'auth.passkey-webauthn', 'storage.opfs-secure-enclave']) {
    assert.equal(byId[id].hook, 'MISSING', id);
    assert.equal(byId[id].connection, 'NOT_CONNECTED', id);
    assert.ok(byId[id].missing, id);
  }
  assert.match(byId['auth.gateway-enforcement'].missing, /authEnforced:false/);
});

check('present hook is not a connection: sockets/auth/storage stay unclaimed', () => {
  assert.equal(byId['socket.public-ws'].hook, 'PRESENT');
  assert.equal(byId['socket.public-ws'].connection, 'NOT_CONNECTED');
  assert.match(byId['socket.public-ws'].missing, /no auto-reconnect/);
  assert.equal(byId['auth.owner-lock'].connection, 'LOCAL_ONLY');
  assert.equal(byId['storage.localstorage'].connection, 'LOCAL_ONLY');
  assert.equal(byId['storage.netlify-blobs'].connection, 'NOT_CONNECTED');
  assert.equal(byId['wireless.tailscale'].connection, 'NOT_CONNECTED');
});

check('recorded-live rows are PRESENT hooks, labelled not re-measured', () => {
  const rec = A.FUNCTION_HOOKS_AUDIT.filter(
    (r) => r.connection === 'RECORDED_LIVE_NOT_REMEASURED');
  assert.ok(rec.length >= 4 && rec.length <= 8, `recorded-live count ${rec.length}`);
  for (const r of rec) assert.equal(r.hook, 'PRESENT', r.id);
  const src = readFileSync(join(ROOT, 'src/function-hooks-audit.ts'), 'utf8');
  assert.match(src, /ran NO probe/);
  assert.doesNotMatch(src, /'LIVE_VERIFIED'|'LIVE' as/);
});

check('validator catches fabrication (negative controls)', () => {
  const base = A.FUNCTION_HOOKS_AUDIT[0];
  assert.ok(A.functionHooksProblems([{ ...base, hook: 'MISSING', connection: 'LOCAL_ONLY' }])
    .some((p) => /MISSING hook/.test(p)));
  assert.ok(A.functionHooksProblems([{ ...base, execution: 'ENABLED' }])
    .some((p) => /DISABLED/.test(p)));
  assert.ok(A.functionHooksProblems([base, base]).some((p) => /duplicate/.test(p)));
  assert.ok(A.functionHooksProblems([{ ...base, evidence: [] }])
    .some((p) => /no evidence/.test(p)));
});

check('no credential-shaped values in registry source', () => {
  const src = readFileSync(join(ROOT, 'src/function-hooks-audit.ts'), 'utf8');
  assert.doesNotMatch(src, /sk-[A-Za-z0-9]{8,}|Bearer\s+[A-Za-z0-9._-]{12,}/);
});

console.log(`\nfunction-hooks-audit: ${n}/${n} checks passed, ` +
  `${A.FUNCTION_HOOKS_AUDIT.length} hooks audited ` +
  JSON.stringify(A.functionHooksSummary()));
