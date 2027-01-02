# Lane B cycle4 — sweep87 top fixable groups (2027-01-02, base c6a8123)

Own worktree `lanes-20270102-cycle4/laneb` (branch `cycle4-laneb`),
base integrate c6a8123 read-only. Execution DISABLED; no
signup/key/trade; no shared suite-count pin edited (deltas below);
no new suite added, so discovered count is unchanged by this lane.

Source groups: `docs/BUNDLE-STEP45-SWEEP-2027-01-02.md`
(950 pass / 87 fail / 1037 at b21f7fa: 48 old + 27 provider-dupe +
4 earning-dupe + 2 importer-map + 6 suite-count pins).

## Re-measured at c6a8123 before fixing (scoped, this lane)

- Provider-dupe: **28** failing, not 27 — sweeps 1–7, 9–29
  (sweep29 landed after the b21f7fa measurement; sweeps 8, 30, 31
  pass). Each failed exactly 1 check, all else passing.
- Earning-dupe: **4** failing (apps, source, source2, websites),
  exactly 1 check each.
- Importer-map: **2** failing — an-consumers-audit 20/21 (lane I
  universal-connector-registry importer list stale: profiles
  batches 16–34 and provider sweeps 13–31 missing) and
  renderer-paint-20270101 34/36 (same lane-I table, plus
  transport-paint-model importers missing `src/cesium-viewer.ts`
  and `src/globe-transport-markers-consumer.ts`).

All 34 were pre-existing failures at base, same single-check shape.

## Fixed (34 suites)

1. **28 provider + 4 earning dupe suites** — test-only recount,
   LaneD2 precedent: names new at sweep time have since been
   integrated/profiled elsewhere in src, so each suite now pins
   the exact measured integrated-dupe list at c6a8123
   (`dupes.join(', ') === '<exact list>'`). Zero-blanket pins
   (sweeps 13–29, earning-source, earning-websites) converted to
   exact lists; older exact lists refreshed. Rows/counts
   unchanged; any NEW dupe still fails. No assertion weakened —
   exact equality is stricter than the stale list it replaces.
2. **Importer-map (2)** — `src/an-consumers-audit.ts` lane I
   importers regenerated from live grep (79 importers; audit
   date/head updated to 2027-01-02 / c6a8123), and
   `scripts/renderer-paint-20270101-test.mjs` EXPECTED_IMPORTERS
   for transport-paint-model updated to the live 5 importers.

## Verified (scoped)

All 34 touched/affected suites re-run in-lane: **34/34 pass,
exit 0** (provider 11–20 checks each, earning 19–22,
an-consumers 21/21, renderer-paint 36/36). Full sweep NOT re-run
here — integrator re-runs at integration with dist.

## Not fixed here

- **48 old failures** (a11y ratchets, honesty/counts, UI/shell
  pins, logic/evidence — list in `docs/SWEEP-LANED2-2027-01-01.md`):
  untouched, still owed.
- **6 suite-count pins — reported, NOT edited** (shared pins,
  integrator re-pins in the integration commit): discovered is
  **1045** at c6a8123 (`run-all-tests.mjs --list`), pins still say
  **941**, delta **941 → 1045** (+104; re-measure at integration,
  other cycle4 lanes may add suites). Pin sites:
  `src/gap-audit-completion.ts` (`sweepSuitesDiscovered !== 941`),
  `scripts/gap-audit-completion-test.mjs` (`sweep === 941`),
  `scripts/gap-fill-20270101-test.mjs` (941 checks),
  `scripts/test-hardening-adopt-test.mjs` (stale-pin detector vs
  those two), and the living banners read by
  `scripts/wave41-docs-census-depth2-test.mjs` /
  `scripts/preview-browser-depth-test.mjs` /
  `scripts/i2-sweep-definition-test.mjs`
  (`docs/COUNTS-REFRESH-2026-12-15.md`, `docs/START-HERE-2026-12-14.md`
  `sweep **941` banners).

Projection honesty: 950/87/1037 was measured at b21f7fa; at
c6a8123 discovered is 1045 and the provider-dupe group alone had
grown 27 → 28, so no exact new pass/fail total is claimed here.
Known remaining after this lane: 48 old + 6 pin = 54, plus
whatever the full integration sweep measures.
