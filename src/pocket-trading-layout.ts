/* Pocket-style trading layout — MTI6 mapping, prepare only.
 *
 * Daniel wants the trading screen set up looking like Pocket
 * Option (asset strip on top, big chart in the center, right
 * rail with amount / expiry / UP / DOWN, history along the
 * bottom) but with the MTI6 setup and MTI6 truth rules. This
 * module is that layout spec plus the pure logic behind the
 * right rail: an expiry ladder (5s..4h), amount presets, and
 * an UP/DOWN *prepare* classifier. It also audits the
 * Pocket-style feature list against honest MTI6 state.
 *
 * Pure data + pure functions: fetches nothing, connects to no
 * venue/wallet/provider, holds no key, places nothing.
 *
 * Execution is GATED/DISABLED always (owner gate): UP/DOWN here
 * only prepares a direction ticket — placed is always false,
 * canExecute is always false, and canExecuteTransaction()
 * always returns false. No payout, balance, or profit is ever
 * fabricated: payout is UNKNOWN (null) unless a measured
 * payout % is passed in, balance is NO_DATA (null) unless a
 * measured balance is passed in, UNKNOWN is never 0, NO_DATA
 * is never 0, and an explicit typed 0 is a known 0. A 100%
 * profit / 100% win rate is impossible (noise, spread, fees,
 * gaps, and the house payout being under 100% by design);
 * a claimed payout of 100% or more is rejected as invalid,
 * never displayed as achievable.
 *
 * Baseline taken from the trading-screen-pro lane brief (NOT
 * re-measured by this module): graph/chart, 36 timeframes,
 * 91 risks, 59 indicators, order book, alerts, journal.
 */

export const POCKET_TRADING_TRUTH = {
  mode: 'OBSERVE_PREPARE_ONLY',
  execution: 'DISABLED',
  canExecute: false,
  placed: false,
  guaranteedProfit: false,
  winRate100Possible: false,
  profit100Possible: false,
  styleNote:
    'Pocket-Option-style layout (look and arrangement only) ' +
    'mapped onto MTI6 panels and MTI6 truth states. The look ' +
    'does not connect MTI6 to Pocket Option or any venue.',
  payoutNote:
    'Payout % is UNKNOWN unless a measured value is passed ' +
    'in. It is never guessed, averaged, or defaulted.',
  balanceNote:
    'Balance is NO_DATA unless a measured value is passed ' +
    'in. NO_DATA is never shown as $0.00.',
  baselineNote:
    'Graph, 36 timeframes, 91 risks, 59 indicators, order ' +
    'book, alerts, and journal are taken as already present ' +
    'from the lane brief; this module did not re-measure them.',
  affectsCanonical: false,
} as const;

/** Owner gate: financial execution is disabled by design. */
export function canExecuteTransaction(): false {
  return false;
}

/* ------------------------------------------------------------------ */
/* Layout spec: Pocket-style regions mapped to MTI6.                   */
/* ------------------------------------------------------------------ */

export type LayoutRegionId =
  | 'ASSET_STRIP_TOP' | 'CHART_CENTER'
  | 'RIGHT_RAIL' | 'HISTORY_BOTTOM';

/** LOCAL: typed-in / on-device only. NOT_CONNECTED: feed, venue,
 *  or history not connected. UNMEASURED: measurable, not measured.
 *  GATED: blocked by the owner execution gate. */
export type RegionDataState =
  | 'LOCAL' | 'NOT_CONNECTED' | 'UNMEASURED' | 'GATED';

export interface LayoutRegion {
  id: LayoutRegionId;
  /** Where it sits on screen, in plain words. */
  position: string;
  /** What the Pocket-style screen puts there. */
  pocketStyle: string;
  /** What MTI6 puts there instead / in addition. */
  mti6Mapping: string;
  /** Named slots inside the region, top-to-bottom / left-to-right. */
  contents: string[];
  /** Rough share of screen area; the chart is the big one. */
  areaSharePercent: number;
  /** Narrow-screen (phone) behaviour of this region. */
  narrowScreen: string;
  dataState: RegionDataState;
  /** Exactly what is honest vs missing in this region. */
  honestyNote: string;
  prepareOnly: true;
  canExecute: false;
  guaranteedProfit: false;
}

type RegionInput = Omit<LayoutRegion,
  'prepareOnly' | 'canExecute' | 'guaranteedProfit'>;
