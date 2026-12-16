/* Wave 24 security F2-F4 posture composition (2026-12-16).
 *
 * One verdict across the foundation security layers, each in
 * its honest state, none rounded up:
 *  - F2 permission engine: SHADOW/OBSERVE only, enforcement
 *    OFF. WOULD_ALLOW/WOULD_DENY are observations, not blocks.
 *    F2-OPEN-1 stays OPEN while the measured bypass remainder
 *    (src/knowledge-bypass-surface.ts) is non-empty; unmeasured
 *    remainder is OPEN_UNMEASURED, never closed, never zero.
 *  - F3 audit chain: verification is a measured state —
 *    VALID only when a verify run measured it, TAMPERED is a
 *    CRITICAL defect, EMPTY/LEGACY/UNMEASURED are never
 *    reported as verified. A claim of "chain verified" with
 *    no measured record count is refused.
 *  - F4 work ledger: client is SHADOW_READ_ONLY_PREP with
 *    enforcement OFF, global gate OFF, dual-write OFF (pinned
 *    constants imported from work-ledger-client.ts, so drift
 *    in those constants fails this audit's tests). Any claim
 *    of gate/enforcement/dual-write ON is a defect; flipping
 *    any of them is a separate owner ruling + build.
 *  - Execution DISABLED throughout: canExecuteTransaction()
 *    false, zero TRANSACTION_SUBMIT/FINANCIAL_EXECUTION
 *    providers. Claims otherwise are CRITICAL.
 *  - Secret grant/reveal/move requests are refused; names
 *    only, values never echoed.
 *
 * Pure composition over measured inputs + pinned constants.
 * No fetch, no enforcement change, no execution.
 */
import { f2Open1Remainder, f2Open1State } from './knowledge-bypass-surface';
import {
  LEDGER_CLIENT_DUAL_WRITE,
  LEDGER_CLIENT_ENFORCEMENT,
  LEDGER_CLIENT_GATE,
  LEDGER_CLIENT_MODE,
} from './work-ledger-client';

export type F3ChainState =
  | 'VALID_MEASURED' | 'TAMPERED' | 'EMPTY' | 'LEGACY' | 'UNMEASURED';

export interface F2F4PostureInput {
  enforcementClaim?: string | null;
  gateClaim?: string | null;
  dualWriteClaim?: boolean | null;
  /** Measured F3 chain state; omit/null = UNMEASURED. */
  f3ChainState?: F3ChainState | null;
  /** Records covered by the F3 verify run; required for VALID. */
  f3VerifiedRecordCount?: number | null;
  f3ClaimedVerified?: boolean | null;
  executionClaimedEnabled?: boolean | null;
  providersWithTransactionSubmit?: number | null;
  secretGrantRequested?: boolean | null;
  shadowWouldAllow?: number | null;
  shadowWouldDeny?: number | null;
}

export interface F2F4Posture {
  f2: { mode: 'SHADOW_OBSERVE_ONLY'; enforcement: 'OFF'; f2Open1: string; remainder: number; label: string };
  f3: { chain: F3ChainState; verifiedRecordCount: number | null; label: string };
  f4: { mode: typeof LEDGER_CLIENT_MODE; enforcement: false; gate: false; dualWrite: false; label: string };
  execution: 'DISABLED';
  defects: string[];
  label: string;
}

export function auditF2F4Posture(input: F2F4PostureInput = {}): F2F4Posture {
  const defects: string[] = [];
  const remainder = f2Open1Remainder().length;
  const f2Open1 = remainder > 0 ? 'OPEN' : f2Open1State();

  if (input.enforcementClaim && input.enforcementClaim.toUpperCase() !== 'OFF') {
    defects.push('UNRULED_ENFORCEMENT_CLAIM — F2 enforcement claimed ON; stays OFF (shadow/observe only)');
  }
  if (input.gateClaim && input.gateClaim.toUpperCase() !== 'OFF') {
    defects.push('UNRULED_GATE_CLAIM — F4 global gate claimed ON; stays OFF');
  }
  if (input.dualWriteClaim === true) {
    defects.push('DUAL_WRITE_CLAIM — F4 dual-write claimed; pinned OFF, no second store exists');
  }
  // Pinned-constant drift guard (also pinned by tests).
  if (LEDGER_CLIENT_ENFORCEMENT !== false || LEDGER_CLIENT_GATE !== false
    || LEDGER_CLIENT_DUAL_WRITE !== false) {
    defects.push('CRITICAL: F4 pinned constants drifted from OFF');
  }

  const chain: F3ChainState = input.f3ChainState ?? 'UNMEASURED';
  const count = input.f3VerifiedRecordCount ?? null;
  if (chain === 'TAMPERED') {
    defects.push('CRITICAL: F3 audit chain TAMPERED — frozen, never reported verified');
  }
  if (chain === 'VALID_MEASURED' && (count === null || !Number.isFinite(count) || count <= 0)) {
    defects.push('F3_VALID_WITHOUT_MEASUREMENT — VALID needs a measured record count > 0; EMPTY is not verified');
  }
  if (input.f3ClaimedVerified === true && chain !== 'VALID_MEASURED') {
    defects.push(`F3_VERIFIED_CLAIM_REFUSED — chain is ${chain}, not VALID_MEASURED`);
  }
  if (input.executionClaimedEnabled === true) {
    defects.push('CRITICAL: execution claimed enabled — canExecuteTransaction() is false; execution DISABLED');
  }
  if ((input.providersWithTransactionSubmit ?? 0) > 0) {
    defects.push('CRITICAL: providers carrying TRANSACTION_SUBMIT/FINANCIAL_EXECUTION must be zero');
  }
  if (input.secretGrantRequested === true) {
    defects.push('SECRET_GRANT_REFUSED — secrets are never granted/revealed/moved by an audit; names only');
  }

  return {
    f2: {
      mode: 'SHADOW_OBSERVE_ONLY', enforcement: 'OFF', f2Open1, remainder,
      label: `F2 SHADOW/OBSERVE, enforcement OFF, F2-OPEN-1 ${f2Open1} (measured remainder ${remainder}); `
        + `shadow WOULD_ALLOW ${input.shadowWouldAllow ?? 'UNMEASURED'} / WOULD_DENY ${input.shadowWouldDeny ?? 'UNMEASURED'} are observations, not blocks`,
    },
    f3: {
      chain, verifiedRecordCount: chain === 'VALID_MEASURED' ? count : null,
      label: chain === 'VALID_MEASURED'
        ? `F3 audit chain VALID_MEASURED over ${count} record(s)`
        : `F3 audit chain ${chain} — not verified (EMPTY/LEGACY/UNMEASURED never upgrade to verified)`,
    },
    f4: {
      mode: LEDGER_CLIENT_MODE, enforcement: false, gate: false, dualWrite: false,
      label: `F4 ledger client ${LEDGER_CLIENT_MODE}, enforcement OFF, gate OFF, dual-write OFF`,
    },
    execution: 'DISABLED',
    defects,
    label: `F2-F4 POSTURE enforcement OFF, F2-OPEN-1 ${f2Open1}, F3 ${chain}, `
      + `F4 ${LEDGER_CLIENT_MODE} gate OFF, execution DISABLED, ${defects.length} defect(s)`,
  };
}
