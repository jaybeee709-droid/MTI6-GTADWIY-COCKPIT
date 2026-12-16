# Wave7 Lane D — Encyclopedia Content Integrity (2026-12-15)

Base `e2056f6` (Wave5 integration). Read-only audit of the generated
index against the frozen batches, plus the one safe data fix it
surfaced. No record invented, renamed, merged, or promoted: every
record stays **UNVERIFIED** (`TAXONOMY_IMPORTED` is an import status,
identity anchor UNKNOWN).

## Live census (counted from the index, declared agrees)

| Level | Count | Source |
|---|---:|---|
| FAMILY | 28 | Batch A |
| MAJOR_ACTIVITY | 60 | Canonical 60 |
| TYPE | 334 | Batch B |
| STRATEGY | 404 | Batch B |
| ACTION | 1,014 | Batch C (freeze Option A, 2026-11-24) |
| SUB_ACTION | 944 | Sub-Action Option B earning-core (2026-12-12) |
| **Total** | **2,784** | |

The older **1,840** figure is the pre-Sub-Action census
(28+60+334+404+1,014), correct for its date and still cited in
historical docs; it is not the live total. With the 50 canonical
entities the knowledge census is 2,834, 0 VERIFIED.

Structural checks, all measured: 0 duplicate ids, 0 orphan parents,
0 unknown levels, 28 roots (the families), parent-level order holds
for every record, depth equals drill level everywhere, Canonical-60
and family list reconcile with the index (id/title/family), Batch C
and Sub-Action B frozen SHA-256s match their recorded constants.

## Fix: family definitions were dropped by the generator

Frozen Batch A carries a definition for all 28 families, but
`scripts/generate-encyclopedia-data.mjs` wrote `definition: ''` for
the FAMILY level, so the index (and every surface reading it)
reported "28 families with no definition recorded" — a generator
gap misread as a content gap (alignment review V-23). The generator
now carries the frozen definition verbatim, like every other level,
and the index was regenerated: exactly the 28 family definitions
changed; core/barrel output is byte-identical. Definitions are now
present on 2,784/2,784 records. This is inclusion of already-frozen
content, not verification.

The generator's assertions were also hardened so drift refuses to
write instead of silently copying: duplicate ids, stray levels per
batch, Batch B unresolved parents (previously printed, not failed),
parent-level mismatches, empty titles/definitions, and any frozen
record whose `verificationStatus` is not UNVERIFIED. Its core
template now emits the derived-counts form already committed, so
regeneration is byte-stable. Its stale header (826-record census,
Batch A/B only) was corrected.

Remaining known lossy fields (documented, not changed here — schema
change needs its own ruling): per-record `aliases` (67 recorded),
`verificationStatus`, `source`, `workspace`/`globeView` beyond the
majors, and `relatedActivities` are not carried into the index.

## Duplicate titles: cross-branch, handled by id + ancestry

31 duplicate-title groups covering 62 records (1 TYPE, 3 STRATEGY,
9 ACTION, 18 SUB_ACTION — e.g. "Stable-Pair LP", "Reward
Harvesting", "Reward Reinvestment" under different parents, with
their action/sub-action descendants). Every group is cross-branch:
distinct ids, distinct parents, **0 same-parent duplicate titles**.
They are not merged or renamed; search returns both records and
ancestor titles disambiguate, citations carry the id, and
title-only evidence matching cannot distinguish them (recorded
evidence is class-level for exactly this reason).
`encyclopediaContentIntegrity()` now surfaces this evidence, and the
Encyclopedia surface renders it.

## Gaps that stay gaps (NO_DATA, never filled)

- **8 shell families** with no major beneath them: Stablecoins,
  MEV / Block Infrastructure, Modular / ZK Infrastructure,
  DeSci / IP / Rights, ReFi / Environmental Markets,
  GameFi / SocialFi / Media, Capital Formation, Privacy / Identity.
- **88 of 334 types** have no strategies (dead-end leaves).
- **198 of 404 strategies** have Initiate + Monitor & Adjust but no
  Exit & Settle action.
- **542 of 1,014 actions** have no Sub-Action record (Option B
  covers 472 earning-core parent actions, 2 sub-actions each).
- Dead ends total **638** (8 + 88 + 542); the 944 sub-actions are
  terminal by design and not dead ends. The verification queue is
  the same 638 records, now with no definition-gap reason.

## Evidence

`scripts/w7-encyclopedia-integrity-test.mjs` (17 checks, auto-
discovered by the sweep): independent census/parent-order recount,
family definitions verbatim vs frozen Batch A, duplicate-title
groups and search disambiguation, shell/dead-end/exit-settle counts,
frozen hashes, generator assertion pins, honesty guards clean.
Seven pre-existing pins that asserted the dropped-definition state
were updated to the restored state (explorer, knowledge-earnings
depth, w3/w4 STAR define) — behavior change is exactly "family
define now returns the recorded definition instead of NO_DATA".
