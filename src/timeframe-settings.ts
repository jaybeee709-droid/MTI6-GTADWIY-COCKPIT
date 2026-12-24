/* Chart timeframe choice in Settings (owner Dec 24 2026:
 * timeframe choice in Settings too, manual + AUTO).
 *
 * MANUAL: Daniel taps one timeframe and it sticks.
 * AUTO: bots pick per asset/device using the role ladder —
 * seconds scan, minutes confirm, hours trend, days/months
 * context. AUTO never picks below 1 minute without a live
 * tick feed (that feed is NOT_CONNECTED today, so AUTO's
 * floor is 1m), and it slows down for a weak device or a
 * low-liquidity asset instead of pretending fast data is
 * good data. Unknown device/liquidity is UNKNOWN, never
 * invented as strong: AUTO stays careful (slows a step).
 *
 * View/observe only: choosing a timeframe changes what the
 * chart shows, never canonical data, IDs, taxonomy,
 * provenance, verification, financial state, permissions,
 * authority, routing, credentials or execution. Execution
 * stays DISABLED and no profit is promised at any speed.
 * The registry itself lives in ./timeframe-selector. */
import {
  TIMEFRAMES,
  getTimeframe,
  isTimeframeId,
} from './timeframe-selector';

/** Registry ids are strings ('15m', '7d' alias of '1w', …);
 * isTimeframeId is the gate, this alias is just readability. */
export type TimeframeId = string;

export type TimeframeControlMode = 'AUTO' | 'MANUAL';
export type TimeframeAutoRole = 'SCAN' | 'CONFIRM' | 'TREND' | 'CONTEXT';

export const TIMEFRAME_SETTINGS_KEY = 'mti6.timeframe-settings.v1';
export const DEFAULT_MANUAL_TIMEFRAME_ID = '7d' as TimeframeId;
/** AUTO floor without a live tick feed: never below 1 minute. */
export const AUTO_MIN_SECONDS_WITHOUT_TICK_FEED = 60;

export const TIMEFRAME_SETTINGS_TRUTH = {
  affectsCanonical: false,
  execution: 'DISABLED',
  guaranteedProfit: false,
  /** Sub-minute charts need a live tick feed; none is connected. */
  tickFeed: 'NOT_CONNECTED',
  observeOnly: true,
} as const;

export interface TimeframeAutoRule {
  role: TimeframeAutoRole;
  /** Plain words for Daniel. */
  plain: string;
  /** What the bots use this layer for. */
  purpose: string;
  /** Band AUTO aims at before device/liquidity slowing. */
  targetSeconds: number;
  band: string;
}

/** The AUTO ladder: seconds scan, minutes confirm, hours
 * trend, days/months context. Targets are aims, not promises;
 * the tick-feed floor and slowing rules below can move the
 * actual pick slower, never faster than the floor allows. */
export const TIMEFRAME_AUTO_RULES: Record<TimeframeAutoRole, TimeframeAutoRule> = {
  SCAN: {
    role: 'SCAN',
    plain: 'Seconds — scan: spot something just started moving',
    purpose: 'Wake the slower layers; noise, not a decision by itself.',
    targetSeconds: 15,
    band: 'seconds',
  },
  CONFIRM: {
    role: 'CONFIRM',
    plain: 'Minutes — confirm: is the move real or just noise?',
    purpose: 'Confirm a scan signal before anyone prepares anything.',
    targetSeconds: 15 * 60,
    band: 'minutes',
  },
  TREND: {
    role: 'TREND',
    plain: 'Hours — trend: which way is it really going?',
    purpose: 'The direction the faster layers have to agree with.',
    targetSeconds: 4 * 60 * 60,
    band: 'hours',
  },
  CONTEXT: {
    role: 'CONTEXT',
    plain: 'Days to months — context: the big picture',
    purpose: 'Regime and range; where today sits in the longer story.',
    targetSeconds: 7 * 24 * 60 * 60,
    band: 'days-months',
  },
};

export interface TimeframeSettings {
  mode: TimeframeControlMode;
  /** Daniel's saved manual pick; kept while AUTO is on so
   * taking over again lands back on his choice. */
  manualId: TimeframeId;
  autoRules: Record<TimeframeAutoRole, TimeframeAutoRule>;
  affectsCanonical: false;
  execution: 'DISABLED';
  guaranteedProfit: false;
}

export function defaultTimeframeSettings(): TimeframeSettings {
  return {
    mode: 'AUTO',
    manualId: DEFAULT_MANUAL_TIMEFRAME_ID,
    autoRules: TIMEFRAME_AUTO_RULES,
    affectsCanonical: false,
    execution: 'DISABLED',
    guaranteedProfit: false,
  };
}
export const DEFAULT_TIMEFRAME_SETTINGS: TimeframeSettings =
  defaultTimeframeSettings();

