# NVIDIA seam — NOT_CONNECTED (prototype only)

Truth as of development `7a669b3` (2026-12-19): **NOT_CONNECTED**.
No NVIDIA key is placed, no genuine NVIDIA API call has been measured,
and nothing here is LIVE. Groq stays STAR primary. The
`nvidia/nemotron-3.5-lightning:free` model serving STAR via OpenRouter
is an OpenRouter leg, not an NVIDIA account/API connection, and proves
nothing about NVIDIA entitlement.

## Wiring (server-side only, zero client bundle)

- Action `nvidia.chat` in `netlify/functions/mti6-proxy.mjs`, handler
  `handleNvidiaChat` in `netlify/functions/mti6-proxy-mapbox-nvidia.mjs`.
- Key env name (name only): `MTI6_NVIDIA_API_KEY`, read literally in the
  entry file; gateway status exposes a presence boolean only.
- Guard (`mti6-proxy-guard.mjs`, observe-only, denies nothing): tier
  `keyed`, provider `nvidia`, internal budget 50/day, 10/IP/day,
  5/min, `providerCap: null` (UNMEASURED — never present as NVIDIA's).
- CCC row `nvidia`: `NOT_CONNECTED` / `NEEDS_YOUR_TAP`
  ("NVIDIA tap (stop on phone/card)").
- No client caller in `src/`; no STAR routing to this seam.

## Handler bounds

- Model allowlist: `meta/llama-3.1-8b-instruct` only (re-pin against the
  NVIDIA catalog before any live call); DeepSeek and non-allowlisted
  models refused; `model: null` refused, not defaulted.
- Messages 1–20, roles system/user/assistant, keys exactly
  {role, content}, each ≤8,000 chars, total ≤24,000 chars,
  whitespace-only refused. `maxTokens` 1–256 (null refused).
  Extra top-level keys (including `stream`) refused; upstream sent with
  `stream: false`, `temperature: 0`, fixed
  `https://integrate.api.nvidia.com/v1/chat/completions`, timeout signal.
- Absent/whitespace/non-string key → `NOT_CONFIGURED` 503,
  zero upstream calls.
- Errors sanitized, raw upstream body and key never echoed:
  401/403 `AUTH_REJECTED`, 402/429 `QUOTA` (429 hard stop, no retry,
  `retryAfterSec` capped at 86400), 404 `NOT_FOUND`, other/network/
  non-JSON → 502 `UPSTREAM_ERROR`.
- Success normalized (never raw body): state `REPLY`/`NO_DATA`,
  label `PROTOTYPE_NOT_LIVE_VERIFIED`, reply capped 8,000 chars,
  model echoed only if allowlisted, `finishReason` ≤64 chars,
  usage tokens bounded (absurd values → null).

## Tests (fake fetch only, zero network)

- `node scripts/nvidia-seam-test.mjs` — seam + static wiring pins
  (dispatch, env literal, guard mapping, CCC NOT_CONNECTED).
- `node scripts/mapbox-nvidia-seam-test.mjs` — shared-file regression.

## Path to live (parked, Daniel tap only)

Secure-card sign-in tap only; phone/SMS or card prompt = STOP, enter
nothing, report the wording (`BLOCKED_PHONE`/`BLOCKED_CARD`). Only if
already verified: key → Netlify `MTI6_NVIDIA_API_KEY`, Deploy Previews
only, Functions scope → presence boolean → ONE ≤16-token non-DeepSeek
"Reply with OK" via `nvidia.chat` → only then dated
`LIVE_VERIFIED_PROTOTYPE`. Never production without a new ruling.
