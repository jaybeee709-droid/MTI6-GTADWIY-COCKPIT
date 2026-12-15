# F2 — Permission Engine (Authority): build notes

> **Superseded in part 2026-12-14:** MANASSEH is canonical, DAN
> is a legacy alias auto-resolved DAN → MANASSEH; the
> `manasseh-unreconciled` denial below no longer exists. See
> docs/MANASSEH-CANONICAL-RULING-2026-12-14.md. Historical text
> kept as record.

**Status:** DRAFT — prepared 2026-12-08 in `~/workspace/mti6/build-b-f2-draft/`
for application to the `development` branch. **NOT in the repo, NOT
committed, NOT pushed, NOT deployed.** See `../APPLY-PLAN.md`.

**Base:** `development` at `03756a4` (verified live 2026-12-08 02:39 EST
after fetch; `origin` = `https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT.git`).

**Authorization:** Daniel, 2026-12-08 02:37 EST — "Go ahead on everything"
(F2 build authorized).

## Mode — SHADOW / OBSERVE ONLY. Gate OFF. (Read this first.)

- **ENFORCEMENT STAYS OFF.** The gate is OFF. This build NEVER blocks
  anything. In observe mode a check that would fail under enforcement
  returns **WOULD-DENY** and the caller proceeds only under the
  governed path (Daniel's explicit authorization of that specific
  action in his own chat turn).
- There is **no code path in observe mode that returns DENY and
  blocks**. A WOULD-DENY carries the same payload as a DENY (rule,
  level held vs required, scope part, owner-gated class) so the
  shadow log is directly comparable to the enforcement log.
- The enforcement flip is staged, **one enforcement point at a
  time** (Knowledge Layer reads → Work Ledger writes → Mission
  Engine dispatch → Capability Registry draws → Memory Layer →
  Browser Manager), each needing Daniel's tap on the evidence of
  the shadow log. A flip is NEVER bundled with a deploy.
- **This build does NOT declare the §9.3 exit criteria met.**
  Zero unexplained would-deny verdicts over several days,
  including a fresh login, a tab reload, and a token-expiry
  boundary, is a measurement from real traffic — this build
  provides the machinery that records it, not the measurement.

## What was built (P-1 Decide + P-2 Record)

| File | What it is |
|---|---|
| `src/permission-engine.ts` | The pure, deterministic decision function `decide()`, the actor table, domain tables, scope rules, temporary-permission record + creation rules, token-delegation checks, the 8-field envelope, the 7-word → 6-level vocabulary mapping, the audit-read gate, and the observe-window evidence helpers. No storage, no network, no clock except the injected `nowMs`. |
| `src/permission-engine-store.ts` | Durable in-page store for grants, scopes, temporary permissions, and the verdict (shadow) log. Append-only: production clear/reset functions refuse; `*ForTests` variants clear. Verdict cap 500; DENY / WOULD-DENY records are retention-protected and never evicted. Secret-shaped values refused at write time. |
| `src/permission-engine-audit.ts` | Emits one audit entry per check into the F3 Audit Trail (8-field envelope, hash-chained by F3). Requires the companion patch `patches/audit-actions.patch` (three new audit actions) — without it, `loadAuditEvents()` drops the verdict records on load. |
| `src/knowledge-gate-boundary.ts` | GatePass boundary module for the Knowledge Layer bypass (F2-OPEN-1). Single-use, 5-second passes issued only by the gated read path. |
| `src/permission-engine-ledger.ts` | The Work Ledger port (F4 integration point). Defines `VerdictLedgerPort`; ships a null port that reports honestly that the Ledger is not built. Does NOT build F4. |
| `scripts/f2-permission-engine-test.mjs` | Deterministic test suite, F3-test pattern (esbuild bundle + in-memory localStorage shim). **154/154 PASS** (standalone run, 2026-12-08). |
| `patches/audit-actions.patch` | Adds `PERMISSION_ALLOWED` / `PERMISSION_DENIED` / `PERMISSION_WOULD_DENY` to `AUDIT_ACTIONS`. Lands with the audit adapter. |
| `patches/workers-permission-check.patch` | Draft `permission.check` action for `workers/control-plane.ts` (observe-only, domain defaults, never blocks). UNVERIFIED — needs a Miniflare / deployed-Worker check at apply time. |
| `patches/knowledge-layer-gate-boundary-PLAN.md` | Closure plan for F2-OPEN-1 (exact steps + bypass test). |

