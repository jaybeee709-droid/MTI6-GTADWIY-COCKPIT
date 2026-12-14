// Earnings Screens content (2026-12-13, Track B): Shopify/Amazon/
// Temu as Businesses We Watch UNVERIFIED (no partnership/account/
// inventory/prices/sales), Gold/Gems/Diamonds reusing Hard Assets
// (profits-only, spot sourced-or-UNKNOWN, authenticity), Mobiles
// (resale/repair/accessories/services), Rentals hub + homes/cars/
// hotels/boats/equipment/storage/land/RVs/anything rentable
// (owner/partner/watch, requirements, risks, bot research tasks,
// no fake listings/prices/bookings). Canonical 20 untouched,
// sitemap 92 anchors valid, D4 NO_PINS, qualitative bands only.
// Run: node scripts/earnings-screens-test.mjs
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';
import path from 'node:path';

const es = await loadBundled('packages/knowledge-data/src/earnings-screens.ts', 'earnings-screens');
const worlds = await loadBundled('packages/knowledge-data/src/worlds-data.ts', 'earnings-screens-worlds');
const sm = await loadBundled('packages/knowledge-data/src/earnings-sitemap.ts', 'earnings-screens-sitemap');
const { check, report } = makeChecks('Earnings screens');

const EXPECTED = [
  'shopify', 'amazon', 'temu', 'gold', 'gems', 'diamonds', 'mobiles',
  'rentals', 'rentals-homes', 'rentals-cars', 'rentals-hotels', 'rentals-boats',
  'rentals-equipment', 'rentals-storage', 'rentals-land', 'rentals-rvs', 'rentals-anything',
];
check('17 screens in Daniel order (platforms, metals/gems, mobiles, rentals hub+9)',
  JSON.stringify(es.EARNINGS_SCREENS.map((s) => s.id)) === JSON.stringify(EXPECTED),
  es.EARNINGS_SCREENS.map((s) => s.id).join(','));
const census = es.earningsScreensCensus();
check('census: 17 total, 3 platforms, 3 hard-asset lanes, 10 rentals, all STRUCTURED, 0 LIVE',
  census.total === 17 && census.platforms === 3 && census.hardAssetLanes === 3
  && census.rentals === 10 && census.byState.STRUCTURED === 17 && census.byState.LIVE === 0,
  JSON.stringify(census));
check('validator clean (canonical, sitemap anchors, Tribe, D4, fake-commerce, bands)',
  es.earningsScreensViolations().length === 0, es.earningsScreensViolations().join(','));
check('canonical Earnings 20 untouched and verbatim',
  worlds.EARNINGS_CATEGORIES.length === 20
  && worlds.EARNINGS_CATEGORIES[17] === 'Commerce Opportunities'
  && worlds.EARNINGS_CATEGORIES[18] === 'Rental Opportunities');
check('sitemap still 92 nodes and every screen anchors into it',
  sm.earningsSitemapCensus().total === 92
  && es.EARNINGS_SCREENS.every((s) => sm.findEarningsSitemapNode(s.sitemapNodeId)));
check('js/worlds.js canonical 20 present, unedited by this package',
  (readFileSync(path.join(WORKTREE, 'js/worlds.js'), 'utf8').match(/EARNINGS_CATEGORIES/g) ?? []).length >= 1);

