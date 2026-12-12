/**
 * Lane B hybrid storage adapter (Daniel's ruling 2026-12-08:
 * Zustand + MMKV + expo-sqlite + expo-secure-store; slice 1 GO
 * 2026-12-09).
 *
 * Slice 1 installed zustand, expo-sqlite and expo-secure-store
 * (all Expo Go-safe) and flipped records -> expo-sqlite,
 * secrets -> expo-secure-store and the reactive store ->
 * Zustand behind this seam. Slice 2 (Daniel GO 2026-12-11:
 * EAS route, com.mti6.cockpit, encrypted) installs MMKV +
 * expo-dev-client and flips kv -> encrypted MMKV behind the
 * same seam, with Zustand persist riding the kv seam. MMKV is
 * not in Expo Go, so kv only persists inside a development
 * build; Expo Go / web / Node keep the honest session fallback.
 * The EAS build, Daniel's Expo sign-in, Galaxy install and the
 * restart proof are still pending — nothing here claims them.
 *
 * MEASURED STATE, NOT ASSUMED STATE: a layer reports
 * PERSISTED_NATIVE only after its native backend actually
 * opened/probed successfully on this device. Native modules are
 * loaded guarded, so Expo Go, web export and the Node harness
 * keep running with honest fallback labels instead of crashing:
 * records falls back to an in-memory session store, secrets
 * refuses outright (never parked in memory or kv). Installing a
 * package never flips a label by itself; the on-device restart
 * test on Daniel's Galaxy is the persistence proof.
 *
 * Routing rule (storage baseline): small settings/flags -> kv;
 * tabular/searchable records -> records; secrets ONLY -> secrets.
 * A secret-shaped key is refused outside the secrets namespace,
 * verbatim as before. SecureStore availability is not a reason
 * to park provider keys on-device: its tenant class is
 * session-token material only, never provider keys. Its one
 * slice-2 tenant is the device-generated MMKV encryption key
 * (created on-device, stored only in SecureStore, never in
 * chat/git/logs); losing it makes kv unreadable, which is
 * acceptable — kv holds settings/quota/thread, all
 * re-creatable, and records stay in SQLite. If SecureStore is
 * unavailable there is NO unencrypted MMKV fallback: kv stays
 * session-only rather than silently downgrading encryption.
 * Canonical data still reads from the shared package through
 * the Knowledge gate, never a SQLite copy.
 */
import { createStore } from 'zustand/vanilla';
import { persist } from 'zustand/middleware';

declare function require(name: string): unknown;

export type StorageNamespace = 'kv' | 'records' | 'secrets';

export type BackendState =
  | 'PERSISTED_NATIVE'
  | 'SESSION_ONLY_NOT_PERSISTED'
  | 'UNAVAILABLE_NATIVE_MODULE';

export interface LayerStatus {
  namespace: StorageNamespace;
  /** Ruled Lane B technology for this layer. */
  technology: string;
  state: BackendState;
  note: string;
}

const SECRET_KEY = /(api[_-]?key|secret|password|passwd|private[_-]?key|session[_-]?token|access[_-]?token|refresh[_-]?token)/i;

/** Schema version from day one: future shape changes migrate
 * instead of corrupting. No destructive migration without
 * Daniel's approval; a newer on-device version refuses the
 * native backend rather than guessing. */
export const STORAGE_SCHEMA_VERSION = 1;
const META_NAMESPACE = '__meta';
const SCHEMA_VERSION_KEY = 'storage_schema_version';

/* --- records backend: expo-sqlite, guarded + measured --- */

interface SqliteDb {
  execSync: (source: string) => void;
  runSync: (source: string, ...params: (string | number)[]) => unknown;
  getFirstSync: <T>(source: string, ...params: (string | number)[]) => T | null;
}

let recordsDb: SqliteDb | null | undefined; // undefined = unprobed

