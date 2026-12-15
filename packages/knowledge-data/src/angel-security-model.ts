/**
 * Angel Security Model (Lane W2-6, Dec 14, 2026) — the shared,
 * pure model behind Angel alert work, single-homed here so web
 * and mobile/tablet read the SAME domains, lifecycle, evidence
 * gate, visibility rule, and safe-remediation catalog. The web
 * store (src/angel-security.ts) owns persistence; this module
 * owns meaning. It imports nothing and reads no store.
 *
 * Doctrine (owner laws):
 * - Angels are a SEPARATE registry, never Tribe members; all
 *   seven are approved (owner ruling Dec 14, 2026; see
 *   angel-registry.ts).
 * - There are NO detectors behind this surface. An alert exists
 *   only because the owner recorded it. Nothing here scans,
 *   monitors, or claims a live security feed; with no recorded
 *   alerts the honest state is QUIET / NOT_CONNECTED, never a
 *   fabricated "all clear" measurement.
 * - Evidence gates visibility: an alert with no recorded
 *   evidence is a RECORD ONLY — it cannot be CONFIRMED, cannot
 *   become ACTIVE, and never paints the Globe red. Globe red is
 *   only a verified active alert: state ACTIVE, a CONFIRMED step
 *   in recorded history, AND recorded evidence.
 * - Remediations are SAFE and prepare-only: reversible, owner-
 *   approved steps the platform prepares and records. Nothing
 *   here executes, signs, spends, or touches a credential.
 * - UNKNOWN is never zero; there are no scores.
 */

export const SECURITY_DOMAINS = [
  {
    id: 'CYBER_IDENTITY',
    label: 'Cyber Identity',
    scope: 'Accounts, sign-ins, sessions, app access grants, and identity providers.',
  },
  {
    id: 'BLOCKCHAIN_CONTRACT',
    label: 'Blockchain Contract',
    scope: 'Contracts, allowances, oracle and protocol behaviour on recorded networks.',
  },
  {
    id: 'FINANCIAL_WALLET',
    label: 'Financial Wallet',
    scope: 'Wallet addresses, balances, and transaction records — watch-only, never signing.',
  },
  {
    id: 'SYSTEM_PROVIDER_INFRASTRUCTURE',
    label: 'System & Provider Infrastructure',
    scope: 'Providers, APIs, hosting, and platform infrastructure the cockpit depends on.',
  },
] as const;
export type SecurityDomainId = (typeof SECURITY_DOMAINS)[number]['id'];

export const ALERT_SEVERITIES = ['INFORMATIONAL', 'CAUTION', 'HIGH', 'CRITICAL', 'UNKNOWN'] as const;

export const ALERT_STATES = [
  'DETECTED',
  'VERIFYING',
  'CONFIRMED',
  'ACTIVE',
  'MITIGATING',
  'RESOLVED',
  'POST_INCIDENT_REVIEW',
] as const;
export type AlertState = (typeof ALERT_STATES)[number];

/** What each lifecycle state MEANS — shown verbatim on web and
 *  mobile so the vocabulary never drifts between surfaces. */
export const ALERT_STATE_MEANINGS: Record<AlertState, string> = {
  DETECTED: 'Recorded with provenance. Not yet checked against evidence; record only, never an alarm.',
  VERIFYING: 'Evidence is being gathered and checked (MICHAEL). May return to DETECTED if more evidence is needed — never a dismissal; there is no dismissed state.',
  CONFIRMED: 'Recorded evidence supports the alert. Amber on the Globe — confirmed, not yet active.',
  ACTIVE: 'Confirmed and happening now. The only state that may paint the Globe red, and only with evidence recorded.',
  MITIGATING: 'Safe remediation is under way (GABRIEL), owner-approved step by step.',
  RESOLVED: 'The alert is closed with its history intact.',
  POST_INCIDENT_REVIEW: 'Reviewed after resolution (URIEL); what was learned is recorded. Terminal.',
};

