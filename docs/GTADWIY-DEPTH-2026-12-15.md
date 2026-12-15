# GTADWIY Free Roam Depth — Dec 15, 2026

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Overnight Lane 9. Stack: development `e557854` (local base `a4be7de`, same content). Local commit only; push waits on owner.

## What was built

Single-home registry `packages/knowledge-data/src/gtadwiy-depth.ts` (+ package export `./gtadwiy-depth`, web shim `src/gtadwiy-depth.ts`, mobile imports package source). GTADWIY is a projection of recorded cockpit data, never a source of truth.

- **Districts from recorded data** — 9 districts grouping the 25 recorded cockpit screens exactly once each (Command, Crypto, Earnings, Treasury, Bot Operations, Knowledge, Mission, Security, GTADWIY Plaza), anchored to named GTADWIY places. Building labels/descriptions are the recorded cockpit menu text.
- **Enterable building panels** — each building's interior panel is its real recorded cockpit screen (`RECORDED_PANEL`); entering navigates the cockpit via `onNavigate`. 3D interiors `NOT_CONNECTED` for all 25.
- **Construction sites** — 3D interiors, shopping interiors, simulated travel, avatar presence, photoreal city: `CONSTRUCTION` + `NOT_CONNECTED`, labelled, nothing claimed built. No purchasing in GTADWIY, ever.
- **Checkpoint quests recorded-only** — 6 quests (First Roam, District Scout, Checkpoint Keeper, Building Inspector, STAR Watcher, Cartographer) derived only from recorded local actions in `mti6_gtadwiy_progress_v1` (district visits, building entries, STAR views) plus saved-checkpoint count. Chain state NEXT/LOCKED/COMPLETE_RECORDED. No XP, no currency, nothing seeded; foreign/corrupt progress filtered.
- **STAR roaming visual** — violet marker positioned from latest recorded activity (visit/entry/checkpoint), recorded trail (≤8, chronological, deduped). No recorded activity = holds at Command District and says so. Telemetry `NOT_CONNECTED`; labelled visual representation of operations, not a live avatar.
- **Web UI** — district map grid + building panels + STAR roaming + quest board + construction sites in the Free Roam stage; colour law (cyan command, violet STAR, gold value, amber caution; no green/red), 44px targets, wrapping grid 360px-safe by construction.
- **Mobile parity** — `GtadwiyCard` lists districts/building counts from the same registry; quest/STAR progress stated NOT_CONNECTED on mobile (web-recorded), no new section/tab/count.

## Counts unchanged

DEX58 56/58+2, API panel 72+7, screens 25, smoke 89, modes 31, bots 58/58, Angels 7, encyclopedia 2,784. IndexedDB v3 untouched (localStorage only), CAN_EXECUTE=false untouched.

## Verification

See lane report for verbatim tsc/build/smoke/test output. 360px rendered check owed at preview gate (local build renders Owner lock only).
