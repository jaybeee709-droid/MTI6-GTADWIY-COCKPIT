/**
 * Planetary Control Center — single-home registry (Lane AB, Dec 14 2026).
 * World Engine as Planetary Control Center: top blue bubble slider,
 * right-side toggle wall, view modes, Alert Center.
 * Honesty: every layer state derives from a real seam named here;
 * NOT_CONNECTED layers toggle visibility only and render nothing fake.
 * Red/flashing ONLY verified active alerts. Counts derived, never invented.
 */
import { GLOBE_VIEW_MODES } from './globe-view-modes';
import { PCC_LAYERS, type GlobeLayerState } from './globe-layers';
import { GLOBEX_MODES } from './world-globe-x';
import { exploreSelector } from './globe-explore-selector';

export { PCC_LAYERS } from './globe-layers';
export type { PccLayer, EarthLayerId } from './globe-layers';

/** Alias of the single-home layer state (globe-layers.ts). */
export type PccState = GlobeLayerState;
/** Literal union of real cockpit WorldIds (knowledge-data cannot
 *  import app-types; keep in sync — all 8 are valid WorldIds,
 *  'gtadwiy' included since Lane Z). */
export type PccWorldId = 'globe' | 'earnings' | 'crypto' | 'bots' | 'knowledge' | 'gtadwiy' | 'security' | 'settings';
export interface PccWorld { id: string; label: string; worldId: PccWorldId; note: string }
export const PCC_WORLDS: PccWorld[] = [
  { id: 'world', label: 'World', worldId: 'globe', note: 'World Engine — reality layer' },
  { id: 'earnings', label: 'Earnings', worldId: 'earnings', note: 'Planet Opportunities' },
  { id: 'crypto', label: 'Crypto', worldId: 'crypto', note: 'Planet Crypto' },
  { id: 'bots', label: 'Bots', worldId: 'bots', note: 'Bot Operations' },
  { id: 'knowledge', label: 'Knowledge', worldId: 'knowledge', note: 'Knowledge layer' },
  { id: 'gtadwiy', label: "Yahawah's World", worldId: 'gtadwiy', note: 'Free-roam exploration layer over the World Engine' },
  { id: 'security', label: 'Security', worldId: 'security', note: 'Security World — 7 Angels' },
  { id: 'settings', label: 'Settings', worldId: 'settings', note: 'Settings World' },
];
/* PCC_LAYERS (17 toggle groups) live in globe-layers.ts — the
 * single home shared with the 4 derived Earth layers. */
export interface PccViewMode { id: string; label: string; state: PccState; note: string; globeModeId: string }
/** ONE vocabulary: PCC view modes are an alias subset of the globe
 *  28-mode registry (globe-view-modes.ts) — label/state derive from
 *  there (FUTURE reads NOT_CONNECTED here), never a second truth. */
const PCC_VIEW_ALIASES: { id: string; label: string; globeModeId: string; note: string }[] = [
  { id: 'command', label: 'Command Earth', globeModeId: 'electric-blue-command', note: 'Black + electric blue flagship' },
  { id: 'satellite', label: 'Satellite', globeModeId: 'satellite', note: 'Imagery where tile source serves it' },
  { id: 'terrain', label: 'Terrain Earth', globeModeId: 'terrain', note: 'Elevation focus, data-limited' },
  { id: 'night', label: 'Night Earth', globeModeId: 'night-earth', note: 'City-light styling; no live lights dataset' },
  { id: 'nature', label: 'Nature Earth', globeModeId: 'natural-earth', note: 'Natural-earth styling; vegetation dataset NOT_CONNECTED' },
  { id: 'water', label: 'Water Earth', globeModeId: 'water-systems', note: 'Hydrological emphasis on base map' },
  { id: 'earnings', label: 'Earnings Earth', globeModeId: 'opportunity', note: 'Recorded opportunities only, UNVERIFIED' },
  { id: 'operations', label: 'Operations Earth', globeModeId: 'star-intelligence', note: 'Recorded bot presence; workers NOT_CONNECTED' },
  { id: 'knowledge', label: 'Knowledge Earth', globeModeId: 'knowledge', note: 'Encyclopedia nodes UNVERIFIED' },
  { id: 'hologram', label: 'Hologram Earth', globeModeId: 'holographic', note: 'Wireframe/hologram styling' },
  { id: 'cosmic', label: 'Cosmic Earth', globeModeId: 'cosmic-earth', note: 'Future mode — selecting fakes nothing' },
  { id: 'neural', label: 'Neural Earth', globeModeId: 'neural-network-earth', note: 'Future mode — selecting fakes nothing' },
];
export const PCC_VIEW_MODES: PccViewMode[] = PCC_VIEW_ALIASES.map((a) => {
  const globe = GLOBE_VIEW_MODES.find((m) => m.id === a.globeModeId);
  return {
    ...a,
    state: !globe || globe.state === 'FUTURE' ? 'NOT_CONNECTED' : globe.state,
  };
});
export type PccAlertCategory = 'weather' | 'market' | 'security' | 'opportunity' | 'research';
export interface PccAlert { id: string; category: PccAlertCategory; title: string; state: string; verifiedActive: boolean }
export function pccAlertCounts(alerts: readonly PccAlert[]) {
  const by: Record<PccAlertCategory, number> = { weather: 0, market: 0, security: 0, opportunity: 0, research: 0 };
  let verifiedActive = 0;
  for (const a of alerts) { by[a.category] += 1; if (a.verifiedActive) verifiedActive += 1; }
  return { total: alerts.length, verifiedActive, by };
}

