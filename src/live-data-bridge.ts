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
 *
 * OUTAGE-PROOFING (Track 5, 2026-12-13): Across and deBridge were
 * each single-source observations. fetchBridgeQuote() below wires
 * them as an AVAILABILITY fallback chain for the same $50 USDC
 * Ethereum -> Base leg — Across suggested-fees first, deBridge DLN
 * estimation second, first success wins, every failure falls
 * through, both fail = NO_DATA. This is NOT a route comparison and
 * NOT a best-route selection: the two providers report different
 * figures (Across an explicit total relay fee + fill time, deBridge
 * an estimated output + operating expense with NO single total fee
 * and NO fill time), so the observation keeps the serving
 * provider's name and its nulls exactly as reported — a deBridge
 * fallback value is never relabelled as an Across fee, and the
 * input/output difference is never relabelled as a fee. The
 * individual fetchers (fetchBridgeFee in live-data-defillama.ts,
 * fetchDebridgeBridgeQuote below) remain for side-by-side display.
 * Both lanes re-probed live keyless 2026-12-13 (Across total relay
 * fee raw 7553 = $0.007553, estimated fill 1s; deBridge estimated
 * output 49.767413 USDC, operating expense 0.192595 USDC — figures
 * at probe time only, never cached as truth).
 * Hop Protocol's public quote API (api.hop.exchange/v1/quote) was
 * probed the same day and answered HTTP 530 (error 1016) keyless —
 * recorded in the registry as NOT wired with that measured reason,
 * not added as a third lane that would read NO_DATA.
 */
import { governed, fetchJson, isRecord, num, type Observation } from './live-data-core';

export interface BridgeQuoteObs {
  provider: string;
  fromChain: string;
  toChain: string;
  token: string;
  /** Input amount in USD terms (USDC input, source-reported raw / 1e6). */
  amountUsd: number;
  /** Explicit total fee ONLY where the source reports one (Across
   *  totalRelayFee.total). deBridge estimation reports no single
   *  total — null there, and the input/output difference is NOT
   *  relabelled as a fee. */
  feeUsd: number | null;
  outputUsd: number | null;
  /** Fill-time estimate ONLY where the source reports one (Across
   *  estimatedFillTimeSec). deBridge carries none — never invented. */
  fillTimeSec: number | null;
  /** Source-reported approximate operating expense, USD (deBridge);
   *  null if absent / not reported by the serving provider. */
  operatingExpenseUsd: number | null;
  quoteOnly: true;
  /** Any tx/order payload in the response is discarded unread
   *  (deBridge); Across suggested-fees returns no tx at all. */
  txDiscarded: true;
}

/** Availability fallback chain for the $50 USDC Ethereum -> Base
 *  bridge-quote leg, in order. First success wins. */
export const BRIDGE_QUOTE_CHAIN: string[] = ['Across', 'deBridge DLN'];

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

/** Across suggested-fees URL for the same leg — identical to the
 *  request fetchBridgeFee (live-data-defillama.ts) already makes;
 *  no depositor/recipient is named, so nothing is prepared. */
export const ACROSS_QUOTE_URL =
  'https://app.across.to/api/suggested-fees' +
  `?inputToken=${USDC_ETH}&outputToken=${USDC_BASE}` +
  '&originChainId=1&destinationChainId=8453&amount=50000000';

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

/** Parse an Across suggested-fees response as a quote observation.
 *  The API's own total (totalRelayFee.total) is the fee — summing
 *  the parts would duplicate it. A response that parses to no fee
 *  and no output is NO_DATA upstream, not a value full of nulls.
 *  isAmountTooLow=true is also NO_DATA: the source itself says the
 *  $50 leg is below its minimum, so no figure is presented. */
export function parseAcrossBridgeFee(data: unknown): BridgeQuoteObs | null {
  if (!isRecord(data) || data.isAmountTooLow === true) return null;
  const total = isRecord(data.totalRelayFee) ? data.totalRelayFee : null;
  const feeRaw = num(total && typeof total.total === 'string' ? Number(total.total) : total?.total);
  const output = num(typeof data.outputAmount === 'string' ? Number(data.outputAmount) : data.outputAmount);
  const fill = num(typeof data.estimatedFillTimeSec === 'number' ? data.estimatedFillTimeSec : null);
  if (feeRaw === null && output === null) return null;
  if ((feeRaw !== null && feeRaw < 0) || (output !== null && output <= 0)) return null;
  return {
    provider: 'Across',
    fromChain: 'Ethereum',
    toChain: 'Base',
    token: 'USDC',
    amountUsd: 50,
    feeUsd: feeRaw === null ? null : feeRaw / 1e6,
    outputUsd: output === null ? null : output / 1e6,
    fillTimeSec: fill,
    operatingExpenseUsd: null,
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

/** Bridge quote for $50 USDC Ethereum -> Base with availability
 *  fallback: Across first, deBridge DLN second (BRIDGE_QUOTE_CHAIN).
 *  Governed (120s TTL, deduped); the serving provider is named in
 *  source/value.provider and its unreported figures stay null.
 *  Both lanes down = NO_DATA — nothing is invented, and no
 *  best-route claim is made from whichever lane answered. */
export function fetchBridgeQuote(): Promise<Observation<BridgeQuoteObs>> {
  return governed<BridgeQuoteObs>('bridge:quote:usdc-eth-base-50', 120_000, BRIDGE_QUOTE_CHAIN, async () => {
    try {
      const across = parseAcrossBridgeFee(await fetchJson(ACROSS_QUOTE_URL));
      if (across) {
        return {
          value: across,
          source: 'Across',
          note: 'Quote-only observation (keyless Across suggested-fees, first in the Across -> deBridge DLN availability chain). Fee/output/fill-time are the source figures; no transfer is built or signed.',
        };
      }
    } catch {
      /* Across unreachable — fall through to deBridge. */
    }
    const debridge = parseDebridgeEstimation(await fetchJson(DEBRIDGE_QUOTE_URL));
    return debridge
      ? {
          value: debridge,
          source: 'deBridge DLN',
          note: 'Across lane failed, so this is the deBridge DLN fallback quote (keyless estimation; any tx/order payload discarded unread). deBridge reports no single total fee or fill time, so both stay null — never derived. No signing, approval, or execution.',
        }
      : null;
  });
}
