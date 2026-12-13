/* DEX depth observation legs — web fetch wiring. Pure parsers +
 * vocabulary live in the shared single home
 * (packages/knowledge-data/src/live-data-dexdepth.ts, Slice A
 * 2026-12-13 mirroring the depth2 split) and are re-exported
 * here so web callers keep their API. Keyless public read-only
 * sources probed live 2026-12-12, governed like every other
 * live leg. Observation only: no account, key, signing, order,
 * or execution. UNKNOWN/NO_DATA honest, never zero-filled. */
import { governed, fetchJson, fetchJsonPost, type Observation } from './live-data-core';
import {
  mergeDexChainRows, parseCurvePools, parseDexPairs, parseDydxMarkets,
  parseGasRows, parseGeckoPools, parseQuoteLanes, parseSafetyRows,
  parseSolanaDepth,
  DEXDEPTH_GAS_ENDPOINTS, DEXDEPTH_PAIR_SOURCES, DEXDEPTH_POOL_SOURCES,
  DEXDEPTH_QUOTE_SIZES_USD,
  type DexDepthGasEntry, type DexDepthKind, type DexDepthRow,
  type DexDepthSafetyEntry,
} from '../packages/knowledge-data/src/live-data-dexdepth';

export * from '../packages/knowledge-data/src/live-data-dexdepth';

const TTL = 2 * 60 * 1000;

const BASE_USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const BASE_WETH = '0x4200000000000000000000000000000000000006';

async function rpc(url: string, method: string, params: unknown[]): Promise<string | null> {
  try {
    const j = (await fetchJsonPost(url, { jsonrpc: '2.0', id: 1, method, params })) as { result?: unknown } | null;
    return typeof j?.result === 'string' ? j.result : null;
  } catch { return null; }
}

const settledValue = (r: PromiseSettledResult<unknown>): unknown =>
  r.status === 'fulfilled' ? r.value : null;

export function fetchDexDepth(kind: DexDepthKind): Promise<Observation<DexDepthRow[]>> {
  return governed<DexDepthRow[]>(`dexdepth:${kind}`, TTL, ['keyless public read-only'], async () => {
    let rows: DexDepthRow[] = [];
    let source = '';

    if (kind === 'pairs') {
      /* Slice C: Base + Ethereum, each chain settled on its own
       * so one chain failing never hides the other; the failed
       * chain keeps a NO_DATA row. 4 rows per chain. Source +
       * fetch timestamp ride the Observation (ProvenanceChip). */
      source = 'DexScreener WETH token-pairs, Base + Ethereum (keyless)';
      const settled = await Promise.allSettled(
        DEXDEPTH_PAIR_SOURCES.map((s) => fetchJson(s.url)));
      rows = mergeDexChainRows('WETH pairs', DEXDEPTH_PAIR_SOURCES.map(
        (s, i) => ({ chain: s.chain, rows: parseDexPairs(settledValue(settled[i]), s.chain, 4) })));
    } else if (kind === 'pools') {
      source = 'GeckoTerminal pools, Base + Ethereum (keyless)';
      const settled = await Promise.allSettled(
        DEXDEPTH_POOL_SOURCES.map((s) => fetchJson(s.url)));
      rows = mergeDexChainRows('pools', DEXDEPTH_POOL_SOURCES.map(
        (s, i) => ({ chain: s.chain, rows: parseGeckoPools(settledValue(settled[i]), s.chain, 4) })));
    } else if (kind === 'quotes') {
      source = 'Paraswap + KyberSwap + CoW + Velora + OpenOcean quote lanes, Base 10/25/100 USDC→WETH (keyless, quote-only)';
      const laneRequests = (amt: string) => [
        fetchJson(`https://api.paraswap.io/prices?srcToken=${BASE_USDC}&destToken=${BASE_WETH}&amount=${amt}&srcDecimals=6&destDecimals=18&side=SELL&network=8453`),
        fetchJson(`https://aggregator-api.kyberswap.com/base/api/v1/routes?tokenIn=${BASE_USDC}&tokenOut=${BASE_WETH}&amountIn=${amt}`),
        fetchJsonPost('https://api.cow.fi/base/api/v1/quote', {
          sellToken: BASE_USDC, buyToken: BASE_WETH,
          from: '0x0000000000000000000000000000000000000000',
          receiver: '0x0000000000000000000000000000000000000000',
          sellAmountBeforeFee: amt, kind: 'sell', signingScheme: 'eip712',
        }),
        fetchJson(`https://api.velora.xyz/prices?srcToken=${BASE_USDC}&destToken=${BASE_WETH}&amount=${amt}&network=8453`),
        // OpenOcean v4 /quote only (never /swap); NO_DATA if it does not answer.
        fetchJson(`https://open-api.openocean.finance/v4/base/quote?inTokenAddress=${BASE_USDC}&outTokenAddress=${BASE_WETH}&amountDecimals=${amt}`),
      ];
      const perSize = await Promise.all(DEXDEPTH_QUOTE_SIZES_USD.map(async (size) => {
        const settled = await Promise.allSettled(laneRequests(String(size * 1_000_000)));
        return parseQuoteLanes(settled.map(settledValue), size);
      }));
      rows = perSize.flat();
    } else if (kind === 'solana') {
      source = 'Jupiter quote 10 USDC→SOL + Raydium pools (keyless, quote-only)';
      const [jup, ray] = await Promise.allSettled([
        fetchJson('https://lite-api.jup.ag/swap/v1/quote?inputMint=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v&outputMint=So11111111111111111111111111111111111111112&amount=10000000&slippageBps=50'),
        fetchJson('https://api-v3.raydium.io/pools/info/list?poolType=all&poolSortField=liquidity&sortType=desc&pageSize=5&page=1'),
      ]);
      rows = parseSolanaDepth(settledValue(jup), settledValue(ray));
    } else if (kind === 'curve') {
      source = 'Curve main pools, Ethereum (keyless)';
      rows = parseCurvePools(
        await fetchJson('https://api.curve.finance/api/getPools/ethereum/main'));
    } else if (kind === 'dydx') {
      source = 'dYdX indexer perpetual markets (keyless, observation only)';
      rows = parseDydxMarkets(
        await fetchJson('https://indexer.dydx.trade/v4/perpetualMarkets'));
    } else if (kind === 'gas') {
      source = 'Public RPC eth_gasPrice + eth_blockNumber, Ethereum/Base/Arbitrum/Optimism/Polygon (keyless)';
      const entries: DexDepthGasEntry[] = await Promise.all(
        DEXDEPTH_GAS_ENDPOINTS.map(async ({ label, url }) => {
          const [gasHex, blockHex] = await Promise.all([
            rpc(url, 'eth_gasPrice', []), rpc(url, 'eth_blockNumber', []),
          ]);
          return { label, gasHex, blockHex };
        }));
      rows = parseGasRows(entries);
    } else if (kind === 'safety') {
      source = 'Honeypot.is simulation, Base WETH + USDC (keyless)';
      const entries: DexDepthSafetyEntry[] = [];
      for (const [sym, addr] of [['WETH', BASE_WETH], ['USDC', BASE_USDC]] as const) {
        try {
          const payload = await fetchJson(
            `https://api.honeypot.is/v2/IsHoneypot?address=${addr}&chainID=8453`);
          entries.push({ symbol: sym, answered: true, payload });
        } catch {
          entries.push({ symbol: sym, answered: false, payload: null });
        }
      }
      rows = parseSafetyRows(entries);
    }

    return rows.length
      ? { value: rows, source, note: 'Keyless public read-only DEX observation at fetch time. No execution.' }
      : null;
  });
}
