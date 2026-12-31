/* Unified geographic entity model + source/freshness controls
 * (Lane C, 2026-12-30). Pure types/functions: fetches nothing,
 * renders nothing, wires nothing.
 *
 * Why this exists: geography already lives in several honest but
 * incompatible shapes — bundled WorldGeoFeature/City rows with no
 * ids or source (world-data.ts), OneMapPin/ExchangePlace ad-hoc
 * pins (one-map.ts), camera SOURCE rows without per-camera coords
 * (world-camera-registry.ts), BusinessRecord pins
 * (packages/knowledge-data world-engine-map.ts), and crypto
 * CanonicalEntity rows with no geography at all (entity-data.ts).
 * Freshness likewise existed only per surface (globe snapshot age
 * buckets, live-data Observation TTLs, aerospace truth). This is
 * the one shared entity + freshness + pipeline contract those
 * surfaces can normalize INTO; it replaces none of them.
 *
 * Laws carried in, not reinvented:
 *  - DISCOVERED != RECORDED != VERIFIED; freshness is not
 *    verification and FRESH is never labelled LIVE.
 *  - UNKNOWN never zero / never now: a missing or future
 *    timestamp is UNKNOWN freshness with ageMs null.
 *  - STALE / OFFLINE / UNAVAILABLE / SIMULATED surface verbatim;
 *    nothing here invents a recovery, a coordinate, or a value.
 *  - Coordinates are never clamped to 0,0 and never swapped.
 *  - Aggregators (PocketWorld) are supplementary, never the
 *    foundation and never a verifier. Primary sources preferred.
 *  - Execution stays DISABLED; this module has no execution
 *    surface at all (canExecute is the literal false). */

export const WORLD_GEO_CAN_EXECUTE = false as const;
export const WORLD_GEO_DATE = '2026-12-30' as const;

// ------------------------------------------------------------ kinds
export const GEO_ENTITY_KINDS = [
  'region', 'country', 'state', 'city', 'neighborhood', 'place',
  'landmark', 'business', 'exchange', 'camera', 'sensor', 'hazard',
] as const;
export type GeoEntityKind = (typeof GEO_ENTITY_KINDS)[number];

/** Kinds whose identity is a point: a globe pin for these without
 *  recorded coordinates would be invented, so coords are required
 *  for globe eligibility. Area kinds (region/country/state) may
 *  legitimately carry polygon/label geography elsewhere and a
 *  null point here. */
export const GEO_POINT_KINDS: readonly GeoEntityKind[] = [
  'city', 'neighborhood', 'place', 'landmark', 'business',
  'exchange', 'camera', 'sensor', 'hazard',
];

// ------------------------------------------------------------ source
/** Who the record came from, and what that source is allowed to
 *  prove. AGGREGATOR_SUPPLEMENTARY (PocketWorld) may corroborate
 *  or fill a gap; it may never be the sole foundation of an
 *  entity and never verify one. STATIC_BUNDLED proves the
 *  catalogue row exists, nothing about right now. */
export type GeoSourceKind =
  | 'PRIMARY_OFFICIAL' | 'PRIMARY' | 'AGGREGATOR_SUPPLEMENTARY'
  | 'STATIC_BUNDLED' | 'OWNER_RECORDED' | 'UNKNOWN';

export interface GeoSourceRef {
  /** Stable source id, e.g. 'usgs', 'caltrans', 'pocketworld.earth'. */
  sourceId: string;
  provider: string;
  sourceKind: GeoSourceKind;
  attribution?: string;
  /** Licence state as recorded; UNKNOWN stays UNKNOWN. */
  licence?: string;
}

/** Only a primary (or owner-recorded) source can carry a
 *  VERIFIED entity. Aggregator/static/unknown sources cap the
 *  entity at DISCOVERED/RECORDED no matter what a payload claims. */
