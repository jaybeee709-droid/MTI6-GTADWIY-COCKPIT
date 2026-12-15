# Encyclopedia Promotion Decision Package — 2026-12-14 (Lane D)

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Status: **evidence layer built, nothing promoted, screen stays structured
(53/58 live + 5 structured).** This package prepares the owner's
per-record-class promotion ruling; it does not make it.

## What was measured (live read, 2026-12-14)

Source: DefiLlama Protocols index `https://api.llama.fi/protocols`
(registry `defillama-protocols`, probed 2026-12-14T21:57Z: HTTP 200,
CORS `*`, 9,249 rows, 9,888,849 bytes, no rate-limit headers — limits
UNKNOWN). Lane D re-read the index the same day: 200, 9,888,849 bytes,
9,249 rows, ~4.7 s.

### Per-record exact matching: 0 / 0 / 2,784

Exact normalized name/slug matching of all 2,784 encyclopedia records
against the 9,249 protocol rows yields **0 MATCH_CANDIDATE,
0 AMBIGUOUS, 2,784 NO_MATCH** at every level (28 families / 60 majors /
334 types / 404 strategies / 1,014 actions / 944 sub-actions).

This is the honest, expected result: the taxonomy is protocol-neutral
by standing law, so record titles are activity names ("Lending &
Borrowing"), not protocol names ("Aave"). A protocol listing therefore
cannot verify individual taxonomy records by title, and fuzzy matching
was deliberately not used to manufacture candidates. NO_MATCH is not
evidence any record is wrong.

### Class-level category evidence: 25 of 28 families

DefiLlama categories are existence evidence that an activity class is
real and populated. `CATEGORY_MAPPING_CANDIDATES` records 65 candidate
rows (category → family, each with rationale). Measured against the
live read, **25 of 28 families** carry at least one mapped category:

| Family | Records | Mapped protocols (live read) |
|---|---:|---:|
| Wallet & Asset Operations | 69 | 10 |
| Trading & Markets | 275 | 131 |
| Swaps & Routing | 102 | 2,438 |
| Arbitrage | 113 | 43 |
| Liquidity | 335 | 99 |
| Farming & Yield | 218 | 999 |
| Staking & Restaking | 284 | 429 |
| Lending & Borrowing | 614 | 939 |
| Vaults & Structured Strategies | 163 | 358 |
| Cross-Chain | 85 | 373 |
| Mining / Nodes / Validators | 93 | 49 |
| Derivatives / Synthetics | 137 | 640 |
| Stablecoins | 1 | 301 |
| Governance / DAO | 56 | 16 |
| Insurance / Risk Markets | 32 | 33 |
| Payments / Settlement | 10 | 80 |
| RWA / Structured Credit | 66 | 197 |
| NFT-Fi | 28 | 117 |
| BTCFi | 34 | 23 |
| MEV / Block Infrastructure | 1 | 13 |
| DePIN / Compute | 30 | 10 |
| Prediction / Oracles | 32 | 159 |
| GameFi / SocialFi / Media | 1 | 232 |
| Capital Formation | 1 | 400 |
| Privacy / Identity Infrastructure | 1 | 62 |

**NO_EVIDENCE (3):** Modular / ZK Infrastructure, DeSci / IP / Rights,
ReFi / Environmental Markets — no DefiLlama category maps there.
Absence is shown, never filled.

**UNMAPPED categories** (no clear family home, never force-fit) include
Interface (412), Services (130), Indexes (94), Chain (85), Onchain
Capital Allocator (84), AI Agents (42), and 34 smaller ones. Notable:
Gaming (97), SoFi (86), and Identity & Reputation (4) were observed in
the index; observing a category does **not** open the gated
identity/gamefi/socialfi seats — those still need the owner's seat
ruling plus a canonical Major Activity first.

## What a ruling would flip

Options for the owner, per record class (family / major / type /
strategy / action / sub-action), in increasing strength:

1. **Adopt mapping candidates only** — the 65 category→family rows
   become an approved mapping; records stay UNVERIFIED; the panel shows
   approved class evidence. Flips: mapping state only. Counts unchanged.
2. **Class-evidence truth state** — families/majors with adopted mapped
   categories gain a distinct state (e.g. CLASS_EVIDENCE_RECORDED),
   explicitly weaker than VERIFIED. Flips: family/major display state
   for 25 families; drill records unchanged. Screen could then be
   re-scored for live/structured by a separate ruling.
3. **Per-record identity anchors** — protocol-entity records (a new
   record class, not the protocol-neutral taxonomy) matched one by one
   against index rows via `evidenceForRecord`, each promotion recorded
   with source, matched anchor, and verifiedAt. This is the only path
   that ever produces VERIFIED, and it does not touch the frozen
   2,784.

Not on the table: bulk promotion from import status, fuzzy title
matching, or treating category population as per-record verification.

## Built in this lane

- `packages/knowledge-data/src/encyclopedia-evidence.ts` — pure
  evidence seams: `trimProtocolIndex`, `evidenceForRecord`
  (MATCH_CANDIDATE / AMBIGUOUS / NO_MATCH with provenance),
  `evidenceCoverage` (totals, by level, by family, by major, candidate
  queues), `categoryCoverage`, `evidenceHonestyViolations`. Canonical
  generated data read-only; nothing promoted; anchor stays UNKNOWN.
- `src/encyclopedia-evidence.ts` — web re-export (single-home pattern).
- `src/screens/EncyclopediaEvidencePanel.tsx` — classy panel section on
  the encyclopedia structured screen: recorded mapping with counts
  UNKNOWN, explicit-tap index read (cached 600 s, 429 hard stop),
  per-family pop-up detail, colour law (gold measured counts, amber
  UNVERIFIED/NO_EVIDENCE, green never, red never), 360px-safe.
- `scripts/encyclopedia-evidence-test.mjs` — 21 checks.

Counts unchanged: 53/58 live + 5 structured, modes 31, bots 58/58,
encyclopedia 2,784 UNVERIFIED.
