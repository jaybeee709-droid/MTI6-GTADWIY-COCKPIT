/* Trading risk + indicator choices in Settings (owner
 * Dec 24 2026: toggle buttons to choose different risks
 * and indicators — Bollinger, Alligator, etc. — from the
 * inventory box).
 *
 * This is a LOCAL preference only: which risk profile,
 * which safety guards, and which technical indicators
 * Daniel wants shown/prepared. Choosing a risk profile
 * or turning an indicator on does NOT enable trading.
 * Execution stays LOCKED/GATED (DISABLED) and needs
 * Daniel's separate specific ruling; no profile and no
 * indicator promises profit — there is no 100% profit.
 * Nothing here changes canonical data, IDs, taxonomy,
 * provenance, verification, financial state, permissions,
 * authority, routing or credentials.
 *
 * Indicator ids are defined locally here (integration
 * reconciles with the Lane A/B catalogs later); keep the
 * ids exactly as listed so the catalogs line up. */

export type RiskProfileId =
  | 'OFF' | 'CONSERVATIVE' | 'BALANCED' | 'AGGRESSIVE' | 'CUSTOM';

export const TRADING_RISK_SETTINGS_KEY = 'mti6.trading-risk-settings.v1';

export const TRADING_RISK_TRUTH = {
  affectsCanonical: false,
  /** Choosing a profile/indicator never enables trading. */
  tradingEnabled: false,
  execution: 'DISABLED',
  executionGate: 'LOCKED_GATED',
  guaranteedProfit: false,
  observeOnly: true,
} as const;

export interface RiskProfile {
  id: RiskProfileId;
  label: string;
  /** Plain words for Daniel. */
  plain: string;
}

export const RISK_PROFILES: readonly RiskProfile[] = [
  { id: 'OFF', label: 'OFF',
    plain: 'Observe only. Watch and learn, prepare nothing.' },
  { id: 'CONSERVATIVE', label: 'CONSERVATIVE',
    plain: 'Careful. Every safety guard on, small and slow.' },
  { id: 'BALANCED', label: 'BALANCED',
    plain: 'Middle. Core guards on, a little more room.' },
  { id: 'AGGRESSIVE', label: 'AGGRESSIVE',
    plain: 'Bolder picks prepared, core guards still on. ' +
      'Bolder never means guaranteed — losses can be bigger too.' },
  { id: 'CUSTOM', label: 'CUSTOM',
    plain: 'Your own mix. Tap any guard below and it becomes CUSTOM.' },
] as const;

export type RiskGuardId =
  | 'position-size-limit'
  | 'stop-loss-required'
  | 'daily-loss-limit'
  | 'max-open-positions'
  | 'liquidity-check'
  | 'spread-check'
  | 'volatility-check'
  | 'news-event-pause'
  | 'cooldown-after-loss'
  | 'owner-confirm-required';

export interface RiskGuard {
  id: RiskGuardId;
  label: string;
  plain: string;
  /** Mandatory guards cannot be tapped off in Settings;
   * the execution gate itself is separate and LOCKED. */
  mandatory: boolean;
}

export const RISK_GUARDS: readonly RiskGuard[] = [
  { id: 'position-size-limit', label: 'Position size limit',
    plain: 'Cap how much one pick can use.', mandatory: false },
  { id: 'stop-loss-required', label: 'Stop-loss required',
    plain: 'Every prepared pick must name its exit-if-wrong price.',
    mandatory: true },
  { id: 'daily-loss-limit', label: 'Daily loss limit',
    plain: 'Stop preparing new picks after a set loss in one day.',
    mandatory: false },
  { id: 'max-open-positions', label: 'Max open positions',
    plain: 'Cap how many picks can be open at the same time.',
    mandatory: false },
  { id: 'liquidity-check', label: 'Liquidity check',
    plain: 'Skip assets too thin to get in and out cleanly.',
    mandatory: false },
  { id: 'spread-check', label: 'Spread check',
    plain: 'Skip when buy/sell prices are too far apart.',
    mandatory: false },
  { id: 'volatility-check', label: 'Volatility check',
    plain: 'Extra care when price is swinging wildly.',
    mandatory: false },
  { id: 'news-event-pause', label: 'News-event pause',
    plain: 'Pause around big news that can whip the price.',
    mandatory: false },
  { id: 'cooldown-after-loss', label: 'Cooldown after a loss',
    plain: 'Wait a while after a loss before the next pick.',
    mandatory: false },
  { id: 'owner-confirm-required', label: 'Daniel confirms first',
    plain: 'Nothing moves without Daniel saying yes. Always on.',
    mandatory: true },
] as const;

