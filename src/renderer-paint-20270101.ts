/* Renderer paint plan (Lane C, 2027-01-01, base de58e6f).
 *
 * One pure, renderer-agnostic paint plan over the models that
 * already exist — nothing here draws, fetches, or executes:
 *   transport marker/popup  src/transport-paint-model.ts
 *                           src/transport-popup-model.ts
 *   swim state -> scene     src/swim-scene-model.ts
 *                           (state machine: vertical-world-layers)
 *   interiors tier render   src/interiors-render-model.ts
 *                           (tiers: interiors-realism-pipeline)
 *   Angel QA                src/angel-qa-streaming.ts (RQ5-gated)
 *
 * AUDIT at de58e6f (grep of src/ static + dynamic imports):
 * transport-paint-model, transport-popup-model, swim-scene-model,
 * interiors-render-model and floorplan-render-model had ZERO src/
 * importers — built, tested, never reaching a surface. This module
 * is their first importer, and only through LAZY dynamic-import
 * loaders below; it is itself unimported until the integrator
 * wires a panel, so no surface claim is made here.
 * angel-qa-streaming is imported by src/VerticalWorldPanel.tsx
 * (STREAMING_RATIONALE + QA_CHECK_KINDS only); its assignments are
 * PLANNED_NOT_ACTIVATED behind OWNER_RULING_RQ5.
 * A-N: src/an-consumers-audit.ts snapshot (4bac5fd) re-grepped at
 * de58e6f — importer map UNCHANGED (see AN_SURFACE_WIRING).
 *
 * LAZY LAW: every section is a thunk the caller supplies (or a
 * loader below). A section inactive in the current mode, or with
 * no thunk supplied, NEVER calls it: state LAZY_NOT_LOADED /
 * INACTIVE_IN_MODE, data null. The popup thunk runs only when a
 * painted marker is actually selected.
 *
 * NO_DATA LAW: a missing/empty model is NO_DATA with a named
 * reason — never 0 vehicles, never a blank popup, never an
 * invented interior/swim condition. Counts count what painted;
 * they never claim what exists in the world.
 * CAN_EXECUTE=false. Mode labels: LiveEarth / FreeRoam / Story /
 * Drone — real observed paint never mixes into Story. */
import { AN_MODULE_CONSUMERS } from './an-consumers-audit';
import type { TransportMarker, TransportPaintPlan }
  from './transport-paint-model';
import type { TransportPopup } from './transport-popup-model';
import type { SwimScene } from './swim-scene-model';
import type { InteriorsRenderModel } from './interiors-render-model';
import type { RealismTier } from './interiors-realism-pipeline';

export const RENDERER_PAINT_CAN_EXECUTE = false as const;
export const RENDERER_PAINT_DATE = '2027-01-01' as const;
export const RENDERER_PAINT_BASE = 'de58e6f' as const;
export const NO_DATA = 'NO_DATA' as const;

/* ------------------------------------------------------------------ */
/* Modes. Sections active per mode; everything else stays lazy.       */
/* ------------------------------------------------------------------ */

export type RendererMode = 'LiveEarth' | 'FreeRoam' | 'Story' | 'Drone';
export type PaintSectionId = 'transport' | 'swim' | 'interiors' | 'angelQa';

export interface RendererModeDef {
  mode: RendererMode;
  label: string;
  reality: 'REAL' | 'FICTIONAL' | 'MIXED_LABELLED';
  /** Sections whose thunk may run in this mode (angelQa never runs). */
  activeSections: readonly PaintSectionId[];
  note: string;
}

export const RENDERER_MODES: readonly RendererModeDef[] = [
  { mode: 'LiveEarth', label: 'LiveEarth', reality: 'REAL',
    activeSections: ['transport'],
    note: 'Real Earth: observed transport paint only; satellite picture dated, never live video.' },
  { mode: 'FreeRoam', label: 'FreeRoam', reality: 'MIXED_LABELLED',
    activeSections: ['transport', 'swim', 'interiors'],
    note: 'Character roams the labelled world: real transport paint, SIMULATED swim, BOT_BUILT interiors — each labelled, never blended.' },
  { mode: 'Story', label: 'Story', reality: 'FICTIONAL',
    activeSections: ['swim', 'interiors'],
    note: 'Fictional: swim + interiors only. Real observed transport paint is never mixed into Story.' },
  { mode: 'Drone', label: 'Drone', reality: 'REAL',
    activeSections: ['transport'],
    note: 'Aerial real Earth: transport paint from above; swim/interiors stay lazy until landed/entered.' },
];

