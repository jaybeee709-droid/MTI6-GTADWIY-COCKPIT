/**
 * Lane B hybrid storage adapter (Daniel's ruling 2026-12-08:
 * Zustand + MMKV + expo-sqlite + expo-secure-store; slice 1 GO
 * 2026-12-09).
 *
 * Slice 1 installed zustand, expo-sqlite and expo-secure-store
 * (all Expo Go-safe) and flipped records -> expo-sqlite,
 * secrets -> expo-secure-store and the reactive store ->
 * Zustand behind this seam. kv stays SESSION_ONLY_NOT_PERSISTED:
 * MMKV is not in Expo Go and lands in slice 2 with the first
 * development build.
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
 * session-token material only, and it holds nothing today.
 * Canonical data still reads from the shared package through
 * the Knowledge gate, never a SQLite copy.
 */
import { createStore } from 'zustand/vanilla';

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

/* --- layer status: measured at call time --- */

export function layerStatus(ns: StorageNamespace): LayerStatus {
  if (ns === 'kv') {
    return {
      namespace: 'kv',
      technology: 'MMKV (encrypted)',
      state: 'SESSION_ONLY_NOT_PERSISTED',
      note: 'MMKV not installed yet (slice 2, needs a development build); small values live in memory for this session only.',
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
        note: 'expo-secure-store available on this device; holds nothing today and authenticates nothing. Session-token-class material only, never provider keys.',
      }
    : {
        namespace: 'secrets',
        technology: 'expo-secure-store',
        state: 'UNAVAILABLE_NATIVE_MODULE',
        note: 'expo-secure-store native module unavailable here; secret storage is refused outright. Nothing secret is held.',
      };
}

export const LANE_B_LAYERS: LayerStatus[] = (
  ['kv', 'records', 'secrets'] as StorageNamespace[]
).map(layerStatus);

/** Zustand is installed and backs the reactive store below.
 * The thread itself is not persisted (that waits on MMKV
 * persist in slice 2), so the honest state stays session-only. */
export const REACTIVE_LAYER = {
  technology: 'Zustand',
  state: 'SESSION_ONLY_NOT_PERSISTED' as BackendState,
  note: 'Zustand installed and live as the reactive store; values are in-memory only until MMKV persist lands in slice 2.',
};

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
  kvStore.set(key, value);
  return { ok: true, state: layer.state };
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
  return kvStore.get(key) ?? null;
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
  return { ok: true, state: layer.state };
}

/** Reactive session store, now backed by a real Zustand store.
 * Same get/set/subscribe seam; values stay in-memory until
 * MMKV persist (slice 2). */
export interface SessionStore<T> {
  get: () => T;
  set: (next: T) => void;
  subscribe: (fn: (value: T) => void) => () => void;
  state: BackendState;
}

export function createSessionStore<T>(initial: T): SessionStore<T> {
  const store = createStore<{ value: T }>(() => ({ value: initial }));
  return {
    get: () => store.getState().value,
    set: (next) => store.setState({ value: next }),
    subscribe: (fn) => store.subscribe((state) => fn(state.value)),
    state: 'SESSION_ONLY_NOT_PERSISTED',
  };
}
