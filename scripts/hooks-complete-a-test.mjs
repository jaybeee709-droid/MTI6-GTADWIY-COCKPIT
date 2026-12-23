/* Hooks Complete A test — plain node, no deps, NO network.
 * Run: node scripts/hooks-complete-a-test.mjs
 * Webhook HMAC is real (node:crypto) against the WebCrypto guard;
 * WebSocket and socket.io/mqtt/grpc-web transports are injected
 * fakes, so every "open"/"message" below is a simulated platform
 * event inside the test, never a live connection claim. */
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as A from '../src/hooks-complete-a.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let n = 0;
const check = async (name, fn) => { await fn(); n += 1; console.log(`ok ${n} - ${name}`); };
const TAP = { ownerTap: true };
const NOW = 1_700_000_000_000;               // fixed clock, ms
const now = () => NOW;
const SECRET = 'test-only-webhook-secret-not-a-real-credential';
const sign = (body, secret = SECRET) =>
  createHmac('sha256', secret).update(body).digest('hex');
const signedReq = (body, extra = {}) => ({
  method: 'POST',
  headers: { 'X-Signature': `sha256=${sign(body)}`,
    'x-timestamp': String(NOW / 1000), 'x-event-id': 'evt-1', ...extra },
  rawBody: body,
});

/* ---------- 1. api.webhook-inbound receiver ---------- */

await check('webhook: verified delivery accepted once, replay refused, no secret echoed', async () => {
  const events = [];
  const rx = A.createWebhookReceiver({ provider: 'test-provider', now,
    secretProvider: () => SECRET, onEvent: (ev) => events.push(ev) });
  assert.equal(rx.configured, true);
  assert.equal(rx.connection, 'NOT_CONNECTED');
  const body = JSON.stringify({ type: 'ping', value: 1 });
  const ok = await rx.handle(signedReq(body));
  assert.equal(ok.ok, true); assert.equal(ok.status, 200);
  assert.equal(ok.code, 'ACCEPTED'); assert.equal(ok.execution, 'DISABLED');
  assert.equal(ok.connection, 'NOT_CONNECTED'); // delivery != standing leg
  assert.equal(events.length, 1);
  assert.equal(events[0].json.type, 'ping');
  assert.equal(events[0].replayStoreKind, 'MEMORY_LOCAL_ONLY');
  assert.ok(!JSON.stringify(ok).includes(SECRET));
  assert.ok(!JSON.stringify(ok).includes(sign(body)));
  assert.ok(!JSON.stringify(ok).includes('ping'));
  const dup = await rx.handle(signedReq(body));
  assert.equal(dup.ok, false); assert.equal(dup.status, 409);
  assert.equal(dup.code, 'REPLAY'); assert.equal(events.length, 1);
  assert.equal(rx.acceptedCount, 1); assert.equal(rx.rejectedCount, 1);
});

await check('webhook: bad/missing/stale signature refused, onEvent never runs, store unpoisoned', async () => {
  let ran = 0;
  const rx = A.createWebhookReceiver({ provider: 'p', now,
    secretProvider: () => SECRET, onEvent: () => { ran += 1; } });
  const body = '{"a":1}';
  const bad = await rx.handle({ method: 'POST', rawBody: body,
    headers: { 'x-signature': `sha256=${sign(body, 'wrong-secret')}`,
      'x-timestamp': String(NOW / 1000), 'x-event-id': 'e-bad' } });
  assert.equal(bad.status, 401); assert.equal(bad.code, 'BAD_SIGNATURE');
  const missing = await rx.handle({ method: 'POST', rawBody: body,
    headers: { 'x-timestamp': String(NOW / 1000) } });
  assert.equal(missing.code, 'MISSING_SIGNATURE');
  const stale = await rx.handle({ method: 'POST', rawBody: body,
    headers: { 'x-signature': `sha256=${sign(body)}`,
      'x-timestamp': String(NOW / 1000 - 10_000), 'x-event-id': 'e-stale' } });
  assert.equal(stale.code, 'STALE_TIMESTAMP');
  assert.equal(ran, 0);
  // Forged attempt with event id e-bad did not poison the replay store:
  const good = await rx.handle({ method: 'POST', rawBody: body,
    headers: { 'x-signature': `sha256=${sign(body)}`,
      'x-timestamp': String(NOW / 1000), 'x-event-id': 'e-bad' } });
  assert.equal(good.code, 'ACCEPTED'); assert.equal(ran, 1);
});

