/* Global Capital Hub (owner direction 2026-12-12): the money
 * menu is a world-capital catalogue — REAL fiat currencies,
 * crypto assets, and FAKE/PAPER kept separate.
 *
 * CATALOGUE ONLY. No exchange rate, balance, APY, yield figure
 * or earnings claim is stored here: FX reference rates come
 * live from the gateway fx.rates action (Frankfurter keyless,
 * ECB daily reference; outside the ECB set reads NO_DATA),
 * balances follow the
 * money-box truth hierarchy, and every earn route is a named
 * route whose return source is explained qualitatively.
 * Bot coverage names existing assignment roles (Research /
 * Risk / Yield / Routing / Security / Builder) — roles are
 * assignments on Tribe principals, never bot identities, and
 * no coverage line claims a bot is live. */
export type CapitalKind = 'fiat' | 'crypto';

export interface CapitalAsset {
  code: string;
  name: string;
  kind: CapitalKind;
  /** Country/region (fiat) or network/class (crypto). */
  region: string;
  /** Qualitative profile — stability/reserve/class notes, no figures. */
  profile: string;
  /** Named earn routes; return source explained, never a rate. */
  earnRoutes: string[];
  strategy: string[];
  /** What can make the owner lose money. */
  riskLoss: string[];
}

/* [code, name, region, profile] — major world fiat currencies. */
const FIAT: Array<[string, string, string, string]> = [
  ['USD', 'US Dollar', 'United States', 'Primary global reserve and settlement currency; cockpit settlement currency.'],
  ['EUR', 'Euro', 'Eurozone', 'Major reserve currency shared across the euro area.'],
  ['GBP', 'British Pound', 'United Kingdom', 'Major reserve currency; London financial centre.'],
  ['JPY', 'Japanese Yen', 'Japan', 'Major reserve and funding currency.'],
  ['CAD', 'Canadian Dollar', 'Canada', 'Commodity-linked reserve currency.'],
  ['AUD', 'Australian Dollar', 'Australia', 'Commodity-linked reserve currency.'],
  ['CHF', 'Swiss Franc', 'Switzerland', 'Traditional safe-haven reserve currency.'],
  ['CNY', 'Chinese Yuan', 'China', 'Large trade currency; managed exchange-rate regime.'],
  ['HKD', 'Hong Kong Dollar', 'Hong Kong', 'Pegged to USD under a linked-rate system.'],
  ['SGD', 'Singapore Dollar', 'Singapore', 'Managed-float regional reserve currency.'],
  ['AED', 'UAE Dirham', 'United Arab Emirates', 'Pegged to USD.'],
  ['INR', 'Indian Rupee', 'India', 'Large emerging-market currency.'],
  ['BRL', 'Brazilian Real', 'Brazil', 'Emerging-market currency, historically volatile.'],
  ['MXN', 'Mexican Peso', 'Mexico', 'Liquid emerging-market trade currency.'],
  ['KRW', 'South Korean Won', 'South Korea', 'Export-economy currency.'],
  ['ZAR', 'South African Rand', 'South Africa', 'Commodity-linked emerging-market currency.'],
  ['TRY', 'Turkish Lira', 'Türkiye', 'High-inflation history; devaluation risk prominent.'],
  ['PLN', 'Polish Zloty', 'Poland', 'Central-European floating currency.'],
  ['SEK', 'Swedish Krona', 'Sweden', 'Nordic floating currency.'],
  ['NOK', 'Norwegian Krone', 'Norway', 'Oil-linked Nordic currency.'],
  ['DKK', 'Danish Krone', 'Denmark', 'Pegged to EUR.'],
  ['NZD', 'New Zealand Dollar', 'New Zealand', 'Commodity-linked Pacific currency.'],
  ['THB', 'Thai Baht', 'Thailand', 'Regional Asian trade currency.'],
  ['IDR', 'Indonesian Rupiah', 'Indonesia', 'Large ASEAN emerging-market currency.'],
  ['PHP', 'Philippine Peso', 'Philippines', 'Remittance-linked ASEAN currency.'],
  ['VND', 'Vietnamese Dong', 'Vietnam', 'Managed emerging-market currency.'],
  ['NGN', 'Nigerian Naira', 'Nigeria', 'Oil-linked African currency; FX controls have applied.'],
  ['KES', 'Kenyan Shilling', 'Kenya', 'East-African regional currency.'],
  ['EGP', 'Egyptian Pound', 'Egypt', 'Emerging-market currency with devaluation episodes.'],
  ['ARS', 'Argentine Peso', 'Argentina', 'Chronic inflation/devaluation history.'],
  ['CLP', 'Chilean Peso', 'Chile', 'Copper-linked South-American currency.'],
  ['COP', 'Colombian Peso', 'Colombia', 'Commodity-linked South-American currency.'],
  ['PEN', 'Peruvian Sol', 'Peru', 'Mining-linked South-American currency.'],
  ['ILS', 'Israeli Shekel', 'Israel', 'Technology-economy floating currency.'],
  ['SAR', 'Saudi Riyal', 'Saudi Arabia', 'Pegged to USD.'],
  ['QAR', 'Qatari Riyal', 'Qatar', 'Pegged to USD.'],
  ['KWD', 'Kuwaiti Dinar', 'Kuwait', 'High unit value; basket-pegged.'],
  ['RUB', 'Russian Ruble', 'Russia', 'Sanctions and capital-control constraints apply.'],
  ['UAH', 'Ukrainian Hryvnia', 'Ukraine', 'War-economy currency; elevated risk.'],
  ['PKR', 'Pakistani Rupee', 'Pakistan', 'Emerging-market currency, inflation pressure.'],
  ['BDT', 'Bangladeshi Taka', 'Bangladesh', 'Garment-export economy currency.'],
  ['LKR', 'Sri Lankan Rupee', 'Sri Lanka', 'Post-crisis emerging-market currency.'],
];

