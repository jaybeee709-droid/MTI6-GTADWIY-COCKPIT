/* MTI6 Swap Desk — handoff (split from swap-desk.ts, Tier A 2026-11-30).
 *
 * swap-desk-handoff.ts — the sign handoff (approvePreparedSwap,
 * signLinkFor, handoffSwap), quote freshness, and the desk summaries.
 * Token catalogue + watch wallet live in swap-desk-tokens.ts;
 * preparation + radar candidates in swap-desk-candidates.ts.
 */
import {
  fetchHoneypotCheck,
  fetchSwapQuote,
  type Observation,
  type SwapQuote,
} from './live-data';
import {
  SWAP_DESK_LAW,
  SWAPPABLE_TOKENS,
  loadWatchWallet,
  swappableBySymbol,
  swappableOn,
  type DeskNetwork,
  type WatchWallet,
} from './swap-desk-tokens';
import {
  QUOTE_FRESH_MS,
  loadPreparedSwaps,
  savePreparedSwaps,
  type PreparedSwap,
} from './swap-desk-candidates';

export function approvePreparedSwap(id: string): PreparedSwap | null {
  const swaps = loadPreparedSwaps();
  const s = swaps.find((x) => x.id === id);
  if (!s || s.state !== 'PREPARED') return null;
  s.state = 'OWNER_APPROVED';
  s.approvedAt = Date.now();
  savePreparedSwaps(swaps);
  return s;
}

/* ------------------------- sign handoff (v211) ------------------------
 * The owner's approved swap leaves the desk exactly one way:
 *   1. SECURITY GATE — a live Honeypot.is check on the token
 *      he would RECEIVE. A honeypot flag REFUSES the handoff.
 *      The catalogue support levels of both tokens ride along
 *      on the record as evidence.
 *   2. FRESH QUOTE — the preparation quote is never signed
 *      blind; the desk re-quotes at handoff and the record is
 *      updated to the fresh observation.
 *   3. THE LINK — the swap opens in the venue's own interface
 *      (Uniswap, exact pair + amount prefilled) where Daniel
 *      reviews the venue's own numbers against the desk's
 *      fresh quote and signs with HIS wallet. MTI6 never sees
 *      a key, never signs, never broadcasts. */
export function signLinkFor(swap: PreparedSwap): string | null {
  const from = swappableBySymbol(swap.fromSymbol, swap.network);
  const to = swappableBySymbol(swap.toSymbol, swap.network);
  if (!from || !to) return null;
  const chain = swap.network === 'base' ? '&chain=base' : '';
  return `https://app.uniswap.org/swap?inputCurrency=${from.address}&outputCurrency=${to.address}&exactAmount=${encodeURIComponent(swap.fromAmount)}&exactField=input${chain}`;
}

