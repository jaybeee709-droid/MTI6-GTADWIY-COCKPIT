/* Trading alerts + trade journal — pure logic (observe / plan /
 * prepare only).
 *
 * Alerts: rules for price cross, percent move, volume spike,
 * indicator cross, risk/drawdown, and stale data. A rule is
 * evaluated ONLY on measured inputs: if any input it needs is
 * UNMEASURED / UNKNOWN / NO_DATA (or missing, non-finite, or
 * source-less), the rule does not fire — it reports UNMEASURED.
 * Nothing here invents a price, a volume, or a signal, and an
 * alert is a notification, never an order.
 *
 * Journal: entries record a plan, an observation, or a prepared
 * idea. There is no executed/live stage. Outcome fields stay
 * UNKNOWN with null amounts until a measured close is recorded
 * with exit price, gross P&L, fees, slippage, close time, and
 * source. Stats are derived only from closed measured entries;
 * with none, win rate is null / NO_DATA — never zero, never a
 * claim of winning every trade (that is impossible: noise,
 * fees, spread, slippage, and gaps guarantee losing trades).
 *
 * Persistence: a localStorage load/save sanitizer whitelists
 * every field. Stored data can never enable execution: any
 * execution/canExecute/order fields in storage are dropped and
 * the sanitized state always carries execution DISABLED.
 *
 * Execution is DISABLED by owner gate: canExecute is false
 * everywhere and canExecuteTransaction() always returns false.
 * This module fetches nothing, connects to no provider, holds
 * no key, and places no order.
 */

export const TRADING_ALERTS_JOURNAL_TRUTH = {
  mode: 'OBSERVE_PLAN_PREPARE_ONLY',
  execution: 'DISABLED',
  canExecute: false,
  guaranteedProfit: false,
  /** Explicit: no rule, plan, or journal history wins every trade. */
  winEveryTradePossible: false,
  alertNote:
    'An alert is a notification about measured data. It is ' +
    'never an order, never places a trade, and never moves money.',
  journalNote:
    'Journal entries record plans, observations, and prepared ' +
    'ideas. Outcomes stay UNKNOWN until a measured close is ' +
    'recorded; stats come only from closed measured entries.',
  affectsCanonical: false,
} as const;

/** Owner gate: financial execution is disabled by design. */
export function canExecuteTransaction(): false {
  return false;
}

/* ------------------------------------------------------------------ */
/* Measured inputs                                                     */
/* ------------------------------------------------------------------ */

/** Honest state of one input value. Only MEASURED can fire a rule. */
export type MeasurementState = 'MEASURED' | 'UNMEASURED' | 'UNKNOWN' | 'NO_DATA';

export interface MeasuredValue {
  state: MeasurementState;
  /** The measured number; null unless state is MEASURED. */
  value: number | null;
  /** Epoch ms when the value was measured; null unless MEASURED. */
  at: number | null;
  /** Where the measurement came from; null unless MEASURED. */
  source: string | null;
}

/** Build a measured input. Non-finite values degrade to UNMEASURED. */
export function measured(value: number, at: number, source: string): MeasuredValue {
  if (!Number.isFinite(value) || !Number.isFinite(at) || !source.trim()) {
    return { state: 'UNMEASURED', value: null, at: null, source: null };
  }
  return { state: 'MEASURED', value, at, source: source.trim() };
}

export function unmeasured(state: Exclude<MeasurementState, 'MEASURED'> = 'UNMEASURED'): MeasuredValue {
  return { state, value: null, at: null, source: null };
}

/** True only for a real measurement: state, finite value/time, source. */
export function isMeasured(v: MeasuredValue | null | undefined): v is MeasuredValue & {
  value: number;
  at: number;
  source: string;
} {
  return (
    !!v &&
    v.state === 'MEASURED' &&
    typeof v.value === 'number' &&
    Number.isFinite(v.value) &&
    typeof v.at === 'number' &&
    Number.isFinite(v.at) &&
    typeof v.source === 'string' &&
    v.source.trim().length > 0
  );
}

/* ------------------------------------------------------------------ */
/* Alert rules                                                         */
/* ------------------------------------------------------------------ */

export type AlertKind =
  | 'PRICE_CROSS'
  | 'PERCENT_MOVE'
  | 'VOLUME_SPIKE'
  | 'INDICATOR_CROSS'
  | 'RISK_DRAWDOWN'
  | 'STALE_DATA';

export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type CrossDirection = 'ABOVE' | 'BELOW';
export type MoveDirection = 'UP' | 'DOWN' | 'EITHER';

export const ALERT_SEVERITIES: readonly AlertSeverity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export interface AlertKindInfo {
  kind: AlertKind;
  /** Plain words Daniel can read at a glance. */
  plainName: string;
  whatItWatches: string;
  /** Measured inputs the rule needs before it can ever fire. */
  requiredMeasuredInputs: string[];
  defaultSeverity: AlertSeverity;
  defaultCooldownMs: number;
}

