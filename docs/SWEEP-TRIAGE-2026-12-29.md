# Sweep triage — 2026-12-29 (lane F)

Base `676d4b0` (detached worktree f-sweep). Prior full sweep at
`6d77152`: 658 passed / 86 failed / 744 discovered; now 753 suites
discovered (`node scripts/run-all-tests.mjs --list`). No failing-suite
list was recorded with the 86, and the full sweep is the integrator's
heavy slot, so lane F ran only scoped groups via the runner's
`--only <substr>` filter (census, counts, honesty, gateway, docs,
matrix, provider, registry, get3, research2928, worldcam, angel, keys,
security, api-get, api-next, mobile, dex, bot, wallet, globe) plus
individual files identified by stale-pin grep. Identified failures
below are all in test files last touched 2026-12-25/26, i.e. they
predate the `6d77152` sweep and are treated as members of the 86;
the integrator's full re-sweep is the recount that confirms this.

Environment note (harness): this worktree has no `node_modules`.
Without it, esbuild-spawning suites fail ENOENT (census group:
16/18 failed without, 2/18 with). Lane F symlinked
`node_modules -> ~/workspace/lanes-20261214/integrate/node_modules`
(esbuild 0.24.2, matching the pin) for scoped runs and removed the
symlink before commit. Integrator: symlink/install before the full
sweep or the fail count is inflated by env, not code.

## Group table (parts sum to 86)

| # | Group | Count | Verdict |
|---|-------|-------|---------|
| 1 | Count-pin drift, fixed in scripts (recount cited) | 9 | FIXED |
| 2 | Harness verdict bugs, fixed in scripts | 4 | FIXED |
| 3 | Identified, owed (src/docs/shared — report only) | 22 | PRE-EXISTING, OWED |
| 4 | Remainder not identified by scoped groups | 51 | UNMEASURED — integrator full sweep |
|   | Total | 86 | 9+4+22+51 = 86 |

## Group 1 — count-pin drift fixed (9)

Seed recount at `676d4b0` via `providerRegistryCounts()`:
seed 993 (966 + 27 Dec28-29 catalog rows, all COMPLEMENT;
UNKNOWN_TRIAGE 223 -> 248, FREE_REGISTRATION_KEY_STORED 52 -> 54,
SELF_HOSTED_FREE 284 and FALLBACK 279 unchanged), shortfall 1107,
self-hosted projection 1004/1096. Pins updated in:
`provider-triage-get-c`, `provider-triage-get2-c`,
`provider-triage-get3-c`, `provider-triage-lane-d`,
`keys-queue-next-d`, `lanes13-16`, `lanes21-30` (7).
`master-universal-api-registry`: censusRows 161 -> 173
(161 at get3-C + 12 Dec28-29 research rows; matches the 173-row
registry count). `gateway-live-tests`: 28 = 15 live + 7
configured-untested + 1 validity-unverified + 5 not-connected,
recounted from `src/gateway-live-tests.ts` (wave-2 measured
2026-12-18 promotions; rpc-federation still dated 2026-12-16,
other 14 live dated 2026-12-18; LocationIQ note now UNMEASURED,
not "revoked"). No assertion deleted; every pin cites its recount.
All 9 pass under the runner after the fix.

## Group 2 — harness verdict bugs fixed (4)

- `dex-cex-screen-functions`: bare `finish()` exited 1 despite
  18/18 PASS; now `finish(report)`.
- `world-camera-registry` (69/69), `world-feeds-registry`
  (41/41), `bot-bodies` (36/36): summary lacked pass evidence, so
  the runner reported "silent suite UNMEASURED"; summaries now
  read "x/y checks passed". Checks themselves unchanged.
All 4 pass under the runner after the fix.

## Group 3 — identified, pre-existing, owed (22)

Shared count pins / src / docs — reported, not edited (integrator):

- Screens/parity drift (3): `wave26-counts-handoff-owner-queue`
  (screens=28, parity 25/28), `mobile-proof-25` (28 web worlds
  vs pin 25), `honesty-depth2` (WORLDS 27, ids/labels not
  unique, GTADWIY not a screen). Needs integrator ruling on the
  canonical screen count + mobile parity, then pin updates.
- `wave41-docs-census-depth2`: START-HERE banner sweep 562
  (dated 2026-12-19 snapshot) vs derived 753. Banner refresh is
  a docs/integrator edit; weakening the freshness check was not
  done.
- `wave9-provider-preservation`: proxy env-name inventory grew
  (Coinbase/Anam/AssemblyAI/Cartesia/Census/Congress/CourtListener/
  Deepgram/EdenAI/ElevenLabs/EIA/Geoapify/GNews/Guardian/Helius/
  HuggingFace/LiFi/Mapbox/NASA/NPS/NREL/NSW/NVIDIA/NYT/Ollama/
  OpenChargeMap/OSM/RIDB/Simli/Tavus/TomTom/USDA/Windy + tick
  secret, edge-gate, salt names) beyond the recorded inventory.
  Src inventory update owed; names only, no values.
- `animation-api-keys`: "4 providers wired" pin vs current src.

Honesty assertions failing — NOT weakened; src/copy review owed:

- `honesty-colour-law`: colour-pairing baselines exceeded
  (live-blue+absence 11 > 8, amber+verified 3 > 2,
  green+absence window 8 > 5). New pairings need review or a
  reviewed baseline raise.
- `honesty-gates`: 21 `canExecuteTransaction(): false`
  implementations defined where the test pins comment-only.
  All return false; integrator decides dedupe vs pin change.
- `honesty-secret-wall`: seed-word-array hits at
  `src/bot-embodiment.ts:56-57`. Review owed (likely word list
  for embodiment, but the wall test must not be relaxed blind).
- `batch-c-census`: `src/workforce/knowledge-memory.ts` no
  longer contains "2,784 encyclopedia records + 50 canonical
  entities = 2,834" (gone since 2026-12-25 `1878f45`). Restore
  the census line in src or re-pin to current wording.
- `dex-practice-evidence` (qualitative-only + PREPARE cap note),
  `wallet-depth` (revoke PREPARE-only), `wallet-strategy`
  (Galaxy counter-tap NOT_CONNECTED), `globe-land` (asset
  bright/faded availability), `paper-engines-dex-venues`
  (MAPS/GPS top-right only Free-Roam/Drone — placement law),
  `globe-view-modes` (web orb far-right/44px/dialog),
  `mobile-tablet-parity` (tablet widen / tiny-phone collapse),
  `angel-security-depth` (store alert created at DETECTED),
  `wave9-pwa-offline-honesty` (vite world-chunk precache
  exclusion — lane G bundle territory).
- `dex-intel-depth10/12/14` (3): each pins "previous depth
  honestly recorded not in base / assumed parallel, recheck at
  integration" — integration recheck owed, then re-pin.

## Group 4 — remainder (51)

Not identified: no recorded failing list for the 86 exists in
docs/registry/history, and running the remaining ~700 suites is
the integrator's full-sweep slot. Expected mix by the sampled
rate: more count-pin drift (Dec27-29 growth: 198 actions / 134
families / 173 rows / 753 suites / seed 993), honesty baselines,
and silent-suite harness cases. Integrator: run the full sweep
(with node_modules present), diff against the 35 suites named
here, and triage the rest by the same four verdicts.

## Counts

Fixed 13 (9 pin drift + 4 harness), pre-existing owed 22,
unidentified remainder 51. 13 + 22 + 51 = 86.
Execution stays DISABLED; no src files edited by this lane.
