/* Interiors thunk (Lane B, 2027-01-01, base aa50353).
 *
 * Lazy, on-demand tier render for BOT_BUILT interiors — the
 * thunk RendererPaintPanel never had. Creating the thunk loads
 * NOTHING: interiors-realism-pipeline (decide/generate/tier)
 * and interiors-render-model (draw list) resolve through
 * dynamic import only when load() is called, and only in a
 * mode where interiors are active (FreeRoam/Story; LiveEarth
 * and Drone stay INACTIVE_IN_MODE with the loader untouched).
 *
 * TIER HONESTY: buildInteriorsRenderModel defaults claim full
 * TIER_3 capability (PBR + photo texture + lit shadows). A
 * surface must state what it can actually draw; this thunk
 * defaults every capability FALSE, so a labelled-plan surface
 * gets TIER_1_LABELLED_PLAN and can never borrow a lit
 * photo-texture claim it does not render. Only a surface that
 * really draws PBR/photo/lit passes those flags true.
 * BOT_BUILT is capped at TIER_3 by the pipeline; TIER_4 real
 * photo/360 for a generated interior is refused here as
 * NO_DATA, as is TIER_0. showAsReal is always false.
 *
 * DECISION HONESTY: decideInterior runs first. NO_DATA (no
 * verified plan, no usable footprint, no template opt-in)
 * paints nothing and names why. REAL_PUBLIC renders from its
 * verified source elsewhere — this thunk refuses to dress a
 * generated interior as that real place, and says so with its
 * own state instead of a fake NO_DATA. Private homes: the
 * pipeline privacy law rides through decideInterior unchanged.
 * CAN_EXECUTE=false. No fetch, no keys. */
import {
  interiorsPaint, rendererModeDef,
  type InteriorsPaint, type RendererMode,
} from './renderer-paint-20270101';
import type {
  Footprint, InteriorDecision,
} from './interiors-realism-pipeline';
import type {
  InteriorsRenderModel, InteriorsRenderOptions,
} from './interiors-render-model';
import type { PlaceType } from './drone-floorplans';
import type { VerifiedPublicPlan } from './floor-plan-sources';

export const INTERIORS_THUNK_CAN_EXECUTE = false as const;
export const INTERIORS_THUNK_DATE = '2027-01-01' as const;
export const INTERIORS_THUNK_BASE = 'aa50353' as const;
export const NO_DATA = 'NO_DATA' as const;

export type InteriorsThunkState =
  | 'LAZY_NOT_LOADED' | 'INACTIVE_IN_MODE' | 'NO_DATA'
  | 'REAL_PUBLIC_SOURCE' | 'PAINT_READY';

/** What the drawing surface can actually do. All default false:
 *  an unstated capability is an unclaimed tier. */
export interface InteriorSurfaceCapabilities {
  pbrMaterials?: boolean;
  photoTextures?: boolean;
  litWithShadows?: boolean;
}

export interface InteriorsThunkInput {
  mode: RendererMode;
  type: PlaceType;
  footprint?: Footprint | null;
  plan?: VerifiedPublicPlan | null;
  /** Type-only template when no footprint: still BOT_BUILT,
   *  size UNKNOWN named. Default false = honest NO_DATA. */
  allowTypeTemplate?: boolean;
  surface?: InteriorSurfaceCapabilities;
  timeOfDayHour?: number;
  includeFurniture?: boolean;
  loaders?: InteriorsLoaders;
}

export interface InteriorsLoaders {
  pipeline: () => Promise<typeof import('./interiors-realism-pipeline')>;
  render: () => Promise<typeof import('./interiors-render-model')>;
}

export const DEFAULT_INTERIORS_LOADERS: InteriorsLoaders = {
  pipeline: () => import('./interiors-realism-pipeline'),
  render: () => import('./interiors-render-model'),
};

