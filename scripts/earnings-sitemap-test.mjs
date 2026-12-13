// Earnings World visual sitemap (2026-12-13, track C): tree
// completeness vs the owner spec list, honest states, qualitative
// bands only (no numeric rating anywhere), canonical Earnings 20
// preserved verbatim, D4 pin rules never loosened, every node
// declares screen/dashboard/bots/opportunities/map-filter seams
// plus an immersive-store template.
// Run: node scripts/earnings-sitemap-test.mjs
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';
import path from 'node:path';

const sm = await loadBundled('packages/knowledge-data/src/earnings-sitemap.ts', 'earnings-sitemap');
const worlds = await loadBundled('packages/knowledge-data/src/worlds-data.ts', 'earnings-sitemap-worlds');
const { check, report } = makeChecks('Earnings sitemap');

/* Owner spec list, verbatim: top-level lanes in order, children
   in order. This is the completeness oracle. */
const SPEC = {
  Dashboard: [], 'World Engine Map': [], Opportunities: [], Businesses: [],
  'Precious Metals': ['Gold', 'Silver', 'Platinum', 'Palladium', 'Copper', 'Zinc', 'Nickel', 'Industrial'],
  Diamonds: ['Natural', 'Lab', 'Colored', 'Auctions'],
  Gemstones: ['Rubies', 'Sapphires', 'Emeralds', 'Jade', 'Opals', 'Tanzanite', 'Alexandrite', 'Rare'],
  Collectibles: ['Coins', 'Watches', 'Cards', 'Comics', 'Memorabilia', 'Art'],
  'Real Estate': ['Residential', 'Commercial', 'Land', 'Auctions', 'Foreclosures'],
  'E-Commerce': ['Products', 'Suppliers', 'Inventory', 'Fulfillment', 'Stores'],
  'Affiliate Marketing': ['Programs', 'Campaigns', 'Referrals', 'Commissions'],
  Cashback: ['Receipt', 'Shopping', 'Card', 'Incentives'],
  'Gift Cards': ['Buying', 'Selling', 'Arbitrage', 'Rewards'],
  Employment: ['Jobs', 'Gig', 'Remote', 'Contracts'],
  Services: ['Writing', 'Design', 'AI', 'Coding', 'Consulting'],
  'Digital Assets': ['Domains', 'Websites', 'Digital Products', 'Licenses'],
  'Crypto Earnings': ['Staking', 'Yield', 'Nodes', 'DeFi', 'RWAs'],
  'Businesses We Use': [], 'Businesses We Own': [], 'Businesses We Watch': [],
  'Bot Operations': [], 'Research Center': [], 'Verification Center': [],
  'Risk Center': [], 'Knowledge Base': [], 'Documents Vault': [],
};
check('top-level lanes match spec verbatim, in order',
  JSON.stringify(sm.EARNINGS_SITEMAP.map((n) => n.label)) === JSON.stringify(Object.keys(SPEC)),
  sm.EARNINGS_SITEMAP.map((n) => n.label).join(','));
for (const node of sm.EARNINGS_SITEMAP)
  check(`children of ${node.label} match spec verbatim, in order`,
    JSON.stringify(node.children.map((c) => c.label)) === JSON.stringify(SPEC[node.label]),
    node.children.map((c) => c.label).join(','));

const all = sm.flattenEarningsSitemap();
const census = sm.earningsSitemapCensus();
check('census: 26 top-level, 66 children, 92 nodes',
  census.topLevel === 26 && census.children === 66 && census.total === 92,
  JSON.stringify(census));
check('validator clean (dup ids, seams, D4, templates, ratings)',
  sm.earningsSitemapViolations().length === 0, sm.earningsSitemapViolations().join(','));
check('no duplicate ids', new Set(all.map((n) => n.id)).size === all.length);