export const rendererModeDef = (mode: RendererMode): RendererModeDef =>
  RENDERER_MODES.find((m) => m.mode === mode) ?? RENDERER_MODES[0];

/* ------------------------------------------------------------------ */
/* Lazy loaders — the ONLY runtime references to the paint models.    */
/* Calling one is the integrator's explicit, per-section decision.    */
/* ------------------------------------------------------------------ */

export const RENDERER_PAINT_LAZY_LOADERS = {
  transportPaint: () => import('./transport-paint-model'),
  transportPopup: () => import('./transport-popup-model'),
  swimScene: () => import('./swim-scene-model'),
  interiorsRender: () => import('./interiors-render-model'),
  angelQa: () => import('./angel-qa-streaming'),
} as const;

/** Renderer-model importer audit at de58e6f (before this module). */
export interface RendererModelAuditRow {
  module: string;
  surfaceImportersAtBase: readonly string[];
  statusAtBase: 'UNIMPORTED' | 'PANEL_CHAIN_PARTIAL';
  nowLazyVia: string;
  owed: string;
}

export const RENDERER_MODEL_AUDIT: readonly RendererModelAuditRow[] = [
  { module: 'transport-paint-model', surfaceImportersAtBase: [],
    statusAtBase: 'UNIMPORTED', nowLazyVia: 'RENDERER_PAINT_LAZY_LOADERS.transportPaint',
    owed: 'globe/map surface paints markers+routes from buildTransportPaint' },
  { module: 'transport-popup-model', surfaceImportersAtBase: [],
    statusAtBase: 'UNIMPORTED', nowLazyVia: 'RENDERER_PAINT_LAZY_LOADERS.transportPopup',
    owed: 'marker tap opens buildTransportPopup rows (NO_DATA fields shown, never blank)' },
  { module: 'swim-scene-model', surfaceImportersAtBase: [],
    statusAtBase: 'UNIMPORTED', nowLazyVia: 'RENDERER_PAINT_LAZY_LOADERS.swimScene',
    owed: 'FreeRoam/Story scene draws buildSwimScene (VerticalWorldPanel today shows state machine only)' },
  { module: 'interiors-render-model', surfaceImportersAtBase: [],
    statusAtBase: 'UNIMPORTED', nowLazyVia: 'RENDERER_PAINT_LAZY_LOADERS.interiorsRender',
    owed: 'walk-inside surface draws buildInteriorsRenderModel at its assigned tier' },
  { module: 'floorplan-render-model', surfaceImportersAtBase: [],
    statusAtBase: 'UNIMPORTED', nowLazyVia: 'not loaded here (2D plan companion)',
    owed: 'TIER_1 labelled-plan surface' },
  { module: 'angel-qa-streaming', surfaceImportersAtBase: ['src/VerticalWorldPanel.tsx'],
    statusAtBase: 'PANEL_CHAIN_PARTIAL', nowLazyVia: 'RENDERER_PAINT_LAZY_LOADERS.angelQa',
    owed: 'assignments stay PLANNED_NOT_ACTIVATED until owner ruling RQ5; panel shows rationale+check kinds only' },
];

/* ------------------------------------------------------------------ */
/* A-N surface wiring table. Derived from an-consumers-audit (single  */
/* home), re-grepped at de58e6f: importer map unchanged. WIRED means  */
/* a rendered surface imports the module directly — today none do.   */
/* ------------------------------------------------------------------ */

export type AnWiring = 'WIRED' | 'PANEL_CHAIN' | 'INVENTORY_ONLY' | 'UNWIRED';

export interface AnWiringRow {
  lane: string;
  module: string;
  wiring: AnWiring;
  importers: readonly string[];
  evidence: string;
  owed: string;
}

