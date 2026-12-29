# Honest missing / not verified — lane C (2026-12-29)

## Missing (build/ruling owed, in dependency order)
1. **Claim/lease/idempotency** on tasks — no `claimedBy/claimToken/leaseExpiresAt`/idempotency key in worker-tasks/worker-engine; double-claim possible across tabs/workers. Blocks any multi-worker run.
2. **Cap contradictions**: `MAX_WORKERS=200` vs Unlimited NONE; `MAX_TASKS=100` silent slice vs queue-never-drop. Needs reconciliation package + Daniel ruling on which truth wins where.
3. **Angels 4 vs 7**: tree records 7 APPROVED (Dec 14 ruling, RAGUEL/SARIEL/REMIEL source UNKNOWN); older memory 4. Daniel decides; stale "4 approved Angels" comment in BotTalkFullScreen to fix either way.
4. **Bot Chat not applied**: patch-ready 13/13 in backups only; no tsc/build/preview proof yet (imports resolve only in-tree). Orb/profile/talk preselect wiring = phase 2.
5. **Live inference routing** for chat/bots: NOT_CONNECTED, recorded-state only, until Daniel authorizes provider routing. Voice bound to active bot, attach/upload, per-worker named threads: not built (need real worker records first).
6. **Worker runtime**: OFF (Unlimited) / record-only (engine) / page-open only (runningIds). No heartbeat census wired into Bot Chat; Galaxy A14 window UNMEASURED — planning defaults are not measurements, device proof owed.
7. **Save legs**: no BOT-OPS chat record in Gmail/Drive yet per spec check; owed after apply (email = .md + manifest only).

## Not verified by this lane (reported context only)
- Server tick 1646+: parent-reported; no live call made here. Code seam inspected (tick-lock/cooldown/budget in mti6-bot-runtime-core.mjs), count not measured.
- Development head beyond b7c6b15: tree dirty from parallel lanes at check time; apply must re-verify head/tree/exports.
- CI/preview state: not checked (nothing applied/pushed).

## Explicitly not done
No repo edits, no commit/push, no main/PR #1 touch, no provider/key/wallet/
execution action, no fake activity/earnings/telemetry anywhere in this package.