const R = (r: RegionInput): LayoutRegion => ({
  ...r, prepareOnly: true, canExecute: false, guaranteedProfit: false,
});

export const POCKET_LAYOUT_REGIONS: LayoutRegion[] = [
  R({ id: 'ASSET_STRIP_TOP', position: 'Top strip, full width',
    pocketStyle: 'Row of asset tabs (currencies, crypto, stocks, ' +
      'commodities), each showing its payout %; tap to switch chart.',
    mti6Mapping: 'MTI6 asset/watchlist strip: same tab row, but each ' +
      'tab shows payout as UNKNOWN until a measured payout source ' +
      'exists, and carries the MTI6 connection/freshness badge.',
    contents: ['asset-tabs', 'payout-percent-per-asset',
      'asset-search', 'connection-freshness-badge'],
    areaSharePercent: 8,
    narrowScreen: 'Tabs scroll sideways; payout stays visible per tab.',
    dataState: 'NOT_CONNECTED',
    honestyNote: 'Asset names can be listed locally; payout % per ' +
      'asset is NOT_CONNECTED, so every tab reads payout UNKNOWN, ' +
      'never a made-up percentage.' }),
  R({ id: 'CHART_CENTER', position: 'Center, the big area',
    pocketStyle: 'Large price chart filling the middle, with chart ' +
      'type switch (candles / line / area), timeframe, and ' +
      'indicator overlays.',
    mti6Mapping: 'MTI6 graph/chart with its 36 timeframes and 59 ' +
      'indicators (baseline per lane brief), plus order book and ' +
      'alerts reachable from the chart edge; demo/simulated data ' +
      'is labeled as such, never dressed as live.',
    contents: ['price-chart', 'chart-type-switch', 'timeframe-picker',
      'indicator-overlays', 'order-book-edge', 'alerts-edge'],
    areaSharePercent: 62,
    narrowScreen: 'Chart stays first and largest; rails stack below it.',
    dataState: 'UNMEASURED',
    honestyNote: 'Chart/indicators are baseline-present per the lane ' +
      'brief (not re-measured here); live-feed freshness is ' +
      'UNMEASURED until a governed feed timestamp exists.' }),
  R({ id: 'RIGHT_RAIL', position: 'Right rail, vertical column',
    pocketStyle: 'Amount box with +/- and presets, expiry-time ' +
      'picker, payout display, then big green UP and red DOWN ' +
      'buttons that place the trade.',
    mti6Mapping: 'Same rail, MTI6 rules: amount presets + typed ' +
      'amount, expiry ladder 5s..4h, payout UNKNOWN unless ' +
      'measured, and UP/DOWN buttons that only PREPARE a ' +
      'direction ticket (placed:false) under the risk-profile cap.',
    contents: ['amount-presets', 'amount-input', 'expiry-picker',
      'payout-display', 'up-prepare-button', 'down-prepare-button',
      'risk-cap-line'],
    areaSharePercent: 18,
    narrowScreen: 'Rail becomes a bottom sheet under the chart; ' +
      'UP/DOWN stay thumb-sized and side by side.',
    dataState: 'GATED',
    honestyNote: 'Amount/expiry/payout logic is local and honest; ' +
      'the UP/DOWN action is GATED — it prepares, it never ' +
      'places, submits, or signs anything.' }),
  R({ id: 'HISTORY_BOTTOM', position: 'Bottom strip, full width',
    pocketStyle: 'Open trades with countdowns, then closed-trade ' +
      'history with win/loss and profit per trade.',
    mti6Mapping: 'MTI6 prepared-ticket + journal strip: prepared ' +
      'UP/DOWN tickets and journal entries on-device; open-trade ' +
      'count is NO_DATA (nothing can be opened here), never 0 ' +
      'pretending to be measured, and no profit column is ' +
      'invented for trades that never happened.',
    contents: ['prepared-tickets', 'open-trades', 'journal-history',
      'outcome-column'],
    areaSharePercent: 12,
    narrowScreen: 'Collapses to a one-line summary that expands on tap.',
    dataState: 'LOCAL',
    honestyNote: 'Prepared tickets and journal are local records; ' +
      'venue trade history is NOT_CONNECTED and open trades are ' +
      'NO_DATA, both labeled instead of zero-filled.' }),
];

export function layoutRegionById(id: string): LayoutRegion | null {
  return POCKET_LAYOUT_REGIONS.find((r) => r.id === id) ?? null;
}

