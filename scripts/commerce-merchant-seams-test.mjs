// Lane I: commerce / merchant seams tests.
// Run from worktree root: node scripts/commerce-merchant-seams-test.mjs
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const m = await loadBundled('src/commerce-merchant-seams.ts', 'commerce-merchant-seams');
const stores = await loadBundled('src/store-ordering.ts', 'store-ordering-for-merchant-seams');
const { check, report } = makeChecks('commerce-merchant-seams');

const NOW = '2027-01-01T12:00:00.000Z';
const FUTURE = '2027-01-02T12:00:00.000Z';
const PAST = '2026-12-31T12:00:00.000Z';
const store = stores.REAL_STORES[0];
const authorized = (scopes, extra = {}) => ({
  providerId: 'provider-1', storeId: store.id, ownerApproved: true,
  connected: true, scopes, expiresAt: FUTURE, ...extra,
});

// --- provider seam scopes ---------------------------------------------------
check('allowed scopes are read/quote only',
  JSON.stringify([...m.PROVIDER_SEAM_SCOPES]) ===
  JSON.stringify(['catalog_read', 'eligibility_check', 'quote_totals', 'tracking_read']));
check('place_order/pay scopes are forbidden, never grantable',
  ['place_order', 'take_payment', 'charge_card'].every((s) => m.FORBIDDEN_PROVIDER_SCOPES.includes(s))
  && !m.PROVIDER_SEAM_SCOPES.some((s) => m.FORBIDDEN_PROVIDER_SCOPES.includes(s)));

const okSeam = m.evaluateProviderSeam(authorized(['catalog_read']), store.id, 'catalog_read', NOW);
check('authorized seam grants only its scopes', okSeam.state === 'AUTHORIZED_SEAM'
  && JSON.stringify(okSeam.grantedScopes) === JSON.stringify(['catalog_read']));
check('even authorized seam cannot place order or take payment',
  okSeam.canPlaceOrder === false && okSeam.canTakePayment === false
  && okSeam.paymentExecution === 'DISABLED');
check('no record denied', m.evaluateProviderSeam(undefined, store.id, 'catalog_read', NOW)
  .denialReasons.includes('NO_PROVIDER_RECORD'));
check('owner not approved denied',
  m.evaluateProviderSeam(authorized(['catalog_read'], { ownerApproved: false }), store.id, 'catalog_read', NOW)
    .denialReasons.includes('OWNER_NOT_APPROVED'));
check('not connected denied',
  m.evaluateProviderSeam(authorized(['catalog_read'], { connected: false }), store.id, 'catalog_read', NOW)
    .denialReasons.includes('NOT_CONNECTED'));
check('expired authorization denied',
  m.evaluateProviderSeam(authorized(['catalog_read'], { expiresAt: PAST }), store.id, 'catalog_read', NOW)
    .denialReasons.includes('EXPIRED_OR_NO_EXPIRY'));
check('authorization without expiry denied',
  m.evaluateProviderSeam(authorized(['catalog_read'], { expiresAt: undefined }), store.id, 'catalog_read', NOW)
    .state === 'DENIED');
check('forbidden scope in record denies whole seam',
  m.evaluateProviderSeam(authorized(['catalog_read', 'place_order']), store.id, 'catalog_read', NOW)
    .denialReasons.includes('FORBIDDEN_SCOPE'));
check('missing required scope denied',
  m.evaluateProviderSeam(authorized(['tracking_read']), store.id, 'catalog_read', NOW)
    .denialReasons.includes('MISSING_SCOPE'));
check('record for another merchant denied',
  m.evaluateProviderSeam(authorized(['catalog_read'], { storeId: 'other' }), store.id, 'catalog_read', NOW)
    .state === 'DENIED');
check('unknown merchant denied',
  m.evaluateProviderSeam(authorized(['catalog_read']), 'no-such-store', 'catalog_read', NOW)
    .denialReasons.includes('UNKNOWN_MERCHANT'));

