/* Hard Assets — shared core contract (2026-12-13, Daniel
 * proceed-despite-check bunch: core + tokenized + map/dealer +
 * doctrine + Coinbase prep, integrated in one clone).
 *
 * This is the single shared contract the web panel, the
 * tokenized module (hard-assets-tokenized.ts) and the Expo
 * panel (mobile/src/data/hardAssets.ts, doctrine
 * docs/HARD-ASSETS.md) hang off. Structure and law only:
 * no seeded prices, holdings, dealer quotes or values live
 * here. Dashboard reads UNKNOWN / NO_DATA until a sourced
 * observation or an owner-entered record exists.
 *
 * LAW: UNKNOWN is never zero. No 0-100 scores — qualitative
 * bands only. Bots prepare; Daniel signs/buys in his own
 * accounts. Distributions (physical metal, card funding)
 * come only from verified profits: UNKNOWN cost => UNKNOWN
 * profit, and an UNKNOWN profit funds nothing. Canonical
 * Earnings 20 are untouched; Hard Assets categories are
 * additive beside them, never a rename or replacement. */

export type HardAssetFamilyId =
  | 'precious' | 'industrial' | 'gems' | 'collectibles' | 'tokenized';

export interface HardAssetFamily {
  id: HardAssetFamilyId;
  label: string;
  covers: string;
  /** What "physical in hand" means; tokenized is a claim. */
  inHand: string;
  spotSymbols: string[];
}

export const HARD_ASSET_FAMILIES: readonly HardAssetFamily[] = [
  { id: 'precious', label: 'Precious metals',
    covers: 'Gold, silver, platinum, palladium — bars, rounds, mint coins',
    inHand: 'Weight, fineness, mint/refiner, serial where present — held and testable',
    spotSymbols: ['XAU', 'XAG', 'XPT', 'XPD'] },
  { id: 'industrial', label: 'Industrial metals',
    covers: 'Copper and other industrial metals — physical form only where practical',
    inHand: 'Weight and form recorded; copper spot unit is UNKNOWN (see tokenized module)',
    spotSymbols: ['HG'] },
  { id: 'gems', label: 'Gems',
    covers: 'Diamonds and coloured stones, loose and set; jewellery & watches with stone/metal content',
    inHand: 'Stone in hand; cut/carat/colour/clarity as reported until independently verified. No fungible spot price — valuation UNKNOWN until a sourced appraisal method exists',
    spotSymbols: [] },
  { id: 'collectibles', label: 'Collectibles',
    covers: 'Numismatic coins, notes, graded/slabbed pieces and other collectibles',
    inHand: 'Grader/serial and condition recorded, never assumed; collector premium is UNKNOWN until sourced',
    spotSymbols: [] },
  { id: 'tokenized', label: 'Tokenized metals (claims)',
    covers: 'PAXG, XAUT, KAG and future tokenized metal/RWA claims',
    inHand: 'A token is a CLAIM on metal, never the metal itself. Physical in hand is the preferred end state; redemption terms live in hard-assets-tokenized.ts',
    spotSymbols: ['XAU', 'XAG'] },
];

/** Additive Earnings categories beside the canonical 20.
 *  The canonical 20 in worlds-data are NOT edited, renamed
 *  or reordered by this module; these lanes sit beside them
 *  under the Hard Assets branch of Earnings World. */
export const HARD_ASSET_EARNINGS_CATEGORIES: readonly string[] = [
  'Hard Assets — Precious Metals',
  'Hard Assets — Industrial Metals',
  'Hard Assets — Gems',
  'Hard Assets — Collectibles',
  'Hard Assets — Tokenized Metals',
];

/* ---------------- qualitative bands (no scores) ---------------- */

/** Qualitative band vocabulary. There is deliberately no
 *  numeric score, percentage grade or 0-100 field anywhere
 *  in this contract; bands describe evidence, not merit. */
export type QualitativeBand =
  | 'UNKNOWN' | 'UNVERIFIED' | 'SOURCE_STATED' | 'INDEPENDENTLY_CHECKED';

export const QUALITATIVE_BANDS: readonly { band: QualitativeBand; meaning: string }[] = [
  { band: 'UNKNOWN', meaning: 'Not measured or not sourced. Never rendered as zero, never green.' },
  { band: 'UNVERIFIED', meaning: 'Recorded from a source or owner entry; not independently confirmed.' },
  { band: 'SOURCE_STATED', meaning: 'Stated by the named source (dealer, issuer, feed) with provenance.' },
  { band: 'INDEPENDENTLY_CHECKED', meaning: 'Checked against an independent source or physical test, with provenance. Identity confirmation alone never reaches this band for value.' },
];

