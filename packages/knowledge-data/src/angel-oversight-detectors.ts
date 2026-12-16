/* Angels oversight detectors — DESIGN / RECORD ONLY
 * (wave2 lane G1, 2026-12-15).
 *
 * What this is: the recorded design for future oversight
 * detectors, one pair per approved Angel, covering the four
 * security domains. What this is NOT: a detector. Nothing here
 * scans, polls, fetches, monitors, or watches anything. Every
 * design reads DESIGN_ONLY_NOT_CONNECTED, connected detectors
 * measure 0, and authority is NONE for every entry.
 *
 * Hard lines:
 *  - 7 APPROVED != activity. Approval is registry state; an
 *    Angel is ACTIVE only while it holds open recorded alert
 *    work (angelStatus derivation), STANDBY otherwise. A design
 *    naming an Angel assigns it nothing.
 *  - No authority: a future detector may at most PROPOSE a
 *    DETECTED record for owner confirmation. It may never
 *    confirm, activate, mitigate, resolve, hold, remediate,
 *    execute, sign, spend, or touch a credential. The evidence
 *    gate and lifecycle in angel-security-model.ts are unchanged
 *    and remain owner-driven.
 *  - No fabricated signal: a proposal record requires a named
 *    observation, source, and evidence kind, refuses
 *    secret-shaped text, and lands as PROPOSED_NOT_RECORDED —
 *    it writes no alert and paints nothing red. Globe red stays
 *    verified-active only.
 *  - Connecting any design (a real feed, poller, or watcher) is
 *    a separate owner ruling with its own MAP; this registry
 *    authorizes none of it. Runtime stays HOLD. */

import {
  ANGEL_REGISTRY,
  angelStatus,
  isApprovedAngel,
  type AngelAlertLike,
} from './angel-registry';
import {
  ALERT_STATES,
  EVIDENCE_KINDS,
  SECURITY_DOMAINS,
  isSecretShapedText,
  type EvidenceKind,
  type SecurityDomainId,
} from './angel-security-model';

export const DETECTOR_DESIGN_STATE = 'DESIGN_ONLY_NOT_CONNECTED' as const;
export const DETECTOR_AUTHORITY = 'NONE' as const;

/** Actions no detector design may ever hold, connected or not. */
export const DETECTOR_DENIED = [
  'confirm', 'activate', 'mitigate', 'resolve', 'hold',
  'remediate', 'execute', 'sign', 'spend', 'credential-handling',
  'assign-angel', 'paint-globe-red',
] as const;

export interface OversightDetectorDesign {
  id: string;
  /** Oversight Angel for the design — a record, not an
   *  assignment; approval is not activity. */
  angelId: string;
  domain: SecurityDomainId;
  title: string;
  /** Recorded source a future connection would read. Naming a
   *  source connects nothing. */
  watches: string;
  signal: string;
  evidenceKind: EvidenceKind;
  state: typeof DETECTOR_DESIGN_STATE;
  authority: typeof DETECTOR_AUTHORITY;
  /** The most a connected detector could ever do. */
  ceiling: 'PROPOSE_DETECTED_FOR_OWNER_CONFIRMATION';
  denied: readonly string[];
  ownerGate: string;
  falsePositive: string;
}

const design = (
  id: string, angelId: string, domain: SecurityDomainId, title: string,
  watches: string, signal: string, evidenceKind: EvidenceKind,
  falsePositive: string,
): OversightDetectorDesign => ({
  id, angelId, domain, title, watches, signal, evidenceKind,
  state: DETECTOR_DESIGN_STATE,
  authority: DETECTOR_AUTHORITY,
  ceiling: 'PROPOSE_DETECTED_FOR_OWNER_CONFIRMATION',
  denied: DETECTOR_DENIED,
  ownerGate: 'Owner confirms or discards every proposal; unconfirmed proposals record no alert and change no state.',
  falsePositive,
});