// --- merchant catalog seam ----------------------------------------------------
const seams = m.merchantCatalogSeams();
check('catalog seams derived 1:1 from REAL_STORES', seams.length === stores.REAL_STORES.length
  && seams.every((s, i) => s.storeId === stores.REAL_STORES[i].id));
check('unconnected catalog is NO_DATA, scraping forbidden, official link present',
  seams.every((s) => s.catalog === 'NO_DATA' && s.scraping === 'FORBIDDEN'
    && s.state === 'NOT_CONNECTED' && s.officialLink.state === 'OFFICIAL_LINK'
    && s.catalogSource === 'CONNECTED_AUTHORIZED_PROVIDER_ONLY'
    && s.networkCall === 'NONE_IN_THIS_SEAM'));
check('official links cited from store-ordering, not duplicated/invented',
  seams.every((s, i) => s.officialLink.officialUrl === stores.REAL_STORES[i].officialUrl));

const entry = {
  id: 'milk', label: 'Milk', officialUrl: store.officialUrl,
  priceMinor: 399, currency: 'USD', providerQuoted: true, availability: 'IN_STOCK',
};
const unconnectedCatalog = m.resolveMerchantCatalog({ storeId: store.id, entries: [entry], nowIso: NOW });
check('catalog NO_DATA without authorized provider, supplied entries not shown',
  unconnectedCatalog.state === 'NO_DATA' && unconnectedCatalog.entries.length === 0
  && unconnectedCatalog.officialLink.state === 'OFFICIAL_LINK');
check('catalog NO_DATA when provider lacks catalog scope',
  m.resolveMerchantCatalog({ storeId: store.id, record: authorized(['tracking_read']), entries: [entry], nowIso: NOW })
    .state === 'NO_DATA');

const host = new URL(store.officialUrl).hostname;
const resolved = m.resolveMerchantCatalog({
  storeId: store.id, record: authorized(['catalog_read']), nowIso: NOW,
  entries: [
    entry,
    { id: 'sub', label: 'Subdomain ok', officialUrl: `https://shop.${host}/x`, priceMinor: 100, currency: 'USD', providerQuoted: true },
    { id: 'offhost', label: 'Off host', officialUrl: 'https://evil.example.com/x', priceMinor: 1, currency: 'USD', providerQuoted: true },
    { id: 'http', label: 'Plain http', officialUrl: `http://${host}/x` },
    { id: 'unquoted', label: 'Unquoted price', officialUrl: store.officialUrl, priceMinor: 500, currency: 'USD' },
    { id: 'badprice', label: 'Float price', officialUrl: store.officialUrl, priceMinor: 3.99, currency: 'USD', providerQuoted: true },
  ],
});
check('authorized catalog resolves', resolved.state === 'CATALOG_FROM_AUTHORIZED_PROVIDER'
  && resolved.providerId === 'provider-1');
check('provider-quoted price kept verbatim in minor units',
  resolved.entries[0].price.amountMinor === 399 && resolved.entries[0].price.source === 'PROVIDER_QUOTED'
  && resolved.entries[0].availability === 'IN_STOCK');
check('official-host subdomain entry kept', resolved.entries.some((e) => e.id === 'sub'));
check('off-host and http entries dropped',
  resolved.droppedEntries.map((d) => d.id).sort().join() === 'http,offhost');
check('unquoted price is NO_DATA, never shown as a price',
  resolved.entries.find((e) => e.id === 'unquoted').price === 'NO_DATA');
check('non-integer minor price is NO_DATA',
  resolved.entries.find((e) => e.id === 'badprice').price === 'NO_DATA');
check('unknown availability is NO_DATA',
  resolved.entries.find((e) => e.id === 'unquoted').availability === 'NO_DATA');

// --- delivery provider seam ---------------------------------------------------
const delivery = m.deliveryProviderSeams();
check('delivery seams derived 1:1, authorized-only, eligibility NO_DATA',
  delivery.length === stores.REAL_STORES.length
  && delivery.every((d) => d.authorizedOnly === true && d.eligibility === 'NO_DATA'
    && d.delivery === 'CHECK_OFFICIAL_SITE' && d.state === 'NOT_CONNECTED'));
