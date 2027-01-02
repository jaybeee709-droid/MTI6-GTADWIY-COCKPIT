// Commerce / merchant seams (Lane I, Jan 1 2027).
//
// Builds ON the existing prepare-only commerce lane, duplicating none of it:
//   - merchant directory + official links: ./store-ordering (REAL_STORES)
//     via ./world-reality-commerce (commerceMerchants / officialLinkFallback)
//   - mode separation + cart review: ./world-reality-commerce
//
// What this file adds, all pure / no network / no signup / no key:
//   1. Merchant catalog seam — catalog entries exist ONLY from a connected,
//      owner-authorized provider with catalog scope; otherwise NO_DATA plus
//      the merchant's official link. Entry links must stay on the merchant's
//      official host. Scraping is never a catalog source.
//   2. Delivery provider seam — authorized-only, read/quote scopes only.
//      There is no order-placement or payment scope to grant, ever.
//      Eligibility is the provider's verdict or NO_DATA; never inferred
//      from an address, ZIP, or distance.
//   3. Cart / fees review — money is integer minor units. A fee the provider
//      did not quote is NO_DATA, never 0. Totals are computed only when
//      every input is provider-quoted in one currency, and are labelled
//      derived-from-provider-quote, not a merchant total.
//   4. Simulation never buys — a simulated cart can check out in simulation
//      credits only; converting it into a real order is denied outright.
//   5. Owner approval packet — approval binds to an exact cart fingerprint
//      and only unlocks the official-site handoff. Approval NEVER enables
//      payment in MTI6: PAYMENT_EXECUTION stays DISABLED for every actor.
//
// UNKNOWN is NO_DATA, never zero. No price/fee/eligibility/availability
// value is invented here.

import { REAL_STORES, type CartItem } from './store-ordering';
import {
  PAYMENT_EXECUTION,
  buildCartReview,
  commerceMerchants,
  officialLinkFallback,
  type CommerceMode,
  type NoData,
} from './world-reality-commerce';

export { PAYMENT_EXECUTION };
export type { CommerceMode, NoData };

// ------------------------------------------------------------ provider seam

/** The only scopes a delivery/catalog provider seam may ever hold. */
export const PROVIDER_SEAM_SCOPES = [
  'catalog_read',
  'eligibility_check',
  'quote_totals',
  'tracking_read',
] as const;
export type ProviderSeamScope = (typeof PROVIDER_SEAM_SCOPES)[number];

/** Scopes that do not exist in MTI6 commerce and can never be granted. */
export const FORBIDDEN_PROVIDER_SCOPES = [
  'place_order',
  'take_payment',
  'charge_card',
  'store_payment_method',
  'signup_as_owner',
] as const;

export interface ProviderAuthorizationRecord {
  providerId: string;
  storeId: string;
  /** Set only by an owner authorization flow outside this seam. */
  ownerApproved: boolean;
  connected: boolean;
  scopes: string[];
  /** ISO timestamp; an authorization without expiry is not accepted. */
  expiresAt?: string;
}

export type SeamDenialReason =
  | 'UNKNOWN_MERCHANT'
  | 'NO_PROVIDER_RECORD'
  | 'OWNER_NOT_APPROVED'
  | 'NOT_CONNECTED'
  | 'EXPIRED_OR_NO_EXPIRY'
  | 'FORBIDDEN_SCOPE'
  | 'MISSING_SCOPE';

export interface SeamEvaluation {
  state: 'AUTHORIZED_SEAM' | 'DENIED';
  storeId: string;
  providerId: string | NoData;
  grantedScopes: ProviderSeamScope[];
  denialReasons: SeamDenialReason[];
  /** Even an authorized seam cannot place an order or take payment. */
  canPlaceOrder: false;
  canTakePayment: false;
  paymentExecution: typeof PAYMENT_EXECUTION;
}

/**
 * Evaluate (never create) a provider authorization record for one scope.
 * Pure check: this seam performs no network call, signup, or key handling.
 */
