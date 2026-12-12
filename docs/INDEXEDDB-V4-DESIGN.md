# IndexedDB v4 additive design — PREPARED, NOT APPROVED, NOT LIVE

Status at development 98139e8c + v3-defect package: `DB_VERSION` remains **3**.
No v4 database is created, requested, or migrated by this package. A separate
exact owner approval is required before any version bump or live migration.

## Why v4 is deferred

The connection-closing defect was fixed without schema change. Current
Workbench, research, knowledge, and registry records are bounded and fit
localStorage. IndexedDB cannot downgrade, so a premature bump creates a
one-way compatibility risk without a present capability need.

## Reader tolerance shipped first

- React probe opens the database without a version, so it can read v3 or a
  future additive v4 without requesting an upgrade.
- Supported reader versions: 3 and 4. A future version is reported honestly
  as read-only/future; the writer remains v3.
- Blocked connections surface `BLOCKED` with close-other-tabs guidance and a
  10-second still-blocked state.
- Vanilla writer clears a rejected open from its cache, retries a closing
  connection once, reports connection state, restores all IndexedDB stores in
  one transaction, and includes eligible `mti6_*` localStorage records in
  encrypted backups. Session/authority keys are excluded from backup/restore.

## Proposed additive v4 schema (future approval only)

Keep all nine v3 stores and their data untouched. Add only:

| Store | Key | Indexes | Purpose |
|---|---|---|---|
| `meta` | `key` | — | migration markers, schema provenance |
| `botWork` | `id` | `state`, `principal`, `updatedAt` | tasks, missions, Workbench overlay |
| `botResearch` | `id` | `status`, `createdAt` | governed research requests/sources |
| `botKnowledge` | `id` | `kind`, `status`, `recordedAt` | memory, lessons, project knowledge |

Add a `recordKind` index to existing `cryptoWorld`; do not rewrite its records.
`rawArchive` is **not** included unless Daniel separately reverses the
2026-11-24 ruling that it stays out of CockpitDB.

## Migration plan if separately approved

1. Ship/verify version-tolerant readers first.
2. Create encrypted IndexedDB + eligible localStorage backup; record hashes.
3. Copy, never move, localStorage candidates into new stores idempotently.
4. Verify counts and hashes per store; write marker to `meta` only after pass.
5. Dual-read with localStorage fallback for one release.
6. Retire localStorage keys only under a separate ruling after verification.
7. Blocked upgrade: show close-other-tabs UI; never force-close owner work.

## Rollback truth

IndexedDB has no downgrade. Rollback after a live v4 open is either keep
v4-capable code with new stores disabled, or export/delete/restore a v3 backup
(destructive for post-migration writes). This is why backup, tolerant readers,
and exact approval are mandatory gates.

## Exact approval required

> Approve IndexedDB v4 additive migration as designed: new
> meta/botWork/botResearch/botKnowledge stores, cryptoWorld recordKind index,
> no existing store deleted or rewritten, localStorage copied not moved until
> verified, pre-migration encrypted backup required.

Until Daniel gives that exact approval, `DB_VERSION = 3` stays law.
