# Lane D2 sweep groups — 2027-01-01 (base c32cb4ef)

Clone: `lanes-20270101-owed/laneD2` from `owed/integrate` at
`c32cb4efc`, node_modules symlinked to nextbuild/integrate deps,
`TMPDIR` under workspace. Execution DISABLED throughout; no
assertions weakened — stale pins recounted to derived values,
exact lists pinned where a blanket zero no longer holds, and
real src bugs fixed in src.

## Before (full sweep, 4 shards, this clone)

- Given base: 826 passed / 112 failed / 938 discovered.
- Measured at c32cb4ef: **828 passed / 112 failed /
  1 skipped-unmeasured (route-smoke, no dist) / 941 discovered**
  (+3 suites vs 938, same 112 failures).

## Failure groups (112) and what was fixed (64)

1. **Seed census 999→1014 (+15), shortfall 1101→1086 — 21 suites
   fixed.** Seed is derived (master/census/camera/social/wireless
   imports grew with Jan 1 legs). Recounted: COMPLEMENT 720→735,
   UNKNOWN_TRIAGE 254→268, KEYLESS_VERIFIED 88→89, projection
   1010/1090→1025/1075, profile chain +15 (2480→3080 across
   batches 10–15), seed-unprofiled 437→452→302→152, matrix
   profiles 2465→2480, hunt quotas 1101→1086 (largest lane
   260→245), probes 140→158, probe-ready 85→103.
   Real bug found+fixed in `src/provider-registry-2100.ts`:
   census placeholder rows (`GDELT (keyless)`, UNKNOWN_TRIAGE)
   shadowed dated verified rows in the seed merge; a
   `-verified-` row now wins over an UNKNOWN_TRIAGE placeholder
   (2 rows un-shadowed).
2. **Provider/earning sweep duplicates — 13 fixed.** Names new at
   sweep time have since been integrated/profiled elsewhere in
   src; exact integrated-dupe list pinned per suite (any new
   dupe still fails), rows/counts unchanged.
3. **Silent suites — 11 fixed.** Assert-based suites printed
   `n/n` with no pass evidence (UNMEASURED). Summaries now print
   `n/n passed`; runner-verified 11/11.
4. **Sweep pin 938→941 + screens 25→28 / parity 25/28 — 8 fixed.**
   gap-audit pin, gap-fill, test-hardening, i2, wave41, wave26,
   mobile-proof, inventory-dashboard; living docs refreshed to
   derived counts (COUNTS banner, START-HERE banner,
   copilot-instructions, mobile parity matrix, wave26 doc):
   sweep **941**, screens **28**, parity 25/28, gaps
   stocks/markets/cameras.
5. **Precache/perf + a11y waves — 7 fixed.** Lazy world chunks
   stay out of precache except boot graph (white-screen
   manifestTransform); tests assert that precise contract.
   Src a11y: `decoding="async"` on imgs lacking it, Escape
   handlers added to 3 aria-modal files (CountryZoomWindow,
   RoamMiniMap, OneMapCryptoGlobe), YouTube embed component
   contract pinned.
6. **preview-360 + preview-browser-depth — 2 fixed.**
   `overflow-x-auto` table wrapper; WMS `width: 512` named
   non-CSS exclusion; lock-card 336px arithmetic recounted.
7. **honesty-secret-wall + white-screen-guard — 2 fixed.**
   Exact allowlist entry for WEAPONS/BEARDS enum arrays
   (12-word shape, not seed material); CSS-var dark fallback.

## After (scoped runs, not a full re-sweep)

- All **64 fixed suites re-run scoped: 64/64 pass** (exit 0, no
  FAIL lines; silent group runner-verified).
- `npx tsc --noEmit` clean.
- Projected sweep if nothing else moved: 828+64 = **892 passed /
  48 failed / 1 skipped / 941 discovered** — projection only,
  full re-sweep owed at integration (route-smoke needs dist).

## Remaining 48 failures (grouped, not fixed here)

- a11y ratchets: a11y-audit, visual-a11y, wave9-test-ci-a11y-perf
  (form labels, dim/tiny text, violet contrast, focus rings).
- Honesty/counts: honesty-colour-law, honesty-depth2,
  honesty-gates (duplicate CAN_EXECUTE definitions),
  platform-inventory-completeness, master-universal-api-registry,
  universal-connector-acquisition, api-live-prep-seams,
  batch-c-census, encyclopedia-adoption, blueprint-interface,
  project-knowledge-clean, dated-probes-get2b,
  wave9-provider-preservation.
- UI/shell pins: settings-roadmap, settings-roadmap-progress,
  worldmap-entry, world-map-shell, earnings-immersive-shell,
  globe-view-modes, globe-land, gtadwiy, living-town,
  town-cameras, wireless-live, cloud-continuity,
  mobile-tablet-parity, paper-engines-dex-venues,
  store-ordering, animation-api-keys.
- Logic/evidence: angel-security-depth, api-outage-proof,
  api-tier7, api-tier8, dex-intel-depth10/12/14,
  dex-practice-evidence, lanes9-12, ungate-llama-shared,
  wallet-depth, wallet-strategy, wave2-oracle-flights-openaq,
  wave5-security-f2, wave6-workforce-angels-f2, all-lane-c.
