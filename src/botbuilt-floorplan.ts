/* BOT_BUILT floor-plan reconstruction (Lane C, Dec 30 2026).
 *
 * REPO-FIRST: what already exists is reused, not re-decided —
 * floor-plan-sources.ts decides lawful real-vs-bot (privacy law,
 * listings REFUSED) and interiors-realism-pipeline.ts scales a
 * type room-program to a known footprint. The gap this fills:
 * when no lawful real plan is found, bots still build the best
 * plan they can from whatever IS lawfully known — footprint,
 * beds, baths, sqft, type — instead of a fixed type template.
 *
 * HONESTY LAW, in the data itself:
 *  - Output is always BOT_BUILT, showAsReal=false, labelled a
 *    RECONSTRUCTION everywhere. It is never a factual plan, and
 *    confidence is capped below certainty (RECONSTRUCTION_CEILING)
 *    however good the inputs are: room positions are invented.
 *  - Every input is shown with its provenance: KNOWN (given),
 *    DERIVED (computed from known inputs), UNKNOWN (not given),
 *    or ASSUMED_DEFAULT (a default the bots used to draw at all).
 *    An UNKNOWN input is never presented as a fact; the assumed
 *    value used in its place is flagged assumed, in the input
 *    record, in `assumptions`, and in the confidence breakdown.
 *  - A verified lawful real plan (or owner-provided plan) wins:
 *    this module refuses to reconstruct over it.
 *  - Private homes: reconstruction only from aggregate inputs
 *    (footprint/beds/baths/sqft/type). Inputs sourced from a
 *    listing scrape or photo inference are refused outright,
 *    per floor-plan-sources privacy law.
 * Pure logic: no fetch, no key, no Date, no Math.random — same
 * inputs in, same reconstruction out. CAN_EXECUTE=false. */
import { resolveFloorPlan, privacyForType, type VerifiedPublicPlan } from './floor-plan-sources';
import { ROOM_PROGRAMS, type Footprint } from './interiors-realism-pipeline';
import type { PlaceType } from './drone-floorplans';

export const BOTBUILT_CAN_EXECUTE = false as const;
/** A reconstruction can never be certain: positions are invented. */
export const RECONSTRUCTION_CEILING = 85;
export const BOTBUILT_LABEL =
  'BOT_BUILT reconstruction — bots built this from the known inputs below. '
  + 'SIMULATED layout, NOT the real floor plan.';
const SQFT_PER_M2 = 10.7639;
const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

export type InputStatus =
  | 'KNOWN' | 'DERIVED' | 'UNKNOWN' | 'ASSUMED_DEFAULT' | 'NOT_APPLICABLE';
export interface InputRecord {
  field: 'type' | 'footprint' | 'sqft' | 'beds' | 'baths' | 'levels';
  label: string;
  status: InputStatus;
  /** What was actually known, or null. Never an assumed value. */
  knownValue: string | null;
  /** What the drawing used; assumed values say so. */
  usedValue: string;
  note: string;
}
export type InputsProvenance =
  | 'public-footprint' | 'owner' | 'aggregate-stats'
  | 'listing' | 'photo-inference' | 'unknown';

export interface BotBuiltInput {
  /** Omit when unknown — a default is assumed and flagged. */
  type?: PlaceType | null;
  footprint?: Footprint | null;
  /** Total living area across all levels. */
  sqft?: number | null;
  beds?: number | null;
  /** 2.5 = two full + one half bath. */
  baths?: number | null;
  levels?: number | null;
  /** A lawful real plan, if one was found: reconstruction refused. */
  plan?: VerifiedPublicPlan | null;
  inputsProvenance?: InputsProvenance;
}

/* Defaults the bots fall back on. Every use is flagged assumed —
 * these are drawing conveniences, never claims about the place. */
