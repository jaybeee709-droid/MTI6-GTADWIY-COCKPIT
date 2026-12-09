/**
 * Lane B hybrid storage adapter seam (Daniel's ruling 2026-12-08:
 * Zustand + MMKV + expo-sqlite + expo-secure-store).
 *
 * HONEST STATE: none of those four packages is installed in
 * mobile/package.json yet, so no layer below claims persistence.
 * This module is the single seam every mobile feature talks to;
 * each layer reports its real backend state, and the only working
 * store today is an in-memory session store labelled
 * SESSION_ONLY_NOT_PERSISTED — data dies with the app process.
 * When the native packages land (MMKV needs a development build,
 * it is not in Expo Go), only this file changes: kv -> MMKV,
 * records -> expo-sqlite, secrets -> expo-secure-store, and the
 * reactive store -> Zustand. Callers never name a backend.
 *
 * Routing rule (storage baseline): small settings/flags -> kv;
 * tabular/searchable records -> records; secrets ONLY -> secrets.
 * A secret-shaped key is refused outside the secrets namespace,
 * and the secrets namespace refuses everything while its backend
 * is unavailable — secrets are never parked in memory or kv.
 */

export type StorageNamespace = 'kv' | 'records' | 'secrets';

export type BackendState =
  | 'SESSION_ONLY_NOT_PERSISTED'
  | 'UNAVAILABLE_NOT_INSTALLED';

export interface LayerStatus {
  namespace: StorageNamespace;
  /** Ruled Lane B technology for this layer. */
  technology: string;
  state: BackendState;
  note: string;
}

export const LANE_B_LAYERS: LayerStatus[] = [
  {
    namespace: 'kv',
    technology: 'MMKV (encrypted)',
    state: 'SESSION_ONLY_NOT_PERSISTED',
    note: 'MMKV not installed (needs a development build); small values live in memory for this session only.',
  },
  {
    namespace: 'records',
    technology: 'expo-sqlite',
    state: 'SESSION_ONLY_NOT_PERSISTED',
    note: 'expo-sqlite not installed; record rows live in memory for this session only. Canonical data still reads from the shared package, never a copy.',
  },
  {
    namespace: 'secrets',
    technology: 'expo-secure-store',
    state: 'UNAVAILABLE_NOT_INSTALLED',
    note: 'expo-secure-store not installed; secret storage is refused outright until it lands. Nothing secret is held.',
  },
];

export function layerStatus(ns: StorageNamespace): LayerStatus {
  const layer = LANE_B_LAYERS.find((l) => l.namespace === ns);
  if (!layer) throw new Error(`Unknown storage namespace: ${ns}`);
  return layer;
}

/** Zustand is the ruled reactive layer; it is not installed in
 * mobile yet either. The session store below exposes the same
 * get/set/subscribe shape so swapping in Zustand is local. */
export const REACTIVE_LAYER = {
  technology: 'Zustand',
  state: 'SESSION_ONLY_NOT_PERSISTED' as BackendState,
  note: 'Zustand not installed in mobile; in-memory session store with the same shape.',
};

const SECRET_KEY = /(api[_-]?key|secret|password|passwd|private[_-]?key|session[_-]?token|access[_-]?token|refresh[_-]?token)/i;

export type StorageResult =
  | { ok: true; state: BackendState }
  | { ok: false; state: BackendState; reason: string };

const kvStore = new Map<string, string>();
const recordStore = new Map<string, string>();

function storeFor(ns: StorageNamespace): Map<string, string> | null {
  if (ns === 'kv') return kvStore;
  if (ns === 'records') return recordStore;
  return null; // secrets: no in-memory parking, ever
}

export function storageSet(ns: StorageNamespace, key: string, value: string): StorageResult {
  const layer = layerStatus(ns);
  if (ns !== 'secrets' && SECRET_KEY.test(key)) {
    return {
      ok: false,
      state: layer.state,
      reason: `Refused: "${key}" looks secret-shaped and may only live in the secrets namespace.`,
    };
  }
  const store = storeFor(ns);
  if (!store) {
    return {
      ok: false,
      state: layer.state,
      reason: 'Refused: expo-secure-store is not installed, so secrets cannot be stored yet.',
    };
  }
  store.set(key, value);
  return { ok: true, state: layer.state };
}

export function storageGet(ns: StorageNamespace, key: string): string | null {
  const store = storeFor(ns);
  if (!store) return null;
  return store.get(key) ?? null;
}

export function storageDelete(ns: StorageNamespace, key: string): StorageResult {
  const layer = layerStatus(ns);
  const store = storeFor(ns);
  if (!store) {
    return { ok: false, state: layer.state, reason: 'Secrets backend unavailable; nothing was stored.' };
  }
  store.delete(key);
  return { ok: true, state: layer.state };
}

/** Minimal reactive session store (Zustand-shaped seam). */
export interface SessionStore<T> {
  get: () => T;
  set: (next: T) => void;
  subscribe: (fn: (value: T) => void) => () => void;
  state: BackendState;
}

export function createSessionStore<T>(initial: T): SessionStore<T> {
  let value = initial;
  const listeners = new Set<(value: T) => void>();
  return {
    get: () => value,
    set: (next) => {
      value = next;
      listeners.forEach((fn) => fn(value));
    },
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    state: 'SESSION_ONLY_NOT_PERSISTED',
  };
}
