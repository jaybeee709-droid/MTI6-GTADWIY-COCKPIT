/* Intelligence Fabric audit — web gate verdicts (Lane 06b
 * depth-2, 2026-12-15).
 *
 * The pure evidence/coverage census lives in
 * packages/knowledge-data/src/intel-fabric-audit.ts (shared
 * web + mobile). This web wrapper adds the Knowledge Layer
 * gate verdicts the audit stands on, reached ONLY through
 * the governed path — checkAccess / knowledgeReadSync from
 * src/knowledge-layer.ts. No per-domain adapter
 * (encyclopediaChildren, searchRecall, lending*, ...) is
 * called here: calling one directly would be exactly the
 * F2-OPEN-1 bypass named in src/knowledge-gate-boundary.ts.
 * This module does not close F2-OPEN-1; it reports it OPEN
 * and stays on the governed side of it.
 *
 * Side effects, stated plainly: checkAccess is a pure
 * verdict. knowledgeReadSync follows the layer's own rules —
 * a DENIED or FAILED read records a knowledge event (the
 * layer's telemetry), exactly as any governed read does.
 * Nothing here writes knowledge, spawns a worker, connects
 * a live seam, or executes anything: workers 0,
 * canExecute false. */

import {
  intelEvidenceAudit,
  type IntelEvidenceAudit,
} from '../packages/knowledge-data/src/intel-fabric-audit';
import { INTEL_CAN_EXECUTE } from '../packages/knowledge-data/src/intel-fabric';
import {
  STAR_ACTOR,
  checkAccess,
  knowledgeReadSync,
  type KnowledgeReadRequest,
} from './knowledge-layer';

export * from '../packages/knowledge-data/src/intel-fabric-audit';

export interface IntelGateProbe {
  probe: string;
  domain: KnowledgeReadRequest['domain'];
  via: 'checkAccess' | 'knowledgeReadSync';
  /** Gate verdict (checkAccess) or record result
   *  (knowledgeReadSync) — DENIED is never reported as
   *  NO_DATA, and NOT_CONNECTED is never a denial. */
  outcome: string;
  axis?: string;
  reason: string;
}

export interface IntelFabricAuditReport {
  audit: IntelEvidenceAudit;
  gate: IntelGateProbe[];
  /** F2-OPEN-1: adapter leg closed wave2-g (adapters
   *  module-private); direct-source-import remainder stays open
   *  pending Daniel's workforce-vs-owner surface ruling. This
   *  audit neither closes the remainder nor uses any bypass. */
  f2Open1: 'OPEN_NOT_CLOSED_BY_THIS_AUDIT';
  workers: 0;
  canExecute: false;
}

function probeCheck(probe: string, request: KnowledgeReadRequest): IntelGateProbe {
  const verdict = checkAccess(request);
  return {
    probe,
    domain: request.domain,
    via: 'checkAccess',
    outcome: verdict.verdict,
    ...(verdict.verdict === 'DENIED' ? { axis: verdict.axis } : {}),
    reason: verdict.verdict === 'ALLOWED'
      ? 'Both permission axes allow this read.'
      : verdict.reason,
  };
}

function probeRead(probe: string, request: KnowledgeReadRequest): IntelGateProbe {
  const rec = knowledgeReadSync(request);
  return {
    probe,
    domain: request.domain,
    via: 'knowledgeReadSync',
    outcome: rec.result,
    reason: rec.provenance.note,
  };
}

/** Gate verdicts the intel fabric relies on, measured at
 *  call time through the governed path only:
 *  - a permitted recorded read (Encyclopedia counts) is
 *    ALLOWED / OK;
 *  - Financial Execution is DENIED on the knowledgeAccess
 *    axis (PROHIBITED) — never NO_DATA, never a read surface;
 *  - the Resource Engine is NOT_CONNECTED / NO_DATA — the
 *    actor is permitted, the source is absent; not a denial;
 *  - an unknown principal is DENIED on the actor axis. */
export function intelGateVerdicts(): IntelGateProbe[] {
  const encyclopediaCounts: KnowledgeReadRequest = {
    actor: STAR_ACTOR, domain: 'encyclopedia',
    query: { kind: 'counts' }, by: 'star',
  };
  const financialExecution: KnowledgeReadRequest = {
    actor: STAR_ACTOR, domain: 'financialExecution',
    query: { kind: 'none' }, by: 'star',
  };
  const resourceEngine: KnowledgeReadRequest = {
    actor: STAR_ACTOR, domain: 'resourceEngine',
    query: { kind: 'status' }, by: 'star',
  };
  const unknownPrincipal: KnowledgeReadRequest = {
    actor: { kind: 'principal', principalId: 'NOT_A_PRINCIPAL' },
    domain: 'encyclopedia', query: { kind: 'counts' }, by: 'system',
  };
  return [
    probeCheck('star-encyclopedia-counts', encyclopediaCounts),
    probeRead('star-encyclopedia-counts', encyclopediaCounts),
    probeCheck('star-financial-execution', financialExecution),
    probeRead('star-financial-execution', financialExecution),
    probeCheck('star-resource-engine', resourceEngine),
    probeRead('star-resource-engine', resourceEngine),
    probeCheck('unknown-principal-encyclopedia', unknownPrincipal),
  ];
}

export function intelFabricAuditReport(): IntelFabricAuditReport {
  return {
    audit: intelEvidenceAudit(),
    gate: intelGateVerdicts(),
    f2Open1: 'OPEN_NOT_CLOSED_BY_THIS_AUDIT',
    workers: 0,
    canExecute: INTEL_CAN_EXECUTE,
  };
}
