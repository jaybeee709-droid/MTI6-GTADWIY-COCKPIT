/* Wave 23 PWA/offline honesty depth (2026-12-16).
 *
 * Extends Wave 9 pwa-offline-truth (registration is not offline
 * readiness) and Wave 13 pwa-update-truth (waiting worker = old
 * shell, cache freshness, quota estimates, no offline queue)
 * with version-skew and per-capability honesty:
 *  - Shell, service worker, and precache manifest each carry a
 *    build id. Any mismatch is VERSION_SKEW: the page may run a
 *    mixed shell and no offline/update claim may be made until
 *    the ids are measured aligned. An unprobed id is UNMEASURED,
 *    never assumed to match. Aligned ids are still not offline
 *    proof — that needs a measured offline reload.
 *  - Offline capability is per capability, not one "works
 *    offline" flag: precached navigation, cached-data read,
 *    live-data fetch, and writes each get their own verdict.
 *    Live data offline is UNAVAILABLE (cached copies stay
 *    STALE_CACHED, never LIVE); writes offline stay NOT_SAVED /
 *    NOT_QUEUED because MTI6 has no offline queue.
 *  - Persisted storage (navigator.storage.persisted()) is a
 *    measured boolean or UNMEASURED; not-persisted means the
 *    cache is evictable, so offline readiness can silently
 *    disappear and must not be promised as durable.
 *
 * Pure functions only: no fetch, no registration, no storage
 * access. Execution stays DISABLED.
 */

export interface VersionIds {
  shellBuildId?: string | null;
  serviceWorkerBuildId?: string | null;
  precacheManifestBuildId?: string | null;
}

export function classifyVersionSkew(ids: VersionIds): {
  state: 'ALIGNED_MEASURED' | 'VERSION_SKEW' | 'UNMEASURED' | 'INVALID';
  mayClaimOfflineOrUpdated: boolean;
  label: string;
} {
  const entries: Array<[string, string | null | undefined]> = [
    ['shell', ids.shellBuildId],
    ['serviceWorker', ids.serviceWorkerBuildId],
    ['precacheManifest', ids.precacheManifestBuildId],
  ];
  if (entries.some(([, v]) => v === '')) {
    return {
      state: 'INVALID', mayClaimOfflineOrUpdated: false,
      label: 'INVALID — an empty build id was probed; version state cannot be claimed',
    };
  }
  const missing = entries.filter(([, v]) => v === undefined || v === null).map(([k]) => k);
  if (missing.length) {
    return {
      state: 'UNMEASURED', mayClaimOfflineOrUpdated: false,
      label: `UNMEASURED — build id not probed for ${missing.join(', ')}; unprobed is never assumed to match`,
    };
  }
  const distinct = new Set(entries.map(([, v]) => v as string));
  if (distinct.size > 1) {
    return {
      state: 'VERSION_SKEW', mayClaimOfflineOrUpdated: false,
      label: `VERSION_SKEW — shell=${ids.shellBuildId} serviceWorker=${ids.serviceWorkerBuildId} `
        + `precache=${ids.precacheManifestBuildId}; mixed shell possible, no offline/updated claim until aligned and re-measured`,
    };
  }
  return {
    state: 'ALIGNED_MEASURED', mayClaimOfflineOrUpdated: false,
    label: `ALIGNED_MEASURED — shell, service worker, and precache all measured at ${ids.shellBuildId}; `
      + 'alignment alone is still not offline proof (needs a measured offline reload)',
  };
}

export type OfflineCapability =
  | 'PRECACHED_NAVIGATION' | 'CACHED_DATA_READ' | 'LIVE_DATA_FETCH' | 'WRITE';

export interface OfflineCapabilityFacts {
  online?: boolean | null;
  /** Measured: network disabled, route reloaded from precache. */
  precachedNavigationMeasured?: boolean | null;
  /** A cached copy exists and is what would be served. */
  cachedCopyPresent?: boolean | null;
  /** Measured persistence proof for this write. */
  writePersistenceMeasured?: boolean | null;
}

export function classifyOfflineCapability(
  capability: OfflineCapability,
  f: OfflineCapabilityFacts,
): { state: string; label: string } {
  if (f.online === true) {
    return {
      state: 'ONLINE_NOT_AN_OFFLINE_CLAIM',
      label: 'ONLINE — capability measured online says nothing about offline behaviour',
    };
  }
  if (f.online === undefined || f.online === null) {
    return { state: 'UNMEASURED', label: 'UNMEASURED — connectivity not probed; no offline capability claim' };
  }
  switch (capability) {
    case 'PRECACHED_NAVIGATION':
      return f.precachedNavigationMeasured === true
        ? { state: 'OFFLINE_MEASURED', label: 'OFFLINE_MEASURED — precached navigation measured with network disabled, this route+build only' }
        : { state: 'UNMEASURED', label: 'UNMEASURED — no measured offline navigation; a precache manifest is not proof the route opens offline' };
    case 'CACHED_DATA_READ':
      return f.cachedCopyPresent === true
        ? { state: 'STALE_CACHED', label: 'STALE_CACHED — cached copy readable offline, labelled stale with its age; never LIVE' }
        : { state: 'NO_DATA', label: 'NO_DATA — no cached copy measured; offline read has nothing to serve (not zero, not empty-but-live)' };
    case 'LIVE_DATA_FETCH':
      return { state: 'UNAVAILABLE_OFFLINE', label: 'UNAVAILABLE_OFFLINE — live data cannot be fetched offline; any cached substitute stays STALE_CACHED' };
    case 'WRITE':
      return f.writePersistenceMeasured === true
        ? { state: 'SAVED_MEASURED', label: 'SAVED_MEASURED — persistence measured for this write' }
        : { state: 'NOT_SAVED_NOT_QUEUED', label: 'NOT_SAVED_NOT_QUEUED — no offline queue/background sync exists; the write must not read as saved or will-sync' };
  }
}

export function classifyStorageDurability(f: {
  /** navigator.storage.persisted() result; null/undefined = not probed. */
  persisted?: boolean | null;
}): { state: 'PERSISTED_MEASURED' | 'EVICTABLE' | 'UNMEASURED'; mayPromiseDurableOffline: boolean; label: string } {
  if (f.persisted === true) {
    return {
      state: 'PERSISTED_MEASURED', mayPromiseDurableOffline: false,
      label: 'PERSISTED_MEASURED — storage marked persistent at probe time; still not offline proof without a measured offline reload',
    };
  }
  if (f.persisted === false) {
    return {
      state: 'EVICTABLE', mayPromiseDurableOffline: false,
      label: 'EVICTABLE — storage not persisted; the browser may evict the cache, so offline readiness must not be promised as durable',
    };
  }
  return {
    state: 'UNMEASURED', mayPromiseDurableOffline: false,
    label: 'UNMEASURED — persisted() not probed; durability UNKNOWN, never assumed',
  };
}