/* ---------------- holding record + validator ---------------- */

export type AuthenticityState =
  | 'UNKNOWN' | 'OWNER_REPORTED' | 'DEALER_STATED'
  | 'TESTED' | 'CERTIFIED' | 'SUSPECT';

export const AUTHENTICITY_STATES: readonly { state: AuthenticityState; meaning: string }[] = [
  { state: 'UNKNOWN', meaning: 'No authenticity evidence recorded. The default; never assumed genuine.' },
  { state: 'OWNER_REPORTED', meaning: 'Daniel reports what he holds; not independently tested.' },
  { state: 'DEALER_STATED', meaning: 'Seller/dealer stated authenticity or grade at sale; source recorded.' },
  { state: 'TESTED', meaning: 'A named test (weight, dimensions, sigma/XRF, magnet, specific gravity) was performed and recorded with its result.' },
  { state: 'CERTIFIED', meaning: 'A named grader/lab certificate with a recorded serial anchors the piece.' },
  { state: 'SUSPECT', meaning: 'Evidence conflicts (weight/dimensions/test mismatch). Quarantine: never counted at value, never sold as genuine.' },
];

export interface HardAssetHolding {
  id: string;
  family: HardAssetFamilyId;
  label: string;
  /** Quantity/weight as entered; null = UNKNOWN, never 0. */
  quantity: number | null;
  unit: string | null;
  /** Cost basis USD; null = UNKNOWN => profit UNKNOWN. */
  costUsd: number | null;
  /** Current value USD only when sourced; null = UNKNOWN. */
  valueUsd: number | null;
  valueSource: string | null;
  authenticity: AuthenticityState;
  provenance: string;
  truthState: 'UNVERIFIED';
}

export interface ValidationResult { ok: boolean; errors: string[] }

/** Validator: refuses invented completeness. A holding needs
 *  a known family, a label and provenance; quantities/costs
 *  are positive-or-UNKNOWN (null), never zero-filled; a
 *  value without a named source is refused. */
export function validateHardAssetHolding(h: Partial<HardAssetHolding>): ValidationResult {
  const errors: string[] = [];
  if (!HARD_ASSET_FAMILIES.some((f) => f.id === h.family)) errors.push('family must be a known Hard Assets family');
  if (!h.label?.trim()) errors.push('label is required');
  if (!h.provenance?.trim()) errors.push('provenance is required — where did this record come from?');
  for (const [field, v] of [['quantity', h.quantity], ['costUsd', h.costUsd], ['valueUsd', h.valueUsd]] as const) {
    if (v !== null && v !== undefined && (!Number.isFinite(v) || v <= 0)) {
      errors.push(`${field} must be positive or UNKNOWN (null) — zero is never a measurement`);
    }
  }
  if (h.valueUsd != null && !h.valueSource?.trim()) {
    errors.push('valueUsd requires a named valueSource — an unsourced value is refused');
  }
  if (h.authenticity && !AUTHENTICITY_STATES.some((a) => a.state === h.authenticity)) {
    errors.push('authenticity must be a known state');
  }
  if ((h as Record<string, unknown>).score !== undefined ||
      (h as Record<string, unknown>).confidence !== undefined) {
    errors.push('numeric scores are forbidden in Hard Assets records — qualitative bands only');
  }
  return { ok: errors.length === 0, errors };
}

/* ---------------- profits-only gate ---------------- */

export type ProfitState = 'VERIFIED_PROFIT' | 'VERIFIED_LOSS' | 'UNKNOWN';

export interface ProfitAssessment {
  state: ProfitState;
  /** Null whenever state is UNKNOWN — never zero-filled. */
  profitUsd: number | null;
  reason: string;
}

/** Profit from cost + sourced value. UNKNOWN cost or UNKNOWN
 *  value => UNKNOWN profit. A measured result is labelled
 *  verified only when both inputs carry provenance. */
export function assessProfit(input: {
  costUsd: number | null;
  valueUsd: number | null;
  valueSource?: string | null;
}): ProfitAssessment {
  if (input.costUsd === null || input.valueUsd === null) {
    return { state: 'UNKNOWN', profitUsd: null,
      reason: 'UNKNOWN cost or UNKNOWN value => UNKNOWN profit. Unmeasured is never zero and never assumed available.' };
  }
  if (!input.valueSource?.trim()) {
    return { state: 'UNKNOWN', profitUsd: null,
      reason: 'Value has no named source; profit stays UNKNOWN until the value is sourced.' };
  }
  const profitUsd = input.valueUsd - input.costUsd;
  return profitUsd >= 0
    ? { state: 'VERIFIED_PROFIT', profitUsd, reason: 'Sourced value minus recorded cost. Realized only when Daniel actually sells/redeems.' }
    : { state: 'VERIFIED_LOSS', profitUsd, reason: 'Sourced value is below recorded cost. A loss funds no distribution.' };
}