/** Which guards each profile switches on. CUSTOM keeps
 * whatever Daniel tapped; it has no preset of its own.
 * Mandatory guards are on in every profile, OFF included. */
export const PROFILE_GUARD_PRESETS: Record<
  Exclude<RiskProfileId, 'CUSTOM'>, readonly RiskGuardId[]
> = {
  OFF: RISK_GUARDS.map((g) => g.id),
  CONSERVATIVE: RISK_GUARDS.map((g) => g.id),
  BALANCED: [
    'position-size-limit', 'stop-loss-required', 'daily-loss-limit',
    'max-open-positions', 'liquidity-check', 'spread-check',
    'volatility-check', 'owner-confirm-required',
  ],
  AGGRESSIVE: [
    'position-size-limit', 'stop-loss-required', 'daily-loss-limit',
    'liquidity-check', 'owner-confirm-required',
  ],
};

export type IndicatorId =
  | 'bollinger' | 'alligator' | 'sma' | 'ema' | 'rsi' | 'macd'
  | 'stochastic' | 'atr' | 'adx' | 'vwap' | 'ichimoku'
  | 'fibonacci' | 'pivots' | 'obv' | 'cci' | 'williams-r'
  | 'parabolic-sar';

export type IndicatorGroup =
  | 'Trend' | 'Momentum' | 'Volatility' | 'Volume' | 'Levels';

export interface IndicatorChoice {
  id: IndicatorId;
  label: string;
  group: IndicatorGroup;
  /** Plain words: what it shows. */
  plain: string;
  /** Which timeframe bands it reads best on. */
  timeframeNote: string;
  defaultOn: boolean;
}

/** The indicator inventory Daniel chooses from. Ids are
 * the shared catalog ids — do not rename them here. */
