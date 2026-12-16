/* DEX + Intelligence depth-9 packet (Wave14 DEX-INTEL
 * DEPTH9, 2026-12-16). One evidence object tying together,
 * without changing any of them:
 *  - the depth-8 packet whole (DEX58 partition re-derived
 *    53+2+3+0=58 or drift flagged, parked seats FLAGGED ONLY
 *    with flipsApplied 0 and rulings owed, depth-5/6/7/8 quote
 *    and liquidity evidence, intel censuses, enumerated
 *    canExecute proofs),
 *  - depth-9 quote tail/trimmed-mean contrast and
 *    per-lane deviation spread/sign flips, and depth-9
 *    liquidity mean/median + Gini concentration, measured only from
 *    caller-supplied inputs (absent input reads
 *    NO_LADDER_SUPPLIED / NO_INPUT_SUPPLIED, never zero).
 * Flips are Daniel's alone: this packet flags, never flips.
 * Observation/quote evidence only: execution DISABLED,
 * canExecute false, signing/broadcast DISABLED, no numeric
 * returns, no lane/pool recommendation. Pure: fetches
 * nothing, connects nothing, spawns no worker. */
import {
  dexIntelDepth8Packet, type DexIntelDepth8Input,
  type DexIntelDepth8Packet,
} from './dex-intel-depth8';
import {
  dexLiquidityRiskEvidenceDepth9,
  dexLiquidityRiskEvidenceDepth9Violations,
  dexQuoteEvidenceDepth9,
  dexQuoteEvidenceDepth9Violations,
  type DexLiquidityRiskEvidenceDepth9,
  type DexQuoteEvidenceDepth9,
} from '../packages/knowledge-data/src/live-data-dexdepth';

export type DexIntelDepth9Input = DexIntelDepth8Input;

export interface DexIntelDepth9Packet {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  workers: 0;
  /** Depth-8 packet whole: DEX58 53+2+3+0 re-derived or
   *  drift flagged; parked flips flagged only, 0 applied. */
  depth8: DexIntelDepth8Packet;
  quoteEvidence9: DexQuoteEvidenceDepth9 | null;
  quoteEvidenceState: 'MEASURED_FROM_SUPPLIED_LADDER' | 'NO_LADDER_SUPPLIED';
  liquidityRisk9: DexLiquidityRiskEvidenceDepth9 | null;
  liquidityRiskState: 'MEASURED_FROM_SUPPLIED_INPUT' | 'NO_INPUT_SUPPLIED';
  /** Every execution surface touched, read from the objects
   *  themselves (depth-8 proofs carried, depth-9 added). */
  canExecuteProofs: {
    surface: string;
    execution: string;
    canExecute: false;
  }[];
  violations: string[];
  note: string;
}

export function dexIntelDepth9Packet(
  input: DexIntelDepth9Input = {},
): DexIntelDepth9Packet {
  const { ladder, liquidityRisk } = input;
  const depth8 = dexIntelDepth8Packet(input);
  const quoteEvidence9 = ladder ? dexQuoteEvidenceDepth9(ladder) : null;
  const liquidityRisk9 = liquidityRisk
    ? dexLiquidityRiskEvidenceDepth9(liquidityRisk) : null;

  const violations: string[] = [
    ...depth8.violations.map((v) => `depth8:${v}`),
    ...(ladder
      ? dexQuoteEvidenceDepth9Violations(ladder, quoteEvidence9 ?? undefined)
        .map((v) => `quote9:${v}`)
      : []),
    ...(liquidityRisk
      ? dexLiquidityRiskEvidenceDepth9Violations(
          liquidityRisk, liquidityRisk9 ?? undefined)
        .map((v) => `liquidity-risk9:${v}`)
      : []),
  ];
  if (depth8.depth7.parkedFlips.flipsApplied !== 0)
    violations.push('parked-flips-applied');
  if (!depth8.depth7.dex58.derivationPreserved)
    violations.push('dex58-derivation-drift-from-53+2+3+0');

  const proof = (
    surfaceName: string, execution: string, canExecute: boolean,
  ) => {
    if (execution !== 'DISABLED' || canExecute !== false)
      violations.push(`can-execute-proof-failed:${surfaceName}`);
    return { surface: surfaceName, execution, canExecute: false as const };
  };
  const canExecuteProofs = [
    ...depth8.canExecuteProofs,
    proof('dex-intel-depth8-packet', depth8.execution, depth8.canExecute),
    ...(quoteEvidence9 ? [proof('quote-evidence-depth9',
      quoteEvidence9.execution, quoteEvidence9.canExecute)] : []),
    ...(liquidityRisk9 ? [proof('liquidity-risk-depth9',
      liquidityRisk9.execution, liquidityRisk9.canExecute)] : []),
  ];

  return {
    execution: 'DISABLED', canExecute: false, observationOnly: true,
    signing: 'DISABLED', broadcast: 'DISABLED', workers: 0,
    depth8,
    quoteEvidence9,
    quoteEvidenceState: ladder
      ? 'MEASURED_FROM_SUPPLIED_LADDER' : 'NO_LADDER_SUPPLIED',
    liquidityRisk9,
    liquidityRiskState: liquidityRisk
      ? 'MEASURED_FROM_SUPPLIED_INPUT' : 'NO_INPUT_SUPPLIED',
    canExecuteProofs,
    violations,
    note: 'Depth-9 evidence packet only: depth-8 packet carried whole (DEX58 partition re-derived 53+2+3+0=58 preserved or drift flagged, parked seats flagged with rulings owed and zero flips applied), depth-9 tail/trimmed-mean contrast, deviation spread/sign flips and liquidity Gini concentration measured only from supplied inputs, and every touched execution surface enumerated with canExecute false. No execution, no numeric returns, no recommendation.',
  };
}
