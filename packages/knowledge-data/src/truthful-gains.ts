/**
 * Anti-Fake-Win / Truthful Gains / Daily Win Thresholds
 * (Daniel, 2026-12-13; doctrine: docs/ANTI-FAKE-WIN.md).
 *
 * This module is the AUTHORITY for whether MTI6 may call anything
 * a win. Meaning Stars / Daily Victory surfaces consume this
 * contract; they never re-decide qualification locally.
 *
 * DATA + PURE LOGIC ONLY: no React, React Native, DOM, fetch,
 * timers, storage or telemetry. Derivation is RECORDED-ONLY:
 * callers hand in recorded gain records; absent records the
 * honest answer is NO_VERIFIED_WIN / NO_BASELINE / NO_DATA —
 * never an invented earning, never UNKNOWN rendered as zero.
 *
 * Laws encoded here:
 *  - Reality classes: VERIFIED / ESTIMATED / PROJECTED /
 *    SIMULATED. Only VERIFIED + REALIZED + net-positive can
 *    trigger a full celebration. ESTIMATED earns moderate
 *    recognition only. UNREALIZED gets a small glow only, no
 *    celebration. PROJECTED / SIMULATED never qualify.
 *  - Net only: gross minus fees, gas, taxes-est, subscriptions
 *    and infrastructure. Any UNKNOWN cost ⇒ UNKNOWN net, never
 *    zero, never silently dropped.
 *  - Comparisons are equal-timeframe only; unequal periods or a
 *    missing/zero baseline ⇒ NO_BASELINE, not an infinite %.
 *  - Anti-luck: a spike-dominated or tiny-sample series is
 *    fragile, not a stable win. Anti-manipulation floors
 *    (sample, spike share, simulation/unverified blocks) hold
 *    in every profile — thresholds are adjustable, truth is not.
 *  - The weighted-area percentage (Earnings 40 / Savings 20 /
 *    Productivity 15 / Bot 15 / Platform 10) is Daniel's
 *    specified victory-qualification formula. It is NOT a
 *    generic 0–100 confidence or risk score; qualitative
 *    dimensions stay visible beside it, and a missing area
 *    makes the weighted result UNKNOWN, never zero-filled.
 *  - Canonical Tribe names only; STAR is he/him. Green Victory
 *    Badges are per-Tribe, verified equal-period improvement
 *    only, and are NEVER ranked against each other.
 *  - Financial execution stays DISABLED: this engine judges
 *    recorded results; it moves no money and signs nothing.
 */
import { TRIBE_PRINCIPALS } from './worlds-data';

export const TRUTHFUL_GAINS_EXECUTION_STATE = 'DISABLED' as const;
export const ANTI_FAKE_WIN_LAW =
  'No fake wins: only verified, realized, net-positive gains after all costs may be celebrated. Unrealized glows small, estimated is moderate, projected and simulated never qualify, and UNKNOWN is never zero.' as const;

// ------------------------------------------------------- reality
export type GainRealityClass = 'VERIFIED' | 'ESTIMATED' | 'PROJECTED' | 'SIMULATED' | 'UNKNOWN';
export type Realization = 'REALIZED' | 'UNREALIZED' | 'UNKNOWN';

export const GAIN_REALITY_CLASSES: Array<{
  id: GainRealityClass; label: string; celebration: 'full' | 'moderate' | 'none'; meaning: string;
}> = [
  { id: 'VERIFIED', label: 'VERIFIED', celebration: 'full', meaning: 'Measured from a connected/recorded source with provenance; the only class that can trigger full celebration.' },
  { id: 'ESTIMATED', label: 'ESTIMATED', celebration: 'moderate', meaning: 'Reasoned estimate (incl. taxes-est); moderate recognition only, labelled ESTIMATED everywhere it shows.' },
  { id: 'PROJECTED', label: 'PROJECTED', celebration: 'none', meaning: 'Forward-looking projection; displayed as a plan, never as a win.' },
  { id: 'SIMULATED', label: 'SIMULATED', celebration: 'none', meaning: 'Paper/simulation result; practice only, never prepares, signs or celebrates as real.' },
  { id: 'UNKNOWN', label: 'UNKNOWN', celebration: 'none', meaning: 'Unmeasured. UNKNOWN is never zero and never green.' },
];

// ---------------------------------------------------------- areas
export type VictoryAreaId = 'earnings' | 'savings' | 'productivity' | 'bot' | 'platform';

/** Daniel's specified weights — victory qualification only. */
export const VICTORY_AREA_WEIGHTS: Array<{ id: VictoryAreaId; label: string; weightPct: number }> = [
  { id: 'earnings', label: 'Earnings', weightPct: 40 },
  { id: 'savings', label: 'Savings', weightPct: 20 },
  { id: 'productivity', label: 'Productivity', weightPct: 15 },
  { id: 'bot', label: 'Bot Performance', weightPct: 15 },
  { id: 'platform', label: 'Platform', weightPct: 10 },
];

// --------------------------------------------------------- record
export interface GainCosts {
  feesUsd: number | null;
  gasUsd: number | null;
  /** Taxes are an estimate until filed/settled — flagged, not hidden. */
  taxesEstUsd: number | null;
  subscriptionsUsd: number | null;
  infrastructureUsd: number | null;
}

export interface GainPeriod { startIso: string; endIso: string; label: string }

