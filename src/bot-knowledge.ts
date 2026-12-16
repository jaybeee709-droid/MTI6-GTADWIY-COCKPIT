/* Bot Knowledge framework (2026-12-11).
 *
 * Audit at development ba704d0f: the pieces already exist and stay
 * the only stores — Bot Memory (provenance + truth states, VERIFIED
 * refused at write), Bot Lessons + Instant Lessons (mistakes learned
 * synchronously, consulted before acting), Project Knowledge,
 * Bot Research (shadow gate, answers UNKNOWN), Candidate Discovery
 * (UNVERIFIED index), Job Cards + principal assignments, Worker
 * Tasks / STAR Workbench, Recall, and the canonical Encyclopedia
 * (2,784 records, UNVERIFIED) behind the Knowledge Layer gate.
 *
 * What was missing was ONE governed framework tying them together
 * per bot: who knows what, on what evidence, with what truth state,
 * and where the UNKNOWN gaps are. This module is that read index.
 * It creates NO store, copies NO encyclopedia, promotes NOTHING,
 * and fabricates NO learning or live activity. Attribution to a
 * principal happens only on explicit recorded fields (task
 * principal/tribeId, research assignedPrincipal, memory recordedBy /
 * refs naming the principal) — never inferred from wording.
 * Everything else is honestly SHARED, with the attribution gap named.
 *
 * Wave8 W8-7 record/prep (2026-12-15, NO runtime activation):
 * secret-shaped entries from ANY source store are excluded from
 * the index and counted in unknownGaps (value never echoed);
 * botKnowledgeProvenanceReport() measures provenance
 * completeness; governedBotKnowledgeRead() is the prep read
 * envelope — Knowledge Layer gate (search/recall) FIRST, denial
 * returns no entries and never builds the index, secret-shaped
 * queries are refused un-echoed, and every return states
 * runtimeActivation NOT_ACTIVATED / liveMemoryClaim false.
 * Building the index writes nothing and starts no worker.
 */
import {
  loadMemories,
  isStale,
  findSecretShapedValue,
  memoryStoreCensus,
  type MemoryStoreCensus,
} from './bot-memory';
import { loadLessons } from './bot-lessons';
import {
  getActiveProjectKnowledge,
  projectKnowledgeDisplayState,
} from './project-knowledge';
import { loadBotResearch } from './bot-research';
import { buildCandidateDiscoveryIndex } from './candidate-discovery';
import { PRINCIPAL_JOBS } from './principal-jobs';
import { loadAssignments } from './principal-assignments';
import { loadTasks } from './worker-tasks';
import { recallWords } from './bot-recall';
import { learnFromMistakeNow, type MistakeReport } from './instant-lessons';
import {
  checkAccess,
  knowledgeReadSync,
  STAR_ACTOR,
  type KnowledgeActor,
} from './knowledge-layer';
import type { Lesson } from './bot-lessons';

export type KnowledgeSourceKind =
  | 'MEMORY' | 'LESSON' | 'PROJECT_KNOWLEDGE' | 'RESEARCH'
  | 'CANDIDATE' | 'TASK_EVIDENCE' | 'JOB_CARD' | 'ENCYCLOPEDIA_REF';

export interface BotKnowledgeEntry {
  key: string;
  /** 'STAR', a principalId (tribe-*), or 'SHARED'. */
  scope: string;
  sourceKind: KnowledgeSourceKind;
  id: string;
  title: string;
  summary: string;
  truthState: string;
  status: string;
  provenance: { source: string; recordedBy: string; recordedAt: string | null };
  evidence: string[];
  gaps: string[];
}

export interface BotKnowledgeScope {
  scope: string;
  identity: string;
  /** Assignment role only — identity is permanent, role is not. */
  role: string;
  job: string;
  scopedEntries: number;
  byKind: Partial<Record<KnowledgeSourceKind, number>>;
  gaps: string[];
}

