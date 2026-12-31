# Research Dec 30 catalog — Lane C (2026-12-30)

Lane C is **catalog only — no gateway file, nothing wired.** Source:
research queue Run 2026-12-30 (Dec 29–30 window). Base `a74b030`,
branch `laneC`. Nothing signed up, traded, minted, connected, or
key-fetched.

Files (disjoint, new): `src/research30-catalog.ts`,
`scripts/research30-catalog-test.mjs`, this doc. No shared edits.

## Honesty contract

- Every entry: `id, name, category, state, truth, flags, officialUrl`
  (https copied from research or literal `UNKNOWN`), `sourceUrl`
  (copied from the Dec 30 research queue), `nextStep, faded, inert,
  canExecute: false`.
- DISCOVERED ≠ VERIFIED ≠ SUPPORTED ≠ TRANSACTIONALLY_AUTHORIZED.
  Every entry carries `DISCOVERED_NOT_VERIFIED` and state
  `FADED_INERT_CATALOG_ONLY`. No state claims LIVE, connected,
  verified, or supported. UNKNOWN is never zero (no fake prices,
  balances, fees, or payouts). `CAN_EXECUTE = false`; wired count 0.
- Nothing is hooked up, so **every entry is faded + inert**: readable,
  tap explains what would turn it on, no paper/alerts/bots/analysis,
  no signup/trade/wallet/mint.
- Counts are derived in code (`research30CountsByCategory()`), parts
  sum to total; `research30CatalogProblems()` validates the contract.

## Counts (derived, parts sum to total)

| Category | Count | Entries |
|---|---|---|
| ETF_CATALOG | 6 | STRH11, DXARID, NTEN, TBFB, UTPS, CGCA filing |
| EXCHANGE_VENUE_CATALOG | 4 | Gate Japan, Bybit Stocks +1,425, Binance bStocks (14), SCEX BTC-start update |
| PERP_DERIVATIVE_CATALOG | 5 | trade[XYZ] +6, KuCoin stock-index perps, Crypto.com URNMUSD-PERP, OKX NGUSD X-Perp, CME China sulfur/ammonium futures |
| DEVNET_NFT_CATALOG | 2 | Pharos PQ devnet, BAYC Bad Friends cards |
| DIRECTORY_CATALOG_LOW | 1 | Korea Public Events |
| **Total** | **18** | 6+4+5+2+1 = 18, wired 0 |

## Entries in plain truth

- **ETFs (no MTI6 feed, faded/inert):** STRH11 (B3, Dec 29) 85% in one
  Strategy STRC preferred share — income not from bitcoin,
  distributions not guaranteed, full TER UNKNOWN. DXARID TER 1.04%,
  synthetic, 7% target ≠ return. NTEN 0.99%, ≤15% illiquid/private.
  TBFB total 0.47%. UTPS 0.12% TIPS UCITS. Launch dates UNKNOWN for
  DXARID/NTEN/TBFB/UTPS. CGCA CA muni: filing effective Dec 29,
  conversion ~Mar 19 2027 subject to approval, NOT trading, expenses
  UNKNOWN.
- **Exchange/venue:** Gate Japan — reported Dec 30 single-source, FSA
  review cleared (Kanto No. 00018), launch pending, Japan-only,
  approval ≠ operating, official URL UNKNOWN, impersonator/recovery
  AVOID. Bybit Stocks +1,425 — custody UNKNOWN, US eligibility
  UNKNOWN, never imply ownership. Binance bStocks — 14 tokenized
  ETFs, transfers paused Dec 30–31, distributions conditional
  UNKNOWN. SCEX — BTC start planned Jan 5 2027, still NOT trading,
  Vietnam-only (dated update to the existing research2928 record).
- **Perps/derivatives (never paper):** trade[XYZ] +6 private perps
  Dec 29 (13 total), synthetic/no equity, operator oracle, US/CA/UK
  barred. KuCoin stock-index perps (ABBV/EIDO/SMR/OXY/CEG, 20x),
  Crypto.com URNMUSD-PERP, OKX NGUSD gas X-Perp (Dec 30 08:30 UTC,
  20x, expiry Jan 2 2032) — all jurisdiction UNKNOWN, US unverified,
  never assume US access. CME China sulfur/ammonium sulphate
  futures — expected Jan 11 2027 pending review, licensed
  benchmarks, venue only, NOT trading.
- **Devnet/NFT:** Pharos post-quantum devnet Dec 30 — devnet only,
  press-release sourced, never LIVE, no wallet. BAYC/Yuga "Bad
  Friends" cards Dec 30 — bonding-curve speculative, impersonator
  mints expected, no mint/connect.
- **Directory low:** Korea Public Events — directory catalog, low
  priority, official URL/terms UNKNOWN, NOT wired.

## Integrator shared lines needed (not done in this lane)

- **SPUR/SPDI update in `src/research2928-catalog.ts`** (`spur-etf` /
  `spdi-etf`, lines ~293/306, currently APPROVED_NOT_TRADING): now
  trading, inception Dec 28 2026 NYSE Arca — replace
  APPROVED_NOT_TRADING with trading-elsewhere-but-no-MTI6-feed
  faded/inert; **SPDI total expenses 0.62%, SPUR 0.49%** (total,
  never management-only); SPUR holdings vs screening language flag,
  **screening basis UNKNOWN — do not label verified
  Sharia-compliant**. Source:
  https://www.ebc.com/forex/sp-funds-spdi-spur-etf-launch
  (Also carried in code as `RESEARCH30_INTEGRATION_NEEDS`.)
- **SCEX merge:** fold `scex-btc-start-2027` (BTC planned Jan 5 2027,
  still NOT trading) into the existing `scex-vietnam` record in
  research2928 instead of showing both as separate venues.
- Panel mount: render `RESEARCH30_CATALOG` faded/inert in the chosen
  catalog panel, tap-to-explain using `truth` + `nextStep`; no
  signup/trade/wallet/mint action on any entry.
- Count pins: +18 catalog records (6/4/5/2/1 by category), wired +0,
  gateway actions +0 — census/matrix counts must not move for Lane C.
- Docs index: add this doc.
- No gateway dispatch entry: nothing here is wired.

## Verification (lane-local)

`node scripts/research30-catalog-test.mjs` — node-only, reads the .ts
as text (no deps, no TS compile): counts sum, no LIVE claim states,
faded/inert contract, required flags/facts, SPUR/SPDI integration
update present, no duplicate SPUR/SPDI entries. No
install/tsc/build/signup/trade/wallet in this lane; integrator owns
heavy verification. Depth 2/2: lead ran slices itself.
