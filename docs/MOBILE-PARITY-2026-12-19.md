# Mobile parity sweep — 2026-12-19 (base 3377120)

Registry truth: mobile holds **25 canonical sections** (parity 25/25),
not 14 — 14 was the Dec 15 count before waves 2–6. No new section/tab
was added; gaps were closed inside existing sections.

## Sweep method
Web `src/**` panel/screen filenames vs mobile `mobile/src/**`, plus
`git log -- mobile` (last mobile-touching integration predates the
Dec 18–19 web surfaces). Many web-only filenames are sub-panels whose
mobile equivalent carries a different name; the top *user-facing*
gaps were the newest web surfaces with no mobile equivalent at all:

| Gap (web) | Mobile before | Fix |
|---|---|---|
| Paper DEX Arena + fair scorecard + sidebar scoreboard (5821d55, 3775df8) | absent | `PaperArenaPanel` in Crypto World; engine/scorecard moved to `packages/knowledge-data` single home, `src/` shims keep web/test paths |
| World Feeds registry + panel (d38432c) | absent | `WorldFeedsPanel` in GTADWIY; registry moved to shared home, `src/` shim |

## Intel wired
Both panels read the Intelligence Fabric (`rankIntel`): Paper shows
top-3 DEX intel (components + tribe proposal, PROPOSED_NOT_ASSIGNED,
CAN_EXECUTE=false) before any paper tap; World Feeds shows top intel
as prepare-only context that never enables a feed/camera/execution.

## Honesty locks kept
- PAPER ONLY: no real money/signing/orders/wallet; execution DISABLED.
- Only fresh LIVE marks fill/rank; stale/missing = NO_DATA unranked.
  Mobile's exact price attestation `CoinGecko via preview proxy`
  added to the source allowlist (no relabelling, invented sources
  still rejected).
- BUY edge claim is owner-entered, never invented; empty = rejected.
- World Feeds fetches nothing; BLOCKED/LINK_OUT/NO_FEED/GAP unchanged.
- Server paper competition standings are NOT claimed on mobile
  (local ledger only, persistence captioned).

## Remaining known gaps (not fixed here)
Web-only sub-surfaces without a same-name mobile panel include
Devices, SwapDesk, FlashLoan, ConnectionControlCenter, OwnerLock,
PinnedPanels and several depth panels — most are covered in part by
differently-named mobile panels; each needs its own mapping audit
before claiming parity. Device (Galaxy) proof remains UNMEASURED.