export interface BotKnowledgeIndex {
  scopes: BotKnowledgeScope[];
  entries: BotKnowledgeEntry[];
  summary: {
    totalEntries: number;
    sharedEntries: number;
    scopedEntries: number;
    activeLessons: number;
    staleMemories: number;
    researchUnknownAnswers: number;
    candidatesWithGaps: number;
    encyclopediaTotal: number | null;
    /** W8-7 measured refusals: secret-shaped entries excluded
     *  from this index, and stored memory rows refused at load.
     *  Counts only — refused content is never echoed. */
    refusedSecretShapedEntries: number;
    memoryRefused: number;
  };
  /** UNKNOWN gaps, named — never filled by invention. */
  unknownGaps: string[];
}

const norm = (s: string) => s.trim().toLowerCase();

/** First secret-shaped value label anywhere in an entry's
 *  surfaced text, or null (W8-7). Label only, never the value. */
export function botKnowledgeEntrySecretLabel(entry: BotKnowledgeEntry): string | null {
  const texts = [
    entry.title, entry.summary, ...entry.evidence,
    entry.provenance.source, entry.provenance.recordedBy,
  ];
  for (const t of texts) {
    const label = findSecretShapedValue(t);
    if (label) return label;
  }
  return null;
}

function principalScopeForMemory(recordedBy: string, refs: string[]): string {
  const by = norm(recordedBy);
  for (const job of PRINCIPAL_JOBS) {
    if (by === norm(job.principal) || by === job.principalId) return job.principalId;
    if (refs.some((r) => norm(r) === job.principalId || norm(r) === norm(job.principal))) return job.principalId;
  }
  if (by === 'star') return 'STAR';
  return 'SHARED';
}

