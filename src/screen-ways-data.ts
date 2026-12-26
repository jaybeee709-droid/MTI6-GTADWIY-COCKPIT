/* Alternative ways + bot earning, every screen (owner Dec 26
 * 02:44 EST): like PO Trading is another way to trade, most
 * screens have more than one way of doing them. Each way is a
 * mode selector option; bright only where wired, faded inert
 * tap-explains. Bots can earn paper on every bright way with
 * caps/stops/diversification/verified-only fills and an honest
 * ledger; real money prepare-only, owner approves/signs, never
 * guaranteed, CAN_EXECUTE=false. */
export interface ScreenWay {
  screen: string; ways: { label: string; wired: boolean; paper: boolean; botPaper: string }[];
}
/* paper=true where a bot paper engine exists (spot, PO, stocks
 * paperFill + paper-engines.ts perps/futures/options/prediction/
 * yield/staking/swap/bridge/infra/NFT, owner Dec 26 03:14).
 * Engines fill only on verified fresh input else PENDING_NO_DATA;
 * perps/futures/options real venues remain faded OFF. */
const W = (label: string, wired: boolean, botPaper: string, paper = false) => ({ label, wired, paper, botPaper });
export const SCREEN_WAYS: ScreenWay[] = [
  { screen: 'Trading (spot / PO / perps)', ways: [
    W('Spot buy/sell', true, 'STAR+Tribes $10 paper, verified quote only', true),
    W('PO Trading fixed-time', true, 'bot pick HIGHER/LOWER, caps $10/$25, 20% stop, ledger', true),
    W('Perps', false, 'PAPER_SIMULATED engine on verified spot price, caps 5x; real venue faded OFF — US restricted', true),
    W('Margin', false, 'faded OFF — never bot-automated')] },
  { screen: 'Swap', ways: [
    W('Direct DEX swap quote', true, 'bot compares quotes paper, you sign real', true),
    W('Aggregator best-route', true, 'bot routes paper across DEXes', true),
    W('OTC / RFQ desk', false, 'faded OFF — no desk hooked up'),
    W('CEX convert', false, 'faded OFF — KYC exchange parked')] },
  { screen: 'Yield / Earn', ways: [
    W('Lending supply', true, 'bot tracks APY paper, deposit prepare-only', true),
    W('Vault auto-compound', true, 'bot compares vault APY paper', true),
    W('Yield farming LP', true, 'bot paper LP, impermanent-loss labelled', true),
    W('CEX Earn', false, 'faded OFF — KYC exchange parked')] },
  { screen: 'Staking', ways: [
    W('Native staking', true, 'bot paper stake, rewards labelled estimate', true),
    W('Liquid staking', true, 'bot paper LST, depeg risk labelled', true),
    W('Restaking', true, 'bot paper restake, slashing risk labelled', true),
    W('CEX staking', false, 'faded OFF — KYC exchange parked')] },
  { screen: 'Routing / Bridges', ways: [
    W('Bridge direct', true, 'bot quote-compare paper, you sign real', true),
    W('Aggregator route', true, 'bot best-route paper', true),
    W('CEX withdraw-to-chain', false, 'faded OFF — KYC exchange parked')] },
  { screen: 'Derivatives', ways: [
    W('Perps', false, 'PAPER_SIMULATED engine on verified spot price, caps 5x; real venue faded OFF — US restricted', true),
    W('Futures', false, 'PAPER_SIMULATED engine on verified spot, basis labelled; real broker faded OFF', true),
    W('Options', false, 'PAPER_SIMULATED engine, strike=verified spot, premium=max loss; real chain faded OFF', true),
    W('Prediction markets', true, 'bot paper positions, verified prices only', true)] },
  { screen: 'Infrastructure earning', ways: [
    W('Mining / PoW catalog', true, 'bot research paper, joins your tap', true),
    W('Validator / node', true, 'bot paper node economics, setup your tap', true),
    W('DePIN / bandwidth', true, 'bot paper earnings tracker, joins your tap', true),
    W('RPC providing', false, 'faded OFF — no provider account wired')] },
  { screen: 'Stocks / Bonds', ways: [
    W('Spot stocks/ETFs paper', true, 'bot $10 paper, Finnhub verified quote', true),
    W('PO Trading on stocks/ETFs', true, 'bot HIGHER/LOWER paper, caps/stops', true),
    W('Bond ETF income', true, 'bot paper AGG/TLT/SGOV/HYG', true),
    W('Direct bonds / munis', false, 'faded OFF — FRED tap + licensed broker parked'),
    W('Options / margin', false, 'faded OFF — licensed broker parked')] },
  { screen: 'Specialized (NFT/RWA/GameFi/SocialFi)', ways: [
    W('Catalog + floor watch', true, 'bot paper watchlist, scam flags', true),
    W('Mint / buy prepare', false, 'faded OFF — wallet + your signature gate'),
    W('Play / social earn', false, 'faded OFF — joins are your tap, email-only')] },
];
export const BOT_EARN_RULES = [
  'Bots earn PAPER on every bright way — caps $10/trade, $25/day, 20% stop, diversification across ways.',
  'Verified-only: fills only on a wired, fresh price; faded way = bots do nothing, tap explains.',
  'Ledger honest: win-rate, P&L, voids shown; NO_DATA never $0, earnings never guaranteed, never never-losing.',
  'Real money: bots prepare, owner approves and signs every move. CAN_EXECUTE=false.',
];
export const screenWaysCounts = () => {
  const ways = SCREEN_WAYS.flatMap((s) => s.ways);
  return {
    screens: SCREEN_WAYS.length,
    ways: ways.length,
    brightWays: ways.filter((w) => w.wired).length,
    fadedWays: ways.filter((w) => !w.wired).length,
    botPaperWays: ways.filter((w) => w.paper).length,
    brightObserveWays: ways.filter((w) => w.wired && !w.paper).length,
  };
};
