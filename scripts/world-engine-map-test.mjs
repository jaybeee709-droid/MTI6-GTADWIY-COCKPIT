// World Engine Map + Immersive Business Template (2026-12-13).
// Run: node scripts/world-engine-map-test.mjs
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const m = await loadBundled('src/world-engine-map.ts', 'world-engine-map');
const { check, report } = makeChecks('World Engine Map + Immersive Business Template');

check('honesty guard clean', m.worldEngineMapHonestyViolations().length === 0,
  m.worldEngineMapHonestyViolations().join(','));
check('8 surfaces; 7 master map, crypto separate globe-ball, no local businesses',
  m.WORLD_ENGINE_SURFACES.length === 8 &&
  m.WORLD_ENGINE_SURFACES.filter((s) => s.mapKind === 'master-world-map').length === 7 &&
  m.surfaceRule('crypto').localBusinesses === false);
check('relationships own/run/partner/monitor/used/opportunity',
  m.BUSINESS_RELATIONSHIPS.map((r) => r.id).join(',') === 'OWN,RUN,PARTNER,MONITOR,USED,OPPORTUNITY');
check('free roam ladder + UNKNOWN for unrecorded levels',
  m.freeRoamBreadcrumb({ level: 'City', labels: { Country: 'Recordedland' } }) ===
  'World → Recordedland → UNKNOWN → UNKNOWN');

const base = { id: 'b1', name: 'Recorded Co', category: 'Commerce', relationship: 'USED',
  truthState: 'UNVERIFIED', provenance: 'owner note 2026-12-13' };
check('label-only business never pins', m.businessPin({ ...base, place: { City: 'Somewhere' } }) === null);
check('no provenance never pins', m.businessPin({ ...base, provenance: '', lat: 1, lon: 2 }) === null);
check('recorded coords + provenance pins', m.businessPin({ ...base, lat: 1, lon: 2 })?.lat === 1);
check('out-of-range coords refused', m.businessPin({ ...base, lat: 999, lon: 2 }) === null);
check('empty map NO_DATA / NOT_CONNECTED / 0 pins',
  (() => { const s = m.mapSummary([]); return s.state === 'NO_DATA' && s.engine === 'NOT_CONNECTED' && s.pins === 0; })());
check('earnings filter narrows same map',
  m.filterBusinesses([{ ...base, earningsCategory: 'Commerce Opportunities' }, { ...base, id: 'b2' }],
    { earningsOnly: true }).length === 1);

check('category sections exact 8', m.CATEGORY_SECTIONS.join('|') ===
  'Businesses|Opportunities|Dealers|Suppliers|Buyers|Bots|Intelligence|World Map');
check('rooms exact 6', m.BUSINESS_ROOMS.join('|') ===
  'Lobby|Inventory|Intelligence|Opportunity|Documents|Bot');
check('7 specialized stores incl precious metals/gemstone/collectibles',
  m.SPECIALIZED_STORES.length === 7 &&
  ['precious-metals', 'gemstone', 'affiliate', 'freelance', 'real-estate', 'e-commerce', 'collectibles']
    .every((id) => m.SPECIALIZED_STORES.some((s) => s.id === id)));
const draft = m.draftStoreBlueprint({ category: 'Precious Metals', draftedBy: 'STAR', provenance: 'doctrine' });
check('bot blueprint = owner-review shell, 0 inventory, 0 prices',
  draft.ok && draft.blueprint.state === 'DRAFT_OWNER_REVIEW' &&
  draft.blueprint.inventory.length === 0 && draft.blueprint.prices.length === 0 &&
  draft.blueprint.specializedStoreId === 'precious-metals');
check('blueprint without provenance refused',
  !m.draftStoreBlueprint({ category: 'X', draftedBy: 'STAR', provenance: '' }).ok);

const web = readFileSync('src/app-worlds.tsx', 'utf8');
check('web wired earnings/bot-ops/opportunities/positions, not crypto',
  ['earnings', 'bot-ops', 'opportunities', 'positions']
    .every((s) => web.includes(`surface="${s}"`)) && !web.includes('surface="crypto"'));
const mobilePanel = readFileSync('mobile/src/components/WorldEngineMapPanel.tsx', 'utf8');
check('mobile panel: shared contract, 44px, phone=tablet',
  mobilePanel.includes('packages/knowledge-data/src/world-engine-map') &&
  mobilePanel.includes('minHeight: 44') && mobilePanel.includes('useResponsive'));
for (const f of ['EarningsScreen', 'PositionsScreen', 'BotOperationsScreen', 'OpportunitiesScreen'])
  check(`mobile ${f} wired`, readFileSync(`mobile/src/screens/${f}.tsx`, 'utf8').includes('WorldEngineMapPanel'));
const doc = readFileSync('docs/WORLD-ENGINE-MAP.md', 'utf8');
check('doctrine doc present with crypto separation + owner review',
  /crypto-only globe-ball/.test(doc) && /DRAFT_OWNER_REVIEW/.test(doc));

finish(report);