export function buildBotKnowledgeIndex(now = Date.now()): BotKnowledgeIndex {
  const entries: BotKnowledgeEntry[] = [];
  const assignments = loadAssignments();

  for (const job of PRINCIPAL_JOBS) {
    entries.push({
      key: `JOB_CARD:${job.principalId}`, scope: job.principalId, sourceKind: 'JOB_CARD',
      id: job.principalId, title: `${job.principal} job card`, summary: job.job,
      truthState: 'RECORDED', status: 'ACTIVE',
      provenance: { source: 'src/principal-jobs.ts (seeded Scout assignment, verified in code)', recordedBy: 'system', recordedAt: null },
      evidence: [...job.whatItDoes, ...job.apis.map((a) => `API by name only: ${a}`)],
      gaps: job.role === null && !assignments[job.principalId]?.currentRole
        ? ['ROLE_UNASSIGNED_UNTIL_OWNER_ASSIGNS'] : [],
    });
  }

  let staleMemories = 0;
  for (const r of loadMemories()) {
    if (r.status !== 'ACTIVE' || !r.subject || !r.summary) continue;
    const stale = isStale(r, new Date(now).toISOString());
    if (stale) staleMemories += 1;
    entries.push({
      key: `MEMORY:${r.id}`, scope: principalScopeForMemory(r.provenance.recordedBy, r.refs),
      sourceKind: 'MEMORY', id: r.id, title: r.subject, summary: r.summary,
      truthState: stale ? 'STALE' : r.truthState, status: r.status,
      provenance: { source: r.provenance.source, recordedBy: r.provenance.recordedBy, recordedAt: r.provenance.recordedAt },
      evidence: r.refs, gaps: stale ? ['PAST_REVIEW_AFTER_STALE'] : [],
    });
  }

  const lessons = loadLessons();
  for (const l of lessons) {
    entries.push({
      key: `LESSON:${l.id}`, scope: 'SHARED', sourceKind: 'LESSON', id: l.id,
      title: l.title, summary: `${l.whatWentWrong} Fix: ${l.fix}`,
      truthState: 'RECORDED', status: l.status,
      provenance: { source: l.source, recordedBy: 'lesson-store', recordedAt: l.recordedAt },
      evidence: [l.changedWhat],
      gaps: ['NO_PER_BOT_ATTRIBUTION_IN_LESSON_STORE'],
    });
  }

  for (const p of getActiveProjectKnowledge()) {
    entries.push({
      key: `PROJECT_KNOWLEDGE:${p.id}`, scope: 'SHARED', sourceKind: 'PROJECT_KNOWLEDGE',
      id: p.id, title: p.title, summary: p.summary, truthState: 'UNVERIFIED', status: p.status,
      provenance: { source: p.source, recordedBy: 'project-knowledge-feed', recordedAt: p.recordedAt },
      evidence: [p.sourceRef],
      gaps:
        projectKnowledgeDisplayState(p, now) === 'STALE'
          ? ['STALE_PROJECT_KNOWLEDGE_REVIEW']
          : [],
    });
  }

  const research = loadBotResearch();
  for (const req of research) {
    const scope = PRINCIPAL_JOBS.some((j) => j.principalId === req.assignedPrincipal || norm(j.principal) === norm(req.assignedPrincipal ?? ''))
      ? (PRINCIPAL_JOBS.find((j) => j.principalId === req.assignedPrincipal || norm(j.principal) === norm(req.assignedPrincipal ?? ''))!.principalId)
      : 'SHARED';
    entries.push({
      key: `RESEARCH:${req.id}`, scope, sourceKind: 'RESEARCH', id: req.id,
      title: req.question, summary: 'Answer UNKNOWN — no live fetch has run (shadow/observe only).',
      truthState: 'UNVERIFIED', status: req.state,
      provenance: { source: 'BOT RESEARCH', recordedBy: req.requestedBy, recordedAt: req.createdAt },
      evidence: req.sources.map((s) => `${s.url} · ${s.gate.verdict ?? 'NOT_EVALUATED'} · excerpt none`),
      gaps: ['ANSWER_UNKNOWN_SHADOW_ONLY', ...(req.sources.length === 0 ? ['NO_SOURCES_RECORDED'] : [])],
    });
  }

  const candidates = buildCandidateDiscoveryIndex(now);
  for (const c of candidates.candidates) {
    entries.push({
      key: `CANDIDATE:${c.key}`, scope: 'SHARED', sourceKind: 'CANDIDATE', id: c.id,
      title: c.name, summary: `${c.lane} candidate — ${c.nextAction}`,
      truthState: 'UNVERIFIED', status: 'CANDIDATE',
      provenance: { source: c.source || 'UNKNOWN', recordedBy: 'candidate-discovery-index', recordedAt: c.discoveredAt ? new Date(c.discoveredAt).toISOString() : null },
      evidence: [...c.anchors, ...c.evidence], gaps: c.gaps,
    });
  }

  for (const t of loadTasks()) {
    const evidence = [t.completionEvidence, t.evidence, t.completion].filter((x): x is string => !!x);
    if (t.state !== 'COMPLETE' && evidence.length === 0) continue;
    const job = PRINCIPAL_JOBS.find((j) => j.principalId === t.tribeId || norm(j.principal) === norm(t.principal ?? ''));
    entries.push({
      key: `TASK_EVIDENCE:${t.id}`, scope: job ? job.principalId : 'SHARED',
      sourceKind: 'TASK_EVIDENCE', id: t.id, title: t.title,
      summary: `${t.role} task ${t.state}${t.principal ? ` — ${t.principal}` : ''}`,
      truthState: 'RECORDED', status: t.state,
      provenance: { source: 'worker-tasks store', recordedBy: t.principal ?? 'UNASSIGNED', recordedAt: t.updatedAt || t.createdAt },
      evidence, gaps: evidence.length === 0 ? ['COMPLETE_WITHOUT_EVIDENCE_REF'] : [],
    });
  }

  const countsRes = knowledgeReadSync({
    actor: STAR_ACTOR, domain: 'encyclopedia',
    query: { kind: 'counts' }, by: 'star',
  });
  const encCounts = countsRes.result === 'OK' && countsRes.record
    ? (countsRes.record as { total: number; families: number; majors: number;
        types: number; strategies: number; actions: number })
    : null;
  entries.push({
    key: 'ENCYCLOPEDIA_REF:canonical', scope: 'SHARED', sourceKind: 'ENCYCLOPEDIA_REF',
    id: 'encyclopedia-canonical', title: 'Canonical Encyclopedia (reference only — not copied)',
    summary: encCounts
      ? `${encCounts.total} records: ${encCounts.families} families, ${encCounts.majors} majors, ${encCounts.types} types, ${encCounts.strategies} strategies, ${encCounts.actions} actions. Read through the Knowledge Layer gate.`
      : 'Encyclopedia counts UNKNOWN — Knowledge Layer gate did not return them; never shown as 0.',
    truthState: 'UNVERIFIED', status: 'ACTIVE',
    provenance: { source: 'packages/knowledge-data (canonical-60 backbone)', recordedBy: 'system', recordedAt: null },
    evidence: ['Knowledge Layer governed read path'], gaps: ['ALL_RECORDS_UNVERIFIED'],
  });

  // W8-7: secret-shaped entries from any source store are
  // excluded before scopes/summary derive — counted, never
  // echoed, never retrievable. Memory rows already refused at
  // load are counted via the measured census.
  const census = memoryStoreCensus();
  let refusedSecretShapedEntries = 0;
  for (let i = entries.length - 1; i >= 0; i -= 1) {
    if (botKnowledgeEntrySecretLabel(entries[i])) {
      entries.splice(i, 1);
      refusedSecretShapedEntries += 1;
    }
  }

  const scopes: BotKnowledgeScope[] = [
    {
      scope: 'STAR', identity: 'STAR (commander, never the worker)', role: 'Commander',
      job: 'Coordinates the Tribe, recalls recorded knowledge, summarizes evidence and UNKNOWN gaps.',
      scopedEntries: 0, byKind: {}, gaps: [],
    },
    ...PRINCIPAL_JOBS.map((job) => ({
      scope: job.principalId, identity: job.principal,
      role: assignments[job.principalId]?.currentRole ?? 'UNASSIGNED',
      job: job.job, scopedEntries: 0, byKind: {} as Partial<Record<KnowledgeSourceKind, number>>, gaps: [] as string[],
    })),
  ];
  for (const scope of scopes) {
    const mine = entries.filter((e) => e.scope === scope.scope);
    scope.scopedEntries = mine.length;
    for (const e of mine) scope.byKind[e.sourceKind] = (scope.byKind[e.sourceKind] ?? 0) + 1;
    if (scope.scope !== 'STAR' && mine.every((e) => e.sourceKind === 'JOB_CARD')) {
      scope.gaps.push('NO_SCOPED_KNOWLEDGE_BEYOND_JOB_CARD_YET');
    }
    if (scope.role === 'UNASSIGNED') scope.gaps.push('ROLE_UNASSIGNED_UNTIL_OWNER_ASSIGNS');
  }

  const unknownGaps = [
    'Server/always-on worker runtime is HOLD — no bot learns while the page is closed; recorded knowledge only.',
    'Lessons carry no per-bot attribution field — they are SHARED until the lesson store gains one through owner review.',
    ...(research.length > 0 ? ['Bot Research answers stay UNKNOWN until Daniel rules live fetch; shadow verdicts are not source text.'] : []),
    ...(staleMemories > 0 ? [`${staleMemories} memor${staleMemories === 1 ? 'y is' : 'ies are'} past reviewAfter (STALE) — refresh or supersede through owner correction.`] : []),
    ...(refusedSecretShapedEntries > 0 ? [`${refusedSecretShapedEntries} secret-shaped knowledge entr${refusedSecretShapedEntries === 1 ? 'y was' : 'ies were'} refused and excluded — content never echoed; owner review of the source store required.`] : []),
    ...(census.refused > 0 ? [`${census.refused} stored memory record(s) refused at load (provenance/truth/secret assessment) — counted, unsurfaced, not deleted.`] : []),
    ...(census.malformedStore ? ['Memory store malformed — stored count UNKNOWN, not 0; no memory records surfaced.'] : []),
    'Encyclopedia records are UNVERIFIED — import status is not external verification.',
  ];

  return {
    scopes, entries,
    summary: {
      totalEntries: entries.length,
      sharedEntries: entries.filter((e) => e.scope === 'SHARED').length,
      scopedEntries: entries.filter((e) => e.scope !== 'SHARED').length,
      activeLessons: lessons.filter((l) => l.status === 'ACTIVE').length,
      staleMemories,
      researchUnknownAnswers: research.length,
      candidatesWithGaps: candidates.summary.withGaps,
      encyclopediaTotal: encCounts?.total ?? null,
      refusedSecretShapedEntries,
      memoryRefused: census.refused,
    },
    unknownGaps,
  };
}

