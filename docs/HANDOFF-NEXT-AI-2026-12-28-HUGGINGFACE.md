# MTI6 — Next-AI handoff (2026-12-28, Hugging Face wire + save)

Daniel direction 2026-12-28 11:13 EST: place the one being worked on
(Hugging Face) in the right build, push, save everything to
Danieljrich169@gmail.com and jaybeee709@gmail.com, their Google
Drives, OneDrive, and GitHub, so the next AI chat knows what was
being worked on, what comes next, and what APIs are left/needed.

## State

- Repo jaybeee709-droid/MTI6-GTADWIY-COCKPIT, development only.
  Base head before this build: 95f05dd (hosted CI green exact head).
  This build is the commit carrying this file; verify live head and
  hosted CI for that exact head before relying on it.
- Main f785c45 FROZEN. PR #1 open/unmerged on HOLD. Production
  untouched. Financial execution DISABLED. Runtime/inference gated.
- Providers got 966 of 2,100, left 1,134 (listing is not connected;
  per-provider licence/quota/cost/auth triage + dedupe still owed).
- Gateway after this build: 166 actions / 108 families.
  Matrix 147 rows = 19 RECORDED_LIVE + 30 CONNECTION_TESTED +
  1 RATE_LIMITED + 2 UPSTREAM_ERROR + 25 KEY_STORED +
  14 CONFIGURED_UNTESTED + 8 WIRED_KEYLESS_UNTESTED + 10 LOCAL_ONLY +
  38 NOT_CONNECTED. Tested is not LIVE, not STAR-routing authorized.
- Chain: cc8cbfb providers 966 -> b9ecf21 API rules/APIs-to-get ->
  5707034 STAR PC Console -> bc7b879 Free Brain Ladder ->
  95f05dd Unlimited Workers -> this Hugging Face wire.

## What was just done: Hugging Face

- RULE (Daniel 2026-12-28): check ALL his emails before signing up
  with any provider so no duplicate account is created. Order:
  Danieljrich169@gmail.com first, then jaybeee709@gmail.com,
  jonesside21@gmail.com, jaysonb0777@gmail.com, Outlook
  jonesside21.dr@gmail.com. jaybeee7095@outlook.com is not a
  connected mailbox (records only, cannot check).
- That check found the EXISTING Hugging Face account under
  Danieljrich169@gmail.com, username @Daniel57930. No new account.
- Fine-grained Inference token named MTI6 created and placed in
  Netlify site mti6-gtadwiy-cockpit as secret env var
  MTI6_HUGGINGFACE_API_KEY (4 deploy contexts, Builds/Functions/
  Runtime; value never in chat/GitHub/code/email).
- Wired in this build: gateway action huggingface.models
  (GET router.huggingface.co/v1/models, Bearer server-side,
  catalog observation only, DeepSeek models filtered out),
  guard tier keyed + provider huggingface, census family
  huggingface, matrix row KEY_STORED, probe definition,
  universal action map ai-reasoning:Hugging Face Inference,
  Free Brain Ladder huggingface NOT_CONNECTED -> KEY_STORED
  (16 brains: 1 local + 1 recorded-live Groq + 3 KEY_STORED
  Ollama/Eden/HuggingFace + 2 CONFIGURED_UNTESTED + 6 NOT_CONNECTED
  + 1 GATED OpenAI + 2 EXCLUDED Claude/DeepSeek).
- KEY_STORED is NOT connected: catalog may answer keyless, so a
  huggingface.models 200 never proves the token. No inference, no
  credits spent, STAR routing NOT authorized. Next: dated
  huggingface.models probe in Deploy Preview after this head
  deploys; inference only after Daniel routing yes per provider.

## APIs left / need

Free brains remaining: Cerebras link-only skipped, no key;
Mistral verify email sent, no key recorded; GitHub Models token
mti6-github-models added, placement unrecorded, not connected;
Cloudflare login saved, Turnstile skipped, no token; SambaNova
not gotten; self-hosted Ollama future host decision. Hugging Face
is DONE getting (key stored), probe owed. Groq recorded live dated;
OpenRouter free + Gemini configured untested; Ollama/Eden key stored.

Keys queue 19 (one card at a time, Anam first): Anam re-copy
MTI6_ANAM_API_KEY (AUTH_REJECTED), Mapbox MTI6_MAPBOX_PUBLIC_TOKEN,
AssemblyAI paste, TomTom free signup, Relay checkbox, NVIDIA /
SerpApi / RIDB phone-skip, Finnhub WS relay, Tailscale device-join;
no-card: Coinbase CDP ruling+code, ArrowSpace, Socket, Uphold,
LocationIQ validity, Cesium production gate, NewsAPI skip,
Dune skip, NYT closed do-not-retry.

Also owed: promote 8 answered keyless legs to CONNECTION_TESTED
(nager.holidays, openmeteo.airQuality, openmeteo.geocode,
coinpaprika.ticker, pokeapi.pokemon, datamuse.words, jokeapi.joke,
openlibrary.isbn); recheck commons/loc/OpenSky/Simli dated;
Semantic Scholar 429 hard stop, no retry same run. Provider triage
toward 2,100. Wallets public watch-only only. Galaxy proof UNMEASURED.

Excluded/dead, do not retry: DeepSeek revoked, Claude keys lapsed
by ruling, OpenAI $5 paused, Ready Player Me dead, AISStream dead,
NYT closed, museaicodes.com don't mess with it.

## What to build next (in order)

1. Dated Deploy Preview probe huggingface.models (catalog only).
2. Bot Operations chat proper: selectable bots, STAR default,
   voice/text call switches active bot at top across screens,
   group chat, phone/PC/tablet Muse-app look finish. Simulated/
   on-device labelled until inference routing authorized.
3. Continue free brains + keys queue one card at a time,
   email-check-first rule above, email-only-or-skip.
4. Promotions/rechecks above; provider triage to 2,100.
5. Save every new head leg by leg (below), naming done/not done.

## Rules that never change without Daniel specific yes

Development only; main/PR #1/production frozen; no money/trades/
purchases; seed/private keys never; keys/passwords never in chat,
GitHub, code, screenshots, email — Netlify secret fields / Secure
Vault only, env NAME only in records; one home per key; free only,
card/phone/ID = skip and list; hard API = add next; 80% switch-down,
429/402 hard stop; UNKNOWN quota never spent blind; KEY STORED ->
BACKEND CONFIGURED -> CONNECTION TESTED -> PROVIDER AVAILABLE ->
STAR ROUTING AUTHORIZED; never fabricate live activity/balances/
connectivity; UNKNOWN/NO_DATA/UNMEASURED never zero; test, fix CI,
push to development automatically, report exact head + CI state;
short plain one-chat-box messages, Daniel only taps.

Full API rules: docs/API-RULES-AND-TO-GET-2026-12-28.md.

## Save legs for this build

Filled in the save record sent with this build (email/Drive/
OneDrive/GitHub). Never claim all saved until every leg verified:
GitHub development push, Google Drive exact code, OneDrive exact
code, email records to Danieljrich169@gmail.com,
jaybeee709@gmail.com, jaybeee7095@outlook.com.
