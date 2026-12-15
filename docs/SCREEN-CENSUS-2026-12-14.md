# MTI6 Screen Census — 2026-12-14

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Owner: "Make sure all screens are in first." Census base: development
`1727643` (usage-threshold save handoff). Sibling lanes in flight add
screens on top of this base — noted per section, not counted here.
Counts derived from source arrays/registries, cross-checked against
pins. Nothing here claims a screen live that is not.

## Headline numbers (base 1727643)

| Surface | Count |
|---|---|
| Web worlds/screens (WorldId = WORLDS = smoke ROUTES) | **25** post-integration (24 at census base + GTADWIY world; 10 drawer world cards + 14 drawer screen rows at base) |
| Web orphaned screens / dead primary-nav routes | **0 / 0** |
| Mobile canonical sections | **11** (4 tab + 7 stack; 12 screen files incl. Deck index; 5 deck tabs) |
| Mobile orphaned screens / dead section targets | **0 / 0** |
| DEX58 workspaces | **58 = 56 live + 2 structured** post-integration (globe, encyclopedia RECORDED_ONLY; identity/gamefi/socialfi opened honest-live 2026-12-14) |
| DEX modes / bots present | **31 / 58 of 58** |
| Earnings named screens | **17, all STRUCTURED, 0 LIVE** (3 platforms, 3 hard-asset, Mobiles, 10 Rentals) |
| Earnings discovery seams | **23**, all PIPELINE_DRAFT_NOT_CONNECTED |
| Earnings canonical categories / sitemap nodes | **20 / 92** |
| API panel | **72 keyless** (Tiers 1–12 × 6) **+ 7 keyed seams** (not in panel total) |
| Encyclopedia | **2,784** (28/60/334/404/1,014/944), all UNVERIFIED |
| Angels / Tribes / roster | **7 / 12 / 1 STAR + 12 + 7 = 20** |
| Globe view modes | No single count — 5 vocabularies (below) |

Sibling-lane targets on top of base (not in counts above): DEX58
56/58+2 (gated three opened by owner ruling Dec 14), API panel 72
(Tier 12), GTADWIY world (screens 24→25, smoke 89/89), globe view
modes 28 (6 LIVE / 12 PARTIAL / 10 FUTURE), Earnings World map modes,
Planetary Control Center toggle wall, mining apps in Crypto+Earnings,
runtime core + STAR command, Tool Router board. Integration must
recount after stacking; mobile hard-coded DEX58 counts will drift if
56/58 lands without a mobile edit.

## Web inventory (24)

Routing is state-based (`activeWorld: WorldId`, default `globe`);
no URL-router table. Drawer (logo menu) reaches all 24 in every view
mode; top rail shows all 24 in default `All`, 16 in `Standard`,
9 in `Advanced`; search reaches all 24 by label.

| # | id | Label | Group | Tier |
|---:|---|---|---|---|
| 1 | globe | World Map | World card | Standard |
| 2 | crypto | Crypto World | World card | Standard |
| 3 | earnings | Earnings World | World card | Standard |
| 4 | bots | Bot Operations | World card | Advanced |
| 5 | wallet | Urban Wallet | World card | Standard |
| 6 | opportunities | Opportunities | World card | Standard |
| 7 | positions | Positions & Assets | World card | Standard |
| 8 | encyclopedia | Encyclopedia | World card | Advanced |
| 9 | security | Security World | World card | Advanced |
| 10 | settings | Settings World | World card | Standard |
| 11 | cockpit-status | Cockpit Status | Screen row | Standard |
| 12 | knowledge | Knowledge | Screen row | Advanced |
| 13 | mission-tasks | Mission Control Tasks | Screen row | Standard |
| 14 | mission-projects | Mission Control Projects | Screen row | Standard |
| 15 | resource-tracker | Resource Tracker | Screen row | Advanced |
| 16 | crypto-market | Crypto Market | Screen row | Standard |
| 17 | bot-profile | Bot Profile | Screen row | Advanced |
| 18 | operations | Operations | Screen row | Standard |
| 19 | accounts-finance | Accounts & Finance | Screen row | Standard |
| 20 | web-bot-work | Web — Bot Work | Screen row | Advanced |
| 21 | data-analytics | Data Analytics | Screen row | Standard |
| 22 | crypto-workspaces | Crypto Workspaces | Screen row | Advanced |
| 23 | money-radar | Money Radar | Screen row | Standard |
| 24 | opportunity-dashboard | Opportunity Dashboard | Screen row | Standard |

