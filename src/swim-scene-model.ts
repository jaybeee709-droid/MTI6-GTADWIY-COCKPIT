/* Swim scene model (Bot13/30 retry, Dec 30 2026).
 *
 * Renderer-agnostic SCENE descriptor for the Free-Roam / Story swim
 * + dive character: camera, water tint/fog, light, effects, audio
 * muffling, breath-meter HUD and the actions the player may take
 * next — as pure data any surface (3D, canvas, 2D) draws the same.
 * No DOM, no React, no fetch, no storage, no Date/random: same
 * input in, same scene out. CAN_EXECUTE=false.
 *
 * REUSED, NOT REBUILT: the swim state machine itself — states,
 * depth windows, oxygen/stamina, transitions, gear/oxygen gating —
 * stays single-home in src/vertical-world-layers.ts (SWIM_MODES /
 * SWIM_TRANSITIONS / swimTransition / SWIM_HONESTY). This module
 * only decides how a given character state LOOKS and SOUNDS.
 * Health damage ids stay in src/freeroam-health.ts; effect names
 * here ('splash', 'bubbles', 'breath-meter', 'surface-gasp',
 * 'wet-clothes') mirror its dive/water effects text, they do not
 * restate health numbers.
 *
 * HONESTY LAW:
 *  - Every scene carries SWIM_SCENE_LABEL + SWIM_HONESTY: this is a
 *    SIMULATED game scene for fictional characters. Water tint,
 *    clarity and current are GAME PRESETS per water kind, never a
 *    claim about any real pool/lake/river/ocean, and never real
 *    diving guidance.
 *  - Unknown water kind = conditions NO_DATA: clarity and
 *    visibility are the string 'NO_DATA', never an invented number
 *    and never 0 (UNKNOWN is never zero). The renderer still gets
 *    a neutral tint + depth fog so the scene can draw, labelled
 *    as unknown.
 *  - Junk input is sanitized, never trusted and never thrown on:
 *    unknown state, NaN/negative/over-cap depth, out-of-range
 *    meters all clamp to the state machine's own windows and each
 *    fix is named in `corrections`.
 *  - Next actions are computed by ASKING swimTransition, so the
 *    scene can never offer a move the state machine would refuse
 *    (no land→dive teleport, no scuba without gear, no dive on
 *    low oxygen); refused actions stay visible, faded, with the
 *    refusal reason — availability law, not hidden buttons.
 *  - Breath meter is never colour-only: icon + text + percent
 *    ride along (vision accessibility), and eye-comfort caps blur.
 */
import {
  SWIM_HONESTY, SWIM_TRANSITIONS, initialSwim, swimMode,
  swimTransition, type SwimCharacter, type SwimContext,
  type SwimState,
} from './vertical-world-layers';

export const SWIM_SCENE_CAN_EXECUTE = false as const;
export const SWIM_SCENE_DATE = '2026-12-30' as const;
export const SWIM_SCENE_LABEL =
  'SIMULATED swim scene — game model, not real water conditions';
export const NO_DATA = 'NO_DATA' as const;

/* ------------------------------------------------------------------ */
/* Water kinds: game presets, not measurements. `unknown` keeps      */
/* clarity/visibility NO_DATA — a preset number there would be a     */
/* fabricated condition.                                             */
/* ------------------------------------------------------------------ */

export type SwimWaterKind = 'pool' | 'lake' | 'river' | 'ocean' | 'unknown';

export interface SwimWaterDef {
  kind: SwimWaterKind;
  label: string;
  /** Renderer tint token (MTI6 navy/cyan family). */
  tint: string;
  /** Game-preset clarity in metres; null = NO_DATA (unknown). */
  clarityM: number | null;
  /** Game current strength 0..1 (drift the renderer may show). */
  current: number;
  conditionsTruth: 'GAME_PRESET' | 'NO_DATA';
}

