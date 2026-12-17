/**
 * Security alerts — pure classification and presentation policy.
 *
 * Truth boundary: this module has NO detectors, NO feed, and NO
 * stored events. An alert exists only when a caller hands the
 * classifier a measured event input (measured === true, with id,
 * source, and observed-at provenance). Unmeasured, unprovenanced,
 * unknown-category, or sensitive-detail-bearing input is refused,
 * never upgraded into an alert. Nothing here scans, monitors,
 * signs in, sends, or executes: EXECUTION_STATE stays DISABLED.
 *
 * Levels are aligned 1:1 with immersive-command.ts ALERT_LEVELS
 * (same names, colours, cues, priorities). Critical red #FF3B30
 * is for a genuine ACTIVE critical condition only: a critical
 * event that is not active is refused at classification, and a
 * critical alert that later goes inactive loses the red in
 * presentation. Every level always carries a visible equivalent
 * (label + icon name + border pattern + banner text); sound is
 * never the only signal, and quiet mode never hides the visible
 * equivalent — it only stops lower levels interrupting.
 */

import { ALERT_LEVELS, type AlertLevel } from './immersive-command';

export type { AlertLevel };
export const EXECUTION_STATE = 'DISABLED' as const;

/* ---------- 1. Five levels, visible equivalents always ---------- */

export interface SecurityAlertLevelSpec {
  level: AlertLevel;
  /** Plain colour name; colour is never the only signal. */
  colorName: 'blue' | 'green' | 'amber' | 'orange' | 'red';
  color: string;
  priority: number;
  cue: string;
  redOnlyWhenActive: boolean;
  /** Acknowledgement is required (and governed — see §4). */
  ackRequired: boolean;
  /** May interrupt (sound/banner) while quiet mode is on. */
  quietModeInterrupts: boolean;
  /** Default repeat-suppression window for the same group key. */
  cooldownMs: number;
  visibleEquivalent: {
    label: string;
    /** Lucide icon name for the surface to render. */
    icon: string;
    borderPattern: 'solid' | 'dashed' | 'double';
    ariaLive: 'polite' | 'assertive';
    bannerPrefix: string;
  };
}

const LEVEL_EXTRAS: Record<AlertLevel, Omit<
  SecurityAlertLevelSpec, 'level' | 'color' | 'priority' | 'cue' | 'redOnlyWhenActive'
>> = {
  information: {
    colorName: 'blue', ackRequired: false, quietModeInterrupts: false,
    cooldownMs: 60 * 60 * 1000,
    visibleEquivalent: { label: 'INFORMATION', icon: 'Info', borderPattern: 'solid', ariaLive: 'polite', bannerPrefix: 'Info:' },
  },
  success: {
    colorName: 'green', ackRequired: false, quietModeInterrupts: false,
    cooldownMs: 60 * 60 * 1000,
    visibleEquivalent: { label: 'SUCCESS', icon: 'CheckCircle2', borderPattern: 'solid', ariaLive: 'polite', bannerPrefix: 'Done:' },
  },
  caution: {
    colorName: 'amber', ackRequired: true, quietModeInterrupts: false,
    cooldownMs: 4 * 60 * 60 * 1000,
    visibleEquivalent: { label: 'CAUTION', icon: 'AlertTriangle', borderPattern: 'dashed', ariaLive: 'polite', bannerPrefix: 'Caution:' },
  },
  high: {
    colorName: 'orange', ackRequired: true, quietModeInterrupts: true,
    cooldownMs: 60 * 60 * 1000,
    visibleEquivalent: { label: 'HIGH', icon: 'AlertOctagon', borderPattern: 'double', ariaLive: 'assertive', bannerPrefix: 'High priority:' },
  },
  critical: {
    colorName: 'red', ackRequired: true, quietModeInterrupts: true,
    // Critical is never cooldown-suppressed (see decideDelivery).
    cooldownMs: 0,
    visibleEquivalent: { label: 'CRITICAL', icon: 'Siren', borderPattern: 'double', ariaLive: 'assertive', bannerPrefix: 'Critical:' },
  },
};

