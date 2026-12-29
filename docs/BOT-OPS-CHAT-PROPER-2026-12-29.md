# Bot Operations chat proper screens — patch-ready spec + skeleton

2026-12-29 America/New_York · Lane B · Base verified read-only:
development `b7c6b151736b094d22c4fa168fbb9d1e97d43c78` (b7c6b15) in
`~/workspace/promote8-20261229`, clean tree, main untouched.
Prep: `workspace/backups/BOT-OPS-SCREENS-PREP-2026-12-29.md`.
**Execution-risk held: nothing in the cloned tree was edited.**
This package is the apply-ready artifact for when the gate clears;
applying it is a development-only commit, never main/PR #1.

## ⚠️ Angels 7 vs approved 4 — discrepancy flagged, identity unchanged

- Tree at b7c6b15: `packages/knowledge-data/src/angel-registry.ts`
  records **7 APPROVED** (MICHAEL, GABRIEL, RAPHAEL, URIEL, RAGUEL,
  SARIEL, REMIEL), citing owner ruling Dec 14, 2026 ("Its supposed
  to be 7 angels"); RAGUEL/SARIEL/REMIEL source book = UNKNOWN.
  `ANGEL_LOOKS` (src/bot-embodiment.ts) derives all 7, RAPHAEL teal.
- Older memory: MICHAEL/GABRIEL (KJV) + RAPHAEL/URIEL (Apocrypha)
  approved; RAGUEL/SARIEL/REMIEL require verification before use.
- Stale comment in tree: `src/worlds/BotTalkFullScreen.tsx` header
  still says "4 approved Angels" while its selector derives
  ANGEL_LOOKS (7) — comment/code mismatch at b7c6b15.
- This package **derives** the Angel group from ANGEL_LOOKS and
  hard-codes neither 4 nor 7 (test asserts separation, not count).
  Daniel decides: confirm 7 (fix stale comment) or revert to 4
  (registry change = its own owner-gated package). Do not silently
  widen or revert.

## Files in this package (copy to same paths in tree when cleared)

| File | Destination | Role |
|---|---|---|
| `src/bot-chat.ts` | `src/bot-chat.ts` | Shared active-bot + thread model |
| `src/worlds/BotChatScreen.tsx` | `src/worlds/BotChatScreen.tsx` | Proper chat screen |
| `scripts/bot-chat-test.mjs` | `scripts/bot-chat-test.mjs` | Source-text checks (house pattern) |
| this file | `docs/BOT-OPS-CHAT-PROPER-2026-12-29.md` | Record + gates |

Verified against b7c6b15 imports: `TRIBE_PRINCIPALS` via
`src/worlds-data.ts` shim → principal-registry; `ANGEL_LOOKS` +
`STAR_LOOK` (pronouns he/him) from `src/bot-embodiment.ts`;
`resolvePrincipalAlias` via `src/principal-aliases.ts` shim
(DAN→MANASSEH); `StarFigure/TribeFigure/AngelFigure` props from
`src/worlds/BotEmbodiment.tsx`; header truth band
`runningIds.length` + NOT_CONNECTED in BotOperations-header.tsx.
Neither destination file exists yet at b7c6b15 (checked).

## Design decisions

1. **Selector**: STAR first/default (he/him, lead), then 12
   canonical Tribe in TRIBE_PRINCIPALS order (JUDAH…BENJAMIN,
   MANASSEH canonical, DAN never seated), Angels as a separate
   labelled group. Roster derived once — no names re-typed.
2. **No wings** on STAR/Tribe/Angels; figures reused as-is;
   regression grep in test.
3. **Group thread**: `group` thread key, STAR seated as lead
   (cannot leave), Tribe join/leave chips, per-bot labelled
   replies. Angels excluded from group roster in v1 (alert role;
   revisit only on Daniel's word).
4. **Honest states**: REMOTE RUNTIME: NOT_CONNECTED chip (never
   green); ACTIVE NOW = measured `ops.runningIds.length` passed
   in, UNKNOWN if unmeasured (never fabricated 0 — measured value
   at b7c6b15 is 0); replies RECORDED_STATE or NOT_CONNECTED
   labelled; owner messages PREPARED only, no EXECUTED state;
   no earnings/balances/trades/telemetry claims.
5. **Voice/text switch — PLANNED only**: Text | Voice·PLANNED
   (disabled) | Group. `setCallMode('voice')` is a no-op and
   persisted voice coerces to text, so no surface can claim a
   live call. Later package wires `listen-once.ts` (mic on Daniel
   tap only) + `voice-profiles.ts speakAs` (talking animation
   only during real TTS) — needs its own authorization check.
6. **Storage**: localStorage `mti6_bot_chat_v1` (principal-
   assignments pattern), sanitize-on-load (unknown ids denied,
   DAN resolved). IndexedDB stays v3. No gateway/proxy, wallet,
   execution, provider-routing, or frozen-dataset touch.
   Inference stays recorded-state until Daniel authorizes routing.

## Minimal touch list (apply-time, development only)

```diff
# src/worlds/BotOperations.tsx (100 lines at b7c6b15)
+import { BotChatScreen } from './BotChatScreen';
       <BotOpsHeader ops={ops} />
       <StarPcConsoleSection />
+      <BotChatScreen activeWorkers={ops.runningIds.length} />
```
- `src/screens/BotProfileScreen.tsx`: per-bot Talk button →
  `saveBotChatState(setActiveBot(loadBotChatState(), botId))`,
  then navigate to Bot Ops (existing nav mechanism; no new route).
- `src/app-star-orb.tsx` / `src/app-star.ts`: read shared
  activeBotId for header; orb thread stays STAR; alert colours
  unchanged. (Phase 2 of this package — screen lands first.)
- `src/worlds/BotTalkFullScreen.tsx`: consume shared active bot;
  fix stale "4 approved Angels" comment per Daniel's ruling above.
- `scripts/run-all-tests.mjs`: add bot-chat-test beside
  star-pc-console-test.
Do NOT touch: main, PR #1, `netlify/functions/mti6-proxy.mjs`
allowlist, wallet/execution, IndexedDB version, frozen datasets,
provider keys/routing.

## Tests (apply-time, read output text — never tail-masked exit)

```bash
npx tsc --noEmit
npm run build
node scripts/bot-chat-test.mjs          # expect: 13 checks passed
node scripts/star-pc-console-test.mjs
node scripts/conversational-v3-test.mjs
node scripts/route-smoke-test.mjs       # 22 routes unchanged
grep -rniE '\bwing(s|ed)?\b' src/bot-chat.ts src/worlds/BotChatScreen.tsx  # law comment only
```
Skeleton test was run against this package layout before handoff
(see report). tsc/build run only after apply — skeleton imports
resolve in-tree, not in backups.

## 4-viewport checks (preview proof, Deploy Preview #1)

| Viewport | Check |
|---|---|
| Phone portrait (~390×844) | Selector horizontal scroll row; STAR default selected; thread fills; composer pinned/visible; 44px targets; NOT_CONNECTED + ACTIVE NOW chips wrap, never green |
| Phone landscape (~844×390) | Rail left compact, thread right; composer reachable without scroll-trap; group chips wrap |
| Tablet (~820×1180) | Rail + thread side by side (mobile setup parity, not phone-only); top active-bot bar full width |
| Desktop/PC (~1440×900) | Rail + thread; STAR PC Console above still intact; no horizontal overflow |

Functional pass at each: switch STAR→JUDAH→BENJAMIN (top bar +
thread follow), group join/leave (STAR cannot leave), send
message → OWNER/PREPARED + labelled RECORDED_STATE/NOT_CONNECTED
reply, Voice switch disabled PLANNED, reload → active bot/thread
persist, DAN never appears, Angels under separate heading.

## Gates / reserved

Development only; main `f785c45` untouched; no PR #1 merge, no
production, no financial execution, no credentials, no IndexedDB
migration, no identity change (Angels ruling = Daniel's).
Report exact head + CI after apply; refresh Drive/email save legs
per standing backup rule (email = .md + manifest only).

## Lane-2 improvement pass (2026-12-29, backups only, tree untouched)

Gaps closed in patch: (1) Workers selector — one dynamic pool entry
`workers` (WorkerFigure, measured-or-UNKNOWN count, no invented
roster/names, not a principal, excluded from group v1 like Angels);
(2) Tools drawer derived from `STAR_PC_CAPABILITIES` (12 rows,
honest state per row, none execute); (3) Muse-look thread list +
search + local clear-thread; (4) multiline composer (Enter prepare,
Shift+Enter newline) + Attach/Mic PLANNED disabled; (5) sanitize now
excludes Angels/Workers from persisted groupIds; negative/NaN
active count = UNKNOWN. Test: 13 checks. Still missing/needs ruling:
live inference routing, voice wiring (orb STAR voice exists in app:
app-star-orb listenOnce/speakAs — not yet bound to active bot),
attach/upload, per-worker named threads (needs real worker records),
orb/profile/talk preselect wiring, 4-viewport preview proof.
Gmail/Drive 2026-12-29: no BOT-OPS chat record saved yet (latest
Gmail save = b7c6b15 corrected record; Drive name search BOT-OPS =
0 files) — save legs owed after apply, per standing rule.