export const OVERSIGHT_DETECTOR_DESIGNS: OversightDetectorDesign[] = [
  design('det-michael-evidence-gap', 'angel-michael', 'CYBER_IDENTITY',
    'Evidence-gap watch on recorded alerts',
    'The recorded Angel Security register itself (no external feed)',
    'A recorded alert sits in VERIFYING with no recorded evidence attached',
    'LOG_EXCERPT',
    'A slow evidence gather reads as a gap; proposal only asks the owner to attach evidence or leave the record.'),
  design('det-michael-signin-notice', 'angel-michael', 'CYBER_IDENTITY',
    'Provider sign-in notice intake',
    'Owner-forwarded provider security notices (no mailbox polling designed)',
    'A provider notice names a sign-in or grant the owner does not recognize',
    'PROVIDER_NOTICE',
    'Provider notices fire for the owner\'s own devices; owner recognition is the gate, never the notice alone.'),
  design('det-gabriel-mitigation-stall', 'angel-gabriel', 'SYSTEM_PROVIDER_INFRASTRUCTURE',
    'Mitigation stall watch',
    'The recorded Angel Security register itself',
    'A recorded alert stays in MITIGATING with no new recorded step',
    'LOG_EXCERPT',
    'Owner-paced remediation looks stalled; proposal is a reminder record, never a step taken.'),
  design('det-gabriel-provider-status', 'angel-gabriel', 'SYSTEM_PROVIDER_INFRASTRUCTURE',
    'Provider status change intake',
    'Recorded provider status pages the owner names (no polling connected)',
    'A named provider records an outage or security incident touching a recorded dependency',
    'PROVIDER_NOTICE',
    'Generic outages rarely touch this cockpit; domain relevance is owner-judged.'),
  design('det-raphael-hold-age', 'angel-raphael', 'CYBER_IDENTITY',
    'Hold-age watch',
    'Recorded holds in the Angel Security register',
    'A recorded hold stays open while its alert gathers no new evidence',
    'LOG_EXCERPT',
    'Long holds can be deliberate; proposal asks, never releases.'),
  design('det-raphael-allowance-record', 'angel-raphael', 'BLOCKCHAIN_CONTRACT',
    'Allowance record watch (watch-only)',
    'Public on-chain allowance records for owner-named addresses (read-only, none named yet)',
    'A recorded allowance appears or grows for a named address',
    'ONCHAIN_RECORD',
    'Owner-approved allowances look identical to hostile ones on-chain; watch-only, owner judges, nothing is revoked by a detector.'),
  design('det-uriel-review-queue', 'angel-uriel', 'SYSTEM_PROVIDER_INFRASTRUCTURE',
    'Post-incident review queue watch',
    'The recorded Angel Security register itself',
    'A RESOLVED alert has no POST_INCIDENT_REVIEW step recorded',
    'LOG_EXCERPT',
    'Trivial resolutions may need no review; owner may discard the proposal.'),
  design('det-uriel-repeat-pattern', 'angel-uriel', 'BLOCKCHAIN_CONTRACT',
    'Repeat-pattern watch over resolved alerts',
    'Recorded resolved alerts in the register',
    'Resolved alerts repeat the same domain and signal shape',
    'OTHER_RECORDED',
    'Small counts make patterns out of noise; proposal names the records, owner judges significance.'),
  design('det-raguel-intake-triage', 'angel-raguel', 'CYBER_IDENTITY',
    'Intake triage proposal',
    'Owner-recorded DETECTED alerts awaiting a carrying Angel',
    'A DETECTED alert names no assigned Angel',
    'OWNER_OBSERVATION',
    'Unassigned can be intentional; proposal suggests a carrier, assignment stays an owner record.'),
  design('det-raguel-wallet-movement-record', 'angel-raguel', 'FINANCIAL_WALLET',
    'Wallet movement record watch (watch-only)',
    'Public transaction records for owner-named addresses (none named yet; never signing)',
    'A transaction record appears for a named address the owner did not record making',
    'ONCHAIN_RECORD',
    'Owner\'s own transfers are indistinguishable without his record; proposal only, funds never move from a detector.'),
  design('det-sariel-source-provenance', 'angel-sariel', 'BLOCKCHAIN_CONTRACT',
    'Source provenance watch',
    'Recorded evidence sources on open alerts',
    'Evidence on an open alert names no checkable source',
    'OTHER_RECORDED',
    'A terse source note can still be genuine; proposal asks for provenance, never discards evidence.'),
  design('det-sariel-contract-change-record', 'angel-sariel', 'BLOCKCHAIN_CONTRACT',
    'Contract change record intake',
    'Owner-recorded contract/protocol change notices',
    'A recorded notice names an upgrade, pause, or exploit on a watched protocol',
    'PROVIDER_NOTICE',
    'Upgrades are routine; relevance to any owner position is UNKNOWN until the owner records one.'),
  design('det-remiel-posture-drift', 'angel-remiel', 'SYSTEM_PROVIDER_INFRASTRUCTURE',
    'Posture drift record',
    'Recorded domain summaries over time (register-derived only)',
    'A domain moves from QUIET_NO_ALERTS_RECORDED to recorded alerts present',
    'LOG_EXCERPT',
    'One owner-recorded alert is drift by definition; proposal is a posture note for STAR, never an alarm.'),
  design('det-remiel-balance-record-gap', 'angel-remiel', 'FINANCIAL_WALLET',
    'Balance record gap watch',
    'Owner-recorded balance/payout records (no account connection designed)',
    'A recorded payout or balance has no matching recorded source',
    'ACCOUNT_ACTIVITY',
    'Timing differences create gaps that close on their own; UNKNOWN stays UNKNOWN, never zero.'),
];

