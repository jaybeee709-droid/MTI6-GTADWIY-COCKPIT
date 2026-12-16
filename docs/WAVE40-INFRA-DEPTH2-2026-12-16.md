# Wave 40 — Test/CI/PWA/provider/security/preservation depth 2 (2026-12-16)

Base: `3f35e5f` (Waves 28–39 integration; live development
`9ebb96e` at lane start — re-verify live before citing).
Content ported unchanged from the uncommitted `tmp-w40`
lane (base `5373c23`, suite 19/19 there) under Daniel's
go-ahead despite the content risk flag. One pure classifier module
(`src/wave40-infra-depth2.ts`), one suite, this doc. No screen,
registry, provider wiring, workflow, generated-file, or
execution-state change. Execution **DISABLED**
(`CAN_EXECUTE = false`, `WAVE40_EXECUTION = 'DISABLED'`); flags
only. No push, main, PR #1, production, money, secrets, or
accounts. Enforced by `scripts/wave40-infra-depth2-test.mjs`.

Depth-2 rule: compare two evidence sources earlier waves kept
separate, and refuse to let one stand in for the other.

## Test / CI

- Shards: a sweep claim needs a **partition** — disjoint shard
  suite lists whose union equals the runner-discovered count,
  with verdict counts agreeing with the lists. A duplicated
  suite is `INVALID`; missing coverage is
  `INCOMPLETE_UNMEASURED` with the unaccounted count;
  SKIPPED-UNMEASURED inside a complete union still never counts
  as passed. Sweep N itself is derived at integration, never
  frozen here.
- CI: workflow file present ≠ run recorded ≠ passed. A
  path-filtered skip is `SKIPPED_UNMEASURED`; a run at another
  or unknown head is `STALE` for this head; only a terminal
  conclusion at the exact head is measured. A PREP_ONLY workflow
  diff marked applied is `INVALID` — `.github/workflows/` is
  untouched by this wave, and applying any CI diff remains its
  own owner-yes step.

## PWA

- A waiting worker means the **old shell still controls** until
  a reload after update is measured (`UPDATE_WAITING_OLD_SHELL`);
  waiting == controlling version is inconsistent evidence.
- A precache entry list is not an offline reload; cache-quota
  excess degrades any offline claim to UNMEASURED. A measured
  offline reload claims the shell only — never offline sync.

## Provider / security

- Stages `KEY_STORED → BACKEND_CONFIGURED → CONNECTION_TESTED →
  PROVIDER_AVAILABLE → STAR_ROUTING_AUTHORIZED` cannot be
  skipped: KEY STORED ≠ connected. A revoked/expired key blocks
  every stage and is never reused. DeepSeek stays excluded from
  every tier/role. Sensitive data at routing stage needs
  ZDR-only routing or is not sent.
- `WOULD_ALLOW`/`WOULD_DENY` are recorded shadow verdicts, not
  ALLOW/DENY; approve recording is not a live fetch. Enforcement
  claimed ON, or execution claimed at all, is `INVALID` against
  current posture (shadow/observe, enforcement OFF, execution
  DISABLED).

## Preservation

- A complete manifest + verified bundle at the current head is
  `VERIFIED_LOCAL_ONLY` — not uploaded, not preserved outward.
  Each outward leg (Drive, OneDrive, Gmail summary, push) still
  needs its specific yes; unlisted legs remain owed, never done
  by association. Stale/unknown head, partial manifest, hash
  mismatch, or a secret-shaped entry (refused, name withheld)
  blocks every leg.

## Watch / integration

Shared watch files stay integrator-only (`package.json`,
`scripts/run-all-tests.mjs`, living counts banners,
`.github/workflows/`); this lane added new files only, in an
isolated worktree with its own TMPDIR. At integration the sweep
count re-derives (+1 suite from this wave) and living banners
update once, by the integrator.
