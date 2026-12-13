/* Split from live-data.ts (v261) — move-only refactor, no behaviour change. See the barrel src/live-data.ts. */
/* Swap Desk support: exact decimal helpers, swap quotes,
 * address balances, honeypot check. Quote-only — nothing
 * here signs, broadcasts, or settles anything. */
import { governed, fetchJson, fetchJsonPost, type Observation } from './live-data-core';

/* ------------- exact decimal helpers (BigInt — no float money) ------- */
export function rawFromHuman(amount: string, decimals: number): string | null {
  const m = /^(\d+)(?:\.(\d+))?$/.exec(amount.trim());
  if (!m) return null;
  const fracIn = m[2] ?? '';
  if (fracIn.length > decimals && /[^0]/.test(fracIn.slice(decimals))) return null;
  const frac = fracIn.padEnd(decimals, '0').slice(0, decimals);
  const raw = BigInt(m[1]) * 10n ** BigInt(decimals) + BigInt(frac === '' ? '0' : frac);
  return raw > 0n ? raw.toString() : null;
}

/** Raw integer amount -> human decimal string. UNKNOWN-never-
 * zero (Slice A 2026-12-13): an unreadable amount (empty,
 * non-numeric, negative, bad decimals) reads UNKNOWN, never
 * '0' — only a measured raw 0 renders as zero. Callers use
 * the result as a display string only, so the type is safe. */
export function humanFromRaw(raw: string, decimals: number, maxFrac = 6): string {
  if (!Number.isInteger(decimals) || decimals < 0) return 'UNKNOWN';
  if (typeof raw !== 'string' || !/^\d+$/.test(raw.trim())) return 'UNKNOWN';
  let v: bigint;
  try { v = BigInt(raw.trim()); } catch { return 'UNKNOWN'; }
  const base = 10n ** BigInt(decimals);
  const whole = v / base;
  const rem = v % base;
  if (rem === 0n) return whole.toString();
  let frac = rem.toString().padStart(decimals, '0').replace(/0+$/, '');
  if (frac.length > maxFrac) frac = frac.slice(0, maxFrac);
  return `${whole}.${frac}`;
}

/* ------------- DEX swap quotes (keyless aggregators — v210) ------------
 * The Swap Desk's quote chain, probed live 2026-11-24:
 * Paraswap, KyberSwap Aggregator and CoW Swap all answer
 * keyless with real quotes (LI.FI's keyless tier was rate-
 * limited at first contact — excluded until it earns a place).
 * Velora joined v220 (ParaSwap's successor host, live on both
 * networks 2026-11-25). A quote is an observation, never a
 * trade: nothing here signs, broadcasts, or settles anything. */
export interface SwapQuoteToken {
  address: string;
  symbol: string;
  decimals: number;
}

export interface SwapQuote {
  fromSymbol: string;
  toSymbol: string;
  fromAmountRaw: string;
  toAmountRaw: string;
  toAmount: string;
  gasCostUsd: number | null;
  validTo: number | null;
}