export interface KnowledgeRetrieval {
  query: string;
  scope: string | null;
  results: { entry: BotKnowledgeEntry; why: string; score: number }[];
  /** Set when nothing recorded matches — UNKNOWN, never invented. */
  gap: string | null;
}

/** Retrieval with evidence: every hit names why it matched and
 * carries its truth state + provenance. Scope filters to that bot
 * plus SHARED knowledge (a bot may use shared lessons; shared is
 * labelled shared, never claimed as its own). */
export function retrieveBotKnowledge(query: string, scope?: string | null, budget = 8): KnowledgeRetrieval {
  const words = recallWords(query);
  const index = buildBotKnowledgeIndex();
  if (words.length === 0) {
    return { query, scope: scope ?? null, results: [], gap: 'UNKNOWN — empty query; no recorded knowledge retrieved.' };
  }
  const pool = scope ? index.entries.filter((e) => e.scope === scope || e.scope === 'SHARED') : index.entries;
  const scored = pool.map((entry) => {
    const title = entry.title.toLowerCase();
    const body = `${entry.summary} ${entry.evidence.join(' ')} ${entry.provenance.source}`.toLowerCase();
    let score = 0;
    const hits: string[] = [];
    for (const w of words) {
      if (title.includes(w)) { score += 3; hits.push(`"${w}" in title`); }
      else if (body.includes(w)) { score += 1; hits.push(`"${w}" in summary/evidence`); }
    }
    return { entry, score, why: hits.length ? `Matched ${hits.join('; ')}.` : '' };
  }).filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, Math.floor(budget) || 8));
  return {
    query, scope: scope ?? null, results: scored,
    gap: scored.length === 0
      ? `UNKNOWN — no recorded knowledge matches "${query}"${scope ? ` in scope ${scope} + SHARED` : ''}. Route to Bot Research or record evidence; do not invent an answer.`
      : null,
  };
}

