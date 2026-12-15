/**
 * Angel Registry (v247, owner direction #7, 2026-11-25) — the
 * Angels' OWN registry, separate from the Tribe. Angels are
 * NEVER Tribe members and NEVER appear in TRIBE_PRINCIPALS.
 *
 * All seven Angels are approved for security/alert work
 * (owner ruling Dec 14, 2026: "Its supposed to be 7 angels",
 * "Build them"): MICHAEL and GABRIEL (KJV), RAPHAEL, URIEL,
 * RAGUEL, SARIEL (alias SARAQAEL — one entry, never two) and
 * REMIEL (Apocrypha). RAGUEL, SARIEL and REMIEL were
 * UNVERIFIED candidates until that ruling approved them;
 * their source book remains UNKNOWN, not asserted.
 *
 * An Angel's live status is DERIVED, never asserted: ACTIVE
 * only while it holds open alert work (an alert assigned to it
 * in a state before RESOLVED), STANDBY otherwise. The registry
 * holds no live state of its own — angelStatus() derives it
 * from the AngelSecurity store's alerts, passed in by the
 * caller, so this module never imports the store and can never
 * form a cycle with angel-security.ts.
 */

export type AngelApproval = 'APPROVED' | 'UNVERIFIED';
export type AngelLiveStatus = 'ACTIVE' | 'STANDBY' | 'NOT ACTIVATED';

export type AngelSourceTier = 'KJV' | 'APOCRYPHA' | 'OTHER_OWNER_APPROVED_SCRIPTURAL_SOURCE';

export interface AngelEntry {
  id: string;
  name: string;
  /** Alias name for the same Angel (SARIEL/SARAQAEL) — one entry, never two. */
  alias?: string;
  approval: AngelApproval;
  /** Where the approval comes from: KJV, Apocrypha, or UNVERIFIED (no source). */
  source: 'KJV' | 'Apocrypha' | 'UNVERIFIED';
  /** Provenance ported from js/angel-identities.js (Lane 14b):
   *  exact source book/reference/tier per owner rulings. UNKNOWN
   *  book + null reference where approval never invented a source. */
  sourceBook: string;
  sourceReference: string | null;
  alsoReferencedIn: string[];
  sourceTier: AngelSourceTier;
  provenanceNote: string;
  /** The Angel's security/alert work: verification, remediation, holds. */
  role: string;
  canBeAssigned: boolean;
}

