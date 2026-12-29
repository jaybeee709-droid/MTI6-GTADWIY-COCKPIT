/* MTI6 multi-brain routing policy (Lane A prep, 2026-12-29).
 * Lane B applied on development e4800cd (Daniel Proceed
 * 2026-12-29; local patch, not pushed by this lane). Base prep b7c6b15,
 * src/free-brain-ladder.ts (16 brains) + netlify/functions/
 * mti6-proxy-star.mjs chain OpenRouter -> Anthropic -> Gemini.
 *
 * Pure decision logic: NO network, NO key values (env NAMES
 * only), NO inference, NO credits. A plan is not a call.
 * Inference per provider stays INFERENCE_GATED until Daniel
 * authorizes THAT provider by id; KEY_STORED / catalog 200 /
 * CONFIGURED_UNTESTED never imply authorization or connection.
 * Execution DISABLED; bots prepare, Daniel approves/signs.
 * No fake autonomy: every routed answer carries provenance
 * naming the real provider/model or LOCAL/SIMULATED label.
 */

export type BrainTask =
  | 'quick-chat' | 'reasoning' | 'code' | 'research'
  | 'vision' | 'voice' | 'long-context';

export type BrainState =
  | 'LOCAL_READY' | 'RECORDED_LIVE_RECHECK' | 'KEY_STORED'
  | 'CONFIGURED_UNTESTED' | 'NOT_CONNECTED' | 'GATED' | 'EXCLUDED';

/** Promotion ladder; routing needs the last two rungs. */
export type AuthorizationRung =
  | 'KEY_STORED' | 'BACKEND_CONFIGURED' | 'CONNECTION_TESTED'
  | 'PROVIDER_AVAILABLE' | 'STAR_ROUTING_AUTHORIZED';

export interface BrainRecord {
  id: string;
  state: BrainState;
  strengths: readonly BrainTask[];
  rank: number;
  envVar: string | null;
  /** Dated authenticated proof the stored key works. Catalog
   *  legs that answer keyless (Eden/HF) NEVER set this. */
  keyProven: boolean;
  /** Highest rung evidenced dated; UNKNOWN quota stays null. */
  rung: AuthorizationRung | null;
  quotaMeasured: boolean;
  /** True only with dated ZDR/no-train terms on record. */
  zdrProven: boolean;
}

export interface BrainUsage {
  brainId: string;
  usedFraction: number | null; // null = UNKNOWN, never 0
  coolingUntilMs: number | null; // 429/402 circuit open until
  circuitReason: 'RATE_LIMITED_429' | 'BUDGET_402' | null;
  tokensToday: number | null; // null = unmeasured
}

export interface RouteRequest {
  task: BrainTask;
  sensitive: boolean;
  /** Provider ids Daniel authorized for bot routing, by name. */
  routingAuthorized: readonly string[];
  usage: readonly BrainUsage[];
  nowMs: number;
  /** Caller budget for this one answer; caps are Daniel's. */
  budget: { maxInputTokens: number; maxOutputTokens: number; maxAttempts: number };
  /** Probe = one small dated test; the only UNKNOWN-quota use. */
  mode: 'ANSWER' | 'PROBE';
}

export type SkipCode =
  | 'EXCLUDED' | 'GATED_PAID' | 'NOT_CONNECTED'
  | 'INFERENCE_GATED' | 'KEY_UNPROVEN' | 'NOT_TESTED_DATED'
  | 'UNKNOWN_QUOTA_PROBE_ONLY' | 'CIRCUIT_OPEN_429_402'
  | 'AT_80_PERCENT_CAP' | 'SENSITIVE_LOCAL_OR_ZDR_ONLY'
  | 'TASK_MISMATCH';

export interface RouteStep {
  brainId: string;
  decision: 'ANSWER' | 'FALLBACK' | 'SKIP';
  code: SkipCode | 'READY' | 'LOCAL_FLOOR';
  reason: string;
}

/** Providers Daniel has authorized for bot routing, by id.
 *  EMPTY on record 2026-12-29: no provider is routing-authorized.
 *  Groq is closest (RECORDED_LIVE_RECHECK, quota unmeasured) and
 *  stays INFERENCE_GATED until Daniel authorizes it by name and
 *  a dated probe records its quota. Adding an id here is an
 *  owner ruling, never a code convenience. */
export const ROUTING_AUTHORIZED_PROVIDERS: readonly string[] = [];

export const SWITCH_DOWN_AT = 0.8;
/** Daniel's guardrail caps, not provider claims. Output cap
 *  mirrors star.chat 1024 today; sub-buckets split by task so
 *  research can never starve quick-chat (audit 2026-12-29). */
