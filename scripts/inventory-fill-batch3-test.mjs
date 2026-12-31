import { build } from 'esbuild';
import assert from 'node:assert';
const out = await build({ entryPoints: ['src/inventory-fill-batch3.ts'], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
let pass = 0; const t = (name, fn) => { fn(); pass++; console.log('ok', name); };
const c = m.inventoryFillBatch3Counts();
const rows = m.INVENTORY_FILL_BATCH3_ROWS;
const sum = (prefix) => rows.filter(r => r.id.startsWith(prefix)).reduce((n, r) => n + (r.count ?? 0), 0);

t('canonical totals derived', () => {
  assert.equal(c.majors, 60); assert.equal(c.screens, 58);
  assert.equal(c.cryptoContents, 24); assert.equal(c.earningsCategories, 20);
  assert.equal(c.tribe, 12);
});
t('breakdowns reconcile to canonical totals', () => {
  assert.equal(sum('b3-crypto-majors-'), 60);
  assert.equal(sum('b3-crypto-screens-'), 58);
  assert.equal(sum('b3-gateway-matrix-'), c.matrixRows);
});
t('all four categories present', () => {
  assert.ok(c.crypto > 0 && c.earnings > 0 && c.bots > 0 && c.gateway > 0);
  assert.equal(c.rows, c.crypto + c.earnings + c.bots + c.gateway);
});
t('tribe names canonical and complete', () => {
  const tribe = rows.find(r => r.id === 'b3-bots-tribe-12');
  assert.deepEqual(tribe.items, ['JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON','LEVI','ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN']);
});
t('angel drift named, not hidden', () => {
  const angels = rows.find(r => r.id === 'b3-bots-angels');
  assert.equal(angels.count, c.angelsDerived);
  assert.ok(angels.thin.some(s => /7-vs-4 ruling owed/.test(s)));
});
t('gateway/matrix drift named, derived wins', () => {
  const gw = rows.find(r => r.id === 'b3-gateway-actions-families');
  assert.equal(gw.count, c.gatewayActions);
  assert.ok(gw.thin.some(s => /198\/134 has drifted/.test(s)));
  assert.ok(rows.filter(r => r.id.startsWith('b3-gateway-matrix-'))
    .some(r => r.thin.some(s => /173 has drifted/.test(s))));
});
t('thin named + hunts owed on every non-filled row', () =>
  assert.ok(rows.filter(r => r.state !== 'FILLED').every(r => r.thin.length && r.huntOwed.length >= 15)));
t('lawful sources + NO_DATA fallback', () =>
  assert.ok(rows.every(r => r.lawfulSources.length > 40 && r.fallback.endsWith('NO_DATA'))));
t('no fabricated zero-for-absence', () =>
  assert.ok(rows.every(r => r.count === null || r.count > 0 || r.state === 'EMPTY')));
t('measured-empty families named', () => {
  const empty = rows.filter(r => r.state === 'EMPTY');
  assert.ok(empty.length > 0 && empty.every(r => r.count === 0 && r.thin.length));
});
t('validator clean (incl. no batch-1 duplicates)', () =>
  assert.deepEqual(m.inventoryFillBatch3Problems(), []));
t('validator catches a batch-2 duplicate when ids supplied', () =>
  assert.ok(m.inventoryFillBatch3Problems(rows, [rows[0].id]).length > 0));
t('execution disabled', () => {
  assert.equal(m.INVENTORY_FILL_BATCH3_EXECUTION, 'DISABLED');
  assert.equal(m.inventoryFillBatch3CanExecute(), false);
});
console.log(`inventory-fill-batch3: ${pass} pass, 0 fail`, JSON.stringify(c));