/** Derived from immersive-command ALERT_LEVELS so the two can
 *  never drift: same order, colours, cues, priorities. */
export const SECURITY_ALERT_LEVELS: SecurityAlertLevelSpec[] =
  ALERT_LEVELS.map((a) => ({
    level: a.level, color: a.color, priority: a.priority, cue: a.cue,
    redOnlyWhenActive: a.redOnlyWhenActive, ...LEVEL_EXTRAS[a.level],
  }));

export const securityLevelSpec = (level: AlertLevel): SecurityAlertLevelSpec =>
  SECURITY_ALERT_LEVELS.find((s) => s.level === level)!;

/* ---------- 2. Measured event categories (generic, closed set) ---------- */

/**
 * Closed category set. Titles are generated here, generically —
 * callers cannot inject free-text detail, so no email address,
 * provider account detail, token, or other sensitive detail can
 * ride into an alert. Unknown categories are refused.
 */
export const SECURITY_EVENT_CATEGORIES = {
  'owner-lock-status-observed': { level: 'information', title: 'Owner lock status observed' },
  'key-inventory-observed': { level: 'information', title: 'Key inventory observed (names only)' },
  'owner-lock-unlocked': { level: 'success', title: 'Owner lock unlocked (Google + app password)' },
  'provider-connection-verified': { level: 'success', title: 'Provider connection verified' },
  'acknowledgement-recorded': { level: 'success', title: 'Acknowledgement recorded' },
  'key-expiry-near': { level: 'caution', title: 'A stored key is near expiry (name only)' },
  'key-stored-unverified': { level: 'caution', title: 'A key is stored but not yet connection-tested (name only)' },
  'unconfirmed-account-activity': { level: 'caution', title: 'Unconfirmed account activity — not assumed to be the owner' },
  'provider-connection-failed': { level: 'caution', title: 'Provider connection test failed' },
  'owner-lock-failed-attempt': { level: 'high', title: 'Owner lock failed attempt measured' },
  'gate-attempt-blocked': { level: 'high', title: 'A reserved-gate attempt was blocked' },
  'active-critical-condition': { level: 'critical', title: 'Active critical condition measured' },
} as const satisfies Record<string, { level: AlertLevel; title: string }>;

export type SecurityEventCategory = keyof typeof SECURITY_EVENT_CATEGORIES;

/** Field names that must never appear on an event input. Their
 *  presence refuses the input outright (names-only hygiene). */
const FORBIDDEN_INPUT_FIELDS = [
  'password', 'secret', 'token', 'apiKey', 'keyValue', 'value',
  'email', 'ssn', 'dateOfBirth', 'accountId', 'detail', 'description',
] as const;

export interface MeasuredSecurityEventInput {
  id: string;
  category: SecurityEventCategory;
  /** Must be literally true: the event was actually measured. */
  measured: true;
  /** Where the measurement came from (e.g. 'owner-lock', 'provider-test'). */
  source: string;
  /** ISO timestamp of the observation, supplied by the measurer. */
  observedAt: string;
  /** Required true for critical; red exists only while active. */
  active?: boolean;
}

export interface SecurityAlert {
  id: string;
  category: SecurityEventCategory;
  level: AlertLevel;
  title: string;
  source: string;
  observedAt: string;
  active: boolean;
  /** Grouping key for cooldown: category + source. */
  groupKey: string;
  ackRequired: boolean;
  acknowledgedAt: string | null;
  /** UNCONFIRMED for unconfirmed account activity; never assumed
   *  to be the owner. CONFIRMED_MEASURED only for other measured
   *  categories, and even then it confirms the measurement, not
   *  who caused it. */
  confirmation: 'UNCONFIRMED' | 'CONFIRMED_MEASURED';
  attribution: 'UNKNOWN' | 'MEASURED_SOURCE_ONLY';
}

export type ClassifyResult =
  | { accepted: true; alert: SecurityAlert }
  | {
      accepted: false; alert: null;
      reason: 'UNMEASURED' | 'MISSING_PROVENANCE' | 'UNKNOWN_CATEGORY'
        | 'SENSITIVE_DETAIL_REFUSED' | 'ACTIVE_REQUIRED_FOR_CRITICAL';
    };

