/**
 * Globe recorded-focus contract (Lane W2-5, owner mandate
 * 2026-12-14 "Massive build in parallel").
 *
 * The Explore selector answers from a RECORDED focus only. Until
 * now web focus was session-derived with no provenance record and
 * mobile had no focus seam at all (hardwired NO_FOCUS_RECORDED).
 * This module is the single home for recording a focus on-device
 * with provenance, ageing it honestly, keeping a bounded recorded
 * history, and feeding the Explore selector from that record.
 *
 * Honesty contract:
 *  - A focus is recorded only from a real owner action or a real
 *    recorded marker (tap, marker pick, search pick, owner-set
 *    place, recorded place). Nothing here invents a place, pin,
 *    route, feed or count.
 *  - Evidence counts are measured-or-null: null means UNMEASURED
 *    and reads NO_DATA in Explore, never a fabricated zero and
 *    never RECORDED.
 *  - A recorded focus ages: FRESH / AGING / STALE / UNKNOWN,
 *    qualitative only, no score. Stale evidence is labelled
 *    stale in every basis line it feeds.
 *  - Coordinates are both-or-neither, range-validated, and
 *    (0, 0) is refused — it is never a real focus.
 *  - Colour law untouched: green verified only, alarm red only
 *    a CONFIRMED + ACTIVE alert. A focus record paints nothing.
 *
 * DATA + PURE FUNCTIONS ONLY: no React/RN/DOM/fetch/telemetry.
 * Persistence (localStorage / mobile store) lives in callers;
 * IndexedDB stays v3.
 */
import {
  exploreSelector,
  type ExploreMode, type TransportRoute,
} from './globe-explore-selector';

export type FocusSourceKind =
  | 'MAP_TAP' | 'MARKER_PICK' | 'SEARCH_PICK' | 'OWNER_SET' | 'RECORDED_PLACE';

export const FOCUS_SOURCE_KINDS: readonly FocusSourceKind[] = [
  'MAP_TAP', 'MARKER_PICK', 'SEARCH_PICK', 'OWNER_SET', 'RECORDED_PLACE',
];

export interface FocusEvidence {
  /** Measured counts near the focus; null = UNMEASURED. */
  nearbyStopCount: number | null;
  nearbyPoiCount: number | null;
  cameraCount: number | null;
  /** ISO time the counts were measured; null = never measured. */
  measuredAt: string | null;
}

export interface GlobeFocusRecord {
  id: string;
  label: string;
  lat: number | null;
  lon: number | null;
  /** Map level at recording time ('UNKNOWN' when unmeasured). */
  level: string;
  zoom: number | null;
  sourceKind: FocusSourceKind;
  /** Provenance of the recording, required, never blank. */
  provenance: string;
  /** ISO timestamp the focus was recorded on-device. */
  recordedAt: string;
  evidence: FocusEvidence;
}

export const EMPTY_FOCUS_EVIDENCE: FocusEvidence = {
  nearbyStopCount: null, nearbyPoiCount: null,
  cameraCount: null, measuredAt: null,
};

function cleanCount(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0
    ? Math.floor(v) : null;
}

export function isValidFocusCoordinate(lat: unknown, lon: unknown): boolean {
  return typeof lat === 'number' && typeof lon === 'number'
    && Number.isFinite(lat) && Number.isFinite(lon)
    && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180
    && !(lat === 0 && lon === 0);
}

/** Validate a candidate focus record; returns violation codes.
 *  An invalid record is refused whole — never repaired into a
 *  plausible-looking place. */
