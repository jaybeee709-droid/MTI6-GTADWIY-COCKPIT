/* Hooks Complete Lane C test — plain node, NO network.
 * Run: node scripts/hooks-complete-c-test.mjs
 * Fake IndexedDB/fetch/CacheStorage throughout; real Node
 * WebCrypto proves the non-extractable key seam. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from '../src/hooks-complete-c.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let n = 0;
const check = async (name, fn) => { await fn(); n += 1; console.log(`ok ${n} - ${name}`); };
const TAP = { ownerTap: true };

await check('registry: 5 PARTIAL storage hooks, execution DISABLED', async () => {
  assert.deepEqual(C.HOOKS_COMPLETE_C.map((h) => h.id), [
    'storage.indexeddb', 'storage.netlify-blobs', 'storage.cloud-memory',
    'storage.service-worker-cache', 'storage.opfs-secure-enclave']);
  assert.ok(C.HOOKS_COMPLETE_C.every((h) => h.execution === 'DISABLED' && h.remainder));
  assert.equal(C.canExecuteTransaction(), false);
  assert.equal(C.HOOKS_COMPLETE_C[1].connection, 'NOT_CONNECTED');
  assert.equal(C.HOOKS_COMPLETE_C[2].connection, 'NOT_CONNECTED');
});

/* ---- fake IndexedDB ---- */
function fakeIdb({ exists = true, stores = { kv: new Map([['a', 1], ['b', 2]]) },
  blocked = false, upgrade = false } = {}) {
  const calls = { openArgs: [], txModes: [] };
  const req = (result) => {
    const r = { result, error: null, onsuccess: null, onerror: null };
    queueMicrotask(() => r.onsuccess?.());
    return r;
  };
  const db = {
    name: C.COCKPIT_DB_NAME, version: 3, onversionchange: null,
    objectStoreNames: Object.assign(Object.keys(stores), {
      item: (i) => Object.keys(stores)[i] ?? null,
      contains: (s) => s in stores,
    }),
    transaction(store, mode) {
      calls.txModes.push(mode);
      return { objectStore: () => ({
        get: (k) => req(stores[store].get(k)),
        getAll: (_q, count) => req([...stores[store].values()].slice(0, count)),
        count: () => req(stores[store].size),
      }) };
    },
    close() { calls.closed = true; },
  };
  const factory = {
    databases: async () => (exists ? [{ name: C.COCKPIT_DB_NAME, version: 3 }] : []),
    open(...args) {
      calls.openArgs.push(args);
      const r = { result: db, error: null, onsuccess: null, onerror: null,
        onblocked: null, onupgradeneeded: null,
        transaction: { abort() { calls.aborted = true; } } };
      queueMicrotask(() => {
        if (upgrade) r.onupgradeneeded?.({ oldVersion: 0 });
        else if (blocked) r.onblocked?.();
        else r.onsuccess?.();
      });
      return r;
    },
  };
  return { factory, calls };
}

await check('idb: opens existing DB name-only (no version), readonly reads', async () => {
  const { factory, calls } = fakeIdb();
  const opened = await C.openIndexedDbReadOnly(factory);
  assert.equal(opened.state, 'LOCAL');
  assert.equal(opened.version, 3);
  assert.deepEqual(opened.storeNames, ['kv']);
  assert.deepEqual(calls.openArgs, [[C.COCKPIT_DB_NAME]]); // 1 arg: no version
  const repo = opened.repository;
  assert.equal((await repo.get('kv', 'a')).value, 1);
  assert.deepEqual((await repo.getAll('kv', 1)).value, [1]); // limit honoured
  assert.equal((await repo.count('kv')).value, 2);
  assert.ok(calls.txModes.length >= 3 && calls.txModes.every((m) => m === 'readonly'));
  assert.equal((await repo.get('nope', 'a')).state, 'NOT_FOUND');
  assert.equal((await repo.get('kv', {})).state, 'REJECTED');
  repo.close();
  assert.equal((await repo.get('kv', 'a')).state, 'ERROR');
  assert.equal(C.detectIndexedDbCapability(factory).connection, 'LOCAL_ONLY');
  assert.equal(C.detectIndexedDbCapability(null).state, 'UNSUPPORTED');
});

