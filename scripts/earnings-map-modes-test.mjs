/* Earnings World map modes + Free Roam toggle test (Lane AA,
 * Dec 14 2026). Run: node scripts/earnings-map-modes-test.mjs */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const M = await loadBundled('src/earnings-map-modes.ts', 'earnings-map-modes');
const { check, report } = makeChecks('Earnings World Map Modes + Free Roam');
const panel = readFileSync('src/worlds/EarningsMapModesPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const toggle = readFileSync('src/worlds/FreeRoamToggle.tsx', 'utf8');
const globe = readFileSync('src/worlds/WorldGlobe-core.tsx', 'utf8');
const mobilePanel = readFileSync('mobile/src/components/EarningsMapModesPanel.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const doc = readFileSync('docs/EARNINGS-WORLD-MAP-MODES-2026-12-14.md', 'utf8');

check('10 VIEW categories exact owner set',
  M.EARNINGS_VIEW_CATEGORIES.map((c) => c.label).join() ===
  'Map Style,Assets,Opportunities,Businesses,Income,Real Estate,Investments,Markets,Bots,Everything');
check('6 map styles, Earnings Command sole default',
  M.EARNINGS_MAP_STYLES.length === 6
  && M.EARNINGS_MAP_STYLES.filter((s) => s.isDefault).length === 1
  && M.EARNINGS_MAP_STYLES[0].id === 'earnings-command'
  && M.EARNINGS_MAP_STYLES[0].state === 'LIVE');
check('satellite + urban wealth NOT_CONNECTED, never faked',
  M.EARNINGS_MAP_STYLES.filter((s) => s.state === 'NOT_CONNECTED')
    .map((s) => s.id).join() === 'satellite-earnings,urban-wealth');
check('8 filters exact owner set',
  M.EARNINGS_MAP_FILTERS.map((f) => f.label).join() ===
  'Businesses,Real Estate,Retail,Delivery,Income,Local Opportunities,Investments,Bot Discoveries');
check('5 beacon classes colour law',
  M.EARNINGS_BEACON_CLASSES.map((b) => `${b.id}:${b.color}`).join() ===
  'verified-active:#32D74B,high-potential:#D9A441,researching:#00B7FF,star-recommended:#8B5CFF,verified-risk:#FF3B30');
const zero = M.deriveBeacons([]);
check('zero records = zero beacons, verified classes NONE_RECORDED',
  zero.total === 0 && zero.pinned === 0
  && zero.noneRecorded.includes('verified-active')
  && zero.noneRecorded.includes('verified-risk')
  && zero.noneRecorded.includes('star-recommended'));
const rec = {
  id: 't', category: 'Gig Economy Opportunities', title: 'x', source: 'y',
  recordedAt: '2026-12-14T00:00:00Z', truthState: 'UNVERIFIED', lat: 40, lon: -73,
};
const one = M.deriveBeacons([rec]);
check('UNVERIFIED record = researching beacon only, pinned from record',
  one.byClass.researching === 1 && one.byClass['verified-active'] === 0 && one.pinned === 1);
check('building panel recorded-only, shop/delivery NOT_CONNECTED',
  M.buildingPanelFor(null) === null
  && M.buildingPanelFor(rec).actions.filter((a) => a.state === 'NOT_CONNECTED').length === 3);
check('special modes honest partial/not-connected, wealth flow not invented',
  M.EARNINGS_SPECIAL_MODES.length === 6
  && M.EARNINGS_SPECIAL_MODES.find((m) => m.id === 'wealth-flow').state === 'NOT_CONNECTED'
  && M.EARNINGS_SPECIAL_MODES.every((m) => m.state !== 'LIVE'));
check('honesty guard clean', M.earningsMapModesHonestyViolations().length === 0,
  M.earningsMapModesHonestyViolations().join());
check('panel mounted in EarningsWorld under D4 map',
  earnings.includes('EarningsMapModesPanel') && panel.includes('VIEW')
  && panel.includes('NONE_RECORDED') && panel.includes('NOT_CONNECTED'));
check('free roam toggle on World Map Engine section links GTADWIY',
  globe.includes('FreeRoamToggle') && toggle.includes('FREE ROAM')
  && toggle.includes('gtadwiy') && toggle.includes('aria-pressed'));
check('mobile parity card mounted, same registry, no new section',
  mobileEarnings.includes('EarningsMapModesPanel')
  && mobilePanel.includes('packages/knowledge-data/src/earnings-map-modes'));
check('doc records lens split + honesty',
  doc.includes('PLANET OPPORTUNITIES') && doc.includes('NOT_CONNECTED')
  && doc.includes('Free Roam'));
report();
