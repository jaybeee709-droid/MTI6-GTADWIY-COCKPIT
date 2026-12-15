/* MTI6 — Permission Engine → F3 Audit Trail adapter (F2, P-2 Record).
 *
 * Applied 2026-12-08 to the development branch (F2 build,
 * worktree build-b-f2). NOT pushed, NOT deployed. See
 * docs/F2-PERMISSION-ENGINE.md.
 *
 * The Engine decides and emits; the Audit Engine owns the chain
 * (MAP §4.2). This module is the emit side: one audit entry per
 * check, carrying the 8-field envelope, chained into the Audit
 * Trail by F3 Part 1 (prevHash / hash / chainPosition /
 * chainStatus). The Engine never writes the chain directly.
 *
 * REQUIRED COMPANION PATCH: ../../patches/audit-actions.patch
 * adds 'PERMISSION_ALLOWED', 'PERMISSION_DENIED', and
 * 'PERMISSION_WOULD_DENY' to AUDIT_ACTIONS in src/audit-trail.ts.
 * That patch MUST land with this module — loadAuditEvents drops
 * any record whose action is not in AUDIT_ACTIONS, so a verdict
 * emitted without the patch would be written and then invisible
 * on load. The F2 apply-time test asserts the actions exist.
 *
 * The Audit Engine's write path is not permissioned per actor:
 * every action writes its envelope, including denials. An actor
 * may not read an audit record it is not permitted to read
 * (checkAuditRead in permission-engine.ts — Recall Q1/Q2 own
 * records only, actor or target; Q3 worker recall unruled),
 * but no actor may prevent its own
 * action from being recorded.
 *
 * Denials are existence-neutral: a denial's target is the
 * DOMAIN, never the record id that was sought.
 *
 * No secrets: the envelope carries resource references and
 * credential HANDLES only — never a credential value, never a
 * token value. A verdict carrying a secret-shaped value is
 * refused by the store before it reaches this adapter.
 */

import {
  recordAuditEvent,
  type AuditAction,
  type AuditActor,
  type AuditTarget,
} from './audit-trail';
import type { PermissionVerdict } from './permission-engine';

/** Verdict → audit action. WOULD-DENY is its own action so
 *  the shadow log is queryable as shadow, not mixed into
 *  enforcement DENYs. Requires the companion patch (see
 *  header) — without it these actions are dropped on load. */
export function verdictToAuditAction(verdict: PermissionVerdict['verdict']): AuditAction {
  switch (verdict) {
    case 'ALLOW':
      return 'PERMISSION_ALLOWED' as AuditAction;
    case 'DENY':
      return 'PERMISSION_DENIED' as AuditAction;
    case 'WOULD-DENY':
      return 'PERMISSION_WOULD_DENY' as AuditAction;
  }
}

function verdictActorToAuditActor(verdict: PermissionVerdict): AuditActor {
  const who = verdict.envelope.who;
  switch (who.kind) {
    case 'owner':
      return { kind: 'owner' };
    case 'star':
      return { kind: 'star' };
    case 'principal':
      return { kind: 'principal', principalId: who.id ?? 'unknown-principal' };
    case 'worker':
    case 'micro-worker':
      return {
        kind: 'worker',
        workerId: who.id ?? 'unknown-worker',
        parentPrincipalId: 'unknown-principal',
      };
    case 'angel':
      return { kind: 'angel', angelId: who.id ?? 'unknown-angel' };
    default:
      return { kind: 'system' };
  }
}

/** Denials are existence-neutral: the target is the DOMAIN,
 *  never the sought record id. */
function verdictTarget(verdict: PermissionVerdict): AuditTarget {
  const data = verdict.envelope.whichData;
  const capability = verdict.envelope.whichCapability;
  if (verdict.verdict !== 'ALLOW') {
    return { kind: 'knowledge', domain: capability.domain };
  }
  if (verdict.envelope.whatTask) {
    return { kind: 'mission', missionId: verdict.envelope.whatTask };
  }
  if (data) {
    return { kind: 'knowledge', domain: capability.domain };
  }
  return { kind: 'system' };
}

/**
 * Emit one verdict into the F3 Audit Trail. Best-effort,
 * always: a storage failure never fails the check that
 * produced the verdict (same rule as recordAuditEvent).
 * The verdict's own atMs is carried in inputs (the trail
 * stamps its own `at` at write time).
 */
export function emitVerdictToAuditTrail(verdict: PermissionVerdict): void {
  try {
    recordAuditEvent({
      actor: verdictActorToAuditActor(verdict),
      target: verdictTarget(verdict),
      action: verdictToAuditAction(verdict.verdict),
      inputs: {
        permissionVerdict: true,
        verdictId: verdict.verdictId,
        verdictAtMs: verdict.atMs,
        mode: verdict.mode,
        domain: verdict.envelope.whichCapability.domain,
        verb: verdict.envelope.whichCapability.verb,
        writeCategory: verdict.envelope.whichCapability.category,
        levelHeld: verdict.levelHeld,
        levelRequired: verdict.levelRequired,
        authorityKind: verdict.envelope.whatAuthority.kind,
        authorityRef: verdict.envelope.whatAuthority.ref,
        workId: verdict.envelope.whatTask,
        scopePartFailed: verdict.scopePartFailed,
        ownerGatedClass: verdict.ownerGatedClass,
      },
      outputs: {
        verdict: verdict.verdict,
        rule: verdict.reason ?? 'allowed',
        proceeded: verdict.envelope.whatResult.proceeded,
        cost: verdict.envelope.whatCost,
      },
      result: verdict.verdict === 'ALLOW' ? 'SUCCESS' : 'DENIED',
      reason: verdict.detail,
      approval: null,
      gateType: 'Confirmation',
    });
  } catch {
    // Best-effort: the check stands; the audit write is lost
    // and warned about by recordAuditEvent itself.
  }
}

/** The sink the store/check path calls after every decide():
 *  record the verdict in the in-page verdict log AND emit it
 *  to the F3 chain. One function, both records, so a verdict
 *  is never in one and missing from the other by accident. */
export function recordVerdictEverywhere(
  verdict: PermissionVerdict,
  recordInVerdictLog: (v: PermissionVerdict) => void,
): void {
  recordInVerdictLog(verdict);
  emitVerdictToAuditTrail(verdict);
}
