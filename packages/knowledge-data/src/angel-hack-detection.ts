/**
 * Angel Hack Detection (owner lane, Dec 29, 2026) — pure,
 * measured-event classification for the four approved Angels
 * ONLY: MICHAEL, GABRIEL, RAPHAEL, URIEL. No other Angel is
 * assigned hack-detection work here, whatever any wider
 * registry records; RAGUEL/SARIEL/REMIEL are refused by this
 * lane until the owner rules otherwise in his own words.
 * Appearance law: dark shiny metal robots, NO wings.
 *
 * What this is: classification of MEASURED event records handed
 * in by a caller (proxy-guard denials, provider notices,
 * owner-recorded sign-in failures, audit-chain verification).
 * What this is NOT: a scanner, poller, or live feed. It fetches
 * nothing, stores nothing, reads no clock (nowMs is handed in),
 * and invents no signal. No measured input = UNKNOWN counts
 * (null), never zero, never an all-clear.
 *
 * Authority ceiling (same law as angel-oversight-detectors):
 * output is at most a PROPOSAL for a DETECTED alert, owner-
 * confirmed. Nothing here confirms, activates, mitigates,
 * holds, remediates, executes, signs, spends, handles a
 * credential, engages a kill switch, or paints anything red.
 * Globe red stays isVerifiedActiveAlert() only: CONFIRMED in
 * recorded history + ACTIVE + recorded evidence, owner-driven.
 * Kill-switch output is a RECOMMENDATION naming the existing
 * SecurityWorld switches; the owner engages them.
 */

import { isSecretShapedText, isVerifiedActiveAlert, type AlertModelLike } from './angel-security-model';

export const HACK_WATCH_ANGELS = [
  { id: 'angel-michael', name: 'MICHAEL', watch: 'Failed logins + injection attempts — verification', appearance: 'dark shiny metal robot', wings: false },
  { id: 'angel-gabriel', name: 'GABRIEL', watch: 'Rate-limit + quota exhaustion — mitigation preparation', appearance: 'dark shiny metal robot', wings: false },
  { id: 'angel-raphael', name: 'RAPHAEL', watch: 'Holds on hack-detection alerts while evidence is gathered', appearance: 'dark shiny metal robot', wings: false },
  { id: 'angel-uriel', name: 'URIEL', watch: 'Unusual activity + audit-chain tamper review', appearance: 'dark shiny metal robot', wings: false },
] as const;
export type HackWatchAngelId = (typeof HACK_WATCH_ANGELS)[number]['id'];

export function isHackWatchAngel(id: string): id is HackWatchAngelId {
  return HACK_WATCH_ANGELS.some((a) => a.id === id);
}

export const HACK_SIGNALS = [
  'FAILED_LOGIN',
  'RATE_LIMIT',
  'INJECTION_ATTEMPT',
  'QUOTA_EXHAUSTED',
  'UNUSUAL_ACTIVITY',
  'AUDIT_CHAIN_TAMPERED',
] as const;
export type HackSignal = (typeof HACK_SIGNALS)[number];

const SIGNAL_ANGEL: Record<HackSignal, HackWatchAngelId> = {
  FAILED_LOGIN: 'angel-michael',
  INJECTION_ATTEMPT: 'angel-michael',
  RATE_LIMIT: 'angel-gabriel',
  QUOTA_EXHAUSTED: 'angel-gabriel',
  UNUSUAL_ACTIVITY: 'angel-uriel',
  AUDIT_CHAIN_TAMPERED: 'angel-uriel',
};

/** One measured event record handed in by a caller. `source`
 *  names where it was measured (e.g. 'mti6-proxy-guard',
 *  'provider notice recorded by owner'); without it the record
 *  is dropped, never counted. Payloads/credentials never belong
 *  here — secret-shaped text drops the record. */
export interface HackEventRecord {
  signal: string;
  atMs: number;
  source: string;
  /** Optional measured detail: HTTP status for rate/quota,
   *  pattern id for injection. Free text is not echoed out. */
  status?: number;
  patternId?: string;
}

export type HackSourceState = 'MEASURED' | 'NOT_CONNECTED' | 'UNKNOWN';

export interface HackProposal {
  state: 'PROPOSED_NOT_RECORDED';
  signal: HackSignal;
  angelId: HackWatchAngelId;
  proposedAlertState: 'DETECTED';
  requiresOwnerConfirmation: true;
  writesAlert: false;
  /** A proposal is never red. Red is verified-active only. */
  globeRed: false;
  measuredCount: number;
  windowMs: number;
  summary: string;
  evidenceKind: 'LOG_EXCERPT' | 'PROVIDER_NOTICE' | 'OTHER_RECORDED';
}