Evidence: `src/app-types.tsx:9-33,130-207`, `src/app-worlds.tsx:18-93`
(24 switch cases + globe default), `scripts/route-smoke-test.mjs:65-90`
(24 ROUTES, asserts nav lists all 24 + 24 distinct renders).
Aliases `urban-wallet→wallet`, `bot-operations→bots`; unknown ids
silently fall back to globe (`src/app-shell-state.ts:99-108`) — flag:
honest unknown handling owed as sibling screens land.

## Mobile inventory (11 sections)

11 canonical sections = 4 tab sections (Globe, Crypto World, Bot
Operations, Opportunities) + 7 stack sections (Earnings, Positions,
Encyclopedia, Operations, Accounts, Security, Settings); 5th tab is
the Deck index; 12 screen files, all routed, 0 orphans, 0 dead
section targets (`mobile/src/data/sections.ts`, `navigation/types.ts`,
`navigation/RootNavigator.tsx`).

Parity vs owner spec eight (World/Earnings/Crypto/Bots/Knowledge/
GTADWIY/Security/Settings): **6/8 dedicated** (World, Crypto, Bots,
Earnings, Security, Settings), **2/8 partial/embedded** (GTADWIY inside
Globe X panel; Knowledge merged into Encyclopedia), 0 wholly absent.
13 web ids have no standalone mobile route (wallet, cockpit-status,
knowledge, mission-tasks, mission-projects, resource-tracker,
crypto-market, bot-profile, web-bot-work, data-analytics,
crypto-workspaces, money-radar, opportunity-dashboard); several are
embedded panels/selectors (58 workspaces in Crypto World, Money Radar
surfaces, Mission Control in Operations). Urban Wallet has no mobile
counterpart; split between Positions and Accounts.

Secondary dead ends (visible, non-navigating): STAR mini-orbs 8
non-chat entries (no `onMiniOrb` passed; `crypto-workspaces`/`wallet`
targets have no mobile route); CommandBar workspace/Encyclopedia
search hits disabled; voice-search disabled; BubbleRail status-only;
globe edge tabs all open the same sheet.

## Spec gaps vs owner Dec 14 nav

Top slider spec: World / Earnings / Crypto / Bots / Knowledge /
GTADWIY / Security / Settings. At base there is no 8-item slider —
the rail is the flat 24-item WORLDS list. Present: World (as "World
Map", 1st), Earnings (3rd), Crypto (2nd), Bots (4th, Advanced-hidden
in Standard), Knowledge (12th, Advanced, drawer screen row not world
card), Security (9th, Advanced), Settings (10th). **GTADWIY missing**
as world/screen/nav at base (brand + GlobeX SIMULATION slice only) —
sibling lane adds it. 16 extra rail items interleaved, not demoted.

Worlds spec five: Crypto World ✓, Bot Operations ✓, Earnings World ✓
(map already exists at base — sibling lane is expansion, de-dup at
integration), GTADWIY missing→sibling lane, **World Engine has no
dedicated world/screen/nav** (data + panel appended under four worlds
+ drawer stat line only) — open gap; ruling owed whether Planetary
Control Center is its surface.

Absent/partial at base, sibling-covered: Planetary Control Center
(absent), mining apps screens (absent both worlds), globe 28 modes
(net-new), STAR Command/Runtime screen (partial: orb + Bot Ops
section), Tool Router board (partial: Bot Ops console section,
"not yet enforced").

## Globe view-mode vocabularies (do not collapse)

