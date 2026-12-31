// Real-World Commerce seam (Lane C, Dec 30 2026).
//
// Three realities, never mixed labels:
//   LIVE_TRACKING    — watching an authorized provider's delivery/order state.
//   SIMULATION       — in-world gameplay / paper commerce. Fun, not real.
//   REAL_TRANSACTION — a real merchant order the owner may approve.
//
// MTI6 is PREPARE-ONLY here: it assembles and explains a cart review and
// hands the owner the merchant's official link. Payment execution is
// DISABLED in MTI6, simulated gameplay can never trigger a purchase, and
// no price/tax/fee/eligibility/confirmation/tracking value is ever
// invented — unconnected means NO_DATA, in those words.
//
// Store directory is NOT duplicated: merchants are derived from the
// existing prepare-only official-link registry in ./store-ordering
// (REAL_STORES / prepareOrder), cited and reused as the single source.

import { REAL_STORES, prepareOrder, type CartItem, type PreparedOrder } from './store-ordering';

export type CommerceMode = 'LIVE_TRACKING' | 'SIMULATION' | 'REAL_TRANSACTION';
export type NoData = 'NO_DATA';

export interface CommerceModeRule {
  id: CommerceMode;
  label: string;
  meaning: string;
  mayCreateRealOrder: boolean;
  mayTakePayment: boolean;
  neverLabelledAs: CommerceMode[];
}

export const COMMERCE_MODES: CommerceModeRule[] = [
  {
    id: 'LIVE_TRACKING',
    label: 'Live tracking',
    meaning: 'Read-only view of an order/delivery state reported by an authorized provider.',
    mayCreateRealOrder: false,
    mayTakePayment: false,
    neverLabelledAs: ['SIMULATION', 'REAL_TRANSACTION'],
  },
  {
    id: 'SIMULATION',
    label: 'Simulation',
    meaning: 'In-world gameplay commerce (Free Roam shops, paper carts). No real merchant, no real money.',
    mayCreateRealOrder: false,
    mayTakePayment: false,
    neverLabelledAs: ['LIVE_TRACKING', 'REAL_TRANSACTION'],
  },
  {
    id: 'REAL_TRANSACTION',
    label: 'Real transaction',
    meaning: 'A real merchant order, prepared in MTI6 and approved/paid by the owner on the official site.',
    mayCreateRealOrder: true,
    mayTakePayment: false, // payment itself stays on the merchant's official site
    neverLabelledAs: ['LIVE_TRACKING', 'SIMULATION'],
  },
];

/** A surface carrying more than one reality label is denied, not relabelled. */
export function classifyCommerceSurface(
  modes: CommerceMode[],
): { state: 'OK'; mode: CommerceMode } | { state: 'DENIED_MIXED_LABELS'; modes: CommerceMode[] } {
  const unique = [...new Set(modes)];
  if (unique.length !== 1) return { state: 'DENIED_MIXED_LABELS', modes: unique };
  return { state: 'OK', mode: unique[0] };
}

// ---------------------------------------------------------------- merchants

export type MerchantCategoryId =
  | 'restaurants' | 'grocery' | 'pharmacy' | 'clothing' | 'electronics' | 'hardware';

export interface MerchantCategory {
  id: MerchantCategoryId;
  label: string;
  /** Catalog/menu data exists only from a connected authorized provider. */
  catalogSource: 'CONNECTED_PROVIDER_ONLY';
  unconnectedState: NoData;
}

