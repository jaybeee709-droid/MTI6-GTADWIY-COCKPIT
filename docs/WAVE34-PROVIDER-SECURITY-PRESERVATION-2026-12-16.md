# Wave34 — provider chain / security / preservation prep (2026-12-16)

Base `5373c23` (Waves14-27 integration; live development `5544733`
named in the task, not touched). Flags/census only: no push, no
main/production, no money, no secrets, no accounts. Observation
`NOT_CONNECTED` where a live seam would sit; execution `DISABLED`.

## Provider chain census — `src/wave34-provider-chain-census.ts`

Batch census over Wave24 transition audits. The chain
`KEY_STORED -> BACKEND_CONFIGURED -> CONNECTION_TESTED ->
PROVIDER_AVAILABLE -> STAR_ROUTING_AUTHORIZED` is unchanged:
**KEY_STORED is never CONNECTED** (`keyStoredCountsAsConnected:
false`, stored-only ids named separately), STAR routing still
needs the owner ruling record, stale/stage-skipping evidence
never rounds up, duplicate provider ids are named, and
**DeepSeek is REVOKED/excluded** — refused before counting,
never in connected/STAR lists. Empty input reads
`NO_INPUT_SUPPLIED`, never "all connected".

## Security census — `src/wave34-security-f2-open1-census.ts`

**F2-OPEN-1 stays OPEN** while the measured workforce-remainder
importer set is non-empty; the census names the remainder paths
and symbol counts and partitions all direct importers by
classification. F2 is SHADOW/OBSERVE with enforcement **OFF**
(WOULD_ALLOW/WOULD_DENY are observations, not blocks), F3 is
UNMEASURED unless a verify run measured it, F4 gate/dual-write
stay OFF. Unpinned workforce-pattern candidate importers are
defects. Closing F2-OPEN-1 requires an owner ruling per
importer; a census never closes it.

## Preservation prep census — `src/wave34-preservation-prep-census.ts`

Prep only over Wave24 handoff packets: legs are
`READY_TO_ASK`/`BLOCKED` only, never DONE/APPROVED; approval is
Daniel's per-leg tap. Outward verbs and synonyms
(upload/push/sync/share/ship/…) are refused and counted,
secret-shaped manifest entries are counted with names withheld,
stale heads are `STALE_BACKUP`, unknown heads `UNMEASURED`.
Nothing is uploaded, pushed, sent, or deleted by this wave.

Tests: `scripts/wave34-provider-chain-census-test.mjs`,
`scripts/wave34-security-f2-open1-census-test.mjs`,
`scripts/wave34-preservation-prep-census-test.mjs`.
