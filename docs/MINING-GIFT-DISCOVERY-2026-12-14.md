# Mining + Gift Discovery Catalogue — 2026-12-14

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Owner-readable catalogue for Lane B (mining + gift discovery).

**Source of truth for this document:** `packages/knowledge-data/src/mining-gift-discovery.ts`
(16 entries, last checked 2026-12-14). Nothing in this document goes beyond that registry file.

> **Catalogue only.** Nothing here is downloaded, installed, joined, signed up for, or connected.
> No wallet, no mining execution, no hashrate or earnings claimed. Entries link **out** to official
> sources; Daniel installs/joins himself, outside MTI6, only if he chooses.
>
> **Every entry is DISCOVERED, never VERIFIED.** Payout evidence is what the official source and
> dated public reporting state, not a payout MTI6 observed. MTI6 has observed no payout from any
> entry below.
>
> **State of every entry:** `PREPARED_FOR_OWNER_REVIEW` · join state
> `NOT_JOINED_OWNER_INSTALLS_HIMSELF`.

**Summary line from the registry:** 16 catalogued · all DISCOVERED, none VERIFIED · none joined ·
Daniel installs/joins himself. Of the 16, 15 are not closed and 1 is a closed do-not-join warning.
Cloud-mining contracts catalogued: **0** (deliberate — see the cloud-mining stance below).

---

## Honest type table

Honest type labels separate real proof-of-work mining on your own hardware from compute rental,
bandwidth sharing, social-mining claims, browser rewards, game simulators, faucets and
gift/rewards apps. A label that says "not mining" means exactly that.

| Type | Honest label | Count |
| --- | --- | ---: |
| `REAL_MINING` | Real mining — your hardware does proof-of-work | 3 |
| `COMPUTE_RENTAL` | Compute rental — idle PC rented out, not mining | 1 |
| `BANDWIDTH_SHARE` | Bandwidth share — not mining | 1 |
| `SOCIAL_MINING_CLAIM` | Social-mining claim — no proof-of-work on the phone | 1 |
| `BROWSER_REWARDS` | Browser rewards — ad share, not mining | 1 |
| `GAME_MINING_SIM` | Mining simulator game — pays real crypto, no hardware mining | 1 |
| `FAUCET` | Faucet / micro-rewards — tiny task payouts | 2 |
| `GIFT_REWARDS` | Gift & rewards app — points for gift cards / cash | 5 |
| `CLOUD_MINING_CLAIM` | Cloud-mining claim — none catalogued, scam-prone class | 0 |
| `CLOSED_DO_NOT_JOIN` | CLOSED — do not join, do not deposit | 1 |
| **Total** | | **16** |

---

## ⚠ Closed warning first: FreeBitco.in — CLOSED, do not join

FreeBitco.in, the biggest Bitcoin faucet (2013–2025), announced shutdown in December 2025 and
froze withdrawals; it was still erroring with unpaid balances reported December 2026. No payout
restoration was verified through late Oct 2026 reporting. Depositing now would be sending money
into a shut-down service. Anyone asking you to send BTC to release a frozen balance is running a
scam, and a loading homepage is not a working faucet.

This record exists so nobody wastes time or deposits. It carries **no official join link on
purpose** — sending Daniel to join would be wrong. Full entry at the end of the catalogue.

## Cloud-mining zero stance

**Cloud-mining contracts catalogued: 0 — on purpose.**

Guaranteed or fixed-return cloud mining is the documented scam shape: FTC — only scammers
guarantee profits; SEC/CFTC warn of mining schemes promising 20–50% guaranteed returns. Real
mining income moves with price, difficulty and electricity; nobody can honestly guarantee it.
A candidate enters only via the bot pipeline below with verifiable hardware/operator evidence,
and still stops at PREPARED for Daniel.

The class is named in the registry so the bot pipeline can flag it, never promote it.

---

## The catalogue (16 entries)

Grouped by honest type, in registry order. "Collects" is what the registry lists it can pay in
(currencies) and redeem through (gifts); "none listed" means the registry records none, not a
claim about the service. Payout notes and risk flags are the registry's own wording.

### Real mining — your hardware does proof-of-work (3)

#### 1. NiceHash — `REAL_MINING`

