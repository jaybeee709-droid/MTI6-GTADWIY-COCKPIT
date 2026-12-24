/* Hooks Lane C test — plain node, no deps, NO network.
 * Run: node scripts/hooks-lane-c-test.mjs
 * Fake fetch/transport/clock throughout; real HMAC via node:crypto
 * to prove the WebCrypto verifier accepts genuine signatures. */
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as H from '../src/hooks-lane-c-https-fetch.ts';
import * as R from '../src/hooks-lane-c-rpc-federation.ts';
import * as W from '../src/hooks-lane-c-webhook-guard.ts';
import * as C from '../src/hooks-lane-c-cert-pinning.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let n = 0;
const check = async (name, fn) => { await fn(); n += 1; console.log(`ok ${n} - ${name}`); };
const noSleep = async () => {};
const resp = (status, headers = {}) => new Response('x', { status, headers });

await check('https: http rejected, loopback only with opt-in, query never in error', async () => {
  assert.equal(H.httpsUrlProblem('https://example.com/a'), null);
  assert.equal(H.httpsUrlProblem('http://example.com/a'), 'HTTPS_REQUIRED');
  assert.equal(H.httpsUrlProblem('http://127.0.0.1:5173/a'), 'HTTPS_REQUIRED');
  assert.equal(H.httpsUrlProblem('http://127.0.0.1:5173/a', true), null);
  assert.equal(H.httpsUrlProblem('not a url'), 'INVALID_URL');
  await assert.rejects(
    H.httpsFetchWithRetry('http://example.com/a?key=SECRETVALUE'),
    (e) => e.code === 'HTTPS_REQUIRED' && !e.message.includes('SECRETVALUE')
      && !e.safeUrl.includes('SECRETVALUE'));
});

await check('https: retryable 503 then 200; attempts recorded; Retry-After honoured', async () => {
  let calls = 0; const delays = []; const attempts = [];
  const res = await H.httpsFetchWithRetry('https://example.com/data', {
    fetchImpl: async () => (++calls === 1 ? resp(503, { 'retry-after': '2' }) : resp(200)),
    sleep: async (ms) => { delays.push(ms); },
    random: () => 0, now: () => 1_000_000,
    onAttempt: (a) => attempts.push(a),
  });
  assert.equal(res.status, 200);
  assert.equal(calls, 2);
  assert.deepEqual(delays, [2000]); // Retry-After beats zero jitter
  assert.equal(attempts[0].outcome, 'RETRYABLE_STATUS');
  assert.equal(H.retryAfterMs('3', 0), 3000);
  assert.equal(H.retryAfterMs(new Date(5000).toUTCString(), 1000), 4000);
  assert.equal(H.retryAfterMs('garbage', 0), null);
});

await check('https: retries exhausted on persistent 500; single-attempt returns Response', async () => {
  let calls = 0;
  await assert.rejects(
    H.httpsFetchWithRetry('https://example.com/', {
      maxAttempts: 3, sleep: noSleep, random: () => 0,
      fetchImpl: async () => { calls += 1; return resp(500); },
    }),
    (e) => e.code === 'RETRIES_EXHAUSTED' && e.attempts === 3 && e.lastStatus === 500);
  assert.equal(calls, 3);
  const one = await H.httpsFetchWithRetry('https://example.com/', {
    maxAttempts: 1, fetchImpl: async () => resp(500),
  });
  assert.equal(one.status, 500); // caller asked for one attempt: untouched
  const notFound = await H.httpsFetchWithRetry('https://example.com/', {
    sleep: noSleep, fetchImpl: async () => resp(404),
  });
  assert.equal(notFound.status, 404); // 404 is an answer, not retried
});

await check('https: POST and streamed bodies are never resent; PUT only on opt-in', async () => {
  let calls = 0;
  const flaky = async () => { calls += 1; return resp(503); };
  const post = await H.httpsFetchWithRetry('https://example.com/', {
    method: 'POST', body: 'payload', sleep: noSleep, fetchImpl: flaky,
  });
  assert.equal(post.status, 503); assert.equal(calls, 1);
  calls = 0;
  await H.httpsFetchWithRetry('https://example.com/', {
    method: 'GET', body: new FormData(), sleep: noSleep, fetchImpl: flaky,
  });
  assert.equal(calls, 1); // one-shot body
  assert.equal(H.isReplayableBody('x'), true);
  assert.equal(H.isReplayableBody(new FormData()), false);
  calls = 0;
  await assert.rejects(H.httpsFetchWithRetry('https://example.com/', {
    method: 'PUT', body: 'x', retryStateChangingIdempotent: true,
    maxAttempts: 2, sleep: noSleep, fetchImpl: flaky,
  }), (e) => e.code === 'RETRIES_EXHAUSTED');
  assert.equal(calls, 2);
});

