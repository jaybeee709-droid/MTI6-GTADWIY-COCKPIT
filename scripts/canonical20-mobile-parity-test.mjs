/* Canonical-20 + mobile parity checker (Wave 2 B2, 2026-12-15).
 *
 * One checker for every surface that carries the 20 canonical
 * Earnings categories, so a rename/reorder/drop on any one surface
 * fails loudly instead of drifting silently:
 *
 *   oracle (pinned below, verbatim order)
 *     = packages/knowledge-data worlds-data EARNINGS_CATEGORIES
 *     = src/worlds-data.ts (re-export only, no second literal list)
 *     = js/worlds.js legacy list (executed in a sandbox, not regexed)
 *     = js/modules/earn.js DETAILS keys + values
 *     = EARNINGS_DETAILS keys + values (claimed verbatim from earn.js)
 *     = D4 EARNINGS_LOCATION_RULES keys (3 PLACE_BOUND / 5
 *       PIN_FROM_RECORD / 12 NEVER) and parity-surface pin lists
 *     = mobile EARNINGS_STARS grouping (each category exactly once,
 *       metals star empty — a branch, never a 21st category)
 *     = UNIVERSAL_STORES earningsCategories union (exactly once)
 *   plus: web EarningsWorld tabs and mobile EarningsScreen/localBrain
 *   derive from the shared home (no re-typed list), hard-asset
 *   additive lanes stay disjoint, and no other mobile file re-types
 *   a category list (>=4 canonical names outside the grouping file).
 *
 * This checks taxonomy parity only. It claims nothing about live
 * earnings, connectivity, or amounts: totals stay UNKNOWN/NO_DATA
 * until a source is connected, CAN_EXECUTE stays false.
 *
 * Run: node scripts/canonical20-mobile-parity-test.mjs
 * Auto-discovered by scripts/run-all-tests.mjs (*-test.mjs).
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';

const read = (p) => readFileSync(path.join(WORKTREE, p), 'utf8');
const { check, report } = makeChecks('Canonical-20 + mobile parity');

/* The oracle: owner canonical 20, verbatim, in order. Changing this
 * list is a taxonomy ruling, not a refactor — it needs Daniel. */
const CANONICAL_20 = [
  'Cashback', 'Reward Programs', 'Loyalty Points', 'Gift Cards', 'Rebates',
  'Coupons', 'Referral Programs', 'Affiliate Programs', 'Survey Opportunities',
  'Freelance Opportunities', 'AI Service Opportunities', 'Content Creation Earnings',
  'Gig Economy Opportunities', 'Local Money-Making Opportunities', 'Banking Bonuses',
  'Savings Rewards', 'Promotional Offers', 'Commerce Opportunities',
  'Rental Opportunities', 'Side Hustles',
];
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sameSet = (a, b) =>
  a.length === b.length && new Set(a).size === a.length && a.every((x) => b.includes(x));
const diff = (a, b) =>
  `missing=[${b.filter((x) => !a.includes(x)).join(',')}] extra=[${a.filter((x) => !b.includes(x)).join(',')}]`;

check('oracle itself: 20 unique names', CANONICAL_20.length === 20 && new Set(CANONICAL_20).size === 20);

/* --- shared home + web re-export ----------------------------------- */
const worlds = await loadBundled('packages/knowledge-data/src/worlds-data.ts', 'c20-worlds');
check('packages worlds-data EARNINGS_CATEGORIES == oracle, verbatim order',
  eq(worlds.EARNINGS_CATEGORIES, CANONICAL_20), diff(worlds.EARNINGS_CATEGORIES, CANONICAL_20));

const webWorlds = await loadBundled('src/worlds-data.ts', 'c20-web-worlds');
check('web src/worlds-data re-export == oracle',
  eq(webWorlds.EARNINGS_CATEGORIES, CANONICAL_20));
check('src/worlds-data.ts is re-export only (no second literal list to drift)',
  read('src/worlds-data.ts').trim() ===
    "export * from '../packages/knowledge-data/src/worlds-data';");

/* --- legacy js/ surfaces, executed --------------------------------- */
const legacySandbox = {};
vm.createContext(legacySandbox);
vm.runInContext(read('js/worlds.js'), legacySandbox, { filename: 'js/worlds.js' });
const legacy = legacySandbox.Worlds;
check('js/worlds.js EARNINGS.categories == oracle, verbatim order',
  !!legacy && eq(legacy.EARNINGS.categories, CANONICAL_20),
  legacy ? diff(legacy.EARNINGS.categories, CANONICAL_20) : 'Worlds not loaded');