/* ------------------------------------------------------------------ */
/* Expiry ladder: 5s .. 4h.                                            */
/*                                                                     */
/* CANONICAL SOURCE (2026-12-26): EXPIRY_OPTIONS below and             */
/* AMOUNT_PRESETS further down are the ONE list for the whole          */
/* Pocket screen. PocketTradingPanel derives its time buttons,         */
/* plain-words labels, and amount presets from these two exports       */
/* and keeps no list of its own, so the panel and this logic           */
/* cannot drift apart again (they did: panel 8 rungs 5s..1h and       */
/* $1..$100 vs layout 14 rungs 5s..4h and $1..$500).                   */
/* ------------------------------------------------------------------ */

export type ExpiryId =
  | '5s' | '15s' | '30s' | '1m' | '2m' | '3m' | '5m' | '10m'
  | '15m' | '30m' | '1h' | '2h' | '3h' | '4h';

export interface ExpiryOption {
  id: ExpiryId;
  label: string;
  /** Plain words for big-label display, e.g. '5 minutes'. */
  plainLabel: string;
  seconds: number;
  /** Plain-words risk note; shortest expiries are mostly noise. */
  riskNote: string;
}

export const EXPIRY_OPTIONS: ExpiryOption[] = [
  { id: '5s', label: '5 sec', plainLabel: '5 seconds', seconds: 5,
    riskNote: 'Almost pure noise; spread alone can decide it.' },
  { id: '15s', label: '15 sec', plainLabel: '15 seconds', seconds: 15,
    riskNote: 'Noise-dominated; no indicator is meaningful here.' },
  { id: '30s', label: '30 sec', plainLabel: '30 seconds', seconds: 30,
    riskNote: 'Still mostly noise; one tick can flip the result.' },
  { id: '1m', label: '1 min', plainLabel: '1 minute', seconds: 60,
    riskNote: 'Very short; fees/spread weigh heavily.' },
  { id: '2m', label: '2 min', plainLabel: '2 minutes', seconds: 120,
    riskNote: 'Short; needs a strong, immediate move.' },
  { id: '3m', label: '3 min', plainLabel: '3 minutes', seconds: 180,
    riskNote: 'Short; trend must already be moving.' },
  { id: '5m', label: '5 min', plainLabel: '5 minutes', seconds: 300,
    riskNote: 'Common short expiry; still noise-prone.' },
  { id: '10m', label: '10 min', plainLabel: '10 minutes', seconds: 600,
    riskNote: 'Short-term; indicators start to mean something.' },
  { id: '15m', label: '15 min', plainLabel: '15 minutes', seconds: 900,
    riskNote: 'Short-term; aligns with a 15m chart timeframe.' },
  { id: '30m', label: '30 min', plainLabel: '30 minutes', seconds: 1800,
    riskNote: 'Medium-short; news can land inside the window.' },
  { id: '1h', label: '1 hour', plainLabel: '1 hour', seconds: 3600,
    riskNote: 'Medium; session/news context matters.' },
  { id: '2h', label: '2 hours', plainLabel: '2 hours', seconds: 7200,
    riskNote: 'Medium-long; trend has room, reversal risk grows.' },
  { id: '3h', label: '3 hours', plainLabel: '3 hours', seconds: 10800,
    riskNote: 'Long for this style; event risk inside window.' },
  { id: '4h', label: '4 hours', plainLabel: '4 hours', seconds: 14400,
    riskNote: 'Longest on the ladder; aligns with a 4h timeframe.' },
];

export function expiryById(id: string): ExpiryOption | null {
  return EXPIRY_OPTIONS.find((e) => e.id === id) ?? null;
}

export function expiryBySeconds(seconds: number): ExpiryOption | null {
  return EXPIRY_OPTIONS.find((e) => e.seconds === seconds) ?? null;
}

/* ------------------------------------------------------------------ */
/* Amount presets + validation.                                        */
/* ------------------------------------------------------------------ */

/** CANONICAL amount presets for the whole Pocket screen (see the
 *  expiry-ladder note above): PocketTradingPanel re-exports this
 *  exact list. MTI6 prepare presets (plain amounts). NOT venue
 *  minimums/maximums — no venue is connected, so venue limits
 *  are UNKNOWN and are never implied by this list. */
export const AMOUNT_PRESETS: readonly number[] =
  [1, 5, 10, 25, 50, 100, 250, 500];

export type MaybeNumber = number | null | undefined;

