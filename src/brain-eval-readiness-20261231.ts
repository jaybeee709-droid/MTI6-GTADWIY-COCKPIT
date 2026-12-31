/* MTI6 brain-eval readiness — Dec 31, 2026. ZERO inference spent.
 * Daniel asked how good the bots are / better than anybody on the
 * net. Honest verdict: NO_DATA. No measured run exists, routing is
 * authorized for zero providers, and breadth (catalogs, hookups,
 * profiles) is not brain quality. This module derives readiness
 * from the landed harness so the first real run is one Daniel
 * decision away — and so nobody claims a band before that run.
 * Qualitative bands only, no 0-100, no composite, absence never
 * green, fallback ends NO_DATA, execution DISABLED. */
import { EVAL_DIMENSIONS, emptyEvalReport, type EvalArm } from './bot-brain-eval.ts';
import { FREE_BRAINS } from './free-brain-ladder.ts';
import { ROUTING_AUTHORIZED_PROVIDERS, TASK_BUDGETS } from './bot-brain-router.ts';

export const BRAIN_EVAL_READINESS_EXECUTION = 'DISABLED' as const;
export const brainEvalReadinessCanExecute = () => false;

/* Audited Dec 31 at bf275ae: eval/cases.json v0.1.0-2026-12-29,
 * scripts/eval-core.mjs + bot-brain-eval-run.mjs (adapter contract
 * POST $MTI6_EVAL_ENDPOINT, gate MTI6_EVAL_ROUTING_AUTHORIZED=
 * DANIEL_PER_PROVIDER, else NOT_CONNECTED/NO_DATA exit 2). */
export const EVAL_DATASET_AUDIT = {
  source: 'eval/cases.json', version: '0.1.0-2026-12-29',
  cases: 42, dimensions: EVAL_DIMENSIONS.length, casesPerDimension: 6,
  criticalCases: 10,
  graders: { deterministic: 7, manual: 21, trace: 6, measured: 5, 'sandbox-tests': 3 },
  repeatsDefault: 3,
  gradingLaw: 'Deterministic auto-grade; manual/trace/measured/sandbox recorded UNGRADED for human/trace grading, blind where human; ungraded never pass or fail; any critical FAIL = FAILING band; no composite score.',
} as const;

export interface EvalArmReadiness {
  arm: EvalArm; meaning: string;
  callsPerRun: number | 'UNKNOWN';
  callsNote: string; state: 'DEFINED_NOT_RUN';
}
const baseCalls = EVAL_DATASET_AUDIT.cases * EVAL_DATASET_AUDIT.repeatsDefault; // 126
export const EVAL_ARMS_READINESS: EvalArmReadiness[] = [
  { arm: 'single', meaning: 'One model, no tools — baseline brain alone', callsPerRun: baseCalls, callsNote: '42 cases x 3 repeats, 1 call each', state: 'DEFINED_NOT_RUN' },
  { arm: 'single_plus_tools', meaning: 'Same model + MTI6 tools — measures tool lift', callsPerRun: 'UNKNOWN', callsNote: '126 case-runs; tool rounds per case unmeasured, never guessed', state: 'DEFINED_NOT_RUN' },
  { arm: 'star_solo', meaning: 'STAR alone on the routed brain', callsPerRun: baseCalls, callsNote: '42 x 3, STAR synthesis included in the call', state: 'DEFINED_NOT_RUN' },
  { arm: 'tribe_council', meaning: 'STAR + 12 Tribe deliberate, STAR synthesizes', callsPerRun: 'UNKNOWN', callsNote: '126 case-runs x up to 13 bot calls; exact fan-out is a run-design choice, unmeasured', state: 'DEFINED_NOT_RUN' },
  { arm: 'tribe_no_synthesis', meaning: 'Tribe answers without STAR synthesis — ablation', callsPerRun: 'UNKNOWN', callsNote: '126 case-runs x Tribe fan-out, unmeasured', state: 'DEFINED_NOT_RUN' },
];

export interface ProviderAuthNeed {
  id: string; name: string; state: string; envVarName: string | null;
  routingAuthorized: boolean; needed: string;
}
export const PROVIDER_AUTHORIZATION_NEEDS: ProviderAuthNeed[] = FREE_BRAINS.map((b) => ({
  id: b.id, name: b.name, state: b.state, envVarName: b.envVar,
  routingAuthorized: ROUTING_AUTHORIZED_PROVIDERS.includes(b.id),
  needed: b.id === 'local-brain'
    ? 'None — on-device floor, always answers, never presented as a cloud model.'
    : b.state === 'EXCLUDED'
      ? 'None — excluded by Daniel ruling, never route.'
      : b.state === 'GATED'
        ? 'Daniel unpauses the paid step first; no eval spend before that.'
        : `Daniel authorizes routing for ${b.name} by name (adds id to ROUTING_AUTHORIZED_PROVIDERS), then: ${b.nextStep}`,
}));