export function fetchSwapQuote(
  from: SwapQuoteToken,
  to: SwapQuoteToken,
  fromAmountRaw: string,
  fromAddress?: string,
  network: 'ethereum' | 'base' = 'ethereum',
): Promise<Observation<SwapQuote>> {
  /* Base leg: Paraswap + KyberSwap probed LIVE on Base
   * 2026-11-24 (100 USDbC -> ~0.05986 WETH from both, agreeing).
   * CoW's Base endpoint returned EMPTY on the first probe
   * (2026-11-24) but answered LIVE on re-probe the same night
   * (v215: 100 USDbC -> 0.0601452 WETH, eip712 shape) — CoW
   * joins the Base chain. LI.FI re-probed the same night:
   * still 429 code 1005 at first contact — stays excluded.
   * Velora (v220): ParaSwap's successor host (api.velora.xyz),
   * probed LIVE 2026-11-25 on BOTH networks with real
   * priceRoutes — joins as the 4th lane. OpenOcean joins as
   * the 5th lane (2026-12-12 audit): v4 /quote only (never
   * /swap), amountDecimals carries the RAW amount, no account
   * and no referrer parameter is sent. Odos 530s behind
   * Cloudflare from this host; it does not join the chain. */
  const chain = ['Paraswap', 'KyberSwap Aggregator', 'CoW Swap', 'Velora', 'OpenOcean'];
  return governed<SwapQuote>(
    `swapquote:${network}:${from.address.toLowerCase()}:${to.address.toLowerCase()}:${fromAmountRaw}`,
    30_000,
    chain,
    async () => {
      try {
        const j = (await fetchJson(
          `https://api.paraswap.io/prices?srcToken=${from.address}&destToken=${to.address}&amount=${fromAmountRaw}&srcDecimals=${from.decimals}&destDecimals=${to.decimals}&side=SELL&network=${network === 'base' ? 8453 : 1}`,
        )) as { priceRoute?: { destAmount?: unknown; gasCostUSD?: unknown } } | null;
        const pr = j?.priceRoute;
        if (pr && typeof pr.destAmount === 'string') {
          return {
            value: {
              fromSymbol: from.symbol, toSymbol: to.symbol, fromAmountRaw,
              toAmountRaw: pr.destAmount,
              toAmount: humanFromRaw(pr.destAmount, to.decimals),
              gasCostUsd: pr.gasCostUSD ? Number(pr.gasCostUSD) : null,
              validTo: null,
            },
            source: 'Paraswap',
          };
        }
      } catch { /* fall through to the next source */ }
      try {
        const j = (await fetchJson(
          `https://aggregator-api.kyberswap.com/${network}/api/v1/routes?tokenIn=${from.address}&tokenOut=${to.address}&amountIn=${fromAmountRaw}`,
        )) as { data?: { routeSummary?: { amountOut?: unknown; gasUsd?: unknown } } } | null;
        const rs = j?.data?.routeSummary;
        if (rs && typeof rs.amountOut === 'string') {
          return {
            value: {
              fromSymbol: from.symbol, toSymbol: to.symbol, fromAmountRaw,
              toAmountRaw: rs.amountOut,
              toAmount: humanFromRaw(rs.amountOut, to.decimals),
              gasCostUsd: rs.gasUsd ? Number(rs.gasUsd) : null,
              validTo: null,
            },
            source: 'KyberSwap Aggregator',
          };
        }
      } catch { /* fall through to the next source */ }
      try {
        const addr = fromAddress ?? '0x0000000000000000000000000000000000000000';
        const j = (await fetchJsonPost(`https://api.cow.fi/${network === 'base' ? 'base' : 'mainnet'}/api/v1/quote`, {
          sellToken: from.address, buyToken: to.address, from: addr, receiver: addr,
          sellAmountBeforeFee: fromAmountRaw, kind: 'sell', signingScheme: 'eip712',
        })) as { quote?: { buyAmount?: unknown; validTo?: unknown } } | null;
        const q = j?.quote;
        if (q && typeof q.buyAmount === 'string') {
          return {
            value: {
              fromSymbol: from.symbol, toSymbol: to.symbol, fromAmountRaw,
              toAmountRaw: q.buyAmount,
              toAmount: humanFromRaw(q.buyAmount, to.decimals),
              gasCostUsd: null,
              validTo: typeof q.validTo === 'number' ? q.validTo : null,
            },
            source: 'CoW Swap',
          };
        }
      } catch { /* fall through to Velora */ }
      try {
        const j = (await fetchJson(
          `https://api.velora.xyz/prices?srcToken=${from.address}&destToken=${to.address}&amount=${fromAmountRaw}&network=${network === 'base' ? 8453 : 1}`,
        )) as { priceRoute?: { destAmount?: unknown; gasCostUSD?: unknown } } | null;
        const pr = j?.priceRoute;
        if (pr && typeof pr.destAmount === 'string') {
          return {
            value: {
              fromSymbol: from.symbol, toSymbol: to.symbol, fromAmountRaw,
              toAmountRaw: pr.destAmount,
              toAmount: humanFromRaw(pr.destAmount, to.decimals),
              gasCostUsd: pr.gasCostUSD ? Number(pr.gasCostUSD) : null,
              validTo: null,
            },
            source: 'Velora',
          };
        }
      } catch { /* fall through to OpenOcean */ }
      try {
        const j = (await fetchJson(
          `https://open-api.openocean.finance/v4/${network === 'base' ? 'base' : 'eth'}/quote?inTokenAddress=${from.address}&outTokenAddress=${to.address}&amountDecimals=${fromAmountRaw}`,
        )) as { data?: { outAmount?: unknown } } | null;
        const out = j?.data?.outAmount;
        if (typeof out === 'string' && /^[0-9]+$/.test(out) && BigInt(out) > 0n) {
          return {
            value: {
              fromSymbol: from.symbol, toSymbol: to.symbol, fromAmountRaw,
              toAmountRaw: out,
              toAmount: humanFromRaw(out, to.decimals),
              gasCostUsd: null, // estimatedGas is gas units, not USD — never relabelled
              validTo: null,
            },
            source: 'OpenOcean',
          };
        }
      } catch { /* no source answered */ }
      return null;
    },
  );
}

/* ------------- address balances (Blockscout — keyless, read-only) ----- */
export interface AddressBalances {
  eth: string | null;
  tokens: { symbol: string; address: string; amount: string; decimals: number }[];
}

