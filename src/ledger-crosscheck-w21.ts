/* F4 work-ledger shadow cross-check depth (Wave21).
 * Second pass over the read-only shadow client status:
 * enforcement/gate/dual-write OFF, mode SHADOW_READ_ONLY_PREP,
 * read ops disjoint from refused write ops, endpoint shape
 * validation, forged status named. Shadow only — no write is
 * sent, no enforcement flips, Runtime stays held (flag only). */
import {
  LEDGER_CLIENT_DUAL_WRITE, LEDGER_CLIENT_ENFORCEMENT, LEDGER_CLIENT_GATE,
  LEDGER_CLIENT_MODE, LEDGER_READ_OPS, LEDGER_WRITE_OPS_REFUSED,
  auditLedgerClientStatus, createWorkLedgerReadClient, validateLedgerEndpoint,
  type LedgerClientStatus,
} from './work-ledger-client';

export interface LedgerCrosscheck {
  mode: string; enforcement: false; gate: false; dualWrite: false;
  readOps: readonly string[]; writeOpsRefused: readonly string[];
  opsDisjoint: boolean; configured: boolean; runtime: 'HELD_FLAG_ONLY';
}

export function crosscheckLedgerStatus(
  status: LedgerClientStatus = createWorkLedgerReadClient({}).status(),
): LedgerCrosscheck {
  const read = new Set<string>(status.readOps);
  return {
    mode: status.mode, enforcement: false, gate: false, dualWrite: false,
    readOps: status.readOps, writeOpsRefused: status.writeOpsRefused,
    opsDisjoint: status.writeOpsRefused.every((op) => !read.has(op)),
    configured: status.configured, runtime: 'HELD_FLAG_ONLY',
  };
}

export function ledgerCrosscheckViolations(
  status: LedgerClientStatus = createWorkLedgerReadClient({}).status(),
): string[] {
  const c = crosscheckLedgerStatus(status);
  const bad: string[] = [];
  if (LEDGER_CLIENT_MODE !== 'SHADOW_READ_ONLY_PREP') bad.push('mode-not-shadow');
  if (LEDGER_CLIENT_ENFORCEMENT !== false) bad.push('enforcement-on');
  if (LEDGER_CLIENT_GATE !== false) bad.push('gate-on');
  if (LEDGER_CLIENT_DUAL_WRITE !== false) bad.push('dual-write-on');
  if (c.mode !== LEDGER_CLIENT_MODE) bad.push('status-mode-mismatch');
  if (!c.opsDisjoint) bad.push('read-write-ops-overlap');
  if (LEDGER_READ_OPS.some((op) => (LEDGER_WRITE_OPS_REFUSED as readonly string[]).includes(op)))
    bad.push('constant-ops-overlap');
  if (validateLedgerEndpoint('https://cp.example.test/#frag') !== null)
    bad.push('fragment-endpoint-accepted');
  if (validateLedgerEndpoint('http://cp.example.test/') !== null)
    bad.push('http-endpoint-accepted');
  if (!validateLedgerEndpoint('https://cp.example.test/')) bad.push('https-endpoint-refused');
  bad.push(...auditLedgerClientStatus(status).map((v) => `status:${v}`));
  return bad;
}
