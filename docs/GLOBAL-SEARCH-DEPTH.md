# Global Search Depth (Lane K, 2026-12-14)

> **State refresh 2026-12-15:** screens denominator is now 25
> (GTADWIY added Dec 14 evening, head `e557854`); the 24 below is
> the lane-time base. See `docs/START-HERE-2026-12-14.md`.

Deep search across the cockpit's own records, from the top bar on
every screen. Owner: "Add even more bots to help build."

## What is indexed

| Kind | Denominator | Source registry | Truth state carried |
|---|---|---|---|
| Screens | 25 | `WORLDS` (passed in; icons live in TSX) | RECORDED |
| DEX58 workspaces | 58 | `CRYPTO_WORKSPACES` | recorded status / GATED |
| Encyclopedia | 2,784 | `ENCYCLOPEDIA_INDEX` | UNVERIFIED (never upgraded) |
| Angels | 7 | `ANGEL_REGISTRY` | APPROVED + source (KJV/Apocrypha) |
| Tribe principals | 12 | `TRIBE_PRINCIPALS` | RECORDED |
| Earnings | 23 seams + 20 categories | `DISCOVERY_SEAMS`, `EARNINGS_CATEGORIES` | NOT_CONNECTED / RECORDED |
| API panel | 84 keyless after Tier 14 + 7 keyed seams (separate) | `API_REGISTRY` | WIRED / NOT_CONNECTED |

Module: `packages/knowledge-data/src/global-search.ts`
(`deepSearch`, `flattenHits`), re-exported at `src/global-search.ts`.
UI: `src/app-search-field.tsx`; state: `src/app-search-state.ts`.

## Honesty rules

- Every hit carries provenance + truth state exactly as recorded.
  Search never upgrades a record: no hit claims LIVE or VERIFIED.
- Match quality is a qualitative band (EXACT / PREFIX / WORD /
  CONTAINS), never a 0–100 score. Secondary fields (definition,
  role, provider) surface hits only at CONTAINS.
- Per-group display cap is 6; group totals stay honest
  ("showing 6" when capped).
- No recorded match = NO_DATA with the searched denominator named.
  Nothing is fake-filled.
- The web leg is a separate labelled exit card (DuckDuckGo, new
  tab, existing `openWebTab` seam) — never blended into cockpit
  hits. Manual search and bot research stay separate workflows
  (`bot:` prefix unchanged).

## Interaction

Grouped classy cards in colour law (cyan screens/DEX58, violet
Angels/Tribes/Encyclopedia, gold Earnings, silver API; amber
truth chips for UNVERIFIED / NOT_CONNECTED / GATED). Arrow keys +
Enter, touch targets ≥44px, 360px-safe (truncating rows, capped
70vh scroll window). Info button opens a pop-up detail sheet with
subtitle, provenance, match band and record id; "Open in cockpit"
lands on the hit's screen (workspace hits expand their DEX58 row).

## Known limits

- Encyclopedia / Angel / Tribe / Earnings / API hits land on their
  screen, not a record-level focus (only DEX58 rows have a focus
  seam today).
- Mobile parity: audited read-only by a Lane K worker; wiring the
  pure module into Expo is a follow-up slice.
- Scope chip renamed SCREENS → COCKPIT (the scope now searches all
  records, not just screens); WEB scope unchanged.

## Extending

New kind checklist: add to `SearchKind` + `KIND_META` (label,
colour-law accent, group weight), index from the single-home
registry, carry provenance + recorded truth state, name the
denominator in `indexed`, add test pins in
`scripts/global-search-test.mjs`.

## Safe-phase prep (Wave 8 W8-8, 2026-12-15)

Prep only — Phases 2–4 remain owner-gated and were not
implemented or unblocked. `SEARCH_PHASE_GATES` (in the search
module) names each phase's gate state: 1 Safe Manual open,
2 Bot Web Research shadow/owner-gated, 3 Browser/Computer Use
governed/owner-gated, 4 Tor/Onion blocked/not built; only
Phase 1 is executable from the search surface. The manual web
leg's provider now lives in one seam (`src/search-web-leg.ts`,
link-out only, keyless, bot capability UNAVAILABLE mirroring
the capability router's `web` class) — screens render its
label and hard-code no provider. Index honesty: the pre-load
placeholder state is `INDEX_NOT_LOADED` (index not searched,
no denominator claimed — never EMPTY_QUERY/NO_DATA),
`describeSearchState` derives NO_DATA/empty copy from the
result's own denominators, `searchIndexCensus` labels the
per-kind denominators, duplicate registry ids cannot inflate
group totals, and web hit selection resolves targets through
`resolveSearchTarget` with a named fallback notice (mobile
parity) instead of a blind cast.
