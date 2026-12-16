// Wave22 BotMemory/Knowledge prep (no runtime): cross-record
// batch audit + knowledge prep envelope. Worker recall Q3 gated.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/bot-memory.ts', 'w22-memory');
const K = await loadBundled('src/bot-knowledge.ts', 'w22-knowledge');
const { check, report } = makeChecks('wave22-botmemory-knowledge-prep');
const past = new Date(Date.now() - 86_400_000).toISOString();
const rec = (over) => ({
  id: 'mem-1', kind: M.MEMORY_KINDS[0], status: 'ACTIVE', truthState: 'UNVERIFIED',
  subject: 's', summary: 'recorded thing', refs: [],
  provenance: { source: 'owner', recordedBy: 'star', recordedAt: past },
  reviewAfter: null, supersedes: null, supersededBy: null, supersededAt: null,
  history: [{ action: 'record', actor: 'star', at: past }],
  ...over,
});
const cleanBatch = M.auditMemoryPrepBatch([
  rec({ id: 'mem-old', status: 'SUPERSEDED', truthState: 'SUPERSEDED', supersededBy: 'mem-new', supersededAt: past }),
  rec({ id: 'mem-new', supersedes: 'mem-old' }),
]);
check('clean supersession batch INTACT', cleanBatch.integrity === 'INTACT' && cleanBatch.accepted === 2 && cleanBatch.refused === 0, cleanBatch.violations.join(';'));
check('batch envelope prep truth', cleanBatch.runtimeActivation === 'NOT_ACTIVATED' && cleanBatch.liveMemoryClaim === false && cleanBatch.workerRecall === 'OWNER_GATED_Q3_NOT_RULED' && cleanBatch.canExecute === false);
const slice = M.auditMemoryPrepBatch([rec({ id: 'mem-new', supersedes: 'mem-outside' })]);
check('outside-batch target is a note, not a violation', slice.integrity === 'INTACT' && slice.notes.length === 1);
const forged = M.auditMemoryPrepBatch([
  rec({ id: 'mem-1' }),
  rec({ id: 'mem-1', summary: 'other thing' }),
  rec({ id: 'mem-2' }),
  rec({ id: 'mem-3', truthState: 'VERIFIED' }),
  rec({ id: 'mem-4', status: 'SUPERSEDED', truthState: 'SUPERSEDED', supersededBy: 'mem-5', supersededAt: past }),
  rec({ id: 'mem-5', summary: 'replacement thing' }),
]);
check('forged batch named (dup id/identity, refused, asymmetric)', forged.integrity === 'VIOLATIONS_FOUND' && forged.refused === 1 && forged.violations.length >= 4, forged.violations.join(';'));
check('duplicate ACTIVE identity named', forged.violations.some((v) => v.startsWith('duplicate-active-identity')));
check('asymmetric supersession named', forged.violations.some((v) => v.startsWith('asymmetric-supersession')));
const cyclic = M.auditMemoryPrepBatch([
  rec({ id: 'mem-a', status: 'SUPERSEDED', truthState: 'SUPERSEDED', supersededBy: 'mem-b', supersedes: 'mem-b', supersededAt: past }),
  rec({ id: 'mem-b', status: 'SUPERSEDED', truthState: 'SUPERSEDED', supersededBy: 'mem-a', supersedes: 'mem-a', supersededAt: past, summary: 'b thing' }),
]);
check('supersession cycle named', cyclic.violations.some((v) => v.startsWith('supersession-cycle')), cyclic.violations.join(';'));
const index = K.buildBotKnowledgeIndex();
const audit = K.botKnowledgePrepAudit(index);
check('knowledge prep audit INTACT on real index', audit.integrity === 'INTACT' && audit.entriesTotal === index.entries.length, audit.violations.slice(0, 3).join(';'));
check('knowledge envelope prep truth', audit.runtimeActivation === 'NOT_ACTIVATED' && audit.liveMemoryClaim === false && audit.workerRecall === 'OWNER_GATED_Q3_NOT_RULED' && audit.canExecute === false);
check('truth census sums to entries, no VERIFIED', Object.values(audit.byTruthState).reduce((a, b) => a + b, 0) === audit.entriesTotal && !('VERIFIED' in audit.byTruthState));
const forgedIndex = { ...index, summary: { ...index.summary, totalEntries: index.summary.totalEntries + 3 } };
check('summary disagreement named', K.botKnowledgePrepAudit(forgedIndex).violations.some((v) => v.startsWith('summary-total-disagrees')));
check('prep envelope still NOT_ACTIVATED', M.botMemoryPrepEnvelope().runtimeActivation === 'NOT_ACTIVATED');
finish(report());
