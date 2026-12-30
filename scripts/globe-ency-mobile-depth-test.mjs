// Encyclopedia depth2 reconciliation (owner Dec 29, Proceed despite
// the check): held Dec 13 depth2 module only, onto development
// 676d4b0. Mobile/Globe screen checks dropped as superseded by
// later landed work; current screens untouched. Shared detail/
// browse/facets over the frozen 2,784-record index (all UNVERIFIED).
// Read-only derivation — no record invented, no pin fabricated,
// frozen artifacts untouched.
// Run from the worktree root: node scripts/globe-ency-mobile-depth-test.mjs
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const depth = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-depth2.ts',
  'encyclopedia-depth2',
);
const { check, report } = makeChecks('Globe/Encyclopedia/mobile depth');
const read = (p) => readFileSync(p, 'utf8');

/* Census line: parts (incl. 944 sub-actions) sum to 2,784 */
const line = depth.encyclopediaCensusLine();
check('census line states 2784 with every level incl. sub-actions',
  line.includes('2784 records') && line.includes('28 families') &&
  line.includes('60 majors') && line.includes('334 types') &&
  line.includes('404 strategies') && line.includes('1014 actions') &&
  line.includes('944 sub-actions') && line.includes('All UNVERIFIED'), line);
check('depth2 honesty guard clean',
  depth.encyclopediaDepth2HonestyViolations().length === 0,
  depth.encyclopediaDepth2HonestyViolations().join(','));

/* Browse: measured totals per level, rows stay UNVERIFIED */
for (const [level, total] of [
  ['FAMILY', 28], ['MAJOR_ACTIVITY', 60], ['TYPE', 334],
  ['STRATEGY', 404], ['ACTION', 1014], ['SUB_ACTION', 944],
]) {
  const b = depth.browseEncyclopediaLevel(level, { limit: 5 });
  check(`browse ${level} total ${total}, rows UNVERIFIED`,
    b.total === total && b.rows.length === Math.min(5, total) &&
    b.rows.every((r) => r.truthState === 'UNVERIFIED'));
}

/* Detail: ancestry/related/provenance/checklist, gaps as gaps */
const family = depth.browseEncyclopediaLevel('FAMILY', { limit: 1 }).rows[0];
const detail = depth.encyclopediaRecordDetail(family.entry.id);
check('family detail UNVERIFIED / TAXONOMY_IMPORTED / anchor UNKNOWN',
  detail.truthState === 'UNVERIFIED' &&
  detail.importStatus === 'TAXONOMY_IMPORTED' &&
  detail.identityAnchor === 'UNKNOWN');
check('family definition gap matches recorded definition, never filled',
  detail.gaps.includes('NO_DEFINITION_RECORDED') ===
    (detail.entry.definition.trim() === ''));
check('detail citation states UNVERIFIED in the text',
  detail.citation.includes('UNVERIFIED') &&
  detail.citation.includes('not external verification'));
check('detail checklist: anchor UNKNOWN, external verification MISSING',
  detail.checklist.find((i) => i.key === 'identity-anchor').state === 'UNKNOWN' &&
  detail.checklist.find((i) => i.key === 'external-verification').state === 'MISSING');
check('unknown id reported as null, never guessed',
  depth.encyclopediaRecordDetail('no-such-record-id') === null);
const child = detail.children[0];
if (child) {
  const kid = depth.encyclopediaRecordDetail(child.id);
  check('child detail ancestry root-first ending at the record',
    kid.ancestry.chain[0].level === 'FAMILY' &&
    kid.ancestry.chain[kid.ancestry.chain.length - 1].id === child.id &&
    kid.related.siblingTotal === detail.children.length - 1);
}

/* Search with facets: facets can never disagree with results */
const empty = depth.searchEncyclopediaWithFacets('', { limit: 1 });
check('empty-query facets sum to the 2,784 census',
  empty.facetTotal === 2784 && empty.search.total === 2784);
const staking = depth.searchEncyclopediaWithFacets('staking', { limit: 3 });
check('staking facets sum to search total, no score exposed',
  staking.facetTotal === staking.search.total && staking.search.total > 0 &&
  staking.search.results.every((r) => !('score' in r)));

/* Shared export wiring */
const pkg = JSON.parse(read('packages/knowledge-data/package.json'));
check('knowledge-data exports ./encyclopedia-depth2',
  pkg.exports['./encyclopedia-depth2'] === './src/encyclopedia-depth2.ts');
check('web shim re-exports depth2 from the single home',
  read('src/encyclopedia-explorer.ts')
    .includes("export * from '../packages/knowledge-data/src/encyclopedia-depth2'"));

finish(report());