export const ALERT_TRANSITIONS: Record<AlertState, AlertState[]> = {
  DETECTED: ['VERIFYING'],
  VERIFYING: ['CONFIRMED', 'DETECTED'],
  CONFIRMED: ['ACTIVE'],
  ACTIVE: ['MITIGATING'],
  MITIGATING: ['RESOLVED'],
  RESOLVED: ['POST_INCIDENT_REVIEW'],
  POST_INCIDENT_REVIEW: [],
};

/* ---- Evidence ----------------------------------------------------
 * Evidence is an owner-recorded artifact reference: what was
 * observed, where it came from, and when. It never carries a
 * secret — secret-shaped summaries/sources are refused before
 * anything is stored. */

export const EVIDENCE_KINDS = [
  'OWNER_OBSERVATION',
  'PROVIDER_NOTICE',
  'ACCOUNT_ACTIVITY',
  'ONCHAIN_RECORD',
  'LOG_EXCERPT',
  'SCREENSHOT_REFERENCE',
  'OTHER_RECORDED',
] as const;
export type EvidenceKind = (typeof EVIDENCE_KINDS)[number];

export interface AlertEvidence {
  id: string;
  kind: EvidenceKind;
  /** What the evidence shows, in words. Never a secret value. */
  summary: string;
  /** Where it came from (provider, account page, chain explorer…). */
  source: string;
  recordedAt: string;
  recordedBy: string;
}

/** Minimal alert shape the model reasons over. The web store's
 *  SecurityAlert satisfies it; mobile passes recorded shapes. */
export interface AlertModelLike {
  id: string;
  domain: string;
  state: string;
  severity?: string;
  evidence?: unknown[] | null;
  history?: { to: string }[] | null;
  assignedAngelId?: string | null;
}

const SECRET_SHAPED =
  /(seed phrase|mnemonic|private key|secret key|api[_-]?key\s*[:=]|password\s*[:=]|bearer\s+[A-Za-z0-9._-]{12,}|0x[0-9a-fA-F]{64}\b)/i;

/** True when text looks like it carries a secret value. Evidence
 *  records references and observations, never credentials. */
export function isSecretShapedText(text: string): boolean {
  return SECRET_SHAPED.test(text ?? '');
}

export function validateEvidenceInput(input: {
  kind: string;
  summary: string;
  source: string;
}): string | null {
  if (!(EVIDENCE_KINDS as readonly string[]).includes(input.kind))
    return 'Evidence kind must be one of the recorded evidence kinds.';
  if (!input.summary.trim()) return 'Evidence summary is required — what does it show?';
  if (!input.source.trim()) return 'Evidence source is required (provenance).';
  if (isSecretShapedText(input.summary) || isSecretShapedText(input.source))
    return 'Evidence refused: it looks secret-shaped. Record a reference or observation, never a credential value.';
  return null;
}

/** Well-formed evidence records on an alert. Legacy/unknown
 *  entries do not count — evidence must be typed and sourced. */
export function recordedEvidence(alert: AlertModelLike): AlertEvidence[] {
  return normalizeEvidenceList(alert.evidence).records;
}

/* ---- Evidence/hold shape normalizer (Lane 14b, Dec 15, 2026) ----
 * Legacy JS store shapes (js/angel-security-*.js) recorded
 * evidence as {kind: 'STAR_ACTION'|'SECURITY_HOLD', reference,
 * recordedAt} and holds as {holdId, state, enteredAt,
 * authorizedBy, alertId, resolvedAt}. The normalizer maps those
 * recorded shapes into the canonical TS shapes WITHOUT inventing
 * provenance: reference becomes the summary, the source is named
 * as the legacy recorded reference, unknown kinds become
 * OTHER_RECORDED, and secret-shaped or reference-less entries are
 * dropped (counted, never silently kept). */

export interface NormalizedList<T> { records: T[]; dropped: number }

const LEGACY_EVIDENCE_KINDS: Record<string, EvidenceKind> = {
  STAR_ACTION: 'OTHER_RECORDED',
  SECURITY_HOLD: 'OTHER_RECORDED',
};

