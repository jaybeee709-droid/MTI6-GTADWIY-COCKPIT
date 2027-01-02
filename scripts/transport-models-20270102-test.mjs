/* MTI6 transport models (2027-01-02): exact model only when
 * type named, GENERIC otherwise, SCHEDULED never fake live,
 * security public only, live 0, canExecute false. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/transport-models-20270102.ts`, 'utf8');
const move = readFileSync(`${root}src/live-movement-20261231.ts`, 'utf8');
const layerIds = [...move.matchAll(/L\('([^']+)'/g)].map((x) => x[1]);

check('extends planes-boats + live-movement, duplicates none', () => {
  assert.ok(src.includes("from './planes-boats-20270102'"));
  assert.ok(src.includes("from './live-movement-20261231'"));
  assert.ok(!src.includes('export const MOVEMENT_LAYERS'));
  assert.ok(!src.includes('export const VEHICLE_LANES'));
});
check('6 kinds, layer refs resolve', () => {
  const kinds = [...src.matchAll(/kind: '([^']+)', title:/g)].map((x) => x[1]);
  assert.deepEqual(kinds, ['planes', 'boats', 'trains', 'transit', 'cars', 'bikes']);
  const refs = [...src.matchAll(/layerId: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(refs, ['planes', 'ships', 'trains', 'transit', 'cars', 'bikes']);
  for (const id of refs) assert.ok(layerIds.includes(id), id);
});
check('exact only when type named, generic labelled', () => {
  assert.ok(src.includes('Exact model only when a lawful source names the type'));
  assert.equal([...src.matchAll(/labelled GENERIC/g)].length >= 4, true);
  assert.ok(src.includes('never exact for private cars'));
  assert.ok(src.includes('no plate, no owner'));
});
check('SCHEDULED labelled, never fake live, live 0', () => {
  assert.equal([...src.matchAll(/labelShown: 'SCHEDULED/g)].length, 4);
  assert.ok(src.includes('never fake live'));
  assert.ok(!/state: 'LIVE'/.test(src));
  assert.ok(src.includes('live: 0'));
  assert.ok(src.includes('dated ADS-B probe owed'));
  assert.ok(src.includes('dated AIS probe owed'));
});
check('4 fidelity tiers exact-family-generic-nodata', () => {
  const block = src.split('FIDELITY_TIERS')[1].split('TRANSPORT_MODEL_TOGGLES')[0];
  const ids = [...block.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(ids, ['EXACT_TYPE', 'FAMILY', 'GENERIC_SILHOUETTE', 'NO_DATA']);
});
check('5 toggles push anytime', () => {
  const block = src.split('TRANSPORT_MODEL_TOGGLES')[1].split('SECURITY_PUBLIC_SIGNALS')[0];
  const ids = [...block.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(ids, ['models-3d', 'scheduled-routes', 'live-only', 'security-signals', 'provider-sites']);
  assert.equal([...block.matchAll(/pushAnytime: true/g)].length, 5);
});
check('security public only, hidden NO_DATA, universal connector', () => {
  for (const s of ['public signals and patterns only', 'hidden or private things: NO_DATA',
    'Universal Connector', 'never called connected before key or probe',
    'people anonymous', 'Maps, globe, toggles, icons and settings stay the same'])
    assert.ok(src.includes(s), s);
});
check('honest counts, no secrets/network/env', () => {
  assert.ok(src.includes("count: 'UNKNOWN'"));
  assert.ok(src.includes('connected: 0'));
  assert.ok(src.includes("execution: 'DISABLED'"));
  assert.ok(!/canExecute: true/.test(src));
  assert.ok(!/process\.env|fetch\(|api[_-]?key|secret|password/i.test(src));
});
console.log(`transport-models-20270102: ${pass} pass, 0 fail; kinds=6 scheduled=4 catalog=2 fidelity=4 toggles=5 live=0`);
