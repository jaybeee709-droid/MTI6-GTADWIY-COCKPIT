# Wave 13 — Preservation/backup automation PREP (2026-12-15)

> **PREP ONLY.** Nothing was uploaded, pushed, merged, sent, or
> deleted. `src/preservation-automation-prep.ts` plans and audits;
> outward steps (upload/push/merge/send/email/delete/deploy/
> publish) are **refused** by `planBackupPrep()` — each such leg
> needs Daniel's specific yes per destination.

What the prep pins:

- Manifest entry = evidence only with name + sha256 + byte size.
  Missing hash/size = UNVERIFIED (not counted as backed up);
  malformed hash = INVALID.
- Six-file set complete only at 6/6 verified; partial sets name
  missing and unverified files. Empty manifest = UNMEASURED.
- Currency is per-head: backup head ≠ current head =
  STALE_BACKUP (a fresh save is owed); unknown head either side
  = UNMEASURED, never current by default.
- Tier honesty: GitHub/Drive/OneDrive/Dropbox/Gmail legs carry
  separate states; BLOCKED/UNVERIFIED/UNMEASURED legs are never
  counted as copies. "Nothing important in only one place" is
  measured per tier (≥2 verified tiers), not asserted.

Known state carried forward (verify live): Drive Current holds
the verified six-file 0d98dde set; a fresh save at the current
head is still owed; OneDrive leg unverified, Dropbox blocked
pending email verification. Execution DISABLED.