/** Alert Center rows (Lane 14b): only the security category has a
 *  recorded source (Angel register). Categories with no connected
 *  source read NOT_CONNECTED with count null — never a fake zero
 *  that looks measured. A category becomes RECORDED only when
 *  recorded alerts of that category actually arrive. */
export interface PccAlertCenterRow {
  category: PccAlertCategory;
  state: 'RECORDED' | 'NOT_CONNECTED';
  count: number | null;
  note: string;
}
const PCC_ALERT_SOURCES: Record<PccAlertCategory, string> = {
  weather: 'No weather-alert feed connected to the Alert Center (storm layer is query-on-tap).',
  market: 'No market-alert source connected.',
  security: 'Angel Security register — owner-recorded alerts only, no detectors.',
  opportunity: 'No opportunity-alert source connected.',
  research: 'No research-alert source connected.',
};
export function pccAlertCenterRows(alerts: readonly PccAlert[]): PccAlertCenterRow[] {
  const counts = pccAlertCounts(alerts);
  return (Object.keys(PCC_ALERT_SOURCES) as PccAlertCategory[]).map((category) => {
    const recorded = category === 'security' || counts.by[category] > 0;
    return {
      category,
      state: recorded ? 'RECORDED' : 'NOT_CONNECTED',
      count: recorded ? counts.by[category] : null,
      note: PCC_ALERT_SOURCES[category],
    };
  });
}
export function pccLayerCensus() {
  return {
    total: PCC_LAYERS.length,
    live: PCC_LAYERS.filter((l) => l.state === 'LIVE').length,
    partial: PCC_LAYERS.filter((l) => l.state === 'PARTIAL').length,
    notConnected: PCC_LAYERS.filter((l) => l.state === 'NOT_CONNECTED').length,
  };
}

/** Mode vocabularies — final reconcile (Lane 6, Dec 15 2026).
 * ONE canonical view-mode vocabulary: GLOBE_VIEW_MODES (28).
 * Every other "mode" list is a different axis, named here with
 * derived counts so no sixth vocabulary can drift in silently:
 * PCC aliases derive from the 28; GlobeX modes are inhabitation/
 * simulation; Explore modes are focus actions; app ViewMode is
 * shell tier; edge tabs are navigation. None restates view-mode
 * state. */
export interface GlobeModeVocabulary {
  id: string; label: string; axis: string; count: number;
  canonical: boolean; home: string;
}
export const GLOBE_MODE_VOCABULARY: GlobeModeVocabulary[] = [
  { id: 'globe-view-modes', label: 'Globe view modes', axis: 'map presentation', count: GLOBE_VIEW_MODES.length, canonical: true, home: 'packages/knowledge-data/src/globe-view-modes.ts' },
  { id: 'pcc-view-aliases', label: 'Planetary Control Center view aliases', axis: 'derived subset of canonical', count: PCC_VIEW_MODES.length, canonical: false, home: 'packages/knowledge-data/src/planetary-control-center.ts (derives state from canonical)' },
  { id: 'globex-modes', label: 'Globe X inhabitation modes', axis: 'simulation / inhabitation, not map presentation', count: GLOBEX_MODES.length, canonical: false, home: 'packages/knowledge-data/src/world-globe-x.ts' },
  { id: 'explore-modes', label: 'Explore selector modes', axis: 'recorded-focus actions', count: exploreSelector({ focusLabel: null, level: 'Earth', zoom: 1, nearbyStopCount: 0, nearbyPoiCount: 0, cameraCount: null }).modes.length, canonical: false, home: 'packages/knowledge-data/src/globe-explore-selector.ts' },
  { id: 'app-view-tiers', label: 'App ViewMode tiers (Standard/Advanced/All)', axis: 'shell density, not globe', count: 3, canonical: false, home: 'src/app-types.tsx' },
  { id: 'edge-tabs', label: 'Globe edge tabs (5 left + 5 right)', axis: 'navigation, not modes', count: 10, canonical: false, home: 'mobile/src/components/LivingWorldPanel.tsx + web globe edge tabs' },
];