/** Lessons from mistakes, through the existing instant path.
 * Scope is recorded in the lesson source (the lesson store has no
 * per-bot field yet — that gap stays named in the index). */
export function recordBotMistake(scope: string, mistake: MistakeReport): { lesson: Lesson | null; attributionGap: string } {
  const lesson = learnFromMistakeNow({ ...mistake, source: `[${scope}] ${mistake.source}` });
  return {
    lesson,
    attributionGap: 'Lesson store has no per-bot field; scope is recorded in the source text and the lesson reads SHARED in the index.',
  };
}

export function botKnowledgeHonestyViolations(index: BotKnowledgeIndex): string[] {
  const out: string[] = [];
  const seenKeys = new Set<string>();
  const validScopes = new Set(['STAR', 'SHARED', ...PRINCIPAL_JOBS.map((j) => j.principalId)]);
  for (const e of index.entries) {
    if (seenKeys.has(e.key)) out.push(`${e.key}: duplicate entry key.`);
    seenKeys.add(e.key);
    if (!validScopes.has(e.scope)) out.push(`${e.key}: scope '${e.scope}' is not STAR, SHARED, or a principal.`);
    if (e.truthState === 'VERIFIED') out.push(`${e.key}: VERIFIED claimed — no verification process exists in these stores.`);
    if (/\bAPY\b|guaranteed return|executed (trade|swap)/i.test(`${e.title} ${e.summary}`)) {
      out.push(`${e.key}: return/execution claim in knowledge entry.`);
    }
    if (!e.provenance.source.trim()) out.push(`${e.key}: missing provenance source.`);
    if (!e.provenance.recordedBy.trim()) out.push(`${e.key}: missing provenance recordedBy.`);
    if (e.provenance.recordedAt !== null && !Number.isFinite(Date.parse(e.provenance.recordedAt))) {
      out.push(`${e.key}: provenance recordedAt unparseable.`);
    }
    // Wave12: future-dated provenance is not evidence; a
    // VERIFIED-adjacent truth label outside vocabulary is named.
    if (e.provenance.recordedAt !== null &&
        Number.isFinite(Date.parse(e.provenance.recordedAt)) &&
        Date.parse(e.provenance.recordedAt) > Date.now() + 5 * 60_000) {
      out.push(`${e.key}: provenance recordedAt in the future.`);
    }
    if (!['UNVERIFIED', 'STALE', 'SUPERSEDED', 'REJECTED', 'RECORDED', 'UNKNOWN'].includes(e.truthState)) {
      out.push(`${e.key}: truthState '${e.truthState}' outside prep vocabulary.`);
    }
    const secretLabel = botKnowledgeEntrySecretLabel(e);
    if (secretLabel) out.push(`${e.key}: secret-shaped value (${secretLabel}) in surfaced entry — must be refused, never echoed.`);
  }
  if (index.scopes.length !== 13) out.push(`Expected STAR + 12 principal scopes, got ${index.scopes.length}.`);
  return out;
}