await check('webhook: NOT_CONFIGURED without secret/verifier, method + size gates', async () => {
  const bare = A.createWebhookReceiver({ provider: 'p', now });
  assert.equal(bare.configured, false);
  const r1 = await bare.handle(signedReq('{}'));
  assert.equal(r1.status, 503); assert.equal(r1.code, 'NOT_CONFIGURED');
  const unplaced = A.createWebhookReceiver({ provider: 'p', now,
    secretProvider: () => null });
  const r2 = await unplaced.handle(signedReq('{}'));
  assert.equal(r2.status, 503); assert.equal(r2.code, 'NOT_CONFIGURED');
  const rx = A.createWebhookReceiver({ provider: 'p', now, maxBodyBytes: 8,
    secretProvider: () => SECRET });
  const get = await rx.handle({ method: 'GET', headers: {}, rawBody: '' });
  assert.equal(get.status, 405); assert.equal(get.code, 'METHOD_NOT_ALLOWED');
  const big = await rx.handle(signedReq('{"too":"large-body"}'));
  assert.equal(big.status, 413); assert.equal(big.code, 'BODY_TOO_LARGE');
});

await check('webhook: injected verifier path + handler error is at-most-once', async () => {
  let calls = 0;
  const rx = A.createWebhookReceiver({ provider: 'p', now,
    verifier: ({ signatureHeader }) => {
      calls += 1;
      return signatureHeader === 'good'
        ? { ok: true, replayKey: 'p:k1', replayStoreKind: 'INJECTED' }
        : { ok: false, reason: 'BAD_SIGNATURE' };
    },
    onEvent: () => { throw new Error('boom'); } });
  const bad = await rx.handle({ method: 'POST', rawBody: '{}',
    headers: { 'x-signature': 'nope' } });
  assert.equal(bad.code, 'BAD_SIGNATURE');
  const err = await rx.handle({ method: 'POST', rawBody: '{}',
    headers: { 'x-signature': 'good' } });
  assert.equal(err.status, 500); assert.equal(err.code, 'HANDLER_ERROR');
  assert.match(err.note, /REPLAY/);
  assert.equal(calls, 2);
});

await check('webhook: fetch adapter mounts on structural Request, raw body preserved', async () => {
  const events = [];
  const rx = A.createWebhookReceiver({ provider: 'p', now,
    secretProvider: async () => SECRET, onEvent: (ev) => events.push(ev) });
  const body = '{"raw":  "spacing kept"}';   // re-serialization would break HMAC
  const req = { method: 'POST',
    headers: { get: (name) => ({
      'x-signature': `sha256=${sign(body)}`,
      'x-timestamp': String(NOW / 1000), 'x-event-id': 'evt-fetch',
    })[name] ?? null },
    arrayBuffer: async () => new TextEncoder().encode(body).buffer };
  const { status, body: result } = await A.handleWebhookFetchRequest(rx, req);
  assert.equal(status, 200); assert.equal(result.code, 'ACCEPTED');
  assert.equal(events[0].bodyText, body);
});

/* ---------- 2. socket.ws-relay client seam ---------- */

function fakeSocketFactory() {
  const made = [];
  const factory = (url) => {
    const listeners = {};
    const sock = { url, readyState: 0, sent: [], closedWith: null,
      addEventListener(t, fn) { (listeners[t] ??= []).push(fn); },
      send(d) { this.sent.push(d); },
      close(code) { this.closedWith = code; this.readyState = 3; },
      fire(t, ev = {}) { for (const fn of listeners[t] ?? []) fn(ev); } };
    made.push(sock);
    return sock;
  };
  return { factory, made };
}

await check('ws-relay: no owner tap = refusal, factory never called; bad URLs refused', () => {
  const { factory, made } = fakeSocketFactory();
  const c = A.createWsRelayClient({ url: 'wss://relay.example/stream', factory, now });
  assert.equal(c.connection, 'NOT_CONNECTED');
  assert.match(c.connect({})[0], /OWNER_TAP_REQUIRED/);
  assert.match(c.connect(null)[0], /OWNER_TAP_REQUIRED/);
  assert.equal(made.length, 0);
  assert.ok(A.wsRelayUrlProblems('ws://relay.example/stream').length);
  assert.deepEqual(A.wsRelayUrlProblems('ws://127.0.0.1:8787/stream'), []);
  assert.ok(A.wsRelayUrlProblems('wss://relay.example/s?token=abc').length);
  assert.ok(A.wsRelayUrlProblems('wss://user:pw@relay.example/s').length);
  const badUrl = A.createWsRelayClient(
    { url: 'wss://relay.example/s?token=abc', factory, now });
  assert.ok(badUrl.connect(TAP).length);
  assert.equal(made.length, 0);   // credential URL never reaches a socket
});

