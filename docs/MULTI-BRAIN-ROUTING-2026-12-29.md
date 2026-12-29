# MTI6 multi-brain routing — Lane A prep (2026-12-29)

PREP ONLY. No cloned tree edited, nothing pushed, no inference
run. Base inspected read-only: development b7c6b15 in
~/workspace/promote8-20261229 (tree had other-lane dirty files
at inspection — untouched), main f785c45 untouched, PR #1 HOLD,
execution DISABLED. Tree edits held for execution-risk check /
Daniel exact phrase; do not bypass.

## Verified current state (b7c6b15)

- Free Brain Ladder `src/free-brain-ladder.ts`: 16 brains =
  1 LOCAL_READY + 1 RECORDED_LIVE_RECHECK (Groq, live
  2026-12-18, re-verified 2026-12-26) + 3 KEY_STORED
  (Ollama Cloud, Eden AI, Hugging Face) + 2 CONFIGURED_UNTESTED
  (OpenRouter free, Gemini) + 6 NOT_CONNECTED (Cerebras,
  Mistral, GitHub Models, Cloudflare Workers AI, SambaNova,
  self-hosted Ollama) + 1 GATED (OpenAI, $5 paused) +
  2 EXCLUDED (Anthropic keys lapsed 2026-12-18, DeepSeek).
  8 limit rules; `planBrainRoute()` pure, simulation only in
  Bot Operations. Test `scripts/free-brain-ladder-test.mjs` 8 checks.
- STAR chain `netlify/functions/mti6-proxy-star.mjs`:
  OpenRouter -> Anthropic -> Gemini -> honest failure/demo.
  429 = hard stop, NO rotation in request (2026-12-26).
  Gemini bounded 503 retry/backoff + fallback model,
  1024 output tokens each leg. Reply names provider/model.
- Guard `mti6-proxy-guard.mjs`: groq.chat + star.chat =
  inference tier; edenai/ollama/huggingface .models = keyed
  catalog only. Budgets: groq 100/day, eden/ollama/hf 50/day
  (Daniel guardrails, providerCap null = UNKNOWN). Audit
  2026-12-29: guard observe-only, per-instance non-durable,
  402 circuit + durable store + STAR sub-buckets still owed.
- HF/Eden token unproven by design: catalog may answer
  keyless, so catalog 200 never proves key. Lane C prep:
  HF proof = GET whoami-v2 (name/type only, no inference);
  Eden = no free authenticated read found, do NOT spend
  inference to prove, keep KEY_STORED.

## Contradictions to resolve at integration (do not silently edit)

1. Anthropic: EXCLUDED in ladder, yet star.chat still attempts
   it if ANTHROPIC_API_KEY present (org $0/no payment on
   record). Patch: gate Anthropic leg OFF by default
   (env-flag or remove from chain) until Daniel re-rules +
   funds; never create/rotate keys. Until then chain is
   effectively OpenRouter -> Gemini -> local/demo, labelled.
2. Gemini/OpenRouter CONFIGURED_UNTESTED in ladder vs older
   dated live answers (Gemini verified 2026-12-12, OpenRouter
   primary answering). Promotion needs fresh dated recheck
   probe + quota record, then state edit with provenance.
3. Ladder text "429: next brain answers" vs star.chat
   "429: no rotation". Resolved in policy below: hard stop
   whole request, local floor labelled.

## Routing policy (patch-ready: src/bot-brain-router.ts)

Task routing: strengths + rank order per task (quick-chat,
reasoning, code, research, vision, voice, long-context);
local floor always last. STAR default; Tribe bots share the
same router — identity is the bot, brain is a leg, role
labels are assignments only. No bot gets its own key/account.

Per-provider authorization gates, in order, every ANSWER:
EXCLUDED/GATED/NOT_CONNECTED skip -> Daniel per-provider
routing authorization (by id, recorded dated) -> keyProven
(authenticated dated proof; catalog-keyless never counts) ->
CONNECTION_TESTED rung -> quota measured (UNKNOWN = probe
only, one small dated test) -> circuit closed -> under 80%
measured cap -> sensitive only local/dated-ZDR.
PROBE mode relaxes keyProven/tested/quota only; it never
relaxes excluded/gated/not-connected/authorization/sensitive.

Fallback: 429 hard stop whole request; 402 hard stop +
circuit to next UTC day + owner review (free brain that
charges is switched off, not paid); 401/403 stop provider,
surface AUTH_REJECTED; 503/timeout/5xx step to next
pre-authorized FALLBACK within attempt budget (default 3).
Local floor may answer after any stop, labelled LOCAL.

Budget: per-task output caps (256–1024) + daily token
sub-bucket shares summing to 1.0 so research cannot starve
quick-chat; input cap per request; guard perDay/perMinute
remain outer wall. Durable ledger/circuit store is the
integration dependency (guard is per-instance today) —
without it, 80%/circuit state is session-honest only and
must be labelled as such, never claimed durable.

Provenance: every call/probe writes BrainCallProvenance
(bot, task, provider, model, label CLOUD/LOCAL/SIMULATED/
NOT_CONNECTED, status, result, attempts, tokens/latency
null=UNKNOWN never 0, authorization basis, sensitive flag).
No prompt text, key material, or personal data in ledger.
UI chip shows provider/model or LOCAL/SIMULATED — no fake
autonomy, no silent model swap.

## Integration checklist (when check clears, development only)

1. Add src/bot-brain-router.ts + scripts/bot-brain-router-test.mjs
   (repoint import); keep free-brain-ladder as registry home —
   derive BRAIN_REGISTRY from FREE_BRAINS + proof fields, no
   duplicate roster typed twice.
2. Gate Anthropic star.chat leg OFF; add 402 handling beside
   429 in star chain; wire TASK_BUDGETS max_tokens/sub-buckets.
3. Gateway: inference actions only per authorized provider
   (groq.chat exists; ollama/eden/hf inference actions do NOT
   exist — catalog only today), guard tier inference + budget
   before any such action ships.
4. Durable usage/circuit/ledger store (owner-gated; IndexedDB
   stays v3 client-side), Retry-After parsing (seconds + date).
5. Verify: tsc, build (read output text), free-brain 8/8 +
   router 10/10, route smoke, preview 4 viewports, exact head
   + CI, main untouched, save legs per manifest draft.

## Missing / owed (honest)

No provider is STAR-routing-authorized on record today;
Groq is closest (recorded live, quota unmeasured in ladder).
No dated HF catalog probe, HF whoami proof, Ollama models
probe, Eden key proof, OpenRouter :free catalog/ZDR pin,
Gemini quota record. Durable store, 402 circuit in gateway,
and Anthropic leg gating are code owed, not built here.
