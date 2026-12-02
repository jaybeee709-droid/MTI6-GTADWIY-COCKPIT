/* Generates src/naming-pool-data.ts MECHANICALLY from the frozen
 * owner-controlled registry js/data/bot-naming-pool.js.
 *
 * The frozen registry is never edited — this script only reads it.
 * Nothing is retyped: every name, reference, tier and note in the
 * output is copied from the frozen entries. Run:
 *   node scripts/generate-naming-pool-data.mjs
 *
 * The registry's ENTRIES array is NOT exposed on the global (the js
 * file wraps it in an IIFE and exports only the BotNamingPool API), so
 * entries are read through the pool's own all() — which returns
 * verbatim copies — and validated through the pool's own
 * validatePool(). The generator additionally cross-checks the same
 * rules itself, so a failure names the rule that broke even if the
 * js validator changes.
 *
 * Assertions fail the run on violation: entry count is 96; APPROVED is
 * exactly Solomon, Jacob, David; every entry passes the pool's own
 * validatePool() rules (mirror-field consistency, nameId starts with
 * "name-", reference form "Book ch:v" or null only for
 * REQUIRES_VERIFICATION, duplicate targets exist in the pool). */
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const POOL_PATH = 'js/data/bot-naming-pool.js';
const OUT_PATH = 'src/naming-pool-data.ts';
const EXPECTED_ENTRIES = 96;
const APPROVED_NAMES = ['Solomon', 'Jacob', 'David'];

const SOURCE_TIERS = ['KJV', 'APOCRYPHA', 'OTHER_OWNER_APPROVED_SCRIPTURAL_SOURCE'];
const APPROVAL_STATES = ['APPROVED', 'PENDING', 'REQUIRES_VERIFICATION'];
const AVAILABILITY_STATES = ['AVAILABLE', 'UNAVAILABLE', 'RESERVED'];
const SEXES = ['MALE', 'FEMALE', 'UNKNOWN'];
const REFERENCE_PATTERN = /^(?:[123] )?[A-Za-z]+(?: [A-Za-z]+)* \d+:\d+$/;
const DUPLICATE_PATTERN = /^(UNIQUE|DUPLICATE_OF:(.+)|VARIANT_OF:(.+))$/;
const ENTRY_FIELDS = ['canonicalName', 'nameId', 'sourceBook', 'sourceReference',
  'sourceTier', 'duplicateStatus', 'duplicateState', 'DanielApprovalState',
  'approvalState', 'availabilityState', 'sex', 'notes'];

// Load the frozen registry in a bare vm context (no DOM, no network),
// exactly as scripts/generate-encyclopedia-data.mjs loads its sources.
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(readFileSync(POOL_PATH, 'utf8'), sandbox);
const pool = sandbox.window.BotNamingPool;
if (!pool || typeof pool.all !== 'function' || typeof pool.validatePool !== 'function') {
  throw new Error(`${POOL_PATH}: BotNamingPool.all/validatePool not found`);
}

const entries = pool.all();

// --- Assertions (fail the run on violation) ---
const problems = [];

if (entries.length !== EXPECTED_ENTRIES) {
  problems.push(`entries ${entries.length} != ${EXPECTED_ENTRIES}`);
}

// APPROVED is exactly Solomon, Jacob, David — no other entry.
const approved = entries
  .filter((e) => e.DanielApprovalState === 'APPROVED')
  .map((e) => e.canonicalName)
  .sort();
const expectedApproved = [...APPROVED_NAMES].sort();
if (JSON.stringify(approved) !== JSON.stringify(expectedApproved)) {
  problems.push(`APPROVED is [${approved.join(', ')}], expected [${expectedApproved.join(', ')}]`);
}
// The pool's own APPROVED_NAMES list must agree with the expected set.
if (JSON.stringify([...pool.APPROVED_NAMES].sort()) !== JSON.stringify(expectedApproved)) {
  problems.push(`pool APPROVED_NAMES is [${[...pool.APPROVED_NAMES].join(', ')}], expected [${expectedApproved.join(', ')}]`);
}

// The pool's own validator is authoritative for the mirror-field,
// nameId, reference-form and duplicate-target rules.
const poolErrors = pool.validatePool();
if (poolErrors.length) {
  problems.push(`pool validatePool() reported ${poolErrors.length} error(s): ${poolErrors.slice(0, 5).join(' | ')}`);
}

