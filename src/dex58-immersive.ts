/* DEX58 shared immersive shell contract (2026-12-13, Track A+C).
 *
 * ONE shared stage every one of the 58 Crypto Globe screens opens
 * inside: selected screen large in the middle, sub-layers pinnable
 * and resizable in-session, STAR (he/him, violet) supervising, the
 * canonical Tribe presenter stage already mounted 58/58 above it.
 * This module is presentation + honesty truth only: it mounts no
 * provider, flips no status and claims no figure. Counts are
 * DERIVED from workspacePanelCoverage() + MODE_SUITABLE_IDS and
 * quoted distinctly — live-leg + structured + gated/no-feed +
 * no-live-leg partition the registry, modes derived,
 * bots 58/58 — never collapsed into "58 live". UNKNOWN is never
 * zero, absence never green, red only for a confirmed active
 * alert (none claimed here), no score, execution/signing DISABLED
 * — bots prepare, Daniel signs.
 *
 * Track C polish: WEAKEST_LIVE_NOTES names, for the thinnest live
 * screens (2026-12-13 depth audit), exactly what the live leg does
 * and does not observe and the next evidence that would deepen it.
 * A context-only leg is labelled context — never presented as
 * observing the subject. */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import {
  dex58SeatClass, workspacePanelCoverage,
} from './workspace-structured-panels';
import { MODE_SUITABLE_IDS } from './workspace-modes';
import { presenterFor } from './bot-presenter-layer';

/** Render-derived partition, single home in
 *  workspace-structured-panels; re-exported for shell consumers. */
export { dex58Partition } from './workspace-structured-panels';
export type { Dex58Partition } from './workspace-structured-panels';

export const DEX58_STAR_VIOLET = '#8B5CFF';

export interface Dex58Counts {
  total: number; live: number; structured: number;
  gatedOrNoFeed: number; noLiveLeg: number;
  modes: number; bots: number;
}

/** Measured counts, kept distinct. bots = registry screens with
 *  an embodied presenter assigned by presenterFor() (58/58
 *  PRESENTATION presence — never 58 live/working bots; workers
 *  active stays heartbeat-derived elsewhere); modes =
 *  mode-suitable screens. Lane 10: bots is derived per screen,
 *  not copied from cov.total. */
export function dex58Counts(): Dex58Counts {
  const cov = workspacePanelCoverage();
  const bots = CRYPTO_WORKSPACES.filter(
    (w) => presenterFor(w.id).presentationOnly && presenterFor(w.id).name,
  ).length;
  return {
    total: cov.total, live: cov.live, structured: cov.structured,
    gatedOrNoFeed: cov.gatedOrNoFeed, noLiveLeg: cov.noLiveLeg,
    modes: MODE_SUITABLE_IDS.length, bots,
  };
}

export function dex58CountsLine(): string {
  const c = dex58Counts();
  return `${c.live}/${c.total} LIVE-LEG + ${c.structured} STRUCTURED + ${c.gatedOrNoFeed} GATED/NO-FEED + ${c.noLiveLeg} NO LIVE LEG · MODES ${c.modes} · BOTS ${c.bots}/${c.total}`;
}

export type Dex58ScreenState =
  | 'LIVE_PANEL' | 'STRUCTURED' | 'GATED_OR_NO_FEED' | 'NO_LIVE_LEG' | 'UNKNOWN';

/** Render-derived seat class (dex58Partition) mapped to screen
 *  state: gated/no-feed seats never read LIVE_PANEL. */
export function dex58ScreenState(id: string): Dex58ScreenState {
  switch (dex58SeatClass(id)) {
    case 'LIVE_LEG': return 'LIVE_PANEL';
    case 'STRUCTURED': return 'STRUCTURED';
    case 'GATED': case 'NO_FEED': return 'GATED_OR_NO_FEED';
    case 'NO_LIVE_LEG': return 'NO_LIVE_LEG';
    default: return 'UNKNOWN';
  }
}