await check('https: timeout aborts attempt; caller abort never retried', async () => {
  const hang = (input, init) => new Promise((_, reject) => {
    init.signal.addEventListener('abort', () => reject(new Error('aborted')));
  });
  await assert.rejects(
    H.httpsFetchWithRetry('https://example.com/', {
      timeoutMs: 100, maxAttempts: 1, fetchImpl: hang,
    }),
    (e) => e.code === 'TIMEOUT' && e.attempts === 1);
  let calls = 0;
  const ctl = new AbortController();
  const p = H.httpsFetchWithRetry('https://example.com/', {
    signal: ctl.signal, sleep: noSleep,
    fetchImpl: (i, init) => { calls += 1; return hang(i, init); },
  });
  ctl.abort();
  await assert.rejects(p, (e) => e.code === 'CALLER_ABORTED');
  assert.equal(calls, 1);
});

await check('rpc: deny-first method gate, execution disabled', () => {
  for (const m of ['eth_sendRawTransaction', 'eth_sendTransaction',
    'personal_sign', 'eth_sign', 'sendTransaction', 'requestAirdrop',
    'wallet_sendCalls', 'eth_subscribe']) {
    assert.equal(R.rpcMethodVerdict(m).allowed, false, m);
  }
  assert.equal(R.rpcMethodVerdict('eth_blockNumber').allowed, true);
  assert.equal(R.rpcMethodVerdict('getSlot').allowed, true);
  assert.equal(R.rpcMethodVerdict('debug_traceTransaction').allowed, false);
  assert.equal(R.canExecuteTransaction(), false);
  assert.equal(R.RPC_FEDERATION_EXECUTION, 'DISABLED');
});

await check('rpc: UNKNOWN health is score null, never 0; scoring from observations only', () => {
  let t = 1_000_000;
  const fed = new R.RpcFederation([
    R.rpcEndpoint('a', 'https://a.example.com', 'evm', 1),
    R.rpcEndpoint('b', 'https://b.example.com', 'evm', 2),
  ], { now: () => t });
  const h0 = fed.health('a');
  assert.equal(h0.state, 'UNKNOWN'); assert.equal(h0.score, null);
  assert.equal(h0.ewmaLatencyMs, null);
  assert.deepEqual(fed.failoverOrder('evm').map((e) => e.id), ['a', 'b']); // priority
  fed.recordObservation('b', { ok: true, latencyMs: 80, status: 200 });
  fed.recordObservation('b', { ok: true, latencyMs: 90, status: 200 });
  const hb = fed.health('b');
  assert.equal(hb.state, 'HEALTHY'); assert.ok(hb.score >= 90, hb.score);
  // measured-healthy outranks UNKNOWN; UNKNOWN outranks degraded
  assert.deepEqual(fed.failoverOrder('evm').map((e) => e.id), ['b', 'a']);
  fed.recordObservation('a', { ok: false, latencyMs: null, status: 503 });
  assert.equal(fed.health('a').state, 'DEGRADED');
  assert.deepEqual(fed.failoverOrder('evm').map((e) => e.id), ['b', 'a']);
  assert.throws(() => fed.add(R.rpcEndpoint('c', 'http://c.example.com', 'evm')), /https/);
  assert.throws(() => fed.health('nope'), /unknown endpoint/);
  t += 1; // clock is injectable, no wall-time dependence
});

