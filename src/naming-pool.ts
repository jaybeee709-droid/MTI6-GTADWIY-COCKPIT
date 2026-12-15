/* MTI6-GTADWIY-COCKPIT — Good-Person Naming Pool mirror (WF-1C Cut 2)
 *
 * Ports the API portion of js/data/bot-naming-pool.js into src/ as
 * TypeScript. The data itself lives in the GENERATED file
 * src/naming-pool-data.ts (regenerate, never hand-edit); this file is
 * the lookup API over it. Owner decision (a): WIRE validation to the
 * real pool API — the worker engine calls getName() / listApproved() /
 * APPROVED_NAMES here. No fallback naming pool exists anywhere in src.
 *
 * Faithful to js:
 *   - TARGET is 120; summary().state is computed (COMPLETE only at
 *     >=120 entries with zero validation errors, else PARTIAL), never
 *     hand-written. The pool has 96 entries, so state is PARTIAL.
 *   - APPROVED is exactly Solomon, Jacob, David. No other entry is
 *     APPROVED, and no PENDING name is ever treated as approved.
 *   - listByApprovalState() and summary() filter/count on the
 *     historical field DanielApprovalState, as js does; approvalState
 *     mirrors it exactly.
 *   - getName() returns a copy or null; the stored entries are never
 *     handed out by reference.
 *   - validatePool() never throws; an empty list means the pool is
 *     internally consistent (it does NOT mean the owner has approved
 *     the PENDING entries).
 *
 * DEFERRED, not invented: truthStateFor(). It maps approval states
 * onto the Truth vocabulary via global.Truth, and src/ has no Truth
 * vocabulary. The worker engine never calls it. If a src Truth
 * vocabulary is ever created, that is a separate item.
 *
 * Angels are NOT in this pool: they have a separate registry
 * (src/angel-registry.ts). This pool is human-form workers only.
 * SEXES is module-private here, as in js (it is not on the js global);
 * it exists only so summary() can initialise its bySex counts. */

import { NAMING_POOL_ENTRIES } from './naming-pool-data';
import { APPROVED_WORKER_NAMES } from './principal-registry';
import type {
  PoolEntry,
  SourceTier,
  ApprovalState,
  AvailabilityState,
  PoolSex,
} from './naming-pool-data';

export type {
  PoolEntry,
  SourceTier,
  ApprovalState,
  AvailabilityState,
  PoolSex,
} from './naming-pool-data';

export const TARGET = 120;

export const SOURCE_TIERS: SourceTier[] = [
  'KJV',
  'APOCRYPHA',
  'OTHER_OWNER_APPROVED_SCRIPTURAL_SOURCE',
];

export const APPROVAL_STATES: ApprovalState[] = [
  'APPROVED',
  'PENDING',
  'REQUIRES_VERIFICATION',
];

// Availability states for the spec field names (owner spec §44).
// AVAILABLE is the default: the name is free to be assigned. A name
// is never assigned while UNAVAILABLE or RESERVED. "NAME_PENDING" is
// NOT an availability state — it is a worker's canonicalName when no
// name has been approved yet, and it never appears here.
export const AVAILABILITY_STATES: AvailabilityState[] = [
  'AVAILABLE',
  'UNAVAILABLE',
  'RESERVED',
];

// Module-private in js (not on the BotNamingPool global); kept private
// here too. Used only by summary() for its bySex counts.
const SEXES: PoolSex[] = ['MALE', 'FEMALE', 'UNKNOWN'];

// The only three names the owner has approved by name on record
// — single home principal-registry (APPROVED_WORKER_NAMES).
// validatePool() rejects any other APPROVED entry.
export const APPROVED_NAMES: string[] = [...APPROVED_WORKER_NAMES];

// "Book chapter:verse" form. Book may carry a leading number
// ("1 Kings", "2 Samuel", "3 John") and multi-word names.
const REFERENCE_PATTERN = /^(?:[123] )?[A-Za-z]+(?: [A-Za-z]+)* \d+:\d+$/;

const DUPLICATE_PATTERN = /^(UNIQUE|DUPLICATE_OF:(.+)|VARIANT_OF:(.+))$/;

function copyEntry(entry: PoolEntry): PoolEntry {
  return {
    canonicalName: entry.canonicalName,
    nameId: entry.nameId,
    sourceBook: entry.sourceBook,
    sourceReference: entry.sourceReference,
    sourceTier: entry.sourceTier,
    duplicateStatus: entry.duplicateStatus,
    duplicateState: entry.duplicateState,
    DanielApprovalState: entry.DanielApprovalState,
    approvalState: entry.approvalState,
    availabilityState: entry.availabilityState,
    sex: entry.sex,
    notes: entry.notes,
  };
}