await check('idb: absent DB is NO_DATA, never created; upgrade aborted; blocked honest', async () => {
  const absent = fakeIdb({ exists: false });
  const r1 = await C.openIndexedDbReadOnly(absent.factory);
  assert.equal(r1.state, 'NO_DATA');
  assert.equal(r1.repository, null);
  assert.equal(absent.calls.openArgs.length, 0); // not even opened
  const up = fakeIdb({ upgrade: true });
  const r2 = await C.openIndexedDbReadOnly(up.factory);
  assert.equal(r2.state, 'NO_DATA');
  assert.equal(up.calls.aborted, true); // migration refused
  const bl = fakeIdb({ blocked: true });
  assert.equal((await C.openIndexedDbReadOnly(bl.factory)).state, 'BLOCKED');
  assert.equal((await C.openIndexedDbReadOnly(null)).state, 'UNSUPPORTED');
});

/* ---- Netlify Blobs seam ---- */
await check('blobs: no injected fetch => NOT_CONNECTED, sends nothing; writes refused', async () => {
  const client = C.createNetlifyBlobsGatewayClient();
  assert.equal(client.capability.connection, 'NOT_CONNECTED');
  assert.equal((await client.status()).state, 'NOT_CONNECTED');
  assert.equal((await client.save()).state, 'REJECTED');
  assert.equal((await client.clear()).state, 'REJECTED');
});

await check('blobs: injected fetch read actions only; endpoint/vault guards', async () => {
  const sent = [];
  const fetchImpl = async (url, init) => {
    sent.push({ url, body: JSON.parse(init.body) });
    return { status: 200, json: async () => ({ ok: true, data: { state: 'NO_DATA' } }) };
  };
  const client = C.createNetlifyBlobsGatewayClient({ fetchImpl });
  const st = await client.status();
  assert.equal(st.state, 'NO_DATA');
  assert.equal(st.connection, 'NOT_CONNECTED'); // live leg unmeasured
  const vaultId = 'a'.repeat(64);
  await client.loadCiphertext(vaultId);
  assert.deepEqual(sent.map((s) => s.body.action), ['memory.status', 'memory.load']);
  assert.ok(sent.every((s) => s.url === '/api/mti6'));
  assert.equal((await client.loadCiphertext('not-hex')).state, 'REJECTED');
  assert.equal(sent.length, 2); // guard sent nothing
  await client.save();
  assert.equal(sent.length, 2); // write refused, never sent
  assert.equal(C.blobsEndpointProblem('/api/mti6'), null);
  assert.equal(C.blobsEndpointProblem('http://example.com/x'), 'HTTPS_REQUIRED');
  assert.equal(C.blobsEndpointProblem('https://u:p@example.com/x'), 'CREDENTIALS_IN_URL');
  assert.equal(C.blobsEndpointProblem('//example.com/x'), 'INVALID_ENDPOINT');
  const failing = C.createNetlifyBlobsGatewayClient({
    fetchImpl: async () => ({ status: 503, json: async () => ({ ok: false }) }) });
  const fr = await failing.status();
  assert.equal(fr.state, 'ERROR');
  assert.equal(fr.httpStatus, 503);
});

/* ---- cloud-memory queue/conflict ---- */
const entry = (over = {}) => ({
  key: 'mti6_bot_memory_v1', op: 'upsert', updatedAt: 100,
  deviceId: 'phone', hash: 'h1', ciphertextRef: 'blob:1',
  attempts: 0, nextRetryAt: null, ...over,
});

