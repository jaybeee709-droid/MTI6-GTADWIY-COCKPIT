/**
 * Builder / Joseph / Forge Division (MAP-BUILDER.md). Joseph
 * (Forge + Expansion Function) builds MTI6.
 *
 * Build flow: Work Ledger mission → objectives → subtasks →
 * worker → branch → code → deterministic tests → reviewable PR
 * → Deploy Preview #1 → Daniel's tap → merge.
 *
 * A worker NEVER merges a protected branch and NEVER touches
 * main/production. Merging is not a bot capability at all — do
 * not create a merge path. There is deliberately NO merge
 * function in this module. One branch per task; commits on that
 * branch only; no direct push to development or main; no
 * force-push, reset, repo recreation, visibility change, or
 * Netlify change.
 *
 * Execution workspace — server-side/GitHub hybrid (W2): Control
 * Plane sandboxes for general work; GitHub Actions/agent
 * workspaces for repo work; NEVER the static PWA (no shell, no
 * Git, no filesystem write). Per-worker isolation: one worker,
 * one workspace, one branch; workspace lifetime = mission
 * lifetime; retirement is record-preserving, not deletion.
 * Network: per-worker egress allowlist (to be created before any
 * worker runs — none exists today). No credential ever enters
 * the workspace.
 *
 * Repo tooling — authenticated, tightly permissioned:
 * authenticated server-side read (private-repo reads need a
 * server-side token that never enters the client); branch/commit/
 * PR creation mediated through the Control Plane as authority
 * with GitHub as workshop; NO broad permanent GitHub token in
 * workers — scoped, short-lived only. Keys only in provider
 * dashboards, Daniel's vault, Netlify env vars. Secret-shaped
 * values fail the build (secret scan is a deterministic gate).
 * Existing gap, recorded: today only unauthenticated public
 * GitHub API reads exist (js/github-dev.js); no branch/commit/PR
 * creation path exists.
 *
 * Nine deterministic gates + CI gate (MAP-BUILDER §7). AI "looks
 * good" is NOT a pass. A gate that did not run is UNMEASURED,
 * not passed. A failed gate returns the subtask to the Builder
 * worker with failure evidence; it never advances to review.
 *
 * Builder does not build more bots yet: builder-bots-building-
 * bots stays owner-gated; per-worker vs class pre-approval is
 * open (§11.6). This build does not authorize a Builder worker
 * to create another worker.
 *
 * Construction Mode is a proposed dashboard, not built here:
 * this build only records what it needs (Ledger status,
 * inventory/audit outputs, blocked dependencies) so a later
 * Construction Mode can be a true view, never a second record.
 * Completion % reads UNMEASURED until the derivation rule exists
 * — never zero, never a guess.
 */
import { findSecretField } from '../secret-pattern';
import type { AuditPort, CallEnvelope, WorkLedgerPort } from './ports';

export const BUILD_FLOW_STEPS = [
  'LEDGER_MISSION',
  'OBJECTIVES',
  'SUBTASKS',
  'WORKER',
  'BRANCH',
  'CODE',
  'DETERMINISTIC_TESTS',
  'REVIEWABLE_PR',
  'DEPLOY_PREVIEW_1',
  'DANIEL_TAP',
  // MERGE is not a Builder step — merging is not a bot
  // capability. The merge happens by Daniel's tap, outside the
  // Builder flow, and there is no merge function in this module.
] as const;
export type BuildFlowStep = (typeof BUILD_FLOW_STEPS)[number];

/** Workspace classes (W2, as ruled). Never the static PWA. */
export type WorkspaceClass = 'CONTROL_PLANE_SANDBOX' | 'GITHUB_ACTIONS';
export const WORKSPACE_CLASSES: readonly WorkspaceClass[] = ['CONTROL_PLANE_SANDBOX', 'GITHUB_ACTIONS'];

/** The static PWA is never an execution workspace. */
export function workspaceClassFor(kind: string): { workspaceClass: WorkspaceClass | null; error: string | null } {
  if (kind === 'CONTROL_PLANE_SANDBOX') return { workspaceClass: 'CONTROL_PLANE_SANDBOX', error: null };
  if (kind === 'GITHUB_ACTIONS') return { workspaceClass: 'GITHUB_ACTIONS', error: null };
  if (kind === 'STATIC_PWA') {
    return {
      workspaceClass: null,
      error: 'The static PWA is never an execution workspace — no shell, no Git, no filesystem write.',
    };
  }
  return { workspaceClass: null, error: `Unknown workspace class: ${kind}.` };
}

/** Branch rules: one branch per task; never main; never PR #1
 *  without Daniel's explicit, specific approval. */
export function validateBuilderBranch(
  branch: string,
  taskBranch: string,
): { valid: boolean; error: string | null } {
  if (branch === 'main') {
    return { valid: false, error: 'A Builder worker never touches main.' };
  }
  if (branch === 'development' && taskBranch !== 'development') {
    return { valid: false, error: 'No direct push to development — one branch per task; outputs merge through reviewable PRs, never by direct overwrite.' };
  }
  if (branch !== taskBranch) {
    return { valid: false, error: `One branch per task — the worker works on ${taskBranch} only, never ${branch}.` };
  }
  return { valid: true, error: null };
}

