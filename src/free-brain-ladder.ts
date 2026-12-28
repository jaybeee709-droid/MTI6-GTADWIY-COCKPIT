/* Free Brain Ladder (owner Dec 28 2026).
 *
 * Daniel's direction: build the bots up to do what PC Muse
 * does and more — better than any single bot on the net — on
 * the FREE route, without going over limits. The honest way
 * that works: no single free model beats a frontier model,
 * but MANY free brains + tools + memory + verification +
 * fallback can beat any ONE bot that has only one brain and
 * stops at its first limit. When one brain hits its cap,
 * the ladder steps down to the next brain; the local brain
 * is the floor that never runs out.
 *
 * Truth discipline: this module plans and guards; it makes
 * NO network calls, holds NO key values (env NAMES only),
 * spends NO credits and connects NOTHING. KEY_STORED is not
 * connected. Inference stays INFERENCE_GATED until Daniel
 * authorizes bot routing per provider. Provider quotas we
 * have not measured are UNKNOWN — never invented numbers,
 * and UNKNOWN cost is never spent blind. Our own caps below
 * are Daniel's budget guardrails, not provider claims.
 * DeepSeek EXCLUDED, Claude keys lapsed by ruling, OpenAI
 * $5 step paused. Execution DISABLED everywhere.
 */

export type BrainState =
  | 'LOCAL_READY'           // on device today, no key, no limit
  | 'RECORDED_LIVE_RECHECK' // measured live before, dated
  | 'KEY_STORED'            // key in Netlify; NOT connected
  | 'CONFIGURED_UNTESTED'   // wired; no dated test on record
  | 'NOT_CONNECTED'         // free candidate; not gotten yet
  | 'GATED'                 // needs Daniel ruling / paid step
  | 'EXCLUDED';             // revoked/ruled out; never route

export type BrainTask =
  | 'quick-chat' | 'reasoning' | 'code' | 'research'
  | 'vision' | 'voice' | 'long-context';

export interface FreeBrain {
  id: string;
  name: string;
  /** Model family examples — verify current free list at signup. */
  models: string;
  strengths: readonly BrainTask[];
  state: BrainState;
  /** Netlify env var NAME only, never a value. Null = no key. */
  envVar: string | null;
  /** Free-route class: how Daniel gets it without paying. */
  freeClass: 'ON_DEVICE' | 'FREE_TIER_KEY' | 'FREE_MODELS' | 'SELF_HOST' | 'PAUSED_PAID';
  /** Measured quota on record, or UNKNOWN until measured. */
  quota: 'UNLIMITED_LOCAL' | 'UNKNOWN_UNMEASURED';
  /** Ladder order inside its strength: lower steps first. */
  rank: number;
  note: string;
  /** Next honest step to move this brain one state up. */
  nextStep: string;
}

const B = (
  id: string, name: string, models: string, strengths: BrainTask[],
  state: BrainState, envVar: string | null,
  freeClass: FreeBrain['freeClass'], rank: number,
  note: string, nextStep: string,
): FreeBrain => ({
  id, name, models, strengths, state, envVar, freeClass,
  quota: state === 'LOCAL_READY' ? 'UNLIMITED_LOCAL' : 'UNKNOWN_UNMEASURED',
  rank, note, nextStep,
});

