// Hard Assets bunch (2026-12-13): core contract + tokenized
// module + dealer/authenticity/pins + Coinbase prep.
// Fixtures only, no network. Run: node scripts/hard-assets-test.mjs
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const core = await loadBundled('src/hard-assets-core.ts', 'hard-assets-core');
const tok = await loadBundled('src/hard-assets-tokenized.ts', 'hard-assets-tokenized');
const { check, report } = makeChecks('Hard Assets core+tokenized+dealer+coinbase');

/* core contract */
check('honesty guard clean', core.hardAssetsCoreHonestyViolations().length === 0,
  core.hardAssetsCoreHonestyViolations().join(','));
check('5 families precious/industrial/gems/collectibles/tokenized',
  core.HARD_ASSET_FAMILIES.map((f) => f.id).join(',') ===
  'precious,industrial,gems,collectibles,tokenized');
check('additive categories beside canonical 20 (worlds-data untouched)',
  core.HARD_ASSET_EARNINGS_CATEGORIES.length === 5 &&
  readFileSync('packages/knowledge-data/src/worlds-data.ts', 'utf8')
    .includes("'Side Hustles',") &&
  !readFileSync('packages/knowledge-data/src/worlds-data.ts', 'utf8')
    .includes('Hard Assets'));
check('qualitative bands only, no score field in contract source',
  core.QUALITATIVE_BANDS.length === 4 &&
  !/score\s*:/.test(readFileSync('src/hard-assets-core.ts', 'utf8').replace(/score !==|scores are/g, '')));
check('validator: valid holding passes, zero/unsourced value/score refused',
  core.validateHardAssetHolding({ family: 'precious', label: '1oz gold', provenance: 'owner entry', quantity: 1, costUsd: null, valueUsd: null, authenticity: 'OWNER_REPORTED' }).ok &&
  !core.validateHardAssetHolding({ family: 'precious', label: 'x', provenance: 'y', quantity: 0 }).ok &&
  !core.validateHardAssetHolding({ family: 'precious', label: 'x', provenance: 'y', valueUsd: 100 }).ok &&
  !core.validateHardAssetHolding({ family: 'precious', label: 'x', provenance: 'y', score: 80 }).ok &&
  !core.validateHardAssetHolding({ family: 'nope', label: 'x', provenance: 'y' }).ok);
check('profits-only: UNKNOWN cost => UNKNOWN profit, never zero',
  core.assessProfit({ costUsd: null, valueUsd: 500, valueSource: 'spot' }).state === 'UNKNOWN' &&
  core.assessProfit({ costUsd: null, valueUsd: 500, valueSource: 'spot' }).profitUsd === null &&
  core.assessProfit({ costUsd: 400, valueUsd: 500, valueSource: null }).state === 'UNKNOWN' &&
  core.assessProfit({ costUsd: 400, valueUsd: 500, valueSource: 'Gold API spot' }).profitUsd === 100);
check('distribution gate: unknown blocked, excess blocked, within allowed',
  core.evaluateDistribution({ purpose: 'metal', verifiedProfitUsd: null, requestedUsd: 10 }).state === 'UNKNOWN' &&
  core.evaluateDistribution({ purpose: 'card', verifiedProfitUsd: 50, requestedUsd: 100 }).state === 'BLOCKED' &&
  core.evaluateDistribution({ purpose: 'metal', verifiedProfitUsd: 100, requestedUsd: 50 }).state === 'ALLOWED_FROM_VERIFIED_PROFITS');
check('dashboard empty = NO_DATA + UNKNOWN totals + NO_PINS',
  (() => { const d = core.hardAssetDashboard();
    return d.holdingsState === 'NO_DATA' && d.totalCostUsd === null &&
      d.totalValueUsd === null && d.pins === 'NO_PINS' && d.dealersState === 'UNKNOWN'; })());
check('dashboard partial inputs stay UNKNOWN (no silent partial sum)',
  core.hardAssetDashboard([
    { id: 'a', family: 'precious', label: 'x', quantity: 1, unit: 'oz', costUsd: 100, valueUsd: 120, valueSource: 'spot', authenticity: 'TESTED', provenance: 'owner', truthState: 'UNVERIFIED' },
    { id: 'b', family: 'gems', label: 'y', quantity: null, unit: null, costUsd: null, valueUsd: null, valueSource: null, authenticity: 'UNKNOWN', provenance: 'owner', truthState: 'UNVERIFIED' },
  ]).totalCostUsd === null);

/* dealers / authenticity / pins */
check('6 dealers named, all UNVERIFIED, terms UNKNOWN, no pins',
  core.HARD_ASSET_DEALERS.length === 6 &&
  ['APMEX', 'JM Bullion', 'SD Bullion', 'Bullion Exchanges', 'Monument Metals']
    .every((n) => core.HARD_ASSET_DEALERS.some((d) => d.name === n)) &&
  core.HARD_ASSET_DEALERS.every((d) => d.truthState === 'UNVERIFIED' &&
    d.premiumOverSpot === null && d.pin === null && /not scraped/.test(d.provenance)));
check('dealer comparison UNKNOWN terms, authenticity states complete',
  core.dealerComparison().every((r) => r.termsState === 'UNKNOWN') &&
  core.AUTHENTICITY_STATES.map((a) => a.state).join(',') ===
  'UNKNOWN,OWNER_REPORTED,DEALER_STATED,TESTED,CERTIFIED,SUSPECT');
