/** Every earning source registry (Lane AF, 2026-12-14, owner:
 *  "Add everything single one we can earn off family"). Single
 *  home: web src/earning-sources.ts is a shim; Expo mobile/tablet
 *  imports this same file — phone = tablet, no copy, no drift.
 *
 *  Comprehensive catalogue of real platforms a person can earn
 *  from: mining, faucets, gift/rewards, bandwidth/compute and
 *  storage sharing, DePIN/node-running, play-and-earn,
 *  learn-to-earn, staking/yield + airdrop DISCOVERY sources,
 *  freelance/gig, survey/research, cashback, affiliate, content,
 *  browser rewards, social-fi.
 *
 *  Honesty law: every entry is DISCOVERED, never VERIFIED; payout
 *  evidence is not claimed; amounts/APYs are never stated;
 *  scam shapes (guaranteed-return cloud mining, pay-to-join
 *  mining) are FLAGGED, never catalogued as earnable; closed
 *  platforms carry CLOSED_DO_NOT_JOIN with no join link. Bots
 *  catalogue and prepare — PREPARED is terminal; the owner joins
 *  himself. No sign-ups, installs, wallet connection, or
 *  execution by bots. UNKNOWN never zero. IndexedDB stays v3. */

export type EarningCategory =
  | 'MINING'
  | 'FAUCET'
  | 'GIFT_REWARDS'
  | 'BANDWIDTH_COMPUTE'
  | 'STORAGE_DEPIN_NODE'
  | 'PLAY_AND_EARN'
  | 'LEARN_TO_EARN'
  | 'STAKING_YIELD_DISCOVERY'
  | 'AIRDROP_DISCOVERY'
  | 'FREELANCE_GIG'
  | 'SURVEY_RESEARCH'
  | 'CASHBACK'
  | 'AFFILIATE'
  | 'CONTENT'
  | 'BROWSER_REWARDS'
  | 'SOCIAL_FI';

export type EarningSourceState =
  | 'DISCOVERED'
  | 'CLOSED_DO_NOT_JOIN'
  | 'UNCONFIRMED';

export interface EarningSource {
  id: string;
  /** Canonical catalogue id (Lane mining-refs, 2026-12-15): this
   *  registry is the single home for entity identity. Entries
   *  duplicated in mining-gift-discovery / mining-sources carry
   *  catalogueId === id here; sibling rows reference this id
   *  instead of re-defining the entity. Absent = no sibling copy. */
  catalogueId?: string;
  name: string;
  category: EarningCategory;
  /** Official homepage only — never a referral link. Empty for
   *  CLOSED_DO_NOT_JOIN entries (no join path is offered). */
  officialUrl: string;
  /** Payout currencies / gifts as the platform describes them.
   *  A description, never a promise or an amount. */
  payouts: string;
  platform: string;
  description: string;
  riskFlags: string[];
  eligibility: string;
  state: EarningSourceState;
  /** Payout evidence: always DISCOVERED in this registry. */
  evidence: 'DISCOVERED';
  checkedAt: string;
}

export const EARNING_CATEGORY_LABELS: Record<EarningCategory, string> = {
  MINING: 'Mining',
  FAUCET: 'Faucets',
  GIFT_REWARDS: 'Gift & Rewards',
  BANDWIDTH_COMPUTE: 'Bandwidth / Compute Sharing',
  STORAGE_DEPIN_NODE: 'Storage / DePIN / Nodes',
  PLAY_AND_EARN: 'Play & Earn',
  LEARN_TO_EARN: 'Learn & Earn',
  STAKING_YIELD_DISCOVERY: 'Staking / Yield Discovery',
  AIRDROP_DISCOVERY: 'Airdrop Discovery',
  FREELANCE_GIG: 'Freelance / Gig',
  SURVEY_RESEARCH: 'Survey / Research',
  CASHBACK: 'Cashback',
  AFFILIATE: 'Affiliate',
  CONTENT: 'Content',
  BROWSER_REWARDS: 'Browser Rewards',
  SOCIAL_FI: 'Social-Fi',
};

/** Scam shapes: flagged, never catalogued as earnable. */
export const FLAGGED_SCAM_SHAPES: { shape: string; why: string }[] = [
  {
    shape: 'Guaranteed-return cloud mining',
    why: 'Documented FTC/SEC/CFTC fraud shape: promised fixed mining returns with no verifiable hashrate. Flagged, never catalogued.',
  },
  {
    shape: 'Pay-to-join / pay-to-withdraw mining or faucet',
    why: 'Legitimate faucets and mining pools never charge a fee to release earnings. Any withdrawal fee demanded up front is a scam flag.',
  },
  {
    shape: 'Airdrop claim sites asking for seed phrase or wallet approval',
    why: 'Real airdrops never need a seed phrase. Discovery trackers are catalogued; claim links from strangers are not.',
  },
];

const CHECKED = '2026-12-14';

/** Ids duplicated in sibling registries (14 in mining-gift-discovery,
 *  plus freebitcoin referenced by mining-perfection). These rows are
 *  the canonical catalogue entries; siblings point here. KashKick
 *  joined 2026-12-15 (wave5 EARNING-8): it was gift-discovery-only,
 *  so walkthrough #8 adds its canonical row here first. */
export const CATALOGUE_CANONICAL_IDS: ReadonlySet<string> = new Set([
  'nicehash', 'kryptex', 'unmineable', 'salad', 'honeygain',
  'pi-network', 'brave-rewards', 'cointiply', 'faucetpay',
  'freecash', 'swagbucks', 'mistplay', 'kashkick', 'fetch', 'freebitcoin',
]);

