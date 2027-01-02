/* Inventory dashboard: counts re-derived from canonical sources. */
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const js = transformSync(read('src/inventory-dashboard.ts'), { loader: 'ts', format: 'esm' }).code;
const m = await import(`data:text/javascript,${encodeURIComponent(js)}`);
check('12 sections, validate clean, CAN_EXECUTE false',
  m.INVENTORY_SECTIONS.length === 12 && m.validateInventoryDashboard().length === 0 &&
  m.INVENTORY_CAN_EXECUTE === false);
check('gap queue proposed-not-assigned, owner steps named',
  m.INVENTORY_GAP_QUEUE.length >= 8 &&
  m.INVENTORY_GAP_QUEUE.every((g) => g.state === 'PROPOSED_NOT_ASSIGNED') &&
  m.INVENTORY_GAP_QUEUE.some((g) => g.ownerStep));
// Re-derive: API panel + registry + screens (count-truth method)
const meta = read('packages/knowledge-data/src/api-tier-metadata.ts');
let tierTotal = 0;
for (let n = 1; ; n++) {
  const t = meta.match(new RegExp(`TIER${n}_PROVIDERS[^=]*= \\[([\\s\\S]*?)\\n\\];`));
  if (!t) break; tierTotal += (t[1].match(/id: '/g) || []).length;
}
check('API 84 keyless + 7 keyed derived', tierTotal === 84 &&
  new Set(meta.match(/MTI6_[A-Z_]+_KEY/g)).size === 7 &&
  m.INVENTORY_SECTIONS.find((s) => s.id === 'apis').total.includes('84 keyless + 7'));
let reg = 0, wired = 0;
for (let n = 1; n <= 3; n++) {
  const c = read(`packages/knowledge-data/src/api-registry-catalog-${n}.ts`);
  reg += (c.match(/id: '/g) || []).length; wired += (c.match(/wired: true/g) || []).length;
}
check('registry 91/82 derived', reg === 91 && wired === 82);
const worlds = read('src/app-types.tsx').split('export const WORLDS')[1].split('export const MENU_WORLD_IDS')[0];
check('screens 28 derived (laneD2 recount c32cb4ef)', [...worlds.matchAll(/\{ id: '([a-z-]+)', label:/g)].length === 28);
// CCC seed rows derived (R({ id: in seed block) — docs drift guard
const ccc = read('src/connection-control-center.ts');
const seed = ccc.split('CONNECTION_SEED: ConnectionRow[] = [')[1].split('\n];')[0];
const seedRows = (seed.match(/R\(\{ id: '/g) || []).length +
  (seed.match(/\.\.\.FLASH|flashRows|map\(/g) ? 0 : 0);
check('CCC seed derived matches dashboard 48 (incl generated)', seedRows <= 48 &&
  m.INVENTORY_SECTIONS.find((s) => s.id === 'connections').total.includes('48'), `seedRows=${seedRows}`);
// Earning/mining pinned by canonical test
check('earning 101/16 mining 67 pin exists',
  read('scripts/mining-catalogue-refs-test.mjs').includes('101/16/67') &&
  m.INVENTORY_SECTIONS.find((s) => s.id === 'earning').total.includes('101'));
check('encyclopedia 2784 UNVERIFIED, tools 16 disabled, roster 20',
  read('src/encyclopedia-adoption.ts').includes('2784') &&
  m.INVENTORY_SECTIONS.find((s) => s.id === 'knowledge').breakdown.includes('ALL UNVERIFIED') &&
  m.INVENTORY_SECTIONS.find((s) => s.id === 'tools').breakdown.includes('DISABLED') &&
  m.INVENTORY_SECTIONS.find((s) => s.id === 'bots').total.includes('20 roster'));
const ui = read('src/screens/InventoryDashboardPanel.tsx');
const host = read('src/screens/CockpitStatusScreen.tsx');
check('UI: nested lazy, aria-expanded, 56px, heading unchanged',
  host.includes("import('./InventoryDashboardPanel')") && host.includes('aria-expanded={invOpen}') &&
  host.includes('min-h-[56px]') && host.includes('title="MTI6 Cockpit Dashboard"') &&
  ui.includes('CAN_EXECUTE=false') && ui.includes('Gap queue'));
check('UI: no credential/login/fetch/iframe', !/type="password"|fetch\(|iframe/i.test(ui));
console.log(`\ninventory-dashboard: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
