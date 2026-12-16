// Encyclopedia explorer (2026-12-13): drill / search / filter /
// provenance over the frozen 2,784-record canonical index.
// Read-only derivation — no record invented, nothing promoted past
// UNVERIFIED, frozen artifacts untouched.
// Run from the worktree root: node scripts/encyclopedia-explorer-test.mjs
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const ex = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-explorer.ts',
  'encyclopedia-explorer',
);
const data = await loadBundled('packages/knowledge-data/src/encyclopedia-data.ts', 'encyclopedia-data-explorer');
const { check, report } = makeChecks('Encyclopedia explorer');

/* Census: counted from the index, matched against the declared counts */
const audit = ex.encyclopediaCensusAudit();
check('census total 2,784 = declared', audit.total === 2784 && audit.declaredTotal === 2784);
check('levels 28/60/334/404/1014/944',
  audit.byLevel.FAMILY === 28 && audit.byLevel.MAJOR_ACTIVITY === 60 &&
  audit.byLevel.TYPE === 334 && audit.byLevel.STRATEGY === 404 &&
  audit.byLevel.ACTION === 1014 && audit.byLevel.SUB_ACTION === 944);
check('no duplicate ids, no orphans, no unknown levels',
  audit.duplicateIds.length === 0 && audit.orphanIds.length === 0 &&
  audit.unknownLevels.length === 0);
check('28 roots (the families)', audit.roots === 28);
check('families carry their frozen Batch A definitions (0 empty, Wave7 D)',
  (audit.emptyDefinitionByLevel.FAMILY ?? 0) === 0);
check('every strategy has Batch C actions (0 without)',
  audit.strategiesWithNoActions === 0);
check('542 of 1,014 actions have no Sub-Action Option B record (472 parents)',
  audit.actionsWithNoSubActions === 542);
check('honesty guard clean', ex.encyclopediaHonestyViolations().length === 0,
  ex.encyclopediaHonestyViolations().join(','));

/* Provenance: per level, UNVERIFIED, anchor UNKNOWN, sha only where recorded */
for (const level of ex.ENCYCLOPEDIA_LEVELS) {
  const p = ex.LEVEL_PROVENANCE[level];
  check(`${level} provenance UNVERIFIED / TAXONOMY_IMPORTED / anchor UNKNOWN`,
    p.truthState === 'UNVERIFIED' && p.importStatus === 'TAXONOMY_IMPORTED' &&
    p.identityAnchor === 'UNKNOWN' && p.sourceFile.startsWith('js/data/'));
}
check('ACTION provenance carries the Batch C artifact SHA-256',
  /^[0-9a-f]{64}$/.test(ex.LEVEL_PROVENANCE.ACTION.artifactSha256));
check('SUB_ACTION provenance carries the Option B artifact SHA-256',
  /^[0-9a-f]{64}$/.test(ex.LEVEL_PROVENANCE.SUB_ACTION.artifactSha256));
check('levels without a frozen artifact claim no SHA (null, not invented)',
  ex.LEVEL_PROVENANCE.FAMILY.artifactSha256 === null &&
  ex.LEVEL_PROVENANCE.STRATEGY.artifactSha256 === null);
check('unknown level has no provenance (null, never guessed)',
  ex.provenanceOf({ id: 'x', title: 'x', level: 'NOPE', parent: '', definition: '' }) === null);

/* Ancestry + drill: root-first, level order never goes backwards */
const sub = data.ENCYCLOPEDIA_INDEX.find((e) => e.level === 'SUB_ACTION');
const anc = ex.ancestryOf(sub.id);
check('sub-action ancestry runs FAMILY -> ... -> the record itself',
  anc.chain[0].level === 'FAMILY' && anc.chain[anc.chain.length - 1].id === sub.id &&
  anc.unresolvedParent === null && !anc.cycle);