export const INDICATOR_CATALOG: readonly IndicatorChoice[] = [
  { id: 'bollinger', label: 'Bollinger Bands', group: 'Volatility',
    plain: 'A band around price; squeezing bands can precede a big move.',
    timeframeNote: 'Minutes to days; noisy on seconds.', defaultOn: true },
  { id: 'alligator', label: 'Alligator', group: 'Trend',
    plain: 'Three smoothed lines; spread apart = trend awake, tangled = asleep.',
    timeframeNote: 'Hours to days; too slow for seconds.', defaultOn: true },
  { id: 'sma', label: 'SMA (simple average)', group: 'Trend',
    plain: 'Average price over a window; price above it leans up.',
    timeframeNote: 'Any band; longer windows suit hours to months.',
    defaultOn: false },
  { id: 'ema', label: 'EMA (fast average)', group: 'Trend',
    plain: 'Like SMA but weights recent prices more, reacts faster.',
    timeframeNote: 'Minutes to days.', defaultOn: true },
  { id: 'rsi', label: 'RSI', group: 'Momentum',
    plain: '0–100 speed gauge; very high/low can mean stretched, not certain.',
    timeframeNote: 'Minutes to days; whipsaws on seconds.', defaultOn: true },
  { id: 'macd', label: 'MACD', group: 'Momentum',
    plain: 'Trend + momentum in one; line crosses hint at turns.',
    timeframeNote: 'Hours to weeks reads cleanest.', defaultOn: false },
  { id: 'stochastic', label: 'Stochastic', group: 'Momentum',
    plain: 'Where price sits inside its recent range.',
    timeframeNote: 'Minutes to hours; choppy in strong trends.',
    defaultOn: false },
  { id: 'atr', label: 'ATR (range size)', group: 'Volatility',
    plain: 'How far price usually moves per bar; helps size stops.',
    timeframeNote: 'Any band; match it to your chart timeframe.',
    defaultOn: false },
  { id: 'adx', label: 'ADX (trend strength)', group: 'Trend',
    plain: 'How strong the trend is, not which way it goes.',
    timeframeNote: 'Hours to days.', defaultOn: false },
  { id: 'vwap', label: 'VWAP', group: 'Volume',
    plain: 'Average price weighted by volume; a fair-price line for the day.',
    timeframeNote: 'Intraday: minutes to hours, resets daily.',
    defaultOn: false },
  { id: 'ichimoku', label: 'Ichimoku Cloud', group: 'Trend',
    plain: 'A cloud of support/resistance plus trend lines in one view.',
    timeframeNote: 'Hours to weeks; needs many bars of history.',
    defaultOn: false },
  { id: 'fibonacci', label: 'Fibonacci levels', group: 'Levels',
    plain: 'Retracement levels where pullbacks often pause. Often, not always.',
    timeframeNote: 'Hours to months; draw on the bigger move.',
    defaultOn: false },
  { id: 'pivots', label: 'Pivot points', group: 'Levels',
    plain: 'Support/resistance levels from the prior period’s prices.',
    timeframeNote: 'Daily pivots for minutes-to-hours charts.',
    defaultOn: false },
  { id: 'obv', label: 'OBV (volume flow)', group: 'Volume',
    plain: 'Running total of volume on up vs down bars; flow behind price.',
    timeframeNote: 'Hours to weeks.', defaultOn: true },
  { id: 'cci', label: 'CCI', group: 'Momentum',
    plain: 'How far price stretched from its average; spots extremes.',
    timeframeNote: 'Minutes to days.', defaultOn: false },
  { id: 'williams-r', label: 'Williams %R', group: 'Momentum',
    plain: 'Range position gauge, similar family to Stochastic.',
    timeframeNote: 'Minutes to hours.', defaultOn: false },
  { id: 'parabolic-sar', label: 'Parabolic SAR', group: 'Trend',
    plain: 'Dots trailing price; a flip hints the trend may be turning.',
    timeframeNote: 'Hours to days; flip-flops in sideways markets.',
    defaultOn: false },
] as const;

/** Indicators read the chart timeframe: the same indicator
 * on seconds vs days tells different stories, and fast
 * bands are mostly noise. Match indicator to timeframe. */
export const TIMEFRAME_RELEVANCE_NOTE =
  'Timeframe matters: seconds/minutes = fast and noisy, ' +
  'hours = trend, days/months = big picture. An indicator ' +
  'only reads the timeframe you put it on — agreement ' +
  'across timeframes means more than one loud signal.';

export interface TradingRiskSettings {
  profile: RiskProfileId;
  guards: Record<RiskGuardId, boolean>;
  indicators: Record<IndicatorId, boolean>;
  affectsCanonical: false;
  tradingEnabled: false;
  execution: 'DISABLED';
  executionGate: 'LOCKED_GATED';
  guaranteedProfit: false;
  observeOnly: true;
}

function guardRecord(on: readonly RiskGuardId[]): Record<RiskGuardId, boolean> {
  const out = {} as Record<RiskGuardId, boolean>;
  for (const g of RISK_GUARDS) out[g.id] = g.mandatory || on.includes(g.id);
  return out;
}

function defaultIndicators(): Record<IndicatorId, boolean> {
  const out = {} as Record<IndicatorId, boolean>;
  for (const i of INDICATOR_CATALOG) out[i.id] = i.defaultOn;
  return out;
}