/** Seconds one bar of this id spans, parsed from the id
 * itself (1s, 15m, 4h, 7d, 1w, 1M/1mo, 1y). null = UNKNOWN
 * shape, never folded into 0. Months are ~30d for ordering. */
export function timeframeIdSeconds(id: string): number | null {
  const m = /^(\d+)(mo|s|m|h|d|w|M|y)$/.exec(id.trim());
  if (!m) return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n) || n <= 0) return null;
  const unit: Record<string, number> = {
    s: 1, m: 60, h: 3600, d: 86400, w: 604800,
    M: 2592000, mo: 2592000, y: 31536000,
  };
  return n * unit[m[2]];
}

export function isSubMinuteTimeframe(id: string): boolean {
  const s = timeframeIdSeconds(id);
  return s !== null && s < AUTO_MIN_SECONDS_WITHOUT_TICK_FEED;
}

/** Junk in -> default out. A partly-valid saved object keeps
 * its valid fields; every invalid field falls back on its
 * own. Truth fields are forced, never read from storage. */
export function parseTimeframeSettings(raw: unknown): TimeframeSettings {
  const d = defaultTimeframeSettings();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return d;
  const r = raw as Record<string, unknown>;
  return {
    mode: r.mode === 'AUTO' || r.mode === 'MANUAL' ? r.mode : d.mode,
    manualId:
      typeof r.manualId === 'string' && isTimeframeId(r.manualId)
        ? (r.manualId as TimeframeId)
        : d.manualId,
    autoRules: TIMEFRAME_AUTO_RULES,
    affectsCanonical: false,
    execution: 'DISABLED',
    guaranteedProfit: false,
  };
}

export interface TimeframeSettingsStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
function browserStorage(): TimeframeSettingsStorage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch { return null; }
}

export function loadTimeframeSettings(
  storage: TimeframeSettingsStorage | null = browserStorage(),
): TimeframeSettings {
  try {
    const raw = storage?.getItem(TIMEFRAME_SETTINGS_KEY);
    if (!raw) return defaultTimeframeSettings();
    return parseTimeframeSettings(JSON.parse(raw));
  } catch { return defaultTimeframeSettings(); }
}

export function saveTimeframeSettings(
  settings: TimeframeSettings,
  storage: TimeframeSettingsStorage | null = browserStorage(),
): TimeframeSettings {
  const clean = parseTimeframeSettings(settings);
  try {
    storage?.setItem(TIMEFRAME_SETTINGS_KEY, JSON.stringify({
      mode: clean.mode, manualId: clean.manualId,
    }));
  } catch { /* local pref only */ }
  return clean;
}

/** Pure pick helpers: tapping a timeframe is MANUAL and
 * sticks; AUTO keeps the manual pick saved underneath. */
export function withManualTimeframe(
  settings: TimeframeSettings, id: TimeframeId,
): TimeframeSettings {
  return parseTimeframeSettings({ ...settings, mode: 'MANUAL', manualId: id });
}
export function withAutoTimeframe(
  settings: TimeframeSettings,
): TimeframeSettings {
  return parseTimeframeSettings({ ...settings, mode: 'AUTO' });
}

export type DeviceStrength = 'WEAK' | 'OK' | 'STRONG';
export type AssetLiquidity = 'LOW' | 'OK' | 'HIGH';
export interface TimeframeAutoContext {
  role?: TimeframeAutoRole;
  /** null/omitted = UNKNOWN: never invented as strong. */
  device?: DeviceStrength | null;
  /** null/omitted = UNKNOWN: never invented as liquid. */
  liquidity?: AssetLiquidity | null;
  /** Only a real connected tick feed may lift the 1m floor. */
  tickFeedConnected?: boolean;
}
export interface TimeframeAutoPick {
  id: TimeframeId;
  label: string;
  role: TimeframeAutoRole;
  reason: string;
  floorApplied: boolean;
  slowedBy: string[];
  tickFeedConnected: boolean;
  affectsCanonical: false;
  execution: 'DISABLED';
  guaranteedProfit: false;
}

/** AUTO pick for one role/asset/device. Slowing only ever
 * moves the aim slower (weak device x3, low liquidity x3,
 * UNKNOWN device/liquidity x1.5 each — careful, not fast),
 * and without a tick feed nothing below 1m is ever picked,
 * however strong the device or liquid the asset. */
