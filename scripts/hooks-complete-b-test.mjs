/* Hooks Complete B test — plain node, no deps, no network.
 * Run: node scripts/hooks-complete-b-test.mjs
 * Proves the six PARTIAL-row seams stay inert: no join, no
 * connect/open/write transition, memory-only session binding,
 * inert passkey options, secret-free PKCE, watch-only
 * WalletConnect with no invented address. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as B from '../src/hooks-complete-b.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let n = 0;
const check = async (name, fn) => { await fn(); n += 1; console.log(`ok ${n} - ${name}`); };
const TAP = { ownerTap: true };

await check('registry: exactly the 6 PARTIAL rows, DISABLED, honest', () => {
  assert.deepEqual(B.hooksCompleteBProblems(), []);
  assert.equal(B.HOOKS_COMPLETE_B.length, 6);
  assert.ok(B.HOOKS_COMPLETE_B.every((r) => r.execution === 'DISABLED'
    && r.seam && r.stillMissing));
  assert.equal(B.canExecuteTransaction(), false);
  assert.equal(B.HOOKS_COMPLETE_B_EXECUTION, 'DISABLED');
  // negative controls
  const row = B.HOOKS_COMPLETE_B[0];
  assert.ok(B.hooksCompleteBProblems([{ ...row, execution: 'ENABLED' }])
    .some((p) => /DISABLED/.test(p)));
  assert.ok(B.hooksCompleteBProblems([row, row])
    .some((p) => /duplicate/.test(p)));
  assert.ok(B.hooksCompleteBProblems(
    B.HOOKS_COMPLETE_B.map((r) => r.auditId === 'auth.walletconnect'
      ? { ...r, connection: 'LIVE' } : r))
    .some((p) => /live leg/.test(p)));
  assert.ok(B.hooksCompleteBProblems(B.HOOKS_COMPLETE_B.slice(1))
    .some((p) => /missing row/.test(p)));
});

await check('tailscale: owner-explicit record, no join, no key', () => {
  const none = B.tailscaleStatusRecord();
  assert.equal(none.status, 'OWNER_RULING_REQUIRED');
  assert.equal(none.connection, 'NOT_CONNECTED');
  assert.equal(none.joinAttempted, false);
  assert.equal(none.authKeyCollected, false);
  assert.equal(none.joinedDeviceCount, null); // UNKNOWN, not 0
  assert.equal(none.healthState, 'UNMEASURED');
  const approved = B.tailscaleStatusRecord(
    { ownerExplicitApproval: true, deviceLabel: 'Galaxy A14 5G' });
  assert.equal(approved.status, 'OWNER_APPROVED_NOT_JOINED');
  assert.equal(approved.joinAttempted, false);
  const reported = B.tailscaleStatusRecord(
    { ownerExplicitApproval: true, ownerReportedJoined: true });
  assert.equal(reported.status, 'OWNER_REPORTED_JOINED_UNMEASURED');
  assert.equal(reported.connection, 'NOT_CONNECTED'); // unmeasured
  // secret material refused, and not echoed back
  const bad = B.tailscaleStatusRecord(
    { ownerExplicitApproval: true, authKey: 'tskey-must-not-leak' });
  assert.equal(bad.status, 'REJECTED');
  assert.ok(!JSON.stringify(bad).includes('tskey-must-not-leak'));
  // join seam inert with and without tap
  assert.equal(B.requestTailscaleJoin(null,
    { ownerExplicitApproval: true }).status, 'OWNER_RULING_REQUIRED');
  const tapped = B.requestTailscaleJoin(TAP,
    { ownerExplicitApproval: true });
  assert.equal(tapped.status, 'OWNER_APPROVED_NOT_JOINED');
  assert.equal(tapped.joinAttempted, false);
});

await check('device machine: SELECTED_NOT_CONNECTED, connect/open/write refused', () => {
  for (const kind of B.DEVICE_KINDS) {
    let s = B.createDeviceSession(kind);
    assert.equal(s.state, 'IDLE_NOT_CONNECTED');
    const sel = B.transitionDeviceSession(s,
      { type: 'SELECT', deviceLabel: 'Picked thing' });
    assert.equal(sel.accepted, true);
    s = sel.session;
    assert.equal(s.state, 'SELECTED_NOT_CONNECTED');
    assert.deepEqual([s.connected, s.opened, s.written],
      [false, false, false]);
    for (const type of ['CONNECT', 'OPEN', 'WRITE']) {
      const t = B.transitionDeviceSession(s, { type });
      assert.equal(t.accepted, false, `${kind} ${type}`);
      assert.equal(t.refusal, 'FORBIDDEN_BY_DESIGN');
      assert.equal(t.session.state, 'SELECTED_NOT_CONNECTED');
      assert.equal(t.session.connection, 'NOT_CONNECTED');
    }
    const de = B.transitionDeviceSession(s, { type: 'DESELECT' });
    assert.equal(de.session.state, 'DESELECTED_NOT_CONNECTED');
    assert.equal(de.session.deviceLabel, null);
    assert.equal(B.transitionDeviceSession(de.session,
      { type: 'RESET' }).session.state, 'IDLE_NOT_CONNECTED');
    // refusals also hold from idle
    assert.equal(B.transitionDeviceSession(
      B.createDeviceSession(kind), { type: 'CONNECT' }).accepted, false);
  }
});

await check('session-token: binding/expiry, memory-only, no token value', () => {
  const made = B.createSessionBinding({ sid: 'ses_abc', jti: 'jti_xyz',
    scope: 'owner', issuedAtSeconds: 1000, expiresAtSeconds: 2800 });
  assert.equal(made.ok, true);
  const b = made.binding;
  assert.equal(b.persistence, 'MEMORY_ONLY');
  assert.equal(b.tokenValueStored, false);
  const at = (now, presented = { sid: 'ses_abc', jti: 'jti_xyz' },
    revoked) => B.evaluateSessionBinding(b, presented, now, revoked).state;
  assert.equal(at(1500), 'ACTIVE_MEMORY_ONLY');
  assert.equal(at(999), 'NOT_YET_VALID');
  assert.equal(at(2800), 'EXPIRED');
  assert.equal(at(1500, { sid: 'ses_other', jti: 'jti_xyz' }),
    'BINDING_MISMATCH');
  assert.equal(at(1500, { sid: 'ses_abc', jti: 'jti_xyz',
    scope: 'admin' }), 'BINDING_MISMATCH');
  assert.equal(at(1500, undefined, new Set(['jti_xyz'])), 'REVOKED');
  assert.equal(B.evaluateSessionBinding(null, {}, 1500).state, 'NO_BINDING');
  // guards: lifetime cap, expiry order, token-shaped ids, secret field
  assert.equal(B.createSessionBinding({ sid: 's', jti: 'j',
    issuedAtSeconds: 0, expiresAtSeconds: 1801 }).ok, false);
  assert.equal(B.createSessionBinding({ sid: 's', jti: 'j',
    issuedAtSeconds: 10, expiresAtSeconds: 10 }).ok, false);
  assert.equal(B.createSessionBinding({
    sid: 'aaaabbbbcccc.ddddeeeeffff.gggghhhhiiiijjjj', jti: 'j',
    issuedAtSeconds: 0, expiresAtSeconds: 60 }).ok, false);
  assert.equal(B.createSessionBinding({ sid: 's', jti: 'j',
    token: 'must-not-store', issuedAtSeconds: 0,
    expiresAtSeconds: 60 }).ok, false);
  // store is a closure: put/get/revoke/clear, dies with process
  const store = B.createMemorySessionStore();
  assert.equal(store.persistence, 'MEMORY_ONLY');
  store.put(b);
  assert.equal(store.get('ses_abc'), b);
  assert.equal(store.size(), 1);
  store.revoke('jti_xyz');
  assert.equal(store.isRevoked('jti_xyz'), true);
  store.clear();
  assert.equal(store.get('ses_abc'), null);
  assert.equal(store.size(), 0);
});

await check('passkey: inert options builder, no server claim', () => {
  const challenge = 'A'.repeat(43); // b64u-shaped, >=16 bytes
  const create = B.buildPasskeyCeremonyOptions({ ceremony: 'create',
    rpId: 'example.com', rpName: 'MTI6',
    serverChallengeB64u: challenge, userIdB64u: 'dXNlcg',
    userName: 'owner' });
  assert.equal(create.state, 'OPTIONS_BUILT_INERT');
  assert.equal(create.ceremonyStarted, false);
  assert.equal(create.serverClaim, 'NONE_NOT_VERIFIED');
  assert.equal(create.connection, 'NOT_CONNECTED');
  assert.equal(create.publicKey.challenge, challenge);
  assert.equal(create.publicKey.attestation, 'none');
  assert.equal(create.publicKey.authenticatorSelection.userVerification,
    'required');
  const get = B.buildPasskeyCeremonyOptions({ ceremony: 'get',
    rpId: 'example.com', serverChallengeB64u: challenge });
  assert.equal(get.state, 'OPTIONS_BUILT_INERT');
  assert.equal(get.publicKey.rpId, 'example.com');
  // no/short challenge or bad RP -> not configured, options null
  for (const input of [
    { rpId: 'example.com' },
    { rpId: 'example.com', serverChallengeB64u: 'short' },
    { serverChallengeB64u: challenge },
    { rpId: 'not a host', serverChallengeB64u: challenge },
  ]) {
    const r = B.buildPasskeyCeremonyOptions(input);
    assert.equal(r.state, 'SERVER_NOT_CONFIGURED');
    assert.equal(r.publicKey, null);
    assert.equal(r.ceremonyStarted, false);
  }
  assert.equal(B.buildPasskeyCeremonyOptions({ rpId: 'example.com',
    serverChallengeB64u: challenge, secret: 'x' }).state, 'REJECTED');
  // timeout clamped
  assert.equal(B.buildPasskeyCeremonyOptions({ rpId: 'example.com',
    serverChallengeB64u: challenge, timeoutMs: 999999 })
    .publicKey.timeout, 120000);
});

await check('oauth: PKCE S256 + state builder, no secrets, nothing opened', async () => {
  // RFC 7636 appendix B vector
  assert.equal(await B.pkceS256Challenge(
    'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'),
    'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
  assert.equal(B.isValidCodeVerifier('short'), false);
  await assert.rejects(() => B.pkceS256Challenge('short'));
  const req = await B.buildOAuthPkceRequest({
    providerId: 'example-provider', clientId: 'public-client-id',
    authorizationEndpoint: 'https://provider.example/authorize',
    redirectUri: 'https://cockpit.example/callback',
    scopes: ['openid', 'profile'] });
  assert.equal(req.state, 'REQUEST_BUILT_NOT_OPENED');
  assert.equal(req.opened, false);
  assert.equal(req.clientSecretUsed, false);
  assert.equal(req.connection, 'NOT_CONNECTED');
  assert.ok(B.isValidCodeVerifier(req.codeVerifier));
  const url = new URL(req.authorizationUrl);
  assert.equal(url.searchParams.get('response_type'), 'code');
  assert.equal(url.searchParams.get('code_challenge_method'), 'S256');
  assert.equal(url.searchParams.get('code_challenge'),
    await B.pkceS256Challenge(req.codeVerifier));
  assert.equal(url.searchParams.get('state'), req.oauthState);
  assert.equal(url.searchParams.get('nonce'), req.nonce);
  assert.ok(!req.authorizationUrl.includes(req.codeVerifier));
  assert.ok(!/secret/i.test(req.authorizationUrl));
  // fresh randomness per request
  const req2 = await B.buildOAuthPkceRequest({
    providerId: 'example-provider', clientId: 'public-client-id',
    authorizationEndpoint: 'https://provider.example/authorize',
    redirectUri: 'https://cockpit.example/callback' });
  assert.notEqual(req2.oauthState, req.oauthState);
  assert.notEqual(req2.codeVerifier, req.codeVerifier);
  // refusals: secret field, non-https endpoints, missing ids
  for (const input of [
    { providerId: 'p', clientId: 'c', clientSecret: 'must-not-leak',
      authorizationEndpoint: 'https://provider.example/authorize',
      redirectUri: 'https://cockpit.example/callback' },
    { providerId: 'p', clientId: 'c',
      authorizationEndpoint: 'http://provider.example/authorize',
      redirectUri: 'https://cockpit.example/callback' },
    { providerId: 'p', clientId: 'c',
      authorizationEndpoint: 'https://provider.example/authorize',
      redirectUri: 'http://evil.example/callback' },
    { clientId: 'c',
      authorizationEndpoint: 'https://provider.example/authorize',
      redirectUri: 'https://cockpit.example/callback' },
  ]) {
    const r = await B.buildOAuthPkceRequest(input);
    assert.equal(r.state, 'REJECTED');
    assert.equal(r.authorizationUrl, null);
    assert.ok(!JSON.stringify(r).includes('must-not-leak'));
  }
  // callback state binding; code never echoed/stored
  assert.equal(B.validateOAuthCallback({ expectedState: req.oauthState,
    returnedState: req.oauthState, codePresent: true }).state,
    'STATE_MATCH_CODE_PRESENT');
  assert.equal(B.validateOAuthCallback({ expectedState: req.oauthState,
    returnedState: 'forged', codePresent: true }).state, 'STATE_MISMATCH');
  assert.equal(B.validateOAuthCallback({ expectedState: req.oauthState,
    returnedState: req.oauthState, codePresent: false }).state, 'NO_CODE');
  const err = B.validateOAuthCallback({ expectedState: req.oauthState,
    returnedState: req.oauthState, errorPresent: true });
  assert.equal(err.state, 'PROVIDER_ERROR');
  assert.equal(err.codeStored, false);
});

await check('walletconnect: watch-only record, DISABLED, no invented address', () => {
  const none = B.walletConnectWatchOnlyRecord();
  assert.equal(none.state, 'NOT_CONNECTED');
  assert.equal(none.address, null); // NO_DATA, never invented
  assert.equal(none.addressSource, 'NONE_NO_DATA');
  assert.equal(none.chainId, null);
  assert.equal(none.watchOnly, true);
  assert.equal(none.signing, 'DISABLED');
  assert.equal(none.execution, 'DISABLED');
  const owner = B.walletConnectWatchOnlyRecord({
    ownerSuppliedAddress: '0x0000000000000000000000000000000000000001',
    chainId: 1 });
  assert.equal(owner.state, 'RECORDED_WATCH_ONLY_NOT_CONNECTED');
  assert.equal(owner.addressSource, 'OWNER_SUPPLIED_UNVERIFIED');
  assert.equal(owner.connection, 'NOT_CONNECTED');
  assert.equal(B.walletConnectWatchOnlyRecord(
    { ownerSuppliedAddress: 'not-an-address' }).state, 'REJECTED');
  const seed = B.walletConnectWatchOnlyRecord(
    { privateKey: 'must-not-leak' });
  assert.equal(seed.state, 'REJECTED');
  assert.ok(!JSON.stringify(seed).includes('must-not-leak'));
  assert.equal(B.walletConnectMethodAllowed('eth_accounts'), true);
  assert.equal(B.walletConnectMethodAllowed('eth_chainId'), true);
  for (const m of B.WALLETCONNECT_FORBIDDEN_METHODS) {
    assert.equal(B.walletConnectMethodAllowed(m), false, m);
  }
  assert.equal(B.walletConnectMethodAllowed('eth_sendRawTransaction'),
    false);
});

await check('source scan: no network/storage/credential/device APIs', () => {
  const src = readFileSync(join(ROOT, 'src/hooks-complete-b.ts'), 'utf8');
  for (const banned of [
    /\bfetch\s*\(/, /XMLHttpRequest/, /WebSocket/, /EventSource/,
    /localStorage/, /sessionStorage/, /indexedDB/, /document\.cookie/,
    /navigator\s*\.\s*credentials/, /credentials\s*\.\s*(create|get)\s*\(/,
    /requestDevice\s*\(/, /requestPort\s*\(/, /gatt/, /\.open\s*\(/,
    /\.write\s*\(/, /window\.open/, /location\s*\.\s*(href|assign)/,
    /canExecuteTransaction\(\)\s*:\s*true/,
  ]) {
    assert.ok(!banned.test(src), `banned pattern ${banned}`);
  }
});

console.log(`hooks-complete-b: ${n} checks passed`);