export const SWIM_WATER_KINDS: SwimWaterDef[] = [
  { kind: 'pool', label: 'Pool (game preset)', tint: '#0e5a72', clarityM: 25, current: 0, conditionsTruth: 'GAME_PRESET' },
  { kind: 'lake', label: 'Lake (game preset)', tint: '#0d4a56', clarityM: 8, current: 0.05, conditionsTruth: 'GAME_PRESET' },
  { kind: 'river', label: 'River (game preset)', tint: '#0f5266', clarityM: 6, current: 0.45, conditionsTruth: 'GAME_PRESET' },
  { kind: 'ocean', label: 'Ocean (game preset)', tint: '#0a3d63', clarityM: 18, current: 0.25, conditionsTruth: 'GAME_PRESET' },
  { kind: 'unknown', label: 'Water kind unknown — conditions NO_DATA', tint: '#14324a', clarityM: null, current: 0, conditionsTruth: 'NO_DATA' },
];

export const swimWater = (kind: SwimWaterKind): SwimWaterDef =>
  SWIM_WATER_KINDS.find((w) => w.kind === kind)!;

export type SwimTimeOfDay = 'day' | 'dusk' | 'night';
const LIGHT_BASE: Record<SwimTimeOfDay, number> = { day: 1, dusk: 0.55, night: 0.22 };

/* ------------------------------------------------------------------ */
/* Scene shape                                                         */
/* ------------------------------------------------------------------ */

export type SwimCameraMode =
  | 'LAND' | 'SURFACE' | 'HALF_SUBMERGED' | 'UNDERWATER' | 'RESCUE';

export type BreathBand = 'HIDDEN' | 'OK' | 'LOW' | 'CRITICAL';

export interface SwimSceneAction {
  to: SwimState;
  label: string;
  /** True only when swimTransition would accept it right now. */
  enabled: boolean;
  /** Mode blurb when enabled; the refusal reason when faded. */
  reason: string;
}

export interface SwimSceneLayer {
  id: 'sky' | 'surface' | 'underwater' | 'floor' | 'hud';
  label: string;
  visible: boolean;
  opacity: number; // 0..1
}

export interface SwimScene {
  label: string;
  honesty: string;
  canExecute: false;
  date: typeof SWIM_SCENE_DATE;
  context: SwimContext;
  state: SwimState;
  stateLabel: string;
  depthM: number;
  oxygenPct: number;
  staminaPct: number;
  eyeComfort: boolean;
  water: {
    kind: SwimWaterKind;
    label: string;
    tint: string;
    clarityM: number | typeof NO_DATA;
    current: number;
    conditionsTruth: 'GAME_PRESET' | 'NO_DATA';
  };
  camera: {
    mode: SwimCameraMode;
    /** Metres above the surface; negative = below it. */
    heightAboveSurfaceM: number;
    pitchDeg: number;
    fovDeg: number;
  };
  atmosphere: {
    fogColor: string;
    fogDensity: number; // 0..1, game depth fog
    visibilityM: number | typeof NO_DATA;
    lightLevel: number; // 0..1
    caustics: number; // 0..1 surface light pattern strength
    blurPx: number;
    vignette: number; // 0..1
  };
  audio: {
    /** 0 = clear air, 1 = fully muffled underwater. */
    muffle: number;
    splash: boolean;
    bubbles: boolean;
    gasp: boolean;
  };
  breathMeter: {
    visible: boolean;
    pct: number;
    band: BreathBand;
    icon: string;
    text: string;
  };
  effects: string[];
  layers: SwimSceneLayer[];
  actions: SwimSceneAction[];
  warnings: string[];
  /** Every input fix applied, named. Empty = input was clean. */
  corrections: string[];
}

export interface SwimSceneInput {
  character?: Partial<SwimCharacter> | null;
  waterKind?: string;
  timeOfDay?: string;
  eyeComfort?: boolean;
}

const r2 = (n: number) => Math.round(n * 100) / 100;
const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));
const isState = (v: unknown): v is SwimState =>
  typeof v === 'string' && v in SWIM_TRANSITIONS;

/** Sanitize a (possibly junk) character into the state machine's
 *  own windows. Defaults come from initialSwim, never invented. */