/** Default is OFF: observe only, every guard saved on. */
export function defaultTradingRiskSettings(): TradingRiskSettings {
  return {
    profile: 'OFF',
    guards: guardRecord(PROFILE_GUARD_PRESETS.OFF),
    indicators: defaultIndicators(),
    affectsCanonical: false,
    tradingEnabled: false,
    execution: 'DISABLED',
    executionGate: 'LOCKED_GATED',
    guaranteedProfit: false,
    observeOnly: true,
  };
}
export const DEFAULT_TRADING_RISK_SETTINGS: TradingRiskSettings =
  defaultTradingRiskSettings();

const PROFILE_IDS = new Set(RISK_PROFILES.map((p) => p.id));

/** Junk in -> default out, field by field. Unknown guard/
 * indicator ids are dropped, mandatory guards are forced
 * on, and truth fields are never read from storage: a
 * saved file can never switch trading or execution on. */
export function parseTradingRiskSettings(raw: unknown): TradingRiskSettings {
  const d = defaultTradingRiskSettings();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return d;
  const r = raw as Record<string, unknown>;
  const profile = typeof r.profile === 'string' &&
    PROFILE_IDS.has(r.profile as RiskProfileId)
    ? (r.profile as RiskProfileId) : d.profile;

  const rawGuards = (r.guards && typeof r.guards === 'object' &&
    !Array.isArray(r.guards))
    ? r.guards as Record<string, unknown> : null;
  const guards = { ...d.guards };
  if (rawGuards) {
    for (const g of RISK_GUARDS) {
      guards[g.id] = g.mandatory
        ? true
        : typeof rawGuards[g.id] === 'boolean'
          ? (rawGuards[g.id] as boolean) : d.guards[g.id];
    }
  } else if (profile !== 'CUSTOM') {
    Object.assign(guards, guardRecord(PROFILE_GUARD_PRESETS[profile]));
  }

  const rawIndicators = (r.indicators && typeof r.indicators === 'object' &&
    !Array.isArray(r.indicators))
    ? r.indicators as Record<string, unknown> : null;
  const indicators = { ...d.indicators };
  if (rawIndicators) {
    for (const i of INDICATOR_CATALOG) {
      indicators[i.id] = typeof rawIndicators[i.id] === 'boolean'
        ? (rawIndicators[i.id] as boolean) : d.indicators[i.id];
    }
  }

  return {
    profile, guards, indicators,
    affectsCanonical: false,
    tradingEnabled: false,
    execution: 'DISABLED',
    executionGate: 'LOCKED_GATED',
    guaranteedProfit: false,
    observeOnly: true,
  };
}

export interface TradingRiskSettingsStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
function browserStorage(): TradingRiskSettingsStorage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch { return null; }
}

export function loadTradingRiskSettings(
  storage: TradingRiskSettingsStorage | null = browserStorage(),
): TradingRiskSettings {
  try {
    const raw = storage?.getItem(TRADING_RISK_SETTINGS_KEY);
    if (!raw) return defaultTradingRiskSettings();
    return parseTradingRiskSettings(JSON.parse(raw));
  } catch { return defaultTradingRiskSettings(); }
}

export function saveTradingRiskSettings(
  settings: TradingRiskSettings,
  storage: TradingRiskSettingsStorage | null = browserStorage(),
): TradingRiskSettings {
  const clean = parseTradingRiskSettings(settings);
  try {
    storage?.setItem(TRADING_RISK_SETTINGS_KEY, JSON.stringify({
      profile: clean.profile,
      guards: clean.guards,
      indicators: clean.indicators,
    }));
  } catch { /* local pref only */ }
  return clean;
}

/** Tapping a profile applies its guard preset. CUSTOM
 * keeps Daniel's current guard mix as-is. Indicators are
 * view choices and are never changed by a profile tap. */