/* Government-security names where they are the standard route. */
const GOV_ROUTE: Record<string, string> = {
  USD: 'Treasury bills / notes (US government securities)',
  EUR: 'Euro-area government bonds',
  GBP: 'UK gilts (government securities)',
  JPY: 'JGBs (Japanese government bonds)',
  CAD: 'Government of Canada bonds',
  AUD: 'Australian government bonds',
  CHF: 'Swiss government bonds',
  INR: 'Indian government securities (G-Secs)',
  BRL: 'Tesouro Direto (Brazilian government securities)',
  MXN: 'CETES (Mexican treasury certificates)',
};

const FIAT_EARNS = [
  'Savings accounts (interest paid by the bank)',
  'Money market funds (short-term securities income)',
  'Government securities (coupon interest)',
  'Corporate bonds (coupon interest, credit risk)',
  'Lending products (borrower interest, default risk)',
  'Cashback / Banking Bonuses / Referral Programs (Earnings World)',
];
const FIAT_STRATEGY = [
  'Hold for settlement and stability before yield chasing',
  'Ladder maturities so cash frees up on a schedule',
  'Compare conversion cost before any cross-border route',
  'Paper-simulate the position in the money box first',
];
const FIAT_RISK = [
  'Inflation erodes purchasing power',
  'Exchange-rate movement vs the cockpit settlement currency',
  'Central-bank policy changes (rates, controls, redenomination)',
  'Bank/custodian failure or account freeze',
  'Political instability and capital controls',
];

