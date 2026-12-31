# MTI6 — What we need to get (deep research, 2026-12-30)

Owner direction Dec 30, 2026: "Go in depth with the research to know what
we need to get family." This is the categorized get-list: provider, why,
free/paid exact, owner tap needed, order/priority, already-have vs need.
No secret values anywhere in this file — env NAMES only. No price is
stated without a dated source cited at the end; where sources conflict,
that is said plainly and the item is verify-in-console before any step.

State audited: development `dd0578a` (Dec 30, 2026 evening), main
`f785c45` untouched, PR #1 HOLD, financial execution DISABLED.
Counts at audit: providers 966 / 2,100 (shortfall 1,134), hookup methods
113 in 14 categories, connector profiles 107 (14 seed + 93 batch 1),
gateway 198 actions / 134 families, matrix 173 rows (Dec 29 integration),
bot tick frozen at 1648 (LOCKED, auth good), Secure Credentials panel in
Bot Operations + Settings showing credentials + all 113 hookups grouped
by category with provider/runtime/rate-limit fields (limitLeft UNKNOWN
until measured — never invented, never zero).

Rules that govern every row below (standing): free-first, keyless-first,
email-only-or-skip; card/phone/ID/KYC steps are Daniel's own tap in the
provider form, never chat; check existing account (incl. second Gmail)
before any signup, no duplicates; 429/402 = hard stop, no retry, no
auto-upgrade; one dated probe, promote only to CONNECTION_TESTED;
UNKNOWN is never zero; bots prepare, Daniel approves and signs;
execution stays DISABLED.

---

## 1. Clouds / servers — get in this order

Daniel's agreed sequence (Dec 30): finish Oracle first, then Google,
then Azure, then wire together. No paid service or overage is
authorized by this list.

| # | Provider | Why | Free/paid exact (dated) | Already have vs need | Owner tap needed |
|---|----------|-----|--------------------------|----------------------|------------------|
| 1 | Oracle Cloud (OCI) | Biggest always-free server; backend, databases, bot operations | Always Free Ampere A1: first 1,500 OCPU-hours + 9,000 GB-hours/month = **2 OCPU / 12 GB** total (halved from old 4/24 in Jun 2026 — plan for 2/12, not 4/24); up to 2 AMD micro VMs (1/8 OCPU, 1 GB each); 200 GB block storage total; home region only; idle instances may be reclaimed after 7 days under 20% CPU/network/memory [S1][S2] | **HAVE account**: Cloud Account `Mti6`, username `jaybeee709@gmail.com`, fully provisioned Dec 30 5:30 PM EST. **NEED**: sign-in + MFA completion, console verification (tenancy, home region, free-tier state), then VM creation decision | Password + MFA tap (Mobile App QR or FIDO). VM size/region choice is Daniel's go-ahead; keep A1 total ≤2 OCPU/12 GB or trial-end disable/delete risk [S2] |
| 2 | Google Cloud | AI/data leg, small always-free server, backup/alerting | Free Trial $300 credit / 90 days; Free Tier: 1 non-preemptible `e2-micro` VM/month in us-west1/us-central1/us-east1 only, 30 GB-months standard disk, 1 GB outbound/month; overage on a paid billing account **bills** [S3]. Third-party checks warn external IPv4 ≈ $3.65/month on default config [S4] — verify in console before creating anything | **HAVE**: account `danieljrich169@gmail.com`, billing linked, main project `project-82c72609-36d1-4d85-876`, Compute Engine API not enabled, no VM. **NEED**: exact Free Trial/prepayment terms captured, Daniel decision, then verify billing/trial/VM state | Decide/pay himself if prepayment demanded; exact terms shown first. No paid overage without explicit yes |
| 3 | Microsoft Azure | AI/speech/orchestration leg, spare server | Free account: $200 credit first 30 days; 12 months free amounts incl. 750 hrs/month B1s burstable VM (1 vCPU/1 GB, Linux and Windows listed separately), two 64 GB P6 disks; must move to pay-as-you-go within 30 days to keep 12-month amounts; spending limit starts at credit [S5][S6]. Some current lists name B2pts v2/B2ats v2 instead of/alongside B1s — create from portal Free services page so the free size for the account is shown [S7] | **NEED account completion**: signup under `jonesside21@gmail.com` held at card step Dec 12 (prepaid rejected, generic error on retry); no subscription/$200/VM verified. **NEED after**: verify $200/free tier, small free Ubuntu VM, budget alert, spending protection | Card/identity step himself in secure form. No pay-as-you-go overage without explicit yes |
| 4 | AWS | Parked spare | Free plan active, $100 credits expiring Jun 18, 2027 (recorded Dec 18); fraud-prevention hold needing ID/payment statement | HAVE account, PARKED by Daniel Dec 19, no reminders | Only if Daniel reopens it |
| 5 | Netlify | Gated frontend (already live) | Existing site `mti6-gtadwiy-cockpit`; Deploy Preview edge-gated, old production open (accepted Dec 29 for tick) | HAVE. NEED decision: gate old production separately vs owner-approved production update; PR #1 merge NOT authorized | Decision tap when ready |

