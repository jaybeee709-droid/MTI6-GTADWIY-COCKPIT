/* MTI6 Hooks Lane B — OPFS storage hook (2026-12-23).
 * Audit row: storage.opfs-secure-enclave (was MISSING). This
 * builds the OPFS half only: Origin Private File System via
 * navigator.storage.getDirectory(), LOCAL on-device files under
 * one app sub-directory. The secure-enclave half stays absent —
 * a PWA has no hardware-backed key store, and OPFS is NOT one:
 * secret-shaped content is refused, keys/passwords never go here.
 *
 * Honesty:
 *  - Detection calls nothing. Estimate/persisted are explicit
 *    reads; persist() (may prompt) and every file op run only
 *    behind { ownerTap: true }.
 *  - LOCAL_ONLY: no sync, no cloud leg, no backup claim. OPFS
 *    can be evicted by the browser; quota unknown stays null.
 *  - Single-segment names only (no path traversal), size capped.
 *  - Execution DISABLED; IndexedDB migration gate untouched.
 * Erasable TS only. */
import {
  defaultNavigator, errName, hasOwnerTap, result, OWNER_TAP_NOTE,
  type Capability, type HookResult, type OwnerTap,
} from './hooks-lane-b-core.ts';

export const OPFS_DIR = 'mti6-hooks-lane-b';
export const OPFS_MAX_BYTES = 1_000_000;

export interface OpfsWritableLike {
  write: (data: string) => Promise<void>;
  close: () => Promise<void>;
  abort?: () => Promise<void>;
}
export interface OpfsFileLike { text: () => Promise<string>; size?: number }
export interface OpfsFileHandleLike {
  kind?: string; name?: string;
  getFile: () => Promise<OpfsFileLike>;
  createWritable: () => Promise<OpfsWritableLike>;
}
export interface OpfsDirHandleLike {
  kind?: string; name?: string;
  getDirectoryHandle: (
    name: string, options?: { create?: boolean },
  ) => Promise<OpfsDirHandleLike>;
  getFileHandle: (
    name: string, options?: { create?: boolean },
  ) => Promise<OpfsFileHandleLike>;
  removeEntry: (name: string) => Promise<void>;
  keys?: () => AsyncIterable<string>;
}
export interface StorageManagerLike {
  getDirectory?: () => Promise<OpfsDirHandleLike>;
  estimate?: () => Promise<{ usage?: number; quota?: number }>;
  persisted?: () => Promise<boolean>;
  persist?: () => Promise<boolean>;
}
export interface StorageNavigatorLike { storage?: StorageManagerLike }

function storageOrDefault(
  nav?: StorageNavigatorLike | null,
): StorageManagerLike | null {
  const n = nav === undefined
    ? defaultNavigator<StorageNavigatorLike>() : nav;
  return n?.storage && typeof n.storage === 'object' ? n.storage : null;
}

export function detectOpfsCapability(
  nav?: StorageNavigatorLike | null,
): Capability {
  const present = typeof storageOrDefault(nav)?.getDirectory === 'function';
  return {
    id: 'storage.opfs', auditId: 'storage.opfs-secure-enclave',
    present, state: present ? 'LOCAL' : 'UNSUPPORTED',
    connection: present ? 'LOCAL_ONLY' : 'NOT_CONNECTED',
    permission: 'NOT_REQUESTED', execution: 'DISABLED',
    note: present
      ? 'OPFS present; local on-device files only, evictable, '
        + 'NOT a secure enclave — no secrets stored here.'
      : 'No OPFS (navigator.storage.getDirectory) in this browser.',
  };
}