export interface DistributionDecision {
  state: 'ALLOWED_FROM_VERIFIED_PROFITS' | 'BLOCKED' | 'UNKNOWN';
  reason: string;
}

/** The one gate for every distribution: physical metal to
 *  Daniel, Coinbase Card funding, any spend of gains.
 *  Only verified profits fund it — never principal,
 *  unrealized/paper/practice results or unverified figures. */
export function evaluateDistribution(input: {
  purpose: string;
  verifiedProfitUsd: number | null;
  requestedUsd: number | null;
}): DistributionDecision {
  const { purpose, verifiedProfitUsd, requestedUsd } = input;
  if (verifiedProfitUsd === null || requestedUsd === null) {
    return { state: 'UNKNOWN',
      reason: `${purpose}: verified profit or requested amount is UNKNOWN (unmeasured). Nothing is prepared from an unknown.` };
  }
  if (requestedUsd <= 0) return { state: 'UNKNOWN', reason: `${purpose}: requested amount is not positive; nothing to distribute.` };
  if (verifiedProfitUsd < requestedUsd) {
    return { state: 'BLOCKED',
      reason: `${purpose}: requested amount exceeds verified profits. Distributions come from verified profits only — never principal or unrealized gains.` };
  }
  return { state: 'ALLOWED_FROM_VERIFIED_PROFITS',
    reason: `${purpose}: within verified profits. Preparation only — Daniel approves and executes himself.` };
}

/* ---------------- dealers (comparison, prepare-only) ---------------- */

export interface DealerRecord {
  id: string;
  name: string;
  kind: 'ONLINE_DEALER' | 'LOCAL_SHOP';
  /** Every field below is UNKNOWN until sourced lawfully.
   *  No scraping: dealer sites are never scraped for prices. */
  premiumOverSpot: string | null;
  shippingNote: string | null;
  buybackNote: string | null;
  provenance: string;
  truthState: 'UNVERIFIED';
  /** Map pin only from a sourced real location, else null. */
  pin: { lat: number; lon: number; placeLabel: string; source: string } | null;
}

const dealer = (id: string, name: string, kind: DealerRecord['kind']): DealerRecord => ({
  id, name, kind,
  premiumOverSpot: null, shippingNote: null, buybackNote: null,
  provenance: 'Dealer named for comparison structure only (2026-12-13). No price, premium, shipping or buyback term has been sourced; all read UNKNOWN. Dealer sites are not scraped.',
  truthState: 'UNVERIFIED',
  pin: null,
});

export const HARD_ASSET_DEALERS: readonly DealerRecord[] = [
  dealer('apmex', 'APMEX', 'ONLINE_DEALER'),
  dealer('jm-bullion', 'JM Bullion', 'ONLINE_DEALER'),
  dealer('sd-bullion', 'SD Bullion', 'ONLINE_DEALER'),
  dealer('bullion-exchanges', 'Bullion Exchanges', 'ONLINE_DEALER'),
  dealer('monument-metals', 'Monument Metals', 'ONLINE_DEALER'),
  dealer('local-shop', 'Local coin shop (Daniel to name)', 'LOCAL_SHOP'),
];

/** Comparison rows: UNKNOWN fields stay UNKNOWN and sort
 *  last; a dealer is never ranked on invented terms. */
export function dealerComparison(
  dealers: readonly DealerRecord[] = HARD_ASSET_DEALERS,
): { dealer: DealerRecord; termsKnown: number; termsState: 'UNKNOWN' | 'PARTIAL' | 'SOURCE_STATED' }[] {
  return dealers.map((d) => {
    const known = [d.premiumOverSpot, d.shippingNote, d.buybackNote].filter(Boolean).length;
    return { dealer: d, termsKnown: known,
      termsState: known === 0 ? 'UNKNOWN' as const : known === 3 ? 'SOURCE_STATED' as const : 'PARTIAL' as const };
  }).sort((a, b) => b.termsKnown - a.termsKnown || a.dealer.name.localeCompare(b.dealer.name));
}

/* ---------------- map pins (sourced only) ---------------- */