export function globeFocusViolations(input: unknown): string[] {
  const v: string[] = [];
  if (!input || typeof input !== 'object') return ['not-an-object'];
  const r = input as Partial<GlobeFocusRecord>;
  if (!r.id || typeof r.id !== 'string' || !r.id.trim()) v.push('id-required');
  if (!r.label || typeof r.label !== 'string' || !r.label.trim()) v.push('label-required');
  const hasLat = r.lat !== null && r.lat !== undefined;
  const hasLon = r.lon !== null && r.lon !== undefined;
  if (hasLat !== hasLon) v.push('coordinates-both-or-neither');
  if (hasLat && hasLon && !isValidFocusCoordinate(r.lat, r.lon)) {
    v.push('coordinates-invalid-or-null-island');
  }
  if (!r.sourceKind || !FOCUS_SOURCE_KINDS.includes(r.sourceKind)) {
    v.push('source-kind-unknown');
  }
  if (!r.provenance || typeof r.provenance !== 'string' || !r.provenance.trim()) {
    v.push('provenance-required');
  }
  if (!r.recordedAt || Number.isNaN(Date.parse(r.recordedAt))) {
    v.push('recorded-at-required');
  }
  const e = r.evidence;
  if (!e || typeof e !== 'object') {
    v.push('evidence-required');
  } else {
    for (const k of ['nearbyStopCount', 'nearbyPoiCount', 'cameraCount'] as const) {
      const c = e[k];
      if (c !== null && cleanCount(c) === null) v.push(`evidence-${k}-invalid`);
    }
    if (e.measuredAt !== null && Number.isNaN(Date.parse(e.measuredAt ?? ''))) {
      v.push('evidence-measured-at-invalid');
    }
    const anyCount = [e.nearbyStopCount, e.nearbyPoiCount, e.cameraCount]
      .some((c) => c !== null && c !== undefined);
    if (anyCount && !e.measuredAt) v.push('evidence-counts-need-measured-at');
  }
  return v;
}

/** Record a focus from a real owner action / recorded marker.
 *  Returns the record, or null with violations when refused. */
export function recordGlobeFocus(input: {
  id: string;
  label: string;
  lat?: number | null;
  lon?: number | null;
  level?: string;
  zoom?: number | null;
  sourceKind: FocusSourceKind;
  provenance: string;
  recordedAt: string;
  evidence?: Partial<FocusEvidence>;
}): { record: GlobeFocusRecord | null; violations: string[] } {
  const record: GlobeFocusRecord = {
    id: input.id,
    label: (input.label ?? '').trim(),
    lat: input.lat ?? null,
    lon: input.lon ?? null,
    level: input.level?.trim() ? input.level : 'UNKNOWN',
    zoom: typeof input.zoom === 'number' && Number.isFinite(input.zoom)
      ? input.zoom : null,
    sourceKind: input.sourceKind,
    provenance: (input.provenance ?? '').trim(),
    recordedAt: input.recordedAt,
    evidence: {
      nearbyStopCount: cleanCount(input.evidence?.nearbyStopCount),
      nearbyPoiCount: cleanCount(input.evidence?.nearbyPoiCount),
      cameraCount: cleanCount(input.evidence?.cameraCount),
      measuredAt: input.evidence?.measuredAt ?? null,
    },
  };
  const violations = globeFocusViolations(record);
  return { record: violations.length === 0 ? record : null, violations };
}

/* ------------------------------------- recorded-place dataset seam */
/** A place record from a sourced location dataset (e.g. the
 *  BTC Map candidate probed 2026-12-14). Community verification
 *  (a source's own verified_at) is recorded provenance, NEVER
 *  owner verification: only OWNER_VERIFIED records with a
 *  verifiedAt and coordinates provenance may become a recorded
 *  focus / pin. Everything else is refused whole — D6 sphere-
 *  only stands until the owner verifies records. */
export interface RecordedPlaceRecord {
  placeId: string;
  label: string;
  lat: number | null;
  lon: number | null;
  /** Dataset/source the record came from, named. */
  source: string;
  /** Source-side element anchor (e.g. OSM element id), if any. */
  sourceAnchor?: string | null;
  verificationState: 'OWNER_VERIFIED' | 'COMMUNITY_VERIFIED' | 'UNVERIFIED';
  /** Owner verification time; required for OWNER_VERIFIED. */
  verifiedAt?: string | null;
  coordinatesProvenance: string;
}

