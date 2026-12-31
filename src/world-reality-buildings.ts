/* World reality: buildings / modes / streaming / Angel oversight
 * (Lane B, Dec 30 2026, base c4fbd33).
 *
 * REPO-FIRST — cited, reused, NOT rebuilt or re-decided:
 *  - src/interiors-realism-pipeline.ts is the single interior-truth
 *    authority: InteriorState REAL_PUBLIC / BOT_BUILT / NO_DATA,
 *    INTERIOR_STATE_LABEL, decideInterior(), footprint generation,
 *    photo licence law, realism tiers. The VERIFIED / RECONSTRUCTED
 *    / FICTIONAL classes below are ALIASES mapped onto those three
 *    states — no parallel claim system is created here.
 *  - src/angel-qa-streaming.ts owns area streaming (zones, LOD
 *    tiers, cache budget, pop-in guard), the 7 Angel QA beats
 *    (ANGEL_QA_BEATS, derived from the approved registry), QA check
 *    kinds and verification-record honesty. This module adds only
 *    the predictive / speed-aware / interior-on-demand layer on
 *    top, plus security duties and a PRE-RENDER phase before the
 *    existing monitor-style QA. Angel security alert lifecycle
 *    (DETECTED -> ... -> POST_INCIDENT_REVIEW, evidence-gated)
 *    stays single-homed in src/angel-security.ts; assignments here
 *    feed it, they do not restate or replace it.
 *  - src/vertical-world-layers.ts owns the vertical stack
 *    (SKY / GROUND / UNDERGROUND / UNDERWATER, VERTICAL_BANDS) and
 *    its public-only sensitivity law. Buildings sit on its GROUND
 *    band; connections below name the band, never a second stack.
 *
 * HONESTY, plain: a building field with no source is NO_DATA —
 * never 0, never "", never a plausible invention. A simulated or
 * fictional entity is tagged SIMULATED/FICTIONAL in every mode and
 * is never presented as real; DRONE is a viewpoint, not a truth
 * upgrade. Private residences and restricted places never get an
 * invented interior presented as fact. Angel activation stays
 * RQ5-gated: every assignment is NOT_CONNECTED until the owner
 * rules. Pure data + helpers: no network, no storage, no keys,
 * CAN_EXECUTE=false. */
import {
  INTERIOR_STATE_LABEL, decideInterior,
  type Footprint, type InteriorState,
} from './interiors-realism-pipeline.ts';
import {
  ANGEL_QA_BEATS, QA_CHECK_KINDS, STREAM_LOD_TIERS,
  type QaCheckKind,
} from './angel-qa-streaming.ts';
import {
  VERTICAL_BANDS, type VerticalBandId,
} from './vertical-world-layers.ts';
import type { PlaceType } from './drone-floorplans.ts';

export const WORLD_REALITY_CAN_EXECUTE = false as const;
export const WORLD_REALITY_TRUTH = {
  /** Plan + contract model; no renderer consumes it yet. */
  rendererWiring: 'NOT_CONNECTED',
  /** Angels hold no actor kind until the owner rules RQ5. */
  angelActivation: 'NOT_CONNECTED_RQ5_GATED',
  grantsToolsOrPermissions: false,
  /** Interior classes alias the existing pipeline states. */
  parallelInteriorClaim: false,
  simulatedPresentedAsReal: false,
  canExecute: false,
} as const;

/* ============ 5 subsystems + 3 engines (naming) ============ */

export interface SubsystemDef {
  id: string; name: string; owns: string;
  inputs: string[]; outputs: string[];
  status: 'NOT_CONNECTED';
  cites: string;
}
export const WORLD_REALITY_SUBSYSTEMS: SubsystemDef[] = [
  { id: 'building-entity-registry', name: 'Building Entity Registry', owns: 'The 12-field building entity, per-field NO_DATA honesty, selectable contract and connections list.', inputs: ['public building records (OSM/Overture-shaped)', 'owner-provided records'], outputs: ['BuildingEntity', 'SelectableEntity', 'EntityConnection[]'], status: 'NOT_CONNECTED', cites: 'vertical-world-layers.ts GROUND band (ground-buildings layer)' },
  { id: 'interior-truth-pipeline', name: 'Interior Truth Pipeline', owns: 'VERIFIED/RECONSTRUCTED/FICTIONAL class aliases and the private/restricted refusal.', inputs: ['interior class request', 'sensitivity', 'footprint / verified source evidence'], outputs: ['InteriorClassDecision (pipeline state + label)'], status: 'NOT_CONNECTED', cites: 'interiors-realism-pipeline.ts decideInterior / InteriorState' },
  { id: 'mode-separation-truth-tagging', name: 'Mode Separation & Truth Tagging', owns: 'LIVE_EARTH / FREE_ROAM / STORY / DRONE separation and per-entity truth tags; simulated never presented real.', inputs: ['world mode', 'entity truth tag', 'presentation claim'], outputs: ['PresentationVerdict'], status: 'NOT_CONNECTED', cites: 'vertical-world-layers.ts swim contexts FREE_ROAM/STORY; world-engine-modes.ts (existing modes)' },
  { id: 'predictive-area-streaming', name: 'Predictive Area Streaming', owns: 'Predictive heading, speed-aware radius, interior-on-demand, delivery quality tiers, distance table.', inputs: ['position/velocity samples', 'speed', 'selection/entrance proximity'], outputs: ['HeadingPrediction', 'StreamingRadius', 'InteriorLoadDecision', 'QualityTier'], status: 'NOT_CONNECTED', cites: 'angel-qa-streaming.ts zones/LOD tiers/cache/pop-in guard' },
  { id: 'angel-security-qa-oversight', name: 'Angel Security & QA Oversight', owns: 'Per-Angel security + QA assignments, PRE-RENDER validation then monitor, never-invent evidence law.', inputs: ['entity/interior/mode/streaming plans', 'dated evidence records'], outputs: ['AngelAssignment[]', 'PreRenderVerdict'], status: 'NOT_CONNECTED', cites: 'angel-qa-streaming.ts ANGEL_QA_BEATS/QA_CHECK_KINDS; angel-security.ts alert lifecycle' },
];

export interface EngineDef {
  id: string; name: string; subsystemId: string;
  decides: string; neverDoes: string; status: 'NOT_CONNECTED';
}
export const WORLD_REALITY_ENGINES: EngineDef[] = [
  { id: 'reality-classification-engine', name: 'Reality Classification Engine', subsystemId: 'interior-truth-pipeline', decides: 'Interior class -> existing pipeline state, entity truth tag, presentation verdict per mode.', neverDoes: 'Invent a field, interior, source or coordinate; upgrade simulated to real.', status: 'NOT_CONNECTED' },
  { id: 'predictive-streaming-engine', name: 'Predictive Streaming Engine', subsystemId: 'predictive-area-streaming', decides: 'Heading prediction, speed-aware radius, interior load/evict timing, delivery quality by distance.', neverDoes: 'Preload every interior; exceed the angel-qa-streaming cache budget; reveal uncovered detail (pop-in).', status: 'NOT_CONNECTED' },
  { id: 'pre-render-validation-engine', name: 'Pre-Render Validation Engine', subsystemId: 'angel-security-qa-oversight', decides: 'PRE-RENDER allow/block per entity before anything renders; monitor assignments only after a pass.', neverDoes: 'Activate an Angel (RQ5), grant a tool/permission, or record a pass without dated evidence.', status: 'NOT_CONNECTED' },
];