export function evaluateProviderSeam(
  record: ProviderAuthorizationRecord | undefined,
  storeId: string,
  requiredScope: ProviderSeamScope,
  nowIso: string,
): SeamEvaluation {
  const reasons: SeamDenialReason[] = [];
  const known = REAL_STORES.some((s) => s.id === storeId);
  if (!known) reasons.push('UNKNOWN_MERCHANT');
  if (!record || record.storeId !== storeId || !record.providerId) {
    reasons.push('NO_PROVIDER_RECORD');
  } else {
    if (!record.ownerApproved) reasons.push('OWNER_NOT_APPROVED');
    if (!record.connected) reasons.push('NOT_CONNECTED');
    const exp = record.expiresAt ? Date.parse(record.expiresAt) : NaN;
    const now = Date.parse(nowIso);
    if (!Number.isFinite(exp) || !Number.isFinite(now) || exp <= now) {
      reasons.push('EXPIRED_OR_NO_EXPIRY');
    }
    if (record.scopes.some((s) => (FORBIDDEN_PROVIDER_SCOPES as readonly string[]).includes(s))) {
      reasons.push('FORBIDDEN_SCOPE');
    }
    if (!record.scopes.includes(requiredScope)) reasons.push('MISSING_SCOPE');
  }
  const granted = reasons.length === 0 && record
    ? (record.scopes.filter((s) =>
        (PROVIDER_SEAM_SCOPES as readonly string[]).includes(s)) as ProviderSeamScope[])
    : [];
  return {
    state: reasons.length === 0 ? 'AUTHORIZED_SEAM' : 'DENIED',
    storeId,
    providerId: record?.providerId ?? 'NO_DATA',
    grantedScopes: granted,
    denialReasons: reasons,
    canPlaceOrder: false,
    canTakePayment: false,
    paymentExecution: PAYMENT_EXECUTION,
  };
}

// ---------------------------------------------------------- merchant catalog

export interface MerchantCatalogSeam {
  storeId: string;
  label: string;
  state: 'NOT_CONNECTED';
  catalog: NoData;
  catalogSource: 'CONNECTED_AUTHORIZED_PROVIDER_ONLY';
  scraping: 'FORBIDDEN';
  officialLink: ReturnType<typeof officialLinkFallback>;
  requiredScope: 'catalog_read';
  networkCall: 'NONE_IN_THIS_SEAM';
}

/** One catalog seam per known merchant, derived 1:1 — no duplicate directory. */
export function merchantCatalogSeams(): MerchantCatalogSeam[] {
  return commerceMerchants().map((m) => ({
    storeId: m.storeId,
    label: m.label,
    state: 'NOT_CONNECTED',
    catalog: 'NO_DATA',
    catalogSource: 'CONNECTED_AUTHORIZED_PROVIDER_ONLY',
    scraping: 'FORBIDDEN',
    officialLink: officialLinkFallback(m.storeId),
    requiredScope: 'catalog_read',
    networkCall: 'NONE_IN_THIS_SEAM',
  }));
}

export interface ProviderCatalogEntryInput {
  id: string;
  label: string;
  /** Must be https on the merchant's official host (or a subdomain). */
  officialUrl?: string;
  /** Integer minor units, only honoured when providerQuoted is true. */
  priceMinor?: number;
  currency?: string;
  providerQuoted?: boolean;
  availability?: 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNKNOWN';
}

export interface ResolvedCatalogEntry {
  id: string;
  label: string;
  officialUrl: string;
  price: { amountMinor: number; currency: string; source: 'PROVIDER_QUOTED' } | NoData;
  availability: 'IN_STOCK' | 'OUT_OF_STOCK' | NoData;
}

export type CatalogResolution =
  | {
      state: 'CATALOG_FROM_AUTHORIZED_PROVIDER';
      storeId: string;
      providerId: string;
      entries: ResolvedCatalogEntry[];
      droppedEntries: { id: string; reason: string }[];
      officialLink: ReturnType<typeof officialLinkFallback>;
    }
  | {
      state: NoData;
      storeId: string;
      entries: [];
      seam: SeamEvaluation;
      officialLink: ReturnType<typeof officialLinkFallback>;
      note: string;
    };