export interface BotKnowledgeProvenanceReport {
  state: 'MEASURED';
  totalEntries: number;
  withSource: number;
  withRecordedBy: number;
  withRecordedAt: number;
  /** Entries whose recordedAt is honestly null (job cards,
   *  encyclopedia ref) — named, not backfilled or invented. */
  missingRecordedAtKeys: string[];
  secretShapedKeys: string[];
  memoryCensus: MemoryStoreCensus;
  runtimeActivation: 'NOT_ACTIVATED';
  liveMemoryClaim: false;
}

/** Measured provenance completeness for an index (W8-7).
 *  Read-only; a missing recordedAt stays UNKNOWN freshness,
 *  never a fabricated date and never counted as fresh. */
export function botKnowledgeProvenanceReport(
  index: BotKnowledgeIndex = buildBotKnowledgeIndex(),
): BotKnowledgeProvenanceReport {
  return {
    state: 'MEASURED',
    totalEntries: index.entries.length,
    withSource: index.entries.filter((e) => e.provenance.source.trim()).length,
    withRecordedBy: index.entries.filter((e) => e.provenance.recordedBy.trim()).length,
    withRecordedAt: index.entries.filter((e) => e.provenance.recordedAt !== null).length,
    missingRecordedAtKeys: index.entries
      .filter((e) => e.provenance.recordedAt === null)
      .map((e) => e.key),
    secretShapedKeys: index.entries
      .filter((e) => botKnowledgeEntrySecretLabel(e) !== null)
      .map((e) => e.key),
    memoryCensus: memoryStoreCensus(),
    runtimeActivation: 'NOT_ACTIVATED',
    liveMemoryClaim: false,
  };
}

export interface GovernedBotKnowledgeRead {
  result: 'OK' | 'DENIED' | 'REFUSED_SECRET_SHAPED';
  /** Knowledge Layer gate verdict that governed this read. */
  gateVerdict: string;
  /** Actor-derived scope (STAR / principalId / SHARED). */
  scope: string;
  /** Null exactly when refused — the query is never echoed
   *  back on a secret-shaped refusal. */
  query: string | null;
  retrieval: KnowledgeRetrieval | null;
  provenance: BotKnowledgeProvenanceReport | null;
  note: string;
  runtimeActivation: 'NOT_ACTIVATED';
  liveMemoryClaim: false;
}

