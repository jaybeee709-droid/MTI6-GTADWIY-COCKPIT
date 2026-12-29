# 01 — Persistent memory: provenance + owner-private separation

Staged code: `src/bot-brain-memory.ts`. Extends `bot-memory.ts` /
`cloud-memory.ts` / `bot-knowledge.ts`; replaces none of them.

## Compartments (visibility scopes)

| Scope | Read | Write | Notes |
|---|---|---|---|
| `OWNER_PRIVATE` | owner only | owner only | Bots (STAR included) get no read, search hit, count, or existence signal. Census/retrieval filter it out before counting. |
| `PRINCIPAL` | owner, STAR, that principal | owner, STAR, that principal (own only) | Per-bot working memory; other principals and workers closed out. |
| `SHARED_BOT` | owner, STAR, 12 principals | same | Team knowledge. Angels excluded (separate registry, proposal-only). |
| `PUBLIC_EVIDENCE` | any actor incl. workers | owner/STAR/principal | Cited public data only. |

Workers/micro-workers: read `PUBLIC_EVIDENCE` only by default, write
nothing. They are record actors with ACL ceilings — in-app runtime
stays NOT_CONNECTED / active 0; this design does not animate them.

## Source-kind law (no raw inbox / phone)

Allowed: `OWNER_AUTHORED`, `OWNER_DECISION`, `BOT_WORK_RECORD`,
`PUBLIC_EVIDENCE`, `SYSTEM_RECORD`, `CORRECTION`.
Refused at write: raw email/inbox content, SMS/phone threads,
messenger transcripts, call recordings, contacts dumps — enforced by
source-kind enum + private-source pattern check. If Daniel wants
something from a private source remembered, he authors/approves a
summary; it enters as `OWNER_AUTHORED`, the raw source never enters.
Secret-shaped keys/values refused (labels only, value never echoed) —
same patterns as `bot-memory.ts` W8-7.

## Provenance + truth (unchanged MTI6 law)

- Every record: `provenance {source, recordedBy, recordedAt}` +
  `refs[]` citations (record/tick ids, URLs). No provenance = refused.
- Truth: `UNVERIFIED` default; `VERIFIED` refused at write (no
  verification process exists); `REJECTED` blocks laundering back in;
  `SUPERSEDED` only via owner correction (both-way links, original
  preserved); `STALE` derived from `reviewAfter`, never stored.
- Identity anchors in memory follow the standing anchor rule:
  uncertain identity = omit/mark unknown → verify → add with
  provenance; identity confirmation never promotes truthState.
- Correction and forget are **owner acts**. Forget = tombstone
  (content removed, existence + reason retained, owner-readable only).

## Retention

Per-kind review horizons (days): CANDIDATE_DISCOVERY 14 ·
RESEARCH_EVIDENCE 30 · WORKER_HANDOFF 30 · ASSIGNMENT_OUTCOME 90 ·
ENTITY_KNOWLEDGE 180 · DECISION/CORRECTION/LESSON/OWNER_PREFERENCE
none. Past horizon → reads STALE, retrieval demotes, never
auto-deleted, never silently refreshed. Producers must set
`reviewAfter` explicitly to override.

## Persistence adapters (one record shape, three homes)

1. **Local (today's pattern):** localStorage `mti6_bot_memory_v2`.
   v1 key preserved read-only until migration review.
2. **Encrypted cloud:** add v2 key to `SYNC_KEYS` in
   `cloud-memory.ts` only on owner tap; device-encrypted,
   ciphertext-only Blobs, `memory.*` owner-tier — unchanged law.
   `OWNER_PRIVATE` rides only inside this encrypted compartment.
3. **Server Blobs (later, owner ruling):** beside `mti6-bot-runtime`
   store for SHARED_BOT / PRINCIPAL / PUBLIC_EVIDENCE so server ticks
   (25 enabled) can record outcomes where they happen.
   `OWNER_PRIVATE` **never** goes server-side in plaintext form.

IndexedDB stays v3 — no migration proposed. No automatic capture:
records enter only through governed write functions; tick producers
are wired per-kind with owner review, not blanket "remember
everything".

## Migration (v1 → v2)

Existing `BotMemoryRecord`s gain `scope/sourceKind/ownerPrincipalId`.
Defaulting is **not silent**: Daniel reviews the v1 set (census first:
accepted/refused counts), then records land as `SHARED_BOT` +
`BOT_WORK_RECORD` unless he marks specific ones owner-private.
Refused/malformed v1 rows stay stored, counted, unsurfaced (W8-7 law).
