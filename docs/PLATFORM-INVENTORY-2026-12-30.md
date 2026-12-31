# Platform Inventory Completeness + Universal Connector Status — 2026-12-30 (Lane G)

Owner: full up entire platform inventories, each list every entry, no
missing; provider hookups continue keyless-wire / keyed-tap; verify
honestly whether bots/platform can use the Universal Connector now vs
wiring owed; Tool Router grants owner-gated, disabled.

Built in `src/platform-inventory-completeness.ts`, tested by
`scripts/platform-inventory-completeness-test.mjs` (29/29). **No entries
invented.** 27 of 30 lists derive counts by importing the registry that
owns them; 3 are CITED (screens, encyclopedia, Tool Router) with the
test pinning each count against the real file. Parts
(wired/catalog/faded/gap/avoid) sum to every list total,
validator-enforced. Overlapping denominators are named and **never
summed across lists** (hookup matrix 179 = proper census 179 judged
stricter; databases 105 rows vs 86 sources; cameras 179 countries vs
82 sources). Execution DISABLED; this module is not wired into any
panel yet (no shared edits this lane) — mounting it is an integrator
step, and its imports are heavy registries, so mount it lazily.

## Every inventory list

| List | Source (single home) | Counted | Total | Wired | Catalog | Faded | Gap | Avoid |
|---|---|---|---:|---:|---:|---:|---:|---:|
| Screens / sections (worlds) | `src/app-types.tsx` | CITED | 28 | 0 | 28 | 0 | 0 | 0 |
| Ways to earn/trade per screen | `src/screen-ways-data.ts` | DERIVED | 35 | 20 | 0 | 15 | 0 | 0 |
| DEX and CEX operational areas | `src/dex-cex-operational-areas.ts` | DERIVED | 35 | 0 | 25 | 0 | 10 | 0 |
| Coin catalog | `src/coin-catalog-data.ts` | DERIVED | 127 | 0 | 100 | 7 | 15 | 5 |
| Asset classes | `src/asset-universe-data.ts` | DERIVED | 21 | 9 | 10 | 0 | 2 | 0 |
| Encyclopedia records | `src/encyclopedia-adoption.ts` | CITED | 2784 | 0 | 2784 | 0 | 0 | 0 |
| Providers vs 2,100 target | `src/provider-registry-2100.ts` | DERIVED | 2100 | 88 | 775 | 131 | 1101 | 5 |
| Keyless-420 registry | `src/keyless-420-registry.ts` | DERIVED | 420 | 25 | 369 | 26 | 0 | 0 |
| Gateway families | `src/gateway-action-census.ts` | DERIVED | 140 | 88 | 0 | 52 | 0 | 0 |
| API full-hookup matrix rows | `src/api-full-hookup-matrix.ts` | DERIVED | 179 | 99 | 14 | 28 | 38 | 0 |
| Proper connection census (same 179 denominator) | `src/proper-connection-census.ts` | DERIVED | 179 | 49 | 64 | 28 | 38 | 0 |
| Master registry chain legs | `src/master-universal-api-registry.ts` | DERIVED | 212 | 28 | 124 | 38 | 17 | 5 |
| Universal Connector acquisition queue | `src/universal-connector-acquisition.ts` | DERIVED | 312 | 10 | 145 | 59 | 93 | 5 |
| World traffic cameras by country | `src/research2928-worldcams.ts` | DERIVED | 179 | 12 | 28 | 10 | 129 | 0 |
| Camera sources registry | `src/world-camera-registry.ts` | DERIVED | 82 | 34 | 30 | 1 | 17 | 0 |
| Global databases (22 categories) | `src/global-databases.ts` | DERIVED | 105 | 20 | 35 | 28 | 22 | 0 |
| Global DB category sources (86 denominator) | `src/global-database-categories.ts` | DERIVED | 86 | 28 | 38 | 18 | 0 | 2 |
| Connector catalog (hookups) | `src/hookups-full.ts` | DERIVED | 47 | 1 | 0 | 0 | 46 | 0 |
| Universal Connector seed profiles | `src/universal-connector-registry.ts` | DERIVED | 14 | 4 | 5 | 3 | 0 | 2 |
| Method fetchers / parsers | `src/method-fetchers.ts` | DERIVED | 19 | 1 | 16 | 0 | 2 | 0 |
| Master fallback methods | `src/master-fallback-engine.ts` | DERIVED | 29 | 2 | 20 | 0 | 7 | 0 |
| A-Z resources | `src/resource-registry-az.ts` | DERIVED | 160 | 95 | 48 | 15 | 0 | 2 |
| Inventory A-Z boxes | `src/inventory-az.ts` | DERIVED | 48 | 0 | 48 | 0 | 0 | 0 |
| Bots: Tribes + Angels + approved worker names | `src/principal-registry.ts` | DERIVED | 22 | 0 | 22 | 0 | 0 | 0 |
| Tool Router tools | `src/tool-router.ts` | CITED | 16 | 0 | 0 | 16 | 0 | 0 |
| Miss-nothing checklist | `src/miss-nothing-checklist.ts` | DERIVED | 589 | 78 | 278 | 110 | 95 | 28 |
| Owner tap queue | `src/miss-nothing-checklist.ts` | DERIVED | 63 | 0 | 0 | 63 | 0 | 0 |
| Keyless hookups 2026-12-30 batch | `src/keyless-hookups-20261230.ts` | DERIVED | 62 | 27 | 0 | 20 | 12 | 3 |
| API acquisition legs (3+ per function) | `src/api-acquisition-registry.ts` | DERIVED | 104 | 54 | 0 | 33 | 0 | 17 |
| API key seams (env names) | `src/api-key-seam-inventory.ts` | DERIVED | 40 | 0 | 15 | 0 | 25 | 0 |

