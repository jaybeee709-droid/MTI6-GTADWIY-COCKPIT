// Mobile Lane B slice 2: encrypted MMKV kv + Zustand persist +
// expo-dev-client + EAS development profile (Daniel GO
// 2026-12-11: EAS route, com.mti6.cockpit, encrypted).
// In Node / Expo Go / web the native MMKV module is unavailable
// or refused, so the honest session fallback is what this
// harness can prove; PERSISTED_NATIVE on the Galaxy, the EAS
// build/install and the restart proof are Daniel's pending
// steps and are NOT claimed here.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const store = await loadBundled('mobile/src/storage/adapter.ts', 'mobile-lane-b-slice2-adapter');
const { check, report } = makeChecks('mobile-lane-b-slice2');

// Installed set: MMKV + its nitro peer + dev client + crypto
// (key generation), pinned by `expo install` for SDK 58.
const pkg = JSON.parse(readFileSync('mobile/package.json', 'utf8'));
check('react-native-mmkv installed', typeof pkg.dependencies['react-native-mmkv'] === 'string');
check('react-native-nitro-modules installed (MMKV v4 peer, direct for autolinking)',
  typeof pkg.dependencies['react-native-nitro-modules'] === 'string');
check('expo-dev-client installed', typeof pkg.dependencies['expo-dev-client'] === 'string');
check('expo-crypto installed (MMKV key generation)', typeof pkg.dependencies['expo-crypto'] === 'string');
check('zustand / expo-sqlite / expo-secure-store still installed',
  typeof pkg.dependencies.zustand === 'string' &&
  typeof pkg.dependencies['expo-sqlite'] === 'string' &&
  typeof pkg.dependencies['expo-secure-store'] === 'string');

// App identity + EAS development profile (no projectId: Daniel's
// Expo sign-in / eas init is still pending, never faked).
const app = JSON.parse(readFileSync('mobile/app.json', 'utf8')).expo;
check('android.package is com.mti6.cockpit', app.android.package === 'com.mti6.cockpit');
check('ios.bundleIdentifier is com.mti6.cockpit', app.ios.bundleIdentifier === 'com.mti6.cockpit');
check('expo-dev-client plugin registered', app.plugins.includes('expo-dev-client'));
const eas = JSON.parse(readFileSync('mobile/eas.json', 'utf8'));
check('eas development profile is a development client, internal distribution',
  eas.build.development.developmentClient === true &&
  eas.build.development.distribution === 'internal');
check('eas android development build is an installable apk',
  eas.build.development.android.buildType === 'apk');
check('no EAS projectId faked before Daniel sign-in',
  !('extra' in app) || !app.extra?.eas?.projectId);

// Measured states in Node: kv honest session fallback (MMKV
// native unavailable + no SecureStore key custody), never
// PERSISTED_NATIVE without a measured open/probe.
check('kv session-only in Node, labelled honestly',
  store.layerStatus('kv').state === 'SESSION_ONLY_NOT_PERSISTED' &&
  store.layerStatus('kv').technology === 'MMKV (encrypted)');
check('kv note names the development-build requirement',
  /development build/i.test(store.layerStatus('kv').note));
check('no layer claims PERSISTED_NATIVE without a measured open',
  store.LANE_B_LAYERS.every((l) => l.state !== 'PERSISTED_NATIVE'));
check('reactive layer state mirrors measured kv state',
  store.REACTIVE_LAYER.technology === 'Zustand' &&
  store.REACTIVE_LAYER.state === store.layerStatus('kv').state &&
  store.reactiveLayerStatus().state === store.layerStatus('kv').state);
check('schema version discipline carried over', store.STORAGE_SCHEMA_VERSION === 1);

// kv round-trip through the seam (session fallback in Node),
// including delete.
check('kv round-trip', store.storageSet('kv', 'theme', 'dark').ok &&
  store.storageGet('kv', 'theme') === 'dark');
check('kv set reports session state in Node, never persisted',
  store.storageSet('kv', 'theme', 'dark').state === 'SESSION_ONLY_NOT_PERSISTED');
check('kv delete', store.storageDelete('kv', 'theme').ok &&
  store.storageGet('kv', 'theme') === null);