// Independent generator-side cross-check of the same rules.
const names = new Set(entries.map((e) => e.canonicalName));
const seenNameIds = new Set();
entries.forEach((e, i) => {
  const where = `entry[${i}]${typeof e.canonicalName === 'string' ? ` (${e.canonicalName})` : ''}`;
  ENTRY_FIELDS.forEach((field) => {
    if (e[field] === undefined) problems.push(`${where}: missing field ${field}`);
  });
  if (typeof e.nameId !== 'string' || !e.nameId.startsWith('name-')) {
    problems.push(`${where}: nameId must start with "name-": ${e.nameId}`);
  }
  if (seenNameIds.has(e.nameId)) problems.push(`${where}: duplicate nameId ${e.nameId}`);
  seenNameIds.add(e.nameId);
  if (e.duplicateState !== e.duplicateStatus) {
    problems.push(`${where}: duplicateState must mirror duplicateStatus`);
  }
  if (e.approvalState !== e.DanielApprovalState) {
    problems.push(`${where}: approvalState must mirror DanielApprovalState`);
  }
  if (!SOURCE_TIERS.includes(e.sourceTier)) {
    problems.push(`${where}: sourceTier outside the closed set: ${e.sourceTier}`);
  }
  if (!APPROVAL_STATES.includes(e.DanielApprovalState)) {
    problems.push(`${where}: DanielApprovalState outside the closed set: ${e.DanielApprovalState}`);
  }
  if (!AVAILABILITY_STATES.includes(e.availabilityState)) {
    problems.push(`${where}: availabilityState outside the closed set: ${e.availabilityState}`);
  }
  if (!SEXES.includes(e.sex)) {
    problems.push(`${where}: sex outside the closed set: ${e.sex}`);
  }
  if (e.sourceReference === null) {
    if (e.DanielApprovalState !== 'REQUIRES_VERIFICATION') {
      problems.push(`${where}: sourceReference is null but DanielApprovalState is not REQUIRES_VERIFICATION`);
    }
  } else if (typeof e.sourceReference !== 'string' || !REFERENCE_PATTERN.test(e.sourceReference)) {
    problems.push(`${where}: sourceReference is not in "Book chapter:verse" form: ${e.sourceReference}`);
  } else if (typeof e.sourceBook === 'string' && !e.sourceReference.startsWith(`${e.sourceBook} `)) {
    problems.push(`${where}: sourceReference does not begin with sourceBook: ${e.sourceReference}`);
  }
  const dupMatch = typeof e.duplicateStatus === 'string'
    ? e.duplicateStatus.match(DUPLICATE_PATTERN)
    : null;
  if (!dupMatch) {
    problems.push(`${where}: duplicateStatus outside the closed set: ${e.duplicateStatus}`);
  } else {
    const target = dupMatch[2] || dupMatch[3];
    if (target && !names.has(target)) {
      problems.push(`${where}: duplicateStatus target not in pool: ${target}`);
    }
    if (target === e.canonicalName) {
      problems.push(`${where}: duplicateStatus points at itself: ${e.duplicateStatus}`);
    }
  }
});

const byApproval = {};
APPROVAL_STATES.forEach((s) => { byApproval[s] = 0; });
entries.forEach((e) => {
  if (byApproval[e.DanielApprovalState] !== undefined) byApproval[e.DanielApprovalState]++;
});
console.log(`entries=${entries.length} approved=${byApproval.APPROVED} pending=${byApproval.PENDING} requiresVerification=${byApproval.REQUIRES_VERIFICATION} poolValidateErrors=${poolErrors.length}`);
if (problems.length) {
  console.error('PROBLEMS:', problems.join('; '));
  process.exit(1);
}

const header = `/* GENERATED by scripts/generate-naming-pool-data.mjs from
 * the frozen owner-controlled registry js/data/bot-naming-pool.js.
 * DO NOT HAND-EDIT — regenerate instead. The frozen source is
 * unchanged. 96 entries; APPROVED is exactly Solomon, Jacob, David
 * (owner-approved by name on record, 05:56 EST Nov 14, 2026). No other
 * entry is APPROVED. Angels are NOT in this pool — they have a
 * separate registry. This pool is human-form workers only.
 * Historical aliases (duplicateStatus, DanielApprovalState) are kept
 * alongside the spec names (duplicateState, approvalState), as in js.
 * TARGET is 120: summary().state stays PARTIAL until the pool
 * genuinely reaches 120 entries with zero validation errors. */`;

const body = `${header}

export type SourceTier = "KJV" | "APOCRYPHA" | "OTHER_OWNER_APPROVED_SCRIPTURAL_SOURCE";
export type ApprovalState = "APPROVED" | "PENDING" | "REQUIRES_VERIFICATION";
export type AvailabilityState = "AVAILABLE" | "UNAVAILABLE" | "RESERVED";
export type PoolSex = "MALE" | "FEMALE" | "UNKNOWN";

export interface PoolEntry {
  canonicalName: string;
  nameId: string;
  sourceBook: string;
  sourceReference: string | null;
  sourceTier: SourceTier;
  duplicateStatus: string;
  duplicateState: string;
  DanielApprovalState: ApprovalState;
  approvalState: ApprovalState;
  availabilityState: AvailabilityState;
  sex: PoolSex;
  notes: string;
}

export const NAMING_POOL_ENTRIES: PoolEntry[] = ${JSON.stringify(entries, null, 1)};
`;

writeFileSync(OUT_PATH, body);
console.log(`wrote ${OUT_PATH} (${body.length} bytes)`);