check('eligibility NO_DATA without authorized provider even with a verdict',
  m.deliveryEligibility({ storeId: store.id, providerVerdict: 'ELIGIBLE', nowIso: NOW }).state === 'NO_DATA');
check('eligibility NO_DATA when authorized but provider has not ruled',
  m.deliveryEligibility({ storeId: store.id, record: authorized(['eligibility_check']), nowIso: NOW })
    .state === 'NO_DATA');
check('eligibility is provider verdict verbatim when authorized',
  m.deliveryEligibility({
    storeId: store.id, record: authorized(['eligibility_check']),
    providerVerdict: 'NOT_ELIGIBLE', nowIso: NOW,
  }).state === 'NOT_ELIGIBLE');

// --- cart / fees review -------------------------------------------------------
const bare = m.reviewCartFees({ storeId: store.id, lines: [{ label: 'Milk', qty: 2 }], nowIso: NOW });
check('bare review PREPARED_ONLY, all figures NO_DATA (never 0)',
  bare.state === 'PREPARED_ONLY' && bare.subtotal === 'NO_DATA' && bare.tax === 'NO_DATA'
  && bare.deliveryFee === 'NO_DATA' && bare.serviceFee === 'NO_DATA' && bare.tip === 'NO_DATA'
  && bare.totalBeforeTip === 'NO_DATA' && bare.grandTotal === 'NO_DATA');
check('bare review: approval required, cannot order/pay, official link present',
  bare.ownerApproval === 'REQUIRED_NOT_GIVEN' && bare.canPlaceOrderInMti6 === false
  && bare.canPayInMti6 === false && bare.paymentExecution === 'DISABLED'
  && bare.officialLink.state === 'OFFICIAL_LINK' && bare.readyForOwnerApproval === true);

const quotedLines = [
  { label: 'Milk', qty: 2, unitPriceMinor: 399, currency: 'USD', providerQuoted: true },
  { label: 'Eggs', qty: 1, unitPriceMinor: 549, currency: 'USD', providerQuoted: true },
];
const fullQuote = { currency: 'USD', taxMinor: 108, deliveryFeeMinor: 399, serviceFeeMinor: 150, tipMinor: 500 };
const quoted = m.reviewCartFees({
  storeId: store.id, lines: quotedLines,
  record: authorized(['quote_totals']), quote: fullQuote, nowIso: NOW,
});
check('quoted subtotal derived from provider prices (2*399+549)',
  quoted.subtotal.amountMinor === 1347 && quoted.subtotal.source === 'DERIVED_FROM_PROVIDER_QUOTE');
check('quoted fees verbatim', quoted.tax.amountMinor === 108
  && quoted.deliveryFee.amountMinor === 399 && quoted.serviceFee.amountMinor === 150
  && quoted.tip.amountMinor === 500 && quoted.tax.source === 'PROVIDER_QUOTED');
check('total before tip and grand total arithmetic',
  quoted.totalBeforeTip.amountMinor === 1347 + 108 + 399 + 150
  && quoted.grandTotal.amountMinor === 1347 + 108 + 399 + 150 + 500);

const noTip = m.reviewCartFees({
  storeId: store.id, lines: quotedLines, record: authorized(['quote_totals']),
  quote: { currency: 'USD', taxMinor: 108, deliveryFeeMinor: 399, serviceFeeMinor: 150 }, nowIso: NOW,
});
check('absent tip is NO_DATA and grand total stays NO_DATA',
  noTip.tip === 'NO_DATA' && noTip.grandTotal === 'NO_DATA'
  && noTip.totalBeforeTip.amountMinor === 2004);
const zeroTip = m.reviewCartFees({
  storeId: store.id, lines: quotedLines, record: authorized(['quote_totals']),
  quote: { ...fullQuote, tipMinor: 0 }, nowIso: NOW,
});
check('explicitly quoted 0 tip is a real 0, distinct from NO_DATA',
  zeroTip.tip.amountMinor === 0 && zeroTip.grandTotal.amountMinor === 2004);