const isKnown = (v: MaybeNumber): v is number =>
  typeof v === 'number' && Number.isFinite(v);

export type HelperState = 'KNOWN' | 'UNKNOWN' | 'INVALID';

export interface AmountValidation {
  state: HelperState;
  reason: string;
  amount: number | null;
  isPreset: boolean;
  canExecute: false;
}

/** Amount must be a known finite number above 0. UNKNOWN
 *  (null/undefined/NaN/Infinity) stays UNKNOWN, never 0;
 *  an explicit 0 is known but INVALID as a prepare amount. */
export function validateAmount(amount: MaybeNumber): AmountValidation {
  if (!isKnown(amount)) {
    return { state: 'UNKNOWN', amount: null, isPreset: false,
      canExecute: false,
      reason: 'Amount is UNKNOWN; it stays UNKNOWN, never 0.' };
  }
  if (amount <= 0) {
    return { state: 'INVALID', amount: null, isPreset: false,
      canExecute: false,
      reason: 'Amount must be above 0 to prepare a direction ticket.' };
  }
  return { state: 'KNOWN', amount, canExecute: false,
    isPreset: AMOUNT_PRESETS.includes(amount),
    reason: 'Amount is a known positive number. Prepare only; ' +
      'venue minimum/maximum are UNKNOWN (no venue connected).' };
}

/** Balance display state. No measured balance => NO_DATA with
 *  value null, never 0. An explicit measured 0 is KNOWN 0. */
export function balanceState(balance: MaybeNumber): {
  state: 'KNOWN' | 'NO_DATA' | 'INVALID';
  value: number | null;
  reason: string;
  canExecute: false;
} {
  if (!isKnown(balance)) {
    return { state: 'NO_DATA', value: null, canExecute: false,
      reason: 'No measured balance is connected; balance is ' +
        'NO_DATA, never $0.00.' };
  }
  if (balance < 0) {
    return { state: 'INVALID', value: null, canExecute: false,
      reason: 'A negative balance input is invalid, not displayed.' };
  }
  return { state: 'KNOWN', value: balance, canExecute: false,
    reason: 'Measured/typed balance passed in by the caller.' };
}

/* ------------------------------------------------------------------ */
/* Risk-profile cap check (plain inputs only).                         */
/* ------------------------------------------------------------------ */

export interface RiskProfileInput {
  /** Hard cap: largest amount one prepared ticket may carry. */
  maxAmountPerPrepare?: MaybeNumber;
  /** Cap as % of balance, e.g. 2 = 2% of balance per ticket. */
  maxPercentOfBalance?: MaybeNumber;
}

export type CapCheckState = 'PASS' | 'FAIL' | 'UNKNOWN';

export interface RiskCapResult {
  state: CapCheckState;
  reason: string;
  /** Effective cap when computable, else null (UNKNOWN). */
  effectiveCap: number | null;
  amountCapCheck: CapCheckState;
  percentCapCheck: CapCheckState;
  canExecute: false;
}

/** Checks a prepare amount against the owner's risk-profile
 *  caps. A cap that was not provided, or a % cap with NO_DATA
 *  balance, is UNKNOWN — never silently treated as PASS, and
 *  never as a 0 cap. Any FAIL fails the whole check; otherwise
 *  any UNKNOWN makes the whole check UNKNOWN. */