const AN_WIRING_OF = {
  WIRED: 'WIRED',
  PANEL_CHAIN: 'PANEL_CHAIN',
  INVENTORY_ONLY: 'INVENTORY_ONLY',
  UNIMPORTED: 'UNWIRED',
} as const;

export const AN_SURFACE_WIRING: readonly AnWiringRow[] =
  AN_MODULE_CONSUMERS.map((x) => ({
    lane: x.lane,
    module: x.module,
    wiring: AN_WIRING_OF[x.status],
    importers: x.importers,
    evidence: `grep src/ at ${RENDERER_PAINT_BASE}: `
      + (x.importers.length ? x.importers.join(', ') : 'no importers')
      + ` — ${x.chain}`,
    owed: x.owed,
  }));

export function anWiringCensus() {
  const by = (w: AnWiring) =>
    AN_SURFACE_WIRING.filter((r) => r.wiring === w).length;
  return {
    total: AN_SURFACE_WIRING.length,
    wired: by('WIRED'),
    panelChain: by('PANEL_CHAIN'),
    inventoryOnly: by('INVENTORY_ONLY'),
    unwired: by('UNWIRED'),
  };
}

/* ------------------------------------------------------------------ */
/* Section paint derivations (pure; model in, paint spec out).        */
/* ------------------------------------------------------------------ */

export type SectionState =
  | 'PAINT_READY' | 'NO_DATA' | 'LAZY_NOT_LOADED'
  | 'INACTIVE_IN_MODE' | 'RQ5_GATED';

export interface PaintSection<T> {
  id: PaintSectionId;
  state: SectionState;
  lazy: true;
  label: string;
  data: T | null;
  /** Named reason whenever state is not PAINT_READY; else null. */
  reason: string | null;
}

const section = <T>(id: PaintSectionId, state: SectionState,
  label: string, data: T | null, reason: string | null): PaintSection<T> =>
  ({ id, state, lazy: true, label, data, reason });

/* --- transport marker + popup --- */

export interface MarkerPaint {
  id: string; lat: number; lon: number;
  freshness: TransportMarker['freshness'];
  positionTruth: TransportMarker['positionTruth'];
  style: TransportMarker['style'];
  headingDeg: number | null; // null = NO_DATA heading, unrotated icon
  tether: TransportMarker['tether'];
  label: string; clickable: true;
}

export const markerPaint = (mk: TransportMarker): MarkerPaint => ({
  id: mk.id, lat: mk.lat, lon: mk.lon, freshness: mk.freshness,
  positionTruth: mk.positionTruth, style: mk.style,
  headingDeg: mk.headingDeg, tether: mk.tether,
  label: mk.label, clickable: true,
});

export interface PopupPaint {
  title: string;
  rows: TransportPopup['rows'];
  counts: { fields: number; valued: number; noData: number };
  strippedFields: string[]; // names only, never values
}

export const popupPaint = (p: TransportPopup): PopupPaint => ({
  title: p.title,
  rows: p.rows,
  counts: {
    fields: p.rows.length,
    valued: p.rows.length - p.noDataFields.length,
    noData: p.noDataFields.length,
  },
  strippedFields: p.strippedFields,
});

export interface TransportPaint {
  markers: MarkerPaint[];
  routes: TransportPaintPlan['routes'];
  fadedLayers: TransportPaintPlan['fadedLayers'];
  popup: PaintSection<PopupPaint> & { id: 'transport' };
  counts: TransportPaintPlan['counts'];
  label: string;
}

/* --- swim state -> scene --- */

export interface SwimPaint {
  state: SwimScene['state'];
  stateLabel: string;
  context: SwimScene['context'];
  camera: SwimScene['camera'];
  waterKind: SwimScene['water']['kind'];
  conditionsTruth: SwimScene['water']['conditionsTruth'];
  clarityM: SwimScene['water']['clarityM']; // NO_DATA when unknown
  visibilityM: SwimScene['atmosphere']['visibilityM'];
  visibleLayers: string[];
  breathMeter: SwimScene['breathMeter'];
  actions: { enabled: string[]; faded: { to: string; reason: string }[] };
  counts: { actions: number; enabled: number; faded: number };
  label: string; honesty: string; corrections: string[];
}