const isNonEmptyString = (v: unknown): v is string =>
  typeof v === 'string' && v.trim().length > 0;

/**
 * Pure classifier. Refuses anything unmeasured — an alert fires
 * only on measured event input. It invents nothing: no default
 * timestamps, no assumed actor, no free-text detail.
 */
export function classifySecurityEvent(input: unknown): ClassifyResult {
  if (!input || typeof input !== 'object') {
    return { accepted: false, alert: null, reason: 'UNMEASURED' };
  }
  const e = input as Record<string, unknown>;
  if (FORBIDDEN_INPUT_FIELDS.some((f) => f in e)) {
    return { accepted: false, alert: null, reason: 'SENSITIVE_DETAIL_REFUSED' };
  }
  if (e.measured !== true) {
    return { accepted: false, alert: null, reason: 'UNMEASURED' };
  }
  if (!isNonEmptyString(e.id) || !isNonEmptyString(e.source)
    || !isNonEmptyString(e.observedAt)
    || Number.isNaN(Date.parse(e.observedAt))) {
    return { accepted: false, alert: null, reason: 'MISSING_PROVENANCE' };
  }
  if (!isNonEmptyString(e.category)
    || !(e.category in SECURITY_EVENT_CATEGORIES)) {
    return { accepted: false, alert: null, reason: 'UNKNOWN_CATEGORY' };
  }
  const category = e.category as SecurityEventCategory;
  const spec = SECURITY_EVENT_CATEGORIES[category];
  const active = e.active === true;
  if (spec.level === 'critical' && !active) {
    // Red is active-only; an inactive "critical" is not an alert
    // this classifier will mint. Re-measure, or record it at the
    // level the evidence actually supports.
    return { accepted: false, alert: null, reason: 'ACTIVE_REQUIRED_FOR_CRITICAL' };
  }
  const unconfirmed = category === 'unconfirmed-account-activity';
  return {
    accepted: true,
    alert: {
      id: e.id, category, level: spec.level, title: spec.title,
      source: e.source, observedAt: e.observedAt, active,
      groupKey: `${category}:${e.source}`,
      ackRequired: securityLevelSpec(spec.level).ackRequired,
      acknowledgedAt: null,
      confirmation: unconfirmed ? 'UNCONFIRMED' : 'CONFIRMED_MEASURED',
      attribution: unconfirmed ? 'UNKNOWN' : 'MEASURED_SOURCE_ONLY',
    },
  };
}

/* ---------- 3. Presentation: quiet mode, red discipline ---------- */

export interface SecurityAlertPresentation {
  /** Always true: the visible equivalent is never hidden. */
  visible: true;
  visibleEquivalent: SecurityAlertLevelSpec['visibleEquivalent'];
  /** Colour actually shown. #FF3B30 only for active critical. */
  color: string;
  isRedActive: boolean;
  /** May interrupt now (sound / assertive banner). */
  interrupts: boolean;
  bannerText: string;
}

export function presentSecurityAlert(
  alert: SecurityAlert, opts: { quietMode: boolean },
): SecurityAlertPresentation {
  const spec = securityLevelSpec(alert.level);
  const isRedActive = alert.level === 'critical' && alert.active;
  // A critical alert that is no longer active drops the red and
  // presents at high's orange until it is closed out.
  const color = alert.level === 'critical' && !alert.active
    ? securityLevelSpec('high').color : spec.color;
  const interrupts = !opts.quietMode || spec.quietModeInterrupts;
  return {
    visible: true,
    visibleEquivalent: spec.visibleEquivalent,
    color, isRedActive, interrupts,
    bannerText: `${spec.visibleEquivalent.bannerPrefix} ${alert.title}`
      + (alert.confirmation === 'UNCONFIRMED' ? ' [UNCONFIRMED]' : '')
      + (alert.level === 'critical' && !alert.active ? ' [INACTIVE]' : ''),
  };
}

/* ---------- 4. Acknowledgement is governed ---------- */