/* ============ 1. Building entity: 12 fields, NO_DATA honest ============ */

/** One field of a building. KNOWN requires a value AND its source;
 *  NO_DATA carries value:null — UNKNOWN is never 0 or "". */
export interface BuildingField<T> {
  value: T | null;
  state: 'KNOWN' | 'NO_DATA';
  /** Where the value came from; null iff NO_DATA. */
  source: string | null;
  /** ISO date the value was observed/recorded; null iff NO_DATA. */
  observedAt: string | null;
}
export const knownField = <T>(value: T, source: string, observedAt: string): BuildingField<T> =>
  ({ value, state: 'KNOWN', source, observedAt });
export const noDataField = <T>(): BuildingField<T> =>
  ({ value: null, state: 'NO_DATA', source: null, observedAt: null });

export type BuildingCategory =
  | 'residence' | 'business' | 'civic' | 'venue' | 'industrial'
  | 'transport' | 'education' | 'health' | 'restricted' | 'unknown';

/** Exactly 12 fields. Adding a 13th is a spec change, not a tweak:
 *  BUILDING_FIELD_NAMES is the contract and tests count it. */
export interface BuildingEntity {
  id: BuildingField<string>;
  name: BuildingField<string>;
  category: BuildingField<BuildingCategory>;
  address: BuildingField<string>;
  coordinates: BuildingField<{ lat: number; lon: number }>;
  footprint: BuildingField<Footprint>;
  levels: BuildingField<number>;
  heightM: BuildingField<number>;
  yearBuilt: BuildingField<number>;
  operator: BuildingField<string>;
  openingHours: BuildingField<string>;
  accessibility: BuildingField<string>;
}
export const BUILDING_FIELD_NAMES = [
  'id', 'name', 'category', 'address', 'coordinates', 'footprint',
  'levels', 'heightM', 'yearBuilt', 'operator', 'openingHours',
  'accessibility',
] as const satisfies readonly (keyof BuildingEntity)[];

/** A building we know nothing about except that it was referenced:
 *  id KNOWN (the reference itself), the other 11 fields NO_DATA. */
export function emptyBuilding(id: string, referencedAt: string): BuildingEntity {
  return {
    id: knownField(id, 'entity-reference', referencedAt),
    name: noDataField(), category: noDataField(), address: noDataField(),
    coordinates: noDataField(), footprint: noDataField(),
    levels: noDataField(), heightM: noDataField(), yearBuilt: noDataField(),
    operator: noDataField(), openingHours: noDataField(),
    accessibility: noDataField(),
  };
}

export interface BuildingCompleteness {
  total: 12; known: number; noData: number;
  knownFields: string[]; noDataFields: string[];
}
export function buildingCompleteness(b: BuildingEntity): BuildingCompleteness {
  const knownFields = BUILDING_FIELD_NAMES.filter((f) => b[f].state === 'KNOWN');
  const noDataFields = BUILDING_FIELD_NAMES.filter((f) => b[f].state === 'NO_DATA');
  return {
    total: 12, known: knownFields.length, noData: noDataFields.length,
    knownFields: [...knownFields], noDataFields: [...noDataFields],
  };
}

/** Field honesty: KNOWN <=> value+source+date present; NO_DATA <=>
 *  all three null. A KNOWN 0/"" is an invention wearing a label. */
export function buildingFieldProblems(b: BuildingEntity): string[] {
  const problems: string[] = [];
  for (const f of BUILDING_FIELD_NAMES) {
    const field = b[f] as BuildingField<unknown>;
    if (field.state === 'KNOWN') {
      if (field.value === null || field.value === undefined) problems.push(`${f}:known-without-value`);
      if (field.value === '' || field.value === 0) problems.push(`${f}:known-empty-or-zero`);
      if (!field.source?.trim()) problems.push(`${f}:known-without-source`);
      if (!field.observedAt || !/^\d{4}-\d{2}-\d{2}/.test(field.observedAt)) {
        problems.push(`${f}:known-without-date`);
      }
    } else if (field.value !== null || field.source !== null || field.observedAt !== null) {
      problems.push(`${f}:no-data-carrying-value`);
    }
  }
  const c = b.coordinates;
  if (c.state === 'KNOWN' && c.value
      && (Math.abs(c.value.lat) > 90 || Math.abs(c.value.lon) > 180)) {
    problems.push('coordinates:out-of-range');
  }
  return problems;
}

/** Display line for one field: NO_DATA is said out loud, never
 *  rendered as a blank the eye reads as "none / zero". */
export function buildingFieldLabel(b: BuildingEntity, f: keyof BuildingEntity): string {
  const field = b[f] as BuildingField<unknown>;
  if (field.state === 'NO_DATA') return `${f}: NO_DATA (not recorded — not zero, not none)`;
  const v = typeof field.value === 'object'
    ? JSON.stringify(field.value) : String(field.value);
  return `${f}: ${v} (${field.source}, ${field.observedAt?.slice(0, 10)})`;
}

/* ============ 2. Interior classes -> existing pipeline states ============ */

export type InteriorClass = 'VERIFIED' | 'RECONSTRUCTED' | 'FICTIONAL';
export const INTERIOR_CLASSES: InteriorClass[] = ['VERIFIED', 'RECONSTRUCTED', 'FICTIONAL'];

/** The mapping. VERIFIED is the only class that may reach
 *  REAL_PUBLIC; RECONSTRUCTED and FICTIONAL are BOT_BUILT
 *  simulations; refused or evidence-free requests fall to NO_DATA.
 *  These are aliases over interiors-realism-pipeline states — the
 *  label shown on screen is always the pipeline label. */
export const INTERIOR_CLASS_PIPELINE: Record<InteriorClass, InteriorState> = {
  VERIFIED: 'REAL_PUBLIC',
  RECONSTRUCTED: 'BOT_BUILT',
  FICTIONAL: 'BOT_BUILT',
};

export type PlaceSensitivity = 'PUBLIC' | 'PRIVATE_RESIDENCE' | 'RESTRICTED';

export interface InteriorClassDecision {
  requestedClass: InteriorClass;
  /** Class after honesty rules (a downgrade is named, not hidden). */
  effectiveClass: InteriorClass | 'NONE';
  pipelineState: InteriorState;
  /** The existing pipeline label, verbatim — no parallel wording. */
  label: string;
  showAsReal: boolean;
  refused: boolean;
  reason: string;
}

