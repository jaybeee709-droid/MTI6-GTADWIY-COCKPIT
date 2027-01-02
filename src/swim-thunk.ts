/* Swim thunk (Lane K, 2027-01-01, base c32cb4ef).
 *
 * Lazy, on-demand SIMULATED swim scene — the thunk counterpart
 * of interiors-thunk for the section RendererPaintPanel still
 * leaves LAZY_NOT_LOADED. Creating the thunk loads NOTHING:
 * swim-scene-model (which pulls the vertical-world-layers
 * state machine) resolves through dynamic import only when
 * load() is called, and only in a mode where swim is active
 * (FreeRoam/Story; LiveEarth and Drone stay INACTIVE_IN_MODE
 * with the loader untouched).
 *
 * HONESTY: the scene is a game model, never real water
 * conditions — SWIM_SCENE_LABEL + SWIM_HONESTY ride through
 * swimPaint unchanged. Unknown water kind keeps clarity and
 * visibility NO_DATA (never an invented number, never 0).
 * Junk character input is sanitized by buildSwimScene and its
 * corrections ride through in the paint, named, not hidden.
 * A scene failing swimSceneViolations paints nothing: NO_DATA
 * with the violations named. Refused next actions stay faded
 * with the state machine's refusal reason (availability law).
 * CAN_EXECUTE=false. No fetch, no keys, no storage. */
import {
  rendererModeDef, swimPaint,
  type RendererMode, type SwimPaint,
} from './renderer-paint-20270101';
import type {
  SwimScene, SwimSceneInput,
} from './swim-scene-model';

export const SWIM_THUNK_CAN_EXECUTE = false as const;
export const SWIM_THUNK_DATE = '2027-01-01' as const;
export const SWIM_THUNK_BASE = 'c32cb4ef' as const;
export const NO_DATA = 'NO_DATA' as const;

export type SwimThunkState =
  | 'LAZY_NOT_LOADED' | 'INACTIVE_IN_MODE' | 'NO_DATA' | 'PAINT_READY';

export interface SwimLoaders {
  scene: () => Promise<typeof import('./swim-scene-model')>;
}

export const DEFAULT_SWIM_LOADERS: SwimLoaders = {
  scene: () => import('./swim-scene-model'),
};

export interface SwimThunkInput extends SwimSceneInput {
  mode: RendererMode;
  loaders?: SwimLoaders;
}

export interface SwimThunkResult {
  state: SwimThunkState;
  mode: RendererMode;
  lazy: true;
  /** Swim paint spec; null unless PAINT_READY. */
  data: SwimPaint | null;
  label: string;
  reason: string | null;
  loaderCalls: number;
}

export interface SwimThunk {
  readonly result: SwimThunkResult;
  /** Load the swim scene model and build the scene. Inactive
   *  mode: loader never called. Repeat load() is cached — the
   *  model resolves once per thunk instance. A new character
   *  state is a new thunk, never a mutation. */
  load: () => Promise<SwimThunkResult>;
  /** Sync thunk for buildRendererPaintPlan once loaded;
   *  null before load / unless PAINT_READY. */
  swimThunk: () => SwimScene | null;
}

export function createSwimThunk(input: SwimThunkInput): SwimThunk {
  const loaders = input.loaders ?? DEFAULT_SWIM_LOADERS;
  const modeDef = rendererModeDef(input.mode);
  const active = modeDef.activeSections.includes('swim');
  let loaderCalls = 0;
  let scene: SwimScene | null = null;
  let cached: Promise<SwimThunkResult> | null = null;
  let result: SwimThunkResult = active
    ? { state: 'LAZY_NOT_LOADED', mode: input.mode, lazy: true,
        data: null,
        label: `Swim scene (SIMULATED): ${NO_DATA} — lazy loader not resolved`,
        reason: 'tap load: swim scene model loads on demand',
        loaderCalls }
    : { state: 'INACTIVE_IN_MODE', mode: input.mode, lazy: true,
        data: null,
        label: `Swim scene: inactive in ${modeDef.label}, stays lazy`,
        reason: `swim paints in FreeRoam/Story; ${modeDef.label} `
          + 'never loads the thunk',
        loaderCalls };

  const finish = (r: Omit<SwimThunkResult, 'loaderCalls'>) => {
    result = { ...r, loaderCalls };
    return result;
  };

  async function doLoad(): Promise<SwimThunkResult> {
    if (!active) return result;
    loaderCalls++;
    const mod = await loaders.scene();
    const built = mod.buildSwimScene({
      character: input.character,
      waterKind: input.waterKind,
      timeOfDay: input.timeOfDay,
      eyeComfort: input.eyeComfort,
    });
    const violations = mod.swimSceneViolations(built);
    if (violations.length) {
      return finish({
        state: 'NO_DATA', mode: input.mode, lazy: true, data: null,
        label: `Swim scene: ${NO_DATA} — scene failed honesty guard`,
        reason: violations.join('; '),
      });
    }
    scene = built;
    const paint = swimPaint(built);
    return finish({
      state: 'PAINT_READY', mode: input.mode, lazy: true, data: paint,
      label: `${paint.label} · ${paint.stateLabel} · `
        + `water ${paint.waterKind} (${paint.conditionsTruth}) · `
        + `${paint.counts.enabled}/${paint.counts.actions} actions enabled`,
      reason: null,
    });
  }

  return {
    get result() { return result; },
    load: () => (cached ??= doLoad()),
    swimThunk: () => (result.state === 'PAINT_READY' ? scene : null),
  };
}

/* ------------------------------------------------------------------ */
/* Validator.                                                          */
/* ------------------------------------------------------------------ */

export function swimThunkViolations(result?: SwimThunkResult): string[] {
  const v: string[] = [];
  if (SWIM_THUNK_CAN_EXECUTE !== false) v.push('execution enabled');
  for (const m of ['LiveEarth', 'Drone'] as const) {
    if (rendererModeDef(m).activeSections.includes('swim')) {
      v.push(`${m} must not activate swim`);
    }
  }
  for (const m of ['FreeRoam', 'Story'] as const) {
    if (!rendererModeDef(m).activeSections.includes('swim')) {
      v.push(`${m} must activate swim`);
    }
  }
  const results = result ? [result] : [
    createSwimThunk({ mode: 'LiveEarth' }).result,
    createSwimThunk({ mode: 'FreeRoam' }).result,
  ];
  for (const r of results) {
    if (r.state !== 'PAINT_READY' && r.data !== null) {
      v.push(`${r.state} result carries paint data`);
    }
    if ((r.state === 'LAZY_NOT_LOADED' || r.state === 'INACTIVE_IN_MODE')
      && r.loaderCalls !== 0) {
      v.push(`${r.state} but loader was called`);
    }
    if (r.state !== 'PAINT_READY' && !r.reason) {
      v.push(`${r.state} with no reason`);
    }
    const d = r.data;
    if (d) {
      if (!d.label.includes('SIMULATED')) v.push('swim label not SIMULATED');
      if (!d.honesty.includes('not a dive computer')) {
        v.push('swim honesty missing');
      }
      if (d.counts.enabled + d.counts.faded !== d.counts.actions) {
        v.push('swim action counts do not sum');
      }
      if (d.waterKind === 'unknown'
        && (d.clarityM !== NO_DATA || d.visibilityM !== NO_DATA)) {
        v.push('unknown water must be NO_DATA, never a number');
      }
      for (const f of d.actions.faded) {
        if (!f.reason) v.push(`faded action ${f.to} without reason`);
      }
    }
  }
  return v;
}
