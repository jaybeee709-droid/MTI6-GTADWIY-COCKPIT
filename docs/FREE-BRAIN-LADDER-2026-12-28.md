# Free Brain Ladder — bots better on the free route (2026-12-28)

Owner direction (Daniel, Dec 28): build the bots to do what PC Muse
does and more, better than any bot on the net, on the free route,
without going over limits.

## Honest claim

No single free model is claimed better than a frontier model. The
ladder wins as a team: many free brains, each capped and cooled
honestly, plus tools, memory, verification and the local floor — so
the bots keep answering after any one bot would have stopped.

## The ladder (16 brains)

- 1 LOCAL_READY: STAR local brain — the floor, no key, no limit.
- 1 RECORDED_LIVE_RECHECK: Groq (measured LIVE 2026-12-18,
  re-verified 2026-12-26 dated).
- 2 CONFIGURED_UNTESTED: OpenRouter free models, Gemini free tier.
- 2 KEY_STORED: Ollama Cloud, Eden AI (key stored ≠ connected).
- 7 NOT_CONNECTED free candidates to get, email-only-or-skip:
  Cerebras, Mistral, GitHub Models, Cloudflare Workers AI,
  Hugging Face Inference, SambaNova. Self-hosted Ollama is the
  future no-quota leg once Daniel has a host.
- 1 GATED: OpenAI ($5 step paused, specific yes required).
- 2 EXCLUDED: Anthropic Claude (keys lapsed by ruling), DeepSeek
  (revoked everywhere).

Counts: 1 + 1 + 2 + 2 + 7 + 1 + 2 = 16. Provider quotas not yet
measured are UNKNOWN_UNMEASURED — never invented numbers.

## Limit rules (never over)

Free only; switch down at 80% of a measured cap; 429/402 = hard
stop + cooldown, no retry storm; UNKNOWN quota is probe-only,
never spent blind; limit ledger on every routed call; local floor
always answers; sensitive data local/ZDR-only (OpenRouter rule
from 2027-01-10); one home per key (Netlify env NAME, gateway
server-side, bots never touch raw keys).

## Router

`planBrainRoute()` in `src/free-brain-ladder.ts` is pure decision
logic: task strengths order the chain, EXCLUDED/GATED/
NOT_CONNECTED skip, inference requires Daniel routing
authorization per provider (INFERENCE_GATED), 80% switch-down,
cooling brains skip, sensitive data skips OpenRouter, local floor
always ends the chain. Bot Operations shows the ladder plus a
session-only simulation of the router — it calls nothing.

## Build-up order

1. This slice: ladder + rules + router + panel (simulation only).
2. Get the 6 free candidates email-only-or-skip (API rules file),
   keys to Netlify by name, one dated probe each, record quota.
3. Daniel authorizes routing per provider → limit ledger on →
   bots answer through the ladder with fallback.
4. Self-hosted Ollama when a host lands: the no-quota brain.

Execution DISABLED. Runtime OFF/shadow until Daniel ruling.
Main/PR #1/production untouched; development only.