export function normalizeEvidenceRecord(raw: unknown, index = 0): AlertEvidence | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const summary = typeof r.summary === 'string' && r.summary.trim()
    ? r.summary.trim()
    : typeof r.reference === 'string' && r.reference.trim() ? r.reference.trim() : '';
  if (!summary) return null;
  const source = typeof r.source === 'string' && r.source.trim()
    ? r.source.trim() : 'legacy recorded reference (js store)';
  if (isSecretShapedText(summary) || isSecretShapedText(source)) return null;
  const rawKind = typeof r.kind === 'string' ? r.kind : '';
  const kind: EvidenceKind = (EVIDENCE_KINDS as readonly string[]).includes(rawKind)
    ? (rawKind as EvidenceKind)
    : (LEGACY_EVIDENCE_KINDS[rawKind] ?? 'OTHER_RECORDED');
  return {
    id: typeof r.id === 'string' && r.id ? r.id : `evidence-legacy-${index + 1}`,
    kind,
    summary,
    source,
    recordedAt: typeof r.recordedAt === 'string' && r.recordedAt ? r.recordedAt : 'UNKNOWN',
    recordedBy: typeof r.recordedBy === 'string' && r.recordedBy ? r.recordedBy : 'UNKNOWN',
  };
}

export function normalizeEvidenceList(raw: unknown): NormalizedList<AlertEvidence> {
  if (!Array.isArray(raw)) return { records: [], dropped: 0 };
  const records: AlertEvidence[] = [];
  let dropped = 0;
  raw.forEach((e, i) => {
    const n = normalizeEvidenceRecord(e, i);
    if (n) records.push(n); else dropped += 1;
  });
  return { records, dropped };
}

export interface NormalizedAlertHold {
  alertId: string;
  placedAt: string;
  placedBy: string;
  reason: string;
  releasedAt: string | null;
}

export function normalizeHoldRecord(raw: unknown): NormalizedAlertHold | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.alertId !== 'string' || !r.alertId) return null;
  const placedAt = typeof r.placedAt === 'string' && r.placedAt ? r.placedAt
    : typeof r.enteredAt === 'string' && r.enteredAt ? r.enteredAt : 'UNKNOWN';
  const placedBy = typeof r.placedBy === 'string' && r.placedBy ? r.placedBy
    : typeof r.authorizedBy === 'string' && r.authorizedBy ? r.authorizedBy : 'UNKNOWN';
  const releasedAt = typeof r.releasedAt === 'string' && r.releasedAt ? r.releasedAt
    : typeof r.resolvedAt === 'string' && r.resolvedAt ? r.resolvedAt : null;
  // Legacy state RESOLVED with no timestamp still reads released —
  // never keep a resolved hold freezing an alert.
  const legacyResolved = r.state === 'RESOLVED';
  return {
    alertId: r.alertId,
    placedAt,
    placedBy,
    reason: typeof r.reason === 'string' ? r.reason : '',
    releasedAt: releasedAt ?? (legacyResolved ? 'UNKNOWN' : null),
  };
}

export function normalizeHoldList(raw: unknown): NormalizedList<NormalizedAlertHold> {
  if (!Array.isArray(raw)) return { records: [], dropped: 0 };
  const records: NormalizedAlertHold[] = [];
  let dropped = 0;
  for (const h of raw) {
    const n = normalizeHoldRecord(h);
    if (n) records.push(n); else dropped += 1;
  }
  return { records, dropped };
}

export type EvidenceState = 'NONE_RECORDED' | 'RECORDED';

export function evidenceState(alert: AlertModelLike): { state: EvidenceState; count: number } {
  const count = recordedEvidence(alert).length;
  return { state: count > 0 ? 'RECORDED' : 'NONE_RECORDED', count };
}

export function historyHasConfirmed(alert: AlertModelLike): boolean {
  return Array.isArray(alert.history) && alert.history.some((h) => h && h.to === 'CONFIRMED');
}

