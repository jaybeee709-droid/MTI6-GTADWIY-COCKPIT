/* Stock derivatives in crypto (owner Dec 25 20:27 EST):
 * tokenized stocks, stock perpetuals/futures, synthetic stocks,
 * stock options on crypto venues. CATALOG ONLY, DISCOVERED:
 * paper analysis, legal flags, US availability honest — most
 * crypto-venue stock derivatives are RESTRICTED for US persons.
 * NO routing/links to restricted or no-KYC venues, no signup,
 * EMAIL-ONLY OR NOTHING, CAN_EXECUTE=false. Verify live terms
 * before any future owner ruling; availability changes. */
export type DerivKind = 'tokenized-stock' | 'stock-perp' | 'stock-future' | 'synthetic-stock' | 'stock-option';
export interface StockDerivative {
  id: string; product: string; venue: string; kind: DerivKind;
  underlying: string; leverage: string; usAvailability: string;
  legalFlags: string; status: 'DISCOVERED';
}
export const STOCK_DERIVATIVES: StockDerivative[] = [
  { id: 'xstocks', product: 'xStocks tokenized equities (AAPLx, NVDAx, SPYx…)', venue: 'Backed Finance / Kraken, Bybit, Solana DEX', kind: 'tokenized-stock', underlying: 'US stocks/ETFs 1:1 backed claim', leverage: '1× spot token', usAvailability: 'RESTRICTED — not offered to US persons (issuer terms)', legalFlags: 'Security token; issuer/custody risk; KYC venue; dividends via reinvestment', status: 'DISCOVERED' },
  { id: 'ondo-gm', product: 'Ondo Global Markets tokenized stocks/ETFs', venue: 'Ondo Finance (Ethereum/Solana)', kind: 'tokenized-stock', underlying: 'US stocks/ETFs, broker-held', leverage: '1×', usAvailability: 'RESTRICTED — non-US only at launch terms', legalFlags: 'Security; qualified-investor/KYC gates; redemption rules', status: 'DISCOVERED' },
  { id: 'dinari', product: 'Dinari dShares tokenized stocks', venue: 'Dinari / partner venues', kind: 'tokenized-stock', underlying: 'US equities 1:1', leverage: '1×', usAvailability: 'CHECK — US broker-dealer model claimed; verify current state availability + KYC', legalFlags: 'Security; registered-entity claims to verify; email-only rule likely fails', status: 'DISCOVERED' },
  { id: 'mirror-legacy', product: 'Mirror Protocol mAssets (mAAPL, mTSLA) — legacy', venue: 'Terra (defunct ecosystem)', kind: 'synthetic-stock', underlying: 'Synthetic price track, collateralised', leverage: '1× synthetic', usAvailability: 'UNAVAILABLE — protocol collapsed 2022; SEC action history', legalFlags: 'Cautionary tale: synthetic ≠ share ownership; depeg/liquidation risk', status: 'DISCOVERED' },
  { id: 'synthetix-stocks', product: 'Synthetic equities (Synthetix-style synths)', venue: 'Synthetix / Kwenta perps ecosystem', kind: 'synthetic-stock', underlying: 'Oracle-priced stock index synths', leverage: 'Varies', usAvailability: 'RESTRICTED — geo-blocked for US on frontends', legalFlags: 'Derivative/security law; oracle + collateral risk; no shareholder rights', status: 'DISCOVERED' },
  { id: 'hl-stock-perps', product: 'Stock perpetuals (HIP-3 equity perps)', venue: 'Hyperliquid builder markets', kind: 'stock-perp', underlying: 'Single-stock/index perp, oracle mark', leverage: 'Up to ~10–20× (market-set)', usAvailability: 'RESTRICTED — US persons geo-restricted by venue terms', legalFlags: 'Unregistered derivative for US; funding/liquidation; no routing from MTI6', status: 'DISCOVERED' },
  { id: 'cex-stock-perps', product: 'Equity perpetuals/futures (index & single-name)', venue: 'Offshore CEX (various)', kind: 'stock-perp', underlying: 'SPX/NDX/single stocks', leverage: 'Up to 20–50× advertised', usAvailability: 'RESTRICTED — offshore venues bar US persons; VPN evasion never', legalFlags: 'CFTC/SEC jurisdiction; KYC venue; liquidation + funding bleed', status: 'DISCOVERED' },
  { id: 'cme-equity-futures', product: 'E-mini S&P/Nasdaq futures (regulated)', venue: 'CME via licensed broker', kind: 'stock-future', underlying: 'S&P 500 / Nasdaq-100 index', leverage: 'Margin-based (~20× notional)', usAvailability: 'US LEGAL via licensed futures broker — KYC + margin account (fails email-only rule today)', legalFlags: 'Regulated; 60/40 tax; margin calls; paper analysis only in MTI6', status: 'DISCOVERED' },
  { id: 'listed-stock-options', product: 'Listed stock/ETF options (regulated)', venue: 'OPRA exchanges via licensed broker', kind: 'stock-option', underlying: 'Single stocks / SPY / QQQ', leverage: 'Contract leverage, defined risk if long', usAvailability: 'US LEGAL via licensed broker with options approval — KYC (fails email-only today)', legalFlags: 'Regulated; assignment/expiry risk; paper Greeks practice only', status: 'DISCOVERED' },
  { id: 'crypto-venue-options', product: 'Stock/index options on crypto venues', venue: 'Offshore crypto options venues', kind: 'stock-option', underlying: 'Equity index underlyings (limited)', leverage: 'Contract leverage', usAvailability: 'RESTRICTED — US persons barred on major offshore options venues', legalFlags: 'Unregistered for US; counterparty/custody risk; no routing', status: 'DISCOVERED' },
  { id: 'preipo-tokens', product: 'Pre-IPO / private-company tokens', venue: 'Various token platforms', kind: 'tokenized-stock', underlying: 'Private shares (SpaceX/OpenAI claims)', leverage: '1× claim', usAvailability: 'RESTRICTED/UNVERIFIED — often no real share backing', legalFlags: 'HIGH scam risk; verify custody + transfer rights; paper only', status: 'DISCOVERED' },
];
export const derivKindLabel = (k: DerivKind): string => ({
  'tokenized-stock': '🪙 Tokenized stock', 'stock-perp': '♾️ Stock perpetual',
  'stock-future': '📅 Stock future', 'synthetic-stock': '🧪 Synthetic stock',
  'stock-option': '🎯 Stock option',
}[k]);
export function stockDerivProblems(): string[] {
  const p: string[] = [];
  if (new Set(STOCK_DERIVATIVES.map((d) => d.id)).size !== STOCK_DERIVATIVES.length) p.push('dup id');
  for (const d of STOCK_DERIVATIVES) {
    if (d.status !== 'DISCOVERED') p.push(`status ${d.id}`);
    if (!/RESTRICTED|LEGAL|CHECK|UNAVAILABLE|UNVERIFIED/.test(d.usAvailability)) p.push(`us flag ${d.id}`);
    if (/https?:\/\//.test(d.venue + d.legalFlags)) p.push(`routing link ${d.id}`);
  }
  const kinds = new Set(STOCK_DERIVATIVES.map((d) => d.kind));
  if (kinds.size !== 5) p.push('all five kinds required');
  return p;
}