export type AckResult =
  | { accepted: true; alert: SecurityAlert; resolvesCondition: false; confirmsAttribution: false }
  | {
      accepted: false; alert: SecurityAlert;
      reason: 'OWNER_ONLY' | 'ACK_NOT_REQUIRED' | 'ALREADY_ACKNOWLEDGED' | 'MISSING_TIMESTAMP';
    };

/**
 * Only the owner acknowledges. Acknowledgement records that the
 * owner has seen the alert — it never resolves an active
 * condition, never confirms who caused unconfirmed activity, and
 * never authorizes a reserved gate. Bots/STAR/system cannot ack.
 */
export function acknowledgeSecurityAlert(
  alert: SecurityAlert,
  ack: { actor: string; acknowledgedAt: string },
): AckResult {
  if (ack.actor !== 'owner') {
    return { accepted: false, alert, reason: 'OWNER_ONLY' };
  }
  if (!isNonEmptyString(ack.acknowledgedAt)
    || Number.isNaN(Date.parse(ack.acknowledgedAt))) {
    return { accepted: false, alert, reason: 'MISSING_TIMESTAMP' };
  }
  if (!alert.ackRequired) {
    return { accepted: false, alert, reason: 'ACK_NOT_REQUIRED' };
  }
  if (alert.acknowledgedAt !== null) {
    return { accepted: false, alert, reason: 'ALREADY_ACKNOWLEDGED' };
  }
  return {
    accepted: true,
    // Confirmation/attribution are copied unchanged on purpose:
    // acking an UNCONFIRMED item leaves it UNCONFIRMED.
    alert: { ...alert, acknowledgedAt: ack.acknowledgedAt },
    resolvesCondition: false, confirmsAttribution: false,
  };
}

/* ---------- 5. Cooldown / grouping ---------- */

export interface DeliveryDecision {
  /** Show/interrupt now, or fold into the existing group. */
  deliver: 'INTERRUPT' | 'GROUPED_VISIBLE_ONLY';
  groupKey: string;
  /** Grouped alerts stay visible in the list with a count. */
  visibleInList: true;
  reason: 'FIRST_IN_GROUP' | 'WITHIN_COOLDOWN' | 'COOLDOWN_ELAPSED'
    | 'ESCALATION_BYPASSES_COOLDOWN' | 'CRITICAL_NEVER_SUPPRESSED';
}

/**
 * Pure delivery decision against prior alerts (same groupKey).
 * Repeats inside the level's cooldown are grouped — still
 * visible, just not re-interrupting. Escalation to a higher
 * priority than anything prior in the group bypasses cooldown,
 * and critical is never suppressed. `now` is supplied by the
 * caller; this module reads no clock.
 */
export function decideDelivery(
  alert: SecurityAlert, prior: readonly SecurityAlert[], now: string,
): DeliveryDecision {
  const base = { groupKey: alert.groupKey, visibleInList: true as const };
  if (alert.level === 'critical') {
    return { ...base, deliver: 'INTERRUPT', reason: 'CRITICAL_NEVER_SUPPRESSED' };
  }
  const sameGroup = prior.filter((p) => p.groupKey === alert.groupKey);
  if (sameGroup.length === 0) {
    return { ...base, deliver: 'INTERRUPT', reason: 'FIRST_IN_GROUP' };
  }
  const myPriority = securityLevelSpec(alert.level).priority;
  if (sameGroup.every((p) => securityLevelSpec(p.level).priority < myPriority)) {
    return { ...base, deliver: 'INTERRUPT', reason: 'ESCALATION_BYPASSES_COOLDOWN' };
  }
  const lastAt = Math.max(...sameGroup.map((p) => Date.parse(p.observedAt)));
  const cooldown = securityLevelSpec(alert.level).cooldownMs;
  if (Date.parse(now) - lastAt < cooldown) {
    return { ...base, deliver: 'GROUPED_VISIBLE_ONLY', reason: 'WITHIN_COOLDOWN' };
  }
  return { ...base, deliver: 'INTERRUPT', reason: 'COOLDOWN_ELAPSED' };
}

