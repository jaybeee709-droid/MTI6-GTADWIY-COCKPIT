/* Governed Gmail/Drive intake for bots.
 *
 * Audit truth (2026-12-12): the app has NO live Gmail API, NO live
 * Google Drive API, NO Google OAuth for mail/files, and NO outbound
 * email provider. Owner-lock Google sign-in proves identity only;
 * it grants no mailbox/Drive scope. Bots therefore read ONLY the
 * distilled Project Knowledge records (source gmail/drive) that
 * Daniel/Muse already curated — never a raw inbox, never Drive
 * files, never personal mail, never phone/SMS material.
 *
 * This module turns eligible CURRENT distilled records into:
 *  - Bot Research requests (shadow/observe, no live fetch), and
 *  - Workbench WorkerTasks (page-open records; "spawn" = a queued
 *    assignment under a Tribe principal, not a server process).
 * Email is draft-only: a draft can be prepared and owner-approved,
 * but sending stays NOT_CONNECTED until a provider is wired and
 * Daniel approves that exact send. Nothing here sends mail.
 */
import {
  checkProjectKnowledgeExclusion,
  getCurrentProjectKnowledge,
  type ProjectKnowledgeRecord,
} from './project-knowledge';
import { createBotResearchRequest, loadBotResearch, saveBotResearch } from './bot-research';
import { createTask, loadTasks, saveTasks, transitionTask, type WorkerTask } from './worker-tasks';
import { SECRET_PATTERN } from './secret-pattern';

export const INTAKE_STORE_KEY = 'mti6_gmail_drive_intake_v1';
export const MAX_INTAKE_RUNS = 50;
export const MAX_EMAIL_DRAFTS = 50;

export const INTAKE_AUDIT = {
  gmail: 'NOT_CONNECTED — no Gmail API/OAuth in app; distilled Project Knowledge records only',
  drive: 'NOT_CONNECTED — no Drive API/OAuth in app; distilled Project Knowledge records only',
  workerSpawn: 'PAGE_OPEN_ONLY — queued WorkerTask assignments under Tribe principals; server runtime HOLD, closing page stops execution',
  email: 'NOT_CONNECTED — draft + owner approval only; no provider wired, nothing is sent',
} as const;

export type IntakeLane = 'BUILD' | 'RESEARCH' | 'SECURITY' | 'PROVIDER' | 'BACKUP' | 'REVIEW';

export interface IntakeCandidate {
  recordId: string;
  source: 'gmail' | 'drive';
  kind: string;
  title: string;
  summary: string;
  sourceRef: string;
  lane: IntakeLane;
  role: string;
  principal: string;
  eligible: boolean;
  refusal: string | null;
}

export interface IntakeRun {
  id: string;
  at: string;
  considered: number;
  spawnedTaskIds: string[];
  researchIds: string[];
  skipped: { recordId: string; reason: string }[];
  note: string;
}

export interface EmailDraft {
  id: string;
  to: string;
  subject: string;
  body: string;
  state: 'DRAFT' | 'OWNER_APPROVED_NOT_SENT' | 'REJECTED';
  provider: 'NOT_CONNECTED';
  createdAt: string;
  decidedAt: string | null;
}

interface IntakeStore { runs: IntakeRun[]; drafts: EmailDraft[]; processedRecordIds: string[] }

function loadStore(): IntakeStore {
  try {
    const raw = JSON.parse(localStorage.getItem(INTAKE_STORE_KEY) ?? '{}') as Partial<IntakeStore>;
    return {
      runs: Array.isArray(raw.runs) ? raw.runs.slice(0, MAX_INTAKE_RUNS) : [],
      drafts: Array.isArray(raw.drafts) ? raw.drafts.slice(0, MAX_EMAIL_DRAFTS) : [],
      processedRecordIds: Array.isArray(raw.processedRecordIds) ? raw.processedRecordIds.slice(0, 500) : [],
    };
  } catch { return { runs: [], drafts: [], processedRecordIds: [] }; }
}
function saveStore(store: IntakeStore): IntakeStore {
  const bounded = { runs: store.runs.slice(0, MAX_INTAKE_RUNS), drafts: store.drafts.slice(0, MAX_EMAIL_DRAFTS), processedRecordIds: store.processedRecordIds.slice(0, 500) };
  try { localStorage.setItem(INTAKE_STORE_KEY, JSON.stringify(bounded)); } catch { /* session only */ }
  return bounded;
}
export function loadIntakeRuns(): IntakeRun[] { return loadStore().runs; }
export function loadEmailDrafts(): EmailDraft[] { return loadStore().drafts; }

const LANES: { lane: IntakeLane; role: string; principal: string; re: RegExp }[] = [
  { lane: 'SECURITY', role: 'Security', principal: 'LEVI', re: /security|alert|lock|permission|credential|key notice/i },
  { lane: 'PROVIDER', role: 'Operations', principal: 'ZEBULUN', re: /provider|api|gateway|netlify|deploy|quota/i },
  { lane: 'BACKUP', role: 'Operations', principal: 'JOSEPH', re: /backup|manifest|handoff|recovery/i },
  { lane: 'BUILD', role: 'Builder', principal: 'JUDAH', re: /build|directive|paper|roadmap|workspace|screen|bot/i },
];