export function checkRiskCap(input: {
  amount: MaybeNumber;
  balance?: MaybeNumber;
  riskProfile?: RiskProfileInput | null;
}): RiskCapResult {
  const { amount, balance, riskProfile } = input;
  const base = { effectiveCap: null, canExecute: false as const };
  if (!isKnown(amount) || amount <= 0) {
    return { ...base, state: 'UNKNOWN',
      amountCapCheck: 'UNKNOWN', percentCapCheck: 'UNKNOWN',
      reason: 'Amount is UNKNOWN/invalid; cap check stays UNKNOWN.' };
  }
  const maxAmount = riskProfile?.maxAmountPerPrepare;
  const maxPercent = riskProfile?.maxPercentOfBalance;

  let amountCapCheck: CapCheckState = 'UNKNOWN';
  if (isKnown(maxAmount)) {
    amountCapCheck = maxAmount > 0 && amount <= maxAmount
      ? 'PASS' : 'FAIL';
  }
  let percentCapCheck: CapCheckState = 'UNKNOWN';
  let percentCap: number | null = null;
  if (isKnown(maxPercent) && isKnown(balance) && balance >= 0) {
    percentCap = (balance * maxPercent) / 100;
    percentCapCheck = maxPercent > 0 && maxPercent <= 100 &&
      amount <= percentCap ? 'PASS' : 'FAIL';
  }

  const caps = [isKnown(maxAmount) && maxAmount > 0 ? maxAmount : null,
    percentCap].filter((c): c is number => c !== null);
  const effectiveCap = caps.length > 0 ? Math.min(...caps) : null;

  if (amountCapCheck === 'FAIL' || percentCapCheck === 'FAIL') {
    return { state: 'FAIL', effectiveCap, amountCapCheck,
      percentCapCheck, canExecute: false,
      reason: 'Amount exceeds the risk-profile cap; ticket is ' +
        'blocked from preparation at this size.' };
  }
  if (amountCapCheck === 'UNKNOWN' || percentCapCheck === 'UNKNOWN') {
    const missing = [
      amountCapCheck === 'UNKNOWN' ? 'max-amount cap' : null,
      percentCapCheck === 'UNKNOWN'
        ? (isKnown(maxPercent) ? 'balance (NO_DATA)' : '%-of-balance cap')
        : null,
    ].filter(Boolean).join(' and ');
    return { state: 'UNKNOWN', effectiveCap, amountCapCheck,
      percentCapCheck, canExecute: false,
      reason: `Cap check is UNKNOWN: ${missing} not provided. ` +
        'UNKNOWN is not a pass.' };
  }
  return { state: 'PASS', effectiveCap, amountCapCheck,
    percentCapCheck, canExecute: false,
    reason: 'Amount is within both risk-profile caps. ' +
      'Prepare only; execution DISABLED.' };
}

/* ------------------------------------------------------------------ */
/* UP/DOWN direction prepare classifier.                               */
/* ------------------------------------------------------------------ */

export type Direction = 'UP' | 'DOWN';

export interface PrepareDirectionInput {
  direction?: string | null;
  assetId?: string | null;
  amount?: MaybeNumber;
  /** Expiry ladder id, e.g. '5m'. Takes precedence if both given. */
  expiryId?: string | null;
  /** Or expiry in seconds; must match a ladder rung exactly. */
  expirySeconds?: MaybeNumber;
  /** Measured payout % from a real source, e.g. 82 = 82%.
   *  Omit/null => payout UNKNOWN. >= 100 is impossible. */
  measuredPayoutPercent?: MaybeNumber;
  /** Measured/typed balance. Omit/null => NO_DATA. */
  balance?: MaybeNumber;
  riskProfile?: RiskProfileInput | null;
}

export type PrepareCheckId =
  | 'asset-present' | 'direction-valid' | 'amount-valid'
  | 'expiry-valid' | 'risk-cap' | 'payout-measured'
  | 'execution-gate';

export interface PrepareCheck {
  id: PrepareCheckId;
  state: 'PASS' | 'FAIL' | 'UNKNOWN' | 'GATED';
  detail: string;
}

export interface PreparedDirection {
  /** PREPARED = ticket ready to review; PREPARED_WITH_UNKNOWNS =
   *  ticket formed but some check is UNKNOWN (named in checks);
   *  BLOCKED = a FAIL check stops preparation. There is no
   *  placed/executed state. */
  state: 'PREPARED' | 'PREPARED_WITH_UNKNOWNS' | 'BLOCKED';
  reason: string;
  direction: Direction | null;
  assetId: string | null;
  amount: number | null;
  isPresetAmount: boolean;
  expiry: ExpiryOption | null;
  payoutState: 'KNOWN' | 'UNKNOWN' | 'INVALID';
  payoutPercent: number | null;
  /** amount * payout% — arithmetic on a measured input only,
   *  never a promise. Null while payout is UNKNOWN. */
  potentialPayoutAmount: number | null;
  /** Win rate needed to break even at the measured payout
   *  (math, not a promise). Null while payout is UNKNOWN. */
  breakEvenWinRatePercent: number | null;
  /** Fixed-time direction risk: the full amount is at risk. */
  amountAtRisk: number | null;
  balanceState: 'KNOWN' | 'NO_DATA' | 'INVALID';
  balance: number | null;
  riskCap: RiskCapResult;
  checks: PrepareCheck[];
  placed: false;
  execution: 'DISABLED';
  canExecute: false;
  guaranteedProfit: false;
  winRate100Possible: false;
}

