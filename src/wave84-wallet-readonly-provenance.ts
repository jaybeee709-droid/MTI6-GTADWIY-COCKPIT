/* Wave84 Wallet read-only provenance (2026-12-16, base 55a8f4f).
 * A wallet amount is only as honest as its read chain: supplied
 * address -> named read source -> attested read time -> chain id.
 * Any missing link keeps the amount NO_DATA (never $0.00, never a
 * summed total, no address invented or adopted). Sign/submit/
 * execute claims are defects: EXECUTE is disabled by design and
 * preparation caps at PREPARED_NOT_EXECUTED. Pure classification
 * of supplied evidence; nothing connects, signs, or spends.
 * Execution DISABLED. */
import { CAN_EXECUTE } from './wallet-pipeline';

export interface Wave84Read {
  addressSupplied: boolean;
  readSource?: string | null;
  readAtMs?: number | null;
  chainId?: number | null;
  balanceMeasured?: boolean;
  signClaimed?: boolean;
  submitClaimed?: boolean;
  executeClaimed?: boolean;
  totalClaimed?: boolean;
}
export interface Wave84Census {
  state: 'MEASURED_FROM_SUPPLIED_EVIDENCE' | 'NO_INPUT_SUPPLIED';
  chainLinks: Record<'address' | 'source' | 'readTime' | 'chainId', boolean>;
  chainComplete: boolean;
  amount: 'NO_DATA' | 'MEASURED_SUPPLIED';
  total: null;
  addressInvented: false;
  executeState: 'PREPARED_NOT_EXECUTED';
  defects: string[];
  canExecute: false;
  execution: 'DISABLED';
  label: string;
}
export function wave84Census(read?: Wave84Read): Wave84Census {
  const defects: string[] = [];
  if (CAN_EXECUTE !== false) defects.push('CRITICAL: CAN_EXECUTE is not false');
  const links = {
    address: Boolean(read?.addressSupplied),
    source: Boolean(read?.readSource),
    readTime: read?.readAtMs != null,
    chainId: read?.chainId != null,
  };
  const chainComplete = Object.values(links).every(Boolean);
  if (read?.balanceMeasured && !chainComplete) {
    const missing = Object.entries(links).filter(([, v]) => !v).map(([k]) => k).join(',');
    defects.push(`measured balance with incomplete read chain (missing ${missing}) — amount stays NO_DATA`);
  }
  if (read?.signClaimed) defects.push('signing claimed — read-only surface, no signing authority');
  if (read?.submitClaimed) defects.push('transaction submit claimed — no submission path exists');
  if (read?.executeClaimed) defects.push('execute claimed — EXECUTE disabled by design, PREPARED is the ceiling');
  if (read?.totalClaimed) defects.push('summed wallet total claimed — totals are never summed across reads');
  return {
    state: read ? 'MEASURED_FROM_SUPPLIED_EVIDENCE' : 'NO_INPUT_SUPPLIED',
    chainLinks: links, chainComplete,
    amount: chainComplete && read?.balanceMeasured ? 'MEASURED_SUPPLIED' : 'NO_DATA',
    total: null, addressInvented: false,
    executeState: 'PREPARED_NOT_EXECUTED',
    defects, canExecute: false, execution: 'DISABLED',
    label: 'Amount only with a complete supplied read chain; NO_DATA is not $0.00; '
      + 'no address invented, no total summed. Execution DISABLED.',
  };
}
export function wave84Violations(c: Wave84Census): string[] {
  const v: string[] = [];
  if (c.canExecute !== false || c.execution !== 'DISABLED') v.push('execution-not-disabled');
  if (c.amount === 'MEASURED_SUPPLIED' && !c.chainComplete) v.push('amount-without-complete-chain');
  if (c.total !== null) v.push('total-summed');
  if (c.addressInvented !== false) v.push('address-invented');
  return v;
}