export interface InteriorsThunkResult {
  state: InteriorsThunkState;
  mode: RendererMode;
  lazy: true;
  /** Tier render paint spec; null unless PAINT_READY. */
  data: InteriorsPaint | null;
  decision: InteriorDecision | null;
  label: string;
  reason: string | null;
  loaderCalls: number;
}

export interface InteriorsThunk {
  readonly result: InteriorsThunkResult;
  /** Load pipeline+render models and build the tier render.
   *  Inactive mode: loader never called. Repeat load() is
   *  cached — the models resolve once per thunk instance.
   *  A new place/footprint is a new thunk, never a mutation. */
  load: () => Promise<InteriorsThunkResult>;
  /** Sync thunk for buildRendererPaintPlan once loaded;
   *  null before load / unless PAINT_READY. */
  interiorsThunk: () => InteriorsRenderModel | null;
}

export function createInteriorsThunk(
  input: InteriorsThunkInput,
): InteriorsThunk {
  const loaders = input.loaders ?? DEFAULT_INTERIORS_LOADERS;
  const modeDef = rendererModeDef(input.mode);
  const active = modeDef.activeSections.includes('interiors');
  let loaderCalls = 0;
  let model: InteriorsRenderModel | null = null;
  let cached: Promise<InteriorsThunkResult> | null = null;
  let result: InteriorsThunkResult = active
    ? { state: 'LAZY_NOT_LOADED', mode: input.mode, lazy: true,
        data: null, decision: null,
        label: `Interiors: ${NO_DATA} — lazy loader not resolved`,
        reason: 'tap load: interiors pipeline + tier render load on demand',
        loaderCalls }
    : { state: 'INACTIVE_IN_MODE', mode: input.mode, lazy: true,
        data: null, decision: null,
        label: `Interiors: inactive in ${modeDef.label}, stays lazy`,
        reason: `interiors paint in FreeRoam/Story; ${modeDef.label} `
          + 'never loads the thunk',
        loaderCalls };

  const finish = (r: Omit<InteriorsThunkResult, 'loaderCalls'>) => {
    result = { ...r, loaderCalls };
    return result;
  };

  async function doLoad(): Promise<InteriorsThunkResult> {
    if (!active) return result;
    loaderCalls++;
    const [pipeline, render] = await Promise.all([
      loaders.pipeline(), loaders.render(),
    ]);
    const decision = pipeline.decideInterior({
      type: input.type,
      plan: input.plan ?? null,
      footprint: input.footprint ?? null,
      allowTypeTemplate: input.allowTypeTemplate ?? false,
    });
    if (decision.state === 'REAL_PUBLIC') {
      return finish({
        state: 'REAL_PUBLIC_SOURCE', mode: input.mode, lazy: true,
        data: null, decision,
        label: decision.label,
        reason: 'verified real interior renders from its credited '
          + 'source, not from a BOT_BUILT generation; nothing '
          + 'generated here',
      });
    }
    if (decision.state === 'NO_DATA') {
      return finish({
        state: 'NO_DATA', mode: input.mode, lazy: true,
        data: null, decision,
        label: `Interiors: ${NO_DATA}`,
        reason: decision.reason,
      });
    }
    /* BOT_BUILT: generate from the footprint. A type template
     * with no footprint has no honest size, so generation
     * needs a footprint even when the template was opted in —
     * generateFromFootprint returns null and we say NO_DATA
     * rather than inventing dimensions. */
    const generated = input.footprint
      ? pipeline.generateFromFootprint(input.type, input.footprint)
      : null;
    if (!generated) {
      return finish({
        state: 'NO_DATA', mode: input.mode, lazy: true,
        data: null, decision,
        label: `Interiors: ${NO_DATA} — no usable footprint`,
        reason: 'BOT_BUILT decision but no usable footprint on '
          + 'record; size UNKNOWN, nothing generated at a guessed size',
      });
    }
    const surface = input.surface ?? {};
    const options: InteriorsRenderOptions = {
      pbrMaterials: surface.pbrMaterials ?? false,
      photoTextures: surface.photoTextures ?? false,
      litWithShadows: surface.litWithShadows ?? false,
      timeOfDayHour: input.timeOfDayHour,
      includeFurniture: input.includeFurniture,
    };
    model = render.buildInteriorsRenderModel(generated, options);
    const violations = render.interiorsRenderViolations(model);
    if (violations.length) {
      model = null;
      return finish({
        state: 'NO_DATA', mode: input.mode, lazy: true,
        data: null, decision,
        label: `Interiors: ${NO_DATA} — render model failed honesty guard`,
        reason: violations.join('; '),
      });
    }
    const paint = interiorsPaint(model);
    if (paint.renderKind === 'NO_DATA'
      || paint.renderKind === 'REFUSED_TIER4_FOR_BOT_BUILT') {
      model = null;
      return finish({
        state: 'NO_DATA', mode: input.mode, lazy: true,
        data: null, decision,
        label: `Interiors: ${NO_DATA} — ${paint.tier}`,
        reason: paint.renderKind === 'NO_DATA'
          ? 'TIER_0_NO_DATA: nothing rendered as an interior'
          : 'BOT_BUILT capped at TIER_3; TIER_4 real photo/360 refused',
      });
    }
    return finish({
      state: 'PAINT_READY', mode: input.mode, lazy: true,
      data: paint, decision,
      label: `${paint.label} · ${paint.tier} (${paint.renderKind}) · `
        + `${paint.counts.rooms} rooms · ${paint.counts.openings} openings `
        + '(SIMULATED) · showAsReal=false',
      reason: null,
    });
  }

  return {
    get result() { return result; },
    load: () => (cached ??= doLoad()),
    interiorsThunk: () => (result.state === 'PAINT_READY' ? model : null),
  };
}