export interface DetectorProposalRecord {
  state: 'PROPOSED_NOT_RECORDED' | 'REFUSED';
  detectorId: string;
  angelId: string | null;
  domain: SecurityDomainId | null;
  /** The ceiling state a proposal could become, owner-confirmed. */
  proposedAlertState: 'DETECTED' | null;
  requiresOwnerConfirmation: true;
  authority: typeof DETECTOR_AUTHORITY;
  writesAlert: false;
  summary: string;
  source: string;
  evidenceKind: EvidenceKind | null;
  reason: string;
}

/** Shape a future detector proposal would take. Pure record
 *  shaping: writes nothing, creates no alert, assigns no Angel.
 *  Refuses unknown designs, missing provenance, and
 *  secret-shaped text. */
export function detectorProposalRecord(
  detectorId: string,
  observation: { summary: string; source: string; evidenceKind: string },
): DetectorProposalRecord {
  /* Wave6 fail-closed record shaping: a malformed proposal
   * (non-string id/summary/source, null observation, oversized
   * text) is REFUSED, never a crash and never echoed raw into
   * the record. Still writes nothing either way. */
  const safeId = typeof detectorId === 'string' ? detectorId : '';
  const rawSummary = observation && typeof observation.summary === 'string'
    ? observation.summary : '';
  const rawSource = observation && typeof observation.source === 'string'
    ? observation.source : '';
  const base = {
    detectorId: safeId,
    requiresOwnerConfirmation: true as const,
    authority: DETECTOR_AUTHORITY,
    writesAlert: false as const,
    summary: rawSummary.trim(),
    source: rawSource.trim(),
  };
  if (!safeId || safeId.length > 128
    || /[\u0000-\u001f\u007f]/.test(safeId)
    || !observation || typeof observation !== 'object'
    || typeof observation.summary !== 'string'
    || typeof observation.source !== 'string'
    || base.summary.length > 1000 || base.source.length > 500) {
    return {
      ...base, state: 'REFUSED', angelId: null, domain: null,
      proposedAlertState: null, evidenceKind: null,
      reason: 'Proposal refused: malformed or oversized proposal record (id/summary/source must be plain bounded text). Record plain provenance only.',
    };
  }
  const found = OVERSIGHT_DETECTOR_DESIGNS.find((d) => d.id === detectorId);
  if (!found) {
    return {
      ...base, state: 'REFUSED', angelId: null, domain: null,
      proposedAlertState: null, evidenceKind: null,
      reason: `Unknown detector design: ${detectorId}. Designs are recorded, never invented at proposal time.`,
    };
  }
  if (!base.summary || !base.source) {
    return {
      ...base, state: 'REFUSED', angelId: found.angelId, domain: found.domain,
      proposedAlertState: null, evidenceKind: null,
      reason: 'Proposal refused: an observation summary and a named source are required provenance.',
    };
  }
  if (isSecretShapedText(base.summary) || isSecretShapedText(base.source)) {
    return {
      ...base, state: 'REFUSED', angelId: found.angelId, domain: found.domain,
      proposedAlertState: null, evidenceKind: null,
      reason: 'Proposal refused: secret-shaped text. Record a reference or observation, never a credential value.',
    };
  }
  if (!(EVIDENCE_KINDS as readonly string[]).includes(observation.evidenceKind)) {
    return {
      ...base, state: 'REFUSED', angelId: found.angelId, domain: found.domain,
      proposedAlertState: null, evidenceKind: null,
      reason: 'Proposal refused: evidence kind must be one of the recorded evidence kinds.',
    };
  }
  if (observation.evidenceKind !== found.evidenceKind) {
    return {
      ...base, state: 'REFUSED', angelId: found.angelId, domain: found.domain,
      proposedAlertState: null, evidenceKind: null,
      reason: `Proposal refused: evidence kind ${observation.evidenceKind} does not match the recorded design kind ${found.evidenceKind} for ${found.id}. A proposal follows its design record or it is a new design, owner-recorded.`,
    };
  }
  if (/[\u0000-\u001f\u007f]/.test(base.summary) || /[\u0000-\u001f\u007f]/.test(base.source)) {
    return {
      ...base, state: 'REFUSED', angelId: found.angelId, domain: found.domain,
      proposedAlertState: null, evidenceKind: null,
      reason: 'Proposal refused: control characters in observation or source. Record plain provenance text only.',
    };
  }
  return {
    ...base, state: 'PROPOSED_NOT_RECORDED', angelId: found.angelId,
    domain: found.domain, proposedAlertState: 'DETECTED',
    evidenceKind: observation.evidenceKind as EvidenceKind,
    reason: 'Design-only proposal shape. No detector is connected, no alert is written; '
      + 'the owner confirms or discards, and confirmation records DETECTED only — '
      + 'evidence gate and lifecycle remain owner-driven.',
  };
}