export const swimPaint = (s: SwimScene): SwimPaint => {
  const enabled = s.actions.filter((a) => a.enabled);
  const faded = s.actions.filter((a) => !a.enabled);
  return {
    state: s.state, stateLabel: s.stateLabel, context: s.context,
    camera: s.camera, waterKind: s.water.kind,
    conditionsTruth: s.water.conditionsTruth,
    clarityM: s.water.clarityM,
    visibilityM: s.atmosphere.visibilityM,
    visibleLayers: s.layers.filter((l) => l.visible).map((l) => l.id),
    breathMeter: s.breathMeter,
    actions: {
      enabled: enabled.map((a) => a.to),
      faded: faded.map((a) => ({ to: a.to, reason: a.reason })),
    },
    counts: { actions: s.actions.length, enabled: enabled.length, faded: faded.length },
    label: s.label, honesty: s.honesty, corrections: s.corrections,
  };
};

/* --- interiors tier render --- */

export type InteriorRenderKind =
  | 'NO_DATA' | 'LABELLED_PLAN_2D' | 'MATERIAL_3D' | 'LIT_PHOTO_TEXTURE_3D'
  | 'REFUSED_TIER4_FOR_BOT_BUILT';

export const interiorRenderKind = (tier: RealismTier): InteriorRenderKind =>
  tier === 'TIER_0_NO_DATA' ? 'NO_DATA'
  : tier === 'TIER_1_LABELLED_PLAN' ? 'LABELLED_PLAN_2D'
  : tier === 'TIER_2_MATERIAL_3D' ? 'MATERIAL_3D'
  : tier === 'TIER_3_LIT_PHOTO_TEXTURE' ? 'LIT_PHOTO_TEXTURE_3D'
  : 'REFUSED_TIER4_FOR_BOT_BUILT';

export interface InteriorsPaint {
  renderKind: InteriorRenderKind;
  tier: RealismTier; tierReason: string;
  showAsReal: false; label: string; note: string;
  rooms: InteriorsRenderModel['rooms'];
  lighting: InteriorsRenderModel['lighting'];
  spawn: InteriorsRenderModel['spawn'];
  counts: InteriorsRenderModel['counts'];
}

export const interiorsPaint = (m: InteriorsRenderModel): InteriorsPaint => ({
  renderKind: interiorRenderKind(m.tier),
  tier: m.tier, tierReason: m.tierReason,
  showAsReal: false, label: m.label, note: m.note,
  rooms: m.rooms, lighting: m.lighting, spawn: m.spawn,
  counts: m.counts,
});

/* --- Angel QA: RQ5-gated, never activated by this plan --- */

export interface AngelQaPaint {
  state: 'PLANNED_NOT_ACTIVATED';
  activationGate: 'OWNER_RULING_RQ5';
  activated: false;
  checkKinds: readonly string[];
  note: string;
}

export const ANGEL_QA_PAINT: AngelQaPaint = {
  state: 'PLANNED_NOT_ACTIVATED',
  activationGate: 'OWNER_RULING_RQ5',
  activated: false,
  checkKinds: ['APPEARANCE', 'SPAWN', 'LOD', 'TEXTURE', 'POP_IN'],
  note: 'Angel QA assignments are proposals only (angel-qa-streaming: PLANNED_NOT_ACTIVATED_RQ5). '
    + 'No input to this plan activates an Angel; activation needs the owner RQ5 ruling.',
};

/* ------------------------------------------------------------------ */
/* Plan builder. Thunks run only for sections active in the mode.     */
/* ------------------------------------------------------------------ */

export interface RendererPaintInput {
  mode?: string;
  /** Lazy: called only when transport is active in the mode. */
  transport?: () => TransportPaintPlan | null;
  /** Lazy: called only when selectedMarkerId names a painted marker. */
  popup?: (markerId: string) => TransportPopup | null;
  selectedMarkerId?: string | null;
  swim?: () => SwimScene | null;
  interiors?: () => InteriorsRenderModel | null;
}