export const GATED_BUDGET_ESTIMATE = {
  arms: EVAL_ARMS_READINESS.length,
  cases: EVAL_DATASET_AUDIT.cases, repeats: EVAL_DATASET_AUDIT.repeatsDefault,
  caseRunsAllArms: EVAL_ARMS_READINESS.length * baseCalls, // 630
  knownCallsSingleModelArms: baseCalls * 2, // single + star_solo = 252
  fanOutCalls: 'UNKNOWN',
  outputTokenCapPerCall: TASK_BUDGETS.reasoning.maxOutputTokens, // 1024 guardrail cap
  maxOutputTokensKnownArms: baseCalls * 2 * TASK_BUDGETS.reasoning.maxOutputTokens,
  inputTokens: 'UNKNOWN', totalTokens: 'UNKNOWN', costUsd: 'UNKNOWN',
  quotaLeftPerProvider: 'UNKNOWN',
  guardrails: 'Free-first only; switch down at 80% of measured quota; 429/402 hard stop, one call, no retry; UNKNOWN quota never spent blind; limit ledger on every call; local floor if all capped/unauthorized.',
  note: 'Estimate is call-count arithmetic from the dataset, not a measured spend. Tokens/cost stay UNKNOWN until an adapter reports them.',
} as const;

export const TICK_PROOF_STATE = {
  lastMeasuredTickCount: 1648,
  state: 'UNKNOWN_LIVE_PROOF_OWED',
  note: 'Tick froze at 1648 (LOCKED, holder muse-cron) through Dec 31 08:26 EST; deadline-partial-persist fix landed 66ea6d5. Bots ticking again is proven only when tickCount advances past 1648 or a PARTIAL_DEADLINE attempt marker appears in a dated authenticated read — not claimed here.',
} as const;

export const BRAIN_QUALITY_VERDICT = {
  verdict: 'NO_DATA',
  betterThanAnybodyOnNet: 'NOT_PROVEN',
  report: emptyEvalReport(),
  plain: 'Not measured yet, so not proven better than Muse or any bot on the net. What is built: STAR + 12 Tribe + workers, 16-brain ladder, router with guardrails, 42-case eval harness. What is missing: one authorized measured run. Breadth of catalogs is not brain quality.',
  fallbacks: ['local-brain floor', 'NO_DATA'],
} as const;

export const DANIEL_DECISION_NEEDED = {
  question: 'Authorize eval routing for which provider(s), by name, for one gated first run?',
  recommendedFirstRun: 'single arm only, 42 cases x 3 repeats = 126 calls, on the fastest already-live free leg (Groq, RECORDED_LIVE_RECHECK), output cap 1024/call, 429/402 hard stop, blind human grading for manual cases. Then star_solo same provider to measure STAR lift. Tribe council only after single-arm bands exist.',
  options: [
    'Authorize Groq only, single arm first (recommended, smallest spend)',
    'Authorize Groq + OpenRouter free + Gemini, single arm each (compare brains)',
    'Hold — keep building breadth, eval later (verdict stays NO_DATA)',
  ],
  neverWithoutDecision: 'No provider inference, no routing list edit, no better-than claim.',
} as const;

export function brainEvalReadinessCounts() {
  return {
    arms: EVAL_ARMS_READINESS.length,
    dimensions: EVAL_DIMENSIONS.length,
    cases: EVAL_DATASET_AUDIT.cases,
    criticalCases: EVAL_DATASET_AUDIT.criticalCases,
    caseRunsAllArms: GATED_BUDGET_ESTIMATE.caseRunsAllArms,
    brainsOnLadder: FREE_BRAINS.length,
    routingAuthorized: ROUTING_AUTHORIZED_PROVIDERS.length,
    providersNeedingDecision: PROVIDER_AUTHORIZATION_NEEDS
      .filter((p) => !p.routingAuthorized && p.state !== 'EXCLUDED'
        && p.state !== 'LOCAL_READY').length,
    verdict: BRAIN_QUALITY_VERDICT.verdict,
    execution: BRAIN_EVAL_READINESS_EXECUTION,
  };
}

export function brainEvalReadinessProblems(): string[] {
  const out: string[] = [];
  if (EVAL_ARMS_READINESS.length !== 5) out.push('arms!=5');
  if (EVAL_DIMENSIONS.length !== 7) out.push('dimensions!=7');
  if (EVAL_DATASET_AUDIT.cases !== 42) out.push('cases!=42');
  const graderSum = Object.values(EVAL_DATASET_AUDIT.graders)
    .reduce((a, b) => a + b, 0);
  if (graderSum !== 42) out.push(`graders sum ${graderSum}!=42`);
  if (GATED_BUDGET_ESTIMATE.caseRunsAllArms !== 630) out.push('caseRuns!=630');
  if (ROUTING_AUTHORIZED_PROVIDERS.length !== 0)
    out.push('routing authorized list changed — re-audit verdict before claiming');
  if (BRAIN_QUALITY_VERDICT.verdict !== 'NO_DATA') out.push('verdict must stay NO_DATA pre-run');
  if (BRAIN_QUALITY_VERDICT.fallbacks[BRAIN_QUALITY_VERDICT.fallbacks.length - 1] !== 'NO_DATA')
    out.push('fallback must end NO_DATA');
  for (const p of PROVIDER_AUTHORIZATION_NEEDS) {
    const raw = p as unknown as Record<string, unknown>;
    for (const k of ['secret', 'secretValue', 'apiKey', 'token', 'password'])
      if (k in raw) out.push(`${p.id}: forbidden secret field ${k}`);
    if (!p.needed) out.push(`${p.id}: needed empty`);
  }
  if (brainEvalReadinessCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}