await check('ws-relay: open is NOT_CONNECTED until first real message; send refused', () => {
  const { factory, made } = fakeSocketFactory();
  const msgs = [];
  const c = A.createWsRelayClient({ url: 'wss://relay.example/stream',
    factory, now, onMessage: (m) => msgs.push(m) });
  assert.deepEqual(c.connect(TAP), []);
  assert.equal(c.snapshot.phase, 'CONNECTING');
  assert.equal(c.connection, 'NOT_CONNECTED');
  made[0].fire('open');
  assert.equal(c.snapshot.phase, 'OPEN_AWAITING_MESSAGE');
  assert.equal(c.snapshot.socketOpen, true);
  assert.equal(c.connection, 'NOT_CONNECTED');   // open proves nothing
  assert.equal(c.snapshot.lastMessageAt, null);  // unmeasured, never 0
  made[0].fire('message', { data: '{"symbol":"AAPL","price":1}' });
  assert.equal(c.snapshot.phase, 'MEASURED');
  assert.equal(c.connection, 'CONNECTED_MEASURED');
  assert.equal(c.snapshot.messageCount, 1);
  assert.equal(c.snapshot.lastMessageAt, NOW);
  assert.equal(msgs[0].json.symbol, 'AAPL');
  const refusal = c.send('{"type":"subscribe"}');
  assert.equal(refusal.refused, true);
  assert.equal(made[0].sent.length, 0);          // socket.send never called
  c.close();
  assert.equal(c.snapshot.phase, 'STOPPED');
  assert.equal(c.connection, 'NOT_CONNECTED');
  assert.equal(c.snapshot.messageCount, 1);      // history kept, labelled
  assert.equal(made[0].closedWith, 1000);
});

await check('ws-relay: backoff reconnect via injected scheduler, stop cancels', () => {
  const { factory, made } = fakeSocketFactory();
  const scheduled = [];
  const c = A.createWsRelayClient({ url: 'wss://relay.example/stream',
    factory, now, autoReconnect: true, rng: () => 0.5,   // zero jitter
    schedule: (fn, ms) => { scheduled.push({ fn, ms }); return scheduled.length; },
    cancelSchedule: () => {} });
  assert.deepEqual(c.connect(TAP), []);
  made[0].fire('close', { code: 1006 });          // abnormal, retryable
  assert.equal(c.snapshot.phase, 'WAITING_RECONNECT');
  assert.equal(c.connection, 'NOT_CONNECTED');
  assert.equal(scheduled[0].ms, 1000);            // lane-A backoff base
  scheduled[0].fn();                              // timer fires
  assert.equal(made.length, 2);
  assert.equal(c.snapshot.phase, 'CONNECTING');
  made[1].fire('close', { code: 1006 });
  assert.equal(scheduled[1].ms, 2000);            // exponential
  c.close();                                      // owner stop
  assert.equal(c.snapshot.phase, 'STOPPED');
  scheduled[1].fn();                              // stale timer: no socket
  assert.equal(made.length, 2);
  // No-retry close code never schedules:
  const c2 = A.createWsRelayClient({ url: 'wss://relay.example/stream',
    factory, now, autoReconnect: true, rng: () => 0.5,
    schedule: (fn, ms) => { scheduled.push({ fn, ms }); return 1; } });
  c2.connect(TAP);
  made[2].fire('close', { code: 1008 });          // policy violation
  assert.equal(c2.snapshot.phase, 'CLOSED');
  assert.equal(scheduled.length, 2);
});

/* ---------- 3. socket.socketio injected transports ---------- */

await check('injected: without transport all three refuse, naming missing pieces', async () => {
  for (const id of ['socket.io', 'mqtt', 'grpc-web']) {
    const c = A.createInjectedSocketClient(id, { now });
    assert.equal(c.transportInjected, false);
    const noTap = await c.connect({});
    assert.match(noTap.reason, /OWNER_TAP_REQUIRED/);
    const r = await c.connect(TAP);
    assert.equal(r.ok, false); assert.equal(r.refused, true);
    assert.equal(r.phase, 'REFUSED_NO_TRANSPORT');
    assert.equal(r.connection, 'NOT_CONNECTED');
    assert.ok(r.missing.length >= 2, id);
    assert.equal(c.subscribe('chan').refused, true);
    assert.equal(c.emitOrPublish().refused, true);
  }
  const grpc = A.createInjectedSocketClient('grpc-web', { now });
  const call = await grpc.call('svc/Read', {});
  assert.equal(call.refused, true);
  assert.equal(call.connection, 'NOT_CONNECTED');
});

