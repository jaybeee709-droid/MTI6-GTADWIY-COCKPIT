# AssemblyAI seam (2026-12-18, lane 4/12)

Truth: **NOT_CONNECTED** until `MTI6_ASSEMBLYAI_API_KEY` is placed in
Netlify (Deploy Previews, server-side only, via Daniel's secure tap)
AND one genuine dated call succeeds. Presence in `gateway.status`
(`providersConfigured.assemblyai`) is a boolean only, never a value,
and never by itself "live".

Action `assemblyai.transcribe`, pre-recorded speech-to-text only:
submit `{ audioUrl, languageCode? }` (public https URL, short language
allowlist) or fetch status `{ transcriptId }` (no new job). Raw key in
the `authorization` header, no Bearer prefix. Server truncates audio
at 120s (`audio_end_at`); billing basis for truncated files is
UNMEASURED, so the live test uses a ≤10s non-personal sample and
re-checks the balance. Caps: 2 concurrent + 20 new jobs/day per warm
instance (best-effort memory counters, not a hard global cap), guard
budget assemblyai 16/day + 4 owner reserve (observe-only per Daniel's
2026-12-18 ruling; auth not enforced — residual quota-burn risk is
bounded by these caps and the $50-credit/no-card account shape, and
must be re-read before any cap raise).

Refused by allowlist construction, not merely unused: streaming /
real-time, LLM Gateway (bills from the first request; not covered by
the $50 free credit), diarization, summarization, PII/medical/
keyterms add-ons, client `webhook_url`, client model choice.
401 → AUTH_REJECTED (stop, never regenerate blindly). 402/403/429 →
QUOTA hard stop (never auto-pay, never add a card). Upstream error
bodies are never echoed. Polling is bounded per call (function
timeout); unfinished jobs answer PENDING + transcriptId for a
status re-call. Execution stays DISABLED; Groq stays the live AI
path, AssemblyAI is STT only and never relabelled.

Free terms verified official 2026-12-18 (lane8): $50 free credits,
no credit card required, credits do not expire, covers pre-recorded
STT; $0 balance + auto-pay off = API pauses.
https://www.assemblyai.com/docs/billing-and-pricing