Reading the parts: **wired** = a leg exists (measured only where the
owning registry says so — e.g. matrix wired includes
WIRED_KEYLESS_UNTESTED; the proper census row shows the stricter
measured split of the same 179). **Catalog** = listed, not connected.
**Faded** = waiting on owner tap / key / grant, inert. **Gap** = named
slot with no lawful source yet, NO_DATA. **Avoid** = trap/dead/skip,
never a fallback.

## Empty / thin spots and the hunt owed

- **Screens / sections (worlds)** (28): thin: per-screen bright/faded state unrecorded Hunt owed: Integrator: record wired/catalog/faded per world from rendered checks; do not infer from menu presence.
- **DEX and CEX operational areas** (35): thin: wired = 0 of 35; checklist 37 vs registry 35 Hunt owed: Integrator: identify the 2 checklist-only rows; fill 4 family-only + 6 workspace-only gaps from evidenced areas only.
- **Coin catalog** (127): thin: 15 DISCOVERED_UNVERIFIED Hunt owed: Verify or drop the unverified coins; price legs stay NO_DATA until a lawful leg is probed.
- **Asset classes** (21): thin: — Hunt owed: NO_DATA classes need a keyless leg or owner tap; never shown as working.
- **Encyclopedia records** (2784): thin: 0 verified of 2,784 Hunt owed: Owner ruling owed before any promotion; never re-import blindly or regenerate IDs.
- **Providers vs 2,100 target** (2100): thin: shortfall 1101; Universal connection methods lane: 2 seed rows Hunt owed: Fill only via the 5 named import lanes (Mobility Database; APIs.guru OpenAPI Directory; public-apis community list; data.gov / EU open data portals; World camera agency registries), triaged per provider.
- **Keyless-420 registry** (420): thin: 11 duplicate entries Hunt owed: Dedupe to unique providers before counting toward the 2,100; candidates need dated probes.
- **Gateway families** (140): thin: probe defined for only 12 of 140 families Hunt owed: Define dated probes for the 128 families without one; signup queued for 9.
- **API full-hookup matrix rows** (179): thin: — Hunt owed: Keyless rows: dated probe. Keyed rows: owner tap, secure paste, dated TEST LIVE. Stored is not connected.
- **Proper connection census (same 179 denominator)** (179): thin: 127 rows without a probe definition Hunt owed: Recheck measured rows by date; 429 is a hard stop for that provider, move to a distinct fallback.
- **Master registry chain legs** (212): thin: — Hunt owed: Candidates wire keyless or queue for owner tap in chain order; floor is NO_DATA, never invented.
- **Universal Connector acquisition queue** (312): thin: no answering leg: voice-conversation; no answering leg: speech-io; no answering leg: avatars-expressions; no answering leg: cities-freeroam-drone; no answering leg: maritime; no answering leg: traffic; no answering leg: search-knowledge; no answering leg: guardian-security; no answering leg: game-world; no answering leg: news-civic Hunt owed: Work in queue order: wire keyless, owner-tap keyed, dated probe; no-answer domains hunt first.
- **World traffic cameras by country** (179): thin: Africa 49 gap; Asia 37 gap; North America 15 gap; Europe 12 gap Hunt owed: Per-country official keyless source hunt, Africa/Asia first; gap stays NO_DATA, never a borrowed feed.
- **Camera sources registry** (82): thin: South America 1 source; Africa 2 sources Hunt owed: Blocked stays blocked until agreement/approval; stills are NEAR-LIVE dated, never live video.
- **Global databases (22 categories)** (105): thin: zero wired: buildings-3d; zero wired: webcam-directories; zero wired: oceans; zero wired: population; zero wired: security; zero wired: government-open-data; zero wired: property-cadastral; zero wired: infrastructure Hunt owed: Wire keyless rows, owner-tap keyed rows, hunt a lawful source for each GAP slot.
- **Connector catalog (hookups)** (47): thin: 1 wired of 47 Hunt owed: Each NOT_CONNECTED connector needs its auth-class path (keyless wire / owner tap / link-out).
- **Universal Connector seed profiles** (14): thin: 14 profiles vs 999 seed providers Hunt owed: Generate a profile per seed provider from registry fields; bright only with dated measured health.
- **Method fetchers / parsers** (19): thin: 1 wired-evidenced of 19; no importing consumer in src/ Hunt owed: Wire parsers into gateway/panel consumers method by method with dated probes.
- **Master fallback methods** (29): thin: 2 wired-evidenced of 29; no importing consumer in src/ Hunt owed: Route real requests through selectFallback; protected items and hard gates stay enforced.
- **A-Z resources** (160): thin: US station gas prices NO_DATA; live stock quotes key-tap only; translation self-host owed; per-town RSS catalog growing — GDELT covers gaps; housing prices link-out only Hunt owed: Named gaps hunted keyless-first; link-out stays link-out, never scraped.
- **Inventory A-Z boxes** (48): thin: 0 wired — cards, not connections Hunt owed: Bots prepare/monitor per card; owner approves; no card upgrades an honest state.
- **Bots: Tribes + Angels + approved worker names** (22): thin: only 3 approved worker names; rest NAME_PENDING Hunt owed: Worker names only from the owner scriptural registry; uncertain stays REQUIRES VERIFICATION, never guessed.
- **Tool Router tools** (16): thin: 0 available until owner confirms grants Hunt owed: Owner tap confirms STAR grants (scope first); principal/worker picker and Angel RQ5 still owed.
- **Miss-nothing checklist** (589): thin: — Hunt owed: Work OWED + TAP_QUEUE rows in section order; a row leaves OWED only with evidence.
- **Owner tap queue** (63): thin: all entries await owner tap; none wired by listing Hunt owed: One by one in sequence; keys to Netlify env NAME only, never chat/GitHub/code.
- **Keyless hookups 2026-12-30 batch** (62): thin: — Hunt owed: Dated probe each new leg; tap rows queue behind the owner tap queue.
- **API key seams (env names)** (40): thin: 25 provider seams missing from the registry Hunt owed: Record every provider seam in the registry; values live in Netlify only.