/* ---- Transition gate ---------------------------------------------
 * The allowlist says which moves exist; the gate says whether
 * THIS alert may make the move. CONFIRMED and ACTIVE require
 * recorded evidence — no evidence, no confirmation, no alarm. */

export function transitionGate(
  alert: AlertModelLike,
  to: AlertState,
): { allowed: boolean; error: string | null } {
  const from = alert.state as AlertState;
  if (!(ALERT_STATES as readonly string[]).includes(from))
    return { allowed: false, error: `Alert state ${alert.state} is not a recorded lifecycle state.` };
  if (!ALERT_TRANSITIONS[from].includes(to))
    return { allowed: false, error: `${from} → ${to} is not an allowed transition.` };
  if ((to === 'CONFIRMED' || to === 'ACTIVE') && evidenceState(alert).count === 0)
    return {
      allowed: false,
      error: `${from} → ${to} is evidence-gated: record evidence on this alert first. An alert without evidence stays a record, never an alarm.`,
    };
  if (to === 'ACTIVE' && !historyHasConfirmed(alert))
    return {
      allowed: false,
      error: 'ACTIVE requires a CONFIRMED step in the recorded history first.',
    };
  return { allowed: true, error: null };
}

/* ---- Visibility ----------------------------------------------------
 * RECORD_ONLY: recorded, not alarm-visible (no evidence, or not
 * yet confirmed). ALARM_VISIBLE: confirmed with evidence.
 * INCONSISTENT: claims CONFIRMED/ACTIVE without the evidence or
 * history to support it — flagged, never painted as an alarm. */

export type AlertVisibility = 'RECORD_ONLY' | 'ALARM_VISIBLE' | 'INCONSISTENT';

export function alertVisibility(alert: AlertModelLike): {
  visibility: AlertVisibility;
  reason: string;
} {
  const hasEvidence = evidenceState(alert).count > 0;
  const confirmedStep = historyHasConfirmed(alert) || alert.state === 'CONFIRMED';
  if (alert.state === 'ACTIVE') {
    if (!confirmedStep)
      return {
        visibility: 'INCONSISTENT',
        reason: 'ACTIVE claimed with no CONFIRMED step recorded — inconsistent record, never red.',
      };
    if (!hasEvidence)
      return {
        visibility: 'INCONSISTENT',
        reason: 'ACTIVE claimed with no evidence recorded — inconsistent record, never red.',
      };
    return { visibility: 'ALARM_VISIBLE', reason: 'Confirmed, active, evidence recorded.' };
  }
  if (alert.state === 'CONFIRMED' || alert.state === 'MITIGATING') {
    if (!hasEvidence)
      return {
        visibility: 'INCONSISTENT',
        reason: `${alert.state} claimed with no evidence recorded — inconsistent record.`,
      };
    return { visibility: 'ALARM_VISIBLE', reason: 'Confirmed with evidence recorded.' };
  }
  return {
    visibility: 'RECORD_ONLY',
    reason: hasEvidence
      ? 'Recorded with evidence; not confirmed — not an alarm.'
      : 'Recorded without evidence; record only, never an alarm.',
  };
}

/** The canonical Globe-red rule: red ONLY for a verified active
 *  alert — state ACTIVE, CONFIRMED in recorded history, and
 *  evidence recorded. Everything else is amber or neutral. */
export function isVerifiedActiveAlert(alert: AlertModelLike): boolean {
  return (
    alert.state === 'ACTIVE' &&
    historyHasConfirmed(alert) &&
    evidenceState(alert).count > 0
  );
}

/* ---- Domain + lifecycle summaries -------------------------------- */

export interface DomainSummary {
  id: string;
  label: string;
  scope: string;
  total: number;
  open: number;
  alarmVisible: number;
  verifiedActive: number;
  withoutEvidence: number;
  /** QUIET means no alerts recorded in this domain — a recorded
   *  absence, not a measured all-clear. */
  posture: 'QUIET_NO_ALERTS_RECORDED' | 'RECORDED_ALERTS_PRESENT';
}