export function recordedPlaceFocus(
  place: RecordedPlaceRecord,
  recordedAt: string,
): { record: GlobeFocusRecord | null; violations: string[] } {
  const violations: string[] = [];
  if (!place.placeId?.trim()) violations.push('place-id-required');
  if (!place.source?.trim()) violations.push('place-source-required');
  if (!place.coordinatesProvenance?.trim())
    violations.push('coordinates-provenance-required');
  if (place.verificationState !== 'OWNER_VERIFIED')
    violations.push('place-not-owner-verified');
  if (place.verificationState === 'OWNER_VERIFIED' &&
    (!place.verifiedAt || Number.isNaN(Date.parse(place.verifiedAt))))
    violations.push('owner-verified-at-required');
  if (place.verifiedAt && !Number.isNaN(Date.parse(place.verifiedAt)) &&
    Date.parse(place.verifiedAt) > Date.parse(recordedAt))
    violations.push('owner-verified-at-in-future');
  // A place record without coordinates is not a place: refuse
  // rather than mint a coordinate-less RECORDED_PLACE focus.
  if (!isValidFocusCoordinate(place.lat, place.lon))
    violations.push('place-coordinates-required');
  if (violations.length) return { record: null, violations };
  return recordGlobeFocus({
    id: `place-${place.placeId.trim()}`,
    label: place.label,
    lat: place.lat, lon: place.lon,
    sourceKind: 'RECORDED_PLACE',
    provenance:
      `Owner-verified place ${place.placeId.trim()} from ${place.source.trim()}` +
      (place.sourceAnchor?.trim() ? ` (${place.sourceAnchor.trim()})` : '') +
      `, verified ${place.verifiedAt}; coordinates: ${place.coordinatesProvenance.trim()}`,
    recordedAt,
  });
}

/* ------------------------------------------------------ freshness */
export type FocusFreshness = 'FRESH' | 'AGING' | 'STALE' | 'UNKNOWN';

/** Qualitative age of a recorded focus/evidence timestamp.
 *  Future or unparseable timestamps are UNKNOWN, never fresh. */
export function focusFreshness(timestamp: string | null, now: Date): {
  freshness: FocusFreshness; label: string;
} {
  if (!timestamp) {
    return { freshness: 'UNKNOWN', label: 'UNKNOWN — no recorded timestamp' };
  }
  const t = Date.parse(timestamp);
  if (Number.isNaN(t)) {
    return { freshness: 'UNKNOWN', label: 'UNKNOWN — recorded timestamp unparseable' };
  }
  const ageMs = now.getTime() - t;
  if (ageMs < 0) {
    return { freshness: 'UNKNOWN', label: 'UNKNOWN — recorded timestamp is in the future; not trusted as fresh' };
  }
  const hour = 3_600_000;
  if (ageMs < hour) return { freshness: 'FRESH', label: 'Recorded within the last hour' };
  if (ageMs < 24 * hour) return { freshness: 'AGING', label: 'Recorded within the last day — re-measure before trusting counts' };
  return { freshness: 'STALE', label: 'Recorded over a day ago — stale; counts describe then, not now' };
}

/* ------------------------------------------------- Explore wiring */
/** Feed the Explore selector from a recorded focus. Unmeasured
 *  evidence (null) forces its mode to NO_DATA with an UNMEASURED
 *  basis — the selector's numeric input is never fed a fake zero
 *  that could read as a measured absence, and stale evidence is
 *  labelled stale in the basis it supports. No focus record:
 *  every mode NO_FOCUS_RECORDED, exactly as before. */