export const MERCHANT_CATEGORIES: MerchantCategory[] = [
  { id: 'restaurants', label: 'Restaurants', catalogSource: 'CONNECTED_PROVIDER_ONLY', unconnectedState: 'NO_DATA' },
  { id: 'grocery', label: 'Grocery', catalogSource: 'CONNECTED_PROVIDER_ONLY', unconnectedState: 'NO_DATA' },
  { id: 'pharmacy', label: 'Pharmacy', catalogSource: 'CONNECTED_PROVIDER_ONLY', unconnectedState: 'NO_DATA' },
  { id: 'clothing', label: 'Clothing', catalogSource: 'CONNECTED_PROVIDER_ONLY', unconnectedState: 'NO_DATA' },
  { id: 'electronics', label: 'Electronics', catalogSource: 'CONNECTED_PROVIDER_ONLY', unconnectedState: 'NO_DATA' },
  { id: 'hardware', label: 'Hardware', catalogSource: 'CONNECTED_PROVIDER_ONLY', unconnectedState: 'NO_DATA' },
];

export interface CommerceMerchant {
  storeId: string; // id from store-ordering REAL_STORES — reused, not redefined
  label: string;
  category: MerchantCategoryId | NoData;
  officialUrl: string; // cited from store-ordering, the single source
  deliveryUrl: string;
  state: 'NOT_CONNECTED';
  mode: 'REAL_TRANSACTION';
}

function categoryForKind(kind: string): MerchantCategoryId | NoData {
  const k = kind.toLowerCase();
  if (k.includes('general')) return 'NO_DATA'; // spans categories; never guessed into one
  if (k.includes('pharmacy')) return 'pharmacy';
  if (k.includes('food')) return 'restaurants';
  if (k.includes('grocer')) return 'grocery';
  return 'NO_DATA'; // general stores span categories; never guessed into one
}

/** Merchant directory derived 1:1 from store-ordering — no duplicate stores. */
export function commerceMerchants(): CommerceMerchant[] {
  return REAL_STORES.map((s) => ({
    storeId: s.id,
    label: s.label,
    category: categoryForKind(s.kind),
    officialUrl: s.officialUrl,
    deliveryUrl: s.deliveryUrl,
    state: 'NOT_CONNECTED',
    mode: 'REAL_TRANSACTION',
  }));
}

/** Official-link fallback: the honest path when no provider is connected. */
export function officialLinkFallback(storeId: string):
  | { state: 'OFFICIAL_LINK'; storeId: string; officialUrl: string; deliveryUrl: string; note: string }
  | { state: NoData; storeId: string; note: string } {
  const store = REAL_STORES.find((s) => s.id === storeId);
  if (!store) {
    return { state: 'NO_DATA', storeId, note: 'Unknown merchant — no official link is invented.' };
  }
  return {
    state: 'OFFICIAL_LINK',
    storeId: store.id,
    officialUrl: store.officialUrl,
    deliveryUrl: store.deliveryUrl,
    note: 'Owner approves and pays on the merchant official site. MTI6 places no order and takes no payment.',
  };
}

// ---------------------------------------------------------------- order flow

export type OrderStepId =
  | 'select_merchant' | 'business_info' | 'order_real' | 'menu_or_catalog'
  | 'cart' | 'address_eligibility' | 'review_totals' | 'owner_approval'
  | 'merchant_confirmation' | 'delivery_tracking';

export interface OrderStep {
  step: number;
  id: OrderStepId;
  label: string;
  mode: CommerceMode;
  actor: 'OWNER' | 'STAR' | 'TRIBE' | 'MERCHANT_PROVIDER';
  gate: string;
  unconnectedState: NoData | 'NOT_CONNECTED' | 'PREPARED_ONLY';
}