export interface GainRecord {
  id: string;
  area: VictoryAreaId;
  /** null = UNKNOWN gross, never zero. */
  grossUsd: number | null;
  costs: GainCosts;
  reality: GainRealityClass;
  realization: Realization;
  period: GainPeriod;
  /** Equal-length comparison period, when one is recorded. */
  baselinePeriod: GainPeriod | null;
  baselineNetUsd: number | null;
  /** Number of underlying recorded events; tiny samples cannot win. */
  sampleSize: number | null;
  spikeSuspected: boolean;
  dataError: boolean;
  criticalAlertActive: boolean;
  integrityFailure: boolean;
  provenance: string;
}

export type NetResult =
  | { state: 'KNOWN'; netUsd: number; totalCostsUsd: number; netReality: GainRealityClass }
  | { state: 'UNKNOWN'; netUsd: null; missing: string[] };

const COST_KEYS: Array<[keyof GainCosts, string]> = [
  ['feesUsd', 'fees'], ['gasUsd', 'gas'], ['taxesEstUsd', 'taxes-est'],
  ['subscriptionsUsd', 'subscriptions'], ['infrastructureUsd', 'infrastructure'],
];

/** Net-only accounting. Any UNKNOWN input ⇒ UNKNOWN net. */
export function netGain(record: GainRecord): NetResult {
  const missing: string[] = [];
  if (record.grossUsd === null || !Number.isFinite(record.grossUsd)) missing.push('gross');
  for (const [key, label] of COST_KEYS) {
    const v = record.costs[key];
    if (v === null || !Number.isFinite(v)) missing.push(label);
  }
  if (missing.length > 0) return { state: 'UNKNOWN', netUsd: null, missing };
  const totalCostsUsd = COST_KEYS.reduce((s, [k]) => s + (record.costs[k] as number), 0);
  // A taxes-est component caps the net's reality at ESTIMATED
  // unless taxes are recorded as settled via VERIFIED provenance
  // with a zero estimate explicitly recorded (0 is a measurement,
  // null is UNKNOWN — they are never conflated).
  const netReality: GainRealityClass =
    record.reality === 'VERIFIED' && (record.costs.taxesEstUsd as number) > 0
      ? 'ESTIMATED' : record.reality;
  return { state: 'KNOWN', netUsd: (record.grossUsd as number) - totalCostsUsd, totalCostsUsd, netReality };
}

// ------------------------------------------- equal-timeframe compare
export type BaselineWindow = 'YESTERDAY' | 'LAST_7_DAYS' | 'LAST_30_DAYS' | 'PERSONAL_BEST';
export const BASELINE_WINDOWS: Array<{ id: BaselineWindow; label: string; periodDays: number | null }> = [
  { id: 'YESTERDAY', label: 'vs Yesterday', periodDays: 1 },
  { id: 'LAST_7_DAYS', label: 'vs 7-day', periodDays: 7 },
  { id: 'LAST_30_DAYS', label: 'vs 30-day', periodDays: 30 },
  { id: 'PERSONAL_BEST', label: 'vs Personal Best', periodDays: null },
];

/** Percentage criteria ladder (Daniel): 1 / 5 / 10 / 20% / record. */
export const PCT_CRITERIA = [
  { id: 'pct-1', label: '+1%', minPct: 1 },
  { id: 'pct-5', label: '+5%', minPct: 5 },
  { id: 'pct-10', label: '+10%', minPct: 10 },
  { id: 'pct-20', label: '+20%', minPct: 20 },
  { id: 'record', label: 'New record', minPct: null as number | null },
] as const;

function periodMs(p: GainPeriod): number {
  return Date.parse(p.endIso) - Date.parse(p.startIso);
}

export type Comparison =
  | { state: 'COMPARED'; pctChange: number; criterion: string }
  | { state: 'NO_BASELINE'; pctChange: null; reason: string }
  | { state: 'UNEQUAL_TIMEFRAME'; pctChange: null; reason: string };

/** Equal-timeframe only. No baseline ⇒ NO_BASELINE, never ∞%. */
export function compareEqualTimeframe(
  current: GainPeriod, currentNetUsd: number | null,
  baseline: GainPeriod | null, baselineNetUsd: number | null,
  personalBestNetUsd: number | null = null,
): Comparison {
  if (currentNetUsd === null) return { state: 'NO_BASELINE', pctChange: null, reason: 'Current net is UNKNOWN.' };
  if (!baseline || baselineNetUsd === null) {
    return { state: 'NO_BASELINE', pctChange: null, reason: 'No recorded baseline for an equal-length period.' };
  }
  const cur = periodMs(current); const base = periodMs(baseline);
  if (!Number.isFinite(cur) || !Number.isFinite(base) || cur <= 0 || base <= 0) {
    return { state: 'NO_BASELINE', pctChange: null, reason: 'Period bounds are not recorded measurably.' };
  }
  if (Math.abs(cur - base) > 60_000) {
    return { state: 'UNEQUAL_TIMEFRAME', pctChange: null, reason: 'Comparison periods differ in length; unequal timeframes never qualify.' };
  }
  if (baselineNetUsd <= 0) {
    return { state: 'NO_BASELINE', pctChange: null, reason: 'Baseline net is zero or negative; a percentage would be meaningless, not infinite.' };
  }
  const pctChange = ((currentNetUsd - baselineNetUsd) / baselineNetUsd) * 100;
  const criterion = personalBestNetUsd !== null && currentNetUsd > personalBestNetUsd
    ? 'record'
    : [...PCT_CRITERIA].reverse().find((c) => c.minPct !== null && pctChange >= c.minPct)?.id ?? 'below-1pct';
  return { state: 'COMPARED', pctChange, criterion };
}

