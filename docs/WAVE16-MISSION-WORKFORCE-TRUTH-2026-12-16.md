# Wave16 Mission / workforce record truth (2026-12-16, base a237276)

Relayed-envelope audit (`auditRelayedWorkforceEnvelope` in
`src/workforce-truth.ts`) on top of the Wave12 dispatch-hold
envelope: dispatch must read `HOLD_WF_1A_3`, runtime
`NOT_ACTIVATED`, `canExecute` exactly false, a `workersMeasured`
count only with `HEARTBEAT_CENSUS` evidence named (mission records
never fill the census; measured 0 with census evidence is a real
zero, unmeasured stays null), mission counts internally
consistent, workerId claims UNVERIFIED, display lines inside the
fabrication scan. Record only — nothing dispatched, no worker
spawned, Manasseh/Runtime labels flag-only.
