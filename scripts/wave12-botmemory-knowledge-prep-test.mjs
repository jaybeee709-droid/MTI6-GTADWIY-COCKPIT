// Wave12 BotMemory/Knowledge prep: temporal/provenance record
// honesty, no runtime, worker recall owner-gated (Q3).
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/bot-memory.ts', 'w12-memory');
const K = await loadBundled('src/bot-knowledge.ts', 'w12-knowledge');
const { check, report } = makeChecks('wave12-botmemory-knowledge-prep');
const past = new Date(Date.now() - 86_400_000).toISOString();
const future = new Date(Date.now() + 86_400_000).toISOString();
const rec = (over) => ({
  id: 'mem-1', kind: M.MEMORY_KINDS[0], status: 'ACTIVE', truthState: 'UNVERIFIED',
  subject: 's', summary: 'recorded thing', refs: [],
  provenance: { source: 'owner', recordedBy: 'star', recordedAt: past },
  reviewAfter: future, supersedes: null, supersededBy: null, supersededAt: null,
  history: [{ action: 'record', actor: 'star', at: past }],
  ...over,
});
check('honest record assessed ok', M.assessMemoryRecord(rec({})).ok, M.assessMemoryRecord(rec({})).errors.join(';'));
for (const [name, over] of [
  ['future provenance', { provenance: { source: 'o', recordedBy: 's', recordedAt: future }, history: [] }],
  ['review before recorded', { reviewAfter: new Date(Date.now() - 2 * 86_400_000).toISOString() }],
  ['active with supersession', { supersededBy: 'mem-2' }],
  ['superseded without provenance', { status: 'SUPERSEDED', truthState: 'SUPERSEDED' }],
  ['history predates record', { history: [{ action: 'record', actor: 's', at: new Date(Date.now() - 10 * 86_400_000).toISOString() }] }],
  ['verified claim', { truthState: 'VERIFIED' }],
]) {
  check(`${name} refused`, !M.assessMemoryRecord(rec(over)).ok);
}
localStorage.setItem('mti6_bot_memory_v1', JSON.stringify([rec({}), rec({ id: 'mem-2', truthState: 'VERIFIED' })]));
check('loadMemories surfaces honest only', M.loadMemories().length === 1);
const env = M.botMemoryPrepEnvelope();
check('prep envelope: NOT_ACTIVATED, no live claim, Q3 gated', env.runtimeActivation === 'NOT_ACTIVATED' && env.liveMemoryClaim === false && env.workerRecall === 'OWNER_GATED_Q3_NOT_RULED' && env.canExecute === false);
check('census measured, refused counted not surfaced', env.census.state === 'MEASURED' && env.census.accepted === 1 && env.census.refused === 1);
const index = K.buildBotKnowledgeIndex();
check('knowledge index honesty clean', K.botKnowledgeHonestyViolations(index).length === 0, K.botKnowledgeHonestyViolations(index).slice(0, 3).join(';'));
const forgedIndex = { ...index, entries: [...index.entries, { ...index.entries[0], key: 'forged', truthState: 'VERIFIED', provenance: { source: 'x', recordedBy: 'y', recordedAt: future } }] };
check('forged knowledge entry named (verified + future)', K.botKnowledgeHonestyViolations(forgedIndex).length >= 2);
const prov = K.botKnowledgeProvenanceReport(index);
check('provenance report prep truth', prov.runtimeActivation === 'NOT_ACTIVATED' && prov.liveMemoryClaim === false);
finish(report());