function sanitizeCharacter(
  raw: Partial<SwimCharacter> | null | undefined,
  corrections: string[],
): SwimCharacter {
  const base = initialSwim(
    raw?.context === 'STORY' ? 'STORY' : 'FREE_ROAM');
  if (raw?.context !== undefined
      && raw.context !== 'FREE_ROAM' && raw.context !== 'STORY') {
    corrections.push(`context ${String(raw.context)} unknown → FREE_ROAM`);
  }
  let state: SwimState = base.state;
  if (raw?.state !== undefined) {
    if (isState(raw.state)) state = raw.state;
    else corrections.push(`state ${String(raw.state)} unknown → ON_LAND`);
  }
  const mode = swimMode(state);
  const num = (v: unknown, fallback: number, name: string): number => {
    if (v === undefined) return fallback;
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      corrections.push(`${name} not a finite number → ${fallback}`);
      return fallback;
    }
    return v;
  };
  const rawDepth = num(raw?.depth, base.depth, 'depth');
  const depth = clamp(rawDepth, mode.depthMin, mode.depthMax);
  if (depth !== rawDepth) {
    corrections.push(
      `depth ${rawDepth} m outside ${state} window `
      + `${mode.depthMin}–${mode.depthMax} m → ${depth} m`);
  }
  const meter = (v: unknown, name: string): number => {
    const n = num(v, 100, name);
    const c = clamp(n, 0, 100);
    if (c !== n) corrections.push(`${name} ${n} outside 0–100 → ${c}`);
    return r2(c);
  };
  return {
    ...base, state, depth: r2(depth),
    oxygen: meter(raw?.oxygen, 'oxygen'),
    stamina: meter(raw?.stamina, 'stamina'),
    scubaGear: raw?.scubaGear === true,
    breathMeter: !mode.breathesAir,
    log: Array.isArray(raw?.log) ? raw.log : [],
  };
}

const CAMERA_MODE: Record<SwimState, SwimCameraMode> = {
  ON_LAND: 'LAND', WADING: 'SURFACE', SURFACE_SWIM: 'SURFACE',
  SNORKEL: 'HALF_SUBMERGED', FREE_DIVE: 'UNDERWATER',
  SCUBA: 'UNDERWATER', SURFACING: 'UNDERWATER', EXHAUSTED: 'RESCUE',
};

