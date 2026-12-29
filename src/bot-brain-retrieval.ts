/* MTI6 bot brain lane B — retrieval + evaluation hooks
 * (patch-ready, staged 2026-12-29, NOT applied to the tree).
 *
 * Extends src/bot-knowledge.ts retrieveBotKnowledge() /
 * governedBotKnowledgeRead() (lexical, evidence-named, UNKNOWN gap,
 * KL gate first). Adds: ACL-first filtering over brain-memory
 * scopes, stale/truth demotion, a hard result budget, and an
 * evaluation harness (golden set) so retrieval quality is MEASURED
 * before any smarter ranker is trusted.
 *
 * No embeddings are claimed. The embedding seam below is
 * NOT_CONNECTED until a provider is owner-approved and probed;
 * lexical retrieval is the honest live leg. No 0-100 confidence
 * scores: results carry qualitative bands + named evidence.
 */

import {
  canRead, isStale, secretLabelIn,
  type BrainActor, type BrainMemoryRecord,
} from './bot-brain-memory.ts';

export const BRAIN_RETRIEVAL_VERSION = 'bot-brain-retrieval-v1-2026-12-29';

export type MatchBand = 'STRONG' | 'MODERATE' | 'WEAK';

export interface RetrievalHit {
  record: BrainMemoryRecord;
  band: MatchBand;
  why: string;               // named evidence, e.g. '"eigen" in subject'
  stale: boolean;
  truthState: string;        // carried, never upgraded by retrieval
  provenance: BrainMemoryRecord['provenance'];
}

export interface RetrievalResult {
  query: string;
  hits: RetrievalHit[];
  /** Set when nothing ACL-visible matches: UNKNOWN, never invented.
   *  Wording never reveals whether owner-private records exist. */
  gap: string | null;
  budgetUsed: number;
  runtimeActivation: 'NOT_ACTIVATED';
  liveMemoryClaim: false;
}

const STOP = new Set(['the', 'a', 'an', 'of', 'to', 'in', 'on', 'for', 'and', 'or', 'is', 'what', 'how']);
export function queryWords(query: string): string[] {
  return [...new Set(query.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w)))];
}

/* ACL FIRST, then rank. A record the actor cannot read does not
 * influence hits, counts, bands, or the gap message. REJECTED and
 * SUPERSEDED records surface only to the owner (audit), never as
 * bot evidence — a rejected memory must not launder back via search. */
export function retrieveBrainMemory(
  actor: BrainActor,
  records: BrainMemoryRecord[],
  query: string,
  budget = 8,
  now: Date = new Date(),
): RetrievalResult {
  const base = { query, runtimeActivation: 'NOT_ACTIVATED' as const, liveMemoryClaim: false as const };
  if (secretLabelIn(query)) {
    return { ...base, hits: [], budgetUsed: 0, gap: 'UNKNOWN — query refused (secret-shaped); value not echoed.' };
  }
  const words = queryWords(query);
  if (words.length === 0) {
    return { ...base, hits: [], budgetUsed: 0, gap: 'UNKNOWN — empty query; no recorded memory retrieved.' };
  }
  const pool = records.filter((r) =>
    canRead(actor, r) && r.status === 'ACTIVE' &&
    (actor.kind === 'owner' || r.truthState === 'UNVERIFIED'));
  const scored = pool.map((record) => {
    const subject = (record.subject ?? '').toLowerCase();
    const body = `${record.summary ?? ''} ${record.refs.join(' ')} ${record.provenance.source}`.toLowerCase();
    let score = 0;
    const evidence: string[] = [];
    for (const w of words) {
      if (subject.includes(w)) { score += 3; evidence.push(`"${w}" in subject`); }
      else if (body.includes(w)) { score += 1; evidence.push(`"${w}" in summary/refs`); }
    }
    const stale = isStale(record, now);
    if (stale) score -= 2; // demote, never hide: staleness is shown
    const band: MatchBand = score >= 6 ? 'STRONG' : score >= 3 ? 'MODERATE' : 'WEAK';
    return { record, score, band, why: evidence.join('; '), stale };
  }).filter((h) => h.score > 0 && h.why.length > 0)
    .sort((a, b) => b.score - a.score || a.record.provenance.recordedAt.localeCompare(b.record.provenance.recordedAt))
    .slice(0, Math.max(1, Math.floor(budget) || 8));

  return {
    ...base,
    hits: scored.map((h) => ({
      record: h.record, band: h.band, why: h.why, stale: h.stale,
      truthState: h.record.truthState, provenance: h.record.provenance,
    })),
    budgetUsed: scored.length,
    gap: scored.length === 0
      ? `UNKNOWN — no recorded memory visible to this actor matches "${query}". Route to Bot Research or record evidence; do not invent an answer.`
      : null,
  };
}