export const ASSUMED_DEFAULTS: Record<PlaceType, { beds: number; baths: number; sqft: number; aspect: number }> = {
  house: { beds: 3, baths: 2, sqft: 1600, aspect: 1.35 },
  trailer: { beds: 2, baths: 1, sqft: 850, aspect: 2.6 },
  business: { beds: 0, baths: 1, sqft: 2400, aspect: 1.5 },
  building: { beds: 0, baths: 2, sqft: 6000, aspect: 1.4 },
  venue: { beds: 0, baths: 2, sqft: 9000, aspect: 1.6 },
  campground: { beds: 0, baths: 1, sqft: 20000, aspect: 1.8 },
};
const RESIDENTIAL: PlaceType[] = ['house', 'trailer'];
const validNum = (n: unknown, min: number, max: number): n is number =>
  typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;

export interface ConfidencePart { factor: string; points: number; max: number; note: string }
export interface BotBuiltRoom {
  id: string; kind: string; label: string; level: number;
  xM: number; yM: number; wM: number; dM: number; areaM2: number;
  /** Why this room exists: a known count, an assumed count, or the type program. */
  basis: 'KNOWN_COUNT' | 'ASSUMED_COUNT' | 'TYPE_PROGRAM';
}
export interface BotBuiltPlan {
  status: 'BOT_BUILT'; showAsReal: false; reconstruction: true;
  label: string;
  type: PlaceType;
  plate: {
    widthM: number; depthM: number; levels: number;
    floorAreaM2: number; totalAreaM2: number; totalSqft: number;
    source: 'footprint' | 'sqft-derived' | 'assumed-default';
  };
  rooms: BotBuiltRoom[];
  roomCounts: Record<string, number>;
  confidence: {
    score: number; ceiling: number;
    band: 'LOW' | 'MEDIUM' | 'HIGH';
    meaning: string; breakdown: ConfidencePart[];
  };
  inputs: InputRecord[];
  assumptions: string[];
  warnings: string[];
  /** One-line inputs summary for display next to the drawing. */
  inputsShown: string;
}
export type BotBuiltResult =
  | { built: true; plan: BotBuiltPlan }
  | { built: false; reason: string };

interface RoomSpec { kind: string; label: string; weight: number; basis: BotBuiltRoom['basis'] }

/** Residential room list driven by beds/baths counts. */
function residentialSpecs(
  beds: number, baths: number, totalM2: number,
  bedsBasis: BotBuiltRoom['basis'], bathsBasis: BotBuiltRoom['basis'],
): { ground: RoomSpec[]; upper: RoomSpec[] } {
  const ground: RoomSpec[] = [
    { kind: 'living', label: beds === 0 ? 'Living / sleeping (studio)' : 'Living room', weight: 24, basis: 'TYPE_PROGRAM' },
    { kind: 'kitchen', label: 'Kitchen', weight: 13, basis: 'TYPE_PROGRAM' },
  ];
  if (totalM2 >= 110) ground.push({ kind: 'dining', label: 'Dining', weight: 10, basis: 'TYPE_PROGRAM' });
  if (totalM2 >= 90) ground.push({ kind: 'laundry', label: 'Laundry / utility', weight: 4, basis: 'TYPE_PROGRAM' });
  const fullBaths = Math.floor(baths);
  const halfBath = baths - fullBaths >= 0.5;
  const bathSpecs: RoomSpec[] = [];
  for (let i = 0; i < fullBaths; i++) {
    bathSpecs.push({ kind: 'bathroom', label: fullBaths > 1 ? `Bathroom ${i + 1}` : 'Bathroom', weight: 6, basis: bathsBasis });
  }
  if (halfBath) bathSpecs.push({ kind: 'half-bath', label: 'Half bath', weight: 3, basis: bathsBasis });
  if (bathSpecs.length === 0) {
    bathSpecs.push({ kind: 'bathroom', label: 'Bathroom (assumed — baths given as 0)', weight: 6, basis: 'ASSUMED_COUNT' });
  }
  const bedSpecs: RoomSpec[] = [];
  for (let i = 0; i < beds; i++) {
    bedSpecs.push({
      kind: 'bedroom', label: i === 0 ? 'Primary bedroom' : `Bedroom ${i + 1}`,
      weight: i === 0 ? 17 : 12, basis: bedsBasis,
    });
  }
  ground.push(bathSpecs[0], { kind: 'circulation', label: 'Hall / entry', weight: 10, basis: 'TYPE_PROGRAM' });
  const upper = [...bedSpecs, ...bathSpecs.slice(1)];
  if (upper.length > 0) upper.push({ kind: 'circulation', label: 'Landing / hall', weight: 8, basis: 'TYPE_PROGRAM' });
  return { ground, upper };
}

