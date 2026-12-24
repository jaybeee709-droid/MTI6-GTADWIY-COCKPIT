/* Hooks Lane A test — plain node, no deps, NO network call.
 * Run: node scripts/hooks-lane-a-test.mjs
 * Imports the TS modules directly (Node >= 22.18 type
 * stripping). EventSource and fetch are injected fakes, so
 * every "open"/"answered" state below is a simulated platform
 * event inside the test, never a live connection claim. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as B from '../src/hooks-lane-a-backoff.ts';
import * as S from '../src/hooks-lane-a-sse.ts';
import * as G from '../src/hooks-lane-a-graphql.ts';
import * as K from '../src/hooks-lane-a-socket-seams.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let n = 0;
const check = (name, fn) => { fn(); n += 1; console.log(`ok ${n} - ${name}`); };
const acheck = async (name, fn) => { await fn(); n += 1; console.log(`ok ${n} - ${name}`); };
const mid = () => 0.5; // zero-jitter rng point

check('backoff: exponential, capped, exhausted = null (never retry-now)', () => {
  assert.equal(B.backoffDelayMs(1, B.DEFAULT_BACKOFF, mid), 1000);
  assert.equal(B.backoffDelayMs(2, B.DEFAULT_BACKOFF, mid), 2000);
  assert.equal(B.backoffDelayMs(3, B.DEFAULT_BACKOFF, mid), 4000);
  assert.equal(B.backoffDelayMs(6, B.DEFAULT_BACKOFF, mid), 30000); // cap
  assert.equal(B.backoffDelayMs(8, B.DEFAULT_BACKOFF, mid), 30000);
  assert.equal(B.backoffDelayMs(9, B.DEFAULT_BACKOFF, mid), null);  // exhausted
  assert.equal(B.backoffDelayMs(0, B.DEFAULT_BACKOFF, mid), null);
  assert.equal(B.backoffDelayMs(1, { ...B.DEFAULT_BACKOFF, maxAttempts: 0 }, mid), null);
  assert.equal(B.backoffDelayMs(1, { ...B.DEFAULT_BACKOFF, baseMs: -1 }, mid), null);
  assert.ok(B.backoffPolicyProblems({ ...B.DEFAULT_BACKOFF, jitterRatio: 2 }).length);
  assert.deepEqual(B.backoffPolicyProblems(B.DEFAULT_BACKOFF), []);
});

check('backoff: jitter stays within policy bounds', () => {
  for (const r of [0, 0.25, 0.75, 0.999999]) {
    const d = B.backoffDelayMs(3, B.DEFAULT_BACKOFF, () => r);
    assert.ok(d >= 3000 && d <= 5000, `jitter ${r} -> ${d}`);
  }
  assert.equal(B.backoffDelayMs(8, B.DEFAULT_BACKOFF, () => 0.999999), 30000); // cap wins
});

check('backoff: close codes — normal/policy/app codes never auto-reconnect', () => {
  assert.equal(B.shouldReconnect(1006, 1), true);   // abnormal closure
  assert.equal(B.shouldReconnect(1011, 1), true);   // server error
  assert.equal(B.shouldReconnect(1000, 1), false);  // owner closed on purpose
  assert.equal(B.shouldReconnect(1008, 1), false);  // policy violation
  assert.equal(B.shouldReconnect(4001, 1), false);  // app code = app decision
  assert.equal(B.shouldReconnect(1006, 9), false);  // exhausted
});

check('backoff reducer: CONNECTED only on real OPENED, waiting stays NOT_CONNECTED', () => {
  let s = B.INITIAL_BACKOFF_STATE;
  assert.equal(s.connection, 'NOT_CONNECTED');
  s = B.backoffReduce(s, { type: 'CLOSED', code: 1006 }, B.DEFAULT_BACKOFF, mid);
  assert.equal(s.phase, 'WAITING'); assert.equal(s.nextDelayMs, 1000);
  assert.equal(s.connection, 'NOT_CONNECTED'); assert.equal(s.execution, 'DISABLED');
  s = B.backoffReduce(s, { type: 'CLOSED', code: 1006 }, B.DEFAULT_BACKOFF, mid);
  assert.equal(s.attempt, 2); assert.equal(s.nextDelayMs, 2000);
  s = B.backoffReduce(s, { type: 'OPENED' });
  assert.equal(s.phase, 'CONNECTED'); assert.equal(s.attempt, 0);
  s = B.backoffReduce(s, { type: 'CLOSED', code: 1000 });
  assert.equal(s.phase, 'STOPPED'); assert.equal(s.connection, 'NOT_CONNECTED');
  let t = { ...B.INITIAL_BACKOFF_STATE, attempt: 8 };
  t = B.backoffReduce(t, { type: 'CLOSED', code: 1006 });
  assert.equal(t.phase, 'EXHAUSTED'); assert.equal(t.nextDelayMs, null);
  assert.equal(B.backoffReduce(s, { type: 'RESET' }).phase, 'IDLE');
});

check('sse parser: frames, named events, multi-line data, comments, rest', () => {
  const wire = ': heartbeat\n\nid: 7\nevent: tick\ndata: {"a":1}\n\n'
    + 'data: line1\ndata: line2\nretry: 5000\n\ndata: partial';
  const { frames, rest } = S.parseSseChunk(wire);
  assert.equal(frames.length, 2);
  assert.deepEqual(frames[0], { event: 'tick', data: '{"a":1}', id: '7', retryMs: null });
  assert.deepEqual(frames[1], { event: 'message', data: 'line1\nline2', id: null, retryMs: 5000 });
  assert.equal(rest, 'data: partial');
  assert.deepEqual(S.parseSseChunk('').frames, []);
});

check('sse url guard: https only, no embedded or query credentials', () => {
  assert.deepEqual(S.sseUrlProblems('https://example.com/stream'), []);
  assert.deepEqual(S.sseUrlProblems('http://localhost:8080/stream'), []);
  assert.ok(S.sseUrlProblems('http://example.com/stream').length);
  assert.ok(S.sseUrlProblems('https://example.com/stream?api_key=abc').length);
  assert.ok(S.sseUrlProblems('not a url').length);
});

check('sse client: NOT_CONNECTED until platform open; messages counted, close terminal', () => {
  const listeners = {};
  const fake = { readyState: 0, closed: false,
    addEventListener: (t, fn) => { listeners[t] = fn; },
    close() { this.closed = true; this.readyState = 2; } };
  const got = []; const states = [];
  const c = new S.SseClient({ url: 'https://example.com/stream', namedEvents: ['tick'],
    factory: () => fake, onMessage: (m) => got.push(m),
    onState: (s) => states.push(s), now: () => 123 });
  assert.equal(c.state, 'NOT_CONNECTED'); assert.equal(c.messageCount, 0);
  assert.deepEqual(c.connect(), []);
  assert.equal(c.state, 'CONNECTING'); assert.equal(c.connection, 'NOT_CONNECTED');
  assert.ok(c.connect().length); // double-connect refused
  listeners.open({});
  assert.equal(c.state, 'OPEN'); assert.equal(c.connection, 'OPEN');
  listeners.tick({ data: '{"p":1}', lastEventId: '9' });
  assert.deepEqual(got, [{ event: 'tick', data: '{"p":1}', lastEventId: '9', receivedAt: 123 }]);
  assert.equal(c.messageCount, 1); assert.equal(c.lastEventId, '9');
  fake.readyState = 0; listeners.error({});
  assert.equal(c.state, 'ERROR'); assert.equal(c.connection, 'NOT_CONNECTED');
  c.close();
  assert.equal(c.state, 'CLOSED'); assert.equal(fake.closed, true);
  assert.equal(c.execution, 'DISABLED');
  assert.equal(c.retryDelayMs(1, B.DEFAULT_BACKOFF, mid), 1000);
  const bad = new S.SseClient({ url: 'http://example.com/x', factory: () => fake });
  assert.ok(bad.connect().length); assert.equal(bad.state, 'NOT_CONNECTED');
  assert.equal(S.sseCapability({}).supported, false);
  assert.equal(S.sseCapability({ EventSource: function () {} }).connection, 'NOT_CONNECTED');
});

check('graphql: operation classification + endpoint guard', () => {
  assert.equal(G.graphqlOperationKind('{ viewer { id } }'), 'query');
  assert.equal(G.graphqlOperationKind('# c\nquery Q { a }'), 'query');
  assert.equal(G.graphqlOperationKind('mutation M { doIt }'), 'mutation');
  assert.equal(G.graphqlOperationKind('subscription S { tick }'), 'subscription');
  assert.equal(G.graphqlOperationKind('fragment F on T { a }'), 'unknown');
  assert.deepEqual(G.graphqlEndpointProblems('https://example.com/graphql'), []);
  assert.ok(G.graphqlEndpointProblems('http://example.com/graphql').length);
  assert.ok(G.graphqlEndpointProblems('https://example.com/graphql?token=abc').length);
});

await acheck('graphql client: query answered once, mutation/subscription refused, errors honest', async () => {
  let seen = null;
  const okFetch = async (url, init) => { seen = { url, init };
    return { status: 200, json: async () => ({ data: { viewer: { id: '1' } } }) }; };
  const c = new G.GraphqlClient('https://example.com/graphql', okFetch);
  assert.equal(c.connection, 'NOT_CONNECTED'); // constructing connects nothing
  const r = await c.request('query Q($id: ID!) { viewer(id: $id) { id } }',
    { variables: { id: '1' }, operationName: 'Q' });
  assert.equal(r.ok, true); assert.deepEqual(r.data, { viewer: { id: '1' } });
  assert.equal(r.connection, 'ANSWERED_ONCE_NOT_A_STANDING_CONNECTION');
  assert.equal(c.connection, 'NOT_CONNECTED'); // still no standing claim
  assert.equal(JSON.parse(seen.init.body).operationName, 'Q');
  assert.equal(seen.init.method, 'POST');

  const mut = await c.request('mutation M { transfer { id } }');
  assert.equal(mut.ok, false); assert.match(mut.reason, /execution DISABLED/);
  const sub = await c.request('subscription S { tick }');
  assert.equal(sub.ok, false); assert.equal(sub.connection, 'NOT_CONNECTED');
  assert.equal(c.subscribe().connection, 'NOT_CONNECTED');

  const errClient = new G.GraphqlClient('https://example.com/graphql',
    async () => ({ status: 200, json: async () => ({ errors: [{ message: 'boom' }] }) }));
  const er = await errClient.request('{ a }');
  assert.equal(er.ok, false); assert.equal(er.errors[0].message, 'boom');
  const httpClient = new G.GraphqlClient('https://example.com/graphql',
    async () => ({ status: 503, json: async () => ({}) }));
  assert.equal((await httpClient.request('{ a }')).httpStatus, 503);
  const deadClient = new G.GraphqlClient('https://example.com/graphql',
    async () => { throw new Error('socket hangup'); });
  assert.match((await deadClient.request('{ a }')).reason, /fetch failed/);
  const badClient = new G.GraphqlClient('http://example.com/graphql', okFetch);
  assert.equal((await badClient.request('{ a }')).ok, false);
});

check('socket seams: capability measured, connect always refuses NOT_CONNECTED', () => {
  const seams = K.socketSeams({});
  assert.deepEqual(seams.map((s) => s.id), ['socket.io', 'mqtt', 'grpc-web']);
  for (const s of seams) {
    assert.equal(s.hook, 'SEAM_ONLY'); assert.equal(s.connection, 'NOT_CONNECTED');
    assert.equal(s.execution, 'DISABLED'); assert.equal(s.libraryPresent, false);
    assert.ok(s.missing.length >= 3 && s.nextStep.length > 10, s.id);
    const refusal = K.seamConnect(s.id, {});
    assert.equal(refusal.refused, true); assert.equal(refusal.connection, 'NOT_CONNECTED');
    assert.match(refusal.reason, /refusing to fake a connect/);
  }
  // Even if a library global appears, no endpoint/ruling = still refused.
  const withLib = K.seamConnect('socket.io', { io: function () {} });
  assert.equal(withLib.refused, true); assert.match(withLib.reason, /library global detected/);
  assert.equal(K.socketSeams({ mqtt: {} })[1].libraryPresent, true);
});

check('lane registry: all six hooks present, honest, evidence on disk', () => {
  assert.deepEqual(K.hooksLaneAProblems(), []);
  const rows = K.hooksLaneARows({});
  assert.equal(rows.length, 6);
  assert.ok(rows.every((r) => r.connection === 'NOT_CONNECTED' && r.execution === 'DISABLED'));
  for (const r of rows) for (const p of r.evidence) assert.ok(existsSync(join(ROOT, p)), p);
  assert.equal(K.canExecuteTransaction(), false);
  const fake = rows.map((r) => ({ ...r }));
  fake[0] = { ...fake[0], connection: 'OPEN' };
  assert.ok(K.hooksLaneAProblems(fake).some((p) => /never measured/.test(p)));
});

check('source honesty: no bundled-client imports, no fake connect, no credentials', () => {
  const files = ['hooks-lane-a-backoff', 'hooks-lane-a-sse',
    'hooks-lane-a-graphql', 'hooks-lane-a-socket-seams'];
  for (const f of files) {
    const src = readFileSync(join(ROOT, 'src', `${f}.ts`), 'utf8');
    assert.doesNotMatch(src, /from\s+['"](socket\.io-client|mqtt|grpc-web|@grpc)/, f);
    assert.doesNotMatch(src, /new WebSocket\(/, f);
    assert.doesNotMatch(src, /sk-[A-Za-z0-9]{8,}|Bearer\s+[A-Za-z0-9._-]{12,}/, f);
    assert.match(src, /DISABLED/, f);
  }
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  for (const dep of ['socket.io-client', 'mqtt', 'grpc-web']) {
    assert.equal(pkg.dependencies?.[dep], undefined, `${dep} must stay unbundled in this lane`);
  }
});

console.log(`\nhooks-lane-a: ${n}/${n} checks passed, 6 hooks ` +
  JSON.stringify(K.hooksLaneARows({}).map((r) => `${r.id}:${r.hook}/${r.connection}`)));