const refuse = (
  requestedClass: InteriorClass, reason: string,
): InteriorClassDecision => ({
  requestedClass, effectiveClass: 'NONE', pipelineState: 'NO_DATA',
  label: INTERIOR_STATE_LABEL.NO_DATA, showAsReal: false,
  refused: true, reason,
});

/** Classify one interior request. Order: sensitivity refusal
 *  first (private/restricted invented-as-fact is refused whatever
 *  class was asked for), then evidence, then the alias mapping.
 *  The one private exception mirrors the pipeline: a plan the
 *  owner himself provided, labelled owner-provided, never fetched. */
export function classifyInterior(input: {
  requestedClass: InteriorClass;
  sensitivity: PlaceSensitivity;
  /** Verified public plan/photo evidence on record (place+date). */
  hasVerifiedSource?: boolean;
  /** Real footprint on record to reconstruct from. */
  hasFootprint?: boolean;
  /** The place itself is fictional (STORY / fictional FREE_ROAM
   *  world), not a real building wearing a fictional inside. */
  fictionalPlace?: boolean;
  /** Owner provided his own plan for his own private place. */
  ownerProvided?: boolean;
}): InteriorClassDecision {
  const { requestedClass, sensitivity } = input;
  if (sensitivity === 'RESTRICTED' && !input.fictionalPlace) {
    return refuse(requestedClass,
      'Restricted place: interior is never reconstructed, fictionalised or shown as fact. NO_DATA.');
  }
  if (sensitivity === 'PRIVATE_RESIDENCE' && !input.fictionalPlace) {
    if (requestedClass === 'VERIFIED' && input.ownerProvided && input.hasVerifiedSource) {
      return {
        requestedClass, effectiveClass: 'VERIFIED',
        pipelineState: 'REAL_PUBLIC', showAsReal: true, refused: false,
        label: 'OWNER-PROVIDED interior — the owner gave this plan himself. Not fetched.',
        reason: 'Private residence, owner-provided plan only; nothing fetched or inferred.',
      };
    }
    if (requestedClass === 'VERIFIED') {
      return refuse(requestedClass,
        'Private residence: no real interior is fetched, embedded or inferred. NO_DATA.');
    }
    /* RECONSTRUCTED/FICTIONAL for a real private home: a generic
     * labelled simulation is the pipeline's BOT_BUILT path (public
     * footprint only); presenting it as this home's inside is the
     * refused invention, so the label + reason say generic. */
    if (!input.hasFootprint) {
      return refuse(requestedClass,
        'Private residence without a public footprint: NO_DATA, nothing invented.');
    }
    return {
      requestedClass, effectiveClass: requestedClass,
      pipelineState: 'BOT_BUILT', showAsReal: false, refused: false,
      label: INTERIOR_STATE_LABEL.BOT_BUILT,
      reason: 'Private home: generic BOT_BUILT simulation from the public footprint only — NOT this home\'s real inside.',
    };
  }
  if (requestedClass === 'VERIFIED') {
    if (!input.hasVerifiedSource) {
      return refuse(requestedClass,
        'VERIFIED claimed without verified public source evidence (place + date): refused, NO_DATA. Downgrade to RECONSTRUCTED/FICTIONAL explicitly if a simulation is wanted.');
    }
    return {
      requestedClass, effectiveClass: 'VERIFIED',
      pipelineState: 'REAL_PUBLIC', showAsReal: true, refused: false,
      label: INTERIOR_STATE_LABEL.REAL_PUBLIC,
      reason: 'Verified public interior source on record; credited + dated on screen.',
    };
  }
  if (requestedClass === 'RECONSTRUCTED') {
    if (!input.hasFootprint && !input.hasVerifiedSource) {
      return refuse(requestedClass,
        'RECONSTRUCTED needs a real footprint (or partial verified evidence) to reconstruct from; without one it would be invention. NO_DATA.');
    }
    return {
      requestedClass, effectiveClass: 'RECONSTRUCTED',
      pipelineState: 'BOT_BUILT', showAsReal: false, refused: false,
      label: INTERIOR_STATE_LABEL.BOT_BUILT,
      reason: 'Reconstructed by the bots from the real footprint/evidence — simulated layout, not the verified inside.',
    };
  }
  /* FICTIONAL */
  return {
    requestedClass, effectiveClass: 'FICTIONAL',
    pipelineState: 'BOT_BUILT', showAsReal: false, refused: false,
    label: INTERIOR_STATE_LABEL.BOT_BUILT,
    reason: input.fictionalPlace
      ? 'Fictional place: fictional interior, labelled FICTIONAL/BOT_BUILT in every mode.'
      : 'Fictional interior attached to a real public place: labelled FICTIONAL/BOT_BUILT, never presented as its real inside.',
  };
}

/** Delegate the footprint decision to the pipeline authority so
 *  the two modules can never disagree about BOT_BUILT vs NO_DATA. */
export function pipelineDecisionFor(
  type: PlaceType, footprint?: Footprint | null,
): InteriorState {
  return decideInterior({ type, footprint: footprint ?? null }).state;
}

/* ============ 3. Mode separation + entity truth tagging ============ */

export type WorldMode = 'LIVE_EARTH' | 'FREE_ROAM' | 'STORY' | 'DRONE';
export interface WorldModeDef {
  mode: WorldMode;
  /** Always-on screen label; modes are never silently blended. */
  label: string;
  purpose: string;
  /** May simulated/fictional entities appear at all in this mode? */
  simulatedAllowed: boolean;
  /** May anything here claim to be live/real right now? Only
   *  LIVE_EARTH, and only with dated verified evidence per entity. */
  liveClaimsAllowed: boolean;
  /** Vertical bands this mode may show (vertical-world-layers). */
  bands: VerticalBandId[];
}
export const WORLD_MODES: WorldModeDef[] = [
  { mode: 'LIVE_EARTH', label: 'LIVE EARTH — real world, dated evidence only', purpose: 'The real Earth: verified public data with source + date. Simulated entities only as a clearly labelled overlay, never as the world.', simulatedAllowed: true, liveClaimsAllowed: true, bands: ['sky', 'ground', 'underground', 'underwater'] },
  { mode: 'FREE_ROAM', label: 'FREE ROAM — simulated world you walk in', purpose: 'Walkable simulated Earth (STAR + Tribes + Angels). Real footprints/places, simulated interiors and occupants, labelled SIMULATED.', simulatedAllowed: true, liveClaimsAllowed: false, bands: ['sky', 'ground', 'underground', 'underwater'] },
  { mode: 'STORY', label: 'STORY — fictional narrative world', purpose: 'Fictional places, characters and interiors for story. Nothing here is a claim about the real Earth.', simulatedAllowed: true, liveClaimsAllowed: false, bands: ['sky', 'ground', 'underground', 'underwater'] },
  { mode: 'DRONE', label: 'DRONE — aerial viewpoint, same truth labels', purpose: 'A camera viewpoint over LIVE_EARTH/FREE_ROAM data. Flying closer never upgrades a tag: simulated stays simulated, NO_DATA stays NO_DATA.', simulatedAllowed: true, liveClaimsAllowed: false, bands: ['sky', 'ground'] },
];
export const worldModeDef = (mode: WorldMode): WorldModeDef =>
  WORLD_MODES.find((m) => m.mode === mode)!;

