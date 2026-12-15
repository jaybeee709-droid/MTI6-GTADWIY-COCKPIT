/* Structured honest panels for the remaining Crypto workspaces
 * (2026-12-12, package 2 rest; header corrected 2026-12-13 —
 * counts are MEASURED by workspacePanelCoverage() below and
 * pinned by scripts/platform-evidence-test.mjs).
 *
 * After the live-panel mounts (src/workspace-live-panels.ts:
 * 48 mounted there incl. 3 recorded-but-unmounted gated/no-feed
 * + lending + 7 CW-6 elsewhere = 53/58 live-leg + 2 structured
 * + 3 gated/no-feed + 0 no-live-leg; opportunities + risk +
 * identity/gamefi/socialfi
 * mounted 2026-12-14), these 2 workspaces have NO existing governed
 * source that genuinely observes their subject. Each gets a structured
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
import { CW6_DEPTH } from './cw6-routing-derivatives';
import { DEXDEPTH_CW6 } from '../packages/knowledge-data/src/live-data-dexdepth';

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
  encyclopedia: P('encyclopedia', 'RECORDED_ONLY', 'SIMEON', 'Knowledge watch',
    'Recorded knowledge only: canonical-60 backbone records are UNVERIFIED imports, not external verification.',
    'Keep the encyclopedia the recorded truth layer every workspace drills into.',
    ['External verification evidence per record before any truthState promotion']),
};

export const STRUCTURED_PANEL_IDS = Object.keys(WORKSPACE_STRUCTURED_PANELS);

/** Measured coverage line quoted in the header above; the test
 *  derives it from workspacePanelCoverage() and fails on drift. */
export const STRUCTURED_COVERAGE_HEADER =
  '53 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg = 58; these 2 workspaces';

export function structuredPanelFor(id: string): StructuredPanel | null {
  return WORKSPACE_STRUCTURED_PANELS[id] ?? null;
}

/** Workspaces with a live panel outside the mounts file:
 *  lending (LendingLivePanel) + the seven CW-6 panels. */
export const LIVE_ELSEWHERE_IDS = [
  'lending', 'cross-chain-routing', 'bridge', 'perpetuals',
  'futures', 'options', 'synthetics-cdp', 'margin-leverage',
];

export type Dex58SeatClass =
  | 'LIVE_LEG' | 'STRUCTURED' | 'GATED' | 'NO_FEED' | 'NO_LIVE_LEG' | 'UNKNOWN';

/** Render-derived seat classification (Lane 23, 2026-12-15).
 *  A seat is LIVE_LEG only when a governed live panel is actually
 *  reachable in render: mount records on gated/no-feed seats are
 *  recorded-but-unmounted seams and never counted live; a CW-6
 *  seat whose legs are all NOT_CONNECTED and which mounts no DEX
 *  depth strip is NO_LIVE_LEG (none today — options flipped
 *  LIVE_LEG 2026-12-15 when the governed Deribit leg wired in
 *  Cw6DepthPanel; see docs/GRANTS-DEX58-SHELLS-2026-12-15.md). */
export function dex58SeatClass(id: string): Dex58SeatClass {
  const w = CRYPTO_WORKSPACES.find((x) => x.id === id);
  if (!w) return 'UNKNOWN';
  if (STRUCTURED_PANEL_IDS.includes(id)) return 'STRUCTURED';
  if (w.gated) return 'GATED';
  if (/NO CANONICAL FEED/.test(w.status)) return 'NO_FEED';
  const cw6 = CW6_DEPTH[id];
  if (cw6 && !DEXDEPTH_CW6[id] &&
      cw6.legs.every((l) => l.state === 'NOT_CONNECTED' || l.state === 'NOT_IMPLEMENTED'))
    return 'NO_LIVE_LEG';
  const mounted = id in WORKSPACE_LIVE_MOUNTS || LIVE_ELSEWHERE_IDS.includes(id);
  return mounted ? 'LIVE_LEG' : 'NO_LIVE_LEG';
}

export interface Dex58Partition {
  total: number; liveLeg: number; structured: number;
  gated: number; noFeed: number; noLiveLeg: number;
  /** gated + noFeed, quoted together in the counts line. */
  gatedOrNoFeed: number;
  seats: Record<Dex58SeatClass, string[]>;
}

export function dex58Partition(): Dex58Partition {
  const seats: Record<Dex58SeatClass, string[]> = {
    LIVE_LEG: [], STRUCTURED: [], GATED: [], NO_FEED: [], NO_LIVE_LEG: [], UNKNOWN: [],
  };
  for (const w of CRYPTO_WORKSPACES) seats[dex58SeatClass(w.id)].push(w.id);
  return {
    total: CRYPTO_WORKSPACES.length,
    liveLeg: seats.LIVE_LEG.length,
    structured: seats.STRUCTURED.length,
    gated: seats.GATED.length,
    noFeed: seats.NO_FEED.length,
    noLiveLeg: seats.NO_LIVE_LEG.length,
    gatedOrNoFeed: seats.GATED.length + seats.NO_FEED.length,
    seats,
  };
}

export function workspacePanelCoverage(): {
  total: number; live: number; structured: number; uncovered: string[];
  overlap: string[]; stray: string[];
  gatedOrNoFeed: number; noLiveLeg: number;
} {
  const registry = new Set(CRYPTO_WORKSPACES.map((w) => w.id));
  const part = dex58Partition();
  const liveAll = new Set([...Object.keys(WORKSPACE_LIVE_MOUNTS), ...LIVE_ELSEWHERE_IDS]);
  const structuredAll = new Set(STRUCTURED_PANEL_IDS);
  const overlap = part.seats.LIVE_LEG.filter((id) => structuredAll.has(id));
  const stray = [...liveAll, ...structuredAll].filter((id) => !registry.has(id));
  const uncovered = part.seats.UNKNOWN.slice();
  return {
    total: part.total, live: part.liveLeg, structured: part.structured,
    uncovered, overlap, stray,
    gatedOrNoFeed: part.gatedOrNoFeed, noLiveLeg: part.noLiveLeg,
  };
}

export function structuredPanelViolations(): string[] {
  const bad: string[] = [];
  const canonical = new Set(TRIBE_PRINCIPALS.map((t) => t.displayName));
  const live = new Set([...Object.keys(WORKSPACE_LIVE_MOUNTS), ...LIVE_ELSEWHERE_IDS]);
  for (const p of Object.values(WORKSPACE_STRUCTURED_PANELS)) {
    if (!CRYPTO_WORKSPACES.some((w) => w.id === p.workspaceId)) bad.push(`${p.workspaceId}:not-in-registry`);
    if (dex58SeatClass(p.workspaceId) === 'LIVE_LEG') bad.push(`${p.workspaceId}:also-live`);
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
  if (cov.overlap.length) bad.push(`overlap:${cov.overlap.join(',')}`);
  if (cov.stray.length) bad.push(`stray:${cov.stray.join(',')}`);
  if (cov.live + cov.structured + cov.gatedOrNoFeed + cov.noLiveLeg !== cov.total)
    bad.push(`coverage:${cov.live}+${cov.structured}+${cov.gatedOrNoFeed}+${cov.noLiveLeg}!=${cov.total}`);
  return bad;
}
