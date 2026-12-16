/* DEX + Intelligence depth-15 packet (Wave56, 2026-12-16,
 * base e95dee7). Observation only. Depth-14 (Wave49) and
 * depth-13 (Wave42, in src/wave42-earning-api-dex-depth.ts)
 * are both in base e95dee7 — depth-14's recorded
 * not-in-base assumption for depth-13 is now resolved by
 * carrying BOTH packets whole and checking agreement:
 * parked flips flagged only, flipsApplied 0 in both,
 * flagged counts and ruling-owed lists equal, quote lane
 * partition and liquidity partition re-checked, every
 * canExecute proof false. Absent ladder/liquidity input
 * reads NO_LADDER_SUPPLIED / NO_INPUT_SUPPLIED, never zero.
 * Flips are Daniel's alone: flag only, DEX ruling owed.
 * Execution DISABLED, signing/broadcast DISABLED, no
 * numeric returns, no lane/pool recommendation, coverage
 * band is a measured-cells description, never a score.
 * Pure: fetches nothing, connects nothing, spawns no worker. */
import {
  dexIntelDepth14Packet, dexIntelDepth14Violations,
  type DexIntelDepth14Input, type DexIntelDepth14Packet,
} from './dex-intel-depth14';
import {
  dexIntelDepth13Packet, type DexDepth13Packet,
} from './wave42-earning-api-dex-depth';

export type DexIntelDepth15Input = DexIntelDepth14Input;

export interface DexIntelDepth15Packet {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  workers: 0;
  depth13State: 'PRESENT_IN_BASE_E95DEE7_CARRIED_WHOLE';
  depth14: DexIntelDepth14Packet;
  depth13: DexDepth13Packet;
  depth13Depth14AgreeOnFlips: boolean;
  parkedFlipsFlagged: { flipsApplied: 0; flagged: number; rulingOwed: string[] };
  canExecuteProofs: number;
  violations: string[];
  note: string;
}

export function dexIntelDepth15Packet(
  input: DexIntelDepth15Input = {},
): DexIntelDepth15Packet {
  const depth14 = dexIntelDepth14Packet(input);
  const depth13 = dexIntelDepth13Packet(input);
  const violations: string[] = [
    ...dexIntelDepth14Violations(input).map((v) => `depth14:${v}`),
    ...depth13.violations.map((v) => `depth13:${v}`),
  ];
  const agree = depth14.parkedFlipsFlagged.flipsApplied === 0
    && depth13.parkedFlipsFlagged.flipsApplied === 0
    && depth14.parkedFlipsFlagged.flagged
      === depth13.parkedFlipsFlagged.flagged
    && depth14.parkedFlipsFlagged.rulingOwed.join(',')
      === depth13.parkedFlipsFlagged.rulingOwed.join(',');
  if (!agree) violations.push('depth13-depth14-flip-disagreement');
  if (depth14.quote14 && !depth14.quote14.partitionAgrees)
    violations.push('depth15-quote-partition');
  if (depth14.liquidity14 && !depth14.liquidity14.partitionExact)
    violations.push('depth15-liquidity-partition');
  if (!input.ladder && depth14.quoteEvidenceState !== 'NO_LADDER_SUPPLIED')
    violations.push('depth15-ladder-absent-mislabelled');
  if (!input.liquidityRisk
    && depth14.liquidityRiskState !== 'NO_INPUT_SUPPLIED')
    violations.push('depth15-liquidity-absent-mislabelled');
  for (const p of depth14.canExecuteProofs)
    if (p.canExecute !== false || p.execution !== 'DISABLED')
      violations.push(`depth15-proof:${p.surface}`);
  return {
    execution: 'DISABLED', canExecute: false, observationOnly: true,
    signing: 'DISABLED', broadcast: 'DISABLED', workers: 0,
    depth13State: 'PRESENT_IN_BASE_E95DEE7_CARRIED_WHOLE',
    depth14, depth13,
    depth13Depth14AgreeOnFlips: agree,
    parkedFlipsFlagged: {
      flipsApplied: 0,
      flagged: depth14.parkedFlipsFlagged.flagged,
      rulingOwed: [...depth14.parkedFlipsFlagged.rulingOwed],
    },
    canExecuteProofs: depth14.canExecuteProofs.length,
    violations,
    note: 'Depth-15 observation packet only: depth-14 and depth-13 packets carried whole and checked for flip agreement (DEX58 partition preserved inside them or drift flagged), parked seats flagged with rulings owed to Daniel and zero flips applied, absent inputs labelled NO_LADDER_SUPPLIED/NO_INPUT_SUPPLIED never zero. No execution, signing, broadcast, numeric returns, or recommendation.',
  };
}

export function dexIntelDepth15Violations(
  input: DexIntelDepth15Input = {},
): string[] {
  const p = dexIntelDepth15Packet(input);
  const bad = [...p.violations];
  if (p.execution !== 'DISABLED' || p.canExecute !== false) bad.push('execution-not-disabled');
  if (p.signing !== 'DISABLED' || p.broadcast !== 'DISABLED') bad.push('signing-broadcast-not-disabled');
  if (p.workers !== 0) bad.push('workers-not-zero');
  if (!p.depth13Depth14AgreeOnFlips) bad.push('flip-agreement');
  return bad;
}
