/* Wave 43 (2026-12-16, base 3f35e5f): mobile / Crypto World /
 * World Map depth — one cross-surface verdict joining the
 * Wave29 censuses without changing any of them.
 *
 * Mobile: parity 25/25 is structure, not depth; MEASURED_LIVE
 * stays 0 without fresh sourced evidence; device proof
 * (Galaxy A14 5G install, restart persistence, rendered
 * 360px) stays UNMEASURED and owner-gated. No new section,
 * screen, or route; screens family untouched.
 * Crypto: 58 workspaces, category x dataState matrix and
 * per-check census re-partitioned; uncategorised stays
 * UNCATEGORISED_NOT_RECORDED, a gap stays NOT_RECORDED (cost
 * UNKNOWN never zero, unprofiled risk never "safe").
 * Taxonomy: crypto = Crypto World; non-crypto money =
 * Earnings and never appears here. No ladder top is EXECUTE.
 * World Map: home route id `globe` unchanged; every layer/
 * row partitions exactly once; UNKNOWN coordinates never
 * 0,0; swap-suspect flagged only, never swapped or plotted;
 * snapshots are not polled; none is live. Absent input is
 * NO_INPUT_SUPPLIED, never a zero census claim.
 * Execution DISABLED, canExecute false everywhere. Pure:
 * fetches nothing, connects nothing, writes no store. */
import {
  mobileDepthWave29, mobileDepthWave29Violations,
} from '../mobile/src/data/depthWave29';
import {
  cryptoDepth29Census, cryptoDepth29Violations,
} from './crypto-world-depth29';
import {
  globeDepth29Census, globeHonestyDepth29Violations,
  type GlobeRowInput,
} from './globe-honesty-depth29';
import type { GlobeLayerInput } from './globe-honesty-depth15';

export const WAVE43_EXECUTION = 'DISABLED' as const;

export interface Wave43Input {
  layers?: readonly GlobeLayerInput[];
  rows?: readonly GlobeRowInput[];
  nowMs?: number;
}

export interface Wave43Verdict {
  execution: 'DISABLED';
  canExecute: false;
  mobile: {
    sectionsTotal: number; parity: string; parityMaintained: boolean;
    measuredLive: number; deviceProof: 'UNMEASURED';
    honestyTotal: number; defects: string[];
  };
  crypto: {
    total: number; categories: number; uncategorised: number;
    complete: number; withGaps: number; checkCells: number;
    executionDisabled: number;
  };
  worldMap: {
    state: 'MEASURED_FROM_SUPPLIED_INPUT' | 'NO_INPUT_SUPPLIED';
    layersTotal: number | null; rowsTotal: number | null;
    plottable: number | null; swapSuspectFlagged: number | null;
    unknownCoordinates: number | null; noneLive: true;
  };
  violations: string[];
  note: string;
}

export function wave43Verdict(input: Wave43Input = {}): Wave43Verdict {
  const violations: string[] = [
    ...mobileDepthWave29Violations().map((v) => `mobile29:${v}`),
    ...cryptoDepth29Violations().map((v) => `crypto29:${v}`),
    ...globeHonestyDepth29Violations().map((v) => `globe29:${v}`),
  ];
  const now = input.nowMs ?? 100_000_000;
  const mob = mobileDepthWave29(undefined, [], {
    nowMs: now, freshnessWindowMs: 7 * 24 * 60 * 60 * 1000,
  });
  const honestyTotal = Object.values(mob.honesty).reduce((a, b) => a + b, 0);
  if (mob.sectionsTotal !== 25 || mob.parity !== '25/25')
    violations.push('mobile-parity-drift');
  if (honestyTotal !== mob.sectionsTotal) violations.push('mobile-honesty-partition');
  if (mob.measuredLive !== 0) violations.push('mobile-measured-live-without-evidence');
  if (mob.deviceProof !== 'UNMEASURED') violations.push('mobile-device-proof-claimed');

  const cry = cryptoDepth29Census();
  const matrixTotal = cry.byCategoryDataState.reduce((n, r) => n + r.total, 0);
  const checkCells = cry.byCheckId.reduce((n, r) => n + r.total, 0);
  if (cry.total !== 58 || matrixTotal !== 58) violations.push('crypto-matrix-partition');
  if (cry.complete + cry.withGaps !== cry.total) violations.push('crypto-gap-partition');
  if (cry.executionDisabled !== cry.total) violations.push('crypto-execution-surface');
  const uncategorised = cry.byCategoryDataState
    .find((r) => r.id === 'UNCATEGORISED_NOT_RECORDED')?.total ?? 0;

  let worldMap: Wave43Verdict['worldMap'] = {
    state: 'NO_INPUT_SUPPLIED', layersTotal: null, rowsTotal: null,
    plottable: null, swapSuspectFlagged: null, unknownCoordinates: null,
    noneLive: true,
  };
  if (input.layers || input.rows) {
    const g = globeDepth29Census(input.layers ?? [], input.rows ?? [], now);
    const coordTotal = Object.values(g.rowsByCoordinate).reduce((a, b) => a + b, 0);
    const sourceTotal = g.rowsBySource.STATIC + g.rowsBySource.SNAPSHOT
      + g.rowsBySource.UNKNOWN;
    const layerTotal = Object.values(g.layersByBucket).reduce((a, b) => a + b, 0);
    if (coordTotal !== g.rowsTotal) violations.push('worldmap-coordinate-partition');
    if (sourceTotal !== g.rowsTotal) violations.push('worldmap-source-partition');
    if (layerTotal !== g.layersTotal) violations.push('worldmap-layer-partition');
    if (g.plottable !== g.rowsByCoordinate.PLOTTABLE)
      violations.push('worldmap-plottable-drift');
    worldMap = {
      state: 'MEASURED_FROM_SUPPLIED_INPUT',
      layersTotal: g.layersTotal, rowsTotal: g.rowsTotal,
      plottable: g.plottable,
      swapSuspectFlagged: g.rowsByCoordinate.SWAP_SUSPECT,
      unknownCoordinates: g.rowsByCoordinate.UNKNOWN,
      noneLive: true,
    };
  }
  return {
    execution: 'DISABLED', canExecute: false,
    mobile: {
      sectionsTotal: mob.sectionsTotal, parity: mob.parity,
      parityMaintained: mob.parityMaintained,
      measuredLive: mob.measuredLive, deviceProof: mob.deviceProof,
      honestyTotal, defects: [...mob.defects],
    },
    crypto: {
      total: cry.total, categories: cry.byCategoryDataState.length,
      uncategorised, complete: cry.complete, withGaps: cry.withGaps,
      checkCells, executionDisabled: cry.executionDisabled,
    },
    worldMap,
    violations,
    note: 'Cross-surface depth verdict only: mobile parity 25/25 is structure with MEASURED_LIVE 0 and device proof UNMEASURED, Crypto World 58 matrix/gap partitions exact with gaps NOT_RECORDED, World Map rows/layers partition exactly once with none live. Execution DISABLED, canExecute false.',
  };
}

export function wave43Violations(input: Wave43Input = {}): string[] {
  return wave43Verdict(input).violations;
}
