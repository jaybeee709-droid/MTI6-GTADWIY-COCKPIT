# Encyclopedia adoption of universal controls (2026-12-16)

Lane ENCYCLOPEDIA, base `3a48f3a`. One new pure module,
`src/encyclopedia-adoption.ts`, guarded by
`scripts/encyclopedia-adoption-test.mjs` (18/18). No screen,
shared file, pin, route, or record was touched.

## What it bridges (all pre-existing, nothing re-typed)

- Frozen encyclopedia index + explorer
  (`packages/knowledge-data/src/encyclopedia-{data,explorer}.ts`,
  re-exported as `src/encyclopedia-{data,explorer}.ts`):
  census **2,784 = 28 families / 60 majors / 334 types /
  404 strategies / 1,014 actions / 944 sub-actions**, every
  record UNVERIFIED, identity anchor UNKNOWN.
- The `encyclopedia` per-screen control deck
  (`src/screen-controls.ts`, 6 controls) and the universal
  Standard/Advanced/All view mode (`core.view-mode` in
  `src/settings-first.ts`, `ViewMode` in `src/app-types.tsx`).
- Blueprint taxonomy law (`src/blueprint.ts` `classifyMoney`,
  `DISCOVERED_BUT_UNCLASSIFIED` token).

Honest state: **CONTRACT_READY / wired:false**. This is the
adoption decision layer a screen calls; it does not by itself
wire the Encyclopedia screen (screens family untouched in
background lanes). Wiring + verification in preview is the
next step. Nothing affects canonical data, ids, taxonomy,
provenance, financial state, permissions, or execution;
execution stays DISABLED.

## The adoption surface (pure functions only)

| Universal control | Pure function |
|---|---|
| Hierarchical expandable nav Family → Major → Type → Strategy → Action → Sub-action | `rootNav`, `navNodeFor`, `toggleExpanded`, `expandPathFor` |
| Standard / Advanced / All modes | `modeVisibility`, `levelVisibleInMode` |
| Scrollable selector per level | `selectorLevels`, `selectAtLevel` |
| Breadcrumb | `breadcrumbFor` |
| Search filter | `searchFilter` (mode-scoped, favorites-aware) |
| Favorites (Bookmarks toggle) | `toggleFavorite`, `favoriteEntries`, key `mti6_encyclopedia_favorites_v1` |
| Zoom panel on tap | `zoomPanelFor`, `zoomTransition` |
| Unclassified bucket | `classifyDiscoveredItem`, `unclassifiedBucketView` |
| Dead-end gaps shown | `deadEndGaps`, `isDeadEnd` |
| Control-deck mapping | `ENCYCLOPEDIA_UNIVERSAL_CONTROLS` (deck 6 + `core.view-mode`, derived) |
| Self-check | `encyclopediaAdoptionProblems()` (clean) |

## Mode visibility (density, never existence)

- **Standard**: Family/Major/Type (422 records reachable);
  title, definition, child count, breadcrumb, gap label.
- **Advanced**: + Strategy/Action (1,840); + id, descendant
  total, provenance batch, favorite.
- **All**: + Sub-action (2,784); + source file, artifact
  SHA-256, identity anchor, citation.

The census is 2,784 in every mode. A level a mode does not
show is `MODE_HIDDEN` (with its recorded count named), search
reports `hiddenByMode` instead of silently dropping matches,
and breadcrumb keeps full ancestry while `visibleText` shows
only the mode's crumbs. Reading-mode density (Compact/
Comfortable/Large) stays a separate presentation control.

## Three childless states, never conflated

- `DEAD_END_GAP` — non-terminal record, zero recorded
  children: a gap, labelled NO_DATA below it in **every**
  mode. Measured (derived, matches K1 evidence): **638**
  total — Family 8/28, Major 0/60, Type 88/334, Strategy
  0/404, Action 542/1,014.
- `MODE_HIDDEN` — children exist; this mode hides that level.
- `TERMINAL` — Sub-action (944), childless by design, not a gap.

Selectors mirror this: `READY` / `AWAITING_PARENT` /
`DEAD_END_GAP` (zero options, no filler) / `MODE_HIDDEN`.
Filling any gap needs its own MAP → REVIEW → AUTHORIZE
import with provenance; STAR must not invent children.

## Taxonomy, strict

Crypto = **Crypto World**; anything that makes money and is
not crypto is **Earnings** and is never placed in this
encyclopedia or relabeled. Every encyclopedia record sits in
Crypto World. `classifyDiscoveredItem` places a discovered
item only on evidence: crypto with a valid recorded path →
Crypto World at that depth (`complete` only at Sub-action);
non-crypto money → Earnings, `encyclopediaEligible:false`;
other → NOT_APPLICABLE; unknown kind, pathless crypto, or a
claimed path that does not resolve as a recorded chain →
**DISCOVERED_BUT_UNCLASSIFIED** bucket. Invalid paths are
never repaired by guessing a parent. The bucket view counts
only caller-supplied items — an empty supply is
`EMPTY_SUPPLY`, a measured zero of the supply, not a claim
about the world, and the census is untouched either way.

## Favorites, search, zoom honesty

- Favorites toggle only recorded ids (unknown refused, input
  never mutated); stale saved ids come back as `missingIds`,
  never replaced. A favorite never upgrades UNVERIFIED.
- Search totals are exact inside the mode's visible levels
  (empty query: Standard 422 / Advanced 1,840 / All 2,784);
  no matches is `NO_MATCHES`, distinct from a census gap.
- Zoom panel carries definition, breadcrumb, exact child
  count + capped preview, provenance (batch, source file,
  artifact SHA-256 where recorded, UNVERIFIED /
  TAXONOMY_IMPORTED / anchor UNKNOWN), citation in All mode,
  and `closeReturnsTo` the recorded parent. Unknown id is
  refused (`UNKNOWN_ID`), never invented.

## Verification

`TMPDIR=~/workspace/mti6/tmp-next-encyclopedia node
scripts/encyclopedia-adoption-test.mjs` → **18/18 passed**,
including an independent recount of the frozen index
(28/60/334/404/1,014/944), a backtracking selector-only walk
to a real Sub-action (greedy walks honestly dead-end),
mode/search totals, gap counts, taxonomy and bucket cases.
Strict `tsc --noEmit` on the module: clean.