## Decisions enforced by construction

- **Four verbs separate.** A check names exactly one of READ / WRITE /
  EXECUTE. A READ grant never implies WRITE; a WRITE grant never
  implies EXECUTE (verb-rank rule in `resolveHeldLevel`).
- **Six levels.** NONE, READ, READ_WRITE, READ_WRITE_APPROVAL,
  EXECUTE_APPROVAL, OWNER_ONLY. Domain defaults: Default READ,
  Knowledge READ_WRITE, Infrastructure READ_WRITE_APPROVAL, Money
  Movement OWNER_ONLY.
- **Ladder and rank are NEVER inputs.** A check carrying
  `ladderLevel`, `rank`, or `capabilityLadderLevel` as a top-level
  field is refused as malformed (`ladder-or-rank-not-an-input`).
- **Dan recognised, Manasseh denied.** A check naming Manasseh as
  Tribe principal is denied as unknown-principal
  (`manasseh-unreconciled`) until the P-0 roster reconciliation.
  The Engine does not silently change the code roster.
- **Angels denied until ruled.** Angel actors are denied as
  unknown-actor (`angel-actor-unruled`, RQ5). Automations likewise
  (`automations-actor-unplaced`).
- **Financial execution never permitted.** Execute trade, move funds,
  sign transaction, withdraw assets → WOULD-DENY
  (`financial-execution-never-permitted`) for every non-owner actor.
  Financial WRITE is preparation only, at READ_WRITE_APPROVAL with
  an approval card.
- **Owner-gated classes.** All 11 classes (§2.8) refuse for every
  non-owner actor, with the class named on the verdict.
- **Temporary permissions.** Scoped, time-boxed, revocable,
  audit-logged; never Financial, never OWNER_ONLY, never without
  expiry / resource / mission binding. Revocation is a recorded
  event, never a silent deletion. Renewal is a new grant.
- **Token delegation.** References only — a token VALUE is refused
  as malformed and never logged, stored, or returned. Expired or
  revoked fails closed.
- **Credentials by handle only.** No credential value is read,
  stored, logged, or returned anywhere in this build.

## Proposals for Daniel's review (not rulings)

These are named in the code/docs as PROPOSED. Each needs Daniel's
ruling; the code carries the proposed value so the build is
complete, and the value is one line to change.

1. **OQ-5 — temp-permission / token maxima.** Proposed: temporary
   permission max **8 hours**, delegated token max **30 minutes**
   (matching the F1 session lifetime). Until Daniel rules, the
   Engine refuses creation when the maxima are not configured —
   no default is silently assumed.
2. **OQ-6 — ASSISTED mapping.** `ASSISTED → READ_WRITE_APPROVAL`
   (assistance ≈ per-use human approval). Alternative: READ_WRITE.
   All other words map unambiguously (TRANSACTIONAL → NONE,
   recognised-to-refuse; UNAVAILABLE → NONE).
3. **OQ-8 — supervisor group bound.** Carried as a named,
   configurable value with no default. The Engine refuses to
   assign beyond it rather than guessing.
4. **OQ-4 — observe window length.** Not set by this build. The
   Engine proposes the window at review time; Daniel confirms it
   before any flip is considered.

## Open defects (close or flag — never bless by silence)

- **F2-OPEN-1 — Knowledge Layer direct-adapter bypass.** The
  boundary module is drafted; the `knowledge-layer.ts` edit is
  not applied (see `patches/knowledge-layer-gate-boundary-PLAN.md`).
  The bypass test is specified but cannot pass until the edit
  lands. **Needs Daniel's decision:** ship F2 with the defect
  flagged open, or hold the build until it is closed.
- **F2-OPEN-2 — K6 steps 3–4.** Mission/task store reads run the
  narrower held-set ownership check, not the full 7-step gate
  (OQ-7). The Engine treats a K6 read as a check like any other;
  the narrower check is flagged here until Daniel rules.
- **F2-OPEN-3 — F5 browser refusal: RESOLVED narrowly
  (Daniel, 2026-12-08).** The Matrix revision permits Stage 0
  governed read-only `browser.fetch` under the Browser Manager
  7-step gate, seed allowlist only; the Engine admits a
  `browser-session` actor only on that exact check shape.
  NAVIGATE / CLICK / TYPE, sign-in, forms, and submissions
  remain refused outright (Stage 1/2, F6). The browser-fetch
  class stays DISABLED until Daniel separately rules Stage 0
  shadow/observe on; enforcement stays OFF.

