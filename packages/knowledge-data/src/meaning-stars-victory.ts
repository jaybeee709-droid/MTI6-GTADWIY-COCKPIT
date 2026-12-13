/**
 * Intelligent Meaning Stars — Daily Victory, celebrations, badges,
 * evolution and settings (Daniel, 2026-12-13, Tracks 3–4).
 *
 * ANTI-FAKE-WIN LAW (integrated here; no such module existed on
 * development da8be04, so this file is its single home):
 *  - Green / victory / celebration ONLY from a VERIFIED, RECORDED,
 *    NET-POSITIVE outcome with provenance (source + timestamp +
 *    canonical found-by). Unrealized, projected, simulated and
 *    practice outcomes are NEVER celebrated and never turn a star
 *    green, however large the number.
 *  - Red only CONFIRMED + ACTIVE; anything less is orange attention.
 *  - No baseline recorded = NO_BASELINE: the day cannot be called a
 *    victory or a loss. UNKNOWN is never zero — an explicitly
 *    recorded zero baseline is measured data and is different.
 *  - No 0–100 score, no win-rate, no APY, no return percentage is
 *    computed or carried here. Amounts are recorded amounts in
 *    their recorded unit; units are never mixed or converted.
 *  - Financial execution stays DISABLED: bots prepare to PREPARED,
 *    Daniel approves and signs in his own wallet. A victory record
 *    describes something already recorded; it authorizes nothing.
 * DATA + TYPES + PURE FUNCTIONS ONLY: no React, no DOM, no fetch.
 */
import {
  MEANING_STAR_FOUND_BY,
  type MeaningStarDensity,
  type MeaningStarFilter,
  type MeaningStarFoundBy,
  type MeaningStarRecordedAmount,
} from './meaning-stars';

/* ---- Settings contract (Track 4) --------------------------------- */
export type CelebrationLevel = 'off' | 'minimal' | 'standard' | 'premium' | 'cinematic';

export const CELEBRATION_LEVELS: { id: CelebrationLevel; label: string; effects: string[] }[] = [
  { id: 'off', label: 'Off', effects: [] },
  { id: 'minimal', label: 'Minimal', effects: ['green star pulse', 'victory line in panel'] },
  { id: 'standard', label: 'Standard', effects: ['green star pulse', 'constellation glow', 'STAR victory message'] },
  { id: 'premium', label: 'Premium', effects: ['green star pulse', 'constellation glow', 'STAR victory message', 'bot badge ceremony'] },
  { id: 'cinematic', label: 'Cinematic', effects: ['green star pulse', 'constellation glow', 'STAR victory message', 'bot badge ceremony', 'globe cinematic sweep'] },
];

export interface MeaningStarsSettings {
  density: MeaningStarDensity;
  filter: MeaningStarFilter;
  celebration: CelebrationLevel;
  dailyVictory: {
    enabled: boolean;
    /** Local wall-clock hour/minute, default 21:00 (9 PM). */
    hour: number;
    minute: number;
  };
  /** Respect prefers-reduced-motion: downgrades motion effects. */
  reducedMotion: boolean;
}

export const MEANING_STARS_SETTINGS_DEFAULT: MeaningStarsSettings = {
  density: 'standard',
  filter: 'all',
  celebration: 'standard',
  dailyVictory: { enabled: true, hour: 21, minute: 0 },
  reducedMotion: true,
};

const DENSITIES: MeaningStarDensity[] = ['minimal', 'standard', 'advanced', 'intelligence-universe'];
const FILTERS: MeaningStarFilter[] = [
  'all', 'neutral', 'opportunity', 'earnings', 'infrastructure',
  'intelligence', 'attention', 'alert', 'watching',
];

/** Normalize untrusted stored settings; invalid fields fall back to
 *  defaults and are named in violations — never silently trusted. */
