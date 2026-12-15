# Bot Ops Depth — Departments · Orphans · Heartbeat (2026-12-15)

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Overnight Lane 37, stacked on development `e557854`. Local commit only.

## Built

- **Single-home derivation** `packages/knowledge-data/src/bot-ops-depth.ts`
  (+ package export `./bot-ops-depth`, web shim `src/bot-ops-depth.ts`,
  mobile imports package source): worker adapter
  (`adaptRuntimeWorker`), heartbeat board, orphan bucket, departments board.
- **Departments board**: registered divisions from `src/workforce/tribes.ts`
  (12 Tribes, 20 divisions incl. Liquidity/DEX reconciliation OPEN, carried
  not settled) joined with recorded worker department attributes. Worker
  department assignment is NOT RECORDED on runtime workers today
  (BotDNA.department is a derived extra, default null, unpersisted), so
  recorded counts read UNKNOWN — no division is claimed active. Divisions
  are attributes, never principals; roster stays 1+12+7=20.
- **Orphan bucket** (alignment Fix 15): UNKNOWN_PARENT (incl. Angel parent),
  MISSING_PARENT_WORKER, MISSIONLESS, DANGLING_MISSION, UNREGISTERED_SERVER
  (only when server scope is read) — named with derivation, scoped to
  `mti6_workers_v1`, amber caution, never silently filtered. Unreadable
  mission store = dangling not judged (UNKNOWN). Archived = history.
- **Heartbeat board**: WORKERS ACTIVE counts fresh heartbeat ≤60s only;
  stale/never/future-skew/archived never active. Panel re-ages every 15s
  and re-reads the store (the STAR workers panel previously never aged).
  Freshness value pinned by test (60_000); stale "90 seconds" comment in
  `star-command-workers.ts` corrected.
- **Web panel** `src/worlds/BotOpsDepthPanel.tsx` mounted in Bot Operations
  after StarCommandWorkersPanel; colour law violet/amber/green-fresh-only,
  no red, 44px rows, 360px wrapping.
- **Mobile parity card** `mobile/src/components/BotOpsDepthPanel.tsx` in
  BotOperationsScreen: worker store not mirrored, counts UNKNOWN /
  NOT_MIRRORED, never a faked 0.

## Known gaps recorded, not hidden

- Four WORKERS ACTIVE derivations still coexist elsewhere (always-0 record
  engine, in-page runningIds label, hardcoded consts); this board is the
  scoped `mti6_workers_v1` truth. Reconciling the others is integrator/
  owner scope (tests pin both sides today).
- Console/registry surfaces still run on `workers: []`; orphan bucket
  belongs there too once a RuntimeWorker→WorkerRecord adapter feeds them.
- Department persistence needs a schema decision before NO_DEPARTMENT can
  be a count.
- Division registry divergence: tribes.ts 20 vs work-ledger 19+legacy
  (Liquidity) — disclosed on the board, not settled here.

Counts unchanged: DEX58 56/58+2, API panel 72+7, screens 25, modes 31,
bots 58/58, Angels 7, roster 20, encyclopedia 2,784. IndexedDB v3,
CAN_EXECUTE=false untouched.