Wiring after signups verified (not before): Netlify gated frontend →
Oracle backend/databases/bot ops → Google AI/data → Azure
AI/speech/orchestration; STAR coordinates, Tribe/workers restricted,
Angels monitor, Daniel sole owner. Update Private Multi-Cloud panel
states from verified console evidence only; claim no VM until verified.
Self-hosted Ollama host decision rides on the Oracle VM (see §4).

## 2. API keys queue — 19 items, in order

Source: `docs/API-RULES-AND-TO-GET-2026-12-28.md` + Dec 29 probe records.
One Daniel tap at a time; retire each before showing the next.

| # | Provider | Why | Free/paid | State / need | Owner tap |
|---|----------|-----|-----------|--------------|-----------|
| 1 | Anam | Avatar leg | Free tier recorded; no session/credits spend | Account exists; stored key AUTH_REJECTED; replacement prepared, not created. NEED create/copy → Netlify `MTI6_ANAM_API_KEY` → one catalog probe; old key deactivated only after replacement passes | Create/Copy + paste in Netlify (never chat) |
| 2 | Mapbox | Maps/geocode | Public pk token route | Account exists (Google); token NOT stored; `MTI6_MAPBOX_PUBLIC_TOKEN` absent. NEED existing public pk only, refuse sk/tk; one temporary no-store probe | Consent + place pk token |
| 3 | AssemblyAI | Speech-to-text | Existing key | Key created, NOT stored (0 values). NEED paste into Netlify `MTI6_ASSEMBLYAI_API_KEY`; presence check only, no transcription probe (creates job) | Paste existing key |
| 4 | TomTom | Traffic flow | Free signup candidate | No account on connected records; leg wired, NOT_CONFIGURED. NEED approval, then email-only-or-skip signup | Approval tap; stop on card/phone/ID |
| 5 | Relay | DEX quote observation only | Free key route | Account exists (Google); human checkbox held; quote-only, never signing | Tap human checkbox |
| 6 | NVIDIA | Brain/models | Phone-blocked | SKIP unless Daniel directs phone step; never DOB | Only if directed |
| 7 | SerpApi | Search | Phone-blocked | SKIP unless directed | Only if directed |
| 8 | RIDB / Recreation.gov | Recreation data | Phone-blocked | SKIP unless directed | Only if directed |
| 9 | Finnhub WS relay | Market stream | Existing key recorded | NEED relay deploy step | Approval for deploy |
| 10 | Tailscale | Private device network | Free personal route recorded | NEED device-join | Device-join tap |
| 11 | Coinbase CDP view-only | Wallet/exchange data | Ruling first | Existence unverified; do NOT create/trade | Ruling tap |
| 12 | ArrowSpace | Search artifact | No key | Code artifact only | None |
| 13 | Socket / Bungee | DEX routing affiliate | Approval first | NEED affiliate approval before signup | Approval tap |
| 14 | Uphold | — | Existence unverified | Do NOT create | None until verified |
| 15 | LocationIQ | Geocoding | Free key, conservative 5,000/month governor | Stored; validity unverified. Fresh token to Netlify only if probe fails | Only if probe fails |
| 16 | Cesium ion | 3D tiles | Preview token stored | Production token gated on Daniel yes; dated tiles load owed | Yes/no tap |
| 17 | NewsAPI.org | News | NOT free | SKIP | None |
| 18 | Dune | Crypto analytics | NOT free | SKIP | None |
| 19 | NYT Developer | News | Registrations closed | CLOSED, do not retry | None |

