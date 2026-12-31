/**
 * Research Dec 30, 2026 — Lane C catalog (research30).
 *
 * CATALOG ONLY. Nothing in this file is wired: no gateway action, no
 * fetch, no signup, no key, no wallet, no mint, no trade, no paper
 * trade. Every entry is DISCOVERED from the Dec 30 research queue and
 * is NOT verified, NOT connected, and NOT supported until its own next
 * step is done and dated evidence exists. DISCOVERED != VERIFIED !=
 * SUPPORTED != TRANSACTIONALLY_AUTHORIZED. UNKNOWN is never zero.
 * Unhooked entries stay faded and inert: readable, tappable only to
 * explain what would turn them on, never paper/alert/bot/analysis.
 */

export const RESEARCH30_CATALOG_CAN_EXECUTE = false as const;
export const RESEARCH30_CATALOG_DATE = '2026-12-30' as const;
export const RESEARCH30_CATALOG_WIRED = false as const;

export type Research30Category =
  | 'ETF_CATALOG'
  | 'EXCHANGE_VENUE_CATALOG'
  | 'PERP_DERIVATIVE_CATALOG'
  | 'DEVNET_NFT_CATALOG'
  | 'DIRECTORY_CATALOG_LOW';

/** No state here may ever claim a live feed or a working connection. */
export type Research30State = 'FADED_INERT_CATALOG_ONLY';

