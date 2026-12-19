/* Generates the encyclopedia core/index/barrel modules MECHANICALLY
 * from the frozen canonical data files (js/data/encyclopedia-batch-a.js,
 * encyclopedia-canonical-60.js, encyclopedia-batch-b.js,
 * encyclopedia-batch-c.js, encyclopedia-subaction-b.js).
 *
 * The frozen datasets are never edited — this script only reads them.
 * Nothing is retyped: every title, definition, family link and parent
 * link in the output is copied from the frozen records. Run:
 *   node scripts/generate-encyclopedia-data.mjs
 * It asserts the recorded census (28 families / 60 major activities /
 * 334 types / 404 strategies / 1,014 actions / 944 sub-actions =
 * 2,784) plus structural integrity (unique ids, known levels,
 * parent-level order, resolved parents, recorded title+definition,
 * UNVERIFIED in every frozen record) and refuses to write on drift.
 * Wave7 lane D (2026-12-15): family definitions were previously
 * dropped here (index carried ''), which made 28 recorded frozen
 * definitions read as a content gap. They are now carried verbatim,
 * like every other level; records stay UNVERIFIED. */
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

function loadRecords(path, globalName) {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(readFileSync(path, 'utf8'), sandbox);
  const data = sandbox.window[globalName];
  if (!data || !Array.isArray(data.records)) {
    throw new Error(`${path}: ${globalName}.records not found`);
  }
  return data.records;
}

const familiesRaw = loadRecords('js/data/encyclopedia-batch-a.js', 'EncyclopediaBatchA');
const majorsRaw = loadRecords('js/data/encyclopedia-canonical-60.js', 'EncyclopediaCanonical60');
const batchBRaw = loadRecords('js/data/encyclopedia-batch-b.js', 'EncyclopediaBatchB');
const batchCRaw = loadRecords('js/data/encyclopedia-batch-c.js', 'EncyclopediaBatchC');
const subActionRaw = loadRecords('js/data/encyclopedia-subaction-b.js', 'EncyclopediaSubActionB');

const families = familiesRaw.map((r) => ({ id: r.id, title: r.title }));
const familyIds = new Set(families.map((f) => f.id));

const majors = majorsRaw.map((r) => ({
  id: r.id,
  title: r.title,
  definition: r.definition ?? '',
  family: r.primaryFamily,
  workspace: r.workspace ?? '',
}));
const majorIds = new Set(majors.map((m) => m.id));

const types = batchBRaw.filter((r) => r.level === 'TYPE');
const strategies = batchBRaw.filter((r) => r.level === 'STRATEGY');
const actions = batchCRaw.filter((r) => r.level === 'ACTION');
const subActions = subActionRaw.filter((r) => r.level === 'SUB_ACTION');

const index = [
  ...familiesRaw.map((r) => ({ id: r.id, title: r.title, level: 'FAMILY', parent: '', definition: r.definition ?? '' })),
  ...majors.map((m) => ({ id: m.id, title: m.title, level: 'MAJOR_ACTIVITY', parent: m.family, definition: m.definition ?? '' })),
  ...batchBRaw.map((r) => ({
    id: r.id,
    title: r.title,
    level: r.level,
    parent: r.parentRef ?? '',
    // Phase 2 foundation: carry the frozen Batch B definition through —
    // the React mirror previously dropped it, so no surface could show a
    // TYPE/STRATEGY definition. Copied verbatim, never retyped.
    definition: r.definition ?? '',
  })),
  ...batchCRaw.map((r) => ({
    id: r.id,
    title: r.title,
    level: r.level,
    parent: r.parentRef ?? '',
    definition: r.definition ?? '',
  })),
  ...subActionRaw.map((r) => ({
    id: r.id,
    title: r.title,
    level: r.level,
    parent: r.parentRef ?? '',
    definition: r.definition ?? '',
  })),
];