export const ALERT_KIND_CATALOG: readonly AlertKindInfo[] = [
  {
    kind: 'PRICE_CROSS',
    plainName: 'Price crosses a level',
    whatItWatches: 'Measured price moving from one side of a level to the other.',
    requiredMeasuredInputs: ['previous price', 'current price'],
    defaultSeverity: 'MEDIUM',
    defaultCooldownMs: 15 * 60_000,
  },
  {
    kind: 'PERCENT_MOVE',
    plainName: 'Percent move',
    whatItWatches: 'Measured price moving a set percent from a measured reference price.',
    requiredMeasuredInputs: ['reference price', 'current price'],
    defaultSeverity: 'MEDIUM',
    defaultCooldownMs: 15 * 60_000,
  },
  {
    kind: 'VOLUME_SPIKE',
    plainName: 'Volume spike',
    whatItWatches: 'Measured current volume at a multiple of a measured baseline volume.',
    requiredMeasuredInputs: ['current volume', 'baseline volume'],
    defaultSeverity: 'LOW',
    defaultCooldownMs: 30 * 60_000,
  },
  {
    kind: 'INDICATOR_CROSS',
    plainName: 'Indicator crosses',
    whatItWatches: 'A measured indicator crossing a level or its measured signal line.',
    requiredMeasuredInputs: ['previous indicator value', 'current indicator value'],
    defaultSeverity: 'LOW',
    defaultCooldownMs: 30 * 60_000,
  },
  {
    kind: 'RISK_DRAWDOWN',
    plainName: 'Risk / drawdown',
    whatItWatches: 'Measured equity falling a set percent below its measured peak.',
    requiredMeasuredInputs: ['peak equity', 'current equity'],
    defaultSeverity: 'HIGH',
    defaultCooldownMs: 60 * 60_000,
  },
  {
    kind: 'STALE_DATA',
    plainName: 'Stale data',
    whatItWatches: 'Time since the last measured data point passing a set age limit.',
    requiredMeasuredInputs: ['last measured data timestamp'],
    defaultSeverity: 'HIGH',
    defaultCooldownMs: 30 * 60_000,
  },
];

export interface AlertRule {
  id: string;
  kind: AlertKind;
  symbol: string;
  enabled: boolean;
  severity: AlertSeverity;
  /** Minimum ms between two firings of this rule. */
  cooldownMs: number;
  /* Kind parameters — only the ones for `kind` are meaningful.
   * Invalid/missing parameters make the rule INVALID_RULE at
   * evaluation time; they never fall back to a guessed value. */
  /** PRICE_CROSS / INDICATOR_CROSS (level mode). */
  level: number | null;
  direction: CrossDirection | MoveDirection | null;
  /** PERCENT_MOVE / RISK_DRAWDOWN threshold, in percent (> 0). */
  thresholdPct: number | null;
  /** VOLUME_SPIKE: current >= baseline * multiplier (> 1). */
  multiplier: number | null;
  /** STALE_DATA: fire when data age exceeds this (> 0). */
  maxAgeMs: number | null;
  /** INDICATOR_CROSS label, e.g. 'RSI(14)'. Display only. */
  indicatorName: string | null;
  /** INDICATOR_CROSS: 'LEVEL' crosses `level`, 'SIGNAL' crosses signal line. */
  indicatorMode: 'LEVEL' | 'SIGNAL' | null;
  createdAt: number;
}

export interface AlertRuleInput {
  id: string;
  kind: AlertKind;
  symbol: string;
  enabled?: boolean;
  severity?: AlertSeverity;
  cooldownMs?: number;
  level?: number | null;
  direction?: CrossDirection | MoveDirection | null;
  thresholdPct?: number | null;
  multiplier?: number | null;
  maxAgeMs?: number | null;
  indicatorName?: string | null;
  indicatorMode?: 'LEVEL' | 'SIGNAL' | null;
}

const finiteOrNull = (n: unknown): number | null =>
  typeof n === 'number' && Number.isFinite(n) ? n : null;

const cleanString = (s: unknown, max: number): string =>
  typeof s === 'string' ? s.trim().slice(0, max) : '';

/** Why a rule's parameters are unusable, or null when they are fine. */
export function alertRuleProblem(rule: AlertRule): string | null {
  if (!rule.id.trim()) return 'rule id is empty';
  if (!rule.symbol.trim()) return 'symbol is empty';
  if (!Number.isFinite(rule.cooldownMs) || rule.cooldownMs < 0) return 'cooldown must be >= 0';
  switch (rule.kind) {
    case 'PRICE_CROSS':
      if (rule.level === null || !Number.isFinite(rule.level)) return 'price cross needs a level';
      if (rule.direction !== 'ABOVE' && rule.direction !== 'BELOW') return 'price cross needs ABOVE or BELOW';
      return null;
    case 'PERCENT_MOVE':
      if (rule.thresholdPct === null || !(rule.thresholdPct > 0)) return 'percent move needs thresholdPct > 0';
      if (rule.direction !== 'UP' && rule.direction !== 'DOWN' && rule.direction !== 'EITHER')
        return 'percent move needs UP, DOWN, or EITHER';
      return null;
    case 'VOLUME_SPIKE':
      if (rule.multiplier === null || !(rule.multiplier > 1)) return 'volume spike needs multiplier > 1';
      return null;
    case 'INDICATOR_CROSS':
      if (rule.direction !== 'ABOVE' && rule.direction !== 'BELOW') return 'indicator cross needs ABOVE or BELOW';
      if (rule.indicatorMode === 'SIGNAL') return null;
      if (rule.level === null || !Number.isFinite(rule.level)) return 'indicator level cross needs a level';
      return null;
    case 'RISK_DRAWDOWN':
      if (rule.thresholdPct === null || !(rule.thresholdPct > 0) || rule.thresholdPct > 100)
        return 'drawdown needs 0 < thresholdPct <= 100';
      return null;
    case 'STALE_DATA':
      if (rule.maxAgeMs === null || !(rule.maxAgeMs > 0)) return 'stale data needs maxAgeMs > 0';
      return null;
    default:
      return 'unknown alert kind';
  }
}

/** Create a rule with catalog defaults. New rules start enabled
 *  only when the caller says so; alerts never enable execution. */