/* ---- Embedding seam (honest NOT_CONNECTED) ----------------------- */
export interface EmbeddingSeam {
  state: 'NOT_CONNECTED';
  note: string;
}
export const EMBEDDING_SEAM: EmbeddingSeam = {
  state: 'NOT_CONNECTED',
  note: 'No embedding provider approved/probed. Lexical retrieval is the live leg; semantic recall is not claimed. Owner ruling + probe + golden-set win required before wiring.',
};

/* ---- Evaluation hooks --------------------------------------------- */
/* Golden set: owner/STAR-curated (query, actor, expected record ids,
 * must-not-surface ids). Run on every retrieval/memory change and in
 * smoke. Metrics are measured counts and rates over the golden set
 * only — never presented as live quality or a credibility score. */
export interface GoldenCase {
  id: string;
  query: string;
  actor: BrainActor;
  expectIds: string[];        // should appear in hits
  forbidIds: string[];        // must never appear (ACL / rejected / superseded)
  expectGap?: boolean;        // UNKNOWN gap expected
}

export interface EvalReport {
  state: 'MEASURED';
  cases: number;
  passed: number;
  failedIds: string[];
  /** Mean recall over cases with expectIds; null if none (UNKNOWN, not 0). */
  recallAtBudget: number | null;
  aclViolations: number;      // forbidIds surfaced — must be 0 to ship
  provenanceComplete: number; // hits carrying full provenance / total hits
  totalHits: number;
  note: string;
}

export function runGoldenEval(
  cases: GoldenCase[],
  records: BrainMemoryRecord[],
  budget = 8,
  now: Date = new Date(),
): EvalReport {
  let passed = 0;
  const failedIds: string[] = [];
  let recallSum = 0;
  let recallCases = 0;
  let aclViolations = 0;
  let provenanceComplete = 0;
  let totalHits = 0;
  for (const c of cases) {
    const r = retrieveBrainMemory(c.actor, records, c.query, budget, now);
    const hitIds = r.hits.map((h) => h.record.id);
    totalHits += r.hits.length;
    provenanceComplete += r.hits.filter((h) =>
      h.provenance.source && h.provenance.recordedBy && h.provenance.recordedAt).length;
    const forbidden = c.forbidIds.filter((id) => hitIds.includes(id));
    aclViolations += forbidden.length;
    let ok = forbidden.length === 0;
    if (c.expectGap) ok = ok && r.gap !== null && r.hits.length === 0;
    if (c.expectIds.length) {
      const found = c.expectIds.filter((id) => hitIds.includes(id)).length;
      recallSum += found / c.expectIds.length;
      recallCases += 1;
      ok = ok && found === c.expectIds.length;
    }
    if (ok) passed += 1; else failedIds.push(c.id);
  }
  return {
    state: 'MEASURED',
    cases: cases.length,
    passed,
    failedIds,
    recallAtBudget: recallCases ? recallSum / recallCases : null,
    aclViolations,
    provenanceComplete,
    totalHits,
    note: 'Golden-set measurement only. aclViolations must be 0; recall is over curated cases, not a live-quality or confidence claim.',
  };
}

/* Standing eval gates for any future ranker/embedding change:
 *  1. aclViolations === 0 on the golden set (hard fail).
 *  2. recallAtBudget >= lexical baseline on the same set.
 *  3. provenanceComplete === totalHits.
 *  4. Gap cases still return UNKNOWN (no invented answers).
 *  5. Secret-shaped query refused un-echoed.
 * A ranker that fails any gate does not ship, however good it demos. */
export function evalGatesPass(report: EvalReport, baselineRecall: number | null): boolean {
  if (report.aclViolations !== 0) return false;
  if (report.provenanceComplete !== report.totalHits) return false;
  if (baselineRecall !== null && (report.recallAtBudget === null || report.recallAtBudget < baselineRecall)) return false;
  return report.failedIds.length === 0;
}