/* [code, name, region/class, profile, earnRoutes] */
const CRYPTO: Array<[string, string, string, string, string[]]> = [
  ['BTC', 'Bitcoin', 'Bitcoin network', 'Largest crypto asset; proof-of-work store-of-value narrative.', ['Trading', 'BTCFi', 'Lending', 'Vaults', 'Cross-Chain']],
  ['ETH', 'Ethereum', 'Ethereum network', 'Smart-contract platform asset; staking-secured.', ['Trading', 'Staking', 'Restaking', 'Yield Farming', 'Lending', 'Vaults', 'Derivatives']],
  ['SOL', 'Solana', 'Solana network', 'High-throughput smart-contract platform asset.', ['Trading', 'Staking', 'Yield Farming', 'Liquidity', 'DePIN']],
  ['XRP', 'XRP', 'XRP Ledger', 'Payments-focused ledger asset.', ['Trading', 'Liquidity', 'Cross-Chain']],
  ['ADA', 'Cardano', 'Cardano network', 'Proof-of-stake smart-contract platform asset.', ['Trading', 'Staking', 'Liquidity']],
  ['AVAX', 'Avalanche', 'Avalanche network', 'Subnet smart-contract platform asset.', ['Trading', 'Staking', 'Yield Farming', 'Liquidity']],
  ['USDC', 'USD Coin', 'Stablecoin (USD)', 'Dollar-denominated stablecoin; issuer-reserve backed.', ['Lending', 'Yield Farming', 'Vaults', 'Liquidity', 'Trading']],
  ['USDT', 'Tether', 'Stablecoin (USD)', 'Dollar-denominated stablecoin; issuer-reserve backed.', ['Lending', 'Yield Farming', 'Vaults', 'Liquidity', 'Trading']],
  ['DAI', 'Dai', 'Stablecoin (USD)', 'Crypto-collateralised dollar stablecoin.', ['Lending', 'Vaults', 'Liquidity', 'Trading']],
  ['WETH', 'Wrapped Ether', 'Ethereum (wrapped)', 'ERC-20 wrapped ETH used across DeFi venues.', ['Liquidity', 'Lending', 'Yield Farming', 'Trading']],
  ['WBTC', 'Wrapped Bitcoin', 'Ethereum (wrapped)', 'Custodied BTC represented on Ethereum.', ['Lending', 'Liquidity', 'Vaults', 'Trading']],
  ['LINK', 'Chainlink', 'Oracle network', 'Oracle-network token; data feeds for contracts.', ['Trading', 'Staking', 'Liquidity']],
  ['DOT', 'Polkadot', 'Polkadot network', 'Relay-chain interoperability asset.', ['Trading', 'Staking', 'Liquidity']],
  ['MATIC', 'Polygon', 'Polygon network', 'Ethereum scaling-network asset.', ['Trading', 'Staking', 'Liquidity']],
  ['ATOM', 'Cosmos', 'Cosmos network', 'Interchain hub asset.', ['Trading', 'Staking', 'Liquidity']],
  ['NEAR', 'NEAR Protocol', 'NEAR network', 'Sharded smart-contract platform asset.', ['Trading', 'Staking', 'Liquidity']],
  ['ARB', 'Arbitrum', 'Ethereum L2', 'Optimistic-rollup governance asset.', ['Trading', 'Liquidity', 'Yield Farming']],
  ['OP', 'Optimism', 'Ethereum L2', 'Optimistic-rollup governance asset.', ['Trading', 'Liquidity', 'Yield Farming']],
  ['BASE-ASSETS', 'Tokenized Assets', 'Tokenized class', 'Tokenized real-world assets (securities, commodities, property claims) — class entry, each token verified individually before any use.', ['Lending', 'Vaults', 'Trading']],
];
const CRYPTO_STRATEGY = [
  'Catalogue-verified tokens only; honeypot gate before any handoff',
  'Small proof size first; owner approves and signs personally',
  'Paper-simulate amount/asset in the money box before real preparation',
  'Check liquidity depth and route cost before preparing',
];
const CRYPTO_RISK = [
  'Volatility — sharp drawdowns are normal',
  'Smart-contract failure or exploit',
  'Stablecoin depegging / issuer reserve risk (stablecoins)',
  'Regulatory changes and venue restrictions',
  'Custody loss: seed/private-key compromise is irreversible',
  'Liquidity drying up on thin pairs',
];

