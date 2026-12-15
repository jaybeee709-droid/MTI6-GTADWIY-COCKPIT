# MTI6 Roadmap & Decision Log — 2026-12-14

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Dated decision/roadmap log for the Dec 14, 2026 build day. Grounded in
verified commits and owner rulings recorded that day; anything not yet
integrated and verified is marked **IN FLIGHT**, never landed.

- **Base for this log:** `f37a53f` on `development`
  (`7 Angels approved + DEX58 opportunities/risk live (53/58)`,
  Dec 14, 2026 17:04 EST).
- **Main:** untouched. **PR #1:** open, not merged.
- **Status legend:** `LANDED` = committed to `development` and verified ·
  `IN FLIGHT` = ordered / being built, not integrated · `OPEN` = awaiting
  an owner ruling · `HOLD` = deliberately paused by standing decision ·
  `RESERVED` = owner-only gate, never covered by a blanket mandate.

## 1. Blanket build mandate (Dec 14, 2026) — LANDED as governing rule

Owner's words:

> "Do what u think is great Smart intelligently then u review for mistakes
> fix then push to development. BUILD everything in parallel except
> fetching the apis and wallets we need but build the pipelines for the
> apis and the rest of the wallet stuff EVERY APPROVAL APPOVE."

What it authorizes:

- Parallel build lanes on **`development` only**.
- Muse reviews its own work, fixes mistakes, verifies
  (compile / build / smoke / rendered check), then pushes to
  `development` and gates the Deploy Preview.
- API and wallet **pipelines/seams** are built; the keys and wallet
  connections themselves are not fetched or connected under this mandate.

What it does **not** lift — reserved gates stand:

- No push to `main`, no PR #1 merge, no production deploy.
- No financial execution: `CAN_EXECUTE = false` stands. No live
  send/swap/bridge/stake/lend/borrow/farm/claim/allowance/contract-write/
  cash-out, no signing, no wallet creation, no key placement.
- No credentials/connections: API-key fetching and wallet connection stay
  owner-only.
- No IndexedDB bump past v3 (a v4 store needs its own migration proposal).
- No repo-visibility change, no paid subscriptions.
- Batch C freeze stands; no Batch D/E.

Honesty rules are unchanged by the mandate: no fabricated live data,
`DISCOVERED ≠ VERIFIED ≠ SUPPORTED ≠ TRANSACTIONALLY_AUTHORIZED`, truth
states `LIVE/FRESH/AGING/STALE/CACHED/UNAVAILABLE/NOT_CONNECTED/UNKNOWN`,
`UNKNOWN` cost is never silently zero, risk stays multidimensional, and
`WORKERS ACTIVE = 0 / NOT_CONNECTED` until a real runtime with heartbeat
evidence exists.

## 2. What landed Dec 14

### Wave 1 — five lanes, integrated at `0522f92` — LANDED

Base `59e9ac8`. Lane 5 landed first, then the four-lane integration:

- `dcb354f` — Lane 5 Encyclopedia/Globe parity: mobile ranked
  search/facets/detail via the shared explorer, explore selector
  single-home in `packages/knowledge-data`, mobile `NO_FOCUS_RECORDED`.
  Encyclopedia index stands at 2,784 records (28 families, 60 majors,
  334 types, 404 strategies, 1,014 actions, 944 Sub-Action Option B),
  all `UNVERIFIED`, anchor `UNKNOWN`.
- `0522f92` — four-lane integration: Mission Control seam single-source
  **partial** swap; DEX58 structured-7 pipeline bridges (counts stayed
  51/58 live + 7 structured); wallet watch-only pipeline
  (`CAN_EXECUTE=false`, `NOT_CONNECTED`, empty); API Tier 10 panel
  54 → 60 plus 7 keyed seams `NOT_CONFIGURED`.
- Verified combined: `tsc` 0, build green, smoke 88/88, lane tests
  310/310; modes 31, bots 58/58. Preview gate at `0522f92`: new bundle
  serving, 360px zero overflow; Owner lock still ACTIVE, so in-app
  verification from the build side stayed blocked (see §5).

### Wave 2 — six lanes, integrated at `ecf4e55` — LANDED

Owner order Dec 14 ~14:31 EST: "Massive build in parallel." Six lanes
off `0522f92`, combined 46 files:

- DEX58 bridge probes: DefiLlama and GoPlus probed and
  registry-recorded; **neither flipped live** on probe evidence alone.