export const FREE_BRAINS: readonly FreeBrain[] = [
  B('local-brain', 'STAR local brain (on device)', 'Deterministic on-device brain + knowledge',
    ['quick-chat', 'reasoning'], 'LOCAL_READY', null, 'ON_DEVICE', 99,
    'The floor: always answers, no key, no limit, no cost. Never presented as a cloud model.',
    'Keep growing local knowledge so the floor gets smarter every build.'),
  B('groq', 'Groq', 'Llama / Qwen / GPT-OSS class open models, very fast',
    ['quick-chat', 'reasoning', 'code', 'voice'], 'RECORDED_LIVE_RECHECK',
    'MTI6_GROQ_API_KEY', 'FREE_TIER_KEY', 1,
    'Measured LIVE via gateway 2026-12-18, re-verified 2026-12-26 dated. Fastest free leg; bot routing still needs Daniel authorization.',
    'Daniel authorizes bot routing, then dated probe + limit ledger on.'),
  B('openrouter-free', 'OpenRouter free models', ':free model variants across many makers',
    ['reasoning', 'code', 'research', 'long-context'], 'CONFIGURED_UNTESTED',
    'MTI6_STAR_API_KEY', 'FREE_MODELS', 2,
    'One key, many free brains — the widest fallback net. Sensitive data: some never sent, rest ZDR-only (from 2027-01-10).',
    'Dated catalog probe of current :free list; pin ZDR-safe routing.'),
  B('gemini', 'Google Gemini free tier', 'Gemini Flash class, long context, vision',
    ['reasoning', 'vision', 'long-context', 'research'], 'CONFIGURED_UNTESTED',
    'GEMINI_API_KEY', 'FREE_TIER_KEY', 3,
    'Fallback leg in star.chat chain. Long-context + vision strength no other free leg matches.',
    'Dated probe; record measured free quota before routing.'),
  B('ollama-cloud', 'Ollama Cloud', 'Open models hosted; same models self-host later',
    ['reasoning', 'code'], 'KEY_STORED', 'MTI6_OLLAMA_API_KEY', 'FREE_TIER_KEY', 4,
    'Key stored Dec 24; catalog leg only, no inference yet. Local Ollama = future self-host lane with no quota at all.',
    'Dated ollama.models probe; inference only after Daniel routing yes.'),
  B('edenai', 'Eden AI', 'Aggregator across many model makers',
    ['reasoning', 'vision', 'voice'], 'KEY_STORED', 'MTI6_EDENAI_API_KEY', 'FREE_TIER_KEY', 5,
    'Key stored Dec 24; catalog may answer keyless so it never proves the key. No inference/credits yet.',
    'Dated keyed probe that proves the key, then routing decision.'),
  B('cerebras', 'Cerebras', 'Llama / Qwen class, wafer-scale speed',
    ['quick-chat', 'reasoning', 'code'], 'NOT_CONNECTED', 'MTI6_CEREBRAS_API_KEY', 'FREE_TIER_KEY', 6,
    'Free-tier candidate not gotten yet. Email-only-or-skip signup under the API rules.',
    'Free signup, key to Netlify by name, dated probe.'),
  B('mistral', 'Mistral La Plateforme', 'Mistral / Codestral class, strong code',
    ['code', 'reasoning'], 'NOT_CONNECTED', 'MTI6_MISTRAL_API_KEY', 'FREE_TIER_KEY', 7,
    'Free experimentation tier candidate. Verify card/phone terms first; skip if either is demanded.',
    'Terms check, then email-only-or-skip signup + dated probe.'),
  B('github-models', 'GitHub Models', 'Many makers, tied to GitHub account',
    ['reasoning', 'code', 'research'], 'NOT_CONNECTED', null, 'FREE_TIER_KEY', 8,
    'Free prototyping candidate on the account Daniel already has. Token handling needs its own ruling.',
    'Daniel ruling on token home, then dated probe.'),
  B('cloudflare-workers-ai', 'Cloudflare Workers AI', 'Open models on the edge Daniel already uses',
    ['quick-chat', 'voice', 'vision'], 'NOT_CONNECTED', null, 'FREE_TIER_KEY', 9,
    'Daily free allocation candidate; pairs with the mti6-control-plane worker. Verify current free terms.',
    'Terms + quota check in existing Cloudflare account; no new account.'),
  B('huggingface', 'Hugging Face Inference', 'Thousands of open models, community endpoints',
    ['research', 'vision', 'voice'], 'KEY_STORED', 'MTI6_HUGGINGFACE_API_KEY', 'FREE_TIER_KEY', 10,
    'Existing Danieljrich169@gmail.com account found 2026-12-28 (no duplicate created); fine-grained Inference token stored in Netlify as MTI6_HUGGINGFACE_API_KEY. Catalog leg huggingface.models wired; KEY_STORED is not connected, no inference/credits yet. Free credits are small; specialist leg, never main brain.',
    'Dated huggingface.models probe in Deploy Preview; inference only after Daniel routing yes.'),
  B('sambanova', 'SambaNova Cloud', 'Llama class, fast free tier candidate',
    ['quick-chat', 'reasoning'], 'NOT_CONNECTED', 'MTI6_SAMBANOVA_API_KEY', 'FREE_TIER_KEY', 11,
    'Free-tier candidate not gotten yet. Skip on card/phone/ID like every API.',
    'Terms check, email-only-or-skip signup, dated probe.'),
  B('self-host-ollama', 'Self-hosted Ollama (future host)', 'Any open model on Daniel hardware/VPS',
    ['reasoning', 'code', 'long-context'], 'NOT_CONNECTED', null, 'SELF_HOST', 12,
    'The endgame free brain: no quota, no key, private. Needs a host decision (laptop/PC/VPS) — paid step needs Daniel yes.',
    'Host decision when devices land; install + local dated test.'),
  B('openai', 'OpenAI', 'GPT class', ['reasoning', 'code', 'vision'],
    'GATED', null, 'PAUSED_PAID', 50,
    'OpenAI free does not exist; $5 prepaid step paused by Daniel. Specific yes required.',
    'Only if Daniel unpauses the $5 step.'),
  B('anthropic', 'Anthropic Claude', 'Claude class', ['reasoning', 'code'],
    'EXCLUDED', null, 'PAUSED_PAID', 90,
    'All three keys lapsed 2026-12-18 by Daniel ruling; do not create/delete/rotate/replace.',
    'None — ruled out.'),
  B('deepseek', 'DeepSeek', '—', ['reasoning'], 'EXCLUDED', null, 'FREE_TIER_KEY', 91,
    'Revoked and excluded from every tier, list and role.',
    'None — excluded.'),
];

