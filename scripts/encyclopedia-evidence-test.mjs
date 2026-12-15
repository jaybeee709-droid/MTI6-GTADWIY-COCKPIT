// Encyclopedia evidence layer (Lane D, 2026-12-14): per-record
// exact-match seams + class-level category evidence against the
// DefiLlama protocols index. Nothing promoted, canonical data
// untouched, NO_MATCH never read as wrong.
// Run from the worktree root: node scripts/encyclopedia-evidence-test.mjs
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const ev = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-evidence.ts',
  'encyclopedia-evidence',
);
const { check, report } = makeChecks('Encyclopedia evidence');

/* Normalization: exact identity only, no fuzzy */
check('normalize collapses punctuation/case',
  ev.normalizeIdentity('Lending &  Borrowing!') === 'lending borrowing');
check('slugify', ev.slugifyIdentity('Cross Chain Bridge') === 'cross-chain-bridge');

/* Trim: identity fields only, junk dropped, unknown shape empty */
const rows = ev.trimProtocolIndex([
  { id: 1, name: 'Aave', slug: 'aave', category: 'Lending', chains: ['Ethereum'], url: 'https://aave.com', tvl: 123 },
  { id: '2', name: 'Aave', slug: 'aave-v3', category: 'Lending', chains: 'nope' },
  { name: 42, slug: 'bad' },
  null,
]);
check('trim keeps 2 valid rows, drops tvl', rows.length === 2 && !('tvl' in rows[0]));
check('trim unknown shape -> []', ev.trimProtocolIndex({ nope: true }).length === 0);

/* Per-record matching states */
const lookup = ev.buildProtocolLookup(rows);
const entry = (title) => ({ id: 'x', title, level: 'TYPE', parent: '', definition: '' });
const amb = ev.evidenceForRecord(entry('Aave'), lookup);
check('two same-name rows -> AMBIGUOUS, never auto-picked',
  amb.state === 'AMBIGUOUS' && amb.candidates.length === 2);
const one = ev.evidenceForRecord(entry('Aave V3'), lookup);
check('slug-only exact -> MATCH_CANDIDATE via SLUG',
  one.state === 'MATCH_CANDIDATE' && one.matchedBy.includes('SLUG'));
const none = ev.evidenceForRecord(entry('Nonexistent Activity'), lookup);
check('no exact match -> NO_MATCH', none.state === 'NO_MATCH' && none.candidates.length === 0);
check('evidence never promotes',
  [amb, one, none].every((e) => e.truthState === 'UNVERIFIED'
    && e.identityAnchor === 'UNKNOWN'
    && e.promotion === 'REQUIRES_OWNER_RULING_PER_RECORD_CLASS'));

/* Coverage over the frozen index: totals sum, honesty clean */
const cov = ev.evidenceCoverage(rows, '2026-12-14T00:00:00Z');
check('coverage total 2,784', cov.totals.total === 2784);
check('coverage slices sum',
  cov.totals.matchCandidate + cov.totals.ambiguous + cov.totals.noMatch === 2784);
check('byLevel present for all 6 levels', Object.keys(cov.byLevel).length === 6);
check('honesty violations empty', ev.evidenceHonestyViolations(cov).length === 0,
  ev.evidenceHonestyViolations(cov).join(','));

/* Category evidence: recorded mapping, counts UNKNOWN pre-read */
const recorded = ev.categoryCoverage(null);
check('28 families', recorded.familiesTotal === 28);
check('25 families carry mapping candidates', recorded.familiesWithEvidence === 25);
check('counts UNKNOWN (null) before a read',
  recorded.families.every((f) => f.mappedProtocolCount === null));
const noEvidence = recorded.families.filter((f) => f.state === 'NO_EVIDENCE').map((f) => f.title);
check('NO_EVIDENCE families named honestly',
  noEvidence.length === 3 && noEvidence.includes('Modular / ZK Infrastructure')
  && noEvidence.includes('DeSci / IP / Rights') && noEvidence.includes('ReFi / Environmental Markets'),
  noEvidence.join(','));
check('every mapping candidate targets a real family',
  ev.CATEGORY_MAPPING_CANDIDATES.every((m) =>
    recorded.families.some((f) => f.familyId === m.familyId)));
check('no category mapped twice',
  new Set(ev.CATEGORY_MAPPING_CANDIDATES.map((m) => m.category)).size
    === ev.CATEGORY_MAPPING_CANDIDATES.length);

/* Category coverage from a read: counts measured, unmapped honest */
const read = ev.categoryCoverage([
  ...rows,
  { id: '9', name: 'Mystery', slug: 'mystery', category: 'Interface', chains: [], url: null },
], '2026-12-14T00:00:00Z');
const lending = read.families.find((f) => f.familyId === 'family-lending-borrowing');
check('lending mapped count measured from read', lending.mappedProtocolCount === 2);
check('unmapped category surfaced, never force-fit',
  read.unmappedCategories.some((c) => c.category === 'Interface' && c.protocolCount === 1));
check('family truthState stays UNVERIFIED',
  read.families.every((f) => f.truthState === 'UNVERIFIED'));

finish(report());
