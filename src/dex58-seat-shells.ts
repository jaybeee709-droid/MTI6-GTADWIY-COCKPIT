/* DEX58 gated / no-feed seat shells (Lane 23 + Lane F,
 * 2026-12-15). These descriptors state honestly what each seat
 * is, what keyless leg now renders inside its shell
 * (Dex58GatedLegPanel, governed fetchers in live-data-gated.ts),
 * and the ruling that would flip its classification. Rendered
 * evidence is not the flip: counts derive from
 * dex58Partition() and stay 53 live-leg + 2 structured +
 * 3 gated/no-feed + 0 no-live-leg = 58 until the owner rules. */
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
    recordedSeam: 'Lane F leg RENDERED in-shell: OpenRouter public models list (probed 2026-12-15: 200, CORS *, 936,208 B, 470 models, per-token pricing; FREE_WITH_LIMITS, limit UNKNOWN) observes inference list pricing. Akash GPU (200) and Vast.ai bundles (200, rate-limit 30) are real GPU data but CORS-absent — browser-blocked, never wired direct.',
    gap: 'No browser-usable source observes GPU lease price; inference pricing is not compute-market coverage.',
    flipEvidence: [
      'Owner ruling opening the seat / flipping classification on the rendered OpenRouter leg',
      'Or a proxy ruling for Akash/Vast-class GPU data before any GPU figure renders',
    ],
  },
  modular: {
    workspaceId: 'modular', seatClass: 'GATED',
    headline: 'OWNER-GATED SEAT — modular layers are not observed by an L2 TVL lens.',
    recordedSeam: 'Lane F leg RENDERED in-shell: Celenium Celestia indexer /v1/head + /v1/blob (probed 2026-12-15: 200, CORS *, 487 B / 4,181 B; FREE_WITH_LIMITS) observes the DA layer; Celestia RPC via PublicNode /status also 200/CORS *. Avail Turing RPC timed out. L2Beat API shut down 2026-12-15 — never wire it.',
    gap: 'DA layer only: no sequencing or settlement-layer figure is observed, and indexer rows are not a DA proof.',
    flipEvidence: [
      'Owner ruling opening the seat / flipping classification on the rendered DA leg',
      'Sequencing/settlement sources recorded per layer before those figures render, never one blended figure',
    ],
  },
  'cex-intelligence': {
    workspaceId: 'cex-intelligence', seatClass: 'NO_FEED',
    headline: 'NO CANONICAL FEED — observation tickers are not CEX intelligence.',
    recordedSeam: 'Lane F leg RENDERED in-shell: Coinbase + Kraken + Binance + OKX + Gemini public BTC tickers (re-probed 2026-12-15: all 200, CORS-clean, 45-365 B; FREE_WITH_LIMITS), observation-only. CoinGecko /exchanges 200/CORS * but trust_score is their score — not carried.',
    gap: 'No canonical CEX feed observes venue reserves, flows, or market structure; tickers are not intelligence.',
    flipEvidence: [
      'Owner ruling flipping classification on the rendered observation tickers, labelled observation-only',
      'Or a governed canonical CEX source recorded with per-venue provenance',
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