/** Per-entity truth tag, carried in every mode and on every
 *  selectable card. UNKNOWN is its own tag — never folded to real. */
export type EntityTruthTag =
  | 'REAL_VERIFIED' | 'REAL_PUBLIC_RECORD' | 'SIMULATED'
  | 'FICTIONAL' | 'NO_DATA' | 'UNKNOWN';
export const ENTITY_TRUTH_TAGS: EntityTruthTag[] = [
  'REAL_VERIFIED', 'REAL_PUBLIC_RECORD', 'SIMULATED',
  'FICTIONAL', 'NO_DATA', 'UNKNOWN',
];
export const TRUTH_TAG_LABEL: Record<EntityTruthTag, string> = {
  REAL_VERIFIED: 'REAL — verified, source + date on record',
  REAL_PUBLIC_RECORD: 'REAL public record — published data, dated, may be stale',
  SIMULATED: 'SIMULATED — bot-built, not the real thing',
  FICTIONAL: 'FICTIONAL — invented for story/roam, no real-world claim',
  NO_DATA: 'NO_DATA — nothing recorded, nothing invented',
  UNKNOWN: 'UNKNOWN — not yet classified, treated as not-real',
};
export const isRealTag = (t: EntityTruthTag): boolean =>
  t === 'REAL_VERIFIED' || t === 'REAL_PUBLIC_RECORD';

export type PresentationClaim = 'REAL' | 'LIVE' | 'SIMULATED' | 'FICTIONAL' | 'NO_DATA';
export interface PresentationVerdict {
  allowed: boolean;
  /** Label that must ride on screen with the entity. */
  requiredLabel: string;
  reason: string;
}

/** The guard every render path owes: a simulated/fictional/unknown
 *  entity presented as REAL or LIVE is refused in every mode;
 *  LIVE additionally needs LIVE_EARTH + REAL_VERIFIED. */
export function presentationGuard(input: {
  mode: WorldMode; truthTag: EntityTruthTag; claim: PresentationClaim;
}): PresentationVerdict {
  const def = worldModeDef(input.mode);
  const requiredLabel = `${def.label} · ${TRUTH_TAG_LABEL[input.truthTag]}`;
  if ((input.claim === 'REAL' || input.claim === 'LIVE') && !isRealTag(input.truthTag)) {
    return { allowed: false, requiredLabel, reason: `${input.truthTag} entity presented as ${input.claim}: refused in every mode. Simulated is never presented real.` };
  }
  if (input.claim === 'LIVE' && input.mode !== 'LIVE_EARTH') {
    return { allowed: false, requiredLabel, reason: `LIVE claim outside LIVE_EARTH (in ${input.mode}): refused. ${input.mode} is not a live feed.` };
  }
  if (input.claim === 'LIVE' && input.truthTag !== 'REAL_VERIFIED') {
    return { allowed: false, requiredLabel, reason: 'LIVE needs REAL_VERIFIED with fresh dated evidence; a public record is dated, not live.' };
  }
  if (input.claim === 'REAL' && input.mode === 'STORY') {
    return { allowed: false, requiredLabel, reason: 'STORY mode makes no real-world claims; label it FICTIONAL.' };
  }
  return { allowed: true, requiredLabel, reason: 'Claim matches truth tag and mode; label rides on screen.' };
}

/** Tag an interior decision as an entity truth tag (one vocabulary
 *  across buildings, interiors and selectable cards). */
export function truthTagForInterior(d: InteriorClassDecision): EntityTruthTag {
  if (d.pipelineState === 'REAL_PUBLIC') return 'REAL_VERIFIED';
  if (d.pipelineState === 'NO_DATA') return 'NO_DATA';
  return d.effectiveClass === 'FICTIONAL' ? 'FICTIONAL' : 'SIMULATED';
}

/* ============ 4. Streaming additions (on angel-qa-streaming) ============ */

/* --- predictive heading --- */
export interface HeadingSample { x: number; y: number; atMs: number }
export interface HeadingPrediction {
  known: boolean;
  /** Unit heading; null when unknown (stationary / no samples) —
   *  unknown heading prefetches the plain ring, never a guess. */
  heading: { dx: number; dy: number } | null;
  speedMps: number | null;
  /** Predicted cell offset after leadSeconds, rounded to cells. */
  predictedCellOffset: { dx: number; dy: number } | null;
  /** 0..1 from sample agreement; low confidence widens, not narrows. */
  confidence: number;
  reason: string;
}
export const PREDICTIVE_LEAD_SECONDS = 20;

/** Predict where the player is heading from recent samples
 *  (metres, ms). Needs >=2 samples spanning >0ms and real motion;
 *  a turn between the last two legs lowers confidence instead of
 *  pretending the straight line is certain. */
export function predictHeading(
  samples: HeadingSample[], cellSizeM = 250, leadSeconds = PREDICTIVE_LEAD_SECONDS,
): HeadingPrediction {
  const sorted = [...samples].sort((a, b) => a.atMs - b.atMs);
  if (sorted.length < 2) {
    return { known: false, heading: null, speedMps: null, predictedCellOffset: null, confidence: 0, reason: 'Fewer than 2 samples: heading UNKNOWN, prefetch the plain ring.' };
  }
  const last = sorted[sorted.length - 1];
  const prev = sorted[sorted.length - 2];
  const dt = (last.atMs - prev.atMs) / 1000;
  const dx = last.x - prev.x; const dy = last.y - prev.y;
  const dist = Math.hypot(dx, dy);
  if (dt <= 0 || dist < 1) {
    return { known: false, heading: null, speedMps: dist < 1 && dt > 0 ? 0 : null, predictedCellOffset: null, confidence: 0, reason: 'Stationary or degenerate samples: no heading to predict.' };
  }
  const heading = { dx: dx / dist, dy: dy / dist };
  const speedMps = dist / dt;
  let confidence = 0.9;
  if (sorted.length >= 3) {
    const p2 = sorted[sorted.length - 3];
    const lx = prev.x - p2.x; const ly = prev.y - p2.y;
    const ld = Math.hypot(lx, ly);
    if (ld >= 1) {
      const cos = (lx / ld) * heading.dx + (ly / ld) * heading.dy;
      confidence = Math.max(0.2, Math.min(0.95, 0.55 + 0.4 * cos));
    }
  }
  const lead = speedMps * leadSeconds;
  return {
    known: true, heading, speedMps,
    predictedCellOffset: {
      dx: Math.round((heading.dx * lead) / cellSizeM),
      dy: Math.round((heading.dy * lead) / cellSizeM),
    },
    confidence: Math.round(confidence * 100) / 100,
    reason: `Heading from ${sorted.length} samples at ${speedMps.toFixed(1)} m/s; prefetch biased ${leadSeconds}s ahead, confidence ${confidence.toFixed(2)}.`,
  };
}

