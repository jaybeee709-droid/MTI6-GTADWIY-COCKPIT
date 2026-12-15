# Every Earning Source Registry — Lane AF (2026-12-14)

Owner: "Add everything single one we can earn off family."

## What landed

Single-home registry `packages/knowledge-data/src/earning-sources.ts`
(web shim `src/earning-sources.ts`; Expo mobile imports the same
file). Web panel `EarningSourcesPanel` mounted in Earnings World;
mobile parity panel in EarningsScreen. No new route/section/count.

**100 entries, 16 categories** (checked 2026-12-14 via official
sites + dated secondary sources, 4 research workers fanned out):
Mining 6, Faucets 6, Gift & Rewards 5, Bandwidth/Compute 6,
Storage/DePIN/Nodes 7, Play & Earn 6, Learn & Earn 6,
Staking/Yield Discovery 7, Airdrop Discovery 6, Freelance/Gig 6,
Survey/Research 7, Cashback 8, Affiliate 7, Content 7,
Browser Rewards 5, Social-Fi 5.

States: 93 DISCOVERED (joinable by owner), 2 UNCONFIRMED
(Cudo Miner, Slice), 5 CLOSED_DO_NOT_JOIN with no join link
(FreeBitco.in, Coinbase Learning Rewards, Opera Rewards Points,
ShareASale, Friend.tech).

## Honesty law

- Every entry DISCOVERED, **0 VERIFIED**; payout evidence is never
  claimed; no amounts, APYs, or guaranteed returns stated.
- Scam shapes flagged, never catalogued: guaranteed-return cloud
  mining, pay-to-join/pay-to-withdraw schemes, seed-phrase airdrop
  claim sites (`FLAGGED_SCAM_SHAPES`).
- Bots catalogue and prepare — `prepareEarningCandidate()` gate
  requires provenance + official https homepage, refuses referral
  links and guaranteed-return shapes; **PREPARED is terminal**.
  The owner joins himself. No sign-ups, installs, wallet
  connection, or execution by bots.
- Risk flags travel with entries: US exclusions (unMineable,
  Binance/KuCoin/Bybit learn), KYC gates (Pi, Freecash),
  proxyware IP exposure (bandwidth apps), Chapter 11 (Storj),
  retired rewards (Helium PoC), volatility (play/social-fi),
  slashing/depeg (staking), scam-airdrop warnings (trackers).
- Colour law: gold value, amber caution/DISCOVERED, violet
  category, cyan official link, red closed-warning only, **no
  green anywhere** (nothing verified). 44px targets, 360px-safe.

## Verification

See lane report: `scripts/earning-sources-test.mjs`, tsc, build,
route smoke. Counts elsewhere unchanged (DEX58, modes, bots,
Angels, encyclopedia, API panel).
