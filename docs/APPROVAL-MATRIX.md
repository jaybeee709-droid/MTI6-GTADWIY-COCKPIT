# MTI6 — Per-Action Approval Matrix

> **DRAFT — pending Daniel's review, with one ruled revision:**
> the Browser Stage 0 revision below (Daniel, 2026-12-08) is ruled;
> everything else in this matrix remains DRAFT. Written 2026-12-07 at head
> `ab9f3bb` (Stage F5 governance housekeeping, Foundation Architecture MAP
> §2.5 requirement 3). This matrix is a written-down decision surface. It
> enforces nothing: the Tool Router stays advisory on its only live path, the
> Knowledge Layer gate remains the only enforcer for knowledge reads, and no
> code was changed to produce this document. A class being listed here is not
> a grant — K1–K6 are registered DISABLED / UNAVAILABLE with grant null, and
> every class below keeps its current default availability until Daniel rules
> otherwise.

## Sources (all verified at `ab9f3bb`)

- Permission vocabulary: `src/permissions.ts` — seven words: INFORMATIONAL,
  NAVIGATIONAL, READ_ONLY, ASSISTED, APPROVAL_REQUIRED, TRANSACTIONAL,
  UNAVAILABLE. `GRANTABLE_PERMISSIONS` excludes TRANSACTIONAL and
  UNAVAILABLE. TRANSACTIONAL is present only to be recognised and refused —
  validated, never granted, never enabled.
- Access kinds: `src/tool-router-vocab.ts` — READ, WRITE, FINANCIAL,
  NON_FINANCIAL, SENSITIVE, DEVICE, NETWORK, EXTERNAL. No NAVIGATE /
  CLICK / TYPE vocabulary exists; no scope shape names a target site.
- The 23 tool classes: `src/tool-router-vocab.ts` (`TOOL_CLASSES`) — risk
  tier and default availability per class, quoted in the table below.
- Financial classes: `src/tool-router-vocab.ts` — always REQUIRES_APPROVAL,
  execution availability UNAVAILABLE. `grantTool` forces financial-class
  availability to UNAVAILABLE even after a grant
  (`src/tool-router-registry.ts:543-549`).
- Owner-only grant: `src/tool-router-scope.ts` — `createScope` /
  `confirmScope` require `grantedBy === 'owner'`; STAR may propose, never
  grant. Scopes are five-part (actor, tool set, access kinds, mission/task
  binding, time bound), narrowing is tighten-only, scopes end at mission
  terminal.
- Execution disabled: `canExecuteTransaction()` returns false unconditionally
  (`js/transaction-preparation.js:753-756`; `js/wallet-intelligence-api.js:125`).
- Approval record: `src/audit-trail.ts:162-172` — `AuditApproval` carries
  scope, reason, channel, and ref; `approvedBy: 'owner'` only. Approval
  cards are presented from Daniel's own chat turn and expire after roughly
  30 minutes.

## Approval rules (DRAFT)

- **R0 — No card.** Read-only, KL-gated or registry-available reads. No
  approval card is needed for the read itself.
- **R1 — Grant card (one-time enable).** The class defaults UNAVAILABLE; an
  approval card from Daniel enables it (owner-only grant). Later reads run
  without a per-use card.
- **R2 — Card per use.** Every use needs an approval card from Daniel.
- **R3 — Card per use + multi-step (PROPOSED).** An approval card plus a
  second explicit confirmation before the action proceeds. No multi-step
  mechanism exists in code today — this is a proposed rule for Daniel to
  rule on, not an implemented flow.
- **R4 — Refused outright.** The action is never approved, under any card.
  See "Refused outright" below.

## The matrix

