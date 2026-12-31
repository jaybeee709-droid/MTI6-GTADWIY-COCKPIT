/**
 * Research Dec 29-30, 2026 — Lane D warnings / AVOID catalog.
 *
 * CATALOG ONLY. Nothing here is wired or connected: no fetch, no
 * signup, no key, no wallet, no claim, no recovery route, no trade.
 * Every entry is DISCOVERED from the Dec 30 research queue and is
 * NOT verified, NOT connected, and NOT supported. DISCOVERED !=
 * VERIFIED != SUPPORTED != TRANSACTIONALLY_AUTHORIZED. UNKNOWN is
 * never zero. Unhooked entries stay faded and inert: readable,
 * tappable only to explain the warning, never paper/alert/bot/
 * analysis/execution.
 *
 * OWNER-FACING LEAD RULE: every entry leads with
 * "Not us — only if you hold it" so a warning never reads as MTI6
 * or the owner holding the asset/account. For software/feed items
 * the lead adds "or run/use it"; the not-us lead still comes first.
 */

export const RESEARCH30_WARNINGS_CAN_EXECUTE = false as const;
export const RESEARCH30_WARNINGS_DATE = '2026-12-30' as const;
export const RESEARCH30_WARNINGS_SOURCE_WINDOW = '2026-12-29..2026-12-30' as const;
export const RESEARCH30_WARNINGS_WIRED = false as const;
export const RESEARCH30_NOT_US_LEAD = 'Not us — only if you hold it' as const;

export type Research30Category = 'WARNING' | 'AVOID';

/** Catalog state only — never a live/connected/verified claim. */
export type Research30State = 'NOT_CONNECTED';

export interface Research30WarningEntry {
  id: string;
  name: string;
  category: Research30Category;
  state: Research30State;
  /** Must start with RESEARCH30_NOT_US_LEAD. Rendered first. */
  lead: string;
  /** Plain truth as researched Dec 29-30; DISCOVERED, not verified. */
  truth: string;
  flags: readonly string[];
  /** Source copied from the Dec 30 research queue, or UNKNOWN. */
  sourceUrl: string;
  /** Event/report date, or the source window when no exact date. */
  dated: string;
  /** Earliest hard date that matters, or null. */
  deadline: string | null;
  nextStep: string;
  /** Bright only when wired/working — nothing here is, so all faded. */
  faded: boolean;
  /** Inert = no paper, alerts, bots, analysis, signup, or execution. */
  inert: boolean;
  canExecute: false;
}

const base = { state: 'NOT_CONNECTED', faded: true, inert: true, canExecute: false } as const;
const W = '2026-12-29..2026-12-30';

