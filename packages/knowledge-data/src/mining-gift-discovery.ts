/** Mining + gift discovery registry (Lane B, 2026-12-14, owner:
 *  bots search first for real mining apps and gift-earning apps
 *  to collect currencies and gifts, catalogued in Earnings).
 *  Single home: web src/mining-gift-discovery.ts is a shim; Expo
 *  mobile/tablet imports this same file — phone = tablet.
 *
 *  RESEARCH + CATALOGUE ONLY. Nothing here is downloaded,
 *  installed, joined, signed up for, or connected. No wallet, no
 *  mining execution, no hashrate or earnings claimed. Entries
 *  link OUT to official sources; Daniel installs/joins himself,
 *  outside MTI6, only if he chooses. Every entry is DISCOVERED,
 *  never VERIFIED — payout evidence is what the official source
 *  and dated public reporting state, not a payout MTI6 observed.
 *  Honest type labels separate real proof-of-work mining on your
 *  own hardware from compute rental, bandwidth sharing, social-
 *  mining claims, browser rewards, game simulators, faucets and
 *  gift/rewards apps. Cloud-mining contracts are catalogued at
 *  ZERO entries on purpose: guaranteed-return cloud mining is
 *  the documented scam shape (FTC: only scammers guarantee
 *  profits); any future candidate must pass the pipeline below
 *  and still stops at PREPARED for Daniel. UNKNOWN stays
 *  UNKNOWN; counts 53/58 live + 2 structured, modes 31,
 *  bots 58/58 unchanged. IndexedDB stays v3. */

export type MiningGiftType =
  | 'REAL_MINING'          // proof-of-work on hardware you own
  | 'COMPUTE_RENTAL'       // idle PC rented for compute jobs — not mining
  | 'BANDWIDTH_SHARE'      // unused internet shared — not mining
  | 'SOCIAL_MINING_CLAIM'  // "mining" language, no proof-of-work on device
  | 'BROWSER_REWARDS'      // ad-revenue share in a browser
  | 'GAME_MINING_SIM'      // mining simulator game paying real crypto
  | 'FAUCET'               // micro-rewards for tasks/claims
  | 'GIFT_REWARDS'         // points/tasks redeemable for gift cards/cash
  | 'CLOUD_MINING_CLAIM'   // rented-hashrate contracts — zero catalogued
  | 'CLOSED_DO_NOT_JOIN';  // shut down / withdrawals frozen

export const MINING_GIFT_TYPE_LABELS: Record<MiningGiftType, string> = {
  REAL_MINING: 'Real mining — your hardware does proof-of-work',
  COMPUTE_RENTAL: 'Compute rental — idle PC rented out, not mining',
  BANDWIDTH_SHARE: 'Bandwidth share — not mining',
  SOCIAL_MINING_CLAIM: 'Social-mining claim — no proof-of-work on the phone',
  BROWSER_REWARDS: 'Browser rewards — ad share, not mining',
  GAME_MINING_SIM: 'Mining simulator game — pays real crypto, no hardware mining',
  FAUCET: 'Faucet / micro-rewards — tiny task payouts',
  GIFT_REWARDS: 'Gift & rewards app — points for gift cards / cash',
  CLOUD_MINING_CLAIM: 'Cloud-mining claim — none catalogued, scam-prone class',
  CLOSED_DO_NOT_JOIN: 'CLOSED — do not join, do not deposit',
};

export interface MiningGiftEntry {
  id: string;
  /** Canonical catalogue id in earning-sources (single home for
   *  entity identity, Lane mining-refs 2026-12-15). This registry
   *  is the mining annotation overlay (honest type/truth/eligibility);
   *  it references, never redefines, the catalogue entity.
   *  Gift-only entries (rollercoin, kashkick) are their own
   *  catalogue home until earning-sources catalogues them. */
  catalogueId: string;
  name: string;
  type: MiningGiftType;
  /** One honest sentence: what it actually is. */
  truth: string;
  /** Currencies it can pay in, per official/dated sources. */
  currencies: string[];
  /** Gift-card / cash redemption routes, if any. */
  gifts: string[];
  platforms: string[];
  /** Official source only. Null only for CLOSED entries, where
   *  sending Daniel to join would be wrong. */
  officialUrl: string | null;
  /** Evidence read for this record (official page or dated
   *  public reporting). DISCOVERED rests on this, not on use. */
  sourceUrl: string;
  payoutEvidence: 'DISCOVERED';
  payoutNote: string;
  costNote: string;
  riskNotes: string[];
  lastChecked: '2026-12-14';
  state: 'PREPARED_FOR_OWNER_REVIEW' | 'CLOSED_WARNING_NOT_JOINABLE';
  joinState: 'NOT_JOINED_OWNER_INSTALLS_HIMSELF' | 'DO_NOT_JOIN';
  /** Eligibility is structured, not just a risk bullet: a
   *  reported US exclusion removes the entry from joinable. */
  ownerEligibility: 'UNKNOWN' | 'REPORTED_EXCLUDED_US' | 'NOT_APPLICABLE_CLOSED';
}