export function withRiskProfile(
  settings: TradingRiskSettings, profile: RiskProfileId,
): TradingRiskSettings {
  if (!PROFILE_IDS.has(profile)) return parseTradingRiskSettings(settings);
  if (profile === 'CUSTOM') {
    return parseTradingRiskSettings({ ...settings, profile });
  }
  return parseTradingRiskSettings({
    ...settings,
    profile,
    guards: guardRecord(PROFILE_GUARD_PRESETS[profile]),
  });
}

/** Tapping a guard by hand makes the mix CUSTOM.
 * Mandatory guards cannot be tapped off. */
export function withGuardToggle(
  settings: TradingRiskSettings, id: RiskGuardId,
): TradingRiskSettings {
  const guard = RISK_GUARDS.find((g) => g.id === id);
  if (!guard || guard.mandatory) return parseTradingRiskSettings(settings);
  return parseTradingRiskSettings({
    ...settings,
    profile: 'CUSTOM',
    guards: { ...settings.guards, [id]: !settings.guards[id] },
  });
}

/** Indicators are observe/view choices: tapping one never
 * changes the risk profile and never enables trading. */
export function withIndicatorToggle(
  settings: TradingRiskSettings, id: IndicatorId,
): TradingRiskSettings {
  if (!INDICATOR_CATALOG.some((i) => i.id === id)) {
    return parseTradingRiskSettings(settings);
  }
  return parseTradingRiskSettings({
    ...settings,
    indicators: { ...settings.indicators, [id]: !settings.indicators[id] },
  });
}

export function enabledGuards(
  settings: TradingRiskSettings,
): RiskGuard[] {
  return RISK_GUARDS.filter((g) => settings.guards[g.id]);
}

export function enabledIndicators(
  settings: TradingRiskSettings,
): IndicatorChoice[] {
  return INDICATOR_CATALOG.filter((i) => settings.indicators[i.id]);
}

/** Indicators grouped for the Settings buttons, order kept. */
export function groupedIndicators(): {
  group: IndicatorGroup; items: IndicatorChoice[];
}[] {
  const out: { group: IndicatorGroup; items: IndicatorChoice[] }[] = [];
  for (const i of INDICATOR_CATALOG) {
    const g = out.find((x) => x.group === i.group);
    if (g) g.items.push(i);
    else out.push({ group: i.group, items: [i] });
  }
  return out;
}

/** The NOW line, plain and honest in every state. */
export function tradingRiskNowLine(settings: TradingRiskSettings): string {
  const inds = enabledIndicators(settings);
  const indText = inds.length
    ? inds.map((i) => i.label).join(', ')
    : 'no indicators on';
  return `NOW: risk ${settings.profile}` +
    (settings.profile === 'OFF' ? ' (observe only)' : '') +
    ` · ${enabledGuards(settings).length}/${RISK_GUARDS.length} guards on` +
    ` · indicators: ${indText}` +
    ' · trading LOCKED/GATED';
}

export function validateTradingRiskSettings(
  settings: TradingRiskSettings = loadTradingRiskSettings(null),
): string[] {
  const bad: string[] = [];
  if (!PROFILE_IDS.has(settings.profile)) bad.push('profile');
  for (const g of RISK_GUARDS) {
    if (typeof settings.guards?.[g.id] !== 'boolean') {
      bad.push(`guard-${g.id}`);
    } else if (g.mandatory && !settings.guards[g.id]) {
      bad.push(`mandatory-guard-off-${g.id}`);
    }
  }
  for (const i of INDICATOR_CATALOG) {
    if (typeof settings.indicators?.[i.id] !== 'boolean') {
      bad.push(`indicator-${i.id}`);
    }
  }
  if (settings.affectsCanonical !== false) bad.push('canonical');
  if (settings.tradingEnabled !== false) bad.push('trading-enabled');
  if (settings.execution !== 'DISABLED') bad.push('execution');
  if (settings.executionGate !== 'LOCKED_GATED') bad.push('execution-gate');
  if (settings.guaranteedProfit !== false) bad.push('guaranteed-profit');
  if (settings.observeOnly !== true) bad.push('observe-only');
  return bad;
}
