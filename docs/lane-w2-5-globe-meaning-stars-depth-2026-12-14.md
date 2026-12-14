# Lane W2-5 — Globe + Meaning Stars depth (2026-12-14)

Owner mandate: "BUILD everything in parallel… EVERY APPROVAL APPOVE" +
"Massive build in parallel". Base development `0522f92`; main untouched,
PR #1 do-not-merge. Local commit only; coordinator integrates/pushes.

## Audit (what already existed)

- Explore selector (shared, Lane 5 single-home) was pure and honest, but
  web focus was session-derived with **no provenance record**, and mobile
  Explore was **hardwired `NO_FOCUS_RECORDED`** — no focus seam at all.
- Meaning Stars depth (Dec 13) already had event history/freshness,
  recorded constellations, STAR compound filtering, layer readiness —
  consumed on web, **not on mobile**; no relationship depth between
  recorded constellations.

## Built

1. **Recorded-focus contract** `packages/knowledge-data/src/globe-focus.ts`
   (+ `./globe-focus` and `./globe-explore-selector` package exports,
   `src/globe-focus.ts` shim): focus recorded only from a real owner
   action/recorded marker with required provenance; coordinates
   both-or-neither, range-validated, (0,0) refused; evidence counts
   measured-or-null (null = UNMEASURED → Explore `NO_DATA`, never a fake
   zero, never RECORDED); qualitative freshness FRESH/AGING/STALE/UNKNOWN
   with stale evidence labelled in basis lines; bounded recorded history
   (cap 12, deduped, invalid refused).
2. **Web wiring**: WorldGlobe-core records the session focus with
   provenance + measured evidence, Explore answers from that record,
   history persists in localStorage `mti6-globe-focus-v1` (IndexedDB
   stays v3); GlobeDepthPanel shows recorded-focus provenance + history.
3. **Mobile parity**: WorldGlobeXPanel owner-recorded focus seam
   (label + optional coordinates, OWNER_SET, session state labelled —
   durable mobile storage PLANNED), Explore from the record, relationship
   chain fed the recorded label; MeaningStarsPanel STAR compound query +
   recorded-universe/relationship depth over the empty recorded set,
   honestly labelled.
4. **Meaning Stars relationship depth** (appended to
   `meaning-stars-depth.ts`): recorded constellation overlaps,
   per-star memberships, relationship lines with provenance and UNKNOWN
   members named, freshness/history display line with rejected events
   reported. EXAMPLE_STRUCTURE contributes nothing.

## Truth discipline

No fabricated geography/pins/routes/feeds/places; UNKNOWN never zero;
no scores; counts unchanged 51/58+7, modes 31, bots 58/58; green
verified only, alarm red CONFIRMED + ACTIVE only; execution DISABLED;
IndexedDB v3.

## Verification

See commit message / lane report: tsc, build, route smoke 88/88,
`scripts/globe-focus-depth-test.mjs`, existing globe/meaning-stars tests.