export function all(): PoolEntry[] {
  return NAMING_POOL_ENTRIES.map(copyEntry);
}

export function listNames(): string[] {
  return NAMING_POOL_ENTRIES.map((e) => e.canonicalName);
}

export function getName(canonicalName: string): PoolEntry | null {
  if (typeof canonicalName !== 'string') return null;
  for (const entry of NAMING_POOL_ENTRIES) {
    if (entry.canonicalName === canonicalName) return copyEntry(entry);
  }
  return null;
}

export function listByTier(tier: SourceTier): PoolEntry[] {
  return NAMING_POOL_ENTRIES.filter((e) => e.sourceTier === tier).map(copyEntry);
}

export function listByApprovalState(state: ApprovalState): PoolEntry[] {
  return NAMING_POOL_ENTRIES.filter((e) => e.DanielApprovalState === state).map(copyEntry);
}

export function listApproved(): PoolEntry[] {
  return listByApprovalState('APPROVED');
}

export interface NamingPoolSummary {
  target: number;
  entries: number;
  approved: number;
  pending: number;
  requiresVerification: number;
  byTier: Record<SourceTier, number>;
  bySex: Record<PoolSex, number>;
  state: 'COMPLETE' | 'PARTIAL';
}

export function summary(): NamingPoolSummary {
  const byTier: Record<SourceTier, number> = {
    KJV: 0,
    APOCRYPHA: 0,
    OTHER_OWNER_APPROVED_SCRIPTURAL_SOURCE: 0,
  };
  const bySex: Record<PoolSex, number> = { MALE: 0, FEMALE: 0, UNKNOWN: 0 };
  let approved = 0;
  let pending = 0;
  let requiresVerification = 0;
  for (const e of NAMING_POOL_ENTRIES) {
    if (byTier[e.sourceTier] !== undefined) byTier[e.sourceTier]++;
    if (bySex[e.sex] !== undefined) bySex[e.sex]++;
    if (e.DanielApprovalState === 'APPROVED') approved++;
    else if (e.DanielApprovalState === 'PENDING') pending++;
    else if (e.DanielApprovalState === 'REQUIRES_VERIFICATION') requiresVerification++;
  }
  // Computed, never hand-written: COMPLETE only when the target is
  // genuinely reached AND every entry passes validation.
  const state =
    NAMING_POOL_ENTRIES.length >= TARGET && validatePool().length === 0
      ? 'COMPLETE'
      : 'PARTIAL';
  return {
    target: TARGET,
    entries: NAMING_POOL_ENTRIES.length,
    approved,
    pending,
    requiresVerification,
    byTier,
    bySex,
    state,
  };
}