## Universal Connector — built vs actually used

Verdict, plain: **the platform can use the acquisition queue, master
registry, and gateway universal actions today; bots cannot use the
Universal Connector at all yet.** The connector registry (families,
auth A–G, categories, profiles), the method parsers, and the fallback
engine are built with **zero importing consumers**. Bot access runs
through the Tool Router, where 16 tools are registered, **0 enabled /
0 available**, STAR grants proposed (15 confirmable) but scope not in
force until the owner taps, session-only — and no Universal Connector
tool is registered. That gate is correct and stays until the owner
confirms; nothing here grants anything.

| Piece | State | Evidence | Truth now | Next step |
|---|---|---|---|---|
| Connector registry: 6 families, auth A-G, 20 categories, 14 seed profiles + validator | BUILT_NO_CONSUMER | `src/universal-connector-registry.ts` | No panel, gateway, or bot imports it; only the miss-nothing checklist cites it as a string. Bots/platform cannot use profiles yet. | Integrator: import into a connector surface (FunctionHooksPanel) and generate profiles for the 999 seed providers. |
| Acquisition queue (312 rows) + panel | WIRED_CONSUMER | `src/components/settings/UniversalConnectorAcquisitionPanel.tsx` | Mounted inside FunctionHooksPanel, itself mounted in Settings (OtherWorlds-settings). Viewing connects nothing. | Work the queue: 73 wire-keyless, 59 free-signup owner taps, 145 probe/recheck. |
| Master registry: 24 domains / 212 chain legs + protections | WIRED_CONSUMER | `src/components/settings/FunctionHooksPanel.tsx` | Panel reads domains/protections; guardian-approvals and provider-registry also consume it. Read-only verdicts. | Chain legs turn bright only on dated probe / owner tap + TEST LIVE. |
| Gateway universal.status / universal.route / universal.probe | WIRED_CONSUMER | `netlify/functions/mti6-proxy-universal.mjs` | Real handler walks registry legs in order to a NO_DATA floor; it reads a copied registry (mti6-universal-registry-data.mjs), so drift from src/ is possible. | Integrator: generate the netlify copy from src/ or add a drift test; dated-probe routable legs. |
| Client runtime-connect seam (universalRoute/Probe/Status) | WIRED_CONSUMER | `src/universal-runtime-connect.ts` | Only FunctionHooksPanel calls it; no bot, screen, or STAR path routes through it yet. | Wire screens/bots to route by domain instead of per-provider calls, behind grants. |
| Method fetchers/parsers (19 methods: RSS, GeoJSON, OGC, CSV, GTFS, STAC, HLS, GitHub, manual import…) | BUILT_NO_CONSUMER | `src/method-fetchers.ts` | 14 seam parsers built + 2 partial, 1 wired-evidenced; nothing in src/ imports the module. | Consume parsers in gateway handlers/panels per method; each needs a dated probe on a real source. |
| Master fallback engine (29 methods, API/file/device router seams) | BUILT_NO_CONSUMER | `src/master-fallback-engine.ts` | Selection logic + hard gates built; only the checklist cites it. Live fallback today is the gateway chain walk, not this engine. | Route universal.route selection through selectFallback or record why the gateway walk stays. |
| Bot use via Tool Router (16 tools, 23 classes) | OWNER_GATED_DISABLED | `src/tool-router-grants.ts` | 0 tools enabled/available; STAR grants proposed (15 confirmable) but scope not in force until owner tap; session-only. No Universal Connector tool is registered, so bots cannot call connectors through the router today. | Owner confirms STAR grants; integrator registers a read-only connector tool behind grant+scope; Angel stays proposal-only (RQ5). |
| Bot brain tool gate (grant + scope + budget decision) | BUILT_NO_CONSUMER | `src/bot-brain-tools.ts` | Decision gate built over Tool Router ids; with grants at 0 every request denies honestly. | After owner grant tap, prove one read-only tool end to end with decision log evidence. |
| Auth A-G in practice: keyless wire / keyed tap | OWED | `src/universal-connector-registry.ts` | A (keyless) legs wire + dated probe; B/C/D stay faded until owner tap + secure paste + dated TEST LIVE; E device chooser, F repo discovery, G manual import never claim live API data. | Continue hookups in acquisition order; stored is never connected. |