export function createAlertRule(input: AlertRuleInput, now: number): AlertRule {
  const info = ALERT_KIND_CATALOG.find((c) => c.kind === input.kind);
  return {
    id: cleanString(input.id, 80),
    kind: input.kind,
    symbol: cleanString(input.symbol, 40).toUpperCase(),
    enabled: input.enabled === true,
    severity: ALERT_SEVERITIES.includes(input.severity as AlertSeverity)
      ? (input.severity as AlertSeverity)
      : (info?.defaultSeverity ?? 'MEDIUM'),
    cooldownMs:
      typeof input.cooldownMs === 'number' && Number.isFinite(input.cooldownMs) && input.cooldownMs >= 0
        ? input.cooldownMs
        : (info?.defaultCooldownMs ?? 15 * 60_000),
    level: finiteOrNull(input.level),
    direction: input.direction ?? null,
    thresholdPct: finiteOrNull(input.thresholdPct),
    multiplier: finiteOrNull(input.multiplier),
    maxAgeMs: finiteOrNull(input.maxAgeMs),
    indicatorName: input.indicatorName ? cleanString(input.indicatorName, 60) || null : null,
    indicatorMode: input.indicatorMode === 'SIGNAL' ? 'SIGNAL' : input.indicatorMode === 'LEVEL' ? 'LEVEL' : null,
    createdAt: Number.isFinite(now) ? now : 0,
  };
}

/* ------------------------------------------------------------------ */
/* Alert evaluation                                                    */
/* ------------------------------------------------------------------ */

/** Measured inputs for one evaluation. Only the fields the rule
 *  kind needs are read; every needed field must be MEASURED. */
export interface AlertInputs {
  previousPrice?: MeasuredValue;
  currentPrice?: MeasuredValue;
  referencePrice?: MeasuredValue;
  currentVolume?: MeasuredValue;
  baselineVolume?: MeasuredValue;
  previousIndicator?: MeasuredValue;
  currentIndicator?: MeasuredValue;
  previousSignal?: MeasuredValue;
  currentSignal?: MeasuredValue;
  peakEquity?: MeasuredValue;
  currentEquity?: MeasuredValue;
  /** STALE_DATA: when the watched data was last actually measured.
   *  `value` is unused; `at` is the measurement time. */
  lastDataAt?: MeasuredValue;
}

export type AlertOutcome =
  | 'FIRED'
  | 'NOT_TRIGGERED'
  | 'UNMEASURED'
  | 'SUPPRESSED_COOLDOWN'
  | 'SUPPRESSED_DUPLICATE'
  | 'DISABLED'
  | 'INVALID_RULE';

export interface AlertEvaluation {
  ruleId: string;
  kind: AlertKind;
  symbol: string;
  outcome: AlertOutcome;
  /** Rule severity, escalated one step on a >= 2x threshold breach. */
  severity: AlertSeverity;
  /** Plain-words explanation of the outcome. */
  reason: string;
  /** The measured magnitude that decided it (pct, multiple, age ms…),
   *  or null when nothing was measured. Never invented. */
  magnitude: number | null;
  /** Latest measurement time used, or null when UNMEASURED. */
  measuredAt: number | null;
  /** Sources of the measurements used; empty when UNMEASURED. */
  sources: string[];
  /** Dedupe identity of this firing; null unless FIRED/suppressed. */
  dedupeKey: string | null;
  evaluatedAt: number;
  /** An alert is a notification only — always false. */
  canExecute: false;
}

function escalate(severity: AlertSeverity): AlertSeverity {
  const i = ALERT_SEVERITIES.indexOf(severity);
  return ALERT_SEVERITIES[Math.min(i + 1, ALERT_SEVERITIES.length - 1)];
}

interface TriggerCheck {
  triggered: boolean;
  magnitude: number;
  /** magnitude / threshold; >= 2 escalates severity. */
  breachRatio: number;
  measuredAt: number;
  sources: string[];
  detail: string;
}

