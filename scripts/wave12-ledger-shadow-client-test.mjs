// Wave12 F4 Ledger shadow client prep depth: strict response
// validation (no coercion), enforcement/gate/dual-write OFF,
// writes never sent.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const C = await loadBundled('src/work-ledger-client.ts', 'w12-ledger');
const { check, report } = makeChecks('wave12-ledger-shadow-client');
check('enforcement/gate/dual-write OFF pinned', C.LEDGER_CLIENT_ENFORCEMENT === false && C.LEDGER_CLIENT_GATE === false && C.LEDGER_CLIENT_DUAL_WRITE === false && C.LEDGER_CLIENT_MODE === 'SHADOW_READ_ONLY_PREP');
check('endpoint fragment refused', C.validateLedgerEndpoint('https://cp.example.test/#token') === null);
check('endpoint https ok', !!C.validateLedgerEndpoint('https://cp.example.test/'));
const envelope = (data) => ({ status: 200, json: async () => ({ ok: true, data }) });
function harness(handler) {
  const calls = [];
  const c = C.createWorkLedgerReadClient({
    endpoint: 'https://cp.example.test/', getSessionToken: () => 'session-token',
    transport: async (url, init) => { calls.push(JSON.parse(init.body)); return handler(JSON.parse(init.body)); },
  });
  return { c, calls };
}
const item = { workId: 'w1' };
// verify-chain strictness
for (const [name, verification] of [
  ['tampered without firstBad', { status: 'TAMPERED', checked: 3, legacy: 0, firstBadWorkId: null, firstBadSeq: null, detail: 'd' }],
  ['valid carrying firstBad', { status: 'VALID', checked: 3, legacy: 0, firstBadWorkId: 'w1', firstBadSeq: 2, detail: 'd' }],
  ['empty with checked>0', { status: 'EMPTY', checked: 2, legacy: 0, firstBadWorkId: null, firstBadSeq: null, detail: 'd' }],
  ['legacy coerced shape', { status: 'LEGACY', checked: 3, legacy: 'x', firstBadWorkId: null, firstBadSeq: null, detail: 'd' }],
]) {
  const { c } = harness(() => envelope({ ok: true, verification }));
  const r = await c.verifyChain();
  check(`verify-chain ${name} => INVALID_RESPONSE`, !r.ok && r.code === 'INVALID_RESPONSE');
}
{
  const { c } = harness(() => envelope({ ok: true, verification: { status: 'TAMPERED', checked: 3, legacy: 0, firstBadWorkId: 'w1', firstBadSeq: 2, detail: 'd' } }));
  const r = await c.verifyChain();
  check('TAMPERED passed through frozen, never upgraded', r.ok && r.data.honesty.frozen === true && r.data.verification.status === 'TAMPERED');
}
// shadow strictness
const shadowRow = { at: 1, actorKind: 'star', actorId: 'star', action: 'approve', workId: null, verdict: 'WOULD-DENY', rule: 'r', ownerAuthorized: false, proceeded: false };
for (const [name, row] of [
  ['missing actor', { ...shadowRow, actorId: '' }],
  ['deny proceeded', { ...shadowRow, verdict: 'DENY', proceeded: true }],
  ['would-deny proceeded unauthorized', { ...shadowRow, proceeded: true }],
  ['negative at', { ...shadowRow, at: -1 }],
]) {
  const { c } = harness(() => envelope({ ok: true, shadow: [row] }));
  const r = await c.shadowLog();
  check(`shadow ${name} => INVALID_RESPONSE`, !r.ok && r.code === 'INVALID_RESPONSE');
}
{
  const { c } = harness(() => envelope({ ok: true, shadow: [shadowRow] }));
  check('honest shadow row ok', (await c.shadowLog()).ok);
}
// view params whitelist: refused before transport
{
  const { c, calls } = harness(() => envelope({ ok: true, items: [] }));
  const r = await c.view('per-status', { status: 'QUEUED', create: { title: 'x' } });
  check('unknown view-param key refused, zero transport', !r.ok && r.code === 'INVALID_REQUEST' && calls.length === 0);
  const ok = await c.view('per-status', { status: 'QUEUED', limit: 5 });
  check('known view params pass to read', ok.ok && calls.length === 1 && calls[0].action === 'ledger.view');
}
// status audit
const status = C.createWorkLedgerReadClient({}).status();
check('own status audits clean, NOT_CONFIGURED', C.auditLedgerClientStatus(status).length === 0 && status.configured === false);
check('forged status named', C.auditLedgerClientStatus({ ...status, enforcement: true, dualWrite: true, readOps: ['get', 'create'] }).length >= 3);
check('write ops refused list complete', C.LEDGER_WRITE_OPS_REFUSED.join() === 'create,update,transition,mark-starved,export');
finish(report());
