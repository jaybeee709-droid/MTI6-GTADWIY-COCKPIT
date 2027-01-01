// Coverage register population model: country/state/city/town paths,
// honest WIRED/CATALOG/FADED/GAP downgrades, UNKNOWN population never
// zero, synthesized ancestors, duplicate merge, rollups. Pure: fetch
// tripwire armed.
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
let fetchCalls = 0;
globalThis.fetch = (...a) => {
  fetchCalls += 1;
  throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`);
};
const { check, report } = makeChecks('coverage-register-populate');
const m = await loadBundled('src/coverage-register-populate.ts', 'coverage-register-populate');

check('execution disabled, no fetch, whole world never claimed done',
  m.COVERAGE_REGISTER_CAN_EXECUTE === false && m.COVERAGE_REGISTER_NO_FETCH === true
  && m.COVERAGE_REGISTER_WHOLE_WORLD_DONE === false);

const reg = m.populateCoverageRegister([
  { country: 'USA', population: 340000000, populationYear: 2024, coverage: 'CATALOG', sources: ['catalog:places'] },
  { country: 'USA', state: 'New York', coverage: 'FADED' },
  { country: 'USA', state: 'New York', city: 'New York City', population: 8300000, coverage: 'WIRED', sources: ['feed:nyc'], evidenceDate: '2026-12-30' },
  { country: 'USA', state: 'New York', city: 'New York City', town: 'Bronx', coverage: 'GAP' },
  { country: 'USA', state: 'Illinois', city: 'Springfield', town: 'Springfield', population: 114000, coverage: 'CATALOG', sources: ['catalog:places'] },
  { country: 'USA', state: 'Missouri', city: 'Springfield', town: 'Springfield', coverage: 'FADED' },
  // Town fed before any ancestor row: ancestors synthesized as GAP.
  { country: 'Canada', state: 'Ontario', city: 'Toronto', town: 'Etobicoke', coverage: 'CATALOG', sources: ['catalog:places'] },
]);

check('validate clean on populated register', m.validateCoverageRegister(reg).length === 0,
  m.validateCoverageRegister(reg).join('; '));
check('levels + path ids: country/state/city/town slug path',
  reg.byId['usa/new-york/new-york-city/bronx'].level === 'TOWN'
  && reg.byId['usa/new-york'].level === 'STATE'
  && reg.byId['usa'].parentId === null
  && reg.byId['usa/new-york/new-york-city/bronx'].path.join('/')
    === 'USA/New York/New York City/Bronx');
check('synthesized ancestors are GAP placeholders, not coverage',
  reg.byId['canada'].synthesized === true && reg.byId['canada'].state === 'GAP'
  && reg.byId['canada/ontario/toronto'].synthesized === true
  && reg.byId['canada/ontario/toronto/etobicoke'].state === 'CATALOG');
check('children/descendants/ancestors walk the tree',
  m.childrenOf(reg, 'usa').map((n) => n.id).join() === 'usa/illinois,usa/missouri,usa/new-york'
  && m.descendantsOf(reg, 'usa/new-york').length === 2
  && m.ancestorsOf(reg, 'usa/new-york/new-york-city/bronx').map((n) => n.name).join()
    === 'USA,New York,New York City');
check('same town name in two states stays two nodes; findPlaces disambiguates',
  m.findPlaces(reg, 'Springfield', { level: 'TOWN' }).length === 2
  && m.findPlaces(reg, 'springfield', { level: 'CITY', country: 'USA' }).length === 2
  && m.findPlaces(reg, 'Springfield', { country: 'Canada' }).length === 0);

const counts = m.coverageCounts(reg);
check('counts wired/catalog/faded/gap sum to total, per level too',
  counts.wired + counts.catalog + counts.faded + counts.gap === counts.total
  && Object.values(counts.byLevel).every(
    (c) => c.wired + c.catalog + c.faded + c.gap === c.total)
  && counts.byLevel.TOWN.total === 4 && counts.wired === 1);
check('subtree counts include root; coverageRatio honest, null when empty',
  m.coverageCounts(reg, 'usa/new-york').total === 3
  && m.coverageCounts(m.populateCoverageRegister([])).coverageRatio === null
  && counts.coverageRatio === (counts.wired + counts.catalog) / counts.total);
check('population summed at one level only; UNKNOWN counted, never zero',
  m.populationAtLevel(reg, 'TOWN').knownPopulation === 114000
  && m.populationAtLevel(reg, 'TOWN').unknownCount === 3
  && m.populationAtLevel(reg, 'COUNTRY').knownPopulation === 340000000
  && reg.byId['usa/new-york'].population === null
  && reg.byId['usa/new-york'].populationState === 'UNKNOWN');

/* Honesty downgrades (mutation probes). */
const downgraded = m.populateCoverageRegister([
  { country: 'Xland', coverage: 'WIRED' },
  { country: 'Yland', coverage: 'WIRED', sources: ['feed:y'] },
  { country: 'Zland', coverage: 'CATALOG' },
  { country: 'Wland', coverage: 'WIRED', sources: ['feed:w'], evidenceDate: '2026-02-30' },
]);
check('WIRED without source/evidence and CATALOG without source downgrade, issues named',
  downgraded.byId['xland'].state === 'FADED' && downgraded.byId['yland'].state === 'FADED'
  && downgraded.byId['zland'].state === 'GAP' && downgraded.byId['wland'].state === 'FADED'
  && downgraded.issues.length >= 4
  && m.validateCoverageRegister(downgraded).length === 0);
const badPop = m.populateCoverageRegister([
  { country: 'ZeroLand', population: 0 },
  { country: 'NegLand', population: -5 },
]);
check('zero/negative population recorded UNKNOWN, never zero',
  badPop.nodes.every((n) => n.population === null && n.populationState === 'UNKNOWN')
  && badPop.issues.some((i) => i.includes('never zero')));
const skipped = m.populateCoverageRegister([
  { country: 'USA', town: 'Bronx' },
  { state: 'New York' },
]);
check('skipped-level and country-less rows rejected, place not guessed',
  skipped.nodes.length === 0 && skipped.issues.length === 2);

/* Duplicate merge + synthesized-ancestor upgrade. */
const merged = m.populateCoverageRegister([
  { country: 'Canada', state: 'Ontario', city: 'Toronto', town: 'Etobicoke', coverage: 'FADED' },
  { country: 'Canada', coverage: 'CATALOG', sources: ['catalog:places'], population: 41000000 },
  { country: 'Canada', coverage: 'CATALOG', sources: ['catalog:extra'], population: 39000000 },
]);
check('explicit ancestor row upgrades placeholder; duplicates merge + flag conflict',
  merged.byId['canada'].synthesized === false && merged.byId['canada'].state === 'CATALOG'
  && merged.byId['canada'].sources.join() === 'catalog:extra,catalog:places'
  && merged.byId['canada'].population === 41000000
  && merged.issues.some((i) => i.includes('conflicting populations'))
  && m.validateCoverageRegister(merged).length === 0);
check('synthesizeAncestors off skips orphan rows with an issue',
  m.populateCoverageRegister(
    [{ country: 'Canada', state: 'Ontario' }], { synthesizeAncestors: false },
  ).nodes.length === 0);

/* Missing place: GAP, ancestor state reported but not inherited. */
const missing = m.coverageForPath(reg, ['USA', 'New York', 'New York City', 'Queens']);
check('unregistered town is GAP/NOT_CONNECTED; WIRED city not inherited',
  missing.node === null && missing.state === 'GAP'
  && missing.nearestAncestor.id === 'usa/new-york/new-york-city'
  && missing.note.includes('not inherited'));
check('gaps list is the populate work queue, filterable by level',
  m.coverageGaps(reg, 'TOWN').map((n) => n.name).join() === 'Bronx'
  && m.coverageGaps(reg).every((n) => n.state === 'GAP'));

/* Seed: Bronx pilot skeleton only, honestly GAP/UNKNOWN. */
const seed = m.buildSeedCoverageRegister();
check('seed is Bronx pilot path only, GAP + UNKNOWN population, validates clean',
  seed.nodes.length === 4 && seed.wholeWorldDone === false
  && seed.byId['usa/new-york/new-york-city/bronx'].state === 'GAP'
  && seed.nodes.every((n) => n.population === null)
  && m.validateCoverageRegister(seed).length === 0
  && m.coverageRegisterSummary(seed).includes('wholeWorldDone false'));

const src = readFileSync('src/coverage-register-populate.ts', 'utf8');
check('source is pure (no fetch, no imports) and fetch tripwire never fired',
  !src.includes('fetch(') && !/^import /m.test(src) && fetchCalls === 0);
console.log('counts', JSON.stringify(counts));
console.log(m.coverageRegisterSummary(reg));
finish(report);