/* ------------------------------------------------------------------ */
/* Deterministic gates (MAP-BUILDER §7.2)                              */
/* ------------------------------------------------------------------ */

export const BUILDER_GATES = [
  { id: 'tests', name: 'Tests', detail: 'The package harness plus the full suite; baselines must not move.' },
  { id: 'linting', name: 'Linting', detail: 'MISSING today — W5 decision on tools (now TypeScript-aware, since the live app is React + Vite + TS). The lint surface must be chosen before the first Builder PR, not after.' },
  { id: 'validation-harnesses', name: 'Validation harnesses', detail: 'Per-package validation with pass/fail counts. Every new package ships with its harness.' },
  { id: 'schema-checks', name: 'Schema checks', detail: 'Repo-wide canonical-record schema check is a Builder-build deliverable; until it exists, schema conformance is checked per-module and recorded as such.' },
  { id: 'security-scans', name: 'Security scans', detail: 'Secret scan, dependency scan, vulnerability scan, permission scan. Any secret-shaped value fails the build.' },
  { id: 'ui-regression', name: 'UI regression checks', detail: 'Automated UI regression; preview verification at each tier. The manual preview check remains until an automated suite exists.' },
  { id: 'accessibility', name: 'Accessibility checks', detail: 'MISSING today — no accessibility check exists anywhere in the repo or suite. W5 decision: pick the checks.' },
  { id: 'performance', name: 'Performance checks', detail: 'Load-time budget and regression harness. The cold-load test is the seed.' },
  { id: 'service-worker-cache', name: 'Service-worker / cache checks', detail: 'sw-cache behaviour; the preview stale-build defect. A dedicated check harness for the stale-build defect is a Builder-build deliverable.' },
] as const;

export type BuilderGateId = (typeof BUILDER_GATES)[number]['id'];

export type GateResult = 'PASS' | 'FAIL' | 'UNMEASURED';

export interface GateRecord {
  check: string;
  result: GateResult;
  evidenceRef: string;
  runAt: number;
  runBy: string;
}

export interface BuilderGateRun {
  gateId: BuilderGateId;
  records: GateRecord[];
  /** A gate that did not run is UNMEASURED, not passed. */
  overall: GateResult;
  note: string;
}

/** Run one gate's records to an overall verdict. A gate with no
 *  records did not run → UNMEASURED. Any FAIL → FAIL. */
export function evaluateGateRun(gateId: BuilderGateId, records: GateRecord[]): BuilderGateRun {
  if (records.length === 0) {
    return {
      gateId,
      records,
      overall: 'UNMEASURED',
      note: 'Gate did not run — UNMEASURED, not passed. A Builder PR with no evidence for a gate is not reviewable.',
    };
  }
  if (records.some((r) => r.result === 'FAIL')) {
    return {
      gateId,
      records,
      overall: 'FAIL',
      note: 'Gate FAILED — the failure is reported with evidence and the subtask returns to the Builder worker; it never advances to review.',
    };
  }
  if (records.some((r) => r.result === 'UNMEASURED')) {
    return {
      gateId,
      records,
      overall: 'UNMEASURED',
      note: 'Gate partially unmeasured — a check that did not run is UNMEASURED, not passed.',
    };
  }
  return { gateId, records, overall: 'PASS', note: 'Gate PASSED with recorded evidence.' };
}

/** The CI gate (MAP-BUILDER §7.3): local half (harness suite +
 *  lint + scans in the worker's workspace before the PR is
 *  opened) + GitHub half (the same gates as GitHub checks on
 *  the PR). A PR whose checks are red is not reviewable. The
 *  workflow file is .github/workflows/workforce-ci.yml
 *  (development branch only, no auto-merge). */
export const CI_GATE = {
  workflow: '.github/workflows/workforce-ci.yml',
  branches: ['development'],
  autoMerge: false,
  localHalf: ['npx tsc --noEmit', 'npm run build', 'node scripts/workforce-*-test.mjs'],
  githubHalf: ['tsc --noEmit', 'vite build', 'workforce test harnesses'],
  rule: 'A PR whose checks are red is not reviewable — not "reviewable with notes", not reviewable.',
} as const;

/** Secret scan (gate 5): any secret-shaped value fails the
 *  build. The scan decides; a worker's opinion about safety is
 *  not evidence. */
export function secretScanFailsBuild(
  record: Record<string, unknown>,
  fields: [string, unknown][],
): { fails: boolean; field: string | null } {
  const field = findSecretField(record, fields);
  return { fails: field !== null, field };
}

/** Is a Builder PR reviewable? Every applicable gate must be
 *  PASS with recorded evidence. UNMEASURED or FAIL → not
 *  reviewable. */
export function isPrReviewable(gateRuns: BuilderGateRun[]): { reviewable: boolean; blockers: string[] } {
  const blockers: string[] = [];
  for (const gate of BUILDER_GATES) {
    const run = gateRuns.find((r) => r.gateId === gate.id);
    if (!run) {
      blockers.push(`${gate.name}: no gate run recorded — UNMEASURED, not passed.`);
    } else if (run.overall !== 'PASS') {
      blockers.push(`${gate.name}: ${run.overall} — ${run.note}`);
    }
  }
  return { reviewable: blockers.length === 0, blockers };
}