export type PinState = 'NO_PINS' | 'SOURCED_PINS';

export interface HardAssetPins {
  state: PinState;
  pins: { dealerId: string; lat: number; lon: number; placeLabel: string; source: string }[];
  note: string;
}

/** Pins are born only from a sourced real location recorded
 *  on the dealer record. With none sourced the honest state
 *  is NO_PINS — the map shows nothing rather than guessing
 *  where a dealer or a holding resides. Holdings/vault
 *  locations never pin. */
export function hardAssetPins(
  dealers: readonly DealerRecord[] = HARD_ASSET_DEALERS,
): HardAssetPins {
  const pins = dealers.flatMap((d) => d.pin
    ? [{ dealerId: d.id, ...d.pin }] : []);
  return pins.length === 0
    ? { state: 'NO_PINS', pins: [],
        note: 'NO_PINS: no dealer location has been sourced and recorded, so nothing pins. A pin is born only from a sourced real location; holdings and vault locations never pin.' }
    : { state: 'SOURCED_PINS', pins,
        note: 'Pins show sourced dealer locations only, each with its source. Holdings and vault locations never pin.' };
}

/* ---------------- dashboard (honest empty state) ---------------- */

export interface HardAssetDashboard {
  holdingsState: 'NO_DATA' | 'OWNER_RECORDED';
  holdingsCount: number;
  totalCostUsd: number | null;
  totalValueUsd: number | null;
  profit: ProfitAssessment;
  dealersState: 'UNKNOWN' | 'PARTIAL';
  pins: PinState;
  note: string;
}

/** Dashboard over owner-recorded holdings only. No holdings
 *  => NO_DATA with UNKNOWN totals (never $0). Totals sum
 *  only fully-known inputs; one UNKNOWN cost makes total
 *  cost UNKNOWN rather than silently partial. */
export function hardAssetDashboard(
  holdings: readonly HardAssetHolding[] = [],
  dealers: readonly DealerRecord[] = HARD_ASSET_DEALERS,
): HardAssetDashboard {
  const sumOrUnknown = (vals: (number | null)[]): number | null =>
    vals.length > 0 && vals.every((v) => v !== null)
      ? vals.reduce((a, v) => a + (v as number), 0) : null;
  const totalCostUsd = sumOrUnknown(holdings.map((h) => h.costUsd));
  const totalValueUsd = sumOrUnknown(holdings.map((h) => h.valueUsd));
  const valueSource = holdings.length > 0 && holdings.every((h) => h.valueSource)
    ? holdings.map((h) => h.valueSource).join('; ') : null;
  return {
    holdingsState: holdings.length === 0 ? 'NO_DATA' : 'OWNER_RECORDED',
    holdingsCount: holdings.length,
    totalCostUsd, totalValueUsd,
    profit: assessProfit({ costUsd: totalCostUsd, valueUsd: totalValueUsd, valueSource }),
    dealersState: dealerComparison(dealers).some((r) => r.termsKnown > 0) ? 'PARTIAL' : 'UNKNOWN',
    pins: hardAssetPins(dealers).state,
    note: holdings.length === 0
      ? 'NO_DATA: no holdings recorded. Nothing is seeded — totals read UNKNOWN, never $0.'
      : 'Owner-recorded holdings, UNVERIFIED. Totals are UNKNOWN unless every input is known and sourced.',
  };
}

/* ---------------- Coinbase Card prep (checklist only) ---------------- */

export type CoinbasePrepState = 'NOT_STARTED' | 'EXISTING_ACCOUNT_CHECK' | 'IN_PROGRESS' | 'DONE';

export interface CoinbaseChecklistItem {
  id: string;
  label: string;
  detail: string;
  state: CoinbasePrepState;
  /** Who does it: Daniel himself, always, for account steps. */
  actor: 'DANIEL' | 'MTI6_PREPARES';
}

export const COINBASE_CARD_PREP_NOTE =
  'Coinbase Card preparation only. MTI6 never holds, asks for, ' +
  'or records card numbers, CVVs, PINs or account credentials — ' +
  'no card number field exists anywhere in this contract. ' +
  'Daniel opens and controls any account himself. Card funding ' +
  'comes only from verified profits (see evaluateDistribution); ' +
  'principal and unrealized gains never fund spending.';

