/* Jupiter (Solana) keyless quote via the gateway
 * solana.jupiterQuote action. QUOTE ONLY by construction:
 * the gateway refuses taker/receiver/payer, never returns a
 * transaction/requestId, and execution stays DISABLED.
 * A quote is an observation, never a trade. Failed reads
 * read DATA_UNAVAILABLE; no route reads NO_DATA; amounts
 * are never invented. Quotes are not cached client-side —
 * they go stale in seconds (gateway caches 10s for the
 * keyless 0.5 RPS ceiling). */

/* Canonical mints from Jupiter's own Swap V2 docs example
 * (developers.jup.ag, checked 2026-12-12): wrapped SOL and
 * USDC on Solana mainnet. */
export const SOL_MINT = 'So11111111111111111111111111111111111111112';
export const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
export const SOL_DECIMALS = 9;
export const USDC_DECIMALS = 6;

export interface JupiterQuote {
  state: 'QUOTE' | 'NO_DATA' | 'DATA_UNAVAILABLE';
  quoteOnly: true;
  execution: 'DISABLED';
  inputMint: string;
  outputMint: string;
  inAmount: string;
  outAmount: string | null;
  otherAmountThreshold: string | null;
  slippageBps: number | null;
  priceImpact: number | null;
  inUsdValue: number | null;
  outUsdValue: number | null;
  feeBps: number | null;
  router: string | null;
  routeHops: number | null;
  source: string;
  keyed: false;
}

function unavailable(inputMint: string, outputMint: string, amount: string): JupiterQuote {
  return {
    state: 'DATA_UNAVAILABLE', quoteOnly: true, execution: 'DISABLED',
    inputMint, outputMint, inAmount: amount, outAmount: null,
    otherAmountThreshold: null, slippageBps: null, priceImpact: null,
    inUsdValue: null, outUsdValue: null, feeBps: null, router: null,
    routeHops: null, source: 'jupiter', keyed: false,
  };
}

export async function fetchJupiterQuote(args: {
  inputMint: string;
  outputMint: string;
  amount: string;
  slippageBps?: number;
}): Promise<JupiterQuote> {
  try {
    const res = await fetch('/api/mti6', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'solana.jupiterQuote',
        payload: {
          inputMint: args.inputMint,
          outputMint: args.outputMint,
          amount: args.amount,
          ...(args.slippageBps !== undefined ? { slippageBps: args.slippageBps } : {}),
        },
      }),
    });
    const body = await res.json();
    if (!res.ok || !body?.ok || !body.data) throw new Error('jupiter gateway failed');
    return body.data as JupiterQuote;
  } catch {
    return unavailable(args.inputMint, args.outputMint, args.amount);
  }
}

/* Base-units integer string -> decimal string, exact (no float). */
export function formatBaseUnits(amount: string, decimals: number): string {
  if (!/^[0-9]+$/.test(amount)) return 'NO DATA';
  const s = amount.padStart(decimals + 1, '0');
  const whole = s.slice(0, s.length - decimals);
  const frac = decimals > 0 ? s.slice(s.length - decimals).replace(/0+$/, '') : '';
  return frac ? `${whole}.${frac}` : whole;
}
