# EARNINGS VENTURES — land / build / rent / sell / farm / restaurant / cars (2026-12-13)

Daniel's direction, recorded 2026-12-13 night: *"We buy land and
build hotels/houses to rent and sell, cars all ourselves. Once
food grown selling those, buying land build restaurants making
meals with food grown. Put stuff that belongs on to-do list and
build what you can."*

Contract: `packages/knowledge-data/src/earnings-ventures.ts`
(web shim `src/earnings-ventures.ts`; Expo mobile/tablet imports
the same file — phone = tablet, one contract, no copy). Built on
the Mission Control contract (`mission-control.ts`, landed
0459b47): goals are missions, to-dos are tasks with
dependencies, the Dream Engine / $3M Sovereign Campus trigger /
guardrails govern every spend-shaped step. Web panel
`src/worlds/EarningsVenturesPanel.tsx` mounts in Earnings World
and in Mission Control → **Ventures & To-Dos**; Expo panel
`mobile/src/components/EarningsVenturesPanel.tsx` mounts in
mobile Earnings and Mission Control. Selected venture pops large
in the centre; sublayers are pinnable in-session.

## Honest state

Every venture is **STRUCTURED** or **PLANNED** — none is LIVE.
Nothing is owned, built, grown, stocked, listed, rented, sold or
earning. No fake properties, cars, crops, menus, prices, rents
or revenue. **Cost and revenue are UNKNOWN** until a sourced
estimate/record with provenance exists — UNKNOWN is never zero.
No 0–100 scores; qualitative bands and measured counts only.
Map pins only from sourced recorded locations (today: NO_PINS,
nothing venture-related on the Crypto Globe). Bots research and
prepare; **Daniel approves every spend, sign and commitment**,
and only Daniel completes a mission. Execution DISABLED. STAR
is he/him, above the 12 canonical Tribe principals; venture
presenters are canonical Tribe names and functional labels are
assignment roles only; Angels are never assigned. Crypto counts
preserved exactly: **53/58 live-leg + 2 structured + 3 gated/no-feed
+ 0 no-live-leg = 58, modes 31, bots
58/58**. IndexedDB stays v3; no new store, no migration.

## The chains (dependencies, never skipped)

1. **Land → Build → Rent/Sell**: Land Acquisition → Build
   Houses & Hotels → Rent, Sell & Rentals Operations.
2. **Cars ourselves**: buy → build/repair → sell & rent, fleet
   operations — our own operation end to end.
3. **Farm → sell**: Land → Farm & Aquaculture (grow food, fish)
   → Sell the Produce.
4. **Farm-to-table**: Land + Farm → Build Restaurants → Meals
   from food we grew.
5. **Rentals operations** runs what we built/rent: tenants and
   guests, maintenance, turnover, recorded income only.

## Ventures

| Venture | State | Presenter (assignment) | Depends on |
|---|---|---|---|
| Land Acquisition — buy land ourselves | STRUCTURED | JUDAH (Property) | — (research can start) |
| Build Houses & Hotels | PLANNED | REUBEN (Builder) | Land Acquisition |
| Rent, Sell & Rentals Operations | PLANNED | LEVI (Operations) | Build Houses & Hotels |
| Cars — buy, build, sell & rent, all ourselves | STRUCTURED | ISSACHAR (Logistics) | — (research can start) |
| Farm & Aquaculture — grow our own food | PLANNED | JOSEPH (Operations) | Land Acquisition |
| Restaurants — meals from food we grew | PLANNED | ASHER (Operations) | Land Acquisition + Farm & Aquaculture |

Each venture screen carries: intent in Daniel's words, phases,
sections, pinnable sublayers (permits/legal/tax/insurance
research included), Mission Control missions with qualitative
progress (UNKNOWN/NOT_STARTED from unmet requirements — never a
percentage or score), the to-do list with dependencies, gates,
related ventures, cost UNKNOWN, revenue UNKNOWN, map NO_PINS,
and its Sovereign Campus link.

## Gates