export function autoPickTimeframe(
  ctx: TimeframeAutoContext = {},
): TimeframeAutoPick {
  const role = ctx.role ?? 'CONFIRM';
  const rule = TIMEFRAME_AUTO_RULES[role];
  const tick = ctx.tickFeedConnected === true;
  const slowedBy: string[] = [];
  let target = rule.targetSeconds;
  if (ctx.device === 'WEAK') { target *= 3; slowedBy.push('weak device'); }
  else if (ctx.device == null) { target *= 1.5; slowedBy.push('device UNKNOWN, staying careful'); }
  if (ctx.liquidity === 'LOW') { target *= 3; slowedBy.push('low liquidity'); }
  else if (ctx.liquidity == null) { target *= 1.5; slowedBy.push('liquidity UNKNOWN, staying careful'); }

  const floor = tick ? 0 : AUTO_MIN_SECONDS_WITHOUT_TICK_FEED;
  const candidates = TIMEFRAMES
    .map((t) => ({ t, seconds: timeframeIdSeconds(t.id) }))
    .filter((c): c is { t: (typeof TIMEFRAMES)[number]; seconds: number } =>
      c.seconds !== null && c.seconds >= floor);
  const floorApplied = !tick && rule.targetSeconds < floor;
  // Nearest in log scale: timeframe steps are multiplicative.
  const best = candidates.sort((a, b) =>
    Math.abs(Math.log(a.seconds / target)) -
    Math.abs(Math.log(b.seconds / target)))[0];
  const id = (best?.t.id ?? DEFAULT_MANUAL_TIMEFRAME_ID) as TimeframeId;
  const label = getTimeframe(id)?.label ?? best?.t.label ?? id;
  const reason =
    `${rule.plain}.` +
    (floorApplied
      ? ' No live tick feed connected, so AUTO never goes below 1 minute.'
      : '') +
    (slowedBy.length ? ` Slowed for ${slowedBy.join(' + ')}.` : '') +
    ' Observe only — no trade, no profit promised.';
  return {
    id, label, role, reason, floorApplied, slowedBy,
    tickFeedConnected: tick,
    affectsCanonical: false, execution: 'DISABLED', guaranteedProfit: false,
  };
}

/** What the chart should show right now under these settings. */
export function effectiveTimeframe(
  settings: TimeframeSettings, ctx: TimeframeAutoContext = {},
): { id: TimeframeId; label: string; mode: TimeframeControlMode; reason: string } {
  if (settings.mode === 'MANUAL') {
    return {
      id: settings.manualId,
      label: getTimeframe(settings.manualId)?.label ?? settings.manualId,
      mode: 'MANUAL',
      reason: isSubMinuteTimeframe(settings.manualId)
        ? 'Your pick. Under 1 minute needs a live tick feed — NOT_CONNECTED yet.'
        : 'Your pick, saved on this device.',
    };
  }
  const pick = autoPickTimeframe(ctx);
  return { id: pick.id, label: pick.label, mode: 'AUTO', reason: pick.reason };
}

/** Registry grouped for the Settings buttons, order kept. */
export function groupedTimeframes(): {
  group: string; items: (typeof TIMEFRAMES)[number][];
}[] {
  const out: { group: string; items: (typeof TIMEFRAMES)[number][] }[] = [];
  for (const t of TIMEFRAMES) {
    const g = out.find((x) => x.group === t.group);
    if (g) g.items.push(t);
    else out.push({ group: t.group, items: [t] });
  }
  return out;
}

export function validateTimeframeSettings(
  settings: TimeframeSettings = loadTimeframeSettings(null),
): string[] {
  const bad: string[] = [];
  if (settings.mode !== 'AUTO' && settings.mode !== 'MANUAL') bad.push('mode');
  if (!isTimeframeId(settings.manualId)) bad.push('manualId-not-in-registry');
  if (settings.affectsCanonical !== false) bad.push('canonical');
  if (settings.execution !== 'DISABLED') bad.push('execution');
  if (settings.guaranteedProfit !== false) bad.push('guaranteed-profit');
  for (const role of ['SCAN', 'CONFIRM', 'TREND', 'CONTEXT'] as const) {
    if (!settings.autoRules?.[role]) bad.push(`auto-rule-${role}`);
  }
  if (TIMEFRAME_SETTINGS_TRUTH.tickFeed !== 'NOT_CONNECTED') bad.push('tick-feed-claimed');
  const scan = autoPickTimeframe({ role: 'SCAN', device: 'STRONG', liquidity: 'HIGH' });
  if (isSubMinuteTimeframe(scan.id)) bad.push('auto-below-1m-without-tick-feed');
  return bad;
}