// ------------------------------------------------- anti-luck stability
export type Stability = 'STABLE' | 'FRAGILE' | 'UNKNOWN';
export interface StabilityResult {
  stability: Stability; reasons: string[];
  positiveDays: number | null; totalDays: number; largestDaySharePct: number | null;
}

/**
 * Anti-luck: a win carried by one spike day, or measured over
 * too few days, is FRAGILE. Qualitative only — no luck score.
 */
export function assessStability(
  dailyNetUsd: Array<number | null>,
  opts: { minDays: number; maxLargestDaySharePct: number },
): StabilityResult {
  const known = dailyNetUsd.filter((v): v is number => v !== null && Number.isFinite(v));
  if (known.length < dailyNetUsd.length || known.length === 0) {
    return { stability: 'UNKNOWN', reasons: ['Some days are UNKNOWN; stability cannot be claimed over gaps.'], positiveDays: null, totalDays: dailyNetUsd.length, largestDaySharePct: null };
  }
  const total = known.reduce((s, v) => s + v, 0);
  const positiveDays = known.filter((v) => v > 0).length;
  const largest = Math.max(...known);
  const largestDaySharePct = total > 0 ? (largest / total) * 100 : null;
  const reasons: string[] = [];
  if (known.length < opts.minDays) reasons.push(`Only ${known.length} recorded day(s); ${opts.minDays} required before stability can be claimed.`);
  if (total <= 0) reasons.push('Period total is not net-positive.');
  if (positiveDays * 2 <= known.length) reasons.push('Half or fewer of the recorded days were net-positive.');
  if (largestDaySharePct !== null && largestDaySharePct > opts.maxLargestDaySharePct) {
    reasons.push(`Largest day is ${largestDaySharePct.toFixed(1)}% of the total — spike-dominated, not stable.`);
  }
  return {
    stability: reasons.length === 0 ? 'STABLE' : 'FRAGILE',
    reasons, positiveDays, totalDays: known.length, largestDaySharePct,
  };
}

// ------------------------------------------------------------ tiers
export type VictoryTierId = 'daily' | 'great' | 'excellent' | 'victory' | 'legendary';
export const VICTORY_TIERS: Array<{ id: VictoryTierId; label: string; medal: string; minNetUsd: number }> = [
  { id: 'daily', label: 'Daily Win', medal: 'Bronze', minNetUsd: 5 },
  { id: 'great', label: 'Great Win', medal: 'Silver', minNetUsd: 25 },
  { id: 'excellent', label: 'Excellent Win', medal: 'Gold', minNetUsd: 100 },
  { id: 'victory', label: 'Victory', medal: 'Platinum', minNetUsd: 250 },
  { id: 'legendary', label: 'Legendary Victory', medal: 'Diamond', minNetUsd: 1000 },
];

export function tierForNet(netUsd: number | null): (typeof VICTORY_TIERS)[number] | null {
  if (netUsd === null) return null;
  return [...VICTORY_TIERS].reverse().find((t) => netUsd >= t.minNetUsd) ?? null;
}

// --------------------------------------------------------- settings
export type VictoryMode = 'MONEY' | 'POINT' | 'HYBRID';
export type ThresholdProfile = 'CONSERVATIVE' | 'BALANCED' | 'AGGRESSIVE' | 'CUSTOM';

export interface VictorySettings {
  mode: VictoryMode;
  profile: ThresholdProfile;
  /** Daily-win money threshold (USD net). Default Bronze $5. */
  minNetUsd: number;
  /** Daily-win point threshold (POINT / HYBRID modes). */
  minPoints: number;
  /** Required % improvement vs the chosen baseline window. */
  minPctVsBaseline: number;
  baselineWindow: BaselineWindow;
  minSampleSize: number;
  maxLargestDaySharePct: number;
  stabilityMinDays: number;
  requireStability: boolean;
  /** Adjustable area weights; must sum to 100. */
  areaWeights: Record<VictoryAreaId, number>;
  celebration: { fullCelebration: boolean; moderateRecognition: boolean; unrealizedGlow: boolean; sound: boolean };
  /** STAR Daily Report time, 24h "HH:MM" local. Default 21:00. */
  dailyReportTime: string;
  dailyReportEnabled: boolean;
}

/**
 * Anti-manipulation floors: no profile or custom setting may go
 * below these. Thresholds are Daniel's to adjust; the truth
 * floor is not adjustable.
 */
export const ANTI_MANIPULATION_FLOORS = {
  minSampleSize: 3,
  maxLargestDaySharePct: 80,
  minNetUsd: 0.01,
  minPoints: 1,
  blockedRealities: ['PROJECTED', 'SIMULATED', 'UNKNOWN'] as GainRealityClass[],
} as const;

export const DEFAULT_AREA_WEIGHTS: Record<VictoryAreaId, number> = {
  earnings: 40, savings: 20, productivity: 15, bot: 15, platform: 10,
};

