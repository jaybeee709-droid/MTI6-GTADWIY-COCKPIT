// Lane 38 (2026-12-15): Recall Q1/Q2/Q2a enforcement.
// Q1 own records only; Q2 own audit records only (actor or
// target); Q2a approval fields shown as recorded; denials
// reveal no record identity; Q3 worker recall unruled.
// Run: node scripts/recall-scope-test.mjs
import { readFileSync } from 'node:fs';
import {
  installLocalStorageShim,
  loadBundled,
  makeChecks,
  finish,
} from './workforce-test-helpers.mjs';

installLocalStorageShim();
const { check, report } = makeChecks('Recall scope Q1/Q2/Q2a (Lane 38)');
const read = (p) => readFileSync(p, 'utf8');

const approval = {
  approvedBy: 'owner',
  approvedAt: 1797300000000,
  scope: 'push to development',
  reason: 'UNKNOWN',
  channel: 'approval-card',
  approvalRef: 'card-38',
};
const auditSeed = [
  { recordId: 'audit-own-actor', at: 1, actor: { kind: 'principal', principalId: 'manasseh' }, target: { kind: 'registry' }, action: 'REGISTRY_ROLE_SET', inputs: {}, outputs: {}, result: 'SUCCESS', reason: 'role set', approval, gateType: 'Approval', retention: 'protected' },
  { recordId: 'audit-own-target', at: 2, actor: { kind: 'star' }, target: { kind: 'principal', principalId: 'dan' }, action: 'APPROVAL_GRANTED', inputs: {}, outputs: {}, result: 'SUCCESS', reason: 'granted', approval: null, gateType: 'Approval', retention: 'protected' },
  { recordId: 'audit-other', at: 3, actor: { kind: 'principal', principalId: 'judah' }, target: { kind: 'principal', principalId: 'levi' }, action: 'REGISTRY_ROLE_SET', inputs: {}, outputs: {}, result: 'SUCCESS', reason: 'other holder', approval, gateType: 'Approval', retention: 'protected' },
  { recordId: 'audit-financial', at: 4, actor: { kind: 'principal', principalId: 'manasseh' }, target: { kind: 'financial', wallet: 'watch-only' }, action: 'APPROVAL_GRANTED', inputs: {}, outputs: {}, result: 'SUCCESS', reason: 'financial target', approval, gateType: 'Approval', retention: 'protected' },
];
localStorage.setItem('mti6_audit_trail_v1', JSON.stringify(auditSeed));

const mem = (id, recordedBy, subject) => ({
  id, kind: 'ENTITY_KNOWLEDGE', subject, summary: `${subject} summary`, refs: [],
  truthState: 'UNVERIFIED', status: 'ACTIVE',
  provenance: { source: 'test', recordedBy, recordedAt: '2026-12-15T00:00:00Z' },
  reviewAfter: null, supersedes: null, supersededBy: null, supersededAt: null,
  history: [{ action: 'RECORDED', actor: recordedBy, at: '2026-12-15T00:00:00Z' }],
});
localStorage.setItem('mti6_bot_memory_v1', JSON.stringify([
  mem('mem-judah', 'tribe-judah', 'zebra judah record'),
  mem('mem-manasseh', 'tribe-manasseh', 'zebra manasseh record'),
  mem('mem-star', 'star', 'zebra star record'),
]));

const scope = await loadBundled('src/recall-scope.ts', 'recall-scope');
const kl = await loadBundled('src/knowledge-layer.ts', 'knowledge-layer-recall');
const pe = await loadBundled('src/permission-engine.ts', 'permission-engine-recall');

const manasseh = { kind: 'principal', principalId: 'tribe-dan' }; // alias resolves
const judah = { kind: 'principal', principalId: 'tribe-judah' };
const worker = { kind: 'worker', workerId: 'worker-1', parentPrincipalId: 'manasseh' };

/* Q1 holder visibility */
check('Q1 own record visible (DAN alias)', scope.recallHolderVisible(manasseh, 'manasseh') === true);
check('Q1 other holder record hidden', scope.recallHolderVisible(manasseh, 'judah') === false);
check('Q1 commons visible', scope.recallHolderVisible(manasseh, 'commons') === true);
check('Q1 unowned hidden from principal', scope.recallHolderVisible(manasseh, 'unowned') === false);
check('Q1 STAR unrestricted', scope.recallHolderVisible({ kind: 'star' }, 'judah') === true);

/* Q1 through knowledgeRead search/recall */
const rec = kl.knowledgeReadSync({ actor: manasseh, domain: 'search', query: { kind: 'recall', q: 'zebra' }, by: 'system' });
const ids = rec.result === 'OK' ? rec.record.map((i) => i.id) : [];
check('Q1 gated recall returns own + commons, not other holder',
  ids.includes('mem-manasseh') && ids.includes('mem-star') && !ids.includes('mem-judah'));
const recStar = kl.knowledgeReadSync({ actor: { kind: 'star' }, domain: 'search', query: { kind: 'recall', q: 'zebra' }, by: 'star' });
check('Q1 STAR recall unrestricted', recStar.result === 'OK' && recStar.record.length === 3);

/* Q2/Q2a own audit */
const own = kl.readOwnAuditTrail(manasseh);
check('Q2 own audit OK actor-or-target', own.result === 'OK' && own.data.asActor === 1 && own.data.asTarget === 1);
check('Q2 other holder + financial excluded',
  own.result === 'OK' && !own.data.auditView.some((r) => r.recordId === 'audit-other' || r.recordId === 'audit-financial'));
const ownActorRow = own.data.auditView.find((r) => r.recordId === 'audit-own-actor');
check('Q2a approval fields as recorded',
  JSON.stringify(ownActorRow.approval) === JSON.stringify(approval));
const ownTargetRow = own.data.auditView.find((r) => r.recordId === 'audit-own-target');
check('Q2a null approval stays null', ownTargetRow.approval === null);
const judahOwn = kl.readOwnAuditTrail(judah);
check('Q2 judah sees only judah record', judahOwn.result === 'OK' && judahOwn.data.auditView.length === 1);

/* Q3 untouched: worker denied, no identity revealed */
const workerRead = kl.readOwnAuditTrail(worker);
check('Q3 worker audit self-read denied', workerRead.result === 'DENIED' && workerRead.data === null);
check('denial reveals no record identity',
  !/audit-own|audit-other|manasseh|judah/.test(workerRead.provenance.note));

/* Permission Engine gate */
check('PE own actor allowed', pe.checkAuditRead({ kind: 'principal', id: 'dan' }, auditSeed[0]).allowed === true);
check('PE own target allowed', pe.checkAuditRead({ kind: 'principal', id: 'manasseh' }, auditSeed[1]).allowed === true);
check('PE other holder denied', pe.checkAuditRead({ kind: 'principal', id: 'manasseh' }, auditSeed[2]).allowed === false);
check('PE worker denied (Q3)', pe.checkAuditRead({ kind: 'worker', id: 'worker-1', parentPrincipalId: 'manasseh' }, auditSeed[0]).allowed === false);
check('PE owner/STAR allowed', pe.checkAuditRead({ kind: 'owner' }).allowed && pe.checkAuditRead({ kind: 'star' }).allowed);

/* Panel gated through knowledgeRead, never recallFor directly */
const panel = read('src/worlds/BotIntelligencePanel.tsx');
check('panel uses knowledgeReadSync recall', /knowledgeReadSync\(\{[\s\S]*?kind: 'recall'/.test(panel));
check('panel does not call recallFor', !/recallFor\(/.test(panel));

finish(report);