/** Group alerts for display: one row per groupKey, highest
 *  priority first, with a measured count (never an estimate). */
export function groupSecurityAlerts(alerts: readonly SecurityAlert[]): {
  groupKey: string; count: number; highestLevel: AlertLevel;
  unacknowledged: number; alerts: SecurityAlert[];
}[] {
  const byKey = new Map<string, SecurityAlert[]>();
  for (const a of alerts) {
    const list = byKey.get(a.groupKey) ?? [];
    list.push(a); byKey.set(a.groupKey, list);
  }
  return [...byKey.entries()]
    .map(([groupKey, list]) => ({
      groupKey, count: list.length,
      highestLevel: list.reduce((hi, a) =>
        securityLevelSpec(a.level).priority > securityLevelSpec(hi).priority
          ? a.level : hi, list[0].level),
      unacknowledged: list.filter((a) => a.ackRequired && a.acknowledgedAt === null).length,
      alerts: list,
    }))
    .sort((x, y) => securityLevelSpec(y.highestLevel).priority
      - securityLevelSpec(x.highestLevel).priority);
}

/* ---------- 6. Unconfirmed account activity (generic only) ---------- */

/**
 * Generic categories for account activity the owner has not
 * confirmed. These are category templates, NOT events: listing
 * one claims nothing occurred. When a measured notice arrives it
 * enters via classifySecurityEvent as UNCONFIRMED with UNKNOWN
 * attribution — never assumed to be the owner, and no provider,
 * address, time, or other sensitive detail is recorded here.
 */
export const UNCONFIRMED_ACCOUNT_ACTIVITY_CATEGORIES = [
  'new-sign-in',
  'sign-in-link-requested',
  'connected-app-change',
  'password-or-passkey-change',
  'mail-client-connection',
  'token-revocation-notice',
] as const;

export const UNCONFIRMED_ACTIVITY_POLICY = {
  status: 'UNCONFIRMED',
  attribution: 'UNKNOWN',
  assumedOwner: false,
  sensitiveDetailRecorded: false,
  acknowledgementConfirms: false,
  ownerQuestion: 'Was this you? Until you say so, it stays UNCONFIRMED.',
} as const;

/* ---------- 7. Owner lock: Google + app password ---------- */

export const OWNER_LOCK_POLICY = {
  factors: ['Google sign-in', 'app password'],
  bothFactorsRequired: true,
  singleFactorUnlocks: false,
  unmeasuredState: 'UNMEASURED',
} as const;

export type OwnerLockState = 'UNLOCKED' | 'LOCKED' | 'UNMEASURED';

/** Both factors, measured. One factor alone never unlocks, and
 *  an unmeasured check reports UNMEASURED — never UNLOCKED. */
export function evaluateOwnerLock(input: {
  measured: boolean;
  googleVerified: boolean;
  appPasswordVerified: boolean;
}): OwnerLockState {
  if (input.measured !== true) return 'UNMEASURED';
  return input.googleVerified && input.appPasswordVerified
    ? 'UNLOCKED' : 'LOCKED';
}

/* ---------- 8. Key hygiene: names only ---------- */

export const KEY_HYGIENE_POLICY = {
  namesOnly: true,
  valuesInChatOrCode: false,
  /** KEY STORED is not connected; each step is separate. */
  ladder: [
    'KEY_STORED', 'BACKEND_CONFIGURED', 'CONNECTION_TESTED',
    'PROVIDER_AVAILABLE', 'STAR_ROUTING_AUTHORIZED',
  ],
} as const;

const KEY_NAME_PATTERN = /^[A-Z][A-Z0-9_]{2,63}$/;

/**
 * Validate a names-only key reference. Accepts an env-style NAME
 * (e.g. MTI6_EXAMPLE_API_KEY) plus its ladder state; refuses
 * anything value-shaped and any record carrying a value field.
 */