export function profileSettings(profile: Exclude<ThresholdProfile, 'CUSTOM'>): VictorySettings {
  const base: VictorySettings = {
    mode: 'HYBRID', profile, minNetUsd: 5, minPoints: 100, minPctVsBaseline: 1,
    baselineWindow: 'YESTERDAY', minSampleSize: 5, maxLargestDaySharePct: 60,
    stabilityMinDays: 3, requireStability: false, areaWeights: { ...DEFAULT_AREA_WEIGHTS },
    celebration: { fullCelebration: true, moderateRecognition: true, unrealizedGlow: true, sound: false },
    dailyReportTime: '21:00', dailyReportEnabled: true,
  };
  if (profile === 'CONSERVATIVE') {
    return { ...base, minNetUsd: 25, minPoints: 250, minPctVsBaseline: 5, baselineWindow: 'LAST_7_DAYS', minSampleSize: 10, maxLargestDaySharePct: 40, stabilityMinDays: 7, requireStability: true };
  }
  if (profile === 'AGGRESSIVE') {
    // Lower bar, same truth floor: floors still clamp below.
    return { ...base, minNetUsd: 5, minPoints: 50, minPctVsBaseline: 1, minSampleSize: 3, maxLargestDaySharePct: 80, stabilityMinDays: 1 };
  }
  return base; // BALANCED
}

export const DEFAULT_VICTORY_SETTINGS: VictorySettings = profileSettings('BALANCED');

/** Instant profile switching: returns fresh settings, mode kept. */
export function switchProfile(current: VictorySettings, profile: ThresholdProfile): VictorySettings {
  if (profile === 'CUSTOM') return { ...current, profile: 'CUSTOM' };
  return { ...profileSettings(profile), mode: current.mode, celebration: current.celebration, dailyReportTime: current.dailyReportTime, dailyReportEnabled: current.dailyReportEnabled };
}

export function validateVictorySettings(s: VictorySettings): string[] {
  const v: string[] = [];
  const weightSum = VICTORY_AREA_WEIGHTS.reduce((sum, a) => sum + (s.areaWeights[a.id] ?? NaN), 0);
  if (weightSum !== 100) v.push(`area-weights-sum-${weightSum}-not-100`);
  if (s.minSampleSize < ANTI_MANIPULATION_FLOORS.minSampleSize) v.push('min-sample-below-anti-manipulation-floor');
  if (s.maxLargestDaySharePct > ANTI_MANIPULATION_FLOORS.maxLargestDaySharePct) v.push('spike-share-above-anti-manipulation-ceiling');
  if (s.minNetUsd < ANTI_MANIPULATION_FLOORS.minNetUsd) v.push('min-net-not-positive');
  if (s.minPoints < ANTI_MANIPULATION_FLOORS.minPoints) v.push('min-points-not-positive');
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(s.dailyReportTime)) v.push('daily-report-time-not-hh-mm');
  return v;
}

/** Clamp custom settings up to the anti-manipulation floors. */
export function enforceFloors(s: VictorySettings): VictorySettings {
  return {
    ...s,
    minSampleSize: Math.max(s.minSampleSize, ANTI_MANIPULATION_FLOORS.minSampleSize),
    maxLargestDaySharePct: Math.min(s.maxLargestDaySharePct, ANTI_MANIPULATION_FLOORS.maxLargestDaySharePct),
    minNetUsd: Math.max(s.minNetUsd, ANTI_MANIPULATION_FLOORS.minNetUsd),
    minPoints: Math.max(s.minPoints, ANTI_MANIPULATION_FLOORS.minPoints),
  };
}

// --------------------------------------------------- qualification
export type WinBlocker =
  | 'NET_UNKNOWN' | 'NET_NOT_POSITIVE' | 'BELOW_THRESHOLD' | 'UNREALIZED'
  | 'PROJECTED' | 'SIMULATED' | 'UNVERIFIED' | 'SPIKE' | 'DATA_ERROR'
  | 'TINY_SAMPLE' | 'CRITICAL_ALERT' | 'INTEGRITY_FAILURE'
  | 'NO_BASELINE' | 'UNEQUAL_TIMEFRAME' | 'PCT_CRITERION_NOT_MET' | 'UNSTABLE';

export type WinOutcome =
  | 'FULL_CELEBRATION' | 'MODERATE_RECOGNITION' | 'SMALL_GLOW_ONLY'
  | 'NO_VERIFIED_WIN' | 'BLOCKED';

export interface Qualification {
  outcome: WinOutcome;
  blockers: WinBlocker[];
  net: NetResult;
  tier: (typeof VICTORY_TIERS)[number] | null;
  comparison: Comparison;
  /** Prominent reality label for UI/report — never a numeric score. */
  confidenceLabel: GainRealityClass;
  explanation: string;
}

/**
 * The qualification engine. A win requires ALL of: net positive
 * after every cost, VERIFIED (full) or ESTIMATED (moderate),
 * REALIZED, not a spike, no data error, sample at/above the
 * floor, no critical alert, no integrity failure, threshold and
 * percentage criterion met against an equal-timeframe baseline
 * (when a percentage criterion is set above zero).
 */
