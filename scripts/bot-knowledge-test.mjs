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
finish(report());