/** Classify an UP/DOWN tap as a prepared ticket (or a blocked
 *  one). This never places anything: placed:false and
 *  canExecute:false on every outcome, including PREPARED. */
export function prepareDirection(
  input: PrepareDirectionInput,
): PreparedDirection {
  const checks: PrepareCheck[] = [];

  const assetId = typeof input.assetId === 'string' &&
    input.assetId.trim().length > 0 ? input.assetId.trim() : null;
  checks.push({ id: 'asset-present',
    state: assetId ? 'PASS' : 'FAIL',
    detail: assetId ? `Asset: ${assetId}.`
      : 'No asset selected; pick one from the top strip first.' });

  const direction: Direction | null =
    input.direction === 'UP' || input.direction === 'DOWN'
      ? input.direction : null;
  checks.push({ id: 'direction-valid',
    state: direction ? 'PASS' : 'FAIL',
    detail: direction ? `Direction: ${direction} (prepare only).`
      : 'Direction must be UP or DOWN.' });

  const amountCheck = validateAmount(input.amount);
  checks.push({ id: 'amount-valid',
    state: amountCheck.state === 'KNOWN' ? 'PASS' : 'FAIL',
    detail: amountCheck.reason });

  const expiry = input.expiryId
    ? expiryById(input.expiryId)
    : isKnown(input.expirySeconds)
      ? expiryBySeconds(input.expirySeconds) : null;
  checks.push({ id: 'expiry-valid',
    state: expiry ? 'PASS' : 'FAIL',
    detail: expiry
      ? `Expiry ${expiry.label}. ${expiry.riskNote}`
      : 'Expiry must be a ladder rung from 5s to 4h.' });

  const bal = balanceState(input.balance);
  const riskCap = checkRiskCap({
    amount: amountCheck.amount, balance: input.balance,
    riskProfile: input.riskProfile,
  });
  checks.push({ id: 'risk-cap',
    state: riskCap.state === 'PASS' ? 'PASS'
      : riskCap.state === 'FAIL' ? 'FAIL' : 'UNKNOWN',
    detail: riskCap.reason });

  let payoutState: PreparedDirection['payoutState'] = 'UNKNOWN';
  let payoutPercent: number | null = null;
  if (isKnown(input.measuredPayoutPercent)) {
    if (input.measuredPayoutPercent > 0 &&
        input.measuredPayoutPercent < 100) {
      payoutState = 'KNOWN';
      payoutPercent = input.measuredPayoutPercent;
    } else {
      payoutState = 'INVALID';
    }
  }
  checks.push({ id: 'payout-measured',
    state: payoutState === 'KNOWN' ? 'PASS'
      : payoutState === 'INVALID' ? 'FAIL' : 'UNKNOWN',
    detail: payoutState === 'KNOWN'
      ? `Measured payout ${payoutPercent}% passed in; ` +
        'payout math below is arithmetic, not a promise.'
      : payoutState === 'INVALID'
        ? 'Claimed payout must be above 0% and below 100%; ' +
          '100% profit is impossible and is rejected, not shown.'
        : 'Payout is UNKNOWN (no measured source connected); ' +
          'it is never guessed or defaulted.' });

  checks.push({ id: 'execution-gate', state: 'GATED',
    detail: 'Execution is DISABLED by owner gate: this ticket ' +
      'is prepared for review/practice only and cannot be placed.' });

  const blocked = checks.some((c) => c.state === 'FAIL');
  const hasUnknown = checks.some((c) => c.state === 'UNKNOWN');
  const state = blocked ? 'BLOCKED'
    : hasUnknown ? 'PREPARED_WITH_UNKNOWNS' : 'PREPARED';

  const amount = amountCheck.amount;
  return {
    state,
    reason: blocked
      ? 'Preparation blocked: ' + checks
          .filter((c) => c.state === 'FAIL').map((c) => c.id)
          .join(', ') + '. Nothing was placed.'
      : hasUnknown
        ? 'Ticket prepared with UNKNOWN checks (' + checks
            .filter((c) => c.state === 'UNKNOWN').map((c) => c.id)
            .join(', ') + '). Review only; nothing was placed.'
        : 'Ticket prepared and all checks pass. Review/practice ' +
          'only; execution DISABLED, nothing was placed.',
    direction, assetId, amount,
    isPresetAmount: amountCheck.isPreset,
    expiry, payoutState, payoutPercent,
    potentialPayoutAmount: amount !== null && payoutPercent !== null
      ? (amount * payoutPercent) / 100 : null,
    breakEvenWinRatePercent: payoutPercent !== null
      ? 10000 / (100 + payoutPercent) : null,
    amountAtRisk: amount,
    balanceState: bal.state, balance: bal.value,
    riskCap, checks,
    placed: false, execution: 'DISABLED', canExecute: false,
    guaranteedProfit: false, winRate100Possible: false,
  };
}

