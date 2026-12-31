// Lane C: Real-World Commerce seam tests.
// Run from worktree root: node scripts/world-reality-commerce-test.mjs
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const m = await loadBundled('src/world-reality-commerce.ts', 'world-reality-commerce');
const stores = await loadBundled('src/store-ordering.ts', 'store-ordering-for-commerce');
const { check, report } = makeChecks('world-reality-commerce');

// Three-way separation
check('exactly 3 commerce modes', m.COMMERCE_MODES.length === 3);
check('mode ids are LIVE_TRACKING/SIMULATION/REAL_TRANSACTION',
  JSON.stringify(m.COMMERCE_MODES.map((x) => x.id)) === JSON.stringify(['LIVE_TRACKING', 'SIMULATION', 'REAL_TRANSACTION']));
check('no mode may take payment in MTI6', m.COMMERCE_MODES.every((x) => x.mayTakePayment === false));
check('only REAL_TRANSACTION may create a real order',
  m.COMMERCE_MODES.filter((x) => x.mayCreateRealOrder).map((x) => x.id).join() === 'REAL_TRANSACTION');
check('each mode never labelled as the other two',
  m.COMMERCE_MODES.every((x) => x.neverLabelledAs.length === 2 && !x.neverLabelledAs.includes(x.id)));
check('mixed labels denied', m.classifyCommerceSurface(['SIMULATION', 'REAL_TRANSACTION']).state === 'DENIED_MIXED_LABELS');
check('mixed tracking+transaction denied', m.classifyCommerceSurface(['LIVE_TRACKING', 'REAL_TRANSACTION']).state === 'DENIED_MIXED_LABELS');
check('single label ok', m.classifyCommerceSurface(['SIMULATION']).state === 'OK');
check('empty label denied', m.classifyCommerceSurface([]).state === 'DENIED_MIXED_LABELS');

// Merchant categories
check('exactly 6 merchant categories', m.MERCHANT_CATEGORIES.length === 6);
check('categories are restaurants/grocery/pharmacy/clothing/electronics/hardware',
  JSON.stringify(m.MERCHANT_CATEGORIES.map((c) => c.id)) ===
  JSON.stringify(['restaurants', 'grocery', 'pharmacy', 'clothing', 'electronics', 'hardware']));
check('unconnected catalog is NO_DATA for every category',
  m.MERCHANT_CATEGORIES.every((c) => c.unconnectedState === 'NO_DATA' && c.catalogSource === 'CONNECTED_PROVIDER_ONLY'));

// Reuse of store-ordering, no duplicate stores
const merchants = m.commerceMerchants();
check('merchants derived 1:1 from REAL_STORES', merchants.length === stores.REAL_STORES.length);
check('merchant ids match REAL_STORES exactly',
  merchants.every((x, i) => x.storeId === stores.REAL_STORES[i].id));
check('official urls cited from store-ordering',
  merchants.every((x, i) => x.officialUrl === stores.REAL_STORES[i].officialUrl && x.deliveryUrl === stores.REAL_STORES[i].deliveryUrl));
check('all merchants NOT_CONNECTED real-transaction lane',
  merchants.every((x) => x.state === 'NOT_CONNECTED' && x.mode === 'REAL_TRANSACTION'));
check('pharmacy merchants categorized', merchants.filter((x) => x.category === 'pharmacy').length === 2);
check('general stores not guessed into a category',
  merchants.filter((x) => x.category === 'NO_DATA').length >= 1);

// Official-link fallback
const link = m.officialLinkFallback(stores.REAL_STORES[0].id);
check('official-link fallback returns cited https link',
  link.state === 'OFFICIAL_LINK' && link.officialUrl === stores.REAL_STORES[0].officialUrl);
check('unknown merchant link is NO_DATA, never invented', m.officialLinkFallback('nope').state === 'NO_DATA');

// 10-step order flow
check('exactly 10 order steps', m.ORDER_FLOW.length === 10);
check('steps sequential 1..10', m.ORDER_FLOW.every((s, i) => s.step === i + 1));
check('step ids in specified order',
  JSON.stringify(m.ORDER_FLOW.map((s) => s.id)) === JSON.stringify([
    'select_merchant', 'business_info', 'order_real', 'menu_or_catalog', 'cart',
    'address_eligibility', 'review_totals', 'owner_approval',
    'merchant_confirmation', 'delivery_tracking']));
check('menu/catalog step NO_DATA unconnected', m.ORDER_FLOW[3].unconnectedState === 'NO_DATA');
check('address eligibility NO_DATA unconnected', m.ORDER_FLOW[5].unconnectedState === 'NO_DATA');
check('review totals NO_DATA unconnected', m.ORDER_FLOW[6].unconnectedState === 'NO_DATA');
check('owner approval step actor is OWNER', m.ORDER_FLOW[7].actor === 'OWNER');
check('confirmation step actor is provider only', m.ORDER_FLOW[8].actor === 'MERCHANT_PROVIDER');
check('tracking step is LIVE_TRACKING by provider',
  m.ORDER_FLOW[9].mode === 'LIVE_TRACKING' && m.ORDER_FLOW[9].actor === 'MERCHANT_PROVIDER');