export interface RendererPaintPlan {
  mode: RendererMode;
  modeLabel: string;
  date: typeof RENDERER_PAINT_DATE;
  canExecute: false;
  transport: PaintSection<TransportPaint>;
  swim: PaintSection<SwimPaint>;
  interiors: PaintSection<InteriorsPaint>;
  angelQa: PaintSection<AngelQaPaint>;
  anWiring: ReturnType<typeof anWiringCensus>;
  counts: {
    sections: number; paintReady: number; noData: number;
    lazyNotLoaded: number; inactiveInMode: number; rq5Gated: number;
  };
  corrections: string[];
  label: string;
}

function lazySection<T, D>(id: PaintSectionId, mode: RendererModeDef,
  thunk: (() => T | null) | undefined, label: string,
  derive: (raw: NonNullable<T>) => D,
): PaintSection<D> {
  if (!mode.activeSections.includes(id)) {
    return section<D>(id, 'INACTIVE_IN_MODE',
      `${label}: inactive in ${mode.label}, stays lazy`, null,
      `section not active in ${mode.label}; thunk not called`);
  }
  if (!thunk) {
    return section<D>(id, 'LAZY_NOT_LOADED',
      `${label}: ${NO_DATA} — lazy loader not resolved`, null,
      'no thunk supplied; integrator resolves the lazy loader first');
  }
  const raw = thunk();
  if (raw === null || raw === undefined) {
    return section<D>(id, 'NO_DATA', `${label}: ${NO_DATA}`, null,
      'model returned null; nothing painted, nothing invented');
  }
  return section<D>(id, 'PAINT_READY', label,
    derive(raw as NonNullable<T>), null);
}