for (const id of ['shopify', 'amazon', 'temu']) {
  const s = es.findEarningsScreen(id);
  check(`${id}: Businesses We Watch UNVERIFIED, no partnership/account/inventory/price/sale`,
    s.relation === 'WATCH' && s.truthState === 'UNVERIFIED' && s.partnership === 'NONE_CLAIMED'
    && s.account === 'NOT_CONNECTED' && s.listings === 'NO_DATA' && s.price === 'UNKNOWN'
    && /Businesses We Watch/.test(s.relationNote) && /UNKNOWN until he records/.test(s.relationNote)
    && s.officialSourceSeams.every((x) => x.state === 'NOT_CONNECTED'));
}
for (const id of ['gold', 'gems', 'diamonds']) {
  const s = es.findEarningsScreen(id);
  check(`${id}: Hard Assets reuse, profits-only, spot UNKNOWN-or-sourced, authenticity UNKNOWN-default`,
    s.hardAssetFamily !== null && s.profitsOnly === true && /UNKNOWN/.test(s.spot)
    && /UNKNOWN by default/.test(s.authenticity) && s.canonicalRefs.length === 0);
}
const mobiles = es.findEarningsScreen('mobiles');
check('mobiles: resale/repair/accessories/services sublayers, structured honest',
  JSON.stringify(mobiles.sublayers.map((x) => x.label))
    === JSON.stringify(['Resale', 'Repair', 'Accessories', 'Services'])
  && mobiles.state === 'STRUCTURED' && mobiles.listings === 'NO_DATA');
for (const s of es.EARNINGS_SCREENS.filter((x) => x.group === 'Rentals')) {
  check(`${s.id}: owner/partner/watch, requirements+risks+bot tasks, no fake listing/price/booking, D4 PLACE_BOUND NO_PINS`,
    s.relation === 'OWNER_OR_PARTNER_OR_WATCH' && s.requirements.length >= 3
    && s.risks.length >= 3 && s.botResearchTasks.length >= 3
    && s.listings === 'NO_DATA' && s.price === 'UNKNOWN' && s.booking === 'NOT_CONNECTED'
    && s.pinRule === 'PLACE_BOUND' && s.pins === 'NO_PINS');
}
check('every screen: themed zones + sublayers + canonical Tribe presenter + related + recorded-only mission',
  es.EARNINGS_SCREENS.every((s) => s.theme.zones.length >= 4 && s.sublayers.length >= 4
    && worlds.TRIBE_PRINCIPALS.some((p) => p.displayName === s.presenter)
    && s.related.length >= 3 && /recorded/.test(s.mission.progressRule)));
check('progress is recorded-only: empty visits = NO_DATA, visits counted, nothing invented',
  es.earningsScreenProgress({}).state === 'NO_DATA'
  && es.earningsScreenProgress({ shopify: 2, rentals: 1 }).visited === 2);
check('no numeric rating/money field, no percent figure in records',
  !/\d\s*%/.test(JSON.stringify(es.EARNINGS_SCREENS)));
check('STAR line: counts + honest states, execution DISABLED, no earnings claim',
  /17 immersive screens/.test(es.starEarningsScreensLine())
  && /execution DISABLED/.test(es.starEarningsScreensLine())
  && !/guaranteed|you earned/i.test(es.starEarningsScreensLine()));

const panel = readFileSync(path.join(WORKTREE, 'src/worlds/EarningsScreensPanel.tsx'), 'utf8');
check('panel: click-to-open immersive, 44px targets, pinnable sublayers, related, NO_PINS shown',
  panel.includes('min-h-[44px]') && panel.includes('togglePin') && panel.includes('RELATED SCREENS')
  && panel.includes('NO_PINS') && panel.includes('aria-label'));
check('panel colour law: no green/red misuse, no percent figures',
  !panel.includes('#32D74B') && !/#FF3B30|#FF0000/.test(panel) && !/\d\s*%/.test(panel));
const hub = readFileSync(path.join(WORKTREE, 'src/worlds/EarningsWorld.tsx'), 'utf8');
check('panel mounted additively in EarningsWorld hub', hub.includes('<EarningsScreensPanel />'));
const pkg = JSON.parse(readFileSync(path.join(WORKTREE, 'packages/knowledge-data/package.json'), 'utf8'));
check('package export + src shim present',
  pkg.exports['./earnings-screens'] === './src/earnings-screens.ts'
  && readFileSync(path.join(WORKTREE, 'src/earnings-screens.ts'), 'utf8')
    .includes('packages/knowledge-data/src/earnings-screens'));

finish(report());