export const RESEARCH30_WARNINGS: readonly Research30WarningEntry[] = [
  // ---- Warnings Dec 29-30 ------------------------------------------
  {
    ...base,
    id: 'bittensor-tao-halt',
    name: 'Bittensor TAO exploit — network resumed after halt (Dec 30 reporting)',
    category: 'WARNING',
    lead: 'Not us — only if you hold it: Bittensor TAO incident confirmed (~230k TAO) and the network resumed after an ~11h halt per Dec 30 reporting; verify your exchange individually and send nothing for recovery.',
    truth:
      'Per Dec 30, 2026 pasted reporting (named as reporting, not a canonical verified record): incident confirmed, ~230k TAO exploit, and the network resumed after an ~11h halt — the chain is NOT claimed halted now. Exchange restrictions vary and must be verified individually, exchange by exchange, before any deposit, withdrawal, or trade. Recovery offers must be authenticated independently via official channels reached direct; do not send TAO for recovery. MTI6 is NOT_CONNECTED to TAO/Bittensor and makes no automatic transactions.',
    flags: ['INCIDENT_CONFIRMED_PER_REPORTING', 'APPROX_230K_TAO_EXPLOIT', 'NETWORK_RESUMED_AFTER_APPROX_11H_HALT', 'EXCHANGE_RESTRICTIONS_VERIFY_INDIVIDUALLY', 'RECOVERY_AUTHENTICATE_INDEPENDENTLY', 'NO_AUTOMATIC_TRANSACTIONS', 'DO_NOT_SEND', 'RECOVERY_AVOID', 'VERIFICATION_PENDING_NOT_CANONICAL_VERIFIED', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN',
    dated: '2026-12-30',
    deadline: null,
    nextStep: 'Catalog only, NOT_CONNECTED. Verify current network/exchange status from official Bittensor and each exchange individually before showing as current; authenticate any recovery offer independently; no automatic transactions, never route to a recovery service.',
  },
  {
    ...base,
    id: 'cexio-paused',
    name: 'CEX.IO deposits/withdrawals paused — cause UNKNOWN',
    category: 'WARNING',
    lead: 'Not us — only if you hold it: CEX.IO paused deposits/withdrawals; deposit nothing there.',
    truth:
      'Deposits/withdrawals paused Dec 29 08:23 UTC and still open Dec 30 07:00 UTC. Cause UNKNOWN; no confirmed theft in research. EEA was already withdrawal-only. Deposit nothing until an official all-clear is verified. Verification-pending: not a canonical verified record.',
    flags: ['PAUSED', 'CAUSE_UNKNOWN', 'NO_CONFIRMED_THEFT', 'DEPOSIT_NOTHING', 'VERIFICATION_PENDING_NOT_CANONICAL_VERIFIED', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'https://www.cryptocodes.eu/news/cex-io-withdrawals-paused-is-my-money-safe-30-december-2026',
    dated: '2026-12-29',
    deadline: null,
    nextStep: 'Catalog only. Re-verify status/cause from official CEX.IO channels before showing as current; recovery/claim impersonators are AVOID.',
  },
  {
    ...base,
    id: 'us-single-stock-perps-stay',
    name: 'US single-stock perps — SDNY stay',
    category: 'WARNING',
    lead: 'Not us — only if you hold it: US single-stock perps were stayed Dec 29; Bitnomial/NinjaTrader entry stays faded pending appeal.',
    truth:
      'SDNY preliminary injunction Dec 29 staying CFTC approvals (Kalshi / Coinbase Derivatives / Bitnomial), compliance ~Jan 5 2027, appeal planned. Secondary reporting only — the court order itself still needs verification. NinjaTrader/Bitnomial single-stock perp entry is faded/inert pending appeal; never paper-traded or shown as available.',
    flags: ['SDNY_STAY', 'SECONDARY_REPORTING_VERIFY_ORDER', 'APPEAL_PENDING', 'FADED_INERT_PENDING_APPEAL', 'NEVER_PAPER', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'https://www.analyticsinsight.net/cryptocurrency-analytics-insight/us-judge-blocks-kalshi-and-coinbase-stock-perpetuals-cftc-2026',
    dated: '2026-12-29',
    deadline: '2027-01-05',
    nextStep: 'Catalog only. Verify the SDNY order and any appeal outcome from primary sources before changing the faded state.',
  },
  {
    ...base,
    id: 'initia-sunset-no-claim-link',
    name: 'Initia L1 sunset — no claim link yet',
    category: 'WARNING',
    lead: 'Not us — only if you hold it: Initia is sunsetting and there is no claim link yet; any claim link now is fake.',
    truth:
      'Initia L1 sunset announced Dec 29 after ~$6.8M across 3 exploits. INIT 1:1 migration claims to Ethereum hoped late Jan 2027; no claim link exists yet, so any claim link circulating now is fake. Shortfall cover was not paid in research. Verification-pending: not a canonical verified record.',
    flags: ['SUNSET', 'NO_CLAIM_LINK_YET', 'ANY_CLAIM_LINK_NOW_FAKE', 'SHORTFALL_COVER_NOT_PAID', 'VERIFICATION_PENDING_NOT_CANONICAL_VERIFIED', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'https://www.theblock.co/news/ecosystems/2026-12-29-initia-sunsets-blockchain-losing-6-8-million-string-exploits-migrates-token-ethereum-457994',
    dated: '2026-12-29',
    deadline: null,
    nextStep: 'Catalog only. Only an official Initia claim announcement, verified at claim time, may replace the no-link warning; claim impersonators are AVOID.',
  },
  {
    ...base,
    id: 'save-shutdown-deadlines',
    name: 'Save (ex-Solend) shutdown deadlines',
    category: 'WARNING',
    lead: 'Not us — only if you hold it: Save is shutting down; repay by Jan 12 2027 and withdraw via the official site by Mar 1 2027.',
    truth:
      'Save (ex-Solend) shutdown announced Dec 29. Repay by Jan 12 2027; withdraw via the official site by Mar 1 2027, after which recovery is on-chain only. Use the official site only — impersonator withdrawal/claim pages are AVOID. Verification-pending: not a canonical verified record.',
    flags: ['SHUTDOWN', 'REPAY_BY_2027-01-12', 'WITHDRAW_OFFICIAL_BY_2027-03-01', 'THEN_ON_CHAIN_ONLY', 'VERIFICATION_PENDING_NOT_CANONICAL_VERIFIED', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'https://bitcoinvalues.net/save-shutdown-deadlines-jan-12-mar-1/',
    dated: '2026-12-29',
    deadline: '2027-01-12',
    nextStep: 'Catalog only. Verify the official Save site/deadlines from a primary source before any owner-facing deadline reminder is armed.',
  },
  {
    ...base,
    id: 'brasil-bitcoin-drain',
    name: 'Brasil Bitcoin — reported drain, platform suspended (verification-pending)',
    category: 'WARNING',
    lead: 'Not us — only if you hold it: Brasil Bitcoin was drained and suspended; send no deposits to saved addresses.',
    truth:
      'Reported Dec 29 as a confirmed drain: platform suspended after ~$6.6-6.7M across 15 chains (tracker estimate), including deposits made after the drain began. Do not deposit to any saved Brasil Bitcoin address. Verification-pending: not a canonical verified record.',
    flags: ['REPORTED_DRAIN', 'PLATFORM_SUSPENDED', 'NO_DEPOSITS_TO_SAVED_ADDRESSES', 'TRACKER_ESTIMATE', 'VERIFICATION_PENDING_NOT_CANONICAL_VERIFIED', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN',
    dated: '2026-12-29',
    deadline: null,
    nextStep: 'Catalog only. Recovery impersonators are AVOID; any status change needs an official/primary source.',
  },
  {
    ...base,
    id: 'pulse-wallet-mpc-drained',
    name: 'Pulse Wallet MPC drained',
    category: 'WARNING',
    lead: 'Not us — only if you hold it: Pulse Wallet MPC wallets were drained Dec 25-29; only relevant if you use Pulse social/MPC.',
    truth:
      'Pulse Wallet MPC drained Dec 25-29: 1,818 wallets, ~$88k floor, preliminary figures. Only relevant to Pulse social/MPC users; figures are a floor, not a final total (UNKNOWN beyond the floor, never zero).',
    flags: ['MPC_DRAINED', '1818_WALLETS', 'PRELIMINARY_FLOOR', 'ONLY_IF_PULSE_MPC_USER', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN',
    dated: '2026-12-29',
    deadline: null,
    nextStep: 'Catalog only. Recovery impersonators are AVOID; final loss figures need a primary source.',
  },
  {
    ...base,
    id: 'coinbase-own-money-loss',
    name: 'Coinbase $87.5M loss — own money, customers unaffected per Coinbase',
    category: 'WARNING',
    lead: 'Not us — only if you hold it: Coinbase reported an estimated $87.5M loss of its own money Dec 25; customer funds unaffected per Coinbase.',
    truth:
      'Coinbase Dec 25 loss estimated $87.5M of its own money; customer funds unaffected per Coinbase. That customer-funds statement is attributed to Coinbase, not independently verified in research. MTI6 holds nothing there and Coinbase stays parked/not connected.',
    flags: ['OWN_MONEY_LOSS_ESTIMATE', 'CUSTOMER_UNAFFECTED_PER_COINBASE', 'ATTRIBUTED_NOT_INDEPENDENTLY_VERIFIED', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN',
    dated: '2026-12-25',
    deadline: null,
    nextStep: 'Catalog only. No action; do not use emailed links or recovery/claim impersonators referencing this loss.',
  },
  {
    ...base,
    id: '21shares-teth-tsol-tdog-closing',
    name: '21shares TETH / TSOL / TDOG closing',
    category: 'WARNING',
    lead: 'Not us — only if you hold it: 21shares TETH, TSOL and TDOG stop trading Jan 28 2027, cash redemption Feb 4 2027.',
    truth:
      '21shares closing US crypto ETFs (source headline: nine closing); the named three here — TETH, TSOL, TDOG — last trade Jan 28 2027 with cash redemption Feb 4 2027 and no exit between those dates. MTI6 has no feed/account for them; catalog record only, no price shown (UNKNOWN, never zero).',
    flags: ['CLOSING', 'LAST_TRADE_2027-01-28', 'CASH_REDEMPTION_2027-02-04', 'NO_EXIT_BETWEEN', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'https://coinbrief24.com/news/21shares-is-closing-nine-us-crypto-etfs-teth-tsol-and-tdog-stop-trading-jan-28/',
    dated: W,
    deadline: '2027-01-28',
    nextStep: 'Catalog only. Verify closing terms from the official 21shares notice before any owner-facing deadline reminder is armed.',
  },
  {
    ...base,
    id: 'ais-coverage-shrink-2027',
    name: 'AIS coverage shrink Jan 1 2027',
    category: 'WARNING',
    lead: 'Not us — only if you hold it or run/use it: AIS coverage shrinks Jan 1 2027; do not carry pre-2027 coverage counts forward.',
    truth:
      'AISHub leaves the Open Waters API Jan 1 2027 and aisstream.io ends Dec 31 2026. Any AIS coverage count from before 2027 is stale after the shrink and must not be carried forward as current coverage. Verification-pending: not a canonical verified record.',
    flags: ['COVERAGE_SHRINK_2027-01-01', 'AISHUB_LEAVES_OPEN_WATERS', 'AISSTREAM_ENDS_2026-12-31', 'PRE_2027_COUNTS_STALE', 'VERIFICATION_PENDING_NOT_CANONICAL_VERIFIED', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'https://github.com/openwatersio/aiscast/issues/520',
    dated: W,
    deadline: '2027-01-01',
    nextStep: 'Catalog only. Any AIS lane must re-measure coverage after Jan 1 2027 with a dated probe before showing a count.',
  },
  {
    ...base,
    id: 'cisa-kev-2026-12-29',
    name: 'CISA KEV v2026.12.29 — +4 due Jan 1 2027',
    category: 'WARNING',
    lead: 'Not us — only if you hold it or run/use it: CISA KEV added 4 entries due Jan 1 2027; only relevant if you run those products.',
    truth:
      'CISA Known Exploited Vulnerabilities catalog v2026.12.29: 1,874 entries, +4 on Dec 29 (CVE-2026-161211, CVE-2020-15175, CVE-2026-52728, CVE-2026-149358), remediation due Jan 1 2027. Only relevant if the owner runs the affected products; MTI6 does not claim exposure either way.',
    flags: ['KEV_V2026_12_29', 'PLUS_4_DUE_2027-01-01', 'ONLY_IF_RUNS_AFFECTED_PRODUCTS', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN',
    dated: '2026-12-29',
    deadline: '2027-01-01',
    nextStep: 'Catalog only. Check affected products against owner devices/software before surfacing as an action; no patch is applied by MTI6.',
  },
  {
    ...base,
    id: 'glibc-cve-2026-136270',
    name: 'glibc CVE-2026-136270 — local root, Linux only',
    category: 'WARNING',
    lead: 'Not us — only if you hold it or run/use it: glibc CVE-2026-136270 is a Linux local-root issue; only relevant on Linux systems you run.',
    truth:
      'glibc CVE-2026-136270 reported Dec 29-30 as a local-root vulnerability, Linux only. Local access is required by the class of flaw; no MTI6 exposure is claimed or ruled out by this catalog record.',
    flags: ['GLIBC', 'CVE-2026-136270', 'LOCAL_ROOT', 'LINUX_ONLY', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN',
    dated: W,
    deadline: null,
    nextStep: 'Catalog only. Verify affected glibc versions/patches from the distro advisory before surfacing as an action.',
  },
  {
    ...base,
    id: 'gemini-code-copied-fake-reset',
    name: 'Gemini code copied — fake reset phishing expected',
    category: 'WARNING',
    lead: 'Not us — only if you hold it or run/use it: Gemini code was copied Dec 24-25; treat any Gemini reset notice as fake until verified directly.',
    truth:
      'Gemini code copied Dec 24-25, disclosed Dec 29; no user data taken per Google (attributed, not independently verified in research). Fake password-reset phishing referencing the disclosure is expected — never use emailed reset links.',
    flags: ['CODE_COPIED', 'NO_USER_DATA_PER_GOOGLE', 'FAKE_RESET_PHISHING_EXPECTED', 'NEVER_USE_EMAILED_LINKS', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN',
    dated: '2026-12-29',
    deadline: null,
    nextStep: 'Catalog only. Any account action goes direct to the official service, never through an emailed or messaged reset link.',
  },
  {
    ...base,
    id: 'artemis-api-discontinued',
    name: 'Artemis crypto API discontinued',
    category: 'WARNING',
    lead: 'Not us — only if you hold it or run/use it: the Artemis crypto API was discontinued Dec 28; do not plan a lane on it.',
    truth:
      'Artemis crypto API discontinued Dec 28 following the Token Terminal takeover. It is not wired in MTI6 and must not be proposed as a data leg; any replacement needs its own licence/terms verification.',
    flags: ['API_DISCONTINUED_2026-12-28', 'TOKEN_TERMINAL_TAKEOVER', 'DO_NOT_PLAN_LANE_ON_IT', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN',
    dated: '2026-12-28',
    deadline: null,
    nextStep: 'Catalog only. Remove/never-add Artemis from provider plans; replacement legs need separate verification.',
  },

  // ---- AVOID list ---------------------------------------------------
  {
    ...base,
    id: 'avoid-thetastytraders',
    name: 'AVOID thetastytraders.com — fake AI-trading guaranteed returns',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: thetastytraders.com is a fake AI-trading guaranteed-return site; do not deposit or connect.',
    truth: 'Named in the Dec 30 queue AVOID list as an AI-trading guaranteed-return site. Guaranteed returns are the scam marker; no MTI6 route, link, or walkthrough may point here.',
    flags: ['AVOID', 'FAKE_AI_TRADING', 'GUARANTEED_RETURN_SCAM', 'DO_NOT_VISIT_OR_CONNECT', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only. Never link, never sign up, never deposit.',
  },
  {
    ...base,
    id: 'avoid-tradesignalfex',
    name: 'AVOID tradesignalfex.pro — fake AI-trading guaranteed returns',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: tradesignalfex.pro is a fake AI-trading guaranteed-return site; do not deposit or connect.',
    truth: 'Named in the Dec 30 queue AVOID list as an AI-trading guaranteed-return site. Guaranteed returns are the scam marker; no MTI6 route, link, or walkthrough may point here.',
    flags: ['AVOID', 'FAKE_AI_TRADING', 'GUARANTEED_RETURN_SCAM', 'DO_NOT_VISIT_OR_CONNECT', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only. Never link, never sign up, never deposit.',
  },
  {
    ...base,
    id: 'avoid-crypt2safepro',
    name: 'AVOID crypt2safepro.com — fake AI-trading guaranteed returns',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: crypt2safepro.com is a fake AI-trading guaranteed-return site; do not deposit or connect.',
    truth: 'Named in the Dec 30 queue AVOID list as an AI-trading guaranteed-return site. Guaranteed returns are the scam marker; no MTI6 route, link, or walkthrough may point here.',
    flags: ['AVOID', 'FAKE_AI_TRADING', 'GUARANTEED_RETURN_SCAM', 'DO_NOT_VISIT_OR_CONNECT', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only. Never link, never sign up, never deposit.',
  },
  {
    ...base,
    id: 'avoid-boost-eurax-200',
    name: 'AVOID boost-eurax-200.net — fake AI-trading guaranteed returns',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: boost-eurax-200.net is a fake AI-trading guaranteed-return site; do not deposit or connect.',
    truth: 'Named in the Dec 30 queue AVOID list as an AI-trading guaranteed-return site. Guaranteed returns are the scam marker; no MTI6 route, link, or walkthrough may point here.',
    flags: ['AVOID', 'FAKE_AI_TRADING', 'GUARANTEED_RETURN_SCAM', 'DO_NOT_VISIT_OR_CONNECT', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only. Never link, never sign up, never deposit.',
  },
  {
    ...base,
    id: 'avoid-binamiex',
    name: 'AVOID binamiex.com',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: binamiex.com is on the AVOID list; it is not a route to any real exchange.',
    truth: 'Named in the Dec 30 queue AVOID list. Lookalike-name domain; never treat it as an official exchange site, never sign in, deposit, or connect a wallet there.',
    flags: ['AVOID', 'LOOKALIKE_DOMAIN', 'DO_NOT_VISIT_OR_CONNECT', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only. Official venues are reached direct, never via lookalike domains.',
  },
  {
    ...base,
    id: 'avoid-naz-okx',
    name: 'AVOID naz-okx.com.cn',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: naz-okx.com.cn is on the AVOID list; it is not a route to any real exchange.',
    truth: 'Named in the Dec 30 queue AVOID list. Lookalike-name domain; never treat it as an official exchange site, never sign in, deposit, or connect a wallet there.',
    flags: ['AVOID', 'LOOKALIKE_DOMAIN', 'DO_NOT_VISIT_OR_CONNECT', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only. Official venues are reached direct, never via lookalike domains.',
  },
  {
    ...base,
    id: 'avoid-digger-fake-download',
    name: 'AVOID Digger fake-download sites (malware)',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: Digger fake-download sites spread malware; download nothing from them.',
    truth: 'Dec 30 queue: Digger malware fake-download sites, 100+ of them. Any download offered under this name/shape is treated as malware; no install, no walkthrough, no link.',
    flags: ['AVOID', 'MALWARE', 'FAKE_DOWNLOAD', '100_PLUS_SITES', 'DO_NOT_DOWNLOAD', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only. Software comes from official sources only.',
  },
  {
    ...base,
    id: 'avoid-idleshare-ai',
    name: 'AVOID IdleShare AI',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: IdleShare AI is on the AVOID list; do not join, install, or deposit.',
    truth: 'Named in the Dec 30 queue AVOID list. No earning claim from it is catalogued as real; earnings would be UNKNOWN, never a promised figure.',
    flags: ['AVOID', 'DO_NOT_JOIN_OR_INSTALL', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only. No walkthrough, no signup, no install.',
  },
  {
    ...base,
    id: 'avoid-coinnft',
    name: 'AVOID CoinNFT Club / coinnft.ai',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: CoinNFT Club / coinnft.ai is on the AVOID list; do not mint, buy, or connect.',
    truth: 'Named in the Dec 30 queue AVOID list as CoinNFT Club / coinnft.ai. No mint, purchase, wallet connection, or marketplace route may point here.',
    flags: ['AVOID', 'DO_NOT_MINT_BUY_OR_CONNECT', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only. Never link as a marketplace or mint route.',
  },
  {
    ...base,
    id: 'avoid-aethercompute',
    name: 'AVOID AetherCompute (token-only)',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: AetherCompute is token-only and on the AVOID list; do not buy in expecting compute earnings.',
    truth: 'Named in the Dec 30 queue AVOID list as token-only. A token with no verified compute/earning service behind it is not an earning lane; no purchase or walkthrough.',
    flags: ['AVOID', 'TOKEN_ONLY', 'NO_VERIFIED_SERVICE', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only. Revisit only on independently verified service + payout evidence, which does not exist in research.',
  },
  {
    ...base,
    id: 'avoid-gain-bitcoin',
    name: 'AVOID Gain Bitcoin (cloud-mining shape)',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: Gain Bitcoin has a cloud-mining scam shape and is on the AVOID list; do not deposit.',
    truth: 'Named in the Dec 30 queue AVOID list as a cloud-mining shape. Paid cloud-mining promises are not catalogued as earning; no deposit, no walkthrough, no balance claim.',
    flags: ['AVOID', 'CLOUD_MINING_SHAPE', 'DO_NOT_DEPOSIT', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only. Mining stays research-only per standing rules.',
  },
  {
    ...base,
    id: 'avoid-speedcams-us',
    name: 'AVOID SpeedCams.us (enforcement locations)',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: SpeedCams.us is on the AVOID list; enforcement-location data is not an MTI6 camera source.',
    truth: 'Named in the Dec 30 queue AVOID list for enforcement locations. MTI6 cameras are public traffic/weather feeds only; enforcement-location scraping/listing is not wired or catalogued as a source.',
    flags: ['AVOID', 'ENFORCEMENT_LOCATIONS', 'NOT_A_CAMERA_SOURCE', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only. Camera lanes use licensed public feeds only.',
  },
  {
    ...base,
    id: 'avoid-fake-sec-finra',
    name: 'AVOID fake SEC / FINRA impersonators',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: fake SEC/FINRA impersonators are on the AVOID list; regulators do not collect money or keys by message.',
    truth: 'Dec 30 queue AVOID list: fake SEC/FINRA impersonators. Any message claiming to be SEC/FINRA and asking for money, keys, codes, or a wallet connection is treated as fraud; verify direct via official regulator sites only.',
    flags: ['AVOID', 'REGULATOR_IMPERSONATION', 'NEVER_SEND_MONEY_KEYS_CODES', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only. No reply, no payment, no link clicks; official sites reached direct.',
  },
  {
    ...base,
    id: 'avoid-recovery-claim-impersonators',
    name: 'AVOID recovery/claim impersonators (all warnings above)',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: recovery/claim impersonators for every warning above are AVOID; nobody legitimate recovers funds for a fee or a seed phrase.',
    truth:
      'Dec 30 queue AVOID list: recovery/claim impersonators for Bittensor TAO, CEX.IO, Initia, Save, Brasil Bitcoin, Pulse Wallet, Gate Japan and BAYC, plus fake Gemini reset notices. Any recovery agent, claim link, or reset notice tied to these events is treated as fraud until an official primary source says otherwise — and Initia has no claim link at all yet.',
    flags: ['AVOID', 'RECOVERY_IMPERSONATION', 'CLAIM_IMPERSONATION', 'FAKE_GEMINI_RESET', 'NEVER_SEND_SEED_OR_FEE', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only. No reply, no fee, no seed phrase, no wallet connection; official channels reached direct only.',
  },
  {
    ...base,
    id: 'avoid-predictionmarketspicks',
    name: 'AVOID PredictionMarketsPicks Kalshi MCP',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: PredictionMarketsPicks Kalshi MCP is on the AVOID list.',
    truth: 'PredictionMarketsPicks Kalshi MCP is betting tickets, not a price source; never route orders or trust its prices.',
    flags: ['AVOID', 'BETTING_TICKETS_NOT_PRICE_SOURCE', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only, plain text never linked.',
  },
  {
    ...base,
    id: 'avoid-nandifxmarket',
    name: 'AVOID nandifxmarket.online',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: nandifxmarket.online is on the AVOID list.',
    truth: 'nandifxmarket.online is on the Dec 30 AVOID list; never sign in, deposit, or connect there.',
    flags: ['AVOID', 'DO_NOT_VISIT_OR_CONNECT', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only, plain text never linked.',
  },
  {
    ...base,
    id: 'avoid-bondfish',
    name: 'AVOID Bondfish paid',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: Bondfish paid is on the AVOID list.',
    truth: 'Bondfish paid is on the Dec 30 AVOID list; no paid signup.',
    flags: ['AVOID', 'PAID_AVOID', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only, plain text never linked.',
  },
  {
    ...base,
    id: 'avoid-thmr-texx',
    name: 'AVOID THMR/TEXX false new-ETF claim',
    category: 'AVOID',
    lead: 'Not us — only if you hold it or were sent it: THMR/TEXX false new-ETF claim is on the AVOID list.',
    truth: 'THMR/TEXX false new-ETF claim Dec 30; not a verified new listing, never trade on the claim.',
    flags: ['AVOID', 'FALSE_NEW_ETF_CLAIM', 'DISCOVERED_NOT_VERIFIED'],
    sourceUrl: 'UNKNOWN', dated: W, deadline: null,
    nextStep: 'Blocklist/catalog only, plain text never linked.',
  },
];

export const RESEARCH30_CATEGORIES: readonly Research30Category[] = ['WARNING', 'AVOID'];

/** Derived counts — never hand-typed; parts must sum to the total. */
export function research30CountsByCategory(): Record<Research30Category, number> {
  const counts = Object.fromEntries(
    RESEARCH30_CATEGORIES.map((c) => [c, 0]),
  ) as Record<Research30Category, number>;
  for (const entry of RESEARCH30_WARNINGS) counts[entry.category] += 1;
  return counts;
}

export function research30WarningsSummary(): {
  total: number;
  byCategory: Record<Research30Category, number>;
  wired: 0;
  canExecute: false;
} {
  return {
    total: RESEARCH30_WARNINGS.length,
    byCategory: research30CountsByCategory(),
    wired: 0,
    canExecute: RESEARCH30_WARNINGS_CAN_EXECUTE,
  };
}

/** Honesty validator: returns problems, empty array means clean. */
export function research30WarningsProblems(
  entries: readonly Research30WarningEntry[] = RESEARCH30_WARNINGS,
): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const e of entries) {
    if (seen.has(e.id)) problems.push(`duplicate id ${e.id}`);
    seen.add(e.id);
    if (!e.name || !e.truth || !e.nextStep) problems.push(`${e.id}: missing name/truth/nextStep`);
    // The not-us lead is mandatory and must come first.
    if (!e.lead.startsWith(RESEARCH30_NOT_US_LEAD)) {
      problems.push(`${e.id}: lead must start with "${RESEARCH30_NOT_US_LEAD}"`);
    }
    if (e.state !== 'NOT_CONNECTED') problems.push(`${e.id}: state must be NOT_CONNECTED`);
    if (e.flags.length === 0) problems.push(`${e.id}: no flags`);
    if (!e.flags.includes('DISCOVERED_NOT_VERIFIED')) {
      problems.push(`${e.id}: DISCOVERED_NOT_VERIFIED flag missing`);
    }
    if (e.category === 'AVOID' && !e.flags.includes('AVOID')) {
      problems.push(`${e.id}: AVOID entry must flag AVOID`);
    }
    if (e.sourceUrl !== 'UNKNOWN' && !e.sourceUrl.startsWith('https://')) {
      problems.push(`${e.id}: sourceUrl must be https or UNKNOWN`);
    }
    if (e.deadline !== null && !/^\d{4}-\d{2}-\d{2}$/.test(e.deadline)) {
      problems.push(`${e.id}: deadline must be YYYY-MM-DD or null`);
    }
    if (e.canExecute !== false) problems.push(`${e.id}: canExecute must be false`);
    if (!e.faded || !e.inert) problems.push(`${e.id}: unhooked entry must be faded and inert`);
  }
  const counts = research30CountsByCategory();
  const parts = RESEARCH30_CATEGORIES.reduce((sum, c) => sum + counts[c], 0);
  if (entries === RESEARCH30_WARNINGS && parts !== entries.length) {
    problems.push(`category counts ${parts} do not sum to total ${entries.length}`);
  }
  return problems;
}