export function exploreFromRecordedFocus(
  record: GlobeFocusRecord | null,
  now: Date,
): {
  modes: ExploreMode[]; routes: TransportRoute[];
  focusRecorded: boolean;
  focusLine: string;
  freshness: FocusFreshness;
} {
  if (!record || globeFocusViolations(record).length > 0) {
    const base = exploreSelector({
      focusLabel: null, level: 'UNKNOWN', zoom: 0,
      nearbyStopCount: 0, nearbyPoiCount: 0, cameraCount: null,
    });
    return {
      ...base, focusRecorded: false, freshness: 'UNKNOWN',
      focusLine: record
        ? 'Recorded focus refused — invalid record, Explore answers from no focus rather than a repaired place.'
        : 'NO_FOCUS_RECORDED — tap the map, pick a marker, or record a place first.',
    };
  }
  const e = record.evidence;
  const evidenceAge = focusFreshness(e.measuredAt, now);
  const staleNote = evidenceAge.freshness === 'STALE'
    ? ' Evidence is STALE (measured over a day ago) — re-measure before trusting it.'
    : evidenceAge.freshness === 'AGING'
      ? ' Evidence is AGING (measured within the last day).'
      : '';
  const base = exploreSelector({
    focusLabel: record.label,
    level: record.level,
    zoom: record.zoom ?? 0,
    nearbyStopCount: e.nearbyStopCount ?? 0,
    nearbyPoiCount: e.nearbyPoiCount ?? 0,
    cameraCount: e.cameraCount,
  });
  const unmeasured = (
    mode: ExploreMode, what: string,
  ): ExploreMode => ({
    ...mode, state: 'NO_DATA',
    basis: `${what} near ${record.label} are UNMEASURED — no count recorded with this focus, so NO_DATA, never a claimed zero. Measure from Intelligence/Data Sources.`,
  });
  const modes = base.modes.map((m) => {
    if (m.id === 'traffic' && e.nearbyStopCount === null) {
      return unmeasured(m, 'Transit stops');
    }
    if (m.id === 'business' && e.nearbyPoiCount === null) {
      return unmeasured(m, 'Places');
    }
    if ((m.id === 'traffic' || m.id === 'business' || m.id === 'live-cam')
      && staleNote && m.state === 'RECORDED') {
      return { ...m, basis: m.basis + staleNote };
    }
    return m;
  });
  const routes = base.routes.map((r) => r.id === 'transit'
    && e.nearbyStopCount === null
    ? {
        ...r, state: 'NOT_CONNECTED' as const,
        basis: 'Transit stops near this focus are UNMEASURED and routing is NOT_CONNECTED — no route line is drawn.',
      }
    : r);
  const age = focusFreshness(record.recordedAt, now);
  const coords = record.lat !== null && record.lon !== null
    ? ` · ${record.lat.toFixed(5)}, ${record.lon.toFixed(5)}` : ' · no coordinates recorded';
  return {
    modes, routes, focusRecorded: true, freshness: age.freshness,
    focusLine: `Recorded focus: ${record.label}${coords} · ${record.sourceKind} · ${age.label} · provenance: ${record.provenance}`,
  };
}

/* -------------------------------------------------------- history */
export const FOCUS_HISTORY_CAP = 12;

/** Append a recorded focus to bounded on-device history: newest
 *  first, deduped by id, invalid records refused, cap enforced.
 *  History is recorded places only — never suggested places. */
export function appendFocusHistory(
  history: readonly GlobeFocusRecord[],
  record: GlobeFocusRecord,
  cap: number = FOCUS_HISTORY_CAP,
): GlobeFocusRecord[] {
  if (globeFocusViolations(record).length > 0) return [...history];
  const rest = history.filter(
    (h) => h.id !== record.id && globeFocusViolations(h).length === 0,
  );
  return [record, ...rest].slice(0, Math.max(1, cap));
}

