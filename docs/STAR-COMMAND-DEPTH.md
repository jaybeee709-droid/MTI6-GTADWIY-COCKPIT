# STAR Command Depth — Lane H (STAR / Bot Ops)

Date: 2026-12-14 · Branch: `lane/star-ops` · Base: `f37a53f`
Owner direction: "Add more bots... Faster and smart."

STAR Command is STAR's one-screen command reading: a single honest
aggregation of recorded state that already exists elsewhere in the
cockpit. It creates no new activity, no new store, and no new
authority. It reads, counts, and labels — nothing more.

## Files

| File | Role |
| --- | --- |
| `packages/knowledge-data/src/star-command.ts` | The module. Single home, shared by web and Expo mobile/tablet (phone = tablet, no copy, no drift). |
| `src/star-command.ts` | Web shim: `export * from '../packages/knowledge-data/src/star-command'`. |
| `src/worlds/StarCommandPanel.tsx` | The panel UI. |
| `src/worlds/BotOperations.tsx` | Mount point (see Placement). |
| `scripts/star-command-test.mjs` | Verification: 14/14 checks. |

## What it aggregates, and from which recorded sources

`starCommandSummary({ presence, assignments, missions, walletState? })`
returns one `StarCommandSummary`. Every figure derives from a recorded
source handed in by the caller or a preserved constant — the module
fetches nothing itself.

| Reading | Source | Current recorded value |
| --- | --- | --- |
| STAR identity | Constant in module | `STAR 3.0 · above the 12 Tribe principals · commands, never assigned a lane` (`position: 'ABOVE_PRINCIPALS'`) |
| DEX World | `CRYPTO_COUNTS_PRESERVED` from `mission-control.ts` | 53/58 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg = 58, modes 31, bots present 58/58 |
| Angels | `APPROVED_ANGELS` from `bot-presence-v4.ts` | 7 approved: MICHAEL · GABRIEL · RAPHAEL · URIEL · RAGUEL · SARIEL · REMIEL — separate registry, never Tribe |
| Earnings discovery | `DISCOVERY_SEAMS` from `earnings-discovery-seams.ts` | 23 seams drafted, `connected: 0`, NOT_CONNECTED until sourced discovery records real finds |
| Wallet | Caller's measured read (`walletState` argument); defaults to `NOT_CONNECTED` | `Wallet NOT_CONNECTED · watch-only pipeline ready · Daniel connects and signs, bots never do` |
| Presence | Caller-supplied `BotPresence[]`, counted by `presenceCounts` (`bot-presence-v4.ts`) | Measured counts only: LIVE · PAGE_OPEN · SERVER_TICK · PLANNED · NOT_CONNECTED, of the roster handed in |
| Workers | `WORKERS_ACTIVE` constant in module | `WORKERS ACTIVE: 0 · NOT_CONNECTED` (see Honesty laws) |
| Missions | Caller-supplied `MissionRecordLite[]` (title, principalId, state, approvalStatus) | Read-only census: total, awaiting Daniel (`approvalStatus === 'PENDING'`), unassigned (no principalId) |
| Tribe boards | `CANONICAL_TRIBE` (`bot-presence-v4.ts`) + caller-supplied assignments and missions | 12 rows in canonical owner order (below) |
| Command quests | Derived from the counts above | Six quests (see Quest bands) |

The panel is the caller: it derives presence via `derivePresence`
(page-open + measured server-bot status from `fetchServerBotStatus`),
loads assignments via `loadAssignments()` (principal-assignments store),
and maps `loadMissions()` (missions store) down to the lite census
shape. It passes no `walletState`, so the wallet reads NOT_CONNECTED.

### Tribe principal boards

`tribeBoards(assignments, missions)` returns the canonical 12 in owner
order — JUDAH, REUBEN, GAD, ASHER, NAPHTALI, MANASSEH, SIMEON, LEVI,
ISSACHAR, ZEBULUN, JOSEPH, BENJAMIN — each with stable id
`tribe-<name>`, its recorded assignment label and recorded task, and
its recorded mission census (recorded / awaiting Daniel). Tapping a
board in the panel opens a detail pop-up with the same recorded facts.

An assignment is a record, not activity: no row claims a principal is
working. Identity is permanent; a role label never renames a principal.

## Honesty laws

These are enforced in code, not just documented. The module's own law
line ships in every summary:

> Bots prepare to PREPARED; Daniel approves and signs. No worker
> runtime, no execution, no fabricated activity.

- **No worker runtime.** `WORKERS_ACTIVE = { count: 0, state:
  'NOT_CONNECTED' }`, with the reason stated in the reading itself:
  "No worker runtime with heartbeat evidence exists yet (WF-1A-3 shape
  evidence gate). Presence below is measured page/server evidence
  only." Presence (page open, server tick) is never dressed up as
  workers running.
- **No execution.** `STAR_COMMAND_EXECUTION = 'DISABLED'`. This module
  prepares nothing, signs nothing, sends nothing. PREPARED remains the
  terminal bot state; Daniel approves and signs.
- **No fabricated activity, earnings, or progress.** Quest bands derive
  only from recorded counts. Earnings seams read `connected: 0` /
  NOT_CONNECTED until sourced discovery records real finds — drafted
  pipelines are not finds. The wallet is never assumed connected;
  connecting is Daniel's gate.
- **UNASSIGNED is the honest default.** A principal with no recorded
  assignment reads `UNASSIGNED`. Assignments are never invented, and
  the initial Tribe assignments stay UNASSIGNED until Daniel records
  one. STAR himself is never assigned a lane.
- **Empty missions read NO_DATA.** An empty mission store reads
  `Missions NO_DATA · none recorded in this store yet` — never a
  zero-achievement score and never green. A non-empty store reads
  RECORDED with the census counts. The census is read-only: this
  module never creates, assigns, or transitions a mission.
- **Absence never renders green.** Green is reserved for
  verified/recorded-complete only (see Colour law). NOT_CONNECTED and
  NOT_STARTED states render grey/amber, not success.
- **Angels stay separate.** The 7 Angels are their own registry, never
  seated as Tribe principals, and never mission owners in this reading.
- **No new storage.** IndexedDB stays v3; this contract adds no store
  and no key. It consumes the existing assignments and missions stores
  read-only.

`starCommandHonestyViolations()` is the whole-module audit, run by the
tests and rendered by the panel if it ever flags. It checks the roster
(`rosterViolations`), workers zero/NOT_CONNECTED, execution disabled,
preserved DEX counts (53/5/31/58), exactly 7 Angels, wallet not assumed
connected, earnings not claimed connected, empty missions = NO_DATA,
12 Tribe rows all UNASSIGNED when unrecorded, no Angel seated as Tribe,
and the workers quest not dressed up.

## Quest bands — from recorded counts only

Each quest is `{ recorded, total, band }`. The band is derived
mechanically in `quest()`:

- `NOT_CONNECTED` — the underlying capability is not connected
  (overrides any count).
- `COMPLETE_RECORDED` — `recorded >= total`.
- `IN_PROGRESS` — `0 < recorded < total`.
- `NOT_STARTED` — `recorded === 0` on a connected capability.

The six quests, with their cold (nothing recorded yet) readings:

| Quest id | Title | Recorded / total | Band (cold) | Count source |
| --- | --- | --- | --- | --- |
| `dex-live` | DEX screens live | 53/58 | IN_PROGRESS | `CRYPTO_COUNTS_PRESERVED.liveScreens / totalScreens` |
| `dex-bots` | DEX bots present | 58/58 | COMPLETE_RECORDED | `botPresentScreens / totalScreens` |
| `angels` | Angels approved | 7/7 | COMPLETE_RECORDED | `APPROVED_ANGELS.length / 7` |
| `tribe-assigned` | Tribe principals assigned by Daniel | 0/12 | NOT_STARTED | Boards whose assignment ≠ UNASSIGNED / 12 |
| `earnings-seams` | Earnings discovery seams connected | 0/23 | NOT_CONNECTED | Hard 0 until sourced; total = `DISCOVERY_SEAMS.length` |
| `workers` | Workers active | 0/1 | NOT_CONNECTED | Hard 0 until a real runtime exists |

`tribe-assigned` is the only quest that moves with ordinary use: it
counts recorded assignments as Daniel makes them. The two NOT_CONNECTED
quests cannot move by counting harder — they move only when the gated
capability behind them actually connects (see below).

## Panel placement and colour law

Placement: `StarCommandPanel` is mounted in Bot Operations
(`src/worlds/BotOperations.tsx`), directly after the header and
`BotCapabilityBoard`, and before `BotPresenceBoard` — STAR's command
reading sits at the top of Bot Ops, above the detail boards it
summarises. No new route.

