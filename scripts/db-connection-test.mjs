/* Behavioural test for CockpitDB v3 defects + v4 reader preparation.
 * DB_VERSION must remain 3. Mocks IndexedDB/localStorage boundaries. */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const results = [];
const check = (name, ok) => results.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
const source = readFileSync(process.argv[2] || 'js/db.js', 'utf8');
check('DB_VERSION remains 3 (no v4 migration)', /const DB_VERSION = 3;/.test(source));

function makeStorage(seed = {}) {
  const map = new Map(Object.entries(seed));
  return {
    get length() { return map.size; },
    key(i) { return [...map.keys()][i] ?? null; },
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); },
    dump() { return Object.fromEntries(map); },
  };
}

function loadDb({ openImpl, storage }) {
  const sandbox = { window: {}, console, Promise, queueMicrotask, setTimeout, clearTimeout, CustomEvent };
  sandbox.window.localStorage = storage;
  sandbox.localStorage = storage;
  sandbox.window.indexedDB = { open: openImpl };
  sandbox.indexedDB = sandbox.window.indexedDB;
  sandbox.window.dispatchEvent = () => true;
  sandbox.dispatchEvent = sandbox.window.dispatchEvent;
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox);
  return sandbox.window.CockpitDB;
}

function request(result) {
  const req = { result };
  queueMicrotask(() => req.onsuccess && req.onsuccess());
  return req;
}

function makeDb(storeData = {}) {
  const db = {
    version: 3, closed: false, onversionchange: null, onclose: null,
    close() { this.closed = true; },
    transaction(names) {
      if (this.closed) { const e = new Error('The database connection is closing'); e.name = 'InvalidStateError'; throw e; }
      const list = Array.isArray(names) ? names : [names];
      const tx = {
        error: null, oncomplete: null, onerror: null, onabort: null,
        objectStore(name) {
          if (!list.includes(name)) throw new Error('store not in transaction');
          storeData[name] ||= new Map();
          return {
            get(key) { return request(storeData[name].get(key)); },
            getAll() { return request([...storeData[name].values()]); },
            put(record) {
              const key = record.id ?? record.key;
              if (key === 'FAIL') {
                queueMicrotask(() => { tx.error = new Error('put failed'); tx.onabort && tx.onabort(); });
              } else storeData[name].set(key, record);
              return request(key);
            },
            delete(key) { storeData[name].delete(key); return request(undefined); },
            clear() { storeData[name].clear(); return request(undefined); },
          };
        },
        abort() { queueMicrotask(() => tx.onabort && tx.onabort()); },
      };
      queueMicrotask(() => queueMicrotask(() => tx.oncomplete && tx.oncomplete()));
      return tx;
    },
  };
  return db;
}

// Connection reuse/reopen + export/import/localStorage.
{
  let opens = 0; const dbs = [];
  const data = { notes: new Map([['n1', { id: 'n1', title: 'keep' }]]) };
  const storage = makeStorage({
    mti6_worker_tasks_v1: '[{"id":"t1"}]',
    mti6_owner_lock_unlocked: 'true',
    mti6_permission_grants_v1: '[{"id":"grant"}]',
    other: 'ignore',
  });
  const DB = loadDb({ storage, openImpl() { opens++; const db = makeDb(data); dbs.push(db); return request(db); } });
  await DB.get('notes', 'n1');
  await DB.get('notes', 'n1');
  check('live connection reused', opens === 1);
  dbs[0].closed = true; dbs[0].onclose();
  check('connection state reports CLOSED', DB.getConnectionState().status === 'CLOSED');
  await DB.get('notes', 'n1');
  check('reopens after onclose', opens === 2);
  dbs[1].onversionchange();
  check('onversionchange closes db', dbs[1].closed === true);
  await DB.get('notes', 'n1');
  check('reopens after versionchange', opens === 3);

  const exported = await DB.exportAll();
  check('export includes eligible localStorage', exported.__localStorage.mti6_worker_tasks_v1 === '[{"id":"t1"}]');
  check('export excludes unlock authority', !('mti6_owner_lock_unlocked' in exported.__localStorage));
  check('export excludes permission grants', !('mti6_permission_grants_v1' in exported.__localStorage));
  check('export meta counts localStorage keys', exported.__meta.localStorageKeys === 1);

  await DB.importAll({
    notes: [{ id: 'n2', title: 'restored' }],
    tasks: [{ id: 't2' }],
    __localStorage: {
      mti6_bot_research_v1: '[]',
      mti6_owner_lock_unlocked: 'true',
    },
  });
  check('atomic import replaces notes', data.notes.has('n2') && !data.notes.has('n1'));
  check('atomic import writes second store same tx', data.tasks.has('t2'));
  check('import restores eligible localStorage', storage.getItem('mti6_bot_research_v1') === '[]');
  check('import never restores unlock authority', storage.getItem('mti6_owner_lock_unlocked') === 'true' && !('mti6_worker_tasks_v1' in storage.dump()));

  let rejected = false;
  try { await DB.importAll({ notes: [{ title: 'missing id' }] }); } catch { rejected = true; }
  check('malformed import rejected before write', rejected && data.notes.has('n2'));
}

// Rejected open does not poison cache.
{
  let opens = 0;
  const DB = loadDb({ storage: makeStorage(), openImpl() {
    opens++;
    if (opens === 1) {
      const req = { error: new Error('open failed') };
      queueMicrotask(() => req.onerror && req.onerror());
      return req;
    }
    return request(makeDb({ notes: new Map() }));
  }});
  let failed = false;
  try { await DB.get('notes', 'x'); } catch { failed = true; }
  await DB.get('notes', 'x');
  check('rejected open cleared and retry succeeds', failed && opens === 2);
}

// Blocked state is surfaced to listeners (timeout path is 10s in product).
{
  const states = [];
  const DB = loadDb({ storage: makeStorage(), openImpl() {
    const req = {};
    queueMicrotask(() => req.onblocked && req.onblocked());
    return req;
  }});
  DB.onConnectionState((s) => states.push(s.status));
  const pending = DB.get('notes', 'x');
  pending.catch(() => {});
  await new Promise((r) => setTimeout(r, 20));
  check('blocked state surfaced with guidance', states.includes('BLOCKED') && /Close other MTI6 tabs/.test(DB.getConnectionState().message));
}

console.log(results.join('\n'));
if (results.some((r) => r.startsWith('FAIL'))) process.exit(1);
console.log(`DB V3 DEFECT TEST: ${results.length}/${results.length} PASS`);