- **Profits-only funding gate**: venture spend unlocks only
  from sourced **VERIFIED** profits, and only by Daniel's
  decision. UNKNOWN or UNVERIFIED profits keep the gate LOCKED;
  even a passed gate only sends a prepared spend to Daniel for
  review — **never auto-spend**. Capital is not risked to fund
  ventures; Daniel loses money only by spending it.
- **$3M Sovereign Campus trigger**: campus acquisition/build
  stays LOCKED until sourced VERIFIED wealth reaches
  $3,000,000 and Daniel unlocks it. Venture research, skills
  and recorded verified profits may feed the campus program;
  projections and UNVERIFIED figures never count, and no
  venture path bypasses the trigger.
- **Daniel gate**: every spend, sign, offer, lease, sale,
  rental, hire and commitment stops at an OWNER_DECISION to-do.
  Bots never spend, sign, complete, submit offers, or contact
  sellers/tenants as Daniel.
- **Permits / legal / tax / insurance** are research to-dos
  prepared as questions for Daniel's professionals from
  official sources — bots do not present themselves as licensed
  advisors, and filings happen only by Daniel's decision.

## Mission Control missions (12)

All missions are PLANNING / RESEARCHING / LOCKED — none ACTIVE,
none COMPLETED. Budgets and cost ranges are UNKNOWN.

| Mission | Status | Assigned | Depends on |
|---|---|---|---|
| Profits-only funding gate for all ventures | PLANNING | STAR (Finance) | — |
| Research land to buy | RESEARCHING | JUDAH (Property) | — |
| Buy land — prepared package, Daniel signs | LOCKED | JUDAH (Property) | profits gate + land research |
| Build houses & hotels on our land | LOCKED | REUBEN (Builder) | buy land |
| Rent and sell what we built | LOCKED | LEVI (Operations) | build |
| Rentals operations — run it ourselves | LOCKED | LEVI (Operations) | rent/sell |
| Cars ourselves — buy and build | PLANNING | ISSACHAR (Logistics) | profits gate |
| Sell & rent our cars — fleet operations | LOCKED | ISSACHAR (Operations) | cars buy/build |
| Grow food — farm & aquaculture | LOCKED | JOSEPH (Operations) | buy land |
| Sell the food we grew | LOCKED | JOSEPH (Operations) | farm/aquaculture |
| Buy land & build our restaurants | LOCKED | ASHER (Builder) | buy land + profits gate |
| Restaurant meals from food we grew | LOCKED | ASHER (Operations) | restaurant build + farm |

## The to-do list (explicit)

68 to-dos in dependency order. Within a mission each to-do
depends on the one before it; a mission's first to-do also
depends on the last to-do of each mission it depends on.
`[DANIEL]` = stops at Daniel's approval/decision/signature.
Locked missions' to-dos are LOCKED; research/planning missions'
to-dos are AVAILABLE for bot research/preparation only. A bot
never marks a to-do done.


### Profits-only funding gate for all ventures (`mission-venture-profits-gate`)

1. Record with Daniel what counts as verified profit (source + evidence standard) — OWNER_DECISION, Finance assignment **[DANIEL]** (`mission-venture-profits-gate-todo-define-profits`)
2. Record sourced profits only — UNKNOWN until a verified record exists, never zero — RESEARCH, Finance assignment (`mission-venture-profits-gate-todo-record-profits`)
3. Prepare the profits-gate checklist every venture spend must pass — PREPARATION, Finance assignment (`mission-venture-profits-gate-todo-gate-checklist`)
4. STOP: Daniel decides each venture spend from verified profits — no auto-spend — OWNER_DECISION, Finance assignment **[DANIEL]** (`mission-venture-profits-gate-todo-daniel-decision`)

### Research land to buy (criteria, regions, lawful candidates) (`mission-venture-land-research`)