/** Build the scene for a character + water preset. Pure. */
export function buildSwimScene(input: SwimSceneInput = {}): SwimScene {
  const corrections: string[] = [];
  const c = sanitizeCharacter(input.character, corrections);
  const mode = swimMode(c.state);

  let waterKind: SwimWaterKind = 'unknown';
  if (input.waterKind !== undefined) {
    const k = String(input.waterKind).toLowerCase();
    if (SWIM_WATER_KINDS.some((w) => w.kind === k)) {
      waterKind = k as SwimWaterKind;
    } else {
      corrections.push(`waterKind ${String(input.waterKind)} unknown → NO_DATA conditions`);
    }
  }
  const water = swimWater(waterKind);

  let timeOfDay: SwimTimeOfDay = 'day';
  if (input.timeOfDay !== undefined) {
    if (input.timeOfDay === 'day' || input.timeOfDay === 'dusk'
        || input.timeOfDay === 'night') {
      timeOfDay = input.timeOfDay;
    } else {
      corrections.push(`timeOfDay ${String(input.timeOfDay)} unknown → day`);
    }
  }
  const eyeComfort = input.eyeComfort === true;
  const depth = c.depth;
  const submerged = !mode.breathesAir;

  /* Atmosphere: light + caustics fade with depth (game curve);
   * visibility only exists when clarity is a known preset. */
  const lightLevel = r2(LIGHT_BASE[timeOfDay] * Math.exp(-depth / 18));
  const visibilityM: number | typeof NO_DATA = water.clarityM === null
    ? NO_DATA
    : r2(Math.max(1, water.clarityM
        * (submerged ? Math.exp(-depth / 30) : 1)
        * (0.35 + 0.65 * LIGHT_BASE[timeOfDay])));
  const blurCap = eyeComfort ? 2 : 6;
  const blurPx = r2(Math.min(blurCap, submerged ? 1 + depth * 0.15 : 0));

  const cameraMode = CAMERA_MODE[c.state];
  const heightAboveSurfaceM = r2(
    c.state === 'ON_LAND' ? 1.7
    : c.state === 'WADING' ? 1.2
    : c.state === 'SURFACE_SWIM' ? 0.35
    : c.state === 'SNORKEL' ? 0.1
    : c.state === 'EXHAUSTED' ? 0.5
    : -depth);

  const band: BreathBand = !submerged ? 'HIDDEN'
    : c.oxygen < 10 ? 'CRITICAL' : c.oxygen < 25 ? 'LOW' : 'OK';
  const breathMeter = {
    visible: submerged,
    pct: c.oxygen,
    band,
    icon: band === 'CRITICAL' ? '⚠' : band === 'LOW' ? '◐' : '●',
    text: !submerged
      ? 'Breathing surface air'
      : `Breath ${Math.round(c.oxygen)}%`
        + (band === 'CRITICAL' ? ' — surface now (game)'
          : band === 'LOW' ? ' — breath low (game)' : ''),
  };

  const effects: string[] = [];
  if (c.state === 'WADING' || c.state === 'SURFACE_SWIM') {
    effects.push('splash', 'wake', 'wet-clothes');
  }
  if (c.state === 'SNORKEL') effects.push('splash', 'wet-clothes');
  if (submerged) effects.push('bubbles', 'breath-meter', 'muffled-sound', 'wet-clothes');
  if (c.state === 'SURFACING') effects.push('surface-gasp');
  if (c.state === 'EXHAUSTED') effects.push('rescue');

  const warnings: string[] = [];
  if (band === 'LOW') warnings.push('Breath low — surface now (game)');
  if (band === 'CRITICAL') warnings.push('Breath critical — rescue risk (game)');
  if (c.state === 'SURFACE_SWIM' && c.stamina < 20) {
    warnings.push('Stamina low — head for shore (game)');
  }
  if (water.conditionsTruth === 'NO_DATA' && c.state !== 'ON_LAND') {
    warnings.push('Water conditions NO_DATA — preset unknown, not measured');
  }

  /* Actions: ask the state machine; faded + reason when refused. */
  const actions: SwimSceneAction[] = SWIM_TRANSITIONS[c.state].map((to) => {
    const verdict = swimTransition(c, to);
    return {
      to, label: swimMode(to).label,
      enabled: verdict.ok, reason: verdict.reason,
    };
  });

  const inWater = c.state !== 'ON_LAND';
  const layers: SwimSceneLayer[] = [
    { id: 'sky', label: 'Sky', visible: !submerged, opacity: submerged ? 0 : 1 },
    { id: 'surface', label: 'Water surface', visible: inWater, opacity: inWater ? (submerged ? 0.35 : 0.8) : 0 },
    { id: 'underwater', label: 'Underwater', visible: inWater, opacity: submerged ? 1 : inWater ? 0.45 : 0 },
    { id: 'floor', label: 'Water floor', visible: inWater, opacity: inWater ? r2(clamp(lightLevel, 0.1, 0.9)) : 0 },
    { id: 'hud', label: 'HUD (breath meter, warnings)', visible: true, opacity: 1 },
  ];

  return {
    label: SWIM_SCENE_LABEL,
    honesty: SWIM_HONESTY,
    canExecute: false,
    date: SWIM_SCENE_DATE,
    context: c.context,
    state: c.state,
    stateLabel: mode.label,
    depthM: depth,
    oxygenPct: c.oxygen,
    staminaPct: c.stamina,
    eyeComfort,
    water: {
      kind: water.kind, label: water.label, tint: water.tint,
      clarityM: water.clarityM === null ? NO_DATA : water.clarityM,
      current: water.current,
      conditionsTruth: water.conditionsTruth,
    },
    camera: {
      mode: cameraMode,
      heightAboveSurfaceM,
      pitchDeg: c.state === 'SNORKEL' ? -25
        : c.state === 'SURFACING' ? 30
        : submerged ? -5 : 0,
      fovDeg: submerged ? 70 : 60,
    },
    atmosphere: {
      fogColor: water.tint,
      fogDensity: r2(submerged ? clamp(0.25 + depth / 60, 0, 0.9)
        : inWater ? 0.08 : 0),
      visibilityM,
      lightLevel,
      caustics: r2(inWater ? clamp(lightLevel * Math.exp(-depth / 12), 0, 1) : 0),
      blurPx,
      vignette: r2(band === 'CRITICAL' ? 0.7 : band === 'LOW' ? 0.4
        : submerged ? 0.2 : 0),
    },
    audio: {
      muffle: submerged ? 0.85 : c.state === 'SNORKEL' ? 0.4 : 0,
      splash: effects.includes('splash'),
      bubbles: effects.includes('bubbles'),
      gasp: effects.includes('surface-gasp'),
    },
    breathMeter,
    effects,
    layers,
    actions,
    warnings,
    corrections,
  };
}