check('ancestry levels are monotonic in drill order',
  anc.chain.every((e, i) => i === 0 ||
    ex.ENCYCLOPEDIA_LEVELS.indexOf(e.level) > ex.ENCYCLOPEDIA_LEVELS.indexOf(anc.chain[i - 1].level)));
check('every ancestry link is the recorded parent of the next',
  anc.chain.every((e, i) => i === 0 || e.parent === anc.chain[i - 1].id));
check('unknown id ancestry is empty, not invented',
  ex.ancestryOf('no-such-record').chain.length === 0);
const actionParent = anc.chain[anc.chain.length - 2];
check('drill: an action lists its sub-actions as children',
  ex.encyclopediaChildrenOf(actionParent.id).some((c) => c.id === sub.id));
const family = data.ENCYCLOPEDIA_INDEX.find((e) => e.level === 'FAMILY');
const famCensus = ex.descendantCensus(family.id);
check('descendant census total = sum of per-level counts',
  famCensus.total === Object.values(famCensus.byLevel).reduce((a, b) => a + b, 0) &&
  famCensus.total > 0);
check('leaf sub-action has zero descendants', ex.descendantCensus(sub.id).total === 0);

/* Search / filter */
const browseActions = ex.searchEncyclopedia('', { level: 'ACTION', limit: 5 });
check('empty query + ACTION filter browses all 1,014, shows the page',
  browseActions.total === 1014 && browseActions.shown === 5 &&
  browseActions.results.every((r) => r.entry.level === 'ACTION'));
check('empty query, no filter = whole census',
  ex.searchEncyclopedia('', { limit: 1 }).total === 2784);
const initiate = ex.searchEncyclopedia('initiate', { level: 'ACTION', limit: 500 });
check('title search finds Batch C Initiate actions only at ACTION level',
  initiate.total > 0 && initiate.results.every((r) => r.entry.level === 'ACTION'));
const multi = ex.searchEncyclopedia('verify prerequisites', { limit: 500 });
check('multi-token AND: every result records both tokens somewhere recorded',
  multi.total > 0 && multi.results.every((r) => {
    const hay = `${r.entry.title} ${r.entry.definition} ${r.entry.id} ${r.ancestorTitles.join(' ')}`.toLowerCase();
    return hay.includes('verify') && hay.includes('prerequisites');
  }));
check('search results carry ancestry, child counts and UNVERIFIED provenance',
  multi.results.every((r) => r.ancestorTitles.length > 0 &&
    r.provenance?.truthState === 'UNVERIFIED' && typeof r.childCount === 'number'));
check('no-match search is an honest zero',
  ex.searchEncyclopedia('zzz-no-such-term-zzz').total === 0);
check('search is deterministic across calls',
  JSON.stringify(ex.searchEncyclopedia('staking', { limit: 20 }).results.map((r) => r.entry.id)) ===
  JSON.stringify(ex.searchEncyclopedia('staking', { limit: 20 }).results.map((r) => r.entry.id)));
check('limit is honoured and total is reported separately from shown',
  (() => { const r = ex.searchEncyclopedia('a', { limit: 10 }); return r.shown === 10 && r.total > 10; })());

/* UI wiring: the screen uses the explorer and no longer claims 0 actions */
const ui = readFileSync('src/worlds/OtherWorlds-encyclopedia.tsx', 'utf8');
check('UI imports the explorer (search/filter/provenance/census)',
  ui.includes("from '../encyclopedia-explorer'") && ui.includes('searchEncyclopedia') &&
  ui.includes('encyclopediaCensusAudit'));
check('stale "ACTION LEVEL BELOW THIS: 0 RECORDS EXIST" claim is gone',
  !ui.includes('ACTION LEVEL BELOW THIS: 0 RECORDS EXIST'));
check('UI keeps UNVERIFIED + identity-anchor UNKNOWN on the record detail',
  ui.includes('IDENTITY ANCHOR: UNKNOWN') && ui.includes('TAXONOMY_IMPORTED'));

finish(report());