- API Tier 11 panel 60 → 66.
- Wallet depth: allowance / metadata / NFT / accounting, watch-only.
- Earnings discovery seams (23) plus vault/ventures/STAR summary.
- Globe recorded-focus + Meaning Stars relationships.
- Angels security model: evidence gate + own-records audit.
- Verified combined: `tsc` 0, build green, smoke 88/88, 334 checks.
  Counts 51/58 + 7 structured, modes 31, bots 58/58. Preview gate:
  bundle `index-DH_MwkZm.js`, 360px clean.

### Angels 7 + DEX58 opportunities/risk — `f37a53f` — LANDED

- The seven approved Angels (see §3) wired into the registries and
  panels (68 files).
- DEX58 opportunities/risk flipped live on evidence:
  **53/58 live + 5 structured** (from 51/58 + 7). The remaining five
  stay structured until each earns live status the same way — evidence
  first, never by count pressure.

Backup note: the save-everywhere refreshes that accompanied wave 1 and
wave 2 (Drive Current rotation, email manifest+handoff, OneDrive) were
completed before the save rule changed later the same day (§3). They are
history, not a standing milestone-save practice.

## 3. Owner rulings — Dec 14, 2026

| Ruling | Detail | Status |
|---|---|---|
| Blanket build mandate | Parallel lanes, self-review/fix/verify, push to `development`; API/wallet pipelines built, keys/wallets not fetched (§1) | In force |
| 7 Angels approved | "Its supposed to be 7 angels": MICHAEL, GABRIEL (KJV), RAPHAEL (APOCRYPHA/TOBIT), URIEL (APOCRYPHA/OTHER), RAGUEL, SARIEL/SARAQAEL, REMIEL. Angels are a separate registry, not Tribe members | LANDED at `f37a53f` |
| DEX58 opportunities/risk live | 53/58 live + 5 structured | LANDED at `f37a53f` |
| Save only at 20% usage | Dec 14 16:41 EST: save to repo/email/drives only when Muse account usage reaches 20% of the weekly limit — **no more milestone saves** until he says otherwise. Supersedes save-everywhere-after-each-milestone | In force |
| Gated three opened | Dec 14 17:12 EST: "Open all three gated screens" — identity / gamefi / socialfi. Gate lifted; honest-live wiring authorized (real data or honest `NOT_CONNECTED`, never fake live) | Authorized; wiring IN FLIGHT |
| 20-bot parallel build | Twenty parallel build lanes/bots ordered for the next wave | IN FLIGHT |
| Earnings design ordered | Earnings design lane for the next wave | IN FLIGHT |
| Mining/gift discovery ordered | Mining and gift discovery lanes (discovery = `DISCOVERED`, not verified, not earning claims) | IN FLIGHT |
| DEX mining ordered | DEX mining lane alongside the DEX58 push toward 58/58 | IN FLIGHT |

Also standing from before Dec 14 and unchanged: "I'll just be adding
stuff — add it to the queue too" (additions join the queue, worked in
order), and the open mandate to propose better ideas while staying true
to the current direction — he rules; it does not override standing gates.

## 4. In flight — not landed

Nine parallel lanes were running after the 17:12 EST ruling. None of
this is landed until it is integrated, verified, and pushed as a named
head:

- Earnings design
- Mining/gift discovery
- DEX mining
- Encyclopedia evidence
- Globe / gated-screens prep (identity, gamefi, socialfi wiring)
- API Tier 12
- Mobile parity
- STAR / Bot Ops
- Wallet depth 2 (watch-only; connection stays owner-only)

Plus the wider 20-bot parallel build ordered the same day, of which the
lanes above are the named part. This decision-log lane itself is
documentation only and changes no app behavior.

## 5. Open queue — awaiting owner ruling or owner-only action