export function normalizeMeaningStarsSettings(input: unknown):
  { settings: MeaningStarsSettings; violations: string[] } {
  const v: string[] = [];
  const d = MEANING_STARS_SETTINGS_DEFAULT;
  if (!input || typeof input !== 'object') {
    return { settings: structuredCloneSafe(d), violations: ['settings-not-an-object'] };
  }
  const o = input as Record<string, unknown>;
  const dv = (o.dailyVictory && typeof o.dailyVictory === 'object')
    ? o.dailyVictory as Record<string, unknown> : {};
  const density = DENSITIES.includes(o.density as MeaningStarDensity)
    ? o.density as MeaningStarDensity : (v.push('density-invalid'), d.density);
  const filter = FILTERS.includes(o.filter as MeaningStarFilter)
    ? o.filter as MeaningStarFilter : (v.push('filter-invalid'), d.filter);
  const celebration = CELEBRATION_LEVELS.some((c) => c.id === o.celebration)
    ? o.celebration as CelebrationLevel : (v.push('celebration-invalid'), d.celebration);
  const hour = Number.isInteger(dv.hour) && (dv.hour as number) >= 0 && (dv.hour as number) <= 23
    ? dv.hour as number : (v.push('daily-victory-hour-invalid'), d.dailyVictory.hour);
  const minute = Number.isInteger(dv.minute) && (dv.minute as number) >= 0 && (dv.minute as number) <= 59
    ? dv.minute as number : (v.push('daily-victory-minute-invalid'), d.dailyVictory.minute);
  return {
    settings: {
      density, filter, celebration,
      dailyVictory: {
        enabled: typeof dv.enabled === 'boolean' ? dv.enabled : d.dailyVictory.enabled,
        hour, minute,
      },
      reducedMotion: typeof o.reducedMotion === 'boolean' ? o.reducedMotion : d.reducedMotion,
    },
    violations: v,
  };
}

function structuredCloneSafe(s: MeaningStarsSettings): MeaningStarsSettings {
  return { ...s, dailyVictory: { ...s.dailyVictory } };
}

/* ---- Anti-Fake-Win outcome evaluation ----------------------------- */
export type RecordedOutcomeKind =
  | 'realized'     // recorded, settled, net amount known
  | 'unrealized'   // open position mark — NEVER celebrated
  | 'projected'    // estimate/forecast — NEVER celebrated
  | 'simulated'    // simulation/paper — NEVER celebrated
  | 'practice'     // DEX practice record — NEVER celebrated as a win
  | 'success';     // recorded non-financial success, no net amount

export interface RecordedOutcome {
  id: string;
  starId: string;
  kind: RecordedOutcomeKind;
  /** Verification is a recorded state, not a claim in this object:
   *  the caller must only set true from a verified record. */
  verified: boolean;
  /** Net recorded amount (after costs) — the only figure allowed. */
  netAmount?: MeaningStarRecordedAmount;
  source: string;
  timestamp: string;
  foundBy: MeaningStarFoundBy;
  confirmed?: boolean;
  active?: boolean;
}

export interface OutcomeVerdict {
  id: string;
  /** Eligible to turn green / count toward Daily Victory / badge. */
  greenEligible: boolean;
  /** 'alert' only CONFIRMED + ACTIVE, else 'attention' for risks. */
  riskMeaning: 'alert' | 'attention' | null;
  reasons: string[];
}

export function evaluateRecordedOutcome(o: RecordedOutcome): OutcomeVerdict {
  const reasons: string[] = [];
  if (!o.source?.trim()) reasons.push('missing-provenance-source');
  if (!o.timestamp || Number.isNaN(Date.parse(o.timestamp))) reasons.push('missing-or-invalid-provenance-timestamp');
  if (!MEANING_STAR_FOUND_BY.includes(o.foundBy)) reasons.push(`found-by-not-canonical:${String(o.foundBy)}`);
  if (o.kind === 'unrealized') reasons.push('unrealized-never-celebrated');
  if (o.kind === 'projected') reasons.push('projected-never-celebrated');
  if (o.kind === 'simulated') reasons.push('simulated-never-celebrated');
  if (o.kind === 'practice') reasons.push('practice-never-celebrated-as-win');
  if (o.kind === 'success') reasons.push('success-without-net-amount-not-a-victory');
  if (!o.verified) reasons.push('not-verified');
  const a = o.netAmount;
  if (!a) reasons.push('no-recorded-net-amount');
  else {
    if (!Number.isFinite(a.amount)) reasons.push('net-amount-not-finite');
    else if (a.amount <= 0) reasons.push('net-not-positive');
    if (!a.unit?.trim() || !a.source?.trim()
      || !a.recordedAt || Number.isNaN(Date.parse(a.recordedAt))) {
      reasons.push('net-amount-without-provenance');
    }
  }
  const greenEligible = reasons.length === 0 && o.kind === 'realized';
  const riskMeaning = o.confirmed === true && o.active === true
    ? 'alert' as const
    : (o.confirmed === true || o.active === true) ? 'attention' as const : null;
  return { id: o.id, greenEligible, riskMeaning, reasons };
}

