/* DEX + Intelligence depth-16 packet (Wave74, 2026-12-16,
 * base 55a8f4f). Observation only. Carries BOTH depth-15
 * implementations whole — dex-intel-depth15 (Wave56) and
 * the Wave63 depth-15 packet — and checks they agree:
 * parked flips flagged only, flipsApplied 0 in both,
 * flagged counts and ruling-owed lists equal, every
 * canExecute proof false, absent ladder/liquidity input
 * NO_LADDER_SUPPLIED / NO_INPUT_SUPPLIED never zero.
 * Flips are Daniel's alone: flag only, DEX ruling owed,
 * flipsApplied 0. Execution DISABLED, signing/broadcast
 * DISABLED, no numeric returns, no recommendation.
 * Pure: fetches nothing, connects nothing, spawns no worker. */
import {
  dexIntelDepth15Packet, dexIntelDepth15Violations,
  type DexIntelDepth15Input, type DexIntelDepth15Packet,
} from './dex-intel-depth15';
import {
  dexIntelDepth15Packet as wave63Depth15Packet,
  type DexDepth15Packet as Wave63DexDepth15Packet,
} from './wave63-earning-api-dex-depth';

export type DexIntelDepth16Input = DexIntelDepth15Input;

export interface DexIntelDepth16Packet {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  workers: 0;
  depth15: DexIntelDepth15Packet;
  wave63Depth15: Wave63DexDepth15Packet;
  depth15ImplementationsAgreeOnFlips: boolean;
  parkedFlipsFlagged: { flipsApplied: 0; flagged: number; rulingOwed: string[] };
  canExecuteProofs: number;
  violations: string[];
  note: string;
}

export function dexIntelDepth16Packet(
  input: DexIntelDepth16Input = {},
): DexIntelDepth16Packet {
  const depth15 = dexIntelDepth15Packet(input);
  const wave63 = wave63Depth15Packet(input);
  const violations: string[] = [
    ...dexIntelDepth15Violations(input).map((v) => `depth15:${v}`),
    ...wave63.violations.map((v) => `wave63depth15:${v}`),
  ];
  const agree = depth15.parkedFlipsFlagged.flipsApplied === 0
    && wave63.parkedFlipsFlagged.flipsApplied === 0
    && depth15.parkedFlipsFlagged.flagged === wave63.parkedFlipsFlagged.flagged
    && depth15.parkedFlipsFlagged.rulingOwed.join(',')
      === wave63.parkedFlipsFlagged.rulingOwed.join(',')
    && depth15.depth13Depth14AgreeOnFlips && wave63.flipsAgree;
  if (!agree) violations.push('depth15-implementations-flip-disagreement');
  if (!input.ladder && depth15.depth14.quoteEvidenceState !== 'NO_LADDER_SUPPLIED')
    violations.push('depth16-ladder-absent-mislabelled');
  if (!input.liquidityRisk
    && depth15.depth14.liquidityRiskState !== 'NO_INPUT_SUPPLIED')
    violations.push('depth16-liquidity-absent-mislabelled');
  if (depth15.depth14.quote14 && !depth15.depth14.quote14.partitionAgrees)
    violations.push('depth16-quote-partition');
  if (depth15.depth14.liquidity14 && !depth15.depth14.liquidity14.partitionExact)
    violations.push('depth16-liquidity-partition');
  for (const p of depth15.depth14.canExecuteProofs)
    if (p.canExecute !== false || p.execution !== 'DISABLED')
      violations.push(`depth16-proof:${p.surface}`);
  return {
    execution: 'DISABLED', canExecute: false, observationOnly: true,
    signing: 'DISABLED', broadcast: 'DISABLED', workers: 0,
    depth15, wave63Depth15: wave63,
    depth15ImplementationsAgreeOnFlips: agree,
    parkedFlipsFlagged: {
      flipsApplied: 0,
      flagged: depth15.parkedFlipsFlagged.flagged,
      rulingOwed: [...depth15.parkedFlipsFlagged.rulingOwed],
    },
    canExecuteProofs: depth15.depth14.canExecuteProofs.length,
    violations,
    note: 'Depth-16 observation packet only: both depth-15 implementations carried whole and checked for flip agreement, parked seats flagged with rulings owed to Daniel and zero flips applied, absent inputs labelled NO_LADDER_SUPPLIED/NO_INPUT_SUPPLIED never zero. No execution, signing, broadcast, numeric returns, or recommendation.',
  };
}

export function dexIntelDepth16Violations(
  input: DexIntelDepth16Input = {},
): string[] {
  const p = dexIntelDepth16Packet(input);
  const bad = [...p.violations];
  if (p.execution !== 'DISABLED' || p.canExecute !== false) bad.push('execution-not-disabled');
  if (p.signing !== 'DISABLED' || p.broadcast !== 'DISABLED') bad.push('signing-broadcast-not-disabled');
  if (p.workers !== 0) bad.push('workers-not-zero');
  if (!p.depth15ImplementationsAgreeOnFlips) bad.push('flip-agreement');
  if (p.parkedFlipsFlagged.flipsApplied !== 0) bad.push('flips-applied-not-zero');
  return bad;
}