export function focusHistorySummary(
  history: readonly GlobeFocusRecord[], now: Date,
): { recordedCount: number; lines: string[]; note: string } {
  const valid = history.filter((h) => globeFocusViolations(h).length === 0);
  return {
    recordedCount: valid.length,
    lines: valid.map((h) => {
      const age = focusFreshness(h.recordedAt, now);
      return `${h.label} · ${h.sourceKind} · ${age.freshness} · ${h.provenance}`;
    }),
    note: valid.length === 0
      ? 'No recorded focus history on this device — NO_DATA, no place suggested.'
      : 'Recorded focus history on this device only; re-picking one re-measures evidence, stale counts are never reused as fresh.',
  };
}

/** Contract integrity for tests + sibling tracks. */
export function globeFocusContractViolations(): string[] {
  const v: string[] = [];
  const now = new Date('2026-12-14T12:00:00Z');
  const noFocus = exploreFromRecordedFocus(null, now);
  if (noFocus.modes.some((m) => m.state !== 'NO_FOCUS_RECORDED')) {
    v.push('no-focus-not-no-focus-recorded');
  }
  const nullIsland = recordGlobeFocus({
    id: 'x', label: 'Null Island', lat: 0, lon: 0,
    sourceKind: 'OWNER_SET', provenance: 'test',
    recordedAt: now.toISOString(),
  });
  if (nullIsland.record !== null) v.push('null-island-accepted');
  const unmeasured = recordGlobeFocus({
    id: 'y', label: 'Recorded Place', lat: 40.85, lon: -73.9,
    sourceKind: 'OWNER_SET', provenance: 'owner recorded',
    recordedAt: now.toISOString(),
  }).record;
  if (!unmeasured) v.push('valid-focus-refused');
  else {
    const ex = exploreFromRecordedFocus(unmeasured, now);
    if (ex.modes.some((m) => m.state === 'RECORDED'
      && (m.id === 'traffic' || m.id === 'business'))) {
      v.push('unmeasured-evidence-read-recorded');
    }
    if (!ex.modes.find((m) => m.id === 'traffic')?.basis.includes('UNMEASURED')) {
      v.push('unmeasured-basis-missing');
    }
  }
  if (focusFreshness('2999-01-01T00:00:00Z', now).freshness !== 'UNKNOWN') {
    v.push('future-timestamp-trusted');
  }
  const community = recordedPlaceFocus({
    placeId: 'btcmap-1', label: 'Community Place', lat: 40.85, lon: -73.9,
    source: 'BTC Map', sourceAnchor: 'node:1',
    verificationState: 'COMMUNITY_VERIFIED', verifiedAt: '2026-01-01',
    coordinatesProvenance: 'as mapped',
  }, now.toISOString());
  if (community.record !== null ||
    !community.violations.includes('place-not-owner-verified'))
    v.push('community-verified-place-accepted');
  const ownerVerified = recordedPlaceFocus({
    placeId: 'owner-1', label: 'Owner Place', lat: 40.85, lon: -73.9,
    source: 'owner dataset', verificationState: 'OWNER_VERIFIED',
    verifiedAt: now.toISOString(), coordinatesProvenance: 'owner recorded',
  }, now.toISOString());
  if (!ownerVerified.record ||
    ownerVerified.record.sourceKind !== 'RECORDED_PLACE')
    v.push('owner-verified-place-refused');
  const coordless = recordedPlaceFocus({
    placeId: 'owner-2', label: 'Coordless Place', lat: null, lon: null,
    source: 'owner dataset', verificationState: 'OWNER_VERIFIED',
    verifiedAt: now.toISOString(), coordinatesProvenance: 'owner recorded',
  }, now.toISOString());
  if (coordless.record !== null ||
    !coordless.violations.includes('place-coordinates-required'))
    v.push('coordless-place-accepted');
  return v;
}

export const GLOBE_FOCUS_LAW =
  'Explore answers from a recorded focus with provenance only; unmeasured evidence reads NO_DATA never zero, stale evidence is labelled stale, no pin/route/feed/place is invented, green verified only, alarm red CONFIRMED + ACTIVE only, UNKNOWN never zero, no score, execution DISABLED.' as const;