/* ---------------- limit guardrails (Daniel's caps) ---------------- */

export interface LimitRule {
  id: string;
  title: string;
  rule: string;
}

export const LIMIT_RULES: readonly LimitRule[] = [
  { id: 'free-only', title: 'Free only',
    rule: 'A brain that starts charging is switched off, not paid. Paid steps need Daniel specific yes per named service.' },
  { id: 'switch-at-80', title: 'Switch down at 80%',
    rule: 'At 80% of a measured daily cap the ladder steps to the next brain early, so Daniel never hits a wall mid-answer.' },
  { id: '429-hard-stop', title: '429 = hard stop',
    rule: 'A rate-limit answer cools that brain down for the run. No retry storm; the next brain answers instead.' },
  { id: 'unknown-never-blind', title: 'UNKNOWN quota never spent blind',
    rule: 'Until a quota is measured dated, the brain is probe-only: one small dated test, then the ledger records the real cap.' },
  { id: 'ledger-every-call', title: 'Limit ledger on every call',
    rule: 'Every routed call writes provider, model, tokens, time and result state. Usage Daniel can audit beats usage he has to trust.' },
  { id: 'local-floor', title: 'Local floor always answers',
    rule: 'If every cloud brain is capped, cooling or unauthorized, the on-device brain answers. The bots never go silent.' },
  { id: 'sensitive-routing', title: 'Sensitive data routing',
    rule: 'Private data stays local or ZDR-only legs. OpenRouter: some data never sent, the rest ZDR-only from 2027-01-10.' },
  { id: 'one-key-home', title: 'One home per key',
    rule: 'Keys live in Netlify by env NAME, gateway uses them server-side, bots never touch raw keys, never chat/GitHub/code.' },
];

/* ---------------- router decision (pure, no network) ---------------- */

export interface BrainUsage {
  brainId: string;
  /** Fraction of measured daily cap used, 0..1. Null = UNKNOWN. */
  usedFraction: number | null;
  /** True while cooling down after a 429/402 hard stop. */
  coolingDown: boolean;
}

export interface RouteRequest {
  task: BrainTask;
  sensitive: boolean;
  /** Providers Daniel has authorized for bot routing, by id. */
  routingAuthorized: readonly string[];
  usage: readonly BrainUsage[];
}