export function geoSourceCanVerify(source: GeoSourceRef | null | undefined): boolean {
  return !!source && (source.sourceKind === 'PRIMARY_OFFICIAL'
    || source.sourceKind === 'PRIMARY'
    || source.sourceKind === 'OWNER_RECORDED');
}

// ------------------------------------------------------------ entity
export type GeoVerification =
  | 'DISCOVERED' | 'RECORDED' | 'VERIFIED' | 'UNVERIFIED' | 'REJECTED';

export type GeoCoordinatePrecision =
  | 'EXACT' | 'CITY_LEVEL' | 'REGION_LEVEL' | 'UNKNOWN';

export interface GeoCoordinates {
  lat: number;
  lon: number;
  precision: GeoCoordinatePrecision;
}

/** Upstream-reported availability, verbatim. Absent/null means
 *  the source said nothing — that is UNKNOWN, never assumed OK. */
export type GeoUpstreamStatus = 'OK' | 'OFFLINE' | 'UNAVAILABLE' | 'UNKNOWN';

export interface GeoEntity {
  /** Canonical id: `<kind>:<slug>`, e.g. 'country:us',
   *  'state:us-ny', 'city:us-ny-new-york-city',
   *  'camera:caltrans-i5-north'. See makeGeoEntityId. */
  id: string;
  kind: GeoEntityKind;
  name: string;
  /** Parent entity id (city -> state -> country -> region). */
  parentId?: string | null;
  /** ISO-style country code as recorded by the source; absent
   *  stays absent, never derived from the name here. */
  countryCode?: string | null;
  /** Recorded coordinates only; null = not recorded, never 0,0. */
  coords: GeoCoordinates | null;
  source: GeoSourceRef;
  verification: GeoVerification;
  /** When the source observed the thing (ms epoch); null = the
   *  source gave no observation time. */
  observedAtMs: number | null;
  /** When MTI6 fetched/received the record (ms epoch). */
  fetchedAtMs: number | null;
  upstreamStatus?: GeoUpstreamStatus | null;
  /** Aggregator payload flags, verbatim; null = not stated. */
  simulated?: boolean | null;
  staleFlag?: boolean | null;
  /** True only when a primary source independently corroborates
   *  an aggregator-sourced record. Required before an
   *  aggregator-only record may reach the globe as current. */
  corroboratedByPrimarySource?: boolean;
}

const GEO_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function makeGeoEntityId(kind: GeoEntityKind, slug: string): string | null {
  if (!GEO_ENTITY_KINDS.includes(kind)) return null;
  const s = typeof slug === 'string' ? slug.trim().toLowerCase() : '';
  return GEO_SLUG_RE.test(s) ? `${kind}:${s}` : null;
}

export function parseGeoEntityId(id: unknown):
  { kind: GeoEntityKind; slug: string } | null {
  if (typeof id !== 'string') return null;
  const i = id.indexOf(':');
  if (i <= 0) return null;
  const kind = id.slice(0, i) as GeoEntityKind;
  const slug = id.slice(i + 1);
  if (!GEO_ENTITY_KINDS.includes(kind) || !GEO_SLUG_RE.test(slug)) return null;
  return { kind, slug };
}

/** Coordinate state, same law as globe-data-honesty
 *  globeCoordinateState (kept dependency-free here so plain-node
 *  tests import this file directly; labels there stay canonical
 *  for rendering). Swap-suspect is flagged, never swapped. */
export type GeoCoordinateState =
  | 'PLOTTABLE' | 'UNKNOWN' | 'OUT_OF_RANGE' | 'SWAP_SUSPECT';

export function geoCoordinateState(
  coords: GeoCoordinates | null | undefined,
): GeoCoordinateState {
  if (!coords || typeof coords.lat !== 'number' || typeof coords.lon !== 'number'
    || !Number.isFinite(coords.lat) || !Number.isFinite(coords.lon)) return 'UNKNOWN';
  if (Math.abs(coords.lat) > 90 && Math.abs(coords.lat) <= 180
    && Math.abs(coords.lon) <= 90) return 'SWAP_SUSPECT';
  if (Math.abs(coords.lat) > 90 || Math.abs(coords.lon) > 180) return 'OUT_OF_RANGE';
  return 'PLOTTABLE';
}

