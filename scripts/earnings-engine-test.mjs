// Earnings World Engine (Track E, 2026-12-13): zoom ladder,
// pin registry, discovery colour law, ownership badges,
// build-it-ourselves PROPOSED layer, qualitative intelligence,
// ecosystem PLANNED chain, Trust & Verification integration
// with the Bot Verification Pipeline (no duplicate), governed
// workflow, Vault, heat map, scanner/feed/STAR counts from
// recorded records only. No invented listings/counts/income,
// no numeric scores/percents/APY/guarantees.
// Run: node scripts/earnings-engine-test.mjs
// Bundles in memory (esbuild write:false) — writes nothing.
import { buildSync } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bundle = (entry) => {
  const out = buildSync({
    entryPoints: [path.join(ROOT, entry)], bundle: true,
    format: 'esm', platform: 'node', write: false,
  });
  return import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`);
};
const ee = await bundle('packages/knowledge-data/src/earnings-engine.ts');

let pass = 0; const fails = [];
const check = (name, cond, detail = '') => {
  if (cond) pass += 1; else fails.push(`${name} ${detail}`);
};

check('zoom ladder verbatim 10 levels',
  JSON.stringify(ee.EARNINGS_ZOOM_LADDER) === JSON.stringify(
    ['WORLD','CONTINENT','COUNTRY','STATE','COUNTY','CITY','TOWN','NEIGHBORHOOD','STREET','PROPERTY_BUSINESS']));
check('every zoom level NO_PINS empty state',
  ee.EARNINGS_ZOOM_RULES.every((r) => r.emptyState === 'NO_PINS'));
check('Texas structure only, NO_PINS, no counts',
  ee.TEXAS_STRUCTURE_EXAMPLE.state === 'NO_PINS' &&
  !('count' in ee.TEXAS_STRUCTURE_EXAMPLE) && !('listings' in ee.TEXAS_STRUCTURE_EXAMPLE));
check('pin types 16 incl rental/hotel/farm/amazon/shopify/diamond/gold/AI',
  ee.EARNINGS_PIN_TYPES.length === 16 &&
  ['RENTAL_HOUSE','HOTEL','FARM','AMAZON_STORE','SHOPIFY_STORE','DIAMOND','GOLD','AI_BUSINESS']
    .every((t) => ee.EARNINGS_PIN_TYPES.includes(t)));
check('discovery layers + colour law',
  ee.DISCOVERY_LAYER_RULES.OWNED.colour === '#32D74B' &&
  ee.DISCOVERY_LAYER_RULES.POTENTIAL.colour === '#00B7FF' &&
  ee.DISCOVERY_LAYER_RULES.INVESTIGATING.colour === '#FFB020' &&
  ee.DISCOVERY_LAYER_RULES.URGENT.colour === '#FF3B30' &&
  ee.DISCOVERY_LAYER_RULES.URGENT.gate.includes('CONFIRMED'));
check('ownership badges 6 verbatim',
  JSON.stringify(ee.OWNERSHIP_BADGES) === JSON.stringify(
    ['OWNED','OPPORTUNITY_FOUND','UNDER_INVESTIGATION','PROPOSED_PROJECT','IN_DEVELOPMENT','PRODUCING_INCOME']));
check('build path + buildable kinds + PROPOSED rule',
  ee.BUILD_PATH.join('>') === 'LAND_FOUND>BUY>BUILD>OPERATE>EARN' &&
  ee.BUILDABLE_KINDS.includes('ROBOTICS') && ee.BUILD_LAYER_RULE.includes('PROPOSED'));
check('ecosystem chain PLANNED',
  ee.ECOSYSTEM_STATE === 'PLANNED' &&
  ee.ECOSYSTEM_CHAIN.join('>') === 'LAND>FARM>FOOD>RESTAURANT>REVENUE>MORE_LAND>HOUSES>RENTAL>HOTELS>TOURISM>MANUFACTURING');
check('intelligence dimensions qualitative, UNKNOWN default',
  ee.INTELLIGENCE_DIMENSIONS.length === 12 &&
  Object.values(ee.unknownIntelligence()).every((v) => v === 'UNKNOWN'));
check('bot scan categories cover owner list',
  ['HOUSES_FOR_RENT','HOUSES_FOR_SALE','CAMPGROUNDS','RAW_LAND','FRANCHISES','PARTNERSHIPS','GOLD','DEVELOPMENT']
    .every((c) => ee.BOT_SCAN_CATEGORIES.includes(c)) &&
  ee.SCAN_LAW.includes('No bypass'));
check('confidence levels qualitative 5, premium only VERIFIED',
  ee.CONFIDENCE_LEVELS.join(',') === 'VERIFIED,LIKELY,UNCONFIRMED,HIGH_RISK,REJECTED' &&
  ee.premiumAllowed('VERIFIED') && !ee.premiumAllowed('LIKELY'));
check('confidence reads pipeline: discovered=UNCONFIRMED',
  ee.confidenceFor('DISCOVERED', 0) === 'UNCONFIRMED');
check('confidence: verified needs 2 evidence',
  ee.confidenceFor('VERIFIED', 1) === 'LIKELY' &&
  ee.confidenceFor('VERIFIED', 2) === 'VERIFIED');
check('confidence: scam/high-risk/rejected',
  ee.confidenceFor('ANALYZED', 2, 'UNKNOWN', true) === 'HIGH_RISK' &&
  ee.confidenceFor('REJECTED', 5) === 'REJECTED');
check('scam checks + multi-bot chain, no single-bot approve',
  ee.SCAM_CHECKS.length === 8 &&
  ee.VERIFICATION_CHAIN.join('>') === 'DISCOVERY>RESEARCH>VERIFICATION>RISK>STAR' &&
  ee.CHAIN_LAW.includes('no bot approves'));
check('workflow verbatim, no jumps, Daniel-only approve/pursue',
  ee.OPPORTUNITY_WORKFLOW.join('>') === 'DISCOVERED>INVESTIGATING>VERIFYING>RISK_REVIEW>APPROVED>WATCHLIST>PURSUED' &&
  !ee.workflowTransitionAllowed('DISCOVERED', 'APPROVED', 'Daniel').ok &&
  !ee.workflowTransitionAllowed('RISK_REVIEW', 'APPROVED', 'JUDAH').ok &&
  ee.workflowTransitionAllowed('RISK_REVIEW', 'APPROVED', 'Daniel').ok &&
  !ee.workflowTransitionAllowed('WATCHLIST', 'PURSUED', 'STAR').ok);
check('vault sections 7 + permanent provenance law',
  ee.VAULT_SECTIONS.length === 7 && ee.VAULT_LAW.includes('recorded'));
check('heat map UNKNOWN unmeasured, MEASURED recorded',
  ee.heatState(null) === 'UNKNOWN' && ee.heatState(0) === 'MEASURED');
check('OIS flow map>feed>verification>risk>vault>planner',
  ee.OIS_FLOW.join('>') === 'MAP>FEED>VERIFICATION>RISK>VAULT>ACTION_PLANNER');

const base = {
  id: 'r1', title: 'Recorded test fixture', pinType: 'LAND',
  badge: 'OPPORTUNITY_FOUND', layer: 'POTENTIAL', workflow: 'DISCOVERED',
  vault: 'ACTIVE', confidence: 'UNCONFIRMED',
  intelligence: ee.unknownIntelligence(), source: 'fixture source',
  discoveredBy: 'STAR', recordedAt: '2026-12-13T00:00:00Z',
};
check('unsourced/unlocated record never pins',
  ee.enginePinFor(base) === null &&
  ee.enginePinFor({ ...base, lat: 30, lon: -97, source: '' }) === null &&
  ee.enginePinFor({ ...base, lat: 30, lon: -97 }) !== null);
check('green/red demotion without verification/confirmation',
  ee.renderLayerFor({ ...base, layer: 'OWNED' }) === 'POTENTIAL' &&
  ee.renderLayerFor({ ...base, layer: 'OWNED', ownershipVerified: true }) === 'OWNED' &&
  ee.renderLayerFor({ ...base, layer: 'URGENT' }) === 'INVESTIGATING' &&
  ee.renderLayerFor({ ...base, layer: 'URGENT', confirmedUrgent: true }) === 'URGENT');
check('producing-income badge needs recorded verified income',
  !ee.badgeAllowed({ ...base, badge: 'PRODUCING_INCOME' }) &&
  ee.badgeAllowed({ ...base, badge: 'PRODUCING_INCOME', verifiedIncomeRecorded: true }));
const empty = ee.scannerCounts([]);
check('scanner empty = NO_DATA, zero pins (measured empty store)',
  empty.state === 'NO_DATA' && empty.total === 0 && empty.pins === 0);
const counts = ee.scannerCounts([base, { ...base, id: 'r2', lat: 1, lon: 2 }]);
check('scanner counts recorded only',
  counts.total === 2 && counts.pins === 1 && counts.byLayer.POTENTIAL === 2);
check('discovery feed filters recorded only',
  ee.discoveryFeed([base], { confidence: 'VERIFIED' }).length === 0 &&
  ee.discoveryFeed([base], { layer: 'POTENTIAL' }).length === 1);
const star = ee.starCommandView([base], '2026-12-13');
check('STAR command recorded-today + qualitative rank',
  star.recordedToday === 1 && star.ranked[0].id === 'r1' &&
  ee.starCommandView([], '2026-12-13').state === 'NO_DATA');

const contract = readFileSync(path.join(ROOT, 'packages/knowledge-data/src/earnings-engine.ts'), 'utf8');
check('contract integrates verification pipeline, no duplicate stages',
  contract.includes("from './bot-verification-pipeline'") &&
  !contract.includes('REPUTATION_CHECKED') || contract.includes('VERIFICATION_STAGES'));
check('no numeric score/APY/guarantee fields in contract',
  !/score\s*[:=]\s*\d|apy\s*[:=]|guaranteed/i.test(contract));
const panel = readFileSync(path.join(ROOT, 'src/worlds/EarningsEnginePanel.tsx'), 'utf8');
check('panel screens: ladder/scanner/feed/trust/vault/STAR/Texas',
  ['ZOOM LADDER','OPPORTUNITY SCANNER','BOT DISCOVERY FEED','TRUST &amp; VERIFICATION',
   'OPPORTUNITY VAULT','STAR COMMAND VIEW','TEXAS_STRUCTURE_EXAMPLE','NO_PINS']
    .every((s) => panel.includes(s)));
check('panel jump-to-map seam, no execution/signing',
  panel.includes('onJumpToMap') && !/signTransaction|executeTrade|sendPayment/.test(panel));

console.log(`Earnings engine: ${pass}/${pass + fails.length} checks passed`);
for (const f of fails) console.log(`FAIL ${f}`);
process.exit(fails.length ? 1 : 0);