export const ANGEL_REGISTRY: AngelEntry[] = [
  {
    id: 'angel-michael',
    name: 'MICHAEL',
    approval: 'APPROVED',
    source: 'KJV',
    sourceBook: 'Daniel',
    sourceReference: 'Daniel 10:13',
    alsoReferencedIn: ['Jude 1:9'],
    sourceTier: 'KJV',
    provenanceNote: 'Owner ruling 05:56 EST Nov 14 — canonical bot identity ruling; primary reference Daniel 10:13, also Jude 1:9.',
    role: 'Alert verification — checks the evidence on DETECTED alerts and carries them toward CONFIRMED.',
    canBeAssigned: true,
  },
  {
    id: 'angel-gabriel',
    name: 'GABRIEL',
    approval: 'APPROVED',
    source: 'KJV',
    sourceBook: 'Daniel',
    sourceReference: 'Daniel 8:16',
    alsoReferencedIn: [],
    sourceTier: 'KJV',
    provenanceNote: 'Owner ruling 05:56 EST Nov 14 — canonical bot identity ruling.',
    role: 'Remediation — carries the fix work on ACTIVE alerts through MITIGATING toward RESOLVED.',
    canBeAssigned: true,
  },
  {
    id: 'angel-raphael',
    name: 'RAPHAEL',
    approval: 'APPROVED',
    source: 'Apocrypha',
    sourceBook: 'Tobit',
    sourceReference: 'Tobit 12:15',
    alsoReferencedIn: [],
    sourceTier: 'APOCRYPHA',
    provenanceNote: 'Owner ruling 05:56 EST Nov 14 — canonical bot identity ruling; APOCRYPHA source, not KJV.',
    role: 'Holds — places and watches holds on alerts that must not move while evidence is gathered.',
    canBeAssigned: true,
  },
  {
    id: 'angel-uriel',
    name: 'URIEL',
    approval: 'APPROVED',
    source: 'Apocrypha',
    sourceBook: '2 Esdras',
    sourceReference: '2 Esdras 4:1',
    alsoReferencedIn: [],
    sourceTier: 'APOCRYPHA',
    provenanceNote: 'Owner ruling 05:56 EST Nov 14 — canonical bot identity ruling; the ruling also allows sourceTier OTHER_OWNER_APPROVED_SCRIPTURAL_SOURCE for Uriel, recorded here as APOCRYPHA (the ruling primary tier). No different book is guessed.',
    role: 'Post-incident review — reviews RESOLVED alerts into POST_INCIDENT_REVIEW and records what was learned.',
    canBeAssigned: true,
  },
  {
    id: 'angel-raguel',
    name: 'RAGUEL',
    approval: 'APPROVED',
    source: 'Apocrypha',
    sourceBook: 'UNKNOWN',
    sourceReference: null,
    alsoReferencedIn: [],
    sourceTier: 'APOCRYPHA',
    provenanceNote: 'Owner ruling Dec 14, 2026 — all 7 Angels approved; source book and reference remain UNKNOWN, not asserted.',
    role: 'Operations watch — alert intake and triage; routes DETECTED alerts to the Angel who carries them.',
    canBeAssigned: true,
  },
  {
    id: 'angel-sariel',
    name: 'SARIEL',
    alias: 'SARAQAEL',
    approval: 'APPROVED',
    source: 'Apocrypha',
    sourceBook: 'UNKNOWN',
    sourceReference: null,
    alsoReferencedIn: [],
    sourceTier: 'APOCRYPHA',
    provenanceNote: 'Owner ruling Dec 14, 2026 — all 7 Angels approved; variant name SARAQAEL is an alias of SARIEL, one entry; source book and reference remain UNKNOWN, not asserted.',
    role: 'Discovery — gathers recorded evidence for alerts under verification; never invents a source.',
    canBeAssigned: true,
  },
  {
    id: 'angel-remiel',
    name: 'REMIEL',
    approval: 'APPROVED',
    source: 'Apocrypha',
    sourceBook: 'UNKNOWN',
    sourceReference: null,
    alsoReferencedIn: [],
    sourceTier: 'APOCRYPHA',
    provenanceNote: 'Owner ruling Dec 14, 2026 — all 7 Angels approved; source book and reference remain UNKNOWN, not asserted.',
    role: 'Posture reporting — recorded alert trends and readiness lines for STAR; prepares, never executes.',
    canBeAssigned: true,
  },
];

export const APPROVED_ANGEL_IDS: string[] = ANGEL_REGISTRY.filter((a) => a.approval === 'APPROVED').map(
  (a) => a.id,
);

export const UNVERIFIED_ANGEL_IDS: string[] = ANGEL_REGISTRY.filter((a) => a.approval === 'UNVERIFIED').map(
  (a) => a.id,
);

export function getAngel(id: string): AngelEntry | null {
  return ANGEL_REGISTRY.find((a) => a.id === id) ?? null;
}

/** True only for the seven approved Angels. Unknown ids
 *  always return false — they cannot be assigned work. */
export function isApprovedAngel(id: string): boolean {
  const angel = getAngel(id);
  return angel !== null && angel.approval === 'APPROVED' && angel.canBeAssigned;
}

/** Minimal alert shape the registry needs to derive live status:
 *  id, state, and which Angel (if any) holds it. The caller
 *  passes the AngelSecurity store's alerts; this module never
 *  reads the store itself. */
export interface AngelAlertLike {
  id: string;
  state: string;
  assignedAngelId: string | null;
}

/** Alert states that count as open work for the holding Angel. */
export const OPEN_ALERT_STATES: string[] = ['DETECTED', 'VERIFYING', 'CONFIRMED', 'ACTIVE', 'MITIGATING'];

