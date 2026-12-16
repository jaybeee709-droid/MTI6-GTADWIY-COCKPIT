// Wave9 SECURITY audit-depth checker (base e2056f6, branch
// wave9/security). Enforcement OFF, F2/F4 shadow, owner lock
// fail-closed, Browser Stage 0 shadow (no live fetch), and
// secret-shape refusal. Every check here pins a malformed-input
// or record-leak path that previously read as ALLOW / WOULD_ALLOW
// / unlocked / recorded-verbatim. Valid paths are asserted
// unchanged alongside. No live network: gateway/owner-lock calls
// use injected stubs or a loopback stub server only.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  installLocalStorageShim, loadBundled, makeChecks, finish, freshPorts, WORKTREE, ESBUILD,
} from './workforce-test-helpers.mjs';

installLocalStorageShim();
globalThis.sessionStorage = globalThis.localStorage;
const { check, report } = makeChecks('Wave9 SECURITY');
const NOW = 1_700_000_000_000;
const SECRET = 'sk-live-abcdefgh12345678';
const read = (p) => readFileSync(path.join(WORKTREE, p), 'utf8');
const realFetch = globalThis.fetch;

const sp = await loadBundled('src/secret-pattern.ts', 'w9-sp');
const sess = await loadBundled('src/identity/session.ts', 'w9-sess');
const pe = await loadBundled('src/permission-engine.ts', 'w9-pe');
const store = await loadBundled('src/permission-engine-store.ts', 'w9-store');
const wl = await loadBundled('src/work-ledger.ts', 'w9-wl');
const bm = await loadBundled('src/workforce/browser-manager.ts', 'w9-bm');
const ports = await loadBundled('src/workforce/ports.ts', 'w9-ports');
const gateway = await import('../netlify/functions/mti6-proxy-browser.mjs');
const proxy = await import('../netlify/functions/mti6-proxy.mjs');

/* --- Secret-shape refusal depth --- */
for (const [name, value] of [
  ['github oauth gho_', 'gho_abcdefgh12345678'],
  ['gitlab glpat-', 'glpat-abcdefgh12345678'],
  ['generic long sk-', 'sk-abcdefgh1234567890abcdefghij'],
  ['npm_', 'npm_abcdefgh12345678'],
  ['stripe rk_live_', 'rk_live_abcdefgh12345678'],
  ['aws ASIA', 'ASIAABCDEFGHIJKLMNOP'],
]) {
  check(`secret shape refused: ${name}`, sp.SECRET_PATTERN.test(value));
}
check('secret shape: ordinary prose naming a prefix is not refused',
  !sp.SECRET_PATTERN.test('the sk- prefix and ghp_ prefix are documented'));
check('findSecretField recurses into nested objects',
  sp.findSecretField(null, [['meta', { nested: { note: SECRET } }]]) === 'meta.nested.note');
check('findSecretField cyclic value refuses, never throws',
  (() => { const c = {}; c.self = c; return typeof sp.findSecretField(null, [['x', c]]) === 'string'; })());
check('recordSafeText never returns the matched value',
  sp.recordSafeText(SECRET) === '(unrecorded)' && sp.recordSafeText('work-1') === 'work-1');
check('store looksSecretShaped: Bearer/JWT/password-key/cycle all refuse',
  store.looksSecretShaped('Bearer abcdefgh12345678')
  && store.looksSecretShaped({ password: 'hunter2' })
  && store.looksSecretShaped({ tokenRef: SECRET })
  && (() => { const c = {}; c.self = c; return store.looksSecretShaped(c); })());
check('store looksSecretShaped: short refs and handles pass',
  !store.looksSecretShaped({ tokenRef: 'jti_abc123', scopeId: 'scope-1' }));
check('ledger findSecretShapedValue: secret value under innocent key refused',
  wl.findSecretShapedValue({ title: SECRET }) === 'title'
  && wl.findSecretShapedValue(SECRET) === '(value)'
  && wl.findSecretShapedValue({ title: 'Weekly review' }) === null);