/** Structural violations of one entity record. Empty = the
 *  record is well-formed (not verified, not fresh — those are
 *  separate derivations below). */
export function geoEntityViolations(e: GeoEntity): string[] {
  const bad: string[] = [];
  if (!e || typeof e !== 'object') return ['entity-not-an-object'];
  const parsed = parseGeoEntityId(e.id);
  if (!parsed) bad.push('id-not-canonical');
  else if (parsed.kind !== e.kind) bad.push('id-kind-mismatch');
  if (!GEO_ENTITY_KINDS.includes(e.kind)) bad.push('kind-unknown');
  if (!e.name?.trim()) bad.push('name-missing');
  if (e.parentId != null && !parseGeoEntityId(e.parentId)) bad.push('parent-id-not-canonical');
  if (e.parentId != null && e.parentId === e.id) bad.push('parent-is-self');
  if (!e.source?.sourceId?.trim() || !e.source?.provider?.trim()) bad.push('source-missing');
  if (e.verification === 'VERIFIED' && !geoSourceCanVerify(e.source)) {
    bad.push('verified-by-non-primary-source');
  }
  if (e.coords !== null && geoCoordinateState(e.coords) !== 'PLOTTABLE') {
    bad.push(`coords-${geoCoordinateState(e.coords).toLowerCase()}`);
  }
  for (const [field, v] of [['observedAtMs', e.observedAtMs], ['fetchedAtMs', e.fetchedAtMs]] as const) {
    if (v !== null && (typeof v !== 'number' || !Number.isFinite(v) || v < 0)) {
      bad.push(`${field}-invalid`);
    }
  }
  return bad;
}

// ------------------------------------------------------------ freshness
export type GeoFreshness =
  | 'FRESH' | 'AGING' | 'STALE' | 'OFFLINE' | 'UNAVAILABLE'
  | 'SIMULATED' | 'UNKNOWN';

export interface GeoFreshnessThreshold {
  /** Age at/under which a record may read FRESH for this kind. */
  freshMs: number;
  /** Age past which a record must read STALE for this kind. */
  staleAfterMs: number;
  /** Why: MTI6 display policy, not a provider promise. */
  basis: string;
}

const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;

/** Per-kind display-policy thresholds. Fast kinds (camera,
 *  sensor, hazard) age in minutes; geography itself changes
 *  slowly, so area/place records age in months — but they still
 *  age: a bundled catalogue row is never eternally FRESH.
 *  A provider's own cadence, where recorded on its leg, governs
 *  fetching; these thresholds govern only the label shown. */
export const GEO_FRESHNESS_THRESHOLDS: Record<GeoEntityKind, GeoFreshnessThreshold> = {
  region:       { freshMs: 180 * DAY, staleAfterMs: 730 * DAY, basis: 'area geography; bundled catalogue ages slowly' },
  country:      { freshMs: 180 * DAY, staleAfterMs: 730 * DAY, basis: 'area geography; bundled catalogue ages slowly' },
  state:        { freshMs: 180 * DAY, staleAfterMs: 730 * DAY, basis: 'area geography; bundled catalogue ages slowly' },
  city:         { freshMs: 90 * DAY,  staleAfterMs: 365 * DAY, basis: 'settlement record; re-verify yearly' },
  neighborhood: { freshMs: 90 * DAY,  staleAfterMs: 365 * DAY, basis: 'settlement record; re-verify yearly' },
  place:        { freshMs: 30 * DAY,  staleAfterMs: 180 * DAY, basis: 'named place; existence/position re-checked seasonally' },
  landmark:     { freshMs: 90 * DAY,  staleAfterMs: 365 * DAY, basis: 'landmark record; re-verify yearly' },
  business:     { freshMs: 30 * DAY,  staleAfterMs: 90 * DAY,  basis: 'businesses move/close; recorded pin ages fast' },
  exchange:     { freshMs: 90 * DAY,  staleAfterMs: 365 * DAY, basis: 'venue HQ/listing place; price freshness is separate' },
  camera:       { freshMs: 10 * MIN,  staleAfterMs: 60 * MIN,  basis: 'camera stills refresh in minutes; token/image ages out' },
  sensor:       { freshMs: 15 * MIN,  staleAfterMs: 2 * HOUR,  basis: 'environmental sensor reading' },
  hazard:       { freshMs: 15 * MIN,  staleAfterMs: 2 * HOUR,  basis: 'quake/storm/fire/flood event record' },
};

