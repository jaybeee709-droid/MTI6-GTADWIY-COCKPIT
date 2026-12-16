// Wave 8 W8-5 — F4 Work Ledger shadow/client prep checker.
// Read-only client prep only: enforcement OFF, gate OFF, no dual-write,
// no IndexedDB, unauthenticated denied before transport, hash-chain /
// tamper honesty, write ops never sent. Fake transport only; no network.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = mkdtempSync(path.join(tmpdir(), 'w8-ledger-client-'));
try {
  execFileSync(path.join(ROOT, 'node_modules', '.bin', 'esbuild'), [
    path.join(ROOT, 'src/work-ledger-client.ts'), '--bundle', '--format=esm',
    '--platform=node', `--outfile=${path.join(TMP, 'client.mjs')}`,
  ], { stdio: 'pipe' });
  execFileSync(path.join(ROOT, 'node_modules', '.bin', 'esbuild'), [
    path.join(ROOT, 'src/work-ledger.ts'), '--bundle', '--format=esm',
    '--platform=node', `--outfile=${path.join(TMP, 'ledger.mjs')}`,
  ], { stdio: 'pipe' });
} catch (e) {
  console.error('FAIL bundle', e.stdout?.toString(), e.stderr?.toString());
  process.exit(1);
}
const client = await import('file://' + path.join(TMP, 'client.mjs'));
const ledger = await import('file://' + path.join(TMP, 'ledger.mjs'));

let pass = 0, fail = 0;
const check = (name, cond, extra = '') => {
  if (cond) { pass++; console.log(`PASS ${name}`); }
  else { fail++; console.log(`FAIL ${name} ${extra}`); }
};

const item = ledger.createWorkItem({
  title: 'W8-5 fixture', objective: 'Prove read-only client prep.',
  originatingInstruction: 'Wave 8 lane W8-5.', instructionSource: 'DANIEL_DIRECT',
  createdBy: { actorKind: 'owner', actorId: 'owner', sessionRef: 'test', tokenRef: null },
  nowMs: 1796000000000, workId: 'work-w8-5-fixture-abc1',
});
check('fixture item validates', ledger.validateWorkItem(item).ok,
  ledger.validateWorkItem(item).errors.join(';'));

// Pins: enforcement/gate/dual-write OFF, read-only op set.
check('mode shadow read-only prep', client.LEDGER_CLIENT_MODE === 'SHADOW_READ_ONLY_PREP');
check('enforcement OFF', client.LEDGER_CLIENT_ENFORCEMENT === false);
check('gate OFF', client.LEDGER_CLIENT_GATE === false);
check('dual-write OFF', client.LEDGER_CLIENT_DUAL_WRITE === false);
check('read ops exact', JSON.stringify(client.LEDGER_READ_OPS) ===
  JSON.stringify(['get', 'list', 'view', 'verify-chain', 'shadow']));
check('write ops refused incl export/mark-starved',
  ['create', 'update', 'transition', 'mark-starved', 'export']
    .every((op) => client.LEDGER_WRITE_OPS_REFUSED.includes(op)));

