# MTI6-GTADWIY-COCKPIT — HANDOFF 2026-12-13 NIGHT (SELF-CONTAINED)

> Owner instruction (Daniel, Dec 13, 2026 ~9:00 PM EST): build until ~97% usage, then STOP and
> save a complete handoff everywhere so the next bot/chat picks up from repo/Gmail/Drive alone.
> **This document is written for a fresh chat with ZERO prior context.** Read it fully before acting.
> Earlier same-day handoff: `docs/HANDOFF-2026-12-13.md` (state at head 59a20ac). This night
> addendum supersedes it for current state; standing laws there and below both apply.

---

## 1. What this project is

MTI6-GTADWIY-COCKPIT is Daniel's personal "living command world" platform: World Globe /
World Engine Map as home, a separate crypto-only Crypto Globe with 58 gamified DEX/Crypto
screens around it, Earnings World (a category filter over the master map, no second map),
Bot Operations, STAR (the main persistent named assistant — **male, he/him**, his face is
Daniel's own portrait), and 12 canonical Tribe principal bots. React 18 + TypeScript + Vite +
Tailwind in `src/`; vanilla `js/` tree remains as data/logic layer; Expo React Native app in
`mobile/` (dedicated phone app; tablet gets the same setup as mobile). Netlify builds
`npm run build`, publishes `dist/`.

**Canonical Tribe principals (permanent identities; roles are assignments only):**
JUDAH, REUBEN, GAD, ASHER, NAPHTALI, MANASSEH, SIMEON, LEVI, ISSACHAR, ZEBULUN, JOSEPH, BENJAMIN.
Angels are a separate registry, never Tribe members; approved only: MICHAEL, GABRIEL, RAPHAEL, URIEL.

**Counts (never collapse):** DEX/Crypto screens **51/58 live + 7 structured**; interaction
modes (Automatic/Manual/bot-assisted) on **31** screens; bots present **58/58**.

## 2. Repository state (verified live Dec 13, 2026 ~9:05 PM EST)

- **Repo:** `jaybeee709-droid/MTI6-GTADWIY-COCKPIT` — GitHub is the source of truth.
  A lookalike repo `Daniel57930/MTI6-GTADWIY-Cockpit` exists and is **NOT** the project. Never use it.
- **development head:** `0459b47d1d566a356662600d0a8cfc2edfb1375f` — Mission Control bunch
  integration (see §3). This handoff file lands in the commit immediately after it; if the
  development head you see is one commit past 0459b47 and its message is this handoff, that
  IS the current head. Always re-verify head before building; sibling tracks may push meanwhile.
- **main head:** `f785c45aa2cd27a59e1900630818836dc1e9ed78` — **UNTOUCHED** (initial PWA shell).
  Netlify production serves main. **Never merge to main, force-push, reset, or recreate the
  repo/project without Daniel's explicit specific authorization.**
- **PR #1:** OPEN, development → main, "do not merge yet". **DO NOT MERGE.**
- **Deploy Preview #1** (development, React app): https://deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app/
  Production: https://mti6-gtadwiy-cockpit.netlify.app (main, old shell only).
- Repo was reported public; Daniel ruled: do NOT change visibility yet, keep flagged.
- One development branch only. Clone it, build in the clone, push back into that same
  development after each verified package. No parallel development lines.
- `feature/wallet-infrastructure-phase-1`: preserve exactly as-is, never integrate
  (its tip blanks all styling). Do not delete/merge/cherry-pick/rebase/reset it.

## 3. What landed tonight (Dec 13, 2026)

| Head | What |
|---|---|
| `41c6710` | Evening integration: Hard Assets + Coinbase prep, World Engine Map + Immersive Stores + mobile, Wallet Strategy A–D. Verified tsc/build/smoke 88/88. |
| `a1ce889` | Universal Dashboard + Earnings Sitemap + Bot Verification Pipeline + Bot Expansion Engine + Earnings Expansion doctrine + mobile/tablet. Verified dashboard 42/42, sitemap 57/57, verification 34/34, expansion 25/25, tsc, build, smoke 88/88. |
| `0459b47` | **Mission Control bunch** (this night): all 4 tracks below, integrated on a1ce889, 17 files. Verified: mission-ui 26/26, property-discovery 42/42, doctrine 61/61, core 28/28, tsc clean, build green, route smoke 88/88. |

### Mission Control tracks (all landed in 0459b47)

- **Track B — UI screens** (local commit `a1fae73`, clone `~/workspace/mission-20261213-ui`):
  full-screen `src/worlds/MissionControlPanel.tsx` + Sovereign Campus program, mounted in
  Settings (`src/worlds/OtherWorlds-settings.tsx`). **See it: Deploy Preview → Settings →
  "Mission Control" tab.** Test `scripts/mission-control-ui-test.mjs` 26/26.
- **Track C — Property Discovery** (local `a26a5bf`, clone `~/workspace/mission-20261213-discovery`):
  `packages/knowledge-data/src/property-discovery.ts`, `src/property-discovery.ts`,
  `docs/PROPERTY-DISCOVERY.md`; candidate model UNKNOWN-unless-sourced, qualitative suitability
  bands, acquisition phases 1–11 with Daniel-only purchase, Roam simulation/NOT_CONNECTED,
  map seam NO_PINS. Test 42/42.
- **Track D — Doctrine + mobile** (local `9cd131d`, clone `~/workspace/mission-20261213-doctrine`):
  `docs/MISSION-CONTROL.md` (Life OS / Dream Engine / Discovery World, goals = missions,
  $3,000,000 Sovereign Campus LOCKED trigger, FL/TX land, campus phases 1–9, LIVE vs STRUCTURED
  vs PLANNED vs NOT_CONNECTED honesty table), Expo panel `mobile/src/components/MissionControlPanel.tsx`
  + `mobile/src/data/missionControl.ts` in Operations, phone = tablet. Test 61/61.
  Mobile tsc not runnable (mobile deps absent — pre-existing, not a regression).
- **Track A — Core engine** (local `01224d7`, clone `~/workspace/mission-20261213-core`):
  `packages/knowledge-data/src/mission-control.ts`, `src/mission-control.ts`; living
  missions/goals, Dream Engine, $3M Sovereign trigger, equipment states, bot guardrails,
  AI Help advisor. Execution DISABLED, wealth UNKNOWN until verified recorded. Test 28/28.
- Integration clone: `~/workspace/mission-20261213-integrate` (local head `6711d79` =
  a1ce889 + B + C + D + A cherry-picks; pushed to GitHub as snapshot commit 0459b47).

**Known seam (next step, not done):** Track B UI reads `src/mission-control-data.ts` and has a
seam comment for the Track A contract (`src/mission-control.ts`). Swap B onto A's contract only
if trivial/safe with tests green; otherwise keep both and record. Do not break the screen.

## 4. Held / unknown — check before assuming

- **DEX 58 immersive screens:** a sibling coordinator was working this in parallel tonight.
  Its status is **unknown to this handoff** — check the repo (development head + recent
  commits) before starting DEX-screen work; never overwrite sibling work. Fetch latest
  origin/development and stack cleanly.
- Nothing else from the Mission Control bunch is held: A/B/C/D all landed.
- Master Directive archive pending: `MTI6-CRYPTO-WORLD-MASTER-DIRECTIVE.md` (held in Canvas)
  to be dropped into development + OneDrive once Daniel provides the file. Not yet received.
- USE-AI spec set still open: decisions A1–A4 and the crypto-branches.js revision track
  (35-record stale candidate vs accepted 41-record configuration). Read the plan doc before building.
- Duplicate network/protocol line in Universal Search = its own reconciliation item; do not
  redesign Universal Search inside other packages. IndexedDB stays v3 (v4 design only).

## 5. Reserved gates — Daniel's explicit specific decision required, always

PR #1 merge / main / production deploy · financial execution (any signing, sending, trading) ·
repo visibility change · destructive operations · Entity Batch C freeze · IndexedDB migration
past v3 · provider credentials/connections · Netlify changes · paid subscriptions.
Daniel's blanket "build nonstop / don't ask, just do it" authorizations apply to **development
building only** and never lift these gates. Any AI chat Daniel uses may build on development
(any-chat authorization, `docs/BUILD-AUTHORIZATION-2026-11-28.md`).

## 6. Standing laws (summary — full detail in docs/ and prior handoff)

- **Truth discipline:** never fabricate live bot activity, earnings, balances, trades,
  transactions, security events, network/API/deployment status, or telemetry. Demo/simulated/
  display data must stay distinguishable from genuinely live data. **UNKNOWN is never zero**
  (a reported zero is valid only if actually measured). **No 0–100 scores** — qualitative
  bands or UNKNOWN. Imported records stay UNVERIFIED until evidence promotes them; identity
  needs network-qualified anchors + provenance, never name/ticker matching alone. Frozen
  datasets are never silently edited — data changes return for a new owner freeze.
- **Bots prepare, Daniel signs.** STAR/Tribe bots never spend, sign, complete purchases, hold
  keys/seeds, or move money. Wallet ladder MONITOR → ANALYZE → RECOMMEND → PREPARE → OWNER
  APPROVAL → EXECUTE, with EXECUTE not enabled. DEX-only, account-free, no-KYC trading leg;
  paper practice first. **Profits rule:** money/metals sent to Daniel come only from profits;
  he loses money only by spending it.
- **Lawful acquisition only:** official sources first, provenance on every record; no CAPTCHA/
  auth/paywall bypass, ToS evasion, or private harvesting.
- **Secrets:** never in frontend JS, git, IndexedDB, localStorage, logs, docs, or chat.
  Secret-bearing calls go CLIENT → MTI6 PROXY → protected env secret → PROVIDER. Key values
  are never shown; report where a key lives, never its value.
- **Colour law:** green #32D74B = profits/gains, verified stream, executed transaction, optimal
  health; absence states (UNAVAILABLE/NO_DATA) never render green; red only for
  CONFIRMED-and-active critical alerts. STAR launcher: purple idle, electric blue active, red urgent.
- **APIs:** free-first, keyless-first, exact cost classes (never blanket-label "free keyless"),
  provider → federation → health → cache → permission → World Engine → STAR, keys never in
  browser, fallback ends in cached/last-verified or honest NO_DATA with source label.
  Before any provider signup, check whether Daniel already has an account (reuse, never duplicate).
- **Save everywhere:** after each completed + verified milestone pushed to development, refresh
  the Drive backup set + email manifest/handoff (see §8). **Old backup sets are recovery
  points — never trash them on rotation.** Remove a set only if corrupted/duplicated/identical.
- **Verification honesty:** read smoke/test output text directly (e.g. "88/88 checks passed");
  `cmd | tail` masks exit codes. Verify code claims against the current branch before stating them.

## 7. Daniel-only queue (human steps — bots prepare, Daniel acts)

1. **Coinbase:** check for an existing account first, then KYC/card setup for Coinbase Card
   (NY route). Nothing started yet.
2. **LI.FI / OpenAQ:** verification clicks in his email.
3. **Relay:** code/password step.
4. **NASA FIRMS:** key placement (Netlify env, via secure flow — never in chat/git).
5. **Helius:** key was rejected live as a bad paste — clean re-copy needed before any live claim.
6. **Azure / Oracle / Google Cloud:** card-verification steps held (Oracle tenancy `jaybeee709`
   signup held at declined card; Google project MTI6 has no billing/VM; Azure reached card form,
   held). No VM exists on any of them — never claim one. Six-VPS plan stands (4 Oracle family
   accounts + 2 Google, each owner's name/consent, failover 1→4/2→5/3→6).
7. **Wallet:** none chosen/connected yet. Strategy: hardware Vault (Ledger/Trezor) for cold
   storage; one EVM wallet (Rabby recommended) + one Solana wallet (Phantom/Backpack); all bots
   read the same approved public addresses. Daniel connects and provides public address.
8. **Expo:** sign-in (no paid plan) before Galaxy A14 5G `com.mti6.cockpit` dev-build proof.
9. **OneDrive:** Microsoft sign-in (no connector; saved vault password is outdated — refresh
   via Secure Vault card). OneDrive backup leg outstanding until then.
10. **Anthropic funding: EXCLUDED** by Daniel — replacement key sits in Netlify but account has
    $0 credits/no payment method; old keys stay unrevoked until a funded test passes. Do not fund.
11. Owner lock (app password + Google sign-in) stays inactive until building is finished.
12. Preview Google/app-password sign-in when he is ready.

## 8. Where everything is saved

- **GitHub:** this file `docs/HANDOFF-2026-12-13-NIGHT.md` on development (commit right after
  `0459b47`); prior `docs/HANDOFF-2026-12-13.md`; doctrine `docs/MISSION-CONTROL.md`,
  `docs/PROPERTY-DISCOVERY.md`.
- **Google Drive:** folder "MTI6-GTADWIY-COCKPIT" — Current `1XLWIiKhMdmw7wTwN3HVYJE1DoS-WyZ9Y`,
  Recovery Points `1gp-FaobtcI49Ekp8dJtwdGx8_eEsvdcv` (parent folder id
  `1jtZFPA9uhllne6jxDP7mOrG2NI8ceWEf`). Fresh set at the night head: full-history git bundle +
  development source snapshot + papers + `BACKUP-MANIFEST` + `START-HERE` handoff with SHA-256s;
  prior Current set moved intact to Recovery, never trashed. Exact set names/hashes are in the
  manifest inside the set and in the backup email.
- **Gmail:** to `jaybeee709@gmail.com`, subject contains "MTI6 backup" + night head — carries
  ONLY the manifest + handoff .md (Gmail blocks .bundle/.zip attachments; a "Sent" receipt is
  not delivery proof — check for Mail Delivery Subsystem bounces).
- **Local staging:** `~/workspace/backups/`; track clones in §3.
- **OneDrive:** outstanding (Daniel Microsoft sign-in, §7.9).

## 9. Verification commands (run in a development clone with node_modules)

```bash
node scripts/mission-control-ui-test.mjs        # expect 26/26 passed
node scripts/property-discovery-test.mjs        # expect 42/42 passed
node scripts/mission-control-doctrine-test.mjs  # expect 61/61 passed
node scripts/mission-control-test.mjs           # expect 28/28 passed
./node_modules/.bin/tsc --noEmit                 # expect exit 0
npm run build                                   # expect built, exit 0
node scripts/route-smoke-test.mjs               # expect 88/88 checks passed
```

Read the output text itself; do not pipe through `tail` and trust the chain.

## 10. Next build order (screens first)

1. Re-verify development head; check DEX-58 sibling status in repo (§4). Stack, never overwrite.
2. Mission Control seam: swap Track B UI onto Track A contract if trivial/safe (§3), tests green.
3. DEX 58 immersive screens: finish remaining 7 structured → live honestly (51/58 → 58/58 only
   with real wiring; never fake-live). Selected screen pops large center; sub-layers pinnable.
4. Daniel-only queue support (§7) as he clears steps — prepare everything, he clicks/signs.
5. Continue consolidated roadmap in owner priority order: World Globe, Crypto World, Bot
   Operations, STAR, Encyclopedia, Asset/Network/Wallet/Opportunity Intelligence, Cost/Risk,
   Security/Angels, World Engine relationships. Workflow: MAP → REVIEW → AUTHORIZE → BUILD →
   VERIFY PREVIEW → CONTINUE. Report each landing with head, counts, main-untouched.
6. After every verified milestone: save everywhere (§8). Stop at reserved gates (§5).

*End of night handoff. Next bot: you have everything you need. Build on development, keep main
untouched, keep the truth discipline, and save everywhere as you go. — Dec 13, 2026 night*

---

## ADDENDUM Dec 13 ~9:42 PM EST — Earnings Immersive bunch A–D LANDED (screens first)

Daniel 9:21 PM: proceed despite check, screens first, show preview before 97%, build/push/save.
Daniel 9:34 PM expansion (Earnings World Engine bigger: zoom ladder, pin types, discovery
colours, intelligence bands, ecosystem, scanner, lawful bot discovery; plus upgrade badges /
build-ourselves / discovery feed / scan list) = **Track E, building in parallel, additive**.
A–D were NOT delayed for E. At A–D landing, Track E (`~/workspace/trackE-earnings-20261213`)
was a partial tree (docs/mobile/packages/scripts/src, no git) — **NOT ready, NOT integrated**.
Integrate E next as a follow push once its track reports verified; re-verify development head first.

**development head now: `29d285c13bf77edf407dd27019e0413515291882`** (main `f785c45` untouched, PR #1 do-not-merge).
Sequence from `63c4c16`: A `14e9379` shell (26-screen registry, smaller World Engine Map centre,
stars around, immersive pop; tests 33/33, icons/* 0-byte prebuild artifacts excluded) →
B `5f44f9b` screens (17 STRUCTURED: Shopify/Amazon/Temu watch UNVERIFIED, Gold/Gems/Diamonds,
Mobiles, Rentals hub+9; 31/31) → C `ffbca7b` ventures (6 ventures, 12 missions, 68 to-dos; 27/27)
+ merged mounts (EarningsWorld: shell first, then ventures + screens panels; knowledge-data
exports earnings-immersive/screens/ventures; mobile EarningsScreen immersive+ventures) →
D `29d285c` mobile (Expo phone=tablet immersive panel + preview/handoff doc; 15/15, mobile tsc clean).
Each track verified tsc clean / build green / route smoke 88/88 in its own clone before push;
integration was path-restricted snapshot pushes (fresh-clone copy was EPERM-blocked by the
execution-risk check — Daniel had already said proceed despite check for this bunch; the
0-byte `~/workspace/earnimm-20261213-integrate` tree is NOT a usable clone, ignore/delete later).
Counts preserved: **51/58 live + 7 structured, modes 31, bots 58/58**, canonical 20 untouched,
NO_PINS unsourced, no scores/fake data/execution/signing/spending.

**Preview navigation (exact taps):** open Deploy Preview #1
https://deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app/ → tap **Earnings World** →
smaller World Engine Map in centre with screen stars around it → tap a star/screen → it pops
large centre (immersive); scroll below for full D4 map, Ventures, Hard Assets, Screens panels.
Phone/tablet: same preview URL in browser (tablet = same setup as phone), or Expo app →
Earnings tab → immersive panel under the truth block, tap a grouped star for detail.

**Next:** (1) Track E follow integration when verified. (2) DEX58 held structured-7 (`20af7ad`,
sibling check-repo) — never overwrite; sequence after re-verifying head. (3) Daniel-only queue:
preview Google/app-password sign-in, Expo sign-in, Oracle/Google/Azure card steps, Coinbase Card
setup, OneDrive Microsoft sign-in (vault password outdated — refresh via Secure Vault card),
Helius clean re-copy, Anthropic funding. Bots prepare; Daniel signs/pays/approves.
