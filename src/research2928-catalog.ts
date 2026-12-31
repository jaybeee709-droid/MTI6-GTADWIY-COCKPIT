/**
 * Research Dec 28-29, 2026 — Lane D catalog / queues (owner Dec 29).
 *
 * CATALOG ONLY. Nothing in this file is wired: no gateway action, no
 * fetch, no signup, no key, no wallet, no walkthrough, no paper trade.
 * Every entry is DISCOVERED from the Dec 28/29 research queue and is
 * NOT verified, NOT connected, and NOT supported until its own next
 * step is done and dated evidence exists. DISCOVERED != VERIFIED !=
 * SUPPORTED != TRANSACTIONALLY_AUTHORIZED. UNKNOWN is never zero.
 * Unhooked entries stay faded and inert: readable, tappable only to
 * explain what would turn them on, never paper/alert/bot/analysis.
 */

export const RESEARCH2928_CATALOG_CAN_EXECUTE = false as const;
export const RESEARCH2928_CATALOG_DATE = '2026-12-29' as const;
export const RESEARCH2928_CATALOG_WIRED = false as const;

export type Research2928Category =
  | 'OWNER_TAP_QUEUE'
  | 'VERIFY_FIRST'
  | 'RULING_PENDING_EARNING'
  | 'FADED_INERT_CATALOG'
  | 'DIRECTORY_TERMS_UNVERIFIED';

/** No state here may ever claim a live feed or a working connection. */
export type Research2928State =
  | 'NOT_CONNECTED'
  | 'VERIFY_FIRST_NOT_CONNECTED'
  | 'RULING_PENDING_NOT_JOINED'
  | 'FADED_INERT_CATALOG_ONLY'
  | 'TERMS_UNVERIFIED_NOT_WIRED';

export interface Research2928Entry {
  id: string;
  name: string;
  category: Research2928Category;
  state: Research2928State;
  /** Plain truth as researched Dec 28-29; DISCOVERED, not verified. */
  truth: string;
  flags: readonly string[];
  /** Official URL copied from research, or the literal UNKNOWN. */
  officialUrl: string;
  /** Where research found it when that is not the official site. */
  sourceUrl: string;
  nextStep: string;
  /** Bright only when wired/working — nothing here is, so all faded. */
  faded: boolean;
  /** Inert = no paper, alerts, bots, analysis, signup, or execution. */
  inert: boolean;
  canExecute: false;
}

const base = { faded: true, inert: true, canExecute: false } as const;