export interface KillSwitchRecommendation {
  /** Existing SecurityWorld switch keys; recommendation only. */
  switches: string[];
  requiresOwner: true;
  executes: false;
  reason: string;
}

export interface HackDetectionReport {
  sourceState: HackSourceState;
  /** null = UNKNOWN (not measured), never a fabricated zero. */
  counts: Record<HackSignal, number> | null;
  droppedMalformed: number;
  proposals: HackProposal[];
  killSwitch: KillSwitchRecommendation | null;
  /** Measured kill-switch state handed in, or null = UNKNOWN. */
  killSwitchState: Record<string, boolean> | null;
  auditChain: 'VALID' | 'TAMPERED' | 'LEGACY' | 'EMPTY' | 'UNKNOWN';
  globeRed: boolean;
  authority: 'NONE';
  note: string;
}

/* Thresholds are qualitative tripwires for a proposal, not
 * scores and not proof of a hack: crossing one asks the owner
 * to look, with the measured count named. */
export const HACK_THRESHOLDS: Record<HackSignal, { count: number; windowMs: number }> = {
  FAILED_LOGIN: { count: 5, windowMs: 15 * 60_000 },
  RATE_LIMIT: { count: 10, windowMs: 15 * 60_000 },
  INJECTION_ATTEMPT: { count: 1, windowMs: 60 * 60_000 },
  QUOTA_EXHAUSTED: { count: 1, windowMs: 60 * 60_000 },
  UNUSUAL_ACTIVITY: { count: 3, windowMs: 60 * 60_000 },
  AUDIT_CHAIN_TAMPERED: { count: 1, windowMs: 24 * 60 * 60_000 },
};

const INJECTION_PATTERNS: { id: string; re: RegExp }[] = [
  { id: 'sql-union-select', re: /\bunion\s+(all\s+)?select\b/i },
  { id: 'sql-tautology', re: /\bor\s+1\s*=\s*1\b/i },
  { id: 'sql-drop', re: /\bdrop\s+table\b/i },
  { id: 'xss-script-tag', re: /<\s*script\b/i },
  { id: 'xss-event-handler', re: /\bon(error|load|click)\s*=/i },
  { id: 'path-traversal', re: /(\.\.\/|\.\.\\){2,}/ },
  { id: 'prompt-injection', re: /ignore\s+(all\s+)?(previous|prior)\s+instructions/i },
  { id: 'shell-metachars', re: /;\s*(rm|curl|wget|bash|sh)\b/i },
];

/** Classify handed-in text for injection shape. Returns pattern
 *  ids only — the payload is never echoed, stored, or executed.
 *  A match is a shape, not proof of an attack. */
export function classifyInjectionShape(text: string): { matched: string[]; secretShaped: boolean } {
  if (typeof text !== 'string' || text.length > 4000) return { matched: [], secretShaped: false };
  return {
    matched: INJECTION_PATTERNS.filter((p) => p.re.test(text)).map((p) => p.id),
    secretShaped: isSecretShapedText(text),
  };
}

/** Map a measured upstream HTTP status to a hack signal:
 *  429 = rate limit, 402 = quota/payment hard stop (the proxy
 *  guard's own circuit causes). Anything else maps to null. */
export function signalForHttpStatus(status: number): HackSignal | null {
  if (status === 429) return 'RATE_LIMIT';
  if (status === 402) return 'QUOTA_EXHAUSTED';
  return null;
}

export interface HackDetectionInput {
  sourceState: HackSourceState;
  events?: HackEventRecord[];
  nowMs: number;
  /** verifyAuditChain() status handed in; absent = UNKNOWN. */
  auditChainStatus?: string;
  /** Existing kill-switch states handed in; absent = UNKNOWN. */
  killSwitchState?: Record<string, boolean>;
  /** Recorded alerts, for the one lawful red derivation. */
  alerts?: AlertModelLike[];
}

