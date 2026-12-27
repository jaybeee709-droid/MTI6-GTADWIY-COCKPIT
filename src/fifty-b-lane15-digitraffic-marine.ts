/* Fifty lane 15 (Dec 27): Digitraffic Marine depth over lanes5-8-lane8
 * (anonymized aggregate). New here: endpoint plans (locations, vessel
 * metadata, port calls, sea-state), heading/COG sanity, stale-fix
 * labelling, and a bbox query builder. Keyless, CC BY 4.0, attribution
 * carried; Digitraffic-User header required by Fintraffic guidance.
 * Finland/Baltic coverage ONLY — never global shipping. Vessel
 * identifiers (MMSI/name/IMO) are never carried into records here;
 * aggregates and counts only. AISStream is DEAD (2026-12-31) and is
 * not a fallback. NOT_CONNECTED until dated probe. */
import { isRec, num, cap } from './lanes5-8-core';

export const DIGITRAFFIC_MARINE_STATE = 'NOT_CONNECTED' as const;
export const DIGITRAFFIC_MARINE_CAN_EXECUTE = false as const;
export const DIGITRAFFIC_HEADERS = { 'Digitraffic-User': 'MTI6-GTADWIY-COCKPIT' } as const;
export const DIGITRAFFIC_MARINE_ATTRIBUTION = 'Source: Fintraffic, Digitraffic Marine (CC BY 4.0)';

export const MARINE_ENDPOINTS = [
  { id: 'ais-locations', url: 'https://meri.digitraffic.fi/api/ais/v1/locations',
    use: 'Latest AIS positions (aggregate here; identifiers dropped)', refresh: 'near-real-time at source' },
  { id: 'ais-vessels', url: 'https://meri.digitraffic.fi/api/ais/v1/vessels',
    use: 'Vessel metadata catalogue — plan only, identifiers never stored', refresh: 'daily-ish' },
  { id: 'port-calls', url: 'https://meri.digitraffic.fi/api/port-call/v1/port-calls',
    use: 'Finnish port call notices (ETA/ETD as reported by agents)', refresh: 'event-driven' },
  { id: 'sea-state', url: 'https://meri.digitraffic.fi/api/sse/v1/measurements',
    use: 'Sea-state/wave measurements at Finnish stations', refresh: 'minutes' },
] as const;
export type MarineEndpointId = typeof MARINE_ENDPOINTS[number]['id'];
export function marinePlan(id: MarineEndpointId) {
  const e = MARINE_ENDPOINTS.find((x) => x.id === id)!;
  return { url: e.url, method: 'GET' as const, headers: { ...DIGITRAFFIC_HEADERS },
    auth: 'KEYLESS' as const, state: DIGITRAFFIC_MARINE_STATE,
    attribution: DIGITRAFFIC_MARINE_ATTRIBUTION,
    truth: `${e.use}; Finland/Baltic only; NOT_CONNECTED until dated probe` };
}
/** Baltic bbox sanity: refuse queries pretending to be global. */
export function marineBboxProblem(bbox: [number, number, number, number]): string | null {
  const [w, s, e, n] = bbox;
  if (!bbox.every(Number.isFinite) || w >= e || s >= n) return 'invalid bbox';
  if (w < 9 || e > 36 || s < 52 || n > 68) return 'outside Finland/Baltic coverage — no global claim';
  return null;
}
export interface MarineFixQuality {
  total: number; stale: number; freshUnknown: number;
  headingUnknown: number; sogImplausible: number; truth: string;
}
/** Fix quality over AIS GeoJSON features. timestampExternal is epoch
 * ms at source; age judged against caller-supplied now (no clock
 * claim here). Heading 511 = not available (AIS standard) => UNKNOWN.
 * SOG > 60 kn flagged implausible, not silently trusted or dropped. */
export function marineFixQuality(raw: unknown, nowMs: number, staleAfterMs = 30 * 60_000): MarineFixQuality | null {
  if (!isRec(raw) || !Array.isArray(raw.features)) return null;
  let stale = 0, freshUnknown = 0, headingUnknown = 0, sogImplausible = 0;
  const feats = (raw.features as unknown[]).filter(isRec).slice(0, cap(5000, 5000));
  for (const f of feats) {
    const p = isRec(f.properties) ? f.properties : {};
    const ts = num(p.timestampExternal);
    if (ts === null) freshUnknown++;
    else if (nowMs - ts > staleAfterMs) stale++;
    const hdg = num(p.heading);
    if (hdg === null || hdg === 511 || hdg < 0 || hdg > 360) headingUnknown++;
    const sog = num(p.sog);
    if (sog !== null && (sog < 0 || sog > 60)) sogImplausible++;
  }
  return { total: feats.length, stale, freshUnknown, headingUnknown, sogImplausible,
    truth: 'Aggregate quality only; no MMSI/name carried; stale fixes labelled, never shown as current' };
}
/** Port-call summary: counts by port code only, no vessel names. */
export function summarizePortCalls(raw: unknown, limit = 100):
  { total: number; byPort: Record<string, number>; etaUnknown: number } | null {
  const list = isRec(raw) && Array.isArray(raw.portCalls) ? raw.portCalls
    : Array.isArray(raw) ? raw : null;
  if (!list) return null;
  const byPort: Record<string, number> = {}; let etaUnknown = 0;
  const slice = list.filter(isRec).slice(0, cap(limit, 500));
  for (const c of slice) {
    const port = typeof c.portToVisit === 'string' ? c.portToVisit.slice(0, 10) : 'UNKNOWN';
    byPort[port] = (byPort[port] ?? 0) + 1;
    if (!c.eta) etaUnknown++;
  }
  return { total: slice.length, byPort, etaUnknown };
}
