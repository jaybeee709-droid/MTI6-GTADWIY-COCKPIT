/* Lane B CI verification registry/classifier (2026-12-23).
 *
 * Honesty rules, building on ci-gate-depth.ts:
 *  - "GitHub green" is claimed ONLY from dated GitHub Actions evidence
 *    whose workflow name matches exactly, whose head SHA is the exact
 *    full 40-hex SHA asked about (a short/prefix SHA is not exact),
 *    on the expected branch, with status completed + conclusion success.
 *  - A local pass is LOCAL_ONLY_NOT_GITHUB_GREEN, however green it was.
 *    Local tsc/build/harness success never upgrades to GitHub green.
 *  - Evidence for any other head is STALE_HEAD_REJECTED for this head:
 *    yesterday's green at an older SHA proves nothing about this SHA.
 *  - Undated, future-dated, malformed, or branch/workflow-mismatched
 *    evidence is rejected with named reasons, never silently counted.
 *  - No evidence at all is NO_EVIDENCE_UNMEASURED, never "passed".
 *
 * Pure data + verdict logic. No fetch, no fs, no execution.
 * Execution stays DISABLED; main/PR #1/production untouched.
 */
import { proposeCiWorkflowDiff } from './ci-gate-depth.ts';

export const CI_VERIFY_EXECUTION = 'DISABLED' as const;
/** The workflow this registry verifies (name: in workforce-ci.yml). */
export const EXPECTED_WORKFLOW_NAME = 'workforce-ci' as const;
export const EXPECTED_BRANCH = 'development' as const;

export type CiEvidenceSource = 'GITHUB_ACTIONS' | 'LOCAL';
export type CiConclusion =
  | 'success' | 'failure' | 'cancelled' | 'skipped' | 'timed_out'
  | 'action_required' | 'neutral' | 'stale' | null;
export type CiRunStatus =
  | 'completed' | 'in_progress' | 'queued' | 'waiting' | 'pending' | 'requested';

export interface CiEvidence {
  source: CiEvidenceSource;
  workflowName: string;
  /** Full 40-hex head SHA the run tested. Short SHAs are rejected. */
  headSha: string;
  branch: string;
  status: CiRunStatus;
  conclusion: CiConclusion;
  /** ISO-8601 date/time the evidence was observed/recorded. Required. */
  observedAt: string;
  runId?: string;
  /** Free-text provenance, e.g. commands run locally. Never a verdict. */
  note?: string;
}

export interface CiVerifyQuery {
  expectedHeadSha: string;
  workflowName?: string;
  branch?: string;
  /** Clock for future-date / age checks. Defaults to observedAt-free
   *  behaviour: without `now`, future-dating cannot be judged and is
   *  NOT assumed either way (named in reasons). */
  now?: string;
  /** If set, exact-head evidence older than this is too old to claim. */
  maxAgeDays?: number;
}

export type CiVerifyState =
  | 'GITHUB_GREEN_EXACT_HEAD'
  | 'GITHUB_RED_EXACT_HEAD'
  | 'GITHUB_PENDING_EXACT_HEAD'
  | 'GITHUB_CONCLUSION_NOT_GREEN'
  | 'CONFLICTING_EVIDENCE_UNMEASURED'
  | 'EVIDENCE_TOO_OLD_REJECTED'
  | 'LOCAL_ONLY_NOT_GITHUB_GREEN'
  | 'STALE_HEAD_REJECTED'
  | 'NO_EVIDENCE_UNMEASURED'
  | 'INVALID_QUERY';

export interface CiVerifyVerdict {
  state: CiVerifyState;
  label: string;
  /** True only for GITHUB_GREEN_EXACT_HEAD. Local pass never sets it. */
  githubGreen: boolean;
  expectedHeadSha: string;
  workflowName: string;
  branch: string;
  /** The exact-head GitHub evidence the verdict rests on, if any. */
  decidingEvidence: CiEvidence | null;
  rejected: { evidence: CiEvidence; reasons: string[] }[];
  reasons: string[];
}

const FULL_SHA = /^[0-9a-f]{40}$/i;
export const isFullSha = (s: unknown): s is string =>
  typeof s === 'string' && FULL_SHA.test(s.trim());
const normSha = (s: string) => s.trim().toLowerCase();
const short = (s: string) => normSha(s).slice(0, 7);

/** Structural validation of one evidence record. Returns named reasons;
 *  empty array = structurally valid (still may be stale/mismatched). */
