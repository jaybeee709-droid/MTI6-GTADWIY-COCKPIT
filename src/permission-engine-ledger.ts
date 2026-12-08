/* MTI6 — Permission Engine → Work Ledger port (F2/F4 integration point).
 *
 * Applied 2026-12-08 to the development branch (F2 build,
 * worktree build-b-f2). NOT pushed, NOT deployed. See
 * docs/F2-PERMISSION-ENGINE.md.
 *
 * F4 (Work Ledger, W4) is a SEPARATE workstream running in
 * parallel. This file does NOT build it. It defines the port the
 * Engine will write verdicts through once the Ledger exists, so
 * the F4 build has a stable interface to implement against —
 * and so the Engine's verdicts have a durable record to land in
 * from day one (rollout starts with Ledger plus Engine, MAP
 * §10).
 *
 * Until F4 lands, verdicts land in the F3 Audit Trail (see
 * permission-engine-audit.ts) and the in-page verdict log (see
 * permission-engine-store.ts). The null port below reports
 * honestly that the Ledger is not built; it never pretends a
 * verdict landed in a Ledger that does not exist.
 *
 * Work Item fields this Engine owns the vocabulary for (W4 MAP
 * §2.4): `permissionLevel` and `permissionDomain` take their
 * values from the six-level scale (PermissionLevel) and the
 * domain table (PermissionDomain) in permission-engine.ts.
 * A Work Item naming a permission level does not grant it.
 */

import type { PermissionVerdict } from './permission-engine';

export interface LedgerVerdictLink {
  /** Work Item the verdict belongs to. */
  workId: string;
  /** Audit Trail record id for the verdict entry. */
  auditRecordId: string | null;
  /** F3 chain link, once the trail returns it. */
  chainPosition: number | null;
  chainStatus: 'VALID' | 'LEGACY' | 'TAMPERED' | 'UNKNOWN';
}

export type LedgerVerdictResult =
  | { ok: true; link: LedgerVerdictLink }
  | { ok: false; reason: string };

/** The port F4 implements. One method: attach a verdict to
 *  its Work Item (auditRefs + auditChain on the item, W4 MAP
 *  §2.8). The Ledger owns the work record; the Engine writes
 *  verdicts TO it and never owns it. */
export interface VerdictLedgerPort {
  recordVerdictOnWorkItem(
    workId: string,
    verdict: PermissionVerdict,
  ): Promise<LedgerVerdictResult>;
  /** True once the Ledger exists and the port is live. */
  readonly isLive: boolean;
}

/** Null port: the Work Ledger is not built yet (F4, separate
 *  workstream). Every call reports that honestly instead of
 *  pretending the verdict landed. */
export const nullLedgerPort: VerdictLedgerPort = {
  isLive: false,
  async recordVerdictOnWorkItem(): Promise<LedgerVerdictResult> {
    return {
      ok: false,
      reason: 'Work Ledger not built (F4, separate workstream). Verdicts land in the F3 Audit Trail and the in-page verdict log until the Ledger exists.',
    };
  },
};

/** Optimistic-concurrency version check (W4 MAP §2.8): a
 *  write naming a stale version is refused and the refusal
 *  recorded. The Engine performs this check on the version it
 *  read; the Ledger enforces it at write time. */
export function isStaleVersion(readVersion: number, currentVersion: number): boolean {
  return readVersion !== currentVersion;
}