export const RESEARCH2928_CATALOG: readonly Research2928Entry[] = [
  // ---- Owner-tap queue ONLY: no signup / key fetch by Muse ---------
  {
    ...base,
    id: 'geocodio',
    name: 'Geocodio',
    category: 'OWNER_TAP_QUEUE',
    state: 'NOT_CONNECTED',
    truth:
      'Established geocoding, new to registry Dec 29. Free key, no card, 2,500 lookups/day (US/CA/MX/AU/NZ), commercial + storage allowed in most countries, 403 at cap with no charge. Strong Mapricot fallback. No key exists in MTI6 and nothing is wired.',
    flags: ['OWNER_TAP_ONLY', 'FREE_NO_CARD', '2500_PER_DAY', '403_AT_CAP_NO_CHARGE', 'KEY_GATEWAY_HELD_ONLY', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'https://www.geocod.io/free-geocoding',
    sourceUrl: 'UNKNOWN',
    nextStep:
      'Owner tap only: owner creates the free account/key himself and pastes it into the secure box; key then lives gateway-held (Netlify) only, never chat/GitHub/code, followed by a dated TEST LIVE probe before any label above NOT_CONNECTED.',
  },
  {
    ...base,
    id: 'counterapi',
    name: 'CounterAPI',
    category: 'OWNER_TAP_QUEUE',
    state: 'NOT_CONNECTED',
    truth:
      'Directory-reviewed Dec 28. Free account/token, 1,000 counts/day. V1 deprecated Aug 2026, so any wiring must target the current version, not V1. No account/token exists in MTI6 and nothing is wired.',
    flags: ['OWNER_TAP_ONLY', 'FREE_TOKEN', '1000_PER_DAY', 'V1_DEPRECATED_AUG_2026', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://freeapilist.dev/api/counterapi/',
    nextStep:
      'Owner tap only: confirm the official site/version first (official URL UNKNOWN from research), then owner creates the free token himself and pastes it into the secure box; dated test before any wiring.',
  },

  // ---- Verify-first -------------------------------------------------
  {
    ...base,
    id: 'alltick',
    name: 'AllTick',
    category: 'VERIFY_FIRST',
    state: 'VERIFY_FIRST_NOT_CONNECTED',
    truth:
      'Announced Dec 15; owner-tap demo token, free tier reported as 10 demo instruments at 10/min. Identity, provenance and display rights are unverified, paid tiers are USDT-denominated, and the domain picture is split. Never labelled LIVE, and never labelled anything above NOT_CONNECTED while untested.',
    flags: ['AVOID_DISPLAY_REDISTRIBUTION', 'REDISTRIBUTION_NOT_PERMITTED', 'INFORMATIONAL_ONLY', 'LEGAL_ENTITY_UNNAMED', 'NEVER_LIVE_UNTESTED', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'https://alltick.co',
    sourceUrl: 'UNKNOWN',
    nextStep:
      'AVOID for display/redistribution (verified Dec 29 2026, terms-prep): written display licence naming legal counterparty first; no demo tap for a display feed.',
  },

  // ---- Ruling-pending earning: no walkthrough, no signup -----------
  {
    ...base,
    id: 'trees-app',
    name: 'Trees App',
    category: 'RULING_PENDING_EARNING',
    state: 'RULING_PENDING_NOT_JOINED',
    truth:
      'New-to-registry bandwidth earning, reported $0.10/GB with $5 minimum via Tremendous (PayPal/Cash App/Venmo/bank), NY operator, reviewer payout reports exist. One device/IP; traffic resold via Proxidize so the owner IP carries third-party traffic; IP + hashed email shared (possible sale-of-info); may ask ID/tax before payout; manual first cash-out; $10-30/mo marketing is inflated. Not joined; no balance is claimed (UNKNOWN, never $0).',
    flags: ['RULING_PENDING', 'ID_TAX_AT_PAYOUT_POSSIBLE', 'IP_CARRIES_THIRD_PARTY_TRAFFIC', 'IP_EMAIL_SHARED', 'NO_WALKTHROUGH_NO_SIGNUP', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'https://www.trees.app/llms.txt',
    sourceUrl: 'UNKNOWN',
    nextStep:
      'Owner ruling first on ID/tax-at-payout and third-party-traffic-through-IP. Until he rules: no walkthrough, no signup, no install.',
  },
  {
    ...base,
    id: 'proxybase-peer',
    name: 'ProxyBase Peer',
    category: 'RULING_PENDING_EARNING',
    state: 'RULING_PENDING_NOT_JOINED',
    truth:
      'New-to-registry bandwidth earning claiming $0.50/GB residential, $0.20 minimum, email-only — but payout is crypto-only (USDC-Polygon/POL/LTC), which needs a wallet. HIGH/UNVERIFIED: no proven payout found, and an old backend shut down stranding containers. Not joined; earnings UNKNOWN, never $0.',
    flags: ['RULING_PENDING', 'CRYPTO_PAYOUT_BLOCKER', 'WALLET_REQUIRED', 'NO_PROVEN_PAYOUT', 'NO_WALKTHROUGH_NO_SIGNUP', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'https://peer.proxybase.org/',
    sourceUrl: 'UNKNOWN',
    nextStep:
      'Owner ruling on crypto-only payout plus independent payout proof before any walkthrough is even prepared. No signup, no wallet connection.',
  },
  {
    ...base,
    id: 'proxies-sx-peer',
    name: 'Proxies.sx Peer',
    category: 'RULING_PENDING_EARNING',
    state: 'RULING_PENDING_NOT_JOINED',
    truth:
      'Bandwidth earning, 55% share since Dec 26, SOL monthly minimum $10, effective rate UNKNOWN until registration. Blockers: legal-name partner agreement, manual approval, Solana wallet, identity verification coming. Not email-only. Not joined; earnings UNKNOWN, never $0.',
    flags: ['RULING_PENDING', 'LEGAL_NAME_AGREEMENT_BLOCKER', 'WALLET_BLOCKER', 'ID_VERIFICATION_BLOCKER', 'RATE_UNKNOWN', 'NO_WALKTHROUGH_NO_SIGNUP', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'https://www.proxies.sx/earn',
    sourceUrl: 'UNKNOWN',
    nextStep:
      'Owner ruling on legal-name agreement + wallet + ID blockers first. Until he rules: no walkthrough, no signup, no wallet.',
  },

  // ---- Faded / inert catalog ---------------------------------------
  {
    ...base,
    id: 'fomo-kalshi-perp',
    name: 'fomo KALSHI pre-IPO perp',
    category: 'FADED_INERT_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Reported live elsewhere Dec 27 20:38 UTC: 5x USDC synthetic perp on Hyperliquid/xyz. US persons excluded, synthetic with no equity, oracle UNKNOWN. Catalog record only — faded and inert, never paper-traded, never analysed as if available.',
    flags: ['US_EXCLUDED', 'SYNTHETIC_NO_EQUITY', 'ORACLE_UNKNOWN', 'NEVER_PAPER', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://exchange.news/news/fomo-kalshi-polymarket-pre-ipo-perpetuals-5x-leverage/',
    nextStep: 'None. Stays faded/inert unless US eligibility and a verified official source both change; no paper route.',
  },
  {
    ...base,
    id: 'fomo-poly-perp',
    name: 'fomo POLY pre-IPO perp',
    category: 'FADED_INERT_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Reported live elsewhere Dec 27 20:38 UTC: 5x USDC synthetic perp on Hyperliquid/xyz. US persons excluded, synthetic with no equity, oracle UNKNOWN. Catalog record only — faded and inert, never paper-traded.',
    flags: ['US_EXCLUDED', 'SYNTHETIC_NO_EQUITY', 'ORACLE_UNKNOWN', 'NEVER_PAPER', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://exchange.news/news/fomo-kalshi-polymarket-pre-ipo-perpetuals-5x-leverage/',
    nextStep: 'None. Stays faded/inert unless US eligibility and a verified official source both change; no paper route.',
  },
  {
    ...base,
    id: 'bnb-cas20',
    name: 'BNB Chain CAS20',
    category: 'FADED_INERT_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Token standard for stablecoins/RWAs, mainnet reported Dec 28. Permissioned and freezable by design (allowlists/blocklists); audit UNKNOWN; issuer risk is per-token. Read/catalog only — no token here is held, priced, or endorsed.',
    flags: ['PERMISSIONED_FREEZABLE', 'ALLOWLIST_BLOCKLIST', 'AUDIT_UNKNOWN', 'ISSUER_RISK_PER_TOKEN', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'https://www.bnbchain.org/en/blog/introducing-cas20-a-token-standard-for-stablecoins-and-rwas',
    sourceUrl: 'UNKNOWN',
    nextStep: 'Catalog only. Any future read lane needs per-token issuer/audit evidence first; no wallet or execution path.',
  },
  {
    ...base,
    id: 'injective-frontier',
    name: 'Injective Frontier',
    category: 'FADED_INERT_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'IIP-729 passed Dec 27 approving a post-quantum (ML-DSA-65) public testnet. Approved is not launched: NOT launched, no launch date. Never labelled LIVE.',
    flags: ['APPROVED_NOT_LAUNCHED', 'NO_LAUNCH_DATE', 'NEVER_LIVE', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'UNKNOWN',
    nextStep: 'Wait for a verified official launch announcement; until then it stays an approved-not-launched catalog record.',
  },
  {
    ...base,
    id: 'blink-testnet',
    name: 'Blink Trade public testnet',
    category: 'FADED_INERT_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Public testnet only: spot/perps 25x/prediction with testnet USDC, wallet required to participate, public-opening date unverified, audit/operator/US eligibility UNKNOWN, name collides with a Blink memecoin terminal. Testnet value is not real value; nothing is connected.',
    flags: ['TESTNET_ONLY', 'WALLET_TO_PARTICIPATE', 'AUDIT_OPERATOR_US_ELIGIBILITY_UNKNOWN', 'NAME_COLLISION', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'https://docs.blink.trade/v1',
    sourceUrl: 'UNKNOWN',
    nextStep: 'Catalog only. No wallet connection; revisit only on verified mainnet + operator/audit/US-eligibility evidence.',
  },
  {
    ...base,
    id: 'nse-ivzit-etf',
    name: 'India NSE IVZITETF',
    category: 'FADED_INERT_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'India NSE ETF (ISIN INF205KA1DT9) reported trading Dec 28. Non-US catalog record only; no redistributable feed, no price shown (UNKNOWN, never zero).',
    flags: ['NON_US_CATALOG', 'NO_REDISTRIBUTABLE_FEED', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'UNKNOWN',
    nextStep: 'Catalog only unless a licensed feed and a US-access ruling both exist.',
  },
  {
    ...base,
    id: 'nse-capitalmkt-etf',
    name: 'India NSE CAPITALMKT',
    category: 'FADED_INERT_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'India NSE ETF (ISIN INF769K01SJ3) reported trading Dec 28. Non-US catalog record only; no redistributable feed, no price shown (UNKNOWN, never zero).',
    flags: ['NON_US_CATALOG', 'NO_REDISTRIBUTABLE_FEED', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'UNKNOWN',
    nextStep: 'Catalog only unless a licensed feed and a US-access ruling both exist.',
  },
  {
    ...base,
    id: 'nse-sbimscietf',
    name: 'India NSE SBIMSCIETF',
    category: 'FADED_INERT_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'India NSE ETF (ISIN INF200KB1CQ1) reported trading Dec 28. Non-US catalog record only; no redistributable feed, no price shown (UNKNOWN, never zero).',
    flags: ['NON_US_CATALOG', 'NO_REDISTRIBUTABLE_FEED', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'UNKNOWN',
    nextStep: 'Catalog only unless a licensed feed and a US-access ruling both exist.',
  },
  {
    ...base,
    id: 'scex-vietnam',
    name: 'SCEX Vietnam',
    category: 'FADED_INERT_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'First licensed Vietnam exchange, licence 01/GP-BTC Dec 24 announced Dec 28, 16 assets. Trading NOT started, Vietnam-only pilot, no US access evidenced; BTC start planned Jan 5 2027 reported Dec 30, still NOT trading. Not a market MTI6 can show prices from.',
    flags: ['NOT_TRADING', 'VIETNAM_ONLY_PILOT', 'NO_US_ACCESS_EVIDENCED', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'UNKNOWN',
    nextStep: 'Catalog only. Revisit only on verified trading start plus US-access evidence.',
  },
  {
    ...base,
    id: 'santander-ucits-etfs',
    name: 'Santander ICAV UCITS ETFs (3)',
    category: 'FADED_INERT_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Three UCITS ETFs (Euro Govt 1-10Y, Euro Corporate, S&P 500) authorised Dec 17, reported Dec 28-29, ES/PT/DE only. Tickers and fees UNKNOWN. Approved/authorised is not trading in MTI6; non-US catalog record only.',
    flags: ['APPROVED_NOT_TRADING_IN_MTI6', 'NON_US_ES_PT_DE_ONLY', 'TICKERS_FEES_UNKNOWN', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'UNKNOWN',
    nextStep: 'Catalog only unless tickers/fees and a licensed feed are verified and a non-US ruling is made.',
  },
  {
    ...base,
    id: 'cbif-etf',
    name: 'CBIF (Manning & Napier Callodine BDC Income)',
    category: 'FADED_INERT_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Reported commenced Dec 29 on NYSE Arca, but MTI6 has no feed hooked up, so in MTI6 it is faded/inert catalog only. Total expenses 9.55% — never show 0.75% alone. Non-diversified BDC credit risk; predecessor performance is not ETF performance.',
    flags: ['TOTAL_EXPENSES_9_55_PERCENT', 'NEVER_SHOW_0_75_ALONE', 'NON_DIVERSIFIED_BDC_CREDIT_RISK', 'PREDECESSOR_PERFORMANCE_NOT_ETF', 'NO_FEED_HOOKED_UP', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'UNKNOWN',
    nextStep: 'Catalog only until a licensed/wired feed exists; expense figure must always travel with the record.',
  },
  {
    ...base,
    id: 'spur-etf',
    name: 'SPUR (SP Funds Shariah)',
    category: 'FADED_INERT_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Now trading elsewhere: inception Dec 28 2026 NYSE Arca reported Dec 30; total expense 0.49% (total, never management-only); screening basis UNKNOWN, not labelled verified Sharia-compliant; no MTI6 feed wired, price UNKNOWN never zero, faded/inert.',
    flags: ['TRADING_ELSEWHERE_NO_MTI6_FEED', 'SCREENING_BASIS_UNKNOWN', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'UNKNOWN',
    nextStep: 'Catalog only until verified trading start and a wired feed both exist.',
  },
  {
    ...base,
    id: 'spdi-etf',
    name: 'SPDI (SP Funds Shariah)',
    category: 'FADED_INERT_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Now trading elsewhere: inception Dec 28 2026 NYSE Arca reported Dec 30; total expense 0.62% (total, never management-only); screening basis UNKNOWN, not labelled verified Sharia-compliant; no MTI6 feed wired, price UNKNOWN never zero, faded/inert.',
    flags: ['TRADING_ELSEWHERE_NO_MTI6_FEED', 'SCREENING_BASIS_UNKNOWN', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'UNKNOWN',
    nextStep: 'Catalog only until verified trading start and a wired feed both exist.',
  },

  // ---- Directory-reviewed, terms unverified: NOT wired -------------
  {
    ...base,
    id: 'agent-parts',
    name: 'Agent Parts API',
    category: 'DIRECTORY_TERMS_UNVERIFIED',
    state: 'TERMS_UNVERIFIED_NOT_WIRED',
    truth:
      'Directory-reviewed Dec 28: keyless AI-tool catalog REST/MCP, 120/min/IP. Accuracy and commercial/redistribution terms unverified. Keyless does not mean licensed — NOT wired until terms are verified.',
    flags: ['DIRECTORY_REVIEWED', 'KEYLESS_BUT_TERMS_UNVERIFIED', 'COMMERCIAL_REDISTRIBUTION_UNVERIFIED', 'NOT_WIRED', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://freeapilist.dev/api/agent-parts/',
    nextStep: 'Verify official site + commercial/redistribution terms from primary source; only then propose a wiring lane.',
  },
  {
    ...base,
    id: 'aihubinstead',
    name: 'AIHubInstead',
    category: 'DIRECTORY_TERMS_UNVERIFIED',
    state: 'TERMS_UNVERIFIED_NOT_WIRED',
    truth:
      'Directory-reviewed Dec 28: keyless CORS OpenAPI AI-tool comparison, 60/min/IP. Commercial rights unstated. NOT wired until terms are verified.',
    flags: ['DIRECTORY_REVIEWED', 'KEYLESS_BUT_TERMS_UNVERIFIED', 'COMMERCIAL_RIGHTS_UNSTATED', 'NOT_WIRED', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://freeapilist.dev/api/aihubinstead/',
    nextStep: 'Verify official site + commercial/redistribution terms from primary source; only then propose a wiring lane.',
  },
  {
    ...base,
    id: 'framehush-pricing',
    name: 'FrameHush pricing feed',
    category: 'DIRECTORY_TERMS_UNVERIFIED',
    state: 'TERMS_UNVERIFIED_NOT_WIRED',
    truth:
      'Directory-reviewed Dec 28: keyless AI-video rate JSON, reference only; generation needs a funded account. No redistribution licence stated. NOT wired until terms are verified.',
    flags: ['DIRECTORY_REVIEWED', 'KEYLESS_BUT_TERMS_UNVERIFIED', 'REFERENCE_ONLY', 'GENERATION_FUNDED_ACCOUNT', 'NOT_WIRED', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://freeapilist.dev/api/framehush-pricing/',
    nextStep: 'Verify official site + redistribution terms from primary source; only then propose a wiring lane.',
  },
  {
    ...base,
    id: 'gpyou-inventory',
    name: 'GPYou inventory',
    category: 'DIRECTORY_TERMS_UNVERIFIED',
    state: 'TERMS_UNVERIFIED_NOT_WIRED',
    truth:
      'Directory-reviewed Dec 28: keyless GPU stock/price-history reads; renting needs a prepaid account. Licence unstated. NOT wired until terms are verified.',
    flags: ['DIRECTORY_REVIEWED', 'KEYLESS_BUT_TERMS_UNVERIFIED', 'RENTING_PREPAID_ACCOUNT', 'NOT_WIRED', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://freeapilist.dev/api/gpyou/',
    nextStep: 'Verify official site + licence terms from primary source; only then propose a wiring lane.',
  },
  {
    ...base,
    id: 'safecli-health',
    name: 'SafeCLI health API',
    category: 'DIRECTORY_TERMS_UNVERIFIED',
    state: 'TERMS_UNVERIFIED_NOT_WIRED',
    truth:
      'Directory-reviewed Dec 28: keyless DNS/TLS/reachability checks, 12/min, for authorized hostnames only; private monitoring is paid. Commercial/redistribution terms unverified. NOT wired until terms are verified, and never pointed at hostnames MTI6 is not authorized to check.',
    flags: ['DIRECTORY_REVIEWED', 'KEYLESS_BUT_TERMS_UNVERIFIED', 'AUTHORIZED_HOSTNAMES_ONLY', 'PRIVATE_MONITORING_PAID', 'NOT_WIRED', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://freeapilist.dev/api/safecli/',
    nextStep: 'Verify official site + commercial/redistribution terms from primary source; only then propose a wiring lane.',
  },
];

export const RESEARCH2928_CATEGORIES: readonly Research2928Category[] = [
  'OWNER_TAP_QUEUE',
  'VERIFY_FIRST',
  'RULING_PENDING_EARNING',
  'FADED_INERT_CATALOG',
  'DIRECTORY_TERMS_UNVERIFIED',
];

/** Derived counts — never hand-typed; parts must sum to the total. */
export function research2928CountsByCategory(): Record<Research2928Category, number> {
  const counts = Object.fromEntries(
    RESEARCH2928_CATEGORIES.map((c) => [c, 0]),
  ) as Record<Research2928Category, number>;
  for (const entry of RESEARCH2928_CATALOG) counts[entry.category] += 1;
  return counts;
}

export function research2928CatalogSummary(): {
  total: number;
  byCategory: Record<Research2928Category, number>;
  wired: 0;
  canExecute: false;
} {
  return {
    total: RESEARCH2928_CATALOG.length,
    byCategory: research2928CountsByCategory(),
    wired: 0,
    canExecute: RESEARCH2928_CATALOG_CAN_EXECUTE,
  };
}

/** Honesty validator: returns problems, empty array means clean. */
export function research2928CatalogProblems(
  entries: readonly Research2928Entry[] = RESEARCH2928_CATALOG,
): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const e of entries) {
    if (seen.has(e.id)) problems.push(`duplicate id ${e.id}`);
    seen.add(e.id);
    if (!e.name || !e.truth || !e.nextStep) problems.push(`${e.id}: missing name/truth/nextStep`);
    if (e.flags.length === 0) problems.push(`${e.id}: no flags`);
    if (!e.flags.includes('DISCOVERED_NOT_VERIFIED')) {
      problems.push(`${e.id}: DISCOVERED_NOT_VERIFIED flag missing`);
    }
    // No LIVE (or connected/verified/supported) claim state, ever.
    if (/LIVE|CONNECTED(?!_)|^VERIFIED|^SUPPORTED/.test(e.state.replace('NOT_CONNECTED', ''))) {
      problems.push(`${e.id}: forbidden claim state ${e.state}`);
    }
    if (e.officialUrl !== 'UNKNOWN' && !e.officialUrl.startsWith('https://')) {
      problems.push(`${e.id}: officialUrl must be https or UNKNOWN`);
    }
    if (e.sourceUrl !== 'UNKNOWN' && !e.sourceUrl.startsWith('https://')) {
      problems.push(`${e.id}: sourceUrl must be https or UNKNOWN`);
    }
    if (e.canExecute !== false) problems.push(`${e.id}: canExecute must be false`);
    // Nothing here is hooked up, so everything is faded + inert.
    if (!e.faded || !e.inert) problems.push(`${e.id}: unhooked entry must be faded and inert`);
    if (e.category === 'FADED_INERT_CATALOG' && e.state !== 'FADED_INERT_CATALOG_ONLY') {
      problems.push(`${e.id}: faded catalog entry must carry FADED_INERT_CATALOG_ONLY`);
    }
    if (e.category === 'OWNER_TAP_QUEUE' && e.state !== 'NOT_CONNECTED') {
      problems.push(`${e.id}: owner-tap entry must be NOT_CONNECTED`);
    }
    if (e.category === 'DIRECTORY_TERMS_UNVERIFIED' && !e.flags.includes('NOT_WIRED')) {
      problems.push(`${e.id}: terms-unverified entry must flag NOT_WIRED`);
    }
    if (e.category === 'RULING_PENDING_EARNING' && !e.flags.includes('NO_WALKTHROUGH_NO_SIGNUP')) {
      problems.push(`${e.id}: ruling-pending earning must flag NO_WALKTHROUGH_NO_SIGNUP`);
    }
  }
  const counts = research2928CountsByCategory();
  const parts = RESEARCH2928_CATEGORIES.reduce((sum, c) => sum + counts[c], 0);
  if (entries === RESEARCH2928_CATALOG && parts !== entries.length) {
    problems.push(`category counts ${parts} do not sum to total ${entries.length}`);
  }
  return problems;
}
