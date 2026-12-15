/* CW-6 — Routing + Derivatives workspace depth (2026-12-11).
 *
 * Audit at development 502d25c4: the 58-workspace registry already
 * records Routing (2) and Derivatives (5) workspaces, all PARTIAL,
 * ladderTop SIMULATE (margin-leverage ANALYZE), execution DISABLED.
 * The generic WorkspaceSurface renders their canonical majors/types/
 * strategies, but no dedicated depth existed inside those workspaces:
 * the Across bridge-fee observation lived only on the Swap Desk, the
 * Hyperliquid perpetual-funding observation only on Crypto Live
 * Surfaces / Money Radar, and the local Bridge candidate registry was
 * not surfaced in either Routing workspace.
 *
 * This module is the recorded depth map for exactly those seven
 * workspaces. It invents no feed: each leg names its real source or
 * reads NOT_CONNECTED / NOT_IMPLEMENTED with the reason. Prepare-only:
 * no execution, no signing, no APY/return figure is produced here.
 */

export type Cw6FeedState = 'LIVE_CAPABLE' | 'LOCAL_RECORDS' | 'NOT_CONNECTED' | 'NOT_IMPLEMENTED';

export interface Cw6Leg {
  id: string;
  title: string;
  state: Cw6FeedState;
  /** Real source name, or the honest reason there is none. */
  source: string;
  note: string;
}

export interface Cw6Depth {
  workspaceId: string;
  group: 'routing' | 'derivatives';
  legs: Cw6Leg[];
  /** Owner prepare checklist — analysis steps, never an execution path. */
  prepareChecklist: string[];
}

const ROUTING_PREPARE = [
  'Confirm origin/destination chains and token identity from canonical records (UNVERIFIED until evidenced).',
  'Read the observed bridge fee/output/fill-time with its provenance chip — a quote observation, not a route guarantee.',
  'Check recorded cost classes (bridge/network fees, slippage) — amounts UNKNOWN until a live quote is read.',
  'Review bridge candidate evidence and chain span; candidates stay UNVERIFIED, promotion is owner-gated.',
  'STOP at PREPARE: Daniel signs any transfer himself in his own wallet; MTI6 never bridges funds.',
];

const DERIVATIVES_PREPARE = [
  'Confirm instrument identity (perpetual/future/option/synthetic) from canonical records — UNVERIFIED.',
  'Read funding/mark/open-interest only where a live source is wired, with provenance; absence is NO_DATA, never zero.',
  'Profile recorded risk dimensions (leverage, liquidity, market, depeg/oracle where recorded) — never one score.',
  'Funding is a holding cost/credit observation, not a return, APY, or recommendation.',
  'STOP at SIMULATE/PREPARE: no position is opened, signed, or margined by MTI6.',
];