/* ------------------------------------------------------------------ */
/* Validator.                                                          */
/* ------------------------------------------------------------------ */

export function interiorsThunkViolations(
  result?: InteriorsThunkResult,
): string[] {
  const v: string[] = [];
  if (INTERIORS_THUNK_CAN_EXECUTE !== false) v.push('execution enabled');
  for (const m of ['LiveEarth', 'Drone'] as const) {
    if (rendererModeDef(m).activeSections.includes('interiors')) {
      v.push(`${m} must not activate interiors`);
    }
  }
  for (const m of ['FreeRoam', 'Story'] as const) {
    if (!rendererModeDef(m).activeSections.includes('interiors')) {
      v.push(`${m} must activate interiors`);
    }
  }
  const results = result ? [result] : [
    createInteriorsThunk({ mode: 'LiveEarth', type: 'building' }).result,
    createInteriorsThunk({ mode: 'FreeRoam', type: 'building' }).result,
  ];
  for (const r of results) {
    if (r.state !== 'PAINT_READY' && r.data !== null) {
      v.push(`${r.state} result carries paint data`);
    }
    if (r.state === 'LAZY_NOT_LOADED' && r.loaderCalls !== 0) {
      v.push('LAZY_NOT_LOADED but loader was called');
    }
    if (r.state === 'INACTIVE_IN_MODE' && r.loaderCalls !== 0) {
      v.push('INACTIVE_IN_MODE but loader was called');
    }
    if (r.state !== 'PAINT_READY' && !r.reason) {
      v.push(`${r.state} with no reason`);
    }
    const d = r.data;
    if (d) {
      if (d.showAsReal !== false) v.push('interior claims real');
      if (d.tier === 'TIER_4_REAL_PHOTO_360') v.push('BOT_BUILT at TIER_4');
      if (d.renderKind === 'NO_DATA'
        || d.renderKind === 'REFUSED_TIER4_FOR_BOT_BUILT') {
        v.push('unrenderable tier marked PAINT_READY');
      }
      if (d.counts.doors + d.counts.windows !== d.counts.openings) {
        v.push('opening counts do not sum');
      }
      if (!d.label.includes('BOT_BUILT')) v.push('paint label not BOT_BUILT');
    }
  }
  return v;
}