export const ORDER_FLOW: OrderStep[] = [
  { step: 1, id: 'select_merchant', label: 'Select a real merchant', mode: 'REAL_TRANSACTION', actor: 'OWNER', gate: 'Merchant must come from the store-ordering registry or a connected provider.', unconnectedState: 'NOT_CONNECTED' },
  { step: 2, id: 'business_info', label: 'Business info (hours, address, delivery area)', mode: 'REAL_TRANSACTION', actor: 'STAR', gate: 'Provider/official-site facts only; never invented.', unconnectedState: 'NO_DATA' },
  { step: 3, id: 'order_real', label: 'Order Real — enter the real-transaction lane', mode: 'REAL_TRANSACTION', actor: 'OWNER', gate: 'Explicit owner choice; simulation surfaces cannot enter this lane.', unconnectedState: 'PREPARED_ONLY' },
  { step: 4, id: 'menu_or_catalog', label: 'Menu / catalog', mode: 'REAL_TRANSACTION', actor: 'STAR', gate: 'Shown only when a provider is connected; otherwise NO_DATA + official link.', unconnectedState: 'NO_DATA' },
  { step: 5, id: 'cart', label: 'Cart (prepare-only)', mode: 'REAL_TRANSACTION', actor: 'STAR', gate: 'MTI6 assembles the cart review; it does not submit it.', unconnectedState: 'PREPARED_ONLY' },
  { step: 6, id: 'address_eligibility', label: 'Delivery-address eligibility check', mode: 'REAL_TRANSACTION', actor: 'MERCHANT_PROVIDER', gate: 'Only the merchant/provider can rule an address eligible.', unconnectedState: 'NO_DATA' },
  { step: 7, id: 'review_totals', label: 'Review price, tax and fees', mode: 'REAL_TRANSACTION', actor: 'TRIBE', gate: 'Provider-quoted figures verbatim, or NO_DATA — never estimated or invented.', unconnectedState: 'NO_DATA' },
  { step: 8, id: 'owner_approval', label: 'Owner approval gate', mode: 'REAL_TRANSACTION', actor: 'OWNER', gate: 'Final approval is the owner alone; STAR/Tribe assemble, compare and explain only.', unconnectedState: 'PREPARED_ONLY' },
  { step: 9, id: 'merchant_confirmation', label: 'Merchant confirmation', mode: 'REAL_TRANSACTION', actor: 'MERCHANT_PROVIDER', gate: 'Confirmation exists only when the provider issues it; MTI6 never fabricates one.', unconnectedState: 'NO_DATA' },
  { step: 10, id: 'delivery_tracking', label: 'Delivery tracking', mode: 'LIVE_TRACKING', actor: 'MERCHANT_PROVIDER', gate: 'Authorized provider tracking only, labelled LIVE_TRACKING — never simulation, never a new transaction.', unconnectedState: 'NO_DATA' },
];

// ---------------------------------------------------------------- roles

export const COMMERCE_ROLES = {
  STAR: ['assemble_cart_review', 'fetch_connected_catalog', 'present_official_link'],
  TRIBE: ['compare_merchants', 'explain_totals_or_no_data', 'flag_missing_data'],
  OWNER: ['select_merchant', 'order_real', 'final_approval', 'pay_on_official_site'],
  MERCHANT_PROVIDER: ['quote_totals', 'rule_address_eligibility', 'confirm_order', 'report_tracking'],
} as const;

export const PAYMENT_EXECUTION = 'DISABLED' as const;

// ------------------------------------------------------- prepare-only review

export interface CartReview {
  mode: 'REAL_TRANSACTION';
  state: 'PREPARED_ONLY';
  storeId: string;
  prepared: PreparedOrder; // reused from store-ordering
  menuOrCatalog: NoData; // no connected provider in this seam
  addressEligibility: NoData;
  price: NoData;
  tax: NoData;
  fees: NoData;
  total: NoData;
  ownerApproval: 'REQUIRED_NOT_GIVEN';
  merchantConfirmation: NoData;
  deliveryTracking: NoData;
  paymentExecution: typeof PAYMENT_EXECUTION;
  canPlaceOrderInMti6: false;
  canPayInMti6: false;
  officialLink: ReturnType<typeof officialLinkFallback>;
  note: string;
}

/**
 * Build a prepare-only cart review. Only the REAL_TRANSACTION lane may
 * build one; a SIMULATION or LIVE_TRACKING surface is denied outright so
 * gameplay can never slide into a purchase.
 */