5. Record land criteria with Daniel (acreage, zoning path, water, power, access) — OWNER_DECISION, Property assignment **[DANIEL]** (`mission-venture-land-research-todo-criteria`)
6. Research target regions from lawful/official sources; record provenance — RESEARCH, Property assignment (`mission-venture-land-research-todo-regions`)
7. Record candidate parcels UNVERIFIED with source — or state NO_DATA honestly — RESEARCH, Property assignment (`mission-venture-land-research-todo-candidates`)
8. Check zoning, utilities, flood/wetlands and road access per candidate or mark UNKNOWN — RESEARCH, Property assignment (`mission-venture-land-research-todo-zoning-utilities`)
9. Research permits/legal/tax/insurance questions for land purchase (for Daniel’s professionals) — RESEARCH, Legal Review assignment (`mission-venture-land-research-todo-permits-legal`)
10. Compare candidates in qualitative bands with evidence — no numeric score — PLANNING, Risk assignment (`mission-venture-land-research-todo-compare`)

### Buy land — prepared package, Daniel signs (`mission-venture-land-acquisition`)

11. Prepare due-diligence pack: title, liens/tax, easements, mineral rights, restrictions — PREPARATION, Property assignment (`mission-venture-land-acquisition-todo-due-diligence`)
12. Prepare full cost stack from sourced figures (UNKNOWN lines named, no invented total) — RESEARCH, Finance assignment (`mission-venture-land-acquisition-todo-cost-stack`)
13. Draft offer package for Daniel review — bots never submit an offer — PREPARATION, Legal Review assignment (`mission-venture-land-acquisition-todo-offer-pack`)
14. STOP: Daniel approves, signs and transacts himself; bots never spend or sign — OWNER_DECISION, Finance assignment **[DANIEL]** (`mission-venture-land-acquisition-todo-daniel-signs`)
15. Record ownership documents and recorded location (pin only from sourced coordinates) — VERIFICATION, Knowledge assignment **[DANIEL]** (`mission-venture-land-acquisition-todo-record-ownership`)

### Build houses & hotels on our land (`mission-venture-build-houses-hotels`)

16. Prepare house/hotel designs and layouts for Daniel review — PLANNING, Builder assignment (`mission-venture-build-houses-hotels-todo-designs`)
17. Research building permits, code, occupancy and inspection requirements (official sources) — RESEARCH, Legal Review assignment (`mission-venture-build-houses-hotels-todo-permits-code`)
18. Gather sourced builder/material quotes; cost UNKNOWN until quoted with provenance — RESEARCH, Procurement Research assignment (`mission-venture-build-houses-hotels-todo-quotes`)
19. Research builder’s risk/liability insurance and property-tax questions — RESEARCH, Legal Review assignment (`mission-venture-build-houses-hotels-todo-tax-insurance`)
20. STOP: Daniel approves design, budget and builder before any commitment — OWNER_DECISION, Builder assignment **[DANIEL]** (`mission-venture-build-houses-hotels-todo-daniel-approves`)
21. Track construction from recorded evidence only; unmeasured progress is UNKNOWN — MONITORING, Operations assignment (`mission-venture-build-houses-hotels-todo-build-track`)
22. Prepare inspection/completion checklist; completion only on Daniel confirmation — VERIFICATION, Operations assignment **[DANIEL]** (`mission-venture-build-houses-hotels-todo-inspection`)

### Rent and sell what we built (`mission-venture-rent-sell`)

23. Prepare rent-vs-sell comparison per property in qualitative bands — PLANNING, Finance assignment (`mission-venture-rent-sell-todo-rent-vs-sell`)
24. Record sourced pricing comparables with provenance — no invented rent or price — RESEARCH, Research assignment (`mission-venture-rent-sell-todo-pricing`)
25. Research lease/sale law, landlord/hotel licensing, tax and insurance questions — RESEARCH, Legal Review assignment (`mission-venture-rent-sell-todo-legal-tax`)
26. Draft listing package for Daniel approval — nothing listed without him — PREPARATION, Operations assignment (`mission-venture-rent-sell-todo-listing-pack`)
27. STOP: Daniel approves and signs every lease, sale or booking agreement — OWNER_DECISION, Operations assignment **[DANIEL]** (`mission-venture-rent-sell-todo-daniel-signs`)

### Rentals operations — run it ourselves (`mission-venture-rentals-operations`)

