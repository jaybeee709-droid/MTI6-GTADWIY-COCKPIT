/* Mining catalogueId refs test. Run: node scripts/mining-catalogue-refs-test.mjs */
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const C = await loadBundled('src/mining-catalogue.ts', 'mining-catalogue');
const E = await loadBundled('src/earning-sources.ts', 'earning-sources');
const G = await loadBundled('src/mining-gift-discovery.ts', 'mining-gift-discovery');
const S = await loadBundled('src/mining-sources.ts', 'mining-sources');
const { check, report } = makeChecks('Mining Catalogue Refs');

const DUP13 = ['nicehash','kryptex','unmineable','salad','honeygain','pi-network','brave-rewards','cointiply','faucetpay','freecash','swagbucks','mistplay','fetch'];
check('counts 101/16/67 (kashkick catalogue row added wave5 EARNING-8)', E.EARNING_SOURCES.length === 101 && G.MINING_GIFT_ENTRIES.length === 16 && S.MINING_SOURCES.length === 67);
check('13 dup ids canonical in earning (catalogueId===id)', DUP13.every(id => E.EARNING_SOURCES.find(s => s.id === id)?.catalogueId === id));
check('freebitcoin canonical in earning', E.EARNING_SOURCES.find(s => s.id === 'freebitcoin')?.catalogueId === 'freebitcoin');
check('non-duplicated earning rows carry no catalogueId', E.EARNING_SOURCES.filter(s => s.catalogueId).length === 15);
check('every gift entry references a catalogueId', G.MINING_GIFT_ENTRIES.every(e => typeof e.catalogueId === 'string' && e.catalogueId.length > 0));
check('gift dup13 reference earning canonical', DUP13.every(id => G.MINING_GIFT_ENTRIES.find(e => e.id === id)?.catalogueId === id));
check('freebitcoin-closed resolves to freebitcoin', G.MINING_GIFT_ENTRIES.find(e => e.id === 'freebitcoin-closed')?.catalogueId === 'freebitcoin');
check('gift-only rollercoin self-home; kashkick now resolves earning+gift (EARNING-8 row)',
  G.MINING_GIFT_ENTRIES.find(e => e.id === 'rollercoin')?.catalogueId === 'rollercoin'
  && C.resolveCatalogueId('kashkick').earning?.id === 'kashkick'
  && C.resolveCatalogueId('kashkick').gift?.id === 'kashkick');
const apps = S.MINING_SOURCES.filter(s => s.kind === 'MINING_APP');
check('14 MINING_APP rows all carry catalogueId', apps.length === 14 && apps.every(s => s.catalogueId));
check('app surfaces reference bare catalogue ids', apps.filter(s => s.id.endsWith('-app')).every(s => s.catalogueId === s.id.slice(0, -4)));
check('miningrigrentals sole copy self-refs, not lost', S.MINING_SOURCES.find(s => s.id === 'miningrigrentals')?.catalogueId === 'miningrigrentals');
check('api/pool facets reference entity, keep own ids', S.MINING_SOURCES.find(s => s.id === 'nicehash-api')?.catalogueId === 'nicehash'
  && S.MINING_SOURCES.find(s => s.id === 'kryptex-pool')?.catalogueId === 'kryptex'
  && S.MINING_SOURCES.find(s => s.id === 'hiveon-pool')?.catalogueId === 'hive-os');
check('every referenced catalogueId resolves somewhere', C.allCatalogueIds().every(id => {
  const r = C.resolveCatalogueId(id);
  return r.earning || r.gift || r.surfaces.length > 0;
}));
check('dup13 resolve earning+gift together', DUP13.every(id => { const r = C.resolveCatalogueId(id); return r.earning && r.gift; }));
check('nicehash surfaces = app + api facets', C.resolveCatalogueId('nicehash').surfaces.map(s => s.id).sort().join(',') === 'nicehash-api,nicehash-app');
check('no data loss: unmineable eligibility + probe facts kept', G.MINING_GIFT_ENTRIES.find(e => e.id === 'unmineable')?.ownerEligibility === 'REPORTED_EXCLUDED_US'
  && S.MINING_SOURCES.find(s => s.id === 'unmineable-app')?.risk.includes('exclude US'));
report();
