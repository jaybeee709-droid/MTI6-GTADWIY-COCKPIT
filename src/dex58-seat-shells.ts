/* DEX58 gated / no-feed / no-live-leg seat shells (Lane 23,
 * 2026-12-15). Shell render prep only: these descriptors state
 * honestly what each seat is, what is recorded-but-unmounted,
 * and the evidence that would flip it. Nothing here renders a
 * lens/observation mount on a gated seat — that flip is an
 * owner gate decision. Counts derive from dex58Partition():
 * 53 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg
 * = 58. A seat leaves its shell only on wired evidence. */
import { dex58SeatClass, type Dex58SeatClass } from './workspace-structured-panels';

export interface Dex58SeatShell {
  workspaceId: string;
  seatClass: Exclude<Dex58SeatClass, 'LIVE_LEG' | 'UNKNOWN'>;
  headline: string;
  /** What exists in code today, honestly scoped. */
  recordedSeam: string;
  /** Why no live figure renders on this seat today. */
  gap: string;
  /** Evidence required before the seat may flip live-leg. */
  flipEvidence: string[];
}

export const DEX58_SEAT_SHELLS: Record<string, Dex58SeatShell> = {
  'ai-compute': {
    workspaceId: 'ai-compute', seatClass: 'GATED',
    headline: 'OWNER-GATED SEAT — no canonical Major Activity; no activity is invented to fill it.',
    recordedSeam: 'A ruling-B DePIN lens fetcher is recorded in code but its mount is unreachable in render and is not counted live. DefiLlama Decentralized AI (5) / AI Agents (43) categories probed 2026-12-15 are protocol-TVL context, not GPU price or inference observation. Akash console data is real but CORS-absent on every endpoint probed — browser-blocked.',
    gap: 'No browser-usable governed AI-compute source observes GPU price, lease, or inference markets.',
    flipEvidence: [
      'Owner ruling opening the seat',
      'A governed keyless (CORS-clean) AI-compute source probed and recorded, or a proxy ruling for Akash-class data',
    ],
  },
  modular: {
    workspaceId: 'modular', seatClass: 'GATED',
    headline: 'OWNER-GATED SEAT — modular layers are not observed by an L2 TVL lens.',
    recordedSeam: 'A ruling-B L2-chain TVL lens fetcher is recorded but unmounted and not counted live. Arbitrum/Base public RPC block height probed 2026-12-15 is settlement-chain liveness only. Celestia DA RPC is real DA state but CORS-absent. L2Beat API shut down 2026-12-15 — never wire it.',
    gap: 'No data-availability, sequencing, or settlement-layer figure is observed.',
    flipEvidence: [
      'Owner ruling opening the seat',
      'A governed modular-layer source recorded per layer (DA / sequencing / settlement), never one blended figure',
    ],
  },
  'cex-intelligence': {
    workspaceId: 'cex-intelligence', seatClass: 'NO_FEED',
    headline: 'NO CANONICAL FEED — observation tickers are not CEX intelligence.',
    recordedSeam: 'Coinbase + Kraken + Binance public tickers are recorded observation-only seams, unmounted on this seat and not counted live; OKX and Gemini tickers probed 2026-12-15 (200, CORS-clean, small) are same-class additions awaiting a wiring ruling. CoinGecko trust_score is their score — carried only as-reported or dropped.',
    gap: 'No canonical CEX feed observes venue reserves, flows, or market structure.',
    flipEvidence: [
      'Owner ruling that observation tickers may render on this seat, labelled observation-only',
      'Or a governed canonical CEX source recorded with per-venue provenance',
    ],
  },
  options: {
    workspaceId: 'options', seatClass: 'NO_LIVE_LEG',
    headline: 'NO LIVE LEG — both CW-6 options legs NOT_CONNECTED; no strike, expiry, IV, or Greek is invented.',
    recordedSeam: 'Keyless options legs PROBED 2026-12-15: Deribit DVOL volatility index (200, CORS reflected, ~9 KB), Deribit book summary BTC options (200, ~563 KB, 1,034 contracts, mark_iv/OI/bid/ask — client-side filter to nearest expiry/ATM required), Deribit per-instrument ticker (200, ~882 B, greeks), OKX opt-summary (200, ~986 KB, greeks+markVol for 1,682 contracts). Bybit/Binance-options/Aevo geo/origin-blocked from probe egress. Rate limits UNKNOWN (no headers returned).',
    gap: 'Probe evidence exists; no governed options fetcher is wired yet, so the seat does not flip on a probe alone.',
    flipEvidence: [
      'Governed Deribit DVOL + filtered book-summary fetcher wired with payload budget and provenance per row',
      'Positions/margin leg stays NOT_CONNECTED until a wallet address is on record',
    ],
  },
};

export function dex58SeatShellFor(id: string): Dex58SeatShell | null {
  const shell = DEX58_SEAT_SHELLS[id];
  if (!shell) return null;
  return dex58SeatClass(id) === shell.seatClass ? shell : null;
}

export function dex58SeatShellViolations(): string[] {
  const bad: string[] = [];
  for (const shell of Object.values(DEX58_SEAT_SHELLS)) {
    if (dex58SeatClass(shell.workspaceId) !== shell.seatClass)
      bad.push(`${shell.workspaceId}:class-drift:${dex58SeatClass(shell.workspaceId)}`);
    if (!shell.headline.trim() || !shell.recordedSeam.trim() || !shell.gap.trim() ||
        shell.flipEvidence.length === 0)
      bad.push(`${shell.workspaceId}:incomplete`);
    const text = JSON.stringify(shell);
    if (/guaranteed|win ?rate|confidence score|risk score|expected return/i.test(text))
      bad.push(`${shell.workspaceId}:claim-text`);
  }
  return bad;
}
