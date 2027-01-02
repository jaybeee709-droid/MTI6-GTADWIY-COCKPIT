// Globe View Mode Orb (Lane Y): registry honesty — FUTURE modes never
// apply, unavailable layers named NOT_CONNECTED, colour law accents,
// single-home in packages/knowledge-data, web orb + mobile parity wiring.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { makeChecks, loadBundled, WORKTREE } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('Globe view modes');

const modes = await loadBundled('packages/knowledge-data/src/globe-view-modes.ts', 'globe-view-modes');
const { GLOBE_VIEW_MODES, GLOBE_ZOOM_HIERARCHY, GLOBE_EARTH_LAYERS, EARNINGS_PULSE_LEGEND, EARNINGS_DATA_LAYERS, EARNINGS_STREAM_RULE, EARNINGS_SCORE_RULE, DEFAULT_GLOBE_MODE_ID,
  globeModeById, globeModesByGroup, canApplyGlobeMode, globeModeCensus,
  resolveRecordedCount, earningsPulseLegend, globeModeUnavailable } = modes;

check('census 28 = 6 live + 12 partial + 10 future', (() => {
  const c = globeModeCensus();
  return c.total === 28 && c.live === 6 && c.partial === 12 && c.future === 10;
})());
check('groups: 7 standard, 11 signature, 10 future',
  globeModesByGroup('standard').length === 7 &&
  globeModesByGroup('signature').length === 11 &&
  globeModesByGroup('future').length === 10);
check('default is Electric Blue Command, LIVE and applicable', (() => {
  const d = globeModeById(DEFAULT_GLOBE_MODE_ID);
  return d && d.label === 'Electric Blue Command' && d.state === 'LIVE' && canApplyGlobeMode(d);
})());
check('owner mode list present', [
  'political', 'satellite', 'terrain', 'night-earth', 'water-systems',
  'natural-earth', 'urban-intelligence', 'electric-blue-command',
  'star-intelligence', 'opportunity', 'knowledge', 'wireframe',
  'galactic-command', 'neural-network-earth', 'quantum-grid',
  'civilization-flow', 'historical-time-machine',
  'wealth-pulse', 'intelligence-grid', 'holographic', 'urban-pulse',
  'civilization', 'opportunity-constellation',
  'ancient-earth', 'future-earth', 'cosmic-earth', 'energy-earth', 'life-earth',
].every((id) => globeModeById(id)));
check('FUTURE modes: no preset, never apply, named NOT_CONNECTED',
  globeModesByGroup('future').every((m) =>
    m.state === 'FUTURE' && m.preset === null && !canApplyGlobeMode(m) &&
    m.layers.length === 0 &&
    m.unavailable.join(' ').includes('NOT_CONNECTED')));
check('LIVE/PARTIAL modes carry real presets over existing seams',
  GLOBE_VIEW_MODES.filter((m) => m.state !== 'FUTURE').every((m) =>
    canApplyGlobeMode(m) && m.preset &&
    ['streets', 'satellite', 'floor'].includes(m.preset.base)));
check('PARTIAL modes name unavailable layers NOT_CONNECTED',
  GLOBE_VIEW_MODES.filter((m) => m.state === 'PARTIAL').every((m) =>
    m.unavailable.join(' ').includes('NOT_CONNECTED')));
check('opportunity: recorded count derived, never hardcoded, no green claim',
  !/Recorded opportunities: 0|0 recorded opportunities/.test(JSON.stringify(GLOBE_VIEW_MODES))
  && globeModeUnavailable(globeModeById('opportunity'), 3).join(' ').includes('Recorded opportunities: 3')
  && globeModeUnavailable(globeModeById('opportunity'), null).join(' ').includes('UNKNOWN')
  && resolveRecordedCount('{recordedOpportunities}', 0) === '0'
  && earningsPulseLegend(2)[0].state.includes('2 recorded opportunities')
  && globeModeById('opportunity').blurb.includes('verified active only'));
check('accents colour law: no green/red decoration',
  GLOBE_VIEW_MODES.every((m) =>
    !['#32D74B', '#FF3B30', '#FF453A'].includes(m.accent.toUpperCase())));
