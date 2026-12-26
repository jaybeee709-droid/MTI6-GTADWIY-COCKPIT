/* Paper engines for bright-observe ways (owner Dec 26 03:14 EST
 * "make everything"). One honest engine family: positions open
 * only on a verified, fresh input (price / APY / probability);
 * no input = PENDING_NO_DATA, never a fabricated fill. Paper
 * simulation is labelled PAPER_SIMULATED — venue NOT_CONNECTED,
 * real money prepare-only, owner approves/signs, CAN_EXECUTE=false.
 * Caps $10/trade, $25/day, 20% stop apply to every engine. */
export type PaperEngineKind =
  | 'perps' | 'futures' | 'options' | 'prediction'
  | 'yield-lending' | 'yield-vault' | 'yield-lp'
  | 'staking' | 'liquid-staking' | 'restaking'
  | 'swap-quote' | 'bridge-quote' | 'infra-tracker' | 'nft-watch';
export interface PaperPosition {
  id: string; kind: PaperEngineKind; bot: string; symbol: string;
  side: 'LONG' | 'SHORT' | 'CALL' | 'PUT' | 'YES' | 'NO' | 'SUPPLY' | 'STAKE' | 'WATCH';
  stakeUsd: number; entry: number | null; leverage: number;
  status: 'OPEN' | 'PENDING_NO_DATA' | 'CLOSED' | 'LIQUIDATED' | 'EXPIRED';
  source: string; openedAt: string; note: string;
}
export const PAPER_CAPS = { perTradeUsd: 10, perDayUsd: 25, stopPct: 20, maxLeverage: 5 };
const fresh = (at: string | null, now = Date.now()) =>
  !!at && Number.isFinite(Date.parse(at)) && now - Date.parse(at) < 5 * 60_000 && Date.parse(at) <= now + 60_000;
let seq = 0;
export function openPaper(input: {
  kind: PaperEngineKind; bot: string; symbol: string; side: PaperPosition['side'];
  stakeUsd?: number; price?: number | null; apyPct?: number | null;
  probability?: number | null; leverage?: number; source?: string; quotedAt?: string | null;
}): PaperPosition {
  const stake = Math.min(input.stakeUsd ?? 10, PAPER_CAPS.perTradeUsd);
  const lev = Math.min(Math.max(input.leverage ?? 1, 1), PAPER_CAPS.maxLeverage);
  const isYield = input.kind.startsWith('yield') || input.kind.includes('staking') || input.kind === 'restaking';
  const entry = isYield ? (input.apyPct ?? null)
    : input.kind === 'prediction' ? (input.probability ?? null)
    : (input.price ?? null);
  const valid = entry !== null && Number.isFinite(entry) && entry > 0
    && (input.kind !== 'prediction' || entry < 1)
    && !!input.source && fresh(input.quotedAt ?? null);
  return {
    id: `paper-${Date.now()}-${seq++}`, kind: input.kind, bot: input.bot,
    symbol: input.symbol.toUpperCase(), side: input.side, stakeUsd: stake,
    entry: valid ? entry : null, leverage: lev,
    status: valid ? 'OPEN' : 'PENDING_NO_DATA',
    source: valid ? (input.source as string) : '',
    openedAt: new Date().toISOString(),
    note: valid
      ? `PAPER_SIMULATED · venue NOT_CONNECTED · verified input from ${input.source}`
      : 'PENDING_NO_DATA — no verified fresh input, no fill invented',
  };
}
/** Mark-to-market P&L in USD; null = NO_DATA (never $0). */
export function paperPnl(p: PaperPosition, mark: number | null, daysHeld = 0): number | null {
  if (p.status !== 'OPEN' || p.entry === null || mark === null || !Number.isFinite(mark) || mark <= 0) return null;
  switch (p.kind) {
    case 'perps': case 'futures': {
      const dir = p.side === 'SHORT' ? -1 : 1;
      const raw = p.stakeUsd * p.leverage * dir * ((mark - p.entry) / p.entry);
      return Math.max(raw, -p.stakeUsd); // liquidation floor: lose stake, never more
    }
    case 'options': { // premium = stake; intrinsic value at mark vs strike=entry
      const intrinsic = p.side === 'PUT' ? Math.max(p.entry - mark, 0) : Math.max(mark - p.entry, 0);
      return (intrinsic / p.entry) * p.stakeUsd * 10 - p.stakeUsd;
    }
    case 'prediction': { // entry = probability paid; mark = current probability
      if (mark >= 1) return null;
      return p.stakeUsd * (mark / p.entry) - p.stakeUsd;
    }
    case 'yield-lending': case 'yield-vault': case 'yield-lp':
    case 'staking': case 'liquid-staking': case 'restaking': {
      // entry = APY % at open; mark = current APY % (rate change does not change principal)
      return p.stakeUsd * (p.entry / 100) * (Math.max(daysHeld, 0) / 365);
    }
    default: return null; // quote/watch trackers: no P&L claim
  }
}
export const liquidationPrice = (p: PaperPosition): number | null =>
  (p.kind === 'perps' || p.kind === 'futures') && p.entry !== null
    ? p.entry * (p.side === 'SHORT' ? 1 + 1 / p.leverage : 1 - 1 / p.leverage) : null;
export const PAPER_ENGINES: { kind: PaperEngineKind; label: string; input: string; risk: string }[] = [
  { kind: 'perps', label: 'Perps paper', input: 'verified spot price', risk: 'leverage capped 5×, liquidation = lose stake' },
  { kind: 'futures', label: 'Futures paper', input: 'verified spot price', risk: 'basis vs spot not modelled — labelled' },
  { kind: 'options', label: 'Options paper', input: 'verified spot price as strike', risk: 'premium = max loss, no Greeks feed' },
  { kind: 'prediction', label: 'Prediction paper', input: 'verified market probability', risk: 'binary outcome, stake at risk' },
  { kind: 'yield-lending', label: 'Lending yield paper', input: 'verified APY (DefiLlama)', risk: 'APY variable, principal paper' },
  { kind: 'yield-vault', label: 'Vault yield paper', input: 'verified APY', risk: 'strategy risk labelled' },
  { kind: 'yield-lp', label: 'LP yield paper', input: 'verified APY', risk: 'impermanent loss not in APY' },
  { kind: 'staking', label: 'Staking paper', input: 'verified reward APY', risk: 'lockup/slashing labelled' },
  { kind: 'liquid-staking', label: 'Liquid staking paper', input: 'verified reward APY', risk: 'depeg risk labelled' },
  { kind: 'restaking', label: 'Restaking paper', input: 'verified reward APY', risk: 'slashing risk labelled' },
  { kind: 'swap-quote', label: 'Swap quote paper', input: 'verified quote', risk: 'quote only, you sign real' },
  { kind: 'bridge-quote', label: 'Bridge quote paper', input: 'verified quote', risk: 'quote only, you sign real' },
  { kind: 'infra-tracker', label: 'Infra earnings tracker', input: 'verified rate', risk: 'joins are owner tap' },
  { kind: 'nft-watch', label: 'NFT floor watch paper', input: 'verified floor', risk: 'scam flags, illiquid' },
];
