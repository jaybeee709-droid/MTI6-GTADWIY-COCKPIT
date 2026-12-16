/* Wave74 (2026-12-16, base 55a8f4f): DEX depth-16 verdict.
 * Observation only, flips flagged 0 applied, ruling owed
 * to Daniel, execution DISABLED, canExecute false. Pure. */
import {
  dexIntelDepth16Packet, dexIntelDepth16Violations,
  type DexIntelDepth16Input,
} from './dex-intel-depth16';

export const WAVE74_EXECUTION = 'DISABLED' as const;

export function wave74Verdict(input: DexIntelDepth16Input = {}) {
  const dex16 = dexIntelDepth16Packet(input);
  return {
    execution: 'DISABLED' as const,
    canExecute: false as const,
    flipsApplied: 0 as const,
    flagged: dex16.parkedFlipsFlagged.flagged,
    rulingOwed: [...dex16.parkedFlipsFlagged.rulingOwed],
    agreeOnFlips: dex16.depth15ImplementationsAgreeOnFlips,
    canExecuteProofs: dex16.canExecuteProofs,
    violations: dexIntelDepth16Violations(input),
    note: 'Wave74 verdict only: DEX depth-16 observation packet, both depth-15 implementations agree flips flagged with ruling owed to Daniel, flipsApplied 0. Execution DISABLED.',
  };
}

export function wave74Violations(input: DexIntelDepth16Input = {}): string[] {
  return wave74Verdict(input).violations;
}