export interface AngelOversightAudit {
  angelsApproved: number;
  /** Derived from recorded alerts handed in — approval is not
   *  activity, and a design assigns nobody. */
  angelsActive: number;
  angelsStandby: number;
  angelsNotActivated: number;
  /** Recorded alerts handed in, counted as records only. */
  alertsRecorded: number;
  /** Open recorded alerts naming no Angel: legitimate intake
   *  state, counted visibly — never silently assigned, and
   *  they make no Angel ACTIVE. */
  alertsUnassignedOpen: number;
  /** Open alerts naming an unknown/unapproved Angel or an
   *  unknown state: activity derivation cannot place them, so
   *  they are violations, never silently dropped. */
  alertsOrphaned: number;
  /** Alert entries that are not well-formed records at all
   *  (null, blank/non-string id or state, assignedAngelId not
   *  string-or-null): counted and violated, never fed to the
   *  activity derivation, never silently dropped (Wave6). */
  alertsMalformed: number;
  designs: number;
  designsPerAngel: Record<string, number>;
  domainsCovered: string[];
  /** Measured: no design is connected. */
  detectorsConnected: 0;
  authority: typeof DETECTOR_AUTHORITY;
  /** Legacy sentinel, not a census: this audit runs no heartbeat
   *  census, so workers are unmeasured here, never assumed 0. */
  workers: 0;
  workersMeasured: null;
  canExecute: false;
  violations: string[];
  integrity: 'INTACT' | 'VIOLATIONS_FOUND';
  note: string;
}

