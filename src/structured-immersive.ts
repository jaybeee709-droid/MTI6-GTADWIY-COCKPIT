/* Structured-7 immersive focus environments (2026-12-13).
 *
 * The 7 workspaces with no governed live source (51/58 live +
 * 7 structured, measured by workspacePanelCoverage) each get a
 * themed focus environment around their EXISTING recorded
 * depth: atmosphere, depth layers, a sub-layer dock, the named
 * gate that would unlock a live figure, and related screens
 * derived from recorded registry/coverage joins only.
 *
 * This module adds presentation + navigation truth only. It
 * mounts no provider, opens no gated seat, and claims no live
 * figure: identity/gamefi/socialfi stay OWNER_GATED (kept-A),
 * globe/opportunities/risk/encyclopedia stay RECORDED_ONLY.
 * Colour law: STAR violet #8B5CFF supervises every environment;
 * per-screen accents are theme/navigation colour only, never a
 * status — absence states never render green, red is reserved
 * for a confirmed active alert (none is claimed here), and no
 * accent below is green or red. No score, no return figure,
 * UNKNOWN is never zero, execution/signing never enabled. */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { WORKSPACE_COVERAGE } from './workspace-coverage-data';
import {
  STRUCTURED_PANEL_IDS, structuredPanelFor, type StructuredState,
} from './workspace-structured-panels';

export const STAR_VIOLET = '#8B5CFF';

export type UnlockGateKind = 'OWNER_DECISION' | 'PROVIDER_EVIDENCE' | 'EVIDENCE_PROMOTION';

export interface ImmersiveDepthLayer {
  id: string;
  title: string;
  /** Honest state of this layer — never LIVE here. */
  state: StructuredState | 'NO_DATA' | 'NOT_CONNECTED' | 'STRUCTURED';
  detail: string;
}

export interface StructuredImmersive {
  workspaceId: string;
  /** Named focus environment (presentation only). */
  environment: string;
  /** One-line atmosphere, describing the recorded subject. */
  atmosphere: string;
  /** Theme/navigation accent — not a status colour. */
  accent: string;
  depthLayers: ImmersiveDepthLayer[];
  unlock: {
    kind: UnlockGateKind;
    /** The named provider/owner/evidence gate. */
    gate: string;
    steps: string[];
  };
  /** What the assignment principal presents; STAR supervises. */
  presenterNote: string;
}

const S = (x: StructuredImmersive): StructuredImmersive => x;

