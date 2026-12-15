/**
 * Recall Scope enforcement — Q1 / Q2 / Q2a (ruled; recorded
 * Dec 14, 2026 in docs/ROADMAP-DECISION-LOG-2026-12-14.md and
 * docs/HANDOFF-2026-12-14-usage-save.md):
 *
 *  Q1  own records only.
 *  Q2  own audit records only — actor or target.
 *  Q2a approval fields shown as recorded (never rewritten,
 *      redacted, or inferred; null stays null).
 *
 * Cross-cutting: a stored cross-holder ref grants no
 * visibility; denials reveal no record identity.
 *
 * Q3 (worker recall), Q4, Q5 remain UNRULED and untouched:
 * a worker actor gains no audit self-read here, and worker
 * recall scope is not decided by this module.
 *
 * STAR and the owner are unrestricted (STAR reads to report;
 * the owner is sovereign). Shared commons records (lessons,
 * project knowledge — no single holder) stay visible to gated
 * actors; a record held by another principal/angel does not.
 */

import type { AuditApproval, AuditRecord } from './audit-trail';
import { resolvePrincipalAlias } from './principal-aliases';
import type { KnowledgeActor } from '../packages/knowledge-data/src/knowledge-gate';

/** Holder identity of a recallable record, as recorded.
 *  'commons' = shared record with no single holder. */
export type RecallHolder = string; // 'star' | 'owner' | 'commons' | principalId | angelId

const COMMONS_HOLDERS = new Set([
  'commons',
  'star',
  'owner',
  'system',
  'shared',
  '',
]);

function canonicalHolder(holder: string | null | undefined): string {
  if (!holder) return 'commons';
  const h = holder.trim().toLowerCase();
  if (COMMONS_HOLDERS.has(h)) return h === '' ? 'commons' : h;
  // Principal ids canonicalize (DAN → MANASSEH) and the
  // tribe- prefix style normalizes to the bare id; angel
  // ids pass through.
  return resolvePrincipalAlias(h).replace(/^tribe-/, '');
}

/** Q1: may this actor recall a record held by `holder`?
 *  STAR unrestricted; principal/angel own + commons only;
 *  worker inherits its parent principal's scope under the
 *  existing ceiling law (Q3 worker-recall scope itself is
 *  unruled and not decided here). */
export function recallHolderVisible(
  actor: KnowledgeActor,
  holder: string | null | undefined,
): boolean {
  const h = canonicalHolder(holder);
  if (actor.kind === 'star') return true;
  if (COMMONS_HOLDERS.has(h)) return true;
  if (actor.kind === 'principal') {
    return h === canonicalHolder(actor.principalId);
  }
  if (actor.kind === 'angel') {
    return h === actor.angelId.toLowerCase();
  }
  // worker: ceiling = parent principal (existing law)
  return h === canonicalHolder(actor.parentPrincipalId);
}

/** Q2: is this audit record the actor's own — actor or target?
 *  Principal ids canonicalize on both sides (DAN → MANASSEH).
 *  Angel target-ownership via assigned alerts is handled by
 *  angelReadOwnAuditTrail (alert assignment lives in the Angel
 *  store); here an angel matches as actor, or as a security
 *  target only when the caller supplies its alert ids.
 *  Workers: Q3 unruled — never own here. */
export function isOwnAuditRecord(
  actor: KnowledgeActor,
  record: Pick<AuditRecord, 'actor' | 'target'>,
  ownAlertIds?: ReadonlySet<string>,
): boolean {
  if (actor.kind === 'star') return true;
  if (actor.kind === 'worker') return false; // Q3 unruled, untouched
  if (actor.kind === 'principal') {
    const me = canonicalHolder(actor.principalId);
    if (
      record.actor.kind === 'principal' &&
      canonicalHolder(record.actor.principalId) === me
    )
      return true;
    if (
      record.target.kind === 'principal' &&
      canonicalHolder(record.target.principalId) === me
    )
      return true;
    if (
      record.target.kind === 'worker' &&
      canonicalHolder(record.target.parentPrincipalId) === me
    )
      return true;
    return false;
  }
  // angel
  if (record.actor.kind === 'angel' && record.actor.angelId === actor.angelId)
    return true;
  if (
    record.target.kind === 'security' &&
    record.target.alertId &&
    ownAlertIds?.has(record.target.alertId)
  )
    return true;
  return false;
}

/** One own-audit view row. Q2a: `approval` is the recorded
 *  approval object exactly as stored — scope, reason, channel
 *  and ref as recorded; null means no approval applies. */
export interface OwnAuditRow {
  recordId: string;
  at: number;
  actor: AuditRecord['actor'];
  target: AuditRecord['target'];
  action: AuditRecord['action'];
  result: AuditRecord['result'];
  reason: string;
  gateType: AuditRecord['gateType'];
  approval: AuditApproval | null;
}

export function ownAuditRow(record: AuditRecord): OwnAuditRow {
  return {
    recordId: record.recordId,
    at: record.at,
    actor: record.actor,
    target: record.target,
    action: record.action,
    result: record.result,
    reason: record.reason,
    gateType: record.gateType,
    // Q2a: as recorded — copied, never rewritten or inferred.
    approval: record.approval ? { ...record.approval } : null,
  };
}

/** Q2 filter: own audit records only, newest last (store
 *  order preserved; callers slice/reverse for display).
 *  Financial-target records are excluded for non-STAR actors,
 *  not redacted (existing Angel law, applied uniformly). */
export function filterOwnAuditRecords(
  actor: KnowledgeActor,
  records: readonly AuditRecord[],
  ownAlertIds?: ReadonlySet<string>,
): AuditRecord[] {
  return records.filter((r) => {
    if (actor.kind !== 'star' && r.target.kind === 'financial') return false;
    return isOwnAuditRecord(actor, r, ownAlertIds);
  });
}
