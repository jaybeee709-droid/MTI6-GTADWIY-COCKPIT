// Planetary Control Center (Lane AB, 2026-12-14)
import { readFileSync } from 'node:fs';
import { makeChecks, loadBundled, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('Planetary Control Center');
const m = await loadBundled('packages/knowledge-data/src/planetary-control-center.ts', 'pcc');
check('8 slider worlds incl GTADWIY', m.PCC_WORLDS.length === 8 && m.PCC_WORLDS.some((w) => w.id === 'gtadwiy'));
check('17 layer groups', m.PCC_LAYERS.length === 17);
check('unique layer ids', new Set(m.PCC_LAYERS.map((l) => l.id)).size === 17);
const c = m.pccLayerCensus();
check('census sums', c.live + c.partial + c.notConnected === c.total && c.total === 17);
check('only roads LIVE', c.live === 1 && m.PCC_LAYERS.find((l) => l.id === 'roads').state === 'LIVE');
check('maritime+nature+real-estate NOT_CONNECTED', ['maritime', 'nature', 'real-estate'].every((id) => m.PCC_LAYERS.find((l) => l.id === id).state === 'NOT_CONNECTED'));
check('every layer names seam+sublayers', m.PCC_LAYERS.every((l) => l.seam.length > 10 && l.sublayers.length >= 3));
check('view modes 12 alias subset of globe 28, future NOT_CONNECTED (cosmic/neural)', m.PCC_VIEW_MODES.length === 12 && m.PCC_VIEW_MODES.filter((v) => v.state === 'NOT_CONNECTED').length === 2 && m.PCC_VIEW_MODES.every((v) => typeof v.globeModeId === 'string'));
const zero = m.pccAlertCounts([]);
check('alert counts derived zero honest', zero.total === 0 && zero.verifiedActive === 0 && Object.values(zero.by).every((n) => n === 0));
const some = m.pccAlertCounts([
  { id: 'a', category: 'weather', title: 'x', state: 'ACTIVE', verifiedActive: true },
  { id: 'b', category: 'security', title: 'y', state: 'CONFIRMED', verifiedActive: false },
]);
check('alert counts derived', some.total === 2 && some.verifiedActive === 1 && some.by.weather === 1 && some.by.market === 0);
const ui = readFileSync('src/worlds/PlanetaryControlCenter.tsx', 'utf8');
check('red only verifiedActive in UI', ui.includes('verifiedActive') && !ui.includes('12 Weather'));
check('44px targets', ui.includes('min-h-[44px]'));
check('mounted in globe core', readFileSync('src/worlds/WorldGlobe-core.tsx', 'utf8').includes('PlanetaryControlCenter'));
check('mobile parity same registry', readFileSync('mobile/src/components/PlanetaryControlPanel.tsx', 'utf8').includes('planetary-control-center'));
check('every layer rolls into exactly one Earth layer', m.PCC_LAYERS.every((l) => ['physical-earth','earnings-earth','tribe-intelligence-earth','knowledge-earth'].includes(l.earthLayerId)));
check('mode vocabulary: one canonical (28), aliases derived, other axes named', m.GLOBE_MODE_VOCABULARY.filter((v) => v.canonical).length === 1 && m.GLOBE_MODE_VOCABULARY[0].count === 28 && m.GLOBE_MODE_VOCABULARY.find((v) => v.id === 'pcc-view-aliases').count === 12 && m.GLOBE_MODE_VOCABULARY.find((v) => v.id === 'globex-modes').count === 8 && m.GLOBE_MODE_VOCABULARY.find((v) => v.id === 'explore-modes').count === 6);
check('mobile layers sheet single block (no shellLayers double)', !readFileSync('mobile/src/screens/GlobeScreen.tsx', 'utf8').includes('shellLayers'));
finish(report);