function hostOf(url: string): string | null {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' ? u.hostname.toLowerCase() : null;
  } catch {
    return null;
  }
}

/**
 * Resolve catalog entries through the seam. Without an authorized,
 * connected provider holding catalog_read, the answer is NO_DATA plus the
 * official link — entries passed in anyway are not shown. Authorized
 * entries are still sanitised: off-host links are dropped, unquoted prices
 * become NO_DATA (never 0), unknown availability stays NO_DATA.
 */
export function resolveMerchantCatalog(input: {
  storeId: string;
  record?: ProviderAuthorizationRecord;
  entries?: ProviderCatalogEntryInput[];
  nowIso: string;
}): CatalogResolution {
  const seam = evaluateProviderSeam(input.record, input.storeId, 'catalog_read', input.nowIso);
  const officialLink = officialLinkFallback(input.storeId);
  if (seam.state !== 'AUTHORIZED_SEAM' || !input.record) {
    return {
      state: 'NO_DATA',
      storeId: input.storeId,
      entries: [],
      seam,
      officialLink,
      note: 'No connected authorized catalog provider — catalog is NO_DATA; owner browses the merchant official site. MTI6 does not scrape catalogs.',
    };
  }
  const store = REAL_STORES.find((s) => s.id === input.storeId);
  const merchantHost = store ? hostOf(store.officialUrl) : null;
  const entries: ResolvedCatalogEntry[] = [];
  const dropped: { id: string; reason: string }[] = [];
  for (const e of input.entries ?? []) {
    const host = e.officialUrl ? hostOf(e.officialUrl) : null;
    if (!e.id || !e.label?.trim()) {
      dropped.push({ id: e.id ?? '', reason: 'missing id/label' });
      continue;
    }
    if (!host || !merchantHost || (host !== merchantHost && !host.endsWith(`.${merchantHost}`))) {
      dropped.push({ id: e.id, reason: 'link is not https on the merchant official host' });
      continue;
    }
    const quoted =
      e.providerQuoted === true &&
      Number.isInteger(e.priceMinor) &&
      (e.priceMinor as number) >= 0 &&
      typeof e.currency === 'string' &&
      /^[A-Z]{3}$/.test(e.currency);
    entries.push({
      id: e.id,
      label: e.label.trim(),
      officialUrl: e.officialUrl as string,
      price: quoted
        ? { amountMinor: e.priceMinor as number, currency: e.currency as string, source: 'PROVIDER_QUOTED' }
        : 'NO_DATA',
      availability:
        e.availability === 'IN_STOCK' || e.availability === 'OUT_OF_STOCK'
          ? e.availability
          : 'NO_DATA',
    });
  }
  return {
    state: 'CATALOG_FROM_AUTHORIZED_PROVIDER',
    storeId: input.storeId,
    providerId: input.record.providerId,
    entries,
    droppedEntries: dropped,
    officialLink,
  };
}

// --------------------------------------------------------- delivery provider

export interface DeliveryProviderSeam {
  storeId: string;
  label: string;
  state: 'NOT_CONNECTED';
  /** Delivery availability is checked on the official site, never asserted. */
  delivery: 'CHECK_OFFICIAL_SITE';
  authorizedOnly: true;
  allowedScopes: readonly ProviderSeamScope[];
  forbiddenScopes: readonly string[];
  eligibility: NoData;
  officialLink: ReturnType<typeof officialLinkFallback>;
}

export function deliveryProviderSeams(): DeliveryProviderSeam[] {
  return commerceMerchants().map((m) => ({
    storeId: m.storeId,
    label: m.label,
    state: 'NOT_CONNECTED',
    delivery: 'CHECK_OFFICIAL_SITE',
    authorizedOnly: true,
    allowedScopes: PROVIDER_SEAM_SCOPES,
    forbiddenScopes: FORBIDDEN_PROVIDER_SCOPES,
    eligibility: 'NO_DATA',
    officialLink: officialLinkFallback(m.storeId),
  }));
}

/**
 * Delivery eligibility is the authorized provider's verdict verbatim, or
 * NO_DATA. An address/ZIP/distance input alone can never produce a verdict.
 */
