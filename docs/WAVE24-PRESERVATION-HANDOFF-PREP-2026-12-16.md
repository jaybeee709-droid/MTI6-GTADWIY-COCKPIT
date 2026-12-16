# Wave 24 — Preservation Handoff Prep (2026-12-16)

Base `a237276`. **PREP ONLY.** `src/preservation-handoff-prep.ts`
builds the packet Daniel would approve leg by leg; it never
uploads, pushes, merges, sends, shares, syncs, or deletes.
Outward steps are **refused** — including synonyms (`sync`,
`share`, `ship`, `transfer`, `copy to drive`, `post`,
`release`) — split out and named, because "sync the set" is an
upload wearing a prep costume.

- Destination legs GitHub / Drive / OneDrive / Dropbox /
  Gmail are separate approvals. A leg is `READY_TO_ASK` only
  when the manifest set is `COMPLETE_VERIFIED` for the named
  current head with zero defects; otherwise `BLOCKED` with the
  reason. No leg is ever DONE/APPROVED in prep — approval is
  Daniel's specific yes per leg (per-leg tap), and a blanket
  "back it all up" covers no leg.
- Manifest hygiene: duplicate names and duplicate hashes are
  defects (same bytes twice is one copy, not two).
  Secret-shaped filenames (`.env*`, `*secret*`, `*credential*`,
  `*.pem`, `*.key`, `id_rsa*`) are refused from the packet;
  their names are withheld, only a count is reported.
- Head currency (Wave 13): mismatch `STALE_BACKUP`, unknown
  head `UNMEASURED`, never current by default. Either blocks
  every leg.

Pure functions, no fs/network/upload path. Execution
DISABLED. No push/main/PR #1/production, money, secrets, or
accounts touched.
