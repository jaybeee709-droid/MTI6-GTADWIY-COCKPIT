/* Wave78 (2026-12-16, base 55a8f4f): World Map depth honesty.
 * Composes Wave43 worldMap surface + Wave57 census + Globe29
 * census direct on caller-supplied layers/rows, unchanged.
 * New here: measured-zero vs UNMEASURED distinction pinned —
 * absent input is NO_INPUT_SUPPLIED with nulls (never a zero
 * census), supplied empty input is a measured 0; coordinate,
 * source and layer-bucket partitions each rederived and must
 * sum exactly; plottable is PLOTTABLE only (swap-suspect
 * flagged, never swapped/plotted; UNKNOWN never 0,0);
 * notLive = layers + rows, none live, snapshots not polled.
 * Home route id `globe` unchanged; screens untouched.
 * Execution DISABLED, canExecute false, runtime
 * NOT_ACTIVATED. Pure, fetches nothing. */
import { wave43Verdict, wave43Violations, type Wave43Input } from './wave43-mobile-crypto-worldmap-depth';
import { wave57Census, wave57Violations } from './wave57-mobile-crypto-worldmap-census';
import { globeDepth29Census, globeHonestyDepth29Violations } from './globe-honesty-depth29';
export const WAVE78_EXECUTION = 'DISABLED' as const;
export const WAVE78_RUNTIME = 'NOT_ACTIVATED' as const;
export type Wave78Input = Wave43Input;
export interface Wave78Depth {
  state: 'MEASURED_FROM_SUPPLIED_INPUT' | 'NO_INPUT_SUPPLIED';
  routeId: 'globe'; layersTotal: number | null; rowsTotal: number | null;
  plottable: number | null; swapSuspectFlagged: number | null;
  unknownCoordinates: number | null; outOfRange: number | null;
  measuredZero: boolean; noneLive: true; notLive: number | null;
  partitions: { coordinateExact: boolean | null; sourceExact: boolean | null; layerExact: boolean | null; plottableExact: boolean | null };
  defects: string[]; flags: string[]; label: string;
  execution: 'DISABLED'; canExecute: false; runtimeActivation: 'NOT_ACTIVATED';
}
export function crosscheckWave78(input: Wave78Input = {}): Wave78Depth {
  const supplied = Boolean(input.layers || input.rows);
  const now = input.nowMs ?? 100_000_000;
  const w43 = wave43Verdict(input);
  const w57 = wave57Census(input);
  const g = supplied ? globeDepth29Census(input.layers ?? [], input.rows ?? [], now) : null;
  const defects: string[] = [...w43.violations.map((v) => `wave43:${v}`)];
  const flags: string[] = [];
  const partitions = {
    coordinateExact: g ? Object.values(g.rowsByCoordinate).reduce((n, x) => n + x, 0) === g.rowsTotal : null,
    sourceExact: g ? g.rowsBySource.STATIC + g.rowsBySource.SNAPSHOT + g.rowsBySource.UNKNOWN === g.rowsTotal : null,
    layerExact: g ? Object.values(g.layersByBucket).reduce((n, x) => n + x, 0) === g.layersTotal : null,
    plottableExact: g ? g.plottable === g.rowsByCoordinate.PLOTTABLE && w43.worldMap.plottable === g.plottable : null,
  };
  if (g && !(partitions.coordinateExact && partitions.sourceExact && partitions.layerExact && partitions.plottableExact))
    defects.push(`W78_PARTITION_BROKEN — ${JSON.stringify(partitions)}`);
  if (!supplied && (w43.worldMap.rowsTotal !== null || w57.worldMap.rowsTotal !== null))
    defects.push('W78_ABSENT_INPUT_PROMOTED — absent input must stay null UNMEASURED, never zero');
  if (g && (w43.worldMap.rowsTotal !== g.rowsTotal || w57.worldMap.rowsTotal !== g.rowsTotal))
    defects.push('W78_LEG_DISAGREEMENT — Wave43/Wave57/Globe29 row totals differ');
  if (g && g.notLive !== g.layersTotal + g.rowsTotal) defects.push('W78_LIVE_CLAIMED — notLive must equal layers+rows');
  if (!supplied) flags.push('WORLDMAP_UNMEASURED — no layers/rows supplied; nulls, never a zero census');
  if (g && g.rowsByCoordinate.SWAP_SUSPECT > 0) flags.push(`SWAP_SUSPECT_FLAGGED — ${g.rowsByCoordinate.SWAP_SUSPECT} row(s) flagged only, never swapped or plotted`);
  if (g && g.rowsByCoordinate.UNKNOWN > 0) flags.push(`UNKNOWN_COORDINATES — ${g.rowsByCoordinate.UNKNOWN} row(s); UNKNOWN is never 0,0`);
  const measuredZero = Boolean(g && g.rowsTotal === 0 && g.layersTotal === 0);
  return {
    state: supplied ? 'MEASURED_FROM_SUPPLIED_INPUT' : 'NO_INPUT_SUPPLIED',
    routeId: 'globe',
    layersTotal: g ? g.layersTotal : null, rowsTotal: g ? g.rowsTotal : null,
    plottable: g ? g.plottable : null,
    swapSuspectFlagged: g ? g.rowsByCoordinate.SWAP_SUSPECT : null,
    unknownCoordinates: g ? g.rowsByCoordinate.UNKNOWN : null,
    outOfRange: g ? g.rowsByCoordinate.OUT_OF_RANGE : null,
    measuredZero, noneLive: true, notLive: g ? g.notLive : null,
    partitions, defects, flags,
    label: supplied
      ? `WAVE78 WORLD MAP depth honesty — route globe, ${g!.layersTotal} layers / ${g!.rowsTotal} rows${measuredZero ? ' (measured zero, distinct from UNMEASURED)' : ''}, plottable ${g!.plottable}, swap-suspect ${g!.rowsByCoordinate.SWAP_SUSPECT} flagged, unknown ${g!.rowsByCoordinate.UNKNOWN}, partitions exact, none live`
      : 'WAVE78 WORLD MAP depth honesty — route globe, NO_INPUT_SUPPLIED, counts UNMEASURED null (never zero), none live',
    execution: 'DISABLED', canExecute: false, runtimeActivation: 'NOT_ACTIVATED',
  };
}
export function wave78Violations(input: Wave78Input = {}): string[] {
  const c = crosscheckWave78(input);
  const bad = [...c.defects, ...wave43Violations(input).map((v) => `wave43:${v}`),
    ...wave57Violations(input).map((v) => `wave57:${v}`), ...globeHonestyDepth29Violations().map((v) => `globe29:${v}`)];
  if (c.noneLive !== true || c.routeId !== 'globe') bad.push('worldmap-live-or-route-drift');
  if (c.execution !== 'DISABLED' || c.canExecute !== false) bad.push('execution-not-disabled');
  if (c.runtimeActivation !== 'NOT_ACTIVATED') bad.push('runtime-activated');
  return [...new Set(bad)];
}
