# Mining Store — Crypto World + Earnings World (Lane AC, 2026-12-14)

Owner Dec 14: the Earnings World mining surface is the
**Mining Store** — every mining platform/app of any kind shows
up in that store; all discovery catalogue mining entries +
future candidates land there. Crypto World mirrors as Mining
Store too.

Owner: "Put those mining apps on in crypto World and Earnings World
and I want u to work on them let's start earning."

## What landed

- `packages/knowledge-data/src/mining-apps.ts` — seam + contract
  (web shim `src/mining-apps.ts`, mobile imports the same file).
  Catalogue cards, quest ladder, earnings/gift evidence recording.
- `src/worlds/MiningAppsPanel.tsx` mounted in **both** worlds:
  EarningsWorld (`surface="earnings"`) and CryptoWorld classic
  panels (`surface="crypto"`).
- `mobile/src/components/MiningAppsPanel.tsx` mounted in mobile
  EarningsScreen + CryptoWorldScreen. No new section/tab/count.
- `scripts/mining-apps-test.mjs`.

## Catalogue contract / integrator swap

Single-home catalogue is Lane B's
`packages/knowledge-data/src/mining-gift-discovery.ts`
(16 entries, lane/mining-discovery e33f735), absent from this
base (1727643). This lane carries a labelled fallback snapshot
mirroring that contract. **Integrator:** when Lane B merges,
replace `MINING_APP_CARDS` with an import of `MINING_GIFT_ENTRIES`
mapped to `MiningAppCard` and delete the snapshot — one registry,
never two.

16 catalogued · 14 joinable by owner · 1 eligibility-flagged
(unMineable, US exclusion reported) · 1 closed warning
(FreeBitco.in DO_NOT_JOIN, no join link) · 0 verified ·
cloud-mining contracts catalogued at zero.

## Quest ladder

DISCOVER (bot, done/recorded) → REVIEW (owner) →
OWNER_JOINS_HIMSELF (owner, official link out) →
RECORD_EVIDENCE (owner-entered earnings/gifts) →
STAR_SUMMARY (recorded evidence only).

## Hard lines

- Bots never sign up, install, mine, or connect wallets.
- No guaranteed-return claims; DO_NOT_JOIN stays flagged.
- Earnings/gift records (`mti6_mining_earnings_v1`, cap 500)
  are owner-entered evidence only; absence reads UNKNOWN,
  never $0. Secret-shaped notes refused. IndexedDB stays v3.
- Green never renders for unverified apps; amber caution;
  red only the closed warning. 44px targets, 360px-safe.

Counts: DEX58 53 live-leg + 2 structured + 3 gated/no-feed + 0
no-live-leg = 58, modes 31, bots 58/58, Angels 7, encyclopedia
2,784, API panel 84 keyless + 7 keyed seams.
