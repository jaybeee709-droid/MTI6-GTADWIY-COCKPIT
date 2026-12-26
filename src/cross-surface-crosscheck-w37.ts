/* Wave 37 Crypto/WorldMap/Encyclopedia/Knowledge cross-check
 * depth-2 (2026-12-16).
 *
 * One second pass that runs the four surfaces' own honesty
 * checks side by side and refuses to merge their universes:
 *  - DEX and CEX World (Wave 19 census over the canonical 58):
 *    data states stay distinct, gaps NOT_RECORDED, ladder
 *    top never EXECUTE, execution DISABLED on all 58.
 *  - World Map/Globe (Wave 19 honesty): UNKNOWN coords never
 *    0,0, truncated subset never the total, mixed sources
 *    never LIVE. No tiles/provider/fetch added here.
 *  - Encyclopedia (Wave 20 cross-check over rows passed IN):
 *    structural partitions only; truth stays UNVERIFIED,
 *    never promoted by a clean structure.
 *  - Knowledge gate (Wave 20 cross-check over cells passed
 *    IN): matrix complete, financialExecution/settings never
 *    ALLOWED, F2-OPEN-1 and Manasseh/Dan flags only — never
 *    ruled or closed here.
 *
 * Totals are reported per surface and deliberately NOT summed
 * into a grand total: 58 workspaces, globe layers, encyclopedia
 * rows, and gate cells are different universes, and a combined
 * number would be a fabricated claim. Pure; fetches nothing,
 * prices nothing. Execution DISABLED, canExecute false.
 * Taxonomy law unchanged: crypto = DEX and CEX World; non-crypto
 * money-making = Earnings and never appears here.
 */
import {
  cryptoDepth19Census,
  cryptoDepth19Violations,
} from './crypto-world-depth19';
import {
  globeHonestyViolations19,
  globeMixedSourceLabel,
} from './globe-data-honesty';
import {
  crosscheckEncyclopediaRows,
  encyclopediaCrosscheckViolations,
} from './encyclopedia-crosscheck-w20';
import type { EncyclopediaRowLike } from './encyclopedia-integrity-depth';
import {
  crosscheckGateCells,
  gateCrosscheckViolations,
  type GateCellLike,
  type GateFlagsLike,
} from './knowledge-gate-crosscheck-w20';

export interface Wave37Input {
  encyclopediaRows: readonly EncyclopediaRowLike[];
  encyclopediaLevels: readonly string[];
  gateCells: readonly GateCellLike[];
  gateActors: readonly string[];
  gateDomains: readonly string[];
  gateFlags: GateFlagsLike;
}

export interface SurfaceVerdict37 {
  surface: 'crypto' | 'worldmap' | 'encyclopedia' | 'knowledge';
  /** null = count UNMEASURED here (worldmap invariants only), never 0. */
  total: number | null;
  state: string;
  violations: string[];
}

export interface CrossSurface37 {
  surfaces: SurfaceVerdict37[];
  /** Per-surface totals only. No grand total exists: the
   *  universes differ and summing them would fabricate one. */
  totalsBySurface: Record<SurfaceVerdict37['surface'], number | null>;
  defects: string[];
  flags: string[];
  label: string;
  execution: 'DISABLED';
  canExecute: false;
}