export function fetchAddressBalances(
  address: string,
  network: 'ethereum' | 'base' = 'ethereum',
  baseTokens: { symbol: string; address: string; decimals: number }[] = [],
): Promise<Observation<AddressBalances>> {
  if (network === 'base') {
    /* Base balances via public JSON-RPC (v213): Blockscout
     * Base was bot-walled from the probe host, while the Base
     * RPC endpoints answered every call live 2026-11-24
     * (eth_blockNumber / eth_call / eth_getBalance). Native
     * balance + balanceOf for the desk's Base tokens only;
     * zero balances are not holdings and are not listed. */
    return governed<AddressBalances>(`balances:baserpc:${address.toLowerCase()}`, 120_000, ['Base RPC'], async () => {
      const rpc = async (method: string, params: unknown[]): Promise<string | null> => {
        for (const url of ['https://mainnet.base.org', 'https://base-rpc.publicnode.com']) {
          try {
            const j = (await fetchJsonPost(url, { jsonrpc: '2.0', id: 1, method, params })) as { result?: unknown } | null;
            if (j && typeof j.result === 'string') return j.result;
          } catch { /* try the next endpoint */ }
        }
        return null;
      };
      const balHex = await rpc('eth_getBalance', [address, 'latest']);
      let eth: string | null = null;
      if (balHex) {
        try { eth = humanFromRaw(BigInt(balHex).toString(), 18); } catch { eth = null; }
      }
      const tokens: AddressBalances['tokens'] = [];
      const padded = address.toLowerCase().replace('0x', '').padStart(64, '0');
      for (const t of baseTokens) {
        const r = await rpc('eth_call', [{ to: t.address, data: `0x70a08231${padded}` }, 'latest']);
        if (!r) continue;
        try {
          const raw = BigInt(r);
          if (raw === 0n) continue;
          tokens.push({ symbol: t.symbol, address: t.address, amount: humanFromRaw(raw.toString(), t.decimals), decimals: t.decimals });
        } catch { /* an unreadable balance is skipped, never guessed */ }
      }
      if (eth === null && tokens.length === 0) return null;
      return { value: { eth, tokens }, source: 'Base RPC (public)' };
    });
  }
  return governed<AddressBalances>(`balances:blockscout:${address.toLowerCase()}`, 120_000, ['Blockscout'], async () => {
    const info = (await fetchJson(`https://eth.blockscout.com/api/v2/addresses/${address}`)) as
      { coin_balance?: unknown } | null;
    const eth = info && typeof info.coin_balance === 'string' ? humanFromRaw(info.coin_balance, 18) : null;
    const tokens: AddressBalances['tokens'] = [];
    try {
      const tb = (await fetchJson(`https://eth.blockscout.com/api/v2/addresses/${address}/token-balances`)) as unknown;
      if (Array.isArray(tb)) {
        for (const it of tb as { token?: { symbol?: unknown; decimals?: unknown; address_hash?: unknown; address?: unknown }; value?: unknown }[]) {
          const t = it?.token;
          const dec = Number(t?.decimals);
          if (!t || typeof t.symbol !== 'string' || typeof it.value !== 'string' || !Number.isFinite(dec)) continue;
          tokens.push({
            symbol: t.symbol,
            address: String(t.address_hash ?? t.address ?? ''),
            amount: humanFromRaw(it.value, dec),
            decimals: dec,
          });
        }
      }
    } catch { /* the token list is unavailable; the ETH balance still stands */ }
    if (eth === null && tokens.length === 0) return null;
    return { value: { eth, tokens }, source: 'Blockscout' };
  });
}

/* ------------- token safety (Honeypot.is — keyless) -------------------
 * The Swap Desk's pre-sign security gate source, probed live
 * 2026-11-24. Simulates a buy/sell against the token and
 * reports honeypot status + taxes + a risk summary. A safety
 * observation, not a guarantee — the desk refuses a handoff
 * only on a positive honeypot flag, and shows the rest. */
export interface HoneypotCheck {
  isHoneypot: boolean;
  risk: string | null;
  buyTax: number | null;
  sellTax: number | null;
}

export function fetchHoneypotCheck(address: string, chainId = 1): Promise<Observation<HoneypotCheck>> {
  return governed<HoneypotCheck>(`honeypot:${chainId}:${address.toLowerCase()}`, 600_000, ['Honeypot.is'], async () => {
    const j = (await fetchJson(`https://api.honeypot.is/v2/IsHoneypot?address=${address}&chainID=${chainId}`)) as {
      honeypotResult?: { isHoneypot?: unknown };
      summary?: { risk?: unknown };
      simulationResult?: { buyTax?: unknown; sellTax?: unknown };
    } | null;
    const hp = j?.honeypotResult?.isHoneypot;
    if (typeof hp !== 'boolean') return null;
    return {
      value: {
        isHoneypot: hp,
        risk: typeof j?.summary?.risk === 'string' ? j.summary.risk : null,
        buyTax: typeof j?.simulationResult?.buyTax === 'number' ? j.simulationResult.buyTax : null,
        sellTax: typeof j?.simulationResult?.sellTax === 'number' ? j.simulationResult.sellTax : null,
      },
      source: 'Honeypot.is',
    };
  });
}