/** Returns the trigger check, or a string naming the unmeasured input. */
function checkTrigger(rule: AlertRule, inputs: AlertInputs, now: number): TriggerCheck | string {
  const need = (v: MeasuredValue | undefined, name: string) => (isMeasured(v) ? v : name);

  switch (rule.kind) {
    case 'PRICE_CROSS': {
      const prev = need(inputs.previousPrice, 'previous price');
      if (typeof prev === 'string') return prev;
      const curr = need(inputs.currentPrice, 'current price');
      if (typeof curr === 'string') return curr;
      const level = rule.level as number;
      const triggered =
        rule.direction === 'ABOVE'
          ? prev.value <= level && curr.value > level
          : prev.value >= level && curr.value < level;
      return {
        triggered,
        magnitude: curr.value,
        breachRatio: 1,
        measuredAt: Math.max(prev.at, curr.at),
        sources: [prev.source, curr.source],
        detail: `price ${prev.value} -> ${curr.value} vs level ${level} (${rule.direction})`,
      };
    }
    case 'PERCENT_MOVE': {
      const ref = need(inputs.referencePrice, 'reference price');
      if (typeof ref === 'string') return ref;
      const curr = need(inputs.currentPrice, 'current price');
      if (typeof curr === 'string') return curr;
      if (ref.value === 0) return 'reference price is zero — percent move undefined';
      const pct = ((curr.value - ref.value) / Math.abs(ref.value)) * 100;
      const threshold = rule.thresholdPct as number;
      const triggered =
        rule.direction === 'UP'
          ? pct >= threshold
          : rule.direction === 'DOWN'
            ? pct <= -threshold
            : Math.abs(pct) >= threshold;
      return {
        triggered,
        magnitude: pct,
        breachRatio: Math.abs(pct) / threshold,
        measuredAt: Math.max(ref.at, curr.at),
        sources: [ref.source, curr.source],
        detail: `move ${pct.toFixed(2)}% from reference ${ref.value} to ${curr.value} (threshold ${threshold}%)`,
      };
    }
    case 'VOLUME_SPIKE': {
      const curr = need(inputs.currentVolume, 'current volume');
      if (typeof curr === 'string') return curr;
      const base = need(inputs.baselineVolume, 'baseline volume');
      if (typeof base === 'string') return base;
      if (!(base.value > 0)) return 'baseline volume is not positive — spike ratio undefined';
      const ratio = curr.value / base.value;
      const multiplier = rule.multiplier as number;
      return {
        triggered: ratio >= multiplier,
        magnitude: ratio,
        breachRatio: ratio / multiplier,
        measuredAt: Math.max(curr.at, base.at),
        sources: [curr.source, base.source],
        detail: `volume ${curr.value} is ${ratio.toFixed(2)}x baseline ${base.value} (threshold ${multiplier}x)`,
      };
    }
    case 'INDICATOR_CROSS': {
      const prev = need(inputs.previousIndicator, 'previous indicator value');
      if (typeof prev === 'string') return prev;
      const curr = need(inputs.currentIndicator, 'current indicator value');
      if (typeof curr === 'string') return curr;
      const name = rule.indicatorName ?? 'indicator';
      if (rule.indicatorMode === 'SIGNAL') {
        const prevSig = need(inputs.previousSignal, 'previous signal value');
        if (typeof prevSig === 'string') return prevSig;
        const currSig = need(inputs.currentSignal, 'current signal value');
        if (typeof currSig === 'string') return currSig;
        const triggered =
          rule.direction === 'ABOVE'
            ? prev.value <= prevSig.value && curr.value > currSig.value
            : prev.value >= prevSig.value && curr.value < currSig.value;
        return {
          triggered,
          magnitude: curr.value,
          breachRatio: 1,
          measuredAt: Math.max(prev.at, curr.at, prevSig.at, currSig.at),
          sources: [prev.source, curr.source, currSig.source],
          detail: `${name} ${prev.value} -> ${curr.value} vs signal ${prevSig.value} -> ${currSig.value} (${rule.direction})`,
        };
      }
      const level = rule.level as number;
      const triggered =
        rule.direction === 'ABOVE'
          ? prev.value <= level && curr.value > level
          : prev.value >= level && curr.value < level;
      return {
        triggered,
        magnitude: curr.value,
        breachRatio: 1,
        measuredAt: Math.max(prev.at, curr.at),
        sources: [prev.source, curr.source],
        detail: `${name} ${prev.value} -> ${curr.value} vs level ${level} (${rule.direction})`,
      };
    }
    case 'RISK_DRAWDOWN': {
      const peak = need(inputs.peakEquity, 'peak equity');
      if (typeof peak === 'string') return peak;
      const curr = need(inputs.currentEquity, 'current equity');
      if (typeof curr === 'string') return curr;
      if (!(peak.value > 0)) return 'peak equity is not positive — drawdown undefined';
      const drawdownPct = ((peak.value - curr.value) / peak.value) * 100;
      const threshold = rule.thresholdPct as number;
      return {
        triggered: drawdownPct >= threshold,
        magnitude: drawdownPct,
        breachRatio: drawdownPct / threshold,
        measuredAt: Math.max(peak.at, curr.at),
        sources: [peak.source, curr.source],
        detail: `drawdown ${drawdownPct.toFixed(2)}% from peak ${peak.value} to ${curr.value} (threshold ${threshold}%)`,
      };
    }
    case 'STALE_DATA': {
      const last = need(inputs.lastDataAt, 'last measured data timestamp');
      if (typeof last === 'string') return last;
      if (last.at > now) return 'last data timestamp is in the future — clock skew, not measured staleness';
      const ageMs = now - last.at;
      const maxAgeMs = rule.maxAgeMs as number;
      return {
        triggered: ageMs > maxAgeMs,
        magnitude: ageMs,
        breachRatio: ageMs / maxAgeMs,
        measuredAt: last.at,
        sources: [last.source],
        detail: `data age ${ageMs}ms vs limit ${maxAgeMs}ms`,
      };
    }
    default:
      return 'unknown alert kind';
  }
}

export interface AlertFiringState {
  /** ruleId -> epoch ms of its last FIRED alert. */
  lastFiredAtByRule: Record<string, number>;
  /** Dedupe keys of recent firings (bounded, newest last). */
  recentDedupeKeys: string[];
}

export const EMPTY_FIRING_STATE: AlertFiringState = { lastFiredAtByRule: {}, recentDedupeKeys: [] };
const MAX_DEDUPE_KEYS = 200;

/**
 * Evaluate one rule against measured inputs. UNMEASURED inputs
 * never fire. Cooldown and duplicate suppression are reported
 * honestly as their own outcomes, never as firings.
 */