/** Convenience: scene straight from a live SwimCharacter. */
export const swimSceneForCharacter = (
  character: SwimCharacter,
  opts: Omit<SwimSceneInput, 'character'> = {},
): SwimScene => buildSwimScene({ ...opts, character });

/** Invariant audit — a scene that fails here must not render. */
export function swimSceneViolations(scene: SwimScene): string[] {
  const bad: string[] = [];
  if (scene.label !== SWIM_SCENE_LABEL) bad.push('missing-simulated-label');
  if (!scene.honesty.includes('not a dive computer')) bad.push('missing-honesty');
  if (scene.canExecute !== false) bad.push('can-execute-not-false');
  const mode = swimMode(scene.state);
  if (scene.depthM < mode.depthMin || scene.depthM > mode.depthMax) {
    bad.push('depth-outside-state-window');
  }
  for (const [name, v] of [
    ['oxygenPct', scene.oxygenPct], ['staminaPct', scene.staminaPct],
  ] as const) {
    if (!(v >= 0 && v <= 100)) bad.push(`${name}-outside-0-100`);
  }
  const a = scene.atmosphere;
  for (const [name, v] of [
    ['fogDensity', a.fogDensity], ['lightLevel', a.lightLevel],
    ['caustics', a.caustics], ['vignette', a.vignette],
    ['muffle', scene.audio.muffle],
  ] as const) {
    if (!(v >= 0 && v <= 1)) bad.push(`${name}-outside-0-1`);
  }
  if (a.blurPx > (scene.eyeComfort ? 2 : 6)) bad.push('blur-over-cap');
  if (scene.water.conditionsTruth === 'NO_DATA'
      && (scene.water.clarityM !== NO_DATA || a.visibilityM !== NO_DATA)) {
    bad.push('unknown-water-invented-conditions');
  }
  if (scene.breathMeter.visible === mode.breathesAir) {
    bad.push('breath-meter-visibility-mismatch');
  }
  if (scene.breathMeter.visible && !scene.breathMeter.text.includes('%')) {
    bad.push('breath-meter-colour-only');
  }
  const order = ['sky', 'surface', 'underwater', 'floor', 'hud'];
  if (scene.layers.map((l) => l.id).join() !== order.join()) {
    bad.push('layer-order');
  }
  for (const act of scene.actions) {
    if (!SWIM_TRANSITIONS[scene.state].includes(act.to)) {
      bad.push(`action-not-a-transition:${act.to}`);
    }
    if (!act.reason) bad.push(`action-without-reason:${act.to}`);
  }
  if (scene.state === 'ON_LAND'
      && scene.actions.some((x) => x.to === 'FREE_DIVE' && x.enabled)) {
    bad.push('land-to-dive-teleport');
  }
  return bad;
}