28. Research lawful tenant/guest screening and booking process — RESEARCH, Legal Review assignment (`mission-venture-rentals-operations-todo-tenant-process`)
29. Prepare cleaning, maintenance and turnover checklists — PREPARATION, Operations assignment (`mission-venture-rentals-operations-todo-ops-checklists`)
30. Record maintenance issues from real reports only — no fake work orders — MONITORING, Operations assignment (`mission-venture-rentals-operations-todo-maintenance-queue`)
31. Record rental income from source documents or keep UNKNOWN — VERIFICATION, Finance assignment (`mission-venture-rentals-operations-todo-income-record`)
32. Report operations and open decisions to Daniel; he approves changes — OWNER_DECISION, Operations assignment **[DANIEL]** (`mission-venture-rentals-operations-todo-daniel-review`)

### Cars ourselves — buy and build (`mission-venture-cars`)

33. Research cars with sourced prices and provenance — no invented listings — RESEARCH, Research assignment (`mission-venture-cars-todo-research-cars`)
34. Prepare inspection, title/VIN and history checklist for Daniel — PREPARATION, Logistics assignment (`mission-venture-cars-todo-inspection-title`)
35. Research insurance, registration and tax requirements (official sources) — RESEARCH, Legal Review assignment (`mission-venture-cars-todo-insurance-registration`)
36. List workshop tools/parts into equipment acquisition tracking (Daniel buys) — PLANNING, Builder assignment (`mission-venture-cars-todo-workshop-path`)
37. STOP: Daniel approves and buys each car himself — bots never purchase — OWNER_DECISION, Finance assignment **[DANIEL]** (`mission-venture-cars-todo-daniel-buys`)
38. Record owned vehicle, condition and documents from Daniel’s record — VERIFICATION, Knowledge assignment **[DANIEL]** (`mission-venture-cars-todo-record-vehicle`)

### Sell & rent our cars — fleet operations (`mission-venture-car-fleet-operations`)

39. Research dealer/rental licensing requirements from official sources — RESEARCH, Legal Review assignment (`mission-venture-car-fleet-operations-todo-licensing`)
40. Compare rental/commercial insurance from sourced quotes — RESEARCH, Procurement Research assignment (`mission-venture-car-fleet-operations-todo-rental-insurance`)
41. Draft sale/rental agreement questions for Daniel’s legal professional — PREPARATION, Legal Review assignment (`mission-venture-car-fleet-operations-todo-agreements`)
42. Record sourced sale/rental pricing comparables — no invented prices — RESEARCH, Research assignment (`mission-venture-car-fleet-operations-todo-pricing`)
43. STOP: Daniel approves and signs every car sale or rental — OWNER_DECISION, Operations assignment **[DANIEL]** (`mission-venture-car-fleet-operations-todo-daniel-signs`)
44. Record fleet activity and income from source or keep UNKNOWN — MONITORING, Operations assignment (`mission-venture-car-fleet-operations-todo-fleet-record`)

### Grow food — farm & aquaculture (`mission-venture-farm-aquaculture`)

45. Research crops, orchards and fish species for the recorded place and climate — RESEARCH, Research assignment (`mission-venture-farm-aquaculture-todo-crop-fish-research`)
46. Prepare soil/water testing plan; results recorded as measured or UNKNOWN — PREPARATION, Operations assignment (`mission-venture-farm-aquaculture-todo-soil-water`)
47. Research farm/aquaculture permits, zoning and water-use rules (official sources) — RESEARCH, Legal Review assignment (`mission-venture-farm-aquaculture-todo-permits`)
48. List farm/pond equipment into acquisition tracking; cost UNKNOWN until quoted — PLANNING, Procurement Research assignment (`mission-venture-farm-aquaculture-todo-equipment`)
49. STOP: Daniel approves planting/stocking plan and every purchase — OWNER_DECISION, Operations assignment **[DANIEL]** (`mission-venture-farm-aquaculture-todo-daniel-approves`)
50. Record harvest from real activity only — no yield invented — VERIFICATION, Operations assignment (`mission-venture-farm-aquaculture-todo-harvest-record`)