const e = (
  id: string, name: string, type: MiningGiftType, truth: string,
  currencies: string[], gifts: string[], platforms: string[],
  officialUrl: string | null, sourceUrl: string,
  payoutNote: string, costNote: string, riskNotes: string[],
): MiningGiftEntry => ({
  id, catalogueId: id === 'freebitcoin-closed' ? 'freebitcoin' : id,
  name, type, truth, currencies, gifts, platforms, officialUrl, sourceUrl,
  payoutEvidence: 'DISCOVERED', payoutNote, costNote, riskNotes,
  lastChecked: '2026-12-14',
  state: type === 'CLOSED_DO_NOT_JOIN' ? 'CLOSED_WARNING_NOT_JOINABLE' : 'PREPARED_FOR_OWNER_REVIEW',
  joinState: type === 'CLOSED_DO_NOT_JOIN' ? 'DO_NOT_JOIN' : 'NOT_JOINED_OWNER_INSTALLS_HIMSELF',
  ownerEligibility: type === 'CLOSED_DO_NOT_JOIN' ? 'NOT_APPLICABLE_CLOSED'
    : id === 'unmineable' ? 'REPORTED_EXCLUDED_US' : 'UNKNOWN',
});

export const MINING_GIFT_ENTRIES: MiningGiftEntry[] = [
  // ------------------------------------------------ real mining
  e('nicehash', 'NiceHash', 'REAL_MINING',
    'Hashrate marketplace: your PC GPU/CPU does real proof-of-work and buyers pay for the hashing power; paid in BTC.',
    ['BTC'], [], ['Windows PC (QuickMiner / NiceHash Miner)', 'Android/iOS app manages rigs, does not mine'],
    'https://www.nicehash.com/', 'https://www.bitcoin.com/wealth-management/reviews/nicehash/',
    'Seller fee 2% reported Nov 30, 2026; payouts in BTC/USDT every 4 hours or daily past threshold. MTI6 has observed no payout.',
    'Electricity + GPU wear are the real cost; profit depends on power price vs hashprice — UNKNOWN until measured on your hardware.',
    ['Download only from nicehash.com — fake miner downloads are a known malware route.',
     'Antivirus flags miners; whitelisting is a security decision, not a formality.',
     '2017 hack history; withdraw to your own wallet, do not store earnings there.']),
  e('kryptex', 'Kryptex', 'REAL_MINING',
    'One-click Windows miner that auto-switches to the best-paying coin; also an official Android miner APK with tiny phone earnings.',
    ['BTC', 'USDT', 'ETH', 'USDC', 'LTC', 'BNB', 'TRX'], ['Amazon gift cards reported'],
    ['Windows 10/11 PC', 'Android (official APK, Android 9+, 6 GB RAM)'],
    'https://www.kryptex.com/', 'https://www.kryptex.com/en/android-miner',
    'BTC withdrawals from 0.00025 BTC reported; Kryptex itself states phone mining earns about $0.50–$1.00/month. MTI6 has observed no payout.',
    'Electricity + hardware wear; phone mining heats and wears the battery for cents.',
    ['Android APK installs from outside the Play Store — only from kryptex.com, never a mirror.',
     'Pool fees 1% altcoin / 3% BTC SHA-256 reported Dec 2026.']),
  e('unmineable', 'unMineable', 'REAL_MINING',
    'Mining pool with built-in conversion: mine a proof-of-work coin on your hardware, get paid in a coin you pick — including coins that cannot be mined.',
    ['BTC', 'ETH', 'USDT', 'DOGE', 'XRP', 'ADA', 'SHIB', '90+ payout assets reported'], [],
    ['Windows app', 'Linux via mining clients', 'ASIC/GPU/CPU stratum'],
    'https://unmineable.com/coins/BTC', 'https://www.bestcloudmining.net/providers/unmineable/',
    'Daily automatic payouts past per-coin thresholds (0.00075 BTC reported); 1% fee incl. conversion. MTI6 has observed no payout.',
    'Electricity + hardware wear; conversion spread is inside the fee.',
    ['AMBER: operator is anonymous (no legal entity named) — counterparty risk is real.',
     'Terms reported to exclude US persons and reserve identity checks before payout — read terms before mining a satoshi.',
     'Fake third-party unMineable apps documented — official site only.']),
  // --------------------------------------------- compute rental
  e('salad', 'Salad', 'COMPUTE_RENTAL',
    'Rents your idle gaming PC to AI/compute customers; earns Salad Balance. It is not crypto mining anymore, and says so.',
    ['RENDER and other crypto rewards in Storefront'], ['PayPal', 'Amazon and other gift cards', 'prepaid Visa/Mastercard', 'games', 'subscriptions'],
    ['Windows 10/11 PC with dedicated GPU'],
    'https://salad.com/download/', 'https://salad.com/download/',
    'Balance redeems in the Storefront; rates vary by GPU and demand, hours/days without a job are normal. MTI6 has observed no payout.',
    'Electricity + GPU wear + bandwidth (heavy months reported up to ~1 TB).',
    ['Needs a real gaming GPU; low-end/integrated graphics earn little or nothing.',
     'Customer workloads run in an isolated VM, contents not disclosed — trust decision.']),
  // -------------------------------------------- bandwidth share
  e('honeygain', 'Honeygain', 'BANDWIDTH_SHARE',
    'Shares your unused internet bandwidth with a residential-proxy network; not mining, no hardware work.',
    ['Crypto via JumpTask (BTC, ETH, SOL, XRP reported)'], ['PayPal', 'gift cards via JumpTask/GIFQ'],
    ['Windows', 'macOS', 'Android (APK — removed from Google Play over proxy policy)'],
    'https://www.honeygain.com/blog/honeygain-payouts-update/', 'https://www.honeygain.com/blog/honeygain-payouts-update/',
    'Official Aug 2026 update: PayPal from $20 in Honeygain mode; gift cards/crypto via JumpTask from $0.50. MTI6 has observed no payout.',
    'Your bandwidth and IP reputation; earnings are small (about $0.10/GB reported).',
    ['Traffic exits through your connection — proxy-sharing is a privacy/reputation decision.',
     'Balance expiry rules reported (inactivity / 24-month write-off) — cash out, do not hoard.']),
  // ----------------------------------------- social-mining claim
  e('pi-network', 'Pi Network', 'SOCIAL_MINING_CLAIM',
    'Daily check-in app: the phone does no proof-of-work. PI is credited for verified participation; mainnet opened Feb 20, 2025, balances need KYC + migration to move.',
    ['PI'], [], ['Android', 'iOS'],
    'https://minepi.com/', 'https://coinbureau.com/education/pi-network-explained',
    'PI trades on some exchanges post-mainnet; app balance is not spendable until KYC + migration complete. MTI6 has observed no payout.',
    'Free to join; cost is time, identity documents for KYC, and ad/data exposure.',
    ['"Mining" here is a label, not hardware mining — value is whatever the market gives PI, UNKNOWN ahead.',
     'Passphrase scams target Pi users: passphrase only ever inside Pi Browser wallet.',
     'Install only via minepi.com store links; check publisher SocialChain Inc.']),
  // -------------------------------------------- browser rewards
  e('brave-rewards', 'Brave Rewards', 'BROWSER_REWARDS',
    'Brave browser shares ad revenue: earn BAT for opt-in private ads while browsing normally.',
    ['BAT'], [], ['Windows', 'macOS', 'Linux', 'Android (iOS cannot earn)'],
    'https://brave.com/brave-rewards/', 'https://brave.com/brave-rewards/',
    'Official: BAT deposits to a connected payout account; amount varies by region/ads — pocket change, not income. MTI6 has observed no payout.',
    'Free; cost is attention to ads you opt into.',
    ['Payout account connection required to earn (custodial partner or self-custody) — Daniel connects himself, never through MTI6.']),
  // ------------------------------------------- game mining sim
  e('rollercoin', 'RollerCoin', 'GAME_MINING_SIM',
    'Browser arcade game dressed as a mining room: game wins become simulated mining power that shares real crypto reward pools.',
    ['BTC', 'ETH', 'DOGE', 'LTC', 'BNB', 'SOL', 'TRX', 'XRP', 'POL'], [],
    ['Web browser (desktop + phone)'],
    'https://rollercoin.com/free-ethereum', 'https://rollercoin.com/free-ethereum',
    'Official: pool shares settle about every 10 minutes; withdrawal minimums are high (e.g. 0.014 ETH, 220 DOGE) and gameplay alone is slow. MTI6 has observed no payout.',
    'Free to play; optional in-game purchases are the business model — never required, never through MTI6.',
    ['Simulated power, not mining: earnings are a share of a marketing pool that can shrink.',
     'High withdrawal minimums mean most casual balances never leave.']),
  // ---------------------------------------------------- faucets
  e('cointiply', 'Cointiply', 'FAUCET',
    'Get-paid-to rewards site (games, surveys, offerwalls, PTC ads) paying Coins convertible to crypto; the classic hourly faucet is gone.',
    ['BTC', 'LTC', 'DOGE', 'DASH'], [], ['Web', 'Android/iOS app'],
    'https://cointiply.com/', 'https://freecryptolist.com/cointiply-review-2026/',
    '10,000 Coins = $1; withdraw from $3 (LTC/DOGE/DASH) or $5 (BTC) reported Oct 2026. MTI6 has observed no payout.',
    'Free; cost is time — casual use is cents per hour.',
    ['One account per person; VPN/multi-account bans with balance loss reported.',
     'Offer rewards can be held while partners verify.']),
  e('faucetpay', 'FaucetPay', 'FAUCET',
    'Micro-wallet hub: collects tiny faucet payouts from hundreds of sites into one balance so dust becomes withdrawable.',
    ['BTC', 'LTC', 'DOGE', 'TRX', 'BNB', 'USDT', '15+ coins reported'], [], ['Web'],
    'https://faucetpay.io/', 'https://multi-faucet.com/blog/best-crypto-faucets-2027',
    'Payout data for 431 listed faucets read Dec 13, 2026 by independent reporting (dated snapshot, not a live claim); per-coin withdrawal minimums apply. MTI6 has observed no payout.',
    'Free to receive; withdrawal minimums/fees per coin.',
    ['Custodial micro-wallet: balances are a promise until withdrawn to your own wallet.',
     'Only faucets listed there with live payout evidence are worth time; the long tail pays nothing.']),
  // ----------------------------------------------- gift rewards
  e('freecash', 'Freecash', 'GIFT_REWARDS',
    'Play games, try apps, take surveys for coins; cash out to PayPal, gift cards or crypto.',
    ['BTC', 'ETH', 'LTC', 'DOGE reported'], ['PayPal', 'Venmo', 'Amazon / Apple / Google Play and 100+ gift cards'],
    ['Android', 'iOS', 'Web'],
    'https://freecash.com/', 'https://play.google.com/store/apps/details?id=com.freecash.app2&hl=en-GB&gl=GB',
    'Store listing updated Dec 10, 2026; first cashout $25 in US with ID check reported, PayPal fee 5%. MTI6 has observed no payout.',
    'Free; cost is time and survey/offer data.',
    ['Offer credits can be held/reversed up to 90 days per terms reporting.',
     'App was pulled from both stores in April 2026 and returned by June 2026 — install only from official stores/site.']),
  e('swagbucks', 'Swagbucks', 'GIFT_REWARDS',
    'Long-running rewards program (since 2008): surveys, games, shopping, search and videos earn SB points.',
    [], ['PayPal cash', 'Amazon / Walmart / Target and other gift cards', 'prepaid Mastercard'],
    ['Web', 'Android', 'iOS'],
    'https://www.swagbucks.com/articles/how-to-join-swagbucks', 'https://www.swagbucks.com/articles/how-to-join-swagbucks',
    'Official: 100 SB = $1; gift cards from about 300 SB reported. MTI6 has observed no payout.',
    'Free; cost is time and survey data; screen-outs pay nothing.',
    ['Never pay a fee to "unlock" earnings — that is a scam shape, not Swagbucks.']),
  e('mistplay', 'Mistplay', 'GIFT_REWARDS',
    'Play mobile games through Mistplay, earn points from playtime and milestones, redeem for gift cards.',
    [], ['Amazon', 'Visa', 'Walmart', 'Target', 'DoorDash', 'Google Play gift cards'],
    ['Android', 'iOS'],
    'https://www.mistplay.com/blog/how-to-make-money-in-your-free-time', 'https://www.mistplay.com/blog/how-to-make-money-in-your-free-time',
    'Official Nov 2026 guide: gift cards $5–$100 in Shop; gift cards only, no cash. MTI6 has observed no payout.',
    'Free; cost is playtime in games it recommends.',
    ['Only games launched through Mistplay earn; idling does not count.',
     'iPhone and Android points do not combine, reported.']),
  e('kashkick', 'KashKick', 'GIFT_REWARDS',
    'Games, surveys, deals and cashback paying real dollars (1 Kash = $1), not points.',
    [], ['PayPal', 'Venmo', '100+ gift cards', 'charity donation'],
    ['Web', 'Android', 'iOS'],
    'https://kashkick.com/guide/earn/best-cash-back-apps-2026/', 'https://kashkick.com/guide/earn/best-cash-back-apps-2026/',
    '$10 flat minimum, paid 1–3 business days after approval reported Oct 2026. MTI6 has observed no payout.',
    'Free; cost is time; game rewards can pend for weeks.',
    ['Deal offers can require spending — a reward for spending is not free money.']),
  e('fetch', 'Fetch', 'GIFT_REWARDS',
    'Scan any shopping receipt for points; redeem for gift cards. Receipts also teach brands what people buy.',
    [], ['Amazon', 'Target', 'Walmart', 'Visa/Mastercard prepaid and 600+ brand gift cards'],
    ['Android', 'iOS'],
    'https://fetch.com/receipt-scanning', 'https://fetch.com/faq',
    'Official FAQ: most rewards from 3,000 points, first redemption $10+ reported; gift cards only, no PayPal. MTI6 has observed no payout.',
    'Free; cost is purchase-data sharing.',
    ['Points expire after 90 days inactive; points have no cash value.',
     'eReceipt linking connects email/retailer accounts — a data decision.']),
  // --------------------------------------------- closed warning
  e('freebitcoin-closed', 'FreeBitco.in — CLOSED', 'CLOSED_DO_NOT_JOIN',
    'The biggest Bitcoin faucet (2013–2025) announced shutdown in December 2025 and froze withdrawals; still erroring with unpaid balances reported December 2026.',
    [], [], ['Was: web — balances reported frozen'],
    null, 'https://ripplecoinnews.com/best-bitcoin-faucets-instant-payouts-highest-paying/',
    'No payout restoration verified through late Oct 2026 reporting. This record exists so nobody wastes time or deposits.',
    'Depositing now would be sending money into a shut-down service.',
    ['Anyone asking you to send BTC to release a frozen balance is running a scam.',
     'A loading homepage is not a working faucet.']),
];