export const CAPITAL_ASSETS: CapitalAsset[] = [
  ...FIAT.map(([code, name, region, profile]): CapitalAsset => ({
    code,
    name,
    kind: 'fiat',
    region,
    profile,
    earnRoutes: GOV_ROUTE[code]
      ? [GOV_ROUTE[code], ...FIAT_EARNS.filter((r) => !r.startsWith('Government'))]
      : [...FIAT_EARNS],
    strategy: [...FIAT_STRATEGY],
    riskLoss: [...FIAT_RISK],
  })),
  ...CRYPTO.map(([code, name, region, profile, earnRoutes]): CapitalAsset => ({
    code,
    name,
    kind: 'crypto',
    region,
    profile,
    earnRoutes,
    strategy: [...CRYPTO_STRATEGY],
    riskLoss: [...CRYPTO_RISK],
  })),
];

export function capitalAssetOf(code: string): CapitalAsset | null {
  return CAPITAL_ASSETS.find((a) => a.code === code.toUpperCase()) ?? null;
}

/** FX truth: governed source is Frankfurter (keyless ECB daily
 *  reference) via gateway fx.rates. Reference only, never a
 *  tradable quote; unsupported fiat reads NO_DATA. */
export const FX_RATE_STATE = 'FRANKFURTER_ECB_REFERENCE' as const;

/** ECB reference set served by Frankfurter v1 — must match the
 *  gateway FX_SUPPORTED list in mti6-proxy-fx-onchain.mjs. */
export const FX_SUPPORTED: string[] = [
  'AUD', 'BGN', 'BRL', 'CAD', 'CHF', 'CNY', 'CZK', 'DKK', 'EUR',
  'GBP', 'HKD', 'HUF', 'IDR', 'ILS', 'INR', 'ISK', 'JPY', 'KRW',
  'MXN', 'MYR', 'NOK', 'NZD', 'PHP', 'PLN', 'RON', 'SEK', 'SGD',
  'THB', 'TRY', 'USD', 'ZAR',
];

/** Bot coverage: existing assignment roles, what each watches.
 *  Assignment labels only; coverage is a design map, not live
 *  activity, and workers stay page-open / server HOLD. */
export const CAPITAL_BOT_COVERAGE: Array<{ role: string; watches: string }> = [
  { role: 'Research', watches: 'Asset, protocol and news intelligence; countries, central banks, economic developments' },
  { role: 'Risk', watches: 'Threats, warnings and changes; inflation, devaluation, sovereign/banking risk, loss scenarios' },
  { role: 'Yield', watches: 'Return opportunities and yield trends; return-source checks (never an invented APY)' },
  { role: 'Routing', watches: 'Paths, networks and conversion routes; cross-border cheapest-path comparison' },
  { role: 'Security', watches: 'Permissions, contract warnings, custody concerns; banking/exchange security, scam/honeypot gates' },
  { role: 'Builder', watches: 'Strategy construction, capital planning, composability; hub surfaces and verification of every figure shown' },
];

/* ---- Capital Intelligence Command Center (sections A–I,
 * owner direction 2026-12-12). Computed qualitative layer
 * over the catalogue: identity/function/ecosystem/market,
 * earn source + why + who pays, full strategy questions,
 * risk categories + cases, comparison, per-asset bot
 * coverage and World Globe linkage. No APY, rate, balance,
 * cost basis or return figure is stored or claimed here;
 * measured values only ever come from governed live reads
 * with truth states. Qualitative bands are analysis labels,
 * never a score and never a recommendation. */
export interface EarnSource {
  route: string;
  source: string;
  why: string;
  whoPays: string;
  risks: string;
}
export interface StrategyAnalysis {
  name: string;
  what: string;
  how: string;
  required: string;
  creates: string;
  destroys: string;
  wrong: string;
  benefits: string;
  appropriate: string;
  capital: 'Low' | 'Medium' | 'High';
  horizon: string;
  complexity: 'Beginner' | 'Intermediate' | 'Advanced';
}
export interface CapitalIntelligence {
  centralBankOrNetwork: string;
  globalUsage: string;
  identity: string[];
  functions: string[];
  ecosystem: string[];
  market: string[];
  riskOverview: string[];
  earnSources: EarnSource[];
  strategies: StrategyAnalysis[];
  riskCategories: string[];
  cases: { best: string; expected: string; stress: string; failure: string };
  globe: { geographic: string; network: string; protocol: string; risk: string; opportunity: string };
}

