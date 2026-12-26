/* World Map full-screen display design (owner Dec 26, 2026):
 * VIEW selector (14 views) separate from LAYERS selector (15
 * layers, multi-select), one-tap clean map, persisted edge
 * prefs. Static + bundled-module checks — no rendered claim.
 * Run: node scripts/world-map-fullscreen-test.mjs */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { makeChecks, loadBundled, WORKTREE } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('World map fullscreen');

const m = await loadBundled('src/world-map-fullscreen.ts', 'world-map-fullscreen');
const { WORLD_MAP_VIEWS, WORLD_MAP_LAYERS, sanitizeWorldMapPrefs,
  canApplyWorldMapView, worldMapViewById, DEFAULT_WORLD_MAP_PREFS } = m;

check('14 views in owner order', WORLD_MAP_VIEWS.length === 14 &&
  WORLD_MAP_VIEWS.map((v) => v.label).join('|') ===
  'Flat Map|Landmask|Satellite|Streets|Terrain|3D Globe|3D City|Command|Markets|Traffic|Weather|Live Activity|Free-Roam|Drone');
check('traffic NOT_CONNECTED, never applies; other 13 wired',
  worldMapViewById('traffic').state === 'NOT_CONNECTED' &&
  !canApplyWorldMapView(worldMapViewById('traffic')) &&
  WORLD_MAP_VIEWS.filter((v) => v.state === 'WIRED').length === 13);
check('satellite honesty: tile date UNKNOWN, never live',
  worldMapViewById('satellite').blurb.includes('UNKNOWN'));
check('15 layers, ships+traffic NOT_CONNECTED, base rows always-on',
  WORLD_MAP_LAYERS.length === 15 &&
  WORLD_MAP_LAYERS.filter((l) => l.kind === 'NOT_CONNECTED').map((l) => l.id).join(',') === 'ships,traffic' &&
  WORLD_MAP_LAYERS.filter((l) => l.kind === 'always-on').length === 4 &&
  WORLD_MAP_LAYERS.filter((l) => l.kind === 'toggle').length === 9);
check('prefs sanitize: junk clamped, affectsCanonical false',
  (() => {
    const p = sanitizeWorldMapPrefs({ toggleSize: 999, opacity: 0.1, defaultView: 'nope', cleanMap: 'yes', viewEdge: 'up' });
    return p.toggleSize === 64 && p.opacity === 0.5 && p.defaultView === 'satellite' &&
      p.cleanMap === false && p.viewEdge === 'right' && p.affectsCanonical === false;
  })());
check('prefs defaults: VIEW right, LAYERS left, 56px, auto-collapse',
  DEFAULT_WORLD_MAP_PREFS.viewEdge === 'right' && DEFAULT_WORLD_MAP_PREFS.layersEdge === 'left' &&
  DEFAULT_WORLD_MAP_PREFS.toggleSize === 56 && DEFAULT_WORLD_MAP_PREFS.autoCollapse === true);

const read = (p) => readFileSync(path.join(WORKTREE, p), 'utf8');
const core = read('src/worlds/WorldGlobe-core.tsx');
const edge = read('src/worlds/WorldMapEdgeControls.tsx');

check('edge controls mounted in WorldGlobe core, prefs persisted',
  core.includes('<WorldMapEdgeControls') && core.includes('saveWorldMapPrefs') &&
  core.includes('loadWorldMapPrefs'));
check('views apply through existing seams only',
  core.includes("base: 'satellite', flights: true") &&
  core.includes("setFloorMode('landmask')") &&
  core.includes('One Map toggle on the map') &&
  core.includes('setEarthOpen(true)') &&
  core.includes("applyLens('crypto')") &&
  core.includes("onSelectWorld?.('gtadwiy')") &&
  !core.includes("id === 'traffic'"));
check('clean map gates optional chrome, map container stays',
  core.includes('{!cleanMap && (<>') &&
  core.includes('{!talkOpen && !cleanMap && earthOpen && (') &&
  core.indexOf('<GlobeMapContainer') < core.indexOf('<WorldMapEdgeControls'));
check('selectors scrollable, 56px rows, listbox roles, Esc closes',
  edge.includes('overflow-y-auto') && edge.includes('min-h-[56px]') &&
  edge.includes('role="listbox"') && edge.includes("e.key !== 'Escape'") &&
  edge.includes('aria-multiselectable'));
check('clean restore tap + one-tap clean button, safe-area edges',
  edge.includes('Clean map on — tap to restore map controls') &&
  edge.includes('One-tap clean map') &&
  edge.includes('env(safe-area-inset-left)') && edge.includes('env(safe-area-inset-right)'));
check('NOT_CONNECTED rows disabled in selector',
  edge.includes('disabled={disabled}') && edge.includes('canApplyWorldMapView'));
check('existing shell preserved: edge tabs, collapse all, talk, Earth overlay',
  core.includes('LEFT_TABS') && core.includes('COLLAPSE ALL') &&
  core.includes('BotTalkFullScreen') &&
  core.includes('<CesiumGlobe surface="WORLD MAP — EARTH" autoOpen />'));
const markets = read('src/worlds/OneMapCryptoGlobe.tsx');
check('Markets Globe keeps its own clean map + separate layers',
  markets.includes('ONE-TAP CLEAN MAP') && markets.includes('cleanMap'));

report();