Auth classes in practice: A public no-key → wire keyless + dated
probe. B free key / C OAuth / D paid → faded until owner tap + secure
paste (env NAME only, value in Netlify) + dated TEST LIVE; stored is
not connected. E local device → owner chooser tap. F repository →
discovery/code only, never a live-API substitute. G manual import →
freshness is the import date. 429 hard-stops that provider; move once
to a distinct fallback or NO_DATA.

## Fill actions for the integrator / owner (evidenced, no invented entries)

- [HUNT] Import + triage 1,101 providers via the 5 named catalog lanes to reach 2,100 unique (`src/provider-registry-2100.ts`)
- [INTEGRATOR] Generate Universal Connector profiles for the 999 seed providers (14 seed profiles today) and mount the registry in a panel (`src/universal-connector-registry.ts`)
- [INTEGRATOR] Wire method parsers + fallback engine into gateway/panel consumers (built, zero importers) (`src/method-fetchers.ts`)
- [INTEGRATOR] Define dated probes for 128 gateway families / 127 census rows without one (`src/gateway-action-census.ts`)
- [HUNT] Hunt official keyless camera sources for 129 gap countries (Africa 49, Asia 37 first) (`src/research2928-worldcams.ts`)
- [INTEGRATOR] Reconcile DEX/CEX areas 35 (registry) vs 37 (checklist); fill 10 gap areas from evidence only (`src/dex-cex-operational-areas.ts`)
- [INTEGRATOR] Reconcile databases 105 rows vs 86 sources into one derived home; wire 8 zero-wired categories (`src/global-databases.ts`)
- [INTEGRATOR] Record 25 provider key seams missing from the registry (env names only) (`src/api-key-seam-inventory.ts`)
- [INTEGRATOR] Record bright/faded state per world screen from rendered checks (28 catalog-only today) (`src/app-types.tsx`)
- [OWNER_TAP] Owner taps in sequence: 63 tap-queue entries + 59 free-signup queue rows, secure paste, dated TEST LIVE each (`src/miss-nothing-checklist.ts`)
- [OWNER_TAP] Owner confirms STAR Tool Router grants (15 confirmable, 0 available); then register read-only connector tool for bots (`src/tool-router-grants.ts`)
- [OWNER_TAP] Approve further worker names from the scriptural registry (3 approved; rest NAME_PENDING) (`src/principal-registry.ts`)

## What this does not claim

- No list total summed across denominators; no whole-world cameras
  (129 gap), no 2,100 providers yet (999 seed + 1,101 gap), no bright
  screen/way/asset without its owning registry saying so.
- Registry presence (bots, boxes, profiles, parsers) is not a running
  worker, a connection, or a grant. WORKERS ACTIVE still needs fresh
  heartbeats; Tool Router availability is 0 until the owner tap.
- Counts are as of this worktree on 2026-12-30; the test fails on
  drift in either direction for the pinned headline denominators.
