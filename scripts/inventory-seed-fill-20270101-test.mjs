/* Lane G inventory fill + provider seed gap (2027-01-01, base
 * c32cb4ef): recounts the derived fill against the owning
 * registries. Pins the Jan2 recount at 306a6c9 (seed 1016, gap 1084, filled 1084, surplus 382 — the
 * quoted 999/1101 pin is stale), pool dedupe, keyless-first
 * selection, parts summing to 2100 before/after, and all 30
 * inventory lists with thin named. Read-only; no network. */
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('inventory-seed-fill-20270101');
const m = await loadBundled('src/inventory-seed-fill-20270101.ts',
  'inventory-seed-fill-20270101');
const c = m.seedFillCounts();
const inv = m.inventorySeedFillCounts();
console.log(JSON.stringify({ ...c, inventory: inv }));

check('validator clean', m.seedFillProblems().length === 0,
  m.seedFillProblems().join('; '));
check('execution DISABLED, connected/live 0',
  m.SEED_FILL_EXECUTION === 'DISABLED' && m.seedFillCanExecute() === false
  && c.canExecute === false && c.connected === 0 && c.live === 0);

/* Recount at base: stale pin sums but is superseded. */
check('stale pin 88+775+131+1101+5 sums to 2100, labelled superseded',
  Object.values(m.SEED_FILL_STALE_PIN.parts).reduce((s, n) => s + n, 0) === 2100
  && /NEVER quote/.test(m.SEED_FILL_STALE_PIN.verdict));
check('folded seed 2100 = base 1016 + discovered 1084, shortfall 0 (cycle8)',
  c.seedUnique === 2100 && c.baseSeedUnique === 1016
  && c.discovered === 1084 && c.shortfallBefore === 1084
  && c.shortfallAfter === 0 && c.target === 2100
  && c.baseSeedUnique + c.discovered === c.target);
check('parts before fold 89+791+131+0disc+1084gap+5 = 2100',
  c.partsBefore.wired === 89 && c.partsBefore.catalog === 791
  && c.partsBefore.faded === 131 && c.partsBefore.discovered === 0
  && c.partsBefore.gap === 1084 && c.partsBefore.avoid === 5
  && Object.values(c.partsBefore).reduce((s, n) => s + n, 0) === 2100);

/* Pool: sweeps 1430 + candidates 42 gross, 6 duplicates dropped. */
check('gross pool 1472 = sweeps 1430 + candidates 42',
  c.grossPool === 1472);
check('duplicates dropped 6, pool unique 1466',
  c.duplicatesDropped === 6 && c.poolUnique === 1466
  && c.poolUnique + c.duplicatesDropped === c.grossPool);
check('pool ids unique, filled in seed as DISCOVERED, surplus out, all faded/inert',
  new Set(m.SEED_FILL_POOL.map((r) => r.id)).size === c.poolUnique
  && m.SEED_FILL_POOL.every((r) => r.state === 'DISCOVERED' && r.faded
    && r.inert && r.canExecute === false
    && r.sourceUrl.startsWith('https://')));

/* Fill: whole gap, surplus named beyond target, keyless-first. */
check('filled 1084 = folded DISCOVERED in seed, surplus 382 beyond target',
  c.filled === 1084 && c.surplus === 382
  && c.filled + c.surplus === c.poolUnique
  && c.shortfallAfter === 0 && c.totalAfter === 2100);
check('parts after: discovered 1084, gap 0, sum 2100, wired unchanged',
  c.partsAfter.discovered === 1084 && c.partsAfter.gap === 0
  && c.partsAfter.wired === c.partsBefore.wired
  && Object.values(c.partsAfter).reduce((s, n) => s + n, 0) === 2100);
check('filled by auth A371 F119 G278 B316, no OAuth C in fill',
  c.byAuthFilled.A === 371 && c.byAuthFilled.F === 119
  && c.byAuthFilled.G === 278 && c.byAuthFilled.B === 316
  && !c.byAuthFilled.C
  && c.keylessFilled + c.catalogManualFilled + c.ownerTapOwedFilled === c.filled);