/* Honest states: LIVE is exactly the surfaces verified on head. */
const liveIds = all.filter((n) => n.state === 'LIVE').map((n) => n.id).sort();
check('LIVE set is exactly the verified head surfaces',
  JSON.stringify(liveIds) === JSON.stringify([
    'bot-operations', 'dashboard', 'employment/jobs', 'employment/remote',
    'knowledge-base', 'opportunities', 'world-engine-map',
  ]),
  liveIds.join(','));
check('every LIVE node carries a route and cited evidence',
  all.filter((n) => n.state === 'LIVE').every((n) => n.route && n.evidence.length > 20));
check('gig marketplaces + owned businesses honestly NOT_CONNECTED',
  sm.findEarningsSitemapNode('employment/gig')?.state === 'NOT_CONNECTED'
  && sm.findEarningsSitemapNode('businesses-we-own')?.state === 'NOT_CONNECTED');
check('hard-asset lanes STRUCTURED (HardAssetsPanel mounted at 41c6710, evidence cited)',
  ['precious-metals', 'diamonds', 'gemstones', 'collectibles']
    .every((id) => { const n = sm.findEarningsSitemapNode(id);
      return n?.state === 'STRUCTURED' && n.route === 'earnings'
        && n.evidence.includes('HardAssetsPanel') && n.evidence.includes('41c6710')
        && n.children.every((c) => c.state === 'PLANNED'); }));
check('documents vault + businesses still PLANNED (no surface invented)',
  ['documents-vault', 'businesses']
    .every((id) => sm.findEarningsSitemapNode(id)?.state === 'PLANNED'));
check('no immersive store claims LIVE', all.every((n) => n.immersiveStore.state === 'PLANNED'));

/* Canonical preservation: the 20, verbatim and in order, and
   every mapping ref is one of them. Crypto Earnings maps to
   none (membership rule), expansion lanes stay unmapped. */
const CANONICAL_20 = [
  'Cashback', 'Reward Programs', 'Loyalty Points', 'Gift Cards', 'Rebates',
  'Coupons', 'Referral Programs', 'Affiliate Programs', 'Survey Opportunities',
  'Freelance Opportunities', 'AI Service Opportunities', 'Content Creation Earnings',
  'Gig Economy Opportunities', 'Local Money-Making Opportunities', 'Banking Bonuses',
  'Savings Rewards', 'Promotional Offers', 'Commerce Opportunities',
  'Rental Opportunities', 'Side Hustles',
];
check('canonical Earnings 20 untouched, verbatim order',
  JSON.stringify(worlds.EARNINGS_CATEGORIES) === JSON.stringify(CANONICAL_20));
check('every canonicalRef is a canonical category',
  all.every((n) => n.canonicalRefs.every((c) => CANONICAL_20.includes(c))));
check('exact-name lanes map onto their canonical category',
  sm.findEarningsSitemapNode('cashback')?.canonicalRefs[0] === 'Cashback'
  && sm.findEarningsSitemapNode('gift-cards')?.canonicalRefs[0] === 'Gift Cards'
  && sm.findEarningsSitemapNode('affiliate-marketing')?.canonicalRefs[0] === 'Affiliate Programs');
check('crypto earnings maps to no canonical Earnings category (cross-world seam)',
  sm.findEarningsSitemapNode('crypto-earnings')?.canonicalRefs.length === 0
  && sm.findEarningsSitemapNode('crypto-earnings')?.route === 'crypto-workspaces');
check('unmapped canonical lanes reported, never removed',
  sm.unmappedCanonicalCategories().includes('Survey Opportunities')
  && sm.unmappedCanonicalCategories().every((c) => CANONICAL_20.includes(c)));

/* D4: NEVER lanes never pin; place-bound stays place-bound. */
check('D4 NEVER lanes never pin (cashback, gift cards, affiliate)',
  ['cashback', 'gift-cards', 'affiliate-marketing', 'cashback/receipt', 'gift-cards/arbitrage']
    .every((id) => sm.findEarningsSitemapNode(id)?.pinRule === 'NEVER'));
