# 02 — Tool registry + governed tool use (gateway 166)

Staged code: `src/bot-brain-tools.ts`. Extends the tool-router family
(23 classes, grants, scopes, decision log, equipment) and binds it to
the gateway census/guard. Replaces none of them.

## The binding (missing piece today)

Each bot-facing tool declares the exact gateway actions it may call:

```
BrainTool { id, classId, connected, gatewayActions[], maxActor, execution:'DISABLED' }
GatewayActionBinding { action, tier, access, family, budgetLabel }
```

- Bindings are **generated from** `gateway-action-census.ts` (166
  actions / 108 families) + guard `ACTION_TIERS` at patch time and
  reviewed family by family — never hand-invented. `validateToolRegistry`
  fails on invented/drifted actions, tier/access mismatch, and any
  owner-tier action bound to a non-owner-ceiling tool.
- A granted tool cannot reach sideways into unbound actions
  (`DENIED_NOT_GRANTED`), however harmless they look.
- `execution: 'DISABLED'` is a literal type — no other value
  type-checks. Financial classes callable only on
  READ_ONLY/QUOTE_ONLY/VALIDATOR_ONLY legs; `REFUSED_STAGE_0` always
  `DENIED_EXECUTION`, owner-approval flag notwithstanding. Ladder
  still ends at PREPARED; Daniel signs, bots prepare.

## Decision order (`decideToolUse`, pure function)

1. Execution refusal (stage-0 / financial write leg)
2. Owner-tier actions (`memory.load/save/clear`, `bots.tick`,
   `cesium.token`, `coinbase.viewOnly`, … — 10 total): bots never
   call them; **STAR does not inherit owner tier**
3. Actor ceiling (worker ≤ principal ≤ STAR ≤ owner; angels
   proposal-only → `REQUIRE_APPROVAL` until RQ5 ruling)
4. Connected truth (NOT_CONNECTED / STRUCTURED never fake a call)
5. Grant + scope in force (existence ≠ permission; owner-confirmed)
6. Action bound to tool
7. Budgets (below)
8. Approval surfaces (financial/media/device/github/cloud-compute,
   inference tier, local-state writes, upstream job creation) →
   `REQUIRE_APPROVAL` without a recorded per-use owner tap
9. Else `ALLOWED_READ`

Every decision emits a decision-log record (actor, tool, action,
gate, budget label, timestamp) for the existing router log.

## Budgets — two independent walls

1. **Provider wall (exists):** guard `PROVIDER_BUDGETS` + per-IP tier
   caps (status 10/min, keyless 60, keyed 20, quote 10, inference 5,
   owner 30); owner reserve is owner-only; observe mode today,
   ratecap/enforce needs Daniel's separate tap.
2. **Bot wall (new):** per actor-kind × tool-class, per day + per
   mission. Proposed defaults (owner ruling owed), sized under the
   provider wall and the 24-call tick cap: STAR inference 200/day·
   20/mission, principal inference 50·10, STAR market-data 1000·100,
   principal 300·50, worker 100·24, STAR web 200·20, principal web
   60·10, default 100·20.

Unmeasured usage is UNKNOWN, never zero: metered tiers
(keyed/inference/quote) fail closed (`DENIED_BUDGET`) until usage is
counted from the decision log. UNKNOWN cost never means unlimited.

## Owner gates (summary)

- Grant/scope confirmation: owner only, in-memory session-only today
  (reload → availability 0; UI must keep saying so).
- Per-use tap: approval surfaces above; approval is a recorded
  event, never inferred, never carried across tool/mission/day.
- Owner-tier gateway actions: owner actor only, full stop.
- Reserved gates untouched: PR #1 merge, production, financial
  execution, credentials, visibility, destructive ops, IndexedDB
  migration — this design lifts none of them.

## Patch wiring

Route seam execution through `decideToolUse` **and** existing
`enforceToolUse` (both verdicts logged) before any gateway fetch;
KL gate remains enforcer for knowledge reads (router advisory there,
unchanged). Server tick keeps its own budget label (`botsTick`,
24/tick) — bot-wall counting reads the same decision records.