export function validateCiEvidence(e: CiEvidence, now?: string): string[] {
  const reasons: string[] = [];
  if (e.source !== 'GITHUB_ACTIONS' && e.source !== 'LOCAL') reasons.push('unknown source');
  if (!e.workflowName?.trim()) reasons.push('missing workflow name');
  if (!isFullSha(e.headSha)) reasons.push('headSha is not a full 40-hex SHA (short/prefix SHA is not exact-head evidence)');
  if (!e.branch?.trim()) reasons.push('missing branch');
  const t = Date.parse(e.observedAt ?? '');
  if (!e.observedAt || Number.isNaN(t)) reasons.push('undated or unparseable observedAt — dated evidence required');
  if (now !== undefined) {
    const n = Date.parse(now);
    if (Number.isNaN(n)) reasons.push('unparseable query now');
    else if (!Number.isNaN(t) && t > n + 5 * 60_000) reasons.push('future-dated evidence (beyond 5m clock skew)');
  }
  if (e.status === 'completed' && e.conclusion === null) reasons.push('completed run with null conclusion');
  if (e.status !== 'completed' && e.conclusion !== null && e.source === 'GITHUB_ACTIONS') {
    reasons.push('non-completed GitHub run carrying a conclusion');
  }
  return reasons;
}

export function classifyCiVerification(
  query: CiVerifyQuery,
  evidence: CiEvidence[],
): CiVerifyVerdict {
  const workflowName = query.workflowName ?? EXPECTED_WORKFLOW_NAME;
  const branch = query.branch ?? EXPECTED_BRANCH;
  const base = {
    githubGreen: false, workflowName, branch,
    expectedHeadSha: typeof query.expectedHeadSha === 'string' ? normSha(query.expectedHeadSha) : '',
    decidingEvidence: null as CiEvidence | null,
    rejected: [] as CiVerifyVerdict['rejected'], reasons: [] as string[],
  };
  if (!isFullSha(query.expectedHeadSha) || !workflowName.trim() || !branch.trim()) {
    return { ...base, state: 'INVALID_QUERY',
      label: 'INVALID_QUERY — expected head must be a full 40-hex SHA with a workflow name and branch; UNMEASURED, not green' };
  }
  const head = normSha(query.expectedHeadSha);
  const exactGithub: CiEvidence[] = [];
  let localExactPass: CiEvidence | null = null;
  let staleGithub = 0;
  for (const e of evidence) {
    const structural = validateCiEvidence(e, query.now);
    if (structural.length) { base.rejected.push({ evidence: e, reasons: structural }); continue; }
    const mismatch: string[] = [];
    if (e.workflowName !== workflowName) mismatch.push(`workflow "${e.workflowName}" ≠ expected "${workflowName}"`);
    if (e.branch !== branch) mismatch.push(`branch "${e.branch}" ≠ expected "${branch}"`);
    if (mismatch.length) { base.rejected.push({ evidence: e, reasons: mismatch }); continue; }
    if (normSha(e.headSha) !== head) {
      if (e.source === 'GITHUB_ACTIONS') staleGithub += 1;
      base.rejected.push({ evidence: e, reasons: [`head ${short(e.headSha)} ≠ expected head ${short(head)} — stale/other head, rejected for this head`] });
      continue;
    }
    if (e.source === 'LOCAL') {
      if (e.status === 'completed' && e.conclusion === 'success') localExactPass = e;
      else base.rejected.push({ evidence: e, reasons: ['local evidence is not a completed pass'] });
      continue;
    }
    exactGithub.push(e);
  }
  if (query.now === undefined) base.reasons.push('no query clock supplied — future-dating UNMEASURED, not assumed');

  if (!exactGithub.length) {
    if (localExactPass) {
      return { ...base, decidingEvidence: localExactPass, state: 'LOCAL_ONLY_NOT_GITHUB_GREEN',
        label: `LOCAL_ONLY — local pass at exact head ${short(head)} on ${localExactPass.observedAt} is not GitHub green; GitHub ${workflowName} at this head is UNMEASURED${staleGithub ? ` (${staleGithub} stale-head GitHub record(s) rejected)` : ''}` };
    }
    if (staleGithub) {
      return { ...base, state: 'STALE_HEAD_REJECTED',
        label: `STALE_HEAD_REJECTED — GitHub ${workflowName} evidence exists only for other head(s); nothing proves head ${short(head)}` };
    }
    return { ...base, state: 'NO_EVIDENCE_UNMEASURED',
      label: `NO_EVIDENCE_UNMEASURED — no dated ${workflowName} evidence for head ${short(head)} on ${branch}; not green, not red, unmeasured` };
  }

  const sorted = [...exactGithub].sort((a, b) => Date.parse(a.observedAt) - Date.parse(b.observedAt));
  const latest = sorted[sorted.length - 1];
  const sameInstant = sorted.filter((e) => Date.parse(e.observedAt) === Date.parse(latest.observedAt));
  const signatures = new Set(sameInstant.map((e) => `${e.status}/${e.conclusion}`));
  if (signatures.size > 1) {
    return { ...base, decidingEvidence: latest, state: 'CONFLICTING_EVIDENCE_UNMEASURED',
      label: `CONFLICTING_EVIDENCE_UNMEASURED — same-instant exact-head records disagree (${[...signatures].join(' vs ')}); verdict unmeasured until resolved` };
  }
  if (query.maxAgeDays !== undefined && query.now !== undefined) {
    const ageDays = (Date.parse(query.now) - Date.parse(latest.observedAt)) / 86_400_000;
    if (ageDays > query.maxAgeDays) {
      return { ...base, decidingEvidence: latest, state: 'EVIDENCE_TOO_OLD_REJECTED',
        label: `EVIDENCE_TOO_OLD_REJECTED — latest exact-head evidence ${latest.observedAt} is ${ageDays.toFixed(1)}d old (limit ${query.maxAgeDays}d); re-verify before claiming` };
    }
  }
  const when = latest.observedAt;
  if (latest.status !== 'completed') {
    return { ...base, decidingEvidence: latest, state: 'GITHUB_PENDING_EXACT_HEAD',
      label: `GITHUB_PENDING — ${workflowName} at exact head ${short(head)} was ${latest.status} as of ${when}; not green yet` };
  }
  if (latest.conclusion === 'success') {
    return { ...base, githubGreen: true, decidingEvidence: latest, state: 'GITHUB_GREEN_EXACT_HEAD',
      label: `GITHUB_GREEN — ${workflowName} completed/success at exact head ${short(head)} on ${branch}, observed ${when}${sorted.length > 1 ? ` (latest of ${sorted.length} exact-head records; earlier ones superseded)` : ''}` };
  }
  if (latest.conclusion === 'failure' || latest.conclusion === 'timed_out') {
    return { ...base, decidingEvidence: latest, state: 'GITHUB_RED_EXACT_HEAD',
      label: `GITHUB_RED — ${workflowName} completed/${latest.conclusion} at exact head ${short(head)} on ${branch}, observed ${when}` };
  }
  return { ...base, decidingEvidence: latest, state: 'GITHUB_CONCLUSION_NOT_GREEN',
    label: `NOT_GREEN — ${workflowName} completed/${latest.conclusion} at exact head ${short(head)}, observed ${when}; only success is green` };
}