export function crossSurfaceWave37(input: Wave37Input): CrossSurface37 {
  const defects: string[] = [];
  const flags: string[] = [];

  const crypto = cryptoDepth19Census();
  const cryptoViolations = cryptoDepth19Violations();
  if (crypto.executionDisabled !== crypto.total) {
    defects.push(`CRYPTO_EXECUTION_NOT_DISABLED_ALL:${crypto.executionDisabled}/${crypto.total}`);
  }
  if (crypto.ladderTopExecute !== 0) defects.push('CRYPTO_LADDER_TOP_EXECUTE');
  if (crypto.byDataStateAndGaps.NOT_CONNECTED.total === 0
    && crypto.byDataStateAndGaps.OWNER_GATED.total === 0) {
    flags.push('CRYPTO_NO_GATED_OR_UNCONNECTED — verify against registry; absence is a claim too');
  }

  const globeViolations = globeHonestyViolations19();
  const mixedLabel = globeMixedSourceLabel(
    { staticRows: 1, snapshotRows: 1, unknownRows: 1 });
  if (/\bLIVE\b/.test(mixedLabel)) defects.push('WORLDMAP_MIXED_SOURCE_CLAIMS_LIVE');

  const enc = crosscheckEncyclopediaRows(input.encyclopediaRows);
  const encViolations = encyclopediaCrosscheckViolations(
    input.encyclopediaRows, input.encyclopediaLevels);
  if (enc.truthState !== 'UNVERIFIED') defects.push('ENCYCLOPEDIA_TRUTH_PROMOTED');
  if (enc.total === 0) {
    flags.push('ENCYCLOPEDIA_EMPTY_INPUT — measured empty is not the recorded corpus; caller passed no rows');
  }

  const gate = crosscheckGateCells(
    input.gateCells, input.gateActors, input.gateDomains);
  const gateViolations = gateCrosscheckViolations(
    input.gateCells, input.gateActors, input.gateDomains, input.gateFlags);
  if (gate.allowedFinancial.length) {
    defects.push(`KNOWLEDGE_FINANCIAL_ALLOWED:${gate.allowedFinancial.join(',')}`);
  }
  if (input.gateFlags.f2Open1.status !== 'OPEN') {
    defects.push('F2-OPEN-1-NOT-OPEN-FLAG — flag only, never closed here');
  }
  if (!/Flag only/.test(input.gateFlags.manassehFlag.note)) {
    defects.push('MANASSEH-NOT-FLAG-ONLY — naming stays flagged, never ruled here');
  }

  const surfaces: SurfaceVerdict37[] = [
    { surface: 'crypto', total: crypto.total,
      state: `EXECUTION_DISABLED_${crypto.executionDisabled}/${crypto.total}`,
      violations: cryptoViolations },
    { surface: 'worldmap', total: null,
      state: 'NONE_LIVE_UNKNOWN_NEVER_0_0', violations: globeViolations },
    { surface: 'encyclopedia', total: enc.total,
      state: enc.truthState, violations: encViolations },
    { surface: 'knowledge', total: gate.cells,
      state: `F2-OPEN-1_${input.gateFlags.f2Open1.status}_FLAG_ONLY`,
      violations: gateViolations },
  ];
  for (const s of surfaces) {
    for (const v of s.violations) defects.push(`${s.surface.toUpperCase()}: ${v}`);
  }
  const totalsBySurface = Object.fromEntries(
    surfaces.map((s) => [s.surface, s.total])) as CrossSurface37['totalsBySurface'];
  const text = JSON.stringify({ surfaces, totalsBySurface, flags });
  if (/\d+(\.\d+)?\s*%|guaranteed|risk score|confidence score|\bbullish\b|\bbearish\b/i.test(text)) {
    defects.push('FORBIDDEN_CLAIM_IN_CROSSCHECK');
  }
  return {
    surfaces,
    totalsBySurface,
    defects,
    flags,
    label: `WAVE37 CROSS-SURFACE ${defects.length === 0 ? 'CLEAN' : `${defects.length} DEFECT(S)`} — `
      + `crypto ${crypto.total} execution DISABLED, worldmap NONE LIVE, `
      + `encyclopedia ${enc.total} UNVERIFIED, knowledge ${gate.cells} cells `
      + 'F2-OPEN-1 OPEN flag only; totals per surface, never summed',
    execution: 'DISABLED',
    canExecute: false,
  };
}

export function crossSurfaceWave37Violations(input: Wave37Input): string[] {
  const c = crossSurfaceWave37(input);
  const bad: string[] = [...c.defects];
  if (c.surfaces.length !== 4) bad.push('surfaces!=4');
  if ('grandTotal' in c) bad.push('grand-total-fabricated');
  if (c.totalsBySurface.crypto !== 58) bad.push(`crypto-total:${c.totalsBySurface.crypto}!=58`);
  if (c.execution !== 'DISABLED' || c.canExecute !== false) bad.push('execution-not-disabled');
  return bad;
}
