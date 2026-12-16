/* Wave 17 PWA/offline honesty depth (2026-12-16).
 *
 * Extends Wave 9 pwa-offline-truth and Wave 13 pwa-update-truth
 * with claim auditing: what the UI/docs may SAY about offline,
 * given what is actually measured.
 *  - "Works offline" may be claimed only for a measured offline
 *    reload of the named surface on the named build. A registered
 *    service worker, a precache manifest, or a desktop test is
 *    not that measurement.
 *  - Cached data served offline is STALE_CACHED with its age (or
 *    UNKNOWN age) — never LIVE, never fresh-by-default.
 *  - No offline write queue / background sync exists in MTI6
 *    today: any queued-write or will-sync claim is REFUSED, not
 *    softened. A write attempted offline is NOT_SAVED until a
 *    measured persistence proof says otherwise.
 *  - Installability (manifest + icons present) is not installed,
 *    and installed is not offline-proven. Each state is separate.
 *
 * No fetch, no fs, no execution. Execution stays DISABLED.
 */

export interface OfflineEvidence {
  surface?: string;
  buildId?: string;
  /** Measured: network disabled, surface reloaded, rendered. */
  offlineReloadMeasured?: boolean;
  evidenceSource?: 'GALAXY_A14_5G' | 'DESKTOP_BROWSER' | 'EMULATOR' | 'UNIT_TEST' | 'NONE';
  serviceWorkerRegistered?: boolean;
  precacheManifestPresent?: boolean;
  manifestPresent?: boolean;
  iconsPresent?: boolean;
  installedMeasured?: boolean;
}

export type OfflineClaimState =
  | 'OFFLINE_PROVEN' | 'UNMEASURED' | 'REFUSED_OVERCLAIM' | 'INVALID';

export function classifyOfflineClaim(
  ev: OfflineEvidence, claimedSurface: string, claimedBuildId: string,
): { state: OfflineClaimState; mayClaimWorksOffline: boolean; label: string } {
  if (!claimedSurface || !claimedBuildId) {
    return { state: 'INVALID', mayClaimWorksOffline: false,
      label: 'INVALID — offline claim must name surface + build' };
  }
  if (ev.offlineReloadMeasured
    && ev.surface === claimedSurface && ev.buildId === claimedBuildId
    && (ev.evidenceSource === 'GALAXY_A14_5G' || ev.evidenceSource === 'DESKTOP_BROWSER')) {
    return { state: 'OFFLINE_PROVEN', mayClaimWorksOffline: true,
      label: `OFFLINE_PROVEN — measured offline reload of ${claimedSurface} on ${claimedBuildId} (${ev.evidenceSource}); this surface+build only` };
  }
  if (ev.offlineReloadMeasured && (ev.surface !== claimedSurface || ev.buildId !== claimedBuildId)) {
    return { state: 'REFUSED_OVERCLAIM', mayClaimWorksOffline: false,
      label: 'REFUSED — offline proof is for a different surface/build; proof does not transfer' };
  }
  if (ev.offlineReloadMeasured && ev.evidenceSource !== 'GALAXY_A14_5G' && ev.evidenceSource !== 'DESKTOP_BROWSER') {
    return { state: 'REFUSED_OVERCLAIM', mayClaimWorksOffline: false,
      label: 'REFUSED — emulator/unit-test reload is not device/browser offline proof' };
  }
  const hints = [
    ev.serviceWorkerRegistered ? 'SW registered' : null,
    ev.precacheManifestPresent ? 'precache manifest present' : null,
  ].filter(Boolean).join(', ');
  return { state: 'UNMEASURED', mayClaimWorksOffline: false,
    label: `UNMEASURED — no measured offline reload${hints ? ` (${hints} is not proof)` : ''}; may not claim works offline` };
}

export function classifyInstallState(ev: OfflineEvidence): {
  state: 'INSTALLED_MEASURED' | 'INSTALLABLE_UNMEASURED' | 'NOT_INSTALLABLE' | 'UNMEASURED';
  label: string;
} {
  if (ev.installedMeasured) {
    return { state: 'INSTALLED_MEASURED',
      label: 'INSTALLED_MEASURED — measured installed; still not offline-proven without an offline reload' };
  }
  if (ev.manifestPresent && ev.iconsPresent) {
    return { state: 'INSTALLABLE_UNMEASURED',
      label: 'INSTALLABLE_UNMEASURED — manifest+icons present; installed state UNMEASURED, offline UNMEASURED' };
  }
  if (ev.manifestPresent === false || ev.iconsPresent === false) {
    return { state: 'NOT_INSTALLABLE', label: 'NOT_INSTALLABLE — manifest or icons measured absent' };
  }
  return { state: 'UNMEASURED', label: 'UNMEASURED — manifest/icons not probed; no install claim' };
}

export function classifyCachedData(input: {
  servedFromCache?: boolean;
  cachedAtMs?: number | null;
  nowMs: number;
  online?: boolean;
}): { state: 'LIVE' | 'STALE_CACHED' | 'UNKNOWN_AGE_CACHED' | 'INVALID'; ageMs: number | null; label: string } {
  if (input.cachedAtMs !== undefined && input.cachedAtMs !== null
    && (!Number.isFinite(input.cachedAtMs) || input.cachedAtMs > input.nowMs)) {
    return { state: 'INVALID', ageMs: null, label: 'INVALID — cache timestamp non-finite or in the future; freshness UNKNOWN' };
  }
  if (!input.servedFromCache && input.online) {
    return { state: 'LIVE', ageMs: 0, label: 'LIVE — fetched online, not from cache' };
  }
  if (input.servedFromCache && input.cachedAtMs !== undefined && input.cachedAtMs !== null) {
    const ageMs = input.nowMs - input.cachedAtMs;
    return { state: 'STALE_CACHED', ageMs,
      label: `STALE_CACHED — cached data, age ${ageMs}ms; never labelled LIVE` };
  }
  if (input.servedFromCache) {
    return { state: 'UNKNOWN_AGE_CACHED', ageMs: null,
      label: 'UNKNOWN_AGE_CACHED — cached, no attestation time; age UNKNOWN, never 0, never LIVE' };
  }
  return { state: 'UNKNOWN_AGE_CACHED', ageMs: null,
    label: 'UNKNOWN — offline and not from cache; no data claim (NO_DATA, not zero)' };
}

/** MTI6 has no offline write queue / background sync. Claims of
 *  queued or will-sync writes are refused outright. */
export function classifyOfflineWrite(input: {
  online?: boolean;
  persistenceMeasured?: boolean;
  claimsQueuedOrWillSync?: boolean;
}): { state: 'SAVED_MEASURED' | 'NOT_SAVED' | 'REFUSED_NO_QUEUE' | 'UNMEASURED'; label: string } {
  if (input.claimsQueuedOrWillSync) {
    return { state: 'REFUSED_NO_QUEUE',
      label: 'REFUSED — no offline queue/background sync exists; queued/will-sync claim is false by construction' };
  }
  if (input.persistenceMeasured) {
    return { state: 'SAVED_MEASURED', label: 'SAVED_MEASURED — persistence measured for this write' };
  }
  if (input.online === false) {
    return { state: 'NOT_SAVED',
      label: 'NOT_SAVED — offline write with no measured persistence; must not read as saved' };
  }
  return { state: 'UNMEASURED', label: 'UNMEASURED — write persistence not measured; no saved claim' };
}