export interface Research30Entry {
  id: string;
  name: string;
  category: Research30Category;
  state: Research30State;
  /** Plain truth as researched Dec 30; DISCOVERED, not verified. */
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

/**
 * Integration needs for the integrator — NOT applied in this lane
 * (no shared edits). SPUR/SPDI already exist in
 * src/research2928-catalog.ts (spur-etf / spdi-etf, lines ~293/306)
 * as APPROVED_NOT_TRADING; Dec 30 research supersedes that. SCEX
 * likewise already exists there (scex-vietnam, NOT_TRADING).
 */
export const RESEARCH30_INTEGRATION_NEEDS: readonly string[] = [
  'SPUR/SPDI UPDATE in src/research2928-catalog.ts (spur-etf/spdi-etf): now trading, inception Dec 28 2026 NYSE Arca — replace APPROVED_NOT_TRADING with trading-elsewhere-but-no-MTI6-feed faded/inert; SPDI total expenses 0.62%, SPUR 0.49% (total, never management-only); SPUR holdings vs screening language flag, screening basis UNKNOWN, do not label verified Sharia-compliant. Source: https://www.ebc.com/forex/sp-funds-spdi-spur-etf-launch',
  'SCEX UPDATE in src/research2928-catalog.ts (scex-vietnam): BTC trading start planned Jan 5 2027, still NOT trading, Vietnam-only; do not duplicate the record — this lane carries scex-btc-start-2027 as the dated update record for the integrator to merge.',
  'Panel mount: render RESEARCH30_CATALOG faded/inert with tap-to-explain (truth + nextStep); no signup/trade/wallet/mint action on any entry.',
  'Count pins: +18 catalog records (6 ETF / 4 exchange-venue / 5 perp-derivative / 2 devnet-NFT / 1 directory-low), wired +0, gateway actions +0 — census/matrix counts must not move for Lane C.',
  'Docs index: add docs/RESEARCH30-CATALOG-2026-12-30.md. No gateway dispatch entry: nothing here is wired.',
];

export const RESEARCH30_CATALOG: readonly Research30Entry[] = [
  // ---- ETF catalog (faded/inert, no MTI6 feed) ---------------------
  {
    ...base,
    id: 'strh11-etf',
    name: 'STRH11 (Hashdex, B3)',
    category: 'ETF_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Reported Dec 29 on Brazil B3: 85% in one Strategy STRC preferred share, so income does not come from bitcoin and distributions are not guaranteed. Full TER UNKNOWN (never show a partial fee as the total). Non-US catalog record only; no MTI6 feed, no price shown (UNKNOWN, never zero).',
    flags: ['CONCENTRATED_85_PERCENT_STRC_PREFERRED', 'DISTRIBUTIONS_NOT_GUARANTEED', 'TER_UNKNOWN', 'NON_US_B3_CATALOG', 'NO_FEED_HOOKED_UP', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://www.ultumus.com/insights/new-listings-brazil-has-an-etf-that-is-85-one-preferred-share-and-its-income-does-not-come-from-bitcoin',
    nextStep: 'Catalog only until full TER and a licensed/wired feed are verified; concentration flag must always travel with the record.',
  },
  {
    ...base,
    id: 'dxarid-etf',
    name: 'DXARID',
    category: 'ETF_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Same Dec 30 roundup: TER 1.04%, synthetic structure, 7% target — a target is not a return and must never be shown as yield earned. Launch date UNKNOWN. Catalog only; no MTI6 feed, no price shown (UNKNOWN, never zero).',
    flags: ['TER_1_04_PERCENT', 'SYNTHETIC', 'TARGET_7_PERCENT_NOT_A_RETURN', 'LAUNCH_DATE_UNKNOWN', 'NO_FEED_HOOKED_UP', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://www.ultumus.com/insights/new-listings-brazil-has-an-etf-that-is-85-one-preferred-share-and-its-income-does-not-come-from-bitcoin',
    nextStep: 'Catalog only until launch/venue and a licensed/wired feed are verified; 7% target language must always carry the not-a-return flag.',
  },
  {
    ...base,
    id: 'nten-etf',
    name: 'NTEN',
    category: 'ETF_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Same Dec 30 roundup: expenses 0.99%, up to 15% illiquid/private holdings. Launch date UNKNOWN. Catalog only; no MTI6 feed, no price shown (UNKNOWN, never zero).',
    flags: ['EXPENSES_0_99_PERCENT', 'UP_TO_15_PERCENT_ILLIQUID_PRIVATE', 'LAUNCH_DATE_UNKNOWN', 'NO_FEED_HOOKED_UP', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://www.ultumus.com/insights/new-listings-brazil-has-an-etf-that-is-85-one-preferred-share-and-its-income-does-not-come-from-bitcoin',
    nextStep: 'Catalog only until launch/venue, illiquid-holdings detail, and a licensed/wired feed are verified.',
  },
  {
    ...base,
    id: 'tbfb-etf',
    name: 'TBFB',
    category: 'ETF_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Same Dec 30 roundup: total expenses 0.47% (total figure; never substitute a management-only figure). Launch date UNKNOWN. Catalog only; no MTI6 feed, no price shown (UNKNOWN, never zero).',
    flags: ['TOTAL_EXPENSES_0_47_PERCENT', 'LAUNCH_DATE_UNKNOWN', 'NO_FEED_HOOKED_UP', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://www.ultumus.com/insights/new-listings-brazil-has-an-etf-that-is-85-one-preferred-share-and-its-income-does-not-come-from-bitcoin',
    nextStep: 'Catalog only until launch/venue and a licensed/wired feed are verified.',
  },
  {
    ...base,
    id: 'utps-etf',
    name: 'UTPS (TIPS UCITS)',
    category: 'ETF_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Same Dec 30 roundup: 0.12% TIPS UCITS ETF. Launch date UNKNOWN. UCITS catalog record only; no MTI6 feed, no price shown (UNKNOWN, never zero).',
    flags: ['EXPENSES_0_12_PERCENT', 'TIPS_UCITS', 'LAUNCH_DATE_UNKNOWN', 'NO_FEED_HOOKED_UP', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://www.ultumus.com/insights/new-listings-brazil-has-an-etf-that-is-85-one-preferred-share-and-its-income-does-not-come-from-bitcoin',
    nextStep: 'Catalog only until launch/venue and a licensed/wired feed are verified and a non-US ruling exists.',
  },
  {
    ...base,
    id: 'cgca-etf-filing',
    name: 'CGCA (CA muni ETF filing)',
    category: 'ETF_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'SEC filing effective Dec 29; California muni ETF conversion expected ~Mar 19 2027 subject to approval. Filing effective is NOT trading: APPROVED/NOT TRADING catalog record, expenses UNKNOWN, no price exists to show (UNKNOWN, never zero).',
    flags: ['FILING_NOT_TRADING', 'CONVERSION_ABOUT_2027_03_19_SUBJECT_TO_APPROVAL', 'EXPENSES_UNKNOWN', 'CA_MUNI', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://www.sec.gov/Archives/edgar/data/1870117/000005193126000952/cgfit485a.htm',
    nextStep: 'Catalog only. Revisit only on verified conversion/trading start plus disclosed expenses and a wired feed.',
  },

  // ---- Exchange / venue catalog ------------------------------------
  {
    ...base,
    id: 'gate-japan',
    name: 'Gate Japan',
    category: 'EXCHANGE_VENUE_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Reported Dec 30, single-source: FSA review cleared (Kanto No. 00018), launch pending. Approval reported is not operating, Japan-only, official URL UNKNOWN. Catalog record only — no signup, and recovery/impersonator approaches around this name are AVOID.',
    flags: ['LAUNCH_PENDING', 'SINGLE_SOURCE_FSA_REPORTED', 'JAPAN_ONLY', 'APPROVAL_NOT_OPERATING', 'IMPERSONATOR_RECOVERY_AVOID', 'NO_SIGNUP', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://www.odaily.com.cn/en/newsflash/552388',
    nextStep: 'Wait for verified official launch evidence from a primary source; no signup or account step from this record.',
  },
  {
    ...base,
    id: 'bybit-stocks-1425',
    name: 'Bybit Stocks +1,425',
    category: 'EXCHANGE_VENUE_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Reported Dec 30: 1,425 US stocks/ETFs added to the Bybit Stocks product. Custody UNKNOWN and US eligibility UNKNOWN — never imply share ownership, voting, or dividends from this record. Catalog only; nothing is held, priced, or endorsed in MTI6.',
    flags: ['PLUS_1425_LISTINGS_REPORTED', 'CUSTODY_UNKNOWN', 'US_ELIGIBILITY_UNKNOWN', 'NEVER_IMPLY_OWNERSHIP', 'NO_SIGNUP', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://yourkhabri.com/story/bybit-adds-1-425-us-stocks-and-etfs-to-its-stock-trading-product',
    nextStep: 'Catalog only unless custody structure and US eligibility are verified from primary terms; no signup or wallet step.',
  },
  {
    ...base,
    id: 'binance-bstocks-etf',
    name: 'Binance bStocks tokenized ETFs (14)',
    category: 'EXCHANGE_VENUE_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Reported Dec 30: 14 tokenized ETF bStocks with transfers paused Dec 30-31 for possible payouts; distributions conditional and UNKNOWN. Tokenized is not the underlying ETF held in MTI6. Catalog only; no price, balance, or payout is claimed (UNKNOWN, never zero).',
    flags: ['TOKENIZED_14_ETFS', 'TRANSFERS_PAUSED_2026_12_30_TO_31', 'DISTRIBUTIONS_CONDITIONAL_UNKNOWN', 'NO_SIGNUP', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://dexsheet.com/changes/2026-12-30-binance-pauses-transfers-of-14-etf-bstocks-for-possible-payouts/',
    nextStep: 'Catalog only. Revisit only on verified transfer resumption, distribution terms, and US-eligibility evidence.',
  },
  {
    ...base,
    id: 'scex-btc-start-2027',
    name: 'SCEX BTC start planned Jan 5 2027',
    category: 'EXCHANGE_VENUE_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Dec 30 update to the existing SCEX Vietnam record: BTC trading start planned Jan 5 2027, still NOT trading, Vietnam-only, no US access evidenced. A planned start date is not a market MTI6 can show prices from.',
    flags: ['NOT_TRADING', 'BTC_START_PLANNED_2027_01_05', 'VIETNAM_ONLY', 'NO_US_ACCESS_EVIDENCED', 'UPDATE_TO_EXISTING_SCEX_RECORD', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://bitscall.com/2026/12/30/vietnams-first-licensed-crypto-exchange-plans-january-5-start-for-bitcoin-trading/',
    nextStep: 'Integrator merges this dated update into scex-vietnam in research2928; catalog only until verified trading start plus US-access evidence.',
  },

  // ---- Perp / derivative catalog (never paper) ---------------------
  {
    ...base,
    id: 'tradexyz-plus6-private-perps',
    name: 'trade[XYZ] +6 private perps',
    category: 'PERP_DERIVATIVE_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Dec 29 expansion: +6 private-company perps (13 total, incl. Cognition/Revolut/Perplexity per source). Synthetic — no shares, votes, or dividends — operator oracle, wild moves, US/CA/UK barred. Faded/inert catalog only, never paper-traded, never analysed as if available.',
    flags: ['PLUS_6_PRIVATE_PERPS_13_TOTAL', 'US_CA_UK_BARRED', 'SYNTHETIC_NO_EQUITY', 'OPERATOR_ORACLE', 'NEVER_PAPER', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://dexsheet.com/changes/2026-12-29-trade-xyz-adds-cognition-revolut-perplexity-and-three-more-perps/',
    nextStep: 'None. Stays faded/inert unless US eligibility and a verified official source both change; no paper route.',
  },
  {
    ...base,
    id: 'kucoin-stock-index-perps',
    name: 'KuCoin stock-index perps (5)',
    category: 'PERP_DERIVATIVE_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Reported Dec 30: ABBV/EIDO/SMR/OXY/CEG perps at 20x. Jurisdiction restricted, US eligibility unverified (UNKNOWN — never assume US access). Not a data feed and not earning. Catalog only, never paper.',
    flags: ['ABBV_EIDO_SMR_OXY_CEG_20X', 'JURISDICTION_UNKNOWN', 'US_UNVERIFIED', 'NEVER_PAPER', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://signalxnews.com/news/kucoin-list-5-perp-co-phieu-abbv-eido-smr-oxy-ceg-2026-12-30/?lang=en',
    nextStep: 'None unless jurisdiction/US eligibility is verified from primary terms; no signup, no paper route.',
  },
  {
    ...base,
    id: 'cryptocom-urnmusd-perp',
    name: 'Crypto.com URNMUSD-PERP',
    category: 'PERP_DERIVATIVE_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Reported Dec 30: URNMUSD-PERP listing. Jurisdiction restricted, US eligibility unverified (UNKNOWN — never assume US access); contract detail beyond the listing is UNKNOWN from research. Not a data feed and not earning. Catalog only, never paper.',
    flags: ['URNMUSD_PERP', 'JURISDICTION_UNKNOWN', 'US_UNVERIFIED', 'CONTRACT_DETAIL_UNKNOWN', 'NEVER_PAPER', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://www.t0ols.com/announcements/cryptocom-exchange-2026-12-30-e7e2fb',
    nextStep: 'None unless jurisdiction/US eligibility and contract terms are verified from primary sources; no signup, no paper route.',
  },
  {
    ...base,
    id: 'okx-ngusd-xperp',
    name: 'OKX NGUSD X-Perp',
    category: 'PERP_DERIVATIVE_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Reported Dec 30 08:30 UTC: NGUSD natural-gas commodity X-Perp, 20x, expiry Jan 2 2032. Jurisdiction restricted, US eligibility unverified (UNKNOWN — never assume US access). Not a data feed and not earning. Catalog only, never paper.',
    flags: ['NGUSD_GAS_20X', 'EXPIRY_2032_01_02', 'JURISDICTION_UNKNOWN', 'US_UNVERIFIED', 'NEVER_PAPER', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://exchange.news/news/okx-lists-ngusd-natural-gas-commodity-x-perps-december-30/',
    nextStep: 'None unless jurisdiction/US eligibility is verified from primary terms; no signup, no paper route.',
  },
  {
    ...base,
    id: 'cme-china-sulfur-ammonium-futures',
    name: 'CME China sulfur / ammonium sulphate futures',
    category: 'PERP_DERIVATIVE_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'CME press release: China sulfur and ammonium sulphate futures expected Jan 11 2027 pending regulatory review, licensed benchmarks, venue only. Expected/pending is NOT trading; no price exists to show in MTI6 (UNKNOWN, never zero). Catalog only.',
    flags: ['EXPECTED_2027_01_11_PENDING_REVIEW', 'NOT_TRADING', 'LICENSED_BENCHMARKS', 'VENUE_ONLY', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'https://www.cmegroup.com/media-room/press-releases/2026/12/09/cme-group-to-launchchinasulfurandammoniumsulphatefuturesasfertil',
    sourceUrl: 'UNKNOWN',
    nextStep: 'Catalog only. Revisit only on verified launch plus a licensed/wired feed; no trading route from this record.',
  },

  // ---- Devnet / NFT catalog ----------------------------------------
  {
    ...base,
    id: 'pharos-pq-devnet',
    name: 'Pharos post-quantum devnet',
    category: 'DEVNET_NFT_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Dec 30: post-quantum devnet spanning transactions/consensus/networking, press-release sourced only, official URL UNKNOWN. Devnet is not mainnet and press release is not verification — never labelled LIVE. Catalog record only.',
    flags: ['DEVNET_ONLY', 'PRESS_RELEASE_SOURCED', 'NEVER_LIVE', 'NO_WALLET', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://cointelegraph.com/press-releases/pharos-launches-post-quantum-devnet-spanning-transactions-consensus-and-networking',
    nextStep: 'Wait for verified official mainnet evidence from a primary source; no wallet connection from this record.',
  },
  {
    ...base,
    id: 'bayc-bad-friends-cards',
    name: 'BAYC/Yuga Bad Friends cards',
    category: 'DEVNET_NFT_CATALOG',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Reported Dec 30: bonding-curve collectible cards, speculative, official URL UNKNOWN, impersonator mints expected. No mint, no connect, no wallet step — any mint link arriving elsewhere is treated as impersonator until verified official. Value UNKNOWN, never zero and never a promised return.',
    flags: ['SPECULATIVE_BONDING_CURVE', 'IMPERSONATOR_MINTS_EXPECTED', 'NO_MINT_NO_CONNECT', 'NO_WALLET', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://jump.do/en/news-flash/3267869',
    nextStep: 'None. Catalog warning record only; revisit only on a verified official source, and still no mint without an owner ruling.',
  },

  // ---- Directory catalog, low priority ------------------------------
  {
    ...base,
    id: 'korea-public-events',
    name: 'Korea Public Events API (directory, low)',
    category: 'DIRECTORY_CATALOG_LOW',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth:
      'Directory-reviewed Dec 30, low priority catalog record. Official URL, quota, and commercial/redistribution terms UNKNOWN from research — keyless or directory-listed does not mean licensed. NOT wired.',
    flags: ['DIRECTORY_CATALOG_LOW_PRIORITY', 'TERMS_UNKNOWN', 'NOT_WIRED', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'UNKNOWN',
    sourceUrl: 'https://freeapilist.dev/api/korea-public-events/',
    nextStep: 'Low priority: verify official site + terms from primary source only if the owner wants Korea public-events coverage; no wiring before that.',
  },
];

export const RESEARCH30_CATEGORIES: readonly Research30Category[] = [
  'ETF_CATALOG',
  'EXCHANGE_VENUE_CATALOG',
  'PERP_DERIVATIVE_CATALOG',
  'DEVNET_NFT_CATALOG',
  'DIRECTORY_CATALOG_LOW',
];

/** Derived counts — never hand-typed; parts must sum to the total. */
export function research30CountsByCategory(): Record<Research30Category, number> {
  const counts = Object.fromEntries(
    RESEARCH30_CATEGORIES.map((c) => [c, 0]),
  ) as Record<Research30Category, number>;
  for (const entry of RESEARCH30_CATALOG) counts[entry.category] += 1;
  return counts;
}

export function research30CatalogSummary(): {
  total: number;
  byCategory: Record<Research30Category, number>;
  wired: 0;
  canExecute: false;
} {
  return {
    total: RESEARCH30_CATALOG.length,
    byCategory: research30CountsByCategory(),
    wired: 0,
    canExecute: RESEARCH30_CATALOG_CAN_EXECUTE,
  };
}

/** Honesty validator: returns problems, empty array means clean. */
export function research30CatalogProblems(
  entries: readonly Research30Entry[] = RESEARCH30_CATALOG,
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
    if (/LIVE|CONNECTED|^VERIFIED|^SUPPORTED/.test(e.state)) {
      problems.push(`${e.id}: forbidden claim state ${e.state}`);
    }
    if (e.state !== 'FADED_INERT_CATALOG_ONLY') {
      problems.push(`${e.id}: catalog entry must carry FADED_INERT_CATALOG_ONLY`);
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
    if (e.category === 'PERP_DERIVATIVE_CATALOG' && e.id !== 'cme-china-sulfur-ammonium-futures'
      && !e.flags.includes('NEVER_PAPER')) {
      problems.push(`${e.id}: perp catalog entry must flag NEVER_PAPER`);
    }
    if (e.category === 'DIRECTORY_CATALOG_LOW' && !e.flags.includes('NOT_WIRED')) {
      problems.push(`${e.id}: directory-low entry must flag NOT_WIRED`);
    }
  }
  const counts = research30CountsByCategory();
  const parts = RESEARCH30_CATEGORIES.reduce((sum, c) => sum + counts[c], 0);
  if (entries === RESEARCH30_CATALOG && parts !== entries.length) {
    problems.push(`category counts ${parts} do not sum to total ${entries.length}`);
  }
  return problems;
}