check('pins only from sourced location',
  core.hardAssetPins().state === 'NO_PINS' &&
  core.hardAssetPins([{ ...core.HARD_ASSET_DEALERS[0],
    pin: { lat: 40.7, lon: -74, placeLabel: 'NYC', source: 'owner recorded' } }]).state === 'SOURCED_PINS');

/* coinbase prep */
check('coinbase checklist NOT_STARTED/EXISTING_ACCOUNT_CHECK, NY, profits-only, no card data',
  core.coinbasePrepSummary().state === 'EXISTING_ACCOUNT_CHECK' &&
  core.COINBASE_CARD_CHECKLIST.some((i) => i.state === 'EXISTING_ACCOUNT_CHECK') &&
  core.COINBASE_CARD_CHECKLIST.filter((i) => i.state === 'NOT_STARTED').length >= 4 &&
  /New York/.test(JSON.stringify(core.COINBASE_CARD_CHECKLIST)) &&
  /verified profits/.test(core.COINBASE_CARD_PREP_NOTE) &&
  !/\b\d{13,19}\b/.test(JSON.stringify(core.COINBASE_CARD_CHECKLIST)) &&
  readFileSync('docs/COINBASE-CARD-PREP.md', 'utf8').includes('No card data in MTI6, ever'));

/* tokenized module */
check('spot metals XAU/XAG/XPT/XPD per troy oz, HG unit UNKNOWN',
  tok.SPOT_METALS.length === 5 &&
  tok.SPOT_METALS.find((m) => m.symbol === 'HG').unit === null &&
  tok.SPOT_METALS.filter((m) => m.unit === 'USD_PER_TROY_OUNCE').length === 4);
check('spot parser: price kept, zero/missing = UNKNOWN',
  tok.parseMetalSpot('XAU', { symbol: 'XAU', name: 'Gold', price: 2400, currency: 'USD', updatedAt: 't' }).priceUsd === 2400 &&
  tok.parseMetalSpot('XAU', { price: 0 }).priceUsd === null &&
  tok.parseMetalSpot('XAU', null) === null);
check('anchors: PAXG ETH/Base/Solana + XAUT ETH/BNB sourced, KAG UNKNOWN',
  tok.tokenizedMetalById('paxg').anchors.length === 3 &&
  tok.tokenizedMetalById('paxg').anchors.every((a) => a.address) &&
  tok.tokenizedMetalById('xaut').anchors.length === 2 &&
  tok.tokenizedMetalById('kag').anchors[0].address === null &&
  /200 ounces/.test(tok.tokenizedMetalById('kag').redemptionNote));
check('premium arithmetic gated on sourced backing (KAG off)',
  tok.premiumToSpot(2424, 2400, 1).label === 'PREMIUM' &&
  Math.abs(tok.premiumToSpot(2424, 2400, 1).premiumPct - 1) < 1e-9 &&
  tok.premiumToSpot(30, 31, null) === null &&
  tok.premiumToSpot(null, 2400, 1) === null);
check('token price parsers: gateway + DefiLlama, missing = UNKNOWN',
  tok.parseGatewayMetalPrices({ prices: { 'pax-gold': { usd: 2400, change24h: 1 } } })
    .find((r) => r.tokenId === 'paxg').priceUsd === 2400 &&
  tok.parseDefiLlamaMetalPrices({ coins: { 'coingecko:tether-gold': { price: 2410 } } })
    .find((r) => r.tokenId === 'kag').priceUsd === null);
check('venue parsers + spread + USDT excluded from USD comparison',
  tok.parseCoinbasePaxg({ last: '2400' }).spreadPct === null &&
  tok.parseKrakenPaxg({ result: { PAXGUSD: { a: ['2402'], b: ['2398'], c: ['2400'] } } }).spreadPct > 0 &&
  tok.parseOkxXaut({ data: [{ last: '2410', bidPx: '2409', askPx: '2411' }] }).quoteCurrency === 'USDT' &&
  tok.compareVenues([tok.parseOkxXaut({ data: [{ last: '1', bidPx: '9999', askPx: '1' }] })]).bestBid === null);
check('bot functions: canonical role labels, prepare-only intent, no execution',
  tok.hardAssetRoleLabelsValid() &&
  tok.HARD_ASSET_BOT_FUNCTIONS.length === 8 &&
  tok.prepareTokenizedMetalIntent({ tokenId: 'paxg', side: 'BUY', amountToken: '0.1' }).execution === 'DISABLED' &&
  tok.prepareTokenizedMetalIntent({ tokenId: 'planned-gem-rwa', side: 'BUY', amountToken: '1' }) === null &&
  tok.prepareTokenizedMetalIntent({ tokenId: 'paxg', side: 'BUY', amountToken: '0' }) === null);
check('assignments default UNASSIGNED, non-canonical refused',
  Object.values(tok.emptyHardAssetAssignments()).every((a) => a.principalId === null) &&
  tok.assignHardAssetFunction(tok.emptyHardAssetAssignments(), 'watch-spot', 'star')['watch-spot'].principalId === null);
check('tokenized profits gate + exclusions NOT_CONNECTED',
  tok.evaluatePhysicalDistribution({ verifiedProfitUsd: null, requestedUsd: 10 }).state === 'UNKNOWN' &&
  tok.HARD_ASSET_EXCLUSIONS.every((x) => ['NOT_CONNECTED', 'UNKNOWN'].includes(x.state)));
check('panel mounted in EarningsWorld, doctrine doc present',
  readFileSync('src/worlds/EarningsWorld.tsx', 'utf8').includes('<HardAssetsPanel />') &&
  readFileSync('docs/HARD-ASSETS.md', 'utf8').length > 1000);

finish(report);
