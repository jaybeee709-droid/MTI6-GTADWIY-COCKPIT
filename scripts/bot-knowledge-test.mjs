import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const now = Date.parse('2026-12-11T00:00:00Z');
localStorage.setItem('mti6_bot_memory_v1', JSON.stringify([
  { id: 'mem-1', kind: 'RESEARCH_EVIDENCE', subject: 'Bridge fee evidence', summary: 'Across bridge fee observed for Base route', refs: ['tribe-judah'], truthState: 'UNVERIFIED', status: 'ACTIVE', provenance: { source: 'swap-desk observation', recordedBy: 'JUDAH', recordedAt: '2026-12-10T00:00:00Z' }, reviewAfter: null, supersedes: null, supersededBy: null, supersededAt: null, history: [] },
  { id: 'mem-2', kind: 'DECISION', subject: 'Old decision', summary: 'Stale recorded decision', refs: [], truthState: 'UNVERIFIED', status: 'ACTIVE', provenance: { source: 'owner', recordedBy: 'owner', recordedAt: '2026-11-01T00:00:00Z' }, reviewAfter: '2026-11-15T00:00:00Z', supersedes: null, supersededBy: null, supersededAt: null, history: [] },
]));
localStorage.setItem('mti6_bot_lessons_v1', JSON.stringify([
  { id: 'lesson-1', title: 'Verify model exists before wiring', whatWentWrong: 'Dead model wired', fix: 'Check provider list', source: 'commit abc', recordedAt: '2026-11-25T00:00:00Z', status: 'ACTIVE', changedWhat: 'Default verified live' },
]));
localStorage.setItem('mti6_worker_tasks_v1', JSON.stringify([
  { id: 'task-1', title: 'Verify bridge candidate', role: 'Research', tribeId: 'tribe-judah', principal: 'JUDAH', state: 'COMPLETE', status: 'COMPLETE', dependencies: [], approvalRequired: false, approvalStatus: 'APPROVED', inputs: [], outputs: [], blockerReason: null, history: [], completionEvidence: 'Registry source checked', evidence: null, completion: null, createdAt: '2026-12-10T00:00:00Z', updatedAt: '2026-12-10T01:00:00Z', missionId: null },
]));
localStorage.setItem('mti6_bot_research_v1', JSON.stringify([
  { id: 'res-1', origin: 'BOT RESEARCH', question: 'What is the bridge fee source?', requestedBy: 'owner', assignedPrincipal: 'tribe-reuben', role: 'Research', state: 'PLANNED', refusalReason: null, plan: [], sources: [], createdAt: '2026-12-11T00:00:00Z', updatedAt: '2026-12-11T00:00:00Z' },
]));

const m = await loadBundled('src/bot-knowledge.ts', 'bot-knowledge');
const { check, report } = makeChecks('Bot Knowledge');
const idx = m.buildBotKnowledgeIndex(now);
check('STAR + 12 principal scopes', idx.scopes.length === 13 && idx.scopes[0].scope === 'STAR');
check('explicit memory attribution to JUDAH only', idx.entries.find(e => e.id === 'mem-1').scope === 'tribe-judah');
check('owner memory stays SHARED, not inferred', idx.entries.find(e => e.id === 'mem-2').scope === 'SHARED');
check('stale memory derived STALE with gap', idx.entries.find(e => e.id === 'mem-2').truthState === 'STALE' && idx.summary.staleMemories === 1);
check('lesson SHARED with attribution gap named', idx.entries.find(e => e.id === 'lesson-1').gaps.includes('NO_PER_BOT_ATTRIBUTION_IN_LESSON_STORE'));
check('research scoped to REUBEN, answer UNKNOWN', idx.entries.find(e => e.id === 'res-1').scope === 'tribe-reuben' && idx.entries.find(e => e.id === 'res-1').summary.includes('UNKNOWN'));
check('task evidence scoped with evidence ref', idx.entries.find(e => e.id === 'task-1').scope === 'tribe-judah' && idx.entries.find(e => e.id === 'task-1').evidence.length === 1);
check('encyclopedia referenced not copied, UNVERIFIED 2784', idx.summary.encyclopediaTotal === 2784 && idx.entries.filter(e => e.sourceKind === 'ENCYCLOPEDIA_REF').length === 1);
check('unassigned roles honest', idx.scopes.filter(s => s.role === 'UNASSIGNED').length === 12);
check('UNKNOWN gaps named incl runtime HOLD', idx.unknownGaps.some(g => g.includes('HOLD')));
const hit = m.retrieveBotKnowledge('bridge fee', 'tribe-judah');
check('retrieval returns evidence + why + truth', hit.results.length > 0 && hit.results[0].why.includes('Matched') && !!hit.results[0].entry.provenance.source);
const miss = m.retrieveBotKnowledge('zzzznonexistenttopic', 'tribe-judah');
check('no match returns UNKNOWN gap, never invented', miss.results.length === 0 && miss.gap.startsWith('UNKNOWN'));
const scopedOut = m.retrieveBotKnowledge('bridge candidate verify', 'tribe-reuben');
check('other bot scoped evidence not claimed (shared only)', scopedOut.results.every(r => r.entry.scope === 'tribe-reuben' || r.entry.scope === 'SHARED'));
const mistake = m.recordBotMistake('tribe-judah', { kind: 'FAILED_RUN', whatWentWrong: 'Harness probe failure', fix: 'Consult lesson first', source: 'bot-knowledge-test' });
check('mistake lesson recorded via instant path with scope in source', !!mistake.lesson && mistake.lesson.source.includes('[tribe-judah]') && mistake.attributionGap.includes('no per-bot field'));
check('honesty guard clean', m.botKnowledgeHonestyViolations(m.buildBotKnowledgeIndex(now)).length === 0);