export function classifyIntakeRecord(record: ProjectKnowledgeRecord): IntakeCandidate {
  const text = `${record.title} ${record.summary} ${record.sourceRef}`;
  const hit = LANES.find((l) => l.re.test(text));
  const lane = hit?.lane ?? (record.kind === 'DIRECTIVE' || record.kind === 'PAPER' ? 'RESEARCH' : 'REVIEW');
  let refusal: string | null = null;
  if (record.source !== 'gmail' && record.source !== 'drive') refusal = 'Only distilled gmail/drive records enter this intake.';
  refusal ??= checkProjectKnowledgeExclusion(record);
  if (!refusal && SECRET_PATTERN.test(text)) refusal = 'Refused: secret-shaped content never enters bot intake.';
  return {
    recordId: record.id, source: record.source as 'gmail' | 'drive', kind: record.kind,
    title: record.title, summary: record.summary, sourceRef: record.sourceRef,
    lane, role: hit?.role ?? 'Research', principal: hit?.principal ?? 'ISSACHAR',
    eligible: refusal === null, refusal,
  };
}

export function intakeCandidates(now = Date.now()): IntakeCandidate[] {
  return getCurrentProjectKnowledge(now)
    .filter((r) => r.source === 'gmail' || r.source === 'drive')
    .map(classifyIntakeRecord);
}

/** Spawn page-open worker assignments + research from eligible,
 *  not-yet-processed distilled records. Idempotent per record. */
export function runGmailDriveIntake(now = Date.now()): IntakeRun {
  const store = loadStore();
  const processed = new Set(store.processedRecordIds);
  const candidates = intakeCandidates(now);
  let tasks = loadTasks();
  const research = loadBotResearch();
  const spawnedTaskIds: string[] = [];
  const researchIds: string[] = [];
  const skipped: IntakeRun['skipped'] = [];
  for (const c of candidates) {
    if (!c.eligible) { skipped.push({ recordId: c.recordId, reason: c.refusal ?? 'ineligible' }); continue; }
    if (processed.has(c.recordId)) { skipped.push({ recordId: c.recordId, reason: 'already processed — no duplicate spawn' }); continue; }
    const before = new Set(tasks.map((t) => t.id));
    tasks = createTask(tasks, {
      title: `[${c.lane}] ${c.title}`.slice(0, 140), role: c.role, principal: c.principal,
      note: `Gmail/Drive intake from distilled ${c.source} record ${c.recordId} (${c.sourceRef}). Summary: ${c.summary} Page-open assignment only; evidence required to complete.`,
    });
    const task = tasks.find((t) => !before.has(t.id));
    if (task) {
      spawnedTaskIds.push(task.id);
      // Queue it so Workbench parallel batch can pick it up page-open.
      tasks = transitionTask(tasks, task.id, 'QUEUED', { note: 'Queued by Gmail/Drive intake — owner approval still PENDING.' }).tasks;
    }
    const { request } = createBotResearchRequest({
      question: `What must MTI6 build or verify from this distilled ${c.source} record: ${c.title}?`,
      requestedBy: 'star', assignedPrincipal: c.principal, now,
    });
    if (request) { research.unshift(request); researchIds.push(request.id); }
    processed.add(c.recordId);
  }
  saveTasks(tasks);
  saveBotResearch(research);
  const run: IntakeRun = {
    id: `intake-${now.toString(36)}`, at: new Date(now).toISOString(),
    considered: candidates.length, spawnedTaskIds, researchIds, skipped,
    note: 'Distilled records only. No live Gmail/Drive read, no personal mail, no phone material, no email sent.',
  };
  saveStore({ ...store, runs: [run, ...store.runs], processedRecordIds: [...processed] });
  return run;
}

/* --- Email: draft + owner approval only, provider NOT_CONNECTED --- */

export function createEmailDraft(input: { to: string; subject: string; body: string }): { draft: EmailDraft | null; error: string | null } {
  const to = input.to.trim(); const subject = input.subject.trim(); const body = input.body.trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return { draft: null, error: 'A valid recipient email is required.' };
  if (!subject || !body) return { draft: null, error: 'Subject and body are required.' };
  if (SECRET_PATTERN.test(`${subject}\n${body}`)) return { draft: null, error: 'Refused: secret-shaped content never enters an email draft.' };
  const exclusion = checkProjectKnowledgeExclusion({ title: subject, summary: body, sourceRef: to });
  if (exclusion) return { draft: null, error: exclusion };
  const draft: EmailDraft = {
    id: `draft-${Date.now().toString(36)}`, to, subject: subject.slice(0, 200), body: body.slice(0, 4000),
    state: 'DRAFT', provider: 'NOT_CONNECTED', createdAt: new Date().toISOString(), decidedAt: null,
  };
  const store = loadStore();
  saveStore({ ...store, drafts: [draft, ...store.drafts] });
  return { draft, error: null };
}

export function decideEmailDraft(id: string, approve: boolean): EmailDraft | null {
  const store = loadStore();
  const draft = store.drafts.find((d) => d.id === id);
  if (!draft || draft.state !== 'DRAFT') return null;
  // Approval records intent only — provider NOT_CONNECTED, NOT sent.
  draft.state = approve ? 'OWNER_APPROVED_NOT_SENT' : 'REJECTED';
  draft.decidedAt = new Date().toISOString();
  saveStore(store);
  return draft;
}

export function intakeTaskCount(tasks: WorkerTask[] = loadTasks()): number {
  return tasks.filter((t) => t.history.some((h) => h.note.includes('Gmail/Drive intake'))).length;
}
