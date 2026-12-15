# Encyclopedia Evidence 2 — Promotion Package Refined (2026-12-15)

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Status: **depth + provenance seams built, nothing promoted.
2,784 records UNVERIFIED, anchor UNKNOWN.** No promotion
without an owner ruling per record class.

## Corrections to the Dec 14 package

- Candidate rows are **64**, not 65 (doc overcounted; code is truth).
- Headline is **20/20 major-bearing + 5/8 stub families**, never
  flat 25/28. Stubs (family record only): Stablecoins, MEV/Block,
  Modular/ZK, DeSci/IP, ReFi, GameFi/SocialFi/Media, Capital
  Formation, Privacy/Identity.
- Category absent from a read is **UNKNOWN**, never 0 protocols.

## Depth findings

15 of 25 evidenced families have ≤2 categories; 6 have exactly 1.
Thinnest: Wallet & Asset Operations (1 cat/10 protocols),
Governance/DAO (2/16), Liquidity (2/99 vs 335 records),
DePIN/Compute (1/10), Arbitrage (1/43). Depth bands
(NO_EVIDENCE/THIN/DEVELOPING/BROAD/UNKNOWN_PRE_READ) derived in
`encyclopedia-evidence-depth.ts` with recorded thresholds.

## Candidates awaiting ruling (none adopted)

- **Secondary mappings (6)** — corroboration only, never counted:
  Dexs→Liquidity, CDP→Derivatives, NFT Lending→Lending,
  Restaked BTC→Staking, Staking Pool→Mining/Validators,
  DePIN→Mining/Validators.
- **Strong unmapped (12)** — Onchain Capital Allocator (84)→Vaults,
  Indexes (94)→Vaults, Interest Rate Derivatives, Exotic Options,
  OTC Marketplace, DCA Tools, ve-Incentive Automator,
  DAO Service Provider, Staking Rental, Collateral Management,
  AI Agents (42) + Decentralized AI→DePIN/Compute (gated-seat
  caveat: mapping ≠ opening the AI seat).
- **Keep unmapped:** Interface, Services, Chain, CeDeFi,
  Telegram Bot, Volume Boosting, Ponzi, Meme, Physical TCG.
- **Second sources for NO_EVIDENCE (UNPROBED):** ETHBEAT/ZK
  catalog + growthepie DA (Modular/ZK); Snapshot curated seed +
  first-party IP registries (DeSci); Regen ecocredit + Climate
  Action Data Trust (ReFi). Registry counts never merge into
  DefiLlama protocol counts. Probe before any wiring claim.
- No keyless DefiLlama categories endpoint exists (Pro-only);
  deriving from `/protocols` remains the only keyless route.

## Provenance seam

Records carry no provenance fields; import provenance is
per-level; frozen per-record fields (ownerApprovalStatus
APPROVED 88 / PENDING 2,696, source, batch) are dropped by the
generator. `encyclopedia-provenance.ts` adds pure seams:
observations retain NO_MATCH, empty/unreachable reads claim no
state, per-candidate matchedBy, anchor CANDIDATE only (no
MATCHED variant), RulingRef recorded never applied,
truthState literal UNVERIFIED. Generator sidecar + approval
split assertion is the next build step, owner-ruled.

## Ruling options (unchanged, now with corrected numbers)

1. Adopt mapping candidates only (64 rows; records UNVERIFIED).
2. Class-evidence truth state for evidenced families/majors.
3. Per-record identity anchors (only path to VERIFIED; frozen
   2,784 untouched).
Plus new sub-decisions: secondary rows, 12 unmapped candidates,
second-source probes, provenance sidecar generation.

Counts unchanged: DEX58 56/58+2, panel 72+7, screens 25,
encyclopedia 2,784 UNVERIFIED.