export interface GeoFreshnessResult {
  freshness: GeoFreshness;
  /** Age of the timestamp used; null when no usable timestamp —
   *  UNKNOWN is never rendered as 0 or as "now". */
  ageMs: number | null;
  /** Which timestamp the age came from; null when none usable. */
  basis: 'OBSERVED' | 'FETCHED' | null;
  label: string;
}

/** Derive freshness. Precedence, most honest first:
 *  SIMULATED > OFFLINE > UNAVAILABLE > source stale flag >
 *  UNKNOWN (no usable timestamp) > age buckets.
 *  An OFFLINE/UNAVAILABLE report is never overridden by a recent
 *  timestamp, and a simulated record is never FRESH. */
export function deriveGeoFreshness(
  e: Pick<GeoEntity, 'kind' | 'observedAtMs' | 'fetchedAtMs'
    | 'upstreamStatus' | 'simulated' | 'staleFlag'>,
  nowMs: number,
): GeoFreshnessResult {
  if (e.simulated === true) {
    return { freshness: 'SIMULATED', ageMs: null, basis: null,
      label: 'SIMULATED — NOT A LIVE OBSERVATION' };
  }
  if (e.upstreamStatus === 'OFFLINE') {
    return { freshness: 'OFFLINE', ageMs: null, basis: null,
      label: 'OFFLINE AT SOURCE — LAST STATE NOT SHOWN AS CURRENT' };
  }
  if (e.upstreamStatus === 'UNAVAILABLE') {
    return { freshness: 'UNAVAILABLE', ageMs: null, basis: null,
      label: 'UNAVAILABLE AT SOURCE — NO SUBSTITUTE INVENTED' };
  }
  const usable = (v: number | null | undefined): v is number =>
    typeof v === 'number' && Number.isFinite(v) && Number.isFinite(nowMs) && v <= nowMs;
  const basis = usable(e.observedAtMs) ? 'OBSERVED'
    : usable(e.fetchedAtMs) ? 'FETCHED' : null;
  const ts = basis === 'OBSERVED' ? e.observedAtMs
    : basis === 'FETCHED' ? e.fetchedAtMs : null;
  if (e.staleFlag === true) {
    return { freshness: 'STALE', ageMs: ts === null ? null : nowMs - ts, basis,
      label: 'STALE — SOURCE FLAGS THIS RECORD STALE-RETAINED' };
  }
  if (ts === null || basis === null) {
    return { freshness: 'UNKNOWN', ageMs: null, basis: null,
      label: 'FRESHNESS UNKNOWN — NO USABLE TIMESTAMP; TREAT AS STALE' };
  }
  const ageMs = nowMs - ts;
  const t = GEO_FRESHNESS_THRESHOLDS[e.kind];
  if (!t) {
    return { freshness: 'UNKNOWN', ageMs, basis,
      label: 'FRESHNESS UNKNOWN — NO THRESHOLD FOR THIS KIND' };
  }
  const mins = Math.floor(ageMs / MIN);
  if (ageMs <= t.freshMs) {
    return { freshness: 'FRESH', ageMs, basis,
      label: `FRESH FOR A ${e.kind.toUpperCase()} (${mins} MIN OLD, ${basis.toLowerCase()}) — FRESH IS NOT LIVE` };
  }
  if (ageMs <= t.staleAfterMs) {
    return { freshness: 'AGING', ageMs, basis,
      label: `AGING ${e.kind.toUpperCase()} RECORD (${mins} MIN OLD) — RE-QUERY TO REFRESH` };
  }
  return { freshness: 'STALE', ageMs, basis,
    label: `STALE ${e.kind.toUpperCase()} RECORD (${mins} MIN OLD) — NOT CURRENT` };
}