export function qualifyGain(
  record: GainRecord,
  settings: VictorySettings = DEFAULT_VICTORY_SETTINGS,
  stability: StabilityResult | null = null,
): Qualification {
  const s = enforceFloors(settings);
  const net = netGain(record);
  const blockers: WinBlocker[] = [];
  if (record.reality === 'SIMULATED') blockers.push('SIMULATED');
  if (record.reality === 'PROJECTED') blockers.push('PROJECTED');
  if (record.reality === 'UNKNOWN') blockers.push('UNVERIFIED');
  if (record.realization !== 'REALIZED') blockers.push('UNREALIZED');
  if (record.spikeSuspected) blockers.push('SPIKE');
  if (record.dataError) blockers.push('DATA_ERROR');
  if (record.criticalAlertActive) blockers.push('CRITICAL_ALERT');
  if (record.integrityFailure) blockers.push('INTEGRITY_FAILURE');
  if (record.sampleSize === null || record.sampleSize < s.minSampleSize) blockers.push('TINY_SAMPLE');
  if (net.state === 'UNKNOWN') blockers.push('NET_UNKNOWN');
  else {
    if (net.netUsd <= 0) blockers.push('NET_NOT_POSITIVE');
    else if (net.netUsd < s.minNetUsd) blockers.push('BELOW_THRESHOLD');
  }
  const comparison = compareEqualTimeframe(
    record.period, net.state === 'KNOWN' ? net.netUsd : null,
    record.baselinePeriod, record.baselineNetUsd,
  );
  if (s.minPctVsBaseline > 0) {
    if (comparison.state === 'NO_BASELINE') blockers.push('NO_BASELINE');
    else if (comparison.state === 'UNEQUAL_TIMEFRAME') blockers.push('UNEQUAL_TIMEFRAME');
    else if (comparison.pctChange < s.minPctVsBaseline) blockers.push('PCT_CRITERION_NOT_MET');
  }
  if (s.requireStability && stability && stability.stability !== 'STABLE') blockers.push('UNSTABLE');

  const tier = net.state === 'KNOWN' ? tierForNet(net.netUsd) : null;
  const confidenceLabel: GainRealityClass = net.state === 'KNOWN' ? net.netReality : record.reality;

  // Unrealized-but-otherwise-clean: small glow, never celebration.
  const onlyUnrealized = blockers.length === 1 && blockers[0] === 'UNREALIZED'
    && net.state === 'KNOWN' && net.netUsd > 0;
  if (onlyUnrealized) {
    return { outcome: 'SMALL_GLOW_ONLY', blockers, net, tier: null, comparison, confidenceLabel,
      explanation: 'Unrealized gain: small glow only. No celebration until it is realized and verified net of all costs.' };
  }
  if (blockers.length > 0) {
    const hard = blockers.some((b) => ['SIMULATED', 'PROJECTED', 'DATA_ERROR', 'CRITICAL_ALERT', 'INTEGRITY_FAILURE', 'SPIKE'].includes(b));
    return { outcome: hard ? 'BLOCKED' : 'NO_VERIFIED_WIN', blockers, net, tier: null, comparison, confidenceLabel,
      explanation: `No verified win: ${blockers.join(', ')}. Nothing is celebrated on blocked or unmeasured data.` };
  }
  if (confidenceLabel === 'VERIFIED') {
    return { outcome: 'FULL_CELEBRATION', blockers, net, tier, comparison, confidenceLabel,
      explanation: `Verified realized net gain${tier ? ` — ${tier.medal} ${tier.label}` : ''}. Full celebration permitted.` };
  }
  return { outcome: 'MODERATE_RECOGNITION', blockers, net, tier, comparison, confidenceLabel,
    explanation: 'Estimated net gain: moderate recognition only, labelled ESTIMATED. Full celebration waits for verification.' };
}

// ---------------------------------------------- points + hybrid mode
export interface PointRecord {
  id: string; points: number | null; reality: GainRealityClass;
  provenance: string; sampleSize: number | null;
}

export function qualifyPoints(
  records: PointRecord[], settings: VictorySettings = DEFAULT_VICTORY_SETTINGS,
): { outcome: WinOutcome; verifiedPoints: number | null; blockers: WinBlocker[]; explanation: string } {
  const s = enforceFloors(settings);
  if (records.length === 0) {
    return { outcome: 'NO_VERIFIED_WIN', verifiedPoints: null, blockers: ['NO_BASELINE'], explanation: 'No recorded point activity; points are UNKNOWN, not zero.' };
  }
  const blockers: WinBlocker[] = [];
  if (records.some((r) => r.reality === 'SIMULATED')) blockers.push('SIMULATED');
  if (records.some((r) => r.reality !== 'VERIFIED')) blockers.push('UNVERIFIED');
  if (records.some((r) => r.points === null)) blockers.push('NET_UNKNOWN');
  const sample = records.reduce((sum, r) => sum + (r.sampleSize ?? 0), 0);
  if (records.some((r) => r.sampleSize === null) || sample < s.minSampleSize) blockers.push('TINY_SAMPLE');
  if (blockers.length > 0) {
    return { outcome: 'BLOCKED', verifiedPoints: null, blockers, explanation: `Points do not qualify: ${blockers.join(', ')}. Simulated or unverified points never win.` };
  }
  const verifiedPoints = records.reduce((sum, r) => sum + (r.points as number), 0);
  if (verifiedPoints < s.minPoints) {
    return { outcome: 'NO_VERIFIED_WIN', verifiedPoints, blockers: ['BELOW_THRESHOLD'], explanation: `${verifiedPoints} verified points is below the ${s.minPoints}-point threshold.` };
  }
  return { outcome: 'FULL_CELEBRATION', verifiedPoints, blockers: [], explanation: `${verifiedPoints} verified points meets the threshold.` };
}