/** Binary-space-partition one floor plate: rooms tile the plate
 * exactly, no overlaps, areas proportional to weights. */
function layoutLevel(
  specs: RoomSpec[], level: number, widthM: number, depthM: number,
): BotBuiltRoom[] {
  const out: BotBuiltRoom[] = [];
  const place = (list: RoomSpec[], x: number, y: number, w: number, d: number) => {
    if (list.length === 0) return;
    if (list.length === 1) {
      const s = list[0];
      out.push({
        id: `L${level}-${s.kind}-${out.length}`, kind: s.kind, label: s.label,
        level, xM: r2(x), yM: r2(y), wM: r2(w), dM: r2(d),
        areaM2: r1(w * d), basis: s.basis,
      });
      return;
    }
    const total = list.reduce((a, s) => a + s.weight, 0);
    let acc = 0; let split = 1;
    for (let i = 0; i < list.length - 1; i++) {
      acc += list[i].weight;
      if (acc >= total / 2) { split = i + 1; break; }
      split = i + 1;
    }
    const a = list.slice(0, split); const b = list.slice(split);
    const frac = a.reduce((s, r) => s + r.weight, 0) / total;
    if (w >= d) {
      place(a, x, y, w * frac, d);
      place(b, x + w * frac, y, w * (1 - frac), d);
    } else {
      place(a, x, y, w, d * frac);
      place(b, x, y + d * frac, w, d * (1 - frac));
    }
  };
  place(specs, 0, 0, widthM, depthM);
  return out;
}

