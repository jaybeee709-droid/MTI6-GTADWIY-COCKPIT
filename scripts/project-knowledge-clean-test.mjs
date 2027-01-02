import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const m = await loadBundled('src/project-knowledge.ts', 'project-knowledge-clean');
const { check, report } = makeChecks('Project Knowledge clean display');
const now = Date.parse('2026-12-12T06:00:00Z');

const seeded = m.seedProjectKnowledge();
check('fresh seed includes base + Dec 11 refresh', seeded.length >= 21);
check('seed version recorded', localStorage.getItem(m.PROJECT_KNOWLEDGE_SEED_VERSION_KEY) === '3');
check('refresh supersedes v230 manifest', seeded.find(r => r.title.startsWith('Backup v230'))?.status === 'SUPERSEDED');
check('refresh supersedes stale key inventory', seeded.find(r => r.title.startsWith('Keys-needed inventory'))?.status === 'SUPERSEDED');
check('Dec 11 provider record current', m.getCurrentProjectKnowledge(now).some(r => r.title.includes('Gemini verified')));
check('old handoff superseded not current', !m.getCurrentProjectKnowledge(now).some(r => r.title.startsWith('v242')));
const summary = m.projectKnowledgeSummary(now);
check('summary current/stale/capacity', summary.current > 0 && summary.capacity === 200 && summary.skippedCapacity === 200);
check('summary latest is Sub-Action Option B', summary.latestRecordedAt === '2026-12-12T05:44:59.000Z');
check('seed idempotent', m.seedProjectKnowledge().length === seeded.length);

const stale = {
  id: 'old', kind: 'HANDOFF', title: 'Old', summary: 'Old', source: 'build',
  sourceRef: 'old', recordedAt: '2026-11-01T00:00:00Z', status: 'ACTIVE',
};
check('derived stale after review window', m.projectKnowledgeDisplayState(stale, now) === 'STALE');
check('explicit reviewAfter wins', m.projectKnowledgeDisplayState({ ...stale, reviewAfter: '2027-01-01T00:00:00Z' }, now) === 'CURRENT');

const dupA = { ...stale, id: 'a', title: 'Same title', sourceRef: 'one' };
const dupB = { ...stale, id: 'b', title: ' same   title ', sourceRef: 'two' };
check('near duplicates grouped not merged', m.projectKnowledgeDuplicateGroups([dupA, dupB]).length === 1);

const before = m.loadProjectKnowledge().length;
const deduped = m.addProjectKnowledge({
  kind: 'HANDOFF', title: 'Development 98139e8c — Workbench, CW-6, search, candidates, knowledge, mobile',
  summary: 'duplicate title probe', source: 'build', sourceRef: 'probe',
});
check('duplicate title deduped', deduped.ok && deduped.deduped && m.loadProjectKnowledge().length === before);

const panel = readFileSync('src/worlds/ProjectKnowledgePanel.tsx', 'utf8');
check('panel honest NOT_CONNECTED rows', panel.includes('Gmail:') && panel.includes('Google Drive:') && panel.includes('NOT_CONNECTED'));
check('panel current default + latest 5', panel.includes("useState<StatusFilter>('CURRENT')") && panel.includes('slice(0, 5)'));
check('panel filters/search/collapsed sections', panel.includes('Search project knowledge') && panel.includes('<details') && panel.includes('SKIPPED / EXCLUDED'));
check('panel no green ACTIVE badge', !panel.includes("r.status === 'ACTIVE'") && !panel.includes('bg-[#32D74B]/15 text-[#32D74B]'));
check('STAR text current-only', m.projectKnowledgeText(now).includes('98139e8c') && !m.projectKnowledgeText(now).includes('Backup v230')
  && !m.projectKnowledgeText(Date.parse('2027-06-01T00:00:00Z')).includes('Backup v230'));

finish(report());