export function deliveryEligibility(input: {
  storeId: string;
  record?: ProviderAuthorizationRecord;
  providerVerdict?: 'ELIGIBLE' | 'NOT_ELIGIBLE';
  nowIso: string;
}):
  | { state: 'ELIGIBLE' | 'NOT_ELIGIBLE'; source: 'AUTHORIZED_PROVIDER'; storeId: string }
  | { state: NoData; storeId: string; seam: SeamEvaluation; note: string } {
  const seam = evaluateProviderSeam(input.record, input.storeId, 'eligibility_check', input.nowIso);
  if (seam.state !== 'AUTHORIZED_SEAM' || !input.providerVerdict) {
    return {
      state: 'NO_DATA',
      storeId: input.storeId,
      seam,
      note: 'Eligibility is NO_DATA until an authorized provider rules on the address; MTI6 never infers it.',
    };
  }
  return { state: input.providerVerdict, source: 'AUTHORIZED_PROVIDER', storeId: input.storeId };
}

// ------------------------------------------------------------- cart / fees

export interface CartFeeLine {
  label: string;
  qty: number;
  /** Honoured only when providerQuoted; otherwise the line price is NO_DATA. */
  unitPriceMinor?: number;
  currency?: string;
  providerQuoted?: boolean;
}

export interface ProviderFeeQuote {
  currency: string;
  taxMinor?: number;
  deliveryFeeMinor?: number;
  serviceFeeMinor?: number;
  /** Absent tip is NO_DATA; an explicitly quoted 0 tip is a real 0. */
  tipMinor?: number;
}

export type MoneyOrNoData =
  | { amountMinor: number; currency: string; source: 'PROVIDER_QUOTED' | 'DERIVED_FROM_PROVIDER_QUOTE' }
  | NoData;

export interface CartFeesReview {
  mode: 'REAL_TRANSACTION';
  state: 'PREPARED_ONLY';
  storeId: string;
  lines: { label: string; qty: number; lineTotal: MoneyOrNoData }[];
  subtotal: MoneyOrNoData;
  tax: MoneyOrNoData;
  deliveryFee: MoneyOrNoData;
  serviceFee: MoneyOrNoData;
  tip: MoneyOrNoData;
  totalBeforeTip: MoneyOrNoData;
  grandTotal: MoneyOrNoData;
  /** True when a quote was supplied but rejected (unauthorized/mismatched). */
  quoteRejected: boolean;
  readyForOwnerApproval: boolean;
  blockers: string[];
  ownerApproval: 'REQUIRED_NOT_GIVEN';
  paymentExecution: typeof PAYMENT_EXECUTION;
  canPlaceOrderInMti6: false;
  canPayInMti6: false;
  officialLink: ReturnType<typeof officialLinkFallback>;
  note: string;
}

const isMinor = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0;
const isCurrency = (v: unknown): v is string => typeof v === 'string' && /^[A-Z]{3}$/.test(v);

/**
 * Prepare-only cart + fees review. Fees/tax come only from an authorized
 * provider quote (quote_totals scope); without one every figure is NO_DATA.
 * Totals exist only when every component is quoted in a single currency.
 */