/** Priority weight for a neighbor cell under a prediction: cells
 *  toward the predicted path first; unknown heading = all equal
 *  (the angel-qa-streaming ring order then decides). */
export function headingPriorityWeight(
  prediction: HeadingPrediction, cellDx: number, cellDy: number,
): number {
  if (!prediction.known || !prediction.heading) return 0;
  const len = Math.hypot(cellDx, cellDy);
  if (len === 0) return 1;
  const cos = (cellDx / len) * prediction.heading.dx
    + (cellDy / len) * prediction.heading.dy;
  return Math.round(cos * prediction.confidence * 1000) / 1000;
}

/* --- speed-aware radius --- */
export interface StreamingRadius {
  /** Full-detail radius around the player, metres. */
  fullRadiusM: number;
  /** Prefetch ring outer radius, metres. */
  prefetchRadiusM: number;
  /** Summary horizon, metres. */
  summaryRadiusM: number;
  speedMps: number | null;
  /** True when speed was unknown and the conservative base used. */
  assumedBase: boolean;
  reason: string;
}
export const STREAM_BASE_FULL_RADIUS_M = 250;   // angel-qa LOD0 bubble
export const STREAM_MAX_FULL_RADIUS_M = 1500;
export const STREAM_LEAD_SECONDS = 30;

/** Faster movement needs detail loaded further ahead or the player
 *  outruns the stream; standing still needs only the base bubble.
 *  Radius grows with speed x lead, capped; save-data halves the
 *  prefetch/summary reach (quota steps down, never up). Unknown
 *  speed uses the base radius and says so — never 0, never max. */
export function speedAwareRadius(
  speedMps: number | null | undefined, saveData = false,
): StreamingRadius {
  const known = speedMps != null && Number.isFinite(speedMps) && speedMps >= 0;
  const speed: number | null = known ? (speedMps as number) : null;
  const full = speed !== null
    ? Math.min(STREAM_MAX_FULL_RADIUS_M,
        STREAM_BASE_FULL_RADIUS_M + speed * STREAM_LEAD_SECONDS)
    : STREAM_BASE_FULL_RADIUS_M;
  const shrink = saveData ? 0.5 : 1;
  return {
    fullRadiusM: Math.round(full),
    prefetchRadiusM: Math.round(full * 4 * shrink),
    summaryRadiusM: Math.round(full * 12 * shrink),
    speedMps: speed,
    assumedBase: !known,
    reason: speed !== null
      ? `${speed.toFixed(1)} m/s x ${STREAM_LEAD_SECONDS}s lead over the ${STREAM_BASE_FULL_RADIUS_M}m base bubble (cap ${STREAM_MAX_FULL_RADIUS_M}m)${saveData ? '; save-data halves prefetch/summary reach' : ''}.`
      : 'Speed UNKNOWN: conservative base radius, named as assumed — never 0, never maximum.',
  };
}

/* --- interior-on-demand --- */
export type InteriorLoadAction =
  | 'LOAD_NOW' | 'PREFETCH_SHELL' | 'HOLD' | 'EVICT' | 'REFUSED_NO_DATA';
export interface InteriorLoadDecision {
  action: InteriorLoadAction;
  pipelineState: InteriorState;
  reason: string;
}
export const INTERIOR_PREFETCH_DISTANCE_M = 60;
export const INTERIOR_EVICT_DISTANCE_M = 400;

/** Interiors load on demand only: selected, at the entrance, or
 *  inside. Approaching prefetches the shell (footprint/plan), not
 *  full rooms. NO_DATA interiors never load (nothing to load);
 *  leaving past the evict distance frees the cache slice. This is
 *  what keeps a whole-Earth building count off a phone. */
export function interiorOnDemand(input: {
  decision: InteriorClassDecision;
  distanceM: number | null;
  selected?: boolean;
  inside?: boolean;
  loaded?: boolean;
}): InteriorLoadDecision {
  const state = input.decision.pipelineState;
  if (state === 'NO_DATA') {
    return { action: 'REFUSED_NO_DATA', pipelineState: state, reason: 'NO_DATA interior: nothing exists to load; the NO_DATA label is the content.' };
  }
  if (input.inside || input.selected) {
    return { action: 'LOAD_NOW', pipelineState: state, reason: input.inside ? 'Player inside: full interior now.' : 'Entity selected: interior loads on demand for inspection.' };
  }
  if (input.distanceM == null || !Number.isFinite(input.distanceM)) {
    return { action: 'HOLD', pipelineState: state, reason: 'Distance UNKNOWN: hold, do not load on a guess.' };
  }
  if (input.loaded && input.distanceM > INTERIOR_EVICT_DISTANCE_M) {
    return { action: 'EVICT', pipelineState: state, reason: `Beyond ${INTERIOR_EVICT_DISTANCE_M}m and not selected: evict interior, keep the shell summary.` };
  }
  if (input.distanceM <= INTERIOR_PREFETCH_DISTANCE_M) {
    return { action: 'PREFETCH_SHELL', pipelineState: state, reason: `Within ${INTERIOR_PREFETCH_DISTANCE_M}m of the entrance: prefetch shell/plan so entry does not pop in.` };
  }
  return { action: 'HOLD', pipelineState: state, reason: 'Not selected, not near the entrance: interior stays unloaded (on-demand).' };
}

/* --- delivery quality tiers + distance table --- */
/** Delivery quality (what streams at a distance), distinct from
 *  the interiors realism tiers (how honest/good an interior is):
 *  a BOT_BUILT interior at Q_FULL is still capped by the realism
 *  ceiling and still labelled SIMULATED. */
export type StreamQualityTier = 'Q_FULL' | 'Q_HIGH' | 'Q_MEDIUM' | 'Q_SUMMARY' | 'Q_LABEL_ONLY';
export interface StreamQualityDef {
  tier: StreamQualityTier; label: string;
  geometry: string; texturePx: number; interior: string;
}
export const STREAM_QUALITY_TIERS: StreamQualityDef[] = [
  { tier: 'Q_FULL', label: 'Full detail', geometry: 'full geometry + interiors on demand', texturePx: 2048, interior: 'loadable on selection/entry' },
  { tier: 'Q_HIGH', label: 'High', geometry: 'full shell, simplified roofline detail', texturePx: 1024, interior: 'shell prefetch near entrance only' },
  { tier: 'Q_MEDIUM', label: 'Medium', geometry: 'extruded footprint blocks', texturePx: 512, interior: 'none held' },
  { tier: 'Q_SUMMARY', label: 'Summary', geometry: 'silhouette/impostor + name label', texturePx: 256, interior: 'none held' },
  { tier: 'Q_LABEL_ONLY', label: 'Label only', geometry: 'map label / pin, no geometry held', texturePx: 0, interior: 'none held' },
];