export function buildCartReview(
  cart: CartItem[],
  storeId: string,
  mode: CommerceMode = 'REAL_TRANSACTION',
): CartReview | { state: 'DENIED_WRONG_MODE'; mode: CommerceMode; note: string } {
  if (mode !== 'REAL_TRANSACTION') {
    return {
      state: 'DENIED_WRONG_MODE',
      mode,
      note: `${mode} can never build a real cart review or trigger a purchase.`,
    };
  }
  return {
    mode: 'REAL_TRANSACTION',
    state: 'PREPARED_ONLY',
    storeId,
    prepared: prepareOrder(cart, storeId),
    menuOrCatalog: 'NO_DATA',
    addressEligibility: 'NO_DATA',
    price: 'NO_DATA',
    tax: 'NO_DATA',
    fees: 'NO_DATA',
    total: 'NO_DATA',
    ownerApproval: 'REQUIRED_NOT_GIVEN',
    merchantConfirmation: 'NO_DATA',
    deliveryTracking: 'NO_DATA',
    paymentExecution: PAYMENT_EXECUTION,
    canPlaceOrderInMti6: false,
    canPayInMti6: false,
    officialLink: officialLinkFallback(storeId),
    note: 'Prepared review only. Price/tax/fees, eligibility, confirmation and tracking are NO_DATA until a connected provider reports them; owner approves and pays on the official site.',
  };
}

// ------------------------------------------------------------------- guards

/** Simulated gameplay can never trigger a purchase — hard guard, no exceptions. */
export function guardSimulatedGameplay(action: string): { state: 'DENIED_SIMULATION_CANNOT_PURCHASE'; action: string; paymentExecution: typeof PAYMENT_EXECUTION } {
  return { state: 'DENIED_SIMULATION_CANNOT_PURCHASE', action, paymentExecution: PAYMENT_EXECUTION };
}

/** Payment execution inside MTI6 is disabled for every mode and actor. */
export function attemptPaymentExecution(mode: CommerceMode, actor: string): { state: 'DISABLED'; mode: CommerceMode; actor: string; note: string } {
  return {
    state: 'DISABLED',
    mode,
    actor,
    note: 'Payment execution is DISABLED in MTI6. The owner pays on the merchant official site after final approval.',
  };
}

/** Merchant confirmation only from the provider; anything else is NO_DATA. */
export function merchantConfirmation(input: { providerId?: string; providerConfirmationId?: string }):
  | { state: 'CONFIRMED_BY_PROVIDER'; providerId: string; providerConfirmationId: string }
  | { state: NoData; note: string } {
  if (!input.providerId || !input.providerConfirmationId) {
    return { state: 'NO_DATA', note: 'No provider confirmation on record — MTI6 never fabricates one.' };
  }
  return { state: 'CONFIRMED_BY_PROVIDER', providerId: input.providerId, providerConfirmationId: input.providerConfirmationId };
}

/** Delivery tracking only from an authorized provider, labelled LIVE_TRACKING. */
export function deliveryTracking(input: { providerId?: string; authorized?: boolean; providerTrackingRef?: string }):
  | { state: 'TRACKING_BY_PROVIDER'; mode: 'LIVE_TRACKING'; providerId: string; providerTrackingRef: string }
  | { state: NoData; mode: 'LIVE_TRACKING'; note: string } {
  if (!input.authorized || !input.providerId || !input.providerTrackingRef) {
    return { state: 'NO_DATA', mode: 'LIVE_TRACKING', note: 'Tracking requires an authorized provider reference; otherwise NO_DATA.' };
  }
  return { state: 'TRACKING_BY_PROVIDER', mode: 'LIVE_TRACKING', providerId: input.providerId, providerTrackingRef: input.providerTrackingRef };
}

// ---------------------------------------------------------------- validation

