# Earnings Design System — 2026-12-14

Owner direction (Dec 14, 2026): "design them beautiful with our color set up
gamify style of uses and classy professional look for each screens that pop up".

This document describes what was built in the `lane/earn-design` lane. It is a
design record, not a claim of earnings, listings, accounts, or live data.
Implementation home: `src/worlds/earnings-design.tsx` (new, 146 lines), consumed
by the Earnings panels listed under "What changed" below.

## 1. Colour law

Base is black / navy / deep blue. Colour is meaning, not decoration: a colour
may only appear when the state it denotes is actually recorded.

| Token | Value | Meaning — and only this meaning |
| --- | --- | --- |
| `navy` | `#060B1E` | Page/hero base (black-navy) |
| `deepBlue` | `#0A1B3D` | Deep-blue hero mid-stop |
| `panel` | `#0B1226` | Panel surface |
| `card` | `#0E1834` | Card surface |
| `cyan` | `#00B7FF` | Live accent / interactive / quest-open |
| `electric` | `#2E7CF6` | Electric-blue borders and structure |
| `violet` | `#8B5CFF` | STAR / AI only |
| `gold` | `#D4AF37` | Value / treasury trim |
| `goldBright` | `#FFD76A` | Value tier badges, next-action text |
| `amber` | `#FFB020` | Caution / structured / unverified state |
| `silver` | `#C7CEDA` | Neutral badge / body-on-navy text |
| `muted` | `#93A0B8` | Secondary / provenance text |
| green | `#32D74B` | **Verified only** — verified profit/state. Never absence, never an empty state, never "looks positive" |
| red | (alarm red) | **Critical only** — a verified active critical alert. Unused in this lane |

Rules that follow from the table:

- Green `#32D74B` is not a palette colour to sprinkle for optimism. If nothing
  is verified, green does not render. Empty lanes read `NOT_CONNECTED` /
  `NO_DATA` in navy, cyan, silver, or amber — classy, never faked.
- Red is not for "important", "new", or emphasis. No verified active critical
  alert, no red.
- Violet `#8B5CFF` never denotes a generic category; it is STAR/AI.
- Gold denotes value/treasury and recorded exploration tiers; it never denotes
  money earned unless that money is recorded and verified (then green's rule
  also applies).
- Amber `#FFB020` carries caution and the honest `STRUCTURED` / unverified
  state of the screens below.

Gradients (all derived from the tokens above, no new hues):

- `heroGradient` — `linear-gradient(135deg, navy 0%, deepBlue 55%, #12306E 100%)`
  for hero headers and pop-up sheets.
- `cardGradient(accent)` — card → panel with a 8%-alpha wash (`${accent}14`)
  of the screen's own accent, so each screen keeps its identity inside the
  shared navy system.
- `goldTrim` — transparent → gold → transparent hairline; the classy rule
  under headers and across the top of a pop-up sheet. 1–2px only.

## 2. Gamify honestly

Gamification is allowed; fabricated progress is not. Rings, badges, tiers, and
quest cards are tied to **real recorded state only**: recorded visits,
recorded entries, and recorded pipeline stages.

Hard rules:

- No fake earnings. No amount, total, trend, or profit is rendered without a
  recorded, sourced record behind it. Unavailable earnings are a dash /
  `NO_DATA` / `NOT_CONNECTED`, never zero.
- No XP from money not earned. Exploration progress counts recorded visits
  and recorded sourced entries — never sales, prices, bookings, or earnings.
- Qualitative tiers, no numeric rating, and no percent figure rendered as a
  score. A ring shows the raw recorded count (`done/total`), not a grade.
- A badge states a recorded fact (`EXPLORED ✓ RECORDED`) or an honest open
  state (`QUEST OPEN`); it never implies an account, listing, partnership,
  or income.
- `DISCOVERED ≠ VERIFIED ≠ SUPPORTED ≠ TRANSACTIONALLY_AUTHORIZED` holds in
  the visual layer too: discovery styling (cyan/amber) must not borrow
  verified styling (green).

Primitives built in `earnings-design.tsx`:

- `QuestRing { done, total, label, accent?, size? }` — SVG progress ring over
  real recorded counts. `done` is clamped to `0..total`; `total = 0` renders
  an empty ring, not a full one. Centre text is the literal `done/total`
  count. Exposed as `role="img"` with
  `aria-label="<label>: <done> of <total> recorded"`; the SVG itself is
  `aria-hidden`.
- `explorerTier(visited, total)` — qualitative tier from recorded visits
  only: `UNEXPLORED` (0) → `SCOUT` (< ⅓) → `EXPLORER` (< ⅔) →
  `PATHFINDER` (< all) → `CARTOGRAPHER` (all). It measures exploration of
  the cockpit, never earning performance.