const unauthorizedQuote = m.reviewCartFees({
  storeId: store.id, lines: quotedLines, quote: fullQuote, nowIso: NOW,
});
check('quote from unauthorized provider rejected, figures NO_DATA',
  unauthorizedQuote.quoteRejected === true && unauthorizedQuote.tax === 'NO_DATA'
  && unauthorizedQuote.subtotal === 'NO_DATA' && unauthorizedQuote.grandTotal === 'NO_DATA');

const mixedCurrency = m.reviewCartFees({
  storeId: store.id, record: authorized(['quote_totals']), quote: fullQuote, nowIso: NOW,
  lines: [...quotedLines, { label: 'Tea', qty: 1, unitPriceMinor: 300, currency: 'EUR', providerQuoted: true }],
});
check('currency-mismatched line price not honoured, subtotal NO_DATA',
  mixedCurrency.subtotal === 'NO_DATA'
  && mixedCurrency.lines[2].lineTotal === 'NO_DATA'
  && mixedCurrency.blockers.some((b) => b.includes('Tea')));

const partialFees = m.reviewCartFees({
  storeId: store.id, lines: quotedLines, record: authorized(['quote_totals']),
  quote: { currency: 'USD', taxMinor: 108 }, nowIso: NOW,
});
check('partial fee quote: missing fees NO_DATA, total NO_DATA, never estimated',
  partialFees.deliveryFee === 'NO_DATA' && partialFees.totalBeforeTip === 'NO_DATA');

const invalid = m.reviewCartFees({
  storeId: 'no-such-store', nowIso: NOW,
  lines: [{ label: '', qty: 1 }, { label: 'Milk', qty: 0 }, { label: 'Eggs', qty: 1.5 }],
});
check('invalid lines dropped, unknown merchant not ready, link NO_DATA',
  invalid.lines.length === 0 && invalid.readyForOwnerApproval === false
  && invalid.officialLink.state === 'NO_DATA');
check('empty cart not ready for approval',
  m.reviewCartFees({ storeId: store.id, lines: [], nowIso: NOW }).readyForOwnerApproval === false);

// --- simulation never buys ----------------------------------------------------
const sim = { mode: 'SIMULATION', currency: 'SIM_CREDITS', lines: [{ label: 'Sim sword', qty: 2, simPriceCredits: 50 }] };
const simOut = m.simulateCheckout(sim);
check('simulated checkout settles in sim credits only',
  simOut.state === 'SIMULATED_ONLY' && simOut.simTotalCredits === 100
  && simOut.realOrderCreated === false && simOut.realMoneyMoved === false
  && simOut.paymentExecution === 'DISABLED');
const converted = m.convertSimulationToReal(sim);
check('simulation-to-real conversion denied, labels only as shopping list',
  converted.state === 'DENIED_SIMULATION_CANNOT_PURCHASE'
  && converted.realOrderCreated === false
  && JSON.stringify(converted.labelsAsShoppingList) === JSON.stringify(['Sim sword']));

for (const action of ['place_order', 'pay', 'checkout_real']) {
  check(`simulation ${action} denied`,
    m.attemptCommerceAction({ mode: 'SIMULATION', action }).state === 'DENIED_SIMULATION_CANNOT_PURCHASE');
  check(`real-transaction ${action} DISABLED in MTI6`,
    m.attemptCommerceAction({ mode: 'REAL_TRANSACTION', action }).state === 'DISABLED');
  check(`live-tracking ${action} DISABLED in MTI6`,
    m.attemptCommerceAction({ mode: 'LIVE_TRACKING', action }).state === 'DISABLED');
}
check('prepare actions allowed prepare-only in real lane',
  ['prepare_cart', 'review_fees', 'present_official_link'].every((action) =>
    m.attemptCommerceAction({ mode: 'REAL_TRANSACTION', action }).state === 'ALLOWED_PREPARE_ONLY'));
check('prepare actions denied in simulation lane',
  m.attemptCommerceAction({ mode: 'SIMULATION', action: 'prepare_cart' }).state === 'DENIED_WRONG_MODE');
