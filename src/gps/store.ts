/* MTI6 GPS Intelligence — Phase 1 in-memory store.
 *
 * IN-MEMORY ONLY. No persistence of any kind: no localStorage,
 * no IndexedDB (which stays v3 — no new store), no cookies, no
 * network. Everything here evaporates when the page closes.
 * That is deliberate: Phase 1 records no live position and
 * tracks no device, so there is nothing worth persisting.
 *
 * - Position starts UNKNOWN and can only become KNOWN through
 *   setReferencePosition, an explicit owner-set reference for a
 *   later opt-in phase. Nothing in Phase 1 calls it, and nothing
 *   in Phase 1 reads the Geolocation API.
 * - Layer toggles are overlay display state, in memory only.
 * - Located records are registered in memory by adapters over
 *   real data (see located.ts). Registration validates every
 *   coordinate; an invalid one is refused, never stored.
 */
import { useSyncExternalStore } from 'react';
import { isValidCoordinate } from './geo';
import { GLOBE_LAYERS, type GlobeLayerId, type GpsPosition, type LocatedRecord } from './types';

let position: GpsPosition = { state: 'UNKNOWN' };

let layers: Record<GlobeLayerId, boolean> = {
  opportunities: true,
  knowledge: true,
  events: true,
  assets: true,
  alerts: true,
};

const registered = new Map<string, LocatedRecord>();

let version = 0;
const listeners = new Set<() => void>();

function emit(): void {
  version += 1;
  listeners.forEach((l) => l());
}

export function subscribeGps(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function getGpsVersion(): number {
  return version;
}

/** React subscription hook for GPS panels: re-renders on any store change. */
export function useGpsSnapshot(): number {
  return useSyncExternalStore(subscribeGps, getGpsVersion);
}

export function getPosition(): GpsPosition {
  return position;
}

/**
 * Owner-set reference position (later opt-in phase). Validates
 * the coordinate and refuses (0, 0) and out-of-range values.
 * NOT called anywhere in Phase 1 — it exists so the opt-in
 * phase has a single, validated entry point, and so STAR
 * distance queries have defined behaviour once a position
 * exists. Returns an error string on refusal, null on success.
 */
export function setReferencePosition(lat: number, lon: number): string | null {
  if (!isValidCoordinate(lat, lon)) {
    return 'Refused — that is not a usable coordinate (out of range, or 0, 0, which is never a real position). Position stays UNKNOWN.';
  }
  position = { state: 'KNOWN', lat, lon, source: 'OWNER_SET', setAt: Date.now() };
  emit();
  return null;
}

export function clearPosition(): void {
  position = { state: 'UNKNOWN' };
  emit();
}

export function isGpsLayerEnabled(id: GlobeLayerId): boolean {
  return layers[id];
}

export function getGpsLayerStates(): Record<GlobeLayerId, boolean> {
  return { ...layers };
}

export function setGpsLayerEnabled(id: GlobeLayerId, enabled: boolean): void {
  if (layers[id] === enabled) return;
  layers = { ...layers, [id]: enabled };
  emit();
}

export function toggleGpsLayer(id: GlobeLayerId): void {
  setGpsLayerEnabled(id, !layers[id]);
}

export function getGpsLayerMeta(id: GlobeLayerId): (typeof GLOBE_LAYERS)[number] {
  return GLOBE_LAYERS.find((l) => l.id === id) ?? GLOBE_LAYERS[0];
}

/**
 * Register located records in memory. Each record is validated;
 * invalid coordinates are refused and reported, never stored.
 * `replace` clears previously registered records first.
 */
export function registerLocatedRecords(
  records: LocatedRecord[],
  opts?: { replace?: boolean },
): { accepted: number; refused: number } {
  if (opts?.replace) registered.clear();
  let accepted = 0;
  let refused = 0;
  for (const r of records) {
    if (!isValidCoordinate(r.lat, r.lon)) {
      refused += 1;
      continue;
    }
    registered.set(r.id, r);
    accepted += 1;
  }
  if (accepted > 0 || (opts?.replace && registered.size === 0)) emit();
  return { accepted, refused };
}

export function getRegisteredRecords(): LocatedRecord[] {
  return [...registered.values()];
}

export function getRegisteredRecordsForLayer(id: GlobeLayerId): LocatedRecord[] {
  return [...registered.values()].filter((r) => r.layer === id);
}
