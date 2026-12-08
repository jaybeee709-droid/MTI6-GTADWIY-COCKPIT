#!/usr/bin/env node
/* F1 (Identity) verifier tests — crafted bad tokens.
 *
 * Bundles workers/control-plane.ts (which pulls in
 * src/identity/verify-google-jwt.ts + session-token.ts) with esbuild
 * and exercises the real code in Node: the Google verifier, the
 * session-token round-trip, the Worker mint/gate/revoke flow, and
 * the SessionStore Durable Object (against a fake in-memory
 * DurableObjectState). No network, no deploy, no secrets.
 *
 * Every test below must DENY except the named happy paths. Run:
 *   node scripts/f1-identity-tests.mjs
 * Exit code 0 = all pass; 1 = any failure (listed at the end).
 */

import { execFileSync } from 'node:child_process';
import { generateKeyPairSync, createSign, createHmac } from 'node:crypto';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ESBUILD = join(ROOT, 'node_modules', '.bin', 'esbuild');

const CLIENT_ID = 'test-client-id.apps.googleusercontent.com';
const OWNER_EMAIL = 'jaybeee709@gmail.com';
const SESSION_SECRET = 'test-session-secret-that-is-long-enough';
const PROXY_URL = 'https://proxy.example.test/api/mti6';
const JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';

/* ------------------------------------------------------------------ */
/* Test keys + token minting.                                          */
/* ------------------------------------------------------------------ */

function b64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function makeRsaKey(kid) {
  // No encodings: generateKeyPairSync returns KeyObjects, so the
  // public key exports as JWK and the private key signs directly.
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const jwk = publicKey.export({ format: 'jwk' });
  jwk.kid = kid;
  jwk.alg = 'RS256';
  jwk.use = 'sig';
  return { jwk, privateKey };
}

const KEY_A = makeRsaKey('test-kid-a');
const KEY_B = makeRsaKey('test-kid-b'); // signed with B, JWKS only has A

function signGoogleToken({ header = {}, payload = {}, key = KEY_A } = {}) {
  const h = { alg: 'RS256', typ: 'JWT', kid: KEY_A.jwk.kid, ...header };
  const now = Math.floor(Date.now() / 1000);
  const p = {
    iss: 'https://accounts.google.com',
    aud: CLIENT_ID,
    sub: 'google-sub-123',
    email: OWNER_EMAIL,
    email_verified: true,
    iat: now,
    exp: now + 3600,
    ...payload,
  };
  const headerPart = b64url(JSON.stringify(h));
  const payloadPart = b64url(JSON.stringify(p));
  const signer = createSign('RSA-SHA256');
  signer.update(`${headerPart}.${payloadPart}`);
  signer.end();
  const signature = signer.sign(key.privateKey);
  return `${headerPart}.${payloadPart}.${b64url(signature)}`;
}

/* ------------------------------------------------------------------ */
/* Fetch stub: JWKS + proxy only. Anything else is a test failure.     */
/* ------------------------------------------------------------------ */

let proxyPasswordOk = true;
let jwksFetchCount = 0;