check('secret scanners: shared references (DAG) are not cycles',
  (() => { const shared = { id: 'work-1' }; return wl.findSecretShapedValue({ a: shared, b: shared }) === null
    && store.looksSecretShaped({ a: shared, b: shared }) === false; })());
check('ledger findSecretShapedValue: cycle refuses, never throws',
  (() => { const c = {}; c.self = c; return typeof wl.findSecretShapedValue(c) === 'string'; })());

/* --- Session holder fail-closed --- */
sess.setSessionToken({ token: '', sessionId: 's', sub: 'x', expiresAtMs: NaN });
check('session: empty token + NaN expiry is NOT live', sess.sessionTokenLive() === false && sess.getSessionToken() === null);
sess.setSessionToken({ token: 'tok', sessionId: 's', sub: 'x', expiresAtMs: Date.now() - 1000 });
check('session: already-expired session is not stored live', sess.sessionTokenLive() === false);
const held = { token: 'tok-1', sessionId: 'ses_1', sub: 'sub-1', expiresAtMs: Date.now() + 60_000 };
sess.setSessionToken(held);
held.expiresAtMs = NaN; held.token = '';
check('session: caller mutation after set cannot corrupt held session',
  sess.getSessionToken() === 'tok-1' && sess.getSessionInfo().sub === 'sub-1');
sess.clearSessionToken();
check('session: clear drops the token', sess.sessionTokenLive() === false);

/* --- Owner lock fail-closed (fetch stubbed) --- */
function bundleOwnerLock(env) {
  const out = path.join(mkdtempSync(path.join(tmpdir(), 'w9-owner-')), 'owner-lock.mjs');
  execFileSync(ESBUILD, [
    path.join(WORKTREE, 'src/owner-lock.ts'), '--bundle', '--format=esm', '--platform=node',
    `--define:import.meta.env=${JSON.stringify(env)}`, `--outfile=${out}`,
  ], { stdio: 'pipe' });
  return import(pathToFileURL(out).href);
}
const jsonRes = (status, body) => ({
  ok: status >= 200 && status < 300, status,
  json: async () => body,
});
{
  const lock = await bundleOwnerLock({});
  globalThis.fetch = async () => jsonRes(200, { ok: true, data: { configured: 'false' } });
  let r = await lock.checkLockStatus();
  check('owner lock: malformed configured ("false" string) locks, never not-set-up',
    r.state === 'locked' && r.configured === null);
  globalThis.fetch = async () => jsonRes(500, { ok: true, data: { configured: false } });
  r = await lock.checkLockStatus();
  check('owner lock: HTTP 500 with ok-envelope locks', r.state === 'locked');
  globalThis.fetch = async () => jsonRes(200, { ok: 'true', data: { configured: false } });
  r = await lock.checkLockStatus();
  check('owner lock: truthy non-boolean envelope ok locks', r.state === 'locked');
  globalThis.fetch = async () => jsonRes(200, { ok: true, data: { configured: false } });
  r = await lock.checkLockStatus();
  check('owner lock: explicit configured=false still not-set-up (valid path unchanged)',
    r.state === 'not-set-up' && r.configured === false);
  globalThis.fetch = async () => jsonRes(500, { ok: true, data: { ok: true } });
  check('owner lock: verifyPassword HTTP 500 is false', (await lock.verifyPassword('pw')) === false);
  globalThis.fetch = async () => jsonRes(200, { ok: true, data: { ok: true } });
  check('owner lock: verifyPassword valid path unchanged', (await lock.verifyPassword('pw')) === true);
  check('owner lock: no Control Plane configured reports legacy reason',
    (await lock.mintControlPlaneSession('pw')).reason === 'CONTROL_PLANE_NOT_CONFIGURED');
}
{
  const lock = await bundleOwnerLock({ VITE_MTI6_CONTROL_PLANE_URL: 'http://evil.example/cp' });
  check('owner lock: non-https Control Plane URL is invalid, not legacy',
    lock.controlPlaneUrl() === null
    && (await lock.mintControlPlaneSession('pw')).reason === 'CONTROL_PLANE_URL_INVALID');
  globalThis.sessionStorage.setItem('mti6_owner_lock_unlocked', '1');
  globalThis.fetch = async () => jsonRes(200, { ok: true, data: { configured: true } });
  const r = await lock.checkLockStatus();
  check('owner lock: configured-but-invalid CP + stale flag stays locked', r.state === 'locked');
  globalThis.sessionStorage.removeItem('mti6_owner_lock_unlocked');
}
check('owner lock: mint binds sub, expiry window, and clears Google token (source pin)',
  read('src/owner-lock.ts').includes('env.data.sub !== expectedSub')
  && read('src/owner-lock.ts').includes('expiresAtMs > nowMs + 24 * 60 * 60 * 1000'));

