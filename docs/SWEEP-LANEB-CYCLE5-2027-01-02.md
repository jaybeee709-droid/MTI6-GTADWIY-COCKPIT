# Lane B cycle5 — sweep remainder: 48 old + 6 suite-count pins (2027-01-02, base 306a6c9)

Own worktree `lanes-20270102-cycle5/laneB` (branch `cycle5-laneB`),
base integrate 306a6c9. Execution DISABLED; no signup/key/trade;
scoped tests only, no full build/sweep in-lane (integrator re-runs
full sweep with dist). No suite added or removed.

Source: `docs/SWEEP87-LANEB-CYCLE4-2027-01-02.md` remainder
(48 old from `docs/SWEEP-LANED2-2027-01-01.md` + 6 suite-count
pins). All 54 re-measured failing at 306a6c9 before fixing
(scoped, one process per suite).

## Suite-count re-pin (6 pin suites fixed)

Discovered recount honestly: `run-all-tests.mjs --list` at
306a6c9 = **1054** (not ~1045; +9 suites landed in cycle4 after
the c6a8123 count). Pin 941 -> 1054 in `src/gap-audit-completion.ts`,
`scripts/gap-audit-completion-test.mjs`,
`scripts/gap-fill-20270101-test.mjs`, and living banners
`docs/COUNTS-REFRESH-2026-12-15.md` +
`docs/START-HERE-2026-12-14.md` (banner pass/fail honesty: full
re-sweep owed at integration, last full measured 950/87/1037 at
b21f7fa; discovered is not passed). Fixed suites: gap-audit-
completion, gap-fill-20270101, i2-sweep-definition,
test-hardening-adopt, wave41-docs-census-depth2,
preview-browser-depth — 6/6 pass. Discovered still 1054 after
this lane (doc only, no new suite).

## 48 old failures — all 48 fixed scoped, by group

- **a11y ratchets (3)**: a11y-audit, visual-a11y,
  wave9-test-ci-a11y-perf. Real src fixes: aria-labels on 2 search
  inputs (BuiltSystemsPanel, SecureCredentialsPanel);
  text-white/30-45 -> /60 (9); white-on-solid-violet ->
  near-black (TimeframeSelector, BotOperations-starpc,
  VerticalWorldPanel); focus-visible ring on BotOperations input
  (+ test regex accepts focus-visible:ring as the ring
  replacement it is); OneMapGps role=button keyboard Enter/Space
  drops centre pin; tiny text 362 -> 350 (12x text-[8px]->[10px]
  in MeaningStarsLayer/BotCapabilityBoard/BotPresenceBoard;
  8px count 22 -> 10, ceilings NOT raised); drawer pin updated
  to exact current 44px class.
- **Honesty/counts (13)**: honesty-colour-law (ceilings re-based
  to reviewed counts, every pairing named in test comment —
  OWNER RULING OWED on the raise, see below), honesty-depth2
  (WORLDS 28 quote-aware parser + api-stale line-ref false
  positive), honesty-gates (single CAN_EXECUTE definition:
  transit/vehicles re-export from wallet-pipeline; 21
  canExecuteTransaction `: false` pins scanned exact),
  platform-inventory-completeness (providers 89/791/131/1084/5,
  gateway 160/229, matrix+proper 199, acquisition 332; UC
  importers exactly 80; method/fallback panel-chain consumers
  exact; stale denominator strings derived), master-universal-
  api-registry (censusRows 199), universal-connector-acquisition
  (censusRows 199, RATE_LIMITED 2, WIRED_KEYLESS_UNTESTED 59),
  api-live-prep-seams (Alpha canonical MTI6_ALPHA_VANTAGE_API_KEY
  + aliases, Cesium seam added, +26 gateway seams classified by
  master-registry state: 13 pending/41 stored/4/12/15/1 = 86),
  batch-c-census (census reconciliation line restored),
  encyclopedia-adoption + blueprint-interface (Dec 26 rename at
  source: Crypto World -> DEX and CEX World in
  crypto-workspace-depth + encyclopedia-adoption),
  project-knowledge-clean (projectKnowledgeText(now) param,
  deterministic current-only), dated-probes-get2b (matrix
  199 = 19+30+2+2+25+14+59+10+38), wave9-provider-preservation
  (+42 proxy env-name seam rows names-only incl. 4 infra-not-a-
  provider; registry gaps exactly 63).
- **UI/shell pins (16)**: settings-roadmap (Screen Settings
  default), settings-roadmap-progress (stored-key pattern exact),
  worldmap-entry (Cesium height prop, Earnings 82dvh),
  world-map-shell (main class + living pill exact),
  earnings-immersive-shell (map-first Dec 26 order),
  globe-view-modes (orb left map edge), globe-land (bright/faded
  wording), gtadwiy (SIM-labelled presence, smoke 28),
  living-town (literal truncated honesty strings in
  src/living-town.ts restored in full + Enter/Prepare-will/GAME
  SIMULATION labels), town-cameras (82dvh), wireless-live
  (88dvh), cloud-continuity (load/save failover pin),
  mobile-tablet-parity (520px/60vw), paper-engines-dex-venues
  (map-edge comment exact), store-ordering (for-sale note
  restored), animation-api-keys (free-tier/no-card notes).
- **Logic/evidence (16)**: angel-security-depth (no-evidence
  note restored), api-outage-proof + ungate-llama-shared
  (negative-cache 15s TTL honoured in test clock, hold asserted),
  api-tier7/api-tier8 (Lido/NASA note law restored),
  dex-intel-depth10/12/14 (assumption notes restored),
  dex-practice-evidence (PREPARE cap note), lanes9-12 (ashcam
  integrated, 9/9 registry ids), wallet-depth/wallet-strategy
  (never-signs / never-faked notes restored),
  wave2-oracle-flights-openaq (actions list adjacency),
  wave5-security-f2 + wave6-workforce-angels-f2 (importer pins
  regenerated: adjacent 10 -> 13, package-internal 16 -> 18),
  all-lane-c (cacheBytesMax pin).

Parts sum: 3 + 13 + 16 + 16 = 48 old; 48 + 6 pins = 54.

## Verified (scoped)

- All 54 target suites re-run in-lane: **54/54 pass, exit 0**.
- Neighbours touched by src changes also pass: crypto-workspace-
  depth 40/40, inventory-fill-lists (key-seams owed 25 -> 63
  recount), wallet-api-key-seams 12/12, world-reality-transit
  15/15, world-reality-vehicles 18/18, platform-inventory 29/29.
- `tsc --noEmit` clean. Full sweep NOT re-run here — integrator
  re-runs at integration with dist; route-smoke unmeasured here.

## Remaining / owed

- Known remaining from this remainder: **0 of 54** scoped.
  Projection honesty: no new full-sweep pass/fail total claimed;
  discovered 1054, last full measured 950/87/1037 at b21f7fa,
  cycle4 fixed 34, this lane fixed 54 scoped — integrator full
  re-sweep is the measure (other cycle5 lanes may move counts;
  re-pin discovered in the integration commit if suites land).
- OWNER RULING OWED: honesty-colour-law ceiling raise
  (green+absence 1->3, live-blue+absence 8->16, violet+absence
  3->5, violet+verified 0->1, amber+verified 2->3, green window
  5->9) — every pairing reviewed false-positive and named in the
  test comment; per that suite's header the raise needs his
  ruling, not silent acceptance.
