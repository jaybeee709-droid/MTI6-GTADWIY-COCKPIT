/* Trading modes + screen operations map (owner Dec 26 02:34 EST).
 * 58 DEX/CEX screens do different things each; CEX assets can do
 * what CEX venues do, DEX assets what DEX venues do, bonds/stocks
 * their own operations. Pocket-Option-style fixed-time is ONE
 * trading mode among several, not the whole trading screen.
 * Availability law: a mode is bright only where a feed/exchange
 * is wired; faded modes are inert, tap explains. Paper bright
 * where feed wired; real money prepare-only, CAN_EXECUTE=false. */
import { CRYPTO_WORKSPACES, CRYPTO_WORKSPACE_GROUPS } from './crypto-workspaces-data';

export type VenueType = 'DEX' | 'CEX' | 'DEX+CEX' | 'STOCKS' | 'BONDS' | 'DERIVATIVES' | 'INFRA' | 'ALL';
export interface TradingMode {
  id: 'spot' | 'fixed-time' | 'perps' | 'futures' | 'options' | 'margin';
  label: string;
  plain: string;
  venues: VenueType[];
  /** Bright only when a lawful feed/exchange leg is wired today. */
  wired: boolean;
  wiredNote: string;
  screenIds: string[];
}
export const TRADING_MODES: TradingMode[] = [
  {
    id: 'spot', label: 'Spot — buy / sell the asset itself',
    plain: 'Own the coin/stock/bond ETF outright. The basic trade every venue does.',
    venues: ['DEX', 'CEX', 'STOCKS', 'BONDS'], wired: true,
    wiredNote: 'Paper bright: keyless crypto chain + Finnhub gateway quotes. Real spot prepare-only until you sign a licensed venue / connect wallet and sign yourself.',
    screenIds: ['trading', 'swap', 'dex-aggregation', 'cex-intelligence', 'markets-assets'],
  },
  {
    id: 'fixed-time', label: 'PO Trading — Fixed-Time HIGHER / LOWER (Pocket Option way)',
    plain: 'Pick HIGHER or LOWER, pick a time (30s–1d), fixed payout if right, lose stake if wrong. One option on the trading screen, not the only way to trade.',
    venues: ['DEX', 'CEX', 'STOCKS', 'BONDS'], wired: true,
    wiredNote: 'Paper bright in the Fixed-Time Arena for wired-feed assets only; faded assets inert. Real fixed-time only on CFTC-regulated venues, none hooked up — prepare-only.',
    screenIds: ['trading', 'prediction'],
  },
  {
    id: 'perps', label: 'Perpetuals (perps)',
    plain: 'Leveraged contract tracking the price, no expiry, funding payments. CEX and perp-DEX venues.',
    venues: ['CEX', 'DERIVATIVES'], wired: false,
    wiredNote: 'Faded OFF: no perp venue/feed hooked up and US access restricted on most venues. Catalog + education only until a lawful wired venue exists.',
    screenIds: ['perpetuals', 'margin-leverage'],
  },
  {
    id: 'futures', label: 'Futures',
    plain: 'Contract to buy/sell at a set price on a set date. CME for stocks/bonds/commodities, CEX for crypto.',
    venues: ['CEX', 'STOCKS', 'BONDS', 'DERIVATIVES'], wired: false,
    wiredNote: 'Faded OFF: no futures venue/feed hooked up; regulated routes need licensed broker KYC (parked under email-only-or-nothing).',
    screenIds: ['futures', 'structured-credit'],
  },
  {
    id: 'options', label: 'Options',
    plain: 'Right, not obligation, to buy (call) or sell (put) at a strike price by expiry. Premium is the max loss buying.',
    venues: ['CEX', 'STOCKS', 'DERIVATIVES'], wired: false,
    wiredNote: 'Faded OFF: no options chain feed/venue hooked up yet. Paper options screen catalogued; turns bright when a lawful chain feed wires in.',
    screenIds: ['options', 'synthetics-cdp'],
  },
  {
    id: 'margin', label: 'Margin / leverage',
    plain: 'Borrow to trade bigger. Losses can exceed the stake and liquidation is real — highest risk mode.',
    venues: ['CEX', 'DERIVATIVES'], wired: false,
    wiredNote: 'Faded OFF: no margin venue hooked up, and margin is never bot-automated here. Education + risk screens only.',
    screenIds: ['margin-leverage', 'liquidations', 'borrowing'],
  },
];

/* What each screen category does, by venue type. Counts are
 * derived from the canonical 58, never hand-summed in copy. */
export interface ScreenOpsRow {
  group: string; label: string; screens: number;
  venues: VenueType[]; operations: string; brightNote: string;
}
const GROUP_OPS: Record<string, { venues: VenueType[]; operations: string; brightNote: string }> = {
  core: { venues: ['ALL'], operations: 'Command, globe, markets, chains, protocols, opportunities, positions, portfolio, intelligence, risk, security, encyclopedia, live data, bot ops', brightNote: 'Bright where keyless feeds answer; NO_DATA honest where not.' },
  trading: { venues: ['DEX', 'CEX'], operations: 'Spot trading command, swaps, DEX aggregation, CEX intelligence, arbitrage, flash loans', brightNote: 'Spot/fixed-time paper bright on wired feeds; CEX execution faded until you sign a licensed exchange.' },
  routing: { venues: ['DEX'], operations: 'Cross-chain routing, bridges', brightNote: 'Quotes/catalog bright keyless where legs answer; moving funds prepare-only, you sign.' },
  yield: { venues: ['DEX', 'CEX'], operations: 'Liquidity, yield farming, staking, liquid staking, restaking, lending, borrowing, liquidations, vaults, yield aggregation, structured credit', brightNote: 'Rates/APY bright keyless (DefiLlama); depositing faded until wallet + your signature.' },
  derivatives: { venues: ['DERIVATIVES', 'CEX'], operations: 'Perpetuals, futures, options, synthetics/CDPs, margin/leverage', brightNote: 'Faded OFF as trading modes: no venue hooked up, US restrictions named; catalog/education bright.' },
  infrastructure: { venues: ['INFRA'], operations: 'Mining/PoW, validators, nodes, RPC, DePIN, AI/compute, modular infra, identity', brightNote: 'RPC/heads bright keyless; earning joins are your tap, email-only-or-nothing.' },
  specialized: { venues: ['DEX', 'CEX'], operations: 'BTCFi, RWA, NFT-Fi, GameFi, SocialFi, prediction markets, oracle markets, insurance, governance, gauge/incentives, payments', brightNote: 'Catalogs bright; each asset bright only with a wired feed, else faded inert.' },
};
export const SCREEN_OPS: ScreenOpsRow[] = CRYPTO_WORKSPACE_GROUPS.map((g) => ({
  group: g.id, label: g.label,
  screens: CRYPTO_WORKSPACES.filter((w) => w.group === g.id).length,
  ...GROUP_OPS[g.id],
}));
export const tradingModeCounts = () => ({
  modes: TRADING_MODES.length,
  brightModes: TRADING_MODES.filter((m) => m.wired).length,
  fadedModes: TRADING_MODES.filter((m) => !m.wired).length,
  screens: CRYPTO_WORKSPACES.length,
});