const OPEN_STATES = ['DETECTED', 'VERIFYING', 'CONFIRMED', 'ACTIVE', 'MITIGATING'];

export function domainSummary(alerts: readonly AlertModelLike[]): DomainSummary[] {
  return SECURITY_DOMAINS.map((d) => {
    const inDomain = alerts.filter((a) => a.domain === d.id);
    return {
      id: d.id,
      label: d.label,
      scope: d.scope,
      total: inDomain.length,
      open: inDomain.filter((a) => OPEN_STATES.includes(a.state)).length,
      alarmVisible: inDomain.filter((a) => alertVisibility(a).visibility === 'ALARM_VISIBLE').length,
      verifiedActive: inDomain.filter(isVerifiedActiveAlert).length,
      withoutEvidence: inDomain.filter((a) => evidenceState(a).count === 0).length,
      posture: inDomain.length === 0 ? 'QUIET_NO_ALERTS_RECORDED' : 'RECORDED_ALERTS_PRESENT',
    };
  });
}

export function lifecycleSummary(alerts: readonly AlertModelLike[]): {
  total: number;
  open: number;
  byState: Record<string, number>;
  recordOnly: number;
  alarmVisible: number;
  inconsistent: number;
  verifiedActive: number;
  withoutEvidence: number;
} {
  const byState: Record<string, number> = {};
  for (const s of ALERT_STATES) byState[s] = 0;
  for (const a of alerts) if (a.state in byState) byState[a.state] += 1;
  return {
    total: alerts.length,
    open: alerts.filter((a) => OPEN_STATES.includes(a.state)).length,
    byState,
    recordOnly: alerts.filter((a) => alertVisibility(a).visibility === 'RECORD_ONLY').length,
    alarmVisible: alerts.filter((a) => alertVisibility(a).visibility === 'ALARM_VISIBLE').length,
    inconsistent: alerts.filter((a) => alertVisibility(a).visibility === 'INCONSISTENT').length,
    verifiedActive: alerts.filter(isVerifiedActiveAlert).length,
    withoutEvidence: alerts.filter((a) => evidenceState(a).count === 0).length,
  };
}

/* ---- Safe remediations -------------------------------------------
 * Prepare-only catalog: every entry is reversible, owner-
 * approved, and executes NOTHING from the platform. The owner
 * performs credential/account steps directly with the provider;
 * the platform prepares the checklist and records the outcome. */

export interface SafeRemediation {
  id: string;
  label: string;
  domains: string[];
  reversible: true;
  requiresOwner: true;
  executes: false;
  note: string;
}

