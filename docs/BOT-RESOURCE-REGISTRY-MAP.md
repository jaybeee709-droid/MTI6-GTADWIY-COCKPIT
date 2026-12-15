# MTI6 Bot Resource Registry Map

**Status:** INVENTORY ONLY — research and documentation. No account was created, no key was collected, no signup was completed, no code was changed, no Netlify change was made, and no push was done for this map.

**Date:** 2026-11-18 (research done the night of 2026-11-17 → 2026-11-18 EST)
**Owner direction:** "Many dynamic workers" (spawn/retire per workload) served by a Capability Router + Resource/Quota Engine. Bots see **capabilities, not vendor names**. Free-first: inventory the free sources first, classify each, and only then collect credentials. Do **not** sign up for everything at once.

## How this map was built

- Three research agents checked provider pricing/docs pages via web search and direct page reads on 2026-11-18, plus direct page opens by the map author (Tavily pricing, Qdrant pricing, Groq rate limits — all opened and read 2026-11-18).
- **Status column meaning:** `OFFICIAL` = the provider's own pricing/docs page was read during this research (opened, or its text returned by search). `UNVERIFIED` = only secondary sources (review/comparison sites quoting the official page) — settle by opening the provider's own page before building on it. `UNPUBLISHED` = the provider does not publish that term at all.
- **No quotas were invented.** Where sources conflict, the map says so. Where a free tier's terms are unpublished, the map says so.
- Free tiers change constantly. Every figure here is a snapshot dated 2026-11-18. Re-check the provider's pricing page at signup time.

## Classification key

"Free" has eight meanings in this map — the old four-class scheme (`FREE_RECURRING`, `FREE_LIMITED`, `FREE_CREDIT`, `LOCAL`, `PAID`) is replaced by this refined scheme. Where a section's entries were reclassified, the old class is shown in the row (e.g. "was FREE_RECURRING → now FREE_MONTHLY_CREDIT").

| Class | Meaning |
|---|---|
| `FREE_KEYLESS` | No key, no signup, no account. Public access (rate-limited). Data is usually public/open — but the terms can still change |
| `FREE_RECURRING` | A standing recurring free tier (monthly/daily allowance that renews). Free key/account required. Not a one-off trial |
| `FREE_MONTHLY_CREDIT` | A recurring allowance measured in credits/units that resets on a period (monthly/rolling 30 days). May or may not be topped up by purchase |
| `FREE_TRIAL` | One-time trial credit or a time-boxed trial (e.g. 14 days, 30 days). Does NOT renew. Do not build a permanent leg on it |
| `SELF_HOSTED_FREE` | Open-source / self-hostable at no licence cost. Running it costs your own compute; a vendor-hosted version may be paid |
| `PAID_OPTIONAL` | Free tier exists but a paid plan is the realistic route for the features MTI6 needs; listed so the price is visible |
| `PAID_REQUIRED` | No usable free tier at all. Listed so the cost is visible and the gap is honest |
| `UNKNOWN_REQUIRES_VERIFICATION` | Could not be verified from the provider's own official page in this round. Do not build on it until the pricing/docs page is read |

**LIVING REGISTRY (applies to the whole map, not just §7).** Every figure is a snapshot dated **2026-11-18**. Free tiers die, shrink, retire, or go paid without notice (in 2026 alone: Dune view-only Sep, Moralis no free plan Sep, CryptoCompare free retired May, Odos shut down Jul, Pyth Hermes keyed + paid Aug 26, DefiLlama free yields retired Nov 13). **Re-check the provider's own pricing/docs page at signup time, and re-verify the class before building on it. No provider is permanently "free".**

## Summary — counts vs target

| # | Category | Target | Found | Verdict |
|---|---|---|---|---|
| 1 | LLM / provider pool | 12 | 18 named (12 in §1 + 6 new in §1A) | ⚠ Met in names only — only 4 are solid recurring-free (see §1); Tier 1 "first to connect" is aspirational — OpenAI + Anthropic need paid credits first (see §1A) |
| 2 | Web search + research | 4–5 | 5 | ✅ |
| 3 | Embeddings + memory | 3 + stores | 3 cloud + 1 local + 5 stores | ✅ |
| 4 | Vision | 3 routes | 3 + 1 bonus (Cloudflare) | ✅ |
| 5 | Speech-to-text | 3 routes | 3 + 2 spares | ✅ |
| 6 | Text-to-speech / voices | 3–4 | 4 + stopgap | ✅ |
| 7 | Crypto intelligence | 15–25 (18 families, no count target) | 55 rows / 53 providers (4 provisioned + 51) | ✅ 12 families with 2+ sources; 6 thin (1, 5, 10, 15, 16, 18) |
| 8 | World intelligence | 8–12 | 13 new + 3 provisioned | ✅ (exceeds) |
| 9 | Sports APIs | 4–6 | 6 | ✅ |
| 10 | Financial / economic data | 5–8 | 8 (+2 noted) | ✅ |
| 11 | News / event intelligence | 3–5 | 6 + 2 noted | ✅ |
| 12 | Security / intelligence APIs | — | 13 | ✅ (all deterministic, none LLM-opinion) |
| 13 | Bot tool APIs | — | 15 | ✅ |
| 14 | Identity, secrets, permissions | architecture | described (§14) | — |
| 15 | Resource / Quota Engine | architecture | described (§15) | — |

## Already provisioned — the 7 Netlify keys

These keys already exist in Netlify (secret, Builds/Functions/Runtime, 4 values in 4 deploy contexts, local dev empty). No key value is recorded anywhere in this map. Classification is about the **account/plan behind the key**, not the key itself.