export function isOpenAlertWork(state: string): boolean {
  return OPEN_ALERT_STATES.includes(state);
}

export interface AngelStatusView {
  id: string;
  name: string;
  alias?: string;
  approval: AngelApproval;
  source: AngelEntry['source'];
  sourceBook: string;
  sourceReference: string | null;
  alsoReferencedIn: string[];
  sourceTier: AngelSourceTier;
  provenanceNote: string;
  role: string;
  canBeAssigned: boolean;
  status: AngelLiveStatus;
  openAlertIds: string[];
  openAlertCount: number;
  totalAssignedAlertIds: string[];
}

/** Derive one Angel's honest live status from the alerts that
 *  name it. UNVERIFIED Angels always read NOT ACTIVATED. An
 *  approved Angel reads ACTIVE only while it holds open alert
 *  work, STANDBY otherwise — never claimed working on nothing. */
export function angelStatusFor(angel: AngelEntry, alerts: AngelAlertLike[]): AngelStatusView {
  const assigned = alerts.filter((a) => a.assignedAngelId === angel.id);
  const open = assigned.filter((a) => isOpenAlertWork(a.state));
  const status: AngelLiveStatus =
    angel.approval !== 'APPROVED'
      ? 'NOT ACTIVATED'
      : open.length > 0
        ? 'ACTIVE'
        : 'STANDBY';
  return {
    id: angel.id,
    name: angel.name,
    alias: angel.alias,
    approval: angel.approval,
    source: angel.source,
    sourceBook: angel.sourceBook,
    sourceReference: angel.sourceReference,
    alsoReferencedIn: angel.alsoReferencedIn,
    sourceTier: angel.sourceTier,
    provenanceNote: angel.provenanceNote,
    role: angel.role,
    canBeAssigned: angel.canBeAssigned,
    status,
    openAlertIds: open.map((a) => a.id),
    openAlertCount: open.length,
    totalAssignedAlertIds: assigned.map((a) => a.id),
  };
}

/** Counts + per-Angel states for the whole registry, derived
 *  from the alerts passed in. */
export function angelStatus(alerts: AngelAlertLike[]): {
  active: number;
  standby: number;
  notActivated: number;
  angels: AngelStatusView[];
} {
  const angels = ANGEL_REGISTRY.map((a) => angelStatusFor(a, alerts));
  return {
    active: angels.filter((a) => a.status === 'ACTIVE').length,
    standby: angels.filter((a) => a.status === 'STANDBY').length,
    notActivated: angels.filter((a) => a.status === 'NOT ACTIVATED').length,
    angels,
  };
}

/** Roster derivation (Lane 14b): every count derived from the
 *  registry, never hand-kept. byTier counts APPROVED Angels only
 *  (js summary() law); UNKNOWN-book Angels are named, not hidden. */
export function angelRosterSummary(): {
  total: number;
  approved: number;
  unverified: number;
  assignable: number;
  byTier: Record<AngelSourceTier, number>;
  unknownSourceBook: string[];
  withReference: number;
} {
  const byTier: Record<AngelSourceTier, number> = {
    KJV: 0,
    APOCRYPHA: 0,
    OTHER_OWNER_APPROVED_SCRIPTURAL_SOURCE: 0,
  };
  for (const a of ANGEL_REGISTRY) if (a.approval === 'APPROVED') byTier[a.sourceTier] += 1;
  return {
    total: ANGEL_REGISTRY.length,
    approved: ANGEL_REGISTRY.filter((a) => a.approval === 'APPROVED').length,
    unverified: ANGEL_REGISTRY.filter((a) => a.approval === 'UNVERIFIED').length,
    assignable: ANGEL_REGISTRY.filter((a) => a.canBeAssigned && a.approval === 'APPROVED').length,
    byTier,
    unknownSourceBook: ANGEL_REGISTRY.filter((a) => a.sourceBook === 'UNKNOWN').map((a) => a.name),
    withReference: ANGEL_REGISTRY.filter((a) => a.sourceReference !== null).length,
  };
}