export const STRUCTURED_IMMERSIVE: Record<string, StructuredImmersive> = {
  globe: S({
    workspaceId: 'globe',
    environment: 'Sphere Command Deck',
    atmosphere: 'The Crypto Globe as a sphere of categories and workspaces — geography stays dark until a sourced dataset lights it.',
    accent: '#00CFFF',
    depthLayers: [
      { id: 'registry-orbit', title: 'Registry orbit', state: 'STRUCTURED', detail: 'All 58 workspaces counted from the registry itself: live panels, structured panels, owner-gated seats.' },
      { id: 'category-rail', title: 'Category rail', state: 'STRUCTURED', detail: 'Categories and workspaces open as overlays on the sphere (owner ruling D6, sphere-only).' },
      { id: 'place-pins', title: 'Crypto place pins', state: 'NO_DATA', detail: 'Zero verified crypto locations are recorded, so no pin, place figure or heat is drawn.' },
    ],
    unlock: {
      kind: 'PROVIDER_EVIDENCE',
      gate: 'A sourced, verified crypto-location dataset, recorded in the registry with provenance per record',
      steps: ['Record the dataset + provider in the registry', 'Verify each location record with provenance', 'Only then may pins render — never from an unlabelled feed'],
    },
    presenterNote: 'JUDAH carries the globe command watch; STAR supervises and he keeps the sphere honest — no invented geography.',
  }),
  opportunities: S({
    workspaceId: 'opportunities',
    environment: 'Pipeline Observatory',
    atmosphere: 'A stage board over recorded signals and candidates — every lane ends at PREPARED, and empty lanes read NO_DATA.',
    accent: '#00B7FF',
    depthLayers: [
      { id: 'stage-board', title: 'Stage board', state: 'RECORDED_ONLY', detail: 'Recorded signals/candidates by pipeline stage, capped at PREPARED — never EXECUTED.' },
      { id: 'discovery-feed', title: 'Live discovery feed', state: 'NOT_CONNECTED', detail: 'No governed discovery source is connected; nothing is discovered on its own here.' },
      { id: 'candidate-evidence', title: 'Candidate evidence', state: 'STRUCTURED', detail: 'Identity anchors, source count, support status and freshness per recorded candidate.' },
    ],
    unlock: {
      kind: 'PROVIDER_EVIDENCE',
      gate: 'A governed discovery source recorded in the registry, plus identity anchors and fresh quote evidence per candidate',
      steps: ['Record the discovery provider + cost class in the registry', 'Anchor each candidate identity before any figure', 'Pipeline still ends at PREPARED — Daniel approves and signs'],
    },
    presenterNote: 'REUBEN carries the opportunity record watch; STAR supervises and he never presents a candidate as verified or executed.',
  }),
  risk: S({
    workspaceId: 'risk',
    environment: 'Dimension Vault',
    atmosphere: 'Nineteen recorded risk dimensions, profiled one by one — UNKNOWN until evidence and provenance are recorded.',
    accent: '#FFB020',
    depthLayers: [
      { id: 'evidence-matrix', title: '19-dimension evidence matrix', state: 'RECORDED_ONLY', detail: 'Per-subject PRESENT/ABSENT only where evidence + provenance were recorded on this device.' },
      { id: 'live-risk-feed', title: 'Live risk feed', state: 'NOT_CONNECTED', detail: 'No live risk provider is wired; no dimension fills itself from another feed.' },
      { id: 'single-figure', title: 'Single blended figure', state: 'STRUCTURED', detail: 'Deliberately absent: dimensions are profiled one by one, never collapsed into one blended figure.' },
    ],
    unlock: {
      kind: 'PROVIDER_EVIDENCE',
      gate: 'Per-dimension evidence sources recorded in the registry (one named source per dimension it claims to observe)',
      steps: ['Record each dimension source + provenance rule', 'Evidence lands per dimension, never as a blended figure', 'No single score is unlocked at any step'],
    },
    presenterNote: 'NAPHTALI carries the risk dimension watch; STAR supervises and he reads UNKNOWN as UNKNOWN, never as zero.',
  }),
  encyclopedia: S({
    workspaceId: 'encyclopedia',
    environment: 'Canonical Archive',
    atmosphere: 'The canonical-60 backbone as a drillable archive — every record UNVERIFIED until external evidence promotes it.',
    accent: '#8B5CFF',
    depthLayers: [
      { id: 'backbone-60', title: 'Canonical-60 backbone', state: 'RECORDED_ONLY', detail: 'Searchable recorded majors with family, workspace and truthState on every row.' },
      { id: 'drill-beneath', title: 'Drill beneath the 60', state: 'STRUCTURED', detail: 'Types, strategies, actions and sub-actions beneath each major — all UNVERIFIED imports.' },
      { id: 'verified-layer', title: 'Verified knowledge layer', state: 'NO_DATA', detail: 'No record carries external verification yet, so the VERIFIED filter is honestly empty.' },
    ],
    unlock: {
      kind: 'EVIDENCE_PROMOTION',
      gate: 'External verification evidence per record, recorded with provenance before any truthState promotion',
      steps: ['Attach verification evidence to a record', 'Promote that record only — never the whole backbone at once', 'Import status alone never counts as verification'],
    },
    presenterNote: 'SIMEON carries the knowledge watch; STAR supervises and he keeps imported records labelled UNVERIFIED.',
  }),
  identity: S({
    workspaceId: 'identity',
    environment: 'Sealed Identity Seat',
    atmosphere: 'A closed seat with its evidence checklist on the door — nothing mounted, nothing invented to fill it.',
    accent: '#C0C8D8',
    depthLayers: [
      { id: 'seat-checklist', title: 'Owner-gated checklist', state: 'OWNER_GATED', detail: 'What must exist before this seat may open; every item still unmet.' },
      { id: 'ens-candidate', title: 'ENS candidate', state: 'NOT_CONNECTED', detail: 'ENS is recorded only as a verified Snapshot governance space — recorded, NOT mounted as an identity source.' },
      { id: 'identity-feed', title: 'Identity data feed', state: 'NO_DATA', detail: 'No canonical Major Activity exists for this seat, so no identity figure can exist either.' },
    ],
    unlock: {
      kind: 'OWNER_DECISION',
      gate: "Daniel's explicit decision opening the seat, with a canonical Major Activity recorded first",
      steps: ['Owner opens the seat in his own words', 'Canonical Major Activity recorded before any panel', 'Only then may a governed source be proposed and recorded'],
    },
    presenterNote: 'ASHER carries the gated seat review; STAR supervises and he guards the seal — the seat stays closed.',
  }),
  gamefi: S({
    workspaceId: 'gamefi',
    environment: 'Sealed Arena Seat',
    atmosphere: 'An arena kept dark by owner ruling — no game economy is shown, ranked or gamified from invented activity.',
    accent: '#E879F9',
    depthLayers: [
      { id: 'seat-checklist', title: 'Owner-gated checklist', state: 'OWNER_GATED', detail: 'What must exist before this seat may open; every item still unmet.' },
      { id: 'game-sources', title: 'Game-economy sources', state: 'NOT_CONNECTED', detail: 'No governed source observing real game economies is recorded; no candidate is named as coverage.' },
      { id: 'play-layer', title: 'Play / rewards layer', state: 'NO_DATA', detail: 'Gamification comes from real recorded activity only — there is none recorded for this seat.' },
    ],
    unlock: {
      kind: 'OWNER_DECISION',
      gate: "Daniel's explicit decision opening the seat, with a canonical Major Activity recorded first",
      steps: ['Owner opens the seat in his own words', 'Canonical Major Activity recorded before any panel', 'Only then may a governed source be proposed and recorded'],
    },
    presenterNote: 'SIMEON carries the gated seat review; STAR supervises and he keeps the arena honest and dark.',
  }),
  socialfi: S({
    workspaceId: 'socialfi',
    environment: 'Sealed Commons Seat',
    atmosphere: 'A commons kept closed by owner ruling — no social economy, follower count or feed is invented to fill it.',
    accent: '#7DD3FC',
    depthLayers: [
      { id: 'seat-checklist', title: 'Owner-gated checklist', state: 'OWNER_GATED', detail: 'What must exist before this seat may open; every item still unmet.' },
      { id: 'social-sources', title: 'Social-economy sources', state: 'NOT_CONNECTED', detail: 'No governed source observing real social economies is recorded; no candidate is named as coverage.' },
      { id: 'social-feed', title: 'Social feed layer', state: 'NO_DATA', detail: 'No canonical Major Activity exists for this seat, so no social figure can exist either.' },
    ],
    unlock: {
      kind: 'OWNER_DECISION',
      gate: "Daniel's explicit decision opening the seat, with a canonical Major Activity recorded first",
      steps: ['Owner opens the seat in his own words', 'Canonical Major Activity recorded before any panel', 'Only then may a governed source be proposed and recorded'],
    },
    presenterNote: 'LEVI carries the gated seat review; STAR supervises and he keeps the commons sealed until Daniel opens it.',
  }),
};

