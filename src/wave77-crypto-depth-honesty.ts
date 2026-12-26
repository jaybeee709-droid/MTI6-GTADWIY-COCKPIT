/* Wave77 (2026-12-16, base 55a8f4f): DEX and CEX World depth honesty.
 * Three-way agreement, without changing any leg: Wave51
 * crosscheck (supplied input; absent = UNMEASURED, never
 * assumed), Wave43 crypto surface, Crypto29 census direct.
 * New here: totals/complete/withGaps/executionDisabled must
 * agree across all measured legs, check cells partition as
 * 6 checks x 58 = 348 with every check row summing to 58,
 * category matrix rows sum to 58, uncategorised stays named
 * UNCATEGORISED_NOT_RECORDED (never assigned by invention).
 * Gaps NOT_RECORDED: cost UNKNOWN never zero, unprofiled
 * risk never safe. Taxonomy: crypto = DEX and CEX World;
 * non-crypto money = Earnings, absent here. No prices, no
 * scores, no fetch. Execution DISABLED 58/58, canExecute
 * false, runtime NOT_ACTIVATED. Manasseh/Dan flag only. */
import { crosscheckWave51, wave51Violations, type Wave51Input } from './wave51-crypto-world-knowledge-crosscheck';
import { wave43Verdict, wave43Violations } from './wave43-mobile-crypto-worldmap-depth';
import { cryptoDepth29Census, cryptoDepth29Violations } from './crypto-world-depth29';
export const WAVE77_EXECUTION = 'DISABLED' as const;
export const WAVE77_RUNTIME = 'NOT_ACTIVATED' as const;
export interface Wave77Input { crosscheck?: Wave51Input; }
export interface Wave77Depth {
  state: 'MEASURED_FROM_SUPPLIED_INPUT' | 'UNMEASURED_NO_INPUT_SUPPLIED';
  total: number; complete: number; withGaps: number;
  executionDisabled: number; checkCells: number; checkIds: number;
  categoryRows: number; uncategorised: number;
  wave51Agrees: boolean | null;
  agreement: { totalsAgree: boolean; gapAgree: boolean; disabledAgree: boolean; checkPartitionExact: boolean; matrixExact: boolean; agrees: boolean };
  defects: string[]; flags: string[]; label: string;
  execution: 'DISABLED'; canExecute: false; runtimeActivation: 'NOT_ACTIVATED';
}
export function crosscheckWave77(input: Wave77Input = {}): Wave77Depth {
  const c29 = cryptoDepth29Census();
  const w43 = wave43Verdict();
  const w51 = input.crosscheck ? crosscheckWave51(input.crosscheck) : null;
  const defects: string[] = [...(w51 ? w51.defects : [])];
  const flags: string[] = [...(w51 ? w51.flags : [])];
  const checkCells = c29.byCheckId.reduce((n, r) => n + r.total, 0);
  const matrixTotal = c29.byCategoryDataState.reduce((n, r) => n + r.total, 0);
  const agreement = {
    totalsAgree: c29.total === 58 && w43.crypto.total === 58 && (!w51 || w51.cryptoAgreement.wave29Total === 58),
    gapAgree: c29.complete === w43.crypto.complete && c29.withGaps === w43.crypto.withGaps && c29.complete + c29.withGaps === 58,
    disabledAgree: c29.executionDisabled === 58 && w43.crypto.executionDisabled === 58 && (!w51 || w51.cryptoAgreement.executionDisabled29 === 58),
    checkPartitionExact: c29.byCheckId.length === 6 && c29.byCheckId.every((r) => r.total === 58 && Object.values(r.byState).reduce((n, x) => n + x, 0) === 58) && checkCells === 348 && w43.crypto.checkCells === 348,
    matrixExact: matrixTotal === 58 && c29.byCategoryDataState.every((r) => Object.values(r.byDataState).reduce((n, x) => n + x, 0) === r.total),
    agrees: false,
  };
  agreement.agrees = agreement.totalsAgree && agreement.gapAgree && agreement.disabledAgree && agreement.checkPartitionExact && agreement.matrixExact && (!w51 || w51.cryptoAgreement.agrees);
  if (!agreement.agrees) defects.push(`W77_CRYPTO_THREE_WAY_DISAGREEMENT — totals=${agreement.totalsAgree}, gap=${agreement.gapAgree}, disabled=${agreement.disabledAgree}, checks=${agreement.checkPartitionExact}, matrix=${agreement.matrixExact}`);
  if (!w51) flags.push('WAVE51_UNMEASURED — no crosscheck input supplied; agreement null, never assumed');
  if (c29.withGaps > 0) flags.push(`CRYPTO_GAPS_NOT_RECORDED — ${c29.withGaps}/58 carry gaps; cost UNKNOWN never zero, risk unprofiled never safe`);
  flags.push('MANASSEH_DAN_FLAG_ONLY — no ruling taken here');
  return {
    state: w51 ? 'MEASURED_FROM_SUPPLIED_INPUT' : 'UNMEASURED_NO_INPUT_SUPPLIED',
    total: c29.total, complete: c29.complete, withGaps: c29.withGaps,
    executionDisabled: c29.executionDisabled, checkCells, checkIds: c29.byCheckId.length,
    categoryRows: c29.byCategoryDataState.length, uncategorised: w43.crypto.uncategorised,
    wave51Agrees: w51 ? w51.cryptoAgreement.agrees : null,
    agreement, defects, flags,
    label: `WAVE77 CRYPTO depth honesty — 58 workspaces three-way ${agreement.agrees ? 'agree' : 'DISAGREE'}, complete ${c29.complete} + gaps ${c29.withGaps} NOT_RECORDED, checks 6x58=${checkCells}, execution DISABLED ${c29.executionDisabled}/58, Wave51 ${w51 ? 'measured' : 'UNMEASURED'}`
      + (defects.length ? `; ${defects.length} defect(s)` : '') + `; ${flags.length} flag(s)`,
    execution: 'DISABLED', canExecute: false, runtimeActivation: 'NOT_ACTIVATED',
  };
}
export function wave77Violations(input: Wave77Input = {}): string[] {
  const c = crosscheckWave77(input);
  const bad = [...c.defects, ...cryptoDepth29Violations().map((v) => `crypto29:${v}`), ...wave43Violations().map((v) => `wave43:${v}`),
    ...(input.crosscheck ? wave51Violations(input.crosscheck).map((v) => `wave51:${v}`) : [])];
  if (!c.agreement.agrees) bad.push('three-way-agreement');
  if (c.execution !== 'DISABLED' || c.canExecute !== false) bad.push('execution-not-disabled');
  if (c.runtimeActivation !== 'NOT_ACTIVATED') bad.push('runtime-activated');
  if (/guaranteed|risk score|confidence score|\bbullish\b|\bbearish\b/i.test(c.label)) bad.push('forbidden-claim');
  return bad;
}