check('steps 1-9 are REAL_TRANSACTION lane', m.ORDER_FLOW.slice(0, 9).every((s) => s.mode === 'REAL_TRANSACTION'));

// Prepare-only cart review
const cart = stores.addToCart([], stores.REAL_STORES[0].id, 'Milk');
const review = m.buildCartReview(cart, stores.REAL_STORES[0].id);
check('cart review PREPARED_ONLY', review.state === 'PREPARED_ONLY' && review.mode === 'REAL_TRANSACTION');
check('cart review reuses prepareOrder', review.prepared.state === 'PREPARED' && review.prepared.items[0]?.label === 'Milk');
check('price/tax/fees/total all NO_DATA, never invented',
  review.price === 'NO_DATA' && review.tax === 'NO_DATA' && review.fees === 'NO_DATA' && review.total === 'NO_DATA');
check('menu + eligibility + confirmation + tracking NO_DATA',
  review.menuOrCatalog === 'NO_DATA' && review.addressEligibility === 'NO_DATA'
  && review.merchantConfirmation === 'NO_DATA' && review.deliveryTracking === 'NO_DATA');
check('owner approval required, not given', review.ownerApproval === 'REQUIRED_NOT_GIVEN');
check('cannot place order or pay in MTI6', review.canPlaceOrderInMti6 === false && review.canPayInMti6 === false);
check('cart review carries official-link fallback', review.officialLink.state === 'OFFICIAL_LINK');
check('simulation cannot build real cart review',
  m.buildCartReview(cart, stores.REAL_STORES[0].id, 'SIMULATION').state === 'DENIED_WRONG_MODE');
check('live tracking cannot build real cart review',
  m.buildCartReview(cart, stores.REAL_STORES[0].id, 'LIVE_TRACKING').state === 'DENIED_WRONG_MODE');

// Guards
check('payment execution DISABLED', m.PAYMENT_EXECUTION === 'DISABLED');
check('payment attempt disabled even for owner real transaction',
  m.attemptPaymentExecution('REAL_TRANSACTION', 'OWNER').state === 'DISABLED');
check('payment attempt disabled for simulation',
  m.attemptPaymentExecution('SIMULATION', 'STAR').state === 'DISABLED');
check('simulated gameplay purchase guard denies checkout',
  m.guardSimulatedGameplay('checkout').state === 'DENIED_SIMULATION_CANNOT_PURCHASE');
check('simulated gameplay guard denies buy/pay/place_order',
  ['buy', 'pay', 'place_order'].every((a) => m.guardSimulatedGameplay(a).state === 'DENIED_SIMULATION_CANNOT_PURCHASE'));

// Confirmation / tracking provenance
check('confirmation NO_DATA without provider', m.merchantConfirmation({}).state === 'NO_DATA');
check('confirmation NO_DATA with id but no provider',
  m.merchantConfirmation({ providerConfirmationId: 'x' }).state === 'NO_DATA');
check('confirmation only from provider record',
  m.merchantConfirmation({ providerId: 'p', providerConfirmationId: 'c1' }).state === 'CONFIRMED_BY_PROVIDER');
check('tracking NO_DATA unauthorized',
  m.deliveryTracking({ providerId: 'p', providerTrackingRef: 't' }).state === 'NO_DATA');
check('tracking NO_DATA without ref',
  m.deliveryTracking({ providerId: 'p', authorized: true }).state === 'NO_DATA');
const track = m.deliveryTracking({ providerId: 'p', authorized: true, providerTrackingRef: 't1' });
check('authorized provider tracking labelled LIVE_TRACKING',
  track.state === 'TRACKING_BY_PROVIDER' && track.mode === 'LIVE_TRACKING');

// Roles
check('STAR assembles', m.COMMERCE_ROLES.STAR.includes('assemble_cart_review'));
check('Tribe compares and explains',
  m.COMMERCE_ROLES.TRIBE.includes('compare_merchants') && m.COMMERCE_ROLES.TRIBE.includes('explain_totals_or_no_data'));
check('owner holds final approval', m.COMMERCE_ROLES.OWNER.includes('final_approval'));
check('STAR/Tribe cannot approve or pay',
  ![...m.COMMERCE_ROLES.STAR, ...m.COMMERCE_ROLES.TRIBE].some((r) => r.includes('approval') || r.includes('pay')));

check('validateWorldRealityCommerce clean', m.validateWorldRealityCommerce().length === 0,
  m.validateWorldRealityCommerce().join(','));

finish(report());
