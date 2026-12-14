/* Web recorded-focus store (Lane W2-5).
 *
 * Persists the bounded recorded-focus history on-device in
 * localStorage (mti6-globe-focus-v1) — IndexedDB stays v3, no
 * new store. Only validated GlobeFocusRecords are kept; a
 * corrupt or invalid stored entry is dropped on read, never
 * repaired into a place. Recording happens only from a real
 * focus the owner produced on the Globe (tap / marker pick);
 * nothing here suggests or invents a place. */
import {
  appendFocusHistory, globeFocusViolations,
  type GlobeFocusRecord,
} from './globe-focus';

const KEY = 'mti6-globe-focus-v1';

export function loadFocusHistory(): GlobeFocusRecord[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (r): r is GlobeFocusRecord => globeFocusViolations(r).length === 0,
    );
  } catch {
    return [];
  }
}

export function saveFocusRecord(record: GlobeFocusRecord): GlobeFocusRecord[] {
  const next = appendFocusHistory(loadFocusHistory(), record);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable — history stays session-only, honestly */
  }
  return next;
}

export function clearFocusHistory(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing recorded to clear */
  }
}