function openRecordsDb(): SqliteDb | null {
  if (recordsDb !== undefined) return recordsDb;
  try {
    const sqlite = require('expo-sqlite') as {
      openDatabaseSync: (name: string) => SqliteDb;
    };
    const db = sqlite.openDatabaseSync('mti6-lane-b.db');
    db.execSync(
      'CREATE TABLE IF NOT EXISTS mti6_records (' +
        'namespace TEXT NOT NULL, key TEXT NOT NULL, value TEXT NOT NULL, ' +
        'updated_at INTEGER NOT NULL, PRIMARY KEY (namespace, key));',
    );
    const row = db.getFirstSync<{ value: string }>(
      'SELECT value FROM mti6_records WHERE namespace = ? AND key = ?',
      META_NAMESPACE,
      SCHEMA_VERSION_KEY,
    );
    if (row === null) {
      db.runSync(
        'INSERT INTO mti6_records (namespace, key, value, updated_at) VALUES (?, ?, ?, ?)',
        META_NAMESPACE,
        SCHEMA_VERSION_KEY,
        String(STORAGE_SCHEMA_VERSION),
        Date.now(),
      );
    } else if (Number(row.value) !== STORAGE_SCHEMA_VERSION) {
      // Unknown/newer schema: refuse native, fall back honestly.
      recordsDb = null;
      return recordsDb;
    }
    recordsDb = db;
  } catch {
    recordsDb = null;
  }
  return recordsDb;
}

/* --- secrets backend: expo-secure-store, guarded + measured --- */

interface SecureStoreModule {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  deleteItemAsync: (key: string) => Promise<void>;
}

let secureStore: SecureStoreModule | null | undefined;

function openSecureStore(): SecureStoreModule | null {
  if (secureStore !== undefined) return secureStore;
  try {
    const mod = require('expo-secure-store') as SecureStoreModule;
    if (typeof mod.getItem !== 'function' || typeof mod.setItem !== 'function') {
      secureStore = null;
      return secureStore;
    }
    // Measured probe: reading a nonexistent key must answer
    // null, not throw (web export throws here and falls back).
    mod.getItem('mti6.probe');
    secureStore = mod;
  } catch {
    secureStore = null;
  }
  return secureStore;
}

/* --- kv backend: encrypted MMKV, guarded + measured (slice 2) --- */

interface MmkvInstance {
  readonly isEncrypted: boolean;
  set: (key: string, value: string) => void;
  getString: (key: string) => string | undefined;
  remove: (key: string) => boolean;
}

/** SecureStore tenant for the device-generated MMKV key. This
 * is the only secret-class value slice 2 stores; it is not a
 * provider key and never leaves the device. */
const MMKV_KEY_NAME = 'mti6.mmkv.kv.encryptionKey.v1';
const MMKV_ID = 'mti6-lane-b-kv';
const MMKV_SCHEMA_KEY = '__meta:storage_schema_version';
const MMKV_PROBE_KEY = '__meta:probe';
/** 32 ASCII chars = the exact 32-byte AES-256 key MMKV wants. */
const MMKV_KEY_SHAPE = /^[A-Za-z0-9_-]{32}$/;
const MMKV_KEY_ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

let mmkv: MmkvInstance | null | undefined; // undefined = unprobed

function generateMmkvKey(): string | null {
  try {
    const crypto = require('expo-crypto') as {
      getRandomBytes: (byteCount: number) => Uint8Array;
    };
    const bytes = crypto.getRandomBytes(32);
    if (!bytes || bytes.length !== 32) return null;
    // 6 bits of entropy per char (192 bits total), ASCII so the
    // string is exactly 32 bytes for AES-256.
    return Array.from(bytes, (b) => MMKV_KEY_ALPHABET[b & 63]).join('');
  } catch {
    return null;
  }
}