check('zoom hierarchy honest coverage incl parcels NOT_CONNECTED',
  GLOBE_ZOOM_HIERARCHY.length === 8 &&
  GLOBE_ZOOM_HIERARCHY.some((z) => z.level.includes('Parcels') && z.coverage.includes('NOT_CONNECTED')) &&
  GLOBE_ZOOM_HIERARCHY.some((z) => z.coverage.includes('never verified pins')));

const read = (p) => readFileSync(path.join(WORKTREE, p), 'utf8');
const orb = read('src/worlds/GlobeViewModeOrb.tsx');
const core = read('src/worlds/WorldGlobe-core.tsx');
const shim = read('src/globe-view-modes.ts');
const mobilePanel = read('mobile/src/components/GlobeViewModesPanel.tsx');
const mobileScreen = read('mobile/src/screens/GlobeScreen.tsx');
const pkg = JSON.parse(read('packages/knowledge-data/package.json'));

check('web orb: left map edge, 44px+, dialog, future no-op guard',
  orb.includes('left-[calc(0.5rem+env(safe-area-inset-left))]') && orb.includes('h-14 w-14')
  && orb.includes('min-h-[44px]') &&
  orb.includes('role="dialog"') && orb.includes('canApplyGlobeMode') &&
  orb.includes('does not change the map') && !orb.includes('text-[8px]'));
check('orb mounted in WorldGlobe core', core.includes('<GlobeViewModeOrb ctx={ctx} />'));
check('single home: package export + web shim + mobile import',
  pkg.exports['./globe-view-modes'] === './src/globe-view-modes.ts' &&
  shim.includes("packages/knowledge-data/src/globe-view-modes") &&
  mobilePanel.includes("packages/knowledge-data/src/globe-view-modes"));
check('mobile: modes sheet mounted, edge tab rewired, 44px, NOT_CONNECTED',
  mobileScreen.includes("sheet === 'modes'") &&
  mobileScreen.includes("tab.id === 'views' ? 'modes'") &&
  mobilePanel.includes('touch.min') && mobilePanel.includes('NOT_CONNECTED'));

check('four Earth layers: all PARTIAL rollups (physical corrected LIVE->PARTIAL, only Roads LIVE of 11)',
  GLOBE_EARTH_LAYERS.length === 4 &&
  GLOBE_EARTH_LAYERS.every((l) => l.state === 'PARTIAL') &&
  GLOBE_EARTH_LAYERS[0].census.total === 11 && GLOBE_EARTH_LAYERS[0].census.live === 1 &&
  GLOBE_EARTH_LAYERS.reduce((n, l) => n + l.census.total, 0) === 17 &&
  GLOBE_EARTH_LAYERS.flatMap((l) => l.layerIds).length === 17 &&
  new Set(GLOBE_EARTH_LAYERS.flatMap((l) => l.layerIds)).size === 17 &&
  GLOBE_EARTH_LAYERS.map((l) => l.id).join(',') ===
    'physical-earth,earnings-earth,tribe-intelligence-earth,knowledge-earth');

check('earnings pulse legend: green verified-only none recorded, red verified only',
  EARNINGS_PULSE_LEGEND.length === 5 &&
  EARNINGS_PULSE_LEGEND.some((l) => l.meaning.includes('Green') && l.state.includes('NONE_RECORDED')) &&
  EARNINGS_PULSE_LEGEND.some((l) => l.meaning.includes('Red') && l.state.includes('CONFIRMED+ACTIVE')));
check('earnings data layers 8, sourced-only states, stream+score rules honest',
  EARNINGS_DATA_LAYERS.length === 8 &&
  EARNINGS_DATA_LAYERS.every((l) => ['PARTIAL', 'NOT_CONNECTED', 'NO_DATA'].includes(l.state) && typeof l.pccLayerId === 'string') &&
  EARNINGS_STREAM_RULE.includes('NOT_CONNECTED') &&
  EARNINGS_SCORE_RULE.includes('never one unexplained score'));

report();