/** Theme/navigation accent per recorded registry group — never a
 *  status colour, never green, never red. */
export const DEX58_GROUP_ACCENT: Record<string, string> = {
  core: '#00CFFF',
  trading: '#00B7FF',
  routing: '#7DD3FC',
  yield: '#FFB020',
  derivatives: '#E879F9',
  infrastructure: '#C0C8D8',
  specialized: '#8B5CFF',
};

export function dex58AccentFor(id: string): string {
  const w = CRYPTO_WORKSPACES.find((x) => x.id === id);
  return (w && DEX58_GROUP_ACCENT[w.group]) || DEX58_STAR_VIOLET;
}

/** Shell sub-layers, in dock order. STAGE is the screen itself;
 *  the rest are honest framing layers around it. */
export const DEX58_SHELL_LAYERS = [
  { id: 'stage', label: 'STAGE' },
  { id: 'truth', label: 'TRUTH + COUNTS' },
  { id: 'depth', label: 'DEPTH NOTE' },
] as const;
export type Dex58ShellLayerId = (typeof DEX58_SHELL_LAYERS)[number]['id'];

export type Dex58DockSize = 'S' | 'M' | 'L';
export const DEX58_DOCK_SIZE_CLASS: Record<Dex58DockSize, string> = {
  S: 'max-h-[46dvh]', M: 'max-h-[72dvh]', L: 'max-h-none',
};

/** Session pin rule: toggle, never duplicate, unknown refused. */
export function toggleDex58Pin(pinned: readonly string[], layerId: string): string[] {
  if (!DEX58_SHELL_LAYERS.some((l) => l.id === layerId)) return [...pinned];
  return pinned.includes(layerId)
    ? pinned.filter((p) => p !== layerId)
    : [...pinned, layerId];
}

export interface WeakestLiveNote {
  workspaceId: string;
  /** What the live leg actually observes today. */
  observes: string;
  /** What it does NOT observe — said out loud on the screen. */
  notObserved: string;
  /** Next evidence/source that would deepen it (probe first). */
  nextEvidence: string;
}

/** Track C: thinnest live screens, from the 2026-12-13 depth
 *  audit, plus identity/gamefi/socialfi opened 2026-12-14 on
 *  thin category-context legs. Every note keeps the screen
 *  LIVE_PANEL (its governed leg is real) while refusing to let
 *  a thin or context-only leg read as full subject coverage. */
