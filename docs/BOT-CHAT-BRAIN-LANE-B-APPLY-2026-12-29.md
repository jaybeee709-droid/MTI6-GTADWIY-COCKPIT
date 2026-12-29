# Lane B apply record — Bot Chat + bot brain (2026-12-29)

Daniel: Proceed despite check. Base development `e4800cd`
(e4800cdd1d92d7bc988cbf8cd1bde5a597ef1b83). **Local patch only —
NOT pushed by this lane.** Main / PR #1 untouched. Execution
DISABLED; bots prepare, Daniel approves/signs. No fake autonomy:
replies RECORDED_STATE/NOT_CONNECTED, owner messages PREPARED.

## Landed in patch
- Bot Chat: `src/bot-chat.ts`, `src/worlds/BotChatScreen.tsx`
  mounted in BotOperations after STAR PC Console with measured
  `ops.runningIds.length`; STAR (he/him) default, 12 canonical
  Tribe derived, Angels separate derived group, Workers dynamic
  pool, group thread, voice PLANNED/disabled, localStorage only
  (IndexedDB stays v3).
- Bot brain: `src/bot-brain-router.ts` (pure policy, no network),
  `bot-brain-memory.ts` (scopes/ACL/source law), `bot-brain-tools.ts`
  (gateway binding/budgets/decide), `bot-brain-retrieval.ts`
  (ACL-first, embeddings NOT_CONNECTED), `bot-brain-eval.ts`.
- Workers: coordination protocol doc; runtime stays OFF/record-only.
  Claim/lease/idempotency + MAX_WORKERS/MAX_TASKS reconciliation
  remain P1 owed — not built here, no live workers claimed.
- Eval adapter: `scripts/bot-brain-eval-run.mjs` + `eval-core.mjs`
  + `eval/cases.json` (42 cases). No endpoint/authorization =
  NOT_CONNECTED / NO_DATA, exit 2. Endpoint alone is NOT
  authorization: inference also requires
  `MTI6_EVAL_ROUTING_AUTHORIZED=DANIEL_PER_PROVIDER`.

## Routing gate (owner law)
`ROUTING_AUTHORIZED_PROVIDERS = []` — **no provider is
routing-authorized on record**. Groq is closest
(RECORDED_LIVE_RECHECK, quota unmeasured) and stays
INFERENCE_GATED until Daniel authorizes it by name + dated probe
records quota. Bot Chat chip states this; local floor only.
CONFLICT FLAGGED, not silently changed: legacy `star.chat`
(OpenRouter -> Anthropic -> Gemini) still routes providers with
no per-provider routing authorization on record, and Anthropic is
EXCLUDED in the ladder. Gating that live leg OFF is Daniel's
specific ruling (it changes STAR answering), owed as its own call.

## Conflicts / honest missing
- Angels 7 in tree (Dec 14 ruling recorded; RAGUEL/SARIEL/REMIEL
  source UNKNOWN) vs older memory 4 — screen derives, hard-codes
  neither; Daniel rules. Stale "4 approved Angels" comment in
  BotTalkFullScreen not touched (phase 2).
- gap-audit sweep pin was already stale at e4800cd (646 pinned,
  739 measured); +4 Lane B suites = 743, pin bumped in patch.
  gap-audit still 12/14: screens 28 / mobile 25 vs pinned 25/25 —
  pre-existing at e4800cd, untouched by this lane, owed elsewhere.
- Orb/profile/talk preselect wiring = phase 2. Voice/attach =
  PLANNED. Per-worker named threads need real worker records.
- Memory/tools modules are staged policy, not wired to producers,
  gateway census binding, or cloud sync (owner decisions in docs).

## Verify (this lane, read output text)
bot-chat 13/13 · bot-brain 38/38 · router 11/11 · eval harness
7/7 · eval run NO_DATA exit 2 (also with endpoint set but no
authorization) · tsc --noEmit exit 0 · vite build built ·
route-smoke 92/92 · star-pc 16 · conversational-v3 12/12 ·
free-brain 8/8 · unlimited-workers 8/8 · star-command-workers
15/15 · gap-audit 12/14 (pre-existing screens/mobile, above).
4-viewport preview proof owed after push (not pushed here).