- **What it actually is:** Hashrate marketplace: your PC GPU/CPU does real proof-of-work and buyers pay for the hashing power; paid in BTC.
- **Collects:** Currencies: BTC. Gifts: none listed.
- **Platforms:** Windows PC (QuickMiner / NiceHash Miner); Android/iOS app manages rigs, does not mine.
- **Official link:** https://www.nicehash.com/
- **Evidence source:** https://www.bitcoin.com/wealth-management/reviews/nicehash/
- **Payout note:** Seller fee 2% reported Nov 30, 2026; payouts in BTC/USDT every 4 hours or daily past threshold. MTI6 has observed no payout.
- **Cost note:** Electricity + GPU wear are the real cost; profit depends on power price vs hashprice — UNKNOWN until measured on your hardware.
- **Risk flags:**
  - Download only from nicehash.com — fake miner downloads are a known malware route.
  - Antivirus flags miners; whitelisting is a security decision, not a formality.
  - 2017 hack history; withdraw to your own wallet, do not store earnings there.

#### 2. Kryptex — `REAL_MINING`

- **What it actually is:** One-click Windows miner that auto-switches to the best-paying coin; also an official Android miner APK with tiny phone earnings.
- **Collects:** Currencies: BTC, USDT, ETH, USDC, LTC, BNB, TRX. Gifts: Amazon gift cards reported.
- **Platforms:** Windows 10/11 PC; Android (official APK, Android 9+, 6 GB RAM).
- **Official link:** https://www.kryptex.com/
- **Evidence source:** https://www.kryptex.com/en/android-miner
- **Payout note:** BTC withdrawals from 0.00025 BTC reported; Kryptex itself states phone mining earns about $0.50–$1.00/month. MTI6 has observed no payout.
- **Cost note:** Electricity + hardware wear; phone mining heats and wears the battery for cents.
- **Risk flags:**
  - Android APK installs from outside the Play Store — only from kryptex.com, never a mirror.
  - Pool fees 1% altcoin / 3% BTC SHA-256 reported Dec 2026.

#### 3. unMineable — `REAL_MINING`

- **What it actually is:** Mining pool with built-in conversion: mine a proof-of-work coin on your hardware, get paid in a coin you pick — including coins that cannot be mined.
- **Collects:** Currencies: BTC, ETH, USDT, DOGE, XRP, ADA, SHIB, 90+ payout assets reported. Gifts: none listed.
- **Platforms:** Windows app; Linux via mining clients; ASIC/GPU/CPU stratum.
- **Official link:** https://unmineable.com/coins/BTC
- **Evidence source:** https://www.bestcloudmining.net/providers/unmineable/
- **Payout note:** Daily automatic payouts past per-coin thresholds (0.00075 BTC reported); 1% fee incl. conversion. MTI6 has observed no payout.
- **Cost note:** Electricity + hardware wear; conversion spread is inside the fee.
- **Risk flags:**
  - AMBER: operator is anonymous (no legal entity named) — counterparty risk is real.
  - Terms reported to exclude US persons and reserve identity checks before payout — read terms before mining a satoshi.
  - Fake third-party unMineable apps documented — official site only.

### Compute rental — idle PC rented out, not mining (1)

#### 4. Salad — `COMPUTE_RENTAL`

- **What it actually is:** Rents your idle gaming PC to AI/compute customers; earns Salad Balance. It is not crypto mining anymore, and says so.
- **Collects:** Currencies: RENDER and other crypto rewards in Storefront. Gifts: PayPal; Amazon and other gift cards; prepaid Visa/Mastercard; games; subscriptions.
- **Platforms:** Windows 10/11 PC with dedicated GPU.
- **Official link:** https://salad.com/download/
- **Evidence source:** https://salad.com/download/
- **Payout note:** Balance redeems in the Storefront; rates vary by GPU and demand, hours/days without a job are normal. MTI6 has observed no payout.
- **Cost note:** Electricity + GPU wear + bandwidth (heavy months reported up to ~1 TB).
- **Risk flags:**
  - Needs a real gaming GPU; low-end/integrated graphics earn little or nothing.
  - Customer workloads run in an isolated VM, contents not disclosed — trust decision.

### Bandwidth share — not mining (1)

#### 5. Honeygain — `BANDWIDTH_SHARE`

- **What it actually is:** Shares your unused internet bandwidth with a residential-proxy network; not mining, no hardware work.
- **Collects:** Currencies: Crypto via JumpTask (BTC, ETH, SOL, XRP reported). Gifts: PayPal; gift cards via JumpTask/GIFQ.
- **Platforms:** Windows; macOS; Android (APK — removed from Google Play over proxy policy).
- **Official link:** https://www.honeygain.com/blog/honeygain-payouts-update/
- **Evidence source:** https://www.honeygain.com/blog/honeygain-payouts-update/
- **Payout note:** Official Aug 2026 update: PayPal from $20 in Honeygain mode; gift cards/crypto via JumpTask from $0.50. MTI6 has observed no payout.
- **Cost note:** Your bandwidth and IP reputation; earnings are small (about $0.10/GB reported).
- **Risk flags:**
  - Traffic exits through your connection — proxy-sharing is a privacy/reputation decision.
  - Balance expiry rules reported (inactivity / 24-month write-off) — cash out, do not hoard.