- `EarnBadge { tone }` — pill badge; tones `gold | violet | cyan | amber |
  silver`, each rendered as a 40%-alpha border, 8%-alpha fill, mono 9px
  tracked text in the tone colour. Gold = value tiers, violet = STAR/AI,
  cyan = quest open, amber = caution/structured, silver = neutral.
- `QuestHeader { eyebrow, title, right? }` — quest-style section header:
  cyan mono eyebrow, white title, optional right slot (ring + tier badge),
  gold-trim rule underneath. Wraps instead of overflowing on narrow screens.

## 3. PopSheet contract

`PopSheet` is the one pop-up detail sheet for Earnings screens ("each screens
that pop up"). Every screen detail opens through it; panels do not invent
their own modal.

Props (all required except `children` content):

```tsx
<PopSheet
  title={string}       // screen label
  eyebrow={string}     // group · motif, in the screen accent
  accent={string}      // screen accent colour
  provenance={string}  // where this state comes from
  nextAction={string}  // the one honest next step
  onClose={() => void}
>
  {children}
</PopSheet>
```

Contract:

- **360px-safe.** Full-width sheet anchored to the bottom on small screens
  (`items-end`, top corners rounded), centred card from `sm:` up
  (`sm:items-center`, `max-w-3xl`, all corners rounded). Width is `w-full`
  with no fixed pixel width, so it cannot overflow a 360px viewport; the
  title truncates (`truncate`, `min-w-0`) rather than pushing the close
  button off-screen.
- **Height-bounded and scrollable.** `max-h-[92dvh]`, flex column: header and
  footer are `shrink-0`, only the body scrolls (`min-h-0 flex-1
  overflow-y-auto`). Provenance and next action are therefore always visible,
  never scrolled away.
- **44px close.** The close button is `min-h-[44px] min-w-[44px]`, circular,
  `aria-label="Close <title>"`. Backdrop click and `Escape` also close
  (keydown listener registered on mount, removed on unmount).
- **Provenance + next action footer.** Always rendered, on a black/40 strip
  above a white/10 divider: `PROVENANCE · …` in muted mono, then
  `NEXT ACTION · …` in gold-bright mono. A sheet that cannot state its
  provenance and its next honest action does not ship.
- **Semantics.** `role="dialog"`, `aria-modal="true"`,
  `aria-label="<title> detail sheet"`; backdrop is a real button labelled
  "Close detail sheet". Backdrop is black/70 with backdrop blur.
- **Look.** `heroGradient` body, 2px `goldTrim` top rule, accent-tinted
  border (`${accent}88`) and soft accent glow (`0 0 44px ${accent}33`).
  The accent identifies the screen; the navy/gold frame keeps it classy and
  consistent.

First consumer: `EarningsScreensPanel` — selecting a screen card now opens a
`PopSheet` (previously an inline article) with provenance composed from the
screen's `stateEvidence`, sitemap node, immersive template, and presenter
("assignment, STAR above"), and `nextAction` set to the screen's mission
label. The mission itself is recorded-only: record the first sourced entry,
discovery only.

## 4. Screens, enumerated honestly

Counts are census counts of structured records, not claims of live capability.
Every named screen below is `STRUCTURED` / `UNVERIFIED` with listings
`NO_DATA`, price `UNKNOWN`, account/booking `NOT_CONNECTED`, partnership
`NONE_CLAIMED`, pins `NO_PINS`, execution `DISABLED`, until the owner records
real state.

- **17 named screens** (`EARNINGS_SCREENS`): Shopify, Amazon, Temu
  (E-Commerce Platforms); Gold, Gems, Diamonds (Gold · Gems · Diamonds);
  Mobiles; and the Rentals hub with its nine sub-screens — Rent Homes,
  Rent Cars, Hotels & Stays, Boats, Equipment, Storage, Land, RVs &
  Campers, Anything Rentable. Each has a motif, accent, themed zones,
  sublayers, requirements, risks, bot research tasks, lawful official-source
  seams, and a recorded-only mission. Presenters are Tribe assignments;
  STAR stays above them.
- **23 discovery seams** — the governed discovery-seam registry
  (`earnings-discovery-seams`): named, lawful routes by which an opportunity
  could be discovered and recorded. A seam is a route to evidence, not a
  feed, account, or listing; seams that are not connected read
  `NOT_CONNECTED` and are never scraped around.
- **Canonical 20** — the 20 canonical Earnings categories
  (`EARNINGS_CATEGORIES`, "All 20" tab) are untouched by this lane. The 17
  named screens map onto them via `canonicalRefs` (e.g. platforms →
  Commerce Opportunities, rentals → Rental Opportunities) or sit honestly
  beside them as expansion lanes (Gold/Gems/Diamonds, `canonicalRefs: []`,
  "EXPANSION LANE") — no canonical category is renamed, replaced, or
  silently redefined.
- **Sitemap 92** — the 92-node Earnings sitemap (`earnings-sitemap`) is the
  full node census the screens hang from; each named screen cites its
  `sitemapNodeId` in its PopSheet provenance. 92 nodes is structure, not 92
  live features.

Reading the numbers together: 92 sitemap nodes ⊇ 20 canonical categories,
with 17 named immersive screens and 23 discovery seams as the designed,
honest surface. None of the four numbers is an earnings, user, listing, or
worker count.

## 5. What changed in this lane

`git diff --stat` at time of writing (branch `lane/earn-design`; the new
`src/worlds/earnings-design.tsx` is untracked, so it does not appear in the
diff stat):

```text
 icons/icon-192.png                    | Bin 3729 -> 22174 bytes
 icons/icon-512-maskable.png           | Bin 9012 -> 77237 bytes
 icons/icon-512.png                    | Bin 10970 -> 102860 bytes
 mobile/src/screens/EarningsScreen.tsx |  17 +++++++++
 src/worlds/EarningsEnginePanel.tsx    |   4 +-
 src/worlds/EarningsImmersiveShell.tsx |  10 ++---
 src/worlds/EarningsLivePanel.tsx      |  14 +++----
 src/worlds/EarningsReviewPanel.tsx    |   4 +-
 src/worlds/EarningsScreensPanel.tsx   |  70 +++++++++++++++++++---------------
 src/worlds/EarningsSitemapPanel.tsx   |  20 +++++-----
 src/worlds/EarningsVenturesPanel.tsx  |  18 ++++----
 src/worlds/EarningsWorld.tsx          |  32 +++++++++-------
 src/worlds/EarningsWorldMap.tsx       |  16 ++++----
 13 files changed, 118 insertions(+), 87 deletions(-)
```

Nature of the change: a design pass, not a data pass. Flat grey surfaces
(`#101010` / `#151515`, white/10 borders) are replaced with the navy system
(`#0B1226` panels, `#0E1834` cards, electric-blue borders, `heroGradient`
heroes, `cardGradient` screen cards with a hover lift, `goldTrim` rules).
`EarningsWorld` gains the hero treatment and a gold
"GOLD = VALUE · VIOLET = STAR" badge so the colour law is legible on the
screen itself. `EarningsScreensPanel` gains the Quest Board header
(`QuestRing` over recorded screen visits + `explorerTier` badge labelled
"TIER FROM RECORDED VISITS ONLY"), `EXPLORED ✓ RECORDED` / `QUEST OPEN`
badges on cards, and the `PopSheet` detail. No state, census, seam, or
execution behaviour is changed by the restyle; `CAN_EXECUTE` remains false
and nothing here connects an account or places an order.

## 6. Mobile parity note

Web and mobile share one knowledge home (`packages/knowledge-data`, re-exported
by `src/earnings-screens.ts`, `src/earnings-discovery-seams.ts`, and
`src/earnings-sitemap.ts`), so the 17 screens, 23 seams, canonical 20, and
sitemap 92 are the same records on phone, tablet, and web — parity of truth
first, parity of pixels second.

This lane's mobile change is `mobile/src/screens/EarningsScreen.tsx`
(+17 lines): a Quest Board card in the same system — deep-blue `#0A1B3D`
surface, electric-blue `#2E7CF6` border, 2px gold top border, 16px radius —
reading "QUEST BOARD · LEVEL …" with explored/total categories and recorded
opportunity counts from recorded discovery only, and stating the colour law
in-line ("Gold = value, violet = STAR, green only when verified profit
exists. Empty lanes read NOT_CONNECTED — classy, never faked."). Earnings
totals on mobile remain unavailable — a dash, never zero — because no
connected financial authority sits behind the screen.

Parity rules going forward:

- Same tokens, same meanings: a colour that means "verified" on web means
  "verified" on mobile, and is absent on both until verification exists.
- Same honest counts: rings/tiers/levels on mobile derive from the same
  recorded discovery state as web; no platform invents its own XP.
- Same pop-up contract, adapted to the platform: full-width, scrollable,
  44px close target, provenance + next action always visible, safe at
  360px width.
- A design change lands on both surfaces or is recorded as a deliberate,
  temporary divergence — never a silent drift.

## 7. Non-goals

- No financial execution, signing, account connection, booking, listing, or
  purchase is designed or implied by this system.
- No fabricated live data, geography, worker counts, or earning claims.
- No new taxonomy: the canonical 20 and the encyclopedia are untouched.
- No global restyle of other worlds; this system is Earnings-scoped and
  reuses the cockpit-wide colour law rather than replacing it.