export const WEAKEST_LIVE_NOTES: Record<string, WeakestLiveNote> = {
  opportunities: {
    workspaceId: 'opportunities',
    observes: 'Discovery context from the governed DefiLlama yields + DEX-volume legs, registry-recorded for this workspace 2026-12-14 — the same legs the Money Radar scanner reads.',
    notObserved: 'No candidate is identity-anchored from these feeds; a context row is not an opportunity record and the pipeline still caps at PREPARED.',
    nextEvidence: 'Per-candidate identity anchors + fresh quote evidence recorded on the board before any candidate figure shows.',
  },
  risk: {
    workspaceId: 'risk',
    observes: 'Contract-dimension flags from the governed GoPlus leg for a watched contract, each flag filling only its own dimension.',
    notObserved: 'The remaining dimensions of 19 and every other subject rest on recorded evidence or read UNKNOWN; no single score exists.',
    nextEvidence: 'Per-dimension named sources recorded one by one in the registry, each with subject anchor and provenance.',
  },
  futures: {
    workspaceId: 'futures',
    observes: 'Perpetual-market context from the governed dYdX strip mounted on this screen.',
    notObserved: 'No dated-futures curve: both CW-6 futures legs are NOT_CONNECTED, so no expiry, basis or dated price is shown.',
    nextEvidence: 'A governed dated-futures source recorded in the registry after a keyless probe — never a perpetual relabelled as dated.',
  },
  options: {
    workspaceId: 'options',
    observes: 'Deribit DVOL + nearest-expiry option book summary (keyless, governed, probed 2026-12-15) — strike/expiry/mark-IV/OI per row with provenance.',
    notObserved: 'No Greeks (book summary carries none), no position/margin state — the CW-6 options-positions leg stays NOT_CONNECTED.',
    nextEvidence: 'A governed per-instrument ticker/greeks source recorded after a keyless probe; owner positions stay owner records.',
  },
  'synthetics-cdp': {
    workspaceId: 'synthetics-cdp',
    observes: 'Stablecoin peg context from the governed peg leg.',
    notObserved: 'No CDP position, collateral ratio or liquidation price for any vault — the peg leg does not observe CDPs.',
    nextEvidence: 'A governed CDP/vault source recorded in the registry; owner positions stay owner records until Daniel records them.',
  },
  restaking: {
    workspaceId: 'restaking',
    observes: 'Lido liquid-staking yield context from the governed yields leg.',
    notObserved: 'EigenLayer and Babylon restaking are NOT_CONNECTED — no AVS, operator or restaked figure is shown.',
    nextEvidence: 'A governed restaking source per protocol, recorded separately — one protocol never stands in for another.',
  },
  liquidations: {
    workspaceId: 'liquidations',
    observes: 'Stablecoin peg context, which can precede liquidation stress but is not a liquidation feed.',
    notObserved: 'No liquidation event, auction or at-risk position is observed; no cascade figure exists here.',
    nextEvidence: 'A governed liquidation-event source recorded in the registry, labelled by protocol and chain per event.',
  },
  btcfi: {
    workspaceId: 'btcfi',
    observes: 'Bitcoin tip height from the governed Bitcoin leg — chain liveness only.',
    notObserved: 'No BTCFi protocol, yield, bridge or wrapped-BTC figure is observed by a tip height.',
    nextEvidence: 'A governed BTCFi source recorded in the registry; mempool/Esplora stays read-only observation, never broadcast.',
  },
  oracle: {
    workspaceId: 'oracle',
    observes: 'One governed Chainlink feed row — a single named feed, read as itself.',
    notObserved: 'No oracle network health, deviation, heartbeat or second feed is claimed from one row.',
    nextEvidence: 'More named feeds recorded one by one in the registry, each with pair, chain and heartbeat provenance.',
  },
  'flash-loans': {
    workspaceId: 'flash-loans',
    observes: 'Balancer Vault WETH balance — pool liquidity context for flash-loan capacity.',
    notObserved: 'No flash-loan execution, fee quote or arbitrage figure; a vault balance is not a loan.',
    nextEvidence: 'A governed quote-only source recorded in the registry; execution stays DISABLED — bots prepare, Daniel signs.',
  },
  validators: {
    workspaceId: 'validators',
    observes: 'Finality rows from the governed leg — chain finality state only.',
    notObserved: 'No validator set, stake, commission, uptime or slashing figure is observed yet.',
    nextEvidence: 'A governed validator source per chain, recorded with epoch/slot provenance before any figure shows.',
  },
  'ai-compute': {
    workspaceId: 'ai-compute',
    observes: 'OpenRouter inference list pricing rendered in the gated shell (keyless, governed, probed 2026-12-15) — model count and per-1M-token prices as reported.',
    notObserved: 'No GPU lease price: Akash/Vast GPU data is CORS-absent and browser-blocked; inference price is not compute-market coverage.',
    nextEvidence: 'Owner flip ruling on the rendered leg, or a proxy ruling for Akash/Vast-class GPU data.',
  },
  modular: {
    workspaceId: 'modular',
    observes: 'Celestia DA head/blob rows via Celenium rendered in the gated shell (keyless, governed, probed 2026-12-15) — DA layer only.',
    notObserved: 'No sequencing or settlement-layer figure; indexer rows are not a DA proof.',
    nextEvidence: 'Owner flip ruling on the rendered DA leg; sequencing/settlement sources per layer, never blended.',
  },
  'structured-credit': {
    workspaceId: 'structured-credit',
    observes: 'Lending-yield context from the governed yields leg.',
    notObserved: 'No tranche, pool credit quality, default or recovery figure — lending yields do not observe structured credit.',
    nextEvidence: 'A governed structured-credit source recorded in the registry with tranche-level provenance, no blended score.',
  },
  identity: {
    workspaceId: 'identity',
    observes: 'DefiLlama Identity & Reputation category context plus Snapshot ENS-anchored space-registry rows, keyless and probed 2026-12-14 — protocol and space existence only; null TVL reads UNKNOWN, never zero.',
    notObserved: 'No personhood or credential verification is observed: personhood/credential leg is NOT_CONNECTED, and a category row or Snapshot space is never proof of a unique person.',
    nextEvidence: 'A governed personhood/credential source recorded in the registry after a keyless probe, with per-credential provenance — never inferred from category or space records.',
  },
  gamefi: {
    workspaceId: 'gamefi',
    observes: 'DefiLlama Gaming category context, keyless and probed 2026-12-14 (97 protocols) — game-economy protocol context with protocol-reported TVL only.',
    notObserved: 'No player activity is observed: player-activity/rewards leg is NOT_CONNECTED, and protocol TVL is not players, sessions or rewards truth.',
    nextEvidence: 'A governed player-activity source recorded in the registry after a keyless probe, labelled per game and chain before any activity figure shows.',
  },
  socialfi: {
    workspaceId: 'socialfi',
    observes: 'DefiLlama SoFi category context, keyless and probed 2026-12-14 (86 protocols) — social-economy protocol context with protocol-reported TVL only.',
    notObserved: 'No social feed is observed: social-feed/follower leg is NOT_CONNECTED, and protocol TVL is not follower counts, posts or audience.',
    nextEvidence: 'A governed social-graph/feed source recorded in the registry after a keyless probe, with per-account provenance — never derived from protocol TVL.',
  },
};