// ------------------------------------------------------------ pipeline
/** The one controls pipeline every geo record travels:
 *  Source -> Verification -> Timestamp -> Normalization ->
 *  WorldEngine -> Globe. A later stage may PASS only when every
 *  earlier stage passed; the validator enforces that against the
 *  entity itself, not against the stage claims alone. */
export const GEO_PIPELINE_STAGES = [
  'SOURCE', 'VERIFICATION', 'TIMESTAMP', 'NORMALIZATION',
  'WORLD_ENGINE', 'GLOBE',
] as const;
export type GeoPipelineStage = (typeof GEO_PIPELINE_STAGES)[number];

export type GeoStageState = 'PASS' | 'FAIL' | 'SKIPPED' | 'UNKNOWN';

export interface GeoStageRecord {
  stage: GeoPipelineStage;
  state: GeoStageState;
  atMs?: number | null;
  note?: string;
}

export type GeoPresentation =
  /** All stages pass, plottable, FRESH/AGING: may show as current. */
  | 'GLOBE_CURRENT'
  /** All stages pass but record is STALE: may show, labelled STALE. */
  | 'GLOBE_STALE_LABELLED'
  /** Real record, not globe-current (unverified, aggregator-only,
   *  OFFLINE/UNAVAILABLE/SIMULATED/UNKNOWN freshness, no coords):
   *  catalogue/faded only, inert as a current pin. */
  | 'CATALOG_ONLY'
  /** Malformed or REJECTED: never shown as a place at all. */
  | 'REFUSED';

export interface GeoPipelineResult {
  presentation: GeoPresentation;
  globeEligible: boolean;
  freshness: GeoFreshnessResult;
  /** Last stage that legitimately passed, in pipeline order. */
  furthestStage: GeoPipelineStage | null;
  violations: string[];
}

