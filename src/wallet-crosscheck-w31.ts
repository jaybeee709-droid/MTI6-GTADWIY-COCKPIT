/* Wallet honesty cross-check (Wave31, 2026-12-16).
 * Set-level contradictions Wave21 did not name: same pair
 * MEASURED + NOT_CONNECTED, credential/query/fragment riding a
 * recorded source, batch census vs read-set agreement. Measured
 * zero stays distinct from NO_DATA; total never summed; EXECUTE
 * DISABLED; no address invented or adopted. Observation only. */
import {
  CAN_EXECUTE, EXECUTE_STATE, auditWalletReadSetDepth,
  walletReadBatchCensus, walletReadBatchLine,
} from './wallet-pipeline';

export interface WalletW31Audit {
  checked: number;
  honest: number;
  quarantined: number;
  violations: string[];
  batchViolations: string[];
  censusAgreement: boolean;
  total: null;
  totalState: 'NOT_SUMMED';
  canExecute: false;
  executeState: 'DISABLED';
  addressInvented: false;
  line: string;
}

export function auditWalletW31(
  reads: readonly unknown[],
  now = Date.now(),
): WalletW31Audit {
  const depth = auditWalletReadSetDepth(reads, now);
  const batch = walletReadBatchCensus(reads, now);
  return {
    checked: depth.checked,
    honest: depth.honest,
    quarantined: depth.quarantined,
    violations: depth.violations,
    batchViolations: batch.violations,
    censusAgreement:
      depth.checked === batch.checked &&
      depth.honest === batch.honestCount &&
      depth.quarantined === batch.quarantinedCount,
    total: depth.total,
    totalState: depth.totalState,
    canExecute: false,
    executeState: 'DISABLED',
    addressInvented: false,
    line: walletReadBatchLine(batch),
  };
}

export function walletW31Violations(
  reads: readonly unknown[],
  now = Date.now(),
): string[] {
  const a = auditWalletW31(reads, now);
  const bad: string[] = [];
  if (CAN_EXECUTE !== false || EXECUTE_STATE !== 'DISABLED') bad.push('execute-not-disabled');
  if (!a.censusAgreement) bad.push('census-disagreement');
  if (a.honest + a.quarantined !== a.checked) bad.push('audit-partition');
  if (a.total !== null || a.totalState !== 'NOT_SUMMED') bad.push('total-summed');
  if (/\$0(\.00)?\b/.test(a.line) && !/never \$0/.test(a.line)) bad.push('line-claims-zero');
  bad.push(...a.violations);
  return bad;
}