/* ---- Daily Victory (9 PM, configurable, recorded-only) ------------ */
export type DailyVictoryState =
  | 'DISABLED' | 'NO_BASELINE' | 'VICTORY' | 'NO_VERIFIED_WIN' | 'NOT_YET_DUE';

export interface DailyVictoryResult {
  state: DailyVictoryState;
  date: string;
  scheduledTime: string; // '21:00' local wall-clock label
  due: boolean;
  /** Eligible outcomes only; ineligible are listed with reasons. */
  eligible: RecordedOutcome[];
  rejected: { id: string; reasons: string[] }[];
  /** Recorded net totals per unit — units never mixed/converted. */
  netByUnit: Record<string, number>;
  baseline: MeaningStarRecordedAmount | null;
  celebration: { level: CelebrationLevel; effects: string[]; note: string };
  message: string;
}

export function computeDailyVictory(args: {
  /** YYYY-MM-DD the victory day being judged. */
  date: string;
  outcomes: readonly RecordedOutcome[];
  /** Recorded start-of-day baseline, or null = NO_BASELINE. */
  baseline: MeaningStarRecordedAmount | null;
  settings: MeaningStarsSettings;
  /** Local wall-clock 'HH:MM' now, for due-ness; omit = due. */
  nowLocalTime?: string;
}): DailyVictoryResult {
  const { settings } = args;
  const scheduledTime = `${String(settings.dailyVictory.hour).padStart(2, '0')}:`
    + String(settings.dailyVictory.minute).padStart(2, '0');
  const due = args.nowLocalTime === undefined || args.nowLocalTime >= scheduledTime;
  const sameDay = args.outcomes.filter((o) => o.timestamp?.slice(0, 10) === args.date);
  const verdicts = sameDay.map((o) => ({ o, v: evaluateRecordedOutcome(o) }));
  const eligible = verdicts.filter(({ v }) => v.greenEligible).map(({ o }) => o);
  const rejected = verdicts.filter(({ v }) => !v.greenEligible)
    .map(({ o, v }) => ({ id: o.id, reasons: v.reasons }));
  const netByUnit: Record<string, number> = {};
  for (const o of eligible) {
    const a = o.netAmount!;
    netByUnit[a.unit] = (netByUnit[a.unit] ?? 0) + a.amount;
  }
  const noCelebration = (note: string) => ({
    level: settings.celebration, effects: [] as string[], note,
  });

  if (!settings.dailyVictory.enabled) {
    return {
      state: 'DISABLED', date: args.date, scheduledTime, due,
      eligible, rejected, netByUnit, baseline: args.baseline,
      celebration: noCelebration('Daily Victory is off in settings.'),
      message: 'Daily Victory disabled in settings — no victory is claimed.',
    };
  }
  if (!args.baseline) {
    return {
      state: 'NO_BASELINE', date: args.date, scheduledTime, due,
      eligible, rejected, netByUnit, baseline: null,
      celebration: noCelebration('No recorded baseline — nothing to celebrate against.'),
      message: 'NO_BASELINE — no recorded start-of-day baseline, so today cannot honestly be called a victory or a loss. UNKNOWN is never zero.',
    };
  }
  if (!due) {
    return {
      state: 'NOT_YET_DUE', date: args.date, scheduledTime, due,
      eligible, rejected, netByUnit, baseline: args.baseline,
      celebration: noCelebration(`Daily Victory is judged at ${scheduledTime}.`),
      message: `Daily Victory not yet due — judged at ${scheduledTime} local from recorded outcomes only.`,
    };
  }
  const baselineUnitTotal = netByUnit[args.baseline.unit] ?? 0;
  const victory = eligible.length > 0 && baselineUnitTotal > args.baseline.amount;
  if (!victory) {
    return {
      state: 'NO_VERIFIED_WIN', date: args.date, scheduledTime, due,
      eligible, rejected, netByUnit, baseline: args.baseline,
      celebration: noCelebration('No verified net-positive recorded win above baseline.'),
      message: 'No verified net-positive recorded win above the recorded baseline today. Unrealized, projected, simulated and practice outcomes never count.',
    };
  }
  const spec = CELEBRATION_LEVELS.find((c) => c.id === settings.celebration)!;
  const effects = settings.reducedMotion
    ? spec.effects.filter((e) => e !== 'globe cinematic sweep')
    : [...spec.effects];
  return {
    state: 'VICTORY', date: args.date, scheduledTime, due,
    eligible, rejected, netByUnit, baseline: args.baseline,
    celebration: {
      level: settings.celebration, effects,
      note: settings.celebration === 'off'
        ? 'Victory recorded; celebrations are off in settings.'
        : settings.reducedMotion && spec.effects.length !== effects.length
          ? 'Reduced motion: cinematic sweep withheld.'
          : 'Celebration from verified recorded net-positive outcomes only.',
    },
    message: `Daily Victory — ${eligible.length} verified recorded net-positive outcome(s) above the recorded baseline. Execution remains DISABLED; this records, it does not authorize.`,
  };
}