| Netlify variable | Service | Classification | Terms (as verified during the walkthrough) |
|---|---|---|---|
| `TRANSITLAND_API_KEY` | Transitland (Interline) | `FREE_RECURRING` | Explorer free: REST 5,000/mo + Routing 1,000/mo, separate quotas; no payment; Routing DISABLED in MTI6 v1 by owner ruling |
| `COINGECKO_API_KEY` | CoinGecko | `FREE_RECURRING` | Demo plan: 10,000 credits/mo, 100 calls/min, replenishes Dec 1, 2026 |
| `ALCHEMY_API_KEY` | Alchemy | `FREE_RECURRING` | Free plan ($0/mo; dashboard shows 300M Compute Units — Alchemy's own pricing FAQ says 30M CU/mo free; conflict flagged, dashboard authoritative; proposed internal budget 20M CU/mo) |
| `ETHERSCAN_API_KEY` | Etherscan | `FREE_RECURRING` | Free plan: up to 100,000 calls/day, 5 calls/sec (live dashboard; map sources said 3/sec — dashboard authoritative) |
| `GEMINI_API_KEY` | Google Gemini (AI Studio) | `FREE_RECURRING` | Free tier; Live API free of charge; per-project limits read live: Flash models 5 RPM / 250K TPM / 20 RPD; Flash Lite 15 RPM / 500 RPD; 3.8 Live unlimited RPM/RPD, 65K TPM |
| `ANTHROPIC_API_KEY` | Claude / Anthropic | `PAID` (gated) | Key exists ("MTI6", created Nov 18, 2026, **expires Dec 18, 2026**); balance **$0.00**, no test credit granted — key will NOT work until credits are added (separate paid step, not authorized). Account also holds 2 other keys (older "MTI6" + "STAR fallback") |
| `OPENROUTER_API_KEY` | OpenRouter | `FREE_RECURRING` | `:free` models at $0; free tier ~20 RPM / 50 RPD, 1,000 RPD after ≥$10 credits bought; roster changes often (several free models flagged as going away Nov–Dec 2026) |

OpenAI is **not** provisioned: the $5 prepaid step is PAUSED per Daniel's free-route direction (2026-11-18). OpenAI free is not available anywhere per Daniel, not even via GitHub keyless APIs — do not chase OpenAI-free.

---

## 1. LLM / provider pool — target 12

**Router tracking fields (Daniel's requirement — the router must track all of these per provider):** requests/min · requests/day · tokens/min · tokens/day · monthly/free credits · supported capabilities · current availability · cooldown/reset · estimated/actual cost · privacy/data terms · fallback priority.

**Free offerings are NOT equivalent.** Some are recurring free tiers, some are one-time credits, some are tiny caps, and quotas/model availability change without notice. The registry must record the *kind* of free, not just "free".

| # | Provider | Class | Free-tier terms (quota / limits / card / expiry) | Capabilities / notes | Source | Status |
|---|---|---|---|---|---|---|
| 1 | **Gemini** (Google AI Studio) — provisioned | `FREE_RECURRING` | Free tier, no card; Live API free; Flash 5 RPM / 250K TPM / 20 RPD; Flash Lite 15 RPM / 500 RPD; 3.8 Live unlimited RPM/RPD, 65K TPM (per-project limits, read live 2026-11-17) | Text, vision, audio, Live API; best free primary | ai.google.dev/gemini-api/docs/pricing | OFFICIAL |
| 2 | **Claude / Anthropic** — provisioned | `PAID` (gated) | Key exists, $0.00 balance, no test credit; expires Dec 18, 2026; unusable until credits added | Text, vision, tools; fallback only once funded | platform.claude.com | OFFICIAL |
| 3 | **OpenRouter** — provisioned | `FREE_RECURRING` | `:free` models $0; ~20 RPM / 50 RPD, 1,000 RPD after ≥$10 credits; roster changes often | Hub serving many providers' models through one key; free models are open models, not OpenAI's | openrouter.ai | OFFICIAL |
| 4 | **Groq** | `FREE_RECURRING` | Free plan $0, no card (payment only to upgrade). Per-model, org-level: gpt-oss-120b / gpt-oss-20b / qwen3.8-27b (preview): **30 RPM, 1,000 RPD, 8,000 TPM, 200,000 TPD**. No published expiry. | Text (OpenAI-compatible), tools/function calling, Whisper STT, Orpheus TTS. No vision model on free plan table. Privacy: agreement §4.2 quoted in secondary sources as no-training without explicit permission — UNVERIFIED, not opened directly | console.groq.com/docs/rate-limits | OFFICIAL (opened) — see caveat below |
| 5 | **Cloudflare Workers AI** | `FREE_RECURRING` | **10,000 Neurons/day free** on both Workers Free and Paid; resets 00:00 UTC; overage on Free fails, on Paid $0.011/1,000 Neurons. No card stated for Free. Some frontier models require Paid / AI Gateway credits (secondary, UNVERIFIED) | Text, vision, embeddings, image, Whisper STT. Open models only (Llama, Qwen, Gemma, DeepSeek, gpt-oss, Mistral, GLM, Kimi) | developers.cloudflare.com/workers-ai/platform/pricing/ | OFFICIAL |
| 6 | **Mistral AI** (La Plateforme / Studio) | `PAID` (API) | API is pay-per-token (e.g. Mistral Large $0.50 in / $1.50 out per 1M). Free plan on the official page is **Vibe** (chat assistant) — no API quota. Secondary sources repeatedly quote "$10/mo in API credits" on Free — **do not count as a free LLM API until confirmed in the Mistral console** | Text, vision (Pixtral), OCR, embeddings, speech (Voxtral), agents, tools. Privacy: secondary sources say free mode may use input/output to train, opt-out toggle — UNVERIFIED | mistral.ai/pricing | OFFICIAL for Vibe-free + pay-per-token; UNVERIFIED for any $10/mo API credit |
| 7 | **Cohere** | `FREE_LIMITED` | Trial API key: secondary sources quoting cohere.com/pricing say **free, 1,000 API calls/month, 20 RPM per Chat model, 2,000 Embed inputs/min, 10 Rerank/min; not for production/commercial use; no card**. Official pricing page opened 2026-11-18 rendered only enterprise marketing — no trial-key numbers visible | Text (Command family), Embed, Rerank, Transcribe, Parse, vision (Command A Vision — availability/pricing UNPUBLISHED) | cohere.com/pricing | UNVERIFIED — re-check cohere.com/pricing or docs.cohere.com rate limits |
| 8 | **SambaNova Cloud** | `FREE_LIMITED` | Official rate-limits docs quoted in secondary sources: **Free tier, no payment method: 20 RPM, 20 RPD, 200,000 TPD per model** (gpt-oss-120b, Llama-3.3-70B, Gemma, DeepSeek — list changes). **Conflict:** one secondary tester got `402 PAYMENT_METHOD_REQUIRED` on a free account on 2026-08-31; another says the $5 grant was removed Aug 2026 and a card is now required. **Do not rely on card-free access until tested** | Text, OpenAI-compatible (api.sambanova.ai/v1), tools | cloud.sambanova.ai/pricing | UNVERIFIED — conflicting reports |
| 9 | **Pollinations.ai** | `FREE_LIMITED` | Keyless "Classic" API: text (GPT-OSS 20B only) + one image model, no sign-up/key, rate-limited per IP — ~1 text request at a time, ≥30s apart; 402 past limit. Keyed API: Quest Pollen only — one-off rewards, ~3 Pollen total for setup quests (1 Pollen ≈ $1); no recurring grant | Text, image, audio, video, embeddings; OpenAI-compatible. Keyless tier quality/availability is "borrowed time" per secondary reports | pollinations.ai ; gen.pollinations.ai | UNVERIFIED |
| 10 | **Cerebras Inference** | `FREE_CREDIT` | **$5 one-time trial credit, only after adding a verified payment method; expires 30 days after grant; no permanently free tier.** Trial limits quoted: 5 RPM, 1M tokens/day on gpt-oss-120b / qwen-3.8-27b; paid Developer from $10 | Text only, OpenAI-compatible, very fast. Only 2 public self-serve models. Developer "not intended for production" per Cerebras' own pricing page | inference-docs.cerebras.ai/support/rate-limits ; cerebras.ai/pricing | UNVERIFIED |
| 11 | **Fireworks AI** | `FREE_CREDIT` | **$1 one-time starter credit** (secondary sources quoting fireworks.ai/pricing and billing FAQ). **No payment method / no credits = 10 RPM account-wide; account suspended when the $1 runs out until a payment method is added.** Expiry of the $1: UNPUBLISHED | Text, vision, embeddings, fine-tuning | fireworks.ai/pricing | UNVERIFIED |
| 12 | **Together AI** | `PAID` | **No free tier / no free trial.** Secondary sources quoting docs.together.ai: **first credit purchase minimum $15 (later top-ups $5); fully prepaid; access suspended at $0 balance; credits do not currently expire.** Earlier $5/$25 signup-credit offers have ended | Text, vision, image, audio, transcribe, embeddings, rerank, moderation. Open models only | docs.together.ai/docs/billing-credits ; together.ai/pricing | UNVERIFIED |

**Groq caveat (map author's own check):** I opened console.groq.com/docs/rate-limits on 2026-11-18 and the per-model table reproduced exactly (gpt-oss-120b 30/1K/8K/200K; Whisper 20/2K/7.2K ASH/28.8K ASD; Orpheus 10/100/1.2K/3.6K). But the fetched page text describes the table as Developer base limits, while multiple Oct-2026 secondary reads identify the same values as the Free Plan tab. **Settle on the console Limits page at signup** — it is authoritative per Groq.

**Honest count:** of the 12, only **Gemini, OpenRouter, Groq, Cloudflare are solid FREE_RECURRING**. Claude and Together and Mistral-API are effectively PAID-gated. The rest are tiny caps or one-off credits. The "12" is a registry of *connections*, not 12 standing free tiers. The router must treat them accordingly (see §15).

**Checked and excluded — do not count as free:**
| Service | Class | Terms | Source |
|---|---|---|---|
| DeepSeek (official API) | **`REVOKED` — do not map or use** | No free tier / no published signup credit; PAYG prepaid. Weights are MIT-licensed (free to self-host; hardware is the cost). **REVOKED per the record — excluded from Tier 2 (§1A), from the Dream Stack Budget/Fallback role (§1A, role now OPEN), and from the Provider Router v1 supported list (§1A). Do not present DeepSeek as an available provider.** | api.deepseek.com |
| Chutes | `PAID` | "We do not offer a free tier at this time" (pricing FAQ, quoted). Free Early Access ended 2026-03-15 | chutes.ai/pricing |
| Replicate | `FREE_LIMITED` | "You can run select models for free, but after a bit you'll be asked to set up billing." No published amount/number of free runs | replicate.com/pricing |
| Nebius Token Factory | `FREE_CREDIT` | **$25 Token Factory credits on registration+verification, expire 90 days** (official Builder Program terms). General PAYG: $25 minimum first payment, no standing free tier | nebius.com/builders-terms-and-conditions |
| Hugging Face Inference Providers | `PAID`-leaning | Official pricing page lists no inference-credit line (only ZeroGPU/CPU Basic FREE); secondary sources conflict ($0.10/mo vs none). Treat as PAID until the Inference Providers pricing page is read directly | huggingface.co |

**Privacy / data-training terms (all UNVERIFIED unless noted — none of the training-terms pages were opened directly):** Gemini free tier — Google's terms quoted as using unpaid-service content to improve products; do not submit confidential info. Groq — agreement §4.2 quoted as no-training without explicit permission, ZDR for all. Mistral — free mode may train, opt-out toggle. OpenRouter `:free` — the underlying provider's data policy applies; whether free-model providers log prompts is UNPUBLISHED. **Settler:** open each provider's own terms/privacy/DPA page and quote it; do not carry secondary summaries as fact.

---

## 1A. Tiered AI provider list — Daniel's tiers (added 2026-12-07)

**Provenance:** Daniel, 2026-12-07 22:47 EST — "Add these to our list." The tiered list arrived as a pasted proposal with web citations (comparison/review sites). **The citations are not proof.** No tier, role, limit, price, or free-tier claim in this section is verified — each provider's limits/pricing/free-tier status must be verified against that provider's own official docs page before any build or signup. This section is an inventory addition, not a connection: no account was created, no key was collected, no signup was completed, no code was changed.

**What this section does:** it organises the LLM/provider pool into Daniel's four tiers and records his proposed Dream Stack role assignments and the Provider Router v1 build proposal. It does **not** duplicate §1 entries — providers already in §1 are referenced by row number with their tier noted; only providers **not** in §1 get a new row here, marked `UNVERIFIED` with class `UNKNOWN_REQUIRES_VERIFICATION`. No limits, pricing, or free-tier status is invented for any new row.

**Pool count after this addition:** 18 named LLM providers (12 in §1 + 6 new here: OpenAI, xAI Grok, Meta, Azure OpenAI, AWS Bedrock, Google Vertex AI). The honest count of solid recurring-free does **not** change — still **Gemini, OpenRouter, Groq, Cloudflare** (see §1).

### Tier 1 — Core Frontier Models (first providers to connect)

| Provider | In §1? | Class | Tier note | Status |
|---|---|---|---|---|
| **OpenAI** | **NEW** — not in §1 | `UNKNOWN_REQUIRES_VERIFICATION` | First provider to connect (Tier 1). **Not provisioned.** The $5 prepaid step is PAUSED per Daniel's free-route direction (2026-11-18); OpenAI free is NOT available anywhere — do not chase OpenAI-free. Connecting OpenAI requires paid credits first, which needs Daniel's authorization for the paid step. No limits/pricing invented here — verify on platform.openai.com before any step. | UNVERIFIED — verify on OpenAI's own pricing/docs page before any build or signup |
| **Anthropic (Claude)** | §1 #2 — already in map | `PAID` (gated) | Tier 1. Key exists ("MTI6", expires Dec 18, 2026) but balance is $0.00 with no test credit — unusable until credits are added (separate paid step, not authorized). See §1 #2 and the provisioned table. | OFFICIAL (§1) |
| **Google Gemini** | §1 #1 — already in map | `FREE_RECURRING` | Tier 1. Provisioned (GEMINI_API_KEY). Free tier; Live API free. See §1 #1. | OFFICIAL (§1) |
| **xAI (Grok)** | **NEW** — not in §1 | `UNKNOWN_REQUIRES_VERIFICATION` | Tier 1 (Alternative Reasoning in the Dream Stack, below). No limits/pricing/free-tier terms invented here — verify on xAI's own docs/pricing page before any build or signup. | UNVERIFIED — verify on xAI's own pricing/docs page before any build or signup |

**Tier 1 is aspirational, not connected.** "First providers to connect" does not mean connected: OpenAI and Anthropic both require paid credits to actually connect, and that paid step is not authorized. Only Gemini (and, via Tier 4, OpenRouter/Groq) is usable without a paid step today.

### Tier 2 — Strategic Additions (redundancy, lower cost, special strengths)

| Provider | In §1? | Class | Tier note | Status |
|---|---|---|---|---|
| **Mistral AI** | §1 #6 — already in map | `PAID` (API) | Tier 2. API is pay-per-token; the official free plan is Vibe (chat assistant), not an API quota. The "$10/mo API credit" figure is UNVERIFIED — do not count it as a free LLM API until confirmed in the Mistral console. See §1 #6. | OFFICIAL for Vibe-free + pay-per-token; UNVERIFIED for any $10/mo API credit |
| **DeepSeek** | **EXCLUDED — REVOKED** | **`REVOKED` — do not map or use** | **Excluded from Tier 2.** See the DeepSeek exclusion box below. Do not present DeepSeek as an available provider. | REVOKED |
| **Cohere** | §1 #7 — already in map | `FREE_LIMITED` | Tier 2. Trial API key: secondary sources quote 1,000 calls/month, 20 RPM, non-commercial — official pricing page did not render the numbers. See §1 #7. | UNVERIFIED |
| **Meta** | **NEW** — not in §1 | `UNKNOWN_REQUIRES_VERIFICATION` | Tier 2 — "where API access is available" is Daniel's qualifier. Meta's Llama API access terms, limits, and pricing are NOT verified in this round — do not invent them. Verify on Meta's own developer docs before any build or signup. | UNVERIFIED — verify on Meta's own developer docs before any build or signup |

### Tier 3 — Infrastructure Providers (AI infrastructure layers, not direct model companies)

These platforms provide access to multiple models and enterprise controls. None is in §1. All are new rows, all `UNVERIFIED`.

| Provider | In §1? | Class | Tier note | Status |
|---|---|---|---|---|
| **Azure OpenAI** | **NEW** — not in §1 | `UNKNOWN_REQUIRES_VERIFICATION` | Tier 3. Microsoft's managed OpenAI service. Terms, limits, and pricing NOT verified in this round — verify on Azure's own pricing/docs page before any build or signup. | UNVERIFIED |
| **AWS Bedrock** | **NEW** — not in §1 | `UNKNOWN_REQUIRES_VERIFICATION` | Tier 3. Amazon's managed multi-model service. Terms, limits, and pricing NOT verified in this round — verify on AWS's own pricing/docs page before any build or signup. | UNVERIFIED |
| **Google Vertex AI** | **NEW** — not in §1 | `UNKNOWN_REQUIRES_VERIFICATION` | Tier 3. Google Cloud's managed AI platform (incl. Gemini models). Terms, limits, and pricing NOT verified in this round — verify on Google Cloud's own pricing/docs page before any build or signup. | UNVERIFIED |

### Tier 4 — Aggregators (one API key, many models)

| Provider | In §1? | Class | Tier note | Status |
|---|---|---|---|---|
| **OpenRouter** | §1 #3 — already in map | `FREE_RECURRING` | Tier 4. Provisioned (OPENROUTER_API_KEY), already wired to `star.chat`. `:free` models at $0. **Fallback, never the brain** — see the provider-independence principle below. See §1 #3. | OFFICIAL (§1) |
| **Together AI** | §1 #12 — already in map | `PAID` | Tier 4. No free tier / no free trial; first credit purchase minimum $15. See §1 #12. | UNVERIFIED |
| **Fireworks AI** | §1 #11 — already in map | `FREE_CREDIT` | Tier 4. $1 one-time starter credit; no payment method / no credits = 10 RPM account-wide. See §1 #11. | UNVERIFIED |
| **Groq** | §1 #4 — already in map | `FREE_RECURRING` | Tier 4. Solid recurring-free; one of the 4 solid free legs. See §1 #4 (and the Groq caveat — settle Free-vs-Developer limits on the console Limits page at signup). | OFFICIAL (§1) |
| **Cerebras Inference** | §1 #10 — already in map | `FREE_CREDIT` | Tier 4. $5 one-time trial credit, only after adding a verified payment method; expires 30 days after grant; no permanently free tier. See §1 #10. | UNVERIFIED |

### DeepSeek exclusion — REVOKED, do not map or use

**DeepSeek — REVOKED, do not map or use.** DeepSeek appears in the pasted message in three places and is excluded from all three:
- **Excluded from Tier 2** (Strategic Additions) above.
- **Excluded from the Dream Stack Budget/Fallback role** below — that role is now **OPEN** (no provider assigned). A replacement must be named by Daniel; do not assign one silently.
- **Excluded from the Provider Router v1 supported list** below.

The §1 "Checked and excluded" row for DeepSeek (official API, `PAID`, no free tier) is updated to `REVOKED` to match. The revocation covers the DeepSeek API as a provider. (Cloudflare Workers AI hosting DeepSeek weights as an open model, listed in §1 #5, is a separate fact about Cloudflare's model catalogue, not a DeepSeek API connection — it is not removed, and it does not make DeepSeek available.)

### Dream Stack — proposed role assignments (PROPOSALS, not decisions)

Daniel's proposed "Dream Stack" — which provider does which job. These are **proposals**, not rulings. No role assignment here authorizes a connection, a signup, or a spend.

| Role | Proposed provider | Status / note |
|---|---|---|
| Primary Reasoning | OpenAI | PROPOSAL. OpenAI is new in §1A, UNVERIFIED, not provisioned; connecting requires the paused $5 prepaid step (needs Daniel's authorization). |
| Research | Claude (Anthropic) | PROPOSAL. Key exists but $0.00 balance, expires Dec 18, 2026 — unusable until funded (paid step, not authorized). |
| Multimodal / Maps | Gemini | PROPOSAL. Gemini is provisioned and free-tier — the only Dream Stack role already usable without a paid step. |
| Alternative Reasoning | Grok (xAI) | PROPOSAL. Grok is new in §1A, UNVERIFIED — verify on xAI's own docs before any step. |
| Budget / Fallback | **OPEN — no provider assigned** | DeepSeek was proposed for this role and is REVOKED. Role is OPEN; a replacement must be named by Daniel. Do not assign one silently. (Groq and OpenRouter `:free` are the existing free fallback legs in §1 — they are not assigned this role here.) |
| Fast Open Models | Groq | PROPOSAL. Groq is solid recurring-free (§1 #4) and already in the map. |
| Universal Access Layer | OpenRouter | PROPOSAL. OpenRouter is provisioned and already wired to `star.chat`; it is a fallback/hub, never the brain. |

### Provider Router v1 — BUILD PROPOSAL (needs a MAP first — do NOT build)

Daniel's proposal: "Build Provider Router v1." This is a **build proposal**, recorded here only. It needs its own scoped MAP, then Daniel's review and authorization, per MAP → REVIEW → AUTHORIZE → BUILD → VERIFY IN PREVIEW → CONTINUE. **Do not write code for it from this map.**

- **Supported Providers (v1):** OpenAI, Anthropic, Gemini, Grok, Mistral. (DeepSeek was listed here in the pasted message and is **excluded — REVOKED**.)
- **Future:** OpenRouter, Groq, Together, Fireworks, Azure, Bedrock, Vertex.
- **Features:** Provider Registry, Credential Vault, Usage Tracking, Quota Tracking, Cost Tracking, Model Benchmarking, Provider Health Monitoring, Automatic Failover, Automatic Routing.
- **Note:** the Provider Router v1 is the build form of the Capability Router + Resource/Quota Engine architecture in §14–§15. Its MAP must reconcile with §14 (identity/secrets/permissions envelope) and §15 (Resource/Quota Engine decision rule: best capable → free capacity remaining → fastest acceptable → privacy permitted → fallback → local) rather than inventing a parallel router. No provider is wired into MTI6 by this entry.

### Provider-independence principle

**Do NOT have STAR depend on one AI, one API, one vendor, or one company.** The goal is Provider Independent:
- If one AI fails → another takes over.
- If one AI gets expensive → another takes over.
- If one AI is better at coding → route coding there.
- If one AI is better at reasoning → route reasoning there.

This gives STAR, the Angels, the Tribes, and all future workers the broadest intelligence network possible. This principle **aligns with the existing record** and does not change it:
- Capability Router rule (standing): bots see **capabilities, not vendor names**; never hard-code providers in screens.
- Redundancy rule (standing, §7 strategy): at least 2 independent sources for critical data; 3+ fallbacks for RPC and price where free capacity permits.
- OpenRouter is a fallback, never the brain (§1, §15).
- The standing boundary holds: KEY STORED → BACKEND CONFIGURED → CONNECTION TESTED → PROVIDER AVAILABLE → STAR ROUTING AUTHORIZED — no silent connections, no credit consumption merely because a key exists.

---

## 2. Web search + research — target 4–5 ✅ 5

Dynamic research workers should not burn LLM calls just trying to obtain information.

| Service | Class | Free-tier terms (quota / limits / card / expiry) | Capabilities / notes | Source | Status |
|---|---|---|---|---|---|
| **Tavily** | `FREE_RECURRING` | **Researcher plan: 1,000 API credits/month, no card; credits reset 1st of each month.** Basic search = 1 credit, advanced = 2, Extract = 1 per 5 URLs, Research = 4–250. Requests stop at zero (no silent billing). Keyless mode documented (rate-limited). Free for students; startups can apply for 100k credits | Search + Extract + Crawl + Research endpoints, built for AI agents/RAG | tavily.com/pricing | OFFICIAL (opened 2026-11-18) |
| **Exa** | `FREE_RECURRING` | **$10 credit every month (resets 1st, does not accumulate) + one-time $10 onboarding bonus; no card.** ≈2,500 Lite searches or ≈1,428 Auto searches per $10. Rate limit 10 QPS | Neural/semantic search; web + people + company + scholarly indexes, contents, deep search, agent runs | exa.ai/pricing | UNVERIFIED |
| **Brave Search API** | `FREE_RECURRING` | **$5 credit every month (≈1,000 Search requests at $5/1,000); credit card required to activate** ("to prevent abuse"); attribution requested. 50 req/sec. Old 2,000/mo free plan is gone | Own independent index; web, news, images, video, LLM Context + Answers endpoints | brave.com/search/api/pricing | UNVERIFIED |
| **Serper** | `FREE_LIMITED` | **2,500 free queries once on signup, no card, does not renew.** Paid credits $50/50,000, expire after 6 months | Google SERP data only (no other engines, no AI Overviews); 1 credit = up to 10 results | serper.dev | UNVERIFIED |
| **SearXNG** (self-hosted) | `LOCAL` | $0 forever; no account, no key, no quota — runs on own hardware | Metasearch aggregator (Google/Bing/etc. via own instance); privacy-preserving; needs hosting + maintenance | docs.searxng.org | UNVERIFIED |

**Verdict:** Tavily is the strongest recurring free search (1,000 credits/mo, no card). Exa is the best semantic complement ($10/mo credit, no card). Brave's free credit requires a card — flag for Daniel. Serper is a one-time burst only.

---

## 3. Embeddings + memory — target 3 providers + vector stores ✅

Pipeline: **Embedding engine → vector memory → retrieval → LLM.** LLMs must not reread the entire MTI6 knowledge universe every time. This powers STAR memory, Tribe knowledge, worker task memory, Encyclopedia retrieval, Crypto World retrieval, Daniel/project knowledge, and evidence/provenance retrieval.

### Embeddings

| Service | Class | Free-tier terms | Capabilities / notes | Source | Status |
|---|---|---|---|---|---|
| **Voyage AI** (voyage-4 family) | `FREE_LIMITED` | **200M tokens free per account, per current model** (voyage-4 $0.06/M, voyage-4-lite $0.02/M, voyage-4-large $0.12/M after); one-time, not renewing. Domain models 50M. No free tokens on older models or Batch API. Higher rate limits need a payment method on file | Top retrieval quality; 32k-token context; configurable dims; rerankers also 200M free; now MongoDB-owned | docs.voyageai.com/docs/pricing | UNVERIFIED |
| **Jina AI** (jina-embeddings-v5) | `FREE_LIMITED` | **10M free tokens per new API key, no card**; one-time per key, non-commercial use (CC-BY-NC). Paid top-ups $50/1B tokens. Free rate limit 100 RPM / 100K TPM | Multilingual + multimodal (text/image/audio/video/PDF) embeddings, reranker, Reader — one shared token balance. Note: older sources cite a different 10K tokens/mo figure — 10M-per-key is the current (May 2025+) model | jina.ai/embeddings | UNVERIFIED |
| **Cohere Embed** (Embed 5) | `FREE_RECURRING` | Trial key: **1,000 API calls/month**, no card, rate-limited; non-commercial / non-production use. Paid: Embed 5 Pro $0.12/M tokens, Fast $0.08/M | Text + image embeddings, 128k context, multilingual; rerank available | cohere.com/pricing | UNVERIFIED |
| **sentence-transformers / all-MiniLM-L6-v2** | `LOCAL` | $0; no account, no quota. Model ~80MB, 384-dim, runs on CPU in ms | Local embedding for RAG; Chroma's default embedding function. BAAI/bge-small-en-v1.5 is a slightly better alternative | sbert.net | UNVERIFIED |
| Hugging Face Inference API (embeddings) | `FREE_LIMITED` | Free tier exists (rate-limited, shared inference); exact current quota UNPUBLISHED in sources checked | Hosted open embedding models without self-hosting | huggingface.co/docs/api-inference | UNVERIFIED |

### Vector stores

| Service | Class | Free-tier terms | Capabilities / notes | Source | Status |
|---|---|---|---|---|---|
| **Qdrant Cloud (primary recommendation)** | `FREE_RECURRING` | **Free forever: 1 node, 0.5 vCPU / 1 GB RAM / 4 GB disk (~1M 768-dim vectors), no card.** Includes free Cloud Inference (selected embedding models). **Caveat: free cluster auto-suspends after 1 week inactivity, deleted after 4 weeks if not reactivated** (secondary sources citing Qdrant docs). Self-hosted Qdrant (Apache 2.0) is free at any scale | Rust engine, payload filtering, hybrid/BM25 search, quantization; resource-based billing (no per-query fee) | qdrant.tech/pricing/ | OFFICIAL (opened 2026-11-18); inactivity-deletion caveat UNVERIFIED |
| **Pinecone** (Starter) | `FREE_RECURRING` | **Starter free: 2 GB storage, 2M write units/mo, 1M read units/mo, 1 GB egress/mo**, 5 indexes, AWS us-east-1 only, no card. Builder $20/mo flat | Fully managed serverless; dense/sparse/full-text; no self-host option (BYOC is enterprise) | pinecone.io/pricing/ | UNVERIFIED |
| **Weaviate Cloud** | `FREE_LIMITED` | **Free sandbox only — 14 days, then expires** (100k objects, 1 GB memory, 10 GB disk). No permanent free tier. Flex from $45/mo. Self-hosted core (BSD-3) is free | Native hybrid (vector + BM25) search, modules for vectorization inside the DB | weaviate.io/pricing | UNVERIFIED |
| **Chroma** (local/backup) | `LOCAL` | $0; open-source, runs embedded/in-process or as local server; persistent local storage (SQLite/DuckDB/Postgres backends) | Simplest local RAG store; built-in sentence-transformers support; best for ≤~500k vectors | trychroma.com | UNVERIFIED |
| **pgvector** (local/backup) | `LOCAL` | $0; Postgres extension, runs in own Postgres (incl. Supabase free project 500 MB) | Vector search inside Postgres — zero new infra if Postgres already used; good backup to Qdrant | github.com/pgvector/pgvector | UNVERIFIED |

**Verdict:** Voyage (200M one-time tokens) + all-MiniLM local covers embeddings with zero recurring cost. Qdrant Cloud free tier is the primary store (with the inactivity-deletion caveat — keep it warm or self-host); Chroma/pgvector are the local backups. Weaviate Cloud is **not** a free recurring option (14-day sandbox only).

---

## 4. Vision — target 3 independent multimodal routes ✅ (overlaps stated, not forced)

STAR and authorized workers need to understand screenshots, charts, UI, maps, documents, photos, and camera frames when Daniel authorizes camera access. These routes overlap with §1 providers — that is fine; the requirement is 3 independent *routes*, not 3 separate companies.

| Route | Class | Free-tier terms | Capabilities / notes | Source | Status |
|---|---|---|---|---|---|
| **A. Gemini vision** (already provisioned) | `FREE_RECURRING` | Free input+output tokens on eligible Flash models, no card; exact RPM/TPM/RPD are per-project in AI Studio, not published publicly. RPD resets midnight PT. Free-tier content may be used to improve Google products (secondary quoting official terms) | Native multimodal: text + image + video + PDF + audio in one request; image understanding, OCR, grounding. Best quality of the free routes | ai.google.dev/gemini-api/docs/pricing ; ai.google.dev/gemini-api/docs/rate-limits | UNVERIFIED |
| **B. OpenRouter free vision models** (already provisioned; overlaps §1) | `FREE_LIMITED` | `:free` models: **20 RPM, 50 RPD account-wide; 1,000 RPD after buying ≥$10 credits** (secondary; OpenRouter's own blog says "free tier needs no credit card, free models run under low daily rate limits that rise once you've added credits"). Free vision models listed Oct 2026: google/gemma-4-31b-it:free, google/gemma-4-26b-a4b-it:free, nvidia/nemotron-3.5-super-vl:free, nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free (text+image+audio+video). Lineup changes frequently | Image input via `image_url` on /chat/completions; OCR, description, detection, video understanding on some models. Same key/endpoint as text | openrouter.ai/blog/insights/every-modality-one-api/ ; openrouter.ai/models | OFFICIAL for "free tier, no card, low daily limits" (official blog); UNVERIFIED for exact 50/1,000 RPD and current model list |
| **C. Local — Ollama vision** (LLaVA / llama3.2-vision / Gemma 3/4) | `LOCAL` | $0, no account/key, no quota, offline once downloaded. Cost = hardware + download size (e.g. llama3.2-vision ~7.8 GB quoted in secondary). Small/quantised models run on CPU/laptop, large ones need GPU/RAM | Image + text chat via local API http://localhost:11434 (OpenAI-compatible). Fully private — prompts never leave the machine. No cloud fallback; quality/speed depend on local hardware | ollama.com/library ; ollama.com/download | UNVERIFIED |
| **D. (Bonus) Cloudflare Workers AI vision** | `FREE_RECURRING` | Same 10,000 Neurons/day as §1. Vision model on the official price table: @cf/meta/llama-3.2-11b-vision-instruct $0.049/$0.676 per 1M in/out | Image input, same Neuron budget as text. Independent of Gemini/OpenRouter | developers.cloudflare.com/workers-ai/platform/pricing/ | OFFICIAL |

**Verdict:** Gemini (primary) → OpenRouter `:free` vision (backup) → Ollama local (offline fallback). Cloudflare vision is a verified fourth leg on the same Neuron budget.

---

## 5. Speech-to-text — target 3 routes ✅

For the voice Cockpit: **Daniel → microphone → STT → STAR/Tribe.**

| Route | Class | Free-tier terms | Capabilities / notes | Source | Status |
|---|---|---|---|---|---|
| **Primary cloud — Groq Whisper** | `FREE_RECURRING` | Free plan, no card: whisper-large-v3 / whisper-large-v3-turbo: **20 RPM, 2,000 RPD, 7,200 audio-sec/hour, 28,800 audio-sec/day (= 8 hrs/day)**. 25 MB file cap on Free (100 MB Developer). Paid after: Turbo $0.04/audio-hour, v3 $0.111/audio-hour | Transcription (+ translation to English on v3); OpenAI-compatible endpoint; no streaming, no diarisation, no subtitle output (secondary). 10s minimum billed on paid tier | console.groq.com/docs/rate-limits ; console.groq.com/docs/speech-to-text | OFFICIAL (opened 2026-11-18) |
| **Free/backup cloud — Deepgram** | `FREE_CREDIT` | **$200 free credit on signup, no card, does not expire** (official pricing page opened). FAQ: ≈43,000 min (~700 hrs) of Nova-3 transcription. PAYG after: Nova-3 monolingual $0.0048/min pre-recorded, Flux STT $0.0065/min; billed per second | STT (pre-recorded + streaming, 60+ languages, diarisation/smart formatting/keyterms as add-ons), TTS, Voice Agent API. Best backup: huge one-off credit, streaming included | deepgram.com/pricing | OFFICIAL |
| **Local — faster-whisper / whisper.cpp** | `LOCAL` | $0, no account/key/quota, fully offline after model download. Whisper weights MIT-licensed (OpenAI). Model sizes: tiny/base run on laptop CPU; large-v3-turbo ~6 GB VRAM / ~1.5–4 GB quantised (secondary figures) | Batch transcription, translation to English (multilingual models), word timestamps + diarisation via WhisperX (add-on). No streaming out of the box; speed depends on hardware | github.com/SYSTRAN/faster-whisper ; github.com/ggml-org/whisper.cpp | UNVERIFIED |
| Spare — **AssemblyAI** | `FREE_CREDIT` | **$50, no expiry, no card** (official billing docs opened: covers Pre-recorded + Real-time STT, Speech Understanding, Guardrails; LLM Gateway excluded; ~185 hrs pre-recorded / 333 hrs streaming per pricing FAQ) | 99+ languages, streaming, high accuracy | assemblyai.com/docs/billing-and-pricing | OFFICIAL |
| Spare — **Google Cloud STT** | `FREE_RECURRING` | **V1 API first 60 min/month free** ($0.00), then $0.024/min without data logging / $0.016/min with logging; **V2 API has NO free tier on the fetched page** ($0.016/min standard, $0.003/min dynamic batch). GCP billing account required | Chirp models, broadest language coverage, GCP-native | cloud.google.com/speech-to-text/pricing | OFFICIAL |

**Verdict:** Groq Whisper (primary, 8 hrs/day free) → Deepgram $200 credit (backup) → faster-whisper local (offline fallback). AssemblyAI $50 and Google 60 min/mo V1 are spare credits.

---

## 6. Text-to-speech / bot voices — target 3–4 routes ✅

STAR and the 12 Tribe principals eventually have distinct identities. Design: **Voice Engine → provider → selected voice/profile**, plus a local fallback. Distinct voices are voice/profile selections on top of a small number of engines, not 13 voice companies. One engine can carry many named voices (e.g. Kokoro's 54 presets, Edge's 400+ Neural voices, ElevenLabs Voice Design).

| Route | Class | Free-tier terms | Capabilities / notes | Source | Status |
|---|---|---|---|---|---|
| **A. ElevenLabs** (quality / distinct voices) | `FREE_RECURRING` | **10,000 credits/month** (≈10 min TTS; 1 credit ≈ 1 char on standard models, 0.5–1 on Flash/Turbo via API), renews monthly, no rollover. **No commercial licence on Free; published content must credit ElevenLabs (elevenlabs.io).** Voice cloning / commercial use start at Starter $6/mo. Card: not stated as required for Free signup (secondary) | Highest-quality expressive voices, Voice Design (3 custom voice slots on Free), Scribe STT, sound effects, music. Best for STAR's "hero" voice and a few Tribe voices — but 10k/mo is ~10 min total, so it is a demo/small-use route, not a workhorse | elevenlabs.io/pricing | UNVERIFIED |
| **B. Google Cloud TTS** (high-volume cloud) | `FREE_RECURRING` | **Standard + WaveNet: 4M chars/month free; Neural2 / Studio / Polyglot / Chirp 3: HD: 1M chars/month free;** renews monthly, no rollover. **Billing must be enabled (card on file) even inside the free allowance; overages charge automatically.** After free: Standard/WaveNet $4/1M, Neural2 $16/1M, Chirp 3: HD $30/1M, Studio $160/1M. Gemini-TTS models: no free tier | 380+ voices, 75+ languages, SSML, MP3/WAV/OGG. Largest free volume of any cloud TTS. Best workhorse for many Tribe voices at distinct pitches/rates via SSML | cloud.google.com/text-to-speech/pricing | UNVERIFIED — WaveNet 1M vs 4M is disputed in secondary sources; needs the official pricing page to settle |
| **C. Azure AI Speech TTS** (backup cloud) | `FREE_RECURRING` | **F0 tier: 500,000 neural chars/month free, does not expire; STT 5 hrs/month free on same tier.** F0 rate-limited to 20 RPM (S0: 30 req/s). **Azure subscription requires a card even for F0** (secondary). After free: neural $15–16/1M chars, Neural HD $22/1M | 500+ voices, 140+ languages, SSML, custom voice (gated, limited-access), best compliance story (HIPAA BAA, SOC). Good backup if Google billing is a problem — same shape, smaller quota | azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/ | UNVERIFIED |
| **D. Local fallback — Kokoro-82M** (+ Piper as alternate) | `LOCAL` | $0, no account/key/quota, offline. **Kokoro-82M: 82M params, Apache-2.0, 54 preset voices, 8 languages, ~300 MB, runs on CPU.** No voice cloning (fixed voices only); voice-blending possible. **Piper: free/local, 175 voices, 56 locales, real-time on Raspberry Pi-class CPU; engine now GPL-3.0-or-later at OHF-Voice/piper1-gpl (original rhasspy/piper MIT repo archived Oct 2025) — check voice MODEL_CARD licences before commercial use** | Kokoro is the quality pick locally (blind-test Elo ~1,061, level with Chirp 3 HD per secondary); Piper is the speed/lightweight pick. Either can serve unlimited distinct STAR/Tribe voice profiles offline with zero marginal cost. Groq Orpheus TTS is a cloud overlap: Free plan **10 RPM, 100 RPD, 1,200 TPM, 3,600 TPD** — OFFICIAL from the Groq rate-limits page opened 2026-11-18 | huggingface.co/hexgrad/Kokoro-82M ; github.com/hexgrad/kokoro ; github.com/OHF-Voice/piper1-gpl | UNVERIFIED |
| **E. (Not recommended as a registry route) Edge-TTS** | `FREE_LIMITED` | $0, no key/account. **Unofficial community client (rany2/edge-tts) for Microsoft Edge's online read-aloud service — not a Microsoft product/API, no SLA, no published quota, can rate-limit/block or break without notice; text is sent to Microsoft** | Large catalogue of Microsoft Neural voices, SSML-ish control, MP3+SRT. Useful as a zero-setup stopgap only; do not build a registry dependency on it | github.com/rany2/edge-tts | UNVERIFIED |

OpenAI TTS: paid only, no free tier on its pricing page (secondary). Do not list as free.

**Verdict:** Google Cloud TTS (workhorse volume, card required) → ElevenLabs Free (hero voices only, ~10 min/mo, non-commercial) → Kokoro local (unlimited offline voices, Apache-2.0) → Azure F0 (backup, 500k/mo, card required). Edge-TTS: stopgap only, flag as unofficial.

---

## 7. Crypto intelligence — 18 families, no fixed count goal

**What changed in this expansion (2026-11-18):** the flat 24-provider list is restructured into Daniel's 18 crypto intelligence families (below). **Every existing entry is kept** — moved under its family, none dropped (Odos, shut down Jul 2026, is kept as a dead row in F13). 31 new rows added (29 new providers + 2 extra rows for CoinGecko keyless and DefiLlama stablecoins). Classification is re-done under the refined 8-class free scheme (see "Classification key" above); the old class is shown where it changes (e.g. "was FREE_RECURRING → now FREE_MONTHLY_CREDIT"). Three corrections applied (CoinGecko keyless, CoinGecko Demo, DefiLlama yields — all verified against official docs, see the rows). **Note:** the "Already provisioned" table above still shows the old classes for CoinGecko, DefiLlama, Alchemy and Etherscan; the classes in this section are authoritative.

**LIVING REGISTRY — read this first.** No provider in this section is permanently "free". Every figure is a snapshot dated **2026-11-18**. Free tiers change, shrink, retire, or die without notice — in 2026 alone Dune's free API went view-only (Sep), Moralis dropped its free plan (Sep), CryptoCompare retired free (May), Odos shut down (Jul), Pyth put Hermes behind a key + paid plan (Aug 26), and DefiLlama retired its free yield endpoints (Nov 13). **Re-check the provider's own pricing/docs page at signup time, and re-verify the class before building on it.** A provider listed here as free today may be PAID_REQUIRED next quarter; the registry must be updated when that happens, not defended.

**Strategy — no fixed count goal.** "30 crypto APIs and done" is NOT the target. The rules are:
- **At least two independent sources for critical data** (price, RPC, balances, TVL). No single provider is the truth layer for anything critical.
- **Three or more fallbacks for RPC and price data** where free capacity permits (F6 and F2/F3 carry 5–6 each).
- **Direct protocol/chain sources preferred for authoritative facts** (Aave's own API for Aave rates, Morpho's own API for Morpho markets, Hyperliquid's own Info API for Hyperliquid perps, Chainlink feeds read on-chain). Aggregators are used for discovery and cross-checking, not as the sole authority.
- **Local caching to conserve quotas** — cache aggressively (price TTLs, static chain data, TVL snapshots); never re-fetch what has not changed.
- **Batch requests rather than one call per worker** — one worker's question must not become 500 identical provider calls. Aggregate, dedupe, and share results through the Resource/Quota Engine (§15).
- **Event subscriptions where available instead of constant polling** — WebSocket feeds, webhooks, and SSE streams beat poll loops for live data.
- **No invented data when all sources fail** — if every source for a figure is down, out of quota, or unresponsive, the record is NO_DATA, never a guessed or stale-as-live value.

**Capability classes — what a connector is allowed to do.** Each row carries one or more of these. Abbreviations used in the tables: MD = MARKET_DATA, OC = ONCHAIN_DATA, RPC, IDX = INDEXER, AN = ANALYTICS, QO = QUOTE_ONLY, SIM = SIMULATION, TB = TRANSACTION_BUILD, TS = TRANSACTION_SUBMIT, FE = FINANCIAL_EXECUTION.

| Class | Meaning |
|---|---|
| `MARKET_DATA` | Prices, market caps, volumes, exchange/DEX market data |
| `ONCHAIN_DATA` | Chain state: balances, transactions, blocks, logs, events |
| `RPC` | Raw JSON-RPC access to a chain |
| `INDEXER` | Indexed/queryable chain data (subgraphs, decoded txs, positions) |
| `ANALYTICS` | Computed data: TVL, yields, funding, OI, risk scores, rankings |
| `QUOTE_ONLY` | Returns a price/route quote. Advisory only — never an instruction to transact |
| `SIMULATION` | Simulates a transaction (honeypot, slippage, gas) without submitting it |
| `TRANSACTION_BUILD` | Returns unsigned transaction calldata for a wallet to sign. GATED — see below |
| `TRANSACTION_SUBMIT` | Broadcasts a signed transaction. **No §7 provider carries this class** |
| `FINANCIAL_EXECUTION` | Moves assets / executes trades. **No §7 provider carries this class** |

**HARD GATE — read, research, quote, simulate only.** Initially nearly everything in §7 stops at read, research, quote and simulation. `TRANSACTION_BUILD` appears only where a routing API returns unsigned calldata (0x, 1inch, Jupiter, LI.FI, Velora, Socket, Aave's MCP/tx-prep) — and building is **not** enabled by this map: the calldata is advisory data until Daniel separately authorizes a signing path, and no wallet signs anything on a bot's say-so. `TRANSACTION_SUBMIT` and `FINANCIAL_EXECUTION` are carried by **zero** providers in this section, by design. MTI6 Wallet EXECUTE stays disabled. A quote is never an instruction to transact.

**Per-record fields — required on every provider record going forward.** Every §7 entry must eventually carry all 11: (1) date verified, (2) official source, (3) card required or not, (4) quota, (5) reset period, (6) permitted use, (7) attribution requirement, (8) data licensing, (9) commercial-use status, (10) endpoints included, (11) endpoints excluded. The tables below already carry (1)–(6) and (10, in prose) where known. Fields (7)–(9) and (11) are **to-verify at signup time** for every row except where stated — do not invent them. The four provisioned providers are filled out in full below as the template.

**Provisioned crypto records — full 11-field template (verified during the walkthroughs, 2026-11-17):**

| Provider | Date verified / official source | Card | Quota / reset | Permitted use | Attribution | Licensing | Commercial use | Endpoints included | Endpoints excluded |
|---|---|---|---|---|---|---|---|---|---|
| **CoinGecko** (Demo key) | 2026-11-17 (account) + keyless docs read 2026-11-18, docs.coingecko.com/docs/keyless-public-api | No | Demo: 10,000 credits/mo, 100 calls/min; resets monthly (replenishes Dec 1, 2026). Keyless: ~5 calls/min shared IP pool, dynamic | Demo plan (keyed); keyless for testing only | Required when displaying keyless data (brand.coingecko.com) | To-verify at signup | To-verify at signup | Demo plan endpoints (keyed); keyless: 50+ CoinGecko + 20 GeckoTerminal endpoints | Exclusive/paid endpoints; keyless not for production (shared IP limits, server-side variability) |
| **DefiLlama** | 2026-11-17 (live probe) + docs read 2026-11-18, api-docs.defillama.com | No | No published free limit | Free public API, no key | Not stated — to-verify | To-verify at signup | To-verify at signup | TVL, prices, stablecoins, DEX volumes, options volumes, open interest, fees & revenue | Yields (/pools, /chart/{pool} — retired Nov 13, 2026, API plan only), bridges, unlocks, hacks, treasuries, RWA, MCP server (all API plan) |
| **Alchemy** | 2026-11-17 (dashboard), dashboard.alchemy.com | No | Free plan: dashboard shows 300M CU/mo; Alchemy's own pricing FAQ says 30M CU/mo free — conflict flagged, dashboard authoritative; proposed internal budget 20M CU/mo; resets monthly | Read-only app (only read-oriented services enabled) | To-verify at signup | To-verify at signup | To-verify at signup | Node API, Token API, Transfers API, Webhooks (read-oriented) | Write/transaction features — not enabled on this app |
| **Etherscan** | 2026-11-17 (dashboard), etherscan.io/apidashboard | No | Free plan: up to 100,000 calls/day, 5 calls/sec (live dashboard; map sources said 3/sec — dashboard authoritative); resets daily | Free plan | To-verify at signup | To-verify at signup | To-verify at signup | API V2 endpoints (chainid) — standard account/tx/contract/token endpoints | Paid-only chains/endpoints per plan (Base/OP/BSC/Avalanche paid-only per map sources — dashboard authoritative) |

### Family 1 — Networks, chains and rollups

Chain registries and rollup risk/TVS. Raw chain access itself is F6; this family is *which chains exist and how they are characterised*.

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **chainid.network / ethereum-lists** | `FREE_KEYLESS` | MD, OC | Public JSON registry of EVM chains (chainId, name, RPC list, explorers, native currency); no key, no signup; data is community-maintained, MIT-licensed | chainid.network | UNVERIFIED — settle on chainid.network / github.com/ethereum-lists/chains before building on it |
| **L2BEAT** | `UNKNOWN_REQUIRES_VERIFICATION` — **no documented public API** | AN | L2BEAT is the reference for rollup risk stages (Stage 0/1/2), TVS, and activity — but its own FAQ/terms describe **no API, download policy, or data licence**. Do NOT list it as a data feed. The "L2BEAT API" found in search is a third-party oanor marketplace wrapper (13,000 calls/mo free via oanor, key required), not L2BEAT. Manual reference only until L2BEAT publishes an API | l2beat.com ; oanor.com/api/l2beat-api | UNVERIFIED — no official L2BEAT API found; third-party wrapper is not an L2BEAT source |

**Family 1 coverage:** 1 dedicated registry (chainid.network) + all F6 RPC providers for live chain access. Thin on rollup risk: L2BEAT has no API — rollup risk data has no free programmatic source in this round.

### Family 2 — Assets, tokens and stablecoins

Token metadata, prices, stablecoin supply/peg data.

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **CoinGecko — keyless** | `FREE_KEYLESS` | MD | **Testing-grade only.** No key, no signup; ~5 calls/min shared IP pool (dynamic, varies by server load); 50+ CoinGecko endpoints + 20 GeckoTerminal onchain endpoints. **Not recommended for production** (shared IP limits, server-side variability). **Attribution required** when displaying keyless data | docs.coingecko.com/docs/keyless-public-api | OFFICIAL (opened 2026-11-18) |
| **CoinGecko — Demo plan (provisioned)** | `FREE_MONTHLY_CREDIT` (was `FREE_RECURRING`) | MD | **A limited plan, not unlimited infrastructure.** Demo: 10,000 credits/mo, 100 calls/min, replenishes monthly (Dec 1, 2026). Keyed. Full 11-field record above | CoinGecko account dashboard (walkthrough 2026-11-17) | OFFICIAL |
| **CoinMarketCap API (Basic)** | `FREE_MONTHLY_CREDIT` (was `FREE_RECURRING`) | MD | 15,000 credits/mo, 50 req/min, 60+ endpoints, 1-yr daily history; free key, no card; commercial use allowed on free tier; keyless public API also exists (18 standard + 17 DEX endpoints) | coinmarketcap.com | OFFICIAL |
| **CoinPaprika API** | `FREE_KEYLESS` | MD | 20,000 calls/mo per IP, 10 req/s per IP, 2,000 assets; no key, no card; **personal use only** (commercial from $99/mo Starter) | coinpaprika.com/api/pricing | OFFICIAL |
| **DexPaprika API** | `FREE_MONTHLY_CREDIT` (was `FREE_RECURRING`) | MD, OC | Free key: 100,000 credits/rolling 30 days, 30 req/min, no card; keyless: 10,000 credits/30 days per IP, 15 req/min; 1 credit = 1 request; free data delayed up to 60 s, 7-day OHLCV | dexpaprika.com/api/pricing | OFFICIAL |
| **DefiLlama — stablecoins** (same provider as F9) | `FREE_KEYLESS` | MD, AN | Keyless `/stablecoins`, `/stablecoincharts/*`, `/stablecoin/{asset}` — circulating supply, chain distribution, historical mcap/prices; no key. Stablecoin data is **not** part of the Nov 13, 2026 yields retirement | api-docs.defillama.com (llms-free.txt read 2026-11-18) | OFFICIAL |

**Family 2 coverage:** 6 rows (2 CoinGecko access modes + CMC + CoinPaprika + DexPaprika + DefiLlama stablecoins). Price fallback depth is good: keyed Demo + keyless + CMC + CoinPaprika. Stablecoin-specific: DefiLlama only — thin if DefiLlama changes terms.

### Family 3 — Centralized exchanges and market data

Venue-published market data (prices, books, trades, funding). These are the venues' own tapes — one venue's view, not a market-wide aggregate.

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **Binance public market data** | `FREE_KEYLESS` | MD, AN | No key, no signup, no account. Public endpoints are security type `NONE`. Dedicated market-data host `data-api.binance.vision` (spot) + `fapi.binance.com` (USDⓈ-M futures: mark price, funding, OI) + `dapi.binance.com` (COIN-M). **6,000 request weight/min per IP.** **US geo-restriction: api.binance.com returns HTTP 451 from US IPs — Daniel is in New York; Binance.US is a separate exchange/API and must be evaluated separately if US access is needed** | github.com/binance/binance-spot-api-docs (official docs, via secondary read) | UNVERIFIED — official docs text returned by search, not opened directly; confirm the 451/weight figures on the official docs before building |
| **Coinbase Exchange public market data** | `FREE_KEYLESS` | MD | No authentication for public market data (products, order books, trades, candles, ticker). REST `api.exchange.coinbase.com` + WebSocket `wss://ws-feed.exchange.coinbase.com`; public endpoints ~10 req/s (secondary figure) | docs.cloud.coinbase.com / docs.cdp.coinbase.com | UNVERIFIED — confirm rate limit on the official docs |
| **CryptoCompare / CoinDesk Data** | `PAID_REQUIRED` (was `PAID`) | MD, AN | **Free tier retired 21 May 2026.** Current plans: Personal (non-commercial, capped lifetime allowance), Start-Up/Enterprise "Contact sales", no public price. Old free terms (100k calls/mo) are obsolete — do not rely on them | cryptowalletbasics.com | UNVERIFIED |

**Family 3 coverage:** 2 free venue tapes (Binance, Coinbase) + CoinGecko/CMC/CoinPaprika cross-refs from F2. Binance's US geo-block is a real constraint for a New York user — Coinbase is the US-reachable venue tape.

### Family 4 — DEX markets, pools and liquidity

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **DexScreener API** | `FREE_KEYLESS` | MD, OC | No key, no signup, no paid tier; 300 req/min (pairs/tokens/search), 60 req/min (profiles/boosts/orders); per-IP | docs.dexscreener.com/api/reference | UNVERIFIED |
| **GeckoTerminal API** | `FREE_KEYLESS` | MD, OC | Keyless; ~5 calls/min shared IP pool per CoinGecko's own keyless docs (the older "30 calls/min" figure in the previous map conflicts with the official keyless page — **the keyless docs page is authoritative: ~5/min, dynamic**); beta, no paid plan on this domain; endpoints cached 1 min | docs.coingecko.com/docs/keyless-public-api (OFFICIAL, opened 2026-11-18); support.coingecko.com (conflicting 30/min figure) | OFFICIAL for ~5/min (keyless docs); conflict noted |
| **Birdeye Data** | `FREE_MONTHLY_CREDIT` (was `FREE_RECURRING`) | MD, AN, OC | Standard free: 30,000 CUs/mo, 1 RPS, limited API access; key required; no extra CUs purchasable on free; Lite $39/mo | data.birdeye.so/docs/guides/payment/pricing | OFFICIAL |

**Family 4 coverage:** 3 rows (DexScreener, GeckoTerminal, Birdeye) + DexPaprika cross-ref from F2. DEX pool/liquidity depth is good; note GeckoTerminal's real limit is ~5/min, not 30/min.

### Family 5 — Wallet, portfolio and position intelligence

Read-only wallet views: balances, token holdings, transaction history, DeFi positions, PnL. No signing, no submission.

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **GoldRush by Covalent** | `FREE_TRIAL` | OC, IDX, MD | **14-day free trial only — no standing free tier.** 25,000 credits, 4 RPS, all APIs, full history, no card. After trial: Vibe Coding $10/mo (10,000 credits), Professional $250/mo. Older secondary sources quoting "100,000 credits/mo free" are **stale** — the official pricing page (goldrush.dev) now states trial-only. x402 pay-per-request also available (no signup, no monthly minimum) | goldrush.dev (official pricing, quoted in secondary reads) | UNVERIFIED — official page not opened directly; trial-only status confirmed by multiple secondary reads of the official page |
| **Moralis** | `PAID_REQUIRED` (was `PAID`) | OC, IDX, MD | **No free plan since 1 Sep 2026** (old free plans stopped working); free trial on request only. Paid from $149/mo (Starter, 2M CUs, 40 RPS); Data Feeds from $10/mo | docs.moralis.com/get-started/pricing | OFFICIAL |

**Family 5 coverage:** thin on genuinely free standing tiers. Usable free routes are cross-refs: 1inch balances/prices (F13, free Dev plan), Helius DAS (F6, 1M credits/mo), Etherscan token balances (F7, provisioned), Aave positions (F11), Morpho positions (F11), The Graph subgraphs (F7). GoldRush is trial-only (14 days) and Moralis is paid — neither is a standing free wallet source. **Gap: no standing free multichain portfolio API in this round** (Zerion API not verified in this round — check before adding).

### Family 6 — Blockchain RPC access

The fallback spine. Three or more independent RPC fallbacks where free capacity permits.

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **Alchemy** (provisioned) | `FREE_MONTHLY_CREDIT` (was `FREE_RECURRING`) | RPC, IDX, OC | Free plan: dashboard shows 300M CU/mo; Alchemy's own pricing FAQ says 30M CU/mo free — conflict flagged, dashboard authoritative; proposed internal budget 20M CU/mo; resets monthly. CU costs (docs): eth_blockNumber 10 CU, eth_call 26 CU, eth_getLogs 75 CU. Full 11-field record above | dashboard.alchemy.com | OFFICIAL |
| **Infura** | `FREE_RECURRING` | RPC | Core free: 3,000,000 credits/day, 500 credits/sec, 1 API key; ~37,500 eth_call/day (80 credits each); quota resets daily 00:00 UTC; WebSocket excluded on free | 7blocklabs.com (secondary) | UNVERIFIED |
| **QuickNode** | `FREE_TRIAL` (was `FREE_LIMITED`) | RPC, IDX | "Free trial": 10M API credits/mo, 15 RPS, 1 endpoint, archive included; described by QuickNode's own blog as a **1-month trial, not a permanent free plan** — treat as time-boxed | quicknode.com/blog | UNVERIFIED |
| **Ankr** | `FREE_MONTHLY_CREDIT` (was `FREE_RECURRING`) | RPC | Public endpoints keyless (rate-limited); Freemium: 200M API credits/mo free, ~1,800 req/min, HTTPS only, archive on all plans; EVM call = 200 credits, Solana = 500; Premium is pay-as-you-go from $10 deposit | ankr.com/docs/rpc-service/service-plans/ | OFFICIAL |
| **Helius** | `FREE_MONTHLY_CREDIT` (was `FREE_RECURRING`) | RPC, IDX, OC | Free: 1M credits/mo, 10 req/s RPC, 2 req/s DAS/Enhanced APIs; no card; standard RPC call = 1 credit, getProgramAccounts/DAS = 10 | helius.dev/docs/billing/plans | OFFICIAL |
| **Public RPC endpoints** (fallback) | `FREE_KEYLESS` | RPC | Keyless, no account: Solana public api.mainnet-beta.solana.com — 100 req/10 s per IP (40/10 s per method for getProgramAccounts), no SLA, "not intended for production"; Chainlist.org public EVM RPCs (per-chain, variable reliability); Ankr public endpoints; chain-native endpoints e.g. mainnet.base.org, mainnet.optimism.io, api.avax.network/ext/bc/C/rpc | chainstack.com (secondary) | UNVERIFIED |

**Family 6 coverage:** 6 RPC routes (Alchemy + Infura + Ankr + Helius + public endpoints + QuickNode trial). Fallback depth met: Alchemy → Ankr → Infura → public RPC. QuickNode is a 1-month trial, not a standing fallback.

### Family 7 — Transactions, blocks, logs and mempool

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **Etherscan** (provisioned) | `FREE_RECURRING` | OC, IDX | Free plan: up to 100,000 calls/day, 5 calls/sec (live dashboard; map sources said 3/sec — dashboard authoritative); resets daily. Full 11-field record above | etherscan.io/apidashboard | OFFICIAL |
| **mempool.space API** | `FREE_KEYLESS` | OC, AN | Public REST + WebSocket, no key, no signup: blocks, transactions, addresses, UTXOs, mempool state, recommended fees, mining pools/hashrate, Lightning graph. **No published numeric rate limit — excess returns HTTP 429, repeated excess may lead to a ban**; bulk block endpoint max 10 blocks. Open source, self-hostable (MIT). Enterprise sponsorship for unmetered access (Silver $1,499/mo per secondary) | mempool.space/docs/api/rest (official docs, via secondary reads) | UNVERIFIED — official docs text returned by search, not opened directly |
| **Blockstream Esplora API** | `FREE_KEYLESS` | OC | Public instance free, no key: Bitcoin blocks, transactions, addresses, UTXOs, mempool, fee estimates; also Liquid. **Rate limits exist on the free instance but no numeric ceiling is published; production workloads are directed to paid hosted tiers or self-hosting.** Whole stack open source, self-hostable | github.com/Blockstream/esplora/blob/master/API.md ; blockstream.info/api | UNVERIFIED |
| **The Graph** (Subgraph Studio) | `FREE_MONTHLY_CREDIT` (was `FREE_RECURRING`) | IDX, OC | 100,000 free queries/mo, then $2 per 100,000 (usage-based, card or GRT); free Studio account + Gateway key required; hosted service shut down Jun 2024 | thegraph.com/studio-pricing/ | OFFICIAL |

**Family 7 coverage:** 4 rows (Etherscan + mempool.space + Blockstream + The Graph) + Helius cross-ref (F6). Bitcoin is covered twice (mempool.space + Blockstream); EVM logs via Etherscan + The Graph.

### Family 8 — Smart contracts, ABIs and source verification

Verification ≠ safety audit. A verified contract proves the published source compiles to the deployed bytecode; it says nothing about whether the code is safe.

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **Sourcify** | `FREE_KEYLESS` | OC, IDX | Decentralised contract verification registry — open, free alternative to Etherscan's proprietary verification DB. Public v2 API (`sourcify.dev/server`), no key, no signup; source code, ABI, compilation metadata publicly available; full DB also as Parquet/BigQuery exports. **Rate limit unpublished** (per-client limits, 429/5xx possible — bulk use directed to the free dataset). Legacy v1 API turned off Jul 7, 2026. Self-hostable (open source) | docs.sourcify.dev/docs/api/ | UNVERIFIED — official docs text returned by search, not opened directly |
| **Blockscout** | `FREE_KEYLESS` | OC, IDX | Open-source EVM explorer (public instances, e.g. eth.blockscout.com) with a public REST API for blocks/txs/tokens/contracts; no key on public instances (per-instance fair use). Self-hostable | docs.blockscout.com | UNVERIFIED — not checked in this round; settle on docs.blockscout.com |

**Family 8 coverage:** 2 new rows (Sourcify + Blockscout) + Etherscan contract source/ABI endpoints (F7, provisioned). Sourcify is the independent second source for verification — do not rely on Etherscan alone.

### Family 9 — DeFi protocol data

TVL, protocol rankings, fees/revenue, DEX volumes, stablecoins (see also F2), options volumes, open interest.

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **DefiLlama** (provisioned) | `FREE_KEYLESS` | AN, MD, OC | Free public API, no key. **CORRECTION — yields retired:** the free yield endpoints `/pools` and `/chart/{pool}` **shut down Nov 13, 2026**; the same data is now on the API plan only (`/yields/v1/pools`, `/yields/v1/chart/{pool}`; API plan ~$300/mo per secondary). **Its agent-facing MCP server also requires an API plan.** What remains free keyless: TVL (`/protocols`, `/tvl/{protocol}`), prices, stablecoins, DEX volumes, options volumes, open interest, fees & revenue. Free API rate limits are not published. Full 11-field record above | api-docs.defillama.com (llms-free.txt read 2026-11-18 — still lists the old yield endpoints; the shutdown is per the docs banner quoted in secondary reads 2026-11-16) | OFFICIAL for the free endpoint list; shutdown confirmed via secondary quoting the official docs banner — re-check live before building on yields |
| **Dune Analytics** | `PAID_REQUIRED` (was `PAID`) | AN, OC | **Free plan is view-only since 10 Sep 2026** — no credits, no query execution, no API. New accounts get a 14-day trial, 2,500 credits total (not monthly). Paid from $65/mo annual (Analyst, 4,000 credits) | cryptomarkets.tools/tools/dune | UNVERIFIED |

**Family 9 coverage:** DefiLlama (free keyless, minus yields) + Dune (paid) + Aave/Morpho/Yearn cross-refs (F10/F11). Protocol-level data rests mainly on DefiLlama — the yields retirement is exactly why F10 has independent sources.

### Family 10 — Yield, staking, restaking and vaults

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **Yearn yDaemon API** | `FREE_KEYLESS` | AN, MD | Public API for Yearn vault data: vault lists, TVL, net APR/APY, strategies, harvest data, per-user earnings; no key, no signup. **Note: Yearn's own docs call yDaemon legacy and recommend the Kong API (GraphQL/REST) for new integrations** — verify Kong's access terms before building on yDaemon long-term. APY data updates ~every 10 min | docs.yearn.fi/developers/data-services/ydaemon | OFFICIAL (docs text returned by search) |
| **Lido API** | `FREE_KEYLESS` | AN, OC | Public API (eth-api.lido.fi): stETH APR (last + 7-day SMA), stETH stats (total staked, holders), withdrawal-time estimates; no key mentioned. 10% protocol fee on rewards (not an API charge). **Note: Lido notes it may not serve some countries due to regulatory uncertainty** — flag for a US user | eth-api.lido.fi (via secondary reads) | UNVERIFIED — official endpoint not opened directly |

**Family 10 coverage:** 2 rows (Yearn + Lido) + DefiLlama yields (now API-plan only — do not count) + Morpho vault APYs (F11) + Aave supply APYs (F11). **Restaking gap: no dedicated free restaking source found in this round** (EigenLayer has no documented public read API found — check before adding; restaking data currently comes via DefiLlama protocols + on-chain reads).

### Family 11 — Lending, borrowing and structured credit

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **Aave API (AaveKit GraphQL)** | `FREE_KEYLESS` | AN, OC, TB | **Public GraphQL endpoints, no API key, no sign-in of any kind** (Aave's own docs): V4 `api.v4.aave.com/graphql`, V3 `api.v3.aave.com/graphql` — market data, rates, user positions, and **transaction building (unsigned txs for the user's wallet to sign)**. Also an official MCP server for AI agents (mcp.aave.com: read markets/positions, simulate, prepare unsigned txs). Rate limits: free tier 10 req/min per one secondary (APIs.io) — **unconfirmed on Aave's own docs**. Flag: Aave.com's website ToS is reported to prohibit automated/scraper access to the public website — confirm whether that applies to the documented GraphQL API or only the hosted front-end | aave.com/docs/llms.txt (official docs text) | OFFICIAL for keyless access; rate limit + ToS scope UNVERIFIED |
| **Morpho API (Blue GraphQL)** | `FREE_KEYLESS` | AN, OC | Public GraphQL API (`blue-api.morpho.org/graphql`): lending markets, MetaMorpho vaults, supply/borrow APYs, user positions; **read-only, no API key required**. No availability guarantee stated in Morpho's terms — avoid continuous polling, do not use as the sole safety check for a lending transaction | blue-api.morpho.org (via morpho-blue-py client docs + morphowatch.com "Data from Morpho's API") | UNVERIFIED — official docs not opened directly |

**Family 11 coverage:** 2 rows (Aave + Morpho) — the two largest lending protocols, both keyless. **Structured-credit gap: no free source found for Maple/Spark/structured-credit products in this round.** Note: both APIs can return unsigned transaction calldata (`TRANSACTION_BUILD`) — that is advisory data only; nothing is signed or submitted by this map.

### Family 12 — Bridges, interoperability and cross-chain routing

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **LI.FI API** | `FREE_KEYLESS` + `FREE_RECURRING` (keyed) | QO, TB | Standard free to integrate; keyless: 75 quote/route reqs per 2 hrs, 50 step-tx per 2 hrs, other endpoints 100/min; free Partner Portal key defaults to 100 req/min (rolling 2-hr window for quotes); 0.25% service fee per completed transaction | help.li.fi | OFFICIAL |
| **Socket (Bungee) API** | `FREE_KEYLESS` (keyless) + `FREE_RECURRING` (keyed) | QO, TB | No Socket fee, no API fee for integrators. Keyless: **200 requests per 2 hours**; with a key: 200/min. Legacy Bungee v1 API superseded by Socket Swap V3 (`backend.socket.tech`, `/v3/swap/quote`, `/v3/swap/status`). Production backend access requires an API key + affiliate identifier (request access); public endpoint allows unauthenticated testing. 37 networks, 34 route providers (23 bridges + 11 DEX aggregators) per secondary review Nov 2026 | socket.tech docs (via secondary reads) | UNVERIFIED — official docs not opened directly |

**Family 12 coverage:** 2 rows (LI.FI + Socket) + 1inch Fusion+ cross-chain intents (F13). Across, deBridge, Rango, Squid not verified in this round — check before adding a third bridge aggregator.

### Family 13 — Swaps, aggregators and execution quotes

Quotes are advisory data. Every one of these returns unsigned calldata for a wallet to sign — `TRANSACTION_BUILD` is a data class here, not an enabled execution path (see the hard gate above).

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **0x Swap API v2** | `FREE_RECURRING` | QO, TB | Free/developer key: ~5 req/s (official rate-limit docs, per secondary read); Standard paid $1,000 with 0.15% fee on selected pairs; quote-only use may hit Standard limits if quotes are requested without trades | docs.0x.org/docs/developer-resources/rate-limits | UNVERIFIED |
| **1inch API (Business)** | `FREE_MONTHLY_CREDIT` (was `FREE_RECURRING`) | QO, TB, MD, OC | Free Dev plan: 100,000 calls/mo, 60 req/min (1 RPS); free key, no card; over-limit blocked (429), no auto-charge; infra fee 0.02–0.30% applies on API swaps by plan; x402 pay-per-call from $0.00018/call | coinstats.app/blog (secondary) | UNVERIFIED |
| **Jupiter Swap API v2** | `FREE_KEYLESS` (keyless) + `FREE_RECURRING` (free key) | QO, TB, MD | Keyless 0.5 req/s; free key 1 req/s, no credit cap; Developer $25/mo for 10 req/s; execute calls cost 0 credits; platform fee 0–10 bps by pair on Meta-Aggregator path | developers.jup.ag/docs/swap | OFFICIAL |
| **Velora (formerly ParaSwap)** | `FREE_KEYLESS` | QO, TB | Free public API, no key required for basic usage; free partner identifier; paid Pro account limits. **Rebrand: ParaSwap became Velora in late 2025** — the API is the same aggregator (MultiPath, Delta intents); old ParaSwap docs/URLs may redirect. 8 major EVM chains per secondary (2026). Rate limits unpublished in sources checked | velora.xyz / developers.paraswap.network (via secondary reads) | UNVERIFIED — rebrand + keyless terms from secondary sources only; settle on the official docs |
| **Odos** | `PAID_REQUIRED` — **DEAD, no API** | QO, TB | **Service shut down 30 Jul 2026.** Listed only so the name is not mistaken for a live option. Do not use, do not count as a fallback | odos.xyz (defunct) | OFFICIAL (shutdown reported in the previous map) |

**Family 13 coverage:** 5 rows (0x + 1inch + Jupiter + Velora + Odos, dead) + LI.FI cross-ref (F12). Solana swaps: Jupiter; EVM swaps: 0x/1inch/Velora. Quote comparison across at least two aggregators is the rule — never trust a single quote.

### Family 14 — Derivatives, synthetics, options and perpetuals

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **Hyperliquid Info API** | `FREE_KEYLESS` | MD, AN, OC | **Info endpoint is public, read-only, no authentication, no key, no subscription:** `POST https://api.hyperliquid.xyz/info` — mids, order books, candles (latest 5,000 per coin/interval), funding history, open interest, positions, fills, vaults. **~1,200 request weight/min per IP.** The **Exchange endpoint is separate and signed (EIP-712 agent wallet)** — it places orders and is NOT part of this free read route; do not wire it. WebSocket `wss://api.hyperliquid.xyz/ws` also public for reads | hyperliquid.gitbook.io/hyperliquid-docs (official docs, via secondary reads) | UNVERIFIED — official docs text returned by search, not opened directly |
| **dYdX v4 Indexer API** | `FREE_KEYLESS` | MD, AN | Public indexer, no key, no account: `https://indexer.dydx.trade/v4` — perpetual markets, order books, candles, funding, accounts. **100 requests per 10 seconds per IP.** Trading is on-chain Cosmos signing, not an API key. **Caveats:** the hosted indexer is run by third parties, not dYdX Trading Inc.; some clients report HTTP 403 (anti-bot) on plain requests — use a proper User-Agent and expect occasional blocks. 57 active markets vs 239 in final settlement (Nov 2026 snapshot) — check market status before trusting a listing | docs.dydx.xyz/indexer-client/http (via secondary reads) | UNVERIFIED — official docs not opened directly |
| **Deribit public API** | `FREE_KEYLESS` | MD, AN | Public market-data endpoints, no key: options instruments, order books, tickers, greeks, implied volatility, settlements, historical volatility. Trading/account endpoints are keyed. Rate limits unpublished in sources checked | docs.deribit.com | PROBED 2026-12-15 keyless: get_volatility_index_data (DVOL) + get_book_summary_by_currency kind=option HTTP 200, CORS reflected Origin, no rate-limit headers (limit UNKNOWN, FREE_WITH_LIMITS); wired governed in src/live-data-options.ts for the DEX58 options seat (Lane 32); book summary ~564 KB BTC, no greeks in that source |
| **CoinGlass API** | `PAID_REQUIRED` | MD, AN | **No free API tier.** API key comes with a subscription; Hobbyist is the lowest plan at **$29/mo** (80+ endpoints, 30 req/min, personal use); Startup $79, Standard $299, Professional $699. Website dashboards are free to browse; the API is not | docs.coinglass.com (official, via secondary reads) | UNVERIFIED — official docs text returned by search, not opened directly |

**Family 14 coverage:** 3 free venues (Hyperliquid + dYdX + Deribit) + Binance futures public data (F3) + CoinGlass (paid). Perps funding/OI: Hyperliquid + dYdX + Binance. Options: Deribit only — thin; CoinGlass is paid-only, do not count it as a free leg.

### Family 15 — NFTs, NFT-Fi, GameFi and SocialFi

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **OpenSea API v2** | `FREE_RECURRING` (full free key) + `FREE_TRIAL` (instant key) | MD, OC | **Instant key:** mint with one unauthenticated POST, no signup — 600 reads/hr, 30 writes/hr, **expires after 7 days**. **Full free key** (developer portal): 4 req/s; excludes the highest-value endpoints (real-time order book, historical sales). Paid from ~$200/mo (higher limits) / ~$1,500/mo (data tier, full history). All keys on one account share one rate-limit bucket | docs.opensea.io (official docs, quoted in secondary reads) | UNVERIFIED — official docs not opened directly |
| **Reservoir API** | `FREE_RECURRING` | MD, OC | Free developer tier: **~30,000 req/day free** (secondary figure); API key optional (anonymous tier is rate-limited, key raises limits); aggregates listings from OpenSea, Blur, LooksRare and others into one API; batch snapshot endpoint for bulk collection lookups. Paid key ~$150/mo for higher limits | docs.reservoir.tools (via secondary reads) | UNVERIFIED — official docs not opened directly |

**Family 15 coverage:** 2 rows (OpenSea + Reservoir) + Alchemy NFT API (F6, provisioned — NFT endpoints included in the free plan) + Helius DAS (F6, Solana NFTs). NFT floor/metadata depth is good. **GameFi/SocialFi gap: no dedicated free GameFi or SocialFi data source found in this round** — no API for game economies, guilds, or social-token activity. Do not claim coverage there.

### Family 16 — Governance, DAOs, proposals and voting

Snapshot votes are **off-chain signed messages** — they are signals, not on-chain execution. A proposal passes on Snapshot and still needs a multisig, timelock, or Governor contract to execute.

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **Snapshot Hub GraphQL API** | `FREE_KEYLESS` | OC, AN | Public GraphQL endpoint `https://hub.snapshot.org/graphql`, no key, no signup: spaces, proposals, votes, voting power, strategies, delegation. Used by 10,000+ DAOs. Rate limit unpublished in sources checked | docs.snapshot.box/tools/api | OFFICIAL (docs text returned by search) |
| **On-chain Governor reads (via F6 RPC)** | `FREE_KEYLESS` | OC | OpenZeppelin Governor contracts are readable with plain `eth_call` through any F6 RPC: `state()`, `proposalVotes()`, `proposalSnapshot()`, `proposalDeadline()`, `quorum()`. No API, no key — the chain is the source. No dedicated provider needed | OpenZeppelin docs (general knowledge — verify per-contract) | UNVERIFIED — route is real, per-contract ABIs to be confirmed at build time |

**Family 16 coverage:** 2 rows (Snapshot + on-chain Governor reads). Thin: Tally and Boardroom were **not verified in this round** — check their free tiers on tally.xyz / boardroom.io before adding. Delegation graphs and treasury valuation are not covered by either row.

### Family 17 — Security, exploits, scams and address risk

Deterministic verdicts, not LLM opinions. Full detail lives in §12; these rows are the crypto-facing subset. "Not listed" / "no record" is NO_DATA, never "safe".

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **GoPlus Security** (see §12) | `FREE_KEYLESS` | AN, SIM, OC | Free, key optional; unauthenticated ~30 req/min (aggressive); free app key/secret raises limits; paid from $199/mo reported; attribution "Powered by GoPlus" required | docs.gopluslabs.io | UNVERIFIED |
| **Honeypot.is** (see §12) | `FREE_KEYLESS` | SIM, AN | Free, no key ("API Key system is not yet implemented" per docs); rate limit unpublished and self-contradictory across vendor pages (30/min vs 150 credits/min vs 100/min; measured bursts throttled after ~9–10 calls); ETH/BSC/Base only, Uniswap V2/V3-style pools only | docs.honeypot.is | UNVERIFIED |
| **Forta API** | `FREE_TRIAL` (then `PAID_REQUIRED`) | AN, OC | GraphQL API (`api.forta.network/graphql`) for detection-bot alerts and labels — but **access requires a purchased subscription (General plan, 250 FORT) or a free trial, plus an API key**. The docs header says "Free GraphQL API access" while the API reference requires a subscription + key — **do not count Forta as free**. Premium Feeds are priced by their owners. Subscriptions (email/Slack/Telegram/webhook) are the push route | docs.forta.network | UNVERIFIED — official docs text returned by search; subscription requirement confirmed in the docs' own API reference |

**Family 17 coverage:** 3 rows (GoPlus + Honeypot.is + Forta-trial) + Etherscan labels/address flags (F7, provisioned). Forta is trial/paid, not free — the standing free legs are GoPlus + Honeypot.is. **Gap: no free standing source for exploit/hack incident history as an API** (Rekt/database-style incident feeds are web-only; DefiLlama hacks data is API-plan only).

### Family 18 — Oracles, RWA, DePIN, mining, validators and infrastructure

| Service | Class | Classes | Free-tier terms | Source | Status |
|---|---|---|---|---|---|
| **Chainlink Data Feeds (on-chain reads)** | `FREE_KEYLESS` | MD, OC | **Not a REST API — read on-chain.** Data Feeds are oracle networks publishing reference prices to on-chain aggregator contracts; any contract or script reads them with `latestRoundData()` via a plain `eth_call` through any F6 RPC — **no API key, no subscription, no off-chain request**. ~990 feeds (Sep 2026). Updates on deviation threshold or heartbeat (not on demand) — check staleness (round timestamp) on every read. Chainlink **Data Streams are a separate product with no free tier** (individual feeds from $150/mo per one secondary) — do not conflate. Chainlink Functions/Automation are separate paid products | data.chain.link (feed directory) ; docs.chain.link | UNVERIFIED — widely documented behaviour, official docs not opened directly in this round |
| **Pyth Network (Hermes)** | `FREE_TRIAL` (then `PAID_REQUIRED`) | MD | **Changed Aug 26, 2026: every Hermes request now requires a Pyth API key, and ongoing use needs a paid plan** (Starter $500/mo per one secondary; free trial included). Sign up at Pyth Terminal. **Reading a price already on-chain stays free** (via any F6 RPC, like Chainlink). Do NOT list Pyth Hermes as keyless — older sources saying "no key" are stale | docs.pyth.network (official llms docs, quoted in secondary reads) | UNVERIFIED — official docs text returned by search; key requirement confirmed by the official docs and multiple secondary reads |
| **beaconcha.in API** | `FREE_KEYLESS` (V1 fair use) + `FREE_TRIAL` (V2) | OC, AN | **V1: free under a fair-use policy, 10 req/min per IP, no key** (per the V1 docs intro). **V2: Free Trial — 30 days, 1,000 requests total, 1 req/s, 1 API key**; then paid from €59/mo (Hobbyist, annual). V2 endpoints: validators, epochs, slots, execution blocks, rewards. Legacy plans (Sapphire/Emerald/Diamond) keep legacy limits | docs.beaconcha.in ; beaconcha.in/api/pricing | OFFICIAL (docs + pricing text returned by search) |

**Family 18 coverage:** 3 rows (Chainlink + Pyth + beaconcha.in) + mempool.space mining pools/hashrate (F7) + Blockstream (F7). Validators: beaconcha.in. Oracles: Chainlink (on-chain, free) + Pyth (trial/paid — do not rely on Hermes free). **RWA gap: no free RWA data API found in this round** (RWA.xyz has no public API; DefiLlama RWA data is API-plan only). **DePIN gap: no free DePIN data API found in this round.**

---

### §7 family coverage summary

| # | Family | Rows | Sources (2+?) | Verdict |
|---|---|---|---|---|
| 1 | Networks, chains, rollups | 2 | chainid.network + L2BEAT (no API) | ⚠ Thin — 1 usable registry; rollup risk has no free API |
| 2 | Assets, tokens, stablecoins | 6 | CoinGecko ×2, CMC, CoinPaprika, DexPaprika, DefiLlama | ✅ |
| 3 | CEX + market data | 3 | Binance, Coinbase, CryptoCompare (paid) | ✅ (Binance US-blocked — Coinbase is the US tape) |
| 4 | DEX markets, pools, liquidity | 3 | DexScreener, GeckoTerminal, Birdeye | ✅ |
| 5 | Wallet, portfolio, positions | 2 | GoldRush (trial), Moralis (paid) | ⚠ Thin — no standing free multichain portfolio API; rests on cross-refs (1inch, Helius, Etherscan, Aave, Morpho) |
| 6 | Blockchain RPC | 6 | Alchemy, Infura, Ankr, Helius, public RPC, QuickNode (trial) | ✅ 3+ fallbacks met |
| 7 | Transactions, blocks, logs, mempool | 4 | Etherscan, mempool.space, Blockstream, The Graph | ✅ |
| 8 | Smart contracts, ABIs, verification | 2 | Sourcify, Blockscout | ✅ (+ Etherscan cross-ref) |
| 9 | DeFi protocol data | 2 | DefiLlama, Dune (paid) | ✅ (+ Aave/Morpho/Yearn cross-refs) |
| 10 | Yield, staking, restaking, vaults | 2 | Yearn, Lido | ⚠ Thin — restaking has no dedicated source; DefiLlama yields now paid |
| 11 | Lending, borrowing, structured credit | 2 | Aave, Morpho | ✅ (structured credit: none — gap) |
| 12 | Bridges, interop, cross-chain routing | 2 | LI.FI, Socket | ✅ (+ 1inch Fusion+ cross-ref) |
| 13 | Swaps, aggregators, execution quotes | 5 | 0x, 1inch, Jupiter, Velora (Odos dead) | ✅ |
| 14 | Derivatives, synthetics, options, perps | 4 | Hyperliquid, dYdX, Deribit, CoinGlass (paid) | ✅ (options: Deribit only — thin) |
| 15 | NFTs, NFT-Fi, GameFi, SocialFi | 2 | OpenSea, Reservoir | ⚠ Thin — GameFi/SocialFi: no source |
| 16 | Governance, DAOs, proposals, voting | 2 | Snapshot, on-chain Governor reads | ⚠ Thin — Tally/Boardroom unverified |
| 17 | Security, exploits, scams, address risk | 3 | GoPlus, Honeypot.is, Forta (trial/paid) | ✅ (exploit-history API: none — gap) |
| 18 | Oracles, RWA, DePIN, mining, validators, infra | 3 | Chainlink, Pyth (trial/paid), beaconcha.in | ⚠ Thin — RWA: none; DePIN: none |

**§7 count:** **55 table rows, 53 distinct providers** (4 provisioned + 51; CoinGecko and DefiLlama each appear twice — two access modes / two endpoint groups). Of the 51 non-provisioned rows, 20 are carried from the previous map and 31 are new in this expansion. **No fixed count goal** — the count is a snapshot, not a target; families are the unit, not the total.

**Strongest free recurring crypto core (standing tiers, no trial, no card unless noted):** CoinGecko Demo (10k/mo) + CMC Basic (15k/mo) + CoinPaprika (20k/mo, personal use) + DexScreener (keyless) + GeckoTerminal (keyless, ~5/min) + DexPaprika (100k/30d) + Binance + Coinbase public tapes (Binance US-blocked) + Hyperliquid Info + dYdX indexer + Jupiter + LI.FI + Velora + Aave + Morpho + Yearn + Lido + Snapshot + Sourcify + mempool.space + Blockstream + Chainlink on-chain reads + Alchemy + Ankr + Helius + Etherscan + The Graph (100k/mo) + Birdeye (30k CU/mo) + 1inch Dev (100k/mo) + 0x + OpenSea free key + Reservoir (~30k/day).

**"Free" services that died or went paid — do not list them as free (carried from the previous map, plus two new):** Dune (free now view-only, Sep 2026), Moralis (no free plan since 1 Sep 2026), CryptoCompare/CoinDesk Data (free retired 21 May 2026), **Pyth Hermes (key + paid plan since Aug 26, 2026 — older "no key" claims are stale)**, **DefiLlama yields + MCP (free yield endpoints retired Nov 13, 2026; MCP requires API plan)**. Odos shut down entirely (30 Jul 2026). CoinGlass has no free API tier (Hobbyist $29/mo). Forta's GraphQL API requires a subscription + key (trial only). GoldRush is a 14-day trial, not a standing tier. QuickNode "free" is a 1-month trial.
## 8. World intelligence — target 8–12 ✅ 13 new + 3 provisioned

**Already provisioned — noted, not re-researched:** Transitland (Explorer free, REST 5,000/mo + Routing 1,000/mo); LocationIQ and Geoapify accounts already exist (no keys in Netlify yet).

| Service | Class | Free-tier terms | Capabilities / notes | Source | Status |
|---|---|---|---|---|---|
| **Open-Meteo** | `FREE_RECURRING` | **No key, no signup, no card. 600/min, 5,000/hr, 10,000/day, 300,000/mo; non-commercial use only** (commercial needs paid plan). Data CC BY 4.0. Limits per IP | Global forecast (16-day), historical/ERA5 archive, air quality, geocoding API; CORS-enabled, browser-callable | open-meteo.com/en/pricing, open-meteo.com/en/terms | UNVERIFIED |
| **OpenWeatherMap** | `FREE_RECURRING` | **Free plan: 60 calls/min, 1,000,000 calls/mo, no card** (current weather, 5-day forecast, air quality, geocoding). One Call 3.0/4.0: 1,000 calls/day free **but requires a card on file (overage auto-billed — set daily cap to 1,000)** | Largest weather dev ecosystem; history back to 1979 on One Call | openweathermap.org/price | OFFICIAL |
| **Nominatim / OpenStreetMap** | `FREE_RECURRING` | **No key, no signup. Public instance: max 1 req/sec, descriptive User-Agent required, no autocomplete, no bulk geocoding, cache results.** Self-host removes limits. ODbL, attribution required | Forward + reverse geocoding on OSM data | operations.osmfoundation.org/policies/nominatim/ | UNVERIFIED |
| **Overpass API** (OSM) | `FREE_RECURRING` | **No key, no signup. Fair use: ≲10,000 queries/day and <1 GB/day on main public instance**; no hard published rate limit, dynamic throttling under load. Self-hostable (AGPL) | Query OSM map data by tags/location ("all cafés within 300 m") — places/POIs/infrastructure | wiki.openstreetmap.org/wiki/Overpass_API | UNVERIFIED |
| **OpenRouteService** | `FREE_RECURRING` | **Standard plan €0, no card: Directions 2,000/day (40/min), Geocoding 3,000/day, Isochrones/Matrix/Optimization 500/day each.** Commercial use allowed on Standard per project forum. Self-hostable (Docker). Note: old host api.openrouteservice.org deprecated Apr 2026 → api.heigit.org | Car/bike/pedestrian/wheelchair routing, isochrones, matrix, elevation, POIs — all OSM-backed | account.heigit.org/info/plans | UNVERIFIED |
| **Mapbox** | `FREE_RECURRING` | **50,000 web map loads/mo, 100,000 temporary geocoding req/mo, 100,000 directions req/mo free**, then $5.00/1,000 loads. **Card required on file per some 2026 sources (conflict: others say no card — treat as card-likely).** Permanent geocoding has no free allowance | Map rendering/styling (GL JS), geocoding, directions, tiles | mapbox.com/pricing | UNVERIFIED |
| **USGS Earthquake API** | `FREE_RECURRING` | **No key, no signup, no quota. Max 20,000 results per query** (split large pulls by date). Public-domain US government data | Real-time + historical global earthquakes (GeoJSON/CSV/KML/QuakeML); real-time feeds (past hour/day/week); magnitude, depth, tsunami flag, PAGER alerts | earthquake.usgs.gov/fdsnws/event/1/ | UNVERIFIED |
| **NASA Open APIs** | `FREE_RECURRING` | **Free key (email signup, instant, no card): 1,000 req/hr.** Shared DEMO_KEY: 30/hr, 50/day. EPIC + Image/Video Library + EONET need no key | APOD, Mars rover photos, NeoWs asteroids, DONKI space weather, Earth imagery, NASA image library | api.nasa.gov | UNVERIFIED |
| **World Bank Open Data API** | `FREE_RECURRING` | **No key, no signup, no published quota/rate limit.** Per-request bounds: ≤32,500 rows/page, ≤60 indicators/query. CC BY 4.0 (commercial OK with attribution) | 16,000–29,000+ indicators, 200+ countries, series back to 1960; GDP, inflation, population, poverty, CO₂, trade, governance | api.worldbank.org/v2 | UNVERIFIED |
| **ExchangeRate-API** | `FREE_RECURRING` | **Free: 1,500 req/mo, daily rate updates, any base currency, no card.** Keyless open endpoint open.er-api.com also exists (fair-use). Pro $10/mo (30k, hourly) | 160+ currencies; historical data on paid (some sources say free too — conflict) | exchangerate-api.com | UNVERIFIED |
| **Frankfurter** | `FREE_RECURRING` | **No key, no signup, no quotas/monthly caps; abuse rate-limiting only. No paid tier exists.** Open-source (MIT), Docker self-hostable | Daily official rates: v1 ECB-only (~30 currencies, from 1999); v2 200+ currencies from 100+ central banks/official sources | frankfurter.dev | UNVERIFIED |
| **TimezoneDB** | `FREE_RECURRING` | **Free key, no card: unlimited total queries at max 1 req/sec; personal/non-commercial use.** Premium $5/mo (unlimited, no rate limit). Note: a newer service "timezone.io" offers 100k req/mo free — different provider, do not conflate. Daily-limit figures in older sources (10k–20k/day) conflict with current "unlimited at 1/sec" — settle on timezonedb.com | Timezone by position/city/zone/IP, UTC offset, DST | timezonedb.com | UNVERIFIED |
| **GeoNames** | `FREE_RECURRING` | **Free account username (enable free web services), no card. Official terms page currently states 10,000 credits/day, 1,000/hr** (older copies say 20,000/day; a forum copy says 30,000/day, 2,000/hr — figure has changed over time; use 10k/day as current). CC BY 4.0, commercial use allowed. Full DB downloadable free | 11M+ places / 25M+ names gazetteer: place search, reverse geocoding, postal codes, admin hierarchy, timezone, elevation | geonames.org/export/ | OFFICIAL |
| **Natural Earth** (datasets) | `LOCAL` | $0; free public-domain map datasets, downloaded once, hosted locally. No API | Countries, admin boundaries, populated places, physical/terrain features — base map layers for the Globe | naturalearthdata.com | UNVERIFIED |

**Verdict:** The keyless/free core is strong: Open-Meteo (weather), Nominatim + Overpass (geocoding/places), USGS (hazards), World Bank (macro), Frankfurter (FX), NASA (space). OpenRouteService covers routing free. Mapbox is the only one likely needing a card.

---

## 9. Sports APIs — target 4–6 ✅ 6

Preserve sports coverage. Overlapping sources preferred over one API controlling the entire Sports Intelligence layer. NBA / NFL / MLB / NHL / UFC / Boxing / soccer + more.

| Service | Class | Free-tier terms | Capabilities / notes | Source | Status |
|---|---|---|---|---|---|
| **TheSportsDB** | `FREE_RECURRING` | **Free V1 API, $0, public test key (no signup): 30 req/min**, result counts capped (~5 rows per list endpoint). Premium $9/mo (Patreon): V2 API, 2-min livescores, 100 req/min | Multi-sport (soccer, NFL, NBA, MLB, NHL, rugby, golf…), teams/players/events/venues, badges/artwork | thesportsdb.com/free_sports_api, thesportsdb.com/pricing | UNVERIFIED |
| **API-Sports / API-Football** | `FREE_RECURRING` | **Free: 100 req/day per API, no card.** Per-sport subscriptions (each sport is a separate API/plan); paid from $10/mo (API-Sports) / $19/mo Pro (API-Football, 7,500/day) | 12 sports; football/soccer (1,249 leagues), basketball, F1, MMA, handball… fixtures, livescores, stats, odds | api-football.com/pricing, api-sports.io | UNVERIFIED |
| **balldontlie** | `FREE_RECURRING` | **Free: $0, 5 req/min, one sport** (NBA, NFL, MLB or EPL on signup; key required since 2025 — no longer keyless). All-Star $9.99/mo/sport (60/min); GOAT $39.99/mo (box scores, standings, odds, play-by-play) | 20+ leagues: NBA/WNBA/NFL/MLB/NHL/NCAAF/soccer/F1/esports; players, teams, games, stats, odds, props | balldontlie.io | OFFICIAL |
| **The Odds API** | `FREE_RECURRING` | **Starter free: 500 credits/mo, resets 1st, no card.** Credits ≠ requests: 1 call costs markets × regions (a 3-market/2-region call = 6 credits; historical = 10×). No commercial use on free. Paid from $30/mo (20k credits) | 70–100+ sports, 40–100+ bookmakers; pre-match + live odds, props, historical | the-odds-api.com | UNVERIFIED |
| **NHL / MLB Stats APIs** (official, unofficially public) | `FREE_RECURRING` | **No key, no signup, no published quota** — public endpoints used by the leagues' own sites (api-web.nhle.com, statsapi.mlb.com). No SLA; endpoints can change without notice | Official schedules, scores, standings, player/team stats, play-by-play | api-web.nhle.com/v1/, statsapi.mlb.com/api/v1/ | UNVERIFIED |
| **SportsDataIO** | `PAID` | No usable free tier found in sources checked (free trial only). Entry paid plans from ~$29–$49/mo depending on sport | Deep US-sport coverage, projections, DFS/odds | sportsdata.io | UNVERIFIED |

**Verdict:** TheSportsDB (multi-sport, free, no signup) + API-Football (soccer depth, 100/day) + balldontlie (US leagues, 5/min) cover the brief with zero cost. The Odds API adds betting lines at 500 credits/mo. Note balldontlie's free tier is thin (5/min, one sport, basic endpoints only).

---

## 10. Financial / economic data — target 5–8 ✅ 8

Intelligence first; execution remains separately gated.

| Service | Class | Free-tier terms | Capabilities / notes | Source | Status |
|---|---|---|---|---|---|
| **Alpha Vantage** | `FREE_RECURRING` | **Free key, no card: 25 req/day**, most endpoints; end-of-day/historical only (real-time + intraday + options + index data are premium). Unlimited for verified open-source/educational projects. Premium from $49.99/mo (75/min) | Stocks, forex, crypto, commodities, fundamentals, 50+ technical indicators, news sentiment, US economic indicators; official MCP server | alphavantage.co/support/ | OFFICIAL |
| **Finnhub** | `FREE_RECURRING` | **Free key, no card: 60 calls/min** (plus 30/sec cap across all plans); **personal use only** (no business use without written approval). Real-time US quotes + WebSocket live trades (50 symbols) included; **no OHLC candles or tick data on free**. Paid from $49.99/mo | Quotes, fundamentals (US, thin on free), earnings, news, insider/congressional trades, forex, crypto, economic data | finnhub.io/pricing | UNVERIFIED |
| **Twelve Data** | `FREE_RECURRING` | **Basic free, no card: 8 credits/min, 800 credits/day**; real-time US equities/ETFs/forex/crypto, indicators, reference data; trial WebSocket (8 credits, 1 connection, 8 symbols). No fundamentals on free. Personal/internal non-commercial only. Grow from $29–$79/mo | Multi-asset prices + indicators, WebSocket; official MCP server | twelvedata.com/pricing | UNVERIFIED |
| **Financial Modeling Prep (FMP)** | `FREE_RECURRING` | **Basic free, no card: 250 calls/day (perpetual, resets daily), 500 MB/30-day bandwidth**; end-of-day + profile/reference data, 150+ endpoints. Free covers a curated/limited set of US symbols (some endpoints 403 on free). Personal use only; display/redistribution needs separate agreement. Starter $19–$29/mo | Standardized statements, ratios, calendars, news, filings; 70k+ securities, 60+ exchanges | site.financialmodelingprep.com | OFFICIAL |
| **FRED** (St. Louis Fed) | `FREE_RECURRING` | **Free key (free account, no card): 120 req/min, no monthly quota, no paid tier exists.** Keyless CSV fallback exists per series (fredgraph.csv). Terms: non-commercial/educational/personal by default; **no storing/caching/archiving and no use to develop/train AI systems** — read terms before wiring into a bot memory | 800k+ economic series (GDP, CPI, unemployment, rates, yields) from 100+ sources, with vintage/revision history; releases calendar | fred.stlouisfed.org/docs/api/fred/ | UNVERIFIED |
| **World Bank API** | `FREE_RECURRING` | See §8 — no key, no quota, CC BY 4.0 | Macro/development indicators (also listed here as the macro source) | api.worldbank.org/v2 | UNVERIFIED |
| **Frankfurter / ExchangeRate-API** | `FREE_RECURRING` | See §8 — Frankfurter keyless/no quota; ExchangeRate-API 1,500/mo free | Forex / currency conversion | — | UNVERIFIED |
| **Polygon.io** | `PAID` | **No usable free tier** (delayed-data trial only; real-time requires paid). Entry paid from $29/mo (Stocks Starter, delayed) / $49+ real-time | Full US equities/options/forex/crypto ticks, aggregates, snapshots, WebSocket | polygon.io/pricing | UNVERIFIED |
| Yahoo Finance (unofficial) | `FREE_RECURRING`* | No key, no official free tier — unofficial endpoints (query1/query2.finance.yahoo.com). No published quota; rate-limited/blocks aggressively; **no ToS permission — use at own risk, expect breakage** | Quotes, charts, history, fundamentals, news | — | UNVERIFIED — *classed FREE_RECURRING only in the sense of "no paywall", not as a sanctioned tier |

**Verdict:** Best free stack: **Finnhub (60/min, real-time quotes)** for live prices + **Twelve Data (800/day)** for breadth + **FMP (250/day)** for fundamentals + **FRED + World Bank** for macro + **Frankfurter** for FX. Alpha Vantage (25/day) is a thin fallback. FRED's no-caching/no-AI-training clause is a flag for the bot-memory design.

---

## 11. News / event intelligence — target 3–5 ✅ 6 + 2 noted

Workers need event awareness independent of ordinary web search. Feeds an Event Intelligence worker that correlates: `breaking event → entities → assets → locations → protocols → risks → opportunities`.

| Service | Class | Free-tier terms | Capabilities / notes | Source | Status |
|---|---|---|---|---|---|
| **NewsAPI.org** | `FREE_RECURRING` | **Developer free, no card: 100 req/day, ~24h article delay, search ≤1 month old, CORS localhost-only, content truncated to 200 chars. Development/testing ONLY — no staging/production/internal use.** Business $449/mo is the first production tier (no middle tier) | 150k+ sources; /top-headlines + /everything; simplest REST shape | newsapi.org/pricing | UNVERIFIED |
| **NewsData.io** | `FREE_RECURRING` | **Free, no card: 200 credits/day, 10 articles/credit (≈2,000 articles/day), 12h delay, past 48h only, query ≤100 chars, no archive/full-text/count endpoints. Commercial use ALLOWED on free** (per vendor pricing blog). Rate limit 30 req/15 min. Basic $199.99/mo | 100k+ sources, 80+ languages, 200+ countries; latest/crypto/market endpoints + WebSocket; sentiment + AI tags on free | newsdata.io/pricing | OFFICIAL |
| **GNews** | `FREE_RECURRING` | **Free, no card: 100 req/day, ≤10 articles/req, 30 days history, 12h delay, localhost CORS. Non-commercial / dev+testing only.** Essential €49.99/mo (1,000/day, real-time, full content) | 60k+ sources, 22 languages; search + top headlines; official hosted MCP | gnews.io/pricing | UNVERIFIED |
| **Mediastack** | `FREE_RECURRING` | **Free: 100 calls per MONTH (not per day), delayed data, no historical, non-commercial use.** Standard $24.99/mo (10k calls, live + historical + commercial) — cheapest paid entry in the set | 7,500+ sources, 50+ countries, 13 languages; single `news` endpoint | mediastack.com/pricing | UNVERIFIED |
| **Currents API** | `FREE_RECURRING` | **Free, no card: ~600 req/day** (some listings say up to 1,000 — confirm at signup), near-real-time, **commercial use explicitly permitted on free**. Metadata only (title/description/URL/source/time/language/category) — no entities/sentiment/full body | 14k–22k+ sources, 70+ countries, 20+ languages; latest + search endpoints | currentsapi.services | UNVERIFIED |
| **Google News RSS** | `FREE_RECURRING` | **No key, no signup, no quota published.** Unofficial RSS endpoints (news.google.com/rss). No SLA; format can change; scraping-adjacent — use as a feed, not a contract | Headlines by topic/region/query; good zero-cost tripwire for the Event Intelligence worker | news.google.com/rss | UNVERIFIED |
| CryptoCompare News | `FREE_RECURRING`* | Free API key tier exists (rate-limited); news endpoint included. Exact current free quota UNPUBLISHED in sources checked | Crypto-specific news + feeds, pairs well with the crypto side of MTI6 | min-api.cryptocompare.com | UNVERIFIED |

**Verdict:** For the Event Intelligence worker, **NewsData.io (200 credits/day, commercial use allowed) + Currents (600/day, commercial allowed)** are the only two free tiers that can legally feed anything beyond dev. NewsAPI.org/GNews/Mediastack free tiers are dev-only traps. Google News RSS is the zero-cost tripwire. Note: none of these free tiers provide entity extraction or sentiment — that enrichment must be built in-house (or paid).

---

## 12. Security / intelligence APIs — 13 services

Very important once dynamic workers are active. The Security Tribe must **not** depend on an ordinary LLM deciding whether something "looks safe". These services give deterministic, machine-readable verdicts/scores: VirusTotal (per-engine detection counts), AbuseIPDB (abuse confidence score 0–100), urlscan.io (verdict score −100…+100), PhishTank (community-verified phish yes/no), URLhaus (listed/not-listed), GreyNoise (noise/riot/classification), Shodan (open ports + CVE list), HIBP Pwned Passwords (hash-prefix match count), NVD (CVSS scores), OSV.dev (affected-version ranges), GoPlus (is_honeypot / tax / blacklist flags), Honeypot.is (simulated buy/sell success + taxes). All of these are lookups against a database or a simulation — none is an LLM opinion. **"Not listed" / "no record" must be recorded as NO_DATA, never as "safe".**

| Service | Class | Free-tier terms (quota / limits / card / expiry) | Capabilities / notes | Source | Status |
|---|---|---|---|---|---|
| **VirusTotal** (Public API) | `FREE_RECURRING` | **500 req/day, 4 req/min; free Community account + key, no card; non-commercial use only**; submissions shared publicly. Separate VTAI agent token: 1,000 queries/day, 60/min (free, via POST register) | File/URL/domain/IP reputation; 70+ AV engines + blocklists; deterministic detection counts | docs.virustotal.com/docs/public-vs-premium-api | UNVERIFIED |
| **AbuseIPDB** | `FREE_RECURRING` | **Individual free forever, no card: 1,000 IP checks & reports/day, 100 block checks/day, blacklist up to 10,000 IPs (confidence 100 only), 5 blacklist downloads/day; limits reset 00:00 UTC** | IP abuse confidence score (0–100) + report history; IP-only, no domains/URLs/files | abuseipdb.com/pricing | OFFICIAL |
| **urlscan.io** | `FREE_RECURRING` | **Free: 50 private scans/day, 1,000 unlisted scans/day, 5,000 public scans/day, 1,000 searches/day; free key, no card; anonymous search 500/day (reduced); result retrieval now key-only (May 2026)** | Sandboxed browser scan: screenshot, DOM, network requests, verdict score −100…+100; search millions of past scans | mrtechking.com/urlscan-io/ | UNVERIFIED |
| **PhishTank** (Cisco Talos) | `FREE_RECURRING` | **Free; API key via free registration (note: new registration reported temporarily disabled Aug 2026 — keyless lookup still worked then); lookup ~200 req/IP/5 min (sources vary: 250/300 s, 4/min); hourly bulk dumps (online-valid.json/csv) free, few downloads/day unkeyed** | Community-verified phishing URL DB; verified yes/no + impersonated brand (target); phishing only, no malware | anygen.io/showcase/phishtank/ | UNVERIFIED |
| **URLhaus** (abuse.ch) | `FREE_RECURRING` | **Free under fair use; Auth-Key now required (free from auth.abuse.ch, since 30 Jun 2025 "Community First" change); commercial use may require paid enhanced API via Spamhaus; numeric rate limit UNPUBLISHED** | Malware-URL DB: URL/host/payload lookups, recent feeds, 5-min dumps; deterministic listed/not-listed | urlhaus.abuse.ch/api/ | UNVERIFIED |
| **GreyNoise** | `FREE_RECURRING` | **Community free: 50 searches/week on official plans page (free account, business email); keyless Community endpoint /v3/community/{ip} ~10 lookups/day per docs; paid tiers contact-sales only. Figures conflict across sources (50/day vs 50/week vs 10/day)** — verify on account before budgeting | IP noise/riot/classification: is it scanning the internet, is it a known benign service; deterministic classification | apis.io/providers/greynoise/ | UNVERIFIED (official sources conflict) |
| **Shodan** | `FREE_LIMITED` | **Free account + free API plan, no card: page 1 of unfiltered search free; filtered searches / page 2+ cost 1 query credit per 100 results; free account has ~0 usable credits in practice — host lookups need the $49 one-time Membership (100 query + 100 scan credits/mo, 16 monitored IPs); all plans 1 req/s. InternetDB + CVEDB keyless and free (non-commercial)** | Internet-connected device search: open ports, banners, certs, known CVEs per IP | account.shodan.io/billing | UNVERIFIED |
| **Have I Been Pwned** | `FREE_RECURRING` (passwords only) / `PAID` (email/domain API) | **Pwned Passwords API: free, no key, no rate limit** (k-anonymity, SHA-1 first-5-chars only — password never leaves device). Email/domain breach API is paid-only: from $4.39/mo annual (Core 1, 10 RPM, 1 domain ≤25 breached addresses); free web search capped at 10 breached addresses | Breach exposure: password reuse check (deterministic match count) vs email/domain breach search (paid) | haveibeenpwned.com/Subscription ; support.haveibeenpwned.com | OFFICIAL |
| **NVD API** (NIST) | `FREE_RECURRING` | **Free, no card; no key: 5 req/30 s; free key (registration): 50 req/30 s; no daily cap** | CVE records with CVSS scores, CWE, CPE; deterministic vulnerability data | nvd.nist.gov/developers | UNVERIFIED |
| **OSV.dev** (Google) | `FREE_RECURRING` | **Free, no key, no published rate limit** (official FAQ: "Currently there is not a limit on the API"); 99.9% availability SLO; 32 MiB response cap on HTTP/1.1 | Open-source vuln DB: query package@version → advisories, affected ranges, fixed versions; 20+ ecosystems; batch endpoint | google.github.io/osv.dev/faq/ | OFFICIAL |
| **Snyk** | `FREE_RECURRING` | **Free $0/mo: 5 projects; per period 400 Open Source tests (some sources say 200), 100 Code, 300 IaC, 100 Container tests; API access limited on free (full API needs Team $25/dev/mo); REST API ~120 req/min reported** | Dependency (SCA) + SAST + container + IaC vuln scanning with severity + fix guidance; vuln DB browsable free | snyk.io/plans/ | UNVERIFIED (free Open Source test count conflicts: 200 vs 400) |
| **GoPlus Security** | `FREE_RECURRING` | **Free, key optional; unauthenticated ~30 req/min (aggressive); free app key/secret raises limits; paid packages from $199/mo reported; attribution "Powered by GoPlus" required by licence** | Token security (is_honeypot, buy/sell tax, mint/blacklist/owner powers), address risk, NFT risk, approval security, tx simulation; 40+ chains; deterministic flags (strings '0'/'1'/null — null = unknown, NOT safe) | docs.gopluslabs.io | UNVERIFIED |
| **Honeypot.is** | `FREE_RECURRING` | **Free, no key ("API Key system is not yet implemented" per docs); rate limit UNPUBLISHED and self-contradictory across vendor pages (30/min vs 150 credits/min vs 100/min; measured bursts throttled after ~9–10 calls)** | Simulates real buy+sell against live DEX pool; returns isHoneypot, buy/sell/transfer tax, gas; ETH/BSC/Base only, Uniswap V2/V3-style pools only | docs.honeypot.is/summary_flags | UNVERIFIED |

**Best-value deterministic security stack (all free recurring):** OSV.dev (unlimited, keyless) + NVD (free key, 100/min) for vulns; VirusTotal (500/day) + URLhaus (fair use, key required) + PhishTank (hourly dumps) for URL/file reputation; AbuseIPDB (1,000/day) + GreyNoise Community for IP reputation; GoPlus + Honeypot.is for token/contract checks. None of these requires an LLM verdict.

---

## 13. Bot tool APIs — 15 services

Giving workers actual legitimate tools produces a much more capable worker than merely attaching an LLM.

| Service | Class | Free-tier terms (quota / limits / card / expiry) | Capabilities / notes | Source | Status |
|---|---|---|---|---|---|
| **GitHub API** (REST + GraphQL) | `FREE_RECURRING` | **Free account, no card: 60 req/hr unauthenticated (per IP), 5,000 req/hr with free PAT, 5,000 GraphQL points/hr; Search API 30 req/min authenticated; secondary burst limits unpublished** | Repos, issues, PRs, commits, Actions, releases; read + write (scoped token). MTI6's own repo host — already in use | docs.github.com/rest/overview/rate-limits-for-the-rest-api | UNVERIFIED |
| **Gmail API** | `FREE_RECURRING` | **Free with Google account, no card: 80M quota units/day/project before billing threshold (charges planned later 2026, 90 days' notice, price unpublished); 1,200,000 units/min/project, 6,000/min/user; send = 100 units, get = 20, list = 5; sending cap 500 emails/day personal Gmail, 2,000 Workspace** | Search/read/send/labels/drafts, history sync, Pub/Sub push; OAuth scopes per action — send scope must be granted explicitly, never by default | developers.google.com/workspace/gmail/api/reference/quota | OFFICIAL |
| **Google Drive API** | `FREE_RECURRING` | **Free, no card: 1,000,000 quota units/min/project, 325,000/min/user; 400M units + 1 TB egress/day billing threshold (charges planned later 2026); files.list = 100 units, download = 200; upload cap 750 GB/day/user** | File metadata/content, revisions, permissions, sharing; OAuth | developers.google.com/drive/api/guides/limits | OFFICIAL |
| **Google Calendar API** | `FREE_RECURRING` | **Free, no card: 10,000 req/min/project, 600/min/user; 1,000,000 req/day billing threshold (same 2026 charging notice as Gmail/Drive)** | Events, free/busy, invitations, updates; OAuth | developers.google.com/calendar/api/guides/quota | UNVERIFIED |
| **Notion API** | `FREE_RECURRING` | **Free workspace included: 180 req/min per connection (~3/s) on Free/Plus, 600/min on Business/Enterprise (since 9 Sep 2026); separate unpublished workspace-wide limit; no monthly call cap; multi-member Free workspaces have a 1,000-block lifetime limit** (blocks API page/block creation after grace) | Pages, databases, blocks, comments, webhooks; read + write | developers.notion.com/reference/request-limits | UNVERIFIED |
| **Dropbox API** | `FREE_RECURRING` | **Free Basic account: 2 GB storage, 3 devices; API free with any account (no per-call charge); numeric rate limits not published by Dropbox; single upload ≤150 MiB, sessions to 350 GB/file** | File upload/download, folders, shared links, change cursors; OAuth 2.0 | dropbox.com/plans | UNVERIFIED |
| **OCR.space** | `FREE_RECURRING` | **Free: 25,000 req/mo, 500 req/day per IP, 1 MB files, 3 PDF pages; free key via registration; PRO $30/mo (300k req, 5 MB)** | Hosted OCR, JSON + word coordinates, searchable PDF, Engine 3 handwriting, 200+ languages; images/PDFs leave device (US servers on free) | ocr.space/ocrapi | UNVERIFIED |
| **Tesseract** (incl. Tesseract.js) | `LOCAL` | **Free forever, Apache 2.0, no account/key/quota; runs offline on Daniel's hardware or in-browser via WASM (~8 MB engine + language pack, 1–3 s/page); 100+ languages** | OCR for printed text from images/scans; weak on handwriting and noisy scans; no PDF input directly (convert pages first) | tesseract-ocr.github.io ; tesseractocr.org | OFFICIAL |
| **LibreTranslate** | `LOCAL` | **Self-hosted: free, open source (AGPLv3), unlimited, no key; Docker one-click, CPU-only; hosted libretranslate.com is paid-only ($29/mo Pro, $58/mo Business), no free tier** | Text translation, ~29–30 languages; text never leaves own hardware when self-hosted | libretranslate.com | UNVERIFIED |
| **DeepL API** | `FREE_CREDIT` | **API Free (500k chars/mo recurring) closed to new signups mid-2026**; existing accounts keep it. New users get Developer plan: **one-time 1,000,000 characters, does not reset**; no CORS (server-side only); Growth ~$32.50/mo + usage | Highest-quality NMT translation, 30+ languages, glossaries, formality, document translation (PDF/DOCX/PPTX) | deepl.com/pro-api | UNVERIFIED |
| **Google Cloud Translation** | `FREE_RECURRING` | **~500,000 chars/mo free ($10 monthly credit, non-rolling), then $20 per 1M chars; 249 languages; card required for Cloud billing setup** | NMT translation + language detection; LLM-based model metered separately | cloud.google.com/translate/pricing | UNVERIFIED |
| **Judge0** (CE) | `LOCAL` | **Self-hosted Community Edition: free, GPL-3.0, no licence fee; Docker Compose (API + worker + Postgres + Redis); defaults 15 s CPU max, 256 MB mem, queue 100. Hosted Judge0 Cloud is paid-only (Pro €27/mo, 2,000 submissions/day; no free hosted plan)** | Sandboxed code execution, 60–90+ languages, expected-output judging, batches of 20 | judge0.com/llms.txt | OFFICIAL |
| **Piston** | `LOCAL` | **Self-hosted: free, MIT, no licence fee. Public API at emkc.org is whitelist-only since 15 Feb 2026 (HTTP 401 without whitelisted key; whitelisting only for non-commercial educational projects) — do not plan on the public instance** | Sandboxed code execution, 84 languages, REST + WebSocket; networking disabled for executed code by default | github.com/engineer-man/piston | UNVERIFIED |
| **ntfy** | `LOCAL` / `FREE_RECURRING` | **Self-hosted: free, Apache 2.0/GPLv2, unlimited (own server). Hosted ntfy.sh free, no account: 250 msgs/day per IP, 4,096-byte body, 2 MB attachments, 12-hr cache; paid from $5/mo (2,500/day). Note: self-hosted iOS push still relays via ntfy.sh** | Pub-sub push notifications via plain HTTP POST to a topic; Android/iOS/web/CLI; topics are public unless access-controlled — use unguessable topic names | ntfy.sh/docs/ | UNVERIFIED |
| **Telegram Bot API** | `FREE_RECURRING` | **Free, no paid tier: ~1 msg/s per chat, 20 msgs/min per group, ~30 msgs/s overall (soft limits, 429 + Retry-After); paid broadcasts (0.1 Stars/msg above 30/s) only for bots with 100k+ Stars + 100k MAU; local Bot API server self-hostable (2 GB files vs 50 MB)** | Send/receive messages, photos, files, inline queries, payments; bot cannot initiate conversations | core.telegram.org/bots/faq | UNVERIFIED |

---

## 14. Identity, secrets and permissions — mandatory infrastructure

This is architecture to describe, not a vendor list. It is a precondition for any dynamic worker touching any provider above.

Every call must carry a verifiable envelope:

| Field | Meaning |
|---|---|
| WHO | Which human requested it (Daniel — single user; the envelope still names him) |
| WHICH BOT | Which bot/worker instance (STAR, Tribe principal, or dynamic worker ID — spawn/retire tracked) |
| WHAT TASK | The task/job ID the call serves |
| WHICH CAPABILITY | The capability requested through the Capability Router (never a vendor name) |
| WHICH DATA | The data scope the call may touch |
| WHAT AUTHORITY | The authority level (read-only / simulate / alert / propose — execution authority is a separate, owner-gated grant; Wallet EXECUTE stays disabled by design) |
| WHAT IT COST | Quota/credits/tokens consumed, recorded per call |
| WHAT RESULT | What came back (success, error, quota state) — with provenance |

Rules that follow from this:

- **API keys stay server-side** (Netlify env vars behind the proxy), never in the static PWA, never in IndexedDB/localStorage, never in logs, screenshots, docs, or World Engine records. The 7 provisioned keys already follow this pattern.
- **No bot gets a raw provider key.** Bots ask the Capability Router for a capability; the router (server-side) holds the credential and makes the call.
- **Send/notify/write scopes are granted explicitly, never by default** (e.g. Gmail send scope, Telegram bot initiation, GitHub write token). A worker that can read cannot assume it can write.
- **Every call is logged against its envelope** (who/bot/task/capability/cost/result) so quota, cost, and abuse can be audited per bot and per provider.
- **Local routes (Ollama, faster-whisper, Kokoro, Chroma, SearXNG, Tesseract, Judge0, Piston, LibreTranslate) still go through the same envelope** — "local" means no provider account, not no accountability. Local calls cost hardware/time, and the envelope records that too.
- **Privacy terms are part of the envelope.** Providers whose free tier trains on inputs (Gemini free tier, Mistral free mode — both UNVERIFIED, see §1) must never receive confidential input. The router must know each provider's data terms and refuse to route sensitive content to training-on providers.

## 15. Resource / Quota Engine — how the pool is shared

Imagine 500 workers active across various jobs. They must **not** individually decide which API to hammer. Instead:

```text
STAR / 12 TRIBES
        ↓
MANY DYNAMIC WORKERS
        ↓
CAPABILITY ROUTER
        ↓
RESOURCE / QUOTA ENGINE
        ↓
 ┌──────────────────────────┐
 │ 18 LLM Providers (§1 + §1A)  │
 │ Search APIs              │
 │ Memory / Embeddings      │
 │ Crypto APIs              │
 │ World Data               │
 │ Sports                   │
 │ Finance                  │
 │ Voice / Vision           │
 │ Security                 │
 └──────────────────────────┘
```

**Decision rule (in order):** best capable → free capacity remaining → fastest acceptable → privacy permitted → fallback → local.

What each step means:

1. **Best capable** — the provider must actually support the requested capability (model, modality, endpoint). A text-only provider is not a candidate for a vision task.
2. **Free capacity remaining** — the engine tracks per-provider usage against that provider's free tier (RPM/RPD/TPM/TPD/credits, from §1's router tracking fields) and prefers providers with headroom. A provider at 90% of its daily cap drops in priority; at 100% it is out until reset.
3. **Fastest acceptable** — among providers with capacity, prefer the fastest that meets the task's latency need (e.g. Groq for latency-sensitive chat; a slower free model is fine for background research).
4. **Privacy permitted** — the provider's data terms must allow the content (see §14). Confidential input never goes to a provider whose free tier trains on inputs.
5. **Fallback** — if the primary is down, rate-limited, or out of quota, the engine moves to the next provider in fallback priority, preserving provenance (the record says which provider actually served it).
6. **Local** — when no cloud provider is available, permitted, or within quota, the engine falls back to a local route (Ollama, faster-whisper, Kokoro, Chroma, etc.) or returns an honest DEGRADED / NO_DATA state. Never present a cached/scheduled/fallback/unavailable result as LIVE.

**What the engine tracks per provider (extends §1's router fields):** requests/min, requests/day, tokens/min, tokens/day, monthly/free credits remaining, supported capabilities, current availability, cooldown/reset time, estimated/actual cost, privacy/data terms, fallback priority — plus per-bot usage (so one runaway worker cannot drain a shared free tier) and per-task cost attribution.

**States the engine must surface (same family as the Transitland provider machine):** PRIMARY_AVAILABLE / FALLBACK_ACTIVE / CACHE_ACTIVE / DEGRADED / QUOTA_WARNING / QUOTA_EXHAUSTED / PROVIDER_ERROR / NO_DATA. A worker never silently gets a different provider's data merged into a record without provenance.

---

## Cross-cutting flags — read before collecting anything

1. **Card-required "free" tiers:** Brave Search API ($5/mo credit, card to activate), Mapbox (per some sources), Google Cloud TTS (billing must be enabled even inside the free allowance), Azure F0 (Azure subscription requires a card), Google Cloud Translation (card for Cloud billing), Cerebras $5 trial (verified payment method required), OpenWeatherMap One Call (card on file; overage auto-bills — cap it at 1,000/day). Daniel's free-first rule needs a card decision for each of these.
2. **Dev-only / non-commercial traps:** NewsAPI.org, GNews, Mediastack (news); Open-Meteo (weather, non-commercial); Finnhub / Twelve Data / FMP (personal use only); Jina free tokens (non-commercial); Cohere trial key (non-commercial); ElevenLabs Free (non-commercial, attribution required); CoinPaprika free (personal use only); VirusTotal free (non-commercial). MTI6 is a private single-user tool, which fits "personal use" for most — but anything shown to others or commercialised breaks these terms.
3. **Services that died or went paid in 2026 — do not list them as free:** Dune (free now view-only, Sep 2026), Moralis (no free plan since 1 Sep 2026), CryptoCompare/CoinDesk Data (free retired 21 May 2026), DeepL API Free (closed to new signups mid-2026; now a one-time 1M-char credit). Odos shut down entirely (30 Jul 2026). Piston's public API went whitelist-only (15 Feb 2026). **DeepSeek is REVOKED — do not map or use it at all (see §1A).**
4. **One-time-only allowances that never renew:** Serper (2,500 queries once), Voyage (200M tokens once), Jina (10M tokens per key), Deepgram ($200 credit), AssemblyAI ($50 credit), Cerebras ($5, 30-day expiry), Fireworks ($1), Nebius Builder ($25, 90-day expiry), QuickNode "free" (1-month trial). The router must treat these as a depleting pool, not a standing tier.
5. **Expiry / deletion risks:** Qdrant free cluster auto-suspends after 1 week idle, deleted after 4 weeks if not reactivated; Weaviate sandbox dies after 14 days; Anthropic key expires Dec 18, 2026; OpenRouter free models go away with little notice (Inkling 2 Small Nov 19, 2026; Recraft Nov 28; HeyGen Voice Nov 30; Dots3-Note Dec 31).
6. **Conflicting figures to settle on official pages before building:** GeoNames daily credits (10k vs 20k vs 30k); Currents daily limit (600 vs 1,000); TimezoneDB model (unlimited @1/sec vs older daily caps); ExchangeRate-API free historical data (yes/no); Mapbox card requirement; GeckoTerminal rate limit (30/min vs ~10/min); GreyNoise free quota (50/day vs 50/week vs 10/day keyless); Snyk free Open Source test count (200 vs 400); Honeypot.is rate limit (unpublished, vendor pages disagree); 0x free-tier rate (~5 req/s); Groq Free-vs-Developer tab (see §1 caveat); Google TTS WaveNet free quota (1M vs 4M chars/mo); Mistral $10/mo API credit (unconfirmed); Cohere trial 1,000 calls/mo (page did not render); SambaNova card-free access (conflicting 402 report).
7. **FRED terms flag:** FRED's API terms (per secondary sources) prohibit storing/caching/archiving and use to develop/train AI systems — read the terms before wiring FRED into any bot memory.
8. **Yahoo Finance is unofficial:** no ToS permission, aggressive rate-limiting/blocks — use at own risk, expect breakage. Never a primary.
9. **Edge-TTS is unofficial:** a community client for Microsoft's read-aloud service, not a Microsoft API — stopgap only, never a registry dependency.

---

## Next steps — decisions Daniel must make before any signup or build

1. **Which providers to collect first.** Recommendation from the inventory: the solid recurring-free core — Groq + Cloudflare Workers AI (LLM), Tavily + Exa (search), Voyage + all-MiniLM + Qdrant (memory), Groq Whisper + Deepgram credit (STT), Google TTS + Kokoro (voices), CoinMarketCap + DexScreener + Helius + Ankr (crypto), Open-Meteo + Nominatim + Overpass + USGS (world). Everything else waits.
2. **Card decisions.** Brave Search, Mapbox, Google Cloud TTS, Azure F0, Google Cloud Translation, and Cerebras all need a card on file even for their "free" tier. Approve or reject each by name — do not let a signup flow add a card silently.
3. **Duplicate / overlap choices.** Several categories have deliberate overlaps (e.g. Groq covers LLM + STT + TTS; Gemini covers LLM + vision; OpenRouter covers LLM + vision). Decide whether overlaps are kept as fallbacks or trimmed — the registry keeps them as fallback legs by default.
4. **Local-model picks.** Ollama vision model (llama3.2-vision vs Gemma 3/4 vs LLaVA), local embedding model (all-MiniLM-L6-v2 vs bge-small-en-v1.5), local TTS (Kokoro vs Piper), local STT (faster-whisper vs whisper.cpp). These need Daniel's hardware reality (what machine runs them) before any pick is final.
5. **Claude funding decision.** The Anthropic key exists but is unusable at $0.00. Either fund it (paid step, amount TBD) or leave Claude as a dormant registry entry. It also expires Dec 18, 2026.
6. **OpenAI decision (still paused).** The $5 prepaid step stays paused under the free-route direction. Revisit only if a capability appears that no free route covers.
7. **Duplicate-key cleanup (Claude).** The Anthropic account holds 3 keys (two named "MTI6", one "STAR fallback"); only the newest "MTI6" is in Netlify. Review and retire the unneeded ones — do not delete keys without Daniel's say-so.
8. **Settle the conflicts in flag #6** by opening each provider's own pricing page at signup time. Do not build quota logic on a disputed figure.
9. **Approve the registry shape before any build:** the Capability Router + Resource/Quota Engine (§14–§15) is architecture, not a vendor list — it needs its own scoped map/review/authorize cycle like every other MTI6 package (MAP → REVIEW → AUTHORIZE → BUILD → VERIFY IN PREVIEW → CONTINUE). No provider is wired into MTI6 by this map.

---

## Inventory-only statement

This map is an inventory. **No account was created and no key was collected for it.** The only credentials referenced are the 7 Netlify env vars already provisioned in earlier walkthroughs (listed above, values never recorded). Nothing in this file connects STAR, any Tribe, or any worker to any provider. The standing boundary holds: KEY STORED → BACKEND CONFIGURED → CONNECTION TESTED → PROVIDER AVAILABLE → STAR ROUTING AUTHORIZED — no silent connections, no credit consumption merely because a key exists, and Claude (or any provider) enhances STAR rather than replacing the canonical World Engine truth layer.

*Map written 2026-11-18. Re-check every provider's pricing page at signup time — free tiers change constantly.*