export interface DistanceBand {
  maxDistanceM: number | null; // null = beyond, label only
  quality: StreamQualityTier;
  /** angel-qa-streaming zone this band rides. */
  zone: 'CURRENT' | 'NEIGHBOR' | 'FAR' | 'UNLOADED';
  entityDetail: string;
}
/** Distance -> quality, monotone: nearer is never coarser.
 *  Boundaries ride the existing LOD bands (250m / 3km) so this
 *  table and angel-qa-streaming can never disagree. */
export const DISTANCE_TABLE: DistanceBand[] = [
  { maxDistanceM: 250, quality: 'Q_FULL', zone: 'CURRENT', entityDetail: 'every entity selectable, interiors on demand' },
  { maxDistanceM: 1000, quality: 'Q_HIGH', zone: 'NEIGHBOR', entityDetail: 'selectable, shell detail, no interior held' },
  { maxDistanceM: 3000, quality: 'Q_MEDIUM', zone: 'NEIGHBOR', entityDetail: 'selectable blocks with name/category' },
  { maxDistanceM: 12000, quality: 'Q_SUMMARY', zone: 'FAR', entityDetail: 'silhouette + label, selectable summary card' },
  { maxDistanceM: null, quality: 'Q_LABEL_ONLY', zone: 'UNLOADED', entityDetail: 'label/pin only; selecting zooms or loads summary first' },
];
export function qualityForDistance(distanceM: number | null | undefined): DistanceBand {
  if (distanceM == null || !Number.isFinite(distanceM) || distanceM < 0) {
    return DISTANCE_TABLE[DISTANCE_TABLE.length - 1];
  }
  return DISTANCE_TABLE.find(
    (b) => b.maxDistanceM !== null && distanceM <= b.maxDistanceM,
  ) ?? DISTANCE_TABLE[DISTANCE_TABLE.length - 1];
}

/* ============ 5. Angel security + QA: PRE-RENDER then monitor ============ */

export type AngelPhase = 'PRE_RENDER' | 'MONITOR';
export const ANGEL_PHASES: AngelPhase[] = ['PRE_RENDER', 'MONITOR'];

/** Security duties per Angel, alongside their existing QA beat
 *  focus (angel-qa-streaming). Duties are verification only:
 *  detect + record with evidence, escalate into the existing
 *  angel-security lifecycle; never invent, never execute. */
export const ANGEL_SECURITY_DUTIES: Record<string, string> = {
  'angel-michael': 'Mode/truth separation at the current area: no simulated entity presented real, no LIVE claim outside LIVE_EARTH.',
  'angel-gabriel': 'Boundary integrity: heading prefetch + pop-in guard; uncovered reveals blocked before render.',
  'angel-raphael': 'Privacy holds: private-residence and restricted interiors refused; texture/licence ceilings held.',
  'angel-uriel': 'Post-incident review: regressions of refused presentations and NO_DATA honesty re-checked.',
  'angel-raguel': 'Intake triage: every new entity/interior request classified; none skipped silently, duplicates named.',
  'angel-sariel': 'Evidence discipline: dated source for every KNOWN field and PASS; never invents a source, value or pass.',
  'angel-remiel': 'Coverage posture for STAR: counts parts=sum, UNMEASURED named; prepares reports, never executes.',
};

export interface AngelAssignment {
  id: string;
  angelId: string;
  angelName: string;
  phase: AngelPhase;
  /** QA check kinds from angel-qa-streaming (existing vocabulary). */
  qaKinds: QaCheckKind[];
  securityDuty: string;
  scope: string;
  state: 'NOT_CONNECTED';
  activationGate: 'OWNER_RULING_RQ5';
  canExecute: false;
}

/** One PRE-RENDER + one MONITOR assignment per approved Angel,
 *  derived from ANGEL_QA_BEATS so identity stays single-homed.
 *  PRE-RENDER validates before anything renders; MONITOR watches
 *  what passed. Both are NOT_CONNECTED until RQ5 is ruled. */
export function planAngelAssignments(scope = 'world-reality-buildings'): AngelAssignment[] {
  const out: AngelAssignment[] = [];
  for (const beat of ANGEL_QA_BEATS) {
    for (const phase of ANGEL_PHASES) {
      out.push({
        id: `${phase.toLowerCase()}-${beat.angelId}`,
        angelId: beat.angelId,
        angelName: beat.name,
        phase,
        qaKinds: [...beat.focusKinds],
        securityDuty: ANGEL_SECURITY_DUTIES[beat.angelId] ?? 'UNASSIGNED — duty missing is a defect, named not hidden.',
        scope,
        state: 'NOT_CONNECTED',
        activationGate: 'OWNER_RULING_RQ5',
        canExecute: false,
      });
    }
  }
  return out;
}

/** The never-invent law every Angel assignment carries, in data so
 *  a record can be checked against it. */
export const ANGEL_NEVER_INVENT = [
  'never invent a building field value, coordinate, source or date',
  'never invent an interior for a private residence or restricted place',
  'never invent a QA pass: PASS needs dated evidence (angel-qa-streaming record law)',
  'never invent a connection between entities without recorded evidence',
  'never upgrade SIMULATED/FICTIONAL/UNKNOWN to real, in any mode, at any distance',
  'never activate, grant a tool/permission, or execute: RQ5-gated, NOT_CONNECTED',
] as const;

export interface PreRenderCheck {
  entityId: string;
  mode: WorldMode;
  truthTag: EntityTruthTag;
  claim: PresentationClaim;
  interior?: InteriorClassDecision | null;
  building?: BuildingEntity | null;
  /** Selectable contract present for this entity (section 6). */
  selectable?: boolean;
}
export interface PreRenderVerdict {
  entityId: string;
  verdict: 'ALLOW_RENDER' | 'BLOCK_RENDER';
  blockers: string[];
  requiredLabel: string;
  /** Monitor assignments may only start from ALLOW_RENDER. */
  monitorAllowed: boolean;
  state: 'NOT_CONNECTED';
}

/** PRE-RENDER validation: runs BEFORE render, blocks on any
 *  honesty failure. Only an ALLOW_RENDER entity may enter the
 *  MONITOR phase; a blocked entity is fixed or stays unrendered
 *  with its NO_DATA/refusal label — never rendered anyway. */
export function preRenderValidate(check: PreRenderCheck): PreRenderVerdict {
  const blockers: string[] = [];
  const pres = presentationGuard({
    mode: check.mode, truthTag: check.truthTag, claim: check.claim,
  });
  if (!pres.allowed) blockers.push(pres.reason);
  if (check.interior?.refused && check.claim !== 'NO_DATA') {
    blockers.push(`interior refused (${check.interior.reason}) but claim is ${check.claim}`);
  }
  if (check.interior && check.interior.showAsReal && check.truthTag !== 'REAL_VERIFIED') {
    blockers.push('interior showAsReal but entity truth tag is not REAL_VERIFIED');
  }
  if (check.building) blockers.push(...buildingFieldProblems(check.building));
  if (check.selectable === false) {
    blockers.push('entity has no selectable contract (every entity must be selectable)');
  }
  const allowed = blockers.length === 0;
  return {
    entityId: check.entityId,
    verdict: allowed ? 'ALLOW_RENDER' : 'BLOCK_RENDER',
    blockers,
    requiredLabel: pres.requiredLabel,
    monitorAllowed: allowed,
    state: 'NOT_CONNECTED',
  };
}