const src = (
  id: string, name: string, category: EarningCategory,
  officialUrl: string, payouts: string, platform: string,
  description: string, riskFlags: string[], eligibility: string,
  state: EarningSourceState = 'DISCOVERED',
): EarningSource => ({
  id, name, category, officialUrl, payouts, platform, description,
  riskFlags, eligibility, state, evidence: 'DISCOVERED',
  checkedAt: CHECKED,
  ...(CATALOGUE_CANONICAL_IDS.has(id) ? { catalogueId: id } : {}),
});

export const EARNING_SOURCES: EarningSource[] = [
  src("nicehash", "NiceHash", 'MINING', "https://www.nicehash.com/", "BTC (USDT/USDC options)", "PC / ASIC / Web", "Hashpower marketplace: sell GPU/CPU/ASIC hashing power, paid in BTC.", ["Seller fee; custodial until withdrawal; inactive-balance fees reported"], "Own hardware; electricity cost decides profit", 'DISCOVERED'),
  src("kryptex", "Kryptex", 'MINING', "https://www.kryptex.com/", "BTC, ETH, LTC, USDT, USDC, BNB, TRX, gift cards", "PC / Android / pool", "One-click miner auto-switching coins, plus multi-coin pool.", ["Custodial app balance, no proof of reserves; small-exit fees high"], "Real GPU/CPU/ASIC required", 'DISCOVERED'),
  src("unmineable", "unMineable", 'MINING', "https://unmineable.com/", "80+ chosen payout coins", "PC / Web", "Mine one coin, get paid in another via built-in conversion.", ["US persons excluded by terms; anonymous operator; ID may be demanded before payout"], "Not for US persons; official download only", 'DISCOVERED'),
  src("pi-network", "Pi Network", 'MINING', "https://minepi.com/", "PI token after KYC + migration", "Android / iOS", "Daily check-in app allocating PI; phone does no real mining.", ["KYC (ID + face) required; locked until migration; volatile value"], "One account per real person; invite code", 'DISCOVERED'),
  src("hive-os", "Hive OS (Hiveon)", 'MINING', "https://hiveon.com/", "Coin of your chosen pool, direct to wallet", "Linux rig / Web", "Rig OS + fleet dashboard; Hiveon Pool itself shut down May 2026.", ["Pool shut down \u2014 move flight sheets; paid tiers beyond 2 workers"], "Own rigs; vet your own pool", 'DISCOVERED'),
  src("cudo-miner", "Cudo Miner", 'MINING', "https://cudominer.com/", "Crypto of choice (historically)", "PC", "Former one-click miner; parent pivoted to enterprise compute.", ["UNCONFIRMED/abandoned: no release since 2021; withdrawal problems reported"], "Do not rely on it", 'UNCONFIRMED'),
  src("cointiply", "Cointiply", 'FAUCET', "https://cointiply.com/", "BTC, DOGE, DASH, LTC", "Web / Android / iOS", "Rewards platform with faucet element since 2018.", ["Withdrawals may hold up to 45 days; VPN use ends account"], "Account required; pennies/hour from faucet alone", 'DISCOVERED'),
  src("firefaucet", "FireFaucet", 'FAUCET', "https://firefaucet.win/", "13 cryptos + gift cards", "Web", "30-minute faucet + auto-faucet converting task points to crypto.", ["Daily withdrawal cap; opaque point conversion"], "Verified email account", 'DISCOVERED'),
  src("faucetcrypto", "FaucetCrypto", 'FAUCET', "https://faucetcrypto.com/", "22 cryptos", "Web", "Task/PTC/survey site; recurring faucet removed May 2026.", ["Batch payouts; level-gated offerwalls"], "Closed in some countries", 'DISCOVERED'),
  src("dutchycorp", "DutchyCorp Final Autoclaim", 'FAUCET', "https://autofaucet.dutchycorp.space/", "Up to ~71 cryptos via FaucetPay/direct", "Web", "Auto-faucet burning task tokens to claim many coins.", ["Pseudonymous operator; payout depends on site coin balances"], "FaucetPay effectively needed for cheapest exit", 'DISCOVERED'),
  src("faucetpay", "FaucetPay", 'FAUCET', "https://faucetpay.io/", "20+ cryptos (micro-wallet)", "Web", "Custodial micro-wallet collecting small faucet payouts.", ["Custodial \u2014 you don't hold keys; fake apps reported"], "Email sign-up; 2FA", 'DISCOVERED'),
  src("freebitcoin", "FreeBitco.in", 'FAUCET', "", "Was BTC", "Web", "Hourly-roll faucet 2013 until shutdown announced Dec 2025.", ["CLOSED: withdrawals frozen, balances stuck, domain erroring"], "Do not deposit or pay unlock scammers", 'CLOSED_DO_NOT_JOIN'),
  src("honeygain", "Honeygain", 'BANDWIDTH_COMPUTE', "https://www.honeygain.com/", "PayPal USD; gift cards/crypto via JumpTask", "PC / Android", "Shares unused bandwidth for business web-data traffic.", ["Proxyware IP exposure; high default minimum; Android via official APK only"], "Verified PayPal; devices you own only", 'DISCOVERED'),
  src("earnapp", "EarnApp (Bright Data)", 'BANDWIDTH_COMPUTE', "https://earnapp.com/", "PayPal / Wise / Amazon gift cards", "PC / Android", "Bandwidth-sharing app paying per active hour, capped monthly.", ["Low ceiling; proxyware IP exposure"], "Residential connection; ISP terms apply", 'DISCOVERED'),
  src("packetstream", "PacketStream", 'BANDWIDTH_COMPUTE', "https://packetstream.io/", "PayPal USD only", "PC / Android", "Residential proxy network paying per GB routed.", ["PayPal-only payout; traffic not guaranteed"], "One device per public IP", 'DISCOVERED'),
  src("traffmonetizer", "Traffmonetizer", 'BANDWIDTH_COMPUTE', "https://traffmonetizer.io/", "USDT from $10", "PC / Android / Docker", "Bandwidth-sharing for commercial traffic through your IP.", ["HIGH RISK: old domain registrar hold Nov 2026; SDK named in botnet disruption reports"], "Verify genuine domain; serious caution", 'DISCOVERED'),
  src("salad", "Salad", 'BANDWIDTH_COMPUTE', "https://salad.com/", "Salad Balance \u2192 PayPal, Venmo, gift cards, crypto", "PC (Windows)", "Rents idle GPU/CPU for AI/container jobs, mining fallback.", ["Balance is not cash; redemption markup; expires after inactivity"], "18+; strong GPU for best jobs", 'DISCOVERED'),
  src("grass", "Grass", 'BANDWIDTH_COMPUTE', "https://grass.io/", "Points now; GRASS token staking", "Extension / PC / Android", "DePIN bandwidth network for public-web data collection.", ["New joiners earn points with no promised value; heavy phishing"], "Wallet needed for claims; official dashboard only", 'DISCOVERED'),
  src("storj", "Storj", 'STORAGE_DEPIN_NODE', "https://www.storj.io/", "USDC on Ethereum, monthly", "PC / NAS (Docker)", "Rent spare disk + bandwidth to decentralized storage network.", ["Storj Labs Chapter 11 reported Jul 2026; pre-filing earnings frozen reported; held-back earnings"], "550GB+ disk, always-on, self-custody wallet", 'DISCOVERED'),
  src("sia", "Sia (hostd)", 'STORAGE_DEPIN_NODE', "https://sia.tech/", "Siacoin (SC)", "PC / Docker", "Storage marketplace: run hostd, set prices, on-chain contracts.", ["Must buy SC collateral upfront, lost if proofs fail; ~98% uptime expected"], "Port-forwarding; ~4TB HDD recommended", 'DISCOVERED'),
  src("filecoin", "Filecoin", 'STORAGE_DEPIN_NODE', "https://filecoin.io/", "FIL rewards / USDFC storage fees", "Server / Linux", "Storage-provider network sealing/proving client data.", ["Datacenter-scale hardware bar; FIL collateral locked; missed proofs penalized"], "Skilled operator; testnet first", 'DISCOVERED'),
  src("akash", "Akash Network", 'STORAGE_DEPIN_NODE', "https://akash.network/", "AKT (USDC option reported)", "Server / Linux / Homenode", "Decentralized cloud marketplace; providers bid for workloads.", ["Stake/deposit required; Kubernetes complexity; utilization not guaranteed"], "x86_64 Ubuntu; NVIDIA for GPU leases", 'DISCOVERED'),
  src("helium", "Helium", 'STORAGE_DEPIN_NODE', "https://www.helium.com/", "HNT", "Hotspot hardware + wallet app", "Wireless DePIN: IoT and Wi-Fi offload hotspots earn for data carried.", ["Proof-of-Coverage rewards retired Jul 2026 \u2014 unused hotspots earn ~nothing; hardware costs hundreds"], "Busy location essential; US-centric carrier deals", 'DISCOVERED'),
  src("render", "Render Network", 'STORAGE_DEPIN_NODE', "https://rendernetwork.com/", "RENDER token, weekly epochs", "PC (Windows/Linux)", "GPU node operators render 3D/AI jobs for creators.", ["Permissioned onboarding queue; work not guaranteed; volatile token"], "NVIDIA CUDA 6GB+ VRAM, 32GB+ RAM, Solana wallet", 'DISCOVERED'),
  src("mystnodes", "MystNodes (Mysterium)", 'STORAGE_DEPIN_NODE', "https://www.mystnodes.com/", "MYST on Polygon", "PC / Android / Pi / Docker", "Node sharing bandwidth for decentralized VPN/proxy network.", ["20% settlement fee; exit-node legal liability cannot be ruled out"], "Always-on residential connection; ISP rules", 'DISCOVERED'),
  src("swagbucks", "Swagbucks", 'GIFT_REWARDS', "https://www.swagbucks.com/", "PayPal USD, gift cards", "Web / Android / iOS", "Points for surveys, shopping, games, offers, receipts.", ["Small, slow earnings; screen-outs common"], "Region-limited; 18+ most regions", 'DISCOVERED'),
  src("inboxdollars", "InboxDollars", 'GIFT_REWARDS', "https://www.inboxdollars.com/", "PayPal USD, prepaid Visa, gift cards", "Web / Android / iOS", "Cash-balance rewards for surveys, offers, games, emails.", ["Higher/conflicting minimums; slow payout"], "US only, 18+; no VPN", 'DISCOVERED'),
  src("freecash", "Freecash", 'GIFT_REWARDS', "https://freecash.com/", "PayPal, bank, crypto, gift cards", "Web / Android / iOS", "Offerwall: game milestones, surveys, trials.", ["KYC selfie reported; withdrawal fees; app-store removal/reinstatement 2026"], "Region-dependent payouts", 'DISCOVERED'),
  src("kashkick", "KashKick", 'GIFT_REWARDS', "https://kashkick.com/", "PayPal, Venmo, gift cards, charity donation", "Web / Android / iOS", "Games, surveys, deals and cashback paying dollars (1 Kash = $1 reported), not points.", ["Deal offers can require spending; game rewards can pend for weeks"], "Eligibility/region NOT RECORDED — verify on official site", 'DISCOVERED'),
  src("fetch", "Fetch", 'GIFT_REWARDS', "https://fetch.com/", "Gift cards only", "Android / iOS / extension", "Points for scanning receipts and shopping.", ["Gift-cards-only; points expire after inactivity; purchase-data collection"], "US only reported", 'DISCOVERED'),
  src("pawns", "Pawns.app", 'GIFT_REWARDS', "https://pawns.app/", "PayPal/Venmo/bank/BTC/gift cards", "Android / iOS", "Former bandwidth app; now surveys/games/quests \u2014 internet sharing discontinued 2026.", ["Do not catalogue as passive bandwidth income; old guides stale"], "Active time required", 'DISCOVERED'),
  src("prolific", "Prolific", 'SURVEY_RESEARCH', "https://www.prolific.com/", "PayPal cash USD/GBP", "Web", "Academic/AI research studies with stated minimum hourly rate.", ["Waitlist; identity verification; study supply not guaranteed"], "18+; supported countries; PayPal required", 'DISCOVERED'),
  src("survey-junkie", "Survey Junkie", 'SURVEY_RESEARCH', "https://surveyjunkie.com/", "PayPal, bank, gift cards", "Web / Android / iOS", "Survey-only panel, cash out from $5 reported.", ["Frequent screen-outs; low effective hourly pay"], "US/CA/AU reported", 'DISCOVERED'),
  src("branded-surveys", "Branded Surveys", 'SURVEY_RESEARCH', "https://surveys.gobranded.com/", "PayPal, bank, gift cards", "Web / Android / iOS", "High-volume consumer survey panel.", ["Screen-outs; low effective hourly pay"], "US/CA/UK reported", 'DISCOVERED'),
  src("pinecone", "Pinecone Research", 'SURVEY_RESEARCH', "https://www.pineconeresearch.com/", "Gift cards / prepaid Visa", "Web / Android / iOS", "NielsenIQ-linked product/survey panel, few surveys.", ["Invite/limited membership; infrequent invites; minimum unconfirmed"], "Invite/profile/region dependent", 'DISCOVERED'),
  src("respondent", "Respondent", 'SURVEY_RESEARCH', "https://www.respondent.io/", "Gift card / virtual Visa USD", "Web", "Paid interviews, focus groups, usability studies.", ["Unpaid screeners; low selection rate; incentive fee reported"], "Professional profile helps", 'DISCOVERED'),
  src("usertesting", "UserTesting", 'SURVEY_RESEARCH', "https://www.usertesting.com/", "PayPal USD", "Web / Android / iOS", "Recorded think-aloud website/app tests.", ["Test volume unpredictable; mic/camera required"], "PayPal required; country demand varies", 'DISCOVERED'),
  src("dscout", "dscout", 'SURVEY_RESEARCH', "https://dscout.com/", "PayPal", "Android / iOS / Web", "Phone diary studies, video missions, interviews.", ["Application-based selection; payment after study closes"], "Mainly US/UK; smartphone camera required", 'DISCOVERED'),
  src("rakuten", "Rakuten", 'CASHBACK', "https://www.rakuten.com/", "PayPal, check, gift cards, points options", "Web / apps / extension", "Cash back at thousands of stores via shopping trips.", ["Quarterly payout only; tracking can fail with ad-blockers/VPN"], "US-focused", 'DISCOVERED'),
  src("topcashback", "TopCashback", 'CASHBACK', "https://www.topcashback.com/", "PayPal, Venmo, bank, gift cards", "Web / Android / iOS", "Shopping portal passing retailer commission as cash back.", ["Payable only after retailer approval, weeks/months"], "Region-specific sites", 'DISCOVERED'),
  src("ibotta", "Ibotta", 'CASHBACK', "https://ibotta.com/", "PayPal, bank, gift cards USD", "Android / iOS / Web", "Grocery/retail offers via receipt scan or linked loyalty.", ["$20 minimum; inactivity fee reported; offers added before shopping"], "US-focused retailers", 'DISCOVERED'),
  src("capital-one-shopping", "Capital One Shopping", 'CASHBACK', "https://capitaloneshopping.com/", "E-gift cards only", "Web / extension / apps", "Coupon testing and price comparison with gift-card rewards.", ["Not cash; extension reads shopping pages"], "Free to everyone, no Capital One account needed", 'DISCOVERED'),
  src("honey", "PayPal Honey", 'CASHBACK', "https://www.joinhoney.com/", "PayPal Rewards points / gift cards", "Browser extension", "Coupon-code finder with points on eligible offers.", ["Affiliate-attribution lawsuit controversy; extension privacy permissions"], "PayPal account may be required", 'DISCOVERED'),
  src("upside", "Upside", 'CASHBACK', "https://www.upside.com/", "Bank, gift cards USD", "Android / iOS", "Cash back on gas, groceries, dining locally.", ["Location/card data required; claim windows; rates vary"], "US participating locations", 'DISCOVERED'),
  src("befrugal", "BeFrugal", 'CASHBACK', "https://www.befrugal.com/", "PayPal, Venmo, Zelle, gift cards", "Web", "Cashback/coupon portal, thousands of stores.", ["Payout after retailer confirmation; tracking failures possible"], "US-focused", 'DISCOVERED'),
  src("lolli", "Lolli", 'CASHBACK', "https://lolli.com/", "Bitcoin cashback (sats) / USD where available", "Extension / Web / app", "Shopping cashback credited in Bitcoin after confirmation.", ["Requires spending; rewards can take up to 90 days; custodial until withdrawal"], "Activate offer before purchase; region unconfirmed", 'DISCOVERED'),
  src("mistplay", "Mistplay", 'PLAY_AND_EARN', "https://www.mistplay.com/", "Gift cards", "Android / iOS", "Play listed mobile games, earn units, redeem gift cards.", ["Small/slow earnings; region-locked catalogs"], "18+, select countries", 'DISCOVERED'),
  src("axie", "Axie Infinity", 'PLAY_AND_EARN', "https://axieinfinity.com/", "AXS/SLP tokens, NFT sales", "Android / iOS / PC / Mac", "NFT creature battler; battle SLP rewards ended Jan 2026, prizes to top-ranked.", ["Token volatility; free starters cannot earn reported; multi-accounting = ban"], "Ronin wallet required", 'DISCOVERED'),
  src("gods-unchained", "Gods Unchained", 'PLAY_AND_EARN', "https://godsunchained.com/", "GODS token, NFT card sales", "PC", "Free-to-play trading-card game; ranked wins share capped daily pool.", ["Tiny per-player rewards; delisting/liquidity risk reported"], "Immutable wallet for token features", 'DISCOVERED'),
  src("splinterlands", "Splinterlands", 'PLAY_AND_EARN', "https://splinterlands.com/", "SPS, DEC tokens, NFT sales/rentals", "Web", "Long-running auto-battler card game on Hive.", ["Paid Spellbook required for token earning; rewards staked, slow unstake"], "Free account to play", 'DISCOVERED'),
  src("pixels", "Pixels", 'PLAY_AND_EARN', "https://pixels.xyz/", "PIXEL token, NFT sales", "Web / PC browser", "Farming/social sim with task-board and event rewards.", ["Withdrawal reputation-gated; spenders favored; token volatility"], "Ronin wallet to withdraw", 'DISCOVERED'),
  src("big-time", "Big Time", 'PLAY_AND_EARN', "https://bigtime.gg/", "BIGTIME token, NFT sales", "PC (Windows)", "Free-to-play action RPG; token drops only with charged Hourglass NFT.", ["No Hourglass = no drops; rarity skews earnings"], "Restricted-country list; Open Loot account", 'DISCOVERED'),
  src("coinbase-learn", "Coinbase Learning Rewards", 'LEARN_TO_EARN', "", "None currently", "Web / app", "Learn & Earn program ended 27 May 2025 per Coinbase Help.", ["CLOSED: sites claiming new Coinbase quiz rewards are suspect/phishing"], "No new eligibility", 'CLOSED_DO_NOT_JOIN'),
  src("binance-learn", "Binance Learn & Earn", 'LEARN_TO_EARN', "https://www.binance.com/", "Featured token / vouchers, campaign-dependent", "Web / app", "Rotating Academy lesson-and-quiz campaigns.", ["KYC; region-locked, not for US on global Binance; first-come caps"], "Verified eligible users only", 'DISCOVERED'),
  src("cmc-learn", "CoinMarketCap Learn & Earn", 'LEARN_TO_EARN', "https://coinmarketcap.com/", "Project tokens/NFTs, campaign-dependent", "Web / app", "Rotating video-plus-quiz campaigns; intermittent.", ["Region-locked incl. US exclusion reported; caps; delays"], "Account; 100% quiz score", 'DISCOVERED'),
  src("kucoin-learn", "KuCoin Learn & Earn", 'LEARN_TO_EARN', "https://www.kucoin.com/", "USDT / tokens / tickets, campaign-dependent", "Web / app", "Content-and-quiz campaigns, sometimes added tasks.", ["KYC; US/Canada restrictions reported; some tasks require trading"], "Verified users only", 'DISCOVERED'),
  src("bybit-learn", "Bybit Learn / Read-to-Earn", 'LEARN_TO_EARN', "https://www.bybit.com/", "USDT coupons / small airdrops", "Web / app", "Short courses with quizzes and claimable pools.", ["Region-locked, US restricted reported; pool exhaustion"], "Bybit account; claim in window", 'DISCOVERED'),
  src("coingecko-candy", "CoinGecko Learn & Earn / Candy", 'LEARN_TO_EARN', "https://www.coingecko.com/", "Candy points for perks", "Web / app", "Education campaigns tied to Candy loyalty points.", ["Points are perks, not cash/crypto by default"], "Free account reported", 'DISCOVERED'),
  src("lido", "Lido", 'STAKING_YIELD_DISCOVERY', "https://lido.fi/", "stETH/wstETH + variable rewards", "Web dApp, Ethereum", "Liquid staking: ETH represented by transferable receipt token.", ["Smart-contract, slashing, depeg, withdrawal-queue risk; no guaranteed return"], "Self-custody wallet + ETH", 'DISCOVERED'),
  src("rocket-pool", "Rocket Pool", 'STAKING_YIELD_DISCOVERY', "https://rocketpool.net/", "rETH + variable rewards", "Web dApp, Ethereum", "Decentralized liquid staking via permissionless node operators.", ["Smart-contract, slashing, liquidity/depeg risk"], "Self-custody wallet + ETH", 'DISCOVERED'),
  src("eigenlayer", "EigenLayer", 'STAKING_YIELD_DISCOVERY', "https://eigenlayer.xyz/", "Variable restaking rewards", "Web dApp, Ethereum", "Restaking staked ETH/LSTs to secure additional services.", ["Compounded slashing risk; withdrawal delay; rewards not guaranteed"], "Self-custody wallet with ETH/LSTs", 'DISCOVERED'),
  src("marinade", "Marinade Finance", 'STAKING_YIELD_DISCOVERY', "https://marinade.finance/", "mSOL / native SOL rewards", "Web dApp, Solana", "Solana native and liquid staking across validators.", ["Smart-contract, depeg/liquidity risk; unstake timing varies"], "Self-custody Solana wallet + SOL", 'DISCOVERED'),
  src("jito", "Jito", 'STAKING_YIELD_DISCOVERY', "https://jito.network/", "JitoSOL + variable rewards", "Web dApp, Solana", "Solana liquid staking incorporating MEV-related revenue.", ["MEV variability, depeg, redemption-delay risk"], "Self-custody Solana wallet + SOL", 'DISCOVERED'),
  src("etherfi", "ether.fi", 'STAKING_YIELD_DISCOVERY', "https://ether.fi/", "eETH/weETH + variable rewards", "Web dApp, Ethereum", "Liquid staking/restaking issuing receipt tokens.", ["Smart-contract, slashing, restaking, depeg risk"], "Self-custody wallet + ETH", 'DISCOVERED'),
  src("defillama-yields", "DefiLlama Yields", 'STAKING_YIELD_DISCOVERY', "https://defillama.com/", "None \u2014 discovery/data only", "Web", "Analytics listing DeFi yield pools by chain and TVL.", ["Listing is not endorsement; headline yields can mislead; lookalike domains"], "No account for core dashboards", 'DISCOVERED'),
  src("airdrops-io", "Airdrops.io", 'AIRDROP_DISCOVERY', "https://airdrops.io/", "None from tracker", "Web", "Directory of latest/upcoming/potential airdrops with guides.", ["Scam-airdrop warning: verify on official channels, never enter seed phrase"], "Browsing free; campaign eligibility varies", 'DISCOVERED'),
  src("airdropalert", "AirdropAlert", 'AIRDROP_DISCOVERY', "https://airdropalert.com/", "None from tracker", "Web", "Airdrop aggregator since 2017 with guides and newsletter.", ["Sponsored listings may not be clearly labelled; verify claim links"], "Browsing free", 'DISCOVERED'),
  src("bankless-claimables", "Bankless Claimables", 'AIRDROP_DISCOVERY', "https://bankless.com/", "None from tracker", "Web", "Wallet-address scanner for unclaimed allocations.", ["Only paste public address; never sign blindly or enter seed phrase"], "Public wallet address for scan", 'DISCOVERED'),
  src("cryptorank-drophunting", "CryptoRank Drophunting", 'AIRDROP_DISCOVERY', "https://cryptorank.io/", "None from tracker", "Web", "Drop-hunting dashboard: confirmed/potential activities by cost/time.", ["Potential = no official token confirmation; tasks may cost gas with no payout"], "Browsing free; paid plans exist", 'DISCOVERED'),
  src("defillama-airdrops", "DefiLlama Airdrops", 'AIRDROP_DISCOVERY', "https://defillama.com/", "None from tracker", "Web", "Tokenless-protocol tracking for airdrop discovery.", ["Tokenless listing does not imply a future airdrop"], "No account for core data", 'DISCOVERED'),
  src("cmc-airdrops", "CoinMarketCap Airdrops", 'AIRDROP_DISCOVERY', "https://coinmarketcap.com/", "None from tracker", "Web / app", "Airdrop campaign browsing on market-data site.", ["Region/KYC/exchange requirements may apply; verify official links"], "Account sometimes required", 'DISCOVERED'),
  src("brave-rewards", "Brave Rewards", 'BROWSER_REWARDS', "https://brave.com/", "BAT token", "Brave browser desktop/Android", "Opt-in Brave Ads earn BAT to connected payout account.", ["KYC with custodial payout; region-locked options; token volatile"], "Enable Rewards + connect payout account", 'DISCOVERED'),
  src("microsoft-rewards", "Microsoft Rewards (Edge/Bing)", 'BROWSER_REWARDS', "https://www.microsoft.com/", "Points \u2192 gift cards/sweepstakes", "Edge / Bing / Xbox", "Points for searches, daily activities, Microsoft/Xbox activity.", ["Region-locked catalogs; points expire; automated searching prohibited"], "Microsoft account + enrollment", 'DISCOVERED'),
  src("gener8", "Gener8", 'BROWSER_REWARDS', "https://gener8ads.com/", "Points \u2192 vouchers/gift cards", "Browser / extension / app", "Rewards Mode shares browsing-data value back as points.", ["Data-sharing trade-off is the product; points have no monetary value"], "18+; account required", 'DISCOVERED'),
  src("slice", "Slice", 'BROWSER_REWARDS', "https://addslice.com/", "Slices \u2192 Bitcoin Lightning/PayPal/gift cards", "Browser extension", "Extension shows curated ads, credits Slices from ad revenue.", ["Ad injection/permissions; withdrawal reliability UNCONFIRMED"], "Account; phone verification reported", 'UNCONFIRMED'),
  src("opera-rewards", "Opera Rewards Points", 'BROWSER_REWARDS', "", "Formerly Opera Points", "Opera Mini/Android", "Browsing-points program; redemption for cash ended Apr 2026.", ["CLOSED redemption; successor region-locked"], "Old points no longer redeemable", 'CLOSED_DO_NOT_JOIN'),
  src("upwork", "Upwork", 'FREELANCE_GIG', "https://www.upwork.com/", "USD/fiat via bank/PayPal/Payoneer", "Web / iOS / Android", "Clients post jobs; freelancers propose for hourly/fixed contracts.", ["Service fee up to 15%; proposals cost Connects; high competition"], "Tax/payment verification to withdraw", 'DISCOVERED'),
  src("fiverr", "Fiverr", 'FREELANCE_GIG', "https://www.fiverr.com/", "USD via PayPal/Payoneer/bank", "Web / iOS / Android", "Publish fixed-price Gig packages buyers order directly.", ["Flat 20% seller fee; earnings clearing period"], "Free to list; identity/tax verification may apply", 'DISCOVERED'),
  src("freelancer", "Freelancer.com", 'FREELANCE_GIG', "https://www.freelancer.com/", "Fiat via PayPal/Payoneer/Skrill/bank", "Web / iOS / Android", "Bidding marketplace plus contests.", ["10% fee; limited free bids; contest work may be unpaid"], "Identity verification before withdrawal", 'DISCOVERED'),
  src("toptal", "Toptal", 'FREELANCE_GIG', "https://www.toptal.com/", "USD via Toptal Pay/bank", "Web", "Screened talent network for experienced specialists.", ["Rigorous screening, top ~3% accepted; no guaranteed match"], "Experienced professionals only", 'DISCOVERED'),
  src("contra", "Contra", 'FREELANCE_GIG', "https://contra.com/", "Fiat via bank/PayPal/Payoneer", "Web", "Commission-free portfolio/invoicing network for independents.", ["Per-payment fees on free plan; smaller marketplace"], "Payout/tax setup required", 'DISCOVERED'),
  src("peopleperhour", "PeoplePerHour", 'FREELANCE_GIG', "https://www.peopleperhour.com/", "GBP/USD/EUR via bank/PayPal/Payoneer", "Web / iOS / Android", "UK/Europe-leaning hourly projects and fixed-price Offers.", ["Tiered fees up to 20%; clearing period"], "Application/profile review", 'DISCOVERED'),
  src("youtube-partner", "YouTube Partner Program", 'CONTENT', "https://www.youtube.com/", "Fiat via AdSense; memberships/Super Chat", "Web / apps / TV", "Ad-revenue sharing plus fan funding for eligible channels.", ["Approval required; strikes can demonetize; thresholds rising Feb 2027"], "1,000 subs + watch-hour/Shorts thresholds; AdSense", 'DISCOVERED'),
  src("twitch", "Twitch Affiliate / Partner", 'CONTENT', "https://www.twitch.tv/", "Fiat; subscriptions, Bits, ads", "Web / apps / console", "Livestreaming monetization: subs, Bits, ads.", ["Approval/invite path; discoverability difficult"], "Affiliate thresholds + 2FA", 'DISCOVERED'),
  src("tiktok-rewards", "TikTok Creator Rewards / LIVE", 'CONTENT', "https://www.tiktok.com/", "Local fiat; LIVE gifts convert under TikTok rules", "iOS / Android / Web", "Video rewards program plus LIVE gifting where available.", ["Region-locked to a small country list; approval required"], "18+, 10k followers, 100k views/30d for Rewards", 'DISCOVERED'),
  src("patreon", "Patreon", 'CONTENT', "https://www.patreon.com/", "Fiat via bank/PayPal/Payoneer", "Web / iOS / Android", "Membership tiers and digital-product sales from supporters.", ["10% platform fee + processing; bring your own audience"], "No follower minimum; tax/payment setup", 'DISCOVERED'),
  src("substack", "Substack", 'CONTENT', "https://substack.com/", "Fiat via Stripe", "Web / iOS / Android", "Newsletter/podcast/video with optional paid subscriptions.", ["10% + Stripe fees; bring your own audience"], "Stripe-supported country for paid subs", 'DISCOVERED'),
  src("medium-partner", "Medium Partner Program", 'CONTENT', "https://medium.com/", "Fiat via Stripe", "Web / iOS / Android", "Share of member reading revenue for member-only stories.", ["Paid membership required; opaque payout formula"], "18+, paid membership, supported country", 'DISCOVERED'),
  src("kofi", "Ko-fi", 'CONTENT', "https://ko-fi.com/", "Fiat direct to PayPal/Stripe", "Web", "Tip jar plus memberships/shop/commissions.", ["Platform fees by plan + processor fees; bring your own audience"], "Own PayPal or Stripe account", 'DISCOVERED'),
  src("amazon-associates", "Amazon Associates", 'AFFILIATE', "https://affiliate-program.amazon.com/", "Fiat direct deposit/gift card/check", "Web", "Amazon affiliate program for product links.", ["Reviewed after 3 qualifying sales/180 days; 24h cookie; low rates"], "Original-content site/app or qualifying social account", 'DISCOVERED'),
  src("awin", "Awin", 'AFFILIATE', "https://www.awin.com/", "Fiat via bank/Payoneer", "Web", "Global affiliate network; absorbed ShareASale in 2025.", ["Per-merchant approval; payout after advertiser validation"], "Publisher site/audience normally required", 'DISCOVERED'),
  src("cj-affiliate", "CJ Affiliate", 'AFFILIATE', "https://www.cj.com/", "Fiat via direct deposit/Payoneer/check", "Web", "Affiliate network for large retail/travel/finance brands.", ["Per-advertiser approval; dormant-account fees reported"], "Active website/content channel expected", 'DISCOVERED'),
  src("impact", "impact.com", 'AFFILIATE', "https://impact.com/", "Fiat via bank/PayPal", "Web", "Partnership platform: per-brand affiliate/creator programs.", ["Per-brand approval; maintenance fee if unpaid 6 months reported"], "Free partner account; brand approval each", 'DISCOVERED'),
  src("rakuten-advertising", "Rakuten Advertising", 'AFFILIATE', "https://rakutenadvertising.com/", "Fiat via PayPal/direct deposit/check", "Web", "Affiliate network for premium retail/fashion/travel brands.", ["Per-advertiser approval; slow payout; migration reported unconfirmed"], "Publisher account per regional network", 'DISCOVERED'),
  src("clickbank", "ClickBank", 'AFFILIATE', "https://www.clickbank.com/", "Fiat via direct deposit/Payoneer/wire/check", "Web", "Digital-product marketplace with seller-set commissions.", ["Product quality varies; high refund risk in niches; dormancy fees"], "Free affiliate account; tax/payment setup", 'DISCOVERED'),
  src("shareasale", "ShareASale", 'AFFILIATE', "", "None \u2014 migrated to Awin", "Web (notice)", "Former affiliate network closed 6 Oct 2025, migrated to Awin.", ["CLOSED: any listing as joinable network is outdated"], "Do not join; use Awin if eligible", 'CLOSED_DO_NOT_JOIN'),
  src("zora", "Zora", 'SOCIAL_FI', "https://zora.co/", "Creator/content coins on Base; trading-fee share", "Web / mobile web", "Posts/profiles become tradable creator coins.", ["HIGH VOLATILITY/speculative; activity down sharply from peak; regulatory risk"], "EVM wallet required", 'DISCOVERED'),
  src("farcaster", "Farcaster", 'SOCIAL_FI', "https://farcaster.xyz/", "No native payout; third-party tips/tokens unconfirmed", "Web/mobile clients", "Decentralized social protocol with third-party clients/mini-apps.", ["Monetization is third-party, not protocol; small user base; storage fees"], "Farcaster ID/wallet + client account", 'DISCOVERED'),
  src("lens", "Lens Protocol", 'SOCIAL_FI', "https://lens.xyz/", "No native payout; app-level paid follows/collects/tips", "Web/mobile clients", "On-chain social graph usable by multiple apps.", ["Speculative; fragmented app monetization; small audience"], "Lens account/wallet required", 'DISCOVERED'),
  src("deso", "DeSo", 'SOCIAL_FI', "https://deso.org/", "DESO + per-creator coins", "Web / mobile clients", "Social blockchain with creator coins per profile.", ["VERY HIGH VOLATILITY; low adoption; liquidity unconfirmed"], "Wallet/account required", 'DISCOVERED'),
  src("friendtech", "Friend.tech", 'SOCIAL_FI', "", "None reliable", "Web (legacy)", "Former SocialFi keys app; control burned Sep 2024, development ended.", ["CLOSED in practice: fees/features frozen, token down ~98% from peak"], "Do not join or deposit", 'CLOSED_DO_NOT_JOIN'),
];