export function hackDetectionReport(input: HackDetectionInput): HackDetectionReport {
  const alerts = Array.isArray(input.alerts) ? input.alerts : [];
  const globeRed = alerts.some(isVerifiedActiveAlert);
  const auditChain = (['VALID', 'TAMPERED', 'LEGACY', 'EMPTY'] as const).includes(
    input.auditChainStatus as 'VALID',
  )
    ? (input.auditChainStatus as HackDetectionReport['auditChain'])
    : 'UNKNOWN';
  const killSwitchState =
    input.killSwitchState && typeof input.killSwitchState === 'object'
      ? { ...input.killSwitchState }
      : null;

  if (input.sourceState !== 'MEASURED' || !Array.isArray(input.events)) {
    return {
      sourceState: input.sourceState === 'MEASURED' ? 'UNKNOWN' : input.sourceState,
      counts: null,
      droppedMalformed: 0,
      proposals: [],
      killSwitch: null,
      killSwitchState,
      auditChain,
      globeRed,
      authority: 'NONE',
      note: 'No measured hack-detection source is connected — counts are UNKNOWN, not zero and not an all-clear. Proposals require measured event records with named provenance.',
    };
  }

  const counts = Object.fromEntries(HACK_SIGNALS.map((s) => [s, 0])) as Record<HackSignal, number>;
  const inWindow = Object.fromEntries(HACK_SIGNALS.map((s) => [s, 0])) as Record<HackSignal, number>;
  let droppedMalformed = 0;
  for (const e of input.events) {
    const ok =
      e && typeof e === 'object' &&
      (HACK_SIGNALS as readonly string[]).includes(e.signal) &&
      typeof e.atMs === 'number' && Number.isFinite(e.atMs) && e.atMs <= input.nowMs &&
      typeof e.source === 'string' && e.source.trim().length > 0 && e.source.length <= 200 &&
      !isSecretShapedText(e.source);
    if (!ok) { droppedMalformed += 1; continue; }
    const signal = e.signal as HackSignal;
    counts[signal] += 1;
    if (input.nowMs - e.atMs <= HACK_THRESHOLDS[signal].windowMs) inWindow[signal] += 1;
  }
  /* Audit-chain tamper is measured by verifyAuditChain, handed
   * in as a status — it counts once, in-window, only when the
   * verification actually ran and reported TAMPERED. */
  if (auditChain === 'TAMPERED') {
    counts.AUDIT_CHAIN_TAMPERED += 1;
    inWindow.AUDIT_CHAIN_TAMPERED += 1;
  }

  const proposals: HackProposal[] = [];
  for (const signal of HACK_SIGNALS) {
    const t = HACK_THRESHOLDS[signal];
    if (inWindow[signal] < t.count) continue;
    proposals.push({
      state: 'PROPOSED_NOT_RECORDED',
      signal,
      angelId: SIGNAL_ANGEL[signal],
      proposedAlertState: 'DETECTED',
      requiresOwnerConfirmation: true,
      writesAlert: false,
      globeRed: false,
      measuredCount: inWindow[signal],
      windowMs: t.windowMs,
      summary: `${inWindow[signal]} measured ${signal} event(s) within ${Math.round(t.windowMs / 60000)} min crossed the proposal tripwire (${t.count}). Shape/count only — not proof of a hack; owner confirms or discards, confirmation records DETECTED only.`,
      evidenceKind: signal === 'AUDIT_CHAIN_TAMPERED' ? 'OTHER_RECORDED' : 'LOG_EXCERPT',
    });
  }

  const severe = proposals.some((p) =>
    ['INJECTION_ATTEMPT', 'AUDIT_CHAIN_TAMPERED', 'FAILED_LOGIN'].includes(p.signal));
  const quota = proposals.some((p) => p.signal === 'QUOTA_EXHAUSTED');
  const killSwitch: KillSwitchRecommendation | null = severe
    ? {
        switches: ['botAutonomy', 'allExecution'],
        requiresOwner: true,
        executes: false,
        reason: 'Injection / failed-login / audit-tamper proposal present. Recommendation only: owner may engage Revoke Bot Autonomy + Halt All Order Execution in SecurityWorld while MICHAEL/URIEL verify. Nothing was engaged by this report.',
      }
    : quota
      ? {
          switches: ['botAutonomy'],
          requiresOwner: true,
          executes: false,
          reason: 'Quota-exhaustion proposal present (402 hard stop shape). Recommendation only: owner may engage Revoke Bot Autonomy until GABRIEL prepares the provider review. Nothing was engaged by this report.',
        }
      : null;

  return {
    sourceState: 'MEASURED',
    counts,
    droppedMalformed,
    proposals,
    killSwitch,
    killSwitchState,
    auditChain,
    globeRed,
    authority: 'NONE',
    note: 'Measured counts from handed-in records only. Proposals are DETECTED-ceiling and owner-confirmed; RAPHAEL holds and the evidence gate remain owner-driven. Globe red derives only from a verified-active recorded alert, never from a proposal.',
  };
}