export function evaluateAlertRule(
  rule: AlertRule,
  inputs: AlertInputs,
  now: number,
  firingState: AlertFiringState = EMPTY_FIRING_STATE,
): AlertEvaluation {
  const base = {
    ruleId: rule.id,
    kind: rule.kind,
    symbol: rule.symbol,
    severity: rule.severity,
    magnitude: null,
    measuredAt: null,
    sources: [] as string[],
    dedupeKey: null,
    evaluatedAt: now,
    canExecute: false as const,
  };
  if (!rule.enabled) {
    return { ...base, outcome: 'DISABLED', reason: 'rule is disabled — not evaluated' };
  }
  const problem = alertRuleProblem(rule);
  if (problem) {
    return { ...base, outcome: 'INVALID_RULE', reason: `invalid rule: ${problem}` };
  }
  const check = checkTrigger(rule, inputs, now);
  if (typeof check === 'string') {
    return {
      ...base,
      outcome: 'UNMEASURED',
      reason: `not fired: ${check} is UNMEASURED — alerts fire only on measured inputs`,
    };
  }
  const severity = check.breachRatio >= 2 ? escalate(rule.severity) : rule.severity;
  const measuredFields = {
    severity,
    magnitude: check.magnitude,
    measuredAt: check.measuredAt,
    sources: [...new Set(check.sources)],
  };
  if (!check.triggered) {
    return { ...base, ...measuredFields, outcome: 'NOT_TRIGGERED', reason: `measured, not triggered: ${check.detail}` };
  }
  // Same rule + same measurement re-evaluated is a duplicate, not a new alert.
  const dedupeKey = `${rule.id}|${rule.kind}|${rule.symbol}|${check.measuredAt}`;
  if (firingState.recentDedupeKeys.includes(dedupeKey)) {
    return {
      ...base,
      ...measuredFields,
      outcome: 'SUPPRESSED_DUPLICATE',
      dedupeKey,
      reason: `duplicate of an already-fired alert for the same measurement: ${check.detail}`,
    };
  }
  const lastFiredAt = firingState.lastFiredAtByRule[rule.id];
  if (typeof lastFiredAt === 'number' && now - lastFiredAt < rule.cooldownMs) {
    return {
      ...base,
      ...measuredFields,
      outcome: 'SUPPRESSED_COOLDOWN',
      dedupeKey,
      reason: `triggered but inside ${rule.cooldownMs}ms cooldown (last fired ${now - lastFiredAt}ms ago): ${check.detail}`,
    };
  }
  return { ...base, ...measuredFields, outcome: 'FIRED', dedupeKey, reason: `fired on measured data: ${check.detail}` };
}

export interface AlertBatchResult {
  evaluations: AlertEvaluation[];
  fired: AlertEvaluation[];
  /** Firing state after this batch — persist this, not the old one. */
  nextFiringState: AlertFiringState;
}

/** Evaluate many rules; firings update cooldown/dedupe state in order. */
export function evaluateAlerts(
  rules: readonly AlertRule[],
  inputsByRuleId: Readonly<Record<string, AlertInputs>>,
  now: number,
  firingState: AlertFiringState = EMPTY_FIRING_STATE,
): AlertBatchResult {
  const state: AlertFiringState = {
    lastFiredAtByRule: { ...firingState.lastFiredAtByRule },
    recentDedupeKeys: [...firingState.recentDedupeKeys],
  };
  const evaluations: AlertEvaluation[] = [];
  for (const rule of rules) {
    const evaluation = evaluateAlertRule(rule, inputsByRuleId[rule.id] ?? {}, now, state);
    evaluations.push(evaluation);
    if (evaluation.outcome === 'FIRED' && evaluation.dedupeKey) {
      state.lastFiredAtByRule[rule.id] = now;
      state.recentDedupeKeys.push(evaluation.dedupeKey);
      if (state.recentDedupeKeys.length > MAX_DEDUPE_KEYS) {
        state.recentDedupeKeys = state.recentDedupeKeys.slice(-MAX_DEDUPE_KEYS);
      }
    }
  }
  return { evaluations, fired: evaluations.filter((e) => e.outcome === 'FIRED'), nextFiringState: state };
}

/* ------------------------------------------------------------------ */
/* Trade journal                                                       */
/* ------------------------------------------------------------------ */

/** Plan / observe / prepare only. There is no executed stage. */
export type JournalStage = 'PLAN' | 'OBSERVE' | 'PREPARE';
export const JOURNAL_STAGES: readonly JournalStage[] = ['PLAN', 'OBSERVE', 'PREPARE'];

export type JournalSide = 'LONG_PLAN' | 'SHORT_PLAN' | 'WATCH_ONLY';

export const LESSON_TAGS = [
  'FOLLOWED_PLAN',
  'CHASED_ENTRY',
  'SIZED_TOO_BIG',
  'STOP_TOO_TIGHT',
  'STOP_TOO_WIDE',
  'NEWS_EVENT',
  'LOW_LIQUIDITY',
  'FEES_ATE_EDGE',
  'SLIPPAGE_HIGH',
  'DATA_STALE',
  'PATIENCE_PAID',
  'REVENGE_TRADE_RISK',
  'OTHER',
] as const;
export type LessonTag = (typeof LESSON_TAGS)[number];

export interface JournalOutcome {
  /** UNKNOWN until a measured close is recorded. */
  state: 'UNKNOWN' | 'MEASURED_CLOSED';
  exitPrice: number | null;
  grossPnl: number | null;
  /** Recorded costs; null while UNKNOWN, never assumed zero. */
  fees: number | null;
  slippage: number | null;
  /** grossPnl - fees - slippage, computed only at measured close. */
  netPnl: number | null;
  closedAt: number | null;
  source: string | null;
}

export const UNKNOWN_OUTCOME: JournalOutcome = {
  state: 'UNKNOWN',
  exitPrice: null,
  grossPnl: null,
  fees: null,
  slippage: null,
  netPnl: null,
  closedAt: null,
  source: null,
};

export interface JournalEntry {
  id: string;
  createdAt: number;
  updatedAt: number;
  symbol: string;
  stage: JournalStage;
  side: JournalSide;
  /** Why this plan/observation exists, in plain words. */
  thesis: string;
  plannedEntry: number | null;
  plannedStop: number | null;
  plannedTarget: number | null;
  outcome: JournalOutcome;
  lessonTags: LessonTag[];
  notes: string;
  /** Journaling never enables execution — always false. */
  canExecute: false;
}