// ---- Wave8 W8-7 Bot Memory/Knowledge record prep (no runtime) ----
const mem = await loadBundled('src/bot-memory.ts', 'bot-memory-w8');
const SECRET = 'sk-live-TESTONLY1234567890';
check('W8-7 secret-shaped value labelled, never echoed',
  mem.findSecretShapedValue(`key is ${SECRET}`) === 'provider-key-shape'
  && mem.findSecretShapedValue('api_key=TESTONLYvalue123') === 'credential-assignment'
  && mem.findSecretShapedValue('Authorization bearer TESTONLYtoken123456') === 'bearer-token');
check('W8-7 naming a credential kind / public address is not refused',
  mem.findSecretShapedValue('the apiKey field was empty; password policy reviewed') === null
  && mem.findSecretShapedValue('tokenAddress 0x1234567890abcdef1234567890abcdef12345678') === null);
const governed = m.governedBotKnowledgeRead({ kind: 'star' }, 'bridge fee');
check('W8-7 governed STAR read OK through gate with provenance',
  governed.result === 'OK' && governed.gateVerdict === 'ALLOWED'
  && governed.retrieval.results.length > 0
  && governed.provenance.state === 'MEASURED'
  && governed.provenance.withSource === governed.provenance.totalEntries);
check('W8-7 governed read claims no runtime / no live memory',
  governed.runtimeActivation === 'NOT_ACTIVATED' && governed.liveMemoryClaim === false
  && governed.provenance.runtimeActivation === 'NOT_ACTIVATED');
const governedJudah = m.governedBotKnowledgeRead({ kind: 'principal', principalId: 'tribe-judah' }, 'bridge');
check('W8-7 governed principal read scope-bound (own + SHARED)',
  governedJudah.result === 'OK' && governedJudah.scope === 'tribe-judah'
  && governedJudah.retrieval.results.every(r => r.entry.scope === 'tribe-judah' || r.entry.scope === 'SHARED'));
const governedDenied = m.governedBotKnowledgeRead({ kind: 'principal', principalId: 'nope' }, 'bridge fee');
check('W8-7 gate denial builds/reveals nothing',
  governedDenied.result === 'DENIED' && governedDenied.retrieval === null
  && governedDenied.provenance === null && !JSON.stringify(governedDenied).includes('mem-1'));
check('W8-7 malformed actor refused before gate, no throw',
  m.governedBotKnowledgeRead(null, 'bridge').result === 'DENIED'
  && m.governedBotKnowledgeRead({ kind: 'root' }, 'bridge').retrieval === null);
const governedSecret = m.governedBotKnowledgeRead({ kind: 'star' }, `bridge ${SECRET}`);
check('W8-7 secret-shaped query refused un-echoed',
  governedSecret.result === 'REFUSED_SECRET_SHAPED' && governedSecret.query === null
  && !JSON.stringify(governedSecret).includes(SECRET));
const prov = m.botKnowledgeProvenanceReport(m.buildBotKnowledgeIndex(now));
check('W8-7 provenance report measured, missing recordedAt named not invented',
  prov.state === 'MEASURED' && prov.withRecordedBy === prov.totalEntries
  && prov.missingRecordedAtKeys.some(k => k.startsWith('JOB_CARD:'))
  && prov.missingRecordedAtKeys.includes('ENCYCLOPEDIA_REF:canonical')
  && prov.secretShapedKeys.length === 0);
const dirtyIdx = m.buildBotKnowledgeIndex(now);
dirtyIdx.entries.push({ ...dirtyIdx.entries[0] });
dirtyIdx.entries.push({ key: 'MEMORY:dirty', scope: 'nowhere', sourceKind: 'MEMORY', id: 'dirty', title: 'Dirty', summary: `leak ${SECRET}`, truthState: 'UNVERIFIED', status: 'ACTIVE', provenance: { source: '', recordedBy: '', recordedAt: 'not-a-date' }, evidence: [], gaps: [] });
const dirtyViolations = m.botKnowledgeHonestyViolations(dirtyIdx).join(' ');
check('W8-7 honesty depth: duplicate/scope/provenance/secret flagged, value not echoed',
  /duplicate/.test(dirtyViolations) && /not STAR/.test(dirtyViolations)
  && /missing provenance recordedBy/.test(dirtyViolations)
  && /secret-shaped/.test(dirtyViolations) && !dirtyViolations.includes(SECRET));
