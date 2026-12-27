/* MTI6 GPS Intelligence — Phase 1 in-memory store.
 *
 * IN-MEMORY ONLY. No persistence of any kind: no localStorage,
 * no IndexedDB (which stays v3 — no new store), no cookies, no
 * network. Everything here evaporates when the page closes.
 * That is deliberate: Phase 1 records no live position and
 * tracks no device, so there is nothing worth persisting.
 *
 * - Position starts UNKNOWN and becomes KNOWN only through
 *   setReferencePosition (owner-set reference) or
 *   setDeviceOneShotPosition / requestOneShotGpsPosition
 *   (lane 19: one owner-tapped getCurrentPosition fix fed into
 *   this store; no watchPosition, no tracking, no persistence).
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

/**
 * Device one-shot fix (lane 19): record ONE owner-tapped
 * getCurrentPosition result in memory. Validates like the
 * reference setter; refusal leaves position unchanged.
 */
export function setDeviceOneShotPosition(
  lat: number, lon: number, accuracyM?: number, at?: number,
): string | null {
  if (!isValidCoordinate(lat, lon)) {
    return 'Refused — device fix is not a usable coordinate. Position unchanged.';
  }
  position = {
    state: 'KNOWN', lat, lon, source: 'DEVICE_ONE_SHOT',
    setAt: typeof at === 'number' && Number.isFinite(at) ? at : Date.now(),
    ...(typeof accuracyM === 'number' && Number.isFinite(accuracyM) && accuracyM >= 0
      ? { accuracyM } : {}),
  };
  emit();
  return null;
}

export interface OneShotGeolocation {
  getCurrentPosition: (
    ok: (p: { coords: { latitude: number; longitude: number; accuracy: number };
               timestamp: number }) => void,
    err: (e: { code: number }) => void,
    opts?: { enableHighAccuracy?: boolean; timeout?: number; maximumAge?: number },
  ) => void;
}

/** Ask the device for ONE fix and feed the GPS store. Owner tap
 *  only — callers wire this to a button, never on load. Resolves
 *  an honest state string; denial/timeout leaves UNKNOWN. */
export function requestOneShotGpsPosition(
  geo?: OneShotGeolocation | null,
): Promise<'KNOWN_DEVICE_ONE_SHOT' | 'PERMISSION_DENIED' | 'NO_FIX' | 'NOT_CONNECTED'> {
  const g = geo ?? (typeof navigator !== 'undefined' ? navigator.geolocation : null);
  if (!g) return Promise.resolve('NOT_CONNECTED');
  return new Promise((resolve) => {
    g.getCurrentPosition(
      (p) => {
        const err = setDeviceOneShotPosition(
          p.coords.latitude, p.coords.longitude, p.coords.accuracy, p.timestamp);
        resolve(err ? 'NO_FIX' : 'KNOWN_DEVICE_ONE_SHOT');
      },
      (e) => resolve(e.code === 1 ? 'PERMISSION_DENIED' : 'NO_FIX'),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  });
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