Panel contents, top to bottom: STAR header with the WORKERS ACTIVE
truth band and its reason; six reading cards (DEX WORLD, ANGELS,
EARNINGS DISCOVERY, WALLET, PRESENCE, MISSIONS); COMMAND QUESTS bars;
TRIBE PRINCIPAL BOARDS (tap for detail pop-up); the law line; and any
honesty-audit flags, if present. Layout guards: `min-w-0` /
`break-words` throughout and 44px minimum tap targets, so it holds at
360px.

Colour law (cockpit-wide, applied here):

- **Violet `#8B5CFF` / `#c4a8ff`** — STAR / AI: panel border, headings,
  card labels, board borders. This is a STAR surface.
- **Green `#32D74B`** — verified / live / recorded-complete only:
  `COMPLETE_RECORDED` quest bars and badges. Nothing absent or
  unconnected ever renders green.
- **Cyan/blue `#00B7FF`** — in progress / recorded assignment:
  `IN_PROGRESS` quests, assigned principal labels.
- **Amber `#FFB020`** — caution / standby / awaiting Daniel: the
  WORKERS ACTIVE band, UNASSIGNED labels, `NOT_STARTED` quests,
  honesty-audit flags.
- **Grey (zinc)** — NOT_CONNECTED quests and secondary text.
- **Red never appears here.** Alarm red is reserved for a verified
  active alert; this panel has none and invents none.

## How to verify

From the worktree root:

```bash
node scripts/star-command-test.mjs
```

Expected: 14/14 checks passed. The suite bundles
`src/star-command.ts` (the shim over the knowledge-data module) and
asserts, among others: workers zero/NOT_CONNECTED and execution
disabled; honesty audit clean; DEX counts preserved 53/58 live-leg
+ 2 structured + 3 gated/no-feed + 0 no-live-leg, modes
31, bots 58/58; 7 Angels by exact name; 23 earnings seams, 0 connected;
wallet ships NOT_CONNECTED; empty missions read NO_DATA; canonical 12
all UNASSIGNED when unrecorded; quest bands honest; a recorded
assignment + mission census reads back correctly without renaming the
principal; panel mounted in Bot Operations with the colour law, pop-up
dialog, and 360px guards; and the panel claims no execution or worker
activity.

## What unlocks next

Nothing here unlocks itself. Each NOT_CONNECTED / NOT_STARTED reading
has a named gate, and the reading changes only when the gate is met
with evidence:

1. **Worker runtime — WF-1A-3 evidence gate.** WORKERS ACTIVE stays
   `0 · NOT_CONNECTED` until the WF-1A-3 shape evidence arrives and a
   real runtime with heartbeat evidence exists and is authorized.
   Only then can the `workers` quest leave NOT_CONNECTED, and only to
   the count the heartbeat evidence supports. Presence evidence
   (page-open, server-tick) never substitutes for this.
2. **Owner assignments.** The `tribe-assigned` quest and each board's
   label move only when Daniel records an assignment in the
   principal-assignments store. Until then every principal reads
   UNASSIGNED — that is the correct reading, not a gap to fill by
   guessing. Assignments remain labels; identity never changes.
3. **Wallet connection gate.** The wallet reads NOT_CONNECTED until
   Daniel connects it himself and a caller passes the measured state
   in. Connecting is watch-only: it never implies signing, transaction,
   or execution authority. Daniel connects and signs; bots never do.
4. **Earnings sourcing.** The `earnings-seams` quest stays
   NOT_CONNECTED with `connected: 0` until sourced discovery records
   real finds against the 23 drafted seams. Drafted pipelines alone
   never count as connected.
5. **Mission records.** The census leaves NO_DATA when missions are
   actually recorded in the missions store; awaiting-Daniel and
   unassigned counts then reflect those records. This module stays
   read-only regardless.

Until those gates are met, the correct STAR Command reading is exactly
the one it ships: DEX 53/58 live-leg + 2 structured + 3 gated/no-feed
+ 0 no-live-leg = 58 (modes 31, bots 58/58),
7 Angels approved, Earnings seams NOT_CONNECTED, wallet NOT_CONNECTED,
Tribe boards UNASSIGNED, missions NO_DATA when empty, and
WORKERS ACTIVE: 0 · NOT_CONNECTED.
