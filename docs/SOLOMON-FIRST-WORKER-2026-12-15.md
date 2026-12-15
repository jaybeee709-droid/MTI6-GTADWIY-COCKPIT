# Solomon — First Governed Worker (Lane 13, 2026-12-15)

Owner direction: runtime gate opened 2026-12-14; first worker Solomon
under JUDAH, MANUAL, deterministic, archive-only.

- Ships **unspawned**. Spawn requires owner approval + a real first
  mission in `mti6_missions_v1` (C5); duplicate spawn refused.
- DNA: parent `tribe-judah`, permissions INFORMATIONAL + READ_ONLY,
  autonomy MANUAL, deterministic, archiveOnly, `maxWorkers: 0`
  (no child cascade), zero tool grants, budget UNKNOWN (never zero).
- Archive run is owner-triggered only. It records heartbeat evidence,
  builds a deterministic manifest (canonical JSON + FNV-1a hash) over
  recorded mission/audit record ids, and stores the bundle in
  `mti6_solomon_archive_v1`. Nothing deleted, nothing executed,
  no AI prose — fixed templates with counts/hashes only.
- Fail-closed denials (audited, DENIED distinct): not spawned,
  archived, no owner trigger, DNA drift, maxWorkers drift, tool
  grants present.
- WORKERS ACTIVE counts fresh heartbeat (≤60s) only; otherwise
  NOT_CONNECTED. Ships 0.
- Audit: `WORKER_SPAWNED` on spawn; archive run/denial recorded as
  `WORKFORCE_REGISTRY_CHANGE` with worker actor under JUDAH.
- IndexedDB stays v3; canonical worker key `mti6_workers_v1` only.
- UI: Solomon card in STAR Command workers panel (web, 44px,
  360px-safe wrapping); mobile parity card states web-store truth.
- Tests: `scripts/solomon-worker-test.mjs` 16/16.
