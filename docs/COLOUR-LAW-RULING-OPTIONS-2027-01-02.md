# Colour-law ceiling ruling — options for owner (2027-01-02, cycle8 Lane B)

Status: PREPARED, not ruled. No ceiling raised by this lane. Execution DISABLED.

## Measured truth at 745e020

`node scripts/honesty-colour-law-test.mjs` → **57/57 PASS**, 1508 src files scanned.
There is no current failure. The open item is the cycle5 re-base (base 306a6c9,
recorded in the test header as "OWNER RULING OWED on the raise"), which lifted
ceilings to exactly the reviewed counts. Every non-zero category now sits **at**
its ceiling — zero headroom — so the next innocent same-line pairing (a legend
line, a brand accent, a law-statement string) fails the suite and forces this
ruling under time pressure unless it is made now.

| Category (same line unless noted) | Count = ceiling | Was (pre-cycle5) |
|---|---|---|
| green + absence label | 3 | 1 |
| red family + calm/idle/normal | 3 | 3 |
| red family + absence label | 1 | 1 |
| live blue + absence label | 16 | 8 |
| violet + absence label | 5 | 3 |
| violet + verified/profit/success/critical | 1 | 0 |
| amber + verified/profit/success/executed | 3 | 2 |
| green + critical/danger/loss/negative | 0 | 0 |
| amber + idle/quiet/calm | 0 | 0 |
| green + absence within ±3 lines (window) | 9 | 5 |
| red family + calm/idle/normal within ±3 lines (window) | 9 | 9 |

## What the pairings actually are (line-by-line, this run)

None renders absence as verified/live, calm as critical, or any status in the
wrong colour. Classes:

1. **Correct state→colour maps on one line** — e.g. `ToolboxPanel.tsx:9`
   (WIRED blue / NOT_CONNECTED amber), `EarningsMapModesPanel.tsx:20`
   (LIVE blue / NOT_CONNECTED grey), `WorkspaceLivePanels.tsx:325`,
   `CityModePanel.tsx:52` ternary. The heuristic sees blue + NOT_CONNECTED on
   one line; the render is correct.
2. **Brand accents beside honest status** — Chime green accent +
   `NOT_CONNECTED/NO_DATA` (`browser-command-center.ts:27`), PayPal blue
   accent + same (`:25`), Cash App/Chime accents (`app-core.tsx:246`).
   Accent is identity, status text stays honest; but green beside
   NOT_CONNECTED is the one pairing a reader could misread at a glance.
3. **Law-statement strings** — `creator-studio-design-20270101.ts:192`,
   `whole-app-20270101.ts:73` quote the rule ("absence never green") and
   trip the scan by naming both.
4. **Screen accent fields** — violet/blue `accent:` on DEX/CEX/news/wallet
   screen rows whose text mentions PREPARED/CATALOG/UNKNOWN
   (`globe-edge-screens-20261231.ts`, `unique-dex-cex-dashboards-20261231.ts`).
5. **Verified-gated red** — PlanetaryControlCenter red only under
   `verifiedActive > 0`; correct per law.
6. **Caution-correct amber** — DISCOVERED "none verified", UNVERIFIED chip,
   readiness amber beside a Verified count.

## Options

**A. Ratify the cycle5 ceilings as-is (recommended).** The raise already
happened with every pairing named and reviewed; ratifying closes the owed
ruling with zero code churn and keeps the ratchet: any *new* pairing still
fails for review. Cost: zero headroom stays — the next legend/brand line
needs a named, reviewed ceiling bump in its own commit (the test header
already requires exactly that).

**B. Fix pairings down to pre-cycle5 ceilings.** Split one-line state maps
across lines, move brand accents off the status line (or grey Chime/PayPal
accents while NOT_CONNECTED), reword law strings to avoid hex+absence on one
line. Restores 1/8/3/0/2/5 ceilings. Cost: churn in ~15 files for a heuristic
scan, and splitting correct maps purely to please the scanner makes the code
less readable; brand-accent greying is a real visual change only the owner
should pick. Partial variant B1: fix only class 2 (Chime green beside
NOT_CONNECTED — the sole glance-misread risk) and ratify the rest.

**C. Named allowlist instead of ceilings.** Exempt reviewed file:line
pairings by name; ceiling becomes "no unlisted pairing". Strictest and
self-documenting, but allowlist entries rot as lines move, and it is a bigger
test rewrite than the problem warrants today.

## Recommendation

**A, with B1 as an owner visual choice**: ratify the reviewed ceilings now so
the owed ruling closes; separately decide whether Chime's green brand accent
should grey out while NOT_CONNECTED. Do not raise any ceiling further
without naming the new pairing in the commit, per the test header.

Owed after ruling: if A/B1, one-line header note in
`scripts/honesty-colour-law-test.mjs` recording the ruling date (integrator
or next lane; not done here — ceiling file untouched by this lane).
