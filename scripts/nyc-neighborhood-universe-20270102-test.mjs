/* NYC neighbourhood universe fixture test: zero network/keys.
 * Run: node scripts/nyc-neighborhood-universe-20270102-test.mjs */
import assert from 'node:assert';
import * as m from '../src/nyc-neighborhood-universe-20270102.ts';
let n = 0; const check = (name, fn) => { fn(); n++; console.log(`ok ${n} - ${name}`); };

check('universe 262 = 197 residential + 65 special, by type sums', () => {
  const c = m.nycNbhdCounts();
  assert.equal(c.total, 262); assert.equal(c.residential, 197);
  assert.equal(c.special, 65);
  assert.deepEqual(c.byType, { 0: 197, 5: 1, 6: 8, 7: 14, 8: 2, 9: 40 });
  assert.equal(Object.values(c.byType).reduce((a, b) => a + b, 0), 262);
});
check('borough parts sum: 38+50+69+82+23=262, residential 197', () => {
  const c = m.nycNbhdCounts();
  const by = Object.fromEntries(c.byBorough.map(b => [b.borough, b]));
  assert.equal(by.manhattan.total, 38); assert.equal(by.bronx.total, 50);
  assert.equal(by.brooklyn.total, 69); assert.equal(by.queens.total, 82);
  assert.equal(by['staten-island'].total, 23);
  assert.equal(c.byBorough.reduce((a, b) => a + b.residential, 0), 197);
  for (const b of c.byBorough)
    assert.equal(b.residential + b.special, b.total, b.borough);
});
check('starter 94 all resolve, cover 108 NTAs, 89 residential were missing', () => {
  const c = m.nycNbhdCounts();
  assert.equal(c.starterNames, 94);
  assert.equal(c.starterCoveredNtas, 108);
  assert.equal(c.missingResidential, 89);
  for (const name of Object.keys(m.STARTER94_ALIASES))
    assert.ok(m.resolveStarterName(name).length >= 1, name);
});
check('aliases dedupe: broad split, sub-area fold, one node per code', () => {
  assert.equal(m.resolveStarterName('Harlem').length, 5);
  assert.equal(m.resolveStarterName('DUMBO')[0].name,
    'Downtown Brooklyn-DUMBO-Boerum Hill');
  assert.equal(new Set(m.NYC_NTA_NODES.map(x => x.code)).size, 262);
  const rikers = m.NYC_NTA_NODES.find(x => x.code === 'QN0151');
  assert.equal(rikers.type, 5); assert.equal(rikers.borough, 'bronx');
});
check('picker per borough + community districts 59 parts sum', () => {
  assert.equal(m.nycNbhdPicker('queens').length, 82);
  assert.equal(m.nycNbhdPicker('queens', true).length, 59);
  assert.equal(m.nycNbhdPicker('staten-island', true).length, 16);
  assert.ok(m.NYC_NTA_NODES.every(x => x.pickerPath[2] === 'New York City'));
  const cd = m.NYC_COMMUNITY_DISTRICTS;
  assert.equal(cd.manhattan + cd.bronx + cd.brooklyn + cd.queens +
    cd['staten-island'], 59);
});
check('problems empty, execution disabled', () => {
  assert.deepEqual(m.nycNbhdProblems(), []);
  assert.equal(m.NYC_NBHD_CAN_EXECUTE, false);
});
console.log(`nyc-neighborhood-universe: ${n}/${n} pass`);