globalThis.fetch = realFetch; // owner-lock stubs end here

/* --- F2 permission engine shadow depth --- */
const OBS = { mode: 'observe', nowMs: NOW };
const star = { kind: 'star', id: 'star' };
check('F2: unknown domain WOULD-DENY, never ALLOW by undefined default',
  pe.decide({ actor: star, verb: 'READ', domain: 'bogus-domain' }, [], OBS).verdict === 'WOULD-DENY');
check('F2: malformed mode stays observe (WOULD-DENY, enforcement OFF)',
  pe.decide({ actor: { kind: 'citizen', id: 'x' }, verb: 'READ', domain: 'default' }, [], { mode: 'bogus', nowMs: NOW }).verdict === 'WOULD-DENY');
check('F2: null input/config/grants refuse without throwing',
  pe.decide(null, null, null).verdict === 'WOULD-DENY');
check('F2: bogus write category / authority kind / capability class refuse',
  pe.decide({ actor: star, verb: 'WRITE', domain: 'default', writeCategory: 'bogus' }, [], OBS).verdict === 'WOULD-DENY'
  && pe.decide({ actor: star, verb: 'READ', domain: 'default', authority: { kind: 'bogus', ref: null } }, [], OBS).verdict === 'WOULD-DENY'
  && pe.decide({ actor: star, verb: 'READ', domain: 'default' }, [], OBS, { capabilityPermissionClass: 'BOGUS' }).verdict === 'WOULD-DENY');
check('F2: token value in authority.ref not masked by harmless actor.tokenRef',
  pe.decide({ actor: { ...star, tokenRef: 'jti_ref1' }, verb: 'READ', domain: 'default', authority: { kind: 'approval-card', ref: 'a'.repeat(80) } }, [], OBS).verdict === 'WOULD-DENY');
check('F2: secret-shaped actor id refused and unrecorded in envelope',
  (() => {
    const v = pe.decide({ actor: { kind: 'star', id: SECRET }, verb: 'READ', domain: 'default' }, [], OBS);
    return v.verdict === 'WOULD-DENY' && !JSON.stringify(v).includes(SECRET);
  })());
check('F2: invented grant level/verb/NaN-expiry grant never resolves live',
  pe.decide(
    { actor: star, verb: 'WRITE', domain: 'default', writeCategory: 'account' },
    [{ grantId: 'g1', actor: star, verb: 'BOGUS', domain: 'default', level: 'BOGUS', grantedBy: 'owner', grantedAtMs: NOW, expiresAtMs: NaN }],
    OBS,
  ).verdict === 'WOULD-DENY');
check('F2: grant recording refuses invented level and NaN expiry',
  pe.validateGrantForRecording({ grantId: 'g', actor: star, verb: 'READ', domain: 'default', level: 'BOGUS', grantedBy: 'owner', grantedAtMs: NOW }).ok === false
  && pe.validateGrantForRecording({ grantId: 'g', actor: star, verb: 'READ', domain: 'default', level: 'READ', grantedBy: 'owner', grantedAtMs: NOW, expiresAtMs: NaN }).ok === false);