const CENTRAL_BANK: Record<string, string> = {
  USD: 'Federal Reserve', EUR: 'European Central Bank', GBP: 'Bank of England',
  JPY: 'Bank of Japan', CAD: 'Bank of Canada', AUD: 'Reserve Bank of Australia',
  CHF: 'Swiss National Bank', CNY: "People's Bank of China", HKD: 'Hong Kong Monetary Authority',
  SGD: 'Monetary Authority of Singapore', AED: 'Central Bank of the UAE',
  INR: 'Reserve Bank of India', BRL: 'Banco Central do Brasil', MXN: 'Banco de México',
  KRW: 'Bank of Korea', ZAR: 'South African Reserve Bank', TRY: 'Central Bank of Türkiye',
  PLN: 'Narodowy Bank Polski', SEK: 'Sveriges Riksbank', NOK: 'Norges Bank',
  DKK: 'Danmarks Nationalbank', NZD: 'Reserve Bank of New Zealand', THB: 'Bank of Thailand',
  IDR: 'Bank Indonesia', PHP: 'Bangko Sentral ng Pilipinas', NGN: 'Central Bank of Nigeria',
  KES: 'Central Bank of Kenya', EGP: 'Central Bank of Egypt', ARS: 'Banco Central de la República Argentina',
  CLP: 'Banco Central de Chile', COP: 'Banco de la República (Colombia)', PEN: 'Banco Central de Reserva del Perú',
  ILS: 'Bank of Israel', SAR: 'Saudi Central Bank', QAR: 'Qatar Central Bank',
  KWD: 'Central Bank of Kuwait', RUB: 'Bank of Russia', UAH: 'National Bank of Ukraine',
  PKR: 'State Bank of Pakistan', BDT: 'Bangladesh Bank', LKR: 'Central Bank of Sri Lanka',
  VND: 'State Bank of Vietnam',
};

function earnSourceOf(route: string): EarnSource {
  const r = route.toLowerCase();
  const pick = (source: string, why: string, whoPays: string, risks: string): EarnSource =>
    ({ route, source, why, whoPays, risks });
  if (r.includes('restaking')) return pick('Service fees / rewards from secured services', 'Operators extend staked capital to secure extra services', 'The services and their users', 'Slashing, smart-contract and operator risk stack on staking risk');
  if (r.includes('staking')) return pick('Network issuance and transaction fees', 'Validators lock capital to secure the network', 'The protocol (issuance) and network users (fees)', 'Slashing, lock-up, price drawdown while staked');
  if (r.includes('lending')) return pick('Borrower interest', 'Borrowers pay for liquidity / leverage', 'Borrowers', 'Default, liquidation cascade, smart-contract or custodian failure');
  if (r.includes('liquidity')) return pick('Trading fees and/or incentives', 'Pools need depth so traders can swap', 'Traders (fees) and protocols (incentives)', 'Impermanent loss, thin-pool slippage, contract exploit');
  if (r.includes('vault')) return pick('Underlying strategy income', 'Vaults automate a named underlying route', 'Whoever pays the underlying route', 'Layered contract, strategy and depeg risk');
  if (r.includes('derivative')) return pick('Counterparty premium / funding', 'Traders pay for leveraged or hedged exposure', 'The other side of the contract', 'Liquidation, funding flips, venue failure');
  if (r.includes('depin')) return pick('Customer payments for physical services', 'Networks pay for real-world capacity (compute, wireless, storage)', 'End customers of the service', 'Demand shortfall, hardware and token-price risk');
  if (r.includes('cross-chain') || r.includes('bridge')) return pick('Bridge / routing fees and incentives', 'Capital must move between networks', 'Users moving capital', 'Bridge exploit is a leading loss category');
  if (r.includes('btcfi')) return pick('BTC-denominated lending / structured income', 'BTC holders seek income without selling', 'Borrowers / product counterparties', 'Custody, wrapping and counterparty risk');
  if (r.includes('yield farming')) return pick('Fees plus incentive emissions', 'Protocols subsidise liquidity to bootstrap markets', 'Traders and the issuing protocol', 'Emissions end, impermanent loss, exploit');
  if (r.includes('treasury') || r.includes('gilt') || r.includes('government') || r.includes('cetes') || r.includes('tesouro') || r.includes('jgb') || r.includes('bond')) return pick('Coupon interest', 'Governments/issuers borrow to fund spending', 'The issuing government or company (ultimately taxpayers/revenue)', 'Rate rises cut bond prices; inflation; issuer credit');
  if (r.includes('savings')) return pick('Bank interest', 'Banks lend deposits out at a spread', 'The bank, from its lending income', 'Inflation above the rate; bank failure above insured limits');
  if (r.includes('money market')) return pick('Short-term securities income', 'Funds hold T-bills/commercial paper', 'The underlying issuers/borrowers', 'Not a bank deposit; rare gating/breaking-the-buck events');
  if (r.includes('cashback') || r.includes('bonus') || r.includes('referral')) return pick('Merchant / program marketing budgets', 'Programs pay to acquire and retain customers', 'Merchants and program operators', 'Terms change, clawbacks, spending to earn');
  if (r.includes('trading')) return pick('Appreciation / counterparty loss', 'Price moves between entry and exit', 'The counterparty who sold / bought the other side', 'Volatility, fees, slippage, timing');
  return pick('Route-specific income — verify before use', 'Named catalogue route; mechanism must be confirmed per venue', 'Identified per venue before any use', 'Unverified route: treat as UNKNOWN until sourced');
}