/** Build the reconstruction, or refuse with a named reason. */
export function buildBotBuiltFloorplan(input: BotBuiltInput): BotBuiltResult {
  const warnings: string[] = [];
  const assumptions: string[] = [];
  const inputs: InputRecord[] = [];

  /* Lawful-plan gate: a real plan exists -> show that, never this. */
  const typeKnown = !!input.type;
  const type: PlaceType = input.type ?? 'building';
  const decision = resolveFloorPlan({ type, plan: input.plan ?? null });
  if (decision.showAsReal) {
    return {
      built: false,
      reason: `A lawful real plan is on record (${decision.resolution}) — reconstruction refused, show the real plan.`,
    };
  }
  const provenance = input.inputsProvenance ?? 'unknown';
  if (privacyForType(type) === 'PRIVATE_HOME'
    && (provenance === 'listing' || provenance === 'photo-inference')) {
    return {
      built: false,
      reason: `Private home: inputs from ${provenance} are refused (privacy law). `
        + 'Aggregate footprint/beds/baths/sqft only, or an owner-provided plan.',
    };
  }
  inputs.push({
    field: 'type', label: 'Place type',
    status: typeKnown ? 'KNOWN' : 'ASSUMED_DEFAULT',
    knownValue: typeKnown ? type : null,
    usedValue: typeKnown ? type : `${type} (assumed)`,
    note: typeKnown ? 'Given.' : 'Type UNKNOWN — generic building program assumed.',
  });
  if (!typeKnown) assumptions.push('Place type assumed "building" (was UNKNOWN).');

  const residential = RESIDENTIAL.includes(type);
  const defaults = ASSUMED_DEFAULTS[type];

  /* Footprint: usable only with a real source + attribution,
   * same bar as interiors-realism-pipeline. */
  const fp = input.footprint ?? null;
  const fpUsable = !!fp && validNum(fp.widthM, 3, 500) && validNum(fp.depthM, 3, 500)
    && validNum(fp.levels, 1, 200) && fp.source !== 'unknown'
    && fp.attribution.trim().length > 0;
  if (fp && !fpUsable) warnings.push('Footprint supplied but unusable (size/source/attribution) — treated as UNKNOWN.');
  inputs.push({
    field: 'footprint', label: 'Footprint',
    status: fpUsable ? 'KNOWN' : 'UNKNOWN',
    knownValue: fpUsable ? `${fp!.widthM}m x ${fp!.depthM}m (${fp!.source})` : null,
    usedValue: fpUsable ? `${fp!.widthM}m x ${fp!.depthM}m` : 'not used — plate derived below',
    note: fpUsable
      ? `Exterior shell from ${fp!.source}, ${fp!.attribution}. Interior layout is NOT in the footprint.`
      : 'Footprint UNKNOWN — plate size/shape derived from sqft or assumed.',
  });

  /* Levels: footprint wins, then given, then assumed 1. */
  const levelsGiven = validNum(input.levels, 1, 200) ? Math.trunc(input.levels) : null;
  if (input.levels != null && levelsGiven === null) warnings.push('Levels value invalid — treated as UNKNOWN.');
  const levels = fpUsable ? Math.trunc(fp!.levels) : (levelsGiven ?? 1);
  inputs.push({
    field: 'levels', label: 'Levels',
    status: fpUsable || levelsGiven !== null ? 'KNOWN' : 'ASSUMED_DEFAULT',
    knownValue: fpUsable ? String(levels) : (levelsGiven !== null ? String(levelsGiven) : null),
    usedValue: fpUsable || levelsGiven !== null ? String(levels) : '1 (assumed)',
    note: fpUsable ? 'From footprint.' : levelsGiven !== null ? 'Given.' : 'Levels UNKNOWN — single level assumed.',
  });
  if (!fpUsable && levelsGiven === null) assumptions.push('Single level assumed (levels UNKNOWN).');
  if (fpUsable && levelsGiven !== null && levelsGiven !== levels) {
    warnings.push(`Levels given (${levelsGiven}) disagree with footprint (${levels}) — footprint used.`);
  }

  /* Sqft vs footprint consistency; footprint plate wins. */
  const sqftGiven = validNum(input.sqft, 100, 2_000_000) ? input.sqft : null;
  if (input.sqft != null && sqftGiven === null) warnings.push('Sqft value invalid — treated as UNKNOWN.');
  const fpTotalSqft = fpUsable ? fp!.widthM * fp!.depthM * levels * SQFT_PER_M2 : null;
  let sqftMismatch = false;
  if (sqftGiven !== null && fpTotalSqft !== null) {
    const ratio = sqftGiven / fpTotalSqft;
    if (ratio < 0.7 || ratio > 1.35) {
      sqftMismatch = true;
      warnings.push(`Sqft given (${Math.round(sqftGiven)}) disagrees with footprint area `
        + `(~${Math.round(fpTotalSqft)} sqft) — footprint plate used, confidence lowered.`);
    }
  }
  inputs.push({
    field: 'sqft', label: 'Floor area',
    status: sqftGiven !== null ? 'KNOWN' : fpUsable ? 'DERIVED' : 'ASSUMED_DEFAULT',
    knownValue: sqftGiven !== null ? `${Math.round(sqftGiven)} sqft` : null,
    usedValue: sqftGiven !== null ? `${Math.round(sqftGiven)} sqft`
      : fpUsable ? `~${Math.round(fpTotalSqft!)} sqft (derived from footprint)`
        : `${defaults.sqft} sqft (assumed for a ${type})`,
    note: sqftGiven !== null ? 'Given total across levels.'
      : fpUsable ? 'Derived: footprint area x levels. Not a measured living area.'
        : 'Sqft UNKNOWN — type default assumed for drawing only.',
  });
  if (sqftGiven === null && !fpUsable) {
    assumptions.push(`Floor area assumed ${defaults.sqft} sqft (sqft UNKNOWN, ${type} default).`);
  }

  /* Beds/baths: residential only; elsewhere NOT_APPLICABLE. */
  const bedsGiven = validNum(input.beds, 0, 30) ? Math.trunc(input.beds) : null;
  const bathsGiven = validNum(input.baths, 0, 30) ? Math.round(input.baths * 2) / 2 : null;
  if (input.beds != null && bedsGiven === null) warnings.push('Beds value invalid — treated as UNKNOWN.');
  if (input.baths != null && bathsGiven === null) warnings.push('Baths value invalid — treated as UNKNOWN.');
  const beds = bedsGiven ?? defaults.beds;
  const baths = bathsGiven ?? defaults.baths;
  for (const [field, label, given, used] of [
    ['beds', 'Bedrooms', bedsGiven, beds],
    ['baths', 'Bathrooms', bathsGiven, baths],
  ] as const) {
    inputs.push({
      field, label,
      status: !residential ? 'NOT_APPLICABLE' : given !== null ? 'KNOWN' : 'ASSUMED_DEFAULT',
      knownValue: residential && given !== null ? String(given) : null,
      usedValue: !residential ? 'not used for this type'
        : given !== null ? String(given) : `${used} (assumed)`,
      note: !residential ? `Beds/baths do not drive a ${type} layout.`
        : given !== null ? 'Given count — that many rooms drawn.'
          : `${label} UNKNOWN — ${used} assumed so a layout can be drawn. Not a fact about this place.`,
    });
    if (residential && given === null) {
      assumptions.push(`${label} assumed ${used} (${label.toLowerCase()} UNKNOWN, ${type} default).`);
    }
  }
  if (residential && bathsGiven === 0) {
    warnings.push('Baths given as 0 — one bathroom drawn as an explicit assumption.');
    assumptions.push('One bathroom assumed despite baths=0 (implausible as given).');
  }
  if (residential && bedsGiven !== null && bathsGiven !== null && bathsGiven > bedsGiven + 2) {
    warnings.push(`Baths (${bathsGiven}) far exceed beds (${bedsGiven}) — drawn as given, confidence lowered.`);
  }

  /* Plate: footprint, else sqft/levels at an assumed aspect,
   * else the assumed default area. Shape is assumed unless the
   * footprint is known, and says so. */
  let widthM: number; let depthM: number;
  let plateSource: BotBuiltPlan['plate']['source'];
  if (fpUsable) {
    widthM = fp!.widthM; depthM = fp!.depthM; plateSource = 'footprint';
  } else {
    const totalM2 = (sqftGiven ?? defaults.sqft) / SQFT_PER_M2;
    const floorM2 = Math.max(12, totalM2 / levels);
    widthM = r2(Math.sqrt(floorM2 * defaults.aspect));
    depthM = r2(floorM2 / widthM);
    plateSource = sqftGiven !== null ? 'sqft-derived' : 'assumed-default';
    assumptions.push(`Plate shape assumed ${widthM}m x ${depthM}m `
      + `(aspect ${defaults.aspect}:1 for a ${type}; real shape UNKNOWN).`);
  }
  const floorAreaM2 = r1(widthM * depthM);
  const totalAreaM2 = r1(floorAreaM2 * levels);
  if (residential && beds > 0 && totalAreaM2 / beds < 16) {
    warnings.push(`Tight fit: ~${r1(totalAreaM2 / beds)} m2 per bedroom — layout drawn, confidence lowered.`);
  }

  /* Rooms. */
  const rooms: BotBuiltRoom[] = [];
  if (residential) {
    const { ground, upper } = residentialSpecs(
      beds, baths, totalAreaM2,
      bedsGiven !== null ? 'KNOWN_COUNT' : 'ASSUMED_COUNT',
      bathsGiven !== null && bathsGiven > 0 ? 'KNOWN_COUNT' : 'ASSUMED_COUNT',
    );
    if (levels === 1) {
      rooms.push(...layoutLevel([...ground, ...upper], 0, widthM, depthM));
    } else {
      rooms.push(...layoutLevel(ground, 0, widthM, depthM));
      // Upper rooms spread over upper levels; an empty upper level
      // is drawn as open/circulation, never left blank or invented.
      const perLevel: RoomSpec[][] = Array.from({ length: levels - 1 }, () => []);
      upper.forEach((s, i) => perLevel[i % perLevel.length].push(s));
      perLevel.forEach((specs, i) => {
        const list = specs.length > 0 ? specs
          : [{ kind: 'open', label: 'Open floor (use UNKNOWN)', weight: 1, basis: 'TYPE_PROGRAM' as const }];
        rooms.push(...layoutLevel(list, i + 1, widthM, depthM));
      });
    }
  } else {
    const program = ROOM_PROGRAMS[type];
    for (let level = 0; level < levels; level++) {
      rooms.push(...layoutLevel(
        program.map((p) => ({
          kind: p.kind, label: p.label, weight: p.share * 100,
          basis: 'TYPE_PROGRAM' as const,
        })),
        level, widthM, depthM,
      ));
    }
  }
  const roomCounts: Record<string, number> = {};
  for (const r of rooms) roomCounts[r.kind] = (roomCounts[r.kind] ?? 0) + 1;

  /* Confidence: points only for what is actually known, capped.
   * It rates how well-grounded the reconstruction is — never a
   * probability that the real rooms sit where drawn. */
  const breakdown: ConfidencePart[] = [];
  const add = (factor: string, points: number, max: number, note: string) =>
    breakdown.push({ factor, points, max, note });
  add('place type', typeKnown ? 10 : 0, 10,
    typeKnown ? 'Type given.' : 'Type UNKNOWN, assumed — no points.');
  add('footprint', fpUsable ? 30 : 0, 30,
    fpUsable ? 'Real exterior shell known; plate is real.' : 'Footprint UNKNOWN — plate shape assumed.');
  add('floor area', sqftGiven !== null ? 20 : fpUsable ? 12 : 0, 20,
    sqftGiven !== null ? 'Sqft given.' : fpUsable ? 'Area derived from footprint.' : 'Sqft UNKNOWN, assumed default.');
  if (residential) {
    add('bedrooms', bedsGiven !== null ? 20 : 0, 20,
      bedsGiven !== null ? 'Bed count given — room count grounded.' : 'Beds UNKNOWN, assumed count.');
    add('bathrooms', bathsGiven !== null && bathsGiven > 0 ? 15 : 0, 15,
      bathsGiven !== null && bathsGiven > 0 ? 'Bath count given.' : 'Baths UNKNOWN/implausible, assumed.');
  } else {
    add('room program', 20, 20, `Standard ${type} program; beds/baths not applicable.`);
    add('levels', fpUsable || levelsGiven !== null ? 15 : 0, 15,
      fpUsable || levelsGiven !== null ? 'Levels known.' : 'Levels UNKNOWN, assumed 1.');
  }
  add('levels known', residential && (fpUsable || levelsGiven !== null) ? 5 : 0,
    residential ? 5 : 0,
    residential
      ? (fpUsable || levelsGiven !== null ? 'Levels known.' : 'Levels UNKNOWN, assumed 1.')
      : 'Counted above for non-residential.');
  if (sqftMismatch) add('sqft/footprint mismatch', -10, 0, 'Given sqft disagrees with footprint area.');
  if (residential && bedsGiven !== null && bathsGiven !== null && bathsGiven > bedsGiven + 2) {
    add('implausible counts', -5, 0, 'Baths far exceed beds.');
  }
  if (residential && beds > 0 && totalAreaM2 / beds < 16) {
    add('tight fit', -5, 0, 'Very little area per bedroom.');
  }
  /* Ceiling caps the positive evidence; penalties subtract after,
   * so a mismatch still costs even with otherwise-full inputs. */
  const positive = breakdown.reduce((a, p) => a + Math.max(0, p.points), 0);
  const penalties = breakdown.reduce((a, p) => a + Math.min(0, p.points), 0);
  if (positive > RECONSTRUCTION_CEILING) {
    add('reconstruction ceiling', RECONSTRUCTION_CEILING - positive, 0,
      `Capped at ${RECONSTRUCTION_CEILING}: room positions are invented, never certain.`);
  }
  let score = Math.min(positive, RECONSTRUCTION_CEILING) + penalties;
  score = Math.max(5, Math.min(RECONSTRUCTION_CEILING, score));
  const band = score >= 65 ? 'HIGH' : score >= 40 ? 'MEDIUM' : 'LOW';

  const inputsShown = inputs
    .map((i) => i.status === 'NOT_APPLICABLE' ? `${i.label}: n/a`
      : i.status === 'DERIVED' ? `${i.label}: ${i.usedValue}`
        : `${i.label}: ${i.knownValue ?? 'UNKNOWN'}`
          + (i.status === 'ASSUMED_DEFAULT'
            ? ` (drawing assumes ${i.usedValue.replace(' (assumed)', '')})` : ''))
    .join(' · ');

  return {
    built: true,
    plan: {
      status: 'BOT_BUILT', showAsReal: false, reconstruction: true,
      label: BOTBUILT_LABEL, type,
      plate: {
        widthM, depthM, levels, floorAreaM2, totalAreaM2,
        totalSqft: Math.round(totalAreaM2 * SQFT_PER_M2), source: plateSource,
      },
      rooms, roomCounts,
      confidence: {
        score, ceiling: RECONSTRUCTION_CEILING, band,
        meaning: 'How well-grounded this reconstruction is in known inputs. '
          + 'NOT a claim the real rooms are where drawn — positions are simulated.',
        breakdown,
      },
      inputs, assumptions, warnings, inputsShown,
    },
  };
}