/* ---- Registry: append-only, deduplicated, nothing fabricated. ---- */

export interface CiEvidenceRegistry { entries: CiEvidence[] }

export const emptyCiRegistry = (): CiEvidenceRegistry => ({ entries: [] });

/** No recorded evidence ships in code: a registry entry must come from a
 *  real dated observation, never from memory of a short SHA. */
export const RECORDED_CI_EVIDENCE: CiEvidence[] = [];

const dedupeKey = (e: CiEvidence) =>
  [e.source, e.workflowName, normSha(e.headSha ?? ''), e.branch, e.status, e.conclusion, e.observedAt, e.runId ?? ''].join('|');

export function addCiEvidence(
  registry: CiEvidenceRegistry,
  evidence: CiEvidence,
  now?: string,
): { registry: CiEvidenceRegistry; accepted: boolean; duplicate: boolean; reasons: string[] } {
  const reasons = validateCiEvidence(evidence, now);
  if (reasons.length) return { registry, accepted: false, duplicate: false, reasons };
  if (registry.entries.some((e) => dedupeKey(e) === dedupeKey(evidence))) {
    return { registry, accepted: false, duplicate: true, reasons: ['duplicate of an existing registry entry'] };
  }
  return { registry: { entries: [...registry.entries, evidence] }, accepted: true, duplicate: false, reasons: [] };
}

export function classifyFromRegistry(
  registry: CiEvidenceRegistry,
  query: CiVerifyQuery,
): CiVerifyVerdict {
  return classifyCiVerification(query, registry.entries);
}

/** Census of verdicts across heads — counts are of the queries given,
 *  labelled as such; an unqueried head is not counted as anything. */
export function censusCiVerdicts(
  registry: CiEvidenceRegistry,
  queries: CiVerifyQuery[],
): { queried: number; byState: Partial<Record<CiVerifyState, number>>; label: string } {
  const byState: Partial<Record<CiVerifyState, number>> = {};
  for (const q of queries) {
    const s = classifyFromRegistry(registry, q).state;
    byState[s] = (byState[s] ?? 0) + 1;
  }
  return { queried: queries.length, byState,
    label: `census of ${queries.length} queried head(s) only; unqueried heads UNMEASURED` };
}

/** Gate summary tying back to ci-gate-depth: the workflow diff stays
 *  PREP_ONLY_NOT_APPLIED and execution stays DISABLED. */
export function ciVerifyGate() {
  const proposal = proposeCiWorkflowDiff();
  return {
    execution: CI_VERIFY_EXECUTION,
    workflowName: EXPECTED_WORKFLOW_NAME,
    branch: EXPECTED_BRANCH,
    workflowDiffApplied: proposal.applied,
    workflowDiffStatus: proposal.status,
    localPassIsGithubGreen: false as const,
    staleHeadCountsForNewHead: false as const,
  };
}
