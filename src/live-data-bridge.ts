/* Bridge quote observations beyond Across (API track, 2026-12-13).
 *
 * deBridge DLN — QUOTE-ONLY, keyless. The create-tx endpoint is
 * called in estimation mode: no authority, recipient, affiliate,
 * referral, access-token or sender parameter is sent, so no wallet
 * is named and nothing is prepared for signing. Probed live
 * 2026-12-13 ($50 USDC Ethereum -> Base): HTTP 200 keyless, and the
 * response STILL carried a `tx` object despite the omitted
 * authority/recipient — so the parser below reads `estimation`
 * ONLY and discards `tx`/`order` unread. Nothing here signs,
 * broadcasts, approves, or settles; a quote is an observation at
 * fetch time, never a route guarantee or a best-route claim.
 *
 * LI.FI is deliberately NOT wired here: its keyless /quote tier
 * (75 requests / 2 hours) answered 429 code 1005 at first contact
 * on 2026-11-24 and again on re-probe 2026-12-13, and /quote
 * requires a fromAddress while no wallet is on record. It is
 * recorded in the API registry as not wired, with that reason,
 * instead of being added as a lane that reads NO_DATA.
 */
import { governed, fetchJson, isRecord, type Observation } from './live-data-core';

export interface BridgeQuoteObs {
  provider: string;
  fromChain: string;
  toChain: string;
  token: string;
  /** Input amount in USD terms (USDC input, source-reported raw / 1e6). */
  amountUsd: number;
  /** No single explicit total fee is reported by deBridge estimation;
   *  the input/output difference is NOT relabelled as a fee. */
  feeUsd: number | null;
  outputUsd: number | null;
  /** deBridge estimation carries no fill-time figure — never invented. */
  fillTimeSec: number | null;
  /** Source-reported approximate operating expense, USD; null if absent. */
  operatingExpenseUsd: number | null;
  quoteOnly: true;
  /** Any tx/order payload in the response is discarded unread. */
  txDiscarded: true;
}

const USDC_ETH = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
const USDC_BASE = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';

/** Estimation URL for the desk's own funding leg ($50 USDC
 *  Ethereum -> Base, same leg as the Across observation).
 *  prependOperatingExpenses=false keeps the input exactly $50;
 *  the operating expense is reported separately in estimation. */
export const DEBRIDGE_QUOTE_URL =
  'https://dln.debridge.finance/v1.0/dln/order/create-tx' +
  `?srcChainId=1&srcChainTokenIn=${USDC_ETH}&srcChainTokenInAmount=50000000` +
  `&dstChainId=8453&dstChainTokenOut=${USDC_BASE}&dstChainTokenOutAmount=auto` +
  '&prependOperatingExpenses=false';

function rawUsdc(value: unknown): number | null {
  if (typeof value !== 'string' || !/^[0-9]+$/.test(value)) return null;
  const raw = BigInt(value);
  return raw > 0n ? Number(raw) / 1e6 : null;
}

/** Parse a deBridge create-tx response as a quote observation.
 *  Reads `estimation` only — `tx` and `order` are never touched,
 *  so a signable payload can never leak into app state. Identity
 *  is checked (chain ids, token addresses, decimals, symbol);
 *  any mismatch is NO_DATA upstream, never a repaired figure. */
export function parseDebridgeEstimation(data: unknown): BridgeQuoteObs | null {
  if (!isRecord(data) || !isRecord(data.estimation)) return null;
  const src = isRecord(data.estimation.srcChainTokenIn) ? data.estimation.srcChainTokenIn : null;
  const dst = isRecord(data.estimation.dstChainTokenOut) ? data.estimation.dstChainTokenOut : null;
  if (!src || !dst) return null;
  const identityOk =
    src.chainId === 1 && dst.chainId === 8453 &&
    typeof src.address === 'string' && src.address.toLowerCase() === USDC_ETH.toLowerCase() &&
    typeof dst.address === 'string' && dst.address.toLowerCase() === USDC_BASE.toLowerCase() &&
    src.decimals === 6 && dst.decimals === 6 &&
    src.symbol === 'USDC' && dst.symbol === 'USDC';
  if (!identityOk) return null;
  const amountUsd = rawUsdc(src.amount);
  const outputUsd = rawUsdc(dst.amount);
  if (amountUsd === null || outputUsd === null) return null;
  return {
    provider: 'deBridge DLN',
    fromChain: 'Ethereum',
    toChain: 'Base',
    token: 'USDC',
    amountUsd,
    feeUsd: null,
    outputUsd,
    fillTimeSec: null,
    operatingExpenseUsd: rawUsdc(src.approximateOperatingExpense),
    quoteOnly: true,
    txDiscarded: true,
  };
}

/** deBridge DLN quote for $50 USDC Ethereum -> Base. Governed
 *  (120s TTL, deduped) like the Across leg; failure is NO_DATA. */
export function fetchDebridgeBridgeQuote(): Promise<Observation<BridgeQuoteObs>> {
  return governed<BridgeQuoteObs>('bridge:debridge:usdc-eth-base-50', 120_000, ['deBridge DLN'], async () => {
    const value = parseDebridgeEstimation(await fetchJson(DEBRIDGE_QUOTE_URL));
    return value
      ? {
          value,
          source: 'deBridge DLN',
          note: 'Quote-only estimation (keyless); any tx/order payload in the response was discarded unread. No signing, approval, or execution.',
        }
      : null;
  });
}