export interface JournalEntryInput {
  id: string;
  symbol: string;
  stage: JournalStage;
  side?: JournalSide;
  thesis?: string;
  plannedEntry?: number | null;
  plannedStop?: number | null;
  plannedTarget?: number | null;
  lessonTags?: readonly string[];
  notes?: string;
}

export function sanitizeLessonTags(tags: readonly string[] | undefined): LessonTag[] {
  if (!tags) return [];
  const out: LessonTag[] = [];
  for (const tag of tags) {
    if ((LESSON_TAGS as readonly string[]).includes(tag) && !out.includes(tag as LessonTag)) {
      out.push(tag as LessonTag);
    }
  }
  return out.slice(0, LESSON_TAGS.length);
}

/** Create an entry. Outcome always starts UNKNOWN with null amounts. */
export function createJournalEntry(input: JournalEntryInput, now: number): JournalEntry {
  const at = Number.isFinite(now) ? now : 0;
  return {
    id: cleanString(input.id, 80),
    createdAt: at,
    updatedAt: at,
    symbol: cleanString(input.symbol, 40).toUpperCase(),
    stage: JOURNAL_STAGES.includes(input.stage) ? input.stage : 'OBSERVE',
    side: input.side === 'LONG_PLAN' || input.side === 'SHORT_PLAN' ? input.side : 'WATCH_ONLY',
    thesis: cleanString(input.thesis, 1000),
    plannedEntry: finiteOrNull(input.plannedEntry),
    plannedStop: finiteOrNull(input.plannedStop),
    plannedTarget: finiteOrNull(input.plannedTarget),
    outcome: { ...UNKNOWN_OUTCOME },
    lessonTags: sanitizeLessonTags(input.lessonTags),
    notes: cleanString(input.notes, 2000),
    canExecute: false,
  };
}

export interface MeasuredClose {
  exitPrice: number;
  grossPnl: number;
  /** Actual recorded fees (>= 0) — required, never assumed zero. */
  fees: number;
  /** Actual recorded slippage cost (>= 0) — required. */
  slippage: number;
  closedAt: number;
  source: string;
}

export type CloseResult =
  | { ok: true; entry: JournalEntry }
  | { ok: false; reason: string; entry: JournalEntry };

/**
 * Record a measured close. Every field must be present and
 * finite, fees/slippage non-negative, source named. Anything
 * missing leaves the outcome UNKNOWN — a partial close is not
 * a measurement. An already-closed entry cannot be re-closed.
 */
export function closeJournalEntryMeasured(
  entry: JournalEntry,
  close: Partial<MeasuredClose>,
  now: number,
): CloseResult {
  if (entry.outcome.state === 'MEASURED_CLOSED') {
    return { ok: false, reason: 'entry already has a measured close — outcomes are not rewritten', entry };
  }
  const fields: Array<[keyof MeasuredClose, unknown]> = [
    ['exitPrice', close.exitPrice],
    ['grossPnl', close.grossPnl],
    ['fees', close.fees],
    ['slippage', close.slippage],
    ['closedAt', close.closedAt],
  ];
  for (const [name, value] of fields) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      return { ok: false, reason: `measured close needs a finite ${name}; outcome stays UNKNOWN`, entry };
    }
  }
  if ((close.fees as number) < 0 || (close.slippage as number) < 0) {
    return { ok: false, reason: 'fees and slippage are recorded costs and cannot be negative', entry };
  }
  if (!close.source || !close.source.trim()) {
    return { ok: false, reason: 'measured close needs a named source; outcome stays UNKNOWN', entry };
  }
  const grossPnl = close.grossPnl as number;
  const fees = close.fees as number;
  const slippage = close.slippage as number;
  return {
    ok: true,
    entry: {
      ...entry,
      updatedAt: Number.isFinite(now) ? now : entry.updatedAt,
      outcome: {
        state: 'MEASURED_CLOSED',
        exitPrice: close.exitPrice as number,
        grossPnl,
        fees,
        slippage,
        netPnl: grossPnl - fees - slippage,
        closedAt: close.closedAt as number,
        source: close.source.trim().slice(0, 200),
      },
      canExecute: false,
    },
  };
}

/** Add lesson tags (whitelisted, deduped). Unknown tags are dropped. */
export function addLessonTags(entry: JournalEntry, tags: readonly string[], now: number): JournalEntry {
  return {
    ...entry,
    lessonTags: sanitizeLessonTags([...entry.lessonTags, ...tags]),
    updatedAt: Number.isFinite(now) ? now : entry.updatedAt,
    canExecute: false,
  };
}

/* ------------------------------------------------------------------ */
/* Journal stats — closed measured entries only                        */
/* ------------------------------------------------------------------ */

export interface JournalStats {
  /** Entries with a MEASURED_CLOSED outcome and finite net P&L. */
  closedMeasuredCount: number;
  /** Entries whose outcome is still UNKNOWN — excluded from stats. */
  unknownOutcomeCount: number;
  wins: number;
  losses: number;
  breakevens: number;
  /** wins / (wins + losses); null when there is nothing to divide. */
  winRate: number | null;
  winRateState: 'MEASURED' | 'NO_DATA';
  /** Plain-words win-rate line; never claims winning every trade. */
  winRateLabel: string;
  totalNetPnl: number | null;
  totalFees: number | null;
  totalSlippage: number | null;
  averageNetPnl: number | null;
  bestNetPnl: number | null;
  worstNetPnl: number | null;
  /** Past entries guarantee nothing — always false. */
  guaranteedWinRate: false;
  note: string;
}

