import { build } from 'esbuild';
import assert from 'node:assert';
const out = await build({ entryPoints: ['src/inventory-fill-batch1.ts'], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
let pass = 0; const t = (name, fn) => { fn(); pass++; console.log('ok', name); };
const c = m.inventoryFillBatch1Counts();
t('every platform list present', () => assert.ok(c.platformLists >= 28 && c.lists > c.platformLists));
t('dashboard sections UNKNOWN count', () => {
  const d = m.INVENTORY_FILL_ROWS.filter(r => r.id.startsWith('dashboard-'));
  assert.equal(d.length, c.dashboardSections); assert.ok(d.every(r => r.count === null && r.state === 'UNKNOWN'));
});
t('thin named + hunts owed', () => assert.ok(m.INVENTORY_FILL_ROWS.filter(r => r.state !== 'FILLED').every(r => r.thin.length && r.huntOwed.length >= 15)));
t('lawful sources + NO_DATA fallback', () => assert.ok(m.INVENTORY_FILL_ROWS.every(r => r.lawfulSources.length > 40 && r.fallback.endsWith('NO_DATA'))));
t('no fabricated zero-for-absence', () => assert.ok(m.INVENTORY_FILL_ROWS.every(r => r.count === null || r.count > 0 || r.state === 'EMPTY')));
t('validator clean', () => assert.deepEqual(m.inventoryFillBatch1Problems(), []));
t('execution disabled', () => { assert.equal(m.INVENTORY_FILL_BATCH1_EXECUTION, 'DISABLED'); assert.equal(m.inventoryFillBatch1CanExecute(), false); });
t('gap queue + fill actions referenced', () => assert.ok(c.gapQueue > 0 && c.fillActions > 0));
console.log(`inventory-fill-batch1: ${pass} pass, 0 fail`, JSON.stringify(c));