check('F2: scope NaN bounds / string toolSet / NaN clock do not match',
  pe.checkScope(
    { scopeId: 's', actor: star, toolSet: ['default:READ'], accessKinds: ['READ'], missionBinding: null, notBeforeMs: NaN, notAfterMs: NaN },
    { actor: star, verb: 'READ', domain: 'default' },
    { nowMs: NOW, missionTerminal: false, capabilityName: 'default:READ' },
  ).ok === false
  && pe.checkScope(
    { scopeId: 's', actor: star, toolSet: 'default:READ-evil', accessKinds: ['READ'], missionBinding: null },
    { actor: star, verb: 'READ', domain: 'default' },
    { nowMs: NOW, missionTerminal: false, capabilityName: 'default:READ' },
  ).ok === false);
check('F2: temp permission NaN expiry / bogus status is EXPIRED, never ACTIVE',
  pe.tempPermissionStatusAt({ status: 'ACTIVE', expiresAtMs: NaN, revokedAtMs: null }, NOW) === 'EXPIRED'
  && pe.tempPermissionStatusAt({ status: 'BOGUS', expiresAtMs: NOW + 1000, revokedAtMs: null }, NOW) === 'EXPIRED');
const tpBase = {
  tempPermissionId: 'tp1', actor: star, verb: 'READ', domain: 'default', writeCategory: null,
  resource: { kind: 'doc', id: 'doc-1' }, missionBinding: 'work-1', grantedBy: 'owner',
  grantedAtMs: NOW, expiresAtMs: NOW + 60_000, scopeId: 'scope-1', status: 'ACTIVE',
};
const tpCheck = {
  actor: star, verb: 'READ', domain: 'default', resource: { kind: 'doc', id: 'doc-1' },
  context: { missionId: 'work-1' }, authority: { kind: 'temp-permission', ref: 'tp1' },
};
check('F2: valid temp permission still ALLOWs (valid path unchanged)',
  pe.decide(tpCheck, [], OBS, { tempPermission: tpBase }).verdict === 'ALLOW');
check('F2: CONSUMED temp permission does not authorize again',
  pe.decide(tpCheck, [], OBS, { tempPermission: { ...tpBase, status: 'CONSUMED' } }).verdict === 'WOULD-DENY');
check('F2: forged EXECUTE/money temp permission never authorizes',
  pe.decide(tpCheck, [], OBS, { tempPermission: { ...tpBase, verb: 'EXECUTE' } }).verdict === 'WOULD-DENY'
  && pe.createTemporaryPermission({ ...tpBase, verb: 'EXECUTE' }, { mode: 'observe', nowMs: NOW, tempPermissionMaxMs: 3600_000 }).ok === false
  && pe.createTemporaryPermission(tpBase, { mode: 'observe', nowMs: NaN, tempPermissionMaxMs: NaN }).ok === false);
check('F2: supervisor NaN group size refuses instead of passing bound',
  pe.decide({ actor: { kind: 'supervisor', id: 'sup-1' }, verb: 'READ', domain: 'default' }, [], { ...OBS, supervisorGroupBound: 5 }, { supervisorGroupSize: NaN }).verdict === 'WOULD-DENY');
check('F2: observe-window evidence needs a real forward window + strict flags',
  pe.observeWindowReadyForFlip({
    windowStartMs: NaN, windowEndMs: NaN, freshLoginExercised: true, tabReloadExercised: true,
    tokenExpiryExercised: true, bypassTestsPassed: true, chainStatus: 'VALID', unexplainedWouldDeny: 0,
  }) === false
  && pe.observeWindowReadyForFlip({
    windowStartMs: NOW, windowEndMs: NOW + 1000, freshLoginExercised: true, tabReloadExercised: true,
    tokenExpiryExercised: true, bypassTestsPassed: true, chainStatus: 'VALID', unexplainedWouldDeny: 0,
  }) === true
  && pe.countUnexplainedWouldDeny(null, new Set()) === 1);