await check('injected socket.io/mqtt: tap connect, message measures, emit/publish refused', async () => {
  const ioHandlers = {}; let ioEmits = 0; let ioConnects = 0;
  const io = A.createInjectedSocketClient('socket.io', { now,
    transport: { connect: () => { ioConnects += 1; },
      disconnect: () => {},
      on: (ev, cb) => { ioHandlers[ev] = cb; },
      emit: () => { ioEmits += 1; } } });
  assert.match((await io.connect({})).reason, /OWNER_TAP_REQUIRED/);
  assert.equal(ioConnects, 0);                    // transport untouched
  const r = await io.connect(TAP);
  assert.equal(r.ok, true);
  assert.equal(r.connection, 'NOT_CONNECTED');    // open != measured
  assert.equal(io.subscribe('prices').ok, true);
  assert.equal(io.connection, 'NOT_CONNECTED');
  ioHandlers.prices({ symbol: 'AAPL' });          // simulated real message
  assert.equal(io.connection, 'CONNECTED_MEASURED');
  assert.equal(io.messageCount, 1);
  assert.equal(io.lastMessageAtMs, NOW);
  assert.equal(io.emitOrPublish().refused, true);
  assert.equal(ioEmits, 0);
  io.disconnect();
  assert.equal(io.currentPhase, 'CLOSED');
  assert.equal(io.connection, 'NOT_CONNECTED');

  const mqttHandlers = {}; let publishes = 0;
  const mqtt = A.createInjectedSocketClient('mqtt', { now,
    transport: { connect: async () => {}, disconnect: () => {},
      subscribe: (topic, cb) => { mqttHandlers[topic] = cb; },
      publish: () => { publishes += 1; } } });
  await mqtt.connect(TAP);
  assert.equal(mqtt.subscribe('feeds/#').ok, true);
  mqttHandlers['feeds/#']('payload');
  assert.equal(mqtt.connection, 'CONNECTED_MEASURED');
  assert.equal(mqtt.emitOrPublish().refused, true);
  assert.equal(publishes, 0);
});

await check('injected grpc-web: read-only allowlist only, response measures', async () => {
  const calls = [];
  const grpc = A.createInjectedSocketClient('grpc-web', { now,
    readOnlyMethods: ['svc/GetQuote'],
    transport: { connect: () => {}, disconnect: () => {},
      unary: async (method, req) => { calls.push(method); return { echo: req }; } } });
  const early = await grpc.call('svc/GetQuote', {});   // before connect
  assert.equal(early.refused, true); assert.equal(calls.length, 0);
  await grpc.connect(TAP);
  const write = await grpc.call('svc/PlaceOrder', {});
  assert.equal(write.refused, true);
  assert.match(write.reason, /read-only allowlist/);
  assert.equal(calls.length, 0);                       // transport untouched
  const read = await grpc.call('svc/GetQuote', { symbol: 'AAPL' });
  assert.equal(read.ok, true);
  assert.deepEqual(read.response, { echo: { symbol: 'AAPL' } });
  assert.equal(read.connection, 'CONNECTED_MEASURED');
  assert.equal(grpc.subscribe('x').refused, true);
});

/* ---------- lane rows + source discipline ---------- */

await check('rows: 3 PARTIAL ids completed as PRESENT_SEAM, NOT_CONNECTED, DISABLED', () => {
  assert.deepEqual(A.hooksCompleteAProblems(), []);
  const rows = A.hooksCompleteARows();
  assert.deepEqual(rows.map((r) => r.id),
    ['api.webhook-inbound', 'socket.ws-relay', 'socket.socketio']);
  assert.ok(rows.every((r) => r.hook === 'PRESENT_SEAM'
    && r.connection === 'NOT_CONNECTED' && r.execution === 'DISABLED'
    && r.stillMissing.length > 0));
  for (const r of rows) {
    for (const p of r.evidence) assert.ok(existsSync(join(ROOT, p)), p);
  }
  assert.equal(A.canExecuteTransaction(), false);
  assert.equal(A.HOOKS_COMPLETE_A_EXECUTION, 'DISABLED');
  // negative controls
  const bad = rows.map((r) => ({ ...r }));
  bad[0].connection = 'CONNECTED';
  assert.ok(A.hooksCompleteAProblems(bad).length);
  assert.ok(A.hooksCompleteAProblems(rows.slice(1)).length);
});

await check('source: no network calls, no bundled socket libs, no secret values', () => {
  const src = readFileSync(join(ROOT, 'src/hooks-complete-a.ts'), 'utf8');
  assert.ok(!/\bfetch\s*\(/.test(src), 'no fetch in seam module');
  assert.ok(!/from\s+['"](socket\.io-client|mqtt|grpc-web)/.test(src));
  assert.ok(!/sk-[A-Za-z0-9]|Bearer\s+[A-Za-z0-9._-]{12,}/.test(src));
  assert.ok(!src.includes(SECRET));
  assert.match(src, /canExecuteTransaction\(\): false/);
});

console.log(`\nhooks-complete-a: ${n} checks passed, no network used`);