check('js/worlds.js isNamedEarningsCategory agrees on all 20, rejects a 21st',
  CANONICAL_20.every((c) => legacy.isNamedEarningsCategory(c)) &&
    !legacy.isNamedEarningsCategory('Hard Assets — Precious Metals') &&
    legacy.classify(false) === 'earn' && legacy.classify(true) === 'crypto-world' &&
    legacy.classify(undefined) === null);

const earnSandbox = { U: { el: () => ({}) }, CockpitModules: {} };
earnSandbox.window = earnSandbox;
vm.createContext(earnSandbox);
vm.runInContext(read('js/modules/earn.js'), earnSandbox, { filename: 'js/modules/earn.js' });
const legacyDetails = earnSandbox.CockpitModules.earn?.details ?? {};
check('js/modules/earn.js DETAILS keys == oracle set',
  sameSet(Object.keys(legacyDetails), CANONICAL_20),
  diff(Object.keys(legacyDetails), CANONICAL_20));
check('packages EARNINGS_DETAILS keys == oracle set',
  sameSet(Object.keys(worlds.EARNINGS_DETAILS), CANONICAL_20),
  diff(Object.keys(worlds.EARNINGS_DETAILS), CANONICAL_20));
check('EARNINGS_DETAILS values verbatim == earn.js DETAILS (as claimed in source)',
  CANONICAL_20.every((c) => worlds.EARNINGS_DETAILS[c] === legacyDetails[c]),
  CANONICAL_20.filter((c) => worlds.EARNINGS_DETAILS[c] !== legacyDetails[c]).join(','));

/* --- D4 location law + parity-surface pin lists -------------------- */
const earnWorld = await loadBundled('packages/knowledge-data/src/earnings-world.ts', 'c20-earn-world');
const rules = earnWorld.EARNINGS_LOCATION_RULES;
check('D4 EARNINGS_LOCATION_RULES keys == oracle set (no category falls to default NEVER)',
  sameSet(Object.keys(rules), CANONICAL_20), diff(Object.keys(rules), CANONICAL_20));
const byRule = (r) => CANONICAL_20.filter((c) => rules[c] === r);
check('D4 split is exactly 3 PLACE_BOUND / 5 PIN_FROM_RECORD / 12 NEVER',
  byRule('PLACE_BOUND').length === 3 && byRule('PIN_FROM_RECORD').length === 5 &&
    byRule('NEVER').length === 12,
  `PB=${byRule('PLACE_BOUND').length} PFR=${byRule('PIN_FROM_RECORD').length} N=${byRule('NEVER').length}`);
check('earningsLocationFor agrees with the table for every category',
  CANONICAL_20.every((c) => earnWorld.earningsLocationFor(c) === rules[c]));

const parity = await loadBundled('packages/knowledge-data/src/parity-surface.ts', 'c20-parity');
check('parity-surface PLACE_BOUND list == D4 PLACE_BOUND set',
  sameSet([...parity.EARNINGS_PLACE_BOUND], byRule('PLACE_BOUND')),
  diff([...parity.EARNINGS_PLACE_BOUND], byRule('PLACE_BOUND')));
check('parity-surface RECORDED_LOCATION_ONLY == D4 PIN_FROM_RECORD set',
  sameSet([...parity.EARNINGS_RECORDED_LOCATION_ONLY], byRule('PIN_FROM_RECORD')),
  diff([...parity.EARNINGS_RECORDED_LOCATION_ONLY], byRule('PIN_FROM_RECORD')));
check('earningsPinRule agrees with D4 for every category (never/recorded-only/place-bound)',
  CANONICAL_20.every((c) => parity.earningsPinRule(c) ===
    (rules[c] === 'PLACE_BOUND' ? 'place-bound'
      : rules[c] === 'PIN_FROM_RECORD' ? 'recorded-only' : 'never')));
check('summary over zero records: total 20, categories in oracle order, NO_DATA not $0',
  (() => {
    const s = earnWorld.computeEarningsSummary([], {});
    return s.total === 20 && eq(s.categories.map((c) => c.category), CANONICAL_20) &&
      s.totalRecords === 0 && s.discovered === 0;
  })());

/* --- mobile grouping + consumers ----------------------------------- */
const mobile = await loadBundled('mobile/src/data/earningsImmersive.ts', 'c20-mobile');
const grouped = mobile.EARNINGS_STARS.flatMap((s) => [...s.categories]);
check('mobile EARNINGS_STARS groups each canonical category exactly once, none invented',
  sameSet(grouped, CANONICAL_20), diff(grouped, CANONICAL_20));
check('mobile metals star stays empty (branch, not a 21st category)',
  mobile.EARNINGS_STARS.find((s) => s.id === 'metals-hard-assets')?.categories.length === 0);