/* ------------------------------------------------------------------ */
/* Missing-check audit: Pocket-style features vs honest MTI6 state.    */
/* ------------------------------------------------------------------ */

export type FeatureStatus = 'PRESENT' | 'PARTIAL' | 'MISSING' | 'GATED';

export interface PocketFeatureRow {
  id: string;
  /** The Pocket-style feature being checked. */
  feature: string;
  status: FeatureStatus;
  /** Honest MTI6 state today, in plain words. */
  mti6State: string;
  /** The next concrete step, or the gate that must move first. */
  nextStep: string;
  prepareOnly: true;
  canExecute: false;
  guaranteedProfit: false;
}

type RowInput = Omit<PocketFeatureRow,
  'prepareOnly' | 'canExecute' | 'guaranteedProfit'>;
const F = (r: RowInput): PocketFeatureRow => ({
  ...r, prepareOnly: true, canExecute: false, guaranteedProfit: false,
});

export const POCKET_FEATURE_AUDIT: PocketFeatureRow[] = [
  F({ id: 'asset-list-payout', feature: 'Asset list with payout % per asset',
    status: 'PARTIAL',
    mti6State: 'Asset strip is specified in this layout and assets ' +
      'can be listed locally, but payout % per asset has no ' +
      'connected source, so every asset reads payout UNKNOWN.',
    nextStep: 'Connect a governed payout/quote source and label ' +
      'each payout with source + freshness before showing a number.' }),
  F({ id: 'chart-types', feature: 'Chart types (candles / line / area / bars)',
    status: 'PARTIAL',
    mti6State: 'MTI6 graph/chart is baseline-present per the lane ' +
      'brief (not re-measured here); which chart types it ' +
      'actually offers is UNMEASURED in this module.',
    nextStep: 'Measure the live chart type switch, then wire the ' +
      'center-chart type picker to exactly the types that exist.' }),
  F({ id: 'indicators', feature: 'Indicators / overlays',
    status: 'PRESENT',
    mti6State: '59 indicators baseline-present per the lane brief ' +
      '(not re-measured here), reachable from the center chart.',
    nextStep: 'Verify the 59 against the live build and pin the ' +
      'owner favorites to the chart edge; no new build needed.' }),
  F({ id: 'expiry', feature: 'Expiry time picker',
    status: 'PARTIAL',
    mti6State: 'Full 14-rung 5s..4h expiry ladder is defined in ' +
      'this module and the right-rail panel derives its time ' +
      'buttons from it (one canonical list, 2026-12-26); no venue ' +
      'expiry exists because execution is gated, nothing placed.',
    nextStep: 'Venue expiry stays gated with execution; keep the ' +
      'panel deriving from EXPIRY_OPTIONS, never a second list.' }),
  F({ id: 'amount', feature: 'Amount box with presets',
    status: 'PARTIAL',
    mti6State: 'The 8 amount presets ($1..$500) are defined here ' +
      'and the right-rail panel re-exports that exact list and ' +
      'validates typed amounts with validateAmount (2026-12-26); ' +
      'venue minimum/maximum are UNKNOWN, never implied.',
    nextStep: 'Wire checkRiskCap into the panel with Daniel\'s cap ' +
      'values; keep one preset list, never a second one.' }),
  F({ id: 'up-down', feature: 'UP / DOWN buttons',
    status: 'GATED',
    mti6State: 'UP/DOWN prepare classifier exists here and forms a ' +
      'reviewable ticket, but placing is GATED/DISABLED by owner ' +
      'gate: placed:false and canExecute:false always.',
    nextStep: 'None without Daniel\'s specific execution ruling; ' +
      'buttons prepare/practice only until then.' }),
  F({ id: 'payout-display', feature: 'Payout display (expected return)',
    status: 'MISSING',
    mti6State: 'Display slot is specified in the right rail, but ' +
      'the value is UNKNOWN: no measured payout source is ' +
      'connected and payout is never fabricated.',
    nextStep: 'Connect a measured payout source; until then the ' +
      'slot honestly reads payout UNKNOWN.' }),
  F({ id: 'balance', feature: 'Account balance',
    status: 'MISSING',
    mti6State: 'No wallet/venue balance is connected, so balance ' +
      'is NO_DATA — shown as NO_DATA, never as $0.00.',
    nextStep: 'Owner ruling + a governed read-only balance source; ' +
      'a typed balance can be passed in meanwhile, labeled typed.' }),
  F({ id: 'open-trades', feature: 'Open trades with countdown',
    status: 'GATED',
    mti6State: 'Nothing can be opened in MTI6 while execution is ' +
      'gated, so open trades are NO_DATA (unmeasured), not a ' +
      'measured 0; prepared tickets are shown instead.',
    nextStep: 'Show prepared tickets with their expiry labels; ' +
      'real open trades stay gated with execution.' }),
  F({ id: 'history', feature: 'Trade history',
    status: 'PARTIAL',
    mti6State: 'Journal is baseline-present per the lane brief ' +
      '(local records); venue trade history is NOT_CONNECTED ' +
      'and no win/loss or profit rows are invented.',
    nextStep: 'Render journal/prepared-ticket history in the ' +
      'bottom strip with outcomes UNKNOWN until recorded.' }),
  F({ id: 'signals', feature: 'Trading signals',
    status: 'PARTIAL',
    mti6State: 'Alerts are baseline-present per the lane brief; ' +
      'directional buy/sell signals are not connected and no ' +
      'signal is presented as a profit promise.',
    nextStep: 'Keep alerts as owner-set conditions; any signal ' +
      'source needs its own ruling, source label, and track ' +
      'record before it is shown.' }),
  F({ id: 'social-copy', feature: 'Social feed / copy trading',
    status: 'MISSING',
    mti6State: 'No social feed and no copy trading exist in MTI6; ' +
      'copying another trader would also be execution, which ' +
      'is gated.',
    nextStep: 'Owner ruling first; if ever built, observe-only ' +
      'profiles before any copy action is even discussed.' }),
  F({ id: 'tournaments', feature: 'Tournaments / competitions',
    status: 'MISSING',
    mti6State: 'No tournaments, leaderboards, or prize pools ' +
      'exist in MTI6, and no standings are fabricated.',
    nextStep: 'Owner ruling first; a local paper-practice ' +
      'leaderboard is the only honest first step.' }),
  F({ id: 'demo-account', feature: 'Demo / practice account',
    status: 'PARTIAL',
    mti6State: 'Paper-practice is specified in the trading-screen ' +
      'panels (local, labeled SIMULATED); there is no demo ' +
      'account with a fabricated balance or live fills.',
    nextStep: 'Wire prepared tickets into paper practice with a ' +
      'clearly labeled simulated balance Daniel sets himself.' }),
];