export function reviewCartFees(input: {
  storeId: string;
  lines: CartFeeLine[];
  record?: ProviderAuthorizationRecord;
  quote?: ProviderFeeQuote;
  nowIso: string;
}): CartFeesReview {
  const blockers: string[] = [];
  const known = REAL_STORES.some((s) => s.id === input.storeId);
  if (!known) blockers.push('unknown merchant — no official link is invented');

  const cleanLines = (input.lines ?? []).filter((l) => {
    const ok = !!l.label?.trim() && Number.isInteger(l.qty) && l.qty >= 1 && l.qty <= 999;
    if (!ok) blockers.push(`invalid line dropped: ${l.label ?? '(unlabelled)'}`);
    return ok;
  });
  if (cleanLines.length === 0) blockers.push('cart is empty');

  const seam = evaluateProviderSeam(input.record, input.storeId, 'quote_totals', input.nowIso);
  const quoteUsable =
    seam.state === 'AUTHORIZED_SEAM' && !!input.quote && isCurrency(input.quote.currency);
  const quoteRejected = !!input.quote && !quoteUsable;
  if (quoteRejected) blockers.push('fee quote rejected: provider not authorized for quote_totals');
  const quote = quoteUsable ? (input.quote as ProviderFeeQuote) : undefined;
  const currency = quote?.currency;

  const lines = cleanLines.map((l) => {
    const quoted =
      quoteUsable &&
      l.providerQuoted === true &&
      isMinor(l.unitPriceMinor) &&
      l.currency === currency;
    if (l.providerQuoted && !quoted) {
      blockers.push(`line price not honoured (unquoted/unauthorized/currency mismatch): ${l.label.trim()}`);
    }
    return {
      label: l.label.trim(),
      qty: l.qty,
      lineTotal: quoted
        ? {
            amountMinor: (l.unitPriceMinor as number) * l.qty,
            currency: currency as string,
            source: 'DERIVED_FROM_PROVIDER_QUOTE' as const,
          }
        : ('NO_DATA' as const),
    };
  });

  const fee = (v: number | undefined): MoneyOrNoData =>
    quote && isMinor(v)
      ? { amountMinor: v, currency: quote.currency, source: 'PROVIDER_QUOTED' }
      : 'NO_DATA';
  const tax = fee(quote?.taxMinor);
  const deliveryFee = fee(quote?.deliveryFeeMinor);
  const serviceFee = fee(quote?.serviceFeeMinor);
  const tip = fee(quote?.tipMinor);

  const allLinesQuoted = lines.length > 0 && lines.every((l) => l.lineTotal !== 'NO_DATA');
  const subtotal: MoneyOrNoData = allLinesQuoted
    ? {
        amountMinor: lines.reduce(
          (sum, l) => sum + (l.lineTotal as { amountMinor: number }).amountMinor, 0),
        currency: currency as string,
        source: 'DERIVED_FROM_PROVIDER_QUOTE',
      }
    : 'NO_DATA';
  if (!allLinesQuoted && lines.length > 0) {
    blockers.push('subtotal NO_DATA: not every line is provider-quoted');
  }

  const sumOrNoData = (parts: MoneyOrNoData[]): MoneyOrNoData =>
    parts.every((p) => p !== 'NO_DATA')
      ? {
          amountMinor: parts.reduce(
            (sum, p) => sum + (p as { amountMinor: number }).amountMinor, 0),
          currency: currency as string,
          source: 'DERIVED_FROM_PROVIDER_QUOTE',
        }
      : 'NO_DATA';
  const totalBeforeTip = sumOrNoData([subtotal, tax, deliveryFee, serviceFee]);
  const grandTotal = sumOrNoData([totalBeforeTip, tip]);
  if (totalBeforeTip === 'NO_DATA') {
    blockers.push('total NO_DATA: tax/fees not fully provider-quoted (never estimated)');
  }

  return {
    mode: 'REAL_TRANSACTION',
    state: 'PREPARED_ONLY',
    storeId: input.storeId,
    lines,
    subtotal,
    tax,
    deliveryFee,
    serviceFee,
    tip,
    totalBeforeTip,
    grandTotal,
    quoteRejected,
    readyForOwnerApproval: known && cleanLines.length > 0,
    blockers,
    ownerApproval: 'REQUIRED_NOT_GIVEN',
    paymentExecution: PAYMENT_EXECUTION,
    canPlaceOrderInMti6: false,
    canPayInMti6: false,
    officialLink: officialLinkFallback(input.storeId),
    note: 'Prepared review only. Unquoted price/tax/fees are NO_DATA, never 0 or estimated; owner approves and pays on the merchant official site.',
  };
}

// ------------------------------------------------------- simulation guard

export interface SimulationCart {
  mode: 'SIMULATION';
  currency: 'SIM_CREDITS';
  lines: { label: string; qty: number; simPriceCredits: number }[];
}