export function validateWorldRealityCommerce(): string[] {
  const e: string[] = [];
  const modeIds = COMMERCE_MODES.map((m) => m.id);
  if (COMMERCE_MODES.length !== 3 || new Set(modeIds).size !== 3) e.push('three modes');
  if (!COMMERCE_MODES.every((m) => m.neverLabelledAs.length === 2 && !m.neverLabelledAs.includes(m.id))) e.push('mode separation');
  if (!COMMERCE_MODES.every((m) => m.mayTakePayment === false)) e.push('no mode takes payment in MTI6');
  if (classifyCommerceSurface(['SIMULATION', 'REAL_TRANSACTION']).state !== 'DENIED_MIXED_LABELS') e.push('mixed labels denied');
  if (MERCHANT_CATEGORIES.length !== 6 || new Set(MERCHANT_CATEGORIES.map((c) => c.id)).size !== 6) e.push('six categories');
  if (!MERCHANT_CATEGORIES.every((c) => c.unconnectedState === 'NO_DATA')) e.push('category NO_DATA');
  const merchants = commerceMerchants();
  if (merchants.length !== REAL_STORES.length) e.push('merchants derived 1:1 from store-ordering');
  if (!merchants.every((m, i) => m.storeId === REAL_STORES[i].id && m.officialUrl === REAL_STORES[i].officialUrl)) e.push('official links cited, not duplicated');
  if (ORDER_FLOW.length !== 10 || !ORDER_FLOW.every((s, i) => s.step === i + 1)) e.push('ten sequential steps');
  if (new Set(ORDER_FLOW.map((s) => s.id)).size !== 10) e.push('unique step ids');
  if (ORDER_FLOW[7].actor !== 'OWNER') e.push('step 8 owner approval');
  if (ORDER_FLOW[8].actor !== 'MERCHANT_PROVIDER') e.push('step 9 provider confirmation');
  if (ORDER_FLOW[9].mode !== 'LIVE_TRACKING' || ORDER_FLOW[9].actor !== 'MERCHANT_PROVIDER') e.push('step 10 authorized tracking');
  if (PAYMENT_EXECUTION !== 'DISABLED') e.push('payment disabled');
  const review = buildCartReview([], REAL_STORES[0].id);
  if (!('state' in review) || review.state !== 'PREPARED_ONLY') e.push('cart review prepared only');
  else if (review.total !== 'NO_DATA' || review.tax !== 'NO_DATA' || review.fees !== 'NO_DATA'
    || review.addressEligibility !== 'NO_DATA' || review.canPayInMti6 !== false
    || review.ownerApproval !== 'REQUIRED_NOT_GIVEN') e.push('cart review honest NO_DATA');
  if (buildCartReview([], REAL_STORES[0].id, 'SIMULATION').state !== 'DENIED_WRONG_MODE') e.push('simulation cart denied');
  if (buildCartReview([], REAL_STORES[0].id, 'LIVE_TRACKING').state !== 'DENIED_WRONG_MODE') e.push('tracking cart denied');
  if (guardSimulatedGameplay('checkout').state !== 'DENIED_SIMULATION_CANNOT_PURCHASE') e.push('simulation purchase guard');
  if (attemptPaymentExecution('REAL_TRANSACTION', 'OWNER').state !== 'DISABLED') e.push('payment attempt disabled');
  if (merchantConfirmation({}).state !== 'NO_DATA') e.push('confirmation NO_DATA without provider');
  if (deliveryTracking({ providerId: 'x', providerTrackingRef: 'y' }).state !== 'NO_DATA') e.push('unauthorized tracking NO_DATA');
  if (officialLinkFallback('no-such-store').state !== 'NO_DATA') e.push('unknown merchant NO_DATA link');
  const ownerOnly = COMMERCE_ROLES.OWNER.includes('final_approval' as never);
  const botsCannotApprove = !COMMERCE_ROLES.STAR.some((r) => r.includes('approval') || r.includes('pay'))
    && !COMMERCE_ROLES.TRIBE.some((r) => r.includes('approval') || r.includes('pay'));
  if (!ownerOnly || !botsCannotApprove) e.push('owner final approval only');
  return e;
}