check('surplus is owner-tap only: B237 + C145 = 382',
  c.byAuthSurplus.B === 237 && c.byAuthSurplus.C === 145
  && Object.keys(c.byAuthSurplus).length === 2);
check('candidates in fill: 36 new (6 dupes dropped), sweeps carry rest',
  c.byOriginFilled['inventory-fill-candidates'] === 36
  && c.byOriginFilled['provider-sweep'] === 1048);
check('every B/C fill row names owner tap, every A row dated probe',
  m.SEED_FILL_ROWS.filter((r) => r.authClass === 'B' || r.authClass === 'C')
    .every((r) => /Owner tap only/.test(r.nextStep))
  && m.SEED_FILL_ROWS.filter((r) => r.authClass === 'A')
    .every((r) => /dated probe/.test(r.nextStep)));

/* Inventories: 30 lists, thin named, dispositions sum. */
check('30 lists, 22 thin, 16 gapped (providers gap closed cycle8)',
  inv.lists === 30 && inv.thinLists === 22 && inv.gapLists === 16);
check('dispositions 4 filled + 1 accounted-thin + 3 no-gap + 4 owner-gated + 18 no-fill = 30',
  inv.filledFromExisting === 4 && inv.accountedThinNamed === 1
  && inv.accountedNoGap === 3 && inv.ownerGated === 4
  && inv.noFillInRepo === 18
  && inv.filledFromExisting + inv.accountedThinNamed + inv.accountedNoGap
    + inv.ownerGated + inv.noFillInRepo === inv.lists);
const row = (id) => m.INVENTORY_SEED_FILL_ROWS.find((r) => r.listId === id);
check('every list parts sum to its total, denominators not summed',
  m.INVENTORY_SEED_FILL_ROWS.every((r) =>
    r.parts.wired + r.parts.catalog + r.parts.faded + r.parts.discovered + r.parts.gap
      + r.parts.avoid === r.total)
  && !('totalGap' in inv) && !('owedTotal' in inv));
check('providers-2100 fill derived 1084 from sweeps/candidates',
  row('providers-2100').disposition === 'FILLED_FROM_EXISTING'
  && row('providers-2100').fillCount === 1084);
check('uc-profiles fill: 3080 profiles derived from batches 1-15 (header pin 3065 stale)',
  row('uc-profiles').fillCount === 3080
  && /own denominator/.test(row('uc-profiles').fillTruth));
check('gateway-families fill: probe definitions 158, DEFINED_NOT_RUN',
  row('gateway-families').fillCount === 158
  && /DEFINED_NOT_RUN/.test(row('gateway-families').fillTruth));
check('cameras-countries fill 76, 53 gap countries remain named',
  row('cameras-countries').fillCount === 76
  && /53 gap countries/.test(row('cameras-countries').fillTruth));
check('keyless-420 accounted: 409 unique of 420, 11 dupes named',
  row('keyless-420').disposition === 'ACCOUNTED_THIN_NAMED'
  && row('keyless-420').fillCount === 409
  && /11 duplicates/.test(row('keyless-420').fillTruth));
check('owner-gated lists stay owner-gated with UNKNOWN fill',
  ['encyclopedia', 'bots-roster', 'tool-router-tools', 'owner-tap-queue']
    .every((id) => row(id).disposition === 'OWNER_GATED'
      && row(id).fillCount === null));
check('no-fill lists: fill UNKNOWN (null) never zero, thin named',
  m.INVENTORY_SEED_FILL_ROWS
    .filter((r) => r.disposition === 'NO_FILL_IN_REPO')
    .every((r) => r.fillCount === null
      && (r.thin.length > 0 || r.parts.gap > 0) && r.huntOwed.length > 20));
check('no overclaim copy in any inventory row',
  m.INVENTORY_SEED_FILL_ROWS.every((r) =>
    !/guaranteed|never losing|verified live|whole-world done/i
      .test(r.fillTruth)));

finish(report());
