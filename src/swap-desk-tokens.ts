/* MTI6 Swap Desk (v210) — the wallet leg of the execution
 * track, opened by the owner's decisions D1 (YES, 2026-11-24)
 * and D2 (FINAL: DEX only, no KYC venue, owner signs in his
 * own wallet — re-decided 2026-11-24 after the anonymity
 * correction). Base leg added v213 (owner's $50 strategy:
 * fees are the binding constraint at that size).
 *
 * What this module is: the PREPARE end of the ladder.
 *   - A read-only watch wallet (a public address — public by
 *     design, never a key, never a seed) with balances read
 *     from Blockscout.
 *   - Real DEX quotes through the governed aggregator chain
 *     (Paraswap → KyberSwap → CoW Swap → Velora → OpenOcean, all keyless).
 *   - Prepared swap records: a pair, an amount, and the quote
 *     observed at preparation time, born PREPARED, advanced
 *     only by the owner's own approval tap to OWNER_APPROVED.
 *
 * What it never does: sign, broadcast, settle, hold keys, or
 * touch funds. Signing happens in Daniel's own wallet, via
 * the sign handoff below (v211: security gate + fresh quote +
 * the venue's own interface). A prepared swap is an intent
 * record, not a trade, and carries no calldata — at handoff
 * a fresh quote is fetched, because quotes expire in minutes
 * and a stale quote must never be signed blind.
 *
 * Swappable tokens = the Contract Catalogue's Ethereum
 * entries whose contract decimals are recorded below
 * (decimals are constants of the token contracts themselves;
 * a token without a recorded decimals value is NOT offered,
 * because a wrong decimals value misstates amounts). */
import { CATALOGUED_CONTRACTS } from './contract-catalog';
import { normalizeEvmAddress } from './contract-registry';

export const SWAP_DESK_LAW =
  "MTI6 prepares and records. It never signs, never broadcasts, never holds keys or funds. Signing happens in Daniel's own wallet. A prepared swap is not a trade.";

/** D3 (owner, 2026-11-24): the starting capital boundary is
 * $50. Enforced where it can be measured honestly: a single
 * preparation denominated in a USD stablecoin may not exceed
 * it (a stablecoin amount IS its dollar amount by the token's
 * design). Non-stable denominations are not priced by the
 * desk for all tokens, so the boundary is stated, not
 * enforced, there — every swap still needs owner approval. */
export const DESK_CAPITAL_BOUNDARY_USD = 50;
export const USD_STABLES = new Set(['USDT', 'USDC', 'USDbC', 'DAI', 'PYUSD', 'USDe', 'FDUSD', 'TUSD', 'GHO', 'FRAX', 'USD1']);

const TOKEN_DECIMALS: Record<string, number> = {
  USDT: 6, USDC: 6, EURC: 6, PYUSD: 6, AXL: 6, WBTC: 8,
  WETH: 18, DAI: 18, LINK: 18, EIGEN: 18, MKR: 18, CRV: 18, BAL: 18,
  COMP: 18, SNX: 18, ENA: 18, PENDLE: 18, USDe: 18, FDUSD: 18,
  TUSD: 18, GHO: 18, ZRO: 18, ONDO: 18, FRAX: 18, USD1: 18,
  SUSHI: 18, cbETH: 18, eETH: 18, ezETH: 18, rETH: 18, rsETH: 18,
  sfrxETH: 18, wstETH: 18, ETHFI: 18, REZ: 18, SWELL: 18, USDY: 18,
  FET: 18, AGIX: 18, MOR: 18, CAKE: 18, MORPHO: 18, RENDER: 18,
};

/* Base decimals are keyed by contract ADDRESS (symbols repeat
 * across networks — USDC and WETH exist on both). Each value
 * was verified against the contract itself / Honeypot.is at
 * catalogue time (2026-11-24); see contract-catalog.ts. */
const BASE_TOKEN_DECIMALS: Record<string, number> = {
  '0xd9aaec86b65d86f6a7b5b1b0c42ffa531710b6ca': 6, // USDbC
  '0x940181a94a35a4569e4529a3cdfb74e38fd98631': 18, // AERO
  '0x4200000000000000000000000000000000000006': 18, // WETH (Base)
  '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913': 6, // USDC (Base)
};

export type DeskNetwork = 'ethereum' | 'base';

export interface SwappableToken {
  symbol: string;
  name: string;
  address: string;
  decimals: number;
  support: string;
  network: DeskNetwork;
}

export const SWAPPABLE_TOKENS: SwappableToken[] = CATALOGUED_CONTRACTS
  .filter(
    (c) =>
      (c.network === 'ethereum' && TOKEN_DECIMALS[c.symbol] !== undefined) ||
      (c.network === 'base' && BASE_TOKEN_DECIMALS[c.address.toLowerCase()] !== undefined),
  )
  .map((c) => ({
    symbol: c.symbol,
    name: c.name,
    address: c.address,
    decimals:
      c.network === 'base' ? BASE_TOKEN_DECIMALS[c.address.toLowerCase()] : TOKEN_DECIMALS[c.symbol],
    support: c.support,
    network: c.network as DeskNetwork,
  }))
  .sort((a, b) => a.symbol.localeCompare(b.symbol));

export function swappableOn(network: DeskNetwork): SwappableToken[] {
  return SWAPPABLE_TOKENS.filter((t) => t.network === network);
}

export function swappableBySymbol(symbol: string, network: DeskNetwork = 'ethereum'): SwappableToken | null {
  return SWAPPABLE_TOKENS.find((t) => t.symbol === symbol && t.network === network) ?? null;
}

/* ------------------------- watch wallet (read-only) ------------------ */
const WATCH_KEY = 'mti6_watch_wallet_v1';

export interface WatchWallet {
  address: string;
  addedAt: number;
}

export function loadWatchWallet(): WatchWallet | null {
  try {
    const raw = localStorage.getItem(WATCH_KEY);
    if (!raw) return null;
    const w = JSON.parse(raw) as WatchWallet;
    return w && typeof w.address === 'string' ? w : null;
  } catch {
    return null;
  }
}

export function saveWatchWallet(address: string): WatchWallet | null {
  const normalized = normalizeEvmAddress(address);
  if (!normalized) return null;
  const w: WatchWallet = { address: normalized, addedAt: Date.now() };
  try { localStorage.setItem(WATCH_KEY, JSON.stringify(w)); } catch { /* storage full/blocked */ }
  return w;
}

export function clearWatchWallet(): void {
  try { localStorage.removeItem(WATCH_KEY); } catch { /* nothing to clear */ }
}