export function validateKeyReference(input: unknown):
  | { accepted: true; name: string; state: string }
  | { accepted: false; reason: 'VALUE_REFUSED' | 'BAD_NAME' | 'BAD_STATE' } {
  if (!input || typeof input !== 'object') {
    return { accepted: false, reason: 'BAD_NAME' };
  }
  const r = input as Record<string, unknown>;
  if ('value' in r || 'keyValue' in r || 'secret' in r || 'token' in r) {
    return { accepted: false, reason: 'VALUE_REFUSED' };
  }
  if (!isNonEmptyString(r.name) || !KEY_NAME_PATTERN.test(r.name)) {
    return { accepted: false, reason: 'BAD_NAME' };
  }
  if (!isNonEmptyString(r.state)
    || !(KEY_HYGIENE_POLICY.ladder as readonly string[]).includes(r.state)) {
    return { accepted: false, reason: 'BAD_STATE' };
  }
  return { accepted: true, name: r.name, state: r.state };
}

/* ---------- 9. Reserved gates ---------- */

/**
 * Gates an alert can surface but never open. Each needs the
 * owner's explicit, specific yes; a blanket approval, an alert
 * acknowledgement, or silence never suffices.
 */
export const SECURITY_GATES = [
  { id: 'main-production', label: 'Main branch / production', requiresExplicitOwnerYes: true },
  { id: 'pr-1', label: 'PR #1 (stays on HOLD, never merged by an alert)', requiresExplicitOwnerYes: true },
  { id: 'money', label: 'Money / financial execution (EXECUTE stays disabled)', requiresExplicitOwnerYes: true },
  { id: 'secrets', label: 'Secrets / credentials / keys', requiresExplicitOwnerYes: true },
  { id: 'destructive', label: 'Destructive operations', requiresExplicitOwnerYes: true },
] as const;

export const GATE_POLICY = {
  blanketApprovalSuffices: false,
  acknowledgementSuffices: false,
  silenceIsApproval: false,
} as const;

/* ---------- 10. Self-validator ---------- */

export function securityAlertsProblems(): string[] {
  const p: string[] = [];
  if (SECURITY_ALERT_LEVELS.length !== 5) p.push('levels != 5');
  const expected: [AlertLevel, string, string][] = [
    ['information', '#00B7FF', 'blue'], ['success', '#32D74B', 'green'],
    ['caution', '#FFB340', 'amber'], ['high', '#FF7A1A', 'orange'],
    /* Critical colour derives from immersive-command, not re-typed. */
    ['critical', ALERT_LEVELS[4].color, 'red'],
  ];
  expected.forEach(([level, color, colorName], i) => {
    const s = SECURITY_ALERT_LEVELS[i];
    if (!s || s.level !== level || s.color !== color
      || s.colorName !== colorName || s.priority !== i + 1) {
      p.push(`level ${level} misaligned with immersive-command`);
    }
    if (!s?.visibleEquivalent.label || !s?.visibleEquivalent.icon
      || !s?.visibleEquivalent.bannerPrefix) {
      p.push(`level ${level} missing visible equivalent`);
    }
  });
  const reds = SECURITY_ALERT_LEVELS.filter((s) => s.color === ALERT_LEVELS[4].color);
  if (reds.length !== 1 || reds[0].level !== 'critical'
    || !reds[0].redOnlyWhenActive) p.push('red must be critical-active only');
  const quiet = SECURITY_ALERT_LEVELS.filter((s) => s.quietModeInterrupts)
    .map((s) => s.level).join(',');
  if (quiet !== 'high,critical') p.push('quiet mode must interrupt high/critical only');
  if (UNCONFIRMED_ACTIVITY_POLICY.assumedOwner !== false
    || UNCONFIRMED_ACTIVITY_POLICY.status !== 'UNCONFIRMED') {
    p.push('unconfirmed activity must never be assumed owner');
  }
  if (SECURITY_GATES.length !== 5
    || SECURITY_GATES.some((g) => !g.requiresExplicitOwnerYes)) {
    p.push('gates must all require explicit owner yes');
  }
  if (OWNER_LOCK_POLICY.bothFactorsRequired !== true
    || OWNER_LOCK_POLICY.singleFactorUnlocks !== false) {
    p.push('owner lock must require Google + app password');
  }
  return p;
}