check('real estate + gig stay PLACE_BOUND',
  sm.findEarningsSitemapNode('real-estate')?.pinRule === 'PLACE_BOUND'
  && sm.findEarningsSitemapNode('employment/gig')?.pinRule === 'PLACE_BOUND');

/* Seams: every node declares all five + store template; bots
   seam is propose-only with execution DISABLED. */
check('every node declares screen/dashboard/bots/opportunities/mapFilter seams',
  all.every((n) => ['screen', 'dashboard', 'bots', 'opportunities', 'mapFilter']
    .every((k) => n.seams[k]?.state && n.seams[k]?.ref && n.seams[k]?.note)));
check('bots seam: STAR + Tribe, assignments only, execution DISABLED',
  all.every((n) => /STAR/.test(n.seams.bots.note) && /execution DISABLED/.test(n.seams.bots.note)));
check('opportunities seam ends at PREPARED',
  all.every((n) => /PREPARED/.test(n.seams.opportunities.note)));
check('routes are real WorldIds from app-types',
  (() => {
    const appTypes = readFileSync(path.join(WORKTREE, 'src/app-types.tsx'), 'utf8');
    return all.every((n) => !n.route || appTypes.includes(`'${n.route}'`));
  })());

/* Qualitative bands only: no numeric rating key or value, no
   percent figure in the contract or the panel source. */
const serialized = JSON.stringify(sm.EARNINGS_SITEMAP);
check('no numeric rating field in serialized tree',
  !/"(score|rating|percent|confidence)":\s*\d/i.test(serialized));
for (const file of ['packages/knowledge-data/src/earnings-sitemap.ts', 'src/worlds/EarningsSitemapPanel.tsx']) {
  const src = readFileSync(path.join(WORKTREE, file), 'utf8');
  check(`${file}: no percent figures, no green/red misuse`,
    !/\d\s*%/.test(src) && !src.includes('#32D74B') && !/#FF3B30|#FF0000/.test(src));
}

/* Search/filter behaviour. */
check('search finds gold under precious metals',
  sm.searchEarningsSitemap('gold').some((n) => n.id === 'precious-metals/gold'));
check('state filter returns only that band',
  sm.searchEarningsSitemap('', 'LIVE').every((n) => n.state === 'LIVE')
  && sm.searchEarningsSitemap('', 'LIVE').length === census.byState.LIVE);
check('unknown search returns empty, never invented lanes',
  sm.searchEarningsSitemap('zzzz-no-such-lane').length === 0);
check('STAR line claims no earnings or live activity',
  !/earned|profit|guaranteed/i.test(sm.starEarningsSitemapLine())
  && /execution DISABLED/.test(sm.starEarningsSitemapLine()));

/* UI surface: 44px targets, search, expandable, placeholder. */
const panel = readFileSync(path.join(WORKTREE, 'src/worlds/EarningsSitemapPanel.tsx'), 'utf8');
check('panel: 44px targets, search, state filter, honest placeholder',
  panel.includes('min-h-[44px]') && panel.includes('Search sitemap')
  && panel.includes('STRUCTURED PLACEHOLDER') && panel.includes('aria-expanded'));
const hub = readFileSync(path.join(WORKTREE, 'src/worlds/EarningsWorld.tsx'), 'utf8');
check('panel wired into Earnings World hub', hub.includes('EarningsSitemapPanel'));
const pkg = JSON.parse(readFileSync(path.join(WORKTREE, 'packages/knowledge-data/package.json'), 'utf8'));
check('package export + src shim present',
  pkg.exports['./earnings-sitemap'] === './src/earnings-sitemap.ts'
  && readFileSync(path.join(WORKTREE, 'src/earnings-sitemap.ts'), 'utf8')
    .includes('packages/knowledge-data/src/earnings-sitemap'));

finish(report());
