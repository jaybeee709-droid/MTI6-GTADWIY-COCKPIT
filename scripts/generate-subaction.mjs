/* MTI6 Sub-Action generator — Option B earning-core, owner authorized
 * 2026-12-12 ("Do all"). Derives exactly two scaffold-grade
 * SUB_ACTION records from each earning-core Batch C ACTION:
 * liquidity, yield farming, staking/restaking, lending/credit and
 * trading-terminal workspaces. Definitions are composed only from
 * the parent action; no external facts, return/APY/execution fields.
 * Every record UNVERIFIED / ownerApprovalStatus PENDING.
 * Two-phase gate: validate the complete set before writing anything. */
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';

const BATCH_C_PATH = new URL('../js/data/encyclopedia-batch-c.js', import.meta.url);
const OUT_PATH = new URL('../js/data/encyclopedia-subaction-b.js', import.meta.url);
const EARNING_CORE = new Set([
  'LIQUIDITY_LAB',
  'FARMING_YIELD_LAB',
  'STAKING_RESTAKING_CENTER',
  'LENDING_STRUCTURED_CREDIT',
  'TRADING_TERMINAL',
]);

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(readFileSync(BATCH_C_PATH, 'utf8'), ctx);
const batchC = ctx.window.EncyclopediaBatchC?.records;
if (!Array.isArray(batchC)) throw new Error('Batch C records not found');
const actions = batchC.filter((r) => r.level === 'ACTION' && EARNING_CORE.has(r.workspace));

const STEPS = {
  initiate: [
    ['verify-prerequisites', 'Verify Prerequisites', (a) => `Verify the recorded prerequisites, identity anchors, risks and unknowns for "${a.title}" before any preparation; unresolved items remain UNKNOWN and block progression.`],
    ['prepare-owner-approval', 'Prepare Owner Approval', (a) => `Prepare an owner-review summary for "${a.title}" from its parent action definition and stop at PREPARED; signing and execution remain owner-only and are not performed by this record.`],
  ],
  'monitor-adjust': [
    ['measure-current-state', 'Measure Current State', (a) => `Measure and record the current state relevant to "${a.title}" with source and freshness; missing measurements remain UNKNOWN, never zero.`],
    ['record-adjustment-decision', 'Record Adjustment Decision', (a) => `Record the evidence, risks and owner decision for any proposed adjustment to "${a.title}"; this scaffold step prepares the decision and does not execute it.`],
  ],
  'exit-settle': [
    ['prepare-exit', 'Prepare Exit', (a) => `Prepare an orderly exit plan for "${a.title}", including dependencies, risks and unknowns, and stop for owner approval before any wallet action.`],
    ['confirm-settlement', 'Confirm Settlement', (a) => `Confirm from recorded evidence whether settlement for "${a.title}" completed; without evidence the outcome remains UNKNOWN and is never inferred.`],
  ],
};

const records = [];
for (const a of actions) {
  const phase = a.id.endsWith('-initiate') ? 'initiate'
    : a.id.endsWith('-monitor-adjust') ? 'monitor-adjust'
    : a.id.endsWith('-exit-settle') ? 'exit-settle' : null;
  if (!phase) throw new Error(`Unknown Batch C phase: ${a.id}`);
  for (const [slug, label, define] of STEPS[phase]) {
    records.push({
      id: `subaction-${a.id.replace(/^action-/, '')}-${slug}`,
      title: `${a.title} — ${label}`,
      activityNumber: a.activityNumber,
      activityTitle: a.activityTitle,
      parentRef: a.id,
      strategyKind: null,
      aliases: [],
      strategySources: [],
      relatedActivities: [],
      source: 'subaction-b-generation',
      wave: 1,
      registry: 'activities',
      importBatch: 'import1-subaction-b',
      verificationStatus: 'UNVERIFIED',
      ownerApprovalStatus: 'PENDING',
      workspace: a.workspace,
      globeView: a.globeView,
      level: 'SUB_ACTION',
      generationMethod: 'SCAFFOLD_GRADE_EARNING_CORE_OPTION_B',
      definition: define(a),
    });
  }
}

/* Phase 1: validate all. Nothing is written on any failure. */
const actionIds = new Set(actions.map((a) => a.id));
const ids = new Set();
const problems = [];
if (actions.length !== 472) problems.push(`earning-core actions ${actions.length} != 472`);
if (records.length !== 944) problems.push(`sub-actions ${records.length} != 944`);
if (records.length < 800 || records.length > 1500) problems.push('Option B band 800-1500 violated');
for (const r of records) {
  if (ids.has(r.id)) problems.push(`duplicate id ${r.id}`);
  ids.add(r.id);
  if (!actionIds.has(r.parentRef)) problems.push(`unresolved parent ${r.parentRef}`);
  if (r.level !== 'SUB_ACTION') problems.push(`bad level ${r.id}`);
  if (r.verificationStatus !== 'UNVERIFIED' || r.ownerApprovalStatus !== 'PENDING') problems.push(`truth state ${r.id}`);
  if (!r.definition) problems.push(`missing definition ${r.id}`);
  for (const key of Object.keys(r)) {
    if (/return|apy|profit|yield|execute|execution|signing/i.test(key)) problems.push(`forbidden field ${r.id}:${key}`);
  }
}
const perParent = new Map();
for (const r of records) perParent.set(r.parentRef, (perParent.get(r.parentRef) || 0) + 1);
for (const a of actions) if (perParent.get(a.id) !== 2) problems.push(`parent ${a.id} has ${perParent.get(a.id) || 0} sub-actions`);
if (problems.length) throw new Error(`Sub-Action gate FAIL, zero writes: ${problems.join('; ')}`);
console.log(`Sub-Action gate PASS: ${records.length} SUB_ACTION records from ${actions.length} earning-core actions · parents resolve · ids unique · UNVERIFIED/PENDING`);

/* Phase 2: write frozen artifact. */
const header = `/* MTI6-GTADWIY-COCKPIT — Encyclopedia Sub-Action Option B data
 * Owner freeze/import authorization: Daniel "Do all", 2026-12-12.
 * ${records.length} scaffold-grade SUB_ACTION records: exactly two governed
 * steps for each of ${actions.length} earning-core Batch C actions
 * (liquidity, yield farming, staking/restaking, lending/credit,
 * trading terminal). Generated mechanically by
 * scripts/generate-subaction.mjs from frozen Batch C; Batch C itself
 * is untouched. Every record is UNVERIFIED, ownerApprovalStatus
 * PENDING, parentRef an ACTION. No return/APY/execution fields;
 * preparation and evidence only, owner signs any real action.
 */\n`;
const body = `(function (global) {\n  "use strict";\n\n  var RECORDS = ${JSON.stringify(records, null, 2)};\n\n  global.EncyclopediaSubActionB = {\n    kind: "subaction-b",\n    label: "Sub-Actions — Option B earning-core (frozen/imported)",\n    records: RECORDS\n  };\n})(window);\n`;
writeFileSync(OUT_PATH, header + body);
console.log(`Wrote js/data/encyclopedia-subaction-b.js · SHA-256 ${createHash('sha256').update(header + body).digest('hex')}`);
