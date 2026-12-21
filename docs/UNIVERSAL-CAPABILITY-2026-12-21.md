# Universal Bot Capability — Audit + Implementation (Dec 21, 2026)

## Audit (verified in repo @ 0c81cd9)
- Toolbox 32 tools/10 categories (WIRED 13, STRUCTURED 9, NOT_CONNECTED 10; 27 NOT_GRANTED, 5 finance PREPARE_ONLY).
- Tool Router 23 classes, 16 registered, all DISABLED grant null availability 0. Proposals: STAR 16, principal 11, angel 3, worker 5, micro 2.
- Universal Catalog 48 (12x4), Bot Lab 24 (9 cat), Practice 84 drills. Separate universes, never summed.
- Restriction found: grant confirmation STAR-only; no principal/worker picker path; Angels proposal-only (RQ5). Toolbox assignedBot display-only. Tribe never blocked in router (generic principal), but UI implied specialty lock.

## Implemented
- `src/universal-capability.ts`: any of STAR+12 Tribes x 14 assignments, preferred-not-locked, cross-tribe plan, AUTOMATIC/MANUAL/STAR_COORDINATED modes, 10-step equip lifecycle, finance PREPARE_ONLY, DAN->MANASSEH, CAN_EXECUTE=false.
- Tools Board: bot picker, assignment picker, mode picker, live equip plan with status PROPOSED_NO_GRANT.
- Test `scripts/universal-capability-test.mjs` 11 checks; sweep pin 568.

## Still owner-gated
Grant confirmation for principals/workers (picker ruling), Angel actor RQ5, keyed seams, financial execution. Proposal != grant; enforceToolUse remains runtime gate.
