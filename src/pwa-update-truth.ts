/* Wave 13 PWA/offline honesty depth (2026-12-15).
 *
 * Extends src/pwa-offline-truth.ts (Wave 9: registration is not
 * offline-readiness) to the update/cache/quota claims:
 *  - A waiting service worker means the page is running the OLD
 *    shell. "Update available" is not "updated"; only a measured
 *    controller change after reload may be called updated, and
 *    an unprobed update state is UNMEASURED, never "up to date".
 *  - Cache freshness needs an attestation time and a window.
 *    No attestation time = UNKNOWN freshness (not fresh, not
 *    stale, not zero age). Age past the window = STALE, named.
 *    A future attestation time is INVALID, not "fresh".
 *  - Storage quota figures from navigator.storage.estimate()
 *    are estimates: usage/quota may be reported as ESTIMATED
 *    only, headroom is derived arithmetic on estimates, and a
 *    missing estimate is UNMEASURED — never 0 bytes used and
 *    never "plenty of space".
 *  - There is no offline write queue in MTI6. Any claim that an
 *    action "will sync when back online" is refused: offline
 *    actions are NOT_QUEUED unless a queue is separately built
 *    and measured.
 *
 * Pure functions only: no fetch, no registration, no storage
 * access. Execution stays DISABLED.
 */

export type UpdateState =
  | 'UNMEASURED'
  | 'NO_UPDATE_MEASURED'
  | 'UPDATE_WAITING_OLD_SHELL_RUNNING'
  | 'UPDATE_ACTIVATED_RELOAD_REQUIRED'
  | 'UPDATED_MEASURED';

export interface UpdateFacts {
  /** registration.waiting was probed. null/undefined = not probed. */
  waitingWorker?: boolean | null;
  /** registration.installing was probed. */
  installingWorker?: boolean | null;
  /** controllerchange fired and new controller measured. */
  controllerChanged?: boolean | null;
  /** Page reloaded after controller change and build id re-read. */
  reloadedAndBuildIdMeasured?: boolean | null;
}

export function classifyUpdate(f: UpdateFacts): { state: UpdateState; label: string; mayClaimUpToDate: boolean } {
  if (f.controllerChanged === true && f.reloadedAndBuildIdMeasured === true) {
    return { state: 'UPDATED_MEASURED', label: 'UPDATED — controller changed, page reloaded, build id re-measured', mayClaimUpToDate: true };
  }
  if (f.controllerChanged === true) {
    return { state: 'UPDATE_ACTIVATED_RELOAD_REQUIRED', label: 'UPDATE ACTIVATED — reload required before claiming the new shell; current page may be mixed/old', mayClaimUpToDate: false };
  }
  if (f.waitingWorker === true || f.installingWorker === true) {
    return { state: 'UPDATE_WAITING_OLD_SHELL_RUNNING', label: 'UPDATE WAITING — old shell still running; "update available" is not "updated"', mayClaimUpToDate: false };
  }
  if (f.waitingWorker === false && f.installingWorker === false) {
    return { state: 'NO_UPDATE_MEASURED', label: 'NO UPDATE MEASURED at probe time (a later check may find one)', mayClaimUpToDate: true };
  }
  return { state: 'UNMEASURED', label: 'UPDATE STATE UNMEASURED — not probed; never claim "up to date"', mayClaimUpToDate: false };
}

export type FreshnessState = 'FRESH_MEASURED' | 'STALE' | 'UNKNOWN' | 'INVALID';

export function classifyCacheFreshness(
  attestedAtMs: number | null | undefined,
  windowMs: number,
  nowMs: number,
): { state: FreshnessState; ageMs: number | null; label: string } {
  if (attestedAtMs === null || attestedAtMs === undefined || !Number.isFinite(attestedAtMs)) {
    return { state: 'UNKNOWN', ageMs: null, label: 'UNKNOWN freshness — no attestation time; not fresh, not stale, age is not zero' };
  }
  if (!Number.isFinite(windowMs) || windowMs <= 0 || !Number.isFinite(nowMs)) {
    return { state: 'INVALID', ageMs: null, label: 'INVALID freshness inputs — window/now unmeasured' };
  }
  const ageMs = nowMs - attestedAtMs;
  if (ageMs < 0) {
    return { state: 'INVALID', ageMs, label: 'INVALID — attestation time is in the future; not "fresh"' };
  }
  return ageMs <= windowMs
    ? { state: 'FRESH_MEASURED', ageMs, label: `FRESH (measured age ${ageMs}ms within ${windowMs}ms window)` }
    : { state: 'STALE', ageMs, label: `STALE — measured age ${ageMs}ms past ${windowMs}ms window; do not present as current` };
}

export interface QuotaVerdict {
  state: 'ESTIMATED' | 'UNMEASURED' | 'INVALID';
  usageBytes: number | null;
  quotaBytes: number | null;
  headroomBytes: number | null;
  label: string;
}

export function classifyStorageEstimate(
  estimate: { usage?: number | null; quota?: number | null } | null | undefined,
): QuotaVerdict {
  const usage = estimate?.usage;
  const quota = estimate?.quota;
  if (usage === null || usage === undefined || quota === null || quota === undefined) {
    return { state: 'UNMEASURED', usageBytes: null, quotaBytes: null, headroomBytes: null, label: 'STORAGE UNMEASURED — no estimate; usage is not 0 and headroom is unknown' };
  }
  if (!Number.isFinite(usage) || !Number.isFinite(quota) || usage < 0 || quota <= 0 || usage > quota) {
    return { state: 'INVALID', usageBytes: null, quotaBytes: null, headroomBytes: null, label: 'INVALID storage estimate — figures inconsistent; nothing claimed' };
  }
  return {
    state: 'ESTIMATED', usageBytes: usage, quotaBytes: quota,
    headroomBytes: quota - usage,
    label: 'ESTIMATED usage/quota (browser estimate, evictable; headroom is arithmetic on estimates, not a guarantee)',
  };
}

/** No offline write queue exists. Refuse sync-later claims. */
export function classifyOfflineAction(action: string): {
  state: 'NOT_QUEUED';
  label: string;
} {
  return {
    state: 'NOT_QUEUED',
    label: `NOT_QUEUED — "${action}" has no offline queue in MTI6; it will not sync later. Retry when connected.`,
  };
}