await check('rpc: cooldown circuit opens after threshold, success closes it', () => {
  let t = 0;
  const fed = new R.RpcFederation(
    [R.rpcEndpoint('a', 'https://a.example.com', 'evm')],
    { failureThreshold: 3, cooldownMs: 30_000, now: () => t });
  for (let i = 0; i < 3; i += 1) {
    fed.recordObservation('a', { ok: false, latencyMs: 10, status: 500 });
  }
  assert.equal(fed.health('a').state, 'COOLDOWN');
  assert.deepEqual(fed.failoverOrder('evm'), []);
  t = 30_001;
  assert.equal(fed.failoverOrder('evm').length, 1); // half-open by time
  fed.recordObservation('a', { ok: true, latencyMs: 50, status: 200 });
  assert.equal(fed.health('a').consecutiveFailures, 0);
  assert.equal(fed.health('a').cooldownUntilMs, null);
});

await check('rpc: failover across endpoints; deterministic RPC error does not fail over', async () => {
  const fed = new R.RpcFederation([
    R.rpcEndpoint('a', 'https://a.example.com', 'evm', 1),
    R.rpcEndpoint('b', 'https://b.example.com', 'evm', 2),
  ]);
  const seen = [];
  const out = await R.callReadOnlyRpc(fed, 'evm', 'eth_blockNumber', [],
    async (ep) => {
      seen.push(ep.id);
      return ep.id === 'a'
        ? { status: 503, body: null }
        : { status: 200, body: { jsonrpc: '2.0', id: 1, result: '0x10' } };
    });
  assert.equal(out.result, '0x10');
  assert.equal(out.endpointId, 'b');
  assert.deepEqual(seen, ['a', 'b']);
  assert.equal(fed.health('a').failures, 1);
  assert.equal(fed.health('b').successes, 1);

  const fed2 = new R.RpcFederation([
    R.rpcEndpoint('a', 'https://a.example.com', 'evm', 1),
    R.rpcEndpoint('b', 'https://b.example.com', 'evm', 2),
  ]);
  let calls2 = 0;
  await assert.rejects(
    R.callReadOnlyRpc(fed2, 'evm', 'eth_getBalance', ['bad'],
      async () => { calls2 += 1;
        return { status: 200, body: { error: { code: -32602, message: 'invalid params' } } }; }),
    /RPC error -32602/);
  assert.equal(calls2, 1); // caller error: no failover, no health punishment
  assert.equal(fed2.health('a').observations, 0);

  await assert.rejects(
    R.callReadOnlyRpc(fed, 'evm', 'eth_sendRawTransaction', ['0x'],
      async () => { throw new Error('transport must not be called'); }),
    /refused \(FORBIDDEN_METHOD\)/);
  await assert.rejects(
    R.callReadOnlyRpc(new R.RpcFederation(), 'evm', 'eth_blockNumber', [],
      async () => ({ status: 200, body: {} })),
    /no eligible RPC endpoint/);
});

const SECRET = 'test-secret-not-a-real-key';
const sign = (body, secret = SECRET) =>
  createHmac('sha256', secret).update(body).digest('hex');

await check('webhook: genuine HMAC accepted (hex, sha256=, stripe-style); replay refused', async () => {
  const t = 1_700_000_000_000;
  const store = new W.MemoryReplayStore({ now: () => t });
  const body = '{"id":"evt_1","type":"ping"}';
  const v1 = await W.verifyWebhook({
    secret: SECRET, rawBody: body, signatureHeader: sign(body),
    timestampHeader: String(t / 1000), replayStore: store, now: () => t,
    provider: 'test', eventId: 'evt_1',
  });
  assert.equal(v1.ok, true);
  assert.equal(v1.replayStoreKind, 'MEMORY_LOCAL_ONLY');
  const replay = await W.verifyWebhook({
    secret: SECRET, rawBody: body, signatureHeader: `sha256=${sign(body)}`,
    timestampHeader: String(t / 1000), replayStore: store, now: () => t,
    provider: 'test', eventId: 'evt_1',
  });
  assert.deepEqual(replay, { ok: false, reason: 'REPLAY' });
  // Stripe-style t=,v1= over "timestamp.body"
  const ts = t / 1000;
  const stripeSig = sign(`${ts}.${body}`);
  const v2 = await W.verifyWebhook({
    secret: SECRET, rawBody: body,
    signatureHeader: `t=${ts},v1=${stripeSig}`,
    signedPayload: 'timestamp.body',
    replayStore: new W.MemoryReplayStore({ now: () => t }), now: () => t,
  });
  assert.equal(v2.ok, true);
});