export function pocketFeatureById(id: string): PocketFeatureRow | null {
  return POCKET_FEATURE_AUDIT.find((r) => r.id === id) ?? null;
}

export interface PocketTradingAudit {
  layoutRegionCount: number;
  expiryOptionCount: number;
  expiryMinSeconds: number;
  expiryMaxSeconds: number;
  amountPresetCount: number;
  featureCount: number;
  byStatus: Record<FeatureStatus, number>;
  baselineRemeasured: false;
  execution: 'DISABLED';
  canExecute: false;
  placed: false;
}

/** Counts are derived from the registries above, never typed. */
export function pocketTradingAudit(): PocketTradingAudit {
  const byStatus: Record<FeatureStatus, number> =
    { PRESENT: 0, PARTIAL: 0, MISSING: 0, GATED: 0 };
  for (const r of POCKET_FEATURE_AUDIT) byStatus[r.status]++;
  const seconds = EXPIRY_OPTIONS.map((e) => e.seconds);
  return {
    layoutRegionCount: POCKET_LAYOUT_REGIONS.length,
    expiryOptionCount: EXPIRY_OPTIONS.length,
    expiryMinSeconds: Math.min(...seconds),
    expiryMaxSeconds: Math.max(...seconds),
    amountPresetCount: AMOUNT_PRESETS.length,
    featureCount: POCKET_FEATURE_AUDIT.length,
    byStatus,
    baselineRemeasured: false,
    execution: 'DISABLED',
    canExecute: false,
    placed: false,
  };
}