export function structuredImmersiveFor(id: string): StructuredImmersive | null {
  return STRUCTURED_IMMERSIVE[id] ?? null;
}

export interface RelatedScreen {
  id: string;
  title: string;
  /** Recorded basis for the relationship — never a live link. */
  basis: string;
  structured: boolean;
}

/** Related screens from recorded joins only: shared backbone
 *  majors first (the §70 dependency reading), then same
 *  registry-group peers. Gated seats have no majors, so their
 *  relations are group peers and say so. */
export function relatedScreensFor(id: string, limit = 6): RelatedScreen[] {
  const w = CRYPTO_WORKSPACES.find((x) => x.id === id);
  const cov = WORKSPACE_COVERAGE[id];
  if (!w || !cov) return [];
  const majors = new Set([...cov.majors, ...cov.secondaryMajors, ...(cov.sharedMajorIds ?? [])]);
  const byMajor = Object.entries(WORKSPACE_COVERAGE)
    .filter(([otherId]) => otherId !== id)
    .map(([otherId, oc]) => ({
      otherId,
      shared: [...oc.majors, ...oc.secondaryMajors, ...(oc.sharedMajorIds ?? [])]
        .filter((m) => majors.has(m)),
    }))
    .filter((r) => r.shared.length > 0)
    .sort((a, b) => b.shared.length - a.shared.length || a.otherId.localeCompare(b.otherId))
    .map((r): RelatedScreen => ({
      id: r.otherId,
      title: CRYPTO_WORKSPACES.find((x) => x.id === r.otherId)?.title ?? r.otherId,
      basis: `Shares ${r.shared.length} recorded backbone major(s)`,
      structured: STRUCTURED_PANEL_IDS.includes(r.otherId),
    }));
  const seen = new Set(byMajor.map((r) => r.id));
  const peers = CRYPTO_WORKSPACES
    .filter((x) => x.id !== id && x.group === w.group && !seen.has(x.id))
    .map((x): RelatedScreen => ({
      id: x.id,
      title: x.title,
      basis: `Same recorded registry group (${w.group})`,
      structured: STRUCTURED_PANEL_IDS.includes(x.id),
    }));
  return [...byMajor, ...peers].slice(0, limit);
}

