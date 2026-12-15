# MTI6-GTADWIY-COCKPIT — START HERE 2026-12-14 (SELF-CONTAINED)

> **This document is written for a fresh chat / bot with ZERO prior context.**
> Read it fully before acting. It is the pickup handoff as of 2026-12-14,
> grounded in the verified facts below. Earlier handoff for format and
> history: `docs/HANDOFF-2026-12-13-NIGHT.md`. Where that file and this
> file differ on current state, this file supersedes it; standing laws
> in both apply unless an owner ruling below says otherwise.
>
> **Always re-verify the live development head before building.** Sibling
> lanes may have pushed since this file was written. A head recorded here
> is a fact at writing time, not a guarantee of the current head, and not
> an approval for anything.

---

## 1. Repository state (verified at writing)

- **Repo:** `jaybeee709-droid/MTI6-GTADWIY-COCKPIT` — GitHub is the source
  of truth for verification, not any AI worker's memory or sandbox.
- **development head:** `f37a53f`
- **main head:** `f785c45` — **UNTOUCHED.** Never merge to main,
  force-push, reset, or recreate the repo without the owner's explicit,
  specific authorization naming that action.
- **PR #1:** OPEN, development → main, **unmerged**. **Never merge PR #1
  without the owner.** A merge needs conflict resolution and the owner's
  own-word decision; broad build language does not authorize it.
- **Deploy Preview:** https://deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app/
  The URL is constant across pushes; only the head behind it changes.
  After every development push, resend this link in plain copy-paste form
  with the new head noted.
- **Owner lock: ACTIVE** on the preview. It blocks in-app verification
  from outside; do not claim in-app behaviour was verified while the lock
  blocks it. Whether it stays on or stands down is an owner-only decision
  (see §6) — leave it as found.

## 2. Counts (never collapse, never round up)

- **Screens: 56/58 live + 2 structured.** The 5 structured screens are:
  encyclopedia, globe, identity, gamefi, socialfi.
  STRUCTURED is not LIVE — never report 58/58 live until each screen is
  honestly wired with real data.
- **Interaction modes:** on **31** screens.
- **Bots present: 58/58.**
- **Angels: 7 approved** (owner ruling, Dec 14, 2026). Angels are a
  separate registry, not Tribe members.
- **API panel: 72 keyless + 7 keyed seams.** A keyed seam is a prepared
  pipeline, not a connected provider — never report a seam as live
  without a key placed by the owner and verified evidence.
- **Encyclopedia: 2,784 records, all UNVERIFIED.** Imported records stay
  UNVERIFIED until evidence promotes them. Never re-import blindly or
  regenerate IDs; inspect current HEAD before touching canonical data.

## 3. Owner rulings — Dec 14, 2026

1. **Blanket build mandate, development only.** Build in parallel lanes
   on development; the assistant reviews, fixes, verifies, and pushes to
   development. This mandate does **not** lift any reserved gate in §4.
2. **Save-everywhere ONLY at 20% usage.** No milestone saves. Do not run
   a save-everywhere backup refresh after each landing; save only when
   usage reaches 20%, per the owner's standing rule.
3. **The gated three are OPENED** — identity, gamefi, and socialfi —
   ruled Dec 14, 2026 at 17:12 EST. Honest-live wiring landed in the
   Dec 14 evening integration stack (Lane J): counts are now
   **56/58 live + 2 structured** (globe, encyclopedia RECORDED_ONLY).
4. **20-bot parallel build.** Work proceeds in many parallel lanes.
   Parallel tracks are fine; each build still goes through the standing
   pipeline (§7) and stacks cleanly on the latest development head —
   never overwrite sibling work.

## 4. Reserved gates — owner's explicit specific decision required, always

None of the following is authorized by the blanket build mandate, by
"build everything" language, or by progress in other lanes. Each needs
the owner's own-word decision naming that exact action:

- **main / PR #1 merge** (and any production deploy).
- **Financial execution / signing** — `CAN_EXECUTE = false`. No live
  send / swap / bridge / stake / lend / borrow / farm / claim /
  allowance / contract-write / cash-out, no signing, no live pilot.
  Bots prepare; the owner approves and signs. Connecting a wallet never
  implies signing, transaction, bot-control, treasury, or execution
  authority.
- **Credentials / API-key fetching** — fetching, creating, or placing
  provider keys is owner-only (see §6). Build the pipelines and seams;
  do not fetch the keys.
- **Wallet connection** — owner-only. Build watch-only / read-only
  pipelines; do not connect a wallet.
- **IndexedDB past v3** — the database stays at v3. A new store needs a
  separate v4 migration proposal and owner approval, never an automatic
  version bump.
