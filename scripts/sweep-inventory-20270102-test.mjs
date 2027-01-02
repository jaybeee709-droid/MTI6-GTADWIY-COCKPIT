// Lane F sweep pin + inventory 30 disposition test (2027-01-02).
// Plain node (type-stripping import of the sibling .ts); no
// install, no network, fetch tripwire. On landing in scripts/,
// point the import at ../src/sweep-inventory-20270102.ts and
// bundle like the other suites if type-stripping is unavailable.
// Optional cross-check against a measured base tree:
//   MTI6_BASE=<cycle8/integrate> node sweep-inventory-20270102-test.mjs
// recounts discovered suites + pin sites there. Without it those
// checks are reported UNMEASURED and not counted as passed.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SWEEP_PIN, PIN_RISKS, COLOUR_LAW, INVENTORY_30, INVENTORY_COUNTS,
  THIN_EMPTY_LISTS, WIRED_ZERO_LISTS, sweepInventoryProblems,
  sweepInventory20270102CanExecute,
} from '../src/sweep-inventory-20270102.ts';

let fetches = 0;
globalThis.fetch = () => { fetches++; throw new Error('TRIPWIRE'); };
const results = [];
const check = (name, cond, detail = '') => {
  results.push({ name, pass: !!cond });
  console.log(`  ${cond ? 'PASS' : 'FAIL'}: ${name}${cond ? '' : ` — ${detail}`}`);
};

check('validator clean', sweepInventoryProblems().length === 0,
  sweepInventoryProblems().join(';'));
check('canExecute false', sweepInventory20270102CanExecute() === false);

const d = SWEEP_PIN.disposition;
check('sweep disposition sums: 1062 at-pin + 2 added - 0 removed = 1064',
  d.atPin === 1062 && d.addedUnpinned === 2 && d.removedSincePin === 0
  && d.atPin + d.addedUnpinned - d.removedSincePin === d.total
  && d.total === 1064);
check('pin + delta = discovered: 1062 + 2 = 1064',
  SWEEP_PIN.pin + SWEEP_PIN.delta === SWEEP_PIN.discoveredAtBase);
check('added-unpinned suites named with commits (cycle8 gaps + probes)',
  SWEEP_PIN.addedAfterPin.length === 2
  && SWEEP_PIN.addedAfterPin[0].suite.endsWith('cycle8-gaps-20270102-test.mjs')
  && SWEEP_PIN.addedAfterPin[1].suite.endsWith('cycle8-probes-20270102-test.mjs'));
check('3 pin sites named; self-count repin formula recorded (1065 alone)',
  SWEEP_PIN.pinSites.length === 3
  && SWEEP_PIN.repinIfThisSuiteLandsAlone
    === SWEEP_PIN.discoveredAtBase + 1);

check('inventory 30 lists = 27 derived + 3 cited (counts sum)',
  INVENTORY_30.length === 30
  && INVENTORY_COUNTS.derived + INVENTORY_COUNTS.cited
    === INVENTORY_COUNTS.lists
  && INVENTORY_30.filter((r) => r.derivation === 'DERIVED').length === 27
  && INVENTORY_30.filter((r) => r.derivation === 'CITED').length === 3);
check('every list parts sum to its total (never summed across lists)',
  INVENTORY_30.every((r) => {
    const p = r.parts;
    return p.wired + p.catalog + p.faded + p.discovered + p.gap + p.avoid
      === r.total;
  }));
check('thin split sums: 22 with thin + 8 thin-empty = 30; 50 thin entries',
  INVENTORY_COUNTS.listsWithThin + INVENTORY_COUNTS.listsThinEmpty === 30
  && INVENTORY_30.reduce((s, r) => s + r.thin.length, 0) === 50
  && THIN_EMPTY_LISTS.length === 8);
check('16 lists with gap, 9 wired-zero (named lists match)',
  INVENTORY_30.filter((r) => r.parts.gap > 0).length === 16
  && WIRED_ZERO_LISTS.length === 9
  && WIRED_ZERO_LISTS.every((id) =>
    INVENTORY_30.find((r) => r.id === id)?.parts.wired === 0));
const byId = (id) => INVENTORY_30.find((r) => r.id === id);
check('providers-2100 parts 89+791+131+1084+0+5 = 2100 (cycle8 fold)',
  JSON.stringify(byId('providers-2100').parts) === JSON.stringify(
    { wired: 89, catalog: 791, faded: 131, discovered: 1084, gap: 0, avoid: 5 }));
check('cameras-countries 12+28+10+0+129+0 = 179, thin names 113 of 129 gap',
  byId('cameras-countries').total === 179
  && byId('cameras-countries').parts.gap === 129
  && byId('cameras-countries').thin.length === 4);
check('pin risks named, each with disposition; colour risk included',
  PIN_RISKS.length === 9
  && PIN_RISKS.every((r) => r.id && r.risk.length > 30
    && r.disposition.length > 20)
  && PIN_RISKS.some((r) => r.id === 'colour-law-zero-headroom'));
check('colour-law: ruling owed, A recommended, ceilings not raised, 57/57',
  COLOUR_LAW.status === 'RULING_OWED' && COLOUR_LAW.recommended === 'A'
  && COLOUR_LAW.doNotRaiseCeilings === true
  && COLOUR_LAW.measured.passed === 57 && COLOUR_LAW.measured.total === 57
  && COLOUR_LAW.categoriesAtCeilingNonZero + COLOUR_LAW.categoriesZero
    === COLOUR_LAW.categories);

/* Mutation probe: the validator must be able to fail. */
const mutated = INVENTORY_30.map((r, i) =>
  i === 0 ? { ...r, total: r.total + 1 } : r);
check('mutation probe: inflated list total flagged',
  sweepInventoryProblems(mutated).some((v) => v.startsWith('parts-sum:')));

/* Optional measured-base cross-check (UNMEASURED without MTI6_BASE). */
const base = process.env.MTI6_BASE;
if (base && existsSync(path.join(base, 'scripts'))) {
  const discovered = readdirSync(path.join(base, 'scripts'))
    .filter((f) => /-tests?\.mjs$/.test(f) && f !== 'run-all-tests.mjs')
    .length;
  check(`base recount: discovered ${discovered} = 1091 (scaleup replay recount)`,
    discovered === 1091, String(discovered));
  const gapAudit = readFileSync(
    path.join(base, 'src/gap-audit-completion.ts'), 'utf8');
  check('base pin site re-pinned 1091 at scaleup replay',
    gapAudit.includes('sweepSuitesDiscovered !== 1091'));
  check('base added suites exist on disk',
    SWEEP_PIN.addedAfterPin.every((a) =>
      existsSync(path.join(base, a.suite))));
  check('base inventory source exists (30-list home)',
    existsSync(path.join(base, 'src/platform-inventory-completeness.ts')));
} else {
  console.log('  UNMEASURED: base cross-check (set MTI6_BASE) — not counted');
}

check('no fetch during tests', fetches === 0);
const passed = results.filter((r) => r.pass).length;
console.log(`sweep-inventory-20270102-test: ${passed}/${results.length} passed`);
process.exit(passed === results.length && results.length > 0 ? 0 : 1);