Stored-but-not-proven repairs (Dec 29 probes): DexPaprika 401
(Authorization-header trap; prove via `/usage`), EIA 401, USDA
QuickStats 401 — clean re-copy each; NREL 502 + NASA APOD 502 — code
fix, no Daniel tap; Helius AUTH_REJECTED — clean re-copy; Hugging Face
+ Eden AI catalog answers keyless (`keyProven=false`) — whoami/keyed
proof route, never promote from catalog alone. Dated promotions owed
after authenticated preview access: 8 keyless legs + commons/loc +
17 stored-key good legs (eligible CONNECTION_TESTED, never LIVE).

## 3. Provider census — 966 / 2,100

- HAVE: 966 unique seed providers, shortfall **1,134** to Daniel's
  2,100 unique real providers (no duplicates, no categories/endpoints
  counted as providers). Listing is not connecting.
- NEED: import lanes only, each row with licence/quota/cost/auth
  evidence + dedupe: Mobility Database per-agency feeds, APIs.guru
  per-domain, public-apis, data.gov/EU agencies, camera registries,
  awesome-selfhosted. Seed classes recorded: SELF_HOSTED_FREE 284
  (0 installed — host decision Daniel's, rides on Oracle), 
  KEYLESS_CANDIDATE 222, UNKNOWN_TRIAGE 217, KEYLESS_VERIFIED 88,
  FREE_REGISTRATION_CANDIDATE 52. (Class breakdown summed 960 not 966;
  integrator count pin still owed.)
- Connector profiles: 107 done (14 seed + 93 batch 1, all names
  already in repo, hookup method from the 113, rateLimit UNKNOWN
  honest). NEED: batch 2+ continuing same rules until profiles cover
  the census; 999-profile figure from Dec 30 relay shrinks as batches
  land. Bots' Tool Router grants wait Daniel ruling.
- Free signups still to try email-only-or-skip: Ohio OHGO, NC DriveNC,
  AZ511, Idaho/Alaska 511, Sweden Trafikverket, Korea MOLIT, Canada
  provinces. feratel/Panomax partner applications need Daniel yes.
  Commercial feeds last, only with Daniel specific yes.

## 4. Brains — free-first ladder

HAVE (recorded): STAR local floor (always answers); Groq recorded
live; OpenRouter + Gemini configured; Ollama Cloud key stored +
Dec 29 probe good (`keyProven=true`); Eden AI + Hugging Face key
stored, key unproven. Routing authorization per provider is still
empty — local floor only until Daniel authorizes each provider.
Brain quality NO_DATA until a real measured eval run.

| Provider | Why | Free/paid exact (dated) | Need | Owner tap |
|----------|-----|--------------------------|------|-----------|
| SambaNova Cloud | Fast open models | Standing free tier, no card: 20 RPM, 20 req/day, 200K tokens/day per model (no payment method linked); linking payment moves to Developer tier [S8][S9] | NOT_CONNECTED — best next free brain get: email-only-or-skip signup, key to Netlify by name, dated probe | Human check if presented |
| Mistral La Plateforme | Strong code (Codestral) | CONFLICTING reports Dec 2026: Experiment free tier ~1B tokens/month org-wide, phone/SMS, eval-only, exact limits console-only [S10][S11] vs one Dec 13 audit claiming free API removed, 402 until prepaid [S12]. Verify in console; do not promise free | Account started (verify-email, no key). NEED terms check in console first; skip if card demanded; phone step is Daniel's | Phone/SMS tap if he chooses |
| Cerebras | Wafer-scale speed | **No permanent free tier** (changed Jul 16, 2026): $5 trial credit, 30 days, only after adding verified payment method; then pauses until credits bought [S13][S14]. Repo ladder still says FREE_TIER_KEY — stale, correct it | NOT_CONNECTED. Only get if Daniel accepts payment-method step for a 30-day trial; otherwise park | Payment-method tap + explicit yes |
| Together AI | Open-model hosting | **Not free**: no free credits/trial; first purchase at least **$15** before inference/API keys; later top-ups $5+; prepaid, 402 at $0 [S15][S16] | No account found Dec 30. Daniel decision pending: park free-first vs keep in line/decide $15 later | $15 decision tap; no signup/card before it |
| GitHub Models | Many makers, existing account | Free prototyping candidate; token `mti6-github-models` created Dec 28, placement recorded in env names | NEED token-home ruling + dated probe | Ruling tap |
| Cloudflare Workers AI | Edge models, existing account | Daily free allocation candidate — verify current terms in account | NEED terms/quota check, no new account | None expected |
| Self-hosted Ollama | Endgame private brain, no quota | Free software; needs host | Host decision = Oracle VM (§1) or Daniel hardware | Host choice tap |
| OpenAI | GPT class | $5 prepaid PAUSED by Daniel | Only if unpaused | Explicit yes |
| Anthropic / DeepSeek | — | EXCLUDED by Daniel ruling | Do not create/rotate/retry | None |

## 5. Wallets — prepare-only, Daniel signs

HAVE: Reown/WalletConnect public project ID (read-only connect wired,
breach notice Dec 24 — check team/domains, type dashboard manually);
Swap Desk quote-only; execution DISABLED; bots access zero wallets,
never keys/seeds, never sign. No wallet chosen/connected yet.

| Item | Why | Free/paid | Need | Owner tap |
|------|-----|-----------|------|-----------|
| Rabby (EVM operations wallet, recommended first) | One EVM wallet across Ethereum/Base/Arbitrum/Optimism/Polygon/Avalanche/BNB; transaction simulation | Free download; published 0.25% swap/bridge service fee + gas [S17] | Daniel installs from official source only, creates wallet himself, shares **public watch address only** | Install + create + public address |
| Phantom (Solana wallet) or Backpack | Solana leg | Phantom free download; 0.85% fee on select swaps + network fees [S17] | Same: Daniel creates, public address only | Install + create + public address |
| MetaMask | EVM fallback only if Rabby fails | Free; 0.875% in-app swap fee recorded [S17] | Only as fallback, no duplicate operations wallets | Only if needed |
| Hardware vault (Ledger/Trezor class) | Large/long-term cold storage | Paid hardware — price UNKNOWN here, verify at purchase; profits-only rule | Later, from verified profits only | Purchase decision |
| Coinbase Card (spending leg) | Feel money in hand; NY-viable route recorded Dec 13, recheck terms | Custodial + KYC trade-off vs DEX-only trading | Check existing Coinbase account first (incl. second email), no duplicate | KYC/card steps himself |
| Watch-address wiring | STAR + Tribe read same approved public addresses | Free | Public address + chains from Daniel; dated read-only test | Public address tap |

Never: seed phrase/private key in chat, app, repo, or to bots;
bot signing even with authorization (refused, standing); promised
anonymity — DEX is pseudonymous on public chains.

## 6. Hookups — 113 methods, what "getting" means

HAVE: 113 hookup methods A–F in 14 categories (Web/API 15, Streaming
6, Messaging/IoT 9, Media/Video 12, Geo/3D 3, Transit 1, Identity/Auth
10, Files/Database 7, Social/Federated 4, Industrial/Building 15,
Wireless/Device 12, Transport/Vehicle/Radio 12, Commerce/Wallet 4,
Refused-Insecure 3: Telnet/plain FTP/Gopher), each with provider
name/examples where recorded (14 rows) or honest UNKNOWN (99),
runtime state, rateLimit recorded (10) or UNKNOWN (103), limitLeft
UNKNOWN (113), 429/402 hard stop. Shown in Secure Credentials
(Bot Operations + Settings), masked, no secret input.

NEED to move rows from catalog/seam to wired, in order:
1. Provider profiles per method (batch 2+, §3) so each hookup names
   real providers with auth/cost/rate-limit evidence.
2. Dated probes for seam-built rows (SSE, Webhooks route+secret,
   MCP read-only tool grants owner-gated, SQL SELECT-only, SFTP
   host-key pinning) — each probe dated, CONNECTION_TESTED only.
3. Owner-tap gated rows stay gated: Bluetooth/Wi-Fi chooser per tap,
   no silent scan/background; wallet rows bots-never-sign; Tor onion
   NEVER-fetch.
4. Runtime ledger: measured limitLeft replaces UNKNOWN only from real
   provider headers/usage endpoints, never estimated.

## 7. Platform/data gets (no signup, building lanes)

- Camera gaps: 129 NO_DATA_GAP countries of 179 (12 wired + 28
  catalog + 10 faded); lawful hunts per region/subject (official
  DOT/511, transit, port, airport landside, weather, park, city
  open-data); private/enforcement/credential feeds refused.
- Enterable places: 21 categories; exact only with verified public
  source (VERIFIED), bots build wisely labelled RECONSTRUCTION in
  info, FICTIONAL game-only, private/restricted NO_DATA. Town-by-town
  exterior fill: official-link platforms only (Trulia/HotPads/Zillow/
  Redfin/Realtor/Rentals + international), no scraping, no copied
  photos/prices; floor plan missing → reconstruction labelled.
- Renderer wiring owed: swim character + transport paint on real map;
  dated gateway probes; full sweep; device check on Galaxy A14 5G.
- Tick: identify duplicate `muse-cron` caller and/or read sanitized
  `lastFailure`; success only when tickCount advances past 1648.
  Do not rotate secret without evidence (auth returns 200).
- GitHub repo private: Daniel Google device confirmation, then
  visibility + branch protection/secret scanning if free. Do not
  resubmit rejected password.
- Angel registry 7-vs-4 ruling; Mission Control seam ruling;
  owner-lock activation; Expo sign-in before Galaxy dev-build proof.

## 8. Priority order (one tap at a time for Daniel)

1. Oracle password + MFA → console verify → VM decision (≤2/12 A1).
2. Google exact trial/prepayment terms → Daniel decision → verify.
3. Azure card step (Daniel) → verify $200/free tier → free VM + alert.
4. SambaNova free signup (best free brain get, no card).
5. Anam replacement copy → probe. 6. Mapbox pk. 7. AssemblyAI paste.
8. Rabby + Phantom install (Daniel) → public watch addresses.
9. Together AI $15 decision (park vs keep) — no spend before tap.
10. Mistral console terms check; Cerebras only if trial accepted.
11. TomTom approval/signup; Relay checkbox; Cesium production yes/no.
12. GitHub device confirmation → repo private.
13. Connector profiles batch 2+ / census imports (building lanes, no
    Daniel tap). Camera/exterior/inventory hunts (lawful, parallel).

## Sources (searched Dec 30, 2026)

- [S1] Oracle Always Free Resources (official): https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm?Highlight=alwa
- [S2] Oracle Always Free 2026 limits re-verified Dec 27, 2026: https://freevpslab.com/posts/oracle-always-free/
- [S3] Google Cloud Free Program (official): https://cloud.google.com/free/docs/cdn
- [S4] Google e2-micro re-verified Dec 27, 2026 (IPv4 cost warning): https://freevpslab.com/posts/google-cloud-e2-micro/
- [S5] Azure free account (Microsoft): https://acom-sandbox.azure.net/en-us/free/
- [S6] Azure $200/12-month/B1s summary: https://servernewshub.com/azure-free-vps-2026/
- [S7] Azure free VM size naming caution: https://startupcredits.fyi/blog/azure-free-account/
- [S8] SambaNova free tier 20/20/200K: https://aiforgeguide.com/free-llm-api-free-tier/
- [S9] SambaNova verified Dec 26, 2026: https://appsyouown.com/free-ai
- [S10] Mistral Experiment tier, console-only limits: https://aicost.tools/blog/free-ai-compute-tiers-trials-grants/
- [S11] Mistral free tier eval-only/org cap: https://verna.one/free-llm-apis
- [S12] Mistral free API removed claim, Dec 13, 2026 audit: https://findaitier.com/
- [S13] Cerebras no permanent free tier, $5/30-day/payment method: https://luciqa.com/blog/is-cerebras-api-still-free/
- [S14] Cerebras trial limits checked Dec 28, 2026: https://freeandcheapllm.com/blog/cerebras-api-free-trial-limits
- [S15] Together AI billing (official, updated Dec 29, 2026): https://docs.together.ai/docs/administration/billing
- [S16] Together AI add credits $15 first purchase (official): https://docs.together.ai/docs/administration/credits
- [S17] Rabby/Phantom/MetaMask free + swap fees checked Dec 30, 2026: https://oddsbury.com/posts/best-hot-crypto-wallets/

Repo sources: `docs/API-RULES-AND-TO-GET-2026-12-28.md`,
`src/provider-registry-2100.ts`, `src/connector-profiles-batch1.ts`,
`src/hookup-categories-runtime.ts`, `src/free-brain-ladder.ts`,
`src/wallet-strategy.ts`, Dec 29–30 recorded account/probe states.
Execution DISABLED. No Drive/email save until 97% (owner instruction).