// Source pins: no local persistence, no write sends, no baked endpoint.
const src = readFileSync(path.join(ROOT, 'src/work-ledger-client.ts'), 'utf8');
check('no IndexedDB/localStorage/sessionStorage in client',
  !/indexedDB|localStorage|sessionStorage/.test(src.replace(/\/\*[\s\S]*?\*\//g, '')));
check('no ledger write action strings sent',
  !/ledger\.(create|update|transition|mark-starved|export)/.test(src));
check('no hardcoded workers.dev/netlify endpoint', !/workers\.dev|netlify\.app/.test(src));
const cp = readFileSync(path.join(ROOT, 'workers/control-plane.ts'), 'utf8');
check('server gate still OFF', /CONTROL_PLANE_AUTH_ENFORCED = false/.test(cp));
check('server ledger.* always auth (R1)', /action\.startsWith\("ledger\."\)/.test(cp));

// Endpoint validation.
check('endpoint https ok', !!client.validateLedgerEndpoint('https://cp.example.test/'));
check('endpoint http non-local refused', client.validateLedgerEndpoint('http://cp.example.test/') === null);
check('endpoint localhost http ok', !!client.validateLedgerEndpoint('http://localhost:8787/'));
check('endpoint credentials refused', client.validateLedgerEndpoint('https://u:p@cp.example.test/') === null);
check('endpoint query refused', client.validateLedgerEndpoint('https://cp.example.test/?x=1') === null);
check('endpoint garbage refused', client.validateLedgerEndpoint('not a url') === null);

// Fake transport harness.
function harness(responder, token = 'test-session-token') {
  const calls = [];
  const c = client.createWorkLedgerReadClient({
    endpoint: 'https://cp.example.test/',
    getSessionToken: () => token,
    now: () => 1796000001000,
    transport: async (url, init) => { calls.push({ url, init }); return responder(init); },
  });
  return { c, calls };
}
const envelope = (data, status = 200) => ({ status, json: async () => ({ ok: status === 200, source: 'control-plane', timestamp: 'x', data }) });

// NOT_CONFIGURED: no endpoint, no call.
{
  let called = 0;
  const c = client.createWorkLedgerReadClient({ transport: async () => { called++; throw new Error('x'); } });
  const r = await c.list();
  check('unconfigured NOT_CONFIGURED, zero calls', !r.ok && r.code === 'NOT_CONFIGURED' && called === 0);
  check('status honest unconfigured', c.status().configured === false && c.status().enforcement === false);
}
// Unauthenticated denied before transport (null, blank, whitespace token).
for (const token of [null, '', '  ', 'a b']) {
  const { c, calls } = harness(() => envelope({ ok: true, items: [] }), token);
  const r = await c.list();
  check(`unauthenticated token ${JSON.stringify(token)} denied pre-transport`,
    !r.ok && r.code === 'AUTH_REQUIRED' && calls.length === 0);
}
// Happy-path reads + request shape (token header only, never body).
{
  const { c, calls } = harness((init) => {
    const body = JSON.parse(init.body);
    if (body.action === 'ledger.get') return envelope({ ok: true, item });
    if (body.action === 'ledger.list') return envelope({ ok: true, items: [item] });
    if (body.action === 'ledger.view') return envelope({ ok: true, items: [] });
    if (body.action === 'ledger.verify-chain') return envelope({ ok: true, verification: { status: 'LEGACY', checked: 3, legacy: 0, firstBadWorkId: null, firstBadSeq: null, detail: 'legacy' } });
    if (body.action === 'ledger.shadow') return envelope({ ok: true, shadow: [{ at: 1, actorKind: 'star', actorId: 'star', action: 'approve', workId: null, verdict: 'WOULD-DENY', rule: 'r', ownerAuthorized: false, proceeded: false }] });
    return envelope({ ok: false }, 400);
  });
  const g = await c.get(item.workId);
  check('get ok labelled snapshot', g.ok && g.data.workId === item.workId && g.source === 'CONTROL_PLANE_LEDGER' && g.fetchedAt === 1796000001000);
  check('token in header only, not body/url',
    calls[0].init.headers.Authorization === 'Bearer test-session-token' &&
    !calls[0].init.body.includes('test-session-token') && !calls[0].url.includes('test-session-token'));
  check('ownerAuthorized never self-asserted in read payload', !calls[0].init.body.includes('ownerAuthorized'));
  check('list ok', (await c.list()).ok);
  check('view ok empty is measured empty', (await c.view('blocked')).ok);
  const v = await c.verifyChain();
  check('LEGACY passed through, not upgraded', v.ok && v.data.verification.status === 'LEGACY' &&
    v.data.honesty.frozen === false && /Not VALID/.test(v.data.honesty.label));
  check('shadow log ok', (await c.shadowLog()).ok);
  check('only read actions sent', calls.every(({ init }) =>
    ['ledger.get', 'ledger.list', 'ledger.view', 'ledger.verify-chain', 'ledger.shadow']
      .includes(JSON.parse(init.body).action)));
}
// Chain honesty: TAMPERED frozen, EMPTY not verified, VALID server-attested.
for (const [status, frozen, re, verification] of [
  // Wave12 strict client: fixtures match the server shapes
  // (TAMPERED names its first bad row; EMPTY checked=0).
  ['TAMPERED', true, /frozen/, { status: 'TAMPERED', checked: 1, legacy: 0, firstBadWorkId: 'w1', firstBadSeq: 1, detail: 'd' }],
  ['EMPTY', false, /not verified/, { status: 'EMPTY', checked: 0, legacy: 0, firstBadWorkId: null, firstBadSeq: null, detail: 'd' }],
  ['VALID', false, /attested by the server/, { status: 'VALID', checked: 1, legacy: 0, firstBadWorkId: null, firstBadSeq: null, detail: 'd' }],
]) {
  const { c } = harness(() => envelope({ ok: true, verification }));
  const v = await c.verifyChain();
  check(`chain ${status} honesty`, v.ok && v.data.honesty.status === status &&
    v.data.honesty.frozen === frozen && re.test(v.data.honesty.label));
}
// Server denials map distinctly.
for (const [status, code] of [[401, 'AUTH_REQUIRED'], [403, 'DENIED'], [404, 'NOT_FOUND'], [503, 'NOT_CONFIGURED']]) {
  const { c } = harness(() => envelope({ ok: false }, status));
  const r = await c.get(item.workId);
  check(`HTTP ${status} -> ${code}`, !r.ok && r.code === code && r.httpStatus === status);
}
// Malformed responses are UNKNOWN, never empty success.
for (const [name, responder] of [
  ['non-json', () => ({ status: 200, json: async () => { throw new Error('x'); } })],
  ['ok:false 200', () => envelope({ ok: false })],
  ['items not array', () => envelope({ ok: true, items: {} })],
  ['one bad item poisons list', () => envelope({ ok: true, items: [item, { workId: 'x' }] })],
  ['bad chain status', () => envelope({ ok: true, verification: { status: 'FINE', checked: 1, detail: 'd' } })],
  ['bad shadow verdict', () => envelope({ ok: true, shadow: [{ at: 1, verdict: 'MAYBE', rule: 'r', ownerAuthorized: false, proceeded: false }] })],
]) {
  const { c } = harness(responder);
  const r = name.includes('chain') ? await c.verifyChain()
    : name.includes('shadow') ? await c.shadowLog() : await c.list();
  check(`malformed ${name} -> INVALID_RESPONSE`, !r.ok && r.code === 'INVALID_RESPONSE');
}
{
  const { c } = harness(() => envelope({ ok: true, item: { ...item, workId: 'work-other-zzz9' } }));
  const r = await c.get(item.workId);
  check('get workId mismatch -> INVALID_RESPONSE', !r.ok && r.code === 'INVALID_RESPONSE');
  const { c: c2, calls } = harness(() => { throw new Error('down'); });
  const r2 = await c2.list();
  check('transport failure UNKNOWN not empty', !r2.ok && r2.code === 'UPSTREAM_ERROR' && calls.length === 1);
}
// Invalid requests never reach transport.
{
  const { c, calls } = harness(() => envelope({ ok: true, items: [] }));
  check('blank workId refused', !(await c.get('  ')).ok);
  check('unknown view refused', !(await c.view('everything')).ok);
  check('oversize limit refused', !(await c.view('blocked', { limit: 501 })).ok);
  check('secret-shaped view param refused pre-transport',
    (await c.view('per-worker', { workerId: 'w1', apiKey: 'fixture-not-a-real-key' })).code === 'INVALID_REQUEST');
  check('zero transport calls for invalid requests', calls.length === 0);
}
// planWrite: shadow evaluation, never sent/proceeded.
{
  const { c, calls } = harness(() => envelope({ ok: true, items: [] }));
  const star = c.planWrite({ actorKind: 'star', actorId: 'star', action: 'approve', workId: null, scopeId: null, ownerAuthorized: false });
  check('planWrite STAR approve WOULD-DENY, not sent', star.verdict.verdict === 'WOULD-DENY' && star.sent === false && star.proceeded === false);
  const owner = c.planWrite({ actorKind: 'owner', actorId: 'owner', action: 'create', workId: null, scopeId: null, ownerAuthorized: true });
  check('planWrite owner ALLOW still not sent/proceeded by prep client',
    owner.verdict.verdict === 'ALLOW' && owner.sent === false && owner.proceeded === false &&
    owner.code === 'WRITE_REFUSED_SHADOW_PREP');
  const secret = c.planWrite(
    { actorKind: 'owner', actorId: 'owner', action: 'create', workId: null, scopeId: null, ownerAuthorized: true },
    { apiKey: 'fixture-not-a-real-key' });
  check('planWrite secret payload named', /secret-shaped/.test(secret.detail) && secret.sent === false);
  const malformed = c.planWrite({ actorKind: 'owner', actorId: '', action: 'bogus', workId: null, scopeId: null, ownerAuthorized: 'yes' });
  check('planWrite malformed fail-closed WOULD-DENY', malformed.verdict.verdict === 'WOULD-DENY' && malformed.sent === false);
  check('planWrite made zero transport calls', calls.length === 0);
}

rmSync(TMP, { recursive: true, force: true });
console.log(`\nwave8-ledger-client: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