/** Cloud-mining contracts: deliberately zero entries. The class
 *  is named so the bot pipeline can flag it, never promote it. */
export const CLOUD_MINING_STANCE = {
  catalogued: 0,
  reason:
    'Guaranteed or fixed-return cloud mining is the documented scam shape: FTC — only scammers guarantee profits; SEC/CFTC warn of mining schemes promising 20–50% guaranteed returns. Real mining income moves with price, difficulty and electricity; nobody can honestly guarantee it. A candidate enters only via the pipeline with verifiable hardware/operator evidence, and still stops at PREPARED for Daniel.',
} as const;

// ------------------------------------------ bot search pipeline
/** Bot search pipeline seam (prepare-only): bots discover,
 *  classify, source-check and risk-flag candidates; the record
 *  stops at PREPARED. Joining/installing is Daniel's own act,
 *  outside MTI6 — there is no JOINED state in this contract. */
export const MINING_DISCOVERY_PIPELINE = [
  { stage: 'DISCOVER', actor: 'BOT', rule: 'Find candidates from official sites/stores and dated public reporting only.' },
  { stage: 'CLASSIFY', actor: 'BOT', rule: 'Honest type label: real mining vs compute/bandwidth/social claim vs faucet vs gift rewards vs cloud claim.' },
  { stage: 'SOURCE_CHECK', actor: 'BOT', rule: 'Official URL recorded; payout terms read from the source, dated; DISCOVERED never VERIFIED.' },
  { stage: 'RISK_FLAG', actor: 'BOT', rule: 'Guaranteed returns, anonymous operator, frozen withdrawals, fake-app history flagged amber with evidence.' },
  { stage: 'PREPARED', actor: 'BOT', rule: 'Terminal bot state. Catalogue entry ready for Daniel review; nothing joined, installed or connected.' },
  { stage: 'OWNER_DECISION', actor: 'DANIEL', rule: 'Daniel alone installs/joins, outside MTI6, or passes. Bots never sign up, download or connect a wallet.' },
] as const;