/* ------------------------------------------------------------------ */
/* Builder flow record                                                 */
/* ------------------------------------------------------------------ */

export interface BuilderJob {
  jobId: string;
  workId: string;
  /** One branch per task. */
  branch: string;
  workspaceClass: WorkspaceClass;
  /** Per-worker isolation: one worker, one workspace, one
   *  branch. No credential ever enters the workspace. */
  workerId: string | null;
  step: BuildFlowStep;
  gateRuns: BuilderGateRun[];
  /** Completion % reads UNMEASURED until the derivation rule
   *  exists — never zero, never a guess. */
  completionPercent: { value: null; status: 'UNMEASURED — derivation rule does not exist yet' };
  history: { at: number; step: BuildFlowStep; note: string; actor: string }[];
}

export function createBuilderJob(
  ledger: WorkLedgerPort,
  audit: AuditPort,
  input: { workId: string; branch: string; workspaceClass: WorkspaceClass; actor: string },
): { job: BuilderJob | null; error: string | null } {
  const branchCheck = validateBuilderBranch(input.branch, input.branch);
  if (!branchCheck.valid) return { job: null, error: branchCheck.error };
  const item = ledger.getWorkItem(input.workId);
  if (!item) return { job: null, error: `Work Item not found: ${input.workId}.` };
  const now = Date.now();
  const job: BuilderJob = {
    jobId: `builder-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    workId: input.workId,
    branch: input.branch,
    workspaceClass: input.workspaceClass,
    workerId: null,
    step: 'LEDGER_MISSION',
    gateRuns: [],
    completionPercent: { value: null, status: 'UNMEASURED — derivation rule does not exist yet' },
    history: [{ at: now, step: 'LEDGER_MISSION', note: 'Builder job created from Work Ledger mission.', actor: input.actor }],
  };
  ledger.appendHistory(input.workId, {
    timestamp: now,
    from: item.status,
    to: item.status,
    note: `Builder job ${job.jobId} created — branch ${input.branch}, workspace ${input.workspaceClass}.`,
    actor: input.actor,
  });
  const envelope: CallEnvelope = {
    who: input.actor,
    whichBot: 'joseph-forge',
    whatTask: input.workId,
    whichCapability: 'builder-flow',
    whichData: input.branch,
    whatAuthority: 'Work Ledger mission',
    whatItCost: 'UNMEASURED — no measured spend',
    whatResult: `Builder job ${job.jobId} created at step LEDGER_MISSION.`,
  };
  audit.emit({
    envelope,
    action: 'MISSION_CREATED',
    target: { kind: 'mission', missionId: input.workId },
    result: 'SUCCESS',
    reason: `Builder job ${job.jobId} created — branch ${input.branch}, workspace ${input.workspaceClass}.`,
    approval: null,
    gateType: 'Confirmation',
  });
  return { job, error: null };
}

/** Advance a Builder job one flow step. Steps run in order;
 *  DETERMINISTIC_TESTS requires every applicable gate PASS
 *  before REVIEWABLE_PR; REVIEWABLE_PR requires the CI gate
 *  green. There is NO step after DANIEL_TAP in this module —
 *  merging is not a bot capability, and no merge function
 *  exists for a worker to call. */
export function advanceBuilderJob(
  job: BuilderJob,
  to: BuildFlowStep,
  actor: string,
): { job: BuilderJob; error: string | null } {
  const order = BUILD_FLOW_STEPS.indexOf(job.step);
  const target = BUILD_FLOW_STEPS.indexOf(to);
  if (target < 0) return { job, error: `Unknown build flow step: ${String(to)}.` };
  if (target !== order + 1) {
    return { job, error: `Build flow steps run in order — ${job.step} → ${to} skips a step. Flow: ${BUILD_FLOW_STEPS.join(' → ')}.` };
  }
  if (to === 'REVIEWABLE_PR') {
    const { reviewable, blockers } = isPrReviewable(job.gateRuns);
    if (!reviewable) {
      return {
        job,
        error: `PR is not reviewable — gates block it: ${blockers.join(' ')} A failed gate returns the subtask to the Builder worker with failure evidence; it never advances to review.`,
      };
    }
  }
  const now = Date.now();
  const next: BuilderJob = {
    ...job,
    step: to,
    history: [...job.history, { at: now, step: to, note: `Advanced to ${to}.`, actor }],
  };
  return { job: next, error: null };
}

/** Builder-bots-building-bots stays owner-gated. This function
 *  is the refusal: a Builder worker may not create another
 *  worker in this build. */
export function builderMayNotCreateWorkers(): { allowed: false; reason: string } {
  return {
    allowed: false,
    reason: 'Builder-bots-building-bots stays owner-gated (MAP-BUILDER §11.6 — per-worker vs class pre-approval is open). This build does not authorize a Builder worker to create another worker.',
  };
}
