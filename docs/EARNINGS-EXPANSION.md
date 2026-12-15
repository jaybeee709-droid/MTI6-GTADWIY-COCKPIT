# EARNINGS EXPANSION + UNIVERSAL DASHBOARD — doctrine (2026-12-13)

Track D (Bot Expansion Engine), built on Daniel's "proceed despite
check" (2026-12-13). Contract:
`packages/knowledge-data/src/bot-expansion-engine.ts` (web shim
`src/bot-expansion-engine.ts`; Expo mobile/tablet imports the same
file — phone = tablet, one contract, no copy). Web panels mount in
Earnings World and Bot Ops; Expo panels mount in Earnings and Bot
Operations, 44px targets, honest states identical to web.

Standing reported counts, kept distinct and never collapsed into
"all live": Crypto **53/58** screens live-leg + **2** structured
+ **3** gated/no-feed + **0** no-live-leg = 58; mode buttons on
**31** screens; bots present **58/58**.

## The expansion chain (in order, never skipped)

1. **New category found** — a candidate is *recorded* with
   provenance and discoverer (STAR / a canonical Tribe principal /
   Daniel), truthState `UNVERIFIED`, state `DRAFT_OWNER_REVIEW`.
   The discovery feed itself is `NOT_CONNECTED`: nothing
   auto-discovers yet, and discovery never seeds a category.
2. **Business database** — an empty shell in the framework.
   Businesses enter only as recorded records with provenance.
3. **Opportunity engine** — opportunities derive only from recorded
   records; the pipeline ends at `PREPARED`, Daniel decides/signs.
   No return/APY fields exist.
4. **World Engine Map layer** — the same one master map
   (`docs/WORLD-ENGINE-MAP.md`). A pin needs a recorded business
   with recorded coordinates + provenance. The Crypto globe-ball
   never carries local businesses.
5. **Knowledge base** — entries recorded with provenance,
   `UNVERIFIED` until evidence promotes them; uncertain identity
   anchors are omitted / marked UNKNOWN, never filled in.
6. **Immersive store** — bot-drafted shell (8 sections, 6 rooms)
   as `DRAFT_OWNER_REVIEW`, 0 inventory, 0 prices.
7. **Assign bots** — STAR (he/him) coordinates; the 12 canonical
   Tribe principals keep their names, roles are assignments only;
   Angels stay a separate registry, never assigned as Tribe.
   Bots prepare only — never sign, hold keys, or move money.
8. **Present to Daniel** — a packet naming measured counts,
   UNKNOWNs, guardrails and the exact decisions needed.

## The approval gate

**Framework generation happens only after a recorded Daniel
approval** (who + timestamp + where it is recorded) on the
candidate. A bot can never approve its own discovery. Even after
approval, the generated framework is an **empty, honest shell** —
zero businesses, opportunities, pins, knowledge entries, inventory
and prices — and it lands as `DRAFT_OWNER_REVIEW` for Daniel's
review. No fake seeding, businesses, inventory or prices, ever.
UNKNOWN is never zero; there is no 0–100 score anywhere in the
chain. Earnings read `UNKNOWN` until a connected financial
authority exists.

## Universal dashboard + sitemap (LIVE vs FRAMEWORK vs PLANNED)

Readiness words mean exactly one thing and are never upgraded by
wording — only by a verified build:

- **LIVE** — a built surface exists today.
- **FRAMEWORK** — contract + empty shell; no connected
  feed/database behind it.
- **PLANNED** — doctrine only, not built.

| Surface | Readiness | Honest note |
|---|---|---|
| World Globe / World Engine Map | LIVE | One master map; `NO_DATA`/`NOT_CONNECTED` until recorded businesses pin |
| Earnings World (20 categories) | LIVE | Recorded opportunities only; totals UNKNOWN (dash), never zero |
| Crypto World | LIVE | 53/58 + 2 structured + 3 gated/no-feed + 0 no-live-leg; modes 31; bots 58/58; separate crypto globe-ball |
| Bot Operations | LIVE | STAR + canonical 12; workers record-system only, execution DISABLED |
| Opportunities / Positions / Hard Assets | LIVE | Master-map surfaces; pipeline ends at PREPARED |
| Knowledge base / Encyclopedia | LIVE | UNVERIFIED until evidence; provenance on every record |
| Bot Expansion Engine (this contract) | FRAMEWORK | Chain + approval gate + empty framework; discovery `NOT_CONNECTED` |
| Immersive store per new category | FRAMEWORK | Blueprint shell `DRAFT_OWNER_REVIEW`, 0 inventory, 0 prices |
| Auto-discovery of new categories | PLANNED | Candidates recorded manually until Daniel approves a source |
| Populated business database per category | PLANNED | Population waits on recorded sources Daniel names |

The same sitemap lives in code (`EXPANSION_SITEMAP`) and renders
on the web and Expo panels, so doctrine and UI cannot drift
silently — the test suite checks both.

## Verification

- `node scripts/bot-expansion-engine-test.mjs` — chain order,
  approval gate (no framework before recorded Daniel approval),
  empty-shell guarantees, canonical-name enforcement (Angels
  refused as assignees), UNKNOWN-never-zero, sitemap readiness
  vocabulary, web/mobile wiring, this doctrine.
- `npx tsc --noEmit` and `npm run build` read directly (exit
  codes never masked through a pipe).
- A category is "verified" only by evidence with provenance;
  absence of errors is not verification, and a recorded approval
  to generate a framework does not promote any record's
  truthState.