check('tracking read needs authorized LIVE_TRACKING lane',
  m.attemptCommerceAction({ mode: 'LIVE_TRACKING', action: 'read_tracking', trackingAuthorized: true })
    .state === 'ALLOWED_READ_ONLY'
  && m.attemptCommerceAction({ mode: 'LIVE_TRACKING', action: 'read_tracking' }).state === 'NO_DATA'
  && m.attemptCommerceAction({ mode: 'REAL_TRANSACTION', action: 'read_tracking', trackingAuthorized: true })
    .state === 'NO_DATA');

// --- owner approval packet ----------------------------------------------------
const packet = m.buildOwnerApprovalPacket({
  storeId: store.id, lines: quotedLines,
  record: authorized(['quote_totals']), quote: fullQuote, nowIso: NOW,
});
check('packet reuses prepare-only review, approval not given, payment disabled',
  packet.preparedReviewState === 'PREPARED_ONLY'
  && packet.ownerApproval === 'REQUIRED_NOT_GIVEN'
  && packet.canPayInMti6 === false && packet.paymentExecution === 'DISABLED'
  && packet.review.grandTotal.amountMinor === 2504);
check('fingerprint stable for same cart, changes when cart changes',
  m.cartFingerprint(store.id, quotedLines, fullQuote) === packet.fingerprint
  && m.cartFingerprint(store.id, [{ ...quotedLines[0], qty: 3 }, quotedLines[1]], fullQuote) !== packet.fingerprint
  && m.cartFingerprint(store.id, [...quotedLines].reverse(), fullQuote) === packet.fingerprint);

const approved = m.evaluateOwnerApproval({
  packet, nowIso: NOW,
  approval: { approvedBy: 'OWNER', fingerprint: packet.fingerprint, expiresAt: FUTURE },
});
check('owner approval unlocks official-site handoff only, payment still DISABLED',
  approved.state === 'APPROVED_FOR_OFFICIAL_SITE_HANDOFF'
  && approved.nextStep === 'OPEN_OFFICIAL_LINK_OWNER_PAYS_THERE'
  && approved.canPayInMti6 === false && approved.canPlaceOrderInMti6 === false
  && approved.paymentExecution === 'DISABLED'
  && approved.officialLink.state === 'OFFICIAL_LINK');
for (const actor of ['STAR', 'TRIBE', 'MERCHANT_PROVIDER']) {
  check(`${actor} cannot approve`,
    m.evaluateOwnerApproval({
      packet, nowIso: NOW,
      approval: { approvedBy: actor, fingerprint: packet.fingerprint, expiresAt: FUTURE },
    }).state === 'DENIED');
}
check('stale fingerprint (cart changed) denied',
  m.evaluateOwnerApproval({
    packet, nowIso: NOW,
    approval: { approvedBy: 'OWNER', fingerprint: 'cart-00000000', expiresAt: FUTURE },
  }).state === 'DENIED');
check('expired approval denied',
  m.evaluateOwnerApproval({
    packet, nowIso: NOW,
    approval: { approvedBy: 'OWNER', fingerprint: packet.fingerprint, expiresAt: PAST },
  }).state === 'DENIED');
check('no approval on record denied',
  m.evaluateOwnerApproval({ packet, nowIso: NOW }).state === 'DENIED');
const emptyPacket = m.buildOwnerApprovalPacket({ storeId: store.id, lines: [], nowIso: NOW });
check('empty cart cannot be approved even by owner',
  m.evaluateOwnerApproval({
    packet: emptyPacket, nowIso: NOW,
    approval: { approvedBy: 'OWNER', fingerprint: emptyPacket.fingerprint, expiresAt: FUTURE },
  }).state === 'DENIED');

check('validateCommerceMerchantSeams clean', m.validateCommerceMerchantSeams().length === 0,
  m.validateCommerceMerchantSeams().join(','));
check('PAYMENT_EXECUTION DISABLED', m.PAYMENT_EXECUTION === 'DISABLED');

finish(report());