export const COINBASE_CARD_CHECKLIST: readonly CoinbaseChecklistItem[] = [
  { id: 'existing-account-check', label: 'Check for an existing Coinbase account first',
    detail: 'Before any signup: check whether Daniel already has a Coinbase account (including under a second email). An existing account always takes precedence over a new signup.',
    state: 'EXISTING_ACCOUNT_CHECK', actor: 'DANIEL' },
  { id: 'ny-eligibility', label: 'Confirm New York eligibility at signup time',
    detail: 'Daniel is in New York. Coinbase Card availability/terms for NY residents must be confirmed on Coinbase\u2019s own current terms when he applies — eligibility recorded here as NY-eligible to verify, never assumed from memory.',
    state: 'NOT_STARTED', actor: 'DANIEL' },
  { id: 'identity-verification', label: 'Identity verification (Daniel only)',
    detail: 'KYC/identity steps are Daniel\u2019s alone, on Coinbase\u2019s own site/app. MTI6 never collects identity documents or credentials.',
    state: 'NOT_STARTED', actor: 'DANIEL' },
  { id: 'funding-source', label: 'Decide funding source: verified profits only',
    detail: 'The card is funded only from verified profits under the profits-only gate. No verified profit recorded => funding stays UNKNOWN and nothing is loaded.',
    state: 'NOT_STARTED', actor: 'MTI6_PREPARES' },
  { id: 'rewards-terms', label: 'Read current rewards/fees terms at the source',
    detail: 'Rewards rates, fees and limits change; they are read on Coinbase\u2019s current terms at application time and recorded with provenance — never quoted from memory here.',
    state: 'NOT_STARTED', actor: 'DANIEL' },
  { id: 'no-card-data', label: 'No card data in MTI6 — ever',
    detail: 'Card number, CVV, PIN and expiry are never entered into, stored by, or displayed in MTI6. The checklist tracks preparation state only.',
    state: 'NOT_STARTED', actor: 'MTI6_PREPARES' },
];

export function coinbasePrepSummary(
  items: readonly CoinbaseChecklistItem[] = COINBASE_CARD_CHECKLIST,
): { state: CoinbasePrepState; done: number; total: number; note: string } {
  const done = items.filter((i) => i.state === 'DONE').length;
  const state: CoinbasePrepState = done === items.length ? 'DONE'
    : items.some((i) => i.state === 'IN_PROGRESS') ? 'IN_PROGRESS'
    : items.some((i) => i.state === 'EXISTING_ACCOUNT_CHECK') ? 'EXISTING_ACCOUNT_CHECK'
    : 'NOT_STARTED';
  return { state, done, total: items.length, note: COINBASE_CARD_PREP_NOTE };
}

/* ---------------- honesty guard ---------------- */

export function hardAssetsCoreHonestyViolations(): string[] {
  const bad: string[] = [];
  if (HARD_ASSET_FAMILIES.length !== 5) bad.push('family-count');
  if (HARD_ASSET_EARNINGS_CATEGORIES.length !== 5) bad.push('additive-category-count');
  const dash = hardAssetDashboard();
  if (dash.holdingsState !== 'NO_DATA' || dash.totalCostUsd !== null ||
      dash.totalValueUsd !== null || dash.profit.state !== 'UNKNOWN' ||
      dash.profit.profitUsd !== null) bad.push('empty-dashboard-not-unknown');
  if (dash.pins !== 'NO_PINS') bad.push('pins-invented');
  if (HARD_ASSET_DEALERS.some((d) => d.premiumOverSpot !== null || d.pin !== null ||
      d.truthState !== 'UNVERIFIED')) bad.push('dealer-terms-seeded');
  if (assessProfit({ costUsd: null, valueUsd: 100, valueSource: 'x' }).state !== 'UNKNOWN') {
    bad.push('unknown-cost-profit-invented');
  }
  if (evaluateDistribution({ purpose: 'test', verifiedProfitUsd: null, requestedUsd: 10 }).state !== 'UNKNOWN') {
    bad.push('unknown-profit-distribution-allowed');
  }
  if (evaluateDistribution({ purpose: 'test', verifiedProfitUsd: 5, requestedUsd: 10 }).state !== 'BLOCKED') {
    bad.push('excess-distribution-allowed');
  }
  if (!validateHardAssetHolding({ family: 'precious', label: 'x', provenance: 'y', quantity: 0 }).ok === false) {
    bad.push('zero-quantity-accepted');
  }
  const coinbase = JSON.stringify(COINBASE_CARD_CHECKLIST);
  if (/\b\d{13,19}\b/.test(coinbase)) bad.push('card-number-like-data-present');
  if (coinbasePrepSummary().state !== 'EXISTING_ACCOUNT_CHECK') bad.push('coinbase-state');
  return bad;
}