/** Honesty guard: a plan that breaks these must never be shown. */
export function botBuiltViolations(plan: BotBuiltPlan): string[] {
  const v: string[] = [];
  if (plan.status !== 'BOT_BUILT' || plan.showAsReal !== false) v.push('claims-real');
  if (!plan.label.includes('BOT_BUILT') || !plan.label.includes('NOT the real')) v.push('unlabelled');
  if (plan.confidence.score > RECONSTRUCTION_CEILING) v.push('confidence-over-ceiling');
  const sum = plan.confidence.breakdown.reduce((a, p) => a + p.points, 0);
  if (sum !== plan.confidence.score && plan.confidence.score > 5) v.push('breakdown-sum');
  for (const i of plan.inputs) {
    if (i.status === 'UNKNOWN' && i.knownValue !== null) v.push(`${i.field}:unknown-has-value`);
    if (i.status === 'ASSUMED_DEFAULT' && i.knownValue !== null) v.push(`${i.field}:assumed-as-known`);
    if (i.status === 'ASSUMED_DEFAULT' && !i.usedValue.includes('assumed')) v.push(`${i.field}:assumed-unflagged`);
  }
  for (let level = 0; level < plan.plate.levels; level++) {
    const area = plan.rooms.filter((r) => r.level === level)
      .reduce((a, r) => a + r.areaM2, 0);
    if (Math.abs(area - plan.plate.floorAreaM2) > plan.plate.floorAreaM2 * 0.02 + 0.5) {
      v.push(`level-${level}:parts-sum`);
    }
    for (const r of plan.rooms.filter((x) => x.level === level)) {
      if (r.xM < -0.01 || r.yM < -0.01
        || r.xM + r.wM > plan.plate.widthM + 0.05
        || r.yM + r.dM > plan.plate.depthM + 0.05) v.push(`${r.id}:out-of-plate`);
    }
  }
  const counted = Object.values(plan.roomCounts).reduce((a, b) => a + b, 0);
  if (counted !== plan.rooms.length) v.push('room-counts-sum');
  return v;
}