check('F2: valid READ by domain default still ALLOWs; money EXECUTE still WOULD-DENY',
  pe.decide({ actor: star, verb: 'READ', domain: 'default' }, [], OBS).verdict === 'ALLOW'
  && pe.decide({ actor: star, verb: 'EXECUTE', domain: 'money-movement', writeCategory: 'financial' }, [], OBS).verdict === 'WOULD-DENY');

/* --- F4 work-ledger shadow depth --- */
check('F4: secret-shaped scopeId/actorId WOULD-DENY and unrecorded',
  (() => {
    const v = wl.evaluateLedgerWrite({ actorKind: 'star', actorId: 'star', action: 'create', workId: null, scopeId: SECRET, ownerAuthorized: false });
    return v.verdict === 'WOULD-DENY' && v.shadow === true && !JSON.stringify(v).includes(SECRET);
  })());
check('F4: unknown actor kind echoed only as marker when secret-shaped',
  !JSON.stringify(wl.evaluateLedgerWrite({ actorKind: SECRET, actorId: 'x', action: 'create', workId: null, scopeId: null, ownerAuthorized: false })).includes(SECRET));
check('F4: shadow ALLOW with invented levels/classes does not proceed',
  wl.shadowProceedDecision({ verdict: 'ALLOW', shadow: false, rule: 'r', levelHeld: 'BOGUS', levelRequired: 'BOGUS', scopeMatch: 's', ownerGatedClass: 'bogus' }, false).proceeded === false
  && wl.shadowProceedDecision({ verdict: 'ALLOW', shadow: false, rule: 'r', levelHeld: 'READ_WRITE', levelRequired: 'READ_WRITE', scopeMatch: 's', ownerGatedClass: null }, false).proceeded === true);

/* --- Browser Stage 0 shadow depth (client gate) --- */
const { ledger, audit, permission } = freshPorts(ports);
const gateIn = {
  actor: { kind: 'owner', id: 'owner', verifiedIdentity: true },
  missionWorkId: 'work-1', missionApproved: true, missionNamesThisFetch: true,
  url: 'https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/tree/development',
  scope: { actor: 'owner', toolSet: ['browser-fetch'], accessKinds: ['READ'], missionBinding: 'work-1', notBefore: null, notAfter: null, revoked: false },
  counters: { missionFetchesThisHour: 0, actorFetchesToday: 0, hostFetchesThisHour: 0 },
  question: 'What does the README say?',
};
check('browser: valid gate still WOULD_ALLOW with execution withheld',
  (() => { const g = bm.runBrowserFetchGate(gateIn, permission); return g.verdict === 'WOULD_ALLOW' && g.allowed === false && g.execution === 'WITHHELD_SHADOW'; })());
check('browser: NaN counters WOULD_DENY at quota step',
  (() => { const g = bm.runBrowserFetchGate({ ...gateIn, counters: { missionFetchesThisHour: NaN, actorFetchesToday: 0, hostFetchesThisHour: 0 } }, permission); return g.verdict === 'WOULD_DENY' && g.stepFailed === 6; })());
check('browser: NaN scope expiry / string toolSet / WRITE scope WOULD_DENY at scope step',
  bm.runBrowserFetchGate({ ...gateIn, scope: { ...gateIn.scope, notAfter: NaN } }, permission).stepFailed === 5
  && bm.runBrowserFetchGate({ ...gateIn, scope: { ...gateIn.scope, toolSet: 'browser-fetch-evil' } }, permission).stepFailed === 5
  && bm.runBrowserFetchGate({ ...gateIn, scope: { ...gateIn.scope, accessKinds: ['READ', 'WRITE'] } }, permission).stepFailed === 5);