function strategiesOf(a: CapitalAsset): StrategyAnalysis[] {
  const base = (s: Partial<StrategyAnalysis> & { name: string }): StrategyAnalysis => ({
    what: '', how: '', required: '', creates: '', destroys: '', wrong: '',
    benefits: '', appropriate: '', capital: 'Low', horizon: 'Months', complexity: 'Beginner', ...s,
  });
  if (a.kind === 'fiat') {
    return [
      base({
        name: `${a.code} savings / treasury ladder`,
        what: `Hold ${a.code} in savings and/or government securities with staggered maturities.`,
        how: 'Split capital across maturities so cash frees up on a schedule; reinvest or spend as each rung matures.',
        required: 'A bank/brokerage account in your name; identity checks are the provider\u2019s, never MTI6\u2019s.',
        creates: 'Interest/coupon income paid by the bank or issuer.',
        destroys: 'Inflation above the rate; early-exit penalties; FX movement vs USD.',
        wrong: 'Bank/custodian failure, capital controls, redenomination.',
        benefits: 'The issuer borrows cheaply; you earn the interest.',
        appropriate: 'Settlement cash and stability capital, before any yield chasing.',
        capital: 'Low', horizon: 'Days to years', complexity: 'Beginner',
      }),
      base({
        name: `${a.code} conversion hold`,
        what: `Hold ${a.code} for a planned future spend or conversion.`,
        how: 'Compare conversion routes/costs first; paper-simulate the position in the money box.',
        required: 'A governed FX reference (ECB daily via gateway) plus a real venue quote before acting.',
        creates: 'Avoided conversion spread; favourable rate movement.',
        destroys: 'Adverse rate movement; wide retail spreads and fees.',
        wrong: 'Controls or sanctions block the route; reference rate is not a tradable quote.',
        benefits: 'Conversion venues earn the spread — compare them.',
        appropriate: 'Known future obligations in this currency.',
        capital: 'Low', horizon: 'Days to months', complexity: 'Beginner',
      }),
    ];
  }
  const out: StrategyAnalysis[] = [
    base({
      name: `${a.code} hold (spot, self-custody)`,
      what: `Own ${a.code} outright in your own wallet.`,
      how: 'Catalogue-verified token, honeypot gate, small proof size, owner approves and signs personally.',
      required: 'Your wallet and public watch address; seed/private key never enters MTI6.',
      creates: 'Appreciation if demand grows; no income by itself.',
      destroys: 'Drawdowns, fees, slippage, custody loss.',
      wrong: 'Scam token, wrong network, seed compromise — irreversible.',
      benefits: 'Sellers exit; liquidity venues earn fees.',
      appropriate: 'Long-horizon exposure you can afford to see fall sharply.',
      capital: 'Low', horizon: 'Months to years', complexity: 'Beginner',
    }),
  ];
  if (a.earnRoutes.some((r) => r.toLowerCase().includes('staking'))) {
    out.push(base({
      name: `${a.code} staking`,
      what: `Lock ${a.code} to help secure its network.`,
      how: 'Delegate or run a validator through a verified route; rewards accrue per network rules.',
      required: 'Stakable balance, lock-up acceptance, verified staking route.',
      creates: 'Issuance + fee rewards paid by the protocol/users.',
      destroys: 'Slashing, lock-up during drawdowns, validator fees.',
      wrong: 'Validator downtime/misconduct, contract exploit, depeg of liquid-staking receipts.',
      benefits: 'The network gains security; validators earn commission.',
      appropriate: 'Capital you will not need during the lock-up.',
      capital: 'Medium', horizon: 'Months to years', complexity: 'Intermediate',
    }));
  }
  if (a.earnRoutes.some((r) => r.toLowerCase().includes('lending'))) {
    out.push(base({
      name: `${a.code} lending`,
      what: `Supply ${a.code} to a lending market.`,
      how: 'Deposit into a verified market; borrowers post collateral and pay interest.',
      required: 'Verified market, collateral/liquidation understanding, exit-liquidity check.',
      creates: 'Borrower interest.',
      destroys: 'Bad debt, liquidation cascades, contract exploit.',
      wrong: 'Oracle failure, governance attack, frozen withdrawals.',
      benefits: 'Borrowers get leverage/liquidity; the protocol takes a reserve cut.',
      appropriate: 'Idle capital after paper simulation and risk review.',
      capital: 'Medium', horizon: 'Days to months', complexity: 'Intermediate',
    }));
  }
  if (a.earnRoutes.some((r) => r.toLowerCase().includes('liquidity'))) {
    out.push(base({
      name: `${a.code} liquidity provision`,
      what: `Supply ${a.code} to a trading pool.`,
      how: 'Deposit pair assets; earn a share of swap fees/incentives.',
      required: 'Pair asset, impermanent-loss understanding, pool depth check.',
      creates: 'Trading fees and incentives paid by traders/protocols.',
      destroys: 'Impermanent loss vs simply holding; exploit; emissions ending.',
      wrong: 'Thin pool, rug/exploit, one side depegs.',
      benefits: 'Traders get depth; the protocol bootstraps its market.',
      appropriate: 'Only where fee flow is evidenced, never assumed.',
      capital: 'Medium', horizon: 'Weeks to months', complexity: 'Advanced',
    }));
  }
  return out;
}