// Secret-shaped refusal unchanged; MMKV never holds provider
// keys or session tokens; secrets refused when unavailable.
check('secret-shaped key refused in kv (apiKey)', store.storageSet('kv', 'apiKey', 'x').ok === false);
check('secret-shaped key refused in kv (password)', store.storageSet('kv', 'password', 'x').ok === false);
check('secret-shaped key refused in kv (session_token)', store.storageSet('kv', 'session_token', 'x').ok === false);
check('secret-shaped key refused in records', store.storageSet('records', 'private_key', 'x').ok === false);
const secret = store.storageSet('secrets', 'sessionToken', 'x');
check('secrets refused when backend unavailable, never parked in kv/memory',
  secret.ok === false && store.storageGet('secrets', 'sessionToken') === null &&
  store.storageGet('kv', 'sessionToken') === null);

// Zustand persist via the kv seam: a second store with the same
// persistKey rehydrates the first store's value (session Map in
// Node; encrypted MMKV in a development build). Unnamed stores
// stay in-memory; a secret-shaped persistKey never persists.
const a = store.createSessionStore([1], { persistKey: 'harness-thread-v1' });
a.set([1, 2]);
const b = store.createSessionStore([9], { persistKey: 'harness-thread-v1' });
check('zustand persist rehydrates through kv seam', JSON.stringify(b.get()) === '[1,2]');
check('persisted store state mirrors kv measured state',
  b.state === store.layerStatus('kv').state);
let seen = null;
const off = b.subscribe((v) => { seen = v; });
b.set([1, 2, 3]);
check('persisted store notify + get', Array.isArray(seen) && seen.length === 3);
off();
const unnamed = store.createSessionStore([1]);
check('unnamed store stays session-only', unnamed.state === 'SESSION_ONLY_NOT_PERSISTED');
const secretStore = store.createSessionStore(['a'], { persistKey: 'apiKey' });
secretStore.set(['b']);
const secretStore2 = store.createSessionStore(['z'], { persistKey: 'apiKey' });
check('secret-shaped persistKey never persists', JSON.stringify(secretStore2.get()) === '["z"]');

// Source audits: guarded native loads, encryption contract,
// measured probe, no unencrypted downgrade, no canonical copy,
// no provider-key tenant, Galaxy/EAS proof not claimed.
const src = readFileSync('mobile/src/storage/adapter.ts', 'utf8');
check('MMKV loaded guarded (require in try)', src.includes("require('react-native-mmkv')"));
check('expo-crypto loaded guarded for key generation', src.includes("require('expo-crypto')"));
check('MMKV opened encrypted AES-256 with SecureStore-held key',
  src.includes("encryptionType: 'AES-256'") && src.includes('mti6.mmkv.kv.encryptionKey.v1'));
check('isEncrypted verified before claiming native', src.includes('isEncrypted !== true'));
check('measured probe write/read/remove before PERSISTED_NATIVE',
  src.includes('__meta:probe') && src.includes('openKvMmkv()'));
check('schema-version key checked inside MMKV', src.includes('__meta:storage_schema_version'));
check('no unencrypted MMKV fallback path (single createMMKV call, key always passed)',
  (src.match(/\.createMMKV\(/g) || []).length === 1 &&
  src.includes('encryptionKey: key') && src.includes('no unencrypted'));
check('web MMKV shim refused as native', src.includes("typeof document !== 'undefined'"));
check('zustand persist rides kv seam', src.includes("from 'zustand/middleware'") &&
  src.includes("storageGet('kv', name)") && src.includes("storageSet('kv', name, value)"));
check('secret-shaped refusal regex unchanged',
  src.includes('api[_-]?key|secret|password|passwd|private[_-]?key|session[_-]?token|access[_-]?token|refresh[_-]?token'));
check('no canonical data copied into storage', !src.includes('knowledge-data') && !src.includes('encyclopedia'));
check('Galaxy restart proof stated pending, not claimed',
  src.includes('Galaxy restart proof still pending'));
const star = readFileSync('mobile/src/components/StarPanel.tsx', 'utf8');
check('STAR thread persists via named persistKey', star.includes("persistKey: 'star-thread-v1'"));
check('STAR caption reports measured thread state',
  star.includes("threadStore.state === 'PERSISTED_NATIVE'"));

finish(report());
