/* Structured honest panels for the remaining Crypto workspaces
 * (2026-12-12, package 2 rest).
 *
 * After the live-panel mounts (src/workspace-live-panels.ts:
 * 27 mounted here + lending + 7 CW-6 = 35/58 with a governed live
 * panel), these 23 workspaces have NO existing governed source
 * that genuinely observes their subject. Each gets a structured
 * panel instead: honest state (NO_DATA / NOT_CONNECTED /
 * OWNER_GATED / RECORDED_ONLY), the mission, the evidence that
 * would be needed before any figure may be shown, and the Tribe
 * principal carrying the assignment (canonical names only —
 * identity permanent, role/task are assignments).
 *
 * Rules: never relabel unrelated data, never fake a figure, no
 * score, no execution. A workspace leaves this file only when a
 * governed source is wired and recorded in the live mounts.
 */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { TRIBE_PRINCIPALS } from './worlds-data';
import { WORKSPACE_LIVE_MOUNTS } from './workspace-live-panels';

export type StructuredState = 'NO_DATA' | 'NOT_CONNECTED' | 'OWNER_GATED' | 'RECORDED_ONLY';

export interface StructuredPanel {
  workspaceId: string;
  state: StructuredState;
  /** Why no live figure is shown — the honest gap, in one line. */
  gap: string;
  /** The standing mission for this workspace. */
  mission: string;
  /** Evidence required before any live figure may render. */
  evidenceNeeded: string[];
  /** Canonical Tribe principal carrying the assignment. */
  tribe: string;
  /** Assignment role label (never a rename of the principal). */
  assignment: string;
}

const P = (
  workspaceId: string,
  state: StructuredState,
  tribe: string,
  assignment: string,
  gap: string,
  mission: string,
  evidenceNeeded: string[],
): StructuredPanel => ({ workspaceId, state, tribe, assignment, gap, mission, evidenceNeeded });