export function journalStats(entries: readonly JournalEntry[]): JournalStats {
  const closed = entries.filter(
    (e) => e.outcome.state === 'MEASURED_CLOSED' && typeof e.outcome.netPnl === 'number' && Number.isFinite(e.outcome.netPnl),
  );
  const unknownOutcomeCount = entries.length - closed.length;
  const base = {
    closedMeasuredCount: closed.length,
    unknownOutcomeCount,
    guaranteedWinRate: false as const,
  };
  if (closed.length === 0) {
    return {
      ...base,
      wins: 0,
      losses: 0,
      breakevens: 0,
      winRate: null,
      winRateState: 'NO_DATA',
      winRateLabel: 'NO_DATA — no closed measured entries yet, so there is no win rate to report',
      totalNetPnl: null,
      totalFees: null,
      totalSlippage: null,
      averageNetPnl: null,
      bestNetPnl: null,
      worstNetPnl: null,
      note: 'Stats are derived only from closed measured entries. UNKNOWN outcomes are excluded, never counted as zero.',
    };
  }
  const nets = closed.map((e) => e.outcome.netPnl as number);
  const wins = nets.filter((n) => n > 0).length;
  const losses = nets.filter((n) => n < 0).length;
  const breakevens = nets.filter((n) => n === 0).length;
  const decided = wins + losses;
  const winRate = decided > 0 ? wins / decided : null;
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  const totalNetPnl = sum(nets);
  return {
    ...base,
    wins,
    losses,
    breakevens,
    winRate,
    winRateState: winRate === null ? 'NO_DATA' : 'MEASURED',
    winRateLabel:
      winRate === null
        ? `NO_DATA — ${closed.length} closed measured entr${closed.length === 1 ? 'y' : 'ies'}, all breakeven, no win rate to report`
        : `${wins} of ${decided} decided closed measured entries won ` +
          `(${(winRate * 100).toFixed(1)}%, n=${closed.length}) — past entries do not guarantee ` +
          'future outcomes; losing trades are expected',
    totalNetPnl,
    totalFees: sum(closed.map((e) => e.outcome.fees ?? 0)),
    totalSlippage: sum(closed.map((e) => e.outcome.slippage ?? 0)),
    averageNetPnl: totalNetPnl / closed.length,
    bestNetPnl: Math.max(...nets),
    worstNetPnl: Math.min(...nets),
    note: 'Stats are derived only from closed measured entries, net of recorded fees and slippage. UNKNOWN outcomes are excluded, never counted as zero.',
  };
}

/* ------------------------------------------------------------------ */
/* Persistence — sanitizer can never enable execution                  */
/* ------------------------------------------------------------------ */

export const ALERTS_JOURNAL_STORAGE_KEY = 'mti6.trading-alerts-journal.v1';
const MAX_RULES = 200;
const MAX_ENTRIES = 1000;

export interface AlertsJournalState {
  version: 1;
  rules: AlertRule[];
  entries: JournalEntry[];
  firingState: AlertFiringState;
  /** Always DISABLED after sanitizing, whatever storage claimed. */
  execution: 'DISABLED';
  canExecute: false;
}

export const EMPTY_ALERTS_JOURNAL_STATE: AlertsJournalState = {
  version: 1,
  rules: [],
  entries: [],
  firingState: { lastFiredAtByRule: {}, recentDedupeKeys: [] },
  execution: 'DISABLED',
  canExecute: false,
};

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function sanitizeRule(raw: unknown): AlertRule | null {
  if (!isRecord(raw)) return null;
  const kind = ALERT_KIND_CATALOG.find((c) => c.kind === raw.kind)?.kind;
  if (!kind) return null;
  const rule = createAlertRule(
    {
      id: cleanString(raw.id, 80),
      kind,
      symbol: cleanString(raw.symbol, 40),
      enabled: raw.enabled === true,
      severity: raw.severity as AlertSeverity,
      cooldownMs: finiteOrNull(raw.cooldownMs) ?? undefined,
      level: finiteOrNull(raw.level),
      direction: (raw.direction as CrossDirection | MoveDirection | null) ?? null,
      thresholdPct: finiteOrNull(raw.thresholdPct),
      multiplier: finiteOrNull(raw.multiplier),
      maxAgeMs: finiteOrNull(raw.maxAgeMs),
      indicatorName: typeof raw.indicatorName === 'string' ? raw.indicatorName : null,
      indicatorMode: raw.indicatorMode === 'SIGNAL' ? 'SIGNAL' : raw.indicatorMode === 'LEVEL' ? 'LEVEL' : null,
    },
    finiteOrNull(raw.createdAt) ?? 0,
  );
  // A rule with unusable parameters is dropped, never repaired by guessing.
  return alertRuleProblem(rule) === null ? rule : null;
}

function sanitizeOutcome(raw: unknown): JournalOutcome {
  if (!isRecord(raw) || raw.state !== 'MEASURED_CLOSED') return { ...UNKNOWN_OUTCOME };
  const exitPrice = finiteOrNull(raw.exitPrice);
  const grossPnl = finiteOrNull(raw.grossPnl);
  const fees = finiteOrNull(raw.fees);
  const slippage = finiteOrNull(raw.slippage);
  const closedAt = finiteOrNull(raw.closedAt);
  const source = cleanString(raw.source, 200);
  // A "closed" outcome missing any measured field is not a
  // measurement — it falls back to UNKNOWN with null amounts.
  if (exitPrice === null || grossPnl === null || fees === null || slippage === null || closedAt === null || !source) {
    return { ...UNKNOWN_OUTCOME };
  }
  if (fees < 0 || slippage < 0) return { ...UNKNOWN_OUTCOME };
  return {
    state: 'MEASURED_CLOSED',
    exitPrice,
    grossPnl,
    fees,
    slippage,
    // Recomputed, never trusted from storage.
    netPnl: grossPnl - fees - slippage,
    closedAt,
    source,
  };
}

