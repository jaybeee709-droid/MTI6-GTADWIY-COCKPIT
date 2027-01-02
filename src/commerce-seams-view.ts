/* Commerce seams panel view-model (Lane B cycle3, 2027-01-02,
 * base b21f7fa). First panel consumer of commerce-merchant-seams
 * (zero importers before this), rendered by CommerceSeamsPanel
 * inside the real store surface (StoreOrderingPanel, lazy mount).
 *
 * Everything here is the honest unconnected state, because no
 * owner-authorized catalog/delivery provider exists today:
 * catalog NO_DATA + official-link fallback, delivery eligibility
 * NO_DATA (checked on the official site, never inferred), cart
 * fees/tax/total NO_DATA (unquoted is never 0 or estimated),
 * owner approval REQUIRED_NOT_GIVEN and, even if given, only
 * unlocks the official-site handoff. Simulation never buys:
 * converting a simulation cart or paying from simulation is
 * DENIED_SIMULATION_CANNOT_PURCHASE. Payment in MTI6 is DISABLED
 * for every actor; there is no buy/pay path to enable.
 * Pure: no fetch, no signup, no key, no wallet, no purchase. */
import {
  PAYMENT_EXECUTION,
  attemptCommerceAction,
  buildOwnerApprovalPacket,
  convertSimulationToReal,
  deliveryEligibility,
  evaluateOwnerApproval,
  resolveMerchantCatalog,
  type CartFeeLine,
} from './commerce-merchant-seams';

export const COMMERCE_SEAMS_VIEW_CAN_EXECUTE = false as const;
export const COMMERCE_SEAMS_VIEW_DATE = '2027-01-02' as const;

export interface CommerceSeamView {
  storeId: string;
  paymentExecution: typeof PAYMENT_EXECUTION;
  catalogState: string;
  catalogNote: string;
  deliveryState: string;
  deliveryNote: string;
  /** Official merchant link, or null when the merchant is
   *  unknown — a link is never invented. */
  officialUrl: string | null;
  deliveryUrl: string | null;
  officialLinkNote: string;
  fees: {
    state: string;
    subtotal: string;
    tax: string;
    deliveryFee: string;
    serviceFee: string;
    tip: string;
    grandTotal: string;
    blockers: string[];
    readyForOwnerApproval: boolean;
  };
  approval: {
    state: string;
    fingerprint: string;
    reasons: string[];
  };
  /** Action matrix verdicts, shown verbatim — never softened. */
  actions: { action: string; mode: string; state: string; note: string }[];
  simulationConversionState: string;
  canPlaceOrderInMti6: false;
  canPayInMti6: false;
  label: string;
}

const money = (m: unknown): string =>
  m === 'NO_DATA' || m == null
    ? 'NO_DATA'
    : `${(m as { amountMinor: number }).amountMinor} `
      + `${(m as { currency: string }).currency} minor units `
      + `(${(m as { source: string }).source})`;

export function buildCommerceSeamView(input: {
  storeId: string;
  lines: CartFeeLine[];
  nowIso: string;
}): CommerceSeamView {
  const { storeId, lines, nowIso } = input;
  /* No provider record is passed: none exists. Entries/verdicts
   * are never fabricated to fill the panel. */
  const catalog = resolveMerchantCatalog({ storeId, nowIso });
  const delivery = deliveryEligibility({ storeId, nowIso });
  const packet = buildOwnerApprovalPacket({ storeId, lines, nowIso });
  const approval = evaluateOwnerApproval({ packet, nowIso });
  const link = catalog.officialLink;
  const actions = [
    attemptCommerceAction({ mode: 'REAL_TRANSACTION', action: 'prepare_cart' }),
    attemptCommerceAction({ mode: 'REAL_TRANSACTION', action: 'pay' }),
    attemptCommerceAction({ mode: 'REAL_TRANSACTION', action: 'place_order' }),
    attemptCommerceAction({ mode: 'SIMULATION', action: 'pay' }),
    attemptCommerceAction({ mode: 'SIMULATION', action: 'checkout_real' }),
  ].map((a) => ({ action: a.action, mode: a.mode,
    state: a.state, note: a.note }));
  const simConversion = convertSimulationToReal({
    mode: 'SIMULATION', currency: 'SIM_CREDITS',
    lines: lines.map((l) => ({ label: l.label, qty: l.qty,
      simPriceCredits: 0 })),
  });
  return {
    storeId,
    paymentExecution: PAYMENT_EXECUTION,
    catalogState: catalog.state,
    catalogNote: catalog.state === 'NO_DATA'
      ? catalog.note
      : 'Catalog from authorized provider.',
    deliveryState: delivery.state,
    deliveryNote: delivery.state === 'NO_DATA'
      ? delivery.note
      : 'Eligibility ruled by authorized provider.',
    officialUrl: link.state === 'OFFICIAL_LINK' ? link.officialUrl : null,
    deliveryUrl: link.state === 'OFFICIAL_LINK' ? link.deliveryUrl : null,
    officialLinkNote: link.note,
    fees: {
      state: packet.review.state,
      subtotal: money(packet.review.subtotal),
      tax: money(packet.review.tax),
      deliveryFee: money(packet.review.deliveryFee),
      serviceFee: money(packet.review.serviceFee),
      tip: money(packet.review.tip),
      grandTotal: money(packet.review.grandTotal),
      blockers: packet.review.blockers,
      readyForOwnerApproval: packet.review.readyForOwnerApproval,
    },
    approval: {
      state: approval.state,
      fingerprint: packet.fingerprint,
      reasons: approval.state === 'DENIED' ? approval.reasons : [],
    },
    actions,
    simulationConversionState: simConversion.state,
    canPlaceOrderInMti6: false,
    canPayInMti6: false,
    label: `Commerce seams (${storeId}): catalog ${catalog.state} · `
      + `delivery ${delivery.state} · fees ${money(packet.review.grandTotal)} `
      + `· payment ${PAYMENT_EXECUTION} · simulation never buys · `
      + 'official site is the only checkout',
  };
}

export function commerceSeamsViewViolations(
  view?: CommerceSeamView,
): string[] {
  const v: string[] = [];
  if (COMMERCE_SEAMS_VIEW_CAN_EXECUTE !== false) v.push('execution enabled');
  if (PAYMENT_EXECUTION !== 'DISABLED') v.push('payment not DISABLED');
  if (!view) return v;
  if (view.canPayInMti6 !== false || view.canPlaceOrderInMti6 !== false) {
    v.push('panel claims order/pay capability');
  }
  if (view.simulationConversionState
    !== 'DENIED_SIMULATION_CANNOT_PURCHASE') {
    v.push('simulation conversion not denied');
  }
  const pay = view.actions.find(
    (a) => a.mode === 'REAL_TRANSACTION' && a.action === 'pay');
  if (pay?.state !== 'DISABLED') v.push('real pay not DISABLED');
  const simPay = view.actions.find(
    (a) => a.mode === 'SIMULATION' && a.action === 'pay');
  if (simPay?.state !== 'DENIED_SIMULATION_CANNOT_PURCHASE') {
    v.push('simulation pay not denied');
  }
  if (view.catalogState === 'NO_DATA' && !view.officialUrl
    && view.storeId) {
    /* Unknown merchant: no link invented is correct, not a
     * violation; known merchants are checked by tests. */
  }
  return v;
}