/** Mode gate: MONEY judges money, POINT points, HYBRID either leg. */
export function qualifyByMode(
  money: Qualification | null,
  points: ReturnType<typeof qualifyPoints> | null,
  settings: VictorySettings = DEFAULT_VICTORY_SETTINGS,
): WinOutcome {
  const rank: Record<WinOutcome, number> = { FULL_CELEBRATION: 4, MODERATE_RECOGNITION: 3, SMALL_GLOW_ONLY: 2, NO_VERIFIED_WIN: 1, BLOCKED: 0 };
  if (settings.mode === 'MONEY') return money?.outcome ?? 'NO_VERIFIED_WIN';
  if (settings.mode === 'POINT') return points?.outcome ?? 'NO_VERIFIED_WIN';
  const outcomes = [money?.outcome, points?.outcome].filter((o): o is WinOutcome => !!o);
  if (outcomes.length === 0) return 'NO_VERIFIED_WIN';
  return outcomes.sort((a, b) => rank[b] - rank[a])[0];
}

// ------------------------------------- weighted multidimensional win
export interface AreaImprovement {
  area: VictoryAreaId;
  /** Equal-period % improvement; null = UNKNOWN, never zero-filled. */
  pctChange: number | null;
  reality: GainRealityClass;
  qualitative: string;
}

export interface WeightedVictory {
  state: 'KNOWN' | 'UNKNOWN';
  /** Daniel's weighted formula result; null when any area UNKNOWN. */
  weightedPct: number | null;
  rows: Array<AreaImprovement & { label: string; weightPct: number; contributionPct: number | null }>;
  missingAreas: VictoryAreaId[];
  note: string;
}

export function weightedVictory(
  areas: AreaImprovement[],
  settings: VictorySettings = DEFAULT_VICTORY_SETTINGS,
): WeightedVictory {
  const rows = VICTORY_AREA_WEIGHTS.map((a) => {
    const found = areas.find((x) => x.area === a.id);
    const weightPct = settings.areaWeights[a.id];
    const pctChange = found?.pctChange ?? null;
    return {
      area: a.id, label: a.label, weightPct, pctChange,
      reality: found?.reality ?? ('UNKNOWN' as GainRealityClass),
      qualitative: found?.qualitative ?? 'No recorded measurement for this area.',
      contributionPct: pctChange === null ? null : (weightPct / 100) * pctChange,
    };
  });
  const missingAreas = rows.filter((r) => r.pctChange === null).map((r) => r.area);
  if (missingAreas.length > 0) {
    return { state: 'UNKNOWN', weightedPct: null, rows, missingAreas,
      note: `Weighted victory is UNKNOWN: ${missingAreas.join(', ')} unmeasured. Missing areas are never zero-filled; qualitative dimensions remain visible per area.` };
  }
  return { state: 'KNOWN', weightedPct: rows.reduce((s, r) => s + (r.contributionPct as number), 0), rows, missingAreas,
    note: "Daniel's weighted victory formula (Earnings/Savings/Productivity/Bot/Platform). It qualifies a victory; it is not a confidence or risk score." };
}

// ------------------------------------------------- transparency card
export interface TransparencyCard {
  recordId: string; area: VictoryAreaId; confidenceLabel: GainRealityClass;
  grossUsd: number | null; costs: GainCosts; netUsd: number | null;
  missingInputs: string[]; realization: Realization; periodLabel: string;
  comparison: Comparison; outcome: WinOutcome; blockers: WinBlocker[];
  provenance: string; plainLanguage: string;
}

export function transparencyCard(record: GainRecord, q: Qualification): TransparencyCard {
  return {
    recordId: record.id, area: record.area, confidenceLabel: q.confidenceLabel,
    grossUsd: record.grossUsd, costs: record.costs,
    netUsd: q.net.state === 'KNOWN' ? q.net.netUsd : null,
    missingInputs: q.net.state === 'UNKNOWN' ? q.net.missing : [],
    realization: record.realization, periodLabel: record.period.label,
    comparison: q.comparison, outcome: q.outcome, blockers: q.blockers,
    provenance: record.provenance,
    plainLanguage: q.net.state === 'UNKNOWN'
      ? `Net is UNKNOWN because ${q.net.missing.join(', ')} is unmeasured — UNKNOWN is never shown as $0.`
      : `Gross $${record.grossUsd} minus fees, gas, taxes-est, subscriptions and infrastructure = net $${q.net.netUsd.toFixed(2)} (${q.confidenceLabel}, ${record.realization}).`,
  };
}

// ---------------------------------------------------- audit checklist
export interface AuditItem { id: string; label: string; status: 'PASS' | 'FAIL' | 'UNKNOWN'; detail: string }

