/* Lane 8 — Finland Digitraffic Marine (Fintraffic), keyless, CC BY 4.0.
 * Audit: summary counts already in live-data-tier13 and MQTT hookup in
 * hookups-full — not duplicated. Missing slice: anonymized aggregate
 * breakdown (nav-status / speed buckets / bbox sanity) + fallback chain.
 * Vessel identifiers (MMSI/name) are NEVER carried. Finland/Baltic
 * coverage only — never a global shipping claim. AISStream is DEAD
 * (shuts down 2026-12-31) and is not a fallback. */
import { isRec, str, num, type LaneSource } from './lanes5-8-core';

export const LANE8_SOURCES: LaneSource[] = [
  { id: 'digitraffic-marine', lane: 8, name: 'Digitraffic Marine AIS REST', endpoint: 'https://meri.digitraffic.fi/api/ais/v1/locations', auth: 'none', licence: 'CC BY 4.0, attribution: Fintraffic / Digitraffic', fallback: 'Digitraffic MQTT vessels-v2/+/location (existing hookup) -> NO_DATA elsewhere', status: 'NOT_CONNECTED', probeOwed: 'Dated probe for this aggregate parser (tier13 summary probe does not cover it)' },
];
export const DIGITRAFFIC_ATTRIBUTION = 'Source: Fintraffic, Digitraffic Marine (CC BY 4.0)';
export const DIGITRAFFIC_MQTT = { url: 'wss://meri.digitraffic.fi:443/mqtt', topic: 'vessels-v2/+/location' } as const;

export interface MarineAggregate {
  dataUpdatedTime: string | null; vesselCount: number;
  underway: number | null; mooredOrAnchored: number | null;
  speedUnknown: number; outOfArea: number;
}
/** Aggregate only. navStat 1=anchored, 5=moored (AIS standard codes). */
export function parseMarineAggregate(raw: unknown): MarineAggregate | null {
  if (!isRec(raw) || !Array.isArray(raw.features)) return null;
  let underway = 0, moored = 0, speedUnknown = 0, outOfArea = 0, sawSpeed = false, sawNav = false;
  for (const f of raw.features as unknown[]) {
    if (!isRec(f)) continue;
    const p = isRec(f.properties) ? f.properties : {};
    const sog = num(p.sog);
    if (sog === null) speedUnknown += 1; else { sawSpeed = true; if (sog > 0.5) underway += 1; }
    const nav = num(p.navStat);
    if (nav !== null) { sawNav = true; if (nav === 1 || nav === 5) moored += 1; }
    const coords = isRec(f.geometry) && Array.isArray(f.geometry.coordinates) ? f.geometry.coordinates : null;
    const lon = coords ? num(coords[0]) : null, lat = coords ? num(coords[1]) : null;
    if (lon !== null && lat !== null && (lon < 10 || lon > 35 || lat < 53 || lat > 67)) outOfArea += 1;
  }
  return {
    dataUpdatedTime: str(raw.dataUpdatedTime),
    vesselCount: (raw.features as unknown[]).length,
    underway: sawSpeed ? underway : null,
    mooredOrAnchored: sawNav ? moored : null,
    speedUnknown, outOfArea,
  };
}
