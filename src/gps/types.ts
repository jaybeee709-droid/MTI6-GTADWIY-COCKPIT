/* MTI6 GPS Intelligence — Phase 1 foundation types.
 *
 * Source: workspace/goals/.../files/MTI6-GPS-Intelligence-Intake-2026-12-03.md
 * (reference intake only; Phase 1 approved Dec 3, 2026).
 *
 * Honesty rules, locked for this module:
 * - Position starts UNKNOWN and stays UNKNOWN until the owner
 *   sets a reference position OR taps a one-shot GPS fix
 *   (lane 19, 2026-12-27: getCurrentPosition once, owner tap
 *   only, fed into the in-memory store). Still no
 *   watchPosition, no tracking, no background location.
 * - UNKNOWN is never zero and never a made-up coordinate.
 *   (0, 0) — "Null Island" — is explicitly INVALID, never a
 *   fallback. A record without a location is unlocated, not
 *   placed at a default.
 * - Location on any entity is OPTIONAL. Absent = UNKNOWN, never
 *   fabricated. See `Locatable` and `resolveLocation` in geo.ts.
 */

/** The owner's position: UNKNOWN, or KNOWN from owner input. */
export type GpsPosition =
  | { state: 'UNKNOWN' }
  | {
      state: 'KNOWN';
      lat: number;
      lon: number;
      /** OWNER_SET reference, or DEVICE_ONE_SHOT: one
       * owner-tapped getCurrentPosition fix, in memory only. */
      source: 'OWNER_SET' | 'DEVICE_ONE_SHOT';
      setAt: number;
      /** Device fix accuracy radius in metres, when reported. */
      accuracyM?: number;
    };

export interface GeoCoordinate {
  lat: number;
  lon: number;
}

/**
 * Location-aware optional fields for any MTI6 entity.
 * Both optional; absent (or null) = UNKNOWN, never fabricated.
 * `lon` is the map convention in this codebase (see MapMarker);
 * `lng` is accepted as an alias by resolveLocation, never stored.
 */
export interface Locatable {
  lat?: number | null;
  lon?: number | null;
  lng?: number | null;
}

/**
 * Globe overlay layers (Phase 1). Colours follow the intake:
 * green Opportunities, blue Knowledge, purple Events, yellow
 * Assets, red Alerts. These are overlay toggles only — they do
 * not create records and do not move anything.
 */
export type GlobeLayerId = 'opportunities' | 'knowledge' | 'events' | 'assets' | 'alerts';

export interface GlobeLayerMeta {
  id: GlobeLayerId;
  label: string;
  accent: string;
  blurb: string;
}

export const GLOBE_LAYERS: GlobeLayerMeta[] = [
  {
    id: 'opportunities',
    label: 'Opportunities',
    accent: '#D9A441',
    blurb: 'Opportunity records that carry a real location.',
  },
  {
    id: 'knowledge',
    label: 'Knowledge',
    accent: '#00B7FF',
    blurb: 'Knowledge / encyclopedia nodes that carry a real location.',
  },
  {
    id: 'events',
    label: 'Events',
    accent: '#8B5CFF',
    blurb: 'Event records that carry a real location.',
  },
  {
    id: 'assets',
    label: 'Assets',
    accent: '#EAB308',
    blurb: 'Asset records that carry a real location.',
  },
  {
    id: 'alerts',
    label: 'Alerts',
    accent: '#FFB020',
    blurb: 'Confirmed alerts that carry a real location. Amber/red honesty rules still apply: only a CONFIRMED active alert ever shows red.',
  },
];

/**
 * One located record, ready to pin. A record only becomes a
 * GeoNode when a real source record carries a real, validated
 * coordinate. Nothing in Phase 1 invents one: see located.ts —
 * every existing source checked so far carries zero locations.
 */
export interface LocatedRecord {
  id: string;
  layer: GlobeLayerId;
  title: string;
  detail?: string;
  lat: number;
  lon: number;
  /** Name of the real record source, e.g. 'OPPORTUNITY_SCANNER'. */
  source: string;
}

/** Per-layer overlay summary, computed from real records only. */
export interface GpsLayerSummary {
  layer: GlobeLayerId;
  label: string;
  accent: string;
  enabled: boolean;
  /** Located records on this layer (pins that may render). */
  located: number;
  /** Source records checked for a location on this layer. */
  checked: number;
}