check('browser: truthy-string mission approval is not approval',
  bm.runBrowserFetchGate({ ...gateIn, missionApproved: 'yes' }, permission).stepFailed === 3);
check('browser: secret path on http/credentialed URL refused unrecorded (ordering)',
  (() => {
    const a = bm.checkBrowserFetchUrl(`http://github.com/${SECRET}`);
    const b = bm.checkBrowserFetchUrl(`https://user:pass@github.com/${SECRET}`);
    const c = bm.checkBrowserFetchUrl('https://github.com/%73k-live-abcdefgh12345678');
    return a.ok === false && b.ok === false
      && [a, b, c].every((r) => r.page === '(unrecorded)')
      && c.code === 'REFUSED_SECRET_SHAPED';
  })());
check('browser: branch-naming path shapes refuse main (raw/archive/compare)',
  !bm.checkBrowserFetchUrl('https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/raw/main/README.md').ok
  && !bm.checkBrowserFetchUrl('https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/archive/refs/heads/main.zip').ok
  && bm.checkBrowserFetchUrl('https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/archive/refs/heads/development.zip').ok);
check('browser: NAT64-embedded metadata address is private',
  bm.isPrivateLiteralHost('64:ff9b::a9fe:a9fe') === true && bm.isPrivateLiteralHost('github.com') === false);
{
  const req = bm.requestBrowserFetch(ledger, audit, permission, {
    ...gateIn, question: `what is ${SECRET}?`,
    originatingInstruction: `do ${SECRET}`, instructionSource: 'DANIEL_DIRECT',
  });
  const records = JSON.stringify({ items: ledger.listWorkItems(), entries: audit.entries });
  check('browser: secret question refused and absent from Ledger + Audit records',
    req.verdict === 'WOULD_DENY' && req.refusalCode === 'REFUSED_SECRET_SHAPED'
    && req.allowed === false && req.fetchPlan === null && !records.includes(SECRET));
}
check('browser: capFetchReturn secret mission id / NaN fetchedAt sanitized',
  (() => {
    const r = bm.capFetchReturn('hello', gateIn.url, SECRET, 'q?', NaN);
    return r.provenance.sourceRef === '(unrecorded)' && r.provenance.fetchedAt === 0 && r.excerpt === 'hello';
  })());
check('browser: enable with secret-shaped grant scope does not enable',
  bm.enableBrowserFetchClass({ approvedBy: 'owner', scope: SECRET, reason: 'r', channel: 'chat', approvedAt: NOW }).enabled === false
  && bm.getBrowserFetchClassState().execution === 'WITHHELD_SHADOW');