export const TASK_BUDGETS: Record<BrainTask, { maxOutputTokens: number; dailyTokenShare: number }> = {
  'quick-chat': { maxOutputTokens: 512, dailyTokenShare: 0.3 },
  reasoning: { maxOutputTokens: 1024, dailyTokenShare: 0.25 },
  code: { maxOutputTokens: 1024, dailyTokenShare: 0.2 },
  research: { maxOutputTokens: 1024, dailyTokenShare: 0.15 },
  vision: { maxOutputTokens: 512, dailyTokenShare: 0.04 },
  voice: { maxOutputTokens: 256, dailyTokenShare: 0.03 },
  'long-context': { maxOutputTokens: 1024, dailyTokenShare: 0.03 },
};

/** Registry snapshot at b7c6b15. Re-verify against tree at
 *  integration; never edit frozen records from this file.
 *  Anthropic EXCLUDED here (keys lapsed 2026-12-18, $0 org)
 *  even though legacy star.chat still attempts it if a key
 *  is present — integration must gate that leg OFF (below).
 *  Gemini/OpenRouter CONFIGURED_UNTESTED is the ladder record;
 *  older dated live answers exist in memory — promotion needs
 *  a fresh dated recheck, not a silent state edit. */
export const BRAIN_REGISTRY: readonly BrainRecord[] = [
  { id: 'local-brain', state: 'LOCAL_READY', strengths: ['quick-chat', 'reasoning'], rank: 99, envVar: null, keyProven: true, rung: 'PROVIDER_AVAILABLE', quotaMeasured: true, zdrProven: true },
  { id: 'groq', state: 'RECORDED_LIVE_RECHECK', strengths: ['quick-chat', 'reasoning', 'code', 'voice'], rank: 1, envVar: 'MTI6_GROQ_API_KEY', keyProven: true, rung: 'CONNECTION_TESTED', quotaMeasured: false, zdrProven: false },
  { id: 'openrouter-free', state: 'CONFIGURED_UNTESTED', strengths: ['reasoning', 'code', 'research', 'long-context'], rank: 2, envVar: 'MTI6_STAR_API_KEY', keyProven: false, rung: 'BACKEND_CONFIGURED', quotaMeasured: false, zdrProven: false },
  { id: 'gemini', state: 'CONFIGURED_UNTESTED', strengths: ['reasoning', 'vision', 'long-context', 'research'], rank: 3, envVar: 'GEMINI_API_KEY', keyProven: false, rung: 'BACKEND_CONFIGURED', quotaMeasured: false, zdrProven: false },
  { id: 'ollama-cloud', state: 'KEY_STORED', strengths: ['reasoning', 'code'], rank: 4, envVar: 'MTI6_OLLAMA_API_KEY', keyProven: false, rung: 'KEY_STORED', quotaMeasured: false, zdrProven: false },
  { id: 'edenai', state: 'KEY_STORED', strengths: ['reasoning', 'vision', 'voice'], rank: 5, envVar: 'MTI6_EDENAI_API_KEY', keyProven: false, rung: 'KEY_STORED', quotaMeasured: false, zdrProven: false },
  { id: 'cerebras', state: 'NOT_CONNECTED', strengths: ['quick-chat', 'reasoning', 'code'], rank: 6, envVar: 'MTI6_CEREBRAS_API_KEY', keyProven: false, rung: null, quotaMeasured: false, zdrProven: false },
  { id: 'mistral', state: 'NOT_CONNECTED', strengths: ['code', 'reasoning'], rank: 7, envVar: 'MTI6_MISTRAL_API_KEY', keyProven: false, rung: null, quotaMeasured: false, zdrProven: false },
  { id: 'github-models', state: 'NOT_CONNECTED', strengths: ['reasoning', 'code', 'research'], rank: 8, envVar: null, keyProven: false, rung: null, quotaMeasured: false, zdrProven: false },
  { id: 'cloudflare-workers-ai', state: 'NOT_CONNECTED', strengths: ['quick-chat', 'voice', 'vision'], rank: 9, envVar: null, keyProven: false, rung: null, quotaMeasured: false, zdrProven: false },
  { id: 'huggingface', state: 'KEY_STORED', strengths: ['research', 'vision', 'voice'], rank: 10, envVar: 'MTI6_HUGGINGFACE_API_KEY', keyProven: false, rung: 'KEY_STORED', quotaMeasured: false, zdrProven: false },
  { id: 'sambanova', state: 'NOT_CONNECTED', strengths: ['quick-chat', 'reasoning'], rank: 11, envVar: 'MTI6_SAMBANOVA_API_KEY', keyProven: false, rung: null, quotaMeasured: false, zdrProven: false },
  { id: 'self-host-ollama', state: 'NOT_CONNECTED', strengths: ['reasoning', 'code', 'long-context'], rank: 12, envVar: null, keyProven: false, rung: null, quotaMeasured: false, zdrProven: true },
  { id: 'openai', state: 'GATED', strengths: ['reasoning', 'code', 'vision'], rank: 50, envVar: null, keyProven: false, rung: null, quotaMeasured: false, zdrProven: false },
  { id: 'anthropic', state: 'EXCLUDED', strengths: ['reasoning', 'code'], rank: 90, envVar: null, keyProven: false, rung: null, quotaMeasured: false, zdrProven: false },
  { id: 'deepseek', state: 'EXCLUDED', strengths: ['reasoning'], rank: 91, envVar: null, keyProven: false, rung: null, quotaMeasured: false, zdrProven: false },
];