export const SAFE_REMEDIATIONS: SafeRemediation[] = [
  {
    id: 'record-hold',
    label: 'Place a recorded hold (RAPHAEL)',
    domains: ['CYBER_IDENTITY', 'BLOCKCHAIN_CONTRACT', 'FINANCIAL_WALLET', 'SYSTEM_PROVIDER_INFRASTRUCTURE'],
    reversible: true,
    requiresOwner: true,
    executes: false,
    note: 'Freezes alert movement in the register while evidence is gathered. Record-only; touches nothing outside the cockpit.',
  },
  {
    id: 'gather-evidence',
    label: 'Gather and record evidence (MICHAEL)',
    domains: ['CYBER_IDENTITY', 'BLOCKCHAIN_CONTRACT', 'FINANCIAL_WALLET', 'SYSTEM_PROVIDER_INFRASTRUCTURE'],
    reversible: true,
    requiresOwner: true,
    executes: false,
    note: 'Attach sourced evidence records before any confirmation. No evidence, no alarm.',
  },
  {
    id: 'review-account-activity',
    label: 'Owner reviews account activity at the provider',
    domains: ['CYBER_IDENTITY', 'SYSTEM_PROVIDER_INFRASTRUCTURE'],
    reversible: true,
    requiresOwner: true,
    executes: false,
    note: 'Owner checks recent security activity directly in the official app/site — never through an emailed link.',
  },
  {
    id: 'revoke-app-access',
    label: 'Owner revokes unrecognized app access',
    domains: ['CYBER_IDENTITY', 'SYSTEM_PROVIDER_INFRASTRUCTURE'],
    reversible: true,
    requiresOwner: true,
    executes: false,
    note: 'Owner revokes grants they do not recognize, directly with the provider. The platform only records that it was done.',
  },
  {
    id: 'rotate-credential',
    label: 'Owner rotates the affected credential',
    domains: ['CYBER_IDENTITY', 'SYSTEM_PROVIDER_INFRASTRUCTURE', 'FINANCIAL_WALLET'],
    reversible: true,
    requiresOwner: true,
    executes: false,
    note: 'Owner changes password / reissues key directly with the provider and re-enables 2-Step Verification. Values never enter the cockpit.',
  },
  {
    id: 'watch-address',
    label: 'Watch-only address monitoring',
    domains: ['BLOCKCHAIN_CONTRACT', 'FINANCIAL_WALLET'],
    reversible: true,
    requiresOwner: true,
    executes: false,
    note: 'Read-only observation of public addresses. No signing, no allowance changes, no movement of funds.',
  },
  {
    id: 'escalate-owner',
    label: 'Escalate to owner decision',
    domains: ['CYBER_IDENTITY', 'BLOCKCHAIN_CONTRACT', 'FINANCIAL_WALLET', 'SYSTEM_PROVIDER_INFRASTRUCTURE'],
    reversible: true,
    requiresOwner: true,
    executes: false,
    note: 'Anything beyond safe preparation stops here. The owner rules; bots prepare, the owner signs.',
  },
];

/** Prepared remediation checklist for one alert, by domain and
 *  state. Suggestions only — nothing executes. */
export function remediationPlan(alert: AlertModelLike): SafeRemediation[] {
  const plan = SAFE_REMEDIATIONS.filter((r) => r.domains.includes(alert.domain));
  if (evidenceState(alert).count === 0)
    return plan.filter((r) => ['gather-evidence', 'record-hold', 'escalate-owner'].includes(r.id));
  if (alert.state === 'RESOLVED' || alert.state === 'POST_INCIDENT_REVIEW')
    return plan.filter((r) => r.id === 'escalate-owner');
  return plan;
}

/* ---- STAR security summary seam -----------------------------------
 * One honest line STAR can speak: quiet when nothing is
 * recorded (NOT_CONNECTED detectors named, never an all-clear
 * claim), counts when alerts exist, red named only for verified
 * active alerts. */

export function starSecuritySummary(alerts: readonly AlertModelLike[]): {
  posture: 'QUIET_NOT_CONNECTED' | 'RECORDED_ALERTS' | 'VERIFIED_ACTIVE_ALERT';
  line: string;
  verifiedActive: number;
  open: number;
  withoutEvidence: number;
} {
  const s = lifecycleSummary(alerts);
  if (s.total === 0)
    return {
      posture: 'QUIET_NOT_CONNECTED',
      line: 'Angel Security register is empty and no detector is connected — quiet because nothing is recorded, not a measured all-clear.',
      verifiedActive: 0,
      open: 0,
      withoutEvidence: 0,
    };
  if (s.verifiedActive > 0)
    return {
      posture: 'VERIFIED_ACTIVE_ALERT',
      line: `${s.verifiedActive} verified active alert(s) — confirmed, active, evidence recorded (Globe red). ${s.open} open of ${s.total} recorded; ${s.withoutEvidence} without evidence stay record-only.`,
      verifiedActive: s.verifiedActive,
      open: s.open,
      withoutEvidence: s.withoutEvidence,
    };
  return {
    posture: 'RECORDED_ALERTS',
    line: `${s.total} recorded alert(s), ${s.open} open, none verified-active — no Globe red. ${s.alarmVisible} alarm-visible (confirmed with evidence), ${s.recordOnly} record-only, ${s.inconsistent} inconsistent.`,
    verifiedActive: 0,
    open: s.open,
    withoutEvidence: s.withoutEvidence,
  };
}