globalThis.fetch = async (url, init) => {
  const u = String(url);
  if (u === JWKS_URL) {
    jwksFetchCount += 1;
    return new Response(JSON.stringify({ keys: [KEY_A.jwk] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' },
    });
  }
  if (u === PROXY_URL) {
    const body = JSON.parse(init?.body ?? '{}');
    if (body.action === 'appLock.verify') {
      return new Response(JSON.stringify({ ok: true, data: { ok: proxyPasswordOk } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    throw new Error(`unexpected proxy action: ${body.action}`);
  }
  throw new Error(`unexpected fetch: ${u}`);
};

/* ------------------------------------------------------------------ */
/* Fake Durable Object namespace (in-memory storage per object).       */
/* ------------------------------------------------------------------ */

function makeFakeDO(SessionStoreClass) {
  const objects = new Map();
  function stateFor(name) {
    if (!objects.has(name)) objects.set(name, new Map());
    const store = objects.get(name);
    return {
      storage: {
        get: async (key) => store.get(key),
        put: async (key, value) => { store.set(key, value); },
        delete: async (key) => store.delete(key),
        list: async (opts = {}) => new Map(
          [...store.entries()].filter(([k]) => !opts.prefix || k.startsWith(opts.prefix)),
        ),
      },
    };
  }
  return {
    idFromName: (name) => ({ toString: () => name, __name: name }),
    get: (id) => {
      const name = id.__name ?? id.toString();
      const state = stateFor(name);
      return {
        fetch: (input, init) => new SessionStoreClass(state).fetch(new Request(input, init)),
      };
    },
  };
}

/* ------------------------------------------------------------------ */
/* Bundle + import.                                                    */
/* ------------------------------------------------------------------ */

const workdir = mkdtempSync(join(tmpdir(), 'f1-tests-'));
const workerBundle = join(workdir, 'worker-bundle.mjs');
const identityBundle = join(workdir, 'identity-bundle.mjs');
execFileSync(ESBUILD, [
  join(ROOT, 'workers', 'control-plane.ts'),
  '--bundle', '--format=esm', '--platform=node',
  `--outfile=${workerBundle}`, '--log-level=error',
], { stdio: 'inherit' });
execFileSync(ESBUILD, [
  join(ROOT, 'src', 'identity', 'session-token.ts'),
  '--bundle', '--format=esm', '--platform=node',
  `--outfile=${identityBundle}`, '--log-level=error',
], { stdio: 'inherit' });

const worker = await import(`file://${workerBundle}`);
const identity = await import(`file://${identityBundle}`);

const fakeDO = makeFakeDO(worker.SessionStore);
const env = {
  WORK_LEDGER: fakeDO,
  RESOURCE_STATE: fakeDO,
  AUDIT_TRAIL: fakeDO,
  SESSION_STORE: fakeDO,
  WORKER_JOBS: {},
  GOOGLE_JWT_AUDIENCE: CLIENT_ID,
  MTI6_SESSION_SECRET: SESSION_SECRET,
  MTI6_PROXY_URL: PROXY_URL,
};

const nowSeconds = () => Math.floor(Date.now() / 1000);

/* ------------------------------------------------------------------ */
/* Test runner.                                                        */
/* ------------------------------------------------------------------ */

let passed = 0;
let failed = 0;
const failures = [];

function check(name, condition, detail = '') {
  if (condition) {
    passed += 1;
    console.log(`PASS ${name}`);
  } else {
    failed += 1;
    failures.push(name);
    console.log(`FAIL ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

async function workerCall(action, payload, bearer) {
  const headers = { 'Content-Type': 'application/json' };
  if (bearer) headers.Authorization = `Bearer ${bearer}`;
  const req = new Request('https://worker.test/', {
    method: 'POST',
    headers,
    body: JSON.stringify({ action, payload }),
  });
  const res = await worker.default.fetch(req, env);
  return { status: res.status, body: await res.json() };
}

/* ------------------------------------------------------------------ */
/* 1. Google verifier (shared module, fresh instance per group).       */
/* ------------------------------------------------------------------ */

{
  // The identity bundle exports createGoogleJwtVerifier via the
  // session-token import chain (session-token imports
  // verify-google-jwt). Bundle the verifier module directly so the
  // tests exercise the real export surface.
  const verifierBundle = join(workdir, 'verifier-bundle.mjs');
  execFileSync(ESBUILD, [
    join(ROOT, 'src', 'identity', 'verify-google-jwt.ts'),
    '--bundle', '--format=esm', '--platform=node',
    `--outfile=${verifierBundle}`, '--log-level=error',
  ], { stdio: 'inherit' });
  const verifierMod = await import(`file://${verifierBundle}`);
  const verifier = verifierMod.createGoogleJwtVerifier();

  const good = signGoogleToken();
  const r1 = await verifier.verify(good, CLIENT_ID, OWNER_EMAIL);
  check('google: valid token verifies', r1.ok === true && r1.sub === 'google-sub-123' && r1.email === OWNER_EMAIL, JSON.stringify(r1));

  const badSig = signGoogleToken({ key: KEY_B });
  const r2 = await verifier.verify(badSig, CLIENT_ID, OWNER_EMAIL);
  check('google: bad signature denies', r2.ok === false && r2.reason === 'BAD_SIGNATURE', JSON.stringify(r2));

  const wrongAud = signGoogleToken({ payload: { aud: 'evil-app.apps.googleusercontent.com' } });
  const r3 = await verifier.verify(wrongAud, CLIENT_ID, OWNER_EMAIL);
  check('google: wrong aud denies', r3.ok === false && r3.reason === 'BAD_AUDIENCE', JSON.stringify(r3));

  const expired = signGoogleToken({ payload: { exp: nowSeconds() - 3600 } });
  const r4 = await verifier.verify(expired, CLIENT_ID, OWNER_EMAIL);
  check('google: expired denies', r4.ok === false && r4.reason === 'EXPIRED', JSON.stringify(r4));

  const noneAlg = signGoogleToken({ header: { alg: 'none' } });
  // signGoogleToken still signs with RS256; override the header alg
  // after signing is impossible without breaking the signature, so
  // craft the none token by hand: header alg none + garbage sig.
  const noneParts = noneAlg.split('.');
  const noneToken = `${b64url(JSON.stringify({ alg: 'none', typ: 'JWT', kid: KEY_A.jwk.kid }))}.${noneParts[1]}.${b64url(Buffer.from('garbage'))}`;
  const r5 = await verifier.verify(noneToken, CLIENT_ID, OWNER_EMAIL);
  check('google: alg none denies', r5.ok === false && r5.reason === 'BAD_ALG', JSON.stringify(r5));

  const hs256 = `${b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT', kid: KEY_A.jwk.kid }))}.${noneParts[1]}.${b64url(Buffer.from('garbage'))}`;
  const r6 = await verifier.verify(hs256, CLIENT_ID, OWNER_EMAIL);
  check('google: alg HS256 denies', r6.ok === false && r6.reason === 'BAD_ALG', JSON.stringify(r6));

  // Unknown kid: the verifier's cache already holds the JWKS from
  // the valid-token check above, so this must trigger one re-fetch.
  const before = jwksFetchCount;
  const unknownKid = signGoogleToken({ header: { kid: 'no-such-kid' } });
  const r7 = await verifier.verify(unknownKid, CLIENT_ID, OWNER_EMAIL);
  check('google: unknown kid denies', r7.ok === false && r7.reason === 'UNKNOWN_KID', JSON.stringify(r7));
  check('google: unknown kid re-fetches JWKS once', jwksFetchCount === before + 1, `fetches ${before} -> ${jwksFetchCount}`);

  const tampered = (() => {
    const parts = good.split('.');
    const payloadObj = JSON.parse(Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
    payloadObj.email = 'attacker@gmail.com';
    const tamperedPayload = b64url(JSON.stringify(payloadObj));
    return `${parts[0]}.${tamperedPayload}.${parts[2]}`;
  })();
  const r8 = await verifier.verify(tampered, CLIENT_ID, OWNER_EMAIL);
  check('google: tampered payload denies', r8.ok === false && r8.reason === 'BAD_SIGNATURE', JSON.stringify(r8));

  const noExp = signGoogleToken({ payload: { exp: undefined } });
  const r9 = await verifier.verify(noExp, CLIENT_ID, OWNER_EMAIL);
  check('google: missing exp denies', r9.ok === false && r9.reason === 'MISSING_EXP', JSON.stringify(r9));

  const wrongIss = signGoogleToken({ payload: { iss: 'https://evil.example.test' } });
  const r10 = await verifier.verify(wrongIss, CLIENT_ID, OWNER_EMAIL);
  check('google: wrong iss denies', r10.ok === false && r10.reason === 'BAD_ISSUER', JSON.stringify(r10));

  const wrongOwner = signGoogleToken({ payload: { email: 'someone.else@gmail.com' } });
  const r11 = await verifier.verify(wrongOwner, CLIENT_ID, OWNER_EMAIL);
  check('google: wrong owner email denies', r11.ok === false && r11.reason === 'BAD_OWNER', JSON.stringify(r11));

  const unverifiedEmail = signGoogleToken({ payload: { email_verified: false } });
  const r12 = await verifier.verify(unverifiedEmail, CLIENT_ID, OWNER_EMAIL);
  check('google: email_verified false denies', r12.ok === false && r12.reason === 'BAD_OWNER', JSON.stringify(r12));

  const r13 = await verifier.verify('', CLIENT_ID, OWNER_EMAIL);
  check('google: missing token denies', r13.ok === false && r13.reason === 'BAD_SHAPE', JSON.stringify(r13));

  const emptySig = `${good.split('.')[0]}.${good.split('.')[1]}.`;
  const r14 = await verifier.verify(emptySig, CLIENT_ID, OWNER_EMAIL);
  check('google: empty signature part denies', r14.ok === false && r14.reason === 'BAD_SHAPE', JSON.stringify(r14));

  const r15 = await verifier.verify(good, null, OWNER_EMAIL);
  check('google: audience unconfigured denies', r15.ok === false && r15.reason === 'NOT_CONFIGURED', JSON.stringify(r15));
}

/* ------------------------------------------------------------------ */
/* 2. Session token round-trip.                                        */
/* ------------------------------------------------------------------ */

function craftSessionToken(payloadOverrides, secret = SESSION_SECRET) {
  const now = nowSeconds();
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    sub: 'google-sub-123', sid: 'ses_test', jti: 'jti_test', scope: 'owner',
    iss: 'mti6-control-plane', aud: 'mti6-cockpit', iat: now, exp: now + 1800,
    ...payloadOverrides,
  };
  const h = b64url(JSON.stringify(header));
  const p = b64url(JSON.stringify(payload));
  const sig = createHmac('sha256', secret).update(`${h}.${p}`).digest();
  return `${h}.${p}.${b64url(sig)}`;
}

{
  const token = await identity.mintSessionToken(SESSION_SECRET, {
    sub: 'google-sub-123', sid: 'ses_abc', jti: 'jti_abc',
  });
  const v = await identity.verifySessionToken(token, SESSION_SECRET);
  check('session: mint/verify round-trip ok', v.ok === true && v.claims.sid === 'ses_abc' && v.claims.scope === 'owner' && v.claims.exp - v.claims.iat === 1800, JSON.stringify(v));

  const expired = await identity.verifySessionToken(token, SESSION_SECRET, { nowMs: Date.now() + 3600_000 });
  check('session: expired denies', expired.ok === false && expired.reason === 'EXPIRED', JSON.stringify(expired));

  const parts = token.split('.');
  const tamperedPayload = JSON.parse(Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
  tamperedPayload.scope = 'admin';
  const tampered = `${parts[0]}.${b64url(JSON.stringify(tamperedPayload))}.${parts[2]}`;
  const tv = await identity.verifySessionToken(tampered, SESSION_SECRET);
  check('session: tampered payload denies', tv.ok === false && tv.reason === 'BAD_SIGNATURE', JSON.stringify(tv));

  const wrongSecret = await identity.verifySessionToken(token, 'a-different-secret');
  check('session: wrong secret denies', wrongSecret.ok === false && wrongSecret.reason === 'BAD_SIGNATURE', JSON.stringify(wrongSecret));

  const wrongIss = craftSessionToken({ iss: 'evil-issuer' });
  const iv = await identity.verifySessionToken(wrongIss, SESSION_SECRET);
  check('session: wrong iss denies', iv.ok === false && iv.reason === 'BAD_ISSUER', JSON.stringify(iv));

  const wrongAud = craftSessionToken({ aud: 'other-app' });
  const av = await identity.verifySessionToken(wrongAud, SESSION_SECRET);
  check('session: wrong aud denies', av.ok === false && av.reason === 'BAD_AUDIENCE', JSON.stringify(av));
}

/* ------------------------------------------------------------------ */
/* 3. Worker: verifyGoogleJwt, mint, gate (shadow), revoke, DO.        */
/* ------------------------------------------------------------------ */

check('worker: enforcement flag stays OFF', worker.CONTROL_PLANE_AUTH_ENFORCED === false, String(worker.CONTROL_PLANE_AUTH_ENFORCED));

{
  const good = signGoogleToken();
  const vg = await worker.verifyGoogleJwt(good, env);
  check('worker: verifyGoogleJwt valid ok', vg.ok === true && vg.sub === 'google-sub-123', JSON.stringify(vg));

  const bad = signGoogleToken({ key: KEY_B });
  const vb = await worker.verifyGoogleJwt(bad, env);
  check('worker: verifyGoogleJwt bad token denies', vb.ok === false && vb.code === 'AUTH_REQUIRED', JSON.stringify(vb));

  const noAudEnv = { ...env, GOOGLE_JWT_AUDIENCE: undefined };
  const vn = await worker.verifyGoogleJwt(good, noAudEnv);
  check('worker: verifyGoogleJwt audience unconfigured denies', vn.ok === false && vn.code === 'NOT_CONFIGURED', JSON.stringify(vn));
}

let mintedToken = null;
let mintedSessionId = null;
{
  proxyPasswordOk = true;
  const good = signGoogleToken();
  const mint = await workerCall('auth.mint', { idToken: good, appPassword: 'correct-horse' });
  check('worker: auth.mint happy path 200', mint.status === 200 && mint.body.ok === true && typeof mint.body.data.sessionToken === 'string', JSON.stringify(mint));
  mintedToken = mint.body.data?.sessionToken ?? null;
  mintedSessionId = mint.body.data?.sessionId ?? null;
  check('worker: mint returns 30-minute expiry', mint.body.data && Date.parse(mint.body.data.expiresAt) - Date.now() > 29 * 60 * 1000 && Date.parse(mint.body.data.expiresAt) - Date.now() <= 30 * 60 * 1000 + 5000, JSON.stringify(mint.body.data));

  const status = await workerCall('auth.status', {}, mintedToken);
  check('worker: gate with minted token passes (shadow)', status.status === 200 && status.body.data.authenticated === true && status.body.data.wouldDeny === false, JSON.stringify(status));

  const noToken = await workerCall('auth.status', {});
  check('worker: gate with no token allows while OFF, authPresent false', noToken.status === 200 && noToken.body.data.authenticated === false, JSON.stringify(noToken));

  const badSession = craftSessionToken({ sid: 'ses_nope', jti: 'jti_nope' });
  const badStatus = await workerCall('auth.status', {}, badSession);
  check('worker: gate with unknown session token would-deny (shadow)', badStatus.status === 200 && badStatus.body.data.authenticated === false && badStatus.body.data.wouldDeny === true, JSON.stringify(badStatus));

  proxyPasswordOk = false;
  const wrongPass = await workerCall('auth.mint', { idToken: good, appPassword: 'wrong' });
  check('worker: auth.mint wrong password denies 401', wrongPass.status === 401, JSON.stringify(wrongPass));
  proxyPasswordOk = true;

  const badGoogle = signGoogleToken({ key: KEY_B });
  const badMint = await workerCall('auth.mint', { idToken: badGoogle, appPassword: 'correct-horse' });
  check('worker: auth.mint bad Google token denies 401', badMint.status === 401, JSON.stringify(badMint));

  const noProxyEnv = { ...env, MTI6_PROXY_URL: undefined };
  const req = new Request('https://worker.test/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'auth.mint', payload: { idToken: good, appPassword: 'correct-horse' } }),
  });
  const res = await worker.default.fetch(req, noProxyEnv);
  const noProxyBody = await res.json();
  check('worker: auth.mint proxy unconfigured fails closed 503', res.status === 503 && noProxyBody.error?.code === 'NOT_CONFIGURED', JSON.stringify(noProxyBody));

  // Revoke: the minted token must would-deny afterwards.
  const revoke = await workerCall('auth.revoke', {}, mintedToken);
  check('worker: auth.revoke ok', revoke.status === 200 && revoke.body.data.revoked === true, JSON.stringify(revoke));
  const afterRevoke = await workerCall('auth.status', {}, mintedToken);
  check('worker: gate with revoked token would-deny (shadow)', afterRevoke.status === 200 && afterRevoke.body.data.authenticated === false && afterRevoke.body.data.wouldDeny === true, JSON.stringify(afterRevoke));

  // Expired row: a valid token whose session row has a past exp.
  // Create the row in the SHARED fakeDO (the namespace the gate
  // reads), then present a valid token for that sid — the gate must
  // would-deny on the row, not the token.
  const expiredRowToken = await identity.mintSessionToken(SESSION_SECRET, {
    sub: 'google-sub-123', sid: 'ses_expired_row', jti: 'jti_expired_row',
  });
  await fakeDO.get(fakeDO.idFromName('ses_expired_row')).fetch('https://session-store/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sid: 'ses_expired_row', sub: 'google-sub-123', jti: 'jti_expired_row',
      scope: 'owner', exp: nowSeconds() - 60, createdAtMs: Date.now() - 3600_000,
      revoked: false, device: 'test',
    }),
  });
  const expiredRowStatus = await workerCall('auth.status', {}, expiredRowToken);
  check('worker: gate with expired session row would-deny (shadow)', expiredRowStatus.status === 200 && expiredRowStatus.body.data.authenticated === false && expiredRowStatus.body.data.wouldDeny === true && expiredRowStatus.body.data.wouldDenyReason === 'The session has expired.', JSON.stringify(expiredRowStatus));

  // SessionStore direct round-trip (create/get/revoke) on a local
  // in-memory state, through the real SessionStore class.
  const localStore = new Map();
  const store = new worker.SessionStore({
    storage: {
      get: async (k) => localStore.get(k),
      put: async (k, v) => { localStore.set(k, v); },
      delete: async (k) => localStore.delete(k),
    },
  });
  await store.fetch(new Request('https://session-store/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sid: 'ses_local', sub: 'google-sub-123', jti: 'jti_local',
      scope: 'owner', exp: nowSeconds() + 1800, createdAtMs: Date.now(),
      revoked: false, device: 'test',
    }),
  }));
  const got = await store.fetch(new Request('https://session-store/get?sid=ses_local'));
  const gotBody = await got.json();
  check('worker: SessionStore round-trip (create/get)', gotBody.ok === true && gotBody.row?.sid === 'ses_local' && gotBody.row?.revoked === false, JSON.stringify(gotBody));

  const revoke2 = await store.fetch(new Request('https://session-store/revoke', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sid: 'ses_local', jti: 'jti_local' }),
  }));
  const revoke2Body = await revoke2.json();
  check('worker: SessionStore revoke marks the row', revoke2Body.ok === true && revoke2Body.revoked === true, JSON.stringify(revoke2Body));
  const gotAfter = await store.fetch(new Request('https://session-store/get?sid=ses_local'));
  const gotAfterBody = await gotAfter.json();
  check('worker: SessionStore row stays revoked on re-read', gotAfterBody.ok === true && gotAfterBody.row?.revoked === true, JSON.stringify(gotAfterBody));
}