/** Simulated checkout settles in simulation credits only. Never a purchase. */
export function simulateCheckout(cart: SimulationCart): {
  state: 'SIMULATED_ONLY';
  mode: 'SIMULATION';
  simTotalCredits: number;
  realOrderCreated: false;
  realMoneyMoved: false;
  paymentExecution: typeof PAYMENT_EXECUTION;
  note: string;
} {
  const simTotalCredits = (cart.lines ?? []).reduce(
    (sum, l) => sum + (Number.isFinite(l.simPriceCredits) ? l.simPriceCredits * l.qty : 0), 0);
  return {
    state: 'SIMULATED_ONLY',
    mode: 'SIMULATION',
    simTotalCredits,
    realOrderCreated: false,
    realMoneyMoved: false,
    paymentExecution: PAYMENT_EXECUTION,
    note: 'Simulation only: no real merchant, no real order, no real money. A real purchase starts fresh in the REAL_TRANSACTION lane with owner approval.',
  };
}

/**
 * A simulation cart can never be converted into a real order. The owner may
 * carry the labels over as a plain shopping list and rebuild the cart
 * deliberately in the real lane — prices/merchants do not carry over.
 */
export function convertSimulationToReal(cart: SimulationCart): {
  state: 'DENIED_SIMULATION_CANNOT_PURCHASE';
  labelsAsShoppingList: string[];
  realOrderCreated: false;
  paymentExecution: typeof PAYMENT_EXECUTION;
  note: string;
} {
  return {
    state: 'DENIED_SIMULATION_CANNOT_PURCHASE',
    labelsAsShoppingList: (cart.lines ?? []).map((l) => l.label),
    realOrderCreated: false,
    paymentExecution: PAYMENT_EXECUTION,
    note: 'Simulation never buys. Rebuild deliberately in the real lane; simulation prices and merchants do not carry over.',
  };
}

export type CommerceAction =
  | 'prepare_cart' | 'review_fees' | 'present_official_link'
  | 'place_order' | 'pay' | 'checkout_real' | 'read_tracking';

/** Action matrix across the three realities. Payment/ordering never execute. */
export function attemptCommerceAction(input: {
  mode: CommerceMode;
  action: CommerceAction;
  trackingAuthorized?: boolean;
}): { state: string; mode: CommerceMode; action: CommerceAction; paymentExecution: typeof PAYMENT_EXECUTION; note: string } {
  const { mode, action } = input;
  const base = { mode, action, paymentExecution: PAYMENT_EXECUTION };
  if (action === 'pay' || action === 'place_order' || action === 'checkout_real') {
    return mode === 'SIMULATION'
      ? { ...base, state: 'DENIED_SIMULATION_CANNOT_PURCHASE', note: 'Simulated gameplay can never trigger a purchase.' }
      : { ...base, state: 'DISABLED', note: 'Ordering/payment execution is DISABLED in MTI6; owner approves and pays on the merchant official site.' };
  }
  if (action === 'read_tracking') {
    return mode === 'LIVE_TRACKING' && input.trackingAuthorized
      ? { ...base, state: 'ALLOWED_READ_ONLY', note: 'Authorized provider tracking, read-only, labelled LIVE_TRACKING.' }
      : { ...base, state: 'NO_DATA', note: 'Tracking requires an authorized provider in the LIVE_TRACKING lane; otherwise NO_DATA.' };
  }
  // prepare_cart / review_fees / present_official_link
  return mode === 'REAL_TRANSACTION'
    ? { ...base, state: 'ALLOWED_PREPARE_ONLY', note: 'Prepare-only: assembles a review and the official link; submits nothing.' }
    : { ...base, state: 'DENIED_WRONG_MODE', note: `${mode} cannot prepare a real cart or present a purchase path.` };
}

// -------------------------------------------------------- owner approval