export const WORKSPACE_STRUCTURED_PANELS: Record<string, StructuredPanel> = {
  globe: P('globe', 'RECORDED_ONLY', 'JUDAH', 'Globe command watch',
    'Crypto is sphere-only on the Globe (owner ruling D6): zero verified crypto locations exist, so no crypto pins or place figures are shown.',
    'Keep the Crypto category rail on the Globe honest: categories and workspaces open as overlays; geography is claimed only from a sourced dataset.',
    ['A sourced, verified crypto-location dataset with provenance per record']),
  opportunities: P('opportunities', 'RECORDED_ONLY', 'REUBEN', 'Opportunity record watch',
    'No live discovery feed is connected; only opportunity records the owner/bots recorded on this device exist, and the pipeline ends at PREPARED.',
    'Record, verify and rank opportunities from real observations; never present a discovered candidate as verified or executed.',
    ['A governed discovery source recorded in the registry', 'Identity anchors + fresh quote evidence per candidate']),
  positions: P('positions', 'NO_DATA', 'GAD', 'Position record watch',
    'No wallet address is on record and no position feed is wired; this workspace holds no positions.',
    'Observe owner positions only from a recorded wallet address, read-only.',
    ['Owner-recorded wallet address', 'A governed read-only position/balance source']),
  portfolio: P('portfolio', 'NO_DATA', 'ASHER', 'Holdings record watch',
    'No wallet address is on record; no holdings, balance or profit figure exists to show.',
    'Show holdings only from recorded addresses with sourced prices; UNKNOWN is never zero.',
    ['Owner-recorded wallet address', 'Governed balance source', 'Sourced price per held asset']),
  risk: P('risk', 'RECORDED_ONLY', 'NAPHTALI', 'Risk dimension watch',
    'Risk is recorded vocabulary only (19 dimensions, profiled by dimension); no live risk feed is wired and no single score is ever computed.',
    'Profile every candidate by recorded risk dimensions with evidence per dimension.',
    ['Per-dimension evidence sources recorded in the registry']),
  security: P('security', 'NOT_CONNECTED', 'MANASSEH', 'Security watch',
    'No standing security feed is mounted here; the honeypot/contract checks that exist need a specific address and live on their own surfaces.',
    'Check specific contracts/addresses on demand from governed sources; never claim a standing all-clear.',
    ['A governed contract-security source', 'Owner-supplied address per check']),
  encyclopedia: P('encyclopedia', 'RECORDED_ONLY', 'SIMEON', 'Knowledge watch',
    'Recorded knowledge only: canonical-60 backbone records are UNVERIFIED imports, not external verification.',
    'Keep the encyclopedia the recorded truth layer every workspace drills into.',
    ['External verification evidence per record before any truthState promotion']),
  'cex-intelligence': P('cex-intelligence', 'NOT_CONNECTED', 'LEVI', 'CEX watch (no feed)',
    'NOT IMPLEMENTED · NO CANONICAL FEED: no canonical CEX source is recorded, and the platform direction is DEX-only, account-free.',
    'Stay an honest shell until a canonical feed is recorded in the registry first.',
    ['A canonical CEX feed recorded in the registry by owner decision']),
  'flash-loans': P('flash-loans', 'NOT_CONNECTED', 'ISSACHAR', 'Flash-loan simulation watch',
    'No flash-loan source or contract infrastructure is wired; flash loans need custom contracts and professional infrastructure the platform does not hold.',
    'Simulation vocabulary only; EXECUTE is never in this workspace ladder.',
    ['A governed flash-loan observation source', 'Owner-approved contract infrastructure design']),
  validators: P('validators', 'NOT_CONNECTED', 'ZEBULUN', 'Validator watch',
    'No validator-set, uptime or slashing source is wired; a liquid-staking pool rate is never relabelled as validator state.',
    'Observe validator sets only from a governed chain source.',
    ['A governed validator/consensus source per chain']),
  nodes: P('nodes', 'NOT_CONNECTED', 'JOSEPH', 'Node operations watch',
    'No node is operated or observed by the platform; no node health figure exists.',
    'Record node state only if the owner operates a node and wires its read-only status.',
    ['Owner-operated node with a read-only status endpoint']),
  'rpc-infrastructure': P('rpc-infrastructure', 'NOT_CONNECTED', 'BENJAMIN', 'RPC watch',
    'No RPC health/latency source is mounted here; gateway provider state lives in Bot Operations / API Registry.',
    'Observe RPC endpoints only from measured gateway/provider records.',
    ['Measured provider health records from the gateway']),
  depin: P('depin', 'NOT_CONNECTED', 'JUDAH', 'DePIN watch',
    'No DePIN network source is wired; no device, coverage or reward figure is invented.',
    'Observe DePIN networks only from a governed source with provenance.',
    ['A governed DePIN data source recorded in the registry']),
  'ai-compute': P('ai-compute', 'OWNER_GATED', 'REUBEN', 'Gated seat review',
    'Owner-gated seat: no canonical Major Activity exists and none is invented to fill the seat.',
    'Honest gated review only until the owner opens the seat with a canonical activity.',
    ['Owner decision opening the seat', 'Canonical Major Activity recorded first']),
  modular: P('modular', 'OWNER_GATED', 'GAD', 'Gated seat review',
    'Owner-gated seat: no canonical Major Activity exists and none is invented to fill the seat.',
    'Honest gated review only until the owner opens the seat with a canonical activity.',
    ['Owner decision opening the seat', 'Canonical Major Activity recorded first']),
  identity: P('identity', 'OWNER_GATED', 'ASHER', 'Gated seat review',
    'Owner-gated seat: no canonical Major Activity exists and none is invented to fill the seat.',
    'Honest gated review only until the owner opens the seat with a canonical activity.',
    ['Owner decision opening the seat', 'Canonical Major Activity recorded first']),
  rwa: P('rwa', 'NOT_CONNECTED', 'NAPHTALI', 'RWA watch',
    'No real-world-asset source is wired; no asset, reserve or yield figure is invented.',
    'Observe RWA protocols only from a governed source with reserve evidence.',
    ['A governed RWA source', 'Reserve/attestation evidence per asset']),
  nftfi: P('nftfi', 'NOT_CONNECTED', 'MANASSEH', 'NFT-Fi watch',
    'No NFT lending/floor source is wired; no floor, loan or liquidation figure is invented.',
    'Observe NFT-Fi only from a governed source; illiquidity stated, never smoothed.',
    ['A governed NFT-Fi source recorded in the registry']),
  gamefi: P('gamefi', 'OWNER_GATED', 'SIMEON', 'Gated seat review',
    'Owner-gated seat: no canonical Major Activity exists and none is invented to fill the seat.',
    'Honest gated review only until the owner opens the seat with a canonical activity.',
    ['Owner decision opening the seat', 'Canonical Major Activity recorded first']),
  socialfi: P('socialfi', 'OWNER_GATED', 'LEVI', 'Gated seat review',
    'Owner-gated seat: no canonical Major Activity exists and none is invented to fill the seat.',
    'Honest gated review only until the owner opens the seat with a canonical activity.',
    ['Owner decision opening the seat', 'Canonical Major Activity recorded first']),
  prediction: P('prediction', 'NOT_CONNECTED', 'ISSACHAR', 'Prediction market watch',
    'No prediction-market source is wired; no market price or implied probability is invented.',
    'Observe prediction markets only from a governed source, labelled as market prices.',
    ['A governed prediction-market source recorded in the registry']),
  oracle: P('oracle', 'NOT_CONNECTED', 'ZEBULUN', 'Oracle watch',
    'No oracle feed-health source is wired; a price from the price chain is never relabelled as oracle state.',
    'Observe oracle networks only from a governed feed-health source.',
    ['A governed oracle feed-health source']),
  insurance: P('insurance', 'NOT_CONNECTED', 'JOSEPH', 'Insurance watch',
    'No insurance/underwriting source is wired; no cover, premium or claim figure is invented.',
    'Observe cover protocols only from a governed source with terms evidence.',
    ['A governed insurance source', 'Cover terms evidence per protocol']),
};