/* ============ 6. Every-entity selectable contract + connections ============ */

export type SelectableKind =
  | 'BUILDING' | 'INTERIOR' | 'PLACE' | 'STREET' | 'OPERATOR'
  | 'VERTICAL_LAYER' | 'MODE' | 'ANGEL_ASSIGNMENT' | 'SOURCE';
export const SELECTABLE_KINDS: SelectableKind[] = [
  'BUILDING', 'INTERIOR', 'PLACE', 'STREET', 'OPERATOR',
  'VERTICAL_LAYER', 'MODE', 'ANGEL_ASSIGNMENT', 'SOURCE',
];

/** Every entity the world shows is selectable — building, interior,
 *  place, layer, mode, assignment, source. Selecting always opens
 *  the truth card (tag + provenance + NO_DATA fields named);
 *  inert entities explain themselves instead of doing nothing. */
export interface SelectableEntity {
  id: string;
  kind: SelectableKind;
  label: string;
  truthTag: EntityTruthTag;
  modes: WorldMode[];
  band: VerticalBandId | null;
  /** Summary lines; NO_DATA said out loud (buildingFieldLabel). */
  summary: string[];
  provenance: string;
  actions: Array<'INSPECT' | 'FOCUS' | 'ENTER' | 'CONNECTIONS'>;
  /** Why ENTER is absent/inert, when it is; null when enterable. */
  inertReason: string | null;
  /** Screen-reader / voice label incl. truth tag (STAR Assist). */
  accessibilityLabel: string;
  minTapTargetPx: number;
}
export const MIN_TAP_TARGET_PX = 48;

export function selectableForBuilding(
  b: BuildingEntity, mode: WorldMode,
  interior?: InteriorClassDecision | null,
): SelectableEntity {
  const id = b.id.value ?? 'building-unknown-id';
  const name = b.name.state === 'KNOWN' ? b.name.value! : `Building ${id} (name NO_DATA)`;
  const truthTag: EntityTruthTag = interior
    ? truthTagForInterior(interior)
    : b.name.state === 'KNOWN' ? 'REAL_PUBLIC_RECORD' : 'NO_DATA';
  const enterable = !!interior && interior.pipelineState !== 'NO_DATA'
    && (mode === 'FREE_ROAM' || mode === 'STORY');
  return {
    id, kind: 'BUILDING', label: name, truthTag,
    modes: ['LIVE_EARTH', 'FREE_ROAM', 'STORY', 'DRONE'],
    band: 'ground',
    summary: BUILDING_FIELD_NAMES.map((f) => buildingFieldLabel(b, f)),
    provenance: interior
      ? interior.label
      : 'Building record fields carry their own source + date; NO_DATA fields are unrecorded.',
    actions: enterable
      ? ['INSPECT', 'FOCUS', 'ENTER', 'CONNECTIONS']
      : ['INSPECT', 'FOCUS', 'CONNECTIONS'],
    inertReason: enterable ? null
      : !interior ? 'No interior decision yet: ENTER inert until classified.'
        : interior.pipelineState === 'NO_DATA'
          ? 'Interior NO_DATA: nothing to enter, nothing invented.'
          : `ENTER is a FREE_ROAM/STORY action; ${mode} inspects only.`,
    accessibilityLabel: `${name}. ${TRUTH_TAG_LABEL[truthTag]}. ${worldModeDef(mode).label}.`,
    minTapTargetPx: MIN_TAP_TARGET_PX,
  };
}

/** Coverage check: every shown entity id has exactly one
 *  selectable contract. Missing/duplicate ids are named. */
export function selectableCoverage(
  entityIds: string[], selectables: SelectableEntity[],
): { total: number; covered: number; missing: string[]; duplicates: string[] } {
  const counts = new Map<string, number>();
  for (const s of selectables) counts.set(s.id, (counts.get(s.id) ?? 0) + 1);
  const missing = entityIds.filter((id) => !counts.has(id));
  const duplicates = [...counts.entries()].filter(([, n]) => n > 1).map(([id]) => id);
  return {
    total: entityIds.length,
    covered: entityIds.length - missing.length,
    missing, duplicates,
  };
}

export type ConnectionKind =
  | 'LOCATED_IN' | 'ON_STREET' | 'OPERATED_BY' | 'HAS_INTERIOR'
  | 'RIDES_LAYER' | 'VISIBLE_IN_MODE' | 'GUARDED_BY' | 'SOURCED_FROM';
export interface EntityConnection {
  fromId: string; toId: string; kind: ConnectionKind;
  truthTag: EntityTruthTag;
  /** Evidence for the relation; null = candidate only, NOT
   *  asserted. Angels never invent a connection. */
  evidence: string | null;
  state: 'ASSERTED' | 'CANDIDATE_NO_DATA';
}
export const connection = (
  fromId: string, toId: string, kind: ConnectionKind,
  truthTag: EntityTruthTag, evidence: string | null,
): EntityConnection => ({
  fromId, toId, kind, truthTag, evidence,
  state: evidence?.trim() ? 'ASSERTED' : 'CANDIDATE_NO_DATA',
});

/** The standard connections every building carries. Relations
 *  without recorded evidence stay CANDIDATE_NO_DATA — listed so
 *  the gap is visible, never asserted as fact. */
export function buildingConnections(
  b: BuildingEntity, interior?: InteriorClassDecision | null,
): EntityConnection[] {
  const id = b.id.value ?? 'building-unknown-id';
  const out: EntityConnection[] = [
    connection(id, 'ground-buildings', 'RIDES_LAYER', 'REAL_PUBLIC_RECORD',
      'vertical-world-layers.ts ground-buildings layer (GROUND band)'),
    connection(id, 'FREE_ROAM', 'VISIBLE_IN_MODE', 'SIMULATED',
      'mode separation contract (this module)'),
    connection(id, 'LIVE_EARTH', 'VISIBLE_IN_MODE', 'REAL_PUBLIC_RECORD',
      'mode separation contract (this module)'),
  ];
  out.push(connection(id, `${id}-interior`, 'HAS_INTERIOR',
    interior ? truthTagForInterior(interior) : 'NO_DATA',
    interior ? interior.reason : null));
  out.push(connection(id, b.operator.value ?? 'operator-unknown', 'OPERATED_BY',
    b.operator.state === 'KNOWN' ? 'REAL_PUBLIC_RECORD' : 'NO_DATA',
    b.operator.state === 'KNOWN'
      ? `${b.operator.source}, ${b.operator.observedAt?.slice(0, 10)}` : null));
  out.push(connection(id, b.address.value ?? 'street-unknown', 'ON_STREET',
    b.address.state === 'KNOWN' ? 'REAL_PUBLIC_RECORD' : 'NO_DATA',
    b.address.state === 'KNOWN'
      ? `${b.address.source}, ${b.address.observedAt?.slice(0, 10)}` : null));
  return out;
}