function openKvMmkv(): MmkvInstance | null {
  if (mmkv !== undefined) return mmkv;
  try {
    // Web has an MMKV shim over browser storage; that is not
    // native persistence and must never read PERSISTED_NATIVE.
    if (typeof document !== 'undefined') {
      mmkv = null;
      return mmkv;
    }
    const store = openSecureStore();
    if (!store) {
      // No SecureStore -> no key custody -> no unencrypted
      // downgrade. kv stays session-only.
      mmkv = null;
      return mmkv;
    }
    let key = store.getItem(MMKV_KEY_NAME);
    if (key === null) {
      key = generateMmkvKey();
      if (key === null || !MMKV_KEY_SHAPE.test(key)) {
        mmkv = null;
        return mmkv;
      }
      store.setItem(MMKV_KEY_NAME, key);
      if (store.getItem(MMKV_KEY_NAME) !== key) {
        mmkv = null;
        return mmkv;
      }
    } else if (!MMKV_KEY_SHAPE.test(key)) {
      // A malformed stored key is never overwritten blindly:
      // overwriting could orphan an existing encrypted kv.
      mmkv = null;
      return mmkv;
    }
    const mod = require('react-native-mmkv') as {
      createMMKV: (config: {
        id: string;
        encryptionKey: string;
        encryptionType: 'AES-256';
      }) => MmkvInstance;
    };
    const instance = mod.createMMKV({
      id: MMKV_ID,
      encryptionKey: key,
      encryptionType: 'AES-256',
    });
    if (!instance || instance.isEncrypted !== true) {
      mmkv = null;
      return mmkv;
    }
    const schema = instance.getString(MMKV_SCHEMA_KEY);
    if (schema === undefined) {
      instance.set(MMKV_SCHEMA_KEY, String(STORAGE_SCHEMA_VERSION));
    } else if (Number(schema) !== STORAGE_SCHEMA_VERSION) {
      mmkv = null;
      return mmkv;
    }
    // Measured probe: write, read back, remove. Only a kv that
    // survives this may report PERSISTED_NATIVE.
    instance.set(MMKV_PROBE_KEY, '1');
    const probed = instance.getString(MMKV_PROBE_KEY) === '1';
    instance.remove(MMKV_PROBE_KEY);
    mmkv = probed ? instance : null;
  } catch {
    // Expo Go (no MMKV native module), Node harness, wrong/lost
    // key, native failure: honest session fallback.
    mmkv = null;
  }
  return mmkv;
}

/** A native kv failure after a good probe flips the layer back
 * to session-only for the rest of the session instead of
 * splitting writes across backends silently. */
function markKvBroken(): void {
  mmkv = null;
}

/* --- layer status: measured at call time --- */

export function layerStatus(ns: StorageNamespace): LayerStatus {
  if (ns === 'kv') {
    return openKvMmkv()
      ? {
          namespace: 'kv',
          technology: 'MMKV (encrypted)',
          state: 'PERSISTED_NATIVE',
          note: 'Encrypted MMKV opened and probed on this device (AES-256, key in expo-secure-store); small values survive restart (die on uninstall, no backup until sync exists). Galaxy restart proof still pending.',
        }
      : {
          namespace: 'kv',
          technology: 'MMKV (encrypted)',
          state: 'SESSION_ONLY_NOT_PERSISTED',
          note: 'Encrypted MMKV unavailable here (Expo Go / web / Node, or SecureStore key custody unavailable — never downgraded to unencrypted); small values live in memory for this session only. A development build is required.',
        };
  }
  if (ns === 'records') {
    return openRecordsDb()
      ? {
          namespace: 'records',
          technology: 'expo-sqlite',
          state: 'PERSISTED_NATIVE',
          note: 'expo-sqlite opened on this device; record rows survive restart (die on uninstall, no backup until sync exists). Canonical data still reads from the shared package, never a copy.',
        }
      : {
          namespace: 'records',
          technology: 'expo-sqlite',
          state: 'SESSION_ONLY_NOT_PERSISTED',
          note: 'expo-sqlite native module unavailable here; record rows live in memory for this session only. Canonical data still reads from the shared package, never a copy.',
        };
  }
  return openSecureStore()
    ? {
        namespace: 'secrets',
        technology: 'expo-secure-store',
        state: 'PERSISTED_NATIVE',
        note: 'expo-secure-store available on this device; holds only the device-generated MMKV encryption key and authenticates nothing. Session-token-class material only, never provider keys.',
      }
    : {
        namespace: 'secrets',
        technology: 'expo-secure-store',
        state: 'UNAVAILABLE_NATIVE_MODULE',
        note: 'expo-secure-store native module unavailable here; secret storage is refused outright and encrypted MMKV cannot open. Nothing secret is held.',
      };
}