export function capitalIntelligenceOf(a: CapitalAsset): CapitalIntelligence {
  const fiat = a.kind === 'fiat';
  const stable = a.region.toLowerCase().includes('stablecoin');
  return {
    centralBankOrNetwork: fiat ? (CENTRAL_BANK[a.code] ?? `Issuing central bank (${a.region})`) : a.region,
    globalUsage: fiat
      ? `${a.region} legal tender; settlement, savings and trade invoicing. ${a.profile}`
      : `${a.region} asset; transfer, collateral and DeFi settlement where supported. ${a.profile}`,
    identity: fiat
      ? [`${a.name} (${a.code})`, `Country/region: ${a.region}`, `Central bank: ${CENTRAL_BANK[a.code] ?? 'issuing central bank'}`, a.profile]
      : [`${a.name} (${a.code})`, `Network/class: ${a.region}`, a.profile,
         a.code === 'BTC' ? 'Layer-1, fixed-supply asset' : stable ? 'Dollar-denominated stablecoin class' : 'Native/wrapped network asset — verify contract anchors before use'],
    functions: fiat
      ? ['Settlement and unit of account', 'Savings store (inflation-exposed)', 'Trade and remittance rail']
      : a.code === 'BTC'
        ? ['Store of value', 'Settlement network', 'Collateral asset']
        : stable
          ? ['Dollar settlement on-chain', 'Collateral asset', 'Trading quote currency']
          : ['Network utility / gas or governance', 'Collateral asset', 'DeFi settlement'],
    ecosystem: fiat
      ? ['Banking system', 'Government securities market', 'FX conversion venues', 'Earnings World routes (cashback, bonuses, referrals)']
      : ['Native network', 'Wrapped forms (verify custodian/bridge)', 'Bridges (exploit-risk category)', 'Major protocols per DEX and CEX World workspaces'],
    market: fiat
      ? ['Volatility vs USD: see ECB reference state, never invented', 'Liquidity: deepest in reserve currencies', 'Maturity: established monetary system']
      : ['Volatility: high vs fiat (qualitative)', 'Liquidity: check pair depth before preparing', 'Maturity: catalogue entry, UNVERIFIED until sourced'],
    riskOverview: fiat
      ? ['Inflation / purchasing-power loss', 'Depreciation vs settlement currency', 'Sovereign and banking risk', 'Capital controls / sanctions where applicable']
      : ['Technical / smart-contract', 'Regulatory', 'Counterparty / custodian', 'Bridge and custody'],
    earnSources: a.earnRoutes.map(earnSourceOf),
    strategies: strategiesOf(a),
    riskCategories: fiat
      ? ['Market (FX) risk', 'Liquidity risk', 'Sovereign risk', 'Banking/custody risk', 'Regulatory risk', 'Counterparty risk']
      : ['Market risk', 'Liquidity risk', 'Smart-contract risk', 'Protocol risk', 'Custody risk', 'Bridge risk', 'Regulatory risk', 'Counterparty risk'],
    cases: fiat
      ? {
          best: 'Stable purchasing power plus interest above inflation.',
          expected: 'Interest partly offsets inflation; FX moves both ways.',
          stress: 'Sharp depreciation / inflation spike erodes real value.',
          failure: 'Controls, freeze or redenomination impair access/value.',
        }
      : {
          best: 'Adoption and liquidity grow; position appreciates.',
          expected: 'Wide price swings; income routes vary with demand.',
          stress: 'Heavy drawdown; liquidity thins; exits cost more.',
          failure: 'Exploit, depeg or custody loss impairs capital.',
        },
    globe: {
      geographic: fiat ? a.region : 'Global, network-native (no single country)',
      network: fiat ? 'Banking / FX rails' : a.region,
      protocol: fiat ? 'Government securities + banking products' : 'DEX and CEX World workspaces for this asset class',
      risk: 'Concentrations/dependencies: catalogue map only — live concentration data NOT_CONNECTED',
      opportunity: 'Yield sources / activity centres: named routes only, evidenced before any claim',
    },
  };
}

/** Section G comparison — qualitative analysis bands only,
 *  not a score, not a recommendation. */
export const CAPITAL_COMPARISON: Array<{ factor: string; btcHold: string; ethStake: string; stableLending: string }> = [
  { factor: 'Complexity', btcHold: 'Low', ethStake: 'Medium', stableLending: 'Medium' },
  { factor: 'Risk', btcHold: 'Medium', ethStake: 'Medium', stableLending: 'Medium' },
  { factor: 'Liquidity', btcHold: 'High', ethStake: 'Medium', stableLending: 'High' },
  { factor: 'Yield source', btcHold: 'Appreciation only', ethStake: 'Issuance + fees', stableLending: 'Borrower interest' },
  { factor: 'Volatility', btcHold: 'High', ethStake: 'High', stableLending: 'Low (depeg tail risk)' },
  { factor: 'Custody', btcHold: 'Self-custody', ethStake: 'Validator/contract', stableLending: 'Lending contract' },
  { factor: 'Loss case', btcHold: 'Drawdown / seed loss', ethStake: 'Slashing + drawdown', stableLending: 'Bad debt / depeg / exploit' },
];
