/* MTI6 GPS Intelligence — Phase 1 pure geo helpers.
 *
 * No I/O, no fetching, no geolocation API. Pure math and parsing
 * only, so the rules can be tested without a device.
 *
 * The (0, 0) rule: a coordinate pair of exactly latitude 0 and
 * longitude 0 is "Null Island" — a common default/error value,
 * never a real MTI6 position. It is rejected everywhere, exactly
 * like an out-of-range coordinate. UNKNOWN is never zero.
 */
import type { GeoCoordinate, Locatable } from './types';

export const EARTH_RADIUS_M = 6371000;
export const METERS_PER_MILE = 1609.344;

/** A coordinate is usable only if it is finite, in range, and not (0, 0). */
export function isValidCoordinate(lat: unknown, lon: unknown): lat is number {
  if (typeof lat !== 'number' || typeof lon !== 'number') return false;
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return false;
  if (lat === 0 && lon === 0) return false;
  return true;
}

/**
 * Resolve the optional location fields of a record to a real
 * coordinate, or null. Absent / null / invalid / (0, 0) all
 * resolve to null — the record is unlocated, never defaulted.
 */
export function resolveLocation(value: Locatable | null | undefined): GeoCoordinate | null {
  if (!value) return null;
  const lon = value.lon ?? value.lng ?? null;
  if (!isValidCoordinate(value.lat, lon)) return null;
  return { lat: value.lat as number, lon: lon as number };
}

/** Great-circle distance in metres between two real coordinates. */
export function haversineMeters(
  aLat: number,
  aLon: number,
  bLat: number,
  bLon: number,
): number {
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLon = ((bLon - aLon) * Math.PI) / 180;
  const la1 = (aLat * Math.PI) / 180;
  const la2 = (bLat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function metersToMiles(meters: number): number {
  return meters / METERS_PER_MILE;
}

/** Human distance: feet under a tenth of a mile, else miles to 1 decimal. */
export function formatDistance(meters: number): string {
  const miles = metersToMiles(meters);
  if (miles < 0.1) return `${Math.round(meters * 3.28084)} ft`;
  return `${miles.toFixed(1)} mi`;
}

export function coordinateLabel(lat: number, lon: number): string {
  return `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
}

/**
 * Parse a radius from STAR-style phrasing: "within 5 miles",
 * "within 3 mi", "within 10 km". Returns miles, or null when no
 * radius is stated. Kilometres are converted, never dropped.
 */
export function parseRadiusMiles(text: string): number | null {
  const m = text.match(
    /within\s+(\d+(?:\.\d+)?)\s*(miles?|mi|kilomet(?:er|re)s?|km)\b/i,
  );
  if (!m) return null;
  const value = Number(m[1]);
  if (!Number.isFinite(value) || value <= 0) return null;
  const unit = m[2].toLowerCase();
  return unit === 'km' || unit.startsWith('kilomet') ? value * 0.621371 : value;
}