export function weakestLiveNoteFor(id: string): WeakestLiveNote | null {
  return WEAKEST_LIVE_NOTES[id] ?? null;
}

export function dex58ImmersiveViolations(): string[] {
  const bad: string[] = [];
  const c = dex58Counts();
  if (c.total !== 58) bad.push(`total:${c.total}`);
  if (c.live !== 53 || c.structured !== 2 || c.gatedOrNoFeed !== 3 || c.noLiveLeg !== 0)
    bad.push(`partition:${c.live}+${c.structured}+${c.gatedOrNoFeed}+${c.noLiveLeg}`);
  if (c.live + c.structured + c.gatedOrNoFeed + c.noLiveLeg !== c.total)
    bad.push(`partition-sum:${c.live}+${c.structured}+${c.gatedOrNoFeed}+${c.noLiveLeg}!=${c.total}`);
  if (c.modes !== 31) bad.push(`modes:${c.modes}`);
  if (c.bots !== 58) bad.push(`bots:${c.bots}`);
  for (const [group, accent] of Object.entries(DEX58_GROUP_ACCENT))
    if (/^#(32d74b|ff3b30|e5484d|ff0000)$/i.test(accent)) bad.push(`${group}:status-colour-accent`);
  for (const note of Object.values(WEAKEST_LIVE_NOTES)) {
    const st = dex58ScreenState(note.workspaceId);
    if (st !== 'LIVE_PANEL' && st !== 'GATED_OR_NO_FEED')
      bad.push(`${note.workspaceId}:note-on-non-live`);
    if (!note.observes.trim() || !note.notObserved.trim() || !note.nextEvidence.trim())
      bad.push(`${note.workspaceId}:note-incomplete`);
    const text = JSON.stringify(note);
    if (/guaranteed|win ?rate|confidence score|risk score|expected return|\bapy\b/i.test(text))
      bad.push(`${note.workspaceId}:claim-text`);
  }
  if (DEX58_SHELL_LAYERS.length !== 3) bad.push('shell-layers');
  return bad;
}
