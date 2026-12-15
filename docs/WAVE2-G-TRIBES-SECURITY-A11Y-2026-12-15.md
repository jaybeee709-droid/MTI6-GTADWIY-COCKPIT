# Wave2 lane G — G2 Tribes/Divisions, H1 security shadow, H2 a11y/perf (2026-12-15)

Base `036c1a6`, branch `wave2/g`, local commits only. Enforcement
OFF, shadow only; no push/main/production/secrets. Checker:
`node scripts/wave2-g-reconciliation-test.mjs` — 14/14, 3 PARKED.

## G2 — Tribes/Divisions registry reconciliation (evidence; Manasseh flag ONLY)

- Two division registries exist: `src/workforce/tribes.ts` TRIBES
  (20 divisions, ids) and `src/work-ledger.ts` LEDGER_DIVISIONS
  (19 display names). Checker proves they reconcile exactly for
  all 12 Tribes **except** Zebulun Liquidity: TRIBES carries both
  DEX + Liquidity with `reconciliationPending`; ledger carries DEX
  plus `LIQUIDITY_DIVISION_LEGACY_NAME`. That is the only drift.
  PARKED G2-LIQUIDITY-DEX (Constitution §22.2 item 12 ruling).
- Identity single home `principal-registry.ts`: CANONICAL_TRIBE
  (Revelation-7) and CONSTITUTION_TRIBE_ORDER (§4.3) are the same
  12 identities; TRIBES follows constitution order (pinned).
- Manasseh/Sentinel consistent in both registries; DAN has no seat
  in either (alias ids only, as-is).
- **PARKED G2-MANASSEH-FLAG**: code seats MANASSEH / DAN alias
  (commit e557854 + `docs/MANASSEH-CANONICAL-RULING-2026-12-14.md`
  claiming an owner ruling) vs Constitution v1.2 §22.1 item 19
  keep-Dan / Manasseh reserved. Daniel's confirmation is not on the
  parent record. **No canonical change made in this lane** — flag
  only, per queue. Ruling needed in Daniel's own words either way.

## H1 — F2/F4 shadow depth; F2-OPEN-1 closure slice

- Closure slice applied (safe: zero external callers): the 10
  per-domain Knowledge Layer adapters (`encyclopediaChildren`,
  `encyclopediaSearchTitle`, `encyclopediaCounts`,
  `lendingStablecoins`, `lendingProtocols`, `lendingBorrowMorpho`,
  `lendingBorrowKamino`, `searchRecall`, `searchWeb`,
  `searchProjectKnowledge`) are now module-private in
  `src/knowledge-layer.ts`. No code outside the module can import
  an adapter and skip the 7-step gate; `knowledgeRead` /
  `knowledgeReadSync` remain the only governed entry. Angel reads
  stay exported but table-gated (separate ruled surface).
  Boundary/audit wording updated to say exactly this.
- **PARKED H1-F2-OPEN-1-REMAINDER**: direct source imports remain
  (`encyclopedia-data` in 12 src files; `bot-recall`,
  `project-knowledge`, `world-engine-bridge` in a few). Those are
  owner-cockpit surfaces, not workforce adapters; closing needs
  Daniel's ruling on which surfaces count as workforce vs owner.
  F2-OPEN-1 is **not** declared closed.
- Shadow pins (checker): F2 permission engine SHADOW/OBSERVE only;
  F4 `evaluateLedgerWrite` shadow evaluation with proceed-while-OFF
  rule; F1 `CONTROL_PLANE_AUTH_ENFORCED = false` untouched. No
  enforcement point wired, nothing blocks.

## H2 — a11y fixes + perf bundle slice

- White text on solid violet `#8B5CFF` was 4.14:1 (lane-09 audit,
  known-not-gated). 41 class strings in 23 files now use near-black
  `text-[#050505]` on solid violet = 5.07:1 (AA normal text).
  Translucent violet (`bg-[#8B5CFF]/NN`) untouched — white on dark
  stays correct there. New a11y-audit check gates regression
  (18/18).
- Tiny text: `text-[9px]` → `text-[10px]` in app-search-field (8),
  LifecyclePanel (6), MoneyBoxMenu (4); ratchet baseline
  370 → 352 in the same commit.
- Perf: `NetlifyPanel` (renders only for `?panel=netlify`) moved
  from entry-static to a React.lazy `world-*` chunk with an honest
  LOADING fallback. `@netlify/blobs` checked — used by
  `netlify/functions/mti6-bot-runtime-store.mjs`, kept.
- Measured: entry 2,094.16 → 2,082.89 kB (−11.27 kB), precache
  2,428.24 → 2,417.19 KiB; new `world-NetlifyPanel` chunk 5.04 kB
  (runtime-cached, out of precache). bundle-budget WITHIN all
  ceilings. tsc clean; route-smoke + targeted suites green.

## Parked for Daniel

Manasseh confirmation (own words); Liquidity-vs-DEX division
ruling; F2-OPEN-1 remainder surface ruling; enforcement/Runtime
unchanged OFF/HOLD.