export interface StorageEstimate extends HookResult {
  usageBytes: number | null;   // null = UNKNOWN, never 0-faked
  quotaBytes: number | null;
  persisted: boolean | null;
}
/** Explicit local read; no prompt, no permission requested. */
export async function readStorageEstimate(
  nav?: StorageNavigatorLike | null,
): Promise<StorageEstimate> {
  const s = storageOrDefault(nav);
  const base = { usageBytes: null as number | null,
    quotaBytes: null as number | null, persisted: null as boolean | null };
  if (!s) {
    return { ...result('UNSUPPORTED', 'NOT_CONNECTED',
      'No StorageManager in this browser.'), ...base };
  }
  let errorName: string | null = null;
  let usageBytes: number | null = null;
  let quotaBytes: number | null = null;
  let persisted: boolean | null = null;
  try {
    const est = typeof s.estimate === 'function' ? await s.estimate() : null;
    usageBytes = typeof est?.usage === 'number' ? est.usage : null;
    quotaBytes = typeof est?.quota === 'number' ? est.quota : null;
  } catch (e) { errorName = errName(e); }
  try {
    persisted = typeof s.persisted === 'function' ? await s.persisted() : null;
  } catch (e) { errorName = errorName ?? errName(e); }
  return {
    ...result('LOCAL', 'LOCAL_ONLY',
      'Local storage estimate read; unknown fields stay null.', errorName),
    usageBytes, quotaBytes, persisted,
  };
}

export interface PersistResult extends HookResult { persisted: boolean | null }
/** persist() may prompt, so it is owner-tap only. Never auto. */
export async function requestPersistentStorage(
  tap: OwnerTap | null | undefined,
  nav?: StorageNavigatorLike | null,
): Promise<PersistResult> {
  if (!hasOwnerTap(tap)) {
    return { ...result('OWNER_TAP_REQUIRED', 'LOCAL_ONLY', OWNER_TAP_NOTE),
      persisted: null };
  }
  const s = storageOrDefault(nav);
  if (typeof s?.persist !== 'function') {
    return { ...result('UNSUPPORTED', 'NOT_CONNECTED',
      'storage.persist absent in this browser.'), persisted: null };
  }
  try {
    const persisted = await s.persist();
    return { ...result('LOCAL', 'LOCAL_ONLY', persisted
      ? 'Browser granted persistent storage (local only, still evictable by owner clearing site data).'
      : 'Browser did not grant persistent storage; OPFS stays best-effort.'),
      persisted };
  } catch (e) {
    return { ...result('ERROR', 'LOCAL_ONLY',
      'Persistent-storage request failed.', errName(e)), persisted: null };
  }
}

/* ---- file ops: owner-tap, one sub-dir, guarded names ---- */
const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
export function validOpfsName(name: unknown): name is string {
  return typeof name === 'string' && NAME_RE.test(name)
    && !name.includes('..');
}

/** OPFS is not a vault: refuse secret-shaped content outright. */
export function looksSecret(text: string): boolean {
  return /-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(text)
    || /\b(seed phrase|mnemonic|private[_-]?key)\s*[:=]/i.test(text)
    || /\bsk-[A-Za-z0-9]{16,}\b/.test(text)
    || /\bBearer\s+[A-Za-z0-9._-]{20,}\b/.test(text);
}

async function appDir(
  s: StorageManagerLike, create: boolean,
): Promise<OpfsDirHandleLike> {
  const root = await (s.getDirectory as () => Promise<OpfsDirHandleLike>)();
  return root.getDirectoryHandle(OPFS_DIR, { create });
}

function guard(
  tap: OwnerTap | null | undefined, nav?: StorageNavigatorLike | null,
): { s: StorageManagerLike } | { refused: HookResult } {
  if (!hasOwnerTap(tap)) {
    return { refused: result('OWNER_TAP_REQUIRED', 'LOCAL_ONLY', OWNER_TAP_NOTE) };
  }
  const s = storageOrDefault(nav);
  if (typeof s?.getDirectory !== 'function') {
    return { refused: result('UNSUPPORTED', 'NOT_CONNECTED',
      'No OPFS in this browser; nothing read or written.') };
  }
  return { s };
}

export interface OpfsList extends HookResult { names: string[] }
export async function opfsList(
  tap: OwnerTap | null | undefined, nav?: StorageNavigatorLike | null,
): Promise<OpfsList> {
  const g = guard(tap, nav);
  if ('refused' in g) return { ...g.refused, names: [] };
  try {
    const dir = await appDir(g.s, false);
    const names: string[] = [];
    if (typeof dir.keys === 'function') {
      for await (const name of dir.keys()) names.push(name);
    }
    names.sort();
    return { ...result('LOCAL', 'LOCAL_ONLY',
      `Listed ${names.length} local OPFS file(s) in ${OPFS_DIR}/.`), names };
  } catch (e) {
    if (errName(e) === 'NotFoundError') {
      return { ...result('LOCAL', 'LOCAL_ONLY',
        'OPFS app directory not created yet; zero files measured.'), names: [] };
    }
    return { ...result('ERROR', 'LOCAL_ONLY', 'OPFS list failed.',
      errName(e)), names: [] };
  }
}