const RUNG_ORDER: AuthorizationRung[] = [
  'KEY_STORED', 'BACKEND_CONFIGURED', 'CONNECTION_TESTED',
  'PROVIDER_AVAILABLE', 'STAR_ROUTING_AUTHORIZED',
];
const rungAtLeast = (b: BrainRecord, r: AuthorizationRung): boolean =>
  b.rung !== null && RUNG_ORDER.indexOf(b.rung) >= RUNG_ORDER.indexOf(r);

/** Ordered chain for one bot answer. Fixes vs planBrainRoute
 *  at b7c6b15: UNKNOWN quota no longer routes blind, KEY_STORED
 *  /untested cannot route on authorization alone, sensitive
 *  data defaults local/ZDR-only for EVERY cloud leg (not just
 *  OpenRouter), 402/429 circuit is timed + reasoned. */
export function planMultiBrainRoute(
  req: RouteRequest,
  registry: readonly BrainRecord[] = BRAIN_REGISTRY,
): RouteStep[] {
  const usageOf = (id: string): BrainUsage =>
    req.usage.find((u) => u.brainId === id) ??
    { brainId: id, usedFraction: null, coolingUntilMs: null, circuitReason: null, tokensToday: null };
  const ordered = [...registry].sort((a, b) => a.rank - b.rank);
  const steps: RouteStep[] = [];
  let chosen = false;
  for (const b of ordered) {
    const u = usageOf(b.id);
    const isLocal = b.id === 'local-brain';
    let skip: { code: SkipCode; reason: string } | null = null;
    if (!isLocal && !b.strengths.includes(req.task))
      skip = { code: 'TASK_MISMATCH', reason: `Not a ${req.task} leg.` };
    else if (b.state === 'EXCLUDED')
      skip = { code: 'EXCLUDED', reason: 'Excluded by ruling — never route, never probe.' };
    else if (b.state === 'GATED')
      skip = { code: 'GATED_PAID', reason: 'Paid step paused — Daniel specific yes per service required.' };
    else if (b.state === 'NOT_CONNECTED')
      skip = { code: 'NOT_CONNECTED', reason: 'Check-first signup + dated probe owed (free-brains queue).' };
    else if (!isLocal && !req.routingAuthorized.includes(b.id))
      skip = { code: 'INFERENCE_GATED', reason: 'No per-provider routing authorization from Daniel.' };
    else if (!isLocal && req.mode === 'ANSWER' && !b.keyProven)
      skip = { code: 'KEY_UNPROVEN', reason: 'Stored/catalog state does not prove the key (Eden/HF catalog may answer keyless).' };
    else if (!isLocal && req.mode === 'ANSWER' && !rungAtLeast(b, 'CONNECTION_TESTED'))
      skip = { code: 'NOT_TESTED_DATED', reason: 'Needs dated CONNECTION_TESTED before answering; probe first.' };
    else if (!isLocal && req.mode === 'ANSWER' && !b.quotaMeasured && u.usedFraction === null)
      skip = { code: 'UNKNOWN_QUOTA_PROBE_ONLY', reason: 'UNKNOWN quota never spent blind — one dated probe, record cap, then route.' };
    else if (u.coolingUntilMs !== null && u.coolingUntilMs > req.nowMs)
      skip = { code: 'CIRCUIT_OPEN_429_402', reason: `Hard stop ${u.circuitReason ?? '429/402'} — circuit open, no retry/rotation this run.` };
    else if (u.usedFraction !== null && u.usedFraction >= SWITCH_DOWN_AT)
      skip = { code: 'AT_80_PERCENT_CAP', reason: 'At/over 80% of measured cap — switch down early.' };
    else if (req.sensitive && !isLocal && !b.zdrProven)
      skip = { code: 'SENSITIVE_LOCAL_OR_ZDR_ONLY', reason: 'Sensitive data: local or dated-ZDR leg only; some data never sent at all.' };
    if (skip) steps.push({ brainId: b.id, decision: 'SKIP', ...skip });
    else if (!chosen) {
      chosen = true;
      steps.push({ brainId: b.id, decision: 'ANSWER', code: isLocal ? 'LOCAL_FLOOR' : 'READY',
        reason: isLocal ? 'Local floor answers, labelled on-device — never as a cloud model.'
          : 'First authorized, key-proven, tested brain under cap answers.' });
    } else steps.push({ brainId: b.id, decision: 'FALLBACK', code: 'READY',
      reason: 'Pre-authorized fallback only on non-429/402 failure, within attempt budget.' });
  }
  return steps;
}