await check('cloud-memory: enqueue dedupes by key, newest wins, cap drops oldest', async () => {
  let r = C.enqueueSync([], entry());
  assert.equal(r.state, 'QUEUED');
  assert.equal(r.connection, 'NOT_CONNECTED');
  r = C.enqueueSync(r.queue, entry({ updatedAt: 200, hash: 'h2', ciphertextRef: 'blob:2' }));
  assert.equal(r.queue.length, 1);
  assert.equal(r.queue[0].hash, 'h2');
  r = C.enqueueSync(r.queue, entry({ updatedAt: 50, hash: 'old' }));
  assert.equal(r.queue[0].hash, 'h2'); // stale write does not win
  const many = [entry({ key: 'k1', updatedAt: 1 }), entry({ key: 'k2', updatedAt: 2 })];
  const capped = C.enqueueSync(many, entry({ key: 'k3', updatedAt: 3 }), 2);
  assert.equal(capped.droppedOldest, 1);
  assert.deepEqual(capped.queue.map((e) => e.key), ['k2', 'k3']);
});

await check('cloud-memory: secret keys/values and plaintext-less upserts refused', async () => {
  assert.equal(C.syncEntryProblem(entry({ key: 'api_token' })), 'SECRET_KEY_REFUSED');
  assert.equal(C.syncEntryProblem(entry({ ciphertextRef: 'sk-abcdefghijklmnop' })),
    'BAD_CIPHERTEXT_REF');
  assert.equal(C.syncEntryProblem(entry({ ciphertextRef: null })),
    'UPSERT_NEEDS_CIPHERTEXT_REF');
  assert.equal(C.syncEntryProblem(entry({ op: 'delete', ciphertextRef: null, hash: null })), null);
  const r = C.enqueueSync([], entry({ key: 'user_password' }));
  assert.equal(r.state, 'REJECTED');
  assert.equal(r.queue.length, 0);
});

await check('cloud-memory: conflict resolution deterministic; merge reports losers', async () => {
  const same = C.resolveSyncConflict(entry(), entry({ deviceId: 'laptop' }));
  assert.equal(same.conflict, false); // same op+hash
  const tomb = C.resolveSyncConflict(entry(),
    entry({ op: 'delete', hash: null, ciphertextRef: null }));
  assert.equal(tomb.winner.op, 'delete'); // tie: tombstone wins
  const newer = C.resolveSyncConflict(entry(), entry({ updatedAt: 300, hash: 'h9' }));
  assert.equal(newer.winner.hash, 'h9');
  const merged = C.mergeSyncEntries(
    [entry(), entry({ key: 'only_local', updatedAt: 1 })],
    [entry({ updatedAt: 300, hash: 'h9', deviceId: 'laptop' }),
     entry({ key: 'only_remote', updatedAt: 1 })]);
  assert.equal(merged.state, 'CONFLICT');
  assert.equal(merged.conflicts.length, 1);
  assert.deepEqual(merged.onlyLocal, ['only_local']);
  assert.deepEqual(merged.onlyRemote, ['only_remote']);
  assert.equal(merged.merged.find((e) => e.key === 'mti6_bot_memory_v1').hash, 'h9');
});

await check('cloud-memory: batch respects retry time; ack/fail backoff pure', async () => {
  const q = [entry({ key: 'k1', updatedAt: 1 }),
    entry({ key: 'k2', updatedAt: 2, nextRetryAt: 9999 })];
  assert.deepEqual(C.nextSyncBatch(q, 100).map((e) => e.key), ['k1']);
  const after = C.ackSync(q, ['k1'], ['k2'], 100);
  assert.deepEqual(after.map((e) => e.key), ['k2']);
  assert.equal(after[0].attempts, 1);
  assert.equal(after[0].nextRetryAt, 100 + C.syncBackoffMs(1));
  assert.equal(C.syncBackoffMs(99), 60_000); // capped
  assert.equal(C.detectCloudMemoryCapability().connection, 'NOT_CONNECTED');
});