export function angelOversightAudit(
  alerts: AngelAlertLike[] = [],
): AngelOversightAudit {
  const violations: string[] = [];
  const domainIds = new Set(SECURITY_DOMAINS.map((d) => d.id));
  const designsPerAngel: Record<string, number> = {};
  const seen = new Set<string>();
  for (const d of OVERSIGHT_DETECTOR_DESIGNS) {
    if (seen.has(d.id)) violations.push(`duplicate-design:${d.id}`);
    seen.add(d.id);
    designsPerAngel[d.angelId] = (designsPerAngel[d.angelId] ?? 0) + 1;
    if (!isApprovedAngel(d.angelId)) violations.push(`design-angel-not-approved:${d.id}:${d.angelId}`);
    if (!domainIds.has(d.domain)) violations.push(`design-domain-unknown:${d.id}:${d.domain}`);
    if (d.state !== DETECTOR_DESIGN_STATE) violations.push(`design-claims-connected:${d.id}`);
    if (d.authority !== DETECTOR_AUTHORITY) violations.push(`design-claims-authority:${d.id}`);
    if (!DETECTOR_DENIED.every((x) => d.denied.includes(x))) {
      violations.push(`design-denied-incomplete:${d.id}`);
    }
    if (!d.watches.trim() || !d.signal.trim() || !d.ownerGate.trim() || !d.falsePositive.trim()) {
      violations.push(`design-incomplete:${d.id}`);
    }
    if (d.ceiling !== 'PROPOSE_DETECTED_FOR_OWNER_CONFIRMATION') {
      violations.push(`design-ceiling-exceeded:${d.id}`);
    }
  }
  for (const a of ANGEL_REGISTRY) {
    if (a.approval === 'APPROVED' && !(designsPerAngel[a.id] > 0)) {
      violations.push(`approved-angel-without-design:${a.id}`);
    }
    /* Recorded design shape is one pair per approved Angel;
     * a third design (or a missing one) is a record change
     * that must be owner-recorded, not drift (Wave6). */
    if (a.approval === 'APPROVED' && designsPerAngel[a.id] !== 2) {
      violations.push(`design-pair-count:${a.id}:${designsPerAngel[a.id] ?? 0}`);
    }
  }
  const domainsCovered = [...new Set(OVERSIGHT_DETECTOR_DESIGNS.map((d) => d.domain))].sort();
  for (const d of SECURITY_DOMAINS) {
    if (!domainsCovered.includes(d.id)) violations.push(`domain-without-design:${d.id}`);
  }
  /* Alert-record integrity (Wave5): derivation must never
   * silently drop a record it cannot place. Duplicate ids,
   * unknown states, and assignments to unknown/unapproved
   * Angels are violations; unassigned open intake is counted,
   * not assigned and not activity. */
  const openStates = new Set(['DETECTED', 'VERIFYING', 'CONFIRMED', 'ACTIVE', 'MITIGATING']);
  const seenAlerts = new Set<string>();
  let alertsUnassignedOpen = 0;
  let alertsOrphaned = 0;
  let alertsMalformed = 0;
  const recordedAlerts: AngelAlertLike[] = [];
  const alertList = Array.isArray(alerts) ? alerts : [];
  if (!Array.isArray(alerts)) violations.push('alerts-input-not-an-array');
  for (let idx = 0; idx < alertList.length; idx += 1) {
    const alert = alertList[idx] as AngelAlertLike;
    if (!alert || typeof alert !== 'object'
      || typeof alert.id !== 'string' || alert.id.trim().length === 0
      || typeof alert.state !== 'string'
      || (alert.assignedAngelId !== null
        && typeof alert.assignedAngelId !== 'string')) {
      violations.push(`alert-malformed:${idx}`);
      alertsMalformed += 1;
      continue;
    }
    recordedAlerts.push(alert);
    if (seenAlerts.has(alert.id)) violations.push(`duplicate-alert-id:${alert.id}`);
    seenAlerts.add(alert.id);
    const knownState = (ALERT_STATES as readonly string[]).includes(alert.state);
    if (!knownState) {
      violations.push(`alert-state-unknown:${alert.id}:${alert.state}`);
      alertsOrphaned += 1;
      continue;
    }
    if (alert.assignedAngelId === null) {
      if (openStates.has(alert.state)) alertsUnassignedOpen += 1;
      continue;
    }
    if (!isApprovedAngel(alert.assignedAngelId)) {
      violations.push(`alert-assigned-unknown-angel:${alert.id}:${alert.assignedAngelId}`);
      if (openStates.has(alert.state)) alertsOrphaned += 1;
    }
  }
  /* Activity derives only from well-formed recorded alerts;
   * malformed entries above are violations, never activity. */
  const status = angelStatus(recordedAlerts);
  const angelsApproved = ANGEL_REGISTRY.filter((a) => a.approval === 'APPROVED').length;
  violations.sort();
  return {
    angelsApproved,
    angelsActive: status.active,
    angelsStandby: status.standby,
    angelsNotActivated: status.notActivated,
    alertsRecorded: alertList.length,
    alertsUnassignedOpen,
    alertsOrphaned,
    alertsMalformed,
    designs: OVERSIGHT_DETECTOR_DESIGNS.length,
    designsPerAngel,
    domainsCovered,
    detectorsConnected: 0,
    authority: DETECTOR_AUTHORITY,
    workers: 0,
    workersMeasured: null,
    canExecute: false,
    violations,
    integrity: violations.length === 0 ? 'INTACT' : 'VIOLATIONS_FOUND',
    note: `${angelsApproved} APPROVED is registry approval, not activity: ACTIVE derives only from open `
      + 'recorded alert work. Detector designs are DESIGN_ONLY_NOT_CONNECTED with authority '
      + 'NONE; connecting one needs its own owner ruling. Workers unmeasured here (no heartbeat census in this audit; never assumed 0), canExecute false.',
  };
}