| Action class | Risk tier | Default availability | Approval card | Multi-step (proposed) | Owner-only grant | Refused outright |
|---|---|---|---|---|---|---|
| knowledge | READ_ONLY | AVAILABLE | No (R0) | No | n/a — already available | Write — no write exists |
| market-data | READ_ONLY | AVAILABLE | No (R0) | No | n/a — already available | Trade — data only, never a trade |
| wallet-data | READ_ONLY | UNAVAILABLE | Yes — grant to enable (R1) | No | Yes | Signing / execution — no such capability |
| web | ASSISTED | UNAVAILABLE | Yes — grant to enable (R1) | No | Yes | Bot browsing — K3 returns a link for the owner to open, never granted to a bot |
| browser-fetch (Stage 0) | READ_ONLY | SHADOW / OBSERVE (execution withheld) | Granted — Daniel, 2026-12-08 08:34 EST (R1) | No | Yes | NAVIGATE / CLICK / TYPE, sign-in, forms, submissions — refused outright (Stage 1/2, F6) |
| files | ASSISTED | UNAVAILABLE | Yes — grant; card per WRITE use (R1 + R2 proposed) | No | Yes | — |
| rpc-network | ASSISTED | UNAVAILABLE | Yes — grant to enable (R1) | No | Yes | — |
| security | ASSISTED | UNAVAILABLE | Yes — grant to enable (R1) | No | Yes | Threat knowledge never becomes transactional |
| local-compute | ASSISTED | UNAVAILABLE | Yes — grant; card per WRITE use (R1 + R2 proposed) | No | Yes | — |
| github-code | APPROVAL_REQUIRED | UNAVAILABLE | Yes — per use (R2) | Yes — card + review (R3 proposed) | Yes | Execution by STAR — never executed by Star |
| voice | APPROVAL_REQUIRED | UNAVAILABLE | Yes — per use (R2) | No | Yes | Silent enablement — never silently enabled |
| camera | APPROVAL_REQUIRED | UNAVAILABLE | Yes — per use (R2) | No | Yes | Silent enablement — never silently enabled |
| device | APPROVAL_REQUIRED | UNAVAILABLE | Yes — per use (R2) | Yes for WRITE (R3 proposed) | Yes | — |
| cloud-compute | APPROVAL_REQUIRED | UNAVAILABLE | Yes — per use (R2) | Yes for WRITE (R3 proposed) | Yes | — |
| dex | TRANSACTIONAL | UNAVAILABLE | Yes — per use (R2) | Yes (R3 proposed) | Yes | Execution — always UNAVAILABLE; approval authorizes preparation / observation only |
| aggregator | TRANSACTIONAL | UNAVAILABLE | Yes — per use (R2) | Yes (R3 proposed) | Yes | Execution — always UNAVAILABLE |
| bridge | TRANSACTIONAL | UNAVAILABLE | Yes — per use (R2) | Yes (R3 proposed) | Yes | Execution — always UNAVAILABLE |
| lending | TRANSACTIONAL | UNAVAILABLE | Yes — per use (R2) | Yes (R3 proposed) | Yes | Execution — always UNAVAILABLE |
| staking | TRANSACTIONAL | UNAVAILABLE | Yes — per use (R2) | Yes (R3 proposed) | Yes | Execution — always UNAVAILABLE |
| restaking | TRANSACTIONAL | UNAVAILABLE | Yes — per use (R2) | Yes (R3 proposed) | Yes | Execution — always UNAVAILABLE |
| yield | TRANSACTIONAL | UNAVAILABLE | Yes — per use (R2) | Yes (R3 proposed) | Yes | Execution — always UNAVAILABLE |
| derivatives | TRANSACTIONAL | UNAVAILABLE | Yes — per use (R2) | Yes (R3 proposed) | Yes | Execution — always UNAVAILABLE |
| rwa | TRANSACTIONAL | UNAVAILABLE | Yes — per use (R2) | Yes (R3 proposed) | Yes | Execution — always UNAVAILABLE |
| nft | TRANSACTIONAL | UNAVAILABLE | Yes — per use (R2) | Yes (R3 proposed) | Yes | Execution — always UNAVAILABLE |

K1–K6 knowledge tools (encyclopedia, world-engine, search, mission/task
reads, and the entry-point request) are registered DISABLED / UNAVAILABLE
with grant null (`src/tool-router-registrations.ts`). Their reads run through
the Knowledge Layer 7-step gate; the router decision on them is advisory
only. K6 steps 3–4 (mission/task store reads) run a narrower ownership check
— the held-set in `resolveMissionRefs` (`src/knowledge-layer.ts:2188-2400`) —
not the full 7-step gate; see the corrected header in
`src/tool-router-registrations.ts`.

