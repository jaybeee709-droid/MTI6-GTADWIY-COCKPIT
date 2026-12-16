# Wave 41 — Docs/counts/handoff/census/generated hardening depth 2 + backup prep (2026-12-16)

Base: `3f35e5f` (Waves 28–39 integration content); live
development head at lane start: `9ebb96e` (re-verify live).
Content ported from the uncommitted `tmp-w41` lane (base
`5373c23`, suite 12/14 there — the 2 failures were doc
string mismatches, fixed in this port) under Daniel's
go-ahead despite the content risk flag. The `5544733`
backup-prep packet below is dated record for that head.
One pure classifier module (`src/wave41-docs-census-depth2.ts`),
one suite, this doc, plus the outside-repo prep packet in
`~/workspace/mti6/backup-5544733/` (manifest prep, handoff,
plan only). No screen, registry, provider, generated-file, or
execution-state change. Execution **DISABLED**
(`CAN_EXECUTE = false`, `WAVE41_EXECUTION = 'DISABLED'`); flags
only. No push, main, PR #1, production, money, secrets, or
accounts. Enforced by `scripts/wave41-docs-census-depth2-test.mjs`.

## Counts — derive, pending window, denominators apart

- A living count either equals the value derived from code
  (`DERIVED_MATCH`) or lags only by suites in pending lanes
  (`PENDING_INTEGRATION`); the integrator re-derives the living
  banners once at integration. Anything further behind is stale:
  at a named base it is dated record, unnamed it is retired and
  never cited as current. Sweep N is never frozen in this doc.
- Denominators never merge: API panel 84 keyless + 7 keyed
  seams, registry 91 entries / 82 wired (84+7=91 is coincidence),
  DEX58 53+2+3+0 = 58, screens/mobile 25 with parity 25/25,
  route-smoke checks, and sweep N are separate universes. No
  collapsed "58/58 live" claim in any living banner.
- KEY STORED ≠ connected; Tier 15–20 candidates stay
  NOT_CONNECTED outside the 84+7 panel; bots 58/58 are
  presenters, never live activity.

## Census + generated files

Census rule: a floor is allowed only with its base commit
named (floor at base `3f35e5f`, re-measured in this port); an unrun census is
UNMEASURED, a census that ran and found zero is a measured
zero, and the two never collapse. Every entry must be listed.

Generated census re-run at base: **14 GENERATED-header files**
under `src/` + `packages/knowledge-data/src/`, each naming an
existing generator in `scripts/`:

- `naming-pool-data.ts`, `resource-catalog-data.ts`,
  `security-posture-data.ts`, `source-registry-data.ts`,
  `star-avatar-images.ts`, `workspace-coverage-data.ts` (src/)
- `batch-c-data.ts`, `cost-risk-data.ts`, `encyclopedia-core.ts`,
  `encyclopedia-data.ts`, `encyclopedia-index.ts`,
  `entity-data.ts`, `subaction-b-data.ts`,
  `world-engine-data.ts` (packages/knowledge-data/src/)

Provenance chain: header → existing generator → census entry →
source+generator+output committed together. **never hand-edit a GENERATED file**; an orphan header, an uncensused output, or a
regeneration not shown committed jointly is named
(`ORPHAN` / `UNCENSUSED` / `UNVERIFIED_PROVENANCE`), never
silently accepted. Regeneration stays a deliberate named step,
never run blindly across all generators at integration.

## Handoff currency

A packet is current only at its named head, checked against
live. At prep time live `5544733` wrapped content `5373c23`; now
live `9ebb96e` vs base `3f35e5f` — both heads are
named wherever the packet is cited, and owed steps are listed,
or the packet is `INCOMPLETE`. A packet claiming current at a
different head is `INVALID` and corrected in the open; an older
packet honestly dated is `SUPERSEDED_RECORD`. Unknown head is
UNMEASURED — re-verify live before acting on any handoff,
including this one, once Waves 40–44 integrate (the integrated
head supersedes `5544733`/`9ebb96e` for content purposes).

## Backup prep for 5544733 — PREP ONLY, archives owed

Prep packet (outside repo, not committed):
`~/workspace/mti6/backup-5544733/` holds
`BACKUP-MANIFEST-PREP-5544733.md`, `HANDOFF-5544733.md`, and
`BACKUP-PLAN-5544733.md`. State: `PREP_ONLY_ARCHIVES_OWED` —
archives are **OWED_NOT_BUILT** under the risk gate (no archive
built in this wave), hashes therefore UNMEASURED, and every
outward leg (Drive Current, OneDrive, Gmail summary, push)
still needs its specific yes. Building archives while the gate
is closed, or claiming an outward leg done without verified
hashes, is `INVALID`. A fresh set at the Waves 40–44 integrated
head will also be owed once that head exists; the `5544733`
prep then becomes record for that head only.

## Watch / integration

Shared watch files stay integrator-only, touched once at
integration to re-derive the sweep banner:
`docs/COUNTS-REFRESH-2026-12-15.md`,
`docs/START-HERE-2026-12-14.md`, `.github/copilot-instructions.md`,
`package.json`, `scripts/run-all-tests.mjs`,
`scripts/count-truth-derivation.mjs`, `src/app-types.tsx`,
`mobile/src/data/sections.ts`,
`packages/knowledge-data/src/api-tier-metadata.ts`.
Lane rule: isolated worktree + own TMPDIR, disjoint new files,
local commit only.