export async function handoffSwap(
  id: string,
): Promise<{ ok: true; swap: PreparedSwap; link: string; obs: Observation<SwapQuote> } | { ok: false; error: string }> {
  const swaps = loadPreparedSwaps();
  const s = swaps.find((x) => x.id === id);
  if (!s) return { ok: false, error: 'Prepared swap not found.' };
  if (s.state !== 'OWNER_APPROVED') {
    return { ok: false, error: `Handoff requires OWNER_APPROVED — this swap is ${s.state}. Approve it first; the ladder has no skipped rungs.` };
  }
  const from = swappableBySymbol(s.fromSymbol, s.network);
  const to = swappableBySymbol(s.toSymbol, s.network);
  if (!from || !to) return { ok: false, error: 'Pair no longer in the swappable list — handoff refused.' };

  const safetyObs = await fetchHoneypotCheck(to.address, s.network === 'base' ? 8453 : 1);
  if (safetyObs.value?.isHoneypot === true) {
    return {
      ok: false,
      error: `SECURITY GATE: Honeypot.is flags ${to.symbol} as a HONEYPOT (you could buy but not sell). Handoff refused — the swap stays OWNER_APPROVED and nothing was sent anywhere.`,
    };
  }

  const watch = loadWatchWallet();
  const obs = await fetchSwapQuote(from, to, s.fromAmountRaw, watch?.address, s.network);
  if (!obs.value) {
    return { ok: false, error: `No fresh quote — the aggregator chain answered NO_DATA (${obs.status}). Handoff not made; a stale quote is never signed blind.` };
  }

  s.toAmount = obs.value.toAmount;
  s.toAmountRaw = obs.value.toAmountRaw;
  s.quoteSource = obs.source;
  s.quoteStatus = obs.status;
  s.quoteFetchedAt = obs.fetchedAt;
  s.safety = {
    checkedAt: Date.now(),
    toIsHoneypot: safetyObs.value ? safetyObs.value.isHoneypot : null,
    toRisk: safetyObs.value?.risk ?? null,
    fromSupport: from.support,
    toSupport: to.support,
  };
  s.state = 'HANDED_OFF';
  s.handedOffAt = Date.now();
  s.handoffVenue = 'Uniswap';
  savePreparedSwaps(swaps);
  const link = signLinkFor(s);
  if (!link) return { ok: false, error: 'Could not build the signing link — handoff recorded but link unavailable.' };
  return { ok: true, swap: s, link, obs };
}

export function quoteFreshness(swap: PreparedSwap): 'FRESH' | 'STALE' {
  if (!swap.quoteFetchedAt) return 'STALE';
  return Date.now() - swap.quoteFetchedAt <= QUOTE_FRESH_MS ? 'FRESH' : 'STALE';
}

/* ------------------------------ summary ------------------------------ */
export function swapDeskSummary(): {
  watch: WatchWallet | null;
  swappableCount: number;
  prepared: number;
  approved: number;
  handedOff: number;
  latest: PreparedSwap | null;
  baseSwappableCount: number;
} {
  const swaps = loadPreparedSwaps();
  return {
    watch: loadWatchWallet(),
    swappableCount: SWAPPABLE_TOKENS.length,
    prepared: swaps.filter((s) => s.state === 'PREPARED').length,
    approved: swaps.filter((s) => s.state === 'OWNER_APPROVED').length,
    handedOff: swaps.filter((s) => s.state === 'HANDED_OFF').length,
    latest: swaps[0] ?? null,
    baseSwappableCount: swappableOn('base').length,
  };
}

export function swapDeskSummaryText(): string {
  const s = swapDeskSummary();
  const watchLine = s.watch
    ? `Watch wallet ${s.watch.address} (read-only — balances from Blockscout on Ethereum, public Base RPC on Base).`
    : 'No watch wallet set — Daniel adds his public address in the Swap Desk on the Crypto Market screen. An address is public information, never a key.';
  const latestLine = s.latest
    ? ` Latest prepared: ${s.latest.fromAmount} ${s.latest.fromSymbol} → ~${s.latest.toAmount} ${s.latest.toSymbol} on ${s.latest.network} via ${s.latest.quoteSource ?? 'unknown source'} (${s.latest.state}${s.latest.state === 'PREPARED' ? `, quote ${quoteFreshness(s.latest).toLowerCase()}` : ''}).`
    : ' No swaps prepared yet.';
  return `Swap Desk — the execution track (D1 YES, D2 DEX only, no KYC venue, owner signs in his own wallet). ${watchLine} Swappable: ${s.swappableCount} catalogued tokens with recorded decimals across Ethereum and Base (${s.baseSwappableCount} on Base — the low-fee leg for the $50 start; Base quotes run Paraswap → KyberSwap → CoW Swap → Velora → OpenOcean). Prepared swaps: ${s.prepared} awaiting approval, ${s.approved} owner-approved, ${s.handedOff} handed off to Daniel's wallet for signing. Every handoff passes a live Honeypot.is security gate on the token he would receive — a honeypot flag refuses the handoff.${latestLine} ${SWAP_DESK_LAW}`;
}