### Social-mining claim — no proof-of-work on the phone (1)

#### 6. Pi Network — `SOCIAL_MINING_CLAIM`

- **What it actually is:** Daily check-in app: the phone does no proof-of-work. PI is credited for verified participation; mainnet opened Feb 20, 2025, balances need KYC + migration to move.
- **Collects:** Currencies: PI. Gifts: none listed.
- **Platforms:** Android; iOS.
- **Official link:** https://minepi.com/
- **Evidence source:** https://coinbureau.com/education/pi-network-explained
- **Payout note:** PI trades on some exchanges post-mainnet; app balance is not spendable until KYC + migration complete. MTI6 has observed no payout.
- **Cost note:** Free to join; cost is time, identity documents for KYC, and ad/data exposure.
- **Risk flags:**
  - "Mining" here is a label, not hardware mining — value is whatever the market gives PI, UNKNOWN ahead.
  - Passphrase scams target Pi users: passphrase only ever inside Pi Browser wallet.
  - Install only via minepi.com store links; check publisher SocialChain Inc.

### Browser rewards — ad share, not mining (1)

#### 7. Brave Rewards — `BROWSER_REWARDS`

- **What it actually is:** Brave browser shares ad revenue: earn BAT for opt-in private ads while browsing normally.
- **Collects:** Currencies: BAT. Gifts: none listed.
- **Platforms:** Windows; macOS; Linux; Android (iOS cannot earn).
- **Official link:** https://brave.com/brave-rewards/
- **Evidence source:** https://brave.com/brave-rewards/
- **Payout note:** Official: BAT deposits to a connected payout account; amount varies by region/ads — pocket change, not income. MTI6 has observed no payout.
- **Cost note:** Free; cost is attention to ads you opt into.
- **Risk flags:**
  - Payout account connection required to earn (custodial partner or self-custody) — Daniel connects himself, never through MTI6.

### Mining simulator game — pays real crypto, no hardware mining (1)

#### 8. RollerCoin — `GAME_MINING_SIM`

- **What it actually is:** Browser arcade game dressed as a mining room: game wins become simulated mining power that shares real crypto reward pools.
- **Collects:** Currencies: BTC, ETH, DOGE, LTC, BNB, SOL, TRX, XRP, POL. Gifts: none listed.
- **Platforms:** Web browser (desktop + phone).
- **Official link:** https://rollercoin.com/free-ethereum
- **Evidence source:** https://rollercoin.com/free-ethereum
- **Payout note:** Official: pool shares settle about every 10 minutes; withdrawal minimums are high (e.g. 0.014 ETH, 220 DOGE) and gameplay alone is slow. MTI6 has observed no payout.
- **Cost note:** Free to play; optional in-game purchases are the business model — never required, never through MTI6.
- **Risk flags:**
  - Simulated power, not mining: earnings are a share of a marketing pool that can shrink.
  - High withdrawal minimums mean most casual balances never leave.

### Faucet / micro-rewards — tiny task payouts (2)

#### 9. Cointiply — `FAUCET`

- **What it actually is:** Get-paid-to rewards site (games, surveys, offerwalls, PTC ads) paying Coins convertible to crypto; the classic hourly faucet is gone.
- **Collects:** Currencies: BTC, LTC, DOGE, DASH. Gifts: none listed.
- **Platforms:** Web; Android/iOS app.
- **Official link:** https://cointiply.com/
- **Evidence source:** https://freecryptolist.com/cointiply-review-2026/
- **Payout note:** 10,000 Coins = $1; withdraw from $3 (LTC/DOGE/DASH) or $5 (BTC) reported Oct 2026. MTI6 has observed no payout.
- **Cost note:** Free; cost is time — casual use is cents per hour.
- **Risk flags:**
  - One account per person; VPN/multi-account bans with balance loss reported.
  - Offer rewards can be held while partners verify.

#### 10. FaucetPay — `FAUCET`