export function buildRendererPaintPlan(
  input: RendererPaintInput = {},
): RendererPaintPlan {
  const corrections: string[] = [];
  const modeDef = RENDERER_MODES.find((m) => m.mode === input.mode);
  if (input.mode !== undefined && !modeDef) {
    corrections.push(`mode ${String(input.mode)} unknown → LiveEarth`);
  }
  const mode = modeDef ?? RENDERER_MODES[0];

  /* Transport needs the popup sub-section, so it is built inline
   * rather than through lazySection's single derive step. */
  let transport: PaintSection<TransportPaint>;
  if (!mode.activeSections.includes('transport')) {
    transport = section<TransportPaint>('transport', 'INACTIVE_IN_MODE',
      `Transport: inactive in ${mode.label}, stays lazy`, null,
      `real observed paint never mixes into ${mode.label}; thunk not called`);
  } else if (!input.transport) {
    transport = section<TransportPaint>('transport', 'LAZY_NOT_LOADED',
      `Transport: ${NO_DATA} — lazy loader not resolved`, null,
      'no thunk supplied; integrator resolves transportPaint loader first');
  } else {
    const plan = input.transport();
    if (!plan || plan.markers.length === 0) {
      transport = section<TransportPaint>('transport', 'NO_DATA',
        `Transport: ${NO_DATA} — no paintable observed vehicles`, null,
        plan
          ? `0 markers painted (${plan.counts.refusedNonPaintable} refused non-paintable, `
            + `${plan.fadedLayers.length} faded layers inert) — NO_DATA, never "no vehicles exist"`
          : 'model returned null; nothing painted, nothing invented');
    } else {
      let popup: TransportPaint['popup'];
      const sel = input.selectedMarkerId ?? null;
      if (!sel) {
        popup = { ...section('transport', 'LAZY_NOT_LOADED',
          'Popup: lazy — no marker selected', null,
          'popup thunk runs only on marker tap'), id: 'transport' };
      } else if (!plan.markers.some((mk) => mk.id === sel)) {
        popup = { ...section('transport', 'NO_DATA',
          `Popup: ${NO_DATA} — selected marker not painted`, null,
          `selected id ${sel} is not among painted markers; popup thunk not called`),
          id: 'transport' };
      } else if (!input.popup) {
        popup = { ...section('transport', 'LAZY_NOT_LOADED',
          'Popup: lazy loader not resolved', null,
          'marker selected but no popup thunk supplied'), id: 'transport' };
      } else {
        const raw = input.popup(sel);
        popup = raw
          ? { ...section('transport', 'PAINT_READY', raw.title,
              popupPaint(raw), null), id: 'transport' }
          : { ...section('transport', 'NO_DATA',
              `Popup: ${NO_DATA}`, null, 'popup model returned null'),
              id: 'transport' };
      }
      transport = section<TransportPaint>('transport', 'PAINT_READY', plan.label, {
        markers: plan.markers.map(markerPaint),
        routes: plan.routes, fadedLayers: plan.fadedLayers,
        popup, counts: plan.counts, label: plan.label,
      }, null);
    }
  }

  const swim = lazySection('swim', mode, input.swim,
    'Swim scene (SIMULATED)', swimPaint);
  const interiors = lazySection('interiors', mode, input.interiors,
    'Interiors (BOT_BUILT)', interiorsPaint);
  if (interiors.state === 'PAINT_READY' && interiors.data
      && (interiors.data.renderKind === 'NO_DATA'
        || interiors.data.renderKind === 'REFUSED_TIER4_FOR_BOT_BUILT')) {
    interiors.state = 'NO_DATA';
    interiors.reason = interiors.data.renderKind === 'NO_DATA'
      ? 'TIER_0_NO_DATA: nothing rendered as an interior'
      : 'BOT_BUILT capped at TIER_3; TIER_4 real photo/360 refused';
    interiors.label = `Interiors: ${NO_DATA} — ${interiors.data.tier}`;
    interiors.data = null; // unrenderable tier paints nothing
  }

  const angelQa = section('angelQa', 'RQ5_GATED',
    'Angel QA: PLANNED_NOT_ACTIVATED (RQ5)', ANGEL_QA_PAINT,
    'activation needs owner ruling RQ5; no Angel activated');

  const sections = [transport, swim, interiors, angelQa];
  const by = (s: SectionState) => sections.filter((x) => x.state === s).length;
  const counts = {
    sections: sections.length,
    paintReady: by('PAINT_READY'), noData: by('NO_DATA'),
    lazyNotLoaded: by('LAZY_NOT_LOADED'),
    inactiveInMode: by('INACTIVE_IN_MODE'), rq5Gated: by('RQ5_GATED'),
  };
  return {
    mode: mode.mode, modeLabel: mode.label,
    date: RENDERER_PAINT_DATE, canExecute: false,
    transport, swim, interiors, angelQa,
    anWiring: anWiringCensus(), counts, corrections,
    label: `${mode.label} paint plan: ${counts.paintReady} ready · `
      + `${counts.noData} ${NO_DATA} · ${counts.lazyNotLoaded} lazy · `
      + `${counts.inactiveInMode} inactive · ${counts.rq5Gated} RQ5-gated `
      + `(of ${counts.sections} sections)`,
  };
}

/* ------------------------------------------------------------------ */
/* Validator: counts sum, honesty invariants, table integrity.        */
/* ------------------------------------------------------------------ */

