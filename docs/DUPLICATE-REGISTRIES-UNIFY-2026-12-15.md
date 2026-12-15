# Duplicate Registries Unify — 2026-12-15 (Lane 2, base 289a399, local only)

> **Historical snapshot — counts superseded 2026-12-15.** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless after Tier 14 + 7 keyed seams (separate, never summed into one panel total); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Audit2 flag: "Tribe roster ~8 definitions (2 orders), Angel roster 4x,
ROLE_LABELS x2 different contents, approved worker names x2, provider
universes x3+. Canonical: TRIBE_PRINCIPALS + ANGEL_REGISTRY."

Counts unchanged: DEX58 53 live-leg + 2 structured + 3 gated/no-feed +
0 no-live-leg = 58; API panel 78 keyless + 7 keyed seams; screens 25;
mobile 14; smoke 89; Angels 7; Tribes 12 (MANASSEH canonical, DAN
legacy alias auto-resolve); roster 1 + 12 + 7 = 20; encyclopedia
2,784 UNVERIFIED. CAN_EXECUTE=false, IndexedDB v3 untouched.

## Single homes now

- `packages/knowledge-data/src/principal-registry.ts` (new; package
  export `./principal-registry`, web shim `src/principal-registry.ts`,
  mobile imports the package path directly):
  - `CANONICAL_TRIBE` (Revelation-7 order) + derived
    `TRIBE_PRINCIPALS` / `TRIBE_PRINCIPAL_IDS` / `TribeName`.
  - `CONSTITUTION_TRIBE_ORDER` (Constitution v1.2 §4.3 function order —
    the second order, same 12 identities) + derived prefixed ids.
  - `APPROVED_ANGELS` / `APPROVED_ANGEL_BARE_IDS`, derived from
    `ANGEL_REGISTRY` (rich Angel records stay in `angel-registry.ts`,
    the Angels' own registry; SARIEL/SARAQAEL one entry).
  - `ROLE_LABELS` (12 assignable) + `LEGACY_ROLE_LABELS` /
    `LOADABLE_ROLE_LABELS` / `LEGACY_ROLE_REFUSAL` / guards, and
    `ROLE_LABEL_GUARD_NAMES` (the former bot-presence guard set:
    same 14 values, canonical order).
  - `APPROVED_WORKER_NAMES` = Solomon, Jacob, David.
  - `ROSTER_COUNTS` derived (1/12/7/20), unknown ids denied
    (`isCanonicalTribeName/Id`, `isApprovedWorkerName`).
  - Intelligence wiring (owner Dec 15, no orphan data):
    `PRINCIPAL_REGISTRY_INTEL` carries provenance + truth state
    `OWNER_RULED_RECORDED` + intel-fabric compatibility shape
    (assignment tribes = CANONICAL_TRIBE, PROPOSED_NOT_ASSIGNED,
    denied actions named, recorded/live seams, canExecute false);
    `intel-fabric.ts` validates every assignment proposal against
    `CANONICAL_TRIBE` via `intelRegistryViolations()`.
- `packages/knowledge-data/src/api-tier-metadata.ts`: Tier 13 provider
  metadata moved in from `src/live-data-tier13.ts` (the only tier with
  web-only metadata; mobile read 72 while web read 78). Now
  `API_TIER_PROVIDERS` = Tiers 1–13, `API_TIER_KEYLESS_COUNT` = 78
  derived; web tier13 re-exports like Tiers 1–12; mobile panel reads
  Tiers 1–13. Values verbatim; fetchers stay web-side.

## Consumers unified (re-export/import, surface unchanged)

worlds-data `TRIBE_PRINCIPALS`; bot-presence-v4 `CANONICAL_TRIBE` /
`APPROVED_ANGELS` / guard `ROLE_LABELS`; wallet-strategy
`CANONICAL_TRIBE`/`TribeName`; agi-operating-model +
bot-agi-monitoring expected-roster checks; permission-engine
`CANONICAL_TRIBE_PRINCIPALS` (constitution order) + `ANGEL_IDS`;
work-ledger `LEDGER_TRIBES`; workforce/tribes `TribeId` +
`CANONICAL_TRIBE_COUNT` + `ANGELS` (identity derived, oversightDomain
local) + order-pinned validator; bot-embodiment `ANGEL_LOOKS`
(identity derived, glow local); federated-data `FEDERATED_OWNERS`;
meaning-stars `MeaningStarFoundBy`; bot-ops-depth
`BOT_OPS_CANONICAL_PARENTS`; earnings-immersive + mission-control
validators (no roster CSV re-typed); principal-assignments role
vocabulary; naming-pool `APPROVED_NAMES`; star-command-workers
`APPROVED_WORKER_NAMES`; worker-engine-vocab `ANGEL_IDS` base list;
star-context + BotPresenceBoard Angel name strings; mobile
earningsImmersive `CANONICAL_TRIBE`.

## Provider universes — documented seam (not merged blindly)

One home per surface, counts never conflated: api-tier-metadata
(78 governed keyless metadata + 7 keyed seams), api-registry catalogs
(assigned-principal registry book), federated-data (per-category route
federation), resource-catalog (generated governance records),
provider-adapters (map/imagery adapter contracts). Seam documented in
the api-tier-metadata header.

## Remaining duplicates, honestly

- Assignment tables that name many Tribes (intel-fabric
  category→Tribe, star-command-depth2 role→Tribe, principal-jobs,
  web-harvest seeds): unique assignment data, not roster definitions;
  intel assignments are now validated against the single home.
- worker-engine-vocab `ANGEL_IDS` is an 8-name guard list (approved 7
  + SARAQAEL alias spelling) — documented seam, derived base.
- Generated naming-pool data carries APPROVED entries for
  Solomon/Jacob/David; `validatePool()` checks them against the
  single-home list.
- Legacy `js/` mirrors (js/tribe-principals.js etc.) remain the
  historical JS surface; not touched by this lane.
- Pre-existing failures at base, untouched: honesty-counts test has a
  duplicate `const liveSummary` (SyntaxError at 289a399);
  angels-depth-parity meaning-stars red-surface check fails on
  untouched MeaningStarsLayer.tsx; mobile `tsc` cannot run without
  expo/tsconfig.base in this checkout.