- **What it actually is:** Micro-wallet hub: collects tiny faucet payouts from hundreds of sites into one balance so dust becomes withdrawable.
- **Collects:** Currencies: BTC, LTC, DOGE, TRX, BNB, USDT, 15+ coins reported. Gifts: none listed.
- **Platforms:** Web.
- **Official link:** https://faucetpay.io/
- **Evidence source:** https://multi-faucet.com/blog/best-crypto-faucets-2027
- **Payout note:** Live payout data for 431 listed faucets read Dec 13, 2026 by independent reporting; per-coin withdrawal minimums apply. MTI6 has observed no payout.
- **Cost note:** Free to receive; withdrawal minimums/fees per coin.
- **Risk flags:**
  - Custodial micro-wallet: balances are a promise until withdrawn to your own wallet.
  - Only faucets listed there with live payout evidence are worth time; the long tail pays nothing.

### Gift & rewards app — points for gift cards / cash (5)

#### 11. Freecash — `GIFT_REWARDS`

- **What it actually is:** Play games, try apps, take surveys for coins; cash out to PayPal, gift cards or crypto.
- **Collects:** Currencies: BTC, ETH, LTC, DOGE reported. Gifts: PayPal; Venmo; Amazon / Apple / Google Play and 100+ gift cards.
- **Platforms:** Android; iOS; Web.
- **Official link:** https://freecash.com/
- **Evidence source:** https://play.google.com/store/apps/details?id=com.freecash.app2&hl=en-GB&gl=GB
- **Payout note:** Store listing updated Dec 10, 2026; first cashout $25 in US with ID check reported, PayPal fee 5%. MTI6 has observed no payout.
- **Cost note:** Free; cost is time and survey/offer data.
- **Risk flags:**
  - Offer credits can be held/reversed up to 90 days per terms reporting.
  - App was pulled from both stores in April 2026 and returned by June 2026 — install only from official stores/site.

#### 12. Swagbucks — `GIFT_REWARDS`

- **What it actually is:** Long-running rewards program (since 2008): surveys, games, shopping, search and videos earn SB points.
- **Collects:** Currencies: none listed. Gifts: PayPal cash; Amazon / Walmart / Target and other gift cards; prepaid Mastercard.
- **Platforms:** Web; Android; iOS.
- **Official link:** https://www.swagbucks.com/articles/how-to-join-swagbucks
- **Evidence source:** https://www.swagbucks.com/articles/how-to-join-swagbucks
- **Payout note:** Official: 100 SB = $1; gift cards from about 300 SB reported. MTI6 has observed no payout.
- **Cost note:** Free; cost is time and survey data; screen-outs pay nothing.
- **Risk flags:**
  - Never pay a fee to "unlock" earnings — that is a scam shape, not Swagbucks.

#### 13. Mistplay — `GIFT_REWARDS`

- **What it actually is:** Play mobile games through Mistplay, earn points from playtime and milestones, redeem for gift cards.
- **Collects:** Currencies: none listed. Gifts: Amazon, Visa, Walmart, Target, DoorDash, Google Play gift cards.
- **Platforms:** Android; iOS.
- **Official link:** https://www.mistplay.com/blog/how-to-make-money-in-your-free-time
- **Evidence source:** https://www.mistplay.com/blog/how-to-make-money-in-your-free-time
- **Payout note:** Official Nov 2026 guide: gift cards $5–$100 in Shop; gift cards only, no cash. MTI6 has observed no payout.
- **Cost note:** Free; cost is playtime in games it recommends.
- **Risk flags:**
  - Only games launched through Mistplay earn; idling does not count.
  - iPhone and Android points do not combine, reported.

#### 14. KashKick — `GIFT_REWARDS`

- **What it actually is:** Games, surveys, deals and cashback paying real dollars (1 Kash = $1), not points.
- **Collects:** Currencies: none listed. Gifts: PayPal; Venmo; 100+ gift cards; charity donation.
- **Platforms:** Web; Android; iOS.
- **Official link:** https://kashkick.com/guide/earn/best-cash-back-apps-2026/
- **Evidence source:** https://kashkick.com/guide/earn/best-cash-back-apps-2026/
- **Payout note:** $10 flat minimum, paid 1–3 business days after approval reported Oct 2026. MTI6 has observed no payout.
- **Cost note:** Free; cost is time; game rewards can pend for weeks.
- **Risk flags:**
  - Deal offers can require spending — a reward for spending is not free money.

#### 15. Fetch — `GIFT_REWARDS`