export interface EarningSourcesSummary {
  total: number;
  joinableByOwner: number;
  closedDoNotJoin: number;
  unconfirmed: number;
  verified: number;
  byCategory: Record<string, number>;
}

export function earningSourcesSummary(): EarningSourcesSummary {
  const byCategory: Record<string, number> = {};
  for (const s of EARNING_SOURCES) {
    byCategory[s.category] = (byCategory[s.category] ?? 0) + 1;
  }
  return {
    total: EARNING_SOURCES.length,
    joinableByOwner: EARNING_SOURCES.filter((s) => s.state === 'DISCOVERED').length,
    closedDoNotJoin: EARNING_SOURCES.filter((s) => s.state === 'CLOSED_DO_NOT_JOIN').length,
    unconfirmed: EARNING_SOURCES.filter((s) => s.state === 'UNCONFIRMED').length,
    // Derived, never hardcoded: a future VERIFIED entry must move this.
    verified: EARNING_SOURCES.filter((s) => (s.state as string) === 'VERIFIED').length,
    byCategory,
  };
}

/** Bot prepare gate: a candidate may be PREPARED for owner review
 *  only with provenance and an official link; guaranteed-return
 *  shapes are refused. PREPARED is terminal — the owner joins
 *  himself; there is no joined state in this registry. */
export function prepareEarningCandidate(input: {
  name: string;
  officialUrl: string;
  provenance: string;
  claimsGuaranteedReturn?: boolean;
}): { ok: true; state: 'PREPARED' } | { ok: false; reason: string } {
  if (!input.name.trim()) return { ok: false, reason: 'Name required.' };
  if (!input.provenance.trim()) {
    return { ok: false, reason: 'Provenance required — no source, no candidate.' };
  }
  if (input.claimsGuaranteedReturn) {
    return { ok: false, reason: 'Guaranteed-return shape flagged — never catalogued.' };
  }
  let url: URL;
  try {
    url = new URL(input.officialUrl);
  } catch {
    return { ok: false, reason: 'Official URL must parse.' };
  }
  if (url.protocol !== 'https:') return { ok: false, reason: 'Official URL must be https.' };
  if (/[?&](ref|referral|aff|invite)=/i.test(input.officialUrl)) {
    return { ok: false, reason: 'Referral links are never catalogued — official homepage only.' };
  }
  return { ok: true, state: 'PREPARED' };
}