/* ============ census + self-validation ============ */

export interface WorldRealityCensus {
  subsystems: number; engines: number;
  buildingFields: number;
  interiorClasses: number; pipelineStates: number;
  modes: number; truthTags: number;
  qualityTiers: number; distanceBands: number;
  angels: number; angelAssignments: number;
  selectableKinds: number; verticalBands: number;
  qaKinds: number; streamZones: number;
  rendererWiring: 'NOT_CONNECTED'; canExecute: false;
}
export function worldRealityCensus(): WorldRealityCensus {
  return {
    subsystems: WORLD_REALITY_SUBSYSTEMS.length,
    engines: WORLD_REALITY_ENGINES.length,
    buildingFields: BUILDING_FIELD_NAMES.length,
    interiorClasses: INTERIOR_CLASSES.length,
    pipelineStates: new Set(Object.values(INTERIOR_CLASS_PIPELINE)).size
      + 1, // + NO_DATA refusal state
    modes: WORLD_MODES.length,
    truthTags: ENTITY_TRUTH_TAGS.length,
    qualityTiers: STREAM_QUALITY_TIERS.length,
    distanceBands: DISTANCE_TABLE.length,
    angels: ANGEL_QA_BEATS.length,
    angelAssignments: planAngelAssignments().length,
    selectableKinds: SELECTABLE_KINDS.length,
    verticalBands: VERTICAL_BANDS.length,
    qaKinds: QA_CHECK_KINDS.length,
    streamZones: STREAM_LOD_TIERS.length,
    rendererWiring: 'NOT_CONNECTED',
    canExecute: false,
  };
}

/** Self-check: counts, mapping, mode/truth guards, streaming
 *  monotonicity, Angel gating. Empty = healthy. */
export function worldRealityProblems(): string[] {
  const problems: string[] = [];
  const c = worldRealityCensus();
  if (c.subsystems !== 5) problems.push(`subsystems ${c.subsystems} != 5`);
  if (c.engines !== 3) problems.push(`engines ${c.engines} != 3`);
  if (c.buildingFields !== 12) problems.push(`building fields ${c.buildingFields} != 12`);
  if (new Set(BUILDING_FIELD_NAMES).size !== 12) problems.push('duplicate building field');
  for (const e of WORLD_REALITY_ENGINES) {
    if (!WORLD_REALITY_SUBSYSTEMS.some((s) => s.id === e.subsystemId)) {
      problems.push(`${e.id}:unknown-subsystem`);
    }
  }
  if (INTERIOR_CLASS_PIPELINE.VERIFIED !== 'REAL_PUBLIC'
      || INTERIOR_CLASS_PIPELINE.RECONSTRUCTED !== 'BOT_BUILT'
      || INTERIOR_CLASS_PIPELINE.FICTIONAL !== 'BOT_BUILT') {
    problems.push('interior-class-mapping');
  }
  if (classifyInterior({ requestedClass: 'FICTIONAL', sensitivity: 'PRIVATE_RESIDENCE' }).pipelineState !== 'NO_DATA') {
    problems.push('private-fictional-not-refused');
  }
  if (classifyInterior({ requestedClass: 'VERIFIED', sensitivity: 'RESTRICTED', hasVerifiedSource: true }).showAsReal) {
    problems.push('restricted-verified-shown-real');
  }
  if (classifyInterior({ requestedClass: 'VERIFIED', sensitivity: 'PUBLIC' }).showAsReal) {
    problems.push('verified-without-evidence-shown-real');
  }
  for (const mode of WORLD_MODES.map((m) => m.mode)) {
    for (const tag of ['SIMULATED', 'FICTIONAL', 'NO_DATA', 'UNKNOWN'] as EntityTruthTag[]) {
      if (presentationGuard({ mode, truthTag: tag, claim: 'REAL' }).allowed) {
        problems.push(`${mode}/${tag}:simulated-presented-real`);
      }
      if (presentationGuard({ mode, truthTag: tag, claim: 'LIVE' }).allowed) {
        problems.push(`${mode}/${tag}:simulated-presented-live`);
      }
    }
  }
  if (WORLD_MODES.filter((m) => m.liveClaimsAllowed).length !== 1) {
    problems.push('live-claims-not-live-earth-only');
  }
  const radii = [0, 1.4, 5, 15, 40].map((s) => speedAwareRadius(s).fullRadiusM);
  for (let i = 1; i < radii.length; i++) {
    if (radii[i] < radii[i - 1]) problems.push('speed-radius-not-monotone');
  }
  if (speedAwareRadius(null).fullRadiusM !== STREAM_BASE_FULL_RADIUS_M) {
    problems.push('unknown-speed-not-base-radius');
  }
  const qOrder = STREAM_QUALITY_TIERS.map((q) => q.tier);
  const bandOrder = DISTANCE_TABLE.map((b) => qOrder.indexOf(b.quality));
  for (let i = 1; i < bandOrder.length; i++) {
    if (bandOrder[i] < bandOrder[i - 1]) problems.push('distance-quality-not-monotone');
  }
  const assignments = planAngelAssignments();
  if (assignments.length !== ANGEL_QA_BEATS.length * 2) problems.push('angel-assignment-count');
  for (const a of assignments) {
    if (a.state !== 'NOT_CONNECTED' || a.activationGate !== 'OWNER_RULING_RQ5' || a.canExecute) {
      problems.push(`${a.id}:not-rq5-gated`);
    }
    if (!ANGEL_SECURITY_DUTIES[a.angelId]) problems.push(`${a.angelId}:no-security-duty`);
    if (a.qaKinds.length === 0) problems.push(`${a.id}:no-qa-kinds`);
  }
  const blocked = preRenderValidate({
    entityId: 'probe', mode: 'FREE_ROAM', truthTag: 'SIMULATED', claim: 'REAL',
  });
  if (blocked.verdict !== 'BLOCK_RENDER' || blocked.monitorAllowed) {
    problems.push('pre-render-does-not-block-simulated-as-real');
  }
  const empty = emptyBuilding('probe', '2026-12-30');
  const comp = buildingCompleteness(empty);
  if (comp.known + comp.noData !== comp.total || comp.noData !== 11) {
    problems.push('empty-building-completeness');
  }
  if (buildingFieldProblems(empty).length !== 0) problems.push('empty-building-field-problems');
  if (WORLD_REALITY_CAN_EXECUTE !== false) problems.push('canExecute must stay false');
  return problems;
}
