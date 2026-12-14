# Lane 5 — Encyclopedia depth + Globe Explore selector (2026-12-14)

Base: development 59e9ac8. Local lane commit only; coordinator integrates/pushes.

## Audit (what already existed)

- Shared explorer `packages/knowledge-data/src/encyclopedia-explorer.ts`
  (622 lines, Dec 13): ancestry/breadcrumbs, descendant census, ranked
  multi-token search + facets, siblings/related, verification
  checklist/queue, citation, honesty guards over the frozen
  2,784-record index (28/60/334/404/1,014/944 Sub-Action Option B).
  All UNVERIFIED; import ≠ verification; identity anchor UNKNOWN.
- Web UI `src/worlds/OtherWorlds-encyclopedia.tsx` (799 lines) already
  consumes ancestry/related/checklist/citation/facets. Deep; untouched.
- Globe Explore selector model + web UI existed
  (`src/globe-living-depth.ts` + `GlobeLivingDepth.tsx`): Traffic /
  Business / City / Town / Live Cam / Pics + 7 transport routes,
  NO_FOCUS_RECORDED / NOT_CONNECTED honesty.
- Gaps found: (1) mobile EncyclopediaScreen was title-substring search
  only, first 50, no detail/breadcrumbs/related/provenance, counts
  line omitted sub-actions; (2) mobile WorldGlobeXPanel had layers/
  modes/selector chips but no Explore selector; the explore model
  lived only in web `src/`, not the shared home.

## Built

1. **Mobile encyclopedia depth parity**
   (`mobile/src/screens/EncyclopediaScreen.tsx`): ranked
   `searchEncyclopedia` (title/definition/id/ancestor, no score
   stored), level filter chips with live facet counts, tap-to-detail
   with hierarchy breadcrumbs, unresolved-parent honesty, definition
   or NO_DATA, provenance (batch/source/artifact SHA where recorded,
   anchor UNKNOWN), descendant census by level, children drill,
   related siblings/cousins, verification checklist, citation.
   Knowledge Layer gate retained; denied verdict shows denial note,
   never records. Counts now include 944 sub-actions.
2. **Globe Explore selector single home**: model moved verbatim to
   `packages/knowledge-data/src/globe-explore-selector.ts`;
   `src/globe-living-depth.ts` re-exports it (web imports unchanged).
   Mobile `WorldGlobeXPanel` consumes it with `focusLabel: null` —
   modes read NO_FOCUS_RECORDED, routes NOT_CONNECTED, basis text
   shown on selection. No pins/routes/feeds invented; Globe stays
   master entry; honest NOT_CONNECTED over fake live.

## Truth discipline

No record invented or promoted; frozen/generated data untouched;
counts never collapsed; UNKNOWN never zero; no scores; MEV wall
unchanged; IndexedDB untouched (v3).

## Verification

See lane report: tsc, build, route smoke, encyclopedia explorer
test, new `scripts/mobile-encyclopedia-globe-explore-test.mjs`.