export function rendererPaintViolations(
  plan?: RendererPaintPlan,
): string[] {
  const v: string[] = [];
  if (RENDERER_PAINT_CAN_EXECUTE !== false) v.push('execution enabled');
  if (RENDERER_MODES.map((m) => m.mode).join('|')
      !== 'LiveEarth|FreeRoam|Story|Drone') v.push('mode labels drifted');
  for (const m of RENDERER_MODES) {
    if (m.activeSections.includes('angelQa')) {
      v.push(`${m.mode}: angelQa must never be an active section (RQ5)`);
    }
  }
  if (rendererModeDef('Story').activeSections.includes('transport')) {
    v.push('Story must never paint real observed transport');
  }
  const an = anWiringCensus();
  if (an.total !== 14
      || an.wired + an.panelChain + an.inventoryOnly + an.unwired !== an.total) {
    v.push(`A-N wiring counts do not sum: ${JSON.stringify(an)}`);
  }
  if (AN_SURFACE_WIRING.map((r) => r.lane).join('') !== 'ABCDEFGHIJKLMN') {
    v.push('A-N lanes missing/out of order');
  }
  for (const r of AN_SURFACE_WIRING) {
    if (!r.evidence.includes(RENDERER_PAINT_BASE)) {
      v.push(`${r.lane} ${r.module}: evidence missing base head`);
    }
    if (r.wiring === 'UNWIRED' && r.importers.length !== 0) {
      v.push(`${r.module}: UNWIRED but lists importers`);
    }
    if (r.wiring !== 'UNWIRED' && r.importers.length === 0) {
      v.push(`${r.module}: ${r.wiring} but no importers`);
    }
  }
  for (const r of RENDERER_MODEL_AUDIT) {
    if (r.statusAtBase === 'UNIMPORTED' && r.surfaceImportersAtBase.length) {
      v.push(`${r.module}: audit says UNIMPORTED but lists importers`);
    }
  }
  if (ANGEL_QA_PAINT.activated !== false
      || ANGEL_QA_PAINT.activationGate !== 'OWNER_RULING_RQ5') {
    v.push('Angel QA gate broken');
  }

  const plans = plan ? [plan]
    : RENDERER_MODES.map((m) => buildRendererPaintPlan({ mode: m.mode }));
  for (const p of plans) {
    const c = p.counts;
    if (c.sections !== 4 || c.paintReady + c.noData + c.lazyNotLoaded
        + c.inactiveInMode + c.rq5Gated !== c.sections) {
      v.push(`${p.mode}: section counts do not sum`);
    }
    if (p.canExecute !== false) v.push(`${p.mode}: canExecute not false`);
    if (p.angelQa.state !== 'RQ5_GATED' || p.angelQa.data?.activated !== false) {
      v.push(`${p.mode}: Angel QA not RQ5-gated`);
    }
    for (const s of [p.transport, p.swim, p.interiors, p.angelQa]) {
      if (s.lazy !== true) v.push(`${p.mode}/${s.id}: not lazy`);
      if (s.state !== 'PAINT_READY' && s.id !== 'angelQa' && s.data !== null) {
        v.push(`${p.mode}/${s.id}: ${s.state} but carries data`);
      }
      if (s.state !== 'PAINT_READY' && !s.reason) {
        v.push(`${p.mode}/${s.id}: ${s.state} with no reason`);
      }
    }
    const t = p.transport.data;
    if (t) {
      const f = t.counts.byFreshness;
      if (f.LIVE + f.DELAYED + f.STALE + f.NO_DATA !== t.markers.length
          || t.counts.markers !== t.markers.length) {
        v.push(`${p.mode}: transport freshness counts do not sum to markers`);
      }
      const pt = t.counts.byPositionTruth;
      if (pt.OBSERVED + pt.ESTIMATED + pt.INTERPOLATED !== t.markers.length) {
        v.push(`${p.mode}: position-truth counts do not sum to markers`);
      }
      for (const mk of t.markers) {
        if (mk.freshness === 'STALE' && !mk.style.faded) {
          v.push(`${mk.id}: stale marker not faded`);
        }
        if (mk.positionTruth !== 'OBSERVED' && !mk.tether) {
          v.push(`${mk.id}: derived position without tether`);
        }
      }
      const pop = t.popup.data;
      if (pop && pop.counts.valued + pop.counts.noData !== pop.counts.fields) {
        v.push(`${p.mode}: popup field counts do not sum`);
      }
    }
    const sw = p.swim.data;
    if (sw && sw.counts.enabled + sw.counts.faded !== sw.counts.actions) {
      v.push(`${p.mode}: swim action counts do not sum`);
    }
    if (sw && sw.waterKind === 'unknown'
        && (sw.clarityM !== NO_DATA || sw.visibilityM !== NO_DATA)) {
      v.push(`${p.mode}: unknown water must be NO_DATA, never a number`);
    }
    const it = p.interiors.data;
    if (it) {
      if (it.showAsReal !== false) v.push(`${p.mode}: interior claims real`);
      if (it.counts.doors + it.counts.windows !== it.counts.openings) {
        v.push(`${p.mode}: interior opening counts do not sum`);
      }
      if (p.interiors.state === 'PAINT_READY'
          && (it.renderKind === 'NO_DATA'
            || it.renderKind === 'REFUSED_TIER4_FOR_BOT_BUILT')) {
        v.push(`${p.mode}: unrenderable tier marked PAINT_READY`);
      }
    }
  }
  return v;
}