8 GlobeX modes (5 PLANNED, Live NOT_CONNECTED, Free Roam/Story
SIMULATION); 6 GlobeX live/presentation modes; 3 app ViewModes
(Standard/Advanced/All); 10 GlobeTypes skins; 12 globe edge tabs;
6 ExploreMode ids. Sibling globe-modes lane adds a 28-mode registry
on top — integration should reconcile vocabularies, not stack a sixth.

## Inconsistencies found

1. API registry copy "89-provider / 81-wired" stale by +1: counted
   **90 total / 82 wired / 8 unwired**; test string-matches header
   text only. Panel 66 exact.
2. Stale "1 + 12 + 4" Angel comments (code checks 7):
   `bot-presence-v4.ts:56`, `BotCapabilityBoard.tsx:83`,
   `BotPresenceBoard.tsx:132`.
3. Angel source contradiction: registry header says RAGUEL/SARIEL/
   REMIEL source UNKNOWN; entries assert `source: 'Apocrypha'`.
4. Stale 51/58+7 in historical docs/comments (superseded; one doc
   internally mixed 51 vs 53).
5. Stale screen-count comments: "twelve screens" (now 14),
   "22 screens" (now 24) in app-types/app-topbar/app-shell-state/
   app-core/smoke header. Fixed in this lane where comment-only.
6. MENU_DESC copy stale vs Dec 14 live counts (crypto "feeds
   NOT_CONNECTED", earnings "catalogue, nothing live").
7. Hard-coded count copies that agree today, drift tomorrow: mobile
   `DEX58_COUNTS`, `CRYPTO_COUNTS_PRESERVED`, CryptoWorkspaces index
   line; `dex58Counts()` bots derived by construction.

## Small fixes in this lane

Comment-only stale-count corrections (12→14 screens, 22→24 screens)
so the next census reads true. Larger items flagged above for
integration/owner ruling: spec-order slider, tier-hiding of spec
items, Knowledge drawer promotion, World Engine destination,
unknown-id fallback honesty, search aliases for incoming screens,
mobile mini-orb wiring, count single-homing.

## Verification

Census derived by 4 read-only worker slices (web, mobile, counts,
spec gaps) + lead reads; every number traced to source lines above.
Smoke/touched tests: see lane report (build under multi-lane
contention; integrator reruns combined tsc/build/smoke).

## COUNTS REFRESH 2026-12-15 (addendum, supersedes count lines above)

- **DEX58 render-derived: 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58.** 53 = render-reachable with
  >=1 real live leg (thin/context-only legs labelled, not full subject
  coverage; options leg wired Dec 15, so no-live-leg is now 0);
  2 structured = globe, encyclopedia (RECORDED_ONLY);
  3 gated/no-feed shell = ai-compute, modular, cex-intelligence
  (mounted, never rendered). Prior 52+2+3+1, before that "56/58 live"
  mount arithmetic — never cite either as current.
- **API panel: 84 keyless after Tier 14** (14 tiers x 6; Tier 14 =
  Bright Sky weather, Swiss transport stationboard, TON Center,
  RCSB PDB, ipwho.is explicit-IP, ECB EXR reference rate, all
  live-probed 2026-12-15) **+ 7 keyed seams separate**
  (LI.FI, Relay, OpenAQ, NASA FIRMS, CoinMarketCap, Helius,
  LocationIQ; NOT_CONFIGURED until owner places keys; keyed seams
  are never summed with the 84 into one panel total).
  Panel, registry, and wired are three different denominators.
- **Mobile: 14 sections (4 tab + 10 stack)** — tab: World Globe,
  Crypto World, Bot Operations, Opportunities; stack: Earnings,
  Positions & Assets, Encyclopedia, Operations, Accounts & Finance,
  Security, GTADWIY, Knowledge, Urban Wallet, Settings. Navigator
  Sections/Deck containers are not sections.
- **Web screens 25, smoke 89, modes 31, bots 58/58, Angels 7,
  encyclopedia 2,784 UNVERIFIED** unchanged.
- These counts are landed in code (shared API tier metadata home,
  web + mobile derived 84; DEX58 render-derived 53+2+3+0).
  Full record: `docs/COUNTS-REFRESH-2026-12-15.md`.