/* ---- SW cache inventory ---- */
await check('sw-cache: inventory counts, sanitizes URLs, LOCAL_ONLY, freshness UNMEASURED', async () => {
  const opened = [];
  const caches = {
    keys: async () => ['precache-v1', 'runtime'],
    open: async (name) => {
      opened.push(name);
      return { keys: async () => (name === 'precache-v1'
        ? [{ url: 'https://mti6.example/index.html?token=SECRET#x' },
           { url: 'https://mti6.example/app.js' }]
        : [{ url: 'https://mti6.example/world.json' }]) };
    },
  };
  const inv = await C.readServiceWorkerCacheInventory(caches);
  assert.equal(inv.state, 'LOCAL');
  assert.equal(inv.connection, 'LOCAL_ONLY');
  assert.equal(inv.freshness, 'UNMEASURED');
  assert.equal(inv.totalEntries, 3);
  assert.deepEqual(opened, ['precache-v1', 'runtime']); // only keys() names opened
  assert.equal(inv.caches[0].urlSample[0], 'https://mti6.example/index.html');
  assert.ok(!JSON.stringify(inv).includes('SECRET'));
  assert.equal(C.detectServiceWorkerCacheCapability(caches, true).connection, 'LOCAL_ONLY');
  const none = await C.readServiceWorkerCacheInventory(null);
  assert.equal(none.state, 'UNSUPPORTED');
  assert.equal(none.freshness, 'UNMEASURED');
});

/* ---- OPFS / enclave ---- */
await check('enclave: honest capability — OPFS present, secure enclave ABSENT', async () => {
  const cap = C.detectOpfsEnclaveCapability({
    navigator: { storage: { getDirectory: async () => ({}) } },
    crypto: { subtle: crypto.subtle }, isSecureContext: true,
  });
  assert.equal(cap.opfsPresent, true);
  assert.equal(cap.webCryptoPresent, true);
  assert.equal(cap.secureEnclavePresent, false);
  assert.match(cap.note, /NOT a secure enclave/);
  const bare = C.detectOpfsEnclaveCapability({ navigator: null, crypto: null });
  assert.equal(bare.state, 'UNSUPPORTED');
  assert.equal(bare.secureEnclavePresent, false);
});

await check('enclave: owner-tap non-extractable key encrypts/decrypts, export impossible', async () => {
  assert.equal((await C.createNonExtractableKey(null)).state, 'OWNER_TAP_REQUIRED');
  const made = await C.createNonExtractableKey(TAP); // real Node WebCrypto
  assert.equal(made.state, 'LOCAL');
  assert.equal(made.handle.extractable, false);
  assert.equal(made.handle.key.extractable, false);
  assert.equal(made.handle.secureEnclave, false);
  assert.equal(made.handle.persistence, 'SESSION_ONLY_NOT_PERSISTED');
  await assert.rejects(crypto.subtle.exportKey('raw', made.handle.key));
  const plain = new TextEncoder().encode('local-only note');
  const enc = await C.encryptWithNonExtractableKey(made.handle, plain);
  assert.equal(enc.state, 'LOCAL');
  assert.equal(enc.iv.length, 12);
  const dec = await C.decryptWithNonExtractableKey(made.handle, enc.iv, enc.data);
  assert.equal(new TextDecoder().decode(dec.data), 'local-only note');
  const tampered = Uint8Array.from(enc.data); tampered[0] ^= 1;
  assert.equal((await C.decryptWithNonExtractableKey(made.handle, enc.iv, tampered)).state, 'ERROR');
  assert.equal((await C.encryptWithNonExtractableKey(null, plain)).state, 'REJECTED');
  // A subtle that returns an extractable key is refused.
  const lying = { generateKey: async () => ({ extractable: true }) };
  assert.equal((await C.createNonExtractableKey(TAP, lying)).state, 'REJECTED');
});

await check('source guards: no migration/write/export/global-fetch/enclave claim', async () => {
  const src = readFileSync(join(ROOT, 'src/hooks-complete-c.ts'), 'utf8');
  for (const banned of ['readwrite', 'createObjectStore', 'deleteDatabase',
    'exportKey', 'createIndex', '.put(', 'cache.add(', 'cache.put(',
    'store.add(', 'store.put(', 'caches.delete',
    'serviceWorker.register', 'secureEnclavePresent: true']) {
    assert.ok(!src.includes(banned), `banned token present: ${banned}`);
  }
  assert.ok(!/(^|[^.\w])fetch\(/.test(src), 'global fetch must not be called');
  assert.ok(!/\.open\([^)]*,/.test(src.replace(/c\.open\(name\)/g, '')),
    'idb open must take no version argument');
});

console.log(`\nhooks-complete-c: ${n} checks passed`);
