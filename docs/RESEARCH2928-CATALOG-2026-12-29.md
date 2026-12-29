# Research Dec 28–29 catalog — Lane D (2026-12-29)

Owner Dec 29: "Build all that stuf up." Lane D is **catalog/queues only —
no gateway file, nothing wired.** Source: research queue Run 2026-12-28 +
Run 2026-12-29. Base `b7c6b15`.

Files (disjoint, new): `src/research2928-catalog.ts`,
`scripts/research2928-catalog-test.mjs`, this doc.

## Honesty contract

- Every entry: `id, name, category, state, truth, flags, officialUrl`
  (https copied from research or literal `UNKNOWN`), `sourceUrl`,
  `nextStep, faded, inert, canExecute: false`.
- DISCOVERED ≠ VERIFIED ≠ SUPPORTED ≠ TRANSACTIONALLY_AUTHORIZED.
  Every entry carries `DISCOVERED_NOT_VERIFIED`. No state claims LIVE,
  connected, verified, or supported. UNKNOWN is never zero (no fake
  prices/balances). `CAN_EXECUTE = false`; wired count is 0.
- Nothing is hooked up, so **every entry is faded + inert**: readable,
  tap explains what would turn it on, no paper/alerts/bots/analysis.
- Counts are derived in code (`research2928CountsByCategory()`), parts
  sum to total; `research2928CatalogProblems()` validates the contract.

## Counts (derived, parts sum to total)

| Category | Count | Entries |
|---|---|---|
| OWNER_TAP_QUEUE | 2 | Geocodio, CounterAPI |
| VERIFY_FIRST | 1 | AllTick |
| RULING_PENDING_EARNING | 3 | Trees App, ProxyBase Peer, Proxies.sx Peer |
| FADED_INERT_CATALOG | 13 | fomo KALSHI, fomo POLY, BNB CAS20, Injective Frontier, Blink testnet, IVZITETF, CAPITALMKT, SBIMSCIETF, SCEX, Santander UCITS (3 funds, 1 record), CBIF, SPUR, SPDI |
| DIRECTORY_TERMS_UNVERIFIED | 5 | Agent Parts, AIHubInstead, FrameHush, GPYou, SafeCLI |
| **Total** | **24** | 2+1+3+13+5 = 24, wired 0 |

## Queues and rulings owed

- **Owner-tap only (no signup/key fetch by Muse):** Geocodio — free key,
  no card, 2,500/day, 403 at cap no charge; key gateway-held only when
  the owner taps, then dated TEST LIVE. CounterAPI — free token
  1,000/day, V1 deprecated Aug 2026; official URL UNKNOWN from research,
  confirm official site/version before any tap.
- **Verify-first:** AllTick — identity/provenance/display rights
  unverified; never LIVE untested; no tap before verification.
- **Ruling-pending earning (no walkthrough/signup):** Trees App
  ($0.10/GB, $5 min PayPal/Cash App etc.; ID/tax-at-payout possible,
  IP carries third-party traffic via Proxidize, IP+hashed email shared);
  ProxyBase (crypto-only payout = wallet blocker, no proven payout);
  Proxies.sx (legal-name agreement + Solana wallet + ID blockers, rate
  UNKNOWN). Owner ruling required for each before any walkthrough.
- **Faded/inert:** fomo KALSHI/POLY perps US-excluded, synthetic, never
  paper; BNB CAS20 permissioned/freezable; Injective Frontier approved
  NOT launched, never LIVE; Blink testnet only; India NSE ETFs
  IVZITETF/CAPITALMKT/SBIMSCIETF non-US catalog; SCEX Vietnam not
  trading; Santander UCITS approved-not-trading (ES/PT/DE, tickers/fees
  UNKNOWN); CBIF reported commenced Dec 29 NYSE Arca but no MTI6 feed —
  faded/inert here, total expenses 9.55% (never 0.75% alone); SPUR/SPDI
  approved, not yet trading.
- **Terms-unverified (keyless ≠ licensed, NOT wired):** Agent Parts,
  AIHubInstead, FrameHush, GPYou, SafeCLI — directory-reviewed Dec 28,
  commercial/redistribution terms unverified. Verify official terms
  before any wiring lane is proposed. SafeCLI additionally:
  authorized hostnames only.

## Integrator shared lines needed (not done in this lane)

- Panel mount: render `RESEARCH2928_CATALOG` faded/inert in the chosen
  panel (FunctionHooksPanel/TwentyLanesPanel or a lazy catalog panel),
  tap-to-explain using `truth` + `nextStep`; owner-tap entries show the
  owner-tap next step, never a signup/key action by Muse.
- Count pins: +24 catalog records (2/1/3/13/5 by category), wired +0,
  gateway actions +0 — census/matrix counts must not move for Lane D.
- Docs index: add this doc.
- No gateway dispatch entry: nothing here is wired.

## Verification (lane-local)

`node scripts/research2928-catalog-test.mjs` — node-only, reads the .ts
as text (no deps, no TS compile): counts sum, no LIVE claim states,
faded/inert + NOT_CONNECTED contracts, required flags/facts. No
install/tsc/build/signup/key/wallet in this lane; integrator owns
heavy verification. Depth 2/2: lead ran slices itself (substitution
recorded in lane registry).