function canonicalScope(id: string): string {
  const key = norm(id ?? '');
  const job = PRINCIPAL_JOBS.find(
    (j) => j.principalId === key || norm(j.principal) === key || j.principalId === `tribe-${key}`,
  );
  return job ? job.principalId : 'SHARED';
}

function scopeForActor(actor: KnowledgeActor): string {
  if (!actor || typeof actor !== 'object') return 'SHARED';
  if (actor.kind === 'star') return 'STAR';
  if (actor.kind === 'principal') return canonicalScope(actor.principalId);
  if (actor.kind === 'worker') return canonicalScope(actor.parentPrincipalId);
  return 'SHARED'; // Angel: shared recorded knowledge only in prep
}

/** Governed prep read (W8-7): the Knowledge Layer 7-step gate
 *  (search/recall domain) runs FIRST. On denial the index is
 *  never built and no entry identity is revealed. A
 *  secret-shaped query is refused without echo. On ALLOW the
 *  retrieval is scope-bound (actor scope + SHARED) and carries
 *  the measured provenance report. This read writes nothing,
 *  activates no runtime/worker, and claims no live memory —
 *  worker recall policy (Q3) remains Daniel's ruling; the gate
 *  verdict governs, this envelope does not widen it. */
export function governedBotKnowledgeRead(
  actor: KnowledgeActor,
  query: string,
  budget = 8,
): GovernedBotKnowledgeRead {
  const base = {
    scope: scopeForActor(actor),
    runtimeActivation: 'NOT_ACTIVATED' as const,
    liveMemoryClaim: false as const,
  };
  if (!actor || typeof actor !== 'object'
    || !['star', 'principal', 'worker', 'angel'].includes(actor.kind)) {
    return {
      ...base,
      result: 'DENIED',
      gateVerdict: 'DENIED',
      query: null,
      retrieval: null,
      provenance: null,
      note: 'Malformed actor refused before the gate — no entries built or revealed. No runtime/worker activation; no live-memory claim.',
    };
  }
  const by = actor.kind === 'star' ? 'star' : actor.kind === 'angel' ? 'angel' : 'system';
  const gate = checkAccess({
    actor,
    domain: 'search',
    query: { kind: 'recall', q: typeof query === 'string' ? query : '' },
    by,
  });
  if (gate.verdict !== 'ALLOWED') {
    return {
      ...base,
      result: 'DENIED',
      gateVerdict: gate.verdict,
      query: null,
      retrieval: null,
      provenance: null,
      note: 'Knowledge Layer gate denied this read — no entries built or revealed. No runtime/worker activation; no live-memory claim.',
    };
  }
  const secretLabel = findSecretShapedValue(query);
  if (secretLabel) {
    return {
      ...base,
      result: 'REFUSED_SECRET_SHAPED',
      gateVerdict: gate.verdict,
      query: null,
      retrieval: null,
      provenance: null,
      note: `Secret-shaped query refused (${secretLabel}) — query never echoed or recorded. No runtime/worker activation; no live-memory claim.`,
    };
  }
  const index = buildBotKnowledgeIndex();
  const retrieval = retrieveBotKnowledge(query, base.scope === 'STAR' ? null : base.scope, budget);
  return {
    ...base,
    result: 'OK',
    gateVerdict: gate.verdict,
    query,
    retrieval,
    provenance: botKnowledgeProvenanceReport(index),
    note: 'Recorded local knowledge only, gate-governed and provenance-carrying. No runtime/worker activation; no live-memory claim.',
  };
}