export const STRUCTURED_PANEL_IDS = Object.keys(WORKSPACE_STRUCTURED_PANELS);

export function structuredPanelFor(id: string): StructuredPanel | null {
  return WORKSPACE_STRUCTURED_PANELS[id] ?? null;
}

/** Workspaces with a live panel outside the mounts file:
 *  lending (LendingLivePanel) + the seven CW-6 panels. */
export const LIVE_ELSEWHERE_IDS = [
  'lending', 'cross-chain-routing', 'bridge', 'perpetuals',
  'futures', 'options', 'synthetics-cdp', 'margin-leverage',
];

export function workspacePanelCoverage(): {
  total: number; live: number; structured: number; uncovered: string[];
} {
  const live = new Set([...Object.keys(WORKSPACE_LIVE_MOUNTS), ...LIVE_ELSEWHERE_IDS]);
  const structured = new Set(STRUCTURED_PANEL_IDS);
  const uncovered = CRYPTO_WORKSPACES.map((w) => w.id)
    .filter((id) => !live.has(id) && !structured.has(id));
  return { total: CRYPTO_WORKSPACES.length, live: live.size, structured: structured.size, uncovered };
}

export function structuredPanelViolations(): string[] {
  const bad: string[] = [];
  const canonical = new Set(TRIBE_PRINCIPALS.map((t) => t.displayName));
  const live = new Set([...Object.keys(WORKSPACE_LIVE_MOUNTS), ...LIVE_ELSEWHERE_IDS]);
  for (const p of Object.values(WORKSPACE_STRUCTURED_PANELS)) {
    if (!CRYPTO_WORKSPACES.some((w) => w.id === p.workspaceId)) bad.push(`${p.workspaceId}:not-in-registry`);
    if (live.has(p.workspaceId)) bad.push(`${p.workspaceId}:also-live`);
    if (!canonical.has(p.tribe)) bad.push(`${p.workspaceId}:non-canonical-tribe:${p.tribe}`);
    if (!p.gap.trim() || !p.mission.trim() || p.evidenceNeeded.length === 0)
      bad.push(`${p.workspaceId}:incomplete`);
    const text = `${p.gap} ${p.mission} ${p.evidenceNeeded.join(' ')}`;
    if (/guaranteed|win ?rate|confidence score|risk score|risk grade/i.test(text))
      bad.push(`${p.workspaceId}:claim`);
    const w = CRYPTO_WORKSPACES.find((x) => x.id === p.workspaceId);
    if (w?.gated && p.state !== 'OWNER_GATED') bad.push(`${p.workspaceId}:gated-state`);
  }
  const cov = workspacePanelCoverage();
  if (cov.uncovered.length) bad.push(`uncovered:${cov.uncovered.join(',')}`);
  if (cov.live + cov.structured !== cov.total) bad.push(`coverage:${cov.live}+${cov.structured}!=${cov.total}`);
  return bad;
}
