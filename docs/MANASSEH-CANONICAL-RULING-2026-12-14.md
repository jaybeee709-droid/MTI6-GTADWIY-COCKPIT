# MANASSEH Canonical / DAN Legacy Alias — Owner Ruling 2026-12-14

**Canonical Principal:** MANASSEH
**Legacy Alias:** DAN
**Permission Authority:** MANASSEH
**Audit Records:** MANASSEH
**Migration Behavior:** Auto-resolve DAN → MANASSEH
**No permission split. No duplicate principals.**

The roster is the source of truth for identity. Once a principal
exists in the active Tribe roster (MANASSEH, `tribe-manasseh`,
order 6), the permission system aligns to that identity rather
than allowing parallel identities to drift. This supersedes the
Constitution v1.2 §22.1 item 19 keep-Dan reconciliation in code;
historical documents keep their original text as record.

## Implementation (Lane AI)

- Single-home alias registry:
  `packages/knowledge-data/src/principal-aliases.ts` (beside
  `TRIBE_PRINCIPALS`), re-exported via `src/principal-aliases.ts`
  and the package export `./principal-aliases`.
  `PRINCIPAL_ALIASES = { dan: 'manasseh', 'tribe-dan': 'tribe-manasseh' }`,
  `resolvePrincipalAlias()`, `isLegacyPrincipalAlias()`,
  `samePrincipalId()`.
- Resolution happens before permissions or records are written:
  permission engine (actor + parent, grant/temp/scope matching,
  audit envelope), workforce tribes (`getTribe('dan')` returns
  MANASSEH; Sentinel Division assignment unchanged under
  MANASSEH), tribe registry write sites, mission assignment /
  ownership, worker-registry spawn, runtime-core spawn parent,
  work-ledger bridge, audit-trail actor/target, temp-permission
  revocation record, verifier kind (`MANASSEH_SENTINEL`
  canonical, `DAN_SENTINEL` legacy-normalized).
- MANASSEH denial removed: `UNRECONCILED_PRINCIPAL_IDS` and the
  `manasseh-unreconciled` denial reason are gone. Angel actor
  denial (RQ5) untouched.
- Work Ledger stores canonical ids only: `LEDGER_TRIBES`
  carries `tribe-manasseh`; a raw `tribe-dan` write is refused
  naming the canonical id. Historical records keep their
  original text; resolution happens at boundaries.
- Duplicate reconciliation records collapsed to one alias
  record per layer pointing at the single registry
  (`DAN_ALIAS_RECORD`; old names kept as back-compat pointers).

Counts unchanged: DEX58 56/58+2, API panel 72+7, screens 25,
smoke 89. IndexedDB v3, CAN_EXECUTE=false untouched.