/* ---------------- Wave16 provenance completeness honesty ----------------
 * A completeness percentage over zero entries is UNKNOWN, not
 * 100% and not 0%: the denominator was not measured. Ratios are
 * null exactly when totalEntries is 0, and the envelope keeps
 * runtime NOT_ACTIVATED with no live-memory claim (Q3 gated). */
export interface BotKnowledgeProvenanceCompleteness {
  totalEntries: number;
  /** Null when totalEntries is 0 — UNKNOWN, never 100 or 0. */
  withSourceRatio: number | null;
  withRecordedByRatio: number | null;
  withRecordedAtRatio: number | null;
  missingRecordedAtCount: number;
  secretShapedCount: number;
  runtimeActivation: 'NOT_ACTIVATED';
  liveMemoryClaim: false;
  workerRecall: 'OWNER_GATED_Q3_NOT_RULED';
}

export function botKnowledgeProvenanceCompleteness(
  report: BotKnowledgeProvenanceReport = botKnowledgeProvenanceReport(),
): BotKnowledgeProvenanceCompleteness {
  const ratio = (n: number): number | null =>
    report.totalEntries > 0 ? n / report.totalEntries : null;
  return {
    totalEntries: report.totalEntries,
    withSourceRatio: ratio(report.withSource),
    withRecordedByRatio: ratio(report.withRecordedBy),
    withRecordedAtRatio: ratio(report.withRecordedAt),
    missingRecordedAtCount: report.missingRecordedAtKeys.length,
    secretShapedCount: report.secretShapedKeys.length,
    runtimeActivation: 'NOT_ACTIVATED',
    liveMemoryClaim: false,
    workerRecall: 'OWNER_GATED_Q3_NOT_RULED',
  };
}

/* ---------------- Wave22 knowledge prep audit (no runtime) ----------------
 * One prep envelope over a handed-in (or freshly built) index:
 * honesty violations, derived truth-state/scope census, and
 * the standing prep truth — runtime NOT_ACTIVATED, no
 * live-memory claim, worker recall owner-gated (Q3 not ruled),
 * execution impossible. Summary counts that disagree with the
 * entries they summarize are named, never re-derived silently
 * over the disagreement. Read-only: builds no worker, writes
 * nothing, fetches nothing. */
export interface BotKnowledgePrepAudit {
  entriesTotal: number;
  byTruthState: Record<string, number>;
  byScope: Record<string, number>;
  violations: string[];
  integrity: 'INTACT' | 'VIOLATIONS_FOUND';
  runtimeActivation: 'NOT_ACTIVATED';
  liveMemoryClaim: false;
  workerRecall: 'OWNER_GATED_Q3_NOT_RULED';
  canExecute: false;
}

export function botKnowledgePrepAudit(
  index: BotKnowledgeIndex = buildBotKnowledgeIndex(),
): BotKnowledgePrepAudit {
  const violations = [...botKnowledgeHonestyViolations(index)];
  if (index.summary.totalEntries !== index.entries.length)
    violations.push(
      `summary-total-disagrees:${index.summary.totalEntries}!=${index.entries.length}`,
    );
  const shared = index.entries.filter((e) => e.scope === 'SHARED').length;
  if (index.summary.sharedEntries !== shared)
    violations.push(
      `summary-shared-disagrees:${index.summary.sharedEntries}!=${shared}`,
    );
  const byTruthState: Record<string, number> = {};
  const byScope: Record<string, number> = {};
  for (const e of index.entries) {
    byTruthState[e.truthState] = (byTruthState[e.truthState] ?? 0) + 1;
    byScope[e.scope] = (byScope[e.scope] ?? 0) + 1;
  }
  return {
    entriesTotal: index.entries.length,
    byTruthState,
    byScope,
    violations,
    integrity: violations.length === 0 ? 'INTACT' : 'VIOLATIONS_FOUND',
    runtimeActivation: 'NOT_ACTIVATED',
    liveMemoryClaim: false,
    workerRecall: 'OWNER_GATED_Q3_NOT_RULED',
    canExecute: false,
  };
}