/** Fallback law, reconciling star.chat (429 = no rotation in
 *  request, Lane A 2026-12-26) with the ladder: 429/402 stop
 *  the WHOLE routed request — no provider/model rotation, no
 *  retry storm. Local floor may still answer, labelled. Other
 *  failures (503/timeout/5xx) may step to the next FALLBACK
 *  step while attempts remain. 401/403 = key fault: stop that
 *  provider, surface AUTH_REJECTED, do not burn the chain. */
export function fallbackDecision(
  upstreamStatus: number | null, attemptsUsed: number, maxAttempts: number,
): 'HARD_STOP_429' | 'HARD_STOP_402_BUDGET' | 'STOP_AUTH' | 'STEP_DOWN' | 'STOP_ATTEMPTS_EXHAUSTED' {
  if (upstreamStatus === 429) return 'HARD_STOP_429';
  if (upstreamStatus === 402) return 'HARD_STOP_402_BUDGET';
  if (upstreamStatus === 401 || upstreamStatus === 403) return 'STOP_AUTH';
  if (attemptsUsed >= maxAttempts) return 'STOP_ATTEMPTS_EXHAUSTED';
  return 'STEP_DOWN';
}

/** Circuit durations are Daniel guardrails: 429 cools to the
 *  provider Retry-After if given, else 15 min; 402 (budget/
 *  credits) opens until next UTC day + owner review — a free
 *  brain that starts charging is switched off, not paid. */
export function circuitUntilMs(
  status: 429 | 402, nowMs: number, retryAfterMs: number | null,
): number {
  if (status === 429) return nowMs + (retryAfterMs ?? 15 * 60_000);
  const d = new Date(nowMs);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
}

/** Provenance/ledger record for EVERY routed call or probe.
 *  Tokens/cost UNKNOWN stay null, never 0. No prompt text, no
 *  key material, no personal data in the ledger. */
export interface BrainCallProvenance {
  atIso: string;
  botId: string; // STAR or canonical Tribe id; role is assignment only
  task: BrainTask;
  mode: 'ANSWER' | 'PROBE';
  providerId: string;
  modelId: string | null;
  label: 'CLOUD' | 'LOCAL' | 'SIMULATED' | 'NOT_CONNECTED';
  upstreamStatus: number | null;
  result: 'ANSWERED' | 'RATE_LIMITED' | 'BUDGET_STOP' | 'AUTH_REJECTED' | 'UPSTREAM_ERROR' | 'SKIPPED';
  attempts: number;
  inputTokens: number | null;
  outputTokens: number | null;
  latencyMs: number | null;
  authorization: 'DANIEL_PER_PROVIDER' | 'PROBE_ONLY' | 'LOCAL' | 'NONE';
  sensitive: boolean;
}

export function provenanceProblems(p: BrainCallProvenance): string[] {
  const out: string[] = [];
  if (p.label === 'CLOUD' && !p.modelId) out.push('cloud answer must name model');
  if (p.label === 'CLOUD' && p.authorization !== 'DANIEL_PER_PROVIDER' && p.mode !== 'PROBE')
    out.push('cloud answer without per-provider authorization');
  if (p.result === 'ANSWERED' && p.label === 'NOT_CONNECTED') out.push('not-connected cannot answer');
  if ((p.inputTokens !== null && p.inputTokens < 0) || (p.outputTokens !== null && p.outputTokens < 0))
    out.push('negative tokens');
  return out;
}