/* ------------------------------------------------------------------ */
/* 4. R1 hardening: ledger.* always requires a valid owner session,   */
/*    even while the global gate stays OFF. Non-ledger routes are     */
/*    unchanged (shadow/observe).                                     */
/* ------------------------------------------------------------------ */

{
  const ledgerEnv = { ...env, WORK_LEDGER: makeFakeDO(worker.WorkLedger) };
  async function ledgerCall(action, payload, bearer) {
    const headers = { 'Content-Type': 'application/json' };
    if (bearer) headers.Authorization = `Bearer ${bearer}`;
    const req = new Request('https://worker.test/', {
      method: 'POST',
      headers,
      body: JSON.stringify({ action, payload }),
    });
    const res = await worker.default.fetch(req, ledgerEnv);
    return { status: res.status, body: await res.json() };
  }

  const unauthList = await ledgerCall('ledger.list', {});
  check('r1: unauthenticated ledger.list denied 401', unauthList.status === 401 && unauthList.body.error?.code === 'AUTH_REQUIRED', JSON.stringify(unauthList));

  const unauthCreate = await ledgerCall('ledger.create', { ownerAuthorized: true, input: {} });
  check('r1: self-asserted ownerAuthorized without session denied 401', unauthCreate.status === 401 && unauthCreate.body.error?.code === 'AUTH_REQUIRED', JSON.stringify(unauthCreate));

  const unauthExport = await ledgerCall('ledger.export', {});
  check('r1: unauthenticated ledger.export denied 401', unauthExport.status === 401, JSON.stringify(unauthExport));

  const badToken = await ledgerCall('ledger.list', {}, craftSessionToken({ sid: 'ses_nope2', jti: 'jti_nope2' }));
  check('r1: ledger.list with unknown session denied 401', badToken.status === 401, JSON.stringify(badToken));

  const revokedToken = await ledgerCall('ledger.list', {}, mintedToken);
  check('r1: ledger.list with revoked session denied 401', revokedToken.status === 401, JSON.stringify(revokedToken));

  // Fresh live session (the earlier minted token was revoked above).
  proxyPasswordOk = true;
  const mint2 = await workerCall('auth.mint', { idToken: signGoogleToken(), appPassword: 'correct-horse' });
  const liveToken = mint2.body.data?.sessionToken ?? null;
  check('r1: fresh session minted for ledger harness', mint2.status === 200 && typeof liveToken === 'string', JSON.stringify(mint2));

  const authList = await ledgerCall('ledger.list', {}, liveToken);
  check('r1: authenticated ledger.list succeeds (empty store)', authList.status === 200 && authList.body.ok === true && Array.isArray(authList.body.data?.items) && authList.body.data.items.length === 0, JSON.stringify(authList));

  const authChain = await ledgerCall('ledger.verify-chain', {}, liveToken);
  check('r1: authenticated ledger.verify-chain succeeds', authChain.status === 200 && authChain.body.ok === true, JSON.stringify(authChain));

  // Non-ledger route unchanged: still allowed while global gate OFF.
  const scaffolding = await workerCall('unknown.action', {});
  check('r1: non-ledger unauthenticated route unchanged (gate OFF)', scaffolding.status === 200 && scaffolding.body.data?.authEnforced === false, JSON.stringify(scaffolding));
}

/* ------------------------------------------------------------------ */

rmSync(workdir, { recursive: true, force: true });
console.log(`\nF1 identity tests: ${passed} passed, ${failed} failed.`);
if (failed > 0) {
  console.log(`Failures: ${failures.join(', ')}`);
  process.exit(1);
}
