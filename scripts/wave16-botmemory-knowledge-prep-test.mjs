// Wave16 BotMemory/Knowledge prep: cross-record batch audit,
// provenance completeness UNKNOWN over zero entries, no runtime.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = () => { fetchCalls += 1; throw new Error('TRIPWIRE'); };
const M = await loadBundled('src/bot-memory.ts', 'w16-memory');
const K = await loadBundled('src/bot-knowledge.ts', 'w16-knowledge');
const { check, report } = makeChecks('wave16-botmemory-knowledge-prep');
const at = new Date(Date.now() - 86_400_000).toISOString();
const rec = (over) => ({ id: 'm1', kind: 'DECISION', subject: 's', summary: 'recorded', refs: [], truthState: 'UNVERIFIED', status: 'ACTIVE', provenance: { source: 'test', recordedBy: 'owner', recordedAt: at }, reviewAfter: null, supersedes: null, supersededBy: null, supersededAt: null, history: [{ action: 'RECORDED', actor: 'owner', at }], ...over });
const clean = M.auditMemoryRecordBatch([rec({}), rec({ id: 'm2', supersedes: 'm1' })]);
check('clean batch accepted, no violations', clean.accepted === 2 && clean.violations.length === 0, clean.violations.join(';'));
check('prep envelope: NOT_ACTIVATED, Q3 gated, no live claim', clean.runtimeActivation === 'NOT_ACTIVATED' && clean.workerRecall === 'OWNER_GATED_Q3_NOT_RULED' && clean.liveMemoryClaim === false && clean.canExecute === false);
const forged = M.auditMemoryRecordBatch([
  rec({}), rec({}),
  rec({ id: 'm3', supersedes: 'missing' }),
  rec({ id: 'm4', supersedes: 'm5' }), rec({ id: 'm5', supersedes: 'm4' }),
  rec({ id: 'm6', truthState: 'VERIFIED' }),
]);
check('duplicate/dangling/cycle/VERIFIED named', forged.violations.length >= 4, forged.violations.join(';'));
check('refused counted, never surfaced as accepted', forged.refused >= 1 && forged.checked === 6);
const emptyReport = { state: 'MEASURED', totalEntries: 0, withSource: 0, withRecordedBy: 0, withRecordedAt: 0, missingRecordedAtKeys: [], secretShapedKeys: [], memoryCensus: M.memoryStoreCensus(), runtimeActivation: 'NOT_ACTIVATED', liveMemoryClaim: false };
const empty = K.botKnowledgeProvenanceCompleteness(emptyReport);
check('zero-entry completeness UNKNOWN (null), never 100/0', empty.withSourceRatio === null && empty.withRecordedAtRatio === null);
const real = K.botKnowledgeProvenanceCompleteness();
check('real index completeness measured or honestly null', real.totalEntries >= 0 && (real.totalEntries === 0 ? real.withSourceRatio === null : real.withSourceRatio >= 0 && real.withSourceRatio <= 1));
check('knowledge prep envelope NOT_ACTIVATED Q3 gated', real.runtimeActivation === 'NOT_ACTIVATED' && real.workerRecall === 'OWNER_GATED_Q3_NOT_RULED' && real.liveMemoryClaim === false);
const env = M.botMemoryPrepEnvelope();
check('Wave12 prep envelope intact', env.runtimeActivation === 'NOT_ACTIVATED' && env.workerRecall === 'OWNER_GATED_Q3_NOT_RULED');
check('fetch tripwire exactly 0', fetchCalls === 0);
finish(report());