// --- Assertions + audit report (printed, never silently waived) ---
const problems = [];
if (families.length !== 28) problems.push(`families ${families.length} != 28`);
if (majors.length !== 60) problems.push(`majors ${majors.length} != 60`);
if (types.length !== 334) problems.push(`types ${types.length} != 334`);
if (strategies.length !== 404) problems.push(`strategies ${strategies.length} != 404`);
if (actions.length !== 1014) problems.push(`actions ${actions.length} != 1014`);
if (subActions.length !== 944) problems.push(`subActions ${subActions.length} != 944`);
if (index.length !== 2784) problems.push(`index ${index.length} != 2784`);
const badFamilyLinks = majors.filter((m) => !familyIds.has(m.family));
if (badFamilyLinks.length) problems.push(`majors with unresolved family: ${badFamilyLinks.length}`);
const allIds = new Set(index.map((e) => e.id));
if (allIds.size !== index.length) problems.push(`duplicate ids: ${index.length - allIds.size}`);
const unresolvedParents = batchBRaw.filter((r) => r.parentRef && !allIds.has(r.parentRef));
if (unresolvedParents.length) {
  problems.push(`batch B parentRef unresolved: ${unresolvedParents.length}`);
}
const unresolvedActionParents = [...batchCRaw, ...subActionRaw].filter((r) => r.parentRef && !allIds.has(r.parentRef));
if (unresolvedActionParents.length) {
  problems.push(`batch C/sub-action parentRef unresolved: ${unresolvedActionParents.length}`);
}
const missingDefs = index.filter((e) => !e.definition || !e.definition.trim());
if (missingDefs.length) problems.push(`records without a frozen definition: ${missingDefs.length}`);
const missingTitles = index.filter((e) => !e.title || !e.title.trim());
if (missingTitles.length) problems.push(`records without a title: ${missingTitles.length}`);
// Level discipline: each frozen batch carries exactly its level(s);
// a stray level would otherwise slip into the index uncounted.
const levelChecks = [
  ['batch A', familiesRaw, ['FAMILY']],
  ['canonical 60', majorsRaw, ['MAJOR_ACTIVITY']],
  ['batch B', batchBRaw, ['TYPE', 'STRATEGY']],
  ['batch C', batchCRaw, ['ACTION']],
  ['sub-action B', subActionRaw, ['SUB_ACTION']],
];
for (const [label, rows, allowed] of levelChecks) {
  const stray = rows.filter((r) => !allowed.includes(r.level));
  if (stray.length) problems.push(`${label} stray levels: ${stray.length}`);
}
// Parent-level order: every non-root's parent is exactly one drill
// level above it (roots are the 28 families, parent '').
const LEVEL_ORDER = ['FAMILY', 'MAJOR_ACTIVITY', 'TYPE', 'STRATEGY', 'ACTION', 'SUB_ACTION'];
const byId = new Map(index.map((e) => [e.id, e]));
const badParents = index.filter((e) => {
  if (!e.parent) return e.level !== 'FAMILY';
  const parent = byId.get(e.parent);
  return !parent || LEVEL_ORDER.indexOf(parent.level) !== LEVEL_ORDER.indexOf(e.level) - 1;
});
if (badParents.length) problems.push(`parent-level mismatches: ${badParents.length}`);
// Truth discipline: generation must never promote. Every frozen
// record is UNVERIFIED; anything else is drift to rule on, not copy.
const allRaw = [...familiesRaw, ...majorsRaw, ...batchBRaw, ...batchCRaw, ...subActionRaw];
const promoted = allRaw.filter((r) => r.verificationStatus !== 'UNVERIFIED');
if (promoted.length) problems.push(`frozen records not UNVERIFIED: ${promoted.length}`);
console.log(`families=${families.length} majors=${majors.length} types=${types.length} strategies=${strategies.length} actions=${actions.length} subActions=${subActions.length} index=${index.length}`);
console.log(`batch B parentRef unresolved: ${unresolvedParents.length}`);
if (problems.length) {
  console.error('PROBLEMS:', problems.join('; '));
  process.exit(1);
}

const header = `/* GENERATED by scripts/generate-encyclopedia-data.mjs from
 * the frozen canonical data files js/data/encyclopedia-batch-a.js,
 * js/data/encyclopedia-canonical-60.js, js/data/encyclopedia-batch-b.js
 * js/data/encyclopedia-batch-c.js (Batch C Option A 2026-11-24)
 * and js/data/encyclopedia-subaction-b.js (Sub-Action Option B
 * earning-core, owner authorized/imported 2026-12-12, SHA-256
 * c9d805be…).
 * DO NOT HAND-EDIT — regenerate instead. The frozen sources are
 * unchanged. Every record is UNVERIFIED with canonical-import
 * provenance (owner approval = approval for inclusion, not external
 * verification). TAXONOMY_IMPORTED is an import status. */
`;

// Lane 30 (2026-12-15) lazy perf: split output so entry consumers
// of the small exports (families / canonical 60 / counts, ~19 KB)
// do not statically pull the 2,784-record index (~1.26 MB) into
// the precached entry. encyclopedia-data.ts stays as a re-export
// barrel for existing importers/tests/mobile; small-only importers
// point at encyclopedia-core directly.
const coreBody = `${header}
export interface EncyclopediaFamily { id: string; title: string }
export interface CanonicalMajor {
  id: string; title: string; definition: string; family: string; workspace: string;
}
export interface EncyclopediaIndexEntry { id: string; title: string; level: string; parent: string; definition: string }

export const ENCYCLOPEDIA_FAMILIES: EncyclopediaFamily[] = ${JSON.stringify(families, null, 1)};

export const CANONICAL_60: CanonicalMajor[] = ${JSON.stringify(majors, null, 1)};

/* families/majors DERIVED from the registries above; types/
 * strategies/actions/subActions are the recorded Batch B/C census
 * (no in-bundle registry arrays — never re-import blindly);
 * total is the derived sum, never a hand-typed literal. */
const ENCYCLOPEDIA_RECORDED = { types: ${types.length}, strategies: ${strategies.length}, actions: ${actions.length}, subActions: ${subActions.length} } as const;
export const ENCYCLOPEDIA_COUNTS = {
  families: ENCYCLOPEDIA_FAMILIES.length,
  majors: CANONICAL_60.length,
  ...ENCYCLOPEDIA_RECORDED,
  total: ENCYCLOPEDIA_FAMILIES.length + CANONICAL_60.length
    + ENCYCLOPEDIA_RECORDED.types + ENCYCLOPEDIA_RECORDED.strategies
    + ENCYCLOPEDIA_RECORDED.actions + ENCYCLOPEDIA_RECORDED.subActions,
};
`;