/* ---- Bot Green Victory Badges --------------------------------------
 * A badge is earned only by eligible (verified recorded
 * net-positive) outcomes found by that canonical principal / STAR.
 * Assignment role labels are never badge holders; Angels are a
 * separate registry and never appear here. */
export interface GreenVictoryBadge {
  foundBy: MeaningStarFoundBy;
  eligibleWins: number;
  badge: 'GREEN_VICTORY' | 'GREEN_VICTORY_X3' | 'GREEN_VICTORY_X5' | 'GREEN_VICTORY_X10' | null;
  lastWinAt: string | null;
}

export function botGreenVictoryBadges(
  outcomes: readonly RecordedOutcome[],
): GreenVictoryBadge[] {
  return MEANING_STAR_FOUND_BY
    .filter((f) => f !== 'UNASSIGNED')
    .map((foundBy) => {
      const wins = outcomes.filter((o) => o.foundBy === foundBy
        && evaluateRecordedOutcome(o).greenEligible)
        .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
      const n = wins.length;
      return {
        foundBy, eligibleWins: n,
        badge: n >= 10 ? 'GREEN_VICTORY_X10' as const
          : n >= 5 ? 'GREEN_VICTORY_X5' as const
            : n >= 3 ? 'GREEN_VICTORY_X3' as const
              : n >= 1 ? 'GREEN_VICTORY' as const : null,
        lastWinAt: wins[0]?.timestamp ?? null,
      };
    });
}

/* ---- Star evolution 1–5 --------------------------------------------
 * Evolution is a recorded-history marker, not a score: levels rise
 * only on recorded events and verified recorded wins. Unknown
 * counts stay UNKNOWN (level null) — never level 1 by default
 * pretending measurement, never a 0–100 value. */
export interface StarEvolution {
  level: 1 | 2 | 3 | 4 | 5 | null;
  label: string;
  state: 'RECORDED' | 'UNKNOWN';
  basis: string;
}

export const STAR_EVOLUTION_LEVELS = [
  { level: 1, label: 'Spark — neutral, nothing recorded yet' },
  { level: 2, label: 'Noted — recorded events on this star' },
  { level: 3, label: 'Proven — first verified recorded net-positive win' },
  { level: 4, label: 'Constellation anchor — repeated verified recorded wins' },
  { level: 5, label: 'Victory star — sustained verified recorded wins' },
] as const;

export function starEvolution(args: {
  recordedEventCount: number | null;
  verifiedWinCount: number | null;
}): StarEvolution {
  const { recordedEventCount: events, verifiedWinCount: wins } = args;
  if (events === null || wins === null
    || !Number.isInteger(events) || !Number.isInteger(wins)
    || events < 0 || wins < 0) {
    return {
      level: null, label: 'UNKNOWN', state: 'UNKNOWN',
      basis: 'Recorded counts unknown — evolution is not guessed.',
    };
  }
  const level = wins >= 10 ? 5 : wins >= 3 ? 4 : wins >= 1 ? 3
    : events >= 1 ? 2 : 1;
  return {
    level: level as StarEvolution['level'],
    label: STAR_EVOLUTION_LEVELS[level - 1].label,
    state: 'RECORDED',
    basis: `${events} recorded event(s), ${wins} verified recorded net-positive win(s).`,
  };
}

export const ANTI_FAKE_WIN_LAW =
  'Green, victory, badges and celebration only from verified recorded net-positive outcomes with provenance. Unrealized/projected/simulated/practice never celebrated. Red only CONFIRMED + ACTIVE. No baseline = NO_BASELINE. UNKNOWN never zero, no score/win-rate/APY, execution DISABLED.' as const;