export function validateGeoPipeline(
  e: GeoEntity,
  stages: GeoStageRecord[],
  nowMs: number,
): GeoPipelineResult {
  const violations: string[] = [...geoEntityViolations(e)];
  const freshness = deriveGeoFreshness(e, nowMs);
  const byStage = new Map<GeoPipelineStage, GeoStageRecord>();
  let lastIndex = -1;
  let lastAtMs: number | null = null;
  for (const s of stages ?? []) {
    const idx = GEO_PIPELINE_STAGES.indexOf(s.stage);
    if (idx === -1) { violations.push(`stage-unknown:${String(s.stage)}`); continue; }
    if (byStage.has(s.stage)) violations.push(`stage-duplicate:${s.stage}`);
    if (idx < lastIndex) violations.push(`stage-out-of-order:${s.stage}`);
    lastIndex = Math.max(lastIndex, idx);
    byStage.set(s.stage, s);
    if (s.atMs != null) {
      if (!Number.isFinite(s.atMs) || s.atMs > nowMs) violations.push(`stage-time-invalid:${s.stage}`);
      else if (lastAtMs !== null && s.atMs < lastAtMs) violations.push(`stage-time-backwards:${s.stage}`);
      else lastAtMs = s.atMs;
    }
  }
  for (const stage of GEO_PIPELINE_STAGES) {
    if (!byStage.has(stage)) violations.push(`stage-missing:${stage}`);
  }
  const passed = (stage: GeoPipelineStage) => byStage.get(stage)?.state === 'PASS';

  // Stage claims checked against the entity, not taken on faith.
  if (passed('SOURCE') && (!e.source?.sourceId?.trim()
    || !e.source?.provider?.trim() || e.source.sourceKind === 'UNKNOWN')) {
    violations.push('source-pass-without-known-source');
  }
  if (passed('VERIFICATION') && e.verification !== 'VERIFIED'
    && e.verification !== 'RECORDED') {
    violations.push(`verification-pass-while-${e.verification.toLowerCase()}`);
  }
  if (passed('TIMESTAMP') && freshness.basis === null
    && freshness.freshness !== 'OFFLINE' && freshness.freshness !== 'UNAVAILABLE'
    && freshness.freshness !== 'SIMULATED') {
    violations.push('timestamp-pass-without-usable-timestamp');
  }
  if (passed('NORMALIZATION') && violations.some((v) =>
    v.startsWith('id-') || v.startsWith('coords-') || v === 'kind-unknown')) {
    violations.push('normalization-pass-while-malformed');
  }
  // No stage may pass over a failed/skipped/missing predecessor.
  let furthestStage: GeoPipelineStage | null = null;
  let chainIntact = true;
  for (const stage of GEO_PIPELINE_STAGES) {
    if (passed(stage)) {
      if (!chainIntact) violations.push(`stage-pass-over-gap:${stage}`);
      else furthestStage = stage;
    } else {
      chainIntact = false;
    }
  }

  const malformed = violations.some((v) =>
    v.startsWith('id-') || v.startsWith('coords-') || v === 'kind-unknown'
    || v === 'name-missing' || v === 'source-missing'
    || v === 'verified-by-non-primary-source');
  const aggregatorOnly = e.source?.sourceKind === 'AGGREGATOR_SUPPLEMENTARY'
    && e.corroboratedByPrimarySource !== true;
  const plottable = geoCoordinateState(e.coords) === 'PLOTTABLE';
  const pointNeedsCoords = GEO_POINT_KINDS.includes(e.kind) && !plottable;
  const allPass = GEO_PIPELINE_STAGES.every(passed)
    && !violations.some((v) => v.startsWith('stage-')
      || v.includes('-pass-') || v.includes('-pass-without'));

  let presentation: GeoPresentation;
  if (malformed || e.verification === 'REJECTED') presentation = 'REFUSED';
  else if (!allPass || aggregatorOnly || pointNeedsCoords || !plottable
    || freshness.freshness === 'OFFLINE' || freshness.freshness === 'UNAVAILABLE'
    || freshness.freshness === 'SIMULATED' || freshness.freshness === 'UNKNOWN') {
    presentation = 'CATALOG_ONLY';
  } else if (freshness.freshness === 'STALE') presentation = 'GLOBE_STALE_LABELLED';
  else presentation = 'GLOBE_CURRENT';

  return {
    presentation,
    globeEligible: presentation === 'GLOBE_CURRENT'
      || presentation === 'GLOBE_STALE_LABELLED',
    freshness, furthestStage, violations,
  };
}

// ------------------------------------------------------------ PocketWorld
/** PocketWorld policy constants. The leg itself already exists
 *  (research30-legs.ts pocketworld.earth, CONFIGURED_UNTESTED,
 *  simulated/stale surfaced verbatim; Windy webcam leg catalog-
 *  faded, not wired) — this records only the standing policy so
 *  no consumer re-derives it weaker: supplementary, never the
 *  foundation, never a verifier, primary sources preferred. */