/** Deterministic cart fingerprint (FNV-1a). A change detector, not a signature. */
export function cartFingerprint(storeId: string, lines: CartFeeLine[], quote?: ProviderFeeQuote): string {
  const canonical = JSON.stringify({
    storeId,
    lines: [...lines]
      .map((l) => [l.label.trim().toLowerCase(), l.qty, l.providerQuoted ? l.unitPriceMinor ?? null : null, l.currency ?? null])
      .sort(),
    quote: quote ?? null,
  });
  let hash = 0x811c9dc5;
  for (let i = 0; i < canonical.length; i++) {
    hash ^= canonical.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `cart-${hash.toString(16).padStart(8, '0')}`;
}

export interface OwnerApprovalPacket {
  storeId: string;
  fingerprint: string;
  review: CartFeesReview;
  /** Reused prepare-only review from world-reality-commerce. */
  preparedReviewState: string;
  ownerApproval: 'REQUIRED_NOT_GIVEN';
  paymentExecution: typeof PAYMENT_EXECUTION;
  canPayInMti6: false;
  officialLink: ReturnType<typeof officialLinkFallback>;
}

export function buildOwnerApprovalPacket(input: {
  storeId: string;
  lines: CartFeeLine[];
  record?: ProviderAuthorizationRecord;
  quote?: ProviderFeeQuote;
  nowIso: string;
}): OwnerApprovalPacket {
  const cartItems: CartItem[] = input.lines.map((l, i) => ({
    id: `${input.storeId}-line-${i}`,
    storeId: input.storeId,
    label: l.label,
    qty: l.qty,
  }));
  const prepared = buildCartReview(cartItems, input.storeId, 'REAL_TRANSACTION');
  return {
    storeId: input.storeId,
    fingerprint: cartFingerprint(input.storeId, input.lines, input.quote),
    review: reviewCartFees(input),
    preparedReviewState: prepared.state,
    ownerApproval: 'REQUIRED_NOT_GIVEN',
    paymentExecution: PAYMENT_EXECUTION,
    canPayInMti6: false,
    officialLink: officialLinkFallback(input.storeId),
  };
}

/**
 * Owner approval binds to the exact packet fingerprint and only unlocks the
 * official-site handoff. Bots cannot approve; a changed cart or an expired
 * approval is denied; approval never enables payment inside MTI6.
 */
export function evaluateOwnerApproval(input: {
  packet: OwnerApprovalPacket;
  approval?: {
    approvedBy: 'OWNER' | 'STAR' | 'TRIBE' | 'MERCHANT_PROVIDER';
    fingerprint: string;
    expiresAt?: string;
  };
  nowIso: string;
}):
  | {
      state: 'APPROVED_FOR_OFFICIAL_SITE_HANDOFF';
      nextStep: 'OPEN_OFFICIAL_LINK_OWNER_PAYS_THERE';
      paymentExecution: typeof PAYMENT_EXECUTION;
      canPayInMti6: false;
      canPlaceOrderInMti6: false;
      officialLink: ReturnType<typeof officialLinkFallback>;
    }
  | { state: 'DENIED'; reasons: string[]; paymentExecution: typeof PAYMENT_EXECUTION; canPayInMti6: false } {
  const reasons: string[] = [];
  if (!input.approval) reasons.push('no owner approval on record');
  else {
    if (input.approval.approvedBy !== 'OWNER') reasons.push('only the owner can approve');
    if (input.approval.fingerprint !== input.packet.fingerprint) {
      reasons.push('cart changed since approval (fingerprint mismatch) — re-review required');
    }
    const exp = input.approval.expiresAt ? Date.parse(input.approval.expiresAt) : NaN;
    const now = Date.parse(input.nowIso);
    if (!Number.isFinite(exp) || !Number.isFinite(now) || exp <= now) {
      reasons.push('approval expired or has no expiry');
    }
  }
  if (!input.packet.review.readyForOwnerApproval) reasons.push('cart not ready (empty or unknown merchant)');
  if (reasons.length > 0) {
    return { state: 'DENIED', reasons, paymentExecution: PAYMENT_EXECUTION, canPayInMti6: false };
  }
  return {
    state: 'APPROVED_FOR_OFFICIAL_SITE_HANDOFF',
    nextStep: 'OPEN_OFFICIAL_LINK_OWNER_PAYS_THERE',
    paymentExecution: PAYMENT_EXECUTION,
    canPayInMti6: false,
    canPlaceOrderInMti6: false,
    officialLink: input.packet.officialLink,
  };
}

// ---------------------------------------------------------------- validation

export function validateCommerceMerchantSeams(): string[] {
  const e: string[] = [];
  const now = '2027-01-01T12:00:00.000Z';
  if (PAYMENT_EXECUTION !== 'DISABLED') e.push('payment disabled');
  if (PROVIDER_SEAM_SCOPES.some((s) =>
    (FORBIDDEN_PROVIDER_SCOPES as readonly string[]).includes(s))) e.push('scope sets disjoint');

  const catalogs = merchantCatalogSeams();
  if (catalogs.length !== REAL_STORES.length) e.push('catalog seams derived 1:1');
  if (!catalogs.every((c, i) => c.storeId === REAL_STORES[i].id && c.catalog === 'NO_DATA'
    && c.scraping === 'FORBIDDEN' && c.officialLink.state === 'OFFICIAL_LINK')) {
    e.push('catalog seams honest NO_DATA + official link');
  }
  const deliveries = deliveryProviderSeams();
  if (deliveries.length !== REAL_STORES.length
    || !deliveries.every((d) => d.authorizedOnly && d.eligibility === 'NO_DATA'
      && d.delivery === 'CHECK_OFFICIAL_SITE')) e.push('delivery seams authorized-only NO_DATA');

  const storeId = REAL_STORES[0].id;
  const unconnected = resolveMerchantCatalog({
    storeId, nowIso: now,
    entries: [{ id: 'x', label: 'X', officialUrl: REAL_STORES[0].officialUrl, priceMinor: 100, currency: 'USD', providerQuoted: true }],
  });
  if (unconnected.state !== 'NO_DATA' || unconnected.entries.length !== 0) {
    e.push('unconnected catalog NO_DATA even if entries supplied');
  }
  if (deliveryEligibility({ storeId, providerVerdict: 'ELIGIBLE', nowIso: now }).state !== 'NO_DATA') {
    e.push('eligibility NO_DATA without authorized provider');
  }

  const review = reviewCartFees({ storeId, lines: [{ label: 'Milk', qty: 1 }], nowIso: now });
  if (review.state !== 'PREPARED_ONLY' || review.tax !== 'NO_DATA' || review.deliveryFee !== 'NO_DATA'
    || review.grandTotal !== 'NO_DATA' || review.canPayInMti6 !== false
    || review.ownerApproval !== 'REQUIRED_NOT_GIVEN') e.push('fees review honest NO_DATA');

  const sim: SimulationCart = { mode: 'SIMULATION', currency: 'SIM_CREDITS', lines: [{ label: 'Sim sword', qty: 1, simPriceCredits: 50 }] };
  if (simulateCheckout(sim).realOrderCreated !== false) e.push('simulation creates no real order');
  if (convertSimulationToReal(sim).state !== 'DENIED_SIMULATION_CANNOT_PURCHASE') e.push('simulation conversion denied');
  if (attemptCommerceAction({ mode: 'SIMULATION', action: 'pay' }).state !== 'DENIED_SIMULATION_CANNOT_PURCHASE') e.push('simulation pay denied');
  if (attemptCommerceAction({ mode: 'REAL_TRANSACTION', action: 'pay' }).state !== 'DISABLED') e.push('real pay disabled in MTI6');

  const packet = buildOwnerApprovalPacket({ storeId, lines: [{ label: 'Milk', qty: 1 }], nowIso: now });
  const botApproval = evaluateOwnerApproval({
    packet, nowIso: now,
    approval: { approvedBy: 'STAR', fingerprint: packet.fingerprint, expiresAt: '2027-01-01T13:00:00.000Z' },
  });
  if (botApproval.state !== 'DENIED') e.push('bot approval denied');
  const ownerApproval = evaluateOwnerApproval({
    packet, nowIso: now,
    approval: { approvedBy: 'OWNER', fingerprint: packet.fingerprint, expiresAt: '2027-01-01T13:00:00.000Z' },
  });
  if (ownerApproval.state !== 'APPROVED_FOR_OFFICIAL_SITE_HANDOFF'
    || ownerApproval.canPayInMti6 !== false
    || ownerApproval.paymentExecution !== 'DISABLED') e.push('owner approval = handoff only, payment still disabled');
  return e;
}