export const LANE_B_LAYERS: LayerStatus[] = (
  ['kv', 'records', 'secrets'] as StorageNamespace[]
).map(layerStatus);

/** Zustand backs the reactive store below; a store created
 * with a persistKey rides Zustand persist over the kv seam,
 * so its measured state is exactly the kv layer's state —
 * PERSISTED_NATIVE only inside a development build where
 * encrypted MMKV truly opened, session-only everywhere else. */
export function reactiveLayerStatus(): {
  technology: string;
  state: BackendState;
  note: string;
} {
  const kv = layerStatus('kv');
  return {
    technology: 'Zustand',
    state: kv.state,
    note:
      kv.state === 'PERSISTED_NATIVE'
        ? 'Zustand persist over encrypted MMKV; persisted stores (STAR thread) survive restart. Galaxy restart proof still pending.'
        : 'Zustand live as the reactive store; persist rides the kv seam, which is session-only here (Expo Go / web / Node), so values are in-memory only.',
  };
}

export const REACTIVE_LAYER = reactiveLayerStatus();

export type StorageResult =
  | { ok: true; state: BackendState }
  | { ok: false; state: BackendState; reason: string };

const kvStore = new Map<string, string>();
const recordFallback = new Map<string, string>();

export function storageSet(ns: StorageNamespace, key: string, value: string): StorageResult {
  const layer = layerStatus(ns);
  if (ns !== 'secrets' && SECRET_KEY.test(key)) {
    return {
      ok: false,
      state: layer.state,
      reason: `Refused: "${key}" looks secret-shaped and may only live in the secrets namespace.`,
    };
  }
  if (ns === 'secrets') {
    const store = openSecureStore();
    if (!store) {
      return {
        ok: false,
        state: layer.state,
        reason: 'Refused: expo-secure-store is unavailable here, so secrets cannot be stored. Never parked in memory.',
      };
    }
    try {
      store.setItem(key, value);
      return { ok: true, state: layer.state };
    } catch {
      return { ok: false, state: layer.state, reason: 'SecureStore write failed; nothing was stored.' };
    }
  }
  if (ns === 'records') {
    const db = openRecordsDb();
    if (db) {
      try {
        db.runSync(
          'INSERT INTO mti6_records (namespace, key, value, updated_at) VALUES (?, ?, ?, ?) ' +
            'ON CONFLICT(namespace, key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at',
          ns,
          key,
          value,
          Date.now(),
        );
        return { ok: true, state: layer.state };
      } catch {
        return { ok: false, state: layer.state, reason: 'SQLite write failed; record not stored.' };
      }
    }
    recordFallback.set(key, value);
    return { ok: true, state: layer.state };
  }
  const kv = openKvMmkv();
  if (kv) {
    try {
      kv.set(key, value);
      kvStore.delete(key);
      return { ok: true, state: 'PERSISTED_NATIVE' };
    } catch {
      markKvBroken();
    }
  }
  kvStore.set(key, value);
  return { ok: true, state: 'SESSION_ONLY_NOT_PERSISTED' };
}

export function storageGet(ns: StorageNamespace, key: string): string | null {
  if (ns === 'secrets') {
    const store = openSecureStore();
    if (!store) return null;
    try {
      return store.getItem(key);
    } catch {
      return null;
    }
  }
  if (ns === 'records') {
    const db = openRecordsDb();
    if (db) {
      try {
        const row = db.getFirstSync<{ value: string }>(
          'SELECT value FROM mti6_records WHERE namespace = ? AND key = ?',
          ns,
          key,
        );
        return row?.value ?? null;
      } catch {
        return null;
      }
    }
    return recordFallback.get(key) ?? null;
  }
  // Session shadow first: a value written while MMKV was
  // unavailable/broken this session is the newest truth.
  const session = kvStore.get(key);
  if (session !== undefined) return session;
  const kv = openKvMmkv();
  if (kv) {
    try {
      return kv.getString(key) ?? null;
    } catch {
      markKvBroken();
      return null;
    }
  }
  return null;
}

