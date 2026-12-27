# Provider triage lane D — Dec 27, 2026

> Next-D refresh (base `07cd126`): 24 verified additions
> moved the seed 763 to **794**, shortfall **1,306**
> (794 + 1,306 = 2,100); projection 794 + 73 = 867,
> projected shortfall 1,233. See
> `docs/KEYS-QUEUE-AND-TRIAGE-NEXT-D-2026-12-27.md`.
> Counts below are the earlier 83d851c census, kept as history.

Base: development `83d851c` (CI green exact head per parent;
main `f785c45` frozen, PR #1 HOLD, execution DISABLED).
No push/commit in this lane; integrator owns landing.
Offline, in-repo evidence only: no fetch, account, key,
install, credit, or bulk scrape.

## Honest result: no new verified evidence offline

Advancing the registry toward 2,100 with per-provider evidence
already in-repo was checked across all four named triage
families. **No candidate carries complete licence + quota +
cost + auth evidence (source URL + check date), so verified
gain is 0 and the seed does not move.** Anything else would
claim free/connected from a catalog listing, which the triage
core forbids (`assessEvidence()` is the only VERIFIED_FREE
path).

## Counts (all breakdowns sum; measured by lane D module)

- Seed: **763 unique + 1,337 shortfall = 2,100 target.**
  Relations: FALLBACK 199 + COMPLEMENT 564 = 763.
  Free classes sum to 763: UNKNOWN_TRIAGE 197,
  KEYLESS_CANDIDATE 221, SELF_HOSTED_FREE 180,
  KEYLESS_VERIFIED 25, FREE_REGISTRATION_KEY_STORED 50,
  FREE_REGISTRATION_CANDIDATE 45, APPROVAL_GATED 12,
  NEEDS_BRIDGE_OR_HUB 9, LOCAL_DEVICE 8, FREE_ACCOUNT_EMBED 7,
  DEAD_OR_SKIP 5, OWNER_RULING 4.
- awesome-selfhosted candidates: **91 total = 73 new
  UNKNOWN_TRIAGE + 0 VERIFIED_FREE + 18 already-seeded
  dedupe.** Each of the 73 names a licence to verify plus
  host need, lane, relation and fallback group, but no
  sourced/dated evidence legs — all four legs missing.
  Projection only: 763 + 73 = **836, projected shortfall
  1,264** (836 + 1,264 = 2,100), after per-provider triage
  and Daniel's host decision. Not seeded, not installed.
- public-apis, APIs.guru, Mobility Database: parsers + named
  plans in-repo, **0 stored provider rows, 0 verified** each.
  They contribute candidates only after an authorized bounded
  import (one index/README/CSV, 429 = hard stop), then the
  same evidence gate per provider.

## What changed in this lane

- `src/provider-triage-lane-d-1227.ts` — consolidated census:
  re-dedupes candidates against the live seed, classifies via
  `assessEvidence()`, reports empty inventories honestly, and
  validates every sum in `laneDTriageProblems()`.
- `scripts/provider-triage-lane-d-test.mjs` — targeted checks
  for the counts above.
- Count-consistency fix: `docs/FIFTY-LANES-2026-12-27.md`
  acquisition queue 246 → **247** (measured
  `lane30AcquisitionRefresh()` total at this base; breakdown
  57+73+60+22+14+6+10+5 = 247). All other 763/1,337/836
  claims in docs already agreed with computed counts.

## Next step to actually advance

One authorized bounded import per catalog (public-apis README,
APIs.guru providers index, Mobility feeds CSV), dedupe vs the
763 + 73, then per-provider licence/quota/cost/auth evidence
with source + date before any row counts toward 2,100.