export interface OpfsRead extends HookResult { text: string | null }
export async function opfsReadText(
  tap: OwnerTap | null | undefined, name: string,
  nav?: StorageNavigatorLike | null,
): Promise<OpfsRead> {
  const g = guard(tap, nav);
  if ('refused' in g) return { ...g.refused, text: null };
  if (!validOpfsName(name)) {
    return { ...result('REJECTED', 'LOCAL_ONLY',
      'Name refused: single segment [A-Za-z0-9._-] only, no traversal.'),
      text: null };
  }
  try {
    const dir = await appDir(g.s, false);
    const handle = await dir.getFileHandle(name);
    const file = await handle.getFile();
    if (typeof file.size === 'number' && file.size > OPFS_MAX_BYTES) {
      return { ...result('REJECTED', 'LOCAL_ONLY',
        `File over ${OPFS_MAX_BYTES}-byte read cap; not read.`), text: null };
    }
    return { ...result('LOCAL', 'LOCAL_ONLY',
      'Read local OPFS file; no remote leg.'), text: await file.text() };
  } catch (e) {
    const missing = errName(e) === 'NotFoundError';
    return { ...result(missing ? 'NOT_FOUND' : 'ERROR', 'LOCAL_ONLY',
      missing ? 'No such OPFS file.' : 'OPFS read failed.', errName(e)),
      text: null };
  }
}

export interface OpfsWrite extends HookResult { bytes: number }
export async function opfsWriteText(
  tap: OwnerTap | null | undefined, name: string, text: string,
  nav?: StorageNavigatorLike | null,
): Promise<OpfsWrite> {
  const g = guard(tap, nav);
  if ('refused' in g) return { ...g.refused, bytes: 0 };
  if (!validOpfsName(name)) {
    return { ...result('REJECTED', 'LOCAL_ONLY',
      'Name refused: single segment [A-Za-z0-9._-] only, no traversal.'),
      bytes: 0 };
  }
  if (typeof text !== 'string' || text.length > OPFS_MAX_BYTES) {
    return { ...result('REJECTED', 'LOCAL_ONLY',
      `Content refused: text over ${OPFS_MAX_BYTES}-byte cap.`), bytes: 0 };
  }
  if (looksSecret(text)) {
    return { ...result('REJECTED', 'LOCAL_ONLY',
      'Content refused: secret-shaped. OPFS is not a secure enclave; '
      + 'keys/passwords belong in Netlify secrets or the Secure Vault.'),
      bytes: 0 };
  }
  try {
    const dir = await appDir(g.s, true);
    const handle = await dir.getFileHandle(name, { create: true });
    const writable = await handle.createWritable();
    try {
      await writable.write(text);
      await writable.close();
    } catch (e) {
      if (typeof writable.abort === 'function') {
        try { await writable.abort(); } catch { /* keep first error */ }
      }
      throw e;
    }
    return { ...result('LOCAL', 'LOCAL_ONLY',
      'Wrote local OPFS file; evictable, not synced, not a backup.'),
      bytes: text.length };
  } catch (e) {
    return { ...result('ERROR', 'LOCAL_ONLY', 'OPFS write failed.',
      errName(e)), bytes: 0 };
  }
}

export async function opfsDelete(
  tap: OwnerTap | null | undefined, name: string,
  nav?: StorageNavigatorLike | null,
): Promise<HookResult> {
  const g = guard(tap, nav);
  if ('refused' in g) return g.refused;
  if (!validOpfsName(name)) {
    return result('REJECTED', 'LOCAL_ONLY',
      'Name refused: single segment [A-Za-z0-9._-] only, no traversal.');
  }
  try {
    const dir = await appDir(g.s, false);
    await dir.removeEntry(name);
    return result('LOCAL', 'LOCAL_ONLY', 'Deleted local OPFS file.');
  } catch (e) {
    const missing = errName(e) === 'NotFoundError';
    return result(missing ? 'NOT_FOUND' : 'ERROR', 'LOCAL_ONLY',
      missing ? 'No such OPFS file.' : 'OPFS delete failed.', errName(e));
  }
}
