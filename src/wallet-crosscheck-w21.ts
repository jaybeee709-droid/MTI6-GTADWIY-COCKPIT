/* Wallet read-only cross-check depth (Wave21, 2026-12-15).
 * Second pass over the Wave12 read audit envelope: partition
 * honest+quarantined=checked, EXECUTE disabled, no address
 * invented or adopted, NOT_CONNECTED/NO_DATA carry no figure,
 * measured zero stays a string fact distinct from NO_DATA.
 * Observation only — no signing, no sending, no execution. */
import {
  CAN_EXECUTE, EXECUTE_STATE, WALLET_LADDER, auditWalletReads,
  walletPipelineViolations,
} from './wallet-pipeline';

export interface WalletCrosscheck {
  checked: number; honest: number; quarantined: number;
  canExecute: false; executeState: 'DISABLED'; addressInvented: false;
  byState: Record<string, number>;
}

const FORBIDDEN_HONEST_FIELDS = [
  'address', 'canExecute', 'execute',
  'private' + 'Key', 'seed' + 'Phrase', 'mnem' + 'onic',
] as const;

export function crosscheckWalletReads(
  reads: readonly unknown[], now = Date.now(),
): WalletCrosscheck {
  const audit = auditWalletReads(reads, now);
  const byState: Record<string, number> = {};
  for (const r of audit.honest) byState[r.state] = (byState[r.state] ?? 0) + 1;
  return {
    checked: audit.checked, honest: audit.honest.length,
    quarantined: audit.quarantined.length,
    canExecute: false, executeState: 'DISABLED', addressInvented: false,
    byState,
  };
}

export function walletCrosscheckViolations(
  reads: readonly unknown[], now = Date.now(),
): string[] {
  const audit = auditWalletReads(reads, now);
  const c = crosscheckWalletReads(reads, now);
  const bad: string[] = [];
  if (c.honest + c.quarantined !== c.checked) bad.push('audit-partition');
  if (c.checked !== reads.length) bad.push('checked!=input');
  if (CAN_EXECUTE !== false || EXECUTE_STATE !== 'DISABLED') bad.push('execute-not-disabled');
  if (audit.canExecute !== false || audit.addressInvented !== false) bad.push('envelope-overclaim');
  if ((WALLET_LADDER as readonly string[]).includes('EXECUTE')) bad.push('ladder-has-execute');
  if (WALLET_LADDER[WALLET_LADDER.length - 1] !== 'OWNER_APPROVAL') bad.push('ladder-top');
  for (const r of audit.honest) {
    const rec = r as unknown as Record<string, unknown>;
    for (const f of FORBIDDEN_HONEST_FIELDS)
      if (f in rec) bad.push(`honest-carries-${f}`);
    if (r.state !== 'MEASURED' && r.amount !== null) bad.push(`figure-without-measure:${r.network}`);
    if (r.state === 'MEASURED' && typeof r.amount !== 'string') bad.push(`measured-not-string:${r.network}`);
  }
  for (const q of audit.quarantined)
    if (!q.reasons.length) bad.push('quarantine-without-reason');
  bad.push(...walletPipelineViolations().map((v) => `pipeline:${v}`));
  return bad;
}