/** Sub-layer dock ids, in dock order. */
export const STRUCTURED_DOCK_LAYERS = [
  { id: 'depth', label: 'RECORDED DEPTH' },
  { id: 'mission', label: 'MISSION' },
  { id: 'unlock', label: 'EVIDENCE + UNLOCK' },
  { id: 'related', label: 'RELATED' },
] as const;
export type StructuredDockLayerId = (typeof STRUCTURED_DOCK_LAYERS)[number]['id'];

export type DockSize = 'S' | 'M' | 'L';
export const DOCK_SIZE_CLASS: Record<DockSize, string> = {
  S: 'max-h-[38dvh]', M: 'max-h-[58dvh]', L: 'max-h-none',
};

/** Pin rule (session dock): toggling a pinned layer unpins it;
 *  pinning never duplicates and never pins an unknown layer. */
export function toggleDockPin(pinned: readonly string[], layerId: string): string[] {
  if (!STRUCTURED_DOCK_LAYERS.some((l) => l.id === layerId)) return [...pinned];
  return pinned.includes(layerId)
    ? pinned.filter((p) => p !== layerId)
    : [...pinned, layerId];
}

export function structuredImmersiveViolations(): string[] {
  const bad: string[] = [];
  const ids = Object.keys(STRUCTURED_IMMERSIVE);
  if (ids.length !== 7) bad.push(`immersive-count:${ids.length}`);
  for (const id of STRUCTURED_PANEL_IDS)
    if (!STRUCTURED_IMMERSIVE[id]) bad.push(`${id}:missing-immersive`);
  for (const env of Object.values(STRUCTURED_IMMERSIVE)) {
    const panel = structuredPanelFor(env.workspaceId);
    if (!panel) { bad.push(`${env.workspaceId}:not-structured`); continue; }
    if (env.depthLayers.length < 3) bad.push(`${env.workspaceId}:thin-depth`);
    for (const layer of env.depthLayers)
      if ((layer.state as string) === 'LIVE') bad.push(`${env.workspaceId}:live-layer-claim`);
    if (/^#32d74b$/i.test(env.accent) || /^#(ff3b30|e5484d|ff0000)$/i.test(env.accent))
      bad.push(`${env.workspaceId}:status-colour-accent`);
    if (!env.unlock.gate.trim() || env.unlock.steps.length < 2)
      bad.push(`${env.workspaceId}:unlock-incomplete`);
    if (panel.state === 'OWNER_GATED' && env.unlock.kind !== 'OWNER_DECISION')
      bad.push(`${env.workspaceId}:gated-unlock-not-owner`);
    if (!env.presenterNote.includes(panel.tribe) || !env.presenterNote.includes('STAR'))
      bad.push(`${env.workspaceId}:presenter-note`);
    const text = JSON.stringify(env);
    if (/guaranteed|win ?rate|confidence score|risk score|risk grade|expected return|\bapy\b|profit/i.test(text))
      bad.push(`${env.workspaceId}:claim-text`);
    if (relatedScreensFor(env.workspaceId).length === 0)
      bad.push(`${env.workspaceId}:no-related`);
  }
  return bad;
}