## Refused outright (all classes)

- **Any financial execution.** `canExecuteTransaction()` stays false until a
  separate Daniel ruling. Approval of a financial-class action authorizes
  preparation / observation only, never execution.
- **Any TRANSACTIONAL permission grant.** Recognised to refuse, never
  granted (`src/permissions.ts`).
- **Any wallet signing or broadcast.** No signing capability exists in the
  cockpit; bots never hold signing-key material.
- **Any action by an Angel actor.** No Angel actor kind exists in the router;
  an Angel actor is DENIED unknown-actor (RQ5 open — admit with a ceiling,
  or record a ruled denial).
- **Any browser operation beyond Stage 0 governed read-only
  `browser.fetch`.** NAVIGATE / CLICK / TYPE, sign-in, forms, and
  submissions remain refused outright (Stage 1/2, F6), each needing
  its own authorization. See the ruled revision below.
- **Any grant not from the owner.** STAR may propose, never grant; scopes and
  approvals require `grantedBy === 'owner'` / `approvedBy: 'owner'`.
- **Any action outside its scope.** Five-part scope match (actor, tool set,
  access kinds, mission/task binding, time bound); scopes end at mission
  terminal and narrow tighten-only.

## Ruled revision — Browser Stage 0 (Daniel, 2026-12-08)

Scope: **Stage 0 governed read-only `browser.fetch` permitted** under
the Browser Manager 7-step gate, seed allowlist only (this repo,
development context only). Reason: the activation-review sequence —
gateway hardened first (owner session required regardless of the
global gate), then this narrow Matrix revision plus ruled rate
limits, then a separate decision to enable Stage 0 shadow/observe.
That revision alone did not enable the class. Daniel then enabled
Stage 0 **shadow/observe** on 2026-12-08 08:34 EST: the class state
is SHADOW / OBSERVE under his grant, the gate evaluates fully and
records WOULD_ALLOW / WOULD_DENY verdicts, and execution is
withheld — no fetch plan is issued and no live fetch runs. Leaving
shadow for live fetch needs a separate Daniel ruling. Enforcement
stays OFF. A `browser-session` actor
is admitted by the Permission Engine only on the exact Stage 0
check shape (READ, browser-automation, `browser-fetch` resource,
five-part scope naming the mission, Browser Manager caller); every
other browser-shaped check is refused outright.

Rate limits ruled 2026-12-08 (activation review §5 numbers accepted):

| Limit | Ruled value |
|---|---|
| Per mission | 20 fetches/hour |
| Per actor | 100 fetches/day |
| Per host | 60 fetches/hour |
| Response cap | 1,500 chars (per-fetch record cap 200) |
| Retry | No silent retry; a retry is a new gated request |

Counters are caller-supplied **estimates**, not measured (Resource
State dormant) — governance shape, not enforcement proof, and never
presented as measured in UI or audit records.

## Open questions for Daniel's review of this matrix

1. Multi-step approval (R3): approve the card-plus-second-confirmation rule
   for financial classes, github-code, device WRITE, and cloud-compute WRITE
   — or strike it and keep single-card approval?
2. WRITE inside ASSISTED classes (files, local-compute): approve the
   card-per-WRITE-use rule, or is the one-time grant card enough?
3. K6 steps 3–4: close the missing KL-gate coverage as part of Stage F2, or
   rule it out of scope?
4. Angel actor kind (RQ5): admit with a ceiling, or record a ruled denial?
5. Q2 / Q2a / Q3 (audit self-reads, worker recall): apply the rulings once
   made; until then self-reads stay denied per the current deferral.

*End of DRAFT matrix. Nothing here authorizes a build, a grant, or an
execution. It records, for Daniel's review, which action classes need an
approval card, which need multi-step approval, which are owner-only, and
which are refused outright.*