export interface RouteStep {
  brainId: string;
  decision: 'ANSWER' | 'FALLBACK' | 'SKIP';
  reason: string;
}

export const SWITCH_DOWN_AT = 0.8;

/** Decide the ordered brain chain for one bot answer.
 *  Never routes EXCLUDED/GATED, never routes inference
 *  without Daniel routing authorization, steps down at 80%,
 *  hard-stops cooling brains, keeps sensitive data off
 *  non-ZDR legs, and always ends at the local floor. */
export function planBrainRoute(req: RouteRequest): RouteStep[] {
  const usageOf = (id: string): BrainUsage =>
    req.usage.find((u) => u.brainId === id) ??
    { brainId: id, usedFraction: null, coolingDown: false };
  const ordered = [...FREE_BRAINS]
    .filter((b) => b.strengths.includes(req.task) || b.id === 'local-brain')
    .sort((a, b) => a.rank - b.rank);
  const steps: RouteStep[] = [];
  let answerChosen = false;
  for (const brain of ordered) {
    const usage = usageOf(brain.id);
    let skip: string | null = null;
    if (brain.state === 'EXCLUDED') skip = 'Excluded by ruling — never route.';
    else if (brain.state === 'GATED') skip = 'Paid/gated step — needs Daniel specific yes.';
    else if (brain.state === 'NOT_CONNECTED') skip = 'Free candidate not gotten yet — signup + dated probe owed.';
    else if (brain.id !== 'local-brain' && !req.routingAuthorized.includes(brain.id))
      skip = 'INFERENCE_GATED — key/catalog state is not routing authorization.';
    else if (usage.coolingDown) skip = 'Cooling down after 429/402 hard stop — no retry this run.';
    else if (usage.usedFraction !== null && usage.usedFraction >= SWITCH_DOWN_AT)
      skip = 'At/over 80% of measured cap — switch down early, never hit the wall.';
    else if (req.sensitive && brain.id === 'openrouter-free')
      skip = 'Sensitive data: OpenRouter leg is ZDR-only / never-sent class.';
    if (skip) {
      steps.push({ brainId: brain.id, decision: 'SKIP', reason: skip });
    } else if (!answerChosen) {
      answerChosen = true;
      steps.push({
        brainId: brain.id, decision: 'ANSWER',
        reason: brain.id === 'local-brain'
          ? 'Local floor answers — no key, no limit, always on.'
          : 'First authorized brain under its cap answers.',
      });
    } else {
      steps.push({
        brainId: brain.id, decision: 'FALLBACK',
        reason: 'Ready if the answering brain caps, cools or errors.',
      });
    }
  }
  return steps;
}

/* ---------------- why many brains win (honest claim) ---------------- */

export const LADDER_TRUTH = {
  claim:
    'No single free model is claimed better than a frontier model. The ladder wins as a TEAM: many free brains, each capped and cooled honestly, plus tools, memory, verification and the local floor — so the bots keep answering after any one bot would have stopped.',
  inference: 'INFERENCE_GATED until Daniel authorizes routing per provider',
  execution: 'DISABLED',
  runtime: 'OFF / shadow until Daniel ruling',
} as const;

export interface FreeBrainCounts {
  total: number;
  localReady: number;
  recordedLive: number;
  keyStored: number;
  configuredUntested: number;
  notConnected: number;
  gated: number;
  excluded: number;
  limitRules: number;
}

export function freeBrainCounts(): FreeBrainCounts {
  const by = (s: BrainState) => FREE_BRAINS.filter((b) => b.state === s).length;
  return {
    total: FREE_BRAINS.length,
    localReady: by('LOCAL_READY'),
    recordedLive: by('RECORDED_LIVE_RECHECK'),
    keyStored: by('KEY_STORED'),
    configuredUntested: by('CONFIGURED_UNTESTED'),
    notConnected: by('NOT_CONNECTED'),
    gated: by('GATED'),
    excluded: by('EXCLUDED'),
    limitRules: LIMIT_RULES.length,
  };
}
