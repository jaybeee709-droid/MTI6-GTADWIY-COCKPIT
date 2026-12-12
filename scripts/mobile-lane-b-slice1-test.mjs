// Mobile Lane B native slice 1: zustand + expo-sqlite +
// expo-secure-store installed, adapter flip measured/guarded.
// In Node the native modules are unavailable, so the honest
// fallback labels are what this harness can prove; on-device
// PERSISTED_NATIVE + restart proof is Daniel's Galaxy step.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const store = await loadBundled('mobile/src/storage/adapter.ts', 'mobile-lane-b-slice1-adapter');
const radar = await loadBundled('mobile/src/data/moneyRadar.ts', 'mobile-lane-b-slice1-radar');
const { check, report } = makeChecks('mobile-lane-b-slice1');

// Installed set: slice 1 base (MMKV / dev-client landed in
// slice 2; see mobile-lane-b-slice2-test.mjs).
const pkg = JSON.parse(readFileSync('mobile/package.json', 'utf8'));
check('zustand installed', typeof pkg.dependencies.zustand === 'string');
check('expo-sqlite installed', typeof pkg.dependencies['expo-sqlite'] === 'string');
check('expo-secure-store installed', typeof pkg.dependencies['expo-secure-store'] === 'string');
check('MMKV installed (slice 2)', typeof pkg.dependencies['react-native-mmkv'] === 'string');
check('expo-dev-client installed (slice 2)', typeof pkg.dependencies['expo-dev-client'] === 'string');

// Measured states in Node: kv session-only (MMKV native
// unavailable here, development build required),
// records honest fallback, secrets unavailable + refused.
check('kv session-only in Node (MMKV native unavailable here)',
  store.layerStatus('kv').state === 'SESSION_ONLY_NOT_PERSISTED');
check('records fallback labelled, never claimed persisted in Node',
  store.layerStatus('records').state === 'SESSION_ONLY_NOT_PERSISTED');
check('secrets unavailable labelled in Node',
  store.layerStatus('secrets').state === 'UNAVAILABLE_NATIVE_MODULE');
check('no layer claims PERSISTED_NATIVE without a measured open',
  store.LANE_B_LAYERS.every((l) => l.state !== 'PERSISTED_NATIVE'));
check('schema version recorded from day one', store.STORAGE_SCHEMA_VERSION === 1);

// Round-trips through the seam (fallback store in Node).
check('kv round-trip', store.storageSet('kv', 'theme', 'dark').ok && store.storageGet('kv', 'theme') === 'dark');
check('records round-trip', store.storageSet('records', 'row1', '{"a":1}').ok && store.storageGet('records', 'row1') === '{"a":1}');
check('records delete', store.storageDelete('records', 'row1').ok && store.storageGet('records', 'row1') === null);

// Secret-shaped refusal survives the flip, verbatim.
check('secret-shaped key refused in kv', store.storageSet('kv', 'apiKey', 'x').ok === false);
check('secret-shaped key refused in records', store.storageSet('records', 'session_token', 'x').ok === false);
check('secret-shaped key refused in kv (password)', store.storageSet('kv', 'password', 'x').ok === false);
const secret = store.storageSet('secrets', 'sessionToken', 'x');
check('secrets refused when backend unavailable, never parked',
  secret.ok === false && store.storageGet('secrets', 'sessionToken') === null);

// Reactive layer is a real Zustand store; in Node its persist
// seam is session-only, so the label stays session-only here.
check('reactive layer is Zustand, session-only labelled in Node',
  store.REACTIVE_LAYER.technology === 'Zustand' && store.REACTIVE_LAYER.state === 'SESSION_ONLY_NOT_PERSISTED');
const s = store.createSessionStore([1]);
let seen = null;
const off = s.subscribe((v) => { seen = v; });
s.set([1, 2]);
check('zustand-backed store notify + get', Array.isArray(seen) && seen.length === 2 && s.get().length === 2);
off();
s.set([1, 2, 3]);
check('unsubscribe stops notify', seen.length === 2);

// Persisted-cache ageing: freshness derives from fetchedAt, so
// a cache entry read back after restart ages to STALE and never
// resurrects as LIVE; within TTL it is CACHED, never LIVE.
let calls = 0;
const okFetcher = async () => {
  calls += 1;
  return { json: async () => ({ ok: true, data: { prices: { bitcoin: { usd: 100000, change24h: 1 } } } }) };
};
const failFetcher = async () => {
  calls += 1;
  return { json: async () => ({ ok: false, error: { code: 'AUTH_REQUIRED', message: 'No key.' } }) };
};
radar.clearMoneyRadarSession();
const live = await radar.fetchPrices({ fetcher: okFetcher, now: 5_000_000 });
check('fresh fetch is LIVE', live.freshness === 'LIVE');
const reread = await radar.fetchPrices({ fetcher: okFetcher, now: 5_060_000 });
check('cache re-read within TTL is CACHED, never LIVE', reread.freshness === 'CACHED');
const aged = await radar.fetchPrices({ fetcher: failFetcher, now: 5_000_000 + radar.PRICE_TTL_MS + 60_000 });
check('aged cache is STALE, never resurrects LIVE', aged.freshness === 'STALE' && aged.fetchedAt === 5_000_000);

// Source audits: guarded native loads, measured flip, table
// shape, schema-version key, no canonical copy.
const src = readFileSync('mobile/src/storage/adapter.ts', 'utf8');
check('native modules loaded guarded (require in try)',
  src.includes("require('expo-sqlite')") && src.includes("require('expo-secure-store')"));
check('PERSISTED_NATIVE only behind measured open/probe',
  src.includes('openRecordsDb()') && src.includes('openSecureStore()') && src.includes('PERSISTED_NATIVE'));
check('records table is (namespace, key, value, updated_at)',
  src.includes('namespace TEXT NOT NULL, key TEXT NOT NULL, value TEXT NOT NULL') && src.includes('updated_at INTEGER NOT NULL'));
check('schema-version key written on open', src.includes('storage_schema_version'));
check('MMKV loaded guarded (slice 2)', src.includes("require('react-native-mmkv')"));
check('zustand vanilla store backs reactive layer', src.includes("from 'zustand/vanilla'"));
check('no canonical data copied into storage', !src.includes('knowledge-data') && !src.includes('encyclopedia'));

finish(report);
