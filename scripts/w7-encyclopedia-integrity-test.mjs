// Wave7 lane D (2026-12-15): Encyclopedia content integrity.
// Independent recount from the generated index + frozen Batch A,
// duplicate-title handling evidence, dead-end/shell/exit-settle
// gaps, and generator assertion pins. Nothing here promotes a
// record: every frozen record is UNVERIFIED and stays that way.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const ex = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-explorer.ts',
  'w7-encyclopedia-explorer',
);
const data = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-data.ts',
  'w7-encyclopedia-data',
);
const { check, report } = makeChecks('W7 encyclopedia integrity');
const idx = data.ENCYCLOPEDIA_INDEX;
const byId = new Map(idx.map((e) => [e.id, e]));

/* Live census: 2,784 (1,840 pre-Sub-Action + 944 Option B). */
const audit = ex.encyclopediaCensusAudit();
check('census 2784 = 28/60/334/404/1014/944, declared agrees',
  audit.total === 2784 && audit.declaredTotal === 2784 &&
  audit.byLevel.FAMILY === 28 && audit.byLevel.MAJOR_ACTIVITY === 60 &&
  audit.byLevel.TYPE === 334 && audit.byLevel.STRATEGY === 404 &&
  audit.byLevel.ACTION === 1014 && audit.byLevel.SUB_ACTION === 944 &&
  data.ENCYCLOPEDIA_COUNTS.total === 2784);
check('structural: 0 dup ids, 0 orphans, 0 unknown levels, 28 roots',
  audit.duplicateIds.length === 0 && audit.orphanIds.length === 0 &&
  audit.unknownLevels.length === 0 && audit.roots === 28);
const LEVELS = ex.ENCYCLOPEDIA_LEVELS;
check('parent-level order holds for every record (independent)',
  idx.every((e) => !e.parent
    ? e.level === 'FAMILY'
    : LEVELS.indexOf(byId.get(e.parent)?.level) === LEVELS.indexOf(e.level) - 1));

/* Family definitions: frozen Batch A verbatim, no longer dropped. */
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(readFileSync('js/data/encyclopedia-batch-a.js', 'utf8'), sandbox);
const batchA = sandbox.window.EncyclopediaBatchA.records;
check('all 28 family definitions carried verbatim from frozen Batch A',
  batchA.length === 28 && batchA.every((r) =>
    byId.get(r.id)?.definition === r.definition && r.definition.trim()));
check('definitions present on 2784/2784, missing 0',
  idx.every((e) => e.definition.trim()) &&
  ex.encyclopediaContentIntegrity().definitionsPresent === 2784 &&
  ex.encyclopediaContentIntegrity().definitionsMissing === 0);
check('every frozen Batch A record UNVERIFIED (no promotion)',
  batchA.every((r) => r.verificationStatus === 'UNVERIFIED'));

/* Duplicate titles: cross-branch only, ids distinct, never merged. */
const ci = ex.encyclopediaContentIntegrity();
console.log('content integrity:', JSON.stringify({
  definitions: `${ci.definitionsPresent}/${ci.total}`,
  dupTitleGroups: ci.duplicateTitleGroups.length,
  dupTitleRecords: ci.duplicateTitleRecords,
  sameParentDupTitles: ci.sameParentDuplicateTitles,
  shellFamilies: ci.shellFamilyIds.length,
  typesNoStrategies: ci.typesWithNoStrategies,
  strategiesNoExitSettle: ci.strategiesWithNoExitSettle,
  actionsWithSubActions: ci.actionsWithSubActions,
}));
check('31 duplicate-title groups / 62 records (1 TYPE, 3 STRATEGY, 9 ACTION, 18 SUB_ACTION)',
  ci.duplicateTitleGroups.length === 31 && ci.duplicateTitleRecords === 62 &&
  ci.duplicateTitleGroups.filter((g) => g.level === 'TYPE').length === 1 &&
  ci.duplicateTitleGroups.filter((g) => g.level === 'STRATEGY').length === 3 &&
  ci.duplicateTitleGroups.filter((g) => g.level === 'ACTION').length === 9 &&
  ci.duplicateTitleGroups.filter((g) => g.level === 'SUB_ACTION').length === 18);
check('every duplicate-title group cross-branch, ids distinct, 0 same-parent',
  ci.sameParentDuplicateTitles === 0 &&
  ci.duplicateTitleGroups.every((g) => g.crossBranch &&
    new Set(g.ids).size === g.ids.length &&
    g.ids.every((id) => byId.has(id))));
const dupSearch = ex.searchEncyclopedia('Stable-Pair LP', { level: 'STRATEGY', limit: 10 });
const exactDups = dupSearch.results.filter((r) => r.entry.title === 'Stable-Pair LP');
check('search returns both Stable-Pair LP records, ancestry disambiguates',
  exactDups.length === 2 &&
  exactDups[0].entry.id !== exactDups[1].entry.id &&
  exactDups[0].ancestorTitles.join('|') !== exactDups[1].ancestorTitles.join('|'));

/* Gaps stay gaps: shells, dead ends, exit/settle, sub-action cover. */
check('8 shell families by id (stablecoins/mev/modular/desci/refi/gamefi/capital/privacy)',
  ci.shellFamilyIds.length === 8 &&
  ci.shellFamilyIds.includes('family-stablecoins') &&
  ci.shellFamilyIds.includes('family-privacy-identity') &&
  audit.familiesWithNoMajors === 8);
check('88 types with no strategies; 198 strategies with no Exit & Settle',
  ci.typesWithNoStrategies === 88 && ci.strategiesWithNoExitSettle === 198);
check('472 actions carry sub-actions, 542 do not (Option B earning-core)',
  ci.actionsWithSubActions === 472 && audit.actionsWithNoSubActions === 542);
const dead = ex.encyclopediaDeadEnds();
check('dead ends 638 = 8 family + 88 type + 542 action, terminal excluded',
  dead.totalDeadEnds === 638 && dead.terminalRecords === 944 &&
  dead.truthState === 'UNVERIFIED');
const queue = ex.verificationQueue(5);
check('verification queue 638 with no definition-gap reason',
  queue.totalWithGaps === 638 &&
  (queue.byReason.NO_DEFINITION_RECORDED ?? 0) === 0);

/* Frozen artifact hashes still match their recorded constants. */
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
check('Batch C + Sub-Action B frozen hashes intact',
  sha('js/data/encyclopedia-batch-c.js') ===
    'bd1e59c2b4ad8e2ff45335f3cf1c1b64d2865866036c1f26cb107d5cd0efc538' &&
  sha('js/data/encyclopedia-subaction-b.js') ===
    'c9d805be63390571e11c74d2a1af701d48e8abaa73c2751c8683c465f16c1982');

/* Generator refuses drift instead of silently copying it. */
const gen = readFileSync('scripts/generate-encyclopedia-data.mjs', 'utf8');
check('generator carries family definitions + asserts dup/level/parent/UNVERIFIED',
  gen.includes('definition: r.definition') &&
  gen.includes('duplicate ids') &&
  gen.includes('stray levels') &&
  gen.includes('parent-level mismatches') &&
  gen.includes("r.verificationStatus !== 'UNVERIFIED'") &&
  gen.includes('batch B parentRef unresolved'));
check('honesty guards clean, truth UNVERIFIED',
  ex.encyclopediaHonestyViolations().length === 0 &&
  ex.encyclopediaDepthHonestyViolations().length === 0 &&
  ci.truthState === 'UNVERIFIED');

finish(report());
