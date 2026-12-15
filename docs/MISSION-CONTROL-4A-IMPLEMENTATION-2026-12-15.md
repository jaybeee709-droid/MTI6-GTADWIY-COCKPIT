# Mission Control 4A — Wealth Record Rule (Dec 15, 2026)

Lane `lane/mission-4a`, base development `e557854`. Local only.

## Implemented (4A)
- `MissionControlSnapshot` six fields now store Track A `WealthRecord | null`
  directly (`src/mission-control-data.ts`); `RecordedMoney` is an alias.
- Adapter deleted: `campusUnlocked(wealth)` is a direct
  `evaluateSovereignCampusTrigger` call. No asserted `truthState: 'VERIFIED'`,
  no fabricated `provenance = source`.
- UNVERIFIED wealth can exist and stays locked; UNKNOWN never unlocks;
  incomplete records (missing source/provenance/recordedAt) stay locked.
- `validateWealthRecord()` — provenance required, refused never repaired.
- `wealthLabel()` + panel `WealthCard`: truthState rendering, UNVERIFIED
  amber-labelled, never green; UNKNOWN never $0. Header wealth fields now
  read the snapshot (previously hard-coded UNKNOWN).
- UI test migrated same-change: 26 → 32 checks, +6 4A honesty checks.

## Prep only — pending owner ruling (no code change)
Per doctrine package recommendations, awaiting his word:
- **1A** status vocabulary (A canonical ten; PLANNED→READY/PLANNING owner picks,
  COMPLETE→COMPLETED; doctrine nine as display labels or retired — owner feel call).
- **2A** category canonical-20 (Wealth→Financial, Sovereign Campus→Dream Projects,
  Food & Fish→Aquaculture, Platform→Technology; B words as display labels).
- **3A** record shape (Mission 28 fields via validateMission; UNASSIGNED→STAR-held).
  Note appendix holes: priority/assignmentRole silent defaults, validateMission
  direct-COMPLETED creation path — close in same change if ruled.
- **5A** progress band wins (drop percent; counts carry the information) or 5C.
- **6A** UI test migrate in place, same commit as each stage, counts preserved/grown.
- Doctrine/mobile vocabulary status (display / canonical / retired) rides with 1A.

Nothing above is adopted until ruled. Execution DISABLED; CAN_EXECUTE=false;
IndexedDB v3 untouched.
