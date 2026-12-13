/* Structured honest panels for the remaining Crypto workspaces
 * (2026-12-12, package 2 rest; header corrected 2026-12-13 —
 * counts are MEASURED by workspacePanelCoverage() below and
 * pinned by scripts/platform-evidence-test.mjs).
 *
 * After the live-panel mounts (src/workspace-live-panels.ts:
 * 43 mounted there + lending + 7 CW-6 = 51/58 with a governed
 * live panel), these 7 workspaces have NO existing governed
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
  risk: P('risk', 'RECORDED_ONLY', 'NAPHTALI', 'Risk dimension watch',
    'Risk is recorded vocabulary only (19 dimensions, profiled by dimension); no live risk feed is wired and no single score is ever computed.',
    'Profile every candidate by recorded risk dimensions with evidence per dimension.',
    ['Per-dimension evidence sources recorded in the registry']),
  encyclopedia: P('encyclopedia', 'RECORDED_ONLY', 'SIMEON', 'Knowledge watch',
    'Recorded knowledge only: canonical-60 backbone records are UNVERIFIED imports, not external verification.',
    'Keep the encyclopedia the recorded truth layer every workspace drills into.',
    ['External verification evidence per record before any truthState promotion']),
  identity: P('identity', 'OWNER_GATED', 'ASHER', 'Gated seat review',
    'Owner-gated seat: no canonical Major Activity exists and none is invented to fill the seat.',
    'Honest gated review only until the owner opens the seat with a canonical activity.',
    ['Owner decision opening the seat', 'Canonical Major Activity recorded first']),
  gamefi: P('gamefi', 'OWNER_GATED', 'SIMEON', 'Gated seat review',
    'Owner-gated seat: no canonical Major Activity exists and none is invented to fill the seat.',
    'Honest gated review only until the owner opens the seat with a canonical activity.',
    ['Owner decision opening the seat', 'Canonical Major Activity recorded first']),
  socialfi: P('socialfi', 'OWNER_GATED', 'LEVI', 'Gated seat review',
    'Owner-gated seat: no canonical Major Activity exists and none is invented to fill the seat.',
    'Honest gated review only until the owner opens the seat with a canonical activity.',
    ['Owner decision opening the seat', 'Canonical Major Activity recorded first']),
};

export const STRUCTURED_PANEL_IDS = Object.keys(WORKSPACE_STRUCTURED_PANELS);

/** Measured coverage line quoted in the header above; the test
 *  derives it from workspacePanelCoverage() and fails on drift. */
export const STRUCTURED_COVERAGE_HEADER =
  '43 mounted there + lending + 7 CW-6 = 51/58; these 7 workspaces';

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
  /** Ids counted in BOTH live and structured (must stay empty). */
  overlap: string[];
  /** Mount/elsewhere/structured ids not in the 58 registry. */
  stray: string[];
} {
  // Globe coverage fix (2026-12-12): counts are measured against
  // the registry itself. The old live.size / structured.size
  // arithmetic could inflate coverage with a stray id, a
  // duplicate elsewhere entry, or a live/structured overlap —
  // the Globe panel quoted those numbers as registry truth.
  const registry = new Set(CRYPTO_WORKSPACES.map((w) => w.id));
  const liveAll = new Set([...Object.keys(WORKSPACE_LIVE_MOUNTS), ...LIVE_ELSEWHERE_IDS]);
  const structuredAll = new Set(STRUCTURED_PANEL_IDS);
  const live = new Set([...liveAll].filter((id) => registry.has(id)));
  const structured = new Set([...structuredAll].filter((id) => registry.has(id)));
  const overlap = [...live].filter((id) => structured.has(id));
  const stray = [...liveAll, ...structuredAll].filter((id) => !registry.has(id));
  const uncovered = [...registry].filter((id) => !live.has(id) && !structured.has(id));
  return {
    total: registry.size, live: live.size, structured: structured.size,
    uncovered, overlap, stray,
  };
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
  if (cov.overlap.length) bad.push(`overlap:${cov.overlap.join(',')}`);
  if (cov.stray.length) bad.push(`stray:${cov.stray.join(',')}`);
  if (cov.live + cov.structured - cov.overlap.length !== cov.total)
    bad.push(`coverage:${cov.live}+${cov.structured}-${cov.overlap.length}!=${cov.total}`);
  return bad;
}