- **Repo visibility** — do not change it.
- **Paid subscriptions** — do not start any.
- **Batch C freeze** — do not freeze it without the owner.

## 5. Holds — do not build past these

- **Workforce / Runtime: ON HOLD** pending the **WF-1A-3 shape
  evidence**, which is not in this workspace. No Runtime build, no
  worker spawning, no workforce implementation until that evidence
  arrives and the owner authorizes it. The hold applies to the workforce
  lane only — it does not stop other lanes, and other lanes' progress
  does not thaw the hold.
- **Phase B supply feed: DORMANT.** Protocol-native adapters stay
  dormant until an official shutdown date or an actual service failure
  of the Phase A aggregator. Research and observation only; no Phase B
  build, migration, or fallback activation.

## 6. Owner-only queue (bots prepare, owner acts)

1. **7 API keys into Netlify env** — the keys for the 7 keyed seams
   (§2) are placed by the owner in the Netlify environment, never in
   chat, git, frontend code, or storage. Until then those seams stay
   honestly NOT_CONNECTED / unavailable, never fake-live.
2. **Register public wallet address** — the owner provides / registers
   the public address for watch-only reading. No wallet connection or
   signing authority comes with it.
3. **Owner lock: leave-on vs stand-down** — the owner's call (§1).
   Unanswered at writing; do not change the lock state.
4. **Anthropic key rotation before Dec 18** — rotate in the Anthropic
   Console directly, before the Dec 18, 2026 expiry. Never use emailed
   links for account changes.

## 7. Standing laws

- **Honesty, everywhere.** No fabricated live data, geography, worker
  counts, balances, earnings, or activity. **UNKNOWN is never zero** —
  an unavailable value is reported as UNKNOWN / NOT_CONNECTED /
  UNAVAILABLE, never silently substituted with 0, and an unknown cost
  is never silently zero. Never claim LIVE without evidence.
  DISCOVERED ≠ VERIFIED ≠ SUPPORTED ≠ TRANSACTIONALLY_AUTHORIZED.
  Truth states: LIVE / FRESH / AGING / STALE / CACHED / UNAVAILABLE /
  NOT_CONNECTED / UNKNOWN. Risk is multidimensional — never one
  unexplained score. TESTNET / DEMO / REAL stay separated.
- **Secret wall (absolute).** No seed phrases, private keys, wallet
  passwords, signing secrets, or exchange/provider secrets in frontend
  code, GitHub, IndexedDB, localStorage, logs, docs, or memory. Report
  where a key lives, never its value. Secret-bearing calls go through
  the proxy with the secret in protected env, never in the browser.
- **Colour law.** Black / navy / deep blue / electric blue / cyan / dark
  metallic silver base; purple = Bot Ops / AI, gold = value / treasury,
  green = verified, amber = caution, orange = high warning, alarm red
  **only** for a verified, confirmed-active alert. Absence states
  (UNAVAILABLE / NO_DATA) never render green.
- **Standing pipeline, every build:**
  **Idea → Spec → Review → Build → Verify → Owner Review → Push →
  Preview Gate → Freeze.**
  Nothing important is pushed just because it builds. Under the Dec 14
  blanket mandate the review / fix / verify / push steps for
  development lanes sit with the assistant; the reserved gates in §4
  still stop for the owner's specific decision.
- **Verification honesty.** Read test / smoke output text directly; a
  pipe through `tail` masks exit codes. Verify code claims against the
  current branch tip before stating them — a commit's diff alone does
  not prove a rule is still present at the tip. A 360px live preview
  check is a real rendered datapoint, not a code assumption; every
  verification record names (1) the slot used, (2) the store state
  observed in-window, and (3) whether the profile is persistent or
  freshly created. A new window is not a fresh profile.

## 8. How to pick up from here

1. Re-verify the live development head and check for sibling pushes
   since `f37a53f` before starting; stack cleanly, never overwrite.
2. Check whether the gated-three wiring (identity / gamefi / socialfi,
   §3.3) has landed since `f37a53f`; update the §2 counts only on
   verified evidence, screen by screen.
3. Build in parallel lanes under the blanket mandate (§3.1, §3.4),
   through the pipeline (§7), development only.
4. Stop at every reserved gate (§4) and hold (§5). Prepare everything
   in the owner-only queue (§6) so the owner only has to click / sign /
   place keys.
5. Report each landing with: new head, counts (§2 format), preview link
   (§1), and main untouched (`f785c45`).
6. Save everywhere only at 20% usage (§3.2) — not per milestone.

*End of START HERE. Next bot: you have everything you need. Build on
development, keep main and PR #1 untouched, keep the truth discipline,
and stop at the gates. — Dec 14, 2026*