export const CW6_DEPTH: Record<string, Cw6Depth> = {
  'cross-chain-routing': {
    workspaceId: 'cross-chain-routing',
    group: 'routing',
    legs: [
      { id: 'bridge-fee', title: 'Bridge fee observation ($50 USDC Ethereum → Base)', state: 'LIVE_CAPABLE', source: 'Across suggested-fees (keyless, governed)', note: 'Same governed observation as the Swap Desk funding leg; one route only.' },
      { id: 'debridge-quote', title: 'Bridge quote observation ($50 USDC Ethereum → Base)', state: 'LIVE_CAPABLE', source: 'deBridge DLN estimation (keyless, governed, quote-only)', note: 'Estimation only: no authority/recipient is sent and any tx payload in the response is discarded unread. Output is the source figure at fetch time; no single total fee or fill time is reported, so neither is shown.' },
      { id: 'bridge-candidates', title: 'Bridge candidate registry (local records)', state: 'LOCAL_RECORDS', source: 'mti6_bridge_registry_v1 (discovery scans on this device)', note: 'Candidates are UNVERIFIED; an empty registry on this device reads 0 recorded, not "no bridges exist".' },
      { id: 'route-comparison', title: 'Multi-route quote comparison / best-route selection', state: 'NOT_CONNECTED', source: 'Across + deBridge DLN quotes are observed side by side; no route aggregator is wired (LI.FI keyless /quote answered 429 code 1005 on 2026-11-24 and 2026-12-13)', note: 'Two observed quotes on one route are not a best-route selection; no route is recommended.' },
      { id: 'intent-solvers', title: 'Intent / solver fill observation', state: 'NOT_IMPLEMENTED', source: 'Taxonomy records exist; no solver feed is wired', note: 'Recorded types/strategies render below from the encyclopedia only.' },
    ],
    prepareChecklist: ROUTING_PREPARE,
  },
  bridge: {
    workspaceId: 'bridge',
    group: 'routing',
    legs: [
      { id: 'bridge-fee', title: 'Bridge fee observation ($50 USDC Ethereum → Base)', state: 'LIVE_CAPABLE', source: 'Across suggested-fees (keyless, governed)', note: 'Fee/output/fill-time are the source\'s own figures at fetch time.' },
      { id: 'debridge-quote', title: 'Bridge quote observation ($50 USDC Ethereum → Base)', state: 'LIVE_CAPABLE', source: 'deBridge DLN estimation (keyless, governed, quote-only)', note: 'Quote-only; tx payload discarded unread. No best-route claim is made against the Across observation.' },
      { id: 'bridge-candidates', title: 'Bridge candidate registry (local records)', state: 'LOCAL_RECORDS', source: 'mti6_bridge_registry_v1 (discovery scans on this device)', note: 'Chain span is the candidate evidence; truth state UNVERIFIED.' },
      { id: 'bridge-volumes', title: 'Bridge volume / flow observation', state: 'NOT_CONNECTED', source: 'DefiLlama Bridges is a paid plan (probed 2026-11-24, recorded in source registry)', note: 'No volume figure is invented to fill this leg.' },
    ],
    prepareChecklist: ROUTING_PREPARE,
  },
  perpetuals: {
    workspaceId: 'perpetuals',
    group: 'derivatives',
    legs: [
      { id: 'perp-funding', title: 'Perpetual funding / mark / open interest', state: 'LIVE_CAPABLE', source: 'Hyperliquid metaAndAssetCtxs (keyless, governed)', note: 'Same governed observation as Crypto Live Surfaces and Money Radar; funding is not a return.' },
      { id: 'perp-positions', title: 'Position / margin observation', state: 'NOT_CONNECTED', source: 'No wallet address is on record and no position feed is wired', note: 'This workspace holds no positions.' },
    ],
    prepareChecklist: DERIVATIVES_PREPARE,
  },
  futures: {
    workspaceId: 'futures',
    group: 'derivatives',
    legs: [
      { id: 'futures-curves', title: 'Dated futures curve / basis observation', state: 'NOT_CONNECTED', source: 'No keyless dated-futures source is wired', note: 'Perpetual funding is never relabelled as a futures curve.' },
      { id: 'futures-positions', title: 'Position / margin observation', state: 'NOT_CONNECTED', source: 'No wallet address is on record and no position feed is wired', note: 'This workspace holds no positions.' },
    ],
    prepareChecklist: DERIVATIVES_PREPARE,
  },
  options: {
    workspaceId: 'options',
    group: 'derivatives',
    legs: [
      { id: 'options-chain', title: 'Options DVOL + nearest-expiry chain observation', state: 'LIVE_CAPABLE', source: 'Deribit public API DVOL + book summary (keyless, governed, probed 2026-12-15)', note: 'Strike/expiry/mark-IV/OI as Deribit reports them; book summary carries no Greeks — none derived or invented.' },
      { id: 'options-positions', title: 'Position / margin observation', state: 'NOT_CONNECTED', source: 'No wallet address is on record and no position feed is wired', note: 'This workspace holds no positions.' },
    ],
    prepareChecklist: DERIVATIVES_PREPARE,
  },
  'synthetics-cdp': {
    workspaceId: 'synthetics-cdp',
    group: 'derivatives',
    legs: [
      { id: 'synthetic-peg', title: 'Synthetic / stablecoin peg observation', state: 'LIVE_CAPABLE', source: 'DefiLlama Stablecoins (keyless, governed) — peg leg only', note: 'Peg deviation is the source\'s reported figure; CDP collateral/debt state is not read.' },
      { id: 'cdp-state', title: 'CDP collateral / debt / liquidation-price state', state: 'NOT_CONNECTED', source: 'No CDP position feed is wired and no wallet is on record', note: 'No collateral ratio is derived from peg data.' },
    ],
    prepareChecklist: DERIVATIVES_PREPARE,
  },
  'margin-leverage': {
    workspaceId: 'margin-leverage',
    group: 'derivatives',
    legs: [
      { id: 'perp-funding', title: 'Perpetual funding pressure (leverage cost context)', state: 'LIVE_CAPABLE', source: 'Hyperliquid metaAndAssetCtxs (keyless, governed)', note: 'Funding context only — it is not a leverage recommendation.' },
      { id: 'margin-state', title: 'Margin account / liquidation-distance state', state: 'NOT_CONNECTED', source: 'No margin account feed is wired and no wallet is on record', note: 'Ladder top stays ANALYZE for this aggregation workspace.' },
    ],
    prepareChecklist: DERIVATIVES_PREPARE,
  },
};

export const CW6_WORKSPACE_IDS = Object.keys(CW6_DEPTH);

export function cw6DepthFor(id: string): Cw6Depth | null {
  return CW6_DEPTH[id] ?? null;
}

export function cw6Summary(): { workspaces: number; liveCapable: number; localRecords: number; notConnected: number; notImplemented: number } {
  const legs = Object.values(CW6_DEPTH).flatMap((d) => d.legs);
  return {
    workspaces: Object.keys(CW6_DEPTH).length,
    liveCapable: legs.filter((l) => l.state === 'LIVE_CAPABLE').length,
    localRecords: legs.filter((l) => l.state === 'LOCAL_RECORDS').length,
    notConnected: legs.filter((l) => l.state === 'NOT_CONNECTED').length,
    notImplemented: legs.filter((l) => l.state === 'NOT_IMPLEMENTED').length,
  };
}

/** Honesty guard: CW-6 depth must never carry an execution or return claim. */
export function cw6HonestyViolations(): string[] {
  const bad: string[] = [];
  for (const d of Object.values(CW6_DEPTH)) {
    for (const leg of d.legs) {
      const text = `${leg.title} ${leg.source} ${leg.note}`;
      if (/\bEXECUTE\b|\bAPY\b|guaranteed return/i.test(text)) bad.push(`${d.workspaceId}/${leg.id}`);
      if (!leg.source.trim()) bad.push(`${d.workspaceId}/${leg.id}:missing-source`);
    }
    if (!d.prepareChecklist.some((s) => s.startsWith('STOP'))) bad.push(`${d.workspaceId}:missing-stop`);
  }
  return bad;
}
