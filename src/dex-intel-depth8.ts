/* DEX + Intelligence depth-8 packet (Wave10 DEX-INTEL
 * DEPTH8, 2026-12-15). One evidence object tying together,
 * without changing any of them:
 *  - the depth-7 packet whole (DEX58 partition re-derived
 *    53+2+3+0=58 or drift flagged, parked seats FLAGGED ONLY
 *    with flipsApplied 0 and rulings owed, depth-5/6/7 quote
 *    and liquidity evidence, intel censuses, enumerated
 *    canExecute proofs),
 *  - depth-8 quote robust dispersion (IQR/MAD) and
 *    deviation-sign persistence, and depth-8 liquidity
 *    median/top-share concentration, measured only from
 *    caller-supplied inputs (absent input reads
 *    NO_LADDER_SUPPLIED / NO_INPUT_SUPPLIED, never zero).
 * Flips are Daniel's alone: this packet flags, never flips.
 * Observation/quote evidence only: execution DISABLED,
 * canExecute false, signing/broadcast DISABLED, no numeric
 * returns, no lane/pool recommendation. Pure: fetches
 * nothing, connects nothing, spawns no worker. */
import {
  dexIntelDepth7Packet, type DexIntelDepth7Input,
  type DexIntelDepth7Packet,
} from './dex-intel-depth7';
import {
  dexLiquidityRiskEvidenceDepth8,
  dexLiquidityRiskEvidenceDepth8Violations,
  dexQuoteEvidenceDepth8,
  dexQuoteEvidenceDepth8Violations,
  type DexLiquidityRiskEvidenceDepth8,
  type DexQuoteEvidenceDepth8,
} from '../packages/knowledge-data/src/live-data-dexdepth';

export type DexIntelDepth8Input = DexIntelDepth7Input;

export interface DexIntelDepth8Packet {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  workers: 0;
  /** Depth-7 packet whole: DEX58 53+2+3+0 re-derived or
   *  drift flagged; parked flips flagged only, 0 applied. */
  depth7: DexIntelDepth7Packet;
  quoteEvidence8: DexQuoteEvidenceDepth8 | null;
  quoteEvidenceState: 'MEASURED_FROM_SUPPLIED_LADDER' | 'NO_LADDER_SUPPLIED';
  liquidityRisk8: DexLiquidityRiskEvidenceDepth8 | null;
  liquidityRiskState: 'MEASURED_FROM_SUPPLIED_INPUT' | 'NO_INPUT_SUPPLIED';
  /** Every execution surface touched, read from the objects
   *  themselves (depth-7 proofs carried, depth-8 added). */
  canExecuteProofs: {
    surface: string;
    execution: string;
    canExecute: false;
  }[];
  violations: string[];
  note: string;
}

export function dexIntelDepth8Packet(
  input: DexIntelDepth8Input = {},
): DexIntelDepth8Packet {
  const { ladder, liquidityRisk } = input;
  const depth7 = dexIntelDepth7Packet(input);
  const quoteEvidence8 = ladder ? dexQuoteEvidenceDepth8(ladder) : null;
  const liquidityRisk8 = liquidityRisk
    ? dexLiquidityRiskEvidenceDepth8(liquidityRisk) : null;

  const violations: string[] = [
    ...depth7.violations.map((v) => `depth7:${v}`),
    ...(ladder
      ? dexQuoteEvidenceDepth8Violations(ladder, quoteEvidence8 ?? undefined)
        .map((v) => `quote8:${v}`)
      : []),
    ...(liquidityRisk
      ? dexLiquidityRiskEvidenceDepth8Violations(
          liquidityRisk, liquidityRisk8 ?? undefined)
        .map((v) => `liquidity-risk8:${v}`)
      : []),
  ];
  if (depth7.parkedFlips.flipsApplied !== 0)
    violations.push('parked-flips-applied');
  if (!depth7.dex58.derivationPreserved)
    violations.push('dex58-derivation-drift-from-53+2+3+0');

  const proof = (
    surfaceName: string, execution: string, canExecute: boolean,
  ) => {
    if (execution !== 'DISABLED' || canExecute !== false)
      violations.push(`can-execute-proof-failed:${surfaceName}`);
    return { surface: surfaceName, execution, canExecute: false as const };
  };
  const canExecuteProofs = [
    ...depth7.canExecuteProofs,
    proof('dex-intel-depth7-packet', depth7.execution, depth7.canExecute),
    ...(quoteEvidence8 ? [proof('quote-evidence-depth8',
      quoteEvidence8.execution, quoteEvidence8.canExecute)] : []),
    ...(liquidityRisk8 ? [proof('liquidity-risk-depth8',
      liquidityRisk8.execution, liquidityRisk8.canExecute)] : []),
  ];

  return {
    execution: 'DISABLED', canExecute: false, observationOnly: true,
    signing: 'DISABLED', broadcast: 'DISABLED', workers: 0,
    depth7,
    quoteEvidence8,
    quoteEvidenceState: ladder
      ? 'MEASURED_FROM_SUPPLIED_LADDER' : 'NO_LADDER_SUPPLIED',
    liquidityRisk8,
    liquidityRiskState: liquidityRisk
      ? 'MEASURED_FROM_SUPPLIED_INPUT' : 'NO_INPUT_SUPPLIED',
    canExecuteProofs,
    violations,
    note: 'Depth-8 evidence packet only: depth-7 packet carried whole (DEX58 partition re-derived 53+2+3+0=58 preserved or drift flagged, parked seats flagged with rulings owed and zero flips applied), depth-8 IQR/MAD dispersion, sign persistence and liquidity concentration measured only from supplied inputs, and every touched execution surface enumerated with canExecute false. No execution, no numeric returns, no recommendation.',
  };
}