| # | Item | State |
|---|---|---|
| 1 | Recall Scope Q3 (worker recall) | Presented Dec 5–6, still unruled. Q1/Q2/Q2a already ruled (own records only; own audit records only, actor or target; approval fields shown as recorded). After Q3, in his order: Q4, Q5, Phase B approval, Comet, Sky, E-Mode, watchlist. A stored cross-holder ref grants no visibility; denials reveal no record identity |
| 2 | Mission Control 6 doctrine divergences | Six doctrine divergences from the Mission Control seam work (partial swap landed at `0522f92`) await owner ruling before the seam is completed |
| 3 | Tanod keep-observing or stop | Probe reported Dec 11: recommendation B, default-OFF fallback candidate, no payment, no activation. Keep-observing-or-stop still unanswered |
| 4 | Logo pick | Concepts 1–4 on the table (Concept 4 = Concept 1 globe + gold STAR in Concept 3's bold cyan ring); size test showed Concept 3 cleanest at 48px. Nothing is in the app; selection/refinement is his next call |
| 5 | Owner-only keys | API-key fetching/placement (incl. keyed seams currently `NOT_CONFIGURED`), key rotation, and any provider connection — his hands only |
| 6 | Owner-only wallet | Wallet connection and anything signing-adjacent — his hands only; connecting never implies signing/transaction/bot-control/treasury/execution authority |
| 7 | Owner lock | Owner lock ACTIVE on the preview blocks in-app verification from the build side; leave-on vs stand-down unanswered |

## 6. Holds — deliberately paused

- **Workforce / Runtime — HOLD.** Single blocker: the WF-1A-3 shape
  evidence (not in this workspace), deciding C1 (canonical worker key,
  `mti6_workers_v1` vs `mti6_runtime_workers_v1` — one key, zero
  aliases) and C5 (mission linkage). No Runtime build, no worker
  spawning, no authorization until that evidence arrives. First worker
  when authorized: parent JUDAH, name Solomon, one worker, MANUAL,
  deterministic, archive-only, fail-closed. Tool Router Step 5 stays
  **BLOCKED** (missing dependency), which is not the same as Hold.
  The workforce hold does not stop other lanes, and other-lane progress
  does not thaw the hold.
- **Phase B (protocol-native supply adapters) — DORMANT.** DefiLlama
  stays the primary supply feed (Phase A); Phase B wakes only on an
  official shutdown date or actual service failure. Resolution order
  native → aggregator → NO DATA. Research/probes (e.g. Tanod) do not
  authorize a Phase B build or activation.
- Also deferred by standing decision: photorealistic avatars,
  voice/camera activation, hundreds of workers, autonomous trading,
  production merges, complex AI orchestration. GTADWIY Game World and
  Whole-Web Earning remain later phases. Emergent lane: paused, "Do
  nothing with Emergent" — not re-raised unless he does.

## 7. Next build order — toward 58/58

DEX58 stands at **53/58 live + 5 structured** at `f37a53f`. The road to
58/58 is evidence per bridge, not a bulk flip:

1. **Finish and integrate the in-flight lanes** (§4) in parallel under
   the blanket mandate: each lane reviewed, fixed, verified
   (`tsc` / build / smoke / 360px rendered check), then integrated to
   `development` as a named head with the preview gated. In-flight work
   is reported as in flight until that head exists.
2. **Wire the opened gated three** (identity / gamefi / socialfi)
   honest-live: real data where a source exists, honest
   `NOT_CONNECTED` / `NO DATA` where it does not.
3. **Probe the remaining 5 structured DEX58 bridges** one by one
   (the wave-2 pattern: probe → registry-record → flip live only on
   evidence, as opportunities/risk earned it at `f37a53f`). Target:
   58/58 live + 0 structured, with modes (31) and bots (58/58) never
   collapsed into the bridge count.
4. **DEX mining + mining/gift discovery** feed the opportunity pipeline
   as `DISCOVERED` records; nothing is presented as verified or earning
   without evidence, and `PREPARED` remains the terminal opportunity
   state — no execution path opens.
5. **Earnings design → build** through the same pipeline (design first,
   then seams, then honest-live wiring), alongside API Tier 12, mobile
   parity, STAR/Bot Ops, encyclopedia evidence, and wallet depth 2
   (watch-only).
6. **Owner queue in his order** as rulings arrive: Recall Q3 → Q4 → Q5
   → Phase B approval → Comet → Sky → E-Mode → watchlist; Mission
   Control doctrine divergences; Tanod keep/stop; logo pick. Keys,
   wallet connection, and the Owner lock move only by his hand.
7. **Saves:** only at 20% weekly usage (§3), not per milestone, until
   he changes the rule.

Standing pipeline for everything above: Idea → Spec → Review → Build →
Local Verification → Owner Review → Push → Preview Verification →
Gates → Freeze — with the Dec 14 mandate moving review/fix/verify/push
for `development` lanes to Muse, and every reserved gate (§1) still
requiring his specific decision.