## What this build does NOT do

- Does NOT build F4 (Work Ledger) or any other workforce
  component. The Ledger port is an interface + null port only.
- Does NOT wire any enforcement point. No caller is gated. The
  Engine can be asked a question and will answer it — and
  nothing else (P-1). Verdicts are recorded (P-2); nothing is
  blocked.
- Does NOT touch the Control Plane deployment, Netlify, main,
  PR #1, or any secret. The Worker patch is a draft, unapplied.
- Does NOT change `src/permissions.ts` (the 7-word vocabulary
  mirror of `js/star-command-constants.js`; changes land there
  first). The mapping lives in the Engine and is tested.
- Does NOT grant anything. No actor holds any capability until
  Daniel grants it. Domain defaults and example profiles are
  policy tables, not grants.

## Verification (what was verified, what was not)

**Verified standalone (2026-12-08, draft dir, no repo writes):**

- `node scripts/f2-permission-engine-test.mjs` — **154 passed,
  0 failed** (esbuild from `/tmp/f2-tools`; the script resolves
  esbuild from the repo's `node_modules` at apply time, same as
  the F3 test).
- `tsc --noEmit --strict` (repo's tsconfig settings) — **clean**
  on `permission-engine.ts`, `permission-engine-store.ts`,
  `knowledge-gate-boundary.ts`, `permission-engine-ledger.ts`.
- `permission-engine-audit.ts` — **parses clean** (esbuild bundle
  with `./audit-trail` external; full typecheck needs the repo).

**Verified in-worktree after apply (2026-12-08, build-b-f2, head 03756a4):**

- `node scripts/f2-permission-engine-test.mjs` — **154 passed,
  0 failed** (esbuild from the worktree's `node_modules`).
- `npx tsc --noEmit` — **clean** (full repo typecheck, including
  the audit adapter against the real `audit-trail.ts` with the
  audit-actions patch applied).
- `npm run build` — **green** (vite build, 14.06s).
- `node scripts/f3-audit-chain-test.mjs` — **47 passed, 0 failed**
  (no F3 regression from the audit-actions patch).
- Audit-adapter integration (one-off check, `/tmp/f2-integration-check.mjs`,
  not committed): owner READ knowledge → ALLOW, worker EXECUTE money
  in observe mode → WOULD-DENY; both verdicts emitted through
  `emitVerdictToAuditTrail`, loaded back as `PERMISSION_ALLOWED` /
  `PERMISSION_WOULD_DENY` entries, `verifyAuditChain` returned
  **VALID (checked=2)**.

**NOT verified (still open):**

- The Worker `permission.check` patch (needs Miniflare or a
  deployed Worker; the Worker has never run outside a bundle
  until Daniel deploys it). NOT applied, per the apply plan.
  Verification note 2026-12-08: `git apply --check` on the patch
  file fails ("No valid patches in input") — both companion
  patch files carry `@@` hunk headers without line numbers, so
  the patch is not machine-appliable as written and must be
  regenerated as a proper unified diff before deploy-time use.
  Its target context (`requireControlPlaneAuth` call site and the
  session-token import in `workers/control-plane.ts`) was confirmed
  present. The audit-actions patch had the same defect and was
  applied by hand with identical content instead.
- Deploy Preview #1: no preview exists for an uncommitted,
  unpushed commit. A preview check is needed after the push.

## Integration points for the parallel workstreams

- **F4 Work Ledger:** implements `VerdictLedgerPort`
  (`recordVerdictOnWorkItem`) in `permission-engine-ledger.ts`;
  Work Item fields `permissionLevel` / `permissionDomain` take
  values from this Engine's six-level scale and domain table.
  The Engine's verdicts are reachable from the Work Item
  (`auditRefs`), the Audit Trail (the chain), and the worker's
  Audit Log field — three views of one record.
- **F3 Audit Integrity:** verdict entries chain via
  `recordAuditEvent`; `verifyAuditChain` must return VALID over
  the window's entries for exit criterion 6. The audit-actions
  patch is part of this build, not F3's.
- **Mission Engine / Worker Registry / Capability Registry /
  Memory Layer:** each gates through `decide()` at its own
  enforcement point (P-4, one at a time, each with Daniel's tap).
  Nothing in this build wires those points.