// Returns an error list (strings). Never throws. An empty list means
// the pool is internally consistent; it does NOT mean the owner has
// approved the PENDING entries.
export function validatePool(): string[] {
  try {
    const errors: string[] = [];
    const seen: Record<string, number> = {};
    const seenNameIds: Record<string, number> = {};
    const names: Record<string, boolean> = {};

    NAMING_POOL_ENTRIES.forEach((e, i) => {
      const where =
        'entry[' +
        i +
        ']' +
        (e && typeof e.canonicalName === 'string' ? ' (' + e.canonicalName + ')' : '');
      const required = [
        'canonicalName',
        'nameId',
        'sourceBook',
        'sourceReference',
        'sourceTier',
        'duplicateStatus',
        'duplicateState',
        'DanielApprovalState',
        'approvalState',
        'availabilityState',
        'sex',
        'notes',
      ];
      const raw = e as unknown as Record<string, unknown>;
      required.forEach((field) => {
        if (!e || raw[field] === undefined) {
          errors.push(where + ': missing field ' + field);
        }
      });
      if (!e) return;
      if (typeof e.canonicalName !== 'string' || e.canonicalName === '') {
        errors.push(where + ': canonicalName must be a non-empty string');
        return;
      }
      if (typeof e.sourceBook !== 'string' || e.sourceBook === '') {
        errors.push(where + ': sourceBook must be a non-empty string');
      }
      if (typeof e.notes !== 'string') {
        errors.push(where + ': notes must be a string');
      }
      if (!SOURCE_TIERS.includes(e.sourceTier)) {
        errors.push(where + ': sourceTier outside the closed set: ' + e.sourceTier);
      }
      if (!APPROVAL_STATES.includes(e.DanielApprovalState)) {
        errors.push(
          where + ': DanielApprovalState outside the closed set: ' + e.DanielApprovalState,
        );
      }
      // Spec field names: nameId is a stable unique id; approvalState
      // and duplicateState mirror their historical names exactly;
      // availabilityState is in its own closed set.
      if (typeof e.nameId !== 'string' || e.nameId === '') {
        errors.push(where + ': nameId must be a non-empty string');
      } else if (!e.nameId.startsWith('name-')) {
        errors.push(where + ': nameId must start with "name-": ' + e.nameId);
      }
      if (!APPROVAL_STATES.includes(e.approvalState)) {
        errors.push(where + ': approvalState outside the closed set: ' + e.approvalState);
      } else if (e.approvalState !== e.DanielApprovalState) {
        errors.push(where + ': approvalState must mirror DanielApprovalState');
      }
      const dupState = String(e.duplicateState || '');
      if (!DUPLICATE_PATTERN.test(dupState)) {
        errors.push(where + ': duplicateState outside the closed set: ' + e.duplicateState);
      } else if (dupState !== e.duplicateStatus) {
        errors.push(where + ': duplicateState must mirror duplicateStatus');
      }
      if (!AVAILABILITY_STATES.includes(e.availabilityState)) {
        errors.push(
          where + ': availabilityState outside the closed set: ' + e.availabilityState,
        );
      }
      if (!SEXES.includes(e.sex)) {
        errors.push(where + ': sex outside the closed set: ' + e.sex);
      }
      const dup = String(e.duplicateStatus || '');
      const dupMatch = dup.match(DUPLICATE_PATTERN);
      if (!dupMatch) {
        errors.push(where + ': duplicateStatus outside the closed set: ' + e.duplicateStatus);
      } else if (dupMatch[2] || dupMatch[3]) {
        const target = dupMatch[2] || dupMatch[3];
        if (target === e.canonicalName) {
          errors.push(where + ': duplicateStatus points at itself: ' + dup);
        }
      }
      if (
        e.DanielApprovalState === 'APPROVED' &&
        !APPROVED_NAMES.includes(e.canonicalName)
      ) {
        errors.push(
          where +
            ': APPROVED but not one of the owner-approved names (Solomon, Jacob, David)',
        );
      }
      if (e.sourceReference === null) {
        if (e.DanielApprovalState !== 'REQUIRES_VERIFICATION') {
          errors.push(
            where +
              ': sourceReference is null but DanielApprovalState is not REQUIRES_VERIFICATION',
          );
        }
      } else if (
        typeof e.sourceReference !== 'string' ||
        !REFERENCE_PATTERN.test(e.sourceReference)
      ) {
        errors.push(
          where +
            ': sourceReference is not in "Book chapter:verse" form: ' +
            e.sourceReference,
        );
      } else if (
        typeof e.sourceBook === 'string' &&
        !e.sourceReference.startsWith(e.sourceBook + ' ')
      ) {
        errors.push(
          where + ': sourceReference does not begin with sourceBook: ' + e.sourceReference,
        );
      }
      // Duplicate canonicalName without a duplicateStatus flag.
      if (seen[e.canonicalName] !== undefined) {
        if (dup === 'UNIQUE') {
          errors.push(
            where +
              ': duplicate canonicalName without duplicateStatus (first seen at entry[' +
              seen[e.canonicalName] +
              '])',
          );
        }
      } else {
        seen[e.canonicalName] = i;
      }
      // nameId is a stable id: two entries must never share one.
      if (typeof e.nameId === 'string' && e.nameId !== '') {
        if (seenNameIds[e.nameId] !== undefined) {
          errors.push(
            where +
              ': duplicate nameId ' +
              e.nameId +
              ' (first seen at entry[' +
              seenNameIds[e.nameId] +
              '])',
          );
        } else {
          seenNameIds[e.nameId] = i;
        }
      }
      names[e.canonicalName] = true;
    });

    // DUPLICATE_OF / VARIANT_OF targets must exist in the pool.
    // Checked for both duplicateStatus and its mirror duplicateState.
    NAMING_POOL_ENTRIES.forEach((e, i) => {
      if (!e || typeof e.duplicateStatus !== 'string') return;
      const m = e.duplicateStatus.match(/^(?:DUPLICATE_OF|VARIANT_OF):(.+)$/);
      if (m && !names[m[1]]) {
        errors.push(
          'entry[' + i + '] (' + e.canonicalName + '): duplicateStatus target not in pool: ' + m[1],
        );
      }
      if (typeof e.duplicateState === 'string') {
        const m2 = e.duplicateState.match(/^(?:DUPLICATE_OF|VARIANT_OF):(.+)$/);
        if (m2 && !names[m2[1]]) {
          errors.push(
            'entry[' +
              i +
              '] (' +
              e.canonicalName +
              '): duplicateState target not in pool: ' +
              m2[1],
          );
        }
      }
    });

    return errors;
  } catch (err) {
    return ['validatePool failed: ' + (err instanceof Error ? err.message : String(err))];
  }
}