/** STAR audit: every item must PASS before a win is declared. */
export function starAuditChecklist(record: GainRecord, q: Qualification): AuditItem[] {
  const item = (id: string, label: string, ok: boolean | null, detail: string): AuditItem => ({
    id, label, status: ok === null ? 'UNKNOWN' : ok ? 'PASS' : 'FAIL', detail,
  });
  return [
    item('audit-net', 'Net positive after fees/gas/taxes-est/subscriptions/infrastructure',
      q.net.state === 'UNKNOWN' ? null : q.net.netUsd > 0,
      q.net.state === 'UNKNOWN' ? `Missing: ${q.net.missing.join(', ')}` : `Net $${q.net.netUsd.toFixed(2)}`),
    item('audit-verified', 'Reality class permits celebration (VERIFIED full / ESTIMATED moderate)',
      q.confidenceLabel === 'VERIFIED' || q.confidenceLabel === 'ESTIMATED', q.confidenceLabel),
    item('audit-realized', 'Gain is realized, not paper value', record.realization === 'REALIZED', record.realization),
    item('audit-not-sim', 'Not simulated or projected', record.reality !== 'SIMULATED' && record.reality !== 'PROJECTED', record.reality),
    item('audit-sample', 'Sample size at/above anti-manipulation floor',
      record.sampleSize === null ? null : !q.blockers.includes('TINY_SAMPLE'),
      record.sampleSize === null ? 'Sample UNKNOWN' : `${record.sampleSize} recorded events`),
    item('audit-spike', 'Not a spike / data error', !record.spikeSuspected && !record.dataError,
      record.spikeSuspected ? 'Spike suspected' : record.dataError ? 'Data error flagged' : 'No spike or data error recorded'),
    item('audit-alerts', 'No critical alert or integrity failure', !record.criticalAlertActive && !record.integrityFailure,
      record.criticalAlertActive ? 'Critical alert active' : record.integrityFailure ? 'Integrity failure' : 'Clear'),
    item('audit-baseline', 'Equal-timeframe baseline comparison',
      q.comparison.state === 'COMPARED' ? true : q.comparison.state === 'UNEQUAL_TIMEFRAME' ? false : null,
      q.comparison.state === 'COMPARED' ? `${q.comparison.pctChange.toFixed(2)}% (${q.comparison.criterion})` : q.comparison.reason),
    item('audit-provenance', 'Provenance recorded', record.provenance.trim().length > 0,
      record.provenance.trim() || 'No provenance — identity/source unanchored'),
  ];
}

export function auditPassed(items: AuditItem[]): boolean {
  return items.every((i) => i.status === 'PASS');
}

// ------------------------------------------------- 9PM daily report
export interface DailyReportSection {
  id: 'earnings' | 'savings' | 'productivity' | 'bot-performance' | 'system-health';
  label: string; reality: GainRealityClass; summary: string;
}

export interface StarDailyReport {
  reportTime: string;
  dateLabel: string;
  sections: DailyReportSection[];
  result: WinOutcome;
  /** Prominent reality label — VERIFIED etc, never a numeric score. */
  confidenceLabel: GainRealityClass;
  tier: (typeof VICTORY_TIERS)[number] | null;
  blockers: WinBlocker[];
  starLine: string;
  celebrationPermitted: 'full' | 'moderate' | 'glow' | 'none';
}

/**
 * Recorded-only derivation of the STAR Daily Report (default
 * 21:00, configurable). No recorded gains ⇒ NO_VERIFIED_WIN with
 * NO_DATA sections; STAR (he/him) reports exactly that.
 */
export function buildStarDailyReport(input: {
  dateLabel: string;
  records: GainRecord[];
  settings?: VictorySettings;
  systemHealth?: { reality: GainRealityClass; summary: string } | null;
  productivity?: { reality: GainRealityClass; summary: string } | null;
  botPerformance?: { reality: GainRealityClass; summary: string } | null;
}): StarDailyReport {
  const settings = input.settings ?? DEFAULT_VICTORY_SETTINGS;
  const quals = input.records.map((r) => qualifyGain(r, settings));
  const best = quals.find((q) => q.outcome === 'FULL_CELEBRATION')
    ?? quals.find((q) => q.outcome === 'MODERATE_RECOGNITION')
    ?? quals.find((q) => q.outcome === 'SMALL_GLOW_ONLY')
    ?? quals[0] ?? null;
  const result: WinOutcome = best?.outcome ?? 'NO_VERIFIED_WIN';
  const sectionFor = (area: VictoryAreaId, id: DailyReportSection['id'], label: string): DailyReportSection => {
    const idx = input.records.findIndex((r) => r.area === area);
    if (idx < 0) return { id, label, reality: 'UNKNOWN', summary: 'NO_DATA — nothing recorded for this section today.' };
    const q = quals[idx];
    return { id, label, reality: q.confidenceLabel,
      summary: q.net.state === 'KNOWN'
        ? `Net $${q.net.netUsd.toFixed(2)} (${q.confidenceLabel}, ${input.records[idx].realization}) — ${q.outcome}.`
        : `Net UNKNOWN (missing ${q.net.missing.join(', ')}) — never shown as $0.` };
  };
  const extra = (id: DailyReportSection['id'], label: string, v: { reality: GainRealityClass; summary: string } | null | undefined): DailyReportSection =>
    v ? { id, label, reality: v.reality, summary: v.summary }
      : { id, label, reality: 'UNKNOWN', summary: 'NO_DATA — not connected/recorded; STAR invents nothing here.' };
  const celebrationPermitted = result === 'FULL_CELEBRATION' && settings.celebration.fullCelebration ? 'full'
    : result === 'MODERATE_RECOGNITION' && settings.celebration.moderateRecognition ? 'moderate'
    : result === 'SMALL_GLOW_ONLY' && settings.celebration.unrealizedGlow ? 'glow' : 'none';
  return {
    reportTime: settings.dailyReportTime,
    dateLabel: input.dateLabel,
    sections: [
      sectionFor('earnings', 'earnings', 'Earnings'),
      sectionFor('savings', 'savings', 'Savings'),
      extra('productivity', 'Productivity', input.productivity),
      extra('bot-performance', 'Bot Performance', input.botPerformance),
      extra('system-health', 'System Health', input.systemHealth),
    ],
    result,
    confidenceLabel: best?.confidenceLabel ?? 'UNKNOWN',
    tier: best?.tier ?? null,
    blockers: best?.blockers ?? [],
    starLine: result === 'FULL_CELEBRATION'
      ? `STAR: Verified win today${best?.tier ? ` — ${best.tier.medal} ${best.tier.label}` : ''}. He checked the audit list; every item passed.`
      : result === 'MODERATE_RECOGNITION'
        ? 'STAR: Estimated gain today — moderate recognition only. He will confirm when it verifies.'
        : result === 'SMALL_GLOW_ONLY'
          ? 'STAR: Unrealized gain only — a small glow, no celebration until it is realized.'
          : 'STAR: No verified win today. He reports NO_VERIFIED_WIN rather than inventing one.',
    celebrationPermitted,
  };
}