export const POCKETWORLD_POLICY = {
  action: 'pocketworld.earth',
  role: 'SUPPLEMENTARY_NOT_FOUNDATION',
  sourceKind: 'AGGREGATOR_SUPPLEMENTARY',
  canBeSoleSource: false,
  canVerifyEntity: false,
  primarySourcePreferred: true,
  simulatedNeverLive: true,
  staleSurfacedVerbatim: true,
  freshnessFallback: 'UNKNOWN_FRESHNESS',
  windyWebcamLeg: 'NOT_WIRED_CATALOG_ONLY',
  attribution: 'PocketWorld (pocketworld.org); attribute underlying NASA/NOAA/USGS/Open-Meteo etc. per their terms',
  commercialTerms: 'UNSTATED_VERIFY_BEFORE_COMMERCIAL_DISPLAY',
} as const;

/** True when this record is aggregator-sourced and therefore
 *  capped: supplementary until a primary source corroborates. */
export function geoIsSupplementaryOnly(e: GeoEntity): boolean {
  return e.source?.sourceKind === 'AGGREGATOR_SUPPLEMENTARY'
    && e.corroboratedByPrimarySource !== true;
}

// ------------------------------------------------------------ self-check
/** Honesty invariants, as data. Empty = holds. */
export function worldGeoHonestyViolations(): string[] {
  const bad: string[] = [];
  if (WORLD_GEO_CAN_EXECUTE !== false) bad.push('execution-not-disabled');
  for (const kind of GEO_ENTITY_KINDS) {
    const t = GEO_FRESHNESS_THRESHOLDS[kind];
    if (!t || !(t.freshMs > 0) || !(t.staleAfterMs > t.freshMs)) {
      bad.push(`threshold-invalid:${kind}`);
    }
    if (!makeGeoEntityId(kind, 'x-1')) bad.push(`id-unmakeable:${kind}`);
  }
  if (POCKETWORLD_POLICY.canBeSoleSource) bad.push('pocketworld-sole-source');
  if (POCKETWORLD_POLICY.canVerifyEntity) bad.push('pocketworld-verifier');
  if (geoSourceCanVerify({ sourceId: 'pocketworld.earth', provider: 'PocketWorld', sourceKind: 'AGGREGATOR_SUPPLEMENTARY' })) {
    bad.push('aggregator-can-verify');
  }
  const now = 1_800_000_000_000;
  const base: GeoEntity = {
    id: 'camera:test-1', kind: 'camera', name: 'Test camera',
    coords: { lat: 40, lon: -74, precision: 'EXACT' },
    source: { sourceId: 'test-dot', provider: 'Test DOT', sourceKind: 'PRIMARY_OFFICIAL' },
    verification: 'VERIFIED', observedAtMs: now, fetchedAtMs: now,
    upstreamStatus: 'OK', simulated: false, staleFlag: false,
  };
  if (deriveGeoFreshness({ ...base, simulated: true }, now).freshness !== 'SIMULATED') bad.push('simulated-not-simulated');
  if (deriveGeoFreshness({ ...base, upstreamStatus: 'OFFLINE' }, now).freshness !== 'OFFLINE') bad.push('offline-overridden');
  if (deriveGeoFreshness({ ...base, observedAtMs: null, fetchedAtMs: null }, now).ageMs !== null) bad.push('unknown-age-not-null');
  if (/\bLIVE\b/.test(deriveGeoFreshness(base, now).label.replace('NOT LIVE', ''))) bad.push('fresh-claims-live');
  const stages: GeoStageRecord[] = GEO_PIPELINE_STAGES.map((stage) => ({ stage, state: 'PASS', atMs: now }));
  if (validateGeoPipeline(base, stages, now).presentation !== 'GLOBE_CURRENT') bad.push('clean-record-not-globe-current');
  const agg = { ...base, source: { sourceId: 'pocketworld.earth', provider: 'PocketWorld', sourceKind: 'AGGREGATOR_SUPPLEMENTARY' as const }, verification: 'RECORDED' as const };
  if (validateGeoPipeline(agg, stages, now).presentation !== 'CATALOG_ONLY') bad.push('aggregator-only-not-catalog');
  return bad;
}
