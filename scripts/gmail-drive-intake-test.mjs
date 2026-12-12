import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const pk = await loadBundled('src/project-knowledge.ts', 'pk-intake');
const m = await loadBundled('src/gmail-drive-intake.ts', 'gmail-drive-intake');
const wt = await loadBundled('src/worker-tasks.ts', 'wt-intake');
const br = await loadBundled('src/bot-research.ts', 'br-intake');
const { check, report } = makeChecks('Gmail/Drive governed intake');

check('audit gmail NOT_CONNECTED', m.INTAKE_AUDIT.gmail.includes('NOT_CONNECTED'));
check('audit drive NOT_CONNECTED', m.INTAKE_AUDIT.drive.includes('NOT_CONNECTED'));
check('audit email NOT_CONNECTED', m.INTAKE_AUDIT.email.includes('NOT_CONNECTED'));
check('audit spawn page-open', m.INTAKE_AUDIT.workerSpawn.includes('PAGE_OPEN_ONLY'));

pk.seedProjectKnowledge();
const candidates = m.intakeCandidates();
check('candidates distilled gmail/drive only', candidates.length > 0 && candidates.every(c => c.source === 'gmail' || c.source === 'drive'));
check('candidates eligible or refused with reason', candidates.every(c => c.eligible || c.refusal));

const personal = m.classifyIntakeRecord({ id:'x', kind:'PAPER', title:'personal mail', summary:'personal email unrelated', source:'gmail', sourceRef:'x', recordedAt:new Date().toISOString(), status:'ACTIVE' });
check('personal mail refused', !personal.eligible);
const phone = m.classifyIntakeRecord({ id:'y', kind:'PAPER', title:'sms text thread', summary:'phone', source:'drive', sourceRef:'y', recordedAt:new Date().toISOString(), status:'ACTIVE' });
check('phone material refused', !phone.eligible);

const run1 = m.runGmailDriveIntake();
check('run spawns tasks', run1.spawnedTaskIds.length > 0);
check('run creates research', run1.researchIds.length === run1.spawnedTaskIds.length);
const tasks = wt.loadTasks();
check('spawned tasks queued page-open', run1.spawnedTaskIds.every(id => tasks.find(t => t.id === id)?.state === 'QUEUED'));
check('tasks approval pending', run1.spawnedTaskIds.every(id => tasks.find(t => t.id === id)?.approvalStatus === 'PENDING'));
check('research shadow origin', br.loadBotResearch().some(r => run1.researchIds.includes(r.id) && r.origin === 'BOT RESEARCH'));
const run2 = m.runGmailDriveIntake();
check('idempotent no duplicate spawn', run2.spawnedTaskIds.length === 0);

const bad = m.createEmailDraft({ to:'nope', subject:'s', body:'b' });
check('draft invalid recipient refused', bad.draft === null);
const ok = m.createEmailDraft({ to:'jaybeee709@gmail.com', subject:'MTI6 intake report', body:'Distilled intake run complete.' });
check('draft created not sent', ok.draft?.state === 'DRAFT' && ok.draft?.provider === 'NOT_CONNECTED');
const approved = m.decideEmailDraft(ok.draft.id, true);
check('owner approve still not sent', approved?.state === 'OWNER_APPROVED_NOT_SENT');

const panel = readFileSync('src/worlds/BotOperations-intake.tsx', 'utf8');
check('panel honest labels', panel.includes('LIVE GMAIL: NOT_CONNECTED') && panel.includes('EMAIL SEND: NOT_CONNECTED') && panel.includes('NEVER A RAW INBOX'));
const ops = readFileSync('src/worlds/BotOperations.tsx', 'utf8');
check('panel mounted', ops.includes('<GmailDriveIntakeSection />'));
finish(report());
