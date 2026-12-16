# Wave 27 — Census / integration hardening (2026-12-16)

Base: `a237276` (Waves 10–13 integration). Documentation plus
one census test only; no screen, registry, provider, generated
file, or execution state changes. Execution **DISABLED**
(`CAN_EXECUTE = false`, `INTEL_CAN_EXECUTE = false`); flags
only. No push, main, PR #1, production, money, secrets, or
accounts. Enforced by `scripts/wave27-census-hardening-test.mjs`.

## 1. Count pins — derive, never freeze prose

Canonical derived set at base (see Wave 26 doc): screens 25,
mobile 25 sections parity 25/25, API 84 keyless + 7 keyed
seams, registry 91 entries / 82 wired, DEX58 53+2+3+0 = 58,
sweep defined as runner-discovered suites (289 at base).

Pin discipline:
- A count that a sibling lane can move (sweep N above all)
  is asserted by **definition/derivation**, never by a frozen
  literal in a new test. `scripts/count-truth-derivation.mjs`
  carries no hardcoded sweep or mobile-parity literal; it
  derives both and FLAGs stale living docs. New suites must
  follow the same rule: derive, or pin only a floor with the
  base commit named.
- Structural pins are allowed where the value is a ruled
  invariant, and must name their source: DEX58 partition
  53+2+3+0 (source `dex58Counts()` /
  `src/dex58-count-derivation.ts`), API 84+7 (source
  `api-tier-metadata.ts` tier arrays + seam env names),
  screens/mobile 25 (source `WORLDS` × mobile sections).
  A lane that legitimately moves an invariant updates the
  pin, the living docs, and this census in the same commit —
  never edits code to satisfy stale prose.
- Denominators never merge: panel 84+7 ≠ registry 91/82
  (84+7=91 is coincidence), route-smoke 89 checks ≠ sweep N,
  modes 31 and bots 58/58 are not DEX58 live-legs, menu
  world ids 11 ≠ screens 25.

## 2. Generated files — regeneration discipline

Census at base: **14 GENERATED-header files** under `src/` +
`packages/knowledge-data/src/`, each naming its generator in
its header, every named generator present in `scripts/`:

- `src/naming-pool-data.ts` ← `generate-naming-pool-data.mjs`
- `src/resource-catalog-data.ts` ← `generate-resource-catalog.mjs`
- `src/security-posture-data.ts` ← `generate-security-posture.mjs`
- `src/source-registry-data.ts` ← `generate-source-registry.mjs`
- `src/star-avatar-images.ts` ← `generate-star-avatar-data.mjs`
- `src/workspace-coverage-data.ts` ← `generate-workspace-coverage.mjs`
- `packages/knowledge-data/src/batch-c-data.ts` ← `generate-batch-c-data.mjs`
- `packages/knowledge-data/src/cost-risk-data.ts` ← `generate-cost-risk-data.mjs`
- `packages/knowledge-data/src/encyclopedia-core.ts`,
  `encyclopedia-data.ts`, `encyclopedia-index.ts` ←
  `generate-encyclopedia-data.mjs` (one generator, three outputs)
- `packages/knowledge-data/src/entity-data.ts` ← `generate-entity-data.mjs`
- `packages/knowledge-data/src/subaction-b-data.ts` ← `generate-subaction-data.mjs`
- `packages/knowledge-data/src/world-engine-data.ts` ← `generate-world-engine-data.mjs`

Discipline: **never hand-edit a GENERATED file.** Change the
frozen source or the generator, re-run the generator, and
commit source + generator + regenerated output together, so
the diff proves provenance. Regeneration is a deliberate,
named step — not a side effect of an unrelated lane, and
never run blindly across all generators at integration
(encyclopedia IDs and canonical records must not churn;
2,784 records stay UNVERIFIED until evidence promotes them).
Build-generated artifacts (`dist/`, Workbox `sw.js`,
manifest) are never committed as source truth; their version
state is UNMEASURED where no marker exists. The census test
fails if a GENERATED header names a missing generator, so a
new generated file must land with its generator.

## 3. Shared watch-file audit

Files many lanes want to touch, therefore integrator-only,
touched once at the end of an integration (this stack: only
the two sweep-banner lines, re-derived):

- `docs/COUNTS-REFRESH-2026-12-15.md` — living counts banner
- `docs/START-HERE-2026-12-14.md` — counts banner line only;
  dated body is record, never rewritten to current values
- `.github/copilot-instructions.md` — mobile sections/parity
- `package.json`, `packages/knowledge-data/package.json` —
  scripts/exports; lanes add suites by filename discovery,
  not by editing runner lists
- `scripts/run-all-tests.mjs`, `scripts/count-truth-derivation.mjs`
  — discovery + derivation definitions; changing either
  redefines sweep for every wave, so it is its own named lane
- `src/app-types.tsx` (`WORLDS`), `mobile/src/data/sections.ts`,
  `packages/knowledge-data/src/api-tier-metadata.ts` — the
  derivation sources for screens/mobile/API counts; a lane
  moving one must say so in its report so counts re-derive

Lane rule: isolated worktree + own TMPDIR, disjoint files,
new files preferred over shared-file edits, local commit
only. If two lanes must touch one watch file, the second
rebases on the first — never parallel edits resolved by
guessing. Conflict risk is reported per stack, not assumed.

## 4. Truth-label scan

Labels in force (file-presence census at base, src/packages/
mobile/docs): NOT_CONNECTED, NOT_CONFIGURED, UNVERIFIED,
UNKNOWN, UNMEASURED, NO_DATA, UNAVAILABLE, DISABLED,
RECORDED_ONLY, STRUCTURED — all present in `src/`; none may
be collapsed into another, and none renders as zero, green,
or live. NULL ≠ UNVERIFIED, UNKNOWN ≠ UNVERIFIED,
NOT_APPLICABLE ≠ UNVERIFIED, UNMEASURED ≠ 0, NO_DATA ≠ 0.

Forbidden-claim scan (living banners + code):
- No `CAN_EXECUTE = true` / `canExecute: true` anywhere in
  `src/`, `packages/`, `mobile/src/`; both execute constants
  are `false as const`. EXECUTE stays DISABLED, flags only.
- Collapsed DEX58 claims ("58/58 live", bare "56/58 live" as
  current) appear in living docs only as retired/superseded
  history, never in a counts banner line.
- A keyed seam is never reported live without owner-placed
  key + tested evidence (KEY STORED ≠ connected); Tier 15–19
  candidates stay NOT_CONNECTED outside the 84+7 panel.
- Bots 58/58 are presenters, never live activity; Angels 7
  APPROVED is not activity; approval is not execution.
- SKIPPED-UNMEASURED never counts as passed; a silent suite
  is UNMEASURED, not passed; "0 stale" only when measured.

The census test re-runs this scan mechanically; a failure is
fixed at the claim, never by weakening the scan.