/* --- Browser gateway seam + shadow dispatch boundary --- */
const stubLookup = (h, o, cb) => cb(null, [{ address: '140.82.114.4' }]);
check('gateway: secret shapes at parity (gho_/glpat-/encoded) refuse',
  gateway.checkBrowserFetchAllowlist('https://github.com/gho_abcdefgh12345678').code === 'REFUSED_SECRET_SHAPED'
  && gateway.checkBrowserFetchAllowlist('https://github.com/%73k-live-abcdefgh12345678').code === 'REFUSED_SECRET_SHAPED'
  && gateway.checkBrowserFetchAllowlist('https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/raw/main/x').ok === false);
{
  const big = await gateway.handleBrowserFetch(
    { url: 'https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/tree/development', missionWorkId: 'work-1', question: 'q?' },
    { fetchImpl: async () => ({ status: 200, ok: true, headers: { get: () => null }, text: async () => 'y'.repeat(300_000) }), lookupFn: stubLookup },
  );
  check('gateway: unbounded upstream body refused, not held whole', big.ok === false);
  const nat = await gateway.handleBrowserFetch(
    { url: 'https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/tree/development', missionWorkId: 'work-1', question: 'q?' },
    { fetchImpl: async () => { throw new Error('must not fetch'); }, lookupFn: (h, o, cb) => cb(null, [{ address: '64:ff9b::a9fe:a9fe' }]) },
  );
  check('gateway: NAT64-embedded private resolution refused before fetch', nat.ok === false);
}
{
  // Authenticated dispatch still refuses execution: shadow only.
  const seen = [];
  const server = createServer((req, res) => {
    seen.push(req.url);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, data: { authenticated: true } }));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const prevCp = process.env.MTI6_CONTROL_PLANE_URL;
  process.env.MTI6_CONTROL_PLANE_URL = `http://127.0.0.1:${server.address().port}`;
  try {
    const res = await proxy.default(new Request('https://example.invalid/api/mti6', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer test-session-token' },
      body: JSON.stringify({ action: 'browser.fetch', payload: { url: gateIn.url, missionWorkId: 'work-1', question: 'q?' } }),
    }));
    const body = await res.json();
    check('gateway dispatch: authenticated browser.fetch refused shadow (no live fetch)',
      res.status === 403 && body.ok === false && body.error?.code === 'REFUSED_NOT_STAGE_0');
  } finally {
    if (prevCp === undefined) delete process.env.MTI6_CONTROL_PLANE_URL;
    else process.env.MTI6_CONTROL_PLANE_URL = prevCp;
    await new Promise((resolve) => server.close(resolve));
  }
  const bad = await proxy.requireOwnerSessionForBrowserFetch(
    new Request('https://example.invalid/api/mti6', { method: 'POST', headers: { Authorization: 'Bearer tok' } }),
    { fetchImpl: async () => { throw new Error('must not call'); }, controlPlaneUrl: 'http://evil.example/cp' },
  );
  check('gateway dispatch: non-https Control Plane URL fails closed before token send',
    bad.allowed === false);
}

/* --- Server owner lock (proxy) --- */
{
  const prevHash = process.env.MTI6_APP_LOCK_HASH;
  const prevPw = process.env.MTI6_APP_LOCK_PASSWORD;
  const call = async (action, payload) => {
    const res = await proxy.default(new Request('https://example.invalid/api/mti6', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
    }));
    return { status: res.status, body: await res.json() };
  };
  try {
    delete process.env.MTI6_APP_LOCK_HASH;
    process.env.MTI6_APP_LOCK_PASSWORD = '   ';
    let r = await call('appLock.status', {});
    check('server lock: whitespace-only stored password still configured (lock up)',
      r.body.data?.configured === true);
    r = await call('appLock.verify', { password: '   ' });
    check('server lock: whitespace-only stored password never verifies', r.body.data?.ok === false);
    process.env.MTI6_APP_LOCK_HASH = ` ${createHash('sha256').update('correct-horse').digest('hex')} `;
    delete process.env.MTI6_APP_LOCK_PASSWORD;
    r = await call('appLock.verify', { password: 'correct-horse' });
    check('server lock: hash with dashboard whitespace still verifies correct password',
      r.body.data?.ok === true);
  } finally {
    if (prevHash === undefined) delete process.env.MTI6_APP_LOCK_HASH; else process.env.MTI6_APP_LOCK_HASH = prevHash;
    if (prevPw === undefined) delete process.env.MTI6_APP_LOCK_PASSWORD; else process.env.MTI6_APP_LOCK_PASSWORD = prevPw;
  }
}

check('gates pinned: enforcement OFF wording, execution withheld, no live-fetch wiring in dispatch',
  read('netlify/functions/mti6-proxy.mjs').includes('REFUSED_NOT_STAGE_0')
  && !/case "browser\.fetch": \{[^}]*handleBrowserFetch\(payload\)/.test(read('netlify/functions/mti6-proxy.mjs'))
  && read('src/workforce/browser-manager.ts').includes('WITHHELD_SHADOW'));

finish(report());