check('mobile earningsImmersiveViolations(oracle) is clean',
  mobile.earningsImmersiveViolations(CANONICAL_20).length === 0,
  mobile.earningsImmersiveViolations(CANONICAL_20).join(','));
check('mobile grouping checker actually bites (dropped category is reported)',
  mobile.earningsImmersiveViolations(CANONICAL_20.slice(1)).length > 0);

const mobileScreen = read('mobile/src/screens/EarningsScreen.tsx');
check('mobile EarningsScreen derives from shared earnings-world (no own list)',
  mobileScreen.includes("packages/knowledge-data/src/earnings-world") &&
    mobileScreen.includes('computeEarningsSummary') &&
    CANONICAL_20.filter((c) => mobileScreen.includes(`'${c}'`)).length <= 1);
const localBrain = read('mobile/src/star/localBrain.ts');
check('mobile STAR localBrain imports EARNINGS_CATEGORIES from shared worlds-data',
  localBrain.includes('EARNINGS_CATEGORIES') &&
    localBrain.includes("packages/knowledge-data/src/worlds-data"));

/* No other mobile file re-types a category list: >=4 canonical names
 * in one file (outside the grouping contract) is a driftable copy.
 * Single-name mentions (walkthrough panels) are fine. */
const walk = (dir) => readdirSync(path.join(WORKTREE, dir), { recursive: true })
  .map(String).filter((f) => /\.tsx?$/.test(f)).map((f) => path.join(dir, f));
const retyped = walk('mobile/src')
  .filter((f) => f !== 'mobile/src/data/earningsImmersive.ts')
  .map((f) => [f, CANONICAL_20.filter((c) => read(f).includes(c)).length])
  .filter(([, n]) => n >= 4);
check('no other mobile file re-types a category list (>=4 canonical names)',
  retyped.length === 0, retyped.map(([f, n]) => `${f}:${n}`).join(' '));

/* --- web surface derives, universal dashboard union, additive ------ */
const webScreen = read('src/worlds/EarningsWorld.tsx');
/* The one literal allowed is the record-form default category
 * ('Gig Economy Opportunities', a PLACE_BOUND lane) — a default
 * selection, not a list. A second literal would be list drift. */
const webLiterals = CANONICAL_20.filter((c) => webScreen.includes(`'${c}'`));
check("web EarningsWorld tabs derive: ['All 20', ...EARNINGS_CATEGORIES], only literal is form default",
  webScreen.includes("['All 20', ...EARNINGS_CATEGORIES]") &&
    eq(webLiterals, ['Gig Economy Opportunities']),
  webLiterals.join(','));

const dash = await loadBundled(
  'packages/knowledge-data/src/earnings-universal-dashboard.ts', 'c20-dash');
const storeCats = dash.UNIVERSAL_STORES.flatMap((s) => s.earningsCategories);
check('UNIVERSAL_STORES earningsCategories union == oracle, each exactly once',
  sameSet(storeCats, CANONICAL_20), diff(storeCats, CANONICAL_20));

const hard = await loadBundled('src/hard-assets-core.ts', 'c20-hard');
check('hard-asset additive lanes (5) stay disjoint from canonical 20',
  hard.HARD_ASSET_EARNINGS_CATEGORIES.length === 5 &&
    hard.HARD_ASSET_EARNINGS_CATEGORIES.every((c) => !CANONICAL_20.includes(c)));

/* canonicalRefs on screens/sitemap/immersive may only point at the
 * oracle (expansion lanes use []), never at an invented category. */
const screens = await loadBundled('packages/knowledge-data/src/earnings-screens.ts', 'c20-screens');
const sitemap = await loadBundled('packages/knowledge-data/src/earnings-sitemap.ts', 'c20-sitemap');
const immersive = await loadBundled('packages/knowledge-data/src/earnings-immersive.ts', 'c20-immersive');
const allRefs = [
  ...screens.EARNINGS_SCREENS.flatMap((s) => s.canonicalRefs),
  ...sitemap.flattenEarningsSitemap().flatMap((n) => n.canonicalRefs),
];
check('every canonicalRef (screens + sitemap) is a canonical category',
  allRefs.length > 0 && allRefs.every((c) => CANONICAL_20.includes(c)),
  [...new Set(allRefs.filter((c) => !CANONICAL_20.includes(c)))].join(','));
check('screens/sitemap/immersive validators clean against the oracle',
  screens.earningsScreensViolations().length === 0 &&
    sitemap.earningsSitemapViolations().length === 0 &&
    immersive.earningsImmersiveViolations().length === 0,
  [...screens.earningsScreensViolations(), ...sitemap.earningsSitemapViolations(),
    ...immersive.earningsImmersiveViolations()].join(','));

finish(report());