export function storageDelete(ns: StorageNamespace, key: string): StorageResult {
  const layer = layerStatus(ns);
  if (ns === 'secrets') {
    const store = openSecureStore();
    if (!store) {
      return { ok: false, state: layer.state, reason: 'Secrets backend unavailable; nothing was stored.' };
    }
    // SecureStore delete is async-only in this SDK; fire it and
    // report the measured backend state. No live caller today.
    void store.deleteItemAsync(key).catch(() => undefined);
    return { ok: true, state: layer.state };
  }
  if (ns === 'records') {
    const db = openRecordsDb();
    if (db) {
      try {
        db.runSync('DELETE FROM mti6_records WHERE namespace = ? AND key = ?', ns, key);
        return { ok: true, state: layer.state };
      } catch {
        return { ok: false, state: layer.state, reason: 'SQLite delete failed.' };
      }
    }
    recordFallback.delete(key);
    return { ok: true, state: layer.state };
  }
  kvStore.delete(key);
  const kv = openKvMmkv();
  if (kv) {
    try {
      kv.remove(key);
      return { ok: true, state: 'PERSISTED_NATIVE' };
    } catch {
      markKvBroken();
    }
  }
  return { ok: true, state: 'SESSION_ONLY_NOT_PERSISTED' };
}

/** Reactive store backed by a real Zustand store. Same
 * get/set/subscribe seam. With a persistKey it uses Zustand
 * persist over the kv seam (encrypted MMKV in a development
 * build, honest session fallback elsewhere); without one it
 * stays in-memory. A secret-shaped persistKey is refused by
 * the kv seam like any other secret-shaped kv key, so such a
 * store simply never persists — it never parks a secret. */
export interface SessionStore<T> {
  get: () => T;
  set: (next: T) => void;
  subscribe: (fn: (value: T) => void) => () => void;
  state: BackendState;
}

export interface SessionStoreOptions {
  persistKey?: string;
}

const kvStateStorage: {
  getItem: (name: string) => string | null;
  setItem: (name: string, value: string) => void;
  removeItem: (name: string) => void;
} = {
  getItem: (name) => storageGet('kv', name),
  setItem: (name, value) => {
    storageSet('kv', name, value);
  },
  removeItem: (name) => {
    storageDelete('kv', name);
  },
};

export function createSessionStore<T>(
  initial: T,
  options?: SessionStoreOptions,
): SessionStore<T> {
  const persistKey = options?.persistKey;
  if (!persistKey) {
    const store = createStore<{ value: T }>(() => ({ value: initial }));
    return {
      get: () => store.getState().value,
      set: (next) => store.setState({ value: next }),
      subscribe: (fn) => store.subscribe((state) => fn(state.value)),
      state: 'SESSION_ONLY_NOT_PERSISTED',
    };
  }
  const store = createStore<{ value: T }>()(
    persist(() => ({ value: initial }), {
      name: `zustand:${persistKey}`,
      version: STORAGE_SCHEMA_VERSION,
      storage: {
        getItem: (name) => {
          const raw = kvStateStorage.getItem(name);
          return raw === null ? null : JSON.parse(raw);
        },
        setItem: (name, value) => {
          kvStateStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: (name) => kvStateStorage.removeItem(name),
      },
      partialize: (state) => ({ value: state.value }),
    }),
  );
  return {
    get: () => store.getState().value,
    set: (next) => store.setState({ value: next }),
    subscribe: (fn) => store.subscribe((state) => fn(state.value)),
    state: layerStatus('kv').state,
  };
}