export interface MiningCandidateInput {
  name: string;
  type: MiningGiftType;
  officialUrl: string;
  sourceUrl: string;
  claimText: string;
}

/** Prepare a candidate for the catalogue. Rejects missing
 *  provenance; flags guaranteed-return claims instead of
 *  cataloguing them clean. Never returns a joined state. */
export function prepareMiningCandidate(input: MiningCandidateInput): {
  state: 'PREPARED_FOR_OWNER_REVIEW' | 'FLAGGED_NOT_CATALOGUED' | 'REJECTED_NO_PROVENANCE';
  reasons: string[];
} {
  const reasons: string[] = [];
  if (!input.name.trim()) reasons.push('name missing');
  if (!/^https:\/\//.test(input.officialUrl)) reasons.push('official https URL required');
  if (!/^https:\/\//.test(input.sourceUrl)) reasons.push('dated source URL required');
  if (reasons.length > 0) return { state: 'REJECTED_NO_PROVENANCE', reasons };
  if (/guarantee|fixed (daily|monthly) (return|profit)|risk[- ]free|double your/i.test(input.claimText)) {
    return {
      state: 'FLAGGED_NOT_CATALOGUED',
      reasons: ['Guaranteed/fixed-return claim — documented scam shape (FTC/SEC/CFTC). Flagged for Daniel, not catalogued as an opportunity.'],
    };
  }
  if (/[?&](ref|referral|aff|invite)=/i.test(input.officialUrl)) {
    return {
      state: 'FLAGGED_NOT_CATALOGUED',
      reasons: ['Referral link — official homepage only, never a referral URL.'],
    };
  }
  if (input.type === 'CLOSED_DO_NOT_JOIN') {
    return {
      state: 'FLAGGED_NOT_CATALOGUED',
      reasons: ['Closed service — do-not-join warning only, never prepared as joinable.'],
    };
  }
  if (input.type === 'CLOUD_MINING_CLAIM') {
    return {
      state: 'FLAGGED_NOT_CATALOGUED',
      reasons: ['Cloud-mining claim class: zero catalogued by stance; needs verifiable hardware/operator evidence and Daniel ruling first.'],
    };
  }
  return { state: 'PREPARED_FOR_OWNER_REVIEW', reasons: ['Provenance recorded; DISCOVERED, not VERIFIED; Daniel decides any join.'] };
}

export function miningGiftSummary() {
  const byType = {} as Record<MiningGiftType, number>;
  for (const t of Object.keys(MINING_GIFT_TYPE_LABELS) as MiningGiftType[]) byType[t] = 0;
  for (const entry of MINING_GIFT_ENTRIES) byType[entry.type] += 1;
  return {
    total: MINING_GIFT_ENTRIES.length,
    byType,
    joinable: MINING_GIFT_ENTRIES.filter(
      (x) => x.type !== 'CLOSED_DO_NOT_JOIN' && x.ownerEligibility === 'UNKNOWN').length,
    eligibilityFlagged: MINING_GIFT_ENTRIES.filter(
      (x) => x.ownerEligibility === 'REPORTED_EXCLUDED_US').length,
    closedWarnings: byType.CLOSED_DO_NOT_JOIN,
    cloudMiningCatalogued: CLOUD_MINING_STANCE.catalogued,
    // Derived, never hardcoded: a future VERIFIED entry must move this.
    verified: MINING_GIFT_ENTRIES.filter((x) => (x.state as string) === 'VERIFIED').length,
    display: `${MINING_GIFT_ENTRIES.length} catalogued · all DISCOVERED, none VERIFIED · none joined · Daniel installs/joins himself`,
  };
}

export const MINING_GIFT_LAWS = [
  'Catalogue only: no downloading, installing, sign-ups, accounts, wallet connection or mining execution inside MTI6.',
  'Every entry DISCOVERED, never VERIFIED; payout notes rest on official/dated sources, not observed payouts.',
  'Honest labels: real proof-of-work mining is separated from compute rental, bandwidth share, social-mining claims, simulators, faucets and gift apps.',
  'Guaranteed-return cloud mining is flagged, never catalogued clean; cloud contracts catalogued at zero.',
  'Closed/frozen services stay visible as do-not-join warnings with no join link.',
  'Bot pipeline stops at PREPARED; Daniel alone installs or joins, outside MTI6.',
  'No hashrate, earnings or gift value is promised; UNKNOWN stays UNKNOWN, absence never renders green.',
] as const;