// ------------------------------------------- Green Victory Badges
export interface GreenVictoryBadge {
  tribeId: string; displayName: string;
  state: 'EARNED' | 'NOT_EARNED' | 'UNKNOWN';
  reason: string;
  /** Badges are never ranked: no rank/order-by-value field exists. */
  ranked: false;
}

/**
 * One badge slot per canonical Tribe principal, in canonical
 * order, earned ONLY on verified equal-period improvement.
 * Never ranked, never sorted by value against each other.
 */
export function greenVictoryBadges(
  perTribe: Array<{ tribeId: string; record: GainRecord | null }>,
  settings: VictorySettings = DEFAULT_VICTORY_SETTINGS,
): GreenVictoryBadge[] {
  return TRIBE_PRINCIPALS.map((t) => {
    const entry = perTribe.find((p) => p.tribeId === t.id);
    if (!entry || !entry.record) {
      return { tribeId: t.id, displayName: t.displayName, state: 'UNKNOWN' as const, ranked: false as const,
        reason: 'No recorded equal-period result; badge state UNKNOWN, never assumed.' };
    }
    const q = qualifyGain(entry.record, settings);
    const earned = q.outcome === 'FULL_CELEBRATION' && q.comparison.state === 'COMPARED' && q.comparison.pctChange > 0;
    return { tribeId: t.id, displayName: t.displayName, ranked: false as const,
      state: earned ? 'EARNED' as const : 'NOT_EARNED' as const,
      reason: earned
        ? `Verified equal-period improvement ${q.comparison.state === 'COMPARED' ? q.comparison.pctChange.toFixed(2) : ''}%.`
        : `Not earned: ${q.blockers.join(', ') || q.outcome}. Only verified equal-period improvement earns the badge.` };
  });
}

// ------------------------------------------------------ STAR intents
export const STAR_VICTORY_INTENTS = [
  { id: 'intent-daily-victory', phrase: "STAR, show today's Daily Victory", action: 'Derive from recorded gains only; NO_VERIFIED_WIN / NO_BASELINE when unmeasured.' },
  { id: 'intent-why-no-win', phrase: 'STAR, why no win today?', action: 'Read the blocker list and audit checklist aloud; name the missing measurement.' },
  { id: 'intent-thresholds', phrase: 'STAR, adjust my victory thresholds', action: 'Open Settings → Victory System; floors still enforced, profile switching instant.' },
  { id: 'intent-daily-report', phrase: 'STAR, give me the 9PM report', action: 'Build the Daily Report at the configured time from recorded sections only.' },
] as const;

// --------------------------------------------------------- validator
export function truthfulGainsViolations(): string[] {
  const v: string[] = [];
  const weightSum = VICTORY_AREA_WEIGHTS.reduce((s, a) => s + a.weightPct, 0);
  if (weightSum !== 100) v.push('default-weights-not-100');
  if (VICTORY_AREA_WEIGHTS.map((a) => a.weightPct).join('/') !== '40/20/15/15/10') v.push('weights-not-daniel-formula');
  if (VICTORY_TIERS.map((t) => t.minNetUsd).join('/') !== '5/25/100/250/1000') v.push('tier-thresholds-changed');
  if (VICTORY_TIERS.map((t) => t.medal).join('/') !== 'Bronze/Silver/Gold/Platinum/Diamond') v.push('medals-changed');
  if (GAIN_REALITY_CLASSES.find((c) => c.id === 'VERIFIED')?.celebration !== 'full') v.push('verified-not-full');
  if (GAIN_REALITY_CLASSES.filter((c) => c.celebration === 'full').length !== 1) v.push('non-verified-full-celebration');
  if (TRIBE_PRINCIPALS.length !== 12) v.push('tribe-count-not-12');
  if (DEFAULT_VICTORY_SETTINGS.dailyReportTime !== '21:00') v.push('report-not-9pm-default');
  v.push(...validateVictorySettings(DEFAULT_VICTORY_SETTINGS));
  v.push(...validateVictorySettings(profileSettings('CONSERVATIVE')));
  v.push(...validateVictorySettings(profileSettings('AGGRESSIVE')));
  return v;
}

export function validateGainRecord(r: GainRecord): string[] {
  const v: string[] = [];
  if (!r.id.trim()) v.push('missing-id');
  if (!r.provenance.trim()) v.push('missing-provenance');
  if (r.reality === 'VERIFIED' && !r.provenance.trim()) v.push('verified-without-provenance');
  if (r.sampleSize !== null && r.sampleSize < 0) v.push('negative-sample');
  return v;
}