const badWrite = mem.recordMemory({ kind: 'DECISION', subject: 'Bad write', summary: `stored ${SECRET}`, source: 'test' }, 'owner');
check('W8-7 secret-shaped summary refused at write, value not echoed',
  badWrite.ok === false && !JSON.stringify(badWrite).includes(SECRET)
  && !localStorage.getItem('mti6_bot_memory_v1').includes(SECRET));
check('W8-7 invalid reviewAfter + secret ref refused at write',
  mem.recordMemory({ kind: 'DECISION', subject: 'Horizon', summary: 'x', reviewAfter: 'whenever' }, 'owner').ok === false
  && mem.recordMemory({ kind: 'DECISION', subject: 'Ref', summary: 'x', refs: ['password=TESTONLYvalue123'] }, 'owner').ok === false);
const plantedBase = { kind: 'ENTITY_KNOWLEDGE', subject: 'Planted zebra', summary: 'Planted zebra summary', refs: [], truthState: 'UNVERIFIED', status: 'ACTIVE', provenance: { source: 'test', recordedBy: 'owner', recordedAt: '2026-12-15T00:00:00Z' }, reviewAfter: null, supersedes: null, supersededBy: null, supersededAt: null, history: [] };
localStorage.setItem('mti6_bot_memory_v1', JSON.stringify([
  { ...plantedBase, id: 'mem-good' },
  { ...plantedBase, id: 'mem-verified', truthState: 'VERIFIED' },
  { ...plantedBase, id: 'mem-noprov', provenance: null },
  { ...plantedBase, id: 'mem-secretkey', apiKey: 'TESTONLY' },
  { ...plantedBase, id: 'mem-secretval', summary: `zebra ${SECRET}` },
  { ...plantedBase, id: 'mem-tomb', status: 'DELETED' },
  { ...plantedBase, id: 'mem-badhist', history: [{ action: 'RECORDED' }] },
]));
const census = mem.memoryStoreCensus();
check('W8-7 planted records refused at load, measured census',
  mem.loadMemories().map(r => r.id).join(',') === 'mem-good'
  && census.state === 'MEASURED' && census.stored === 7 && census.accepted === 1 && census.refused === 6
  && census.runtimeActivation === 'NOT_ACTIVATED' && census.liveMemoryClaim === false);
const plantedIdx = m.buildBotKnowledgeIndex(now);
check('W8-7 index counts refused memory, surfaces none, echoes no secret',
  plantedIdx.summary.memoryRefused === 6
  && plantedIdx.entries.every(e => !['mem-verified', 'mem-noprov', 'mem-secretkey', 'mem-secretval', 'mem-tomb', 'mem-badhist'].includes(e.id))
  && plantedIdx.unknownGaps.some(g => g.includes('refused at load'))
  && !JSON.stringify(plantedIdx).includes(SECRET));
const goodWrite = mem.recordMemory({ kind: 'DECISION', subject: 'W8-7 good write', summary: 'Recorded prep decision, UNVERIFIED', source: 'bot-knowledge-test' }, 'owner');
check('W8-7 write preserves refused rows (read-refusal is not deletion)',
  goodWrite.ok === true && goodWrite.record.truthState === 'UNVERIFIED'
  && mem.memoryStoreCensus().refused === 6 && mem.memoryStoreCensus().accepted === 2);
localStorage.setItem('mti6_bot_memory_v1', '{malformed');
const malformed = mem.memoryStoreCensus();
check('W8-7 malformed store: count UNKNOWN (null), never 0',
  malformed.malformedStore === true && malformed.stored === null && malformed.accepted === 0
  && m.buildBotKnowledgeIndex(now).unknownGaps.some(g => g.includes('UNKNOWN, not 0')));
localStorage.setItem('mti6_bot_memory_v1', '[]');
check('W8-7 empty store is a measured 0',
  mem.memoryStoreCensus().stored === 0 && mem.memoryStoreCensus().refused === 0);
const lessonsNow = JSON.parse(localStorage.getItem('mti6_bot_lessons_v1'));
lessonsNow.push({ id: 'lesson-secret', title: 'Secret lesson zebra', whatWentWrong: `leaked ${SECRET}`, fix: 'rotate', source: 'test', recordedAt: '2026-12-15T00:00:00Z', status: 'ACTIVE', changedWhat: 'nothing' });
localStorage.setItem('mti6_bot_lessons_v1', JSON.stringify(lessonsNow));
const secretIdx = m.buildBotKnowledgeIndex(now);
check('W8-7 secret-shaped lesson excluded from index, counted, un-echoed',
  secretIdx.summary.refusedSecretShapedEntries >= 1
  && secretIdx.entries.every(e => e.id !== 'lesson-secret')
  && !JSON.stringify(secretIdx).includes(SECRET)
  && m.botKnowledgeHonestyViolations(secretIdx).length === 0);
finish(report());
