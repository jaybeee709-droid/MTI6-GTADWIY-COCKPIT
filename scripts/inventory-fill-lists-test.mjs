/* Bot22/30 inventory fill thin lists (2026-12-30): fixture-only,
 * no network. Pins 30 lists, 22 thin, 17 gapped, 26 fill rows
 * (providers-2100 excluded, Bot21 owns it), dispositions summing
 * to rows, derived parts/owed units, UNKNOWN never zero. */
import { buildSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const load = async (entry) => {
  const bundle = buildSync({ entryPoints: [`${root}${entry}`],
    bundle: true, format: 'esm', write: false }).outputFiles[0].text;
  return import(`data:text/javascript,${encodeURIComponent(bundle)}`);
};
const m = await load('src/inventory-fill-lists.ts');
const plat = await load('src/platform-inventory-completeness.ts');

check('validator clean', m.inventoryListsFillProblems().length === 0,
  m.inventoryListsFillProblems().join('; '));
const c = m.inventoryListsFillCounts();
check('30 lists, 22 thin, 17 gapped, 26 fill rows', c.lists === 30
  && c.thinLists === 22 && c.gapLists === 17 && c.fillRows === 26,
  JSON.stringify(c));
check('providers-2100 excluded (Bot21), no fill row for it',
  c.excludedList === 'providers-2100'
  && !m.INVENTORY_LISTS_FILL_ROWS.some((r) => r.listId === 'providers-2100'));
check('dispositions 8 hunt + 14 integrator + 2 owner-tap + 2 owner-ruling = 26',
  c.hunt === 8 && c.integrator === 14 && c.ownerTap === 2
  && c.ownerRuling === 2
  && c.hunt + c.integrator + c.ownerTap + c.ownerRuling === c.fillRows);
check('canExecute false everywhere', c.canExecute === false
  && m.INVENTORY_LISTS_FILL_CAN_EXECUTE === false
  && m.INVENTORY_LISTS_FILL_ROWS.every((r) => r.canExecute === false
    && r.fadedRow && r.inert));

const byId = new Map(plat.PLATFORM_INVENTORY_LISTS.map((l) => [l.id, l]));
check('every thin/gap list except providers has exactly one row',
  plat.PLATFORM_INVENTORY_LISTS
    .filter((l) => l.id !== 'providers-2100'
      && (l.thin.length > 0 || l.parts.gap > 0))
    .every((l) => m.INVENTORY_LISTS_FILL_ROWS
      .filter((r) => r.listId === l.id).length === 1));
check('row counts derived from owning list, parts sum to total',
  m.INVENTORY_LISTS_FILL_ROWS.every((r) => {
    const l = byId.get(r.listId);
    return l && r.total === l.total && r.gap === l.parts.gap
      && r.wired === l.parts.wired && r.faded === l.parts.faded
      && r.wired + r.catalog + r.faded + r.gap + r.avoid === r.total
      && r.source === l.source && r.huntOwed === l.huntOwed;
  }));
check('owedUnits = derived gap, UNKNOWN (null) never zero when ungapped',
  m.INVENTORY_LISTS_FILL_ROWS.every((r) =>
    r.gap > 0 ? r.owedUnits === r.gap : r.owedUnits === null));
check('spot owed: cameras 129, connector-catalog 46, key-seams 63 (recount 2027-01-02)',
  [['cameras-countries', 129], ['connector-catalog', 46],
   ['key-seams', 63], ['acquisition-queue', 93]]
    .every(([id, n]) => m.INVENTORY_LISTS_FILL_ROWS
      .find((r) => r.listId === id)?.owedUnits === n));
check('thin-ungapped owed UNKNOWN: screens, encyclopedia, tool-router',
  ['screens-worlds', 'encyclopedia', 'tool-router-tools', 'uc-profiles']
    .every((id) => m.INVENTORY_LISTS_FILL_ROWS
      .find((r) => r.listId === id)?.owedUnits === null));

check('every row complete plan: unit/fillFrom/dedupe/batch/evidence/stop',
  m.INVENTORY_LISTS_FILL_ROWS.every((r) => r.unit && r.fillFrom
    && r.dedupeKey && r.batch && r.evidenceFields
    && /429/.test(r.stopRule) && /captcha/.test(r.stopRule)
    && /UNKNOWN licence/.test(r.stopRule)));
check('owner-gated rows stay owner-gated, never hunt/integrator',
  m.INVENTORY_LISTS_FILL_ROWS.find((r) => r.listId === 'tool-router-tools')
      ?.disposition === 'OWNER_TAP'
  && m.INVENTORY_LISTS_FILL_ROWS.find((r) => r.listId === 'owner-tap-queue')
      ?.disposition === 'OWNER_TAP'
  && m.INVENTORY_LISTS_FILL_ROWS.find((r) => r.listId === 'encyclopedia')
      ?.disposition === 'OWNER_RULING'
  && m.INVENTORY_LISTS_FILL_ROWS.find((r) => r.listId === 'bots-roster')
      ?.disposition === 'OWNER_RULING');
check('same-179 denominators both planned, never summed in counts',
  ['hookup-matrix', 'proper-census'].every((id) =>
    m.INVENTORY_LISTS_FILL_ROWS.some((r) => r.listId === id))
  && !('totalGap' in c) && !('owedTotal' in c));
check('ranked thinnest first: connector-catalog 46/47 gap share',
  c.thinnestListId === 'connector-catalog'
  && m.INVENTORY_LISTS_FILL_RANKED.length === 26
  && m.INVENTORY_LISTS_FILL_RANKED.every((r, i, a) =>
    i === 0 || a[i - 1].gapShare >= r.gapShare));
check('no overclaim copy in any fill plan',
  m.INVENTORY_LISTS_FILL_ROWS.every((r) =>
    !/guaranteed|never losing|verified live|whole-world done/i
      .test(`${r.fillFrom} ${r.unit}`)));

console.log(`inventory-fill-lists: ${pass} pass, ${fail} fail; lists=${c.lists} thin=${c.thinLists} gapLists=${c.gapLists} fillRows=${c.fillRows} hunt=${c.hunt} integrator=${c.integrator} ownerTap=${c.ownerTap} ownerRuling=${c.ownerRuling}`);
process.exit(fail ? 1 : 0);