// Lane 19 bundle headroom (2026-12-18): compact lossless encoding of
// the index. Most frozen definitions are templates over the record's
// own title ({T}) and/or its parent's title ({P}) — e.g. 404 records
// share one "Monitor the open {P} position…" skeleton. Emit each
// distinct skeleton once plus tuple rows
// [id, title, levelIndex, parentIndex, skeletonIndex] and decode to
// the exact same EncyclopediaIndexEntry[] at module load. No record,
// title, or definition is cut or reworded: the generator asserts
// byte-exact reconstruction of every definition below and refuses to
// write on any mismatch, so drift in the frozen sources fails loudly
// instead of silently changing text. Measured at 0836a4c: index data
// gzip ~90.4 -> ~75.7 KB (see bundle-lane19 report).
const titleById = new Map(index.map((e) => [e.id, e.title]));
const indexById = new Map(index.map((e, i) => [e.id, i]));
const skeletons = [];
const skeletonIndex = new Map();
const compactRows = index.map((e) => {
  const parentTitle = e.parent ? titleById.get(e.parent) ?? '' : '';
  let skeleton = e.definition.split(e.title).join('{T}');
  if (parentTitle) skeleton = skeleton.split(parentTitle).join('{P}');
  const reconstructed = skeleton.split('{T}').join(e.title).split('{P}').join(parentTitle);
  if (reconstructed !== e.definition) {
    console.error(`PROBLEMS: definition reconstruction mismatch for ${e.id}`);
    process.exit(1);
  }
  if (!skeletonIndex.has(skeleton)) {
    skeletonIndex.set(skeleton, skeletons.length);
    skeletons.push(skeleton);
  }
  return [
    e.id,
    e.title,
    LEVEL_ORDER.indexOf(e.level),
    e.parent ? indexById.get(e.parent) : -1,
    skeletonIndex.get(skeleton),
  ];
});
console.log(`compact index: ${index.length} rows, ${skeletons.length} definition skeletons, reconstruction exact`);

const indexBody = `${header}
import type { EncyclopediaIndexEntry } from './encyclopedia-core';

/* Lossless compact encoding (see generator): definition skeletons
 * with {T}=own title, {P}=parent title, tuple rows
 * [id, title, levelIndex, parentIndex, skeletonIndex]. Decodes to
 * the identical 2,784 entries; generator asserts exact text. */
const LEVELS = ${JSON.stringify(LEVEL_ORDER)};
const SKELETONS: string[] = ${JSON.stringify(skeletons)};
const ROWS: [string, string, number, number, number][] = ${JSON.stringify(compactRows)};

export const ENCYCLOPEDIA_INDEX: EncyclopediaIndexEntry[] = /*#__PURE__*/ ROWS.map(
  ([id, title, levelIndex, parentIndex, skeletonIndex]) => {
    const parent = parentIndex >= 0 ? ROWS[parentIndex][0] : '';
    const parentTitle = parentIndex >= 0 ? ROWS[parentIndex][1] : '';
    return {
      id,
      title,
      level: LEVELS[levelIndex],
      parent,
      definition: SKELETONS[skeletonIndex]
        .split('{T}').join(title)
        .split('{P}').join(parentTitle),
    };
  },
);
`;

const barrelBody = `${header}
export * from './encyclopedia-core';
export * from './encyclopedia-index';
`;

writeFileSync('packages/knowledge-data/src/encyclopedia-core.ts', coreBody);
console.log(`wrote packages/knowledge-data/src/encyclopedia-core.ts (${coreBody.length} bytes)`);
writeFileSync('packages/knowledge-data/src/encyclopedia-index.ts', indexBody);
console.log(`wrote packages/knowledge-data/src/encyclopedia-index.ts (${indexBody.length} bytes)`);
writeFileSync('packages/knowledge-data/src/encyclopedia-data.ts', barrelBody);
console.log(`wrote packages/knowledge-data/src/encyclopedia-data.ts (${barrelBody.length} bytes)`);
