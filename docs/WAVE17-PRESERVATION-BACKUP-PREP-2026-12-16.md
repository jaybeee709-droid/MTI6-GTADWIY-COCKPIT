# Wave 17 — preservation + backup prep (2026-12-16)

> **PARKED — prep/manifest plan only. Not done, and not counted
> as done.** No archive was created, nothing uploaded, pushed,
> merged, sent, or deleted by this lane.

Base/content `a237276` (Waves 10–13 integration). Live
development head named by the task: `2ec8ac9` (verify live
before relying). A backup of `a237276` content does **not**
cover `2ec8ac9` — that mismatch is `STALE_FOR_LIVE_HEAD`,
named, never smoothed over.

Module: `src/wave17-preservation-backup-prep.ts` (pure, not
app-imported). Test: `scripts/wave17-preservation-test.mjs`.
Execution DISABLED.

## Manifest plan (six-file set)

`where-we-are.md`, `next-moves.md`, `counts-and-heads.md`,
`open-gates.md`, `backup-manifest.md`, `handoff.md` — each
entry needs sha256 + byte size to count as verified; missing
or unverified entries are named (`PLAN_PARTIAL`), never rounded
up. Prep steps allowed here: plan manifest, list files, hash
files. Parked steps: create archive, upload, push, merge,
send, delete.

## Tier state (standing record, re-verify live)

- GitHub: code source of truth (development branch; main
  frozen, PR #1 on HOLD).
- Google Drive: project archive; Current held the verified
  six-file `0d98dde` set — a fresh save at newer heads is owed.
- OneDrive: no connector here; emailed upload claim UNVERIFIED.
- Dropbox: upload blocked pending email verification.
- Blocked / unverified / owed tiers never count as copies.

## Exact go-ahead still needed (parked)

1. Daniel's exact go-ahead to create the backup archive set,
   naming which head it must cover — live dev `2ec8ac9`, or
   content base `a237276` — since they differ.
2. Destination named per tier (e.g. Drive Current folder),
   with the Drive upload path confirmed
   (`/opt/hatch/bin/hatch_gws_cli drive +upload ...`; bare
   `drive` is not on PATH).
3. Push tap separately if any commit must reach development —
   backup prep authorizes no push, main, PR #1, or production
   change.

Until that go-ahead: **PARKED, not done.**