### Sell the food we grew (`mission-venture-sell-produce`)

51. Research farm-stand/market/wholesale sale channels and their rules — RESEARCH, Research assignment (`mission-venture-sell-produce-todo-channels`)
52. Research food-safety, handling, storage and labeling requirements — RESEARCH, Legal Review assignment (`mission-venture-sell-produce-todo-food-safety`)
53. Record sourced produce pricing comparables with provenance — RESEARCH, Finance assignment (`mission-venture-sell-produce-todo-pricing`)
54. Research sales tax, business license and insurance questions — RESEARCH, Legal Review assignment (`mission-venture-sell-produce-todo-tax-licenses`)
55. STOP: Daniel approves pricing, channel and first sale — OWNER_DECISION, Operations assignment **[DANIEL]** (`mission-venture-sell-produce-todo-daniel-approves`)
56. Record produce income from source documents or keep UNKNOWN — VERIFICATION, Finance assignment (`mission-venture-sell-produce-todo-income-record`)

### Buy land & build our restaurants (`mission-venture-restaurant-build`)

57. Record restaurant site criteria with Daniel (land, access, utilities, zoning) — OWNER_DECISION, Property assignment **[DANIEL]** (`mission-venture-restaurant-build-todo-site-criteria`)
58. Research health permits, food-service licensing, zoning and inspections (official sources) — RESEARCH, Legal Review assignment (`mission-venture-restaurant-build-todo-permits-health`)
59. Gather sourced build-out and kitchen-equipment quotes; cost UNKNOWN until quoted — RESEARCH, Procurement Research assignment (`mission-venture-restaurant-build-todo-build-quotes`)
60. Research business license, sales tax and liability-insurance questions — RESEARCH, Legal Review assignment (`mission-venture-restaurant-build-todo-tax-insurance`)
61. STOP: Daniel buys the land, approves the build and signs everything himself — OWNER_DECISION, Builder assignment **[DANIEL]** (`mission-venture-restaurant-build-todo-daniel-signs`)
62. Track build from recorded evidence; completion only on Daniel confirmation — MONITORING, Operations assignment (`mission-venture-restaurant-build-todo-build-track`)

### Restaurant meals from food we grew (farm-to-table) (`mission-venture-restaurant-meals`)

63. Map recorded farm supply to menu needs; gaps read UNKNOWN, never filled in — PLANNING, Operations assignment (`mission-venture-restaurant-meals-todo-supply-map`)
64. Draft farm-to-table menu from recorded grown supply only — PREPARATION, Operations assignment (`mission-venture-restaurant-meals-todo-menu-draft`)
65. Prepare food-safety, storage and kitchen procedures from official guidance — PREPARATION, Legal Review assignment (`mission-venture-restaurant-meals-todo-food-safety`)
66. Research staffing roles and lawful hiring requirements — bots never hire — RESEARCH, Legal Review assignment (`mission-venture-restaurant-meals-todo-staffing`)
67. STOP: Daniel decides to open, approves menu/pricing and signs agreements — OWNER_DECISION, Operations assignment **[DANIEL]** (`mission-venture-restaurant-meals-todo-daniel-opens`)
68. Record meals served and income from source or keep UNKNOWN — VERIFICATION, Finance assignment (`mission-venture-restaurant-meals-todo-income-record`)

## Verification

- `node scripts/earnings-ventures-test.mjs` — venture/mission/
  to-do census, dependency chains (land→build→rent/sell,
  farm→sell, land+farm→restaurant meals), presenter canonical
  Tribe enforcement (Angels refused), profits gate and $3M
  trigger locked on UNKNOWN/UNVERIFIED and review-only when
  verified, UNKNOWN-never-zero cost/revenue, NO_PINS, no
  scores, web + mobile wiring, this doctrine.
- `npx tsc --noEmit`, `npm run build`, route smoke — read
  directly, exit codes never masked through a pipe.
- A venture becomes more than STRUCTURED/PLANNED only by
  recorded evidence with provenance and Daniel's confirmation —
  absence of errors is not verification, and a prepared package
  is not a purchase.