- **What it actually is:** Scan any shopping receipt for points; redeem for gift cards. Receipts also teach brands what people buy.
- **Collects:** Currencies: none listed. Gifts: Amazon, Target, Walmart, Visa/Mastercard prepaid and 600+ brand gift cards.
- **Platforms:** Android; iOS.
- **Official link:** https://fetch.com/receipt-scanning
- **Evidence source:** https://fetch.com/faq
- **Payout note:** Official FAQ: most rewards from 3,000 points, first redemption $10+ reported; gift cards only, no PayPal. MTI6 has observed no payout.
- **Cost note:** Free; cost is purchase-data sharing.
- **Risk flags:**
  - Points expire after 90 days inactive; points have no cash value.
  - eReceipt linking connects email/retailer accounts — a data decision.

### CLOSED — do not join, do not deposit (1)

#### 16. FreeBitco.in — CLOSED — `CLOSED_DO_NOT_JOIN`

- **What it actually is:** The biggest Bitcoin faucet (2013–2025) announced shutdown in December 2025 and froze withdrawals; still erroring with unpaid balances reported December 2026.
- **Collects:** Currencies: BTC (frozen). Gifts: none listed.
- **Platforms:** Was: web.
- **Official link:** none — deliberately not provided. Do not join, do not deposit.
- **Evidence source:** https://ripplecoinnews.com/best-bitcoin-faucets-instant-payouts-highest-paying/
- **Payout note:** No payout restoration verified through late Oct 2026 reporting. This record exists so nobody wastes time or deposits.
- **Cost note:** Depositing now would be sending money into a shut-down service.
- **Risk flags:**
  - Anyone asking you to send BTC to release a frozen balance is running a scam.
  - A loading homepage is not a working faucet.

---

## Bot search pipeline (prepare-only)

Bots discover, classify, source-check and risk-flag candidates; the record stops at PREPARED.
Joining/installing is Daniel's own act, outside MTI6 — there is no JOINED state in this contract.

| Stage | Actor | Rule |
| --- | --- | --- |
| `DISCOVER` | BOT | Find candidates from official sites/stores and dated public reporting only. |
| `CLASSIFY` | BOT | Honest type label: real mining vs compute/bandwidth/social claim vs faucet vs gift rewards vs cloud claim. |
| `SOURCE_CHECK` | BOT | Official URL recorded; payout terms read from the source, dated; DISCOVERED never VERIFIED. |
| `RISK_FLAG` | BOT | Guaranteed returns, anonymous operator, frozen withdrawals, fake-app history flagged amber with evidence. |
| `PREPARED` | BOT | Terminal bot state. Catalogue entry ready for Daniel review; nothing joined, installed or connected. |
| `OWNER_DECISION` | DANIEL | Daniel alone installs/joins, outside MTI6, or passes. Bots never sign up, download or connect a wallet. |

Candidate gate in the registry (`prepareMiningCandidate`):

- Missing name, official https URL, or dated source URL → `REJECTED_NO_PROVENANCE`.
- Guaranteed/fixed-return claim wording → `FLAGGED_NOT_CATALOGUED` (documented scam shape,
  FTC/SEC/CFTC), flagged for Daniel, not catalogued as an opportunity.
- `CLOUD_MINING_CLAIM` type → `FLAGGED_NOT_CATALOGUED`; zero catalogued by stance, needs
  verifiable hardware/operator evidence and a Daniel ruling first.
- Otherwise → `PREPARED_FOR_OWNER_REVIEW`: provenance recorded; DISCOVERED, not VERIFIED;
  Daniel decides any join. The gate never returns a joined state.

---

## Laws

1. Catalogue only: no downloading, installing, sign-ups, accounts, wallet connection or mining execution inside MTI6.
2. Every entry DISCOVERED, never VERIFIED; payout notes rest on official/dated sources, not observed payouts.
3. Honest labels: real proof-of-work mining is separated from compute rental, bandwidth share, social-mining claims, simulators, faucets and gift apps.
4. Guaranteed-return cloud mining is flagged, never catalogued clean; cloud contracts catalogued at zero.
5. Closed/frozen services stay visible as do-not-join warnings with no join link.
6. Bot pipeline stops at PREPARED; Daniel alone installs or joins, outside MTI6.
7. No hashrate, earnings or gift value is promised; UNKNOWN stays UNKNOWN, absence never renders green.

---

## Registry notes

- Single home: web `src/mining-gift-discovery.ts` is a shim; Expo mobile/tablet imports the same
  registry file — phone = tablet.
- UNKNOWN stays UNKNOWN; counts 53/58 live + 5 structured, modes 31, bots 58/58 unchanged.
  IndexedDB stays v3.
- All 16 entries: `payoutEvidence: DISCOVERED`, `lastChecked: 2026-12-14`,
  `state: PREPARED_FOR_OWNER_REVIEW`, `joinState: NOT_JOINED_OWNER_INSTALLS_HIMSELF`.