function sanitizeEntry(raw: unknown): JournalEntry | null {
  if (!isRecord(raw)) return null;
  // Only plan/observe/prepare stages exist. Anything else
  // (EXECUTED, LIVE, OPEN…) is dropped, never reinterpreted.
  if (!JOURNAL_STAGES.includes(raw.stage as JournalStage)) return null;
  const id = cleanString(raw.id, 80);
  const symbol = cleanString(raw.symbol, 40);
  if (!id || !symbol) return null;
  const createdAt = finiteOrNull(raw.createdAt) ?? 0;
  return {
    id,
    createdAt,
    updatedAt: finiteOrNull(raw.updatedAt) ?? createdAt,
    symbol: symbol.toUpperCase(),
    stage: raw.stage as JournalStage,
    side: raw.side === 'LONG_PLAN' || raw.side === 'SHORT_PLAN' ? raw.side : 'WATCH_ONLY',
    thesis: cleanString(raw.thesis, 1000),
    plannedEntry: finiteOrNull(raw.plannedEntry),
    plannedStop: finiteOrNull(raw.plannedStop),
    plannedTarget: finiteOrNull(raw.plannedTarget),
    outcome: sanitizeOutcome(raw.outcome),
    lessonTags: sanitizeLessonTags(Array.isArray(raw.lessonTags) ? raw.lessonTags.filter((t) => typeof t === 'string') : []),
    notes: cleanString(raw.notes, 2000),
    canExecute: false,
  };
}

function sanitizeFiringState(raw: unknown): AlertFiringState {
  if (!isRecord(raw)) return { lastFiredAtByRule: {}, recentDedupeKeys: [] };
  const lastFiredAtByRule: Record<string, number> = {};
  if (isRecord(raw.lastFiredAtByRule)) {
    for (const [id, at] of Object.entries(raw.lastFiredAtByRule).slice(0, MAX_RULES)) {
      const t = finiteOrNull(at);
      if (t !== null && id) lastFiredAtByRule[id.slice(0, 80)] = t;
    }
  }
  const recentDedupeKeys = Array.isArray(raw.recentDedupeKeys)
    ? raw.recentDedupeKeys.filter((k): k is string => typeof k === 'string').map((k) => k.slice(0, 200)).slice(-MAX_DEDUPE_KEYS)
    : [];
  return { lastFiredAtByRule, recentDedupeKeys };
}

export interface SanitizeResult {
  state: AlertsJournalState;
  droppedRules: number;
  droppedEntries: number;
}

/**
 * Whitelist-sanitize anything claiming to be persisted state.
 * Execution-related fields in the input are ignored entirely;
 * the result always has execution DISABLED and canExecute false.
 */
export function sanitizeAlertsJournalState(raw: unknown): SanitizeResult {
  if (!isRecord(raw)) {
    return { state: { ...EMPTY_ALERTS_JOURNAL_STATE, firingState: { lastFiredAtByRule: {}, recentDedupeKeys: [] } }, droppedRules: 0, droppedEntries: 0 };
  }
  const rawRules = Array.isArray(raw.rules) ? raw.rules.slice(0, MAX_RULES) : [];
  const rules: AlertRule[] = [];
  const seenRuleIds = new Set<string>();
  let droppedRules = 0;
  for (const r of rawRules) {
    const rule = sanitizeRule(r);
    if (!rule || seenRuleIds.has(rule.id)) {
      droppedRules += 1;
      continue;
    }
    seenRuleIds.add(rule.id);
    rules.push(rule);
  }
  const rawEntries = Array.isArray(raw.entries) ? raw.entries.slice(0, MAX_ENTRIES) : [];
  const entries: JournalEntry[] = [];
  const seenEntryIds = new Set<string>();
  let droppedEntries = 0;
  for (const e of rawEntries) {
    const entry = sanitizeEntry(e);
    if (!entry || seenEntryIds.has(entry.id)) {
      droppedEntries += 1;
      continue;
    }
    seenEntryIds.add(entry.id);
    entries.push(entry);
  }
  return {
    state: {
      version: 1,
      rules,
      entries,
      firingState: sanitizeFiringState(raw.firingState),
      execution: 'DISABLED',
      canExecute: false,
    },
    droppedRules,
    droppedEntries,
  };
}

/** Minimal storage shape so tests/browsers can supply their own. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStorage(): StorageLike | null {
  try {
    const ls = (globalThis as { localStorage?: StorageLike }).localStorage;
    return ls && typeof ls.getItem === 'function' && typeof ls.setItem === 'function' ? ls : null;
  } catch {
    return null;
  }
}

/** Load + sanitize. Corrupt/missing storage yields the empty state. */
export function loadAlertsJournalState(storage: StorageLike | null = defaultStorage()): SanitizeResult {
  if (!storage) return sanitizeAlertsJournalState(null);
  try {
    const text = storage.getItem(ALERTS_JOURNAL_STORAGE_KEY);
    if (!text) return sanitizeAlertsJournalState(null);
    return sanitizeAlertsJournalState(JSON.parse(text));
  } catch {
    return sanitizeAlertsJournalState(null);
  }
}

/** Save through the sanitizer — what lands in storage is already clean. */
export function saveAlertsJournalState(
  state: AlertsJournalState,
  storage: StorageLike | null = defaultStorage(),
): { saved: boolean; state: AlertsJournalState } {
  const { state: clean } = sanitizeAlertsJournalState(state);
  if (!storage) return { saved: false, state: clean };
  try {
    storage.setItem(ALERTS_JOURNAL_STORAGE_KEY, JSON.stringify(clean));
    return { saved: true, state: clean };
  } catch {
    return { saved: false, state: clean };
  }
}
