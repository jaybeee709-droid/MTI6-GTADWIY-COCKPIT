# STAR Automatic Failover — design + simulation (Dec 20, 2026)

Owner spec: double redundancy so STAR, the Tribes and the World Engine keep
operating if one server is unavailable — **without creating extra accounts**.
Duplicate free accounts are not the mechanism (provider acceptable-use /
free-allowance limits, sleeping free services cannot coordinate instant
failover). Redundancy = failover controller + mission queue + persistent
checkpoint recovery over the existing slots.

## Architecture (simulated)

```text
MTI6 Cockpit (Netlify netlify-1)
  -> Cloudflare API controller (cloudflare-1, simulated health checks)
  -> STAR command bus
  -> PRIMARY railway-1 / BACKUP railway-2   (existing registry slots only)
  -> Mission queue (idempotency keys, checkpoint per step)
  -> Persistent recovery (device localStorage mti6_star_failover_sim_v1)
Render reserve: BLOCKED (card requested, no card added) — out of the chain.
VPS/GPU candidates: CANDIDATE_ONLY/UNFUNDED — out of the chain.
```

## What is built

- `src/cloud-continuity.ts`: `STAR_FAILOVER_CHAIN`, `newStarFailoverSim`,
  `enqueueStarMission` (dedupe by idempotency key), `setSimNodeHealth`
  (healthy/down/sleeping), `tickStarFailover` (one controller tick: health
  check -> `routeSimulated` -> run one checkpointed step), serialize/parse/
  load/save with validate-on-load, invalid-record drop count, stale-RUNNING
  recovery to CHECKPOINTED unassigned, `starFailoverSummary`.
- `src/CloudOperations.tsx`: "⭐ STAR Automatic Failover — SIMULATED" section
  inside the existing lazy Cloud Ops panel (screens stay 25, 56px one-tap):
  queue mission, controller tick, primary/backup down toggles, backup
  sleeping toggle, pause, queue + audit log. State persists on device;
  reload recovers.
- Behaviour proven in `scripts/cloud-continuity-test.mjs` (39/39):
  primary step -> primary down -> backup resumes at checkpoint, completed
  steps never re-run; all down -> HONEST_OUTAGE, queue/checkpoint preserved,
  never fake-completed; sleeping backup gets one wake attempt and resumes
  next tick; financial mission stops instead of blind retry; duplicate
  mission ignored; corrupt/invalid persisted data dropped and counted;
  empty queue = NO_DATA.

## Honesty limits

- SIMULATED ONLY: no network, no accounts created (accountsCreated: 0),
  no server is claimed live/healthy, auto-failover live OFF,
  CAN_EXECUTE=false. Registry stays 17 slots, 0 connected, NOT_READY.
- No 24/7 guarantee and no interruption-free guarantee — free allowances
  exhaust and free services sleep; the design goal is recovery and resume.
- Live failover needs, in order: owner-confirmed primary + backup evidence,
  a real health endpoint, owner-approved manual drill, then an owner ruling
  to enable automatic switching. One legitimately supported always-on
  scheduler can be evaluated after that; paid = owner approval only.
- Sweep pin corrected 546 -> 548 (pre-existing drift at base `1fe5b9a`;
  this lane adds no new suite, extending `cloud-continuity-test.mjs`).