await check('webhook: tamper, wrong secret, stale/future, missing pieces all refused', async () => {
  const t = 1_700_000_000_000;
  const body = '{"id":"evt_2"}';
  const base = {
    secret: SECRET, rawBody: body, signatureHeader: sign(body),
    timestampHeader: String(t / 1000),
    replayStore: new W.MemoryReplayStore({ now: () => t }), now: () => t,
  };
  assert.equal((await W.verifyWebhook({ ...base, rawBody: '{"id":"evil"}' })).reason,
    'BAD_SIGNATURE');
  assert.equal((await W.verifyWebhook({ ...base, secret: 'wrong' })).reason,
    'BAD_SIGNATURE');
  assert.equal((await W.verifyWebhook({
    ...base, timestampHeader: String(t / 1000 - 301),
    signatureHeader: sign(body),
  })).reason, 'STALE_TIMESTAMP');
  assert.equal((await W.verifyWebhook({
    ...base, timestampHeader: String(t / 1000 + 301),
  })).reason, 'FUTURE_TIMESTAMP');
  assert.equal((await W.verifyWebhook({ ...base, signatureHeader: null })).reason,
    'MISSING_SIGNATURE');
  assert.equal((await W.verifyWebhook({ ...base, signatureHeader: 'zz!' })).reason,
    'MALFORMED_SIGNATURE');
  assert.equal((await W.verifyWebhook({ ...base, timestampHeader: null })).reason,
    'MISSING_TIMESTAMP');
  // forged delivery must not poison the replay store for the real one
  const store = new W.MemoryReplayStore({ now: () => t });
  await W.verifyWebhook({ ...base, replayStore: store, secret: 'wrong', eventId: 'evt_2' });
  const real = await W.verifyWebhook({ ...base, replayStore: store, eventId: 'evt_2' });
  assert.equal(real.ok, true);
  assert.equal(W.canExecuteTransaction(), false);
});

await check('cert-pinning: honest MISSING/NOT_ENFORCED record; pins are record-only', () => {
  const r = C.CERT_PINNING_RECORD;
  assert.equal(r.hook, 'MISSING');
  assert.equal(r.connection, 'NOT_CONNECTED');
  assert.equal(r.enforcement, 'NOT_ENFORCED');
  assert.equal(r.execution, 'DISABLED');
  const cap = C.assessPinningCapability({ isBrowserPage: true });
  assert.equal(cap.capability, 'NOT_AVAILABLE_IN_BROWSER');
  assert.equal(cap.enforced, false);
  assert.equal(C.assessPinningCapability({ hasNativeBridge: true }).enforced, false);
  const pin = 'A'.repeat(43) + '=';
  const pin2 = 'B'.repeat(43) + '=';
  const good = [
    C.certPinRecord('example.com', pin, false, '2027-01-01T00:00:00Z'),
    C.certPinRecord('example.com', pin2, true, '2027-01-01T00:00:00Z'),
  ];
  assert.deepEqual(C.certPinRecordProblems(good, Date.parse('2026-12-23')), []);
  assert.ok(C.certPinRecordProblems([good[0]], Date.parse('2026-12-23'))
    .some((p) => /no backup pin/.test(p)));
  assert.ok(C.certPinRecordProblems(
    [C.certPinRecord('example.com', 'short', false, '2020-01-01T00:00:00Z')],
    Date.parse('2026-12-23')).length >= 2);
  assert.equal(C.canExecuteTransaction(), false);
});

await check('lane discipline: no live claims, no credentials, execution disabled in sources', () => {
  for (const f of ['hooks-lane-c-https-fetch', 'hooks-lane-c-rpc-federation',
    'hooks-lane-c-webhook-guard', 'hooks-lane-c-cert-pinning']) {
    const src = readFileSync(join(ROOT, 'src', `${f}.ts`), 'utf8');
    assert.match(src, /Execution DISABLED|execution DISABLED|EXECUTION = 'DISABLED'/, f);
    assert.match(src, /canExecuteTransaction\(\): false/, f);
    assert.doesNotMatch(src, /sk-[A-Za-z0-9]{8,}|Bearer\s+[A-Za-z0-9._-]{12,}/, f);
    assert.doesNotMatch(src, /'LIVE_VERIFIED'|connection: 'CONNECTED'/, f);
  }
  assert.equal(H.canExecuteTransaction(), false);
});

console.log(`\nhooks-lane-c: ${n}/${n} checks passed`);
